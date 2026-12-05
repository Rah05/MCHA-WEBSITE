import { useEffect, useState } from 'react'
import { getSessionToken, msUntilSessionExpires, logOut, endExpiredSession } from '../api/auth'

// setTimeout can't wait longer than this (about 24.8 days); longer waits fire immediately.
const MAX_TIMEOUT_MS = 2 ** 31 - 1

function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [signedIn] = useState(() => Boolean(getSessionToken()))
  const [user] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('user') || 'null')
    } catch {
      return null
    }
  })
  const isAdmin = ['admin', 'staff'].includes(user?.role)

    // Marks the nav link for the page you're on (/products/:id counts as SHOP).
  const path = window.location.pathname.replace(/\/+$/, '') || '/'
  const current = (...prefixes) =>
    prefixes.some((p) => path === p || path.startsWith(`${p}/`)) ? 'page' : undefined

  // Session expiry (SCRUM-101): if the token runs out while this page is open, sign out
  // and send the user to log in again, rather than leaving a page that silently fails.
  useEffect(() => {
    if (!signedIn) return
    const ms = msUntilSessionExpires()
    if (ms === null || ms > MAX_TIMEOUT_MS) return
    const timer = setTimeout(endExpiredSession, ms)
    return () => clearTimeout(timer)
  }, [signedIn])

  return (
    <header className="header">
      <a href="/" className="logo">M.CHA</a>

      <button
        className="menu-toggle"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label="Toggle navigation menu"
      >
        ☰
      </button>

      <nav className={`navigation ${menuOpen ? 'active' : ''}`}>
        <a href="/shop" aria-current={current('/shop', '/products')} onClick={() => setMenuOpen(false)}>SHOP</a>
        <a href="/wholesale" aria-current={current('/wholesale')} onClick={() => setMenuOpen(false)}>WHOLESALE</a>
        <a href="/schedule" aria-current={current('/schedule')} onClick={() => setMenuOpen(false)}>SCHEDULE</a>
        <a href="/events" aria-current={current('/events')} onClick={() => setMenuOpen(false)}>EVENTS</a>
        <a href="/tea-info" aria-current={current('/tea-info')} onClick={() => setMenuOpen(false)}>TEA INFO</a>
        <a href="/about" aria-current={current('/about')} onClick={() => setMenuOpen(false)}>ABOUT</a>

        {signedIn && (
          <a href="/orders" onClick={() => setMenuOpen(false)}>My ORDERS</a>
        )}
        {isAdmin && (
          <a href="/admin/orders" onClick={() => setMenuOpen(false)}>
            ADMIN DASHBOARD
          </a>
        )}
      </nav>

      <div className="header-actions">
        {signedIn ? (
          <button type="button" className="header-logout" onClick={logOut}>
            LOG OUT
          </button>
        ) : (
          <a href="/login">LOG IN</a>
        )}
        <a href="/cart">CART (2)</a>
      </div>
    </header>
  )
}

export default Header
