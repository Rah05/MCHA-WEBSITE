// Date and time display helpers for pop-ups and event requests.
// Dates from the API are 'YYYY-MM-DD' strings; noon keeps them on the same day in any US timezone.

export function parseDay(date) {
  return new Date(`${date}T12:00:00`)
}

// 'YYYY-MM-DD' for a Date, in the browser's timezone.
export function toIsoDay(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function addDays(date, days) {
  const d = parseDay(date)
  d.setDate(d.getDate() + days)
  return toIsoDay(d)
}

export function todayIso() {
  return toIsoDay(new Date())
}

// 'Fri, Dec 11'
export function shortDate(date) {
  return parseDay(date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
}

// 'Friday, December 11, 2026'
export function longDate(date) {
  return parseDay(date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
}

// '13:00' -> '1pm', '09:30' -> '9:30am'
export function clockTime(time) {
  const [h, m] = time.split(':').map(Number)
  const suffix = h >= 12 ? 'pm' : 'am'
  const hour = h % 12 || 12
  return m ? `${hour}:${String(m).padStart(2, '0')}${suffix}` : `${hour}${suffix}`
}

// '11:00', '16:00' -> '11am - 4pm' (the format the schedule page used before)
export function timeRange(start, end) {
  return `${clockTime(start)} - ${clockTime(end)}`
}
