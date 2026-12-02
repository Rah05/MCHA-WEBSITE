
import Header from '../components/Header'
import { weeklyEvents } from '../data/weeklyEvents'

function Home() {
  const today = new Date()

  // Get today's pop-up
  const todayEvent = weeklyEvents.find(
    (item) => item.weekday === today.getDay()
  )

  // Get the next 3 upcoming pop-ups
  const upcomingEvents = []

  for (let i = 0; i < 14 && upcomingEvents.length < 3; i++) {
    const date = new Date(today)
    date.setDate(today.getDate() + i)

    const event = weeklyEvents.find(
      (item) => item.weekday === date.getDay()
    )

    if (event) {
      upcomingEvents.push({
        ...event,
        date: date.toLocaleDateString('en-US', {
          weekday: 'short',
          month: 'short',
          day: 'numeric',
        }).toUpperCase(),
      })
    }
  }

  return (
    <>
      <Header />

      <main className="home">
        <h1>Matcha, rooted in tradition.</h1>

        <p>
          Handcrafted matcha and hojicha, straight from Kyoto to Sacramento.
        </p>

        <div className="hero-buttons">
          <a href="/shop">SHOP M.CHA</a>
          <a href="/schedule">FIND A POP-UP</a>
        </div>
      </main>

      {/* Today's Pop-Up Section */}
      <section className="today-banner">
        <div className="today-content">
          <p className="today-label">FIND YOUR DAILY RITUAL</p>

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
      <section className="products-section">
        <h2>FEATURED PRODUCTS</h2>
        <p>Discover our matcha favorites.</p>

        <div className="products-grid">
          <div className="product-card">
            <div className="product-image">M.Blend</div>
            <h3>M. Blend 30g</h3>
            <p>$30</p>
            <button>ADD TO CART</button>
          </div>

          <div className="product-card">
            <div className="product-image">Matcha Latte Mix</div>
            <h3>Matcha Latte Mix</h3>
            <p>$24</p>
            <button>ADD TO CART</button>
          </div>

          <div className="product-card">
            <div className="product-image">Hjicha Powder</div>
            <h3>Hojicha Powder</h3>
            <p>$26</p>
            <button>ADD TO CART</button>
          </div>

          <div className="product-card">
            <div className="product-image">Chawan Bowl</div>
            <h3>Chawan Bowl</h3>
            <p>$42</p>
            <button>ADD TO CART</button>
          </div>
        </div>
      </section>

      {/* M.CHA Rewards Section */}
      <section className="rewards-section">
        <p>MAKE EVERY CUP COUNT</p>
        <h2>M.CHA Rewards</h2>

        <p>
          Enjoy your favorite matcha and earn rewards along the way.
        </p>

        <a href="/rewards">LEARN MORE</a>
      </section>

      {/* Customer Reviews Section */}
      <section className="reviews-section">
        <p>WHAT PEOPLE SAY</p>
        <h2>Customer Reviews</h2>

        <div className="reviews-grid">
          <div className="review-card">
            <p>"The matcha is so smooth and delicious!"</p>
            <h3>— Customer</h3>
          </div>

          <div className="review-card">
            <p>"I love the balance of traditional and modern flavors."</p>
            <h3>— Customer</h3>
          </div>

          <div className="review-card">
            <p>"My favorite matcha spot in Sacramento!"</p>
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

        <a href="/schedule" className="popup-schedule-button">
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
