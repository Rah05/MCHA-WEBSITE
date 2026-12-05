// Admin orders list tests (GET /api/admin/orders, SCRUM-105). Run with: npm test
// Needs a working MySQL database from backend/.env (run `npm run db:setup` first).
require('dotenv').config();
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret';

const { describe, test, before, after } = require('node:test');
const assert = require('node:assert');
const pool = require('../db/pool');
const app = require('../server');
const { signToken } = require('../middleware/auth');

// Every test order and user uses this domain. Each list call searches for it (q=TAG),
// so other orders in the database can't change the counts these tests check.
const TAG = 'admin-orders-test.example.com';
const PRODUCT_NAME = 'admin-orders-test item';
const tokens = {};
const ids = {};
let server;
let baseUrl;

async function get(path, token) {
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  const res = await fetch(baseUrl + path, { headers });
  return { status: res.status, body: await res.json().catch(() => ({})) };
}

// List call scoped to this file's orders.
const list = (params = '', token = tokens.boss) => get(`/api/admin/orders?q=${TAG}${params ? `&${params}` : ''}`, token);

async function addUser(name, role) {
  const [[roleRow]] = await pool.query('SELECT id FROM roles WHERE name = ?', [role]);
  const [result] = await pool.query('INSERT INTO users (email, password_hash, role_id) VALUES (?, ?, ?)', [
    `${name}@${TAG}`,
    'not-a-real-hash',
    roleRow.id,
  ]);
  tokens[name] = signToken({ id: result.insertId });
  return result.insertId;
}

