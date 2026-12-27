import { lazy, Suspense, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { motion, MotionConfig } from 'framer-motion';
import { BrainCircuit, Sparkles, Blocks, Cpu, Bot, ShieldCheck } from 'lucide-react';
import { useApi, Grid, price } from './ui.jsx';

import { PageHead, Window } from './tools.jsx';
const Lattice = lazy(() => import('./Lattice.jsx'));
const webgl = (() => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } })();

const services = [
  ['Custom project development', 'A project scoped and built around your requirements.', 'React, Node.js, Python, Java'],
  ['One-to-one mentorship', 'Live sessions on your own code, design choices and questions.', 'Your chosen stack'],
  ['AI project development', 'Machine learning, generative AI and agent systems.', 'Python, PyTorch, LLM APIs'],
  ['Blockchain development', 'Smart contracts and Web3 applications.', 'Solidity, Ethereum'],
  ['Full-stack development', 'Web applications from database to interface.', 'MongoDB, Express, React, Node.js'],
  ['Debugging and project assistance', 'Find and fix problems in an existing project.', 'Your existing stack'],
  ['Technical consultation', 'A review of your idea, architecture or plan.', 'Any area we cover'],
];
const steps = [['Share your idea', 'Tell us the goal, deadline and budget.'], ['Agree the scope', 'We set out deliverables and a quote.'],
  ['Build and review', 'You see progress and give feedback.'], ['Hand over', 'You get the code, documentation and a walkthrough.']];
const Steps = () => (
  <ol className="border-l border-line">{steps.map(([t, d], i) => (
    <motion.li key={t} initial={{ opacity: 0.25 }} whileInView={{ opacity: 1 }} className="pl-6 pb-8">
      <h3 className="text-xl">{i + 1}. {t}</h3><p>{d}</p></motion.li>))}</ol>
);
const Cta = () => (
  <section className="wrap my-20 rounded-3xl border border-line bg-gradient-to-br from-violet/30 via-panel to-ink py-24 text-center"><h2 className="md:text-6xl">What will you build next?</h2><Link className="btn" to="/request">Request a custom project</Link></section>
);

const fields = [
  [BrainCircuit, 'AI and machine learning', 'Models that classify, predict and see, from dataset to deployed API.', '#3D6BFF', 'AI / ML'],
  [Sparkles, 'Generative and agentic AI', 'Assistants, retrieval systems and agents that carry out multi-step tasks.', '#8B5CF6', 'Generative AI'],
  [Blocks, 'Blockchain and Web3', 'Smart contracts, wallets and decentralised applications.', '#22D3EE', 'Blockchain'],
  [Cpu, 'IoT and embedded systems', 'Firmware, sensors and the dashboards that read them.', '#2DD4BF', 'IoT'],
  [Bot, 'Robotics and automation', 'Control, sensing and movement in physical systems.', '#F59E0B', 'Robotics'],
  [ShieldCheck, 'Cybersecurity', 'Secure design, testing and defensive tooling.', '#F472B6', 'Cybersecurity'],
];

