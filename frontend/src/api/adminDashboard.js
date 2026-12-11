// Admin dashboard summary (GET /api/admin/dashboard).
import { requestJson } from './request'

export async function getDashboard() {
  return requestJson('/api/admin/dashboard')
}
