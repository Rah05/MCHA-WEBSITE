/**
 * Admin orders list (for the admin orders page, SCRUM-105).
 *
 *   GET /api/admin/orders   every order, newest first, for admin and staff
 *
 * GET /api/orders only returns the signed-in user's own orders, so the admin page had
 * nothing to load. To open one order with its items, the admin page keeps using
 * GET /api/orders/:orderId, which already lets admin and staff open any order; to change
 * a status it uses PATCH /api/orders/:id/status (SCRUM-103).
 *
 * Query parameters (all optional):
 *   status   one of the order statuses (pending, paid, preparing, ready, fulfilled, cancelled, refunded)
 *   type     retail | wholesale
 *   q        search: an order number, or part of the customer's email or name
 *   limit    1–100, default 50
 *   offset   0 or more, default 0
 *
 * Returns 200 {
 *   orders: [{ id, orderNumber, createdAt, updatedAt, status, orderType, customerName,
 *              customerEmail, userId, isGuest, total, itemCount }],
 *   total,                 how many orders match the filters (for paging)
 *   limit, offset,
 *   counts: { all, pending, paid, … }   orders per status for the same type/q, ignoring
 *                                       the status filter, so the page can label its tabs
 * }
 */
const pool = require('../db/pool');
const { STATUSES } = require('./orderStatusController');

const ORDER_TYPES = ['retail', 'wholesale'];
const DEFAULT_LIMIT = 50;
const MAX_LIMIT = 100;
const MAX_SEARCH_LENGTH = 100;
const ALLOWED_PARAMS = ['status', 'type', 'q', 'limit', 'offset'];

/** A whole number within [min, max], or null. Accepts the string forms query params arrive as. */
function parseWholeNumber(value, min, max) {
  if (typeof value !== 'string' || !/^\d+$/.test(value)) return null;
  const number = Number(value);
  return number >= min && number <= max ? number : null;
}

/** Escapes % and _ so a search for "50%" matches that text, not "50 followed by anything". */
function escapeLike(text) {
  return text.replace(/[\\%_]/g, (ch) => `\\${ch}`);
}

/**
 * Checks the query string. Returns { error } or { filters, limit, offset }.
 * Unknown or repeated parameters are rejected so a typo ("stauts=paid") isn't silently
 * ignored and an admin isn't shown every order while thinking the list is filtered.
 */
function readQuery(query) {
  const unknown = Object.keys(query).filter((key) => !ALLOWED_PARAMS.includes(key));
  if (unknown.length > 0) {
    return { error: `Unknown filter: ${unknown.join(', ')}` };
  }
  const repeated = Object.keys(query).filter((key) => Array.isArray(query[key]));
  if (repeated.length > 0) {
    return { error: `Use each filter once: ${repeated.join(', ')}` };
  }

  const { status, type, q } = query;
  if (status !== undefined && !STATUSES.includes(status)) {
    return { error: `status must be one of: ${STATUSES.join(', ')}` };
  }
  if (type !== undefined && !ORDER_TYPES.includes(type)) {
    return { error: `type must be one of: ${ORDER_TYPES.join(', ')}` };
  }
  const search = typeof q === 'string' ? q.trim() : '';
  if (search.length > MAX_SEARCH_LENGTH) {
    return { error: `Search must be ${MAX_SEARCH_LENGTH} characters or fewer` };
  }

  const limit = query.limit === undefined ? DEFAULT_LIMIT : parseWholeNumber(query.limit, 1, MAX_LIMIT);
  if (limit === null) {
    return { error: `limit must be a whole number from 1 to ${MAX_LIMIT}` };
  }
  const offset = query.offset === undefined ? 0 : parseWholeNumber(query.offset, 0, Number.MAX_SAFE_INTEGER);
  if (offset === null) {
    return { error: 'offset must be a whole number, 0 or more' };
  }

  return { filters: { status, type, search }, limit, offset };
}

/**
 * Builds the WHERE clause for type and search (and status, unless left out for the counts).
 * Every value is a ? placeholder; only fixed SQL text is joined in.
 */
function buildWhere({ status, type, search }, { includeStatus }) {
  const conditions = [];
  const values = [];

  if (includeStatus && status) {
    conditions.push('orders.status = ?');
    values.push(status);
  }
  if (type) {
    conditions.push('orders.order_type = ?');
    values.push(type);
  }
  if (search) {
    const like = `%${escapeLike(search)}%`;
    const searchParts = ['orders.customer_email LIKE ?', 'orders.customer_name LIKE ?'];
    const searchValues = [like, like];
    // "#123" or "123" also matches order number 123 exactly.
    const orderNumber = search.replace(/^#/, '');
    if (/^\d{1,10}$/.test(orderNumber)) {
      searchParts.unshift('orders.id = ?');
      searchValues.unshift(Number(orderNumber));
    }
    conditions.push(`(${searchParts.join(' OR ')})`);
    values.push(...searchValues);
  }

  return { where: conditions.length ? `WHERE ${conditions.join(' AND ')}` : '', values };
}

function toAdminOrderSummary(row) {
  return {
    id: row.id,
    orderNumber: row.id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    status: row.status,
    orderType: row.order_type,
    customerName: row.customer_name,
    customerEmail: row.customer_email,
    userId: row.user_id,
    isGuest: row.user_id === null,
    total: row.total,
    itemCount: Number(row.item_count),
  };
}

// GET /api/admin/orders (admin and staff)
async function listAllOrders(req, res, next) {
  const parsed = readQuery(req.query);
  if (parsed.error) {
    return res.status(400).json({ error: parsed.error });
  }
  const { filters, limit, offset } = parsed;

  try {
    const listed = buildWhere(filters, { includeStatus: true });

    // Item counts come from a grouped subquery, so the orders themselves aren't grouped
    // and LIMIT/OFFSET page over orders, not over order_items rows.
    const [rows] = await pool.query(
      `SELECT orders.id, orders.user_id, orders.customer_email, orders.customer_name,
              orders.order_type, orders.status, orders.total, orders.created_at, orders.updated_at,
              COALESCE(items.item_count, 0) AS item_count
       FROM orders
       LEFT JOIN (
         SELECT order_id, SUM(quantity) AS item_count FROM order_items GROUP BY order_id
       ) AS items ON items.order_id = orders.id
       ${listed.where}
       ORDER BY orders.created_at DESC, orders.id DESC
       LIMIT ? OFFSET ?`,
      [...listed.values, limit, offset]
    );

    const [[{ total }]] = await pool.query(
      `SELECT COUNT(*) AS total FROM orders ${listed.where}`,
      listed.values
    );

    // Per-status counts for the same type/search, ignoring the status filter.
    const counted = buildWhere(filters, { includeStatus: false });
    const [countRows] = await pool.query(
      `SELECT orders.status, COUNT(*) AS n FROM orders ${counted.where} GROUP BY orders.status`,
      counted.values
    );
    const counts = { all: 0 };
    for (const s of STATUSES) counts[s] = 0;
    for (const row of countRows) {
      counts[row.status] = Number(row.n);
      counts.all += Number(row.n);
    }

    return res.json({
      orders: rows.map(toAdminOrderSummary),
      total: Number(total),
      limit,
      offset,
      counts,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { listAllOrders, ORDER_TYPES, MAX_LIMIT };
