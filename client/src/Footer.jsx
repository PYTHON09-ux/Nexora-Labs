import { Link } from 'react-router-dom';
import { ArrowUp, ArrowUpRight } from 'lucide-react';

const columns = [['Explore', [['Projects', '/projects'], ['Services', '/services'], ['About', '/about']]], ['Your space', [['Sign in', '/account'], ['My requests', '/dashboard'], ['Request help', '/request']]]];
export default function Footer() {
  return (<footer className="mt-16 rounded-t-3xl border-t border-line bg-[#101117] pb-24 text-[#B9BBC6]">
    <div className="wrap py-14">
      <Link to="/request" className="group flex items-center justify-between gap-4 border-b border-[#33353F] pb-10 font-display text-4xl text-[#fff] md:text-6xl">
        Start your build<ArrowUpRight size={48} className="shrink-0 text-coral transition group-hover:rotate-45" /></Link>
      <div className="grid gap-8 py-10 sm:grid-cols-3">
        {columns.map(([title, links]) => <nav key={title}><p className="mb-3 text-[#fff]">{title}</p>{links.map(([n, to]) => <Link key={to} to={to} className="block py-1 hover:text-[#fff]">{n}</Link>)}</nav>)}
        <div><p className="mb-3 text-[#fff]">WhatsApp</p>{['7028081209', '9359573181', '7057071170'].map((n) =>
          <a key={n} href={`https://wa.me/91${n}`} target="_blank" rel="noreferrer" className="block py-1 hover:text-[#fff]">+91 {n}</a>)}</div>
      </div>
      <div className="flex items-center justify-between gap-4 text-sm"><p>Nexora Labs. Build beyond the possible.</p>
        <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="Back to top" className="rounded-full border border-[#33353F] p-3 text-[#fff]"><ArrowUp size={18} /></button></div>
    </div>
  </footer>);
}
