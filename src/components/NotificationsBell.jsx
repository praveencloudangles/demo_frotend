import { useEffect, useState } from 'react';
import api from '../api/client.js';

export default function NotificationsBell() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);

  async function load() {
    try {
      const { data } = await api.get('/notifications');
      setItems(data);
    } catch {}
  }

  useEffect(() => {
    load();
    const t = setInterval(load, 30000);
    return () => clearInterval(t);
  }, []);

  const unread = items.filter((i) => !i.is_read).length;

  async function markAll() {
    await api.post('/notifications/read-all');
    load();
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="relative rounded-full p-2 hover:bg-slate-100"
        aria-label="notifications"
      >
        🔔
        {unread > 0 && (
          <span className="absolute -right-0.5 -top-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">
            {unread}
          </span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-80 rounded-lg border border-slate-200 bg-white shadow-lg">
          <div className="flex items-center justify-between border-b border-slate-200 p-2">
            <div className="text-sm font-semibold">Notifications</div>
            <button onClick={markAll} className="text-xs text-brand-600 hover:underline">
              mark all read
            </button>
          </div>
          <div className="max-h-80 overflow-y-auto">
            {items.length === 0 && (
              <div className="p-3 text-sm text-slate-500">You're all caught up.</div>
            )}
            {items.map((n) => (
              <div
                key={n.id}
                className={`border-b border-slate-100 px-3 py-2 text-sm ${
                  n.is_read ? 'text-slate-500' : 'bg-brand-50/40 text-slate-800'
                }`}
              >
                <div className="font-medium">{n.title}</div>
                {n.body && <div className="text-xs">{n.body}</div>}
                <div className="mt-1 text-[10px] text-slate-400">
                  {new Date(n.created_at).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
