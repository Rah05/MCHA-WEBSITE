// Pop-up calendar (SCRUM-23). Field names match backend/controllers/popupController.js.
import { requestJson, queryString } from './request'

// Public: scheduled pop-ups between two YYYY-MM-DD dates (at most 100 days apart).
export async function getPopups(from, to) {
  const data = await requestJson(`/api/popups${queryString({ from, to })}`, {}, { auth: false })
  return data.popups
}

// Admin and staff: every pop-up. filters: { from, to, status, q }. With no dates, from today on.
export async function getAdminPopups(filters = {}) {
  const data = await requestJson(`/api/admin/popups${queryString(filters)}`)
  return data.popups
}

// Admin: add a pop-up. repeatWeeks > 1 adds the same weekday for that many weeks.
export async function createPopup(popup) {
  const data = await requestJson('/api/admin/popups', { method: 'POST', body: JSON.stringify(popup) })
  return data.popups
}

// Admin: change one day, or with applyToSeries this day and the later ones in its series.
export async function updatePopup(id, changes) {
  const data = await requestJson(`/api/admin/popups/${id}`, { method: 'PATCH', body: JSON.stringify(changes) })
  return data.popups
}

// Admin: delete one day, or with wholeSeries this day and the later ones in its series.
export async function deletePopup(id, { wholeSeries = false } = {}) {
  const data = await requestJson(`/api/admin/popups/${id}${wholeSeries ? '?series=future' : ''}`, { method: 'DELETE' })
  return data.deleted
}
