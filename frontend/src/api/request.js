// Shared fetch helper for the admin pages: sends the login token, sends JSON bodies,
// and turns a non-2xx reply into an Error carrying the server's message and status.
import { getSessionToken, clearSession } from './auth'

export async function requestJson(url, options = {}, { auth = true } = {}) {
  const token = getSessionToken()

  if (auth && !token) {
    const error = new Error('Please log in to continue.')
    error.status = 401
    throw error
  }

  const res = await fetch(url, {
    ...options,
    headers: {
      ...(token && auth ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  })
  const data = await res.json().catch(() => ({}))

  if (!res.ok) {
    if (res.status === 401 && auth) clearSession()
    const error = new Error(data.error || `Request failed: ${res.status}`)
    error.status = res.status
    throw error
  }

  return data
}

export function queryString(params) {
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') search.set(key, String(value))
  }
  const text = search.toString()
  return text ? `?${text}` : ''
}
