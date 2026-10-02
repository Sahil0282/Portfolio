# Morning report — overnight run, 2 October 2026

*Kept up to date during the night. The latest version is always on branch
`overnight-improvements`. Detailed per-cycle notes are in `OVERNIGHT_LOG.md`;
sources are in `RESEARCH_NOTES.md`.*

**Last updated:** 07:46 IST, after cycle 11.

## 1. Backups, and how to restore

- **Folder backup:** `~/Desktop/portfolio-backup-20261002-0238/`. A full copy
  from before any overnight change, including `.git` and excluding
  `node_modules/`, `dist/`, `.astro/`; 248/248 files verified.
- **Branch `visual-refinement`** (commit `d500267`): the redesign plus the
  visual refinement pass, exactly as it was when you went to sleep.
- **Branch `overnight-improvements`:** tonight's work, one commit per cycle,
  on top of `d500267`.
- Nothing was pushed anywhere. `main` is untouched.

**To restore:**
- To go back to the state before tonight: `git checkout visual-refinement`.
- To discard tonight's work on any branch: `git reset --hard d500267`.
- To undo a single cycle: `git revert <commit>` (every cycle is its own
  commit; see `git log --oneline`).
- From the folder backup: copy it back, then run `npm install`.

## 2. Most valuable research insights

