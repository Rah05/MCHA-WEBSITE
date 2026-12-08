/**
 * Event booking requests (SCRUM-24: SCRUM-70, SCRUM-71, SCRUM-73).
 *
 *   POST  /api/events/bookings                         anyone: send the booking form
 *   GET   /api/events/bookings/status?reference=&email=  anyone: check one request's status
 *   GET   /api/admin/event-bookings                    admin/staff: list, search and filter
 *   PATCH /api/admin/event-bookings/:id                admin/staff: approve, decline, add a note
 *
 * The form fields match frontend/src/pages/EventBooking.jsx. Change both together.
 *
 * Checking a status needs the reference AND the email it was sent with. The reference is
 * random (not the row id), so nobody can walk through other people's requests by counting.
 * Both a wrong reference and a wrong email get the same 404, so the reply never says which
 * one was right. The admin note is never shown to the customer.
 */
const crypto = require('crypto');
const pool = require('../db/pool');
const { shopToday, isIsoDate } = require('../utils/shopTime');

const BOOKING_STATUSES = ['pending', 'approved', 'declined'];
const EVENT_TYPES = ['Birthday Party', 'Corporate Event', 'Private Gathering', 'Pop-up Event', 'Wedding', 'Other'];
const NOT_FOUND = "We couldn't find a request with that reference and email. Check both and try again.";
const THANK_YOU = "Thanks! We've received your event request. Save your reference to check its status.";

// No 0/O or 1/I/L, so a reference read aloud or copied by hand comes out right.
const REFERENCE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const REFERENCE_LENGTH = 8;

function newReference() {
  let ref = '';
  for (let i = 0; i < REFERENCE_LENGTH; i++) {
    ref += REFERENCE_ALPHABET[crypto.randomInt(REFERENCE_ALPHABET.length)];
  }
  return ref;
}

function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id >= 1 ? id : null;
}

function isEmail(text) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text);
}

// Form fields: label for messages and rules. Same approach as the wholesale inquiry form.
const BOOKING_FIELDS = {
  contactName: { label: 'Full name', required: true, max: 200, singleLine: true },
  email: {
    label: 'Email',
    required: true,
    max: 255,
    singleLine: true,
    normalize: (text) => text.toLowerCase(),
    check: (text) => (isEmail(text) ? null : 'Enter a valid email address'),
  },
  phone: { label: 'Phone', max: 50, singleLine: true },
  eventDate: {
    label: 'Event date',
    required: true,
    singleLine: true,
    max: 10,
    check: (text) => {
      if (!isIsoDate(text)) return 'Event date must be a date written as YYYY-MM-DD';
      return text < shopToday() ? 'Event date cannot be in the past' : null;
    },
  },
  guests: { label: 'Estimated guests', required: true, type: 'int', min: 1, max: 10000 },
  eventType: {
    label: 'Event type',
    required: true,
    max: 50,
    singleLine: true,
    check: (text) => (EVENT_TYPES.includes(text) ? null : `Event type must be one of: ${EVENT_TYPES.join(', ')}`),
  },
  location: { label: 'Event location', max: 200, singleLine: true },
  details: { label: 'Additional details', max: 5000 },
};

