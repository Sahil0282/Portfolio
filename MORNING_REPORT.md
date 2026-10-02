# Morning report — overnight run, 2 October 2026

**Last updated:** 08:18 IST (final pass). Detailed per-cycle notes, with
before/after evidence and scores, are in `OVERNIGHT_LOG.md`. Sources are in
`RESEARCH_NOTES.md`.

**In one paragraph:** 14 improvement cycles, all committed on
`overnight-improvements` (about two dozen commits including docs; list
them with `git log --oneline visual-refinement..overnight-improvements`). The biggest wins were
for recruiters:
- the projects are named and linked in the first screen
- each case study shows its key number at the top
- the résumé is one click from every page.

The site also now holds up in the ways people really read it. It prints
cleanly from any theme, works without JavaScript, survives Windows High
Contrast and honours "Increase contrast". Two real bugs were fixed (metric
arrows ignoring project colours; the email breaking mid-word). Every page
scores 99–100 / 100 / 100 / 100 in Lighthouse with CLS 0, and the test suite
grew from 45 to 55 checks. The auto-restart watcher was blocked from running
(section 7), so the session stopped between 03:37 and 07:07.

---

## 1. Backups, and how to restore

| What | Where |
| --- | --- |
| Folder backup (before any overnight change) | `~/Desktop/portfolio-backup-20261002-0238/`: a full copy including `.git`, excluding `node_modules/`, `dist/`, `.astro/`; 248/248 files verified |
| The redesign + visual refinement pass | branch **`visual-refinement`**, commit `d500267` |
| Tonight's work | branch **`overnight-improvements`**, one commit per change on top of `d500267` |

Nothing was pushed or deployed. `main` and the backups are untouched.

**Restore options:**
- To view the site as it was before tonight: `git checkout visual-refinement`.
- To drop tonight's work on any branch: `git reset --hard d500267`.
- To undo one change: `git revert <commit>` (each cycle is its own commit;
  run `git log --oneline visual-refinement..overnight-improvements`).
- From the folder backup: copy it back, then run `npm install`.
- **When you're happy**, merge into main:
  `git checkout main && git merge overnight-improvements`.

## 2. Most valuable research insights

