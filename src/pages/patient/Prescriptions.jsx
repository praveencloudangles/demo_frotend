import { useEffect, useState } from 'react';
import api from '../../api/client.js';
import { PageHeader } from '../../components/Section.jsx';

export default function PatientPrescriptions() {
  const [items, setItems] = useState([]);
  useEffect(() => { api.get('/prescriptions').then((r) => setItems(r.data)); }, []);
  return (
    <div>
      <PageHeader title="My Prescriptions" />
      <div className="space-y-2">
        {items.map((p) => (
          <div key={p.id} className="card">
            <div className="flex flex-wrap justify-between gap-2">
              <div>
                <div className="font-semibold">{p.diagnosis || '-'}</div>
                <div className="text-xs text-slate-500">By {p.doctor?.user?.full_name} on {new Date(p.created_at).toLocaleString()}</div>
              </div>
            </div>
            {p.notes && <div className="mt-1 text-sm text-slate-700">{p.notes}</div>}
            <ul className="mt-2 list-disc pl-5 text-sm">
              {p.items.map((i) => (
                <li key={i.id}>
                  <span className="font-medium">{i.medicine}</span>
                  {i.dosage && <> — {i.dosage}</>}{i.frequency && <>, {i.frequency}</>}{i.duration && <>, {i.duration}</>}
                  {i.instructions && <div className="text-xs text-slate-500">{i.instructions}</div>}
                </li>
              ))}
            </ul>
          </div>
        ))}
        {items.length === 0 && <div className="card text-slate-500">No prescriptions yet.</div>}
      </div>
    </div>
  );
}
