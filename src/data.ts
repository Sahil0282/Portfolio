/**
 * Single source of truth for site content.
 *
 * SCALABILITY CONTRACT: `projects` drives the whole Surveyed Work section.
 * Adding a project = appending one object here. Nothing else changes — the
 * island art, rail entry, numbering, legs and section count all derive from
 * this array. The section handles 3 or 12 entries.
 *
 * TODO tokens: values that must not be invented are the literal string
 * `TODO(...)`. The <Todo> component renders them as a visible placeholder.
 * Replace a TODO with a real value only — never a guess.
 */

import type { ImageMetadata } from 'astro';

// Real project screenshots (astro:assets processes these into AVIF/WebP).
import reLanding from './assets/projects/repoexplorer-06-landing.png';
import reAnswer from './assets/projects/repoexplorer-02-answer.png';
import reExec from './assets/projects/repoexplorer-03-executionmap.png';
import reGit from './assets/projects/repoexplorer-05-gitevolution.png';
import rrLanding from './assets/projects/roadrakshak-06-landingpage.png';
import rrRegistry from './assets/projects/roadrakshak-02-roadregistry.png';
import rrMap from './assets/projects/roadrakshak-01-map.png';
import rrReport from './assets/projects/roadrakshak-04-report.png';

export const TODO = (what: string) => `TODO(${what})` as const;
export const isTodo = (v: string): boolean => v.startsWith('TODO(');
export const todoText = (v: string): string => v.slice(5, -1);

// Web3Forms access key for the contact form. Placeholder — Sahil pastes the
// real key from web3forms.com; submissions email sahildhawane28@gmail.com.
export const WEB3FORMS_ACCESS_KEY = 'WEB3FORMS_ACCESS_KEY';

// ── Identity ───────────────────────────────────────────────────────────────
export const site = {
  name: 'Sahil Arun Dhawane',
  shortName: 'Sahil Dhawane',
  role: 'Full-stack developer — backend, systems, applied AI',
  location: 'Pune, India',
  coords: '18.5204° N, 73.8567° E',
  email: 'sahildhawane28@gmail.com',
  github: 'https://github.com/Sahil0282',
  linkedin: 'https://www.linkedin.com/in/sahildhawane',
  resume: 'https://drive.google.com/file/d/1K57xGh9YoCNjUDLg1MbmMEJnKQeUM_K0/view?usp=sharing',
  seeking: 'Software engineering internship / entry-level',
  status: 'B.Tech, Electronics & Telecommunication, VIT Pune — class of 2027',
};

// ── Hero — about Sahil, not the projects. No prose: mono facts. ────────────
export const hero = {
  eyebrow: 'PUNE, INDIA · IST (UTC+5:30)',
  name: 'Sahil Dhawane',
  line: 'I build tools that make opaque systems legible.',
  facts: [
    { k: 'FOCUS', v: 'Backend · systems · applied retrieval' },
    { k: 'STACK', v: 'Python · FastAPI · React' },
    { k: 'STATUS', v: '3rd-year B.Tech, VIT Pune · open to SWE internships' },
  ],
};

// ── Hero chart furniture — the opening sheet's margin apparatus: a title
//    cartouche (bottom-right) and a scale bar (bottom-left). Place + surveyor
//    are derived from `site` in the component; only the chart-specific strings
//    live here. "THE APPROACHES" / "SOUNDINGS IN METRES" are chart vocabulary. ─
export const chart = {
  no: '001',
  surveyed: '2026',
  note: 'SOUNDINGS IN METRES',
  scale: '1:50 000',
};

// ── Projects ───────────────────────────────────────────────────────────────
export type ProjectImage = {
  label: string; // short caption of the one screen this shows
  alt: string; // real alt text describing the view
  src: ImageMetadata | null; // null → placeholder frame; else astro:assets image
};

export type Project = {
  id: string; // stable slug; also seeds the island art
  title: string;
  year: string;
  stack: string[];
  description: string; // ONE crisp line of context — the artifact does the talking
  role: string; // my-role line (TODO token where unconfirmed)
  metric: { label: string; value: string; note: string }; // headline measurement
  links: { label: string; href: string }[];
  images: ProjectImage[]; // empty → no gallery
  /** A small styled artifact that SHOWS the tool instead of describing it.
      Mono panel, terminal treatment. Line markup: `$ ` prompt, `> ` query,
      ●/○ severity dots, and {{text}} for a phosphor key value. */
  artifact?: { title: string; aria: string; lines: string };
};

// LayerForge terminal transcript — real text, rendered as HTML, never a screenshot.
const layerForgeTranscript = String.raw`$ layerforge analyze python-app:latest

ANALYZING  12 layers · 1.15 GB · linux/amd64

● L03  apt cache not cleaned          640 MB  HIGH
● L05  build toolchain in final image 310 MB  HIGH
● L07  pip cache retained              84 MB  MED
○ L09  secret in ENV                    —     CRIT

HEALTH  58/F   security 24 · efficiency 93 · size 68
POTENTIAL  {{1.15 GB → 913 MB}} across 24 rules

⏱ 7.4s   188 MB RSS   24 rules   177 tests   88% coverage`;

