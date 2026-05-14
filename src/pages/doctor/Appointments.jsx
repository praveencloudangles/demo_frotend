import { useEffect, useState } from 'react';
import api from '../../api/client.js';
import { PageHeader, StatusBadge } from '../../components/Section.jsx';

export default function DoctorAppointments() {
  const [items, setItems] = useState([]);
  const [history, setHistory] = useState([]);
  const [selected, setSelected] = useState(null);
  const [presOpen, setPresOpen] = useState(false);
  const [presForm, setPresForm] = useState({ diagnosis: '', notes: '', items: [{ medicine: '', dosage: '', frequency: '', duration: '' }] });

  async function load() {
    const { data } = await api.get('/appointments');
    setItems(data);
  }
  useEffect(() => { load(); }, []);

  async function changeStatus(a, status) {
    await api.patch(`/appointments/${a.id}`, { status });
    load();
  }

  async function viewHistory(a) {
    setSelected(a);
    const { data } = await api.get('/prescriptions', { params: { patient_id: a.patient_id } });
    setHistory(data);
  }

  async function submitPrescription(e) {
    e.preventDefault();
    if (!selected) return;
    const items = presForm.items.filter((i) => i.medicine.trim());
    if (!items.length) return;
    await api.post('/prescriptions', {
      appointment_id: selected.id,
      patient_id: selected.patient_id,
      diagnosis: presForm.diagnosis,
      notes: presForm.notes,
      items,
    });
    await api.patch(`/appointments/${selected.id}`, { status: 'completed' });
    setPresOpen(false);
    setPresForm({ diagnosis: '', notes: '', items: [{ medicine: '', dosage: '', frequency: '', duration: '' }] });
    load();
    viewHistory(selected);
  }

  return (
    <div>
      <PageHeader title="My Appointments" />
      <div className="grid gap-4 lg:grid-cols-[1fr_1fr]">
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-slate-500">
                <th className="p-2">When</th>
                <th className="p-2">Patient</th>
                <th className="p-2">Status</th>
                <th className="p-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((a) => (
                <tr key={a.id} className="border-b">
                  <td className="p-2">{new Date(a.scheduled_at).toLocaleString()}</td>
                  <td className="p-2">{a.patient?.user?.full_name}</td>
                  <td className="p-2"><StatusBadge status={a.status} /></td>
                  <td className="p-2 flex flex-wrap gap-1">
                    <button className="btn-secondary !py-1 !px-2 text-xs" onClick={() => viewHistory(a)}>View</button>
                    <button className="btn-primary !py-1 !px-2 text-xs" onClick={() => { setSelected(a); setPresOpen(true); }}>Prescribe</button>
                    {a.status !== 'completed' && (
                      <button className="btn-secondary !py-1 !px-2 text-xs" onClick={() => changeStatus(a, 'completed')}>Mark done</button>
                    )}
                    {a.status !== 'cancelled' && (
                      <button className="btn-danger !py-1 !px-2 text-xs" onClick={() => changeStatus(a, 'cancelled')}>Cancel</button>
                    )}
                  </td>
                </tr>
              ))}
              {items.length === 0 && (
                <tr><td colSpan={4} className="p-4 text-slate-500">No appointments</td></tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="card">
          <div className="font-semibold mb-2">{selected ? `Patient: ${selected.patient?.user?.full_name}` : 'Select an appointment'}</div>
          {selected && (
            <>
              <div className="text-sm text-slate-600 mb-2">Reason: {selected.reason || '-'}</div>
              <div className="font-semibold mt-3 mb-1">Prescription history</div>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {history.map((p) => (
                  <div key={p.id} className="rounded border border-slate-200 p-2 text-sm">
                    <div className="text-xs text-slate-500">{new Date(p.created_at).toLocaleString()}</div>
                    <div className="font-medium">{p.diagnosis || '(no diagnosis)'}</div>
                    {p.notes && <div className="text-slate-600">{p.notes}</div>}
                    <ul className="list-disc pl-5">
                      {p.items.map((i) => (
                        <li key={i.id}>{i.medicine} {i.dosage} — {i.frequency}, {i.duration}</li>
                      ))}
                    </ul>
                  </div>
                ))}
                {history.length === 0 && <div className="text-slate-500 text-sm">No prior prescriptions.</div>}
              </div>
            </>
          )}
        </div>
      </div>

      {presOpen && selected && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4">
          <form onSubmit={submitPrescription} className="card w-full max-w-2xl">
            <div className="flex items-center justify-between">
              <div className="font-semibold">New prescription for {selected.patient?.user?.full_name}</div>
              <button type="button" className="text-slate-500" onClick={() => setPresOpen(false)}>✕</button>
            </div>
            <textarea className="input mt-2" placeholder="Diagnosis" value={presForm.diagnosis} onChange={(e) => setPresForm({ ...presForm, diagnosis: e.target.value })} />
            <textarea className="input mt-2" placeholder="Notes" value={presForm.notes} onChange={(e) => setPresForm({ ...presForm, notes: e.target.value })} />
            <div className="mt-3 font-semibold">Medicines</div>
            <div className="space-y-2">
              {presForm.items.map((it, idx) => (
                <div key={idx} className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  <input className="input" placeholder="Medicine" value={it.medicine} onChange={(e) => {
                    const items = [...presForm.items]; items[idx].medicine = e.target.value; setPresForm({ ...presForm, items });
                  }} />
                  <input className="input" placeholder="Dosage" value={it.dosage} onChange={(e) => {
                    const items = [...presForm.items]; items[idx].dosage = e.target.value; setPresForm({ ...presForm, items });
                  }} />
                  <input className="input" placeholder="Frequency" value={it.frequency} onChange={(e) => {
                    const items = [...presForm.items]; items[idx].frequency = e.target.value; setPresForm({ ...presForm, items });
                  }} />
                  <input className="input" placeholder="Duration" value={it.duration} onChange={(e) => {
                    const items = [...presForm.items]; items[idx].duration = e.target.value; setPresForm({ ...presForm, items });
                  }} />
                </div>
              ))}
            </div>
            <button type="button" className="btn-secondary mt-2" onClick={() => setPresForm({ ...presForm, items: [...presForm.items, { medicine: '', dosage: '', frequency: '', duration: '' }] })}>+ Add medicine</button>
            <div className="mt-3 flex justify-end gap-2">
              <button type="button" className="btn-secondary" onClick={() => setPresOpen(false)}>Cancel</button>
              <button className="btn-primary">Save & complete appointment</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
