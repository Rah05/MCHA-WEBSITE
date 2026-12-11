// Event booking request tests (SCRUM-24: SCRUM-70, SCRUM-71, SCRUM-73). Run with: npm test
// Needs a working MySQL database from backend/.env (run `npm run db:setup` first).
require('dotenv').config();
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret';

const { describe, test, before, beforeEach, after } = require('node:test');
const assert = require('node:assert');
const pool = require('../db/pool');
const app = require('../server');
const { signToken } = require('../middleware/auth');
const { shopToday, addDays } = require('../utils/shopTime');

const EMAIL_SUFFIX = '@bookings-test.example.com';
const tokens = {};
const userIds = {};
let server;
let baseUrl;

async function call(method, path, { token, body } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const res = await fetch(baseUrl + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  return { status: res.status, body: await res.json().catch(() => ({})) };
}

async function addUser(name, role) {
  const [[roleRow]] = await pool.query('SELECT id FROM roles WHERE name = ?', [role]);
  const [result] = await pool.query('INSERT INTO users (email, password_hash, role_id) VALUES (?, ?, ?)', [
    `${name}${EMAIL_SUFFIX}`,
    'not-a-real-hash',
    roleRow.id,
  ]);
  userIds[name] = result.insertId;
  tokens[name] = signToken({ id: result.insertId });
}

function form(overrides = {}) {
  return {
    contactName: 'Mina Sato',
    email: `mina${EMAIL_SUFFIX}`,
    eventDate: addDays(shopToday(), 30),
    guests: 40,
    eventType: 'Birthday Party',
    ...overrides,
  };
}

const submit = (body, token) => call('POST', '/api/events/bookings', { token, body });
const status = (reference, email) =>
  call('GET', `/api/events/bookings/status?reference=${encodeURIComponent(reference)}&email=${encodeURIComponent(email)}`);

async function cleanUp() {
  await pool.query('DELETE FROM event_bookings WHERE email LIKE ?', [`%${EMAIL_SUFFIX}`]);
  await pool.query('DELETE FROM users WHERE email LIKE ?', [`%${EMAIL_SUFFIX}`]);
}

describe('Event booking requests', () => {
  before(async () => {
    await cleanUp();
    await addUser('boss', 'admin');
    await addUser('staffer', 'staff');
    await addUser('shopper', 'customer');
    server = app.listen(0);
    baseUrl = `http://localhost:${server.address().port}`;
  });

  beforeEach(async () => {
    await pool.query('DELETE FROM event_bookings WHERE email LIKE ?', [`%${EMAIL_SUFFIX}`]);
  });

  after(async () => {
    await cleanUp();
    server.close();
    await pool.end();
  });

  test('a guest sends the form and it is saved as pending with a reference', async () => {
    const res = await submit(form({ phone: '916-555-0100', location: 'Midtown', details: 'Matcha bar\nfor 2 hours', guests: '40' }));
    assert.strictEqual(res.status, 201);
    const { booking } = res.body;
    assert.match(booking.reference, /^[A-HJKMNP-Z2-9]{8}$/);
    assert.strictEqual(booking.status, 'pending');
    assert.strictEqual(booking.guests, 40, 'a number typed as text is accepted');
    assert.strictEqual(booking.id, undefined, 'the row id is not shown');
    assert.strictEqual(booking.adminNote, undefined);

    const [[row]] = await pool.query('SELECT * FROM event_bookings WHERE reference = ?', [booking.reference]);
    assert.deepStrictEqual([row.user_id, row.location, row.details], [null, 'Midtown', 'Matcha bar\nfor 2 hours']);
  });

  test('a signed-in customer is linked to the request', async () => {
    const res = await submit(form(), tokens.shopper);
    const [[row]] = await pool.query('SELECT user_id FROM event_bookings WHERE reference = ?', [res.body.booking.reference]);
    assert.strictEqual(row.user_id, userIds.shopper);
  });

  test('bad input is rejected and nothing is saved', async () => {
    const bad = [
      form({ contactName: '' }),
      form({ email: 'not-an-email' }),
      form({ eventDate: addDays(shopToday(), -1) }),
      form({ eventDate: '2026-13-01' }),
      form({ guests: 0 }),
      form({ guests: 2.5 }),
      form({ guests: 'lots' }),
      form({ eventType: 'Rave' }),
      form({ contactName: 'Mina\nBcc: someone' }),
      { ...form(), status: 'approved' },
    ];
    for (const body of bad) {
      assert.strictEqual((await submit(body)).status, 400, JSON.stringify(body));
    }
    const [[{ count }]] = await pool.query('SELECT COUNT(*) AS count FROM event_bookings WHERE email LIKE ?', [`%${EMAIL_SUFFIX}`]);
    assert.strictEqual(count, 0);
  });

  test('the customer checks the status with the reference and the same email', async () => {
    const { reference } = (await submit(form())).body.booking;

    const found = await status(reference.toLowerCase(), `  MINA${EMAIL_SUFFIX.toUpperCase()} `);
    assert.strictEqual(found.status, 200);
    assert.strictEqual(found.body.booking.status, 'pending');

    const wrongEmail = await status(reference, `someone${EMAIL_SUFFIX}`);
    const wrongRef = await status('ZZZZZZZZ', `mina${EMAIL_SUFFIX}`);
    assert.strictEqual(wrongEmail.status, 404);
    assert.strictEqual(wrongRef.status, 404);
    assert.strictEqual(wrongEmail.body.error, wrongRef.body.error, 'the reply never says which part was wrong');
    assert.strictEqual((await call('GET', '/api/events/bookings/status')).status, 400);
  });

  test('admins and staff review requests; the customer sees the new status but not the note', async () => {
    const { reference } = (await submit(form())).body.booking;
    const list = await call('GET', '/api/admin/event-bookings', { token: tokens.staffer });
    assert.strictEqual(list.status, 200);
    const mine = list.body.bookings.find((b) => b.reference === reference);
    assert.ok(mine);

    const path = `/api/admin/event-bookings/${mine.id}`;
    const approved = await call('PATCH', path, { token: tokens.boss, body: { status: 'approved', adminNote: ' Bring 2 staff ' } });
    assert.strictEqual(approved.status, 200);
    assert.deepStrictEqual([approved.body.booking.status, approved.body.booking.adminNote], ['approved', 'Bring 2 staff']);

    const seen = await status(reference, `mina${EMAIL_SUFFIX}`);
    assert.strictEqual(seen.body.booking.status, 'approved');
    assert.strictEqual(seen.body.booking.adminNote, undefined);

    const noteOnly = await call('PATCH', path, { token: tokens.staffer, body: { adminNote: '' } });
    assert.deepStrictEqual([noteOnly.body.booking.status, noteOnly.body.booking.adminNote], ['approved', null]);
  });

  test('only admins and staff can list or change requests', async () => {
    const { reference } = (await submit(form())).body.booking;
    const [[row]] = await pool.query('SELECT id FROM event_bookings WHERE reference = ?', [reference]);
    const path = `/api/admin/event-bookings/${row.id}`;

    assert.strictEqual((await call('GET', '/api/admin/event-bookings')).status, 401);
    assert.strictEqual((await call('GET', '/api/admin/event-bookings', { token: tokens.shopper })).status, 403);
    assert.strictEqual((await call('PATCH', path, { token: tokens.shopper, body: { status: 'approved' } })).status, 403);
    assert.strictEqual((await call('PATCH', path, { token: tokens.boss, body: { status: 'maybe' } })).status, 400);
    assert.strictEqual((await call('PATCH', path, { token: tokens.boss, body: {} })).status, 400);
    assert.strictEqual((await call('PATCH', '/api/admin/event-bookings/999999999', { token: tokens.boss, body: { status: 'approved' } })).status, 404);
    const [[after]] = await pool.query('SELECT status FROM event_bookings WHERE id = ?', [row.id]);
    assert.strictEqual(after.status, 'pending', 'rejected updates changed nothing');
  });

  test('the admin list filters by status, search text and date', async () => {
    const soon = addDays(shopToday(), 10);
    const later = addDays(shopToday(), 90);
    const a = (await submit(form({ contactName: 'Hana Lee', eventType: 'Wedding', eventDate: later }))).body.booking;
    await submit(form({ contactName: 'Jordan Miles', email: `jordan${EMAIL_SUFFIX}`, location: 'Folsom', eventDate: soon }));
    const [[rowA]] = await pool.query('SELECT id FROM event_bookings WHERE reference = ?', [a.reference]);
    await call('PATCH', `/api/admin/event-bookings/${rowA.id}`, { token: tokens.boss, body: { status: 'declined' } });

    const names = async (query) =>
      (await call('GET', `/api/admin/event-bookings?${query}`, { token: tokens.boss })).body.bookings
        .filter((b) => b.email.endsWith(EMAIL_SUFFIX))
        .map((b) => b.contactName);

    assert.deepStrictEqual(await names('status=declined'), ['Hana Lee']);
    assert.deepStrictEqual(await names('q=folsom'), ['Jordan Miles']);
    assert.deepStrictEqual(await names(`q=${a.reference}`), ['Hana Lee']);
    assert.deepStrictEqual(await names('q=wedding'), ['Hana Lee']);
    assert.deepStrictEqual(await names(`to=${addDays(soon, 1)}`), ['Jordan Miles']);
    assert.deepStrictEqual(await names(''), ['Jordan Miles', 'Hana Lee'], 'soonest event first');
    assert.strictEqual((await call('GET', '/api/admin/event-bookings?status=lost', { token: tokens.boss })).status, 400);
  });
});
