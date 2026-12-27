import { useEffect, useState } from 'react';
import { Bug, BarChart3, Keyboard } from 'lucide-react';

const shuffle = () => Array.from({ length: 14 }, () => 10 + Math.floor(Math.random() * 90));
function trace(kind, input) {
  const a = [...input], out = [];
  const swap = (i, j) => { [a[i], a[j]] = [a[j], a[i]]; out.push([[...a], i, j]); };
  if (kind === 'Bubble') for (let end = a.length - 1; end > 0; end--) for (let i = 0; i < end; i++) { if (a[i] > a[i + 1]) swap(i, i + 1); }
  else for (let i = 1; i < a.length; i++) for (let j = i; j > 0 && a[j - 1] > a[j]; j--) swap(j - 1, j);
  return out;
}
function Sorter() {
  const [bars, setBars] = useState(shuffle), [queue, setQueue] = useState([]), [hot, setHot] = useState([]), [swaps, setSwaps] = useState(0);
  useEffect(() => {
    if (!queue.length) return setHot([]);
    const t = setTimeout(() => { const [a, i, j] = queue[0]; setBars(a); setHot([i, j]); setSwaps((n) => n + 1); setQueue(queue.slice(1)); }, 90);
    return () => clearTimeout(t);
  }, [queue]);
  const start = (kind) => { setSwaps(0); setQueue(trace(kind, bars)); };
  return (<div><div className="flex h-44 items-end gap-1.5">{bars.map((v, i) =>
    <i key={i} className={`flex-1 rounded-t-md transition-all ${hot.includes(i) ? 'bg-coral' : 'bg-violet'}`} style={{ height: `${v}%` }} />)}</div>
    <div className="mt-5 flex flex-wrap items-center gap-3">{['Bubble', 'Insertion'].map((k) => <button key={k} disabled={!!queue.length} className="ghost disabled:opacity-40" onClick={() => start(k)}>{k} sort</button>)}
      <button className="ghost" onClick={() => { setQueue([]); setSwaps(0); setBars(shuffle()); }}>Shuffle</button><span className="font-mono text-cyan">{swaps} swaps</span></div></div>);
}

const bugs = [
  ['JavaScript', ['let total = 0;', 'for (let i = 0; i <= a.length; i++) {', '  total += a[i];', '}'], 1, '<= reads past the end of the array. Use <.'],
  ['Java', ['String role = scanner.nextLine();', 'if (role == "admin") {', '  openPanel();', '}'], 1, '== compares references. Use "admin".equals(role).'],
  ['Python', ['def add(item, bag=[]):', '    bag.append(item)', '    return bag'], 0, 'The default list is shared between calls. Use None.'],
  ['SQL', ['SELECT name', 'FROM users', 'WHERE deleted_at = NULL;'], 2, 'NULL needs IS NULL, not =.'],
];
function BugHunt() {
  const [n, setN] = useState(0), [pick, setPick] = useState(null), [score, setScore] = useState(0);
  const [lang, lines, answer, why] = bugs[n];
  const choose = (i) => { if (pick !== null) return; setPick(i); if (i === answer) setScore(score + 1); };
  return (<div><p className="mb-3 font-mono text-sm">{lang}: tap the line with the bug. Score {score}</p>
    {lines.map((l, i) => <button key={l} onClick={() => choose(i)} className={`block w-full overflow-x-auto whitespace-pre rounded-lg px-3 py-2 text-left font-mono text-sm text-white ${pick !== null && i === answer ? 'bg-cyan/25' : pick === i ? 'bg-coral/30' : 'hover:bg-line'}`}>{l}</button>)}
    <div aria-live="polite" className="mt-4 min-h-[5rem]">{pick !== null && <><p className="text-white">{pick === answer ? 'Nice catch. ' : 'Not that one. '}{why}</p>
      <button className="ghost mt-3" onClick={() => { setPick(null); setN((n + 1) % bugs.length); if (n === bugs.length - 1) setScore(0); }}>{n === bugs.length - 1 ? 'Play again' : 'Next bug'}</button></>}</div></div>);
}

const snippets = ['const sum = (a, b) => a + b;', 'for (int i = 0; i < n; i++) {}', 'print([x * x for x in range(10)])'];
function TypeRace() {
  const [n, setN] = useState(0), [value, setValue] = useState(''), [start, setStart] = useState(0), [wpm, setWpm] = useState(0);
  const target = snippets[n];
  const type = (v) => {
    const t = start || Date.now(); setStart(t); setValue(v);
    if (v === target) setWpm(Math.round(target.length / 5 / (Math.max(Date.now() - t, 500) / 60000)));
  };
  return (<div><p className="mb-4 overflow-x-auto whitespace-pre font-mono text-lg">{[...target].map((c, i) =>
    <span key={i} className={i >= value.length ? '' : value[i] === c ? 'text-cyan' : 'bg-coral/40 text-white'}>{c}</span>)}</p>
    <input className="field w-full font-mono" aria-label="Type the code above" placeholder="Start typing" value={value} autoCapitalize="off" autoCorrect="off" spellCheck="false"
      onPaste={(e) => e.preventDefault()} onChange={(e) => type(e.target.value)} readOnly={value === target} />
    <div aria-live="polite" className="mt-4 flex items-center gap-4">{value === target && <span className="text-white">{wpm} words per minute</span>}
      <button className="ghost" onClick={() => { setN((n + 1) % snippets.length); setValue(''); setStart(0); }}>New snippet</button></div></div>);
}

const games = [['Sort it', BarChart3, Sorter], ['Bug hunt', Bug, BugHunt], ['Type race', Keyboard, TypeRace]];
export default function Playground() {
  const [tab, setTab] = useState(0);
  const Game = games[tab][2];
  return (<div className="rounded-3xl border border-line bg-panel p-5 md:p-7">
    <div className="mb-6 flex flex-wrap gap-2">{games.map(([name, Icon], i) => <button key={name} aria-pressed={i === tab} onClick={() => setTab(i)}
      className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm ${i === tab ? 'bg-white text-ink' : 'border border-line'}`}><Icon size={16} />{name}</button>)}</div>
    <Game />
  </div>);
}
