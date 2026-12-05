import { useEffect, useState } from 'react'
import Header from '../components/Header'
import Footer from '../components/Footer'
import MediaFrame from '../components/MediaFrame'
import Button from '../components/ui/Button'
import { getProduct, getProducts } from '../api/products'
import '../styles/tokens.css'
import '../styles/sections.css'
import './ProductDetail.css'

const LOW_STOCK_AT = 5 // same threshold the Shop page uses for "Low stock"

function formatPrice(value) {
  return `$${Number(value).toFixed(2)}`
}

// Where to learn more about this kind of tea (the single Tea Info page has an anchor per topic).
function teaInfoLink(category = '') {
  const c = category.toLowerCase()
  if (c.includes('roasted') || c.includes('hojicha')) return { href: '/tea-info#what-is-hojicha', label: 'What is hojicha?' }
  if (c.includes('matcha')) return { href: '/tea-info#how-to-drink', label: 'How to prepare matcha' }
  return null
}

function stockStatus(product) {
  if (product.stock <= 0) return { tone: 'out', text: product.stockLabel || 'Sold out' }
  if (product.stock <= LOW_STOCK_AT) return { tone: 'low', text: `Only ${product.stock} left` }
  return { tone: 'in', text: 'In stock' }
}

function ProductDetail() {
  const productId = window.location.pathname.split('/').filter(Boolean).pop()

  const [product, setProduct] = useState(null)
  const [pricing, setPricing] = useState('retail')
  const [related, setRelated] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false

    getProduct(productId)
      .then((data) => {
        if (cancelled) return
        setProduct(data.product)
        setPricing(data.pricing)
        document.title = `${data.product.name} – M.CHA`

        // "More from M.CHA": same category first. Optional, so a failure just hides it.
        getProducts()
          .then((list) => {
            if (cancelled) return
            const others = list.products.filter((p) => p.id !== data.product.id)
            others.sort((a, b) => Number(b.category === data.product.category) - Number(a.category === data.product.category))
            setRelated(others.slice(0, 4))
          })
          .catch(() => {})
      })
      .catch((err) => {
        if (!cancelled) setError(err)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [productId])

  function handleAddToCart() {
    // TODO: connect to the cart once utils/cart.js is merged from the cart branch:
    //   import { addToCart } from '../utils/cart'
    //   addToCart(product)   // product already has id, name, price, stock, imageUrl
  }

  const status = product ? stockStatus(product) : null
  const learnMore = product ? teaInfoLink(product.category) : null

  return (
    <>
      <Header />

      <main className="product-detail">
        {loading && <p className="product-detail__message" role="status">Loading product…</p>}

        {!loading && error && (
          <div className="product-detail__message" role="alert">
            <h1>{error.status === 404 || error.status === 400 ? 'Product not found' : 'We couldn’t load this product'}</h1>
            <p>
              {error.status === 404 || error.status === 400
                ? 'It may have been removed or is no longer for sale.'
                : error.status
                  ? error.message
                  : 'Unable to connect to the backend. Make sure the backend is running.'}
            </p>
            <Button href="/shop">BACK TO SHOP</Button>
          </div>
        )}

        {!loading && product && (
          <>
            <nav className="product-detail__crumbs" aria-label="Breadcrumb">
              <a href="/">Home</a>
              <span aria-hidden="true">/</span>
              <a href="/shop">Shop</a>
              <span aria-hidden="true">/</span>
              <span aria-current="page">{product.name}</span>
            </nav>

            <section className="product-detail__main">
              <MediaFrame src={product.imageUrl} alt={product.name} label={product.name} ratio="1 / 1" />

              <div className="product-detail__info">
                <p className="eyebrow">{product.category}</p>
                <h1>{product.name}</h1>

                <p className="product-detail__price">{formatPrice(product.price)}</p>
                {pricing === 'wholesale' && product.wholesalePrice != null && (
                  <p className="product-detail__wholesale-price">
                    Your wholesale price: <strong>{formatPrice(product.wholesalePrice)}</strong>
                  </p>
                )}

                <p className={`product-detail__stock product-detail__stock--${status.tone}`}>{status.text}</p>

                {product.description && <p className="product-detail__description">{product.description}</p>}

                <div className="product-detail__buy">
                  <Button className="product-detail__add" onClick={handleAddToCart} disabled={product.stock <= 0}>
                    {product.stock <= 0 ? 'UNAVAILABLE' : 'ADD TO CART'}
                  </Button>
                </div>

                <ul className="product-detail__notes">
                  {product.soldWholesale && pricing !== 'wholesale' && (
                    <li>Wholesale available. <a href="/wholesale">See wholesale details</a></li>
                  )}
                  {learnMore && (
                    <li>Curious about the tea? <a href={learnMore.href}>{learnMore.label}</a></li>
                  )}
                </ul>
              </div>
            </section>

            {related.length > 0 && (
              <section className="section section--alt product-detail__related">
                <div className="section__inner">
                  <div className="section__head">
                    <p className="eyebrow">KEEP EXPLORING</p>
                    <h2 className="section__title">More from M.CHA</h2>
                  </div>
                  <div className="related-grid">
                    {related.map((item) => (
                      <a className="related-card" key={item.id} href={`/products/${item.id}`}>
                        <MediaFrame src={item.imageUrl} alt={item.name} label={item.name} ratio="1 / 1" />
                        <h3>{item.name}</h3>
                        <p>{formatPrice(item.price)}</p>
                      </a>
                    ))}
                  </div>
                </div>
              </section>
            )}
          </>
        )}
      </main>

      <Footer />
    </>
  )
}

export default ProductDetail