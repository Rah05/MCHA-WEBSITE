import { useEffect, useState } from 'react';
import ScheduleGrid from './ScheduleGrid';
import ClockInOut from './ClockInOut';
import { api, addDays, mondayOf, weekTitle } from './api';
import './schedules.css';

// Set VITE_PAYROLL_URL in .env once the client sends the payroll link (after Dec 7). Button hides until then.
const PAYROLL_URL = import.meta.env.VITE_PAYROLL_URL;

// Staff page at /staff/schedule. The signed-in user comes from localStorage ("user"), same as App.jsx's guard.
export default function MySchedule() {
  const user = JSON.parse(localStorage.getItem('user') || 'null') || {};
  const [week, setWeek] = useState(mondayOf());
  const [shifts, setShifts] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api(`/me/schedule?week=${week}`)
      .then((d) => { setShifts(d.shifts); setError(''); })
      .catch((e) => setError(e.message));
  }, [week]);

  return (
    <div className="sched-page">
      <header className="sched-header">
        <div>
          <h1>My Schedule</h1>
          <p>{weekTitle(week)}</p>
        </div>
        <div className="sched-actions">
          <button className="btn-outline" onClick={() => setWeek(addDays(week, -7))}>← PREV WEEK</button>
          <button className="btn-outline" onClick={() => setWeek(addDays(week, 7))}>NEXT WEEK →</button>
          {PAYROLL_URL && (
            <a className="btn-dark" href={PAYROLL_URL} target="_blank" rel="noopener noreferrer">PAYROLL ↗</a>
          )}
        </div>
      </header>

      {error && <div className="sched-alert sched-alert-error" role="alert">{error}</div>}

      <ClockInOut />

      <ScheduleGrid weekStart={week} employees={[{ id: user.id, name: user.first_name ? `${user.first_name} ${user.last_name?.[0] || ''}.` : 'Me', title: user.role || '' }]} shifts={shifts} />
      {shifts.length === 0 && <p className="sched-muted">No published shifts this week.</p>}
    </div>
  );
}
