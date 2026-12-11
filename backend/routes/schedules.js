// Staff-side routes: admin schedules, "My Schedule", clock in/out.
// Uses the shared pool and the auth middleware (requireAuth + requireRole).
const express = require('express');
const db = require('../db/pool');
const { requireAuth, requireRole, ROLES } = require('../middleware/auth');

const requireAdmin = requireRole(ROLES.ADMIN);
const requireStaff = requireRole(ROLES.ADMIN, ROLES.STAFF);

const router = express.Router();
const TYPES = ['Stand', 'Pop-up', 'Prep', 'Event'];

// db.js runs MySQL in UTC, so CURDATE() would flip to "tomorrow" every evening in Sacramento.
// Work out "today" in the shop's timezone instead and pass it in as a parameter.
const SHOP_TZ = process.env.SHOP_TIMEZONE || 'America/Los_Angeles';
const today = () => new Date().toLocaleDateString('en-CA', { timeZone: SHOP_TZ }); // YYYY-MM-DD

function weekRange(start) {
  const s = new Date(`${start}T00:00:00Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(start || '') || isNaN(s)) return null;
  const e = new Date(s);
  e.setUTCDate(e.getUTCDate() + 6);
  const f = (d) => d.toISOString().slice(0, 10);
  return { start: f(s), end: f(e) };
}

// ---------- Admin ----------

// GET /api/admin/schedules?week=YYYY-MM-DD  (Monday of the week)
router.get('/admin/schedules', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const range = weekRange(req.query.week);
    if (!range) return res.status(400).json({ error: 'week must be YYYY-MM-DD' });

    const [employees] = await db.query(
      `SELECT users.id,
              CONCAT(users.first_name, ' ', LEFT(users.last_name, 1), '.') AS name,
              roles.name AS title
         FROM users JOIN roles ON roles.id = users.role_id
        WHERE roles.name IN ('admin', 'staff')
        ORDER BY users.first_name`
    );
    const [shifts] = await db.query(
      `SELECT id, user_id, DATE_FORMAT(shift_date,'%Y-%m-%d') AS date,
              TIME_FORMAT(start_time,'%H:%i') AS start, TIME_FORMAT(end_time,'%H:%i') AS end,
              type, popup_id, published
         FROM shifts WHERE shift_date BETWEEN ? AND ? ORDER BY shift_date, start_time`,
      [range.start, range.end]
    );
    // Coverage needs the pop-ups table. Until it exists, the page still works and shows no coverage rows.
    let coverage = [];
    try {
      [coverage] = await db.query(
        `SELECT p.id, p.name, DATE_FORMAT(p.event_date,'%Y-%m-%d') AS date, p.staff_needed AS needed,
                COUNT(s.id) AS scheduled
           FROM popups p LEFT JOIN shifts s ON s.popup_id = p.id
          WHERE p.event_date BETWEEN ? AND ?
          GROUP BY p.id ORDER BY p.event_date`,
        [range.start, range.end]
      );
    } catch (err) {
      if (err.code !== 'ER_NO_SUCH_TABLE' && err.code !== 'ER_BAD_FIELD_ERROR') throw err;
    }
    res.json({ range, employees, shifts, coverage });
  } catch (err) { next(err); }
});

// POST /api/admin/shifts
router.post('/admin/shifts', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const { user_id, date, start, end, type, popup_id } = req.body;
    if (!user_id || !date || !start || !end) return res.status(400).json({ error: 'Missing fields' });
    if (!TYPES.includes(type)) return res.status(400).json({ error: 'Invalid shift type' });
    if (end <= start) return res.status(400).json({ error: 'End must be after start' });

    const [overlap] = await db.query(
      'SELECT id FROM shifts WHERE user_id=? AND shift_date=? AND start_time < ? AND end_time > ?',
      [user_id, date, end, start]
    );
    if (overlap.length) return res.status(409).json({ error: 'Shift overlaps an existing shift' });

    const [r] = await db.query(
      'INSERT INTO shifts (user_id, shift_date, start_time, end_time, type, popup_id) VALUES (?,?,?,?,?,?)',
      [user_id, date, start, end, type, popup_id || null]
    );
    res.status(201).json({ id: r.insertId });
  } catch (err) { next(err); }
});

// DELETE /api/admin/shifts/:id
router.delete('/admin/shifts/:id', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    await db.query('DELETE FROM shifts WHERE id=?', [req.params.id]);
    res.status(204).end();
  } catch (err) { next(err); }
});

// POST /api/admin/schedules/publish  { week }
router.post('/admin/schedules/publish', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const range = weekRange(req.body.week);
    if (!range) return res.status(400).json({ error: 'week must be YYYY-MM-DD' });
    const [r] = await db.query(
      'UPDATE shifts SET published=TRUE WHERE shift_date BETWEEN ? AND ?',
      [range.start, range.end]
    );
    res.json({ published: r.affectedRows });
  } catch (err) { next(err); }
});

// ---------- Staff ----------

// GET /api/me/schedule?week=YYYY-MM-DD  (published shifts only)
router.get('/me/schedule', requireAuth, requireStaff, async (req, res, next) => {
  try {
    const range = weekRange(req.query.week);
    if (!range) return res.status(400).json({ error: 'week must be YYYY-MM-DD' });
    const [shifts] = await db.query(
      `SELECT id, user_id, DATE_FORMAT(shift_date,'%Y-%m-%d') AS date,
              TIME_FORMAT(start_time,'%H:%i') AS start, TIME_FORMAT(end_time,'%H:%i') AS end, type
         FROM shifts WHERE user_id=? AND published=TRUE AND shift_date BETWEEN ? AND ?
        ORDER BY shift_date, start_time`,
      [req.user.id, range.start, range.end]
    );
    res.json({ range, shifts });
  } catch (err) { next(err); }
});

// GET /api/me/clock -> current status + today's shifts
router.get('/me/clock', requireAuth, requireStaff, async (req, res, next) => {
  try {
    const [open] = await db.query(
      'SELECT id, clock_in FROM time_entries WHERE user_id=? AND clock_out IS NULL ORDER BY clock_in DESC LIMIT 1',
      [req.user.id]
    );
    const [todayShifts] = await db.query(
      `SELECT id, TIME_FORMAT(start_time,'%H:%i') AS start, TIME_FORMAT(end_time,'%H:%i') AS end, type
         FROM shifts WHERE user_id=? AND published=TRUE AND shift_date=? ORDER BY start_time`,
      [req.user.id, today()]
    );
    res.json({ clockedIn: open.length > 0, since: open[0]?.clock_in || null, today: todayShifts });
  } catch (err) { next(err); }
});

router.post('/me/clock-in', requireAuth, requireStaff, async (req, res, next) => {
  try {
    const [open] = await db.query('SELECT id FROM time_entries WHERE user_id=? AND clock_out IS NULL', [req.user.id]);
    if (open.length) return res.status(409).json({ error: 'Already clocked in' });
    const [shift] = await db.query(
      'SELECT id FROM shifts WHERE user_id=? AND published=TRUE AND shift_date=? ORDER BY start_time LIMIT 1',
      [req.user.id, today()]
    );
    await db.query('INSERT INTO time_entries (user_id, shift_id, clock_in) VALUES (?,?,NOW())', [
      req.user.id, shift[0]?.id || null,
    ]);
    res.status(201).json({ clockedIn: true });
  } catch (err) { next(err); }
});

router.post('/me/clock-out', requireAuth, requireStaff, async (req, res, next) => {
  try {
    const [r] = await db.query(
      'UPDATE time_entries SET clock_out=NOW() WHERE user_id=? AND clock_out IS NULL',
      [req.user.id]
    );
    if (!r.affectedRows) return res.status(409).json({ error: 'Not clocked in' });
    res.json({ clockedIn: false });
  } catch (err) { next(err); }
});

module.exports = router;
