# Morning report — overnight run, 2 October 2026

*Kept up to date during the night. The latest version is always on branch
`overnight-improvements`. Detailed per-cycle notes are in `OVERNIGHT_LOG.md`;
sources are in `RESEARCH_NOTES.md`.*

**Last updated:** 03:16 IST, after cycle 3.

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
  ([DEV](https://dev.to/brianyoung/how-to-write-developer-project-case-studies-recruiters-can-actually-understand-4oe4))

## 3. Changes, by area

**First screen and navigation**
- The hero names and links RepoExplorer, LayerForge and RoadRakshak, each
  underlined in its project colour (cycle 1). Recruiters see the work by name
  in the first screen, and the colour system starts there.
- A résumé link in the desktop nav, so it's one click from every page
  (cycle 2).

**Mobile**
- The contact section's profile links (GitHub, LinkedIn, LeetCode, Résumé)
  are a 2×2 grid of 48 px buttons on phones instead of 22 px text links
  (cycle 3).

**Accessibility (verified, no change needed)**
- Keyboard-only audit of home, case study and work index in both themes: a
  logical focus order, visible rings on every surface, nothing hidden under
  the fixed nav (cycle 3).

## 4. Tried and reverted (or rejected)

- **Compressing the project-block reveal (cycle 2 candidate).** A filmstrip
  showed the text readable by about 0.75–0.9 s because expo easing
  front-loads the motion. Shortening it would have been different, not
  better.

## 5. Before/after screenshots

In `screenshots/overnight/`:
- `01-hero-projects-named-1280.webp`, `01-hero-projects-named-375.webp`
- `02-nav-resume-link.webp`
- `03-contact-profile-buttons-mobile.webp`
- `03-keyboard-focus-audit-light.webp`, `03-keyboard-focus-audit-dark.webp`

## 6. Results (latest)

- Tests: 45 passed, 3 skipped by design (Playwright + axe, desktop and mobile).
- `npm run contrast`: all pairs pass.
- Lighthouse (production build, as of cycle 3):

| Page | Mobile | Desktop |
| --- | --- | --- |
| `/` | 99 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/about/` | 99 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/work/repoexplorer/` | 99 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |

CLS 0 everywhere.

## 7. Watcher

**It never ran.** `scripts/overnight-watcher.sh` was written to your spec, but
Claude Code's safety classifier blocked running or testing it and said that
decision belongs to you (it starts unattended headless agents with broad
permissions). I didn't work around it. The script is in the repo, marked as
untested and not executable. The night therefore lasted only as long as this
one interactive session, with no restarts and no usage-limit pauses. If you
want to use the watcher another night, review it first, especially the
permissions it grants.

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
