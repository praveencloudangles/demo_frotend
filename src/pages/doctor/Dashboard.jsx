import { useEffect, useState } from 'react';
import api from '../../api/client.js';
import { PageHeader, Stat, StatusBadge } from '../../components/Section.jsx';

export default function DoctorDashboard() {
  const [summary, setSummary] = useState({});
  const [today, setToday] = useState([]);

  useEffect(() => {
    api.get('/analytics/summary').then((r) => setSummary(r.data));
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setDate(end.getDate() + 1);
    api
      .get('/appointments', {
        params: { date_from: start.toISOString(), date_to: end.toISOString() },
      })
      .then((r) => setToday(r.data));
  }, []);

  return (
    <div>
      <PageHeader title="Doctor Dashboard" />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Stat label="Today" value={summary.today ?? '-'} />
        <Stat label="Upcoming" value={summary.upcoming ?? '-'} />
        <Stat label="Completed" value={summary.completed ?? '-'} />
      </div>
      <div className="mt-4 card">
        <div className="mb-2 font-semibold">Today's appointments</div>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left text-slate-500">
              <th className="p-2">Time</th>
              <th className="p-2">Patient</th>
              <th className="p-2">Reason</th>
              <th className="p-2">Status</th>
            </tr>
          </thead>
          <tbody>
            {today.map((a) => (
              <tr key={a.id} className="border-b">
                <td className="p-2">{new Date(a.scheduled_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</td>
                <td className="p-2">{a.patient?.user?.full_name}</td>
                <td className="p-2">{a.reason || '-'}</td>
                <td className="p-2"><StatusBadge status={a.status} /></td>
              </tr>
            ))}
            {today.length === 0 && (
              <tr><td className="p-4 text-slate-500" colSpan={4}>No appointments today</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
