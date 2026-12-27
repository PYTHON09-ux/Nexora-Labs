import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';

const commands = [['Home', '/'], ['Browse projects', '/projects'], ['Java projects', '/projects?category=Java'], ['Python projects', '/projects?category=Python'],
  ['MERN projects', '/projects?category=MERN+Stack'], ['Services', '/services'], ['About', '/about'], ['Request a mentor', '/request'], ['My requests', '/dashboard']];

export default function Command() {
  const [open, setOpen] = useState(false), [q, setQ] = useState(''), [at, setAt] = useState(0);
  const go = useNavigate();
  const found = commands.filter(([n]) => n.toLowerCase().includes(q.toLowerCase()));
  const show = (v) => { setOpen(v); setQ(''); setAt(0); };
  const run = (to) => { show(false); go(to); };
  useEffect(() => {
    const key = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); show(true); }
      if (e.key === 'Escape') show(false);
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, []);
  return (<>
    <button onClick={() => show(true)} aria-label="Search commands" className="fixed bottom-4 left-4 z-40 flex items-center gap-2 rounded-full border border-line bg-panel p-4 text-head">
      <Search size={20} /><kbd className="hidden font-mono text-xs sm:inline">Ctrl / ⌘ K</kbd></button>
    {open && <div className="fixed inset-0 z-50 bg-black/70 px-4 pt-24" onClick={() => show(false)}>
      <div role="dialog" aria-modal="true" aria-label="Commands" className="rise mx-auto max-w-lg rounded-2xl border border-line bg-panel p-3" onClick={(e) => e.stopPropagation()}>
        <input autoFocus value={q} placeholder="Where to?" aria-label="Command" className="field w-full"
          onChange={(e) => { setQ(e.target.value); setAt(0); }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') { e.preventDefault(); setAt(Math.min(at + 1, found.length - 1)); }
            if (e.key === 'ArrowUp') { e.preventDefault(); setAt(Math.max(at - 1, 0)); }
            if (e.key === 'Enter' && found[at]) run(found[at][1]);
          }} />
        <div className="mt-2 max-h-72 overflow-y-auto">{found.map(([n, to], i) =>
          <button key={to} onClick={() => run(to)} className={`block w-full rounded-lg px-3 py-2.5 text-left ${i === at ? 'bg-blue text-[#fff]' : ''}`}>{n}</button>)}
          {!found.length && <p className="p-3">No match. Try “projects”.</p>}</div>
      </div></div>}
  </>);
}
