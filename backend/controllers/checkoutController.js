/**
 * Cart and checkout (SCRUM-85, SCRUM-86).
 *
 *   POST /api/cart/quote   prices a cart with the real, current product data (SCRUM-85)
 *   POST /api/checkout     places the order: re-checks the cart, takes the items out of stock,
 *                          and saves the order and its items (SCRUM-86)
 *
 * The cart itself lives in the browser (frontend/src/utils/cart.js). The browser only says
 * which products and how many; every price, name and total comes from the database here,
 * so a cart edited in DevTools can't change what an order costs.
 *
 * Orders are saved as 'pending'. Card payment is SCRUM-87: once Square confirms a payment,
 * that work sets the order to 'paid' (PATCH /api/orders/:id/status already allows that).
 *
 * Stock: a product whose stock_label is set ('Made to order', 'Seasonal', …) isn't counted,
 * the same way the shop shows the label instead of a number. Every other product needs
 * enough stock, and checkout subtracts what was bought inside the same transaction that
 * saves the order, with the product rows locked, so two shoppers can't buy the last item.
 */
const pool = require('../db/pool');

const SHIPPING_FLAT_CENTS = 500; // $5.00 flat shipping on any non-empty order (matches the checkout page)
const MAX_LINES = 50;            // different products in one cart
const MAX_QUANTITY = 99;         // of one product

const CUSTOMER_FIELDS = {
  // Field names match the checkout form (frontend/src/pages/CheckoutPage.jsx).
  firstName: { label: 'First name', required: true, max: 100 },
  lastName: { label: 'Last name', required: true, max: 100 },
  email: { label: 'Email', required: true, max: 255 },
  phone: { label: 'Phone number', max: 50 },
  address: { label: 'Street address', required: true, max: 200 },
  apartment: { label: 'Apartment or suite', max: 100 },
  city: { label: 'City', required: true, max: 100 },
  state: { label: 'State', required: true, max: 100 },
  zip: { label: 'ZIP code', required: true, max: 20 },
  country: { label: 'Country', required: true, max: 100 },
};

const toCents = (price) => Math.round(Number(price) * 100);
const toDollars = (cents) => cents / 100;

function isWholeNumber(value, min, max) {
  return Number.isInteger(value) && value >= min && value <= max;
}

/**
 * Checks the cart lines: [{ productId, quantity }, …]. The same product twice is merged.
 * Returns { error } or { lines: [{ productId, quantity }] } in the order first seen.
 */
function readItems(items) {
  if (!Array.isArray(items) || items.length === 0) {
    return { error: 'Your cart is empty' };
  }
  if (items.length > MAX_LINES) {
    return { error: `A cart can have up to ${MAX_LINES} different products` };
  }
  const merged = new Map();
  for (const item of items) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) {
      return { error: 'Each cart item must be { productId, quantity }' };
    }
    const extra = Object.keys(item).filter((key) => key !== 'productId' && key !== 'quantity');
    if (extra.length > 0) {
      return { error: `Unknown cart item field: ${extra.join(', ')}` };
    }
    if (!isWholeNumber(item.productId, 1, Number.MAX_SAFE_INTEGER)) {
      return { error: 'productId must be a positive whole number' };
    }
    if (!isWholeNumber(item.quantity, 1, MAX_QUANTITY)) {
      return { error: `Quantity must be a whole number from 1 to ${MAX_QUANTITY}` };
    }
    merged.set(item.productId, (merged.get(item.productId) || 0) + item.quantity);
  }
  for (const [productId, quantity] of merged) {
    if (quantity > MAX_QUANTITY) {
      return { error: `Quantity must be a whole number from 1 to ${MAX_QUANTITY}` };
    }
    merged.set(productId, quantity);
  }
  return { lines: [...merged].map(([productId, quantity]) => ({ productId, quantity })) };
}

