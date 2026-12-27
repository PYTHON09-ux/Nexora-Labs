import { lazy, Suspense, useState } from 'react';
import { Link } from 'react-router-dom';
import { GitBranch, GitCommitHorizontal, GitMerge, GitPullRequest, Play } from 'lucide-react';
import { useApi, Grid } from './ui.jsx';
import { Window } from './tools.jsx';

const Chip = lazy(() => import('./Lattice.jsx'));
const webgl = (() => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } })();

const files = {
  'App.jsx': `function Projects() {
  const [items, setItems] = useState([]);
  useEffect(() => {
    api.get('/projects').then((r) => setItems(r.data.items));
  }, []);
  return items.map((p) => <Card key={p._id} {...p} />);
}`,
  'server.js': `const app = express();

app.get('/api/projects', async (req, res) => {
  const items = await Project.find({ published: true });
  res.json({ items });
});

app.listen(5000);`,
  'Main.java': `public class Main {
  public static void main(String[] args) {
    String[] tools = {"Git", "MERN", "Java"};
    for (String tool : tools) {
      System.out.println("Ready: " + tool);
    }
  }
}`,
};
const output = 'Ready: Git\nReady: MERN\nReady: Java';

function Editor() {
  const [file, setFile] = useState('Main.java'), [ran, setRan] = useState(false);
  return (<Window name={`nexora-workspace / ${file}`}>
    <div className="flex overflow-x-auto border-b border-line font-mono text-xs">{Object.keys(files).map((f) =>
      <button key={f} aria-pressed={f === file} onClick={() => { setFile(f); setRan(false); }}
        className={`border-r border-line px-4 py-2.5 ${f === file ? 'bg-ink text-white shadow-[inset_0_2px_0_#3D6BFF]' : ''}`}>{f}</button>)}
      {file === 'Main.java' && <button onClick={() => setRan(true)} className="ml-auto flex items-center gap-1 px-4 text-cyan"><Play size={14} />Run</button>}</div>
    <pre className="h-64 overflow-auto bg-ink p-4 font-mono text-[13px] leading-6 text-slate-200">{files[file].split('\n').map((line, i) =>
      <div key={i}><span className="mr-4 inline-block w-4 select-none text-right text-slate-600">{i + 1}</span>{line}</div>)}</pre>
    <pre aria-live="polite" className="min-h-[6rem] border-t border-line p-4 font-mono text-xs leading-5 text-emerald-400">{ran ? `$ java Main.java\n${output}` : '$ git status\nOn branch main\nnothing to commit, working tree clean'}</pre>
  </Window>);
}

const stack = [
  ['React', 'Interface', 'The visitor clicks. A component asks the API for data.', `api.get('/projects')`],
  ['Express', 'Routes', 'A route receives the request and checks it.', `app.get('/api/projects', handler)`],
  ['Node.js', 'Runtime', 'JavaScript runs on the server and handles many requests.', `node src/server.js`],
  ['MongoDB', 'Database', 'Documents are queried and returned as JSON.', `Project.find({ published: true })`],
];
const flow = [
  [GitBranch, 'Branch', 'git switch -c feature/login', 'Each feature starts on its own branch.'],
  [GitCommitHorizontal, 'Commit', 'git commit -m "Add login form"', 'Small commits record what changed and why.'],
  [GitPullRequest, 'Pull request', 'git push -u origin feature/login', 'Push to GitHub and open a pull request for review.'],
  [GitMerge, 'Merge', 'git switch main && git pull', 'After the merge on GitHub, update your local main.'],
];
const tools = ['Git', 'GitHub', 'MongoDB', 'Express', 'React', 'Node.js', 'Java'];

export default function Home() {
  const [layer, setLayer] = useState(0), [step, setStep] = useState(0);
  const projects = useApi('/projects', { featured: true });
  const faqs = useApi('/faqs').data, quotes = useApi('/testimonials').data;
  return (<>
    <section className="wrap pt-20 pb-12 text-center">
      <h1 className="mx-auto max-w-4xl text-5xl font-bold md:text-7xl">Ideas Into Intelligence. Technology Into Reality.</h1>
      <p className="mx-auto my-6 max-w-xl text-lg">Don’t just get a project: build it one to one with a mentor, in the language you choose.</p>
      <div className="flex flex-wrap justify-center gap-3"><Link className="btn" to="/projects">Explore Projects</Link><Link className="ghost" to="/request">Request a Custom Project</Link></div>
    </section>
    <section className="wrap grid gap-5 pb-10 lg:grid-cols-[1.6fr_1fr]">
      <Editor />
      <Window name="source control">
        <ol className="p-5">{flow.map(([Icon, name, cmd], i) => <li key={name}>
          <button aria-pressed={i === step} onClick={() => setStep(i)} className="flex w-full gap-4 text-left">
            <span className="flex flex-col items-center"><Icon className={i <= step ? 'text-cyan' : ''} />{i < 3 && <i className={`my-1 h-10 w-0.5 ${i < step ? 'bg-cyan' : 'bg-line'}`} />}</span>
            <span><b className={`font-display text-lg ${i === step ? 'text-white' : ''}`}>{name}</b><code className="block font-mono text-xs">{cmd}</code></span></button></li>)}</ol>
        <p className="border-t border-line p-5 text-white">{flow[step][3]}</p>
      </Window>
    </section>
    <ul className="wrap flex flex-wrap justify-center gap-3 pb-20">{tools.map((t) => <li key={t} className="rounded-lg border border-line bg-panel px-5 py-3 font-mono text-white">{t}</li>)}</ul>

    <section className="section"><h2>Follow one request through MERN</h2>
      <div className="grid gap-3 md:grid-cols-4">{stack.map(([name, role], i) =>
        <button key={name} aria-pressed={i === layer} onClick={() => setLayer(i)} className={`rounded-xl border-t-4 bg-panel p-5 text-left ${i === layer ? 'border-cyan' : 'border-line'}`}>
          <span className="block font-display text-2xl text-white">{name}</span>{role}</button>)}</div>
      <div className="mt-4 rounded-xl border border-line bg-ink p-6"><p className="mb-3 text-lg text-white">{stack[layer][2]}</p><code className="font-mono text-cyan">{stack[layer][3]}</code></div>
    </section>

    <section className="section grid items-center gap-8 md:grid-cols-2">
      <div><h2>Software, down to the silicon</h2><p className="mb-6">Understand what your code runs on, then build the software on top of it.</p><Link className="ghost" to="/services">See our services</Link></div>
      <div className="h-80">{webgl && <Suspense fallback={null}><Chip color="#22D3EE" /></Suspense>}</div>
    </section>

    {projects.data?.items.length > 0 && <section className="section"><h2>Featured projects</h2><Grid items={projects.data.items.slice(0, 3)} /></section>}
    {quotes?.length > 0 && <section className="section"><h2>What people say</h2><div className="grid gap-8 md:grid-cols-2">{quotes.map((q) =>
      <blockquote key={q._id}><p className="text-2xl text-white">“{q.quote}”</p><footer className="mt-3">{q.name}, {q.role}</footer></blockquote>)}</div></section>}
    {faqs?.length > 0 && <section className="section"><h2>Questions</h2>{faqs.map((f) =>
      <details key={f._id} className="border-b border-line py-5"><summary className="cursor-pointer text-white">{f.question}</summary><p className="mt-2">{f.answer}</p></details>)}</section>}
    <section className="section text-center"><h2>Ready to start your repository?</h2><Link className="btn" to="/request">Request a custom project</Link></section>
  </>);
}
