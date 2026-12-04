import { useEffect, useMemo, useState } from 'react'
import { logOut } from '../api/auth'
import { getInquiries, updateInquiryStatus } from '../api/wholesale'
import './AdminOrders.css'
import './AdminWholesale.css'

// Inquiry statuses must match INQUIRY_STATUSES in the backend.
const STATUS_LABELS = {
  new: 'New',
  contacted: 'Contacted',
  closed: 'Closed',
}

// Sample data: there's no approve-account API yet (approval is done in SQL for now).
const sampleAccounts = [
  {
    id: 'A-1',
    businessName: 'Leaf & Bean Co.',
    contactName: 'Maya Chen',
    email: 'hello@leafandbean.com',
    businessType: 'Café',
    location: 'Sacramento, CA',
    requested: 'Nov 28, 2026',
    status: 'pending',
  },
  {
    id: 'A-2',
    businessName: 'Kumo Bakery',
    contactName: 'Ken Ito',
    email: 'orders@kumobakery.com',
    businessType: 'Bakery',
    location: 'Elk Grove, CA',
    requested: 'Nov 25, 2026',
    status: 'pending',
  },
  {
    id: 'A-3',
    businessName: 'Sunrise Tea House',
    contactName: 'Priya Patel',
    email: 'priya@sunrisetea.com',
    businessType: 'Tea shop',
    location: 'Davis, CA',
    requested: 'Nov 20, 2026',
    status: 'approved',
  },
]

const ACCOUNT_LABELS = {
  pending: 'Pending',
  approved: 'Approved',
  declined: 'Declined',
}

