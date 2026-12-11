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

// One product for the product detail page. Same optional-token rules as getProducts.
// Currently a hidden or unknown product is a 404, so the page can show "not found".
export async function getProduct(id) {
  const token = localStorage.getItem('token')
  const res = await fetch(`/api/products/${encodeURIComponent(id)}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  })
  const data = await res.json().catch(() => ({}))

  if (!res.ok) {
    const error = new Error(data.error || `Could not load product: ${res.status}`)
    error.status = res.status
    throw error
  }

  return data // { pricing: 'retail' | 'wholesale', product: { id, name, description, category, price, stock, stockLabel, imageUrl, soldWholesale, wholesalePrice? } }
}