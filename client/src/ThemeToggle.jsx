import { useState } from 'react';
import { Moon, Sun } from 'lucide-react';

export default function ThemeToggle() {
  const [light, setLight] = useState(() => document.documentElement.classList.contains('light'));
  const flip = () => {
    document.documentElement.classList.toggle('light', !light);
    try { localStorage.setItem('theme', light ? 'dark' : 'light'); } catch { /* storage blocked */ }
    setLight(!light);
  };
  return (<button onClick={flip} aria-label={light ? 'Switch to dark mode' : 'Switch to light mode'}
    className="rounded-lg border border-line p-2 text-head">{light ? <Moon size={22} /> : <Sun size={22} />}</button>);
}
