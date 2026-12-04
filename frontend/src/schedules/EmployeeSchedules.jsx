import { useCallback, useEffect, useState } from 'react';
import ScheduleGrid from './ScheduleGrid';
import { api, addDays, mondayOf, weekTitle, weekDays, dayLabel } from './api';
import './schedules.css';

const TYPES = ['Stand', 'Pop-up', 'Prep', 'Event'];

// Admin page: route it at /admin/schedules inside your admin layout (sidebar comes from the layout).
export default function EmployeeSchedules() {
  const [week, setWeek] = useState(mondayOf());
  const [data, setData] = useState({ employees: [], shifts: [], coverage: [] });
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [form, setForm] = useState({ user_id: '', type: 'Stand', date: week, start: '10:00', end: '16:00' });

  const load = useCallback(async () => {
    try {
      setError('');
      setData(await api(`/admin/schedules?week=${week}`));
    } catch (e) { setError(e.message); }
  }, [week]);

  useEffect(() => { load(); setForm((f) => ({ ...f, date: week })); }, [load, week]);

  const addShift = async (e) => {
    e.preventDefault();
    try {
      setError('');
      await api('/admin/shifts', { method: 'POST', body: JSON.stringify({ ...form, user_id: Number(form.user_id) }) });
      load();
    } catch (err) { setError(err.message); }
  };

  const deleteShift = async (s) => {
    if (!window.confirm('Remove this shift?')) return;
    try { await api(`/admin/shifts/${s.id}`, { method: 'DELETE' }); load(); }
    catch (err) { setError(err.message); }
  };

  const publish = async () => {
    try {
      const r = await api('/admin/schedules/publish', { method: 'POST', body: JSON.stringify({ week }) });
      setNotice(`Published ${r.published} shift(s). Staff can now see this week.`);
      load();
    } catch (err) { setError(err.message); }
  };

  return (
    <div className="sched-page">
      <header className="sched-header">
        <div>
          <h1>Employee Schedules</h1>
          <p>{weekTitle(week)} · shifts are matched to the pop-up calendar.</p>
        </div>
        <div className="sched-actions">
          <button className="btn-outline" onClick={() => setWeek(addDays(week, -7))}>← PREV WEEK</button>
          <button className="btn-outline" onClick={() => setWeek(addDays(week, 7))}>NEXT WEEK →</button>
          <button className="btn-dark" onClick={publish}>PUBLISH SCHEDULE</button>
        </div>
      </header>

      {error && <div className="sched-alert sched-alert-error" role="alert">{error}</div>}
      {notice && <div className="sched-alert">{notice}</div>}

      <ScheduleGrid weekStart={week} employees={data.employees} shifts={data.shifts} onDeleteShift={deleteShift} />

      <div className="sched-lower">
        <section className="sched-card sched-pad">
          <h2>Coverage check</h2>
          {data.coverage.length === 0 && <p className="sched-muted">No pop-ups or events this week.</p>}
          {data.coverage.map((c) => {
            const short = c.scheduled < c.needed;
            return (
              <div className="coverage-row" key={c.id}>
                <div>
                  <strong>{dayLabel(c.date)} · {c.name}</strong>
                  <small>{c.scheduled} of {c.needed} staff{short ? ` — needs ${c.needed - c.scheduled} more` : ' scheduled'}</small>
                </div>
                <span className={`pill ${short ? 'pill-short' : 'pill-ok'}`}>{short ? 'Short-staffed' : 'Covered'}</span>
              </div>
            );
          })}
        </section>

        <form className="sched-card sched-pad" onSubmit={addShift}>
          <h2>Add a shift</h2>
          <div className="form-grid">
            <label>Employee
              <select required value={form.user_id} onChange={(e) => setForm({ ...form, user_id: e.target.value })}>
                <option value="">Select…</option>
                {data.employees.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
              </select>
            </label>
            <label>Type
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                {TYPES.map((t) => <option key={t}>{t}</option>)}
              </select>
            </label>
            <label>Date
              <select value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })}>
                {weekDays(week).map((d) => <option key={d} value={d}>{dayLabel(d)}</option>)}
              </select>
            </label>
            <label>Start
              <input type="time" required value={form.start} onChange={(e) => setForm({ ...form, start: e.target.value })} />
            </label>
            <label>End
              <input type="time" required value={form.end} onChange={(e) => setForm({ ...form, end: e.target.value })} />
            </label>
          </div>
          <button className="btn-dark btn-block" type="submit">ADD SHIFT</button>
        </form>
      </div>
    </div>
  );
}
