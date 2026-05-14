import { useEffect, useState } from 'react';
import api from '../../api/client.js';
import { PageHeader, StatusBadge } from '../../components/Section.jsx';

export default function RecepBills() {
  const [items, setItems] = useState([]);
  const [patients, setPatients] = useState([]);
  const [show, setShow] = useState(false);
  const [form, setForm] = useState({
    patient_id: '',
    notes: '',
    items: [{ description: 'Consultation', quantity: 1, unit_price: 0 }],
  });
  const [err, setErr] = useState('');
  const [payOpen, setPayOpen] = useState(null);
  const [payAmount, setPayAmount] = useState('');

  async function load() {
    const [b, p] = await Promise.all([api.get('/bills'), api.get('/patients')]);
    setItems(b.data); setPatients(p.data);
  }
  useEffect(() => { load(); }, []);

  async function create(e) {
    e.preventDefault();
    setErr('');
    try {
      await api.post('/bills', {
        patient_id: parseInt(form.patient_id),
        notes: form.notes,
        items: form.items.map((i) => ({ ...i, quantity: parseInt(i.quantity), unit_price: parseFloat(i.unit_price) })),
      });
      setShow(false);
      setForm({ patient_id: '', notes: '', items: [{ description: 'Consultation', quantity: 1, unit_price: 0 }] });
      load();
    } catch (e2) {
      setErr(e2?.response?.data?.detail || 'Failed');
    }
  }

  async function pay() {
    await api.post(`/bills/${payOpen.id}/pay`, { amount: parseFloat(payAmount) });
    setPayOpen(null); setPayAmount('');
    load();
  }

  return (
    <div>
      <PageHeader
        title="Bills"
        actions={<button className="btn-primary" onClick={() => setShow((v) => !v)}>{show ? 'Cancel' : 'New bill'}</button>}
      />
      {show && (
        <form onSubmit={create} className="card mb-3 space-y-2">
          <select className="input max-w-md" required value={form.patient_id} onChange={(e) => setForm({ ...form, patient_id: e.target.value })}>
            <option value="">Patient…</option>
            {patients.map((p) => <option key={p.id} value={p.id}>{p.user.full_name}</option>)}
          </select>
          <textarea className="input" placeholder="Notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          {form.items.map((it, idx) => (
            <div key={idx} className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              <input className="input sm:col-span-2" placeholder="Description" value={it.description} onChange={(e) => {
                const items = [...form.items]; items[idx].description = e.target.value; setForm({ ...form, items });
              }} />
              <input className="input" type="number" min={1} value={it.quantity} onChange={(e) => {
                const items = [...form.items]; items[idx].quantity = e.target.value; setForm({ ...form, items });
              }} />
              <input className="input" type="number" min={0} step="0.01" placeholder="Unit price" value={it.unit_price} onChange={(e) => {
                const items = [...form.items]; items[idx].unit_price = e.target.value; setForm({ ...form, items });
              }} />
            </div>
          ))}
          <button type="button" className="btn-secondary" onClick={() => setForm({ ...form, items: [...form.items, { description: '', quantity: 1, unit_price: 0 }] })}>+ Add line</button>
          {err && <div className="text-rose-600 text-sm">{err}</div>}
          <button className="btn-primary">Create bill</button>
        </form>
      )}
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left text-slate-500">
              <th className="p-2">#</th><th className="p-2">Patient</th><th className="p-2">Total</th><th className="p-2">Paid</th><th className="p-2">Status</th><th className="p-2">Actions</th>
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
                <td className="p-2">
                  {b.status !== 'paid' && (
                    <button className="btn-primary !py-1 !px-2 text-xs" onClick={() => { setPayOpen(b); setPayAmount(String(Number(b.total) - Number(b.paid))); }}>
                      Record payment
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {items.length === 0 && <tr><td colSpan={6} className="p-4 text-slate-500">No bills</td></tr>}
          </tbody>
        </table>
      </div>
      {payOpen && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4">
          <div className="card w-full max-w-md">
            <div className="flex justify-between">
              <div className="font-semibold">Record payment for #{payOpen.id}</div>
              <button onClick={() => setPayOpen(null)} className="text-slate-500">✕</button>
            </div>
            <div className="mt-2 text-sm">Outstanding: ₹{(Number(payOpen.total) - Number(payOpen.paid)).toFixed(2)}</div>
            <input className="input mt-2" type="number" step="0.01" value={payAmount} onChange={(e) => setPayAmount(e.target.value)} />
            <div className="mt-3 flex justify-end gap-2">
              <button className="btn-secondary" onClick={() => setPayOpen(null)}>Cancel</button>
              <button className="btn-primary" onClick={pay}>Pay</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
