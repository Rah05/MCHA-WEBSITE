// Order status API tests (SCRUM-103). Run with: npm test
// Needs a working MySQL database from backend/.env (run `npm run db:setup` first).
require('dotenv').config();
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret';

const { describe, test, before, after } = require('node:test');
const assert = require('node:assert');
const pool = require('../db/pool');
const app = require('../server');
const { signToken } = require('../middleware/auth');

const EMAIL_SUFFIX = '@order-status-test.example.com';
const users = {}; // name -> { id, token }
const orderIds = {};
let server;
let baseUrl;

async function request(method, path, token, body) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const res = await fetch(baseUrl + path, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return { status: res.status, body: await res.json() };
}

const get = (path, token) => request('GET', path, token);
const patch = (path, token, body) => request('PATCH', path, token, body);

async function addUser(name, role) {
  const [[roleRow]] = await pool.query('SELECT id FROM roles WHERE name = ?', [role]);
  const [result] = await pool.query('INSERT INTO users (email, password_hash, role_id) VALUES (?, ?, ?)', [
    `${name}${EMAIL_SUFFIX}`,
    'not-a-real-hash',
    roleRow.id,
  ]);
  users[name] = { id: result.insertId, token: signToken({ id: result.insertId }) };
}

async function addOrder(userId, status = 'pending') {
  const [order] = await pool.query(
    'INSERT INTO orders (user_id, customer_email, subtotal, total, status) VALUES (?, ?, 10, 10, ?)',
    [userId, `order${EMAIL_SUFFIX}`, status]
  );
  return order.insertId;
}

async function dbStatus(orderId) {
  const [[row]] = await pool.query('SELECT status FROM orders WHERE id = ?', [orderId]);
  return row.status;
}

async function cleanUp() {
  // Deleting the orders also deletes their status history (ON DELETE CASCADE)
  await pool.query('DELETE FROM orders WHERE customer_email = ?', [`order${EMAIL_SUFFIX}`]);
  await pool.query('DELETE FROM users WHERE email LIKE ?', [`%${EMAIL_SUFFIX}`]);
}

