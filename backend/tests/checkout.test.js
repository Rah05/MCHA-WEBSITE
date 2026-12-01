// Cart quote and checkout tests (SCRUM-85, SCRUM-86). Run with: npm test
// Needs a working MySQL database from backend/.env (run `npm run db:setup` first).
require('dotenv').config();
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret';

const { describe, test, before, after } = require('node:test');
const assert = require('node:assert');
const pool = require('../db/pool');
const app = require('../server');
const { signToken } = require('../middleware/auth');

const TAG = 'checkout-test.example.com';
const PREFIX = 'checkout-test ';
const ids = {};
let token;
let userId;
let server;
let baseUrl;

async function post(path, body, authToken) {
  const headers = { 'Content-Type': 'application/json' };
  if (authToken) headers.Authorization = `Bearer ${authToken}`;
  const res = await fetch(baseUrl + path, { method: 'POST', headers, body: JSON.stringify(body) });
  return { status: res.status, body: await res.json().catch(() => ({})) };
}

async function addProduct(key, { price, stock = 0, stockLabel = null, available = true }) {
  const [result] = await pool.query(
    "INSERT INTO products (name, category, price, stock, stock_label, is_available) VALUES (?, 'Matcha', ?, ?, ?, ?)",
    [PREFIX + key, price, stock, stockLabel, available]
  );
  ids[key] = result.insertId;
}

const stockOf = async (key) => (await pool.query('SELECT stock FROM products WHERE id = ?', [ids[key]]))[0][0].stock;

// A name no other test file uses: test files run in parallel, and adminOrders.test.js
// searches orders by customer name.
const customer = (overrides = {}) => ({
  firstName: 'Checkout',
  lastName: 'Shopper',
  email: `Shopper@${TAG}`,
  phone: '(916) 555-0100',
  address: '6000 J Street',
  apartment: 'Apt 4',
  city: 'Sacramento',
  state: 'CA',
  zip: '95819',
  country: 'United States',
  ...overrides,
});

async function cleanUp() {
  await pool.query('DELETE FROM orders WHERE customer_email LIKE ?', [`%@${TAG}`]); // items and history go with them
  await pool.query('DELETE FROM products WHERE name LIKE ?', [`${PREFIX}%`]);
  await pool.query('DELETE FROM users WHERE email LIKE ?', [`%@${TAG}`]);
}

