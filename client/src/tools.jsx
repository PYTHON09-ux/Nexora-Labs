import { useEffect, useState } from 'react';

export const Window = ({ name, children, className = '' }) => (
  <div className={`overflow-hidden rounded-xl border border-line bg-panel/90 shadow-2xl shadow-black/40 ${className}`}>
    <div className="flex items-center gap-2 border-b border-line px-4 py-2.5">
      {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => <i key={c} className="h-2.5 w-2.5 rounded-full" style={{ background: c }} />)}
      <span className="ml-2 truncate font-mono text-xs">{name}</span>
    </div>{children}
  </div>);

function Typed({ text }) {
  const [n, set] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches ? text.length : 0);
  useEffect(() => {
    if (n >= text.length) return;
    const t = setTimeout(() => set(n + 1), 28);
    return () => clearTimeout(t);
  }, [n, text]);
  return <pre aria-label={text} className="min-h-[7.5rem] whitespace-pre-wrap p-5 font-mono text-sm leading-7 text-cyan">{text.slice(0, n)}<span className="animate-pulse">▍</span></pre>;
}

export const PageHead = ({ title, sub, file, code }) => (
  <header className="mb-12 grid items-center gap-8 md:grid-cols-2">
    <div><h1 className="text-5xl font-bold md:text-6xl">{title}</h1><p className="mt-4 max-w-md text-lg">{sub}</p></div>
    <Window name={file}><Typed key={code} text={code} /></Window>
  </header>);
