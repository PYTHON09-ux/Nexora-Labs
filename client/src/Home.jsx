import { Link } from 'react-router-dom';
import { Atom, Coffee, Database, GitBranch, Server, Terminal } from 'lucide-react';
import { useApi, Grid } from './ui.jsx';
import Playground from './Playground.jsx';

const tools = [[GitBranch, 'Git and GitHub'], [Atom, 'React'], [Server, 'Node and Express'], [Database, 'MongoDB and SQL'], [Coffee, 'Java'], [Terminal, 'Python']];

export default function Home() {
  const projects = useApi('/projects', { featured: true });
  const faqs = useApi('/faqs').data, quotes = useApi('/testimonials').data;
  return (<>
    <section className="wrap grid items-center gap-10 py-14 lg:grid-cols-2 lg:py-24">
      <div className="rise">
        <h1 className="text-5xl font-bold md:text-7xl">Build it.<br />Break it.<br /><span className="gradient-text">Get it.</span></h1>
        <p className="my-6 max-w-md text-lg">Real software projects, built one to one with a mentor, in the language you choose.</p>
        <div className="flex flex-wrap gap-3"><Link className="btn" to="/projects">Explore projects</Link><Link className="ghost" to="/request">Request a mentor</Link></div>
      </div>
      <div className="rise" style={{ animationDelay: '.15s' }}><Playground /></div>
    </section>
    <ul className="wrap grid grid-cols-2 gap-3 md:grid-cols-6">{tools.map(([Icon, name]) =>
      <li key={name} className="group flex flex-col items-center gap-3 rounded-2xl border border-line py-6 text-center text-sm transition hover:border-violet">
        <Icon className="text-violet transition group-hover:scale-125 group-hover:text-cyan" />{name}</li>)}</ul>
    {projects.data?.items.length > 0 && <section className="section"><h2>Pick your next build</h2><Grid items={projects.data.items.slice(0, 3)} /></section>}
    {quotes?.length > 0 && <section className="section"><h2>What people say</h2><div className="grid gap-8 md:grid-cols-2">{quotes.map((q) =>
      <blockquote key={q._id}><p className="text-2xl text-white">“{q.quote}”</p><footer className="mt-3">{q.name}, {q.role}</footer></blockquote>)}</div></section>}
    {faqs?.length > 0 && <section className="section"><h2>Questions</h2>{faqs.map((f) =>
      <details key={f._id} className="border-b border-line py-5"><summary className="cursor-pointer text-white">{f.question}</summary><p className="mt-2">{f.answer}</p></details>)}</section>}
  </>);
}