async function addOrder({ userId = null, name, email, type = 'retail', status, total, createdAt, items = [] }) {
  const [order] = await pool.query(
    `INSERT INTO orders (user_id, customer_email, customer_name, order_type, status, subtotal, total, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [userId, email, name, type, status, total, total, createdAt]
  );
  for (const quantity of items) {
    await pool.query(
      'INSERT INTO order_items (order_id, product_id, product_name, unit_price, quantity) VALUES (?, ?, ?, 10, ?)',
      [order.insertId, ids.product, 'Admin orders test item', quantity]
    );
  }
  return order.insertId;
}

async function cleanUp() {
  await pool.query('DELETE FROM orders WHERE customer_email LIKE ?', [`%@${TAG}`]); // items go with them
  await pool.query('DELETE FROM products WHERE name = ?', [PRODUCT_NAME]);
  await pool.query('DELETE FROM users WHERE email LIKE ?', [`%@${TAG}`]);
}

describe('admin orders list API (SCRUM-105)', () => {
  before(async () => {
    await cleanUp();
    const [product] = await pool.query(
      "INSERT INTO products (name, category, price, stock) VALUES (?, 'Matcha', 10, 100)",
      [PRODUCT_NAME]
    );
    ids.product = product.insertId;
    await addUser('boss', 'admin');
    await addUser('staffer', 'staff');
    const aliceId = await addUser('alice', 'customer');

    // Oldest to newest. Statuses: 2 paid, 1 pending, 1 fulfilled; 1 wholesale; 1 guest.
    ids.alicePaid = await addOrder({
      userId: aliceId, name: 'Alice Tanaka', email: `alice@${TAG}`,
      status: 'paid', total: 30, createdAt: '2026-11-01 10:00:00', items: [1],
    });
    ids.cafeWholesale = await addOrder({
      name: 'Koyo Cafe 50% Club', email: `orders@${TAG}`, type: 'wholesale',
      status: 'fulfilled', total: 420, createdAt: '2026-11-05 09:00:00', items: [5, 2],
    });
    ids.guestPending = await addOrder({
      name: 'Guest Buyer', email: `guest@${TAG}`,
      status: 'pending', total: 18, createdAt: '2026-11-10 15:30:00', items: [],
    });
    ids.alicePaid2 = await addOrder({
      userId: aliceId, name: 'Alice Tanaka', email: `alice@${TAG}`,
      status: 'paid', total: 64.5, createdAt: '2026-11-20 12:00:00', items: [2, 1],
    });

    server = app.listen(0);
    baseUrl = `http://localhost:${server.address().port}`;
  });

  after(async () => {
    await cleanUp();
    server.closeAllConnections();
    server.close();
    await pool.end();
  });

  test('only admin and staff can list every order', async () => {
    assert.strictEqual((await get('/api/admin/orders')).status, 401);
    assert.strictEqual((await list('', tokens.alice)).status, 403);
    assert.strictEqual((await list('', tokens.staffer)).status, 200);
    assert.strictEqual((await list('', tokens.boss)).status, 200);
  });

  test('lists every customer\'s orders newest first, with customer, total and item count', async () => {
    const { status, body } = await list();
    assert.strictEqual(status, 200);
    assert.deepStrictEqual(
      body.orders.map((o) => o.orderNumber),
      [ids.alicePaid2, ids.guestPending, ids.cafeWholesale, ids.alicePaid]
    );
    assert.strictEqual(body.total, 4);

    const newest = body.orders[0];
    assert.strictEqual(newest.customerName, 'Alice Tanaka');
    assert.strictEqual(newest.customerEmail, `alice@${TAG}`);
    assert.strictEqual(newest.total, 64.5);
    assert.strictEqual(newest.itemCount, 3, 'sums quantities, not rows');
    assert.strictEqual(newest.isGuest, false);

    const guest = body.orders.find((o) => o.id === ids.guestPending);
    assert.strictEqual(guest.isGuest, true);
    assert.strictEqual(guest.userId, null);
    assert.strictEqual(guest.itemCount, 0, 'an order with no items counts 0');
    assert.ok(!Number.isNaN(Date.parse(guest.createdAt)));
  });

  test('status filter narrows the list, and counts cover every status for the tabs', async () => {
    const { body } = await list('status=paid');
    assert.deepStrictEqual(body.orders.map((o) => o.id), [ids.alicePaid2, ids.alicePaid]);
    assert.strictEqual(body.total, 2);
    assert.deepStrictEqual(body.counts, {
      all: 4, pending: 1, paid: 2, preparing: 0, ready: 0, fulfilled: 1, cancelled: 0, refunded: 0,
    });
  });

  test('type filter returns wholesale or retail orders', async () => {
    const wholesale = await list('type=wholesale');
    assert.deepStrictEqual(wholesale.body.orders.map((o) => o.id), [ids.cafeWholesale]);
    assert.strictEqual(wholesale.body.orders[0].orderType, 'wholesale');
    assert.strictEqual(wholesale.body.counts.all, 1, 'counts follow the type filter');
    assert.strictEqual((await list('type=retail')).body.total, 3);
  });

  test('search finds an order by number, email or customer name', async () => {
    const byNumber = await get(`/api/admin/orders?q=${ids.guestPending}`, tokens.boss);
    assert.ok(byNumber.body.orders.some((o) => o.id === ids.guestPending), 'order number');
    const byHash = await get(`/api/admin/orders?q=%23${ids.guestPending}`, tokens.boss);
    assert.ok(byHash.body.orders.some((o) => o.id === ids.guestPending), '#order number');

    // Test files run in parallel, so another file's orders could share a name: look only
    // at this file's orders (its customer emails end in TAG).
    const byName = await get('/api/admin/orders?q=alice%20tanaka', tokens.boss);
    const ours = byName.body.orders.filter((o) => o.customerEmail.endsWith(`@${TAG}`));
    assert.deepStrictEqual(ours.map((o) => o.id), [ids.alicePaid2, ids.alicePaid], 'name, any case');

    const byEmail = await get(`/api/admin/orders?q=guest%40${TAG}`, tokens.boss);
    assert.deepStrictEqual(byEmail.body.orders.map((o) => o.id), [ids.guestPending]);
  });

  test('% and _ in a search are matched literally, not as wildcards', async () => {
    const percent = await get('/api/admin/orders?q=50%25%20Club', tokens.boss);
    assert.deepStrictEqual(percent.body.orders.map((o) => o.id), [ids.cafeWholesale]);
    const onlyPercent = await get('/api/admin/orders?q=%25&type=retail', tokens.boss);
    assert.ok(!onlyPercent.body.orders.some((o) => o.id === ids.alicePaid), 'a bare % does not match everything');
  });

  test('limit and offset page through the list, and total stays the full count', async () => {
    const page1 = await list('limit=2');
    const page2 = await list('limit=2&offset=2');
    assert.deepStrictEqual(page1.body.orders.map((o) => o.id), [ids.alicePaid2, ids.guestPending]);
    assert.deepStrictEqual(page2.body.orders.map((o) => o.id), [ids.cafeWholesale, ids.alicePaid]);
    assert.strictEqual(page1.body.total, 4);
    assert.deepStrictEqual([page2.body.limit, page2.body.offset], [2, 2]);
    assert.strictEqual((await list('offset=10')).body.orders.length, 0, 'past the end is an empty page');
  });

  test('bad filters are rejected with 400 instead of returning an unfiltered list', async () => {
    const bad = [
      'status=shipped',
      'type=bulk',
      'limit=0',
      'limit=101',
      'limit=abc',
      'offset=-1',
      'offset=1.5',
      'stauts=paid',
      'status=paid&status=pending',
    ];
    for (const params of bad) {
      const res = await list(params);
      assert.strictEqual(res.status, 400, params);
      assert.ok(res.body.error, params);
    }
    const longSearch = await get(`/api/admin/orders?q=${'x'.repeat(101)}`, tokens.boss);
    assert.strictEqual(longSearch.status, 400, 'search over 100 characters');
    assert.match(longSearch.body.error, /100 characters/);
  });
});
