import { useEffect, useState } from 'react';
import api from '../../api/client.js';
import { PageHeader } from '../../components/Section.jsx';

export default function AdminPatients() {
  const [items, setItems] = useState([]);
  const [q, setQ] = useState('');

  async function load() {
    const { data } = await api.get('/patients', { params: q ? { q } : {} });
    setItems(data);
  }
  useEffect(() => { load(); }, []); // eslint-disable-line

  return (
    <div>
      <PageHeader title="Patients" />
      <div className="card mb-3 flex gap-2">
        <input className="input max-w-xs" placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && load()} />
        <button className="btn-secondary" onClick={load}>Search</button>
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left text-slate-500">
              <th className="p-2">Name</th>
              <th className="p-2">Email</th>
              <th className="p-2">DOB</th>
              <th className="p-2">Gender</th>
              <th className="p-2">Blood</th>
            </tr>
          </thead>
          <tbody>
            {items.map((p) => (
              <tr key={p.id} className="border-b">
                <td className="p-2">{p.user.full_name}</td>
                <td className="p-2">{p.user.email}</td>
                <td className="p-2">{p.dob || '-'}</td>
                <td className="p-2">{p.gender || '-'}</td>
                <td className="p-2">{p.blood_group || '-'}</td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr><td colSpan={5} className="p-4 text-slate-500">No patients</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
