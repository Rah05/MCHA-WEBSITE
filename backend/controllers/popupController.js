/**
 * Pop-ups on the public calendar (SCRUM-23: SCRUM-125 to SCRUM-130).
 *
 *   GET    /api/popups?from=&to=           anyone: scheduled pop-ups for the calendar
 *   GET    /api/admin/popups               admin/staff: every pop-up, with search and filters
 *   POST   /api/admin/popups               admin: add a pop-up, optionally every week for N weeks
 *   PATCH  /api/admin/popups/:id           admin: edit or cancel one day (or the rest of its series)
 *   DELETE /api/admin/popups/:id           admin: delete one day (or the rest of its series)
 *
 * One row is one pop-up day. A weekly pop-up is several rows sharing a series_id, so
 * moving or cancelling one date never touches the others unless the admin asks for it.
 * Cancelling keeps the row (status 'cancelled') so the admin can restore it; deleting
 * removes it for good.
 */
const crypto = require('crypto');
const pool = require('../db/pool');
const { shopToday, addDays, isIsoDate, daysBetween } = require('../utils/shopTime');

const POPUP_STATUSES = ['scheduled', 'cancelled'];
const MAX_REPEAT_WEEKS = 26;
const MAX_PUBLIC_RANGE_DAYS = 100;

const SELECT_COLUMNS = `id, name, short_name, area, address, map_query, description,
  DATE_FORMAT(event_date, '%Y-%m-%d') AS event_date,
  TIME_FORMAT(start_time, '%H:%i') AS start_time, TIME_FORMAT(end_time, '%H:%i') AS end_time,
  staff_needed, status, series_id`;

function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id >= 1 ? id : null;
}

function isTime(text) {
  return typeof text === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(text);
}

/** Shapes a popups row for the API (camelCase). */
function toPopup(row) {
  return {
    id: row.id,
    name: row.name,
    shortName: row.short_name,
    area: row.area,
    address: row.address,
    mapQuery: row.map_query || row.address,
    description: row.description,
    date: row.event_date,
    startTime: row.start_time,
    endTime: row.end_time,
    staffNeeded: row.staff_needed,
    status: row.status,
    seriesId: row.series_id,
  };
}

// Editable fields: API name -> column, label for messages, and rules.
const FIELDS = {
  name: { column: 'name', label: 'Location name', required: true, max: 150 },
  shortName: { column: 'short_name', label: 'Calendar label', required: true, max: 60 },
  area: { column: 'area', label: 'Area', required: true, max: 100 },
  address: { column: 'address', label: 'Address', required: true, max: 255 },
  mapQuery: { column: 'map_query', label: 'Map search', max: 255 },
  description: { column: 'description', label: 'Description', max: 2000, multiLine: true },
  date: { column: 'event_date', label: 'Date', required: true, type: 'date' },
  startTime: { column: 'start_time', label: 'Start time', required: true, type: 'time' },
  endTime: { column: 'end_time', label: 'End time', required: true, type: 'time' },
  staffNeeded: { column: 'staff_needed', label: 'Staff needed', type: 'int', min: 0, max: 50, default: 2 },
  status: { column: 'status', label: 'Status', type: 'status' },
};

/**
 * Checks the fields that are present. With `creating`, required fields must be there.
 * Returns { error } or { values } keyed by API name.
 */
function readPopup(body, { creating }) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { error: 'Send the pop-up as a JSON object' };
  }
  const allowed = new Set([...Object.keys(FIELDS), 'repeatWeeks', 'applyToSeries']);
  const unknown = Object.keys(body).filter((key) => !allowed.has(key));
  if (unknown.length > 0) return { error: `Unknown field: ${unknown.join(', ')}` };

  const values = {};
  for (const [key, field] of Object.entries(FIELDS)) {
    const present = Object.prototype.hasOwnProperty.call(body, key);
    if (!present) {
      if (creating && field.required) return { error: `${field.label} is required` };
      if (creating && field.default !== undefined) values[key] = field.default;
      continue;
    }
    const raw = body[key];

    if (field.type === 'int') {
      if (!Number.isInteger(raw) || raw < field.min || raw > field.max) {
        return { error: `${field.label} must be a whole number from ${field.min} to ${field.max}` };
      }
      values[key] = raw;
      continue;
    }
    if (field.type === 'status') {
      if (!POPUP_STATUSES.includes(raw)) return { error: `Status must be one of: ${POPUP_STATUSES.join(', ')}` };
      values[key] = raw;
      continue;
    }
    if (raw !== null && typeof raw !== 'string') return { error: `${field.label} must be text` };
    const text = typeof raw === 'string' ? raw.trim() : '';
    if (text === '') {
      if (field.required) return { error: `${field.label} is required` };
      values[key] = null;
      continue;
    }
    if (field.type === 'date') {
      if (!isIsoDate(text)) return { error: `${field.label} must be a date written as YYYY-MM-DD` };
    } else if (field.type === 'time') {
      if (!isTime(text)) return { error: `${field.label} must be a time written as HH:MM (24-hour)` };
    } else {
      if (text.length > field.max) return { error: `${field.label} must be ${field.max} characters or fewer` };
      if (!field.multiLine && /[\r\n]/.test(text)) return { error: `${field.label} must be on one line` };
    }
    values[key] = text;
  }
  return { values };
}

