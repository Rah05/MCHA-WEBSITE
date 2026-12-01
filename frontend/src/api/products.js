// Calls the products route. Login token is optional, backend holds
// wholesale prices for approved accounts, so page shows what it receives.
// A missing or expired token is treated as a guest by the backend.
export async function getProducts() {
  const token = localStorage.getItem('token')
  const res = await fetch('/api/products', {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  })
  const data = await res.json().catch(() => ({}))

  if (!res.ok) {
    const error = new Error(data.error || `Could not load products: ${res.status}`)
    error.status = res.status
    throw error
  }

  return data // { pricing: 'retail' | 'wholesale', products: [...] }
}