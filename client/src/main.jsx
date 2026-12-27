import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Link, NavLink } from 'react-router-dom';
import Home from './Home.jsx';
import { Projects, Detail, Services, About } from './pages.jsx';
import { Account, RequestForm, Dashboard, Notices } from './account.jsx';
import Admin from './admin.jsx';
import './index.css';

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <header className="sticky top-0 z-20 border-b border-line bg-ink/75 backdrop-blur"><div className="wrap flex flex-wrap items-center justify-between gap-4 py-4">
      <Link to="/" className="font-display text-xl font-bold text-white">Nexora Labs</Link>
      <nav className="flex flex-wrap gap-x-4 gap-y-2 text-sm md:gap-6 md:text-base">{['projects', 'services', 'about'].map((x) =>
        <NavLink key={x} to={`/${x}`} className={({ isActive }) => `capitalize ${isActive ? 'text-white' : ''}`}>{x}</NavLink>)}<NavLink to="/dashboard">My requests</NavLink></nav>
    </div></header>
    <Notices />
    <main><Routes>
      <Route path="/" element={<Home />} /><Route path="/projects" element={<Projects />} />
      <Route path="/projects/:slug" element={<Detail />} /><Route path="/services" element={<Services />} />
      <Route path="/about" element={<About />} />
      <Route path="/request" element={<RequestForm />} /><Route path="/account" element={<Account />} /><Route path="/dashboard" element={<Dashboard />} /><Route path="/admin" element={<Admin />} />
      <Route path="*" element={<p className="wrap py-20">Page not found. <Link to="/">Go home</Link></p>} />
    </Routes></main>
    <footer className="border-t border-line"><div className="wrap flex flex-wrap justify-between gap-8 py-14">
      <p className="font-display text-3xl text-white">Build beyond the possible.</p>
      <nav className="flex gap-6">{[['Projects', '/projects'], ['Services', '/services'], ['About', '/about'], ['Request help', '/request']].map(([t, to]) => <Link key={to} to={to}>{t}</Link>)}</nav>
    </div></footer>
  </BrowserRouter>,
);
