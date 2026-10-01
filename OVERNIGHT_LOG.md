# Overnight log — 2026-10-02

## Backups (Step 1) — do not modify these

| What | Where | Verified |
| --- | --- | --- |
| Folder backup | `/Users/sahilarundhawane/Desktop/portfolio-backup-20261002-0238/` | 248 files in source = 248 in backup (excludes `node_modules/`, `dist/`, `.astro/`, `tests/.artifacts/`; includes `.git/`) |
| Git: the visual refinement pass | branch `visual-refinement`, commit `d500267` | committed from `main` with all work so far |
| Git: tonight's work | branch `overnight-improvements` (branched from `d500267`) | every cycle is committed here |

This is a git repo, so the `development/active/portfolio` fallback wasn't needed.
Nothing is pushed to any remote (`origin` exists; it is never touched).

**Restore:** `git checkout visual-refinement` (or `git reset --hard d500267` on
any branch) returns the site to exactly where the night started. Or copy the
folder backup back (then run `npm install`).

## Watcher (Step 2) — NOT running

`scripts/overnight-watcher.sh` is written as specified: heartbeat check, lock
files, usage-limit parsing with sleep until reset+5 min, 2-minute restarts,
09:00 / `STOP_OVERNIGHT` stop, wrap-up after 08:45, stop after 5 identical
failures, caffeinate, and a `--self-test`. It launches headless sessions with
`--permission-mode acceptEdits`, an explicit tool allowlist, and
`git push` disallowed.

When I tried to make it executable and run its self-test (02:42), Claude Code's
auto-mode safety classifier **denied the action** and said the decision should
be left to the user. An unattended loop that starts headless agents with
broad permissions is exactly that kind of decision. I didn't work around it:
the script was never made executable, tested, or launched, and no watcher PID
exists. Consequence: if this interactive session stops (for example at a usage
limit), the night stops there. Everything below is kept resumable, so a new
session can pick up from CURRENT STATE.

Heartbeats are still written to `.overnight/heartbeat` during the night, as the
task asks (harmless timestamps).

## Assumptions

- "Build output" means `dist/` and `.astro/`. I also left the regenerable
  test artifacts (`tests/.artifacts/`) out of the folder backup.
- The visual refinement pass, including the new docs and screenshots, is one
  commit on `visual-refinement`. Tonight's task files start on
  `overnight-improvements`.
- `.overnight/`, `logs/` and `STOP_OVERNIGHT` are git-ignored (runtime state).
- Quality floors at every commit: tests pass; Lighthouse performance ≥ 95 and
  accessibility, best practices and SEO = 100 on affected pages (mobile and
  desktop); CLS 0; `npm run contrast` passes; reduced motion respected.
- Local preview runs on port 4331, the dev server on 4340, and my own
  headless Chrome for Lighthouse on 9344. The other project's 4321 and 9333
  are never touched.

---

## CURRENT STATE

- **Time of last update:** 03:14 IST
- **Finished:** backups, task file, log, research rounds 1–2, cycles 1–3.
- **In progress:** nothing half-done (clean tree after the cycle-3 commit).
- **Next steps:**
  1. Write MORNING_REPORT.md v1 (it must exist even if the night ends early).
  2. Cycle 4 candidates: case-study skim test (the result visible before the
     long prose? research suggests an overview box: role, goal, outcome);
     unusual widths (1024, 1366, 2560); slow-network first paint;
     forced-colors / high-contrast mode.
- Servers I started: preview on 4331, headless Chrome on 9344 (stop at the
  end of the session).

---

## Cycles

*(newest last)*

### Cycle 1 — the hero names the work (02:47–02:59)

- **Change:** the hero lede now names RepoExplorer, LayerForge and RoadRakshak
  and links each to its case study, underlined in its project colour (the
  colour system now starts in the first screen). The lede is rendered from
  `profile.ts` data instead of being hard-coded in two places. The wording
  keeps every fact as it was.
