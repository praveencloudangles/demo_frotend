export function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
      <div>
        <h1 className="text-xl font-bold text-slate-800">{title}</h1>
        {subtitle && <p className="text-sm text-slate-500">{subtitle}</p>}
      </div>
      {actions}
    </div>
  );
}

export function Stat({ label, value, hint }) {
  return (
    <div className="card">
      <div className="text-xs uppercase tracking-wide text-slate-500">{label}</div>
      <div className="mt-1 text-2xl font-bold text-slate-800">{value}</div>
      {hint && <div className="mt-1 text-xs text-slate-500">{hint}</div>}
    </div>
  );
}

export function StatusBadge({ status }) {
  const map = {
    scheduled: 'bg-sky-100 text-sky-800',
    confirmed: 'bg-blue-100 text-blue-800',
    completed: 'bg-emerald-100 text-emerald-800',
    cancelled: 'bg-rose-100 text-rose-800',
    no_show: 'bg-amber-100 text-amber-800',
    paid: 'bg-emerald-100 text-emerald-800',
    unpaid: 'bg-rose-100 text-rose-800',
    partial: 'bg-amber-100 text-amber-800',
    refunded: 'bg-slate-200 text-slate-800',
  };
  return <span className={`badge ${map[status] || 'bg-slate-100 text-slate-700'}`}>{status}</span>;
}
