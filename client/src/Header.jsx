import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import ThemeToggle from './ThemeToggle.jsx';

export const Logo = () => (
  <Link to="/" className="flex items-center gap-2.5 font-display text-xl font-bold text-head">
    <img src="/logo.svg" alt="" className="h-10 w-10" />
    <span>Nexora <span className="gradient-text">Labs</span></span>
  </Link>);

const links = [['Projects', '/projects', '#22D3EE'], ['Services', '/services', '#8B5CF6'], ['About', '/about', '#EC4899'], ['My requests', '/dashboard', '#FBBF24']];

export default function Header() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const esc = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, []);
  return (<header className="sticky top-0 z-30 border-b border-line bg-ink/95 backdrop-blur">
    <div className="wrap flex items-center py-3">
      <Logo />
      <div className="order-last ml-auto mr-2 md:ml-4 md:mr-0"><ThemeToggle /></div>
      <button className="order-last rounded-lg border border-line p-2 text-head md:hidden" onClick={() => setOpen(!open)}
        aria-expanded={open} aria-controls="menu" aria-label={open ? 'Close menu' : 'Open menu'}>{open ? <X /> : <Menu />}</button>
      <nav id="menu" className={`${open ? 'flex' : 'hidden'} absolute inset-x-0 top-full max-h-[80vh] flex-col gap-2 overflow-y-auto border-b border-line bg-ink p-4 md:static md:ml-auto md:flex md:max-h-none md:flex-row md:items-center md:gap-6 md:border-0 md:bg-transparent md:p-0`}>
        {links.map(([name, to, color]) => <NavLink key={to} to={to} onClick={() => setOpen(false)} style={{ borderColor: color }}
          className={({ isActive }) => `rounded-md border-l-4 px-4 py-3 md:rounded-none md:border-l-0 md:border-b-2 md:px-0 md:py-1 ${isActive ? 'bg-panel text-head md:bg-transparent' : 'md:!border-transparent hover:text-head'}`}>{name}</NavLink>)}
        <Link to="/request" onClick={() => setOpen(false)} className="btn text-center">Start a project</Link>
      </nav>
    </div>
  </header>);
}
