import { useEffect, useState } from 'react';
import api from '../../api/client.js';
import { PageHeader, StatusBadge } from '../../components/Section.jsx';

const STATUS = ['', 'scheduled', 'confirmed', 'completed', 'cancelled', 'no_show'];

export default function AdminAppointments() {
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState('');

  async function load() {
    const { data } = await api.get('/appointments', { params: status ? { status } : {} });
    setItems(data);
  }
  useEffect(() => { load(); }, [status]); // eslint-disable-line

  return (
    <div>
      <PageHeader title="All Appointments" />
      <div className="card mb-3 flex gap-2">
        <select className="input max-w-xs" value={status} onChange={(e) => setStatus(e.target.value)}>
          {STATUS.map((s) => <option key={s} value={s}>{s || 'All statuses'}</option>)}
        </select>
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left text-slate-500">
              <th className="p-2">When</th>
              <th className="p-2">Patient</th>
              <th className="p-2">Doctor</th>
              <th className="p-2">Reason</th>
              <th className="p-2">Status</th>
            </tr>
          </thead>
          <tbody>
            {items.map((a) => (
              <tr key={a.id} className="border-b">
                <td className="p-2">{new Date(a.scheduled_at).toLocaleString()}</td>
                <td className="p-2">{a.patient?.user?.full_name}</td>
                <td className="p-2">{a.doctor?.user?.full_name}</td>
                <td className="p-2">{a.reason || '-'}</td>
                <td className="p-2"><StatusBadge status={a.status} /></td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr><td colSpan={5} className="p-4 text-slate-500">No appointments</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