describe('cart quote and checkout API (SCRUM-85, SCRUM-86)', () => {
  before(async () => {
    await cleanUp();
    await addProduct('tea', { price: 30, stock: 10 });
    await addProduct('whisk', { price: 24.5, stock: 5 });
    await addProduct('latte', { price: 7, stockLabel: 'Made to order' }); // stock not tracked
    await addProduct('soldout', { price: 12, stock: 0 });
    await addProduct('hidden', { price: 18, stock: 9, available: false });
    await addProduct('last', { price: 64, stock: 1 });

    const [[role]] = await pool.query("SELECT id FROM roles WHERE name = 'customer'");
    const [u] = await pool.query('INSERT INTO users (email, password_hash, role_id) VALUES (?, ?, ?)', [
      `member@${TAG}`, 'not-a-real-hash', role.id,
    ]);
    userId = u.insertId;
    token = signToken({ id: userId });

    server = app.listen(0);
    baseUrl = `http://localhost:${server.address().port}`;
  });

  after(async () => {
    await cleanUp();
    server.closeAllConnections();
    server.close();
    await pool.end();
  });

  test('quote uses database prices, merges repeated products, and adds $5 shipping', async () => {
    const { status, body } = await post('/api/cart/quote', {
      items: [
        { productId: ids.whisk, quantity: 2 },
        { productId: ids.tea, quantity: 1 },
        { productId: ids.whisk, quantity: 1 },
        { productId: ids.latte, quantity: 2 },
      ],
    });
    assert.strictEqual(status, 200);
    assert.strictEqual(body.ok, true);
    assert.deepStrictEqual(
      body.items.map((i) => [i.productId, i.quantity, i.unitPrice, i.lineTotal]),
      [[ids.whisk, 3, 24.5, 73.5], [ids.tea, 1, 30, 30], [ids.latte, 2, 7, 14]]
    );
    assert.strictEqual(body.items[0].name, `${PREFIX}whisk`);
    assert.deepStrictEqual([body.subtotal, body.shipping, body.total], [117.5, 5, 122.5]);
    assert.strictEqual(body.items[2].stock, null, 'made-to-order items have no stock count');
  });

  test('quote flags sold out, low stock, hidden and missing products, and leaves them out of the totals', async () => {
    const { status, body } = await post('/api/cart/quote', {
      items: [
        { productId: ids.tea, quantity: 1 },
        { productId: ids.soldout, quantity: 1 },
        { productId: ids.whisk, quantity: 6 },
        { productId: ids.hidden, quantity: 1 },
        { productId: 999999999, quantity: 1 },
      ],
    });
    assert.strictEqual(status, 200);
    assert.strictEqual(body.ok, false);
    assert.deepStrictEqual(
      body.items.map((i) => i.problem),
      [null, 'Sold out', 'Only 5 left', 'This product is no longer available', 'This product is no longer available']
    );
    assert.deepStrictEqual([body.subtotal, body.shipping, body.total], [30, 5, 35]);
  });

  test('quote rejects bad carts with 400, including prices sent by the browser', async () => {
    const bad = [
      {},
      { items: [] },
      { items: [{ productId: ids.tea, quantity: 0 }] },
      { items: [{ productId: ids.tea, quantity: 100 }] },
      { items: [{ productId: ids.tea, quantity: 60 }, { productId: ids.tea, quantity: 60 }] },
      { items: [{ productId: String(ids.tea), quantity: 1 }] },
      { items: [{ productId: ids.tea, quantity: 1, price: 0.01 }] },
      { items: [{ productId: ids.tea, quantity: 1 }], coupon: 'FREE' },
    ];
    for (const body of bad) {
      const res = await post('/api/cart/quote', body);
      assert.strictEqual(res.status, 400, JSON.stringify(body));
      assert.ok(res.body.error, JSON.stringify(body));
    }
  });

  test('guest checkout saves a pending order with shipping details, copies items, and takes stock', async () => {
    const { status, body } = await post('/api/checkout', {
      items: [{ productId: ids.tea, quantity: 2 }, { productId: ids.latte, quantity: 1 }],
      customer: customer(),
    });
    assert.strictEqual(status, 201);
    const { order } = body;
    assert.strictEqual(order.status, 'pending');
    assert.deepStrictEqual([order.subtotal, order.shipping, order.total], [67, 5, 72]);
    assert.strictEqual(order.customerEmail, `shopper@${TAG}`, 'email is lowercased');

    const [[row]] = await pool.query('SELECT * FROM orders WHERE id = ?', [order.orderNumber]);
    assert.strictEqual(row.user_id, null, 'guest order');
    assert.strictEqual(row.customer_name, 'Checkout Shopper');
    assert.deepStrictEqual(
      [row.customer_phone, row.shipping_address, row.shipping_address2, row.shipping_city, row.shipping_state, row.shipping_zip, row.shipping_country],
      ['(916) 555-0100', '6000 J Street', 'Apt 4', 'Sacramento', 'CA', '95819', 'United States']
    );
    assert.deepStrictEqual([row.subtotal, row.shipping_cost, row.total, row.order_type], [67, 5, 72, 'retail']);

    const [items] = await pool.query(
      'SELECT product_id, product_name, unit_price, quantity FROM order_items WHERE order_id = ? ORDER BY id',
      [order.orderNumber]
    );
    assert.deepStrictEqual(items.map((i) => [i.product_id, i.unit_price, i.quantity]), [[ids.tea, 30, 2], [ids.latte, 7, 1]]);

    assert.strictEqual(await stockOf('tea'), 8, 'tracked stock goes down');
    assert.strictEqual(await stockOf('latte'), 0, 'made-to-order stock is untouched');

    const [history] = await pool.query('SELECT status, note FROM order_status_history WHERE order_id = ?', [order.orderNumber]);
    assert.deepStrictEqual(history.map((h) => [h.status, h.note]), [['pending', 'Order placed']]);
  });

  test('a signed-in checkout is linked to the account and shows in their order history', async () => {
    const placed = await post('/api/checkout', {
      items: [{ productId: ids.whisk, quantity: 1 }],
      customer: customer({ email: `member@${TAG}`, phone: '', apartment: '' }),
    }, token);
    assert.strictEqual(placed.status, 201);
    const [[row]] = await pool.query('SELECT user_id, customer_phone, shipping_address2 FROM orders WHERE id = ?', [placed.body.order.orderNumber]);
    assert.deepStrictEqual([row.user_id, row.customer_phone, row.shipping_address2], [userId, null, null], 'blank optional fields saved as null');

    const res = await fetch(`${baseUrl}/api/orders`, { headers: { Authorization: `Bearer ${token}` } });
    const history = await res.json();
    assert.ok(history.orders.some((o) => o.orderNumber === placed.body.order.orderNumber));
  });

  test('checkout returns 409 and saves nothing when the cart can no longer be bought', async () => {
    const teaBefore = await stockOf('tea');
    const [[{ n: ordersBefore }]] = await pool.query('SELECT COUNT(*) AS n FROM orders WHERE customer_email LIKE ?', [`%@${TAG}`]);

    const res = await post('/api/checkout', {
      items: [{ productId: ids.tea, quantity: 1 }, { productId: ids.soldout, quantity: 1 }],
      customer: customer(),
    });
    assert.strictEqual(res.status, 409);
    assert.match(res.body.error, /cart changed/);
    assert.strictEqual(res.body.items.find((i) => i.productId === ids.soldout).problem, 'Sold out');

    assert.strictEqual(await stockOf('tea'), teaBefore, 'no stock taken');
    const [[{ n: ordersAfter }]] = await pool.query('SELECT COUNT(*) AS n FROM orders WHERE customer_email LIKE ?', [`%@${TAG}`]);
    assert.strictEqual(Number(ordersAfter), Number(ordersBefore), 'no order saved');
  });

  test('checkout rejects missing or invalid contact and shipping details with 400', async () => {
    const items = [{ productId: ids.tea, quantity: 1 }];
    const bad = [
      [customer({ firstName: '  ' }), /First name is required/],
      [customer({ email: 'not-an-email' }), /valid email/],
      [customer({ zip: '!' }), /ZIP/],
      [customer({ phone: 'call me' }), /phone/],
      [customer({ city: 'Sac\nramento' }), /one line/],
      [customer({ coupon: 'FREE' }), /Unknown field: coupon/],
      [undefined, /customer/],
    ];
    for (const [details, message] of bad) {
      const res = await post('/api/checkout', { items, customer: details });
      assert.strictEqual(res.status, 400, JSON.stringify(details));
      assert.match(res.body.error, message);
    }
    assert.strictEqual((await post('/api/checkout', { items: [], customer: customer() })).status, 400);
  });

  test('two shoppers buying the last item at once: one order succeeds, the other gets 409', async () => {
    const attempt = (n) => post('/api/checkout', {
      items: [{ productId: ids.last, quantity: 1 }],
      customer: customer({ email: `racer${n}@${TAG}` }),
    });
    const results = await Promise.all([attempt(1), attempt(2)]);
    assert.deepStrictEqual(results.map((r) => r.status).sort(), [201, 409]);
    assert.strictEqual(await stockOf('last'), 0, 'stock never goes negative');
  });
});