/** Returns { error } for the first problem, or { booking } with trimmed values. */
function readBooking(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { error: 'Send the request as a JSON object' };
  }
  const unknown = Object.keys(body).filter((key) => !BOOKING_FIELDS[key]);
  if (unknown.length > 0) return { error: `Unknown field: ${unknown.join(', ')}` };

  const booking = {};
  for (const [key, field] of Object.entries(BOOKING_FIELDS)) {
    const raw = body[key];

    if (field.type === 'int') {
      // The form sends a number input's text, so "12" is accepted as well as 12.
      const value = typeof raw === 'string' && /^\d+$/.test(raw.trim()) ? Number(raw.trim()) : raw;
      if (value === undefined || value === null || value === '') {
        return { error: `${field.label} is required` };
      }
      if (!Number.isInteger(value) || value < field.min || value > field.max) {
        return { error: `${field.label} must be a whole number from ${field.min} to ${field.max}` };
      }
      booking[key] = value;
      continue;
    }

    if (raw !== undefined && raw !== null && typeof raw !== 'string') {
      return { error: `${field.label} must be text` };
    }
    let text = typeof raw === 'string' ? raw.trim() : '';
    if (text === '') {
      if (field.required) return { error: `${field.label} is required` };
      booking[key] = null;
      continue;
    }
    if (text.length > field.max) return { error: `${field.label} must be ${field.max} characters or fewer` };
    if (field.singleLine && /[\r\n]/.test(text)) return { error: `${field.label} must be on one line` };
    if (field.normalize) text = field.normalize(text);
    if (field.check) {
      const problem = field.check(text);
      if (problem) return { error: problem };
    }
    booking[key] = text;
  }
  return { booking };
}

const SELECT_COLUMNS = `id, reference, user_id, contact_name, email, phone,
  DATE_FORMAT(event_date, '%Y-%m-%d') AS event_date, guests, event_type, location, details,
  status, admin_note, created_at, updated_at`;

