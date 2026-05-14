import { useEffect, useState } from 'react';
import api from '../../api/client.js';
import { PageHeader, StatusBadge } from '../../components/Section.jsx';

export default function PatientAppointments() {
  const [items, setItems] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [show, setShow] = useState(false);
  const [form, setForm] = useState({ doctor_id: '', scheduled_at: '', duration_min: 30, reason: '' });
  const [err, setErr] = useState('');

  async function load() {
    const [a, d] = await Promise.all([api.get('/appointments'), api.get('/doctors')]);
    setItems(a.data); setDoctors(d.data);
  }
  useEffect(() => { load(); }, []);

  async function book(e) {
    e.preventDefault();
    setErr('');
    try {
      await api.post('/appointments', {
        doctor_id: parseInt(form.doctor_id),
        scheduled_at: new Date(form.scheduled_at).toISOString(),
        duration_min: parseInt(form.duration_min),
        reason: form.reason,
      });
      setShow(false);
      setForm({ doctor_id: '', scheduled_at: '', duration_min: 30, reason: '' });
      load();
    } catch (e2) {
      setErr(e2?.response?.data?.detail || 'Failed');
    }
  }

  async function cancel(a) {
    if (!confirm('Cancel this appointment?')) return;
    await api.patch(`/appointments/${a.id}`, { status: 'cancelled' });
    load();
  }

  return (
    <div>
      <PageHeader
        title="My Appointments"
        actions={<button className="btn-primary" onClick={() => setShow((v) => !v)}>{show ? 'Cancel' : 'Book new'}</button>}
      />
      {show && (
        <form onSubmit={book} className="card mb-3 grid gap-2 sm:grid-cols-2">
          <select className="input" required value={form.doctor_id} onChange={(e) => setForm({ ...form, doctor_id: e.target.value })}>
            <option value="">Choose doctor…</option>
            {doctors.map((d) => <option key={d.id} value={d.id}>{d.user.full_name} — {d.specialization} (₹{Number(d.consultation_fee).toFixed(0)})</option>)}
          </select>
          <input className="input" type="datetime-local" required value={form.scheduled_at} onChange={(e) => setForm({ ...form, scheduled_at: e.target.value })} />
          <input className="input" type="number" min={15} step={15} value={form.duration_min} onChange={(e) => setForm({ ...form, duration_min: e.target.value })} />
          <input className="input" placeholder="Reason for visit" value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} />
          {err && <div className="text-rose-600 text-sm sm:col-span-2">{err}</div>}
          <button className="btn-primary sm:col-span-2">Book appointment</button>
        </form>
      )}
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left text-slate-500">
              <th className="p-2">When</th><th className="p-2">Doctor</th><th className="p-2">Reason</th><th className="p-2">Status</th><th className="p-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((a) => (
              <tr key={a.id} className="border-b">
                <td className="p-2">{new Date(a.scheduled_at).toLocaleString()}</td>
                <td className="p-2">{a.doctor?.user?.full_name}</td>
                <td className="p-2">{a.reason || '-'}</td>
                <td className="p-2"><StatusBadge status={a.status} /></td>
                <td className="p-2">
                  {a.status !== 'cancelled' && a.status !== 'completed' && (
                    <button className="btn-danger !py-1 !px-2 text-xs" onClick={() => cancel(a)}>Cancel</button>
                  )}
                </td>
              </tr>
            ))}
            {items.length === 0 && <tr><td colSpan={5} className="p-4 text-slate-500">No appointments</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
