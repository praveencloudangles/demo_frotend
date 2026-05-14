import { useEffect, useState } from 'react';
import api from '../../api/client.js';
import { PageHeader } from '../../components/Section.jsx';

const ROLES = ['admin', 'doctor', 'receptionist', 'patient'];

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [q, setQ] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    password: '',
    role: 'doctor',
    phone: '',
    specialization: '',
    consultation_fee: 0,
  });
  const [err, setErr] = useState('');

  async function load() {
    const params = {};
    if (q) params.q = q;
    if (roleFilter) params.role = roleFilter;
    const { data } = await api.get('/users', { params });
    setUsers(data);
  }

  useEffect(() => {
    load();
  }, [roleFilter]); // eslint-disable-line

  async function createUser(e) {
    e.preventDefault();
    setErr('');
    try {
      await api.post('/users', form);
      setShowCreate(false);
      setForm({
        full_name: '',
        email: '',
        password: '',
        role: 'doctor',
        phone: '',
        specialization: '',
        consultation_fee: 0,
      });
      load();
    } catch (e2) {
      setErr(e2?.response?.data?.detail || 'Failed');
    }
  }

  async function toggleActive(u) {
    await api.patch(`/users/${u.id}`, { is_active: !u.is_active });
    load();
  }

  async function remove(u) {
    if (!confirm(`Delete ${u.email}?`)) return;
    await api.delete(`/users/${u.id}`);
    load();
  }

  return (
    <div>
      <PageHeader
        title="Users"
        subtitle="Manage staff and patient accounts"
        actions={
          <button className="btn-primary" onClick={() => setShowCreate((v) => !v)}>
            {showCreate ? 'Cancel' : 'New user'}
          </button>
        }
      />
      <div className="card mb-3 flex flex-wrap gap-2">
        <input
          className="input max-w-xs"
          placeholder="Search name or email"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && load()}
        />
        <select className="input max-w-xs" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
          <option value="">All roles</option>
          {ROLES.map((r) => (
            <option key={r}>{r}</option>
          ))}
        </select>
        <button className="btn-secondary" onClick={load}>
          Search
        </button>
      </div>

      {showCreate && (
        <form onSubmit={createUser} className="card mb-3 grid gap-2 sm:grid-cols-2">
          <input className="input" placeholder="Full name" required value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} />
          <input className="input" type="email" placeholder="Email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <input className="input" type="password" placeholder="Password (min 6)" required minLength={6} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          <select className="input" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
            {ROLES.map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
          <input className="input" placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          {form.role === 'doctor' && (
            <>
              <input className="input" placeholder="Specialization" value={form.specialization} onChange={(e) => setForm({ ...form, specialization: e.target.value })} />
              <input className="input" type="number" placeholder="Consultation fee" value={form.consultation_fee} onChange={(e) => setForm({ ...form, consultation_fee: parseFloat(e.target.value) || 0 })} />
            </>
          )}
          {err && <div className="text-rose-600 text-sm sm:col-span-2">{err}</div>}
          <button className="btn-primary sm:col-span-2">Create user</button>
        </form>
      )}

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left text-slate-500">
              <th className="p-2">Name</th>
              <th className="p-2">Email</th>
              <th className="p-2">Role</th>
              <th className="p-2">Active</th>
              <th className="p-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-b">
                <td className="p-2">{u.full_name}</td>
                <td className="p-2">{u.email}</td>
                <td className="p-2 capitalize">{u.role}</td>
                <td className="p-2">{u.is_active ? 'Yes' : 'No'}</td>
                <td className="p-2 flex gap-2">
                  <button className="btn-secondary !py-1 !px-2 text-xs" onClick={() => toggleActive(u)}>
                    {u.is_active ? 'Disable' : 'Enable'}
                  </button>
                  <button className="btn-danger !py-1 !px-2 text-xs" onClick={() => remove(u)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {users.length === 0 && (
              <tr>
                <td className="p-4 text-slate-500" colSpan={5}>
                  No users
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