- **Recruiters decide in seconds.** Top projects should be named, visible and
  clickable without scrolling, and the résumé and contact should be within
  reach. ([hakia](https://hakia.com/skills/building-portfolio/),
  [DEV checklist](https://dev.to/_d7eb1c1703182e3ce1782/developer-portfolio-checklist-20-things-hiring-managers-look-for-388p))
- **Usability is 30% of an Awwwards score.** Craft must never get in the way
  of reading. ([Awwwards evaluation](https://www.awwwards.com/about-evaluation/))
- **Motion: restraint, timing and easing separate premium from gimmicky.**
  Frequent interactions should be instant, novelty saved for rare moments,
  and everything interruptible.
  ([Emil Kowalski](https://emilkowal.ski/ui/great-animations),
  [Rauno Freiberg](https://rauno.me/craft/interaction-design),
  [NN/g](https://www.nngroup.com/articles/animation-duration/))
- **Focus indicators:** at least a 2 px perimeter and 3:1 against every
  adjacent colour, never hidden under a sticky header.
  ([Sara Soueidan](https://www.sarasoueidan.com/blog/focus-indicators/),
  [WCAG 2.4.11](https://www.allaccessible.org/blog/wcag-2411-focus-not-obscured-minimum-implementation-guide))
- **Case studies:** recruiters scan for impact, so lead with role, goal and
  outcome, and keep 300–600 useful words.
  ([DEV](https://dev.to/brianyoung/how-to-write-developer-project-case-studies-recruiters-can-actually-understand-4oe4),
  [uxfol.io](https://blog.uxfol.io/ux-case-study-structure/))
- **Forced colours / Windows High Contrast:** fills, box-shadows and
  background images disappear, so state has to come from system colours,
  borders and outlines.
  ([Microsoft Edge](https://blogs.windows.com/msedgedev/2020/09/17/styling-for-windows-high-contrast-with-new-standards-for-forced-colors/),
  [Sarah Higley](https://sarahmhigley.com/writing/whcm-quick-tips/))
- **Mobile is where most first views happen (≈ 68%).** Tap targets of 44–48 px
  for primary actions, and check broken layouts at real phone widths.
  ([Sites Placed](https://sitesplaced.com/blog/best-portfolio-website-for-software-engineers))
- **Resilience is part of craft.** JavaScript *fails* (flaky networks,
  blockers, CDNs) far more often than it's turned off. The GDS figures
  quoted in these write-ups are about 1.1% failing against 0.2% disabled.
  So the baseline must be real links and forms.
  ([Everyone has JavaScript, right?](https://www.kryogenix.org/code/browser/everyonehasjs.html))
  Excess preloads hurt most on slow networks
  ([web.dev](https://web.dev/articles/preload-critical-assets)). Print drops
  backgrounds, so text must work on white
  ([print CSS guide](https://flaviocopes.com/css-printing/)).

## 3. Changes, by area

**First screen and navigation**
- The hero names and links RepoExplorer, LayerForge and RoadRakshak, each
  underlined in its project colour (cycle 1). Recruiters see the work by name
  in the first screen, and the colour system starts there.
- A résumé link in the desktop nav, so it's one click from every page
  (cycle 2).

**Case studies**
- Each overview now carries the project's headline number ("RepoExplorer, in
  one number: 40% → 65%") beside role, year, stack and links, so the outcome
  is visible without scrolling. The numbers band lower down carries the rest
  (cycle 4).
- Fix: metric arrows were always the site vermilion (a CSS specificity tie).
  They now take each project's colour everywhere (cycle 4).

**Mobile**
- The contact section's profile links are a 2×2 grid of 48 px buttons on
  phones instead of 22 px text links (cycle 3).
- Fix: the contact email broke mid-word ("…@gmail.c / om") at 1024 px. It is
  now sized to its column and stays on one line from 320 to 2560 px (cycle 6).

**Accessibility**
- Keyboard audit of every page type in both themes: logical order, visible
  rings on every surface, nothing hidden under the fixed nav. No change
  needed (cycle 3).
- Windows High Contrast (forced colours): selected topic chips, pressed
  stack-map projects, focused fields and the nav's current page now stay
  visible. They used to vanish (cycle 5).

**Performance**
- The display-italic font is preloaded only on pages whose first screen uses
  it. Home's first paint on slow 3G went from 3.7 s to 2.8 s (cycle 7).

**First screen, refined**
- The hero masthead no longer repeats the nav's name and role. On desktop it
  is a dateline, "Pune, India" against the live local time (cycle 11).
- The 404 headline fills the phone width (≈ 47 → 60 px), so the joke lands at
  full scale (cycle 8).

**Resilience**
- **Printing works from any theme.** Before, a dark-theme visitor's printout
  had near-invisible text and a heading printed as clipped slivers (a
  minifier quirk). Print now uses paper colours, resets all reveal offsets,
  hides navigation and decoration, and keeps headings and figures whole
  (cycle 9).
- **Without JavaScript:** phones keep their navigation (it used to vanish
  behind a menu button that needs JS). Enlarge is a real link to the
  full-size image. Controls that can't work without JS (X-ray, theme, trace,
  Copy) and the live clocks are hidden instead of showing dead or placeholder
  states (cycles 10–11).

**Tests added** (53 now pass, up from 45): stack-map trace, decorative lenses
out of the accessibility tree, forced-colours selected states, the email
staying on one line, printing (headings visible, dark text, no chrome), and
no-JS (no dead controls, phone navigation, no placeholder clocks). Each new
regression test was verified to fail on the old build.

## 4. Tried and reverted (or rejected)

- **Compressing the project-block reveal (cycle 2).** A filmstrip showed the
  text readable by about 0.75–0.9 s, because expo easing front-loads the
  motion. Shortening it would have been different, not better.
- **Smaller glyph path data (cycle 7).** Rewriting the hero's SVG glyph paths
  as relative integers would save only 1.3 KB gzipped (about 3.5%). Not
  worth touching the pipeline that keeps the loupe aligned.
- **Inlining all CSS (cycle 7).** It would remove 4 requests but add about
  17 KB to every page's HTML, roughly a wash. Kept the cacheable stylesheets.

## 5. Before/after screenshots

In `screenshots/overnight/` (before on the left or top, after on the right or bottom):
- `01-hero-projects-named-1280.webp`, `01-hero-projects-named-375.webp`
- `02-nav-resume-link.webp`
- `03-contact-profile-buttons-mobile.webp`, `03-keyboard-focus-audit-light.webp`,
  `03-keyboard-focus-audit-dark.webp`
- `04-case-study-outcome-first-1440.webp`, `04-case-study-outcome-first-375-dark.webp`
- `05-forced-colors-selected-states.webp`
- `06-email-fits-1024.webp`
- `07-slow-3g-first-paint-before-after.webp` (frames every 400 ms)
- `08-404-headline-phones.webp`
- `09-print-dark-theme-before-after.webp` (real PDF page 1)
- `10-no-javascript-phone-nav.webp`
- `11-hero-dateline-masthead.webp` (4 widths × 2 themes)

## 6. Results (latest)

- Tests: **53 passed**, 3 skipped by design (Playwright + axe, desktop and mobile).
- `npm run contrast`: all pairs pass (text ≥ 4.5:1, meaningful graphics ≥ 3:1,
  both themes, all three project colours).
- Lighthouse (production build, after cycle 11; final numbers in the last
  update below):

| Page | Mobile | Desktop |
| --- | --- | --- |
| `/` | 99 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/work/` | 99 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/work/repoexplorer/` | 99 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/about/` | 99 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |

CLS 0 everywhere. (The 404 page can't be scored by Lighthouse because it
correctly returns HTTP 404.)

## 7. Watcher

**It never ran, and that cost most of the night.**
`scripts/overnight-watcher.sh` was written to your spec, but Claude Code's
safety classifier blocked running or testing it and said that decision is
yours (it starts unattended headless agents with broad permissions). I
didn't work around it; the script is in the repo, marked untested and not
executable.

What happened: this session worked from 02:37 to about 03:37 (cycles 1–6),
then stopped. With no watcher, nothing restarted it until you resumed it at
07:07, so roughly 3.5 hours were lost. No usage-limit pauses or restarts are
recorded, because the watcher never ran. No watcher process exists, so
there's nothing to stop.

## 8. What needs your input

- *(filled in as the night goes on)*

## 9. Run the site

```bash
cd ~/Desktop/Portfolio_cpy
git checkout overnight-improvements
npm install        # only if node_modules is missing
npm run dev        # → http://localhost:4321 (or the next free port Astro prints)
```

Production build preview: `npm run build && npx astro preview --port 4331`.
