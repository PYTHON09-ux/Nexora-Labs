import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Link, NavLink } from 'react-router-dom';
import Home from './Home.jsx';
import { Projects, Detail, Services, About } from './pages.jsx';
import { Account, RequestForm, Dashboard, Notices } from './account.jsx';
import Admin from './admin.jsx';
import Header, { Logo } from './Header.jsx';
import WhatsApp from './WhatsApp.jsx';
import Command from './Command.jsx';
import './index.css';

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <Header />
    <WhatsApp />
    <Command />
    <Notices />
    <main><Routes>
      <Route path="/" element={<Home />} /><Route path="/projects" element={<Projects />} />
      <Route path="/projects/:slug" element={<Detail />} /><Route path="/services" element={<Services />} />
      <Route path="/about" element={<About />} />
      <Route path="/request" element={<RequestForm />} /><Route path="/account" element={<Account />} /><Route path="/dashboard" element={<Dashboard />} /><Route path="/admin" element={<Admin />} />
      <Route path="*" element={<p className="wrap py-20">Page not found. <Link to="/">Go home</Link></p>} />
    </Routes></main>
    <footer className="border-t border-line"><div className="wrap flex flex-wrap justify-between gap-8 py-14">
      <div><Logo /><p className="gradient-text mt-3 font-display text-3xl">Build beyond the possible.</p></div>
      <nav className="flex gap-6">{[['Projects', '/projects'], ['Services', '/services'], ['About', '/about'], ['Request help', '/request']].map(([t, to]) => <Link key={to} to={to}>{t}</Link>)}</nav>
    </div></footer>
  </BrowserRouter>,
);