function duplicateMessage(date) {
  return `There is already a pop-up at this location starting at the same time on ${date}`;
}

// GET /api/popups?from=YYYY-MM-DD&to=YYYY-MM-DD   (public)
// Scheduled pop-ups only, for the calendar. Both dates are required, at most 100 days apart.
async function listPublicPopups(req, res, next) {
  const { from, to } = req.query;
  if (!isIsoDate(from) || !isIsoDate(to)) {
    return res.status(400).json({ error: 'from and to must be dates written as YYYY-MM-DD' });
  }
  const span = daysBetween(from, to);
  if (span < 0 || span > MAX_PUBLIC_RANGE_DAYS) {
    return res.status(400).json({ error: `to must be on or after from, and at most ${MAX_PUBLIC_RANGE_DAYS} days later` });
  }
  try {
    const [rows] = await pool.query(
      `SELECT ${SELECT_COLUMNS} FROM popups
       WHERE status = 'scheduled' AND event_date BETWEEN ? AND ?
       ORDER BY event_date, start_time, name`,
      [from, to]
    );
    // Staff numbers and series ids are for the team only.
    const popups = rows.map(toPopup).map(({ staffNeeded, seriesId, status, ...rest }) => rest);
    return res.json({ popups });
  } catch (err) {
    return next(err);
  }
}

// GET /api/admin/popups   (admin and staff)
// Optional: ?from= ?to= (YYYY-MM-DD; with neither, from today on), ?status=scheduled|cancelled,
// ?q= (matches name, label, area or address). At most 500 rows, soonest first.
async function listAdminPopups(req, res, next) {
  const { from, to, status, q } = req.query;
  if (from !== undefined && !isIsoDate(from)) return res.status(400).json({ error: 'from must be YYYY-MM-DD' });
  if (to !== undefined && !isIsoDate(to)) return res.status(400).json({ error: 'to must be YYYY-MM-DD' });
  if (status !== undefined && !POPUP_STATUSES.includes(status)) {
    return res.status(400).json({ error: `Status must be one of: ${POPUP_STATUSES.join(', ')}` });
  }

  const where = [];
  const params = [];
  const start = from || (to ? null : shopToday());
  if (start) {
    where.push('event_date >= ?');
    params.push(start);
  }
  if (to) {
    where.push('event_date <= ?');
    params.push(to);
  }
  if (status) {
    where.push('status = ?');
    params.push(status);
  }
  const search = typeof q === 'string' ? q.trim() : '';
  if (search) {
    where.push('(name LIKE ? OR short_name LIKE ? OR area LIKE ? OR address LIKE ?)');
    const like = `%${search.replace(/[\\%_]/g, '\\$&')}%`;
    params.push(like, like, like, like);
  }

  try {
    const [rows] = await pool.query(
      `SELECT ${SELECT_COLUMNS} FROM popups
       ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
       ORDER BY event_date, start_time, name
       LIMIT 500`,
      params
    );
    return res.json({ popups: rows.map(toPopup) });
  } catch (err) {
    return next(err);
  }
}

async function findPopup(id) {
  const [rows] = await pool.query(`SELECT ${SELECT_COLUMNS} FROM popups WHERE id = ?`, [id]);
  return rows[0] ? toPopup(rows[0]) : null;
}

