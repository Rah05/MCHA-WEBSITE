// Admin dashboard summary tests. Run with: npm test
// Needs a working MySQL database from backend/.env (run `npm run db:setup` first).
// npm test runs the test files at the same time against one database, so other files may
// add or remove orders while this runs. These tests check that the rows added here show up
// in the lists, and that counts include them, rather than expecting exact totals.
require('dotenv').config();
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret';

const { describe, test, before, after } = require('node:test');
const assert = require('node:assert');
const pool = require('../db/pool');
const app = require('../server');
const { signToken } = require('../middleware/auth');
const { shopToday, addDays } = require('../utils/shopTime');

const EMAIL_SUFFIX = '@dashboard-test.example.com';
const TAG = '[dashboard-test]';
const tokens = {};
let server;
let baseUrl;

async function call(path, token) {
  const res = await fetch(baseUrl + path, { headers: token ? { Authorization: `Bearer ${token}` } : {} });
  return { status: res.status, body: await res.json().catch(() => ({})) };
}

async function addUser(name, role) {
  const [[roleRow]] = await pool.query('SELECT id FROM roles WHERE name = ?', [role]);
  const [result] = await pool.query('INSERT INTO users (email, password_hash, role_id) VALUES (?, ?, ?)', [
    `${name}${EMAIL_SUFFIX}`,
    'not-a-real-hash',
    roleRow.id,
  ]);
  tokens[name] = signToken({ id: result.insertId });
}

async function cleanUp() {
  await pool.query('DELETE FROM orders WHERE customer_email LIKE ?', [`%${EMAIL_SUFFIX}`]);
  await pool.query('DELETE FROM wholesale_inquiries WHERE email LIKE ?', [`%${EMAIL_SUFFIX}`]);
  await pool.query('DELETE FROM event_bookings WHERE email LIKE ?', [`%${EMAIL_SUFFIX}`]);
  await pool.query('DELETE FROM popups WHERE name LIKE ?', [`%${TAG}`]);
  await pool.query('DELETE FROM products WHERE name LIKE ?', [`%${TAG}`]);
  await pool.query('DELETE FROM users WHERE email LIKE ?', [`%${EMAIL_SUFFIX}`]);
}

describe('Admin dashboard', () => {
  before(async () => {
    await cleanUp();
    await addUser('boss', 'admin');
    await addUser('staffer', 'staff');
    await addUser('shopper', 'customer');
    server = app.listen(0);
    baseUrl = `http://localhost:${server.address().port}`;
  });

  after(async () => {
    await cleanUp();
    server.close();
    await pool.end();
  });

  test('only admins and staff can see it', async () => {
    assert.strictEqual((await call('/api/admin/dashboard')).status, 401);
    assert.strictEqual((await call('/api/admin/dashboard', tokens.shopper)).status, 403);
    assert.strictEqual((await call('/api/admin/dashboard', tokens.staffer)).status, 200);
  });

  test('counts and lists follow what is in the database', async () => {
    const first = (await call('/api/admin/dashboard', tokens.boss)).body;
    assert.strictEqual(first.today, shopToday());

    // Two orders: one paid (counts as a sale), one cancelled (does not).
    const addOrder = (status, total) =>
      pool.query(
        `INSERT INTO orders (customer_email, customer_name, status, subtotal, total) VALUES (?, ?, ?, ?, ?)`,
        [`buyer${EMAIL_SUFFIX}`, `Buyer ${TAG}`, status, total, total]
      );
    await addOrder('paid', 30);
    await addOrder('cancelled', 99);
    await pool.query(
      `INSERT INTO wholesale_inquiries (contact_name, email, business_name, business_type, location)
       VALUES ('Ann', ?, 'Cafe', 'Cafe or coffee shop', 'Davis, CA')`,
      [`ann${EMAIL_SUFFIX}`]
    );
    await pool.query(
      `INSERT INTO event_bookings (reference, contact_name, email, event_date, guests, event_type)
       VALUES ('DASHTEST', ?, ?, ?, 30, 'Wedding')`,
      [`Lee ${TAG}`, `lee${EMAIL_SUFFIX}`, addDays(shopToday(), 5)]
    );
    await pool.query(
      `INSERT INTO popups (name, short_name, area, address, event_date, start_time, end_time)
       VALUES (?, 'Dash Park', 'Davis', '1 Dash Rd', ?, '09:00', '12:00'),
              (?, 'Far Park', 'Davis', '2 Dash Rd', ?, '09:00', '12:00')`,
      [`Dash Park ${TAG}`, addDays(shopToday(), 2), `Far Park ${TAG}`, addDays(shopToday(), 20)]
    );
    await pool.query(
      `INSERT INTO products (name, category, price, stock, is_available) VALUES (?, 'Matcha', 10, 1, TRUE), (?, 'Matcha', 10, 1, FALSE)`,
      [`Almost Gone ${TAG}`, `Hidden ${TAG}`]
    );

    const now = (await call('/api/admin/dashboard', tokens.boss)).body;
    assert.ok(now.orders.byStatus.paid >= 1 && now.orders.byStatus.cancelled >= 1);
    assert.ok(now.orders.open >= 1);
    assert.ok(now.orders.last30Days.orders >= 1 && now.orders.last30Days.sales >= 30, 'the paid order counts as a sale');
    assert.ok(now.orders.recent.some((o) => o.customer === `Buyer ${TAG}`));
    assert.ok(now.inquiries.new >= 1);
    assert.ok(now.eventRequests.pending >= 1);
    assert.ok(now.eventRequests.nextPending.some((b) => b.reference === 'DASHTEST'));

    const weekNames = now.popups.thisWeek.map((p) => p.shortName);
    assert.ok(weekNames.includes('Dash Park'));
    assert.ok(!weekNames.includes('Far Park'), 'only the next 7 days');

    const low = now.lowStock.products.map((p) => p.name);
    assert.ok(low.includes(`Almost Gone ${TAG}`));
    assert.ok(!low.includes(`Hidden ${TAG}`), 'hidden products are not counted');
  });
});
