import { lazy, Suspense, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { motion, MotionConfig } from 'framer-motion';
import { useApi, Grid, price } from './ui.jsx';

const Lattice = lazy(() => import('./Lattice.jsx'));
const webgl = (() => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } })();

const services = [
  ['Custom project development', 'A project scoped and built around your requirements.', 'React, Node.js, Python, Java'],
  ['One-to-one mentorship', 'Live sessions on your own code, design choices and questions.', 'Your chosen stack'],
  ['AI project development', 'Machine learning, generative AI and agent systems.', 'Python, PyTorch, LLM APIs'],
  ['Blockchain development', 'Smart contracts and Web3 applications.', 'Solidity, Ethereum'],
  ['Full-stack development', 'Web applications from database to interface.', 'MongoDB, Express, React, Node.js'],
  ['IoT and hardware integration', 'Sensors, connected devices and dashboards.', 'ESP32, Raspberry Pi, MQTT'],
  ['Embedded systems development', 'Firmware for microcontroller-based products.', 'C, C++, RTOS'],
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
  <section className="section text-center"><h2>Have something in mind?</h2><Link className="btn" to="/request">Request a custom project</Link></section>
);

export function Home() {
  const projects = useApi('/projects', { featured: true });
  const faqs = useApi('/faqs').data, quotes = useApi('/testimonials').data;
  return (<MotionConfig reducedMotion="user">
    <section className="wrap grid items-center gap-8 py-12 md:grid-cols-2 md:min-h-[80vh]">
      <div>
        <h1 className="text-4xl md:text-6xl font-bold">Ideas Into Intelligence. Technology Into Reality.</h1>
        <p className="my-6 text-lg">Projects, one-to-one mentorship and development help across AI, blockchain, web, IoT and more.</p>
        <div className="flex flex-wrap gap-3"><Link className="btn" to="/projects">Explore Projects</Link><Link className="ghost" to="/request">Request a Custom Project</Link></div>
      </div>
      <div className="h-80 md:h-[32rem]">
        {webgl ? <Suspense fallback={null}><Lattice /></Suspense>
          : <div className="m-auto h-64 w-64 rounded-full border border-violet bg-panel" />}
      </div>
    </section>
    <section className="section"><h2>What we work with</h2>
      <p className="text-2xl leading-loose text-white font-display">AI and ML, generative and agentic AI, blockchain, full stack, mobile, IoT, robotics, embedded systems, cybersecurity, cloud, DevOps and data science.</p></section>
    {projects.data?.items.length > 0 && <section className="section"><h2>Featured projects</h2><Grid items={projects.data.items.slice(0, 3)} /></section>}
    <section className="section grid gap-10 md:grid-cols-2"><div><h2>How we work</h2><p>Why Nexora Labs: a clear scope before work starts, progress you can review, and an explanation of what was built so you can maintain it.</p></div><Steps /></section>
    <section className="section"><h2>Learn one to one</h2><p className="mb-6 max-w-xl">Work with a mentor on your own project and understand every part of it.</p><Link className="ghost" to="/services">See our services</Link></section>
    {quotes?.length > 0 && <section className="section"><h2>What people say</h2><div className="grid gap-8 md:grid-cols-2">{quotes.map((q) =>
      <blockquote key={q._id}><p className="text-xl text-white">“{q.quote}”</p><footer className="mt-2">{q.name}, {q.role}</footer></blockquote>)}</div></section>}
    {faqs?.length > 0 && <section className="section"><h2>Questions</h2>{faqs.map((f) =>
      <details key={f._id} className="border-b border-line py-4"><summary className="cursor-pointer text-white">{f.question}</summary><p className="mt-2">{f.answer}</p></details>)}</section>}
    <Cta />
  </MotionConfig>);
}