export function Home() {
  const [active, setActive] = useState(0);
  const [, , about, color, category] = fields[active];
  const projects = useApi('/projects', { featured: true });
  const faqs = useApi('/faqs').data, quotes = useApi('/testimonials').data;
  return (<MotionConfig reducedMotion="user">
    <section className="relative flex min-h-[88vh] items-end overflow-hidden md:items-center">
      <div className="absolute inset-x-0 top-0 h-[55%] md:inset-y-0 md:left-[34%] md:h-full">
        {webgl ? <Suspense fallback={null}><Lattice color={color} /></Suspense>
          : <div className="mx-auto mt-24 h-64 w-64 rounded-full blur-sm" style={{ background: `radial-gradient(${color}, transparent 70%)` }} />}
      </div>
      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }} className="wrap relative w-full pb-16 pointer-events-none">
        <h1 className="max-w-3xl text-5xl font-bold leading-[1.02] md:text-7xl">Ideas Into Intelligence. Technology Into Reality.</h1>
        <p className="my-7 max-w-md text-lg">Projects, one-to-one mentorship and development help across software, AI and hardware.</p>
        <div className="pointer-events-auto flex flex-wrap gap-3"><Link className="btn" to="/projects">Explore Projects</Link><Link className="ghost" to="/request">Request a Custom Project</Link></div>
      </motion.div>
    </section>

    <section className="section"><h2>Pick a field to explore</h2>
      <div className="grid gap-8 md:grid-cols-[1.3fr_1fr]">
        <div>{fields.map(([Icon, name, , c], i) => <button key={name} aria-pressed={i === active}
          onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)} onClick={() => setActive(i)}
          className={`flex w-full items-center gap-4 border-b border-line py-5 text-left font-display text-2xl transition-all md:text-3xl ${i === active ? 'pl-4 text-head' : ''}`}>
          <Icon style={{ color: c }} />{name}</button>)}</div>
        <motion.div key={active} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="self-start rounded-2xl border border-line p-8 md:sticky md:top-28"
          style={{ background: `linear-gradient(150deg, ${color}33, #0D1326 60%)` }}>
          <p className="mb-6 text-xl text-head">{about}</p><Link className="ghost" to={`/projects?category=${encodeURIComponent(category)}`}>See these projects</Link>
        </motion.div>
      </div></section>

    {projects.data?.items.length > 0 && <section className="section"><h2>Featured projects</h2><Grid items={projects.data.items.slice(0, 3)} /></section>}

    <section className="section"><h2>From idea to handover</h2>
      <ol className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-4">{steps.map(([t, d], i) =>
        <li key={t} className="bg-ink p-6 transition-colors hover:bg-panel"><span className="font-display text-5xl text-blue">{i + 1}</span><h3 className="mt-8 mb-2 text-xl">{t}</h3><p>{d}</p></li>)}</ol></section>

    <section className="section grid gap-5 md:grid-cols-5">
      <div className="rounded-2xl bg-blue p-10 text-head md:col-span-3"><h2 className="md:text-5xl">A mentor, your code, one to one.</h2>
        <p className="mb-8 max-w-md">Work through your own project and understand every decision in it.</p><Link className="inline-block rounded-md bg-white px-5 py-3 font-medium text-[#14151A]" to="/request?service=One-to-one%20mentorship">Ask for mentorship</Link></div>
      <ul className="space-y-6 rounded-2xl border border-line p-8 md:col-span-2">{[['Scope first', 'You know the deliverables before work starts.'], ['Visible progress', 'Review the work as it is built.'], ['Yours to maintain', 'Code, documentation and a walkthrough.']].map(([t, d]) =>
        <li key={t}><h3 className="text-xl">{t}</h3><p>{d}</p></li>)}</ul></section>

    {quotes?.length > 0 && <section className="section"><h2>What people say</h2><div className="grid gap-8 md:grid-cols-2">{quotes.map((q) =>
      <blockquote key={q._id}><p className="font-display text-2xl text-head">“{q.quote}”</p><footer className="mt-3">{q.name}, {q.role}</footer></blockquote>)}</div></section>}
    {faqs?.length > 0 && <section className="section"><h2>Questions</h2>{faqs.map((f) =>
      <details key={f._id} className="border-b border-line py-5"><summary className="cursor-pointer text-lg text-head">{f.question}</summary><p className="mt-2">{f.answer}</p></details>)}</section>}
    <Cta />
  </MotionConfig>);
}

