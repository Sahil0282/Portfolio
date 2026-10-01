/**
 * Everything about Sahil that isn't a project. Edit freely — every page reads
 * from here. Projects live in src/content/projects/*.md.
 *
 * Sources: the July-2026 résumé (Sahil_Dhawane_8380837674.pdf), the previous
 * site, and Sahil's public GitHub repos. Nothing here is invented; lines
 * written in Sahil's first-person "voice" are listed in README → Voice lines.
 */

export const profile = {
  name: 'Sahil Dhawane',
  fullName: 'Sahil Arun Dhawane',
  role: 'Full-stack developer',
  city: 'Pune',
  country: 'India',
  timeZone: 'Asia/Kolkata',
  timeZoneLabel: 'IST',
  email: 'sahildhawane28@gmail.com',
  resume: '/Sahil-Dhawane-Resume.pdf',
  availability: 'Open to software engineering internships and entry-level roles',
  availabilityShort: 'Open to SWE internships & entry-level roles',
  now: {
    role: 'Full-stack developer intern',
    org: 'Kadlag Investment',
    since: 'Jul 2026',
  },
  education: {
    short: 'B.Tech, VIT Pune — graduating May 2027',
  },
  links: [
    { label: 'GitHub', href: 'https://github.com/Sahil0282', handle: 'Sahil0282' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/sahildhawane', handle: 'sahildhawane' },
    { label: 'LeetCode', href: 'https://leetcode.com/u/SahilD28/', handle: 'SahilD28' },
  ],
  /** Used for <meta name="description"> and social previews. */
  description:
    'Sahil Dhawane is a full-stack developer in Pune who builds web apps and AI tools end to end — ' +
    'React, Node.js, Python/FastAPI and retrieval systems. Open to SWE internships and entry-level roles.',
} as const;

/** Home hero. The headline is typeset from real glyph outlines at build time
    (src/lib/headline.ts) — keep it short. `italic` marks the emphasized word. */
export const hero = {
  eyebrow: ['Sahil Dhawane', 'Full-stack developer', 'Pune, India'],
  headline: [
    { text: 'I build tools that make', break: true },
    { text: 'opaque systems' },
    { text: 'legible.', italic: true },
  ],
  /** The word the lens parks on after its intro sweep. */
  lensWord: 'opaque',
  /** Strings, emphasized numbers ({ strong }) and project mentions
      ({ project: slug }), which render as links to the case study in that
      project's colour, so the work is named in the first screen. */
  lede: [
    { project: 'repoexplorer' },
    ', a RAG assistant that explains any public GitHub repo. ',
    { project: 'layerforge' },
    ', a CLI that shows exactly where a Docker image’s bytes go. The ML engine behind ',
    { project: 'roadrakshak' },
    ' scored ',
    { strong: '16,312' },
    ' highway segments. I work end to end, from the retrieval pipeline to the last pixel.',
  ] as (string | { strong: string } | { project: string })[],
};

export type ExperienceItem = {
  role: string;
  org: string;
  href?: string;
  where: string;
  start: string; // display form, e.g. "Jul 2026"
  end: string; // "Present" or display form
  summary: string;
  proof?: { label: string; href: string };
};

export const experience: ExperienceItem[] = [
  {
    role: 'Full-stack developer intern',
    org: 'Kadlag Investment',
    where: 'Sangamner, India',
    start: 'Jul 2026',
    end: 'Present',
    summary:
      'I develop and extend the Back Office Client Management System, the production application the business runs its day-to-day client operations on, and build internal web apps and the company website alongside the in-house team.',
  },
  {
    role: 'Web development intern',
    org: 'NP IT Solutions',
    where: 'Web designing & development',
    start: 'Jun 2023',
    end: 'Jul 2023',
    summary:
      'Seven weeks building responsive, cross-browser websites in HTML, CSS and JavaScript. I finished with the Best Performer Award for the cohort.',
    proof: {
      label: 'Certificate',
      href: 'https://drive.google.com/file/d/1Pj8MgL_YLJMxdyaQbKfr3dFufqGqgNpN/view?usp=sharing',
    },
  },
];

export type EducationItem = {
  degree: string;
  school: string;
  where: string;
  when: string;
  score: string;
  detail?: string;
};

export const education: EducationItem[] = [
  {
    degree: 'B.Tech, Electronics & Telecommunication',
    school: 'Vishwakarma Institute of Technology',
    where: 'Pune',
    when: 'Expected May 2027',
    score: 'CGPA 8.89 / 10',
    detail: 'Coursework: data structures & algorithms, OOP, DBMS, operating systems, computer networks.',
  },
  {
    degree: 'Diploma in Computer Technology',
    school: 'Amrutvahini Polytechnic',
    where: 'Sangamner',
    when: '2024',
    score: '91.49%',
  },
];

/**
 * The stack, organised the way a request travels. `projects` lists which
 * case studies (by slug) used the tool — the home page lights them up on hover.
 * Tools without projects come from the résumé's skills section.
 */
export type StackLayer = {
  id: string;
  label: string;
  note: string;
  tools: { name: string; projects?: string[] }[];
};

export const stack: StackLayer[] = [
  {
    id: 'interface',
    label: 'Interface',
    note: 'What people touch',
    tools: [
      { name: 'React', projects: ['repoexplorer', 'roadrakshak'] },
      { name: 'Tailwind CSS', projects: ['repoexplorer', 'roadrakshak'] },
      { name: 'Vite', projects: ['repoexplorer', 'roadrakshak'] },
      { name: 'Leaflet', projects: ['roadrakshak'] },
      { name: 'React Flow', projects: ['repoexplorer'] },
    ],
  },
  {
    id: 'services',
    label: 'Services',
    note: 'APIs & the logic behind them',
    tools: [
      { name: 'Node.js', projects: ['repoexplorer', 'layerforge'] },
      { name: 'Express', projects: ['repoexplorer', 'roadrakshak'] },
      { name: 'FastAPI', projects: ['repoexplorer', 'roadrakshak'] },
      { name: 'REST APIs', projects: ['repoexplorer', 'roadrakshak'] },
      { name: 'Commander (CLI)', projects: ['layerforge'] },
    ],
  },
  {
    id: 'data',
    label: 'Data',
    note: 'Where it lives',
    tools: [
      { name: 'ChromaDB', projects: ['repoexplorer'] },
      { name: 'MongoDB' },
      { name: 'MySQL' },
    ],
  },
  {
    id: 'intelligence',
    label: 'Intelligence',
    note: 'Retrieval & models',
    tools: [
      { name: 'RAG', projects: ['repoexplorer'] },
      { name: 'Hybrid search (BM25 + vectors)', projects: ['repoexplorer'] },
      { name: 'scikit-learn', projects: ['roadrakshak'] },
      { name: 'Gemini API', projects: ['repoexplorer', 'roadrakshak'] },
    ],
  },
  {
    id: 'delivery',
    label: 'Delivery',
    note: 'Shipping & proving it works',
    tools: [
      { name: 'Docker / OCI', projects: ['layerforge'] },
      { name: 'Vitest', projects: ['layerforge'] },
      { name: 'Zod', projects: ['layerforge'] },
      { name: 'Git' },
      { name: 'Linux' },
    ],
  },
  {
    id: 'languages',
    label: 'Languages',
    note: 'Day to day',
    tools: [
      { name: 'JavaScript', projects: ['repoexplorer', 'roadrakshak', 'layerforge'] },
      { name: 'Python', projects: ['repoexplorer', 'roadrakshak'] },
      { name: 'SQL' },
      { name: 'C++' },
      { name: 'C' },
    ],
  },
];

export const fundamentals = ['Data structures & algorithms', 'OOP', 'System design', 'DBMS'];

export type Award = {
  year: string;
  title: string;
  detail: string;
  org: string;
  kind: 'podium' | 'certificate';
  rank?: string; // e.g. "2nd"
  href: string;
};

export const awards: Award[] = [
  {
    year: '2025',
    kind: 'podium',
    rank: '3rd',
    title: 'Impetus & Concepts ’25',
    detail: 'Machine Learning Competition — 2nd runner-up',
    org: 'PICT, Pune',
    href: 'https://drive.google.com/file/d/1zy7BjGVv65gShXb70jcNJrTJOOPq7D7A/view?usp=sharing',
  },
  {
    year: '2024',
    kind: 'podium',
    rank: '2nd',
    title: 'Ignited Innovators of India (i2i)',
    detail: 'Entrepreneurship — runner-up',
    org: 'COEP, Pune',
    href: 'https://drive.google.com/file/d/1B85d8J9fSfAymtZOh_uYy3UzNieNuYcs/view?usp=sharing',
  },
  {
    year: '2026',
    kind: 'certificate',
    title: 'IBM Full Stack Software Developer',
    detail: 'Professional Certificate',
    org: 'IBM · Coursera',
    href: 'https://drive.google.com/file/d/1pkpOC__nmGYTB7NQTiyX_-jSm4NIstLz/view?usp=sharing',
  },
  {
    year: '2026',
    kind: 'certificate',
    title: 'Full Stack Web Development (0 to 1)',
    detail: 'Cohort course',
    org: '100xDevs · Harkirat Singh',
    href: 'https://drive.google.com/file/d/1NPI5Ng3WmDFZm5UZp_txQ0F88oPYMCJJ/view?usp=sharing',
  },
];

/** About page: how Sahil works. Each principle is backed by something real. */
export const principles = [
  {
    title: 'Measure it',
    body: 'RepoExplorer’s hybrid retrieval wasn’t a hunch. Twenty hand-written questions about expressjs/express showed Hit@5 climbing from 40% to 65% over pure vector search.',
    href: '/work/repoexplorer/',
  },
  {
    title: 'Show the receipts',
    body: 'Every RepoExplorer answer cites the files and functions it came from. Every LayerForge finding carries its measured saving, a concrete fix and a confidence level.',
    href: '/work/layerforge/',
  },
  {
    title: 'Keep the core pure',
    body: 'LayerForge’s 29 rules are synchronous and never touch I/O. That’s what made 245 unit tests at 84% line coverage practical.',
    href: '/work/layerforge/',
  },
  {
    title: 'Own the whole path',
    body: 'RepoExplorer alone spans a React front end, an Express backend and a FastAPI retrieval service. I’d rather understand every hop than hand one off.',
    href: '/work/repoexplorer/',
  },
];
