import { useCallback, useEffect, useMemo, useState } from 'react'
import AdminSidebar from '../components/AdminSidebar'
import { createPopup, deletePopup, getAdminPopups, updatePopup } from '../api/popups'
import { addDays, clockTime, longDate, shortDate, todayIso } from '../utils/dates'
import './AdminOrders.css'
import './AdminPopups.css'

// Pop-ups & Calendar manager (SCRUM-23: SCRUM-126 add, SCRUM-127 edit, SCRUM-128 cancel/delete).
// Changes here show on the public /schedule page straight away (SCRUM-130).

const RANGES = {
  upcoming: { label: 'Upcoming', from: () => todayIso(), to: () => undefined },
  week: { label: 'Next 7 days', from: () => todayIso(), to: () => addDays(todayIso(), 6) },
  month: { label: 'Next 30 days', from: () => todayIso(), to: () => addDays(todayIso(), 29) },
  past: { label: 'Past 30 days', from: () => addDays(todayIso(), -30), to: () => addDays(todayIso(), -1) },
}

const EMPTY_FORM = {
  name: '',
  shortName: '',
  area: '',
  address: '',
  mapQuery: '',
  description: '',
  date: '',
  startTime: '09:00',
  endTime: '13:00',
  staffNeeded: 2,
  repeat: false,
  repeatWeeks: 4,
  applyToSeries: false,
}

function isAdminUser() {
  try {
    return JSON.parse(localStorage.getItem('user') || 'null')?.role === 'admin'
  } catch {
    return false
  }
}

