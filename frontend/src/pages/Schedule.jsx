
import { useState } from 'react'
import { weeklyEvents } from '../data/weeklyEvents'
import Header from '../components/Header'
import Calendar from '../components/schedule/Calendar'
import EventModal from '../components/schedule/EventModal'
import '../styles/Schedule.css'

function Schedule() {
  const [selectedEvent, setSelectedEvent] = useState(null)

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
          <Calendar
            weeklyEvents={weeklyEvents}
            onSelectEvent={setSelectedEvent}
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