/** Checks the contact and shipping details. Returns { error } or { customer }. */
function readCustomer(customer) {
  if (!customer || typeof customer !== 'object' || Array.isArray(customer)) {
    return { error: 'Send your contact and shipping details as customer: { … }' };
  }
  const unknown = Object.keys(customer).filter((key) => !CUSTOMER_FIELDS[key]);
  if (unknown.length > 0) {
    return { error: `Unknown field: ${unknown.join(', ')}` };
  }
  const out = {};
  for (const [key, field] of Object.entries(CUSTOMER_FIELDS)) {
    const raw = customer[key];
    if (raw !== undefined && raw !== null && typeof raw !== 'string') {
      return { error: `${field.label} must be text` };
    }
    const text = typeof raw === 'string' ? raw.trim() : '';
    if (text === '') {
      if (field.required) return { error: `${field.label} is required` };
      out[key] = null;
      continue;
    }
    if (text.length > field.max) return { error: `${field.label} must be ${field.max} characters or fewer` };
    if (/[\r\n]/.test(text)) return { error: `${field.label} must be on one line` };
    out[key] = text;
  }
  out.email = out.email.toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(out.email)) return { error: 'Enter a valid email address' };
  if (out.phone && !/^[0-9+()\-.\s]{7,50}$/.test(out.phone)) return { error: 'Enter a valid phone number' };
  if (!/^[A-Za-z0-9][A-Za-z0-9 -]{1,18}[A-Za-z0-9]$/.test(out.zip)) return { error: 'Enter a valid ZIP code' };
  return { customer: out };
}

/**
 * Prices the cart lines against product rows (keyed by id). Never throws: each line says
 * whether it can be bought right now, and why not.
 */
function priceLines(lines, productsById) {
  let subtotalCents = 0;
  const items = lines.map(({ productId, quantity }) => {
    const product = productsById.get(productId);
    if (!product || !product.is_available) {
      return { productId, quantity, available: false, problem: 'This product is no longer available' };
    }
    const tracksStock = product.stock_label === null;
    let problem = null;
    if (tracksStock && product.stock === 0) problem = 'Sold out';
    else if (tracksStock && product.stock < quantity) problem = `Only ${product.stock} left`;

    const unitCents = toCents(product.price);
    const lineCents = unitCents * quantity;
    if (!problem) subtotalCents += lineCents;
    return {
      productId,
      name: product.name,
      unitPrice: toDollars(unitCents),
      quantity,
      lineTotal: toDollars(lineCents),
      imageUrl: product.image_url,
      stock: tracksStock ? product.stock : null,
      stockLabel: product.stock_label,
      available: problem === null,
      problem,
    };
  });
  const ok = items.every((item) => item.available);
  const shippingCents = subtotalCents > 0 ? SHIPPING_FLAT_CENTS : 0;
  return {
    ok,
    items,
    subtotalCents,
    shippingCents,
    totalCents: subtotalCents + shippingCents,
  };
}

async function loadProducts(conn, productIds, { lock }) {
  // Sorted, so concurrent checkouts lock rows in the same order and can't deadlock.
  const ids = [...productIds].sort((a, b) => a - b);
  const [rows] = await conn.query(
    `SELECT id, name, price, stock, stock_label, image_url, is_available
     FROM products WHERE id IN (?) ORDER BY id ${lock ? 'FOR UPDATE' : ''}`,
    [ids]
  );
  return new Map(rows.map((row) => [row.id, row]));
}

const toQuoteResponse = (priced) => ({
  ok: priced.ok,
  items: priced.items,
  subtotal: toDollars(priced.subtotalCents),
  shipping: toDollars(priced.shippingCents),
  total: toDollars(priced.totalCents),
});

// POST /api/cart/quote   body: { items: [{ productId, quantity }] }
// Returns { ok, items: [{ productId, name, unitPrice, quantity, lineTotal, imageUrl, stock,
// stockLabel, available, problem }], subtotal, shipping, total }. Totals count only lines
// that can be bought; ok is false if any line can't.
async function quoteCart(req, res, next) {
  const unknown = Object.keys(req.body || {}).filter((key) => key !== 'items');
  if (unknown.length > 0) return res.status(400).json({ error: `Unknown field: ${unknown.join(', ')}` });
  const parsed = readItems((req.body || {}).items);
  if (parsed.error) return res.status(400).json({ error: parsed.error });

  try {
    const products = await loadProducts(pool, parsed.lines.map((l) => l.productId), { lock: false });
    return res.json(toQuoteResponse(priceLines(parsed.lines, products)));
  } catch (err) {
    return next(err);
  }
}

