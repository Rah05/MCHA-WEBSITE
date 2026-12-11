import { useEffect, useState } from 'react'
import Header from '../components/Header'
import { getPopups } from '../api/popups'
import { addDays, parseDay, timeRange, todayIso } from '../utils/dates'
import { addToCart, getCart } from '../utils/cart'
import { getProducts } from '../api/products'
import HomePhotos from '../components/HomePhotos'

function Home() {
  // Product and cart states
  const [products, setProducts] = useState([])
  const [cart, setCart] = useState(getCart)
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Pop-ups for the next two weeks, from the admin Pop-ups & Calendar page (SCRUM-23).
  const [popups, setPopups] = useState([])

  useEffect(() => {
    let active = true
    const today = todayIso()
    getPopups(today, addDays(today, 13))
      .then((list) => active && setPopups(list))
      .catch(() => active && setPopups([]))
    return () => {
      active = false
    }
  }, [])

  const toEvent = (popup) => ({
    ...popup,
    calendarName: popup.shortName,
    time: timeRange(popup.startTime, popup.endTime),
  })

  // Today's pop-up
  const todayPopup = popups.find((popup) => popup.date === todayIso())
  const todayEvent = todayPopup ? toEvent(todayPopup) : null

  // The next 3 upcoming pop-ups
  const upcomingEvents = popups.slice(0, 3).map((popup) => ({
    ...toEvent(popup),
    date: parseDay(popup.date)
      .toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      })
      .toUpperCase(),
  }))

  // Load featured products
  useEffect(() => {
    let active = true

    async function loadProducts() {
      try {
        const data = await getProducts()

        if (!Array.isArray(data.products)) {
          throw new Error('Invalid product response.')
        }

        const featured = data.products
          .filter(
            (product) =>
              product.stockLabel != null ||
              Number(product.stock) > 0
          )
          .slice(0, 4)
          .map((product) => ({
            ...product,
            price: Number(product.price),
            stock:
              product.stockLabel != null
                ? 99
                : Math.max(
                    0,
                    Math.min(99, Number(product.stock) || 0)
                  ),
          }))

        if (active) {
          setProducts(featured)
        }
      } catch (err) {
        if (active) {
          setError('Unable to load featured products.')
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadProducts()

    return () => {
      active = false
    }
  }, [])

  // Get total number of items in cart
  const count = cart.reduce(
    (total, item) => total + item.quantity,
    0
  )

  // Add product to cart
  function handleAdd(product) {
    const existing = getCart().find(
      (item) => Number(item.id) === Number(product.id)
    )

    if ((existing?.quantity || 0) >= product.stock) {
      setMessage('Available quantity limit reached.')
      return
    }

    setCart(
      addToCart({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.imageUrl || '',
        stock: product.stock,
      })
    )

    setMessage(`${product.name} added to cart.`)
  }

  return (
    <>
      <Header />

      {/* Hero Section */}
      <main className="home">
        <h1>Matcha, rooted in tradition.</h1>

        <p>
          Handcrafted matcha and hojicha,
          straight from Kyoto to Sacramento.
        </p>

        <div className="hero-buttons">
          <a href="/shop">SHOP M.CHA</a>
          <a href="/schedule">FIND A POP-UP</a>
        </div>
      </main>
   
      <HomePhotos />

      {/* Today's Pop-Up Section */}
      <section className="today-banner">
        
        <div className="today-content">
          <img className="home-popup-photo"
            src="/images/mcha-stand-portrait.jpg"
            alt="A person standing beside the M.CHA mobile stand"
            loading="lazy"
          />
          <p className="today-label">
            FIND YOUR DAILY RITUAL
          </p>

          <h2>WHERE WE ARE TODAY</h2>

          {todayEvent ? (
            <>
              <h3>Find our pop-up!</h3>

              <p className="today-location">
                {todayEvent.calendarName}
              </p>

              <p>{todayEvent.area}</p>

              <p>
                Today's Hours: {todayEvent.time}
              </p>

              <div className="today-buttons">
                <a href="/schedule">VIEW SCHEDULE</a>
              </div>
            </>
          ) : (
            <>
              <h3>No Pop-Ups Today</h3>

              <p className="today-location">
                Take a day to enjoy matcha at home.
              </p>

              <p>
                Check our schedule for upcoming pop-ups!
              </p>

              <div className="today-buttons">
                <a href="/schedule">VIEW SCHEDULE</a>
              </div>
            </>
          )}
        </div>
      </section>

      {/* Featured Products Section */}
      <section
        className="products-section"
        id="products"
      >
        <h2>FEATURED PRODUCTS</h2>
        <p>Discover our matcha favorites.</p>

        <div style={{ margin: '20px 0' }}>
          <a
            href="/cart"
            style={{
              color: '#345443',
              fontWeight: 'bold',
            }}
          >
            VIEW CART ({count})
          </a>

          <p role="status">{message}</p>
        </div>

        {loading && <p>Loading products...</p>}

        {error && <p role="alert">{error}</p>}

        {!loading && !error && products.length === 0 && (
          <p>No featured products currently available.</p>
        )}

        <div className="products-grid">
          {products.map((product) => {
            const quantityInCart =
              cart.find(
                (item) => Number(item.id) === Number(product.id)
              )?.quantity || 0

            const stockLimit =
              quantityInCart >= product.stock

            return (
              <div
                className="product-card"
                key={product.id}
              >
                <div className="product-image">
                  {product.imageUrl ? (
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                      }}
                    />
                  ) : (
                    product.name
                  )}
                </div>

                <h3>{product.name}</h3>

                <p>${product.price.toFixed(2)}</p>

                {product.stockLabel && (
                  <p>{product.stockLabel}</p>
                )}

                <button
                  disabled={stockLimit}
                  onClick={() => handleAdd(product)}
                >
                  {stockLimit
                    ? 'QUANTITY LIMIT REACHED'
                    : 'ADD TO CART'}
                </button>
              </div>
            )
          })}
        </div>

        <div style={{ marginTop: '24px' }}>
          <a
            href="/shop"
            style={{
              color: '#345443',
              fontWeight: 'bold',
            }}
          >
            VIEW ALL PRODUCTS
          </a>
        </div>
      </section>

      {/* M.CHA Rewards Section */}
      <section className="rewards-section">
        <p>MAKE EVERY CUP COUNT</p>
        <h2>M.CHA Rewards</h2>

        <p>
          Enjoy your favorite matcha and earn
          rewards along the way.
        </p>

        <a href="/rewards">LEARN MORE</a>
      </section>

      {/* Customer Reviews Section */}
      <section className="reviews-section">
        <p>WHAT PEOPLE SAY</p>
        <h2>Customer Reviews</h2>

        <div className="reviews-grid">
          <div className="review-card">
            <p>
              "The matcha is so smooth and delicious!"
            </p>
            <h3>— Customer</h3>
          </div>

          <div className="review-card">
            <p>
              "I love the balance of traditional
              and modern flavors."
            </p>
            <h3>— Customer</h3>
          </div>

          <div className="review-card">
            <p>
              "My favorite matcha spot in Sacramento!"
            </p>
            <h3>— Customer</h3>
          </div>
        </div>
      </section>

      {/* Upcoming Pop-Ups Section */}
      <section className="popups-section">
        <p>COME FIND US</p>
        <h2>Upcoming Pop-Ups</h2>

        <div className="popups-list">
          {upcomingEvents.map((event) => (
            <div
              className="popup-card"
              key={`${event.id}-${event.date}`}
            >
              <p className="popup-date">{event.date}</p>
              <h3>{event.calendarName}</h3>
              <p>{event.area}</p>
              <p>{event.time}</p>
            </div>
          ))}
        </div>

        <a
          href="/schedule"
          className="popup-schedule-button"
        >
          VIEW FULL SCHEDULE
        </a>
      </section>

      {/* Footer Section */}
      <footer className="footer">
        <div className="footer-brand">
          <h2>M.CHA</h2>
          <p>Matcha, rooted in tradition.</p>
          <p>From Kyoto to Sacramento.</p>
        </div>

        <div className="footer-links">
          <a href="/shop">SHOP</a>
          <a href="/wholesale">WHOLESALE</a>
          <a href="/schedule">SCHEDULE</a>
          <a href="/events">EVENTS</a>
          <a href="/about">ABOUT</a>
        </div>

        <div className="footer-contact">
          <h3>CONTACT</h3>
          <a href="/contact">GET IN TOUCH</a>
        </div>

        <div className="footer-bottom">
          <p>© 2026 M.CHA. All rights reserved.</p>
        </div>
      </footer>
    </>
  )
}

export default Home
