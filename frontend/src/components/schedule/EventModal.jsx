
function EventModal({ event, onClose }) {
  if (!event) return null

  const mapUrl = `https://www.google.com/maps?q=${encodeURIComponent(
    event.mapQuery
  )}&output=embed`

  return (
    <div className="schedule-modal-overlay" onClick={onClose}>
      <div
        className="schedule-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="event-modal-title"
      >
        <button
          className="schedule-modal-close"
          onClick={onClose}
          aria-label="Close event details"
        >
          ×
        </button>

        <p className="schedule-eyebrow">M.CHA POP-UP</p>
        <h2 id="event-modal-title">{event.location}</h2>

        <div className="schedule-modal-info">
          <p>
            <strong>Date</strong>
            {new Date(`${event.date}T12:00:00`).toLocaleDateString(
              'en-US',
              {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
                year: 'numeric',
              }
            )}
          </p>

          <p>
            <strong>Hours</strong>
            {event.time}
          </p>

          <p>
            <strong>Location</strong>
            {event.address}
          </p>
        </div>

        <p className="schedule-modal-description">
          {event.description}
        </p>

        <div className="schedule-map">
          <iframe
            title={`Map of ${event.location}`}
            src={mapUrl}
            width="100%"
            height="250"
            loading="lazy"
            allowFullScreen
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>

        <a
          className="schedule-directions-button"
          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(event.mapQuery)}`}
          target="_blank"
          rel="noreferrer"
        >
          GET DIRECTIONS
        </a>
      </div>
    </div>
  )
}

export default EventModal