const categories = ['MERN Stack', 'Full Stack', 'Java', 'Python', 'AI / ML', 'Generative AI'];
export function Projects() {
  const [params, setParams] = useSearchParams();
  const set = (k, v) => setParams((p) => { v ? p.set(k, v) : p.delete(k); if (k !== 'page') p.delete('page'); return p; }, { replace: true });
  const { data, loading, error } = useApi('/projects', Object.fromEntries(params));
  const select = (k, label, options) => (
    <select aria-label={label} className="field" value={params.get(k) || ''} onChange={(e) => set(k, e.target.value)}>
      <option value="">{label}</option>{options.map((o) => <option key={o}>{o}</option>)}</select>);
  const input = (k, label) => <input aria-label={label} placeholder={label} className="field" value={params.get(k) || ''} onChange={(e) => set(k, e.target.value)} />;
  const page = Number(params.get('page') || 1);
  return (<div className="wrap py-12"><PageHead title="Projects" sub="Browse by category, language, technology or difficulty." file="terminal" code={`$ nexora search\n  category: ${params.get('category') || 'any'}\n  difficulty: ${params.get('difficulty') || 'any'}\n  results: ${data ? data.total : '...'}`} />
    <div className="mb-8 flex flex-wrap gap-3 rounded-xl border border-line bg-panel p-3">{input('q', 'Search')}{select('category', 'All categories', categories)}
      {input('language', 'Language (exact)')}{input('technology', 'Technology (exact)')}
      {select('difficulty', 'Any difficulty', ['Beginner', 'Intermediate', 'Advanced'])}{select('sort', 'Latest', ['popular', 'price'])}</div>
    {loading ? <p>Loading projects…</p> : error ? <p>Projects couldn’t load. Check that the API is running, then refresh.</p>
      : !data.items.length ? <p>No projects match. Clear a filter or <Link className="text-cyan" to="/request">request one</Link>.</p>
      : <><Grid items={data.items} /><div className="mt-8 flex gap-3">
          {page > 1 && <button className="ghost" onClick={() => set('page', page - 1)}>Previous</button>}
          {page < data.pages && <button className="ghost" onClick={() => set('page', page + 1)}>Next</button>}</div></>}
  </div>);
}

const perks = [['One-to-one sessions', 'A mentor works through your questions with you.'], ['Any language', 'Ask for Java, Python, JavaScript or the one you study.'],
  ['Build to understand', 'You learn the why behind each module by making it.']];
export function Detail() {
  const { slug } = useParams();
  const { data, loading, error } = useApi(`/projects/${slug}`);
  if (loading) return <p className="wrap py-12">Loading project…</p>;
  if (error) return <p className="wrap py-12">That project couldn’t load. <Link className="text-cyan" to="/projects">Back to projects</Link></p>;
  const { project: p, related } = data;
  const ask = <Link className="btn text-center" to={`/request?project=${p._id}&service=One-to-one%20mentorship`}>Build this with a mentor</Link>;
  return (<article className="wrap py-8 md:py-12">
    <header className="grid items-center gap-8 md:grid-cols-2">
      <div className="flex flex-col items-start gap-4"><p className="font-mono text-sm text-cyan">{[p.category, p.difficulty].filter(Boolean).join(' / ')}</p>
        <h1 className="text-5xl">{p.title}</h1><p className="text-lg">{p.summary}</p>
        <div className="flex flex-wrap gap-2">{p.technologies.map((t) => <span key={t} className="rounded-full border border-line px-3 py-1 text-sm text-head">{t}</span>)}</div>
        {ask}<p className="text-sm">{price(p)}. Available in your preferred language.</p></div>
      {p.thumbnail?.url && <img src={p.thumbnail.url} alt="" className="w-full rounded-2xl border border-line" />}
    </header>
    {p.overview && <p className="my-12 max-w-2xl text-xl text-head">{p.overview}</p>}
    {p.modules?.length > 0 && <section><h2>Modules</h2><ol className="grid gap-4 sm:grid-cols-2">{p.modules.map((m, i) => {
      const ai = m.name === 'AI integration';
      return <li key={m.name} className={`rounded-2xl border p-6 ${ai ? 'border-violet bg-violet/15' : 'border-line bg-panel'}`}>
        <span className="font-mono text-sm text-cyan">{ai ? 'AI' : `0${i + 1}`}</span><h3 className="my-2 text-xl">{m.name}</h3><p>{m.detail}</p></li>; })}</ol></section>}
    <div className="mt-12 grid gap-8 md:grid-cols-3">{[['Features', p.features], ['What you learn', p.outcomes], ['What you get', p.deliverables]].map(([t, v]) => v?.length > 0 &&
      <section key={t}><h3 className="mb-4 text-2xl">{t}</h3><ul className="space-y-2">{v.map((x) => <li key={x} className="border-l-2 border-blue pl-3">{x}</li>)}</ul></section>)}</div>
    {[['Problem statement', p.problem], ['Architecture', p.architecture]].map(([t, v]) => v && <section key={t} className="mt-10"><h3 className="mb-2 text-2xl">{t}</h3><p>{v}</p></section>)}
    {p.demoVideos?.map((u, i) => <a key={u} className="mt-4 block text-cyan" href={u} target="_blank" rel="noreferrer">Watch demo {i + 1}</a>)}
    <div className="mt-8 grid gap-4 md:grid-cols-2">{p.screenshots?.map((x) => <img key={x.publicId} src={x.url} alt={`${p.title} screenshot`} loading="lazy" />)}</div>
    <section className="mt-16 rounded-3xl bg-gradient-to-br from-[#2B44FF] to-[#5B3DF5] p-8 text-[#fff] [&_h2]:text-[#fff] [&_h3]:text-[#fff] md:p-12"><h2>Don’t just get a project. Learn to build it.</h2>
      <div className="mb-8 grid gap-6 md:grid-cols-3">{perks.map(([t, d]) => <div key={t}><h3 className="mb-1 text-xl">{t}</h3><p>{d}</p></div>)}</div>
      <Link className="inline-block rounded-md bg-white px-5 py-3 font-medium text-[#14151A]" to={`/request?project=${p._id}&service=One-to-one%20mentorship`}>Start learning</Link></section>
    {related.length > 0 && <section className="mt-16"><h2>Related projects</h2><Grid items={related} /></section>}
  </article>);
}

