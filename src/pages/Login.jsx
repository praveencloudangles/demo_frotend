import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('admin@hms.local');
  const [password, setPassword] = useState('admin123');
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setErr('');
    setLoading(true);
    try {
      const u = await login(email, password);
      navigate(`/${u.role}`);
    } catch (e2) {
      setErr(e2?.response?.data?.detail || 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen grid place-items-center p-4">
      <div className="card w-full max-w-md">
        <h1 className="text-xl font-bold text-brand-700">+ Hospital Management System</h1>
        <p className="mt-1 text-sm text-slate-500">Sign in to your portal</p>
        <form onSubmit={onSubmit} className="mt-4 space-y-3">
          <div>
            <label className="label">Email</label>
            <input
              className="input"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="label">Password</label>
            <input
              className="input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          {err && <div className="text-sm text-rose-600">{err}</div>}
          <button className="btn-primary w-full" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
        <div className="mt-3 text-sm text-slate-600">
          New patient? <Link className="text-brand-600 hover:underline" to="/register">Create account</Link>
        </div>
        <div className="mt-4 rounded-md bg-slate-50 p-3 text-xs text-slate-600">
          <div className="font-semibold">Demo accounts</div>
          <div>admin@hms.local / admin123</div>
          <div>doctor@hms.local / doctor123</div>
          <div>reception@hms.local / reception123</div>
          <div>patient@hms.local / patient123</div>
        </div>
      </div>
    </div>
  );
}
