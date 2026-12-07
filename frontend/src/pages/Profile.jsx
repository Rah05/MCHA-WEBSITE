import { useEffect, useState } from 'react'
import Header from '../components/Header'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import { getSessionToken, logOut } from '../api/auth'
import { getMe } from '../api/users'
import '../styles/tokens.css'
import './Profile.css'

const ROLE_LABELS = {
  customer: 'Customer',
  wholesale: 'Wholesale partner',
  staff: 'Staff',
  admin: 'Administrator',
}

// Same member code the rewards wallet shows.
function memberCode(id) {
  return `MCHA-${String(id || 0).padStart(5, '0')}`
}

function Profile() {
  const [signedIn] = useState(() => Boolean(getSessionToken()))
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(signedIn)
  const [sessionExpired, setSessionExpired] = useState(false)
  const [message, setMessage] = useState('')

  // Edit details (UI only until there's an update-profile API)
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({ firstName: '', lastName: '', phone: '' })
  const [phone, setPhone] = useState('')
  const [saveNotice, setSaveNotice] = useState('')

  useEffect(() => {
    if (!signedIn) return

    getMe()
      .then((me) => setUser(me))
      .catch((error) => {
        if (error.status === 401) {
          setSessionExpired(true)
        } else if (error.status) {
          setMessage(error.message)
        } else {
          setMessage('Unable to connect to the backend. Make sure backend is running.')
        }
      })
      .finally(() => setLoading(false))
  }, [signedIn])

  function startEditing() {
    setForm({ firstName: user.first_name || '', lastName: user.last_name || '', phone })
    setSaveNotice('')
    setEditing(true)
  }

  function handleChange(event) {
    const { name, value } = event.target
    setForm((previous) => ({ ...previous, [name]: value }))
  }

  function handleSave(event) {
    event.preventDefault()
    if (!form.firstName.trim() || !form.lastName.trim()) return

    setUser((previous) => ({
      ...previous,
      first_name: form.firstName.trim(),
      last_name: form.lastName.trim(),
    }))
    setPhone(form.phone.trim())
    setEditing(false)
    setSaveNotice('Updated on this page only. Saving to your account comes next sprint.')
  }

  let content

  if (!signedIn || sessionExpired) {
    content = (
      <Card title="Please sign in">
        <p>
          {sessionExpired
            ? 'Your session has expired. Please sign in again to see your profile.'
            : 'Sign in to see your profile.'}
        </p>
        <Button href="/login">Log in</Button>
      </Card>
    )
  } else if (loading) {
    content = <p>Loading your profile...</p>
  } else if (message) {
    content = <p className="profile-error" role="alert">{message}</p>
  } else {
    const isWholesale = user.role === 'wholesale'
    const isAdmin = ['admin', 'staff'].includes(user.role)

    content = (
      <>
        <section className="profile-banner">
          <div className="profile-avatar" aria-hidden="true">
            {(user.first_name || user.email || '?')[0].toUpperCase()}
          </div>
          <div>
            <h1>{user.first_name} {user.last_name}</h1>
            <p>
              <span className="profile-role">{ROLE_LABELS[user.role] || user.role}</span>
              <span className="profile-code">Member {memberCode(user.id)}</span>
            </p>
          </div>
        </section>

        <div className="profile-grid">
          {/* Account details */}
          <Card title="Account details" className="profile-details">
            {!editing ? (
              <>
                <dl className="profile-fields">
                  <div>
                    <dt>First name</dt>
                    <dd>{user.first_name || '—'}</dd>
                  </div>
                  <div>
                    <dt>Last name</dt>
                    <dd>{user.last_name || '—'}</dd>
                  </div>
                  <div>
                    <dt>Email</dt>
                    <dd>{user.email}</dd>
                  </div>
                  <div>
                    <dt>Phone</dt>
                    <dd>{phone || 'Not added'}</dd>
                  </div>
                  <div>
                    <dt>Account type</dt>
                    <dd>{ROLE_LABELS[user.role] || user.role}</dd>
                  </div>
                </dl>

                {saveNotice && <p className="profile-notice" role="status">{saveNotice}</p>}

                <Button variant="secondary" onClick={startEditing}>Edit details</Button>
              </>
            ) : (
              <form className="profile-form" onSubmit={handleSave}>
                <label>
                  First name
                  <input
                    name="firstName"
                    value={form.firstName}
                    onChange={handleChange}
                    required
                  />
                </label>
                <label>
                  Last name
                  <input
                    name="lastName"
                    value={form.lastName}
                    onChange={handleChange}
                    required
                  />
                </label>
                <label>
                  Phone
                  <input
                    name="phone"
                    type="tel"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="Optional"
                  />
                </label>
                <label>
                  Email
                  <input value={user.email} disabled />
                  <span className="profile-hint">Contact M.CHA to change your email.</span>
                </label>

                <div className="profile-form__actions">
                  <Button type="submit">Save</Button>
                  <Button variant="secondary" onClick={() => setEditing(false)}>Cancel</Button>
                </div>
              </form>
            )}
          </Card>

          {/* Quick links */}
          <Card title="My M.CHA" className="profile-links">
            <a href="/orders" className="profile-link">
              <strong>Order history</strong>
              <span>See past orders and their status</span>
            </a>
            <a href="/rewards" className="profile-link">
              <strong>Rewards wallet</strong>
              <span>Points, rewards and your check-in code</span>
            </a>
            {isWholesale ? (
              <a href="/wholesale" className="profile-link">
                <strong>Wholesale pricing</strong>
                <span>Your account can see wholesale prices</span>
              </a>
            ) : (
              <a href="/wholesale/inquiry" className="profile-link">
                <strong>Wholesale for businesses</strong>
                <span>Apply to sell M.CHA at your café or shop</span>
              </a>
            )}
            {isAdmin && (
              <a href="/admin/orders" className="profile-link">
                <strong>Admin dashboard</strong>
                <span>Orders, products and wholesale</span>
              </a>
            )}
          </Card>
        </div>

        {/* Security */}
        <Card title="Sign-in and security" className="profile-security">
          <div className="profile-security__row">
            <div>
              <strong>Password</strong>
              <p>We'll email you a link to set a new password.</p>
            </div>
            <Button variant="secondary" href="/forgot-password">Change password</Button>
          </div>
          <div className="profile-security__row">
            <div>
              <strong>Log out</strong>
              <p>Signs you out of this browser.</p>
            </div>
            <Button variant="secondary" onClick={logOut}>Log out</Button>
          </div>
        </Card>
      </>
    )
  }

  return (
    <>
      <Header />
      <main className="profile">
        <p className="profile-eyebrow">MY ACCOUNT</p>
        {content}
      </main>
    </>
  )
}

export default Profile
