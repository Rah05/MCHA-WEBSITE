// Event booking requests (SCRUM-24). Field names match backend/controllers/eventBookingController.js.
import { requestJson, queryString } from './request'
import { getSessionToken } from './auth'

// Anyone: send the booking form. Signed-in customers are linked to their account.
export async function submitBooking(booking) {
  const token = getSessionToken()
  const data = await requestJson(
    '/api/events/bookings',
    {
      method: 'POST',
      body: JSON.stringify(booking),
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    },
    { auth: false }
  )
  return data
}

// Anyone: check a request's status with its reference and the email it was sent with.
export async function checkBookingStatus(reference, email) {
  const data = await requestJson(`/api/events/bookings/status${queryString({ reference, email })}`, {}, { auth: false })
  return data.booking
}

// Admin and staff: filters { status, q, from, to }.
export async function getAdminBookings(filters = {}) {
  const data = await requestJson(`/api/admin/event-bookings${queryString(filters)}`)
  return data.bookings
}

// Admin and staff: { status?, adminNote? }.
export async function updateBooking(id, changes) {
  const data = await requestJson(`/api/admin/event-bookings/${id}`, { method: 'PATCH', body: JSON.stringify(changes) })
  return data.booking
}