function formatDate(value) {
  if (!value) return '—'
  return new Date(value).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function initials(name) {
  return (name || '?')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('')
}

function AdminWholesale() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [activeTab, setActiveTab] = useState('Inquiries')

  // Inquiries (real data)
  const [inquiries, setInquiries] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [selectedId, setSelectedId] = useState(null)
  const [draftStatus, setDraftStatus] = useState('')
  const [saving, setSaving] = useState(false)
  const [saveMessage, setSaveMessage] = useState('')

  // Accounts (sample data)
  const [accounts, setAccounts] = useState(sampleAccounts)

  useEffect(() => {
    let active = true

    getInquiries()
      .then((list) => {
        if (!active) return
        setInquiries(list)
        setLoadError('')
      })
      .catch((err) => {
        if (!active) return
        if (err.status === 401) {
          setLoadError('Your session has ended. Please log in again.')
        } else if (err.status === 403) {
          setLoadError('Only admin and staff accounts can view wholesale inquiries.')
        } else {
          setLoadError(err.message || 'Could not load inquiries.')
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [reloadKey])

  const counts = useMemo(() => {
    const result = { all: inquiries.length, new: 0, contacted: 0, closed: 0 }
    inquiries.forEach((inquiry) => {
      if (result[inquiry.status] !== undefined) result[inquiry.status] += 1
    })
    return result
  }, [inquiries])

  const visibleInquiries = useMemo(() => {
    const term = search.trim().toLowerCase()

    return inquiries.filter((inquiry) => {
      if (statusFilter !== 'all' && inquiry.status !== statusFilter) return false
      if (!term) return true

      return [
        inquiry.businessName,
        inquiry.contactName,
        inquiry.email,
        inquiry.location,
        inquiry.businessType,
      ].some((value) => (value || '').toLowerCase().includes(term))
    })
  }, [inquiries, search, statusFilter])

  const selected = inquiries.find((inquiry) => inquiry.id === selectedId) || null

  function closeMenu() {
    setMenuOpen(false)
  }

  function refresh() {
    setLoading(true)
    setReloadKey((key) => key + 1)
  }

  function selectInquiry(inquiry) {
    setSelectedId(inquiry.id)
    setDraftStatus(inquiry.status)
    setSaveMessage('')
  }

  async function saveStatus() {
    if (!selected || draftStatus === selected.status) return

    setSaving(true)
    setSaveMessage('')

    try {
      const updated = await updateInquiryStatus(selected.id, draftStatus)
      setInquiries((list) =>
        list.map((inquiry) => (inquiry.id === updated.id ? updated : inquiry))
      )
      setSaveMessage(`Marked as ${STATUS_LABELS[updated.status]}.`)
    } catch (err) {
      setSaveMessage(err.message || 'Could not update the status.')
    } finally {
      setSaving(false)
    }
  }

  function setAccountStatus(id, status) {
    setAccounts((list) =>
      list.map((account) => (account.id === id ? { ...account, status } : account))
    )
  }

  const pendingAccounts = accounts.filter((account) => account.status === 'pending').length

  return (
    <div className="admin-orders-layout aw-page">
      {/* Mobile header */}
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

      {/* Sidebar */}
      <aside className={`admin-orders-sidebar ${menuOpen ? 'menu-open' : ''}`}>
        <div className="admin-orders-brand">
          <div className="admin-orders-brand-name">M.CHA</div>
          <span>ADMIN</span>
        </div>

        <nav className="admin-orders-nav">
          <a href="#dashboard" onClick={closeMenu}>Dashboard</a>
          <a href="/admin/products" onClick={closeMenu}>Products & Pricing</a>
          <a className="active" href="/admin/wholesale" onClick={closeMenu}>Wholesale</a>
          <a href="#calendar" onClick={closeMenu}>Pop-ups & Calendar</a>
          <a href="/admin/events" onClick={closeMenu}>Event Requests</a>
          <a href="/admin/orders" onClick={closeMenu}>Orders & Inquiries</a>
          <a href="#schedules" onClick={closeMenu}>Employee Schedules</a>
          <a href="#visitors" onClick={closeMenu}>Visitor Records</a>
        </nav>

        <div className="admin-orders-user">
          <div className="admin-orders-avatar">A</div>

          <div>
            <strong>Admin</strong>
            <span>Administrator</span>
          </div>
        </div>

        <button className="admin-orders-signout" type="button" onClick={logOut}>
          Sign out
        </button>
      </aside>

      {/* Main content */}
      <main className="admin-orders-main">
        <header className="admin-orders-header">
          <div>
            <p className="admin-orders-eyebrow">MANAGEMENT</p>
            <h1>Wholesale</h1>

            <p>
              Inquiries from businesses that want to sell M.CHA, and the wholesale
              accounts that can see wholesale pricing.
            </p>
          </div>
        </header>

        {/* Summary */}
        <div className="aw-stats">
          <div className="aw-stat">
            <span>New inquiries</span>
            <strong>{counts.new}</strong>
          </div>
          <div className="aw-stat">
            <span>Contacted</span>
            <strong>{counts.contacted}</strong>
          </div>
          <div className="aw-stat">
            <span>Closed</span>
            <strong>{counts.closed}</strong>
          </div>
          <div className="aw-stat">
            <span>Accounts to approve</span>
            <strong>{pendingAccounts}</strong>
          </div>
        </div>

        <div className="admin-orders-tabs">
          {['Inquiries', 'Accounts'].map((tab) => (
            <button
              key={tab}
              type="button"
              className={activeTab === tab ? 'active' : ''}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
              <span>{tab === 'Inquiries' ? inquiries.length : accounts.length}</span>
            </button>
          ))}
        </div>

        {activeTab === 'Inquiries' && (
          <>
            {/* Search and filters */}
            <div className="admin-orders-toolbar">
              <input
                type="search"
                placeholder="Search by business, contact, email or location"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />

              <select
                className="aw-select"
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
              >
                <option value="all">All statuses ({counts.all})</option>
                <option value="new">New ({counts.new})</option>
                <option value="contacted">Contacted ({counts.contacted})</option>
                <option value="closed">Closed ({counts.closed})</option>
              </select>

              <button type="button" onClick={refresh} disabled={loading}>
                {loading ? 'Loading…' : 'Refresh'}
              </button>
            </div>

            <div className="admin-orders-content">
              {/* List */}
              <section className="admin-orders-list">
                <h2>Inquiries</h2>

                {loading && <p className="aw-empty">Loading inquiries…</p>}

                {!loading && loadError && (
                  <p className="aw-error" role="alert">{loadError}</p>
                )}

                {!loading && !loadError && visibleInquiries.length === 0 && (
                  <p className="aw-empty">
                    {inquiries.length === 0
                      ? 'No wholesale inquiries yet.'
                      : 'No inquiries match your search.'}
                  </p>
                )}

                {!loading && !loadError && visibleInquiries.length > 0 && (
                  <ul className="aw-list">
                    {visibleInquiries.map((inquiry) => (
                      <li key={inquiry.id}>
                        <button
                          type="button"
                          className={`aw-row ${inquiry.id === selectedId ? 'selected' : ''}`}
                          onClick={() => selectInquiry(inquiry)}
                        >
                          <span className="aw-avatar">{initials(inquiry.businessName)}</span>

                          <span className="aw-row-info">
                            <strong>{inquiry.businessName}</strong>
                            <span>
                              {inquiry.contactName} · {inquiry.location || '—'}
                            </span>
                          </span>

                          <span className="aw-row-meta">
                            <span className={`aw-pill aw-pill-${inquiry.status}`}>
                              {STATUS_LABELS[inquiry.status] || inquiry.status}
                            </span>
                            <span className="aw-date">{formatDate(inquiry.createdAt)}</span>
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              {/* Detail */}
              <section className="admin-order-detail">
                {!selected && (
                  <>
                    <h2>Inquiry details</h2>
                    <p className="aw-empty">Select an inquiry to see the details.</p>
                  </>
                )}

                {selected && (
                  <>
                    <h2>{selected.businessName}</h2>

                    <dl className="aw-fields">
                      <div>
                        <dt>Contact</dt>
                        <dd>{selected.contactName}</dd>
                      </div>
                      <div>
                        <dt>Email</dt>
                        <dd>
                          <a href={`mailto:${selected.email}`}>{selected.email}</a>
                        </dd>
                      </div>
                      <div>
                        <dt>Phone</dt>
                        <dd>{selected.phone || '—'}</dd>
                      </div>
                      <div>
                        <dt>Business type</dt>
                        <dd>{selected.businessType || '—'}</dd>
                      </div>
                      <div>
                        <dt>Location</dt>
                        <dd>{selected.location || '—'}</dd>
                      </div>
                      <div>
                        <dt>Monthly volume</dt>
                        <dd>{selected.monthlyVolume || '—'}</dd>
                      </div>
                      <div>
                        <dt>Wants pricing</dt>
                        <dd>{selected.wantsPricing ? 'Yes' : 'No'}</dd>
                      </div>
                      <div>
                        <dt>Received</dt>
                        <dd>{formatDate(selected.createdAt)}</dd>
                      </div>
                    </dl>

                    <div className="aw-message">
                      <h3>Message</h3>
                      <p>{selected.message || 'No message.'}</p>
                    </div>

                    <div className="aw-status-edit">
                      <label htmlFor="aw-status">Status</label>

                      <div className="aw-status-row">
                        <select
                          id="aw-status"
                          className="aw-select"
                          value={draftStatus}
                          onChange={(event) => {
                            setDraftStatus(event.target.value)
                            setSaveMessage('')
                          }}
                        >
                          {Object.entries(STATUS_LABELS).map(([value, label]) => (
                            <option key={value} value={value}>{label}</option>
                          ))}
                        </select>

                        <button
                          type="button"
                          className="save-order-button"
                          onClick={saveStatus}
                          disabled={saving || draftStatus === selected.status}
                        >
                          {saving ? 'Saving…' : 'Save status'}
                        </button>
                      </div>

                      {saveMessage && (
                        <p className="aw-save-message" role="status">{saveMessage}</p>
                      )}
                    </div>

                    <a
                      className="aw-reply"
                      href={`mailto:${selected.email}?subject=${encodeURIComponent('M.CHA wholesale inquiry')}`}
                    >
                      Reply by email
                    </a>
                  </>
                )}
              </section>
            </div>
          </>
        )}

        {activeTab === 'Accounts' && (
          <section className="admin-orders-list">
            <h2>Wholesale accounts</h2>

            <p className="aw-notice">
              Sample data. Approving accounts from this page connects to the
              backend in the next sprint.
            </p>

            <div className="admin-orders-table-wrap">
              <table className="aw-table">
                <thead>
                  <tr>
                    <th>Business</th>
                    <th>Contact</th>
                    <th>Type</th>
                    <th>Location</th>
                    <th>Requested</th>
                    <th>Status</th>
                    <th aria-label="Actions" />
                  </tr>
                </thead>

                <tbody>
                  {accounts.map((account) => (
                    <tr key={account.id}>
                      <td><strong>{account.businessName}</strong></td>
                      <td>
                        {account.contactName}
                        <span className="aw-subtext">{account.email}</span>
                      </td>
                      <td>{account.businessType}</td>
                      <td>{account.location}</td>
                      <td>{account.requested}</td>
                      <td>
                        <span className={`aw-pill aw-pill-${account.status}`}>
                          {ACCOUNT_LABELS[account.status]}
                        </span>
                      </td>
                      <td className="aw-actions">
                        {account.status === 'pending' ? (
                          <>
                            <button
                              type="button"
                              className="aw-approve"
                              onClick={() => setAccountStatus(account.id, 'approved')}
                            >
                              Approve
                            </button>
                            <button
                              type="button"
                              className="aw-decline"
                              onClick={() => setAccountStatus(account.id, 'declined')}
                            >
                              Decline
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            className="aw-decline"
                            onClick={() => setAccountStatus(account.id, 'pending')}
                          >
                            Undo
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>
    </div>
  )
}

export default AdminWholesale