/** Full shape, for the admin pages. */
function toAdminBooking(row) {
  return {
    id: row.id,
    reference: row.reference,
    userId: row.user_id,
    contactName: row.contact_name,
    email: row.email,
    phone: row.phone,
    eventDate: row.event_date,
    guests: row.guests,
    eventType: row.event_type,
    location: row.location,
    details: row.details,
    status: row.status,
    adminNote: row.admin_note,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/** What the customer may see about their own request: no ids, no admin note. */
function toPublicBooking(row) {
  return {
    reference: row.reference,
    contactName: row.contact_name,
    eventDate: row.event_date,
    guests: row.guests,
    eventType: row.event_type,
    location: row.location,
    details: row.details,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

// POST /api/events/bookings
// Body: contactName, email, eventDate (YYYY-MM-DD, today or later), guests (1-10000) and
// eventType are required. Optional: phone, location, details.
// Returns 201 { message, booking: { reference, status, ... } }, or 400 { error }.
async function submitBooking(req, res, next) {
  const parsed = readBooking(req.body);
  if (parsed.error) return res.status(400).json({ error: parsed.error });
  const { booking } = parsed;

  try {
    // A clash between two random references is very unlikely; try a few before giving up.
    for (let attempt = 0; attempt < 5; attempt++) {
      const reference = newReference();
      try {
        const [result] = await pool.query(
          `INSERT INTO event_bookings
             (reference, user_id, contact_name, email, phone, event_date, guests, event_type, location, details)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            reference,
            req.user ? req.user.id : null,
            booking.contactName,
            booking.email,
            booking.phone,
            booking.eventDate,
            booking.guests,
            booking.eventType,
            booking.location,
            booking.details,
          ]
        );
        const [[row]] = await pool.query(`SELECT ${SELECT_COLUMNS} FROM event_bookings WHERE id = ?`, [
          result.insertId,
        ]);
        return res.status(201).json({ message: THANK_YOU, booking: toPublicBooking(row) });
      } catch (err) {
        if (err.code !== 'ER_DUP_ENTRY') throw err;
      }
    }
    throw new Error('Could not create a unique booking reference');
  } catch (err) {
    return next(err);
  }
}

// GET /api/events/bookings/status?reference=K7Q2M9XD&email=you@example.com
// Returns 200 { booking } or 404 with one message for any mismatch.
async function checkBookingStatus(req, res, next) {
  const reference = typeof req.query.reference === 'string' ? req.query.reference.trim().toUpperCase() : '';
  const email = typeof req.query.email === 'string' ? req.query.email.trim().toLowerCase() : '';
  if (!reference || !email) {
    return res.status(400).json({ error: 'Enter your request reference and the email you used' });
  }
  if (reference.length !== REFERENCE_LENGTH) return res.status(404).json({ error: NOT_FOUND });

  try {
    const [rows] = await pool.query(`SELECT ${SELECT_COLUMNS} FROM event_bookings WHERE reference = ?`, [reference]);
    const row = rows[0];
    if (!row || row.email !== email) return res.status(404).json({ error: NOT_FOUND });
    return res.json({ booking: toPublicBooking(row) });
  } catch (err) {
    return next(err);
  }
}

// GET /api/admin/event-bookings   (admin and staff)
// Optional: ?status=pending|approved|declined, ?q= (name, email, reference, type, location),
// ?from= ?to= (event date, YYYY-MM-DD). Soonest event first.
async function listBookings(req, res, next) {
  const { status, q, from, to } = req.query;
  if (status !== undefined && !BOOKING_STATUSES.includes(status)) {
    return res.status(400).json({ error: `Status must be one of: ${BOOKING_STATUSES.join(', ')}` });
  }
  if (from !== undefined && !isIsoDate(from)) return res.status(400).json({ error: 'from must be YYYY-MM-DD' });
  if (to !== undefined && !isIsoDate(to)) return res.status(400).json({ error: 'to must be YYYY-MM-DD' });

  const where = [];
  const params = [];
  if (status) {
    where.push('status = ?');
    params.push(status);
  }
  if (from) {
    where.push('event_date >= ?');
    params.push(from);
  }
  if (to) {
    where.push('event_date <= ?');
    params.push(to);
  }
  const search = typeof q === 'string' ? q.trim() : '';
  if (search) {
    const like = `%${search.replace(/[\\%_]/g, '\\$&')}%`;
    where.push('(contact_name LIKE ? OR email LIKE ? OR reference LIKE ? OR event_type LIKE ? OR location LIKE ?)');
    params.push(like, like, like, like, like);
  }

  try {
    const [rows] = await pool.query(
      `SELECT ${SELECT_COLUMNS} FROM event_bookings
       ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
       ORDER BY event_date, id
       LIMIT 500`,
      params
    );
    return res.json({ bookings: rows.map(toAdminBooking) });
  } catch (err) {
    return next(err);
  }
}

// PATCH /api/admin/event-bookings/:id   (admin and staff)
// Body: { status?: 'pending'|'approved'|'declined', adminNote?: text or null }, at least one.
// Returns 200 { booking }, 400, or 404.
async function updateBooking(req, res, next) {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: 'Invalid booking id' });

  const body = req.body || {};
  const sets = [];
  const params = [];
  if (body.status !== undefined) {
    if (!BOOKING_STATUSES.includes(body.status)) {
      return res.status(400).json({ error: `Status must be one of: ${BOOKING_STATUSES.join(', ')}` });
    }
    sets.push('status = ?');
    params.push(body.status);
  }
  if (body.adminNote !== undefined) {
    if (body.adminNote !== null && typeof body.adminNote !== 'string') {
      return res.status(400).json({ error: 'Admin note must be text' });
    }
    const note = (body.adminNote || '').trim();
    if (note.length > 5000) return res.status(400).json({ error: 'Admin note must be 5000 characters or fewer' });
    sets.push('admin_note = ?');
    params.push(note || null);
  }
  if (sets.length === 0) return res.status(400).json({ error: 'Send a status or an admin note' });

  try {
    const [result] = await pool.query(`UPDATE event_bookings SET ${sets.join(', ')} WHERE id = ?`, [...params, id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Booking not found' });
    const [[row]] = await pool.query(`SELECT ${SELECT_COLUMNS} FROM event_bookings WHERE id = ?`, [id]);
    return res.json({ booking: toAdminBooking(row) });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  BOOKING_STATUSES,
  EVENT_TYPES,
  submitBooking,
  checkBookingStatus,
  listBookings,
  updateBooking,
};
