import { useState } from 'react'
import { logOut } from '../api/auth'
import '../pages/AdminOrders.css'

// One list of admin pages, so every sidebar links to the same places.
// adminOnly pages are hidden from staff (the server refuses them anyway).
const ADMIN_LINKS = [
  { href: '/admin', label: 'Dashboard' },
  { href: '/admin/products', label: 'Products & Pricing', adminOnly: true },
  { href: '/admin/wholesale', label: 'Wholesale' },
  { href: '/admin/popups', label: 'Pop-ups & Calendar' },
  { href: '/admin/events', label: 'Event Requests' },
  { href: '/admin/orders', label: 'Orders & Inquiries' },
  { href: '/admin/schedules', label: 'Employee Schedules', adminOnly: true },
]

function savedUser() {
  try {
    return JSON.parse(localStorage.getItem('user') || 'null')
  } catch {
    return null
  }
}

/**
 * The green admin sidebar (same look as Orders & Inquiries). Put it first inside a
 * <div className="admin-orders-layout">, followed by <main className="admin-orders-main">.
 * `active` is the href of the current page.
 */
function AdminSidebar({ active }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const user = savedUser()
  const isAdmin = user?.role === 'admin'
  const name = [user?.first_name, user?.last_name].filter(Boolean).join(' ') || (isAdmin ? 'Admin' : 'Staff')
  const links = ADMIN_LINKS.filter((link) => isAdmin || !link.adminOnly)

  return (
    <>
      <div className="admin-orders-mobile-header">
        <span>M.CHA</span>
        <button
          type="button"
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? '×' : '☰'}
        </button>
      </div>

      <aside className={`admin-orders-sidebar ${menuOpen ? 'menu-open' : ''}`}>
        <div className="admin-orders-brand">
          <div className="admin-orders-brand-name">M.CHA</div>
          <span>ADMIN</span>
        </div>

        <nav className="admin-orders-nav" aria-label="Admin pages">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className={link.href === active ? 'active' : undefined}
              aria-current={link.href === active ? 'page' : undefined}
              onClick={() => setMenuOpen(false)}
            >
              {link.label}
            </a>
          ))}
          <a href="/" onClick={() => setMenuOpen(false)}>
            ← View website
          </a>
        </nav>

        <div className="admin-orders-user">
          <div className="admin-orders-avatar">{name.charAt(0).toUpperCase()}</div>
          <div>
            <strong>{name}</strong>
            <span>{isAdmin ? 'Administrator' : 'Staff'}</span>
          </div>
        </div>

        <button className="admin-orders-signout" type="button" onClick={logOut}>
          Sign out
        </button>
      </aside>
    </>
  )
}

export default AdminSidebar
