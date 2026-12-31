import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

export const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api' });

export function useApi(url, params) {
  const [state, set] = useState({ loading: true });
  const key = JSON.stringify(params);
  useEffect(() => {
    const c = new AbortController();
    set({ loading: true });
    api.get(url, { params, signal: c.signal }).then((r) => set({ data: r.data }))
      .catch((e) => !axios.isCancel(e) && set({ error: true }));
    return () => c.abort();
  }, [url, key]);
  return state;
}
const rupees = (n) => `₹${n.toLocaleString('en-IN')}`;
export const price = (p) => p.price == null ? 'Request quote' : (<span>
  {p.originalPrice > p.price && <s className="mr-2 text-mist">{rupees(p.originalPrice)}</s>}
  <b className="text-xl text-head">{rupees(p.price)}</b>
  {p.originalPrice > p.price && <span className="ml-2 text-sm text-cyan">{Math.round((1 - p.price / p.originalPrice) * 100)}% off</span>}
</span>);

export const Card = ({ p }) => (
  <article className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-panel transition duration-300 hover:-translate-y-1 hover:border-blue">
    <p className="border-b border-line px-4 py-2 font-mono text-xs">~/{p.slug}</p>
    <div className="aspect-video overflow-hidden bg-gradient-to-br from-blue/50 via-violet/20 to-panel">{p.thumbnail?.url && <img src={p.thumbnail.url} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />}</div>
    <div className="flex flex-1 flex-col gap-3 p-5">
      <h3 className="text-xl">{p.title}</h3>
      <p className="text-sm">{p.summary}</p>
      <p className="text-sm text-cyan">{p.technologies?.join(', ')}</p>
      <p className="text-sm">{[p.difficulty, p.projectType].filter(Boolean).join(' / ')}</p>
      <p className="text-xs text-head">1:1 mentor, any language</p>
      <div className="mt-auto flex flex-wrap items-center justify-between gap-2">
        <span className="text-head">{price(p)}</span>
        <Link className="ghost" to={`/projects/${p.slug}`}>View details</Link>
      </div>
    </div>
  </article>
);
export const Grid = ({ items }) => <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{items.map((p) => <Card key={p._id} p={p} />)}</div>;
