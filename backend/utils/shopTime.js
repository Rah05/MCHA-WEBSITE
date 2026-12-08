/**
 * Dates in the shop's own timezone.
 *
 * The database runs in UTC (db/pool.js), so CURDATE() turns into "tomorrow" every evening
 * in Sacramento. Anything that asks "is this date in the past?" or "what's on today?"
 * should use these helpers and pass the date in as a query parameter instead.
 */
const SHOP_TZ = process.env.SHOP_TIMEZONE || 'America/Los_Angeles';

/** Today's date in the shop's timezone, as YYYY-MM-DD. */
function shopToday(now = new Date()) {
  return now.toLocaleDateString('en-CA', { timeZone: SHOP_TZ });
}

/** Adds whole days to a YYYY-MM-DD date and returns YYYY-MM-DD. */
function addDays(date, days) {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** True for a real calendar date written as YYYY-MM-DD (rejects 2026-02-30). */
function isIsoDate(text) {
  if (typeof text !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(text)) return false;
  const d = new Date(`${text}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === text;
}

/** Days from one YYYY-MM-DD date to another (negative if `to` is earlier). */
function daysBetween(from, to) {
  return Math.round((new Date(`${to}T00:00:00Z`) - new Date(`${from}T00:00:00Z`)) / 86400000);
}

module.exports = { SHOP_TZ, shopToday, addDays, isIsoDate, daysBetween };
