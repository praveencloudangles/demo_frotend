import { useEffect, useState } from 'react';
import api from '../../api/client.js';
import { PageHeader, StatusBadge } from '../../components/Section.jsx';

export default function PatientBills() {
  const [items, setItems] = useState([]);
  const [payOpen, setPayOpen] = useState(null);
  const [amount, setAmount] = useState('');

  async function load() {
    const { data } = await api.get('/bills');
    setItems(data);
  }
  useEffect(() => { load(); }, []);

  async function pay() {
    await api.post(`/bills/${payOpen.id}/pay`, { amount: parseFloat(amount) });
    setPayOpen(null); setAmount('');
    load();
  }

  return (
    <div>
      <PageHeader title="My Bills" />
      <div className="space-y-2">
        {items.map((b) => (
          <div key={b.id} className="card">
            <div className="flex flex-wrap justify-between gap-2">
              <div>
                <div className="font-semibold">Bill #{b.id}</div>
                <div className="text-xs text-slate-500">{new Date(b.created_at).toLocaleDateString()}</div>
              </div>
              <div className="text-right">
                <div className="text-sm">Total ₹{Number(b.total).toFixed(2)}</div>
                <div className="text-xs text-slate-500">Paid ₹{Number(b.paid).toFixed(2)}</div>
                <StatusBadge status={b.status} />
              </div>
            </div>
            <ul className="mt-2 list-disc pl-5 text-sm">
              {b.items.map((i) => (
                <li key={i.id}>{i.description} × {i.quantity} @ ₹{Number(i.unit_price).toFixed(2)}</li>
              ))}
            </ul>
            {b.status !== 'paid' && (
              <div className="mt-2">
                <button className="btn-primary" onClick={() => { setPayOpen(b); setAmount(String(Number(b.total) - Number(b.paid))); }}>
                  Pay now
                </button>
              </div>
            )}
          </div>
        ))}
        {items.length === 0 && <div className="card text-slate-500">No bills.</div>}
      </div>
      {payOpen && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4">
          <div className="card w-full max-w-md">
            <div className="flex justify-between">
              <div className="font-semibold">Pay bill #{payOpen.id}</div>
              <button onClick={() => setPayOpen(null)} className="text-slate-500">✕</button>
            </div>
            <div className="mt-2 text-sm">Outstanding: ₹{(Number(payOpen.total) - Number(payOpen.paid)).toFixed(2)}</div>
            <input className="input mt-2" type="number" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} />
            <div className="mt-3 flex justify-end gap-2">
              <button className="btn-secondary" onClick={() => setPayOpen(null)}>Cancel</button>
              <button className="btn-primary" onClick={pay}>Confirm payment</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
