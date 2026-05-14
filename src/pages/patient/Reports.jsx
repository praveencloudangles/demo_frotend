import { useEffect, useState } from 'react';
import api from '../../api/client.js';
import { PageHeader } from '../../components/Section.jsx';

export default function PatientReports() {
  const [items, setItems] = useState([]);
  const [show, setShow] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [file, setFile] = useState(null);
  const [err, setErr] = useState('');

  async function load() {
    const { data } = await api.get('/reports');
    setItems(data);
  }
  useEffect(() => { load(); }, []);

  async function upload(e) {
    e.preventDefault();
    setErr('');
    if (!file) return;
    const fd = new FormData();
    fd.append('title', title);
    fd.append('description', description);
    fd.append('file', file);
    try {
      await api.post('/reports', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setShow(false); setTitle(''); setDescription(''); setFile(null);
      load();
    } catch (e2) {
      setErr(e2?.response?.data?.detail || 'Upload failed');
    }
  }

  async function download(r) {
    const resp = await api.get(`/reports/${r.id}/download`, { responseType: 'blob' });
    const url = URL.createObjectURL(resp.data);
    const a = document.createElement('a');
    a.href = url; a.download = r.file_name; a.click();
    URL.revokeObjectURL(url);
  }

  async function remove(r) {
    if (!confirm('Delete this report?')) return;
    await api.delete(`/reports/${r.id}`);
    load();
  }

  return (
    <div>
      <PageHeader
        title="Medical Reports"
        actions={<button className="btn-primary" onClick={() => setShow((v) => !v)}>{show ? 'Cancel' : 'Upload'}</button>}
      />
      {show && (
        <form onSubmit={upload} className="card mb-3 grid gap-2 sm:grid-cols-2">
          <input className="input" placeholder="Title" required value={title} onChange={(e) => setTitle(e.target.value)} />
          <input className="input" type="file" required onChange={(e) => setFile(e.target.files?.[0] || null)} />
          <textarea className="input sm:col-span-2" placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} />
          {err && <div className="text-rose-600 text-sm sm:col-span-2">{err}</div>}
          <button className="btn-primary sm:col-span-2">Upload</button>
        </form>
      )}
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {items.map((r) => (
          <div key={r.id} className="card">
            <div className="font-semibold">{r.title}</div>
            <div className="text-xs text-slate-500">{r.file_name}</div>
            {r.description && <div className="mt-1 text-sm text-slate-700">{r.description}</div>}
            <div className="mt-1 text-xs text-slate-500">{new Date(r.created_at).toLocaleString()}</div>
            <div className="mt-2 flex gap-2">
              <button className="btn-secondary !py-1 !px-2 text-xs" onClick={() => download(r)}>Download</button>
              <button className="btn-danger !py-1 !px-2 text-xs" onClick={() => remove(r)}>Delete</button>
            </div>
          </div>
        ))}
        {items.length === 0 && <div className="text-slate-500">No reports yet.</div>}
      </div>
    </div>
  );
}
