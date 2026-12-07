import { useEffect, useState } from 'react';
import { api, shiftRange } from './api';

export default function ClockInOut() {
  const [state, setState] = useState({ clockedIn: false, since: null, today: [] });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = () => api('/me/clock').then(setState).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  const toggle = async () => {
    setBusy(true); setError('');
    try {
      await api(state.clockedIn ? '/me/clock-out' : '/me/clock-in', { method: 'POST' });
      await load();
    } catch (e) { setError(e.message); }
    setBusy(false);
  };

  return (
    <section className="sched-card sched-pad clock-card">
      <div>
        <h2>{state.clockedIn ? 'You’re clocked in' : 'You’re clocked out'}</h2>
        <p className="sched-muted">
          {state.clockedIn && state.since
            ? `Since ${new Date(state.since).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`
            : state.today.length
              ? `Today: ${state.today.map((s) => `${s.type} ${shiftRange(s)}`).join(', ')}`
              : 'No shift scheduled today.'}
        </p>
        {error && <p className="sched-error-text" role="alert">{error}</p>}
      </div>
      <button className="btn-dark" disabled={busy} onClick={toggle}>
        {state.clockedIn ? 'CLOCK OUT' : 'CLOCK IN'}
      </button>
    </section>
  );
}
