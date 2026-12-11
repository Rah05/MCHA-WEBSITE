
import { useEffect, useState } from 'react'
import { getPopups } from '../api/popups'
import { timeRange, toIsoDay } from '../utils/dates'
import Header from '../components/Header'
import Calendar from '../components/schedule/Calendar'
import EventModal from '../components/schedule/EventModal'
import '../styles/Schedule.css'

// API pop-up -> the shape Calendar and EventModal use.
function toCalendarEvent(popup) {
  return {
    id: popup.id,
    date: popup.date,
    location: popup.name,
    calendarName: popup.shortName,
    area: popup.area,
    time: timeRange(popup.startTime, popup.endTime),
    address: popup.address,
    description: popup.description,
    mapQuery: popup.mapQuery,
  }
}

function Schedule() {
  const [selectedEvent, setSelectedEvent] = useState(null)
  const [month, setMonth] = useState(() => {
    const now = new Date()
    return new Date(now.getFullYear(), now.getMonth(), 1)
  })
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Pop-ups come from the admin Pop-ups & Calendar page (SCRUM-23), one month at a time.
  useEffect(() => {
    let active = true
    const from = toIsoDay(month)
    const to = toIsoDay(new Date(month.getFullYear(), month.getMonth() + 1, 0))
    setLoading(true)
    setError('')
    getPopups(from, to)
      .then((popups) => active && setEvents(popups.map(toCalendarEvent)))
      .catch(() => {
        if (!active) return
        setEvents([])
        setError('We could not load the schedule right now. Please try again in a moment.')
      })
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [month])

  return (
    <>
      <Header />

      <main className="schedule-page">
        <section className="schedule-heading">
          <p className="schedule-eyebrow">COME FIND US</p>
          <h1>Pop-Up Schedule</h1>
          <p>
            Find out where M.CHA will be each week.
            We look forward to seeing you!
          </p>
        </section>

        <section className="schedule-calendar-section">
          {error && (
            <p className="schedule-message" role="alert">
              {error}
            </p>
          )}
          {!error && !loading && events.length === 0 && (
            <p className="schedule-message">
              No pop-ups are scheduled this month yet. Check back soon!
            </p>
          )}
          <Calendar
            events={events}
            currentDate={month}
            onChangeMonth={setMonth}
            onSelectEvent={setSelectedEvent}
            loading={loading}
          />
        </section>

        <p className="schedule-closed-note">
          M.CHA is closed every Tuesday, Wednesday, and Thursday.
        </p>
      </main>

      {selectedEvent && (
        <EventModal
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
        />
      )}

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
        </div>

        <div className="footer-bottom">
          <p>© 2026 M.CHA. All rights reserved.</p>
        </div>
      </footer>
    </>
  )
}

export default Schedule
