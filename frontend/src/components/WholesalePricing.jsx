import { useEffect, useState } from 'react'
import Card from './ui/Card'
import Button from './ui/Button'
import { getProducts } from '../api/products'

function formatMoney(value) {
  return `$${Number(value).toFixed(2)}`
}

function WholesalePricing() {
  const signedIn = Boolean(localStorage.getItem('token'))

  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')

  useEffect(() => {
    getProducts()
      .then((result) => setData(result))
      .catch((error) => {
        if (error.status) {
          setMessage(error.message)
        } else {
          setMessage('Unable to connect to the backend. Make sure the backend is running.')
        }
      })
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return <p>Loading pricing...</p>
  }

  if (message) {
    return <p className="wholesale-pricing-error" role="alert">{message}</p>
  }

  // The backend decides who is approved. The page only reads what it was sent.
  const approved = data.pricing === 'wholesale'
  const wholesaleProducts = data.products.filter((product) => product.soldWholesale)

  return (
    <Card title={approved ? 'Your wholesale pricing' : 'Wholesale pricing'}>
      {approved ? (
        <p>You're signed in with an approved wholesale account.</p>
      ) : (
        <p>
          Wholesale pricing is shared with approved businesses. Send us a request
          and we'll be in touch.
        </p>
      )}

      {wholesaleProducts.length === 0 ? (
        <p>Our wholesale list is being updated. Please check back soon.</p>
      ) : (
        <div className="wholesale-pricing-wrapper">
          <table className="wholesale-pricing-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Wholesale price</th>
              </tr>
            </thead>
            <tbody>
              {wholesaleProducts.map((product) => (
                <tr key={product.id}>
                  <td>{product.name}</td>
                  <td>{product.category}</td>
                  <td>
                    {approved
                      ? product.wholesalePrice == null
                        ? 'Contact us'
                        : formatMoney(product.wholesalePrice)
                      : 'Request pricing'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {!approved && (
        <div className="wholesale-pricing-actions">
          <Button href="/wholesale/inquiry">Request wholesale pricing</Button>
          {!signedIn && (
            <Button href="/login" variant="secondary">Log in</Button>
          )}
        </div>
      )}
    </Card>
  )
}

export default WholesalePricing