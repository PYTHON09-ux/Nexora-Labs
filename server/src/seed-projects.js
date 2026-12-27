import 'dotenv/config';
import mongoose from 'mongoose';
import { Project } from './models.js';

const M = 'MERN Stack', J = 'Java', P = 'Python', F = 'Full Stack', A = 'AI / ML', G = 'Generative AI';
const mern = 'React,Node.js,Express,MongoDB', spring = 'Java,Spring Boot,React,MySQL', py = 'Python,FastAPI,React,PostgreSQL';
// title, category, tech, level, summary, modules, AI module
const data = [
['AI Interview Coach', G, mern, 'Intermediate', 'Practise mock interviews and get feedback on every answer.', 'Profile:Pick a role and level|Interview room:Timed questions by text or voice|Progress:Scores across sessions', 'Asks follow-up questions and explains how to improve answers'],
['Smart Resume Analyzer', A, py, 'Beginner', 'See how well a resume matches a job description.', 'Upload:Read PDF resumes|Matching:Compare skills with the role|Report:Gaps and suggested edits', 'Ranks skill matches using text embeddings'],
['DevCollab Code Rooms', M, mern + ',Socket.io', 'Advanced', 'Code together in a shared editor with live chat.', 'Rooms:Invite teammates|Editor:Live shared cursors|History:Restore earlier versions', 'Explains selected code and suggests fixes'],
['Campus Placement Portal', J, spring, 'Intermediate', 'Connect students, recruiters and placement officers.', 'Students:Profiles and applications|Companies:Post jobs and shortlist|Admin:Drive schedules and reports', 'Recommends jobs that fit each student'],
['Expense Insight Tracker', M, mern, 'Beginner', 'Track spending, set budgets and spot patterns.', 'Entries:Add income and expenses|Budgets:Limits with warnings|Charts:Monthly trends', 'Sorts expenses into categories and forecasts next month'],
['Docs Q&A Assistant', G, py + ',pgvector', 'Advanced', 'Upload documents and ask questions with cited answers.', 'Library:Upload and organise files|Search:Find relevant passages|Chat:Answers with sources', 'Retrieval-augmented generation grounded in your files'],
['Online Exam Proctor', J, spring, 'Advanced', 'Run timed exams with consent-based integrity checks.', 'Question bank:Create and tag questions|Exam:Timer and autosave|Results:Scores and review', 'Flags unusual activity for a human to review'],
['Food Waste Connect', F, mern, 'Intermediate', 'Match surplus food from kitchens with nearby charities.', 'Listings:Post available food|Claims:Reserve and schedule pickup|Impact:Meals saved', 'Predicts surplus and suggests the best match'],
['Fake News Lens', A, py, 'Intermediate', 'Check articles for warning signs of misinformation.', 'Input:Paste text or a link|Analysis:Language and source signals|Report:Plain-language reasons', 'A text classifier with highlighted evidence'],
['Smart Library System', J, 'Java,Spring Boot,Thymeleaf,PostgreSQL', 'Beginner', 'Manage books, members, loans and fines.', 'Catalogue:Search and add books|Circulation:Issue and return|Accounts:Fines and reminders', 'Suggests books from borrowing history'],
['Habit and Wellness Hub', M, mern, 'Beginner', 'Build habits with streaks, reminders and charts.', 'Habits:Create daily goals|Check-ins:Streak tracking|Insights:Weekly review', 'Writes a weekly summary with realistic next steps'],
['E-Commerce with Smart Picks', F, mern + ',Stripe test mode', 'Intermediate', 'A full store with cart, orders and admin panel.', 'Store:Search and filters|Checkout:Cart and test payments|Admin:Stock and orders', 'Recommends related products'],
['Helpdesk Ticket Copilot', G, spring, 'Intermediate', 'Route and resolve support tickets faster.', 'Tickets:Create and track|Agents:Queues and deadlines|Knowledge:Help articles', 'Tags urgency and drafts replies for approval'],
['Meeting Notes Summarizer', G, py, 'Intermediate', 'Turn recordings into summaries and action items.', 'Upload:Audio files|Transcript:Searchable text|Actions:Owners and dates', 'Speech to text plus structured summaries'],
['Job Scam Detector', A, 'Python,Flask,SQLite', 'Beginner', 'Flag suspicious job and internship offers.', 'Submit:Paste an offer|Checks:Payment and contact red flags|History:Saved reports', 'Classifies risk and explains why'],
['Learning Path Builder', G, mern, 'Intermediate', 'Create a study roadmap for any tech goal.', 'Goals:Skills and time available|Roadmap:Weekly milestones|Quizzes:Check understanding', 'Generates and adapts the plan from quiz results'],
['Hospital Appointment System', J, spring, 'Intermediate', 'Book appointments and manage doctor schedules.', 'Patients:Book and reschedule|Doctors:Availability|Records:Visit notes with access control', 'Predicts likely no-shows to plan reminders'],
['Stock Sense Inventory', P, 'Python,Django,MySQL', 'Intermediate', 'Track stock across shops and avoid shortages.', 'Products:Barcodes and suppliers|Movement:Sales and purchases|Alerts:Low stock', 'Forecasts demand to suggest reorders'],
['Phishing URL Guard', A, py, 'Intermediate', 'Score links for phishing risk before opening them.', 'Scanner:Submit a link|Signals:Domain and URL features|Dashboard:Past scans', 'A trained model estimates risk'],
['Skill Swap Community', M, mern + ',Socket.io', 'Intermediate', 'Students teach one skill and learn another.', 'Profiles:Skills offered and wanted|Sessions:Book a slot|Chat:Live messages and ratings', 'Matches partners with complementary skills'],
];
const colors = { [M]: '#22C55E', [J]: '#F97316', [P]: '#FACC15', [F]: '#38BDF8', [A]: '#3D6BFF', [G]: '#A855F7' };

