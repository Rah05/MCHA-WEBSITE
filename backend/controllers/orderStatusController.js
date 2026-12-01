const pool = require('../db/pool');

const STATUSES = ['pending', 'paid', 'preparing', 'ready', 'fulfilled', 'cancelled', 'refunded'];

// Which status can follow which. Staff can't jump an order backwards.
const TRANSITIONS = {
  pending: ['paid', 'cancelled'],
  paid: ['preparing', 'fulfilled', 'cancelled', 'refunded'],
  preparing: ['ready', 'cancelled'],
  ready: ['fulfilled', 'cancelled'],
  fulfilled: ['refunded'],
  cancelled: [],
  refunded: [],
};

const MAX_NOTE_LENGTH = 1000;

function parseOrderId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

// GET /orders/:id/status
// The order's owner, or admin/staff. Guest orders (no user_id) are visible to admin/staff only.
async function getOrderStatus(req, res, next) {
  try {
    const orderId = parseOrderId(req.params.id);
    if (!orderId) return res.status(400).json({ error: 'Order number must be a positive whole number' });

    const [rows] = await pool.query(
      'SELECT id, user_id, status, updated_at FROM orders WHERE id = ?',
      [orderId]
    );
    const order = rows[0];
    const isStaff = ['admin', 'staff'].includes(req.user.role);
    const isOwner = order && order.user_id !== null && order.user_id === req.user.id;
    // Same 404 for "not yours" and "doesn't exist", so order numbers can't be probed
    if (!order || (!isOwner && !isStaff)) return res.status(404).json({ error: 'Order not found' });

    const [history] = await pool.query(
      'SELECT status, created_at FROM order_status_history WHERE order_id = ? ORDER BY created_at, id',
      [orderId]
    );
    res.json({
      id: order.id,
      status: order.status,
      updatedAt: order.updated_at,
      history: history.map((h) => ({ status: h.status, at: h.created_at })),
    });
  } catch (err) {
    next(err);
  }
}

// PATCH /orders/:id/status   body: { status, note? }   (admin or staff)
async function updateOrderStatus(req, res, next) {
  const orderId = parseOrderId(req.params.id);
  if (!orderId) return res.status(400).json({ error: 'Order number must be a positive whole number' });

  const { status, note } = req.body || {};
  if (typeof status !== 'string' || !STATUSES.includes(status)) {
    return res.status(400).json({ error: `Status must be one of: ${STATUSES.join(', ')}` });
  }
  if (note !== undefined && note !== null && (typeof note !== 'string' || note.length > MAX_NOTE_LENGTH)) {
    return res.status(400).json({ error: `Note must be text of ${MAX_NOTE_LENGTH} characters or fewer` });
  }

  let conn;
  try {
    conn = await pool.getConnection();
    await conn.beginTransaction();

    // FOR UPDATE locks the row so two people changing the same order can't overlap
    const [rows] = await conn.query('SELECT status FROM orders WHERE id = ? FOR UPDATE', [orderId]);
    if (!rows[0]) {
      await conn.rollback();
      return res.status(404).json({ error: 'Order not found' });
    }
    const current = rows[0].status;
    if (!TRANSITIONS[current].includes(status)) {
      await conn.rollback();
      return res.status(400).json({ error: `An order that is ${current} cannot be changed to ${status}` });
    }

    await conn.query('UPDATE orders SET status = ? WHERE id = ?', [status, orderId]);
    await conn.query(
      'INSERT INTO order_status_history (order_id, status, note, changed_by) VALUES (?, ?, ?, ?)',
      [orderId, status, note ? note.trim() : null, req.user.id]
    );
    await conn.commit();
    res.json({ id: orderId, status, previousStatus: current });
  } catch (err) {
    if (conn) await conn.rollback().catch(() => {});
    next(err);
  } finally {
    if (conn) conn.release();
  }
}

module.exports = { getOrderStatus, updateOrderStatus, STATUSES, TRANSITIONS };
