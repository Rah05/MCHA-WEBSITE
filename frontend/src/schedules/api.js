import { getSessionToken } from '../api/auth';

const BASE = import.meta.env.VITE_API_URL || '';

export async function api(path, options = {}) {
  const res = await fetch(`${BASE}/api${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${getSessionToken() || ''}`,
      ...(options.headers || {}),
    },
  });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

// Week helpers (weeks start Monday, dates are YYYY-MM-DD strings)
export function mondayOf(date = new Date()) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d.toISOString().slice(0, 10);
}
export function addDays(iso, n) {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
export function weekDays(start) {
  return Array.from({ length: 7 }, (_, i) => addDays(start, i));
}
export function dayLabel(iso) {
  const d = new Date(`${iso}T00:00:00Z`);
  return `${d.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' }).toUpperCase()} ${d.getUTCDate()}`;
}
export function weekTitle(start) {
  const f = (iso) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
  const end = addDays(start, 6);
  return `Week of ${f(start)} – ${f(end)}, ${end.slice(0, 4)}`;
}
// "10:00" -> "10", "16:30" -> "4:30"
export function shortTime(t) {
  const [h, m] = t.split(':').map(Number);
  const h12 = h % 12 || 12;
  return m ? `${h12}:${String(m).padStart(2, '0')}` : `${h12}`;
}
export const shiftRange = (s) => `${shortTime(s.start)}–${shortTime(s.end)}`;