const categories = ['AI / ML', 'Generative AI', 'Blockchain', 'MERN Stack', 'Full Stack', 'Python', 'Java', 'Android Development', 'IoT', 'Robotics', 'Embedded Systems', 'Cybersecurity', 'Other Technologies'];
export function Projects() {
  const [params, setParams] = useSearchParams();
  const set = (k, v) => setParams((p) => { v ? p.set(k, v) : p.delete(k); if (k !== 'page') p.delete('page'); return p; }, { replace: true });
  const { data, loading, error } = useApi('/projects', Object.fromEntries(params));
  const select = (k, label, options) => (
    <select aria-label={label} className="field" value={params.get(k) || ''} onChange={(e) => set(k, e.target.value)}>
      <option value="">{label}</option>{options.map((o) => <option key={o}>{o}</option>)}</select>);
  const input = (k, label) => <input aria-label={label} placeholder={label} className="field" value={params.get(k) || ''} onChange={(e) => set(k, e.target.value)} />;
  const page = Number(params.get('page') || 1);
  return (<div className="wrap py-12"><h1 className="text-4xl mb-8">Projects</h1>
    <div className="mb-8 flex flex-wrap gap-3">{input('q', 'Search')}{select('category', 'All categories', categories)}
      {input('language', 'Language (exact)')}{input('technology', 'Technology (exact)')}
      {select('difficulty', 'Any difficulty', ['Beginner', 'Intermediate', 'Advanced'])}{select('sort', 'Latest', ['popular', 'price'])}</div>
    {loading ? <p>Loading projects…</p> : error ? <p>Projects couldn’t load. Check that the API is running, then refresh.</p>
      : !data.items.length ? <p>No projects match. Clear a filter or <Link className="text-cyan" to="/request">request one</Link>.</p>
      : <><Grid items={data.items} /><div className="mt-8 flex gap-3">
          {page > 1 && <button className="ghost" onClick={() => set('page', page - 1)}>Previous</button>}
          {page < data.pages && <button className="ghost" onClick={() => set('page', page + 1)}>Next</button>}</div></>}
  </div>);
}

export function Detail() {
  const { slug } = useParams();
  const { data, loading, error } = useApi(`/projects/${slug}`);
  if (loading) return <p className="wrap py-12">Loading project…</p>;
  if (error) return <p className="wrap py-12">That project couldn’t load. <Link className="text-cyan" to="/projects">Back to projects</Link></p>;
  const { project: p, related } = data;
  const text = [['Overview', p.overview], ['Problem statement', p.problem], ['Architecture and workflow', p.architecture]];
  const lists = [['Features', p.features], ['Technologies', p.technologies], ['Learning outcomes', p.outcomes], ['Deliverables', p.deliverables]];
  return (<article className="wrap py-12">
    {p.thumbnail?.url && <img src={p.thumbnail.url} alt="" className="mb-8 w-full rounded-lg" />}
    <h1 className="text-4xl">{p.title}</h1><p className="my-4 text-lg">{p.summary}</p>
    <p className="mb-4 text-white">{price(p)}{p.hasDocs && ', documentation included'}</p>
    <Link className="btn" to={`/request?project=${p._id}`}>Request this project</Link>
    <div className="max-w-2xl">{text.map(([t, v]) => v && <section key={t} className="mt-10"><h3 className="text-2xl mb-2">{t}</h3><p className="whitespace-pre-line">{v}</p></section>)}
      {lists.map(([t, v]) => v?.length > 0 && <section key={t} className="mt-10"><h3 className="text-2xl mb-2">{t}</h3><ul className="list-disc pl-5">{v.map((x) => <li key={x}>{x}</li>)}</ul></section>)}
      {p.demoVideos?.map((u, i) => <a key={u} className="mt-4 block text-cyan" href={u} target="_blank" rel="noreferrer">Watch demo {i + 1}</a>)}</div>
    <div className="mt-10 grid gap-4 md:grid-cols-2">{p.screenshots?.map((s) => <img key={s.publicId} src={s.url} alt={`${p.title} screenshot`} loading="lazy" />)}</div>
    {related.length > 0 && <section className="mt-16"><h2>Related projects</h2><Grid items={related} /></section>}
  </article>);
}

export function Services() {
  const [open, setOpen] = useState(0);
  return (<div className="wrap py-12"><h1 className="text-4xl mb-8">Services</h1>
    {services.map(([name, desc, tech], i) => <div key={name} className="border-b border-line">
      <button className="w-full py-5 text-left font-display text-2xl text-white" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>{name}</button>
      {open === i && <div className="pb-6"><p>{desc}</p><p className="my-2 text-cyan">{tech}</p>
        <p className="mb-4">Includes a scoping discussion, agreed deliverables and a walkthrough.</p><Link className="btn" to={`/request?service=${encodeURIComponent(name)}`}>Submit a request</Link></div>}
    </div>)}<h2 className="mt-16">How it works</h2><Steps /></div>);
}

export function About() {
  return (<div className="wrap py-12"><h1 className="text-4xl mb-6">About Nexora Labs</h1>
    <p className="max-w-2xl text-lg">A technology studio for students, developers and researchers working in software, AI and hardware.</p>
    {[['Vision', 'Advanced technology that more people can understand and build.'], ['Mission', 'Turn ideas into working projects and teach how they work.'], ['Philosophy', 'Start from the problem, keep designs simple and explain decisions.']].map(([t, d]) =>
      <section key={t} className="mt-10"><h2 className="mb-2">{t}</h2><p>{d}</p></section>)}
    <h2 className="mt-16">Our approach</h2><Steps /></div>);
}
