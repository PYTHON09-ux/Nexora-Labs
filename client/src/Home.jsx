import { lazy, Suspense, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, MessageCircle } from 'lucide-react';
import { useApi, Grid } from './ui.jsx';

const Glyph = lazy(() => import('./Glyph.jsx'));
const areas = [['web', 'Full stack', 'MERN and Java web apps', '/projects?category=MERN+Stack', '#2B44FF'],
  ['ai', 'AI products', 'Assistants and smart features', '/projects?category=Generative+AI', '#FF5A1F'],
  ['data', 'Python and ML', 'Models on real data', '/projects?category=AI+%2F+ML', '#0B6E64'],
  ['mentor', 'Mentorship', 'One to one, in your language', '/request?service=One-to-one%20mentorship', '#5B3DF5']];

function Finder() {
  const [language, setLanguage] = useState('Java'), [difficulty, setDifficulty] = useState('Beginner');
  const { data, loading, error } = useApi('/projects', { language, difficulty });
  const chips = (value, set, options) => <div className="mb-5 flex flex-wrap gap-2">{options.map((o) =>
    <button key={o} aria-pressed={o === value} onClick={() => set(o)} className={`rounded-full border px-5 py-2 ${o === value ? 'border-head bg-head text-[#fff]' : 'border-line text-head'}`}>{o}</button>)}</div>;
  const message = encodeURIComponent(`Hi Nexora Labs, I want to build a ${difficulty.toLowerCase()} project in ${language}.`);
  return (<section className="section"><h2>Find your build</h2>
    <div className="grid gap-8 md:grid-cols-2">
      <div><p className="mb-2">Your language</p>{chips(language, setLanguage, ['Java', 'Python', 'JavaScript'])}
        <p className="mb-2">Your level</p>{chips(difficulty, setDifficulty, ['Beginner', 'Intermediate', 'Advanced'])}
        <a className="ghost mt-2 !inline-flex items-center gap-2" href={`https://wa.me/917028081209?text=${message}`} target="_blank" rel="noreferrer"><MessageCircle size={18} />Ask about this on WhatsApp</a></div>
      <div aria-live="polite" className="rounded-2xl border border-line bg-panel p-5">
        {loading ? <p>Finding projects…</p> : error ? <p>Projects couldn’t load. Refresh to try again.</p> : <>
          <p className="mb-2 font-mono text-sm">{data.total} {data.total === 1 ? 'match' : 'matches'}</p>
          {data.items.slice(0, 4).map((p) => <Link key={p._id} to={`/projects/${p.slug}`} className="group flex items-center justify-between gap-4 border-t border-line py-4 text-head hover:text-blue">
            <span className="font-display text-xl">{p.title}</span><ArrowUpRight className="shrink-0 transition group-hover:translate-x-1 group-hover:-translate-y-1" /></Link>)}
          {!data.total && <p>Nothing listed yet for this mix. <Link className="text-blue" to="/request">Request your own</Link>.</p>}</>}
      </div></div></section>);
}

export default function Home() {
  const [hover, setHover] = useState(null);
  const projects = useApi('/projects', { featured: true });
  const faqs = useApi('/faqs').data, quotes = useApi('/testimonials').data;
  return (<>
    <section className="wrap py-16 md:py-24">
      <h1 className="max-w-4xl text-5xl font-bold md:text-8xl md:leading-[0.98]">Learn software by <span className="text-blue">building it.</span></h1>
      <div className="mt-8 flex flex-wrap items-center justify-between gap-6"><p className="max-w-md text-lg">Real projects, one-to-one mentors and your choice of language.</p>
        <div className="flex flex-wrap gap-3"><Link className="btn" to="/projects">Explore projects</Link><Link className="ghost" to="/request">Request a mentor</Link></div></div>
    </section>
    <div className="wrap grid gap-3 pb-20 sm:grid-cols-2 lg:grid-cols-4">{areas.map(([kind, name, text, to, color]) =>
      <Link key={kind} to={to} onMouseEnter={() => setHover(kind)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(kind)} onBlur={() => setHover(null)}
        className="rounded-2xl border border-line bg-panel p-5 transition hover:-translate-y-2 hover:border-head">
        <div className="h-36"><Suspense fallback={null}><Glyph kind={kind} color={color} fast={hover === kind} /></Suspense></div>
        <h3 className="text-2xl">{name}</h3><p>{text}</p></Link>)}</div>
    <Finder />
    {projects.data?.items.length > 0 && <section className="section"><h2>Featured builds</h2><Grid items={projects.data.items.slice(0, 3)} /></section>}
    {quotes?.length > 0 && <section className="section"><h2>What people say</h2><div className="grid gap-8 md:grid-cols-2">{quotes.map((q) =>
      <blockquote key={q._id}><p className="text-2xl text-head">“{q.quote}”</p><footer className="mt-3">{q.name}, {q.role}</footer></blockquote>)}</div></section>}
    {faqs?.length > 0 && <section className="section"><h2>Questions</h2>{faqs.map((f) =>
      <details key={f._id} className="border-b border-line py-5"><summary className="cursor-pointer text-head">{f.question}</summary><p className="mt-2">{f.answer}</p></details>)}</section>}
  </>);
}
