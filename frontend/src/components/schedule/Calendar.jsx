
// Month grid for the public pop-up schedule. Schedule.jsx owns the month and loads its
// pop-ups from the API (GET /api/popups), so the calendar only draws what it is given.
// Each event needs a `date` (YYYY-MM-DD) plus calendarName, area and time for the button.
function Calendar({ events, currentDate, onChangeMonth, onSelectEvent, loading }) {
  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()

  const firstDay = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()

  const monthName = currentDate.toLocaleString('en-US', {
    month: 'long',
    year: 'numeric',
  })

  const changeMonth = (amount) => {
    onChangeMonth(new Date(year, month + amount, 1))
  }

  const eventsByDate = {}
  for (const event of events) {
    ;(eventsByDate[event.date] ||= []).push(event)
  }

  const calendarCells = []

  for (let i = 0; i < firstDay; i++) {
    calendarCells.push(
      <div className="calendar-day empty" key={`empty-${i}`} />
    )
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const isoDate = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
    const dayEvents = eventsByDate[isoDate] || []

    calendarCells.push(
      <div className="calendar-day" key={day}>
        <span className="calendar-day-number">{day}</span>

        {dayEvents.map((event) => (
          <button
            className="calendar-event"
            key={event.id}
            onClick={() => onSelectEvent(event)}
          >
            <span className="event-name">{event.calendarName}</span>
            <span className="event-area">{event.area}</span>
            <span className="event-time">{event.time}</span>
          </button>
        ))}
      </div>
    )
  }

  return (
    <div className="calendar" aria-busy={loading ? 'true' : undefined}>
      <div className="calendar-header">
        <button
          className="calendar-nav-button"
          onClick={() => changeMonth(-1)}
          aria-label="Previous month"
        >
          ‹
        </button>

        <h2>{monthName}</h2>

        <button
          className="calendar-nav-button"
          onClick={() => changeMonth(1)}
          aria-label="Next month"
        >
          ›
        </button>
      </div>

      <div className="calendar-grid">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
          <div className="calendar-weekday" key={day}>
            {day}
          </div>
        ))}

        {calendarCells}
      </div>
    </div>
  )
}

export default Calendar
