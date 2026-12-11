// Calls the /api/users routes.
import { getSessionToken, clearSession } from './auth'

// GET /api/users/me: the signed-in user { id, email, first_name, last_name, role }.
export async function getMe() {
  const token = getSessionToken()

  if (!token) {
    const error = new Error('Please log in to continue.')
    error.status = 401
    throw error
  }

  const res = await fetch('/api/users/me', {
    headers: { Authorization: `Bearer ${token}` },
  })
  const data = await res.json().catch(() => ({}))

  if (!res.ok) {
    if (res.status === 401) {
      clearSession()
    }

    const error = new Error(data.error || `Request failed: ${res.status}`)
    error.status = res.status
    throw error
  }

  return data.user
}