describe('order status API (SCRUM-103)', () => {
  before(async () => {
    await cleanUp();
    await addUser('alice', 'customer');
    await addUser('bob', 'customer');
    await addUser('staffer', 'staff');
    await addUser('boss', 'admin');

    orderIds.alice = await addOrder(users.alice.id, 'paid');
    orderIds.bob = await addOrder(users.bob.id, 'paid');
    orderIds.guest = await addOrder(null, 'paid');
    orderIds.flow = await addOrder(users.alice.id, 'pending');
    orderIds.done = await addOrder(users.alice.id, 'fulfilled');
    orderIds.cancelled = await addOrder(users.alice.id, 'cancelled');

    server = app.listen(0);
    baseUrl = `http://localhost:${server.address().port}`;
  });

  after(async () => {
    await cleanUp();
    server.closeAllConnections();
    server.close();
    await pool.end();
  });

  test('signed-out visitors get 401 on both routes', async () => {
    assert.strictEqual((await get(`/api/orders/${orderIds.alice}/status`)).status, 401);
    assert.strictEqual((await patch(`/api/orders/${orderIds.alice}/status`, null, { status: 'preparing' })).status, 401);
  });

  test('a customer can see the status of their own order', async () => {
    const { status, body } = await get(`/api/orders/${orderIds.alice}/status`, users.alice.token);
    assert.strictEqual(status, 200);
    assert.strictEqual(body.id, orderIds.alice);
    assert.strictEqual(body.status, 'paid');
    assert.ok(!Number.isNaN(Date.parse(body.updatedAt)), 'updatedAt is a date');
    assert.ok(Array.isArray(body.history));
  });

  test("a customer gets 404 for someone else's order, and for a guest order", async () => {
    assert.strictEqual((await get(`/api/orders/${orderIds.bob}/status`, users.alice.token)).status, 404);
    assert.strictEqual((await get(`/api/orders/${orderIds.guest}/status`, users.alice.token)).status, 404);
  });

  test('admin and staff can see any order status', async () => {
    assert.strictEqual((await get(`/api/orders/${orderIds.bob}/status`, users.boss.token)).status, 200);
    assert.strictEqual((await get(`/api/orders/${orderIds.guest}/status`, users.staffer.token)).status, 200);
  });

  test('a missing order is 404 and a bad order number is 400', async () => {
    assert.strictEqual((await get('/api/orders/999999999/status', users.boss.token)).status, 404);
    assert.strictEqual((await patch('/api/orders/999999999/status', users.boss.token, { status: 'paid' })).status, 404);
    for (const bad of ['abc', '0', '-5', '1.5']) {
      assert.strictEqual((await get(`/api/orders/${bad}/status`, users.boss.token)).status, 400, bad);
      assert.strictEqual((await patch(`/api/orders/${bad}/status`, users.boss.token, { status: 'paid' })).status, 400, bad);
    }
  });

  test('customers cannot change an order status, not even their own', async () => {
    const { status } = await patch(`/api/orders/${orderIds.alice}/status`, users.alice.token, { status: 'cancelled' });
    assert.strictEqual(status, 403);
    assert.strictEqual(await dbStatus(orderIds.alice), 'paid');
  });

  test('admin updates a status and it is saved with a note and who changed it', async () => {
    const { status, body } = await patch(`/api/orders/${orderIds.alice}/status`, users.boss.token, {
      status: 'preparing',
      note: '  Being packed now  ',
    });
    assert.strictEqual(status, 200);
    assert.strictEqual(body.status, 'preparing');
    assert.strictEqual(body.previousStatus, 'paid');
    assert.strictEqual(await dbStatus(orderIds.alice), 'preparing');

    const [rows] = await pool.query(
      'SELECT status, note, changed_by FROM order_status_history WHERE order_id = ?',
      [orderIds.alice]
    );
    assert.strictEqual(rows.length, 1);
    assert.strictEqual(rows[0].status, 'preparing');
    assert.strictEqual(rows[0].note, 'Being packed now');
    assert.strictEqual(rows[0].changed_by, users.boss.id);
  });

  test('staff can update a status, and the customer sees the change', async () => {
    const { status } = await patch(`/api/orders/${orderIds.bob}/status`, users.staffer.token, { status: 'preparing' });
    assert.strictEqual(status, 200);
    const seen = await get(`/api/orders/${orderIds.bob}/status`, users.bob.token);
    assert.strictEqual(seen.body.status, 'preparing');
    assert.strictEqual(seen.body.history.length, 1);
    assert.strictEqual(seen.body.history[0].status, 'preparing');
  });

  test('history lists every change in order', async () => {
    for (const next of ['paid', 'preparing', 'ready', 'fulfilled']) {
      const { status } = await patch(`/api/orders/${orderIds.flow}/status`, users.boss.token, { status: next });
      assert.strictEqual(status, 200, next);
    }
    const { body } = await get(`/api/orders/${orderIds.flow}/status`, users.alice.token);
    assert.strictEqual(body.status, 'fulfilled');
    assert.deepStrictEqual(
      body.history.map((h) => h.status),
      ['paid', 'preparing', 'ready', 'fulfilled']
    );
  });

  test('a status that does not exist, or is not text, is rejected with 400', async () => {
    const path = `/api/orders/${orderIds.done}/status`;
    for (const bad of [{ status: 'shipped' }, { status: 5 }, { status: null }, {}]) {
      assert.strictEqual((await patch(path, users.boss.token, bad)).status, 400, JSON.stringify(bad));
    }
    assert.strictEqual(await dbStatus(orderIds.done), 'fulfilled');
  });

  test('a change that makes no sense is rejected and nothing is saved', async () => {
    const back = await patch(`/api/orders/${orderIds.done}/status`, users.boss.token, { status: 'pending' });
    assert.strictEqual(back.status, 400);
    const revive = await patch(`/api/orders/${orderIds.cancelled}/status`, users.boss.token, { status: 'paid' });
    assert.strictEqual(revive.status, 400);
    assert.strictEqual(await dbStatus(orderIds.done), 'fulfilled');
    assert.strictEqual(await dbStatus(orderIds.cancelled), 'cancelled');
    const [rows] = await pool.query(
      'SELECT id FROM order_status_history WHERE order_id IN (?, ?)',
      [orderIds.done, orderIds.cancelled]
    );
    assert.strictEqual(rows.length, 0);
  });

  test('a note that is not text or is too long is rejected with 400', async () => {
    const path = `/api/orders/${orderIds.done}/status`;
    assert.strictEqual((await patch(path, users.boss.token, { status: 'refunded', note: 42 })).status, 400);
    assert.strictEqual(
      (await patch(path, users.boss.token, { status: 'refunded', note: 'x'.repeat(1001) })).status,
      400
    );
    assert.strictEqual(await dbStatus(orderIds.done), 'fulfilled');
  });
});
