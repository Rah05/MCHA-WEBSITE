import { useEffect, useState } from 'react'
import AdminSidebar from '../components/AdminSidebar'
import { getDashboard } from '../api/adminDashboard'
import { clockTime, shortDate, parseDay } from '../utils/dates'
import './AdminOrders.css'
import './AdminDashboard.css'

const money = (value) =>
  Number(value || 0).toLocaleString('en-US', { style: 'currency', currency: 'USD' })

const STATUS_LABELS = {
  pending: 'Pending',
  paid: 'Paid',
  preparing: 'Preparing',
  ready: 'Ready',
  fulfilled: 'Fulfilled',
  cancelled: 'Cancelled',
  refunded: 'Refunded',
}

function StatCard({ label, value, note, href, alert }) {
  return (
    <a className={`dashboard-stat ${alert ? 'alert' : ''}`} href={href}>
      <small>{label}</small>
      <strong>{value}</strong>
      {note && <span>{note}</span>}
    </a>
  )
}

function AdminDashboard() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    getDashboard()
      .then((summary) => active && setData(summary))
      .catch((err) => {
        if (!active) return
        if (err.status === 401) {
          window.location.href = '/login'
          return
        }
        setError(err.message || 'Could not load the dashboard.')
      })
    return () => {
      active = false
    }
  }, [])

  const orders = data?.orders
  const today = data ? parseDay(data.today).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  }) : ''

  return (
    <div className="admin-orders-layout">
      <AdminSidebar active="/admin" />

      <main className="admin-orders-main">
        <header className="admin-orders-header">
          <div>
            <p className="admin-orders-eyebrow">OVERVIEW</p>
            <h1>Dashboard</h1>
            <p>{today ? `${today}. ` : ''}What needs your attention across the shop, pop-ups and events.</p>
          </div>
        </header>

        {error && <p className="dashboard-error" role="alert">{error}</p>}
        {!data && !error && <p className="dashboard-loading">Loading…</p>}

        {data && (
          <>
            <section className="dashboard-stats" aria-label="Summary">
              <StatCard
                label="OPEN ORDERS"
                value={orders.open}
                note={`${orders.byStatus.pending || 0} awaiting payment`}
                href="/admin/orders"
                alert={orders.open > 0}
              />
              <StatCard
                label="SALES, LAST 30 DAYS"
                value={money(orders.last30Days.sales)}
                note={`${orders.last30Days.orders} paid order${orders.last30Days.orders === 1 ? '' : 's'}`}
                href="/admin/orders"
              />
              <StatCard
                label="NEW WHOLESALE INQUIRIES"
                value={data.inquiries.new}
                note={`${data.inquiries.contacted} in progress`}
                href="/admin/wholesale"
                alert={data.inquiries.new > 0}
              />
              <StatCard
                label="EVENT REQUESTS TO ANSWER"
                value={data.eventRequests.pending}
                note={`${data.eventRequests.approved} approved`}
                href="/admin/events"
                alert={data.eventRequests.pending > 0}
              />
            </section>

            <div className="dashboard-grid">
              <section className="dashboard-panel">
                <div className="dashboard-panel-head">
                  <h2>Pop-ups this week</h2>
                  <a href="/admin/popups">Manage calendar →</a>
                </div>
                {data.popups.thisWeek.length === 0 ? (
                  <p className="dashboard-empty">No pop-ups in the next 7 days.</p>
                ) : (
                  <ul className="dashboard-list">
                    {data.popups.thisWeek.map((p) => (
                      <li key={p.id}>
                        <div>
                          <strong>{p.shortName}</strong>
                          <span>{p.area}</span>
                        </div>
                        <span className="dashboard-meta">
                          {shortDate(p.date)} · {clockTime(p.startTime)}–{clockTime(p.endTime)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section className="dashboard-panel">
                <div className="dashboard-panel-head">
                  <h2>Event requests waiting</h2>
                  <a href="/admin/events">Review →</a>
                </div>
                {data.eventRequests.nextPending.length === 0 ? (
                  <p className="dashboard-empty">No pending requests.</p>
                ) : (
                  <ul className="dashboard-list">
                    {data.eventRequests.nextPending.map((b) => (
                      <li key={b.id}>
                        <div>
                          <strong>{b.contactName}</strong>
                          <span>
                            {b.eventType} · {b.guests} guests
                          </span>
                        </div>
                        <span className="dashboard-meta">{shortDate(b.eventDate)}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section className="dashboard-panel">
                <div className="dashboard-panel-head">
                  <h2>Recent orders</h2>
                  <a href="/admin/orders">All orders →</a>
                </div>
                {orders.recent.length === 0 ? (
                  <p className="dashboard-empty">No orders yet.</p>
                ) : (
                  <ul className="dashboard-list">
                    {orders.recent.map((o) => (
                      <li key={o.id}>
                        <div>
                          <strong>
                            #{o.id} · {o.customer}
                          </strong>
                          <span>
                            {o.type === 'wholesale' ? 'Wholesale' : 'Retail'} ·{' '}
                            {new Date(o.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                          </span>
                        </div>
                        <span className="dashboard-meta">
                          {money(o.total)}
                          <em className={`dashboard-pill ${o.status}`}>{STATUS_LABELS[o.status] || o.status}</em>
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section className="dashboard-panel">
                <div className="dashboard-panel-head">
                  <h2>Low stock</h2>
                  <a href="/admin/products">Products →</a>
                </div>
                {data.lowStock.products.length === 0 ? (
                  <p className="dashboard-empty">
                    Nothing at or below {data.lowStock.threshold} in stock.
                  </p>
                ) : (
                  <ul className="dashboard-list">
                    {data.lowStock.products.map((p) => (
                      <li key={p.id}>
                        <div>
                          <strong>{p.name}</strong>
                          <span>{p.category}</span>
                        </div>
                        <span className={`dashboard-meta ${p.stock === 0 ? 'out' : ''}`}>
                          {p.stock === 0 ? 'Sold out' : `${p.stock} left`}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>
          </>
        )}
      </main>
    </div>
  )
}

export default AdminDashboard
