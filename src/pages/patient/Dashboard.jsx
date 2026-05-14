import { useEffect, useState } from 'react';
import api from '../../api/client.js';
import { PageHeader, Stat, StatusBadge } from '../../components/Section.jsx';
import { useAuth } from '../../auth/AuthContext.jsx';

export default function PatientDashboard() {
  const { user } = useAuth();
  const [s, setS] = useState({});
  const [next, setNext] = useState([]);

  useEffect(() => {
    api.get('/analytics/summary').then((r) => setS(r.data));
    api
      .get('/appointments', { params: { date_from: new Date().toISOString() } })
      .then((r) => setNext(r.data.slice(0, 5)));
  }, []);

  return (
    <div>
      <PageHeader title={`Welcome, ${user.full_name}`} subtitle="Your health overview" />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Stat label="Upcoming appointments" value={s.upcoming_appointments ?? '-'} />
        <Stat label="Outstanding balance" value={`₹${(s.outstanding_balance ?? 0).toFixed(0)}`} />
      </div>
      <div className="mt-4 card">
        <div className="mb-2 font-semibold">Upcoming visits</div>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left text-slate-500">
              <th className="p-2">When</th><th className="p-2">Doctor</th><th className="p-2">Reason</th><th className="p-2">Status</th>
            </tr>
          </thead>
          <tbody>
            {next.map((a) => (
              <tr key={a.id} className="border-b">
                <td className="p-2">{new Date(a.scheduled_at).toLocaleString()}</td>
                <td className="p-2">{a.doctor?.user?.full_name}</td>
                <td className="p-2">{a.reason || '-'}</td>
                <td className="p-2"><StatusBadge status={a.status} /></td>
              </tr>
            ))}
            {next.length === 0 && <tr><td className="p-4 text-slate-500" colSpan={4}>Nothing scheduled.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
