import { useCallback, useEffect, useMemo, useState } from 'react';
import AdminSidebar from '../components/AdminSidebar';
import { getAdminBookings, updateBooking } from '../api/eventBookings';
import { longDate, shortDate, todayIso } from '../utils/dates';
import './AdminOrders.css';
import './EventRequests.css';

// Admin review of event booking requests (SCRUM-72, with real data from SCRUM-70).
// Requests come from the customer form at /events/book. Approving or declining here is
// what the customer sees when they check their request (SCRUM-71).

const STATUS_LABELS = { pending: 'Pending', approved: 'Approved', declined: 'Declined' };
const WHEN = {
  upcoming: 'Upcoming events',
  past: 'Past events',
  all: 'All dates',
};

function EventRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [notice, setNotice] = useState('');

  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [when, setWhen] = useState('upcoming');
  const [eventType, setEventType] = useState('All');

  const [selectedRequest, setSelectedRequest] = useState(null);
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      setRequests(await getAdminBookings());
    } catch (err) {
      if (err.status === 401) {
        window.location.href = '/login';
        return;
      }
      setLoadError(err.message || 'Could not load event requests.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const today = todayIso();
  const types = useMemo(() => [...new Set(requests.map((r) => r.eventType))].sort(), [requests]);

  // Everything except the status buttons, so the counts on those buttons follow the other filters.
  const matching = useMemo(() => {
    const text = search.trim().toLowerCase();
    return requests.filter((r) => {
      const matchesText =
        !text ||
        [r.contactName, r.email, r.reference, r.eventType, r.location || '', r.details || '']
          .some((value) => value.toLowerCase().includes(text));
      const matchesWhen =
        when === 'all' || (when === 'upcoming' ? r.eventDate >= today : r.eventDate < today);
      const matchesType = eventType === 'All' || r.eventType === eventType;
      return matchesText && matchesWhen && matchesType;
    });
  }, [requests, search, when, eventType, today]);

  const filteredRequests = matching.filter(
    (request) => filter === 'All' || STATUS_LABELS[request.status] === filter
  );

  const count = (status) => matching.filter((r) => r.status === status).length;

  function replace(saved) {
    setRequests((current) => current.map((r) => (r.id === saved.id ? saved : r)));
    if (selectedRequest?.id === saved.id) setSelectedRequest(saved);
  }

  async function updateStatus(request, status) {
    try {
      const saved = await updateBooking(request.id, { status });
      replace(saved);
      setNotice(`${STATUS_LABELS[status]} ${saved.contactName}'s request (${saved.reference}).`);
    } catch (err) {
      setNotice(err.message || 'Could not update the request.');
    }
  }

  function openDetails(request) {
    setSelectedRequest(request);
    setNote(request.adminNote || '');
  }

  async function saveNote() {
    setSaving(true);
    try {
      const saved = await updateBooking(selectedRequest.id, { adminNote: note });
      replace(saved);
      setNotice('Note saved.');
    } catch (err) {
      setNotice(err.message || 'Could not save the note.');
    } finally {
      setSaving(false);
    }
  }

  function clearFilters() {
    setSearch('');
    setFilter('All');
    setWhen('upcoming');
    setEventType('All');
  }

  return (
    <div className="admin-orders-layout event-requests-page">
      <AdminSidebar active="/admin/events" />

      <main className="admin-orders-main">
        <header className="event-header">
          <div>
            <h1>Event Booking Requests</h1>
            <p>Review and answer private event requests from the booking form.</p>
          </div>

          <a className="event-primary" href="/events/book" target="_blank" rel="noreferrer">
            VIEW BOOKING FORM ↗
          </a>
        </header>

        <section className="event-stats">
          <div className="event-stat">
            <small>REQUESTS SHOWN</small>
            <h2>{matching.length}</h2>
          </div>

          <div className="event-stat">
            <small>PENDING</small>
            <h2>{count('pending')}</h2>
          </div>

          <div className="event-stat">
            <small>APPROVED</small>
            <h2>{count('approved')}</h2>
          </div>

          <div className="event-stat">
            <small>DECLINED</small>
            <h2>{count('declined')}</h2>
          </div>
        </section>

        <div className="admin-orders-toolbar">
          <input
            type="search"
            placeholder="Search by name, email, reference or location"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search event requests"
          />
          <select value={when} onChange={(e) => setWhen(e.target.value)} aria-label="Event date">
            {Object.entries(WHEN).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
          <select value={eventType} onChange={(e) => setEventType(e.target.value)} aria-label="Event type">
            <option value="All">All event types</option>
            {types.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
          <button type="button" onClick={clearFilters}>
            Clear Filters
          </button>
        </div>

        {notice && (
          <p className="event-notice" role="status">
            {notice}
            <button type="button" onClick={() => setNotice('')} aria-label="Dismiss">
              ×
            </button>
          </p>
        )}

        <section className="event-panel">
          <div className="event-panel-header">
            <h2>Incoming Requests</h2>

            <div className="event-filters">
              {['All', 'Pending', 'Approved', 'Declined'].map((item) => (
                <button
                  key={item}
                  type="button"
                  className={filter === item ? 'selected' : ''}
                  onClick={() => setFilter(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div className="event-request-list">
            {loading && <p>Loading…</p>}
            {loadError && (
              <p className="event-error" role="alert">
                {loadError}
              </p>
            )}
            {!loading && !loadError && filteredRequests.length === 0 && <p>No requests found.</p>}

            {filteredRequests.map((request) => (
              <article className="event-request" key={request.id}>
                <div className="event-request-info">
                  <h3>
                    {request.contactName} · {request.eventType}
                  </h3>

                  <p>
                    {shortDate(request.eventDate)} · {request.guests} guests
                    {request.location ? ` · ${request.location}` : ''} · Ref {request.reference}
                  </p>

                  {request.details && <p>{request.details}</p>}

                  <span className={`event-status ${request.status}`}>{STATUS_LABELS[request.status]}</span>
                </div>

                <div className="event-actions">
                  {request.status !== 'approved' && (
                    <button type="button" className="event-approve" onClick={() => updateStatus(request, 'approved')}>
                      APPROVE
                    </button>
                  )}

                  {request.status !== 'declined' && (
                    <button type="button" className="event-decline" onClick={() => updateStatus(request, 'declined')}>
                      DECLINE
                    </button>
                  )}

                  <button type="button" className="event-reply" onClick={() => openDetails(request)}>
                    DETAILS / REPLY
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>

      {selectedRequest && (
        <div className="event-overlay" onClick={() => setSelectedRequest(null)}>
          <div
            className="event-modal"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="event-details-title"
          >
            <button type="button" className="event-close" onClick={() => setSelectedRequest(null)} aria-label="Close">
              ×
            </button>

            <small>BOOKING {selectedRequest.reference}</small>
            <h2 id="event-details-title">{selectedRequest.contactName}</h2>

            <p>
              <strong>Status:</strong>{' '}
              <span className={`event-status ${selectedRequest.status}`}>{STATUS_LABELS[selectedRequest.status]}</span>
            </p>
            <p><strong>Email:</strong> {selectedRequest.email}</p>
            {selectedRequest.phone && <p><strong>Phone:</strong> {selectedRequest.phone}</p>}
            <p><strong>Date:</strong> {longDate(selectedRequest.eventDate)}</p>
            <p><strong>Guests:</strong> {selectedRequest.guests}</p>
            <p><strong>Type:</strong> {selectedRequest.eventType}</p>
            {selectedRequest.location && <p><strong>Location:</strong> {selectedRequest.location}</p>}
            <p className="event-details-text"><strong>Details:</strong> {selectedRequest.details || '—'}</p>
            <p>
              <strong>Received:</strong> {new Date(selectedRequest.createdAt).toLocaleString('en-US')}
            </p>

            <label>
              Internal note (the customer never sees this)
              <textarea rows="3" maxLength={5000} value={note} onChange={(e) => setNote(e.target.value)} />
            </label>

            <div className="event-modal-actions">
              <button type="button" onClick={saveNote} disabled={saving || note === (selectedRequest.adminNote || '')}>
                {saving ? 'SAVING…' : 'SAVE NOTE'}
              </button>

              <a
                className="event-primary event-email-link"
                href={`mailto:${selectedRequest.email}?subject=${encodeURIComponent(
                  `M.CHA event request ${selectedRequest.reference}`
                )}`}
              >
                REPLY BY EMAIL
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default EventRequests;
