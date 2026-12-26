import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Link, NavLink } from 'react-router-dom';
import { Home, Projects, Detail, Services, About } from './pages.jsx';
import { Account, RequestForm, Dashboard, Notices } from './account.jsx';
import Admin from './admin.jsx';
import './index.css';

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <header className="wrap flex flex-wrap items-center justify-between gap-4 py-5">
      <Link to="/" className="font-display text-xl font-bold text-white">Nexora Labs</Link>
      <nav className="flex gap-6">{['projects', 'services', 'about'].map((x) =>
        <NavLink key={x} to={`/${x}`} className={({ isActive }) => `capitalize ${isActive ? 'text-white' : ''}`}>{x}</NavLink>)}<NavLink to="/dashboard">My requests</NavLink></nav>
    </header>
    <Notices />
    <main><Routes>
      <Route path="/" element={<Home />} /><Route path="/projects" element={<Projects />} />
      <Route path="/projects/:slug" element={<Detail />} /><Route path="/services" element={<Services />} />
      <Route path="/about" element={<About />} />
      <Route path="/request" element={<RequestForm />} /><Route path="/account" element={<Account />} /><Route path="/dashboard" element={<Dashboard />} /><Route path="/admin" element={<Admin />} />
      <Route path="*" element={<p className="wrap py-20">Page not found. <Link to="/">Go home</Link></p>} />
    </Routes></main>
    <footer className="wrap border-t border-line py-8 text-sm">Nexora Labs. Build beyond the possible.</footer>
  </BrowserRouter>,
);
