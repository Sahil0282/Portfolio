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
    (src/lib/headline.ts), so keep it short. */
export const hero = {
  headline: [
    { text: 'I build tools that make', break: true },
    { text: 'opaque systems legible.' },
  ],
  lede: 'Full-stack developer in Pune. I build web apps and AI tools, from the database to the last pixel.',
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
 * The skills on the home page (components/Drum.astro).
 *
 * TO ADD ONE: add a line under its group. That is all; the drum makes room.
 *
 *   { name: 'Redis', uses: { repoexplorer: 'What it did there.' } },
 *   { name: 'Redis' },
 *
 *   { name: 'Codex', daily: 'What I use it for.' },
 *
 * With `uses` it gets a slat on the drum, in that project's colour (the key is
 * the name of the project's file). Keep every line to something the code can
 * back up. Without it, it joins the "Also" line in the list beside the drum,
 * and moves onto the drum the day a project uses it. A new group is a new
 * `{ label, tools }`. `daily` is for a tool of the trade rather than a part of
 * one project: it gets a slat too, in a plain colour.
 */
export type Tool = {
  name: string;
  uses?: Record<string, string>;
  daily?: string;
};
export type StackLayer = { label: string; tools: Tool[] };

export const stack: StackLayer[] = [
  {
    label: 'Interface',
    tools: [
      {
        name: 'React',
        uses: {
          repoexplorer: 'The conversation, the code view and the flow drawing.',
          roadrakshak: 'The team’s map, registry and report screens.',
        },
      },
      {
        name: 'Tailwind CSS',
        uses: { repoexplorer: 'Styles every screen.', roadrakshak: 'Styles the team’s app.' },
      },
      {
        name: 'Vite',
        uses: { repoexplorer: 'Runs and builds the site.', roadrakshak: 'Runs and builds the team’s app.' },
      },
      { name: 'React Flow', uses: { repoexplorer: 'Lays an answer out as a flow, one box per step.' } },
      { name: 'Leaflet', uses: { roadrakshak: 'Draws 16,312 road segments on one map.' } },
      { name: 'Flutter', uses: { natter: 'One codebase for the web and Android.' } },
    ],
  },
  {
    label: 'Server',
    tools: [
      {
        name: 'Node.js',
        uses: {
          repoexplorer: 'Copies a repo, reads its code and streams the answer back.',
          layerforge: 'Reads image archives as they stream in, without unpacking them to disk.',
        },
      },
      {
        name: 'Express',
        uses: {
          repoexplorer: 'Joins the site, the code reader and the search service.',
          roadrakshak: 'The team’s API: complaints, photo checks and reports.',
        },
      },
      {
        name: 'FastAPI',
        uses: {
          repoexplorer: 'Serves the search: index a repo, then find the right code.',
          roadrakshak: 'Serves the scores from my engine.',
        },
      },
      {
        name: 'REST APIs',
        uses: {
          repoexplorer: 'How its three services talk to each other.',
          roadrakshak: 'How the app reaches complaints, photo checks and reports.',
        },
      },
      { name: 'Commander', uses: { layerforge: 'Reads the command you type and its options.' } },
    ],
  },
  {
    label: 'AI and search',
    tools: [
      {
        name: 'Gemini API',
        uses: {
          repoexplorer: 'Writes the answer from the code it is given, citing lines as it goes.',
          roadrakshak: 'Boxes the damage in a photo, and writes the text of a report.',
        },
      },
      {
        name: 'Hybrid search',
        uses: { repoexplorer: 'Merges keyword and meaning rankings. 23 of 30 questions right, against 10 for keywords alone.' },
      },
      { name: 'RAG', uses: { repoexplorer: 'Finds the right code first, then lets the AI answer from that alone.' } },
      { name: 'scikit-learn', uses: { roadrakshak: 'Trains the RandomForest that makes up 30% of each road’s score.' } },
      { name: 'ChromaDB', uses: { repoexplorer: 'Keeps a vector for every piece of code, so search works by meaning.' } },
    ],
  },
  {
    label: 'Agentic tools',
    tools: [
      { name: 'Claude Code', daily: 'Plans, writes and tests code with me, across a whole project.' },
      { name: 'Codex', daily: 'A second opinion, before I ship something another agent helped with.' },
      { name: 'MCP', daily: 'Connects those agents to the tools I use: Vercel, Render, Figma and a real browser.' },
      { name: 'Agent skills', daily: 'Written instructions that teach an agent one job, such as a design review.' },
    ],
  },
  {
    label: 'Languages',
    tools: [
      {
        name: 'JavaScript',
        uses: {
          repoexplorer: 'The site and the backend that reads the code.',
          roadrakshak: 'The team’s app and its API.',
          layerforge: 'All of it, with no build step.',
        },
      },
      {
        name: 'Python',
        uses: {
          repoexplorer: 'The search service and the test that scores it.',
          roadrakshak: 'The scoring engine.',
        },
      },
      { name: 'C++' },
      { name: 'SQL' },
      { name: 'C' },
    ],
  },
  {
    label: 'Data',
    tools: [
      { name: 'MongoDB' },
      { name: 'MySQL' },
    ],
  },
  {
    label: 'Tools',
    tools: [
      { name: 'Docker', uses: { layerforge: 'The thing it takes apart: every layer of an image, byte by byte.' } },
      { name: 'Vitest', uses: { layerforge: '245 unit tests, covering 84% of its lines.' } },
      { name: 'Zod', uses: { layerforge: 'Checks every JSON report against a schema before it goes out.' } },
      { name: 'Git', uses: { repoexplorer: 'Follows one function back through the commits that changed it.' } },
      { name: 'Linux' },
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
    body: 'RepoExplorer’s search wasn’t a hunch. On two repos it was never tuned on, it puts the right code in the top five for 23 of 30 questions. Keyword search alone manages 10.',
    href: '/work/repoexplorer/',
  },
  {
    title: 'Show the receipts',
    body: 'RepoExplorer’s answers point to the exact lines they came from. Every LayerForge finding carries its measured saving, a concrete fix and a confidence level.',
    href: '/work/layerforge/',
  },
  {
    title: 'Keep the core pure',
    body: 'LayerForge’s 29 rules are synchronous and never touch I/O. That’s what made 245 unit tests at 84% line coverage practical.',
    href: '/work/layerforge/',
  },
  {
    title: 'Own the whole path',
    body: 'RepoExplorer alone spans a React front end, an Express backend and a FastAPI search service. I’d rather understand every hop than hand one off.',
    href: '/work/repoexplorer/',
  },
];
