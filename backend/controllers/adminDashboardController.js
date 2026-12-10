/**
 * Admin dashboard summary.
 *
 *   GET /api/admin/dashboard   admin/staff: everything the dashboard page shows, in one call
 *
 * Each section answers "what needs attention?": orders waiting on the team, sales so far,
 * new wholesale inquiries, event requests to answer, the next week of pop-ups, and products
 * running low. Lists are short; each one links to its full admin page.
 */
const pool = require('../db/pool');
const { shopToday, addDays } = require('../utils/shopTime');

// Same threshold as the admin products page (frontend/src/pages/AdminProducts.jsx).
const LOW_STOCK = 10;
// Orders that have been paid for and not cancelled or refunded count as sales.
const SOLD_STATUSES = ['paid', 'preparing', 'ready', 'fulfilled'];
// Orders the team still has to act on.
const OPEN_STATUSES = ['pending', 'paid', 'preparing', 'ready'];

/** Runs a query, or returns `fallback` if its table hasn't been created yet. */
async function queryOr(fallback, sql, params) {
  try {
    const [rows] = await pool.query(sql, params);
    return rows;
  } catch (err) {
    if (err.code === 'ER_NO_SUCH_TABLE') return fallback;
    throw err;
  }
}

// GET /api/admin/dashboard
async function getDashboard(req, res, next) {
  const today = shopToday();
  const weekEnd = addDays(today, 6);
  const monthAgo = addDays(today, -29);

  try {
    const [statusRows, salesRows, recentOrders, inquiryRows, bookingRows, nextBookings, popups, lowStock] =
      await Promise.all([
        queryOr([], 'SELECT status, COUNT(*) AS count FROM orders GROUP BY status'),
        queryOr(
          [],
          `SELECT COUNT(*) AS orders, COALESCE(SUM(total), 0) AS total FROM orders
           WHERE status IN (?) AND created_at >= ?`,
          [SOLD_STATUSES, monthAgo]
        ),
        queryOr(
          [],
          `SELECT id, customer_name, customer_email, order_type, status, total, created_at
           FROM orders ORDER BY created_at DESC, id DESC LIMIT 5`
        ),
        queryOr([], 'SELECT status, COUNT(*) AS count FROM wholesale_inquiries GROUP BY status'),
        queryOr([], 'SELECT status, COUNT(*) AS count FROM event_bookings GROUP BY status'),
        queryOr(
          [],
          `SELECT id, reference, contact_name, event_type, guests,
                  DATE_FORMAT(event_date, '%Y-%m-%d') AS event_date
           FROM event_bookings WHERE status = 'pending' AND event_date >= ?
           ORDER BY event_date, id LIMIT 5`,
          [today]
        ),
        queryOr(
          [],
          `SELECT id, name, short_name, area, DATE_FORMAT(event_date, '%Y-%m-%d') AS event_date,
                  TIME_FORMAT(start_time, '%H:%i') AS start_time, TIME_FORMAT(end_time, '%H:%i') AS end_time
           FROM popups WHERE status = 'scheduled' AND event_date BETWEEN ? AND ?
           ORDER BY event_date, start_time`,
          [today, weekEnd]
        ),
        queryOr(
          [],
          `SELECT id, name, category, stock FROM products
           WHERE is_available = TRUE AND stock_label IS NULL AND stock <= ?
           ORDER BY stock, name LIMIT 8`,
          [LOW_STOCK]
        ),
      ]);

    const countBy = (rows) => Object.fromEntries(rows.map((r) => [r.status, Number(r.count)]));
    const orderCounts = countBy(statusRows);
    const inquiryCounts = countBy(inquiryRows);
    const bookingCounts = countBy(bookingRows);

    return res.json({
      today,
      orders: {
        byStatus: orderCounts,
        open: OPEN_STATUSES.reduce((sum, s) => sum + (orderCounts[s] || 0), 0),
        total: Object.values(orderCounts).reduce((a, b) => a + b, 0),
        last30Days: { orders: Number(salesRows[0]?.orders || 0), sales: Number(salesRows[0]?.total || 0) },
        recent: recentOrders.map((o) => ({
          id: o.id,
          customer: o.customer_name || o.customer_email,
          type: o.order_type,
          status: o.status,
          total: Number(o.total),
          createdAt: o.created_at,
        })),
      },
      inquiries: {
        new: inquiryCounts.new || 0,
        contacted: inquiryCounts.contacted || 0,
        closed: inquiryCounts.closed || 0,
      },
      eventRequests: {
        pending: bookingCounts.pending || 0,
        approved: bookingCounts.approved || 0,
        declined: bookingCounts.declined || 0,
        nextPending: nextBookings.map((b) => ({
          id: b.id,
          reference: b.reference,
          contactName: b.contact_name,
          eventType: b.event_type,
          guests: b.guests,
          eventDate: b.event_date,
        })),
      },
      popups: {
        thisWeek: popups.map((p) => ({
          id: p.id,
          name: p.name,
          shortName: p.short_name,
          area: p.area,
          date: p.event_date,
          startTime: p.start_time,
          endTime: p.end_time,
        })),
      },
      lowStock: { threshold: LOW_STOCK, products: lowStock },
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { getDashboard, LOW_STOCK };
