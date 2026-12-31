import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { api, useApi } from './ui.jsx';

const message = (e) => e.response?.data?.errors?.map((x) => `${x.path}: ${x.message}`).join(', ')
  || e.response?.data?.message || 'Couldn’t reach the server.';

function useList(url) {
  const [v, setV] = useState(0), [note, setNote] = useState('');
  const state = useApi(url, { v });
  const run = async (action) => {
    try { setNote('Saving…'); await action(); setNote('Saved'); setV((x) => x + 1); return true; }
    catch (e) { setNote(message(e)); return false; }
  };
  return { ...state, run, note };
}
const Status = ({ list }) => <p role="status" className="my-3 text-cyan">
  {list.loading ? 'Loading…' : list.error ? 'Couldn’t load. Refresh to try again.' : list.note}</p>;

// Field types: text, long, lines, number, check, or an array of choices
function Editor({ fields, item, onSave, onCancel }) {
  function submit(e) {
    e.preventDefault();
    const form = new FormData(e.target), body = {};
    for (const [k, type] of fields) {
      const v = form.get(k) ?? '';
      if (type === 'check') body[k] = v === 'on';
      else if (type === 'lines') body[k] = v.split('\n').map((s) => s.trim()).filter(Boolean);
      else if (type === 'number') body[k] = v === '' ? (k === 'price' ? null : 0) : Number(v);
      else body[k] = v;
    }
    onSave(body);
  }
  return (<form onSubmit={submit} className="my-4 grid gap-3 rounded-lg border border-line bg-panel p-4">
    {fields.map(([k, type]) => {
      const value = item[k];
      const props = { name: k, className: type === 'check' ? '' : 'field w-full', defaultValue: Array.isArray(value) ? value.join('\n') : value ?? '' };
      return <label key={k} className="block capitalize">{k}{type === 'lines' && ' (one per line)'}{' '}
        {Array.isArray(type) ? <select {...props}>{type.map((o) => <option key={o}>{o}</option>)}</select>
          : type === 'long' || type === 'lines' ? <textarea {...props} rows={3} />
          : type === 'check' ? <input type="checkbox" name={k} defaultChecked={!!value} />
          : <input {...props} type={type} min={type === 'number' ? 0 : undefined} />}
      </label>;
    })}
    <div className="flex gap-3"><button className="btn">Save</button><button type="button" className="ghost" onClick={onCancel}>Cancel</button></div>
  </form>);
}

function Manage({ path, fields, label, images }) {
  const list = useList(`/admin/${path}`), [edit, setEdit] = useState(null);
  const save = async (body) => {
    const ok = await list.run(() => edit._id ? api.patch(`/admin/${path}/${edit._id}`, body) : api.post(`/admin/${path}`, body));
    if (ok) setEdit(null);
  };
  const upload = (id, as, input) => {
    const body = new FormData();
    [...input.files].forEach((f) => body.append('files', f));
    list.run(() => api.post(`/admin/projects/${id}/images`, body, { params: { as } }));
    input.value = '';
  };
  return (<section>
    <button className="btn" onClick={() => setEdit({})}>Add new</button>
    <Status list={list} />
    {edit && <Editor key={edit._id || 'new'} fields={fields} item={edit} onSave={save} onCancel={() => setEdit(null)} />}
    {list.data?.map((x) => <div key={x._id} className="border-b border-line py-4">
      <p className="text-head">{x[label]} <span className="text-mist">({x.published ? 'published' : 'draft'})</span></p>
      <div className="mt-2 flex flex-wrap items-center gap-4">
        <button className="text-cyan" onClick={() => setEdit(x)}>Edit</button>
        <button className="text-red-400" onClick={() => window.confirm(`Delete “${x[label]}”?`) && list.run(() => api.delete(`/admin/${path}/${x._id}`))}>Delete</button>
        {images && ['thumbnail', 'screenshots'].map((as) => <label key={as} className="text-sm">Upload {as}
          <input className="block" type="file" accept=".jpg,.jpeg,.png,.webp" multiple={as === 'screenshots'} onChange={(e) => upload(x._id, as, e.target)} /></label>)}
      </div>
    </div>)}
  </section>);
}

function Requests() {
  const list = useList('/requests');
  const open = (id, i) => list.run(async () => {
    const r = await api.get(`/requests/${id}/files/${i}`); window.location.assign(r.data.url);
  });
  const statuses = ['new', 'reviewing', 'quoted', 'in_progress', 'completed', 'declined'];
  return (<section><Status list={list} />
    {list.data && <p>{list.data.length} total, {list.data.filter((r) => r.status === 'new').length} new</p>}
    {list.data?.map((r) => <article key={r._id} className="border-b border-line py-5">
      <h2 className="mb-1 text-2xl">{r.title}</h2>
      <p>{r.user?.name} ({r.user?.email}). {r.service}. Budget: {r.budget || 'not given'}. Deadline: {r.deadline?.slice(0, 10) || 'not given'}</p>
      <p className="my-2 whitespace-pre-line text-head">{r.description}</p>
      {r.attachments.map((f, i) => <button key={f.publicId} className="mr-4 text-cyan" onClick={() => open(r._id, i)}>{f.name}</button>)}
      <Editor fields={[['status', statuses], ['adminNote', 'long']]} item={r}
        onSave={(body) => list.run(() => api.patch(`/admin/requests/${r._id}`, body))} onCancel={() => window.location.reload()} />
    </article>)}
  </section>);
}

const projectFields = [['title', 'text'], ['summary', 'long'], ['category', ['AI / ML', 'Generative AI', 'Blockchain', 'MERN Stack', 'Full Stack', 'Python', 'Java', 'Android Development', 'IoT', 'Robotics', 'Embedded Systems', 'Cybersecurity', 'Other Technologies']],
  ['difficulty', ['Beginner', 'Intermediate', 'Advanced']], ['projectType', 'text'], ['price', 'number'], ['originalPrice', 'number'], ['languages', 'lines'], ['technologies', 'lines'],
  ['overview', 'long'], ['problem', 'long'], ['architecture', 'long'], ['features', 'lines'], ['outcomes', 'lines'], ['deliverables', 'lines'], ['demoVideos', 'lines'],
  ['hasDocs', 'check'], ['featured', 'check'], ['published', 'check']];
const tabs = {
  Requests: <Requests />,
  Projects: <Manage key="p" path="projects" fields={projectFields} label="title" images />,
  Testimonials: <Manage key="t" path="testimonials" label="name" fields={[['name', 'text'], ['role', 'text'], ['quote', 'long'], ['published', 'check']]} />,
  FAQs: <Manage key="f" path="faqs" label="question" fields={[['question', 'text'], ['answer', 'long'], ['order', 'number'], ['published', 'check']]} />,
};

function Panel() {
  const [tab, setTab] = useState('Requests');
  return (<div className="wrap py-12"><h1 className="mb-6 text-4xl">Admin</h1>
    <div className="mb-6 flex flex-wrap gap-3">{Object.keys(tabs).map((t) =>
      <button key={t} className={t === tab ? 'btn' : 'ghost'} aria-pressed={t === tab} onClick={() => setTab(t)}>{t}</button>)}</div>
    {tabs[tab]}
  </div>);
}
export default function Admin() {
  const { data, loading, error } = useApi('/auth/me');
  if (loading) return <p className="wrap py-12">Checking access…</p>;
  if (error) return <Navigate to="/account" replace state={{ from: '/admin' }} />;
  return data.role === 'admin' ? <Panel /> : <p className="wrap py-12">This page is for administrators.</p>;
}
