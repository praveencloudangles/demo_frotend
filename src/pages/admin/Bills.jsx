import { useEffect, useState } from 'react';
import api from '../../api/client.js';
import { PageHeader, StatusBadge } from '../../components/Section.jsx';

export default function AdminBills() {
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState('');

  async function load() {
    const { data } = await api.get('/bills', { params: status ? { status } : {} });
    setItems(data);
  }
  useEffect(() => { load(); }, [status]); // eslint-disable-line

  return (
    <div>
      <PageHeader title="All Bills" />
      <div className="card mb-3 flex gap-2">
        <select className="input max-w-xs" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All</option>
          <option>unpaid</option>
          <option>partial</option>
          <option>paid</option>
        </select>
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left text-slate-500">
              <th className="p-2">#</th>
              <th className="p-2">Patient</th>
              <th className="p-2">Total</th>
              <th className="p-2">Paid</th>
              <th className="p-2">Status</th>
              <th className="p-2">Created</th>
            </tr>
          </thead>
          <tbody>
            {items.map((b) => (
              <tr key={b.id} className="border-b">
                <td className="p-2">{b.id}</td>
                <td className="p-2">{b.patient?.user?.full_name}</td>
                <td className="p-2">₹{Number(b.total).toFixed(2)}</td>
                <td className="p-2">₹{Number(b.paid).toFixed(2)}</td>
                <td className="p-2"><StatusBadge status={b.status} /></td>
                <td className="p-2">{new Date(b.created_at).toLocaleDateString()}</td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr><td colSpan={6} className="p-4 text-slate-500">No bills</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
