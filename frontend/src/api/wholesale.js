// Calls wholesale routes. Route and field names must match the backend
import { getSessionToken, clearSession } from './auth'

export async function submitInquiry(inquiry) {
  // Signed-in senders are linked to their account (user_id) on the backend.
  const token = getSessionToken()

  const res = await fetch('/api/wholesale/inquiries', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(inquiry),
  })
  const data = await res.json().catch(() => ({}))

  if (!res.ok) {
    const error = new Error(data.error || 'Could not send your request. Please try again.')
    error.status = res.status
    throw error
  }

  return data
}

// ---- Admin and staff (Admin Wholesale page) ----

// Sends the login token and turns a non-2xx reply into an Error with the server's message.
async function requestJson(url, options = {}) {
  const token = getSessionToken()

  if (!token) {
    const error = new Error('Please log in to continue.')
    error.status = 401
    throw error
  }

  const res = await fetch(url, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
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

  return data
}

// GET /api/wholesale/inquiries, newest first. status is optional: 'new' | 'contacted' | 'closed'.
export async function getInquiries(status) {
  const query = status ? `?status=${encodeURIComponent(status)}` : ''
  const data = await requestJson(`/api/wholesale/inquiries${query}`)
  return data.inquiries
}

// PATCH /api/wholesale/inquiries/:id with { status?, adminNote? }. Returns the updated inquiry.
export async function updateInquiry(id, changes) {
  const data = await requestJson(`/api/wholesale/inquiries/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(changes),
  })
  return data.inquiry
}

// PATCH /api/wholesale/inquiries/:id. Returns the updated inquiry.
export async function updateInquiryStatus(id, status) {
  const data = await requestJson(`/api/wholesale/inquiries/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  })
  return data.inquiry
}