// POST /api/admin/popups   (admin)
// Body: name, shortName, area, address, date, startTime, endTime are required.
// Optional: mapQuery, description, staffNeeded (default 2), repeatWeeks (1-26, default 1).
// With repeatWeeks > 1 the pop-up is added on the same weekday for that many weeks,
// all sharing one seriesId. Returns 201 { popups: [...] }.
async function createPopup(req, res, next) {
  const parsed = readPopup(req.body, { creating: true });
  if (parsed.error) return res.status(400).json({ error: parsed.error });
  const { values } = parsed;
  if (values.status) return res.status(400).json({ error: 'A new pop-up is always scheduled' });

  const repeatWeeks = req.body.repeatWeeks === undefined ? 1 : req.body.repeatWeeks;
  if (!Number.isInteger(repeatWeeks) || repeatWeeks < 1 || repeatWeeks > MAX_REPEAT_WEEKS) {
    return res.status(400).json({ error: `Repeat weeks must be a whole number from 1 to ${MAX_REPEAT_WEEKS}` });
  }
  if (values.endTime <= values.startTime) return res.status(400).json({ error: 'End time must be after start time' });
  if (values.date < shopToday()) return res.status(400).json({ error: 'Date cannot be in the past' });

  const seriesId = repeatWeeks > 1 ? crypto.randomUUID() : null;
  const dates = Array.from({ length: repeatWeeks }, (_, week) => addDays(values.date, week * 7));

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const ids = [];
    for (const date of dates) {
      const [result] = await connection.query(
        `INSERT INTO popups
           (name, short_name, area, address, map_query, description, event_date, start_time, end_time,
            staff_needed, series_id, created_by)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          values.name,
          values.shortName,
          values.area,
          values.address,
          values.mapQuery,
          values.description,
          date,
          values.startTime,
          values.endTime,
          values.staffNeeded,
          seriesId,
          req.user.id,
        ]
      );
      ids.push(result.insertId);
    }
    await connection.commit();

    const [rows] = await pool.query(`SELECT ${SELECT_COLUMNS} FROM popups WHERE id IN (?) ORDER BY event_date`, [ids]);
    return res.status(201).json({ popups: rows.map(toPopup) });
  } catch (err) {
    await connection.rollback();
    if (err.code === 'ER_DUP_ENTRY') {
      const date = dates.find((d) => err.message.includes(d)) || values.date;
      return res.status(409).json({ error: duplicateMessage(date) });
    }
    return next(err);
  } finally {
    connection.release();
  }
}

// PATCH /api/admin/popups/:id   (admin)
// Body: any of the create fields, plus status ('scheduled' | 'cancelled').
// applyToSeries: true also applies the change to the later days of the same weekly series
// (everything except the date). Returns 200 { popups: [...changed rows] }.
async function updatePopup(req, res, next) {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: 'Invalid pop-up id' });

  const parsed = readPopup(req.body, { creating: false });
  if (parsed.error) return res.status(400).json({ error: parsed.error });
  const { values } = parsed;
  if (Object.keys(values).length === 0) return res.status(400).json({ error: 'Nothing to change' });
  const applyToSeries = req.body.applyToSeries === true;
  if (applyToSeries && values.date) {
    return res.status(400).json({ error: 'Change the date one day at a time, not for the whole series' });
  }

  try {
    const current = await findPopup(id);
    if (!current) return res.status(404).json({ error: 'Pop-up not found' });

    const startTime = values.startTime || current.startTime;
    const endTime = values.endTime || current.endTime;
    if (endTime <= startTime) return res.status(400).json({ error: 'End time must be after start time' });
    if (values.date && values.date !== current.date && values.date < shopToday()) {
      return res.status(400).json({ error: 'Date cannot be in the past' });
    }

    const sets = [];
    const params = [];
    for (const [key, value] of Object.entries(values)) {
      sets.push(`${FIELDS[key].column} = ?`);
      params.push(value);
    }

    let scope = 'id = ?';
    let scopeParams = [id];
    if (applyToSeries && current.seriesId) {
      scope = 'series_id = ? AND event_date >= ?';
      scopeParams = [current.seriesId, current.date];
    }
    const [targets] = await pool.query(`SELECT id FROM popups WHERE ${scope}`, scopeParams);
    await pool.query(`UPDATE popups SET ${sets.join(', ')} WHERE ${scope}`, [...params, ...scopeParams]);

    const [rows] = await pool.query(`SELECT ${SELECT_COLUMNS} FROM popups WHERE id IN (?) ORDER BY event_date`, [
      targets.map((t) => t.id),
    ]);
    return res.json({ popups: rows.map(toPopup) });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: duplicateMessage(values.date || 'that date') });
    }
    return next(err);
  }
}

// DELETE /api/admin/popups/:id   (admin)
// ?series=future also deletes the later days of the same weekly series.
// Staff shifts linked to a deleted pop-up are kept, just unlinked.
// Returns 200 { deleted: [ids] }.
async function deletePopup(req, res, next) {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: 'Invalid pop-up id' });
  if (req.query.series !== undefined && req.query.series !== 'future') {
    return res.status(400).json({ error: "series must be 'future' when given" });
  }

  const connection = await pool.getConnection();
  try {
    const [[current]] = await connection.query(
      "SELECT id, series_id, DATE_FORMAT(event_date, '%Y-%m-%d') AS event_date FROM popups WHERE id = ?",
      [id]
    );
    if (!current) return res.status(404).json({ error: 'Pop-up not found' });

    let ids = [id];
    if (req.query.series === 'future' && current.series_id) {
      const [rows] = await connection.query('SELECT id FROM popups WHERE series_id = ? AND event_date >= ?', [
        current.series_id,
        current.event_date,
      ]);
      ids = rows.map((r) => r.id);
    }

    await connection.beginTransaction();
    await unlinkShifts(connection, ids);
    await connection.query('DELETE FROM popups WHERE id IN (?)', [ids]);
    await connection.commit();
    return res.json({ deleted: ids });
  } catch (err) {
    await connection.rollback().catch(() => {});
    return next(err);
  } finally {
    connection.release();
  }
}

/** Shifts keep their row when their pop-up goes away. Skipped if the shifts table isn't there. */
async function unlinkShifts(connection, ids) {
  try {
    await connection.query('UPDATE shifts SET popup_id = NULL WHERE popup_id IN (?)', [ids]);
  } catch (err) {
    if (err.code !== 'ER_NO_SUCH_TABLE' && err.code !== 'ER_BAD_FIELD_ERROR') throw err;
  }
}

module.exports = {
  POPUP_STATUSES,
  listPublicPopups,
  listAdminPopups,
  createPopup,
  updatePopup,
  deletePopup,
};
