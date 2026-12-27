import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { MessageCircle, X } from 'lucide-react';

const numbers = ['7028081209', '9359573181', '7057071170'];
const text = encodeURIComponent('Hi Nexora Labs, I would like a consultation.');

export default function WhatsApp() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);
  return (<div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-3">
    {open && <div id="whatsapp-list" className="w-64 rounded-2xl border border-line bg-panel p-4 shadow-2xl">
      <p className="mb-3 font-display text-lg text-white">Chat with us on WhatsApp</p>
      {numbers.map((n) => <a key={n} href={`https://wa.me/91${n}?text=${text}`} target="_blank" rel="noreferrer"
        className="mb-2 flex items-center gap-3 rounded-lg border border-line px-3 py-3 text-white hover:border-[#25D366]">
        <MessageCircle size={18} className="text-[#25D366]" />+91 {n.slice(0, 5)} {n.slice(5)}</a>)}
    </div>}
    <button onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="whatsapp-list" aria-label="WhatsApp consultation"
      className="flex items-center gap-2 rounded-full bg-[#25D366] p-4 font-medium text-[#052e16] shadow-xl">
      {open ? <X /> : <MessageCircle />}<span className="hidden sm:inline">Consult on WhatsApp</span></button>
  </div>);
}