export function Services() {
  const [open, setOpen] = useState(0);
  const [name, desc, tech] = services[open];
  return (<div className="wrap py-12">
    <PageHead title="Services" sub="Pick a service to see what it covers." file="services.sh" code={`$ ./start --service\n  "${name}"\n  stack: ${tech}`} />
    <Window name="nexora / services">
      <div className="grid md:grid-cols-[18rem_1fr]">
        <nav className="border-b border-line p-2 md:border-b-0 md:border-r">{services.map(([n], i) =>
          <button key={n} aria-pressed={i === open} onClick={() => setOpen(i)} className={`block w-full rounded-md px-3 py-2.5 text-left text-sm ${i === open ? 'bg-blue text-ink' : 'hover:text-head'}`}>{n}</button>)}</nav>
        <motion.div key={open} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} className="p-8">
          <h2>{name}</h2><p className="text-lg text-head">{desc}</p>
          <div className="my-6 flex flex-wrap gap-2">{tech.split(', ').map((t) => <span key={t} className="rounded border border-line px-3 py-1 font-mono text-sm text-cyan">{t}</span>)}</div>
          <p className="mb-8">Includes a scoping discussion, agreed deliverables and a walkthrough.</p>
          <Link className="btn" to={`/request?service=${encodeURIComponent(name)}`}>Submit a request</Link>
        </motion.div>
      </div>
    </Window>
    <h2 className="mt-20">How it works</h2><Steps /></div>);
}

export function About() {
  const log = [['Vision', 'Advanced technology that more people can understand and build.'], ['Mission', 'Turn ideas into working projects and teach how they work.'],
    ['Approach', 'Agree the scope, build in the open and hand over with documentation.'], ['Philosophy', 'Start from the problem, keep designs simple and explain decisions.']];
  return (<div className="wrap py-12">
    <PageHead title="About us" sub="A technology studio for students, developers and researchers working in software, AI and hardware." file="README.md" code={'# Nexora Labs\nBuild beyond the possible.'} />
    <Window name="git log --graph">
      <ol className="m-6 border-l-2 border-blue md:m-10">{log.map(([t, d]) =>
        <motion.li key={t} initial={{ opacity: 0.2 }} whileInView={{ opacity: 1 }} viewport={{ margin: '-80px' }} className="relative pb-10 pl-8 last:pb-0">
          <i className="absolute -left-[9px] top-1.5 h-4 w-4 rounded-full border-2 border-cyan bg-ink" /><h2 className="mb-1 text-2xl">{t}</h2><p>{d}</p></motion.li>)}</ol>
    </Window></div>);
}