// POST /api/checkout   body: { items: [{ productId, quantity }], customer: { firstName, lastName,
//   email, phone?, address, apartment?, city, state, zip, country } }
// 201 { order: { id, orderNumber, status: 'pending', subtotal, shipping, total, customerEmail, items } }
// 409 { error, items } if anything in the cart can no longer be bought; nothing is saved.
async function placeOrder(req, res, next) {
  const body = req.body || {};
  const unknown = Object.keys(body).filter((key) => key !== 'items' && key !== 'customer');
  if (unknown.length > 0) return res.status(400).json({ error: `Unknown field: ${unknown.join(', ')}` });
  const parsedItems = readItems(body.items);
  if (parsedItems.error) return res.status(400).json({ error: parsedItems.error });
  const parsedCustomer = readCustomer(body.customer);
  if (parsedCustomer.error) return res.status(400).json({ error: parsedCustomer.error });
  const { lines } = parsedItems;
  const { customer } = parsedCustomer;

  let conn;
  try {
    conn = await pool.getConnection();
    await conn.beginTransaction();

    const products = await loadProducts(conn, lines.map((l) => l.productId), { lock: true });
    const priced = priceLines(lines, products);
    if (!priced.ok) {
      await conn.rollback();
      return res.status(409).json({
        error: 'Some items in your cart changed. Please review your cart.',
        ...toQuoteResponse(priced),
      });
    }

    for (const { productId, quantity } of lines) {
      if (products.get(productId).stock_label === null) {
        await conn.query('UPDATE products SET stock = stock - ? WHERE id = ?', [quantity, productId]);
      }
    }

    const [order] = await conn.query(
      `INSERT INTO orders
         (user_id, customer_email, customer_name, customer_phone,
          shipping_address, shipping_address2, shipping_city, shipping_state, shipping_zip, shipping_country,
          order_type, status, subtotal, shipping_cost, total)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'retail', 'pending', ?, ?, ?)`,
      [
        req.user ? req.user.id : null,
        customer.email,
        `${customer.firstName} ${customer.lastName}`,
        customer.phone,
        customer.address,
        customer.apartment,
        customer.city,
        customer.state,
        customer.zip,
        customer.country,
        toDollars(priced.subtotalCents),
        toDollars(priced.shippingCents),
        toDollars(priced.totalCents),
      ]
    );
    const orderId = order.insertId;

    for (const item of priced.items) {
      await conn.query(
        'INSERT INTO order_items (order_id, product_id, product_name, unit_price, quantity) VALUES (?, ?, ?, ?, ?)',
        [orderId, item.productId, item.name, item.unitPrice, item.quantity]
      );
    }
    // First entry in the order's status timeline (SCRUM-103/104).
    await conn.query(
      'INSERT INTO order_status_history (order_id, status, note, changed_by) VALUES (?, ?, ?, ?)',
      [orderId, 'pending', 'Order placed', req.user ? req.user.id : null]
    );

    await conn.commit();
    return res.status(201).json({
      order: {
        id: orderId,
        orderNumber: orderId,
        status: 'pending',
        subtotal: toDollars(priced.subtotalCents),
        shipping: toDollars(priced.shippingCents),
        total: toDollars(priced.totalCents),
        customerEmail: customer.email,
        items: priced.items.map(({ productId, name, unitPrice, quantity, lineTotal }) => ({
          productId, name, unitPrice, quantity, lineTotal,
        })),
      },
    });
  } catch (err) {
    if (conn) await conn.rollback().catch(() => {});
    return next(err);
  } finally {
    if (conn) conn.release();
  }
}

module.exports = { quoteCart, placeOrder, SHIPPING_FLAT_CENTS, MAX_QUANTITY, MAX_LINES };
