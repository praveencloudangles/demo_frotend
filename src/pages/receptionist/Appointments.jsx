import { useEffect, useState } from 'react';
import api from '../../api/client.js';
import { PageHeader, StatusBadge } from '../../components/Section.jsx';

export default function RecepAppointments() {
  const [items, setItems] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [show, setShow] = useState(false);
  const [form, setForm] = useState({ patient_id: '', doctor_id: '', scheduled_at: '', duration_min: 30, reason: '' });
  const [err, setErr] = useState('');

  async function load() {
    const [a, p, d] = await Promise.all([
      api.get('/appointments'),
      api.get('/patients'),
      api.get('/doctors'),
    ]);
    setItems(a.data); setPatients(p.data); setDoctors(d.data);
  }
  useEffect(() => { load(); }, []);

  async function create(e) {
    e.preventDefault();
    setErr('');
    try {
      await api.post('/appointments', {
        patient_id: parseInt(form.patient_id),
        doctor_id: parseInt(form.doctor_id),
        scheduled_at: new Date(form.scheduled_at).toISOString(),
        duration_min: parseInt(form.duration_min),
        reason: form.reason,
      });
      setShow(false);
      setForm({ patient_id: '', doctor_id: '', scheduled_at: '', duration_min: 30, reason: '' });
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
        title="Appointments"
        actions={<button className="btn-primary" onClick={() => setShow((v) => !v)}>{show ? 'Cancel' : 'Schedule'}</button>}
      />
      {show && (
        <form onSubmit={create} className="card mb-3 grid gap-2 sm:grid-cols-2">
          <select className="input" required value={form.patient_id} onChange={(e) => setForm({ ...form, patient_id: e.target.value })}>
            <option value="">Patient…</option>
            {patients.map((p) => <option key={p.id} value={p.id}>{p.user.full_name}</option>)}
          </select>
          <select className="input" required value={form.doctor_id} onChange={(e) => setForm({ ...form, doctor_id: e.target.value })}>
            <option value="">Doctor…</option>
            {doctors.map((d) => <option key={d.id} value={d.id}>{d.user.full_name} — {d.specialization}</option>)}
          </select>
          <input className="input" type="datetime-local" required value={form.scheduled_at} onChange={(e) => setForm({ ...form, scheduled_at: e.target.value })} />
          <input className="input" type="number" min={15} step={15} value={form.duration_min} onChange={(e) => setForm({ ...form, duration_min: e.target.value })} />
          <input className="input sm:col-span-2" placeholder="Reason" value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} />
          {err && <div className="text-rose-600 text-sm sm:col-span-2">{err}</div>}
          <button className="btn-primary sm:col-span-2">Schedule</button>
        </form>
      )}
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left text-slate-500">
              <th className="p-2">When</th><th className="p-2">Patient</th><th className="p-2">Doctor</th><th className="p-2">Status</th><th className="p-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((a) => (
              <tr key={a.id} className="border-b">
                <td className="p-2">{new Date(a.scheduled_at).toLocaleString()}</td>
                <td className="p-2">{a.patient?.user?.full_name}</td>
                <td className="p-2">{a.doctor?.user?.full_name}</td>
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