export const projects: Project[] = [
  {
    id: 'layerforge',
    title: 'LayerForge',
    year: '2026',
    stack: ['Node', 'Docker', 'OCI', 'CLI'],
    description:
      "A Docker image analyzer that answers the question the ecosystem doesn't " +
      'own: why is my image this size, what risks does it carry, and exactly ' +
      'what do I change — with bytes saved per fix. Streams docker save ' +
      'archives (legacy + OCI, gzip/zstd, multi-platform, hardlinks), does ' +
      'byte-exact whiteout accounting, and runs 24 deterministic rules that ' +
      'each ship a measured saving and a concrete fix. Verified against a ' +
      'real 1.15 GB image, Alpine, scratch, multi-stage, and corrupt archives.',
    role: 'Personal project — designed and built end to end.',
    metric: { label: 'IMAGE', value: '1.15 GB → 913 MB', note: '24 RULES · SAVINGS PER FIX' },
    links: [
      // Not yet pushed. Real URL when published: https://github.com/sahildhawane/layerforge
      { label: 'SOURCE', href: TODO('repo publish pending') },
    ],
    images: [], // CLI tool: no UI, no live demo — the transcript is the visual
    artifact: {
      title: 'TRANSCRIPT · THE TOOL IS A CLI',
      aria:
        'Example LayerForge run: analyzing a 1.15 GB python-app image across ' +
        '12 layers, flagging an uncleaned apt cache (640 MB), build toolchain ' +
        'in the final image (310 MB), retained pip cache (84 MB) and a secret ' +
        'in ENV; health 58 out of 100, grade F; 1.15 GB reduced to 913 MB ' +
        'across 24 rules; completed in 7.4 seconds using 188 MB RSS with 177 ' +
        'tests at 88% coverage.',
      lines: layerForgeTranscript,
    },
  },
  {
    id: 'repoexplorer',
    title: 'RepoExplorer',
    year: '2025',
    stack: ['React', 'FastAPI', 'ChromaDB', 'Gemini'],
    description:
      'Paste a public GitHub URL and ask plain-English questions about the ' +
      'codebase — answered with cited files and functions and an ' +
      'auto-generated execution-flow diagram, over a hybrid BM25 + vector RAG ' +
      'pipeline on AST-extracted functions with Gemini 2.5 Flash.',
    role: 'Personal project — sole design and build.',
    metric: {
      label: 'RETRIEVAL',
      value: '+25 pts Hit@5 vs pure vector',
      note: 'HYBRID BM25+VECTOR · 65% VS 40%\n20-QUESTION EVAL',
    },
    // Not deployed — no LIVE link (never fake one).
    links: [{ label: 'SOURCE', href: 'https://github.com/Sahil0282/repo-explorer' }],
    images: [
      { label: 'Landing', alt: 'RepoExplorer landing screen where you paste a public GitHub repository URL', src: reLanding },
      { label: 'Answer', alt: 'RepoExplorer answer with cited files and functions', src: reAnswer },
      { label: 'Execution map', alt: 'RepoExplorer auto-generated execution-flow diagram of the codebase', src: reExec },
      { label: 'Git evolution', alt: 'RepoExplorer git-evolution view of how the codebase changed over time', src: reGit },
    ],
  },
  {
    id: 'roadrakshak',
    title: 'RoadRakshak',
    year: '2026',
    stack: ['FastAPI', 'scikit-learn', 'React', 'Leaflet', 'Gemini'],
    description:
      'A road-condition platform for Indian national highways that maps, ' +
      'ML-scores, and tracks the repair lifecycle of road segments, with ' +
      'AI-verified citizen photo/voice complaints.',
    // Team hackathon project — a teammate's portfolio features the same work.
    // This ROLE line distinguishes Sahil's contribution. NEVER remove it.
    role:
      'Built the ML road-health scoring engine — a RandomForest model ' +
      "(R²=0.9988) producing a 0–100 'Road-CIBIL' score across 16,312 " +
      'segments — plus the Gemini photo-detection overlay and the ' +
      'AI-generated governance-report PDF pipeline.',
    metric: {
      label: 'ROAD HEALTH',
      value: 'R²=0.9988',
      note: '16,312 SEGMENTS SCORED 0–100',
    },
    // Local-only — no LIVE link. Source is the team repo for now; swap to
    // Sahil's fork later.
    links: [{ label: 'SOURCE', href: 'https://github.com/VedantChandore/RoadRakshak' }],
    images: [
      { label: 'Landing', alt: 'RoadRakshak landing page introducing the road-condition platform', src: rrLanding },
      { label: 'Road registry', alt: 'RoadRakshak road-segment registry listing tracked segments', src: rrRegistry },
      { label: 'Health map', alt: 'RoadRakshak map scoring road-segment health across national highways', src: rrMap },
      { label: 'Governance report', alt: 'RoadRakshak AI-generated governance report PDF', src: rrReport },
    ],
  },
];

// ── Skills — three domains for the constellation controls. Frontend is
//    folded into BACKEND & WEB; ChromaDB moved to DATA & INFRA (it's a DB). ──
export const skills: { id: string; label: string; items: string[] }[] = [
  { id: 'lang', label: 'LANGUAGES', items: ['Python', 'JavaScript', 'C++', 'Java', 'Dart', 'SQL'] },
  { id: 'web', label: 'BACKEND & WEB', items: ['FastAPI', 'Node.js', 'Express', 'REST', 'React', 'Tailwind', 'Flutter'] },
  { id: 'infra', label: 'DATA & INFRA', items: ['MongoDB', 'MySQL', 'Firebase', 'ChromaDB', 'Docker', 'Git'] },
];

// ── Recognition — kept from the previous iteration; real achievements ──────
export const recognition: { year: string; title: string; org: string; todo?: string }[] = [
  { year: '2025', title: '2nd Runner-up — Impetus Hackathon', org: 'PICT', todo: TODO('out of N teams') },
  { year: '2023', title: '2nd Place — I2I Competition', org: 'COEP' },
  { year: '2023', title: 'Full Stack Developer Professional Certificate', org: 'IBM' },
];
