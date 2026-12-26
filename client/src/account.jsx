import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { io } from 'socket.io-client';
import { api, useApi } from './ui.jsx';

const token = () => localStorage.getItem('token');
const signOut = () => { localStorage.removeItem('token'); window.location.assign('/account'); };
api.interceptors.request.use((c) => { if (token()) c.headers.Authorization = `Bearer ${token()}`; return c; });
api.interceptors.response.use(null, (e) => {
  if (e.response?.status === 401 && token() && !e.config.url.startsWith('/auth/')) signOut();
  return Promise.reject(e);
});
const message = (e) => e.response?.data?.message || 'Couldn’t reach the server. Try again.';
const useSignInRedirect = () => { const l = useLocation(); return <Navigate to="/account" replace state={{ from: l.pathname + l.search }} />; };

export function Notices() {
  const [note, set] = useState('');
  const { pathname } = useLocation();
  const t = token();
  useEffect(() => {
    if (!t) return;
    const url = new URL(api.defaults.baseURL, window.location.origin).origin;
    const socket = io(url, { auth: { token: t } });
    socket.on('notice', set);
    return () => { socket.disconnect(); };
  }, [t]);
  useEffect(() => set(''), [pathname]);
  return <div role="status" className="wrap">{note && <Link to="/dashboard" className="block rounded-md border border-cyan p-3 text-white">{note}</Link>}</div>;
}

export function Account() {
  const [isNew, setNew] = useState(false), [error, setError] = useState(''), [busy, setBusy] = useState(false);
  const go = useNavigate(), from = useLocation().state?.from || '/dashboard';
  async function submit(e) {
    e.preventDefault(); setBusy(true); setError('');
    try {
      const { data } = await api.post(`/auth/${isNew ? 'register' : 'login'}`, Object.fromEntries(new FormData(e.target)));
      localStorage.setItem('token', data.token); go(from, { replace: true });
    } catch (err) { setError(message(err)); setBusy(false); }
  }
  return (<form onSubmit={submit} className="mx-auto flex max-w-sm flex-col gap-4 px-5 py-16">
    <h1 className="text-3xl">{isNew ? 'Create account' : 'Sign in'}</h1>
    {isNew && <input className="field" name="name" aria-label="Name" placeholder="Name" required />}
    <input className="field" name="email" type="email" aria-label="Email" placeholder="Email" required />
    <input className="field" name="password" type="password" aria-label="Password" placeholder="Password (8+ characters)" minLength={8} required />
    {error && <p role="alert" className="text-red-400">{error}</p>}
    <button className="btn" disabled={busy}>{isNew ? 'Create account' : 'Sign in'}</button>
    <button type="button" className="text-cyan" onClick={() => setNew(!isNew)}>{isNew ? 'I already have an account' : 'Create an account'}</button>
  </form>);
}

const services = ['Custom project development', 'One-to-one mentorship', 'AI project development', 'Blockchain development', 'Full-stack development', 'IoT and hardware integration', 'Embedded systems development', 'Debugging and project assistance', 'Technical consultation'];

export function RequestForm() {
  const [params] = useSearchParams(), redirect = useSignInRedirect(), go = useNavigate();
  const [step, setStep] = useState(0), [error, setError] = useState(''), [busy, setBusy] = useState(false);
  if (!token()) return redirect;
  async function submit(e) {
    e.preventDefault(); setError('');
    const bad = [...e.target.querySelectorAll(`[data-step="${step}"] :is(input,select,textarea)`)].find((el) => !el.checkValidity());
    if (bad) return bad.reportValidity();
    if (step < 2) return setStep(step + 1);
    const body = new FormData(e.target);
    for (const k of ['budget', 'deadline']) if (!body.get(k)) body.delete(k);
    const files = body.getAll('files').filter((f) => f.size);
    if (files.length > 5 || files.some((f) => f.size > 10 * 1024 * 1024)) return setError('Attach up to 5 files of 10 MB each.');
    body.delete('files'); files.forEach((f) => body.append('files', f));
    if (params.get('project')) body.set('project', params.get('project'));
    setBusy(true);
    try { await api.post('/requests', body); go('/dashboard'); }
    catch (err) { setError(message(err)); setBusy(false); }
  }
  const part = (n) => `flex-col gap-4 ${step === n ? 'flex' : 'hidden'}`;
  return (<form noValidate onSubmit={submit} className="mx-auto flex max-w-xl flex-col gap-6 px-5 py-12">
    <h1 className="text-4xl">Request help</h1><p>Step {step + 1} of 3</p>
    <div data-step="0" className={part(0)}>
      <select className="field" name="service" aria-label="Service" required defaultValue={params.get('service') || ''}>
        <option value="">Choose a service</option>{services.map((s) => <option key={s}>{s}</option>)}</select>
      <input className="field" name="title" aria-label="Title" placeholder="Short title" maxLength={200} required />
    </div>
    <div data-step="1" className={part(1)}>
      <textarea className="field" name="description" aria-label="Description" rows={8} maxLength={5000} placeholder="What do you need, and what have you done so far?" required />
    </div>
    <div data-step="2" className={part(2)}>
      <input className="field" name="budget" aria-label="Budget" placeholder="Budget (optional)" />
      <label>Deadline (optional)<input className="field block w-full" name="deadline" type="date" /></label>
      <label>Attachments (optional)<input className="block" name="files" type="file" multiple accept=".jpg,.jpeg,.png,.webp,.pdf,.zip" /></label>
    </div>
    {error && <p role="alert" className="text-red-400">{error}</p>}
    <div className="flex gap-3">{step > 0 && <button type="button" className="ghost" onClick={() => setStep(step - 1)}>Back</button>}
      <button className="btn" disabled={busy}>{step < 2 ? 'Continue' : busy ? 'Sending…' : 'Send request'}</button></div>
  </form>);
}

function Requests() {
  const { data, loading, error } = useApi('/requests');
  const open = async (id, i) => {
    try { const r = await api.get(`/requests/${id}/files/${i}`); window.location.assign(r.data.url); }
    catch (e) { window.alert(message(e)); }
  };
  if (loading) return <p>Loading requests…</p>;
  if (error) return <p>Requests couldn’t load. Refresh to try again.</p>;
  if (!data.length) return <p>No requests yet. <Link className="text-cyan" to="/request">Send your first one</Link>.</p>;
  return data.map((r) => <article key={r._id} className="border-b border-line py-5">
    <h2 className="mb-1 text-2xl">{r.title}</h2><p>{r.service}. Status: <span className="text-white">{r.status.replace('_', ' ')}</span></p>
    {r.adminNote && <p className="mt-2 text-white">Reply: {r.adminNote}</p>}
    {r.attachments.map((f, i) => <button key={f.publicId} className="mr-4 mt-2 text-cyan" onClick={() => open(r._id, i)}>{f.name}</button>)}
  </article>);
}
export function Dashboard() {
  const redirect = useSignInRedirect();
  if (!token()) return redirect;
  return <div className="wrap py-12"><div className="mb-6 flex items-center justify-between"><h1 className="text-4xl">My requests</h1><button className="ghost" onClick={signOut}>Sign out</button></div><Requests /></div>;
}
