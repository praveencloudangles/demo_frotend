import { useEffect, useState } from 'react';
import api from '../../api/client.js';
import { PageHeader } from '../../components/Section.jsx';

export default function AdminDoctors() {
  const [docs, setDocs] = useState([]);
  const [q, setQ] = useState('');

  async function load() {
    const { data } = await api.get('/doctors', { params: q ? { q } : {} });
    setDocs(data);
  }
  useEffect(() => { load(); }, []); // eslint-disable-line

  return (
    <div>
      <PageHeader title="Doctors" subtitle="Specialists in the hospital" />
      <div className="card mb-3 flex gap-2">
        <input className="input max-w-xs" placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && load()} />
        <button className="btn-secondary" onClick={load}>Search</button>
      </div>
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {docs.map((d) => (
          <div key={d.id} className="card">
            <div className="font-semibold">{d.user.full_name}</div>
            <div className="text-sm text-slate-600">{d.specialization} · {d.years_experience} yrs</div>
            <div className="text-xs text-slate-500">{d.qualification}</div>
            <div className="mt-2 text-sm">Fee: ₹{Number(d.consultation_fee).toFixed(0)}</div>
            <div className="text-xs text-slate-500">{d.user.email}</div>
          </div>
        ))}
        {docs.length === 0 && <div className="text-slate-500">No doctors</div>}
      </div>
    </div>
  );
}