1. **Recruiters decide in seconds.** Name and link the top projects in the
   first screen, and keep the résumé and contact within reach.
   ([hakia](https://hakia.com/skills/building-portfolio/),
   [DEV checklist](https://dev.to/_d7eb1c1703182e3ce1782/developer-portfolio-checklist-20-things-hiring-managers-look-for-388p))
2. **Case studies are scanned for impact.** Put role, goal and outcome at the
   top, in 300–600 useful words.
   ([DEV](https://dev.to/brianyoung/how-to-write-developer-project-case-studies-recruiters-can-actually-understand-4oe4),
   [uxfol.io](https://blog.uxfol.io/ux-case-study-structure/))
3. **Usability is 30% of an Awwwards score.** Craft must never get in the way
   of reading. ([Awwwards evaluation](https://www.awwwards.com/about-evaluation/))
4. **Motion: restraint, timing and easing separate premium from gimmicky.**
   Frequent interactions should be instant; save novelty for rare moments.
   ([Emil Kowalski](https://emilkowal.ski/ui/great-animations),
   [Rauno Freiberg](https://rauno.me/craft/interaction-design),
   [NN/g](https://www.nngroup.com/articles/animation-duration/))
5. **JavaScript fails more often than it's turned off.** The GDS figures cited
   in these write-ups are about 1.1% failing against 0.2% disabled. Build
   the baseline in HTML.
   ([Everyone has JavaScript, right?](https://www.kryogenix.org/code/browser/everyonehasjs.html))
6. **Preload sparingly.** On slow networks, preloads compete with the CSS that
   paints the page. ([web.dev](https://web.dev/articles/preload-critical-assets))
7. **Contrast modes.** Windows High Contrast drops fills and box-shadows, so
   state must come from system colours, outlines and underlines.
   ([Microsoft Edge](https://blogs.windows.com/msedgedev/2020/09/17/styling-for-windows-high-contrast-with-new-standards-for-forced-colors/),
   [Sarah Higley](https://sarahmhigley.com/writing/whcm-quick-tips/))
8. **Focus indicators:** at least a 2 px perimeter, 3:1 against every adjacent
   colour, and never hidden under a sticky header.
   ([Sara Soueidan](https://www.sarasoueidan.com/blog/focus-indicators/))

## 3. Changes, by area

**First screen and navigation**
- The hero lede **names and links RepoExplorer, LayerForge and RoadRakshak**,
  each underlined in its project colour. Before, the projects were described
  but never named or clickable above the fold (cycle 1).
- **A résumé link in the desktop nav**, one click from every page (cycle 2).
- **The hero masthead no longer repeats the nav.** The name and role appeared
  twice within 80 px. On desktop it's now a dateline, "Pune, India" against
  the live local time (cycle 11).

**Case studies**
- **The outcome comes first.** Each overview carries the project's headline
  number ("RepoExplorer, in one number: 40% → 65%") beside role, year, stack
  and links. Before, it was about 1.5 screens down (cycle 4).
- **Bug fix:** metric arrows were always the site vermilion (a CSS
  specificity tie). They now take each project's colour (cycle 4).

**Mobile and tablet**
- On phones the contact links (GitHub, LinkedIn, LeetCode, Résumé) are **48 px
  buttons** in a 2×2 grid, instead of 22 px text links (cycle 3).
- **Bug fix:** the email address broke mid-word ("…@gmail.c / om") at 1024 px.
  It now fits its column at every width from 320 to 2560 px (cycle 6).
- The 404 headline fills the phone width, so the joke lands at full scale
  (cycle 8).
- On tablets the two award podiums stack instead of cramping titles into
  four lines (cycle 13).

**Resilience and accessibility**
- **Keyboard audit** of every page type, both themes: a logical order, visible
  rings everywhere, nothing hidden under the fixed nav. No change needed
  (cycle 3).
- **Windows High Contrast:** selected topics, pressed buttons, focused fields
  and the current page stay visible. They used to vanish (cycle 5).
- **Printing:** a dark-theme visitor's printout used to be near-invisible, and
  one heading printed as clipped slivers (a minifier quirk). It's now a clean
  document from any theme (cycle 9).
- **Without JavaScript:**
  - Phones keep their navigation, which used to be unreachable.
  - Enlarge is a real link to the full-size image.
  - Controls that can't work without JavaScript are hidden instead of dead,
    and so are the live clocks, which showed "— IST" placeholders
    (cycles 10–11).
- **"Increase contrast"** (macOS, iOS, Windows): meta text strengthens from
  5.0:1 to 8.2:1, the hairlines get stronger and the grain is dropped. Only
  for people who ask (cycle 12).

**Performance**
- The display-italic font is preloaded only where the first screen uses it.
  **Home's first paint on slow 3G went from 3.7 s to 2.8 s** (cycle 7).

**Content**
- The RoadRakshak case study's Approach grew from one sentence to three
  paragraphs, using facts from the project's own scoring code (cycle 14;
  please review, section 8).

**Verification (no change needed)**
- All 12 external links work. The five certificate PDFs on Google Drive are
  public and each matches its award. The LeetCode profile exists. LinkedIn
  blocks automated checks (see section 8).
- Also checked and already right:
  - X-ray mode with tonight's new elements (labels, live HUD: CLS 0, no
    errors)
  - fonts use `font-display: swap` with metric-matched fallbacks (text
    never waits for a font)
  - the favicon adapts to dark browser tabs
  - the browser theme colour follows the theme toggle and X-ray mode
  - the work index at 1100 px and About at 1024 px
  - case-study length: LayerForge 337 words and RepoExplorer 322, inside
    the 300–600 words research recommends

**Docs and tests**
- `DESIGN.md` now lists "every reading mode works" as a non-negotiable (no-JS,
  print, forced colours, increase contrast, reduced motion, slow networks),
  plus the masthead, outcome-first and arrow-colour rules. `README.md` lists
  the new checks.
- **Tests: 45 → 55.** New checks cover the stack-map trace, decorative lenses,
  forced colours, the email fit, print, no-JS and Increase contrast. Each new
  regression test was confirmed to fail on the old build before it was kept.

## 4. Tried and rejected

- **Faster project-block reveals.** A filmstrip showed the text readable by
  about 0.8 s already; shortening it would have been different, not better.
- **Smaller glyph path data.** It would save 1.3 KB gzipped (about 3.5%). Not
  worth risking the loupe's pixel-perfect alignment.
- **Inlining all CSS.** It would remove 4 requests but add about 17 KB to every
  page, roughly a wash. Kept the cacheable stylesheets.
- **Mobile table of contents for case studies.** The sections are already
  numbered and short. Restraint won.

## 5. Before/after screenshots

In `screenshots/overnight/` (before on the left or top, after on the right or bottom):

| File | Shows |
| --- | --- |
| `01-hero-projects-named-1280.webp`, `…-375.webp` | projects named in the hero |
| `02-nav-resume-link.webp` | résumé in the nav (768–1920, both themes, hover) |
| `03-contact-profile-buttons-mobile.webp` | 48 px contact buttons on phones |
| `03-keyboard-focus-audit-light.webp`, `…-dark.webp` | focus rings on every surface |
| `04-case-study-outcome-first-1440.webp`, `…-375-dark.webp` | outcome in the case-study overview |
| `05-forced-colors-selected-states.webp` | Windows High Contrast |
| `06-email-fits-1024.webp` | email no longer breaks mid-word |
| `07-slow-3g-first-paint-before-after.webp` | slow-3G filmstrips, 400 ms per frame |
| `08-404-headline-phones.webp` | 404 at full scale on phones |
| `09-print-dark-theme-before-after.webp` | real PDF page 1 from a dark theme |
| `10-no-javascript-phone-nav.webp` | phone navigation without JS |
| `11-hero-dateline-masthead.webp` | dateline masthead, 4 widths × 2 themes |
| `12-increase-contrast.webp` | Increase contrast on/off |
| `13-podiums-on-tablets.webp` | award podiums at 768 / 900 / 1024 |

## 6. Final results

- **Lighthouse** (production build, final pass at 07:54; performance /
  accessibility / best practices / SEO):

| Page | Mobile | Desktop |
| --- | --- | --- |
| `/` | 99 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/work/` | 99 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/work/repoexplorer/` | 99 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/work/roadrakshak/` | 99 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/work/layerforge/` | 99 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/about/` | 99 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |

  CLS 0 and TBT 0 on every page. LCP is about 2.0 s on mobile (Lighthouse's
  simulated slow 4G) and 0.4–0.5 s on desktop. The 404 can't be scored
  because it correctly returns HTTP 404.
- **Tests:** 55 passed, 3 skipped by design (desktop- or touch-only checks).
  Playwright + axe WCAG 2.1 AA, desktop and mobile.
- **Accessibility:** zero axe violations on every page; keyboard audit clean.
- **Contrast** (`npm run contrast`): all pairs pass (text ≥ 4.5:1, meaningful
  graphics ≥ 3:1), both themes, all three project colours.
- **Types** (`astro check`): 0 errors, 0 warnings.

## 7. Watcher summary

**It never ran.** `scripts/overnight-watcher.sh` was written to your spec,
but Claude Code's safety classifier blocked running or testing it and said
that decision is yours: it starts unattended headless agents with broad
permissions. I didn't work around it. The script is in the repo, marked as
untested and not executable.

- This session worked from 02:37 to about 03:37 (cycles 1–6), then stopped.
  With no watcher, nothing restarted it until you resumed it at 07:07
  (cycles 7–14). Roughly 3.5 hours were lost.
- Restarts: 0. Usage-limit pauses: none recorded. No watcher process exists,
  so there's nothing to stop.
- If you want to use the watcher another night, review the script first,
  especially the permissions it grants headless sessions. Then
  `chmod +x scripts/overnight-watcher.sh` and run
  `scripts/overnight-watcher.sh --self-test`.

## 8. What needs your input

- **LinkedIn link:** LinkedIn blocks automated checks. Click
  `linkedin.com/in/sahildhawane` once to confirm it's right.
- **Merge decision:** review `overnight-improvements`, then merge into `main`
  (section 1). Nothing was pushed.
- **Content that would lift the site most** (I can't invent any of it):
  - a short screen recording or GIF of each product in use (the cards and
    covers would come alive)
  - more real screens per project
  - photos or scans of the award certificates for the recognition section
  - as your experience grows, more timeline entries (the pinned experience
    column is strongest with more to scroll past)
- **RoadRakshak case study: please review my addition.** It was thin (170
  words), so I added two Approach paragraphs. Every fact is taken from your
  scoring engine's code (`road_cibil_scoring.py`): the ten-measure distress
  index and its weights, the 200-tree random forest, SHAP, and the 70/30
  hybrid score. I added no metrics. It's now 301 words. A sentence on results
  (what the scores showed, who used it) would still help, and only you can
  write it.
- **RoadRakshak scope, fact-checked:** the project's own output
  (`final_road_cibil_scores.csv`) confirms the site's numbers exactly: 16,312
  segments and 114 highway refs (111 "NH…"), which supports "110+".
  - All of those segments are in nine Maharashtra districts (Pune, Dhule,
    Nashik, Nagpur, Solapur, Kolhapur, Raigad, Satara, Sindhudurg).
  - The site's summary says "a road-condition platform for **India's**
    national highways", which reads as nationwide. Suggested wording:
    "…for national highways across nine districts of Maharashtra…". I left
    it for you to decide.
  - If you want a results line, the same file has real outcomes: 221
    segments scored Critical, 4,937 Poor, 7,390 Fair and 3,764 Good (final
    scores 17.5–94.9).
- **Voice lines:** the first-person lines listed in `README.md` → "Voice lines
  to review" are still waiting for your approval.
- **Contact form:** it sends through EmailJS if the `PUBLIC_EMAILJS_*`
  variables are set in `.env`, and otherwise opens the visitor's mail app.
  See `.env.example`.
- **Watcher:** keep or delete `scripts/overnight-watcher.sh` (section 7).

## 9. Run the site

```bash
cd ~/Desktop/Portfolio_cpy
git checkout overnight-improvements
npm install        # only if node_modules is missing
npm run dev        # Astro prints the URL; 4321 is taken on this Mac, so it picks the next free port
```

Production build, as Lighthouse sees it:
`npm run build && npx astro preview --port 4331` → http://127.0.0.1:4331

Checks: `npm test` (build + 55 Playwright/axe tests) and `npm run contrast`.