function PopupForm({ editing, onClose, onSaved }) {
  const [form, setForm] = useState(() =>
    editing
      ? {
          ...EMPTY_FORM,
          ...editing,
          mapQuery: editing.mapQuery === editing.address ? '' : editing.mapQuery || '',
          description: editing.description || '',
        }
      : { ...EMPTY_FORM, date: todayIso() }
  )
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const set = (key) => (event) => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value
    setForm((current) => ({ ...current, [key]: value }))
  }

  useEffect(() => {
    const onKey = (event) => event.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    if (form.endTime <= form.startTime) {
      setError('End time must be after start time.')
      return
    }
    const fields = {
      name: form.name,
      shortName: form.shortName,
      area: form.area,
      address: form.address,
      mapQuery: form.mapQuery,
      description: form.description,
      startTime: form.startTime,
      endTime: form.endTime,
      staffNeeded: Number(form.staffNeeded),
    }
    setSaving(true)
    try {
      if (editing) {
        const changes = form.applyToSeries ? { ...fields, applyToSeries: true } : { ...fields, date: form.date }
        const saved = await updatePopup(editing.id, changes)
        onSaved(saved, `Saved ${saved.length > 1 ? `${saved.length} pop-up days` : 'the pop-up'}.`)
      } else {
        const saved = await createPopup({
          ...fields,
          date: form.date,
          repeatWeeks: form.repeat ? Number(form.repeatWeeks) : 1,
        })
        onSaved(saved, saved.length > 1 ? `Added ${saved.length} weekly pop-ups.` : 'Added the pop-up.')
      }
    } catch (err) {
      setError(err.message || 'Could not save the pop-up.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="popup-overlay" onClick={onClose}>
      <form
        className="popup-modal"
        onClick={(event) => event.stopPropagation()}
        onSubmit={handleSubmit}
        role="dialog"
        aria-modal="true"
        aria-labelledby="popup-form-title"
      >
        <button type="button" className="popup-close" onClick={onClose} aria-label="Close">
          ×
        </button>
        <p className="admin-orders-eyebrow">POP-UPS & CALENDAR</p>
        <h2 id="popup-form-title">{editing ? 'Edit pop-up' : 'Add a pop-up'}</h2>

        <div className="popup-form-grid">
          <label className="full">
            Location name
            <input required maxLength={150} value={form.name} onChange={set('name')} placeholder="EOC STUDIO Midtown" />
          </label>
          <label>
            Calendar label
            <input required maxLength={60} value={form.shortName} onChange={set('shortName')} placeholder="EOC Studio" />
          </label>
          <label>
            Area
            <input required maxLength={100} value={form.area} onChange={set('area')} placeholder="Midtown" />
          </label>
          <label className="full">
            Address
            <input
              required
              maxLength={255}
              value={form.address}
              onChange={set('address')}
              placeholder="1234 J Street, Sacramento, CA"
            />
          </label>
          <label className="full">
            Google Maps search <span className="popup-optional">(optional, uses the address if blank)</span>
            <input maxLength={255} value={form.mapQuery} onChange={set('mapQuery')} />
          </label>
          <label className="full">
            Description <span className="popup-optional">(shown to customers)</span>
            <textarea rows="2" maxLength={2000} value={form.description} onChange={set('description')} />
          </label>
          <label>
            Date
            <input
              type="date"
              required={!form.applyToSeries}
              disabled={form.applyToSeries}
              min={editing ? undefined : todayIso()}
              value={form.date}
              onChange={set('date')}
            />
          </label>
          <label>
            Staff needed
            <input type="number" min="0" max="50" required value={form.staffNeeded} onChange={set('staffNeeded')} />
          </label>
          <label>
            Start time
            <input type="time" required value={form.startTime} onChange={set('startTime')} />
          </label>
          <label>
            End time
            <input type="time" required value={form.endTime} onChange={set('endTime')} />
          </label>

          {!editing && (
            <div className="popup-repeat full">
              <label className="popup-check">
                <input type="checkbox" checked={form.repeat} onChange={set('repeat')} />
                Repeat every week
              </label>
              {form.repeat && (
                <label className="popup-inline">
                  for
                  <input type="number" min="2" max="26" value={form.repeatWeeks} onChange={set('repeatWeeks')} />
                  weeks
                </label>
              )}
            </div>
          )}

          {editing?.seriesId && (
            <label className="popup-check full">
              <input type="checkbox" checked={form.applyToSeries} onChange={set('applyToSeries')} />
              Also change the later weeks of this weekly pop-up (the date stays the same)
            </label>
          )}
        </div>

        {error && (
          <p className="popup-error" role="alert">
            {error}
          </p>
        )}

        <div className="popup-modal-actions">
          <button type="button" className="popup-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="save-order-button" disabled={saving}>
            {saving ? 'Saving…' : editing ? 'Save changes' : 'Add pop-up'}
          </button>
        </div>
      </form>
    </div>
  )
}

// Confirmation step for cancel and delete (SCRUM-128).
function ConfirmDialog({ popup, action, onClose, onDone }) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const isDelete = action === 'delete'

  async function run(wholeSeries) {
    setBusy(true)
    setError('')
    try {
      if (isDelete) {
        const deleted = await deletePopup(popup.id, { wholeSeries })
        onDone({ deleted }, `Deleted ${deleted.length > 1 ? `${deleted.length} pop-up days` : 'the pop-up'}.`)
      } else {
        const saved = await updatePopup(popup.id, { status: 'cancelled', applyToSeries: wholeSeries })
        onDone({ saved }, `Cancelled ${saved.length > 1 ? `${saved.length} pop-up days` : 'the pop-up'}. Customers no longer see it.`)
      }
    } catch (err) {
      setError(err.message || 'Something went wrong.')
      setBusy(false)
    }
  }

  return (
    <div className="popup-overlay" onClick={onClose}>
      <div
        className="popup-modal popup-confirm"
        onClick={(event) => event.stopPropagation()}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="popup-confirm-title"
      >
        <h2 id="popup-confirm-title">{isDelete ? 'Delete this pop-up?' : 'Cancel this pop-up?'}</h2>
        <p>
          <strong>{popup.name}</strong>
          <br />
          {longDate(popup.date)}, {clockTime(popup.startTime)}–{clockTime(popup.endTime)}
        </p>
        <p className="popup-optional">
          {isDelete
            ? 'Deleting removes it for good. Staff shifts linked to it are kept but unlinked.'
            : 'Cancelling hides it from the public calendar. You can restore it later.'}
        </p>
        {error && (
          <p className="popup-error" role="alert">
            {error}
          </p>
        )}
        <div className="popup-modal-actions">
          <button type="button" className="popup-secondary" onClick={onClose} disabled={busy}>
            Keep it
          </button>
          {popup.seriesId && (
            <button type="button" className="popup-danger" onClick={() => run(true)} disabled={busy}>
              {isDelete ? 'Delete' : 'Cancel'} this and later weeks
            </button>
          )}
          <button type="button" className="popup-danger solid" onClick={() => run(false)} disabled={busy}>
            {isDelete ? 'Delete' : 'Cancel'} {popup.seriesId ? 'only this day' : 'pop-up'}
          </button>
        </div>
      </div>
    </div>
  )
}

function AdminPopups() {
  const canEdit = isAdminUser()
  const [popups, setPopups] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [notice, setNotice] = useState('')

  const [search, setSearch] = useState('')
  const [range, setRange] = useState('upcoming')
  const [status, setStatus] = useState('All')
  const [area, setArea] = useState('All')

  const [formFor, setFormFor] = useState(null) // null closed, 'new', or a pop-up
  const [confirm, setConfirm] = useState(null) // { popup, action }

  const load = useCallback(async () => {
    setLoading(true)
    setLoadError('')
    try {
      const r = RANGES[range]
      setPopups(await getAdminPopups({ from: r.from(), to: r.to() }))
    } catch (err) {
      if (err.status === 401) {
        window.location.href = '/login'
        return
      }
      setLoadError(err.message || 'Could not load pop-ups.')
    } finally {
      setLoading(false)
    }
  }, [range])

  useEffect(() => {
    load()
  }, [load])

  const areas = useMemo(() => [...new Set(popups.map((p) => p.area))].sort(), [popups])

  const filtered = useMemo(() => {
    const text = search.trim().toLowerCase()
    return popups.filter((p) => {
      const matchesText =
        !text || [p.name, p.shortName, p.area, p.address].some((v) => v.toLowerCase().includes(text))
      const matchesStatus = status === 'All' || p.status === status
      const matchesArea = area === 'All' || p.area === area
      return matchesText && matchesStatus && matchesArea
    })
  }, [popups, search, status, area])

  const counts = useMemo(
    () => ({
      scheduled: popups.filter((p) => p.status === 'scheduled').length,
      cancelled: popups.filter((p) => p.status === 'cancelled').length,
      locations: new Set(popups.filter((p) => p.status === 'scheduled').map((p) => p.name)).size,
    }),
    [popups]
  )

  // Group the list by date for display.
  const byDate = useMemo(() => {
    const groups = []
    for (const p of filtered) {
      const last = groups[groups.length - 1]
      if (last && last.date === p.date) last.items.push(p)
      else groups.push({ date: p.date, items: [p] })
    }
    return groups
  }, [filtered])

  function applySaved(saved, message) {
    setPopups((current) => {
      const byId = new Map(current.map((p) => [p.id, p]))
      for (const p of saved) byId.set(p.id, p)
      return [...byId.values()].sort(
        (a, b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime) || a.name.localeCompare(b.name)
      )
    })
    setNotice(message)
  }

  async function restore(popup) {
    try {
      const saved = await updatePopup(popup.id, { status: 'scheduled' })
      applySaved(saved, 'Restored the pop-up. It is back on the public calendar.')
    } catch (err) {
      setNotice(err.message || 'Could not restore the pop-up.')
    }
  }

  function clearFilters() {
    setSearch('')
    setStatus('All')
    setArea('All')
    setRange('upcoming')
  }

  return (
    <div className="admin-orders-layout">
      <AdminSidebar active="/admin/popups" />

      <main className="admin-orders-main">
        <header className="admin-orders-header popup-header">
          <div>
            <p className="admin-orders-eyebrow">MANAGEMENT</p>
            <h1>Pop-ups & Calendar</h1>
            <p>Add, edit and cancel the pop-ups customers see on the schedule page.</p>
          </div>
          <div className="popup-header-actions">
            <a className="popup-secondary" href="/schedule" target="_blank" rel="noreferrer">
              View public calendar ↗
            </a>
            {canEdit && (
              <button type="button" className="save-order-button" onClick={() => setFormFor('new')}>
                + Add pop-up
              </button>
            )}
          </div>
        </header>

        <section className="popup-stats">
          <div>
            <small>SCHEDULED</small>
            <strong>{counts.scheduled}</strong>
          </div>
          <div>
            <small>LOCATIONS</small>
            <strong>{counts.locations}</strong>
          </div>
          <div>
            <small>CANCELLED</small>
            <strong>{counts.cancelled}</strong>
          </div>
        </section>

        <div className="admin-orders-toolbar">
          <input
            type="search"
            placeholder="Search by location, area or address"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label="Search pop-ups"
          />
          <select value={range} onChange={(event) => setRange(event.target.value)} aria-label="Date range">
            {Object.entries(RANGES).map(([key, r]) => (
              <option key={key} value={key}>
                {r.label}
              </option>
            ))}
          </select>
          <select value={status} onChange={(event) => setStatus(event.target.value)} aria-label="Status">
            <option value="All">All statuses</option>
            <option value="scheduled">Scheduled</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <select value={area} onChange={(event) => setArea(event.target.value)} aria-label="Area">
            <option value="All">All areas</option>
            {areas.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
          <button type="button" onClick={clearFilters}>
            Clear Filters
          </button>
        </div>

        {notice && (
          <p className="popup-notice" role="status">
            {notice}
            <button type="button" onClick={() => setNotice('')} aria-label="Dismiss">
              ×
            </button>
          </p>
        )}
        {!canEdit && <p className="popup-optional">Staff can view pop-ups. Only admins can change them.</p>}
        {loadError && (
          <p className="popup-error" role="alert">
            {loadError}
          </p>
        )}
        {loading && <p className="popup-optional">Loading…</p>}

        {!loading && !loadError && (
          <section className="popup-list" aria-live="polite">
            <p className="popup-count">
              Showing {filtered.length} of {popups.length} pop-ups
            </p>
            {byDate.length === 0 && <p className="popup-empty">No pop-ups match these filters.</p>}
            {byDate.map((group) => (
              <div className="popup-day" key={group.date}>
                <h2>{shortDate(group.date)}</h2>
                {group.items.map((p) => (
                  <article className={`popup-row ${p.status}`} key={p.id}>
                    <div className="popup-row-time">
                      {clockTime(p.startTime)}–{clockTime(p.endTime)}
                    </div>
                    <div className="popup-row-info">
                      <strong>{p.name}</strong>
                      <span>
                        {p.area} · {p.address}
                      </span>
                      <span>
                        {p.staffNeeded} staff needed{p.seriesId ? ' · weekly' : ''}
                      </span>
                    </div>
                    <span className={`popup-status ${p.status}`}>
                      {p.status === 'scheduled' ? 'Scheduled' : 'Cancelled'}
                    </span>
                    {canEdit && (
                      <div className="popup-row-actions">
                        <button type="button" onClick={() => setFormFor(p)}>
                          Edit
                        </button>
                        {p.status === 'scheduled' ? (
                          <button type="button" onClick={() => setConfirm({ popup: p, action: 'cancel' })}>
                            Cancel
                          </button>
                        ) : (
                          <button type="button" onClick={() => restore(p)}>
                            Restore
                          </button>
                        )}
                        <button
                          type="button"
                          className="danger"
                          onClick={() => setConfirm({ popup: p, action: 'delete' })}
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            ))}
          </section>
        )}
      </main>

      {formFor && (
        <PopupForm
          editing={formFor === 'new' ? null : formFor}
          onClose={() => setFormFor(null)}
          onSaved={(saved, message) => {
            setFormFor(null)
            applySaved(saved, message)
          }}
        />
      )}

      {confirm && (
        <ConfirmDialog
          popup={confirm.popup}
          action={confirm.action}
          onClose={() => setConfirm(null)}
          onDone={(result, message) => {
            setConfirm(null)
            if (result.deleted) {
              const gone = new Set(result.deleted)
              setPopups((current) => current.filter((p) => !gone.has(p.id)))
              setNotice(message)
            } else {
              applySaved(result.saved, message)
            }
          }}
        />
      )}
    </div>
  )
}

export default AdminPopups
