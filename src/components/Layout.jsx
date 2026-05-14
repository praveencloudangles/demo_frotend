import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import ChatWidget from './ChatWidget.jsx';
import NotificationsBell from './NotificationsBell.jsx';

const NAV = {
  admin: [
    { to: '/admin', label: 'Dashboard' },
    { to: '/admin/users', label: 'Users' },
    { to: '/admin/doctors', label: 'Doctors' },
    { to: '/admin/patients', label: 'Patients' },
    { to: '/admin/appointments', label: 'Appointments' },
    { to: '/admin/bills', label: 'Bills' },
  ],
  doctor: [
    { to: '/doctor', label: 'Dashboard' },
    { to: '/doctor/appointments', label: 'Appointments' },
    { to: '/doctor/prescriptions', label: 'Prescriptions' },
  ],
  receptionist: [
    { to: '/receptionist', label: 'Dashboard' },
    { to: '/receptionist/patients', label: 'Patients' },
    { to: '/receptionist/appointments', label: 'Appointments' },
    { to: '/receptionist/bills', label: 'Bills' },
  ],
  patient: [
    { to: '/patient', label: 'Dashboard' },
    { to: '/patient/appointments', label: 'Appointments' },
    { to: '/patient/prescriptions', label: 'Prescriptions' },
    { to: '/patient/bills', label: 'Bills' },
    { to: '/patient/reports', label: 'Reports' },
  ],
};

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const items = NAV[user.role] || [];

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-white border-b border-slate-200">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <button
              className="md:hidden btn-secondary px-2 py-1"
              onClick={() => setOpen((o) => !o)}
              aria-label="menu"
            >
              ☰
            </button>
            <Link to="/" className="text-lg font-bold text-brand-700">
              + HMS
            </Link>
            <span className="hidden md:inline text-xs text-slate-500 capitalize">
              {user.role} portal
            </span>
          </div>
          <div className="flex items-center gap-3">
            <NotificationsBell />
            <span className="hidden sm:block text-sm text-slate-700">{user.full_name}</span>
            <button
              className="btn-secondary"
              onClick={() => {
                logout();
                navigate('/login');
              }}
            >
              Logout
            </button>
          </div>
        </div>
      </header>
      <div className="flex-1 mx-auto w-full max-w-7xl px-4 py-4 grid md:grid-cols-[220px_1fr] gap-4">
        <aside
          className={`md:block ${open ? 'block' : 'hidden'} card !p-2 h-fit sticky top-4`}
        >
          <nav className="flex flex-col gap-1">
            {items.map((it) => (
              <NavLink
                key={it.to}
                to={it.to}
                end
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `rounded-md px-3 py-2 text-sm ${
                    isActive
                      ? 'bg-brand-50 text-brand-700 font-semibold'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`
                }
              >
                {it.label}
              </NavLink>
            ))}
          </nav>
        </aside>
        <main className="min-w-0">
          <Outlet />
        </main>
      </div>
      <ChatWidget />
    </div>
  );
}
