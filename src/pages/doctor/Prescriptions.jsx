import { useEffect, useState } from 'react';
import api from '../../api/client.js';
import { PageHeader } from '../../components/Section.jsx';

export default function DoctorPrescriptions() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    api.get('/prescriptions').then((r) => setItems(r.data));
  }, []);

  return (
    <div>
      <PageHeader title="My Prescriptions" />
      <div className="space-y-2">
        {items.map((p) => (
          <div key={p.id} className="card">
            <div className="flex flex-wrap justify-between gap-2">
              <div>
                <div className="font-semibold">{p.patient?.user?.full_name}</div>
                <div className="text-xs text-slate-500">{new Date(p.created_at).toLocaleString()}</div>
              </div>
              <div className="text-sm">{p.diagnosis || '-'}</div>
            </div>
            <ul className="mt-2 list-disc pl-5 text-sm">
              {p.items.map((i) => (
                <li key={i.id}>{i.medicine} {i.dosage} — {i.frequency}, {i.duration}</li>
              ))}
            </ul>
          </div>
        ))}
        {items.length === 0 && <div className="card text-slate-500">No prescriptions</div>}
      </div>
    </div>
  );
}
