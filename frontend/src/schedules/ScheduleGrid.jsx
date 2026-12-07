import { dayLabel, shiftRange, weekDays } from './api';

// employees: [{id,name,title}], shifts: [{id,user_id,date,start,end,type}]
export default function ScheduleGrid({ weekStart, employees, shifts, onDeleteShift }) {
  const days = weekDays(weekStart);
  const cell = (empId, day) => shifts.filter((s) => s.user_id === empId && s.date === day);

  return (
    <div className="sched-card">
      <div className="sched-scroll">
        <table className="sched-table">
          <thead>
            <tr>
              <th>EMPLOYEE</th>
              {days.map((d) => <th key={d}>{dayLabel(d)}</th>)}
            </tr>
          </thead>
          <tbody>
            {employees.map((e) => (
              <tr key={e.id}>
                <td>
                  <div className="sched-emp">
                    <span className="sched-avatar">{e.name[0]}</span>
                    <div><strong>{e.name}</strong><small>{e.title}</small></div>
                  </div>
                </td>
                {days.map((d) => {
                  const list = cell(e.id, d);
                  return (
                    <td key={d}>
                      {list.length === 0 && <span className="sched-off">—</span>}
                      {list.map((s) => (
                        <div
                          key={s.id}
                          className={`shift shift-${s.type.toLowerCase().replace(' ', '')} ${s.published === 0 || s.published === false ? 'shift-draft' : ''}`}
                          title={onDeleteShift ? 'Click to remove' : undefined}
                          onClick={onDeleteShift ? () => onDeleteShift(s) : undefined}
                        >
                          <small>{s.type}</small>
                          <span>{shiftRange(s)}</span>
                        </div>
                      ))}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
