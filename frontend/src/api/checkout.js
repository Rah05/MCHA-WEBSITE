// Calls the cart and checkout routes (SCRUM-85, SCRUM-86).
//
// Takes the cart exactly as frontend/src/utils/cart.js stores it ([{ id, quantity, … }]) and
// sends only product ids and quantities. Every price and total comes back from the server,
// so show those, not the prices saved in the cart.

function toLines(cart) {
  return cart.map((item) => ({ productId: Number(item.id), quantity: Number(item.quantity) }))
}

async function postJson(url, body, fallbackMessage) {
  const token = localStorage.getItem('token') // optional: links the order to a signed-in account
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const error = new Error(data.error || `${fallbackMessage}: ${res.status}`)
    error.status = res.status
    error.data = data // on 409, data.items says which cart lines changed and why
    throw error
  }
  return data
}

// Real prices, stock and totals for the cart.
// Returns { ok, items: [{ productId, name, unitPrice, quantity, lineTotal, available, problem, … }],
//           subtotal, shipping, total }
export function quoteCart(cart) {
  return postJson('/api/cart/quote', { items: toLines(cart) }, 'Could not check your cart')
}

// Places the order. `details` is the checkout form:
// { firstName, lastName, email, phone, address, apartment, city, state, zip, country }
// Returns { order: { orderNumber, status: 'pending', subtotal, shipping, total, items, … } }
export async function placeOrder(cart, details) {
  const data = await postJson('/api/checkout', { items: toLines(cart), customer: details }, 'Could not place your order')
  return data.order
}
