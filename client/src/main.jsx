import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Link, NavLink } from 'react-router-dom';
import Home from './Home.jsx';
import { Projects, Detail, Services, About } from './pages.jsx';
import { Account, RequestForm, Dashboard, Notices } from './account.jsx';
import Admin from './admin.jsx';
import Header from './Header.jsx';
import WhatsApp from './WhatsApp.jsx';
import Command from './Command.jsx';
import Page from './Page.jsx';
import Footer from './Footer.jsx';
import './index.css';

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <Header />
    <WhatsApp />
    <Command />
    <Notices />
    <main><Page><Routes>
      <Route path="/" element={<Home />} /><Route path="/projects" element={<Projects />} />
      <Route path="/projects/:slug" element={<Detail />} /><Route path="/services" element={<Services />} />
      <Route path="/about" element={<About />} />
      <Route path="/request" element={<RequestForm />} /><Route path="/account" element={<Account />} /><Route path="/dashboard" element={<Dashboard />} /><Route path="/admin" element={<Admin />} />
      <Route path="*" element={<p className="wrap py-20">Page not found. <Link to="/">Go home</Link></p>} />
    </Routes></Page></main>
    <Footer />
  </BrowserRouter>,
);
