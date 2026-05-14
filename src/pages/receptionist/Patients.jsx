import { useEffect, useState } from 'react';
import api from '../../api/client.js';
import { PageHeader } from '../../components/Section.jsx';

export default function RecepPatients() {
  const [items, setItems] = useState([]);
  const [q, setQ] = useState('');
  const [show, setShow] = useState(false);
  const [form, setForm] = useState({
    full_name: '', email: '', password: 'changeme', phone: '',
    dob: '', gender: '', blood_group: '', address: '',
  });
  const [err, setErr] = useState('');

  async function load() {
    const { data } = await api.get('/patients', { params: q ? { q } : {} });
    setItems(data);
  }
  useEffect(() => { load(); }, []); // eslint-disable-line

  async function create(e) {
    e.preventDefault();
    setErr('');
    try {
      await api.post('/users', { ...form, role: 'patient', dob: form.dob || null });
      setShow(false);
      setForm({ full_name: '', email: '', password: 'changeme', phone: '', dob: '', gender: '', blood_group: '', address: '' });
      load();
    } catch (e2) {
      setErr(e2?.response?.data?.detail || 'Failed');
    }
  }

  return (
    <div>
      <PageHeader
        title="Patients"
        actions={<button className="btn-primary" onClick={() => setShow((v) => !v)}>{show ? 'Cancel' : 'Register patient'}</button>}
      />
      <div className="card mb-3 flex gap-2">
        <input className="input max-w-xs" placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && load()} />
        <button className="btn-secondary" onClick={load}>Search</button>
      </div>
      {show && (
        <form onSubmit={create} className="card mb-3 grid gap-2 sm:grid-cols-2">
          <input className="input" placeholder="Full name" required value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} />
          <input className="input" type="email" placeholder="Email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <input className="input" placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <input className="input" type="date" value={form.dob} onChange={(e) => setForm({ ...form, dob: e.target.value })} />
          <select className="input" value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
            <option value="">Gender</option>
            <option>male</option><option>female</option><option>other</option>
          </select>
          <input className="input" placeholder="Blood group" value={form.blood_group} onChange={(e) => setForm({ ...form, blood_group: e.target.value })} />
          <input className="input sm:col-span-2" placeholder="Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          <input className="input sm:col-span-2" type="password" placeholder="Initial password" required minLength={6} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          {err && <div className="text-rose-600 text-sm sm:col-span-2">{err}</div>}
          <button className="btn-primary sm:col-span-2">Create</button>
        </form>
      )}
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left text-slate-500">
              <th className="p-2">Name</th><th className="p-2">Email</th><th className="p-2">Phone</th><th className="p-2">DOB</th>
            </tr>
          </thead>
          <tbody>
            {items.map((p) => (
              <tr key={p.id} className="border-b">
                <td className="p-2">{p.user.full_name}</td>
                <td className="p-2">{p.user.email}</td>
                <td className="p-2">{p.user.phone || '-'}</td>
                <td className="p-2">{p.dob || '-'}</td>
              </tr>
            ))}
            {items.length === 0 && <tr><td colSpan={4} className="p-4 text-slate-500">No patients</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
