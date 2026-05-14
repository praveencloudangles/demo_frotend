import { useEffect, useState } from 'react';
import api from '../../api/client.js';
import { PageHeader, Stat } from '../../components/Section.jsx';

export default function RecepDashboard() {
  const [s, setS] = useState({});
  useEffect(() => { api.get('/analytics/summary').then((r) => setS(r.data)); }, []);
  return (
    <div>
      <PageHeader title="Reception Dashboard" />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Stat label="Appointments today" value={s.appointments_today ?? '-'} />
        <Stat label="Outstanding bills" value={`₹${(s.outstanding_total ?? 0).toFixed(0)}`} />
      </div>
    </div>
  );
}
