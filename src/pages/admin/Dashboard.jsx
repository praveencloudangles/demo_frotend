import { useEffect, useState } from 'react';
import api from '../../api/client.js';
import { PageHeader, Stat } from '../../components/Section.jsx';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

const STATUS_COLORS = ['#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#6b7280'];

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [err, setErr] = useState('');

  useEffect(() => {
    api.get('/analytics/admin').then((r) => setData(r.data)).catch((e) => setErr(e.message));
  }, []);

  if (err) return <div className="text-rose-600">{err}</div>;
  if (!data) return <div>Loading…</div>;

  const statusData = Object.entries(data.appointments_by_status || {}).map(([k, v]) => ({
    name: k,
    value: v,
  }));

  return (
    <div>
      <PageHeader title="Admin Dashboard" subtitle="Hospital activity at a glance" />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <Stat label="Users" value={data.users_total} />
        <Stat label="Patients" value={data.patients_total} />
        <Stat label="Doctors" value={data.doctors_total} />
        <Stat label="Appointments" value={data.appointments_total} hint={`${data.appointments_today} today`} />
        <Stat label="Revenue" value={`₹${data.revenue_total.toFixed(0)}`} />
        <Stat label="Outstanding" value={`₹${data.revenue_outstanding.toFixed(0)}`} />
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <div className="card">
          <div className="mb-2 font-semibold text-slate-700">Revenue (last 14 days)</div>
          <div className="h-64">
            <ResponsiveContainer>
              <BarChart data={data.revenue_by_day}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="amount" fill="#0ea5e9" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="card">
          <div className="mb-2 font-semibold text-slate-700">Appointments by status</div>
          <div className="h-64">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={statusData} dataKey="value" nameKey="name" outerRadius={90} label>
                  {statusData.map((_, i) => (
                    <Cell key={i} fill={STATUS_COLORS[i % STATUS_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
