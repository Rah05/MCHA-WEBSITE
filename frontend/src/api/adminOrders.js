
import { getSessionToken, clearSession } from './auth'

async function requestJson(url, options = {}) {
  const token = getSessionToken()

  if (!token) {
    throw new Error('Please log in to continue.')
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

// Get all orders for the admin orders page.
export async function getAdminOrders(filters = {}) {
  const params = new URLSearchParams()

  if (filters.status) params.set('status', filters.status)
  if (filters.type) params.set('type', filters.type)
  if (filters.q) params.set('q', filters.q)
  if (filters.limit) params.set('limit', String(filters.limit))
  if (filters.offset) params.set('offset', String(filters.offset))

  const query = params.toString()
  const data = await requestJson(
    `/api/admin/orders${query ? `?${query}` : ''}`
  )

  return data
}

// Get details for one order.
export async function getAdminOrderById(orderId) {
  const data = await requestJson(`/api/orders/${orderId}`)
  return data.order
}

// Update an order's status and save its history note.
export async function updateAdminOrderStatus(orderId, status, note = '') {
  return requestJson(`/api/orders/${orderId}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status, note }),
  })
}