// A different interface sketch per project, drawn as SVG
function cover(title, color, i) {
  const bars = [0, 1, 2, 3, 4, 5].map((n) => { const h = 40 + ((i * 37 + n * 53) % 120); return `<rect x="${250 + n * 48}" y="${290 - h}" width="30" height="${h}" rx="6" fill="${color}"/>`; }).join('');
  const nodes = [0, 1, 2, 3, 4].map((n) => { const x = 280 + ((i * 71 + n * 97) % 250), y = 110 + ((i * 43 + n * 61) % 170); return `<path d="M400 200L${x} ${y}" stroke="${color}" stroke-width="3"/><circle cx="${x}" cy="${y}" r="16" fill="${color}"/>`; }).join('') + '<circle cx="400" cy="200" r="30" fill="#fff"/>';
  const chat = [0, 1, 2].map((n) => `<rect x="${n % 2 ? 330 : 240}" y="${105 + n * 65}" width="${190 + ((i * 29 + n * 41) % 70)}" height="46" rx="23" fill="${n % 2 ? color : '#334155'}"/>`).join('');
  const code = [0, 1, 2, 3, 4, 5, 6].map((n) => `<rect x="${245 + (n % 3) * 28}" y="${105 + n * 27}" width="${90 + ((i * 31 + n * 67) % 170)}" height="11" rx="5" fill="${n % 2 ? color : '#64748B'}"/>`).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360"><rect width="640" height="360" fill="#0D1326"/><circle cx="${80 + (i * 90) % 500}" cy="0" r="260" fill="${color}" opacity=".18"/><rect x="220" y="60" width="380" height="260" rx="16" fill="#111A30" stroke="#334155"/><circle cx="245" cy="80" r="6" fill="${color}"/>${[bars, nodes, chat, code][i % 4]}<g fill="#fff" font-family="sans-serif" font-weight="700" font-size="30">${title.split(' ').map((w, n) => `<text x="28" y="${130 + n * 38}">${w.replace('&', '&amp;')}</text>`).join('')}</g></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
const split = (s) => s.split('|').map((x) => { const [name, detail] = x.split(':'); return { name, detail }; });

await mongoose.connect(process.env.MONGODB_URI);
let added = 0;
for (const [i, [title, category, tech, difficulty, summary, mods, ai]] of data.entries()) {
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const technologies = tech.split(',');
  const modules = [...split(mods), { name: 'AI integration', detail: ai }];
  const result = await Project.updateOne({ slug }, { $setOnInsert: {
    slug, title, category, technologies, difficulty, summary, modules,
    languages: technologies.filter((t) => ['Java', 'Python'].includes(t)).concat(tech.includes('Node.js') ? ['JavaScript'] : []),
    overview: `${summary} You build it module by module with a mentor, so you understand how each part works.`,
    features: [...modules.slice(0, 3).map((m) => m.detail), 'Secure sign-in with user roles', 'Works on phone and desktop'],
    outcomes: ['Design the database and APIs', 'Connect an AI feature and test its results', 'Explain and deploy your own project'],
    deliverables: ['Source code', 'Setup guide and documentation', 'One-to-one walkthrough'],
    projectType: 'Guided build', price: null, hasDocs: true, published: true, featured: i < 3,
    thumbnail: { url: cover(title, colors[category], i) },
  } }, { upsert: true });
  added += result.upsertedCount;
}
console.log(`${added} projects added, ${data.length - added} already there`);
await mongoose.disconnect();