- **Why:** recruiters skim for about 8 s, and the top projects should be
  visible and clickable without scrolling (hakia portfolio guide; DEV "20
  things hiring managers look for"). Before, the projects were described but
  never named or linked above the fold.
- **Result:** clearly better. Same length at 1280 (5 lines), one extra line at
  375. The x-ray copy uses identical inert spans, so the loupe stays
  registered. Screenshots: `screenshots/overnight/01-*`.
- **Checks:** 45/45 tests pass (3 skipped by design), contrast passes,
  Lighthouse home desktop 100/100/100/100, mobile 98/100/100/100, CLS 0.
- **Note:** mobile performance went from 99 to 98 (simulated LCP 2.03 →
  2.19 s), reproduced twice against the previous commit. The real paint is
  unchanged (observed LCP ≈ FCP ≈ 90 ms). Lighthouse's simulated network
  charges about 200 extra bytes as one more round trip. Accepted: still
  above the 95 floor, and the UX gain is real.

### Cycle 2 — the résumé is one click from every page (03:00–03:06)

- **Change:** a "Résumé ↗" link in the desktop nav (PDF, new tab, with
  screen-reader text saying so), set apart from the site's own pages by a
  hairline divider. Its arrow nudges on hover like every other external link.
  Phones already had it in the menu sheet.
- **Why:** `DESIGN.md`'s own "30-second job" asks for email and résumé within
  thumb reach, and recruiter guides list a reachable résumé and contact among
  the essentials (hakia; DEV checklist). Before, the résumé wasn't reachable
  from the first screen of any page on desktop.
- **Considered and dropped:** compressing the project-block reveal. The
  filmstrip showed text readable by about 0.75–0.9 s (expo easing
  front-loads the motion), so it would have been different, not better.
- **Result:** fits from 768 to 1920 px in both themes without crowding.
  Screenshot: `screenshots/overnight/02-nav-resume-link.webp`.
- **Checks:** 45/45 tests pass (the PDF is covered by the link test), contrast
  passes. Lighthouse: home desktop 100/100/100/100, mobile 98/100/100/100;
  RepoExplorer desktop 100 ×4, mobile 99/100/100/100; CLS 0.

### Cycle 3 — keyboard audit; profile links become real buttons on phones (03:07–03:14)

- **Audit (no code needed):** I scripted a Tab walk through home, case study
  and work index in both themes, recording every focus stop.
  - Focus order is logical everywhere (skip link → nav → hero → content →
    contact → footer).
  - Every control has a visible ring, and nothing focused is hidden under the
    fixed nav (WCAG 2.4.11).
  - Rings stay visible on the dark sections, tinted rows and coloured
    next-project bands (checked visually,
    `screenshots/overnight/03-keyboard-focus-audit-*`).
  - Text links are 22 px tall. They pass WCAG 2.5.8 through its spacing
    exception, which is why Lighthouse doesn't flag them.
- **Change:** on phones, the contact section's GitHub, LinkedIn, LeetCode and
  Résumé links become a 2×2 grid of 48 px outlined buttons, replacing four
  22 px underlined links that wrapped as three plus one.
- **Why:** these are primary taps, and 68% of first views are on mobile
  (Sites Placed). Comfortable touch targets are ≥ 44–48 px. Focus-indicator
  guidance came from Sara Soueidan (focus indicators) and WCAG 2.4.11 / 2.4.13
  write-ups (see RESEARCH_NOTES.md).
- **Result:** clearly better at 375. Unchanged at 768+, where all four fit on
  one line. Screenshot: `screenshots/overnight/03-contact-profile-buttons-mobile.webp`.
- **Checks:** 45/45 tests, contrast passes. Lighthouse: home 99/100/100/100
  mobile and 100 ×4 desktop; about 99/100/100/100 mobile and 100 ×4 desktop;
  CLS 0.
