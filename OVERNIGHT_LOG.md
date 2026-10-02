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

- **Time of last update:** 08:18 IST (final pass)
- **Session gap:** the session stopped after cycle 6 (last heartbeat 03:35).
  The watcher was never allowed to run, so nothing restarted it until the
  user resumed the work at 07:07.
- **Finished:** cycles 1–14, research rounds 1–4, the external-link
  verification, DESIGN.md and README updates, and the final MORNING_REPORT.md.
- **In progress:** nothing. The tree is clean, and every commit passed the
  quality floors.
- **Final scores:** Lighthouse 99/100/100/100 mobile and 100 ×4 desktop on
  all six pages; CLS 0; 55 tests passed (3 skipped by design); contrast
  passes; astro check 0 errors.
- **If another session starts before 09:00:** don't begin a large change.
  Small, verified polish only, then refresh MORNING_REPORT.md sections 3, 5
  and 6 and commit. From 08:45 there are no new changes.
- **Servers:** the preview (4331) and headless Chrome (9344) I started were
  stopped at 08:15. The other project's 4321 and 9333 were never touched.
- **Session ended 08:15:** clean tree; every quality floor met at the last
  commit.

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

### Cycle 4 — case studies lead with their outcome (03:14–03:21)

- **Change:** each case study's overview, beside role/when/stack/links, now
  carries the project's headline number ("RepoExplorer, in one number:
  40% → 65% Hit@5"), ruled in the project colour. It fills the empty space
  under the summary. The numbers band further down now shows only the other
  figures, so nothing repeats.
- **Fix found on the way:** metric arrows were always site-vermilion. A
  specificity tie meant the per-project overrides never won (home cards, work
  index, case studies). The arrow now uses `--p-strong` in one place, giving
  the project colour, graphics-safe ≥ 3:1. Three dead overrides were removed.
- **Why:** recruiters scan for impact and want role, goal and outcome at the
  top of a case study (uxfol.io; DEV case-study guide). Before, the key
  number was below a large cover, about 1.5 screens down on desktop.
- **Result:** clearly better. The outcome is in the first screen at 1920 and
  at the fold at 1440. On phones it reads in order: what → the number → the
  details. Screenshots: `screenshots/overnight/04-*`.
- **Checks:** 45/45 tests, contrast passes. Lighthouse: all three case
  studies 99/100/100/100 mobile and 100 ×4 desktop; work 99 mobile, 100
  desktop; home 98 mobile (the cycle-1 simulation artefact), 100 desktop;
  CLS 0 everywhere.

### Cycle 5 — Windows High Contrast (forced colours) (03:22–03:29)

- **Problem found:** in forced-colours mode the browser drops fills,
  box-shadows and pseudo-element backgrounds.
  - The checked contact topic and the pressed stack-map project looked
    identical to their unselected neighbours.
  - The focused form field kept only a faint 1 px border.
  - The nav lost its current-page underline.
  Captured with Playwright's `forcedColors: 'active'`.
- **Change:** `@media (forced-colors: active)` rules.
  - Selected chips and pressed buttons use `Highlight` / `HighlightText`.
  - Focused fields get a 2 px `Highlight` outline. This block sits last in
    the component, because an earlier `outline: none` had been winning the
    cascade.
  - Traced tools get a real text underline, and so does the nav's current
    page.
  - Nothing changes outside forced-colours mode.
- **Test added:** in forced colours, the checked chip and the pressed project
  button must not share a background with their unselected neighbours.
  Verified to fail on the old build and pass on the new one.
- **Why:** forced-colours guidance (Microsoft Edge blog; Sarah Higley's
  high-contrast tips; Sara Soueidan on focus indicators): convey state with
  system colours and shapes, not author colours.
- **Result:** selected states are unmistakable in both the dark and light
  high-contrast themes. Screenshot (before above, after below):
  `screenshots/overnight/05-forced-colors-selected-states.webp`.
- **Checks:** 46 passed, 3 skipped. Contrast passes. Lighthouse: home 98
  mobile / 100 desktop, about 99 / 100; a11y, BP, SEO 100; CLS 0.

### Cycle 6 — creative-director review at 1024 / 1366 / 2560; email fix (03:29–03:36)

- **Review:** every page at 1024, 1366 and 2560.
  - At 2560 the content caps at 1600 px, centred, with no stretched lines
    or broken grids.
  - 1024 sits on the main 64em breakpoint, and that's where the one real
    defect showed: the contact email broke mid-word ("…@gmail.c / om").
    Last session's larger email size didn't fit the 6-column contact
    intro.
- **Change:** the address is sized to its own column (`8cqi` on a container,
  clamped 24–52 px), so it stays on one line at every width. A `<wbr>` after
  the "@" means any wrap with a longer address would break there, never
  mid-word.
- **Test added:** the address renders on exactly one line at 320, 375, 1024
  and 1280 px.
- **Verified:** one line at 14 widths from 320 to 2560 px.
- **Result:** fixed. Screenshot: `screenshots/overnight/06-email-fits-1024.webp`.
- **Checks:** 49 passed, 3 skipped. Contrast passes. Lighthouse: home 98
  mobile / 100 desktop, LayerForge 99 / 100; a11y, BP, SEO 100; CLS 0.

### Cycle 7 — slow networks: preload italic display only where it's used (07:07–07:16)

- **Review first:** finished the paused phone review. The work index at
  375 px is fine. The 404 headline is smaller than it needs to be (queued).
- **Measurement:** throttled the home page to slow 3G (400 kbps, 400 ms RTT)
  with a 4× slower CPU and filmed it.
  - The page stays blank until first paint at 3.7 s, then appears complete:
    no FOUT, no shift.
  - Before first paint the browser fetches about 37 KB of HTML and 17.5 KB
    of CSS while four preloaded fonts (about 90 KB) compete for the same
    bandwidth.
  - One preload is wasted on home: Newsreader Display Italic (added last
    session to fix a case-study CLS) isn't used above the fold, because the
    hero is SVG.
- **Change:** `Base` takes an `italicDisplay` prop. Work, the case studies
  and About set it, since their first screens use italic display (titles and
  questions). Home and 404 no longer preload it.
- **Result:** home first paint on slow 3G went from **3.7 s to 2.8 s**
  (−24%, two consistent runs). Lighthouse mobile home is back to 99. Pages
  that need the italic keep it preloaded, so their CLS stays 0.
  Filmstrips: `screenshots/overnight/07-slow-3g-first-paint-before-after.webp`.
- **Considered and rejected:** relative integer SVG path data for the glyph
  defs (measured saving 1.3 KB gzipped, about 3.5% of the page). Not worth
  touching the pipeline that keeps the loupe registered. Inlining all CSS:
  it would remove 4 requests but add about 17 KB to the HTML, roughly a wash
  in Lighthouse's model.
- **Checks:** 49 passed, 3 skipped. Contrast passes. Lighthouse: home,
  work, about and RepoExplorer 99/100/100/100 mobile and 100 ×4 desktop;
  CLS 0. (The 404 can't be scored: it correctly returns HTTP 404.)

### Cycle 8 — the 404 lands at full scale on phones (07:18–07:22)

- **Change:** below 45em, the 404 headline uses the same fit-to-width sizing
  the hero uses on wide screens (`100cqi / --hl-longest`) and keeps its
  art-directed break. "This page is / opaque." now fills the phone width
  (about 47 px → 60 px at 375). The lens still parks on "opaque."
- **Why:** the 404 is the site's joke, and its signature should read at full
  strength on the device most visitors use (68% mobile; first-impression
  research).
- **Result:** clearly better at 320, 375 and 414 in both themes. Keyboard
  order on the 404 is unchanged and logical. Screenshot:
  `screenshots/overnight/08-404-headline-phones.webp`.
- **Checks:** 49 passed, 3 skipped. Contrast passes. (Lighthouse can't score
  the 404, which correctly returns HTTP 404; nothing else changed.)

### Cycle 9 — printing works in every theme (07:23–07:31)

- **Problem found** (printing to PDF, as a recruiter might do with a case
  study):
  1. A dark-theme visitor's printout had near-invisible pale text: the
     dark-theme colours printed on white paper with the backgrounds dropped.
  2. The contact heading printed as clipped slivers. Its reveal offset
     survived into print because the minifier had folded the print reset's
     `translate/rotate/scale: none` into a `transform` shorthand, which
     doesn't reset the individual properties.
  3. A stray "Skip to content", the nav, the lens, the route, the outline
     numerals and the "next" band all printed. The filled button printed as
     dead grey.
- **Change:** a proper print stylesheet.
  - Every surface prints in the light scheme on white. The lifted
    dark-section colours are now screen-only.
  - The reveal reset is anchored on `#top`, so it outranks the
    `:not(.is-in)` states. It uses individual properties only, which
    survives minification, and turns transitions off so nothing is caught
    mid-slide.
  - Chrome and decoration are hidden, and buttons print as outlines.
  - Headings are never split across pages, and figures, metrics and rows
    stay whole. The case-study overview flows as a block.
- **Test added:** in print, with a dark OS theme, on home, a case study and
  about, no heading line keeps a reveal offset, body text prints dark, and
  the nav is hidden. Verified to fail on the old build and pass on the new
  one.
- **Result:** clean, legible PDFs (home, LayerForge, about) from any theme.
  Screen rendering and reduced motion are unchanged (verified).
  Screenshot (real PDF page 1, before → after):
  `screenshots/overnight/09-print-dark-theme-before-after.webp`.
- **Checks:** 51 passed, 3 skipped. Contrast passes. Lighthouse: home,
  LayerForge and about 99/100/100/100 mobile and 100 ×4 desktop; CLS 0.

### Cycle 10 — without JavaScript: no dead controls, phones can navigate (07:31–07:38)

- **Problem found** (JS disabled, standing in for a script blocker or a
  bundle that failed on a bad connection):
  - All content showed (the reveals are progressive). But on phones the
    primary navigation was unreachable: the links sit behind a menu button
    that needs JS.
  - Six visible controls did nothing: X-ray, the theme toggle, the three
    trace buttons, Copy, and Enlarge. The original brief rules out fake
    buttons.
- **Change** (progressive enhancement):
  - Enlarge is now a real link to the full-size image; with JS it opens the
    lightbox. Cmd/Ctrl/Shift-click opens a new tab.
  - Under `@media (scripting: none)`, controls that can't act are hidden.
    The theme follows the OS via `light-dark()`, the full stack shows
    untraced, and the address is a `mailto:` link.
  - Phones show the page links directly, wrapped under the name.
  - The footer's "Press X" hint shows only when scripting is enabled.
- **Test added:** without JS at 375 and 1280 px, no visible button outside
  the form, the Work and About links are visible, and Enlarge has an image
  href. Verified to fail on the old build and pass on the new one. The
  existing lightbox test still passes with JS.
- **Result:** the site degrades gracefully. Screenshot (phone, no JS, before
  → after): `screenshots/overnight/10-no-javascript-phone-nav.webp`.
- **Checks:** 53 passed, 3 skipped. Contrast passes. Lighthouse: home, work
  and RoadRakshak 99/100/100/100 mobile and 100 ×4 desktop; CLS 0.

### Cycle 11 — the masthead complements the nav; no placeholder clocks (07:36–07:43)

- **Problems found** (first-time-visitor pass of the first screen):
  - On desktop, the nav's "Sahil Dhawane · Full-stack developer" was
    repeated about 80 px below in the hero eyebrow ("Sahil Dhawane /
    Full-stack developer / Pune, India").
  - Without JavaScript, the masthead, footer and About card showed
    "— IST" placeholders, because the clocks are filled in by script.
- **Change:**
  - The eyebrow never repeats what the nav shows: no name at any width, and
    from 64em no role. On desktop the masthead becomes a dateline, "Pune,
    India" against "Local time 07:37 IST". Phones are unchanged.
  - The clocks hide under `(scripting: none)`. The footer's comma moved
    inside the clock span, so "Pune" stands alone.
- **Verified:** the loupe's x-ray copy stays aligned: identical boxes before
  and after (≤ 1 px rounding, pre-existing) at 375, 768, 1280 and 1920. The
  no-JS test now also checks that no clock is visible.
- **Why:** restraint and removing redundancy (the overnight guardrails), and
  progressive enhancement (cycle 10 research).
- **Result:** cleaner first screen. Screenshot (left before, right after, 4
  widths × 2 themes): `screenshots/overnight/11-hero-dateline-masthead.webp`.
- **Checks:** 53 passed, 3 skipped. Contrast passes. Lighthouse: home and
  about 99/100/100/100 mobile and 100 ×4 desktop; CLS 0.

### Cycle 12 — respect "Increase contrast" (prefers-contrast: more) (07:42–07:49)

- **Problem found:** people who turn on Increase contrast (macOS, iOS,
  Windows) got the same 5:1 meta text, faint hairlines and film grain as
  everyone else. Checked with Playwright's `contrast: 'more'`.
- **Change:** under `@media (prefers-contrast: more)`:
  - Secondary and meta text and both line weights step up. Light: fg-3 goes
    from #6b665c (5.0:1) to #4a463e (8.2:1). Dark: from #928c81 to #c2bcb0.
  - The lifted dark sections get matching values.
  - The grain overlay is dropped, because texture costs contrast.
  - Hierarchy still reads through size, face and weight. Nothing changes for
    anyone else.
- **Test added:** with `contrast: 'more'` the grain is gone and meta text is
  stronger than by default. Verified to fail on the old build and pass on the
  new one.
- **Why:** contrast-theme users include low-vision readers (Harvard's
  "deep dive into contrast themes", round 3). The forced-colours work in
  cycle 5 covered Windows High Contrast; this covers the softer, more
  common setting.
- **Result:** clearly stronger when requested, design intact. Screenshot
  (left default, right Increase contrast):
  `screenshots/overnight/12-increase-contrast.webp`.
- **Checks:** 55 passed, 3 skipped. Contrast passes. Lighthouse: home and
  RepoExplorer 99/100/100/100 mobile and 100 ×4 desktop; CLS 0.

### Cycle 13 — podiums stack on tablets (07:46–07:52)

- **Problem found** (creative-director review of the home page at 768 px,
  iPad portrait): the two podium cards went side by side from 48em.
  - "Ignited Innovators of India (i2i)" wrapped into four lines beside its
    numeral.
  - The meta line broke into three ("PICT, PUNE · / 2025 · / CERTIFICATE").
- **Change:** podiums sit side by side only from 64em, where each card has
  room. Between 48 and 64em they stack as full-width rows, numeral beside
  the text.
- **Result:** at 768 and 900 px every title, detail and meta line now fits
  on one line. 1024 px and up is unchanged. Screenshot (left before, right
  after): `screenshots/overnight/13-podiums-on-tablets.webp`.
- **Checks:** 55 passed, 3 skipped. Contrast passes. Lighthouse: home and
  about 99/100/100/100 mobile and 100 ×4 desktop; CLS 0.

### Verification — external links (07:51–07:54, no code change)

- All 12 external links on the built site were requested with a browser
  user agent. 10 return 200: GitHub profile and repos, the RepoExplorer demo,
  and five Google Drive certificates.
- The Drive files are **public**: their page titles are the PDF names
  (Certificate_I2I, _Impetus, _IBM, _100XDev, _NPIT), and each matches the
  award it is linked from.
- LeetCode answers 403 to scripts, but its public GraphQL API confirms the
  profile `SahilD28` exists.
- LinkedIn answers 999 to every automated request and can't be verified
  without logging in. Flagged in the morning report for a manual click.
- README "Quality checks" updated to list the new reading-mode tests.

### Verification — final checks (08:00–08:09, no code change)

- X-ray mode on home and a case study renders tonight's new elements
  correctly (dateline `p.eyebrow`, the live clock spec, the outcome block,
  `dl.meta`). The HUD shows CLS 0.000 and there are no page errors.
- Fonts already use `font-display: swap` with metric-matched fallbacks; the
  favicon SVG adapts to dark tabs; `theme-color` follows the theme toggle
  and X-ray mode.
- The work index at 1100 px (dark) and About at 1024 px are clean.
- Case-study prose: LayerForge 337 words, RepoExplorer 322, RoadRakshak 170
  (below the 300–600 recruiter guides suggest). It's flagged for the owner,
  because new content can't be invented.

### Cycle 14 — the RoadRakshak case study gets its approach, from source (08:04–08:16)

- **Problem:** the RoadRakshak case study had 170 words of prose, against
  320–340 for the others and the 300–600 recruiter guides recommend. Its
  Approach section was one sentence.
- **Source:** the project's own public code, which the original brief allows
  ("Sahil's public GitHub repos"). The repo READMEs are boilerplate, so the
  facts come from `road-health-system/Cibil_Score_Model/road_cibil_scoring.py`,
  part of the scoring engine Sahil owned. Every claim was checked against the
  code:
  - a ten-measure Pavement Distress Index, with IRI weighted 0.22, alligator
    cracking 0.18, potholes/km 0.14 and rutting 0.12, each normalised against
    fixed ceilings (`DISTRESS_MAX`)
  - Pseudo-CIBIL = 100 − PDI
  - `RandomForestRegressor(n_estimators=200, max_depth=15)`
  - derived `road_age`, `years_since_rehab` and `traffic_stress`
    (ADT × truck%)
  - `shap.TreeExplainer`
  - `compute_hybrid_cibil(pseudo_weight=0.7, ml_weight=0.3)`
  - "Every phase is a pure, independently-testable function"
- **Change:** two paragraphs added to Approach, stating only those facts. No
  metrics were added: the script computes MAE/RMSE/R² at run time, but no
  verified values exist to quote. The page now has 301 words.
- **Flagged for the owner (not changed):** the scoring module's header calls
  it a "Maharashtra Central Road Condition Monitoring System", and the road
  registry screenshot lists Maharashtra districts. The site's summary says "a
  road-condition platform for India's national highways". Those are national
  highways, but the scope may be one state. The owner should confirm the
  wording.
- **Test reliability:** one full run of six reported 54/55. It didn't
  reproduce in five more runs (330 executions). The likely cause is the new
  email-wrap test measuring before the web font swaps in, so it now waits for
  `document.fonts.ready`. 10/10 repeats pass.
- **Checks:** 55 passed, 3 skipped. Contrast passes. Lighthouse RoadRakshak
  99/100/100/100 mobile and 100 ×4 desktop; CLS 0.

### Verification — RoadRakshak numbers against the project's data (08:13–08:18, no site change)

- `final_road_cibil_scores.csv` from the project repo has 16,312 rows (the
  site says 16,312 ✓) and 114 unique `highway_ref` values, 111 of them "NH…"
  (the site says "110+" ✓).
- Every row's district is one of nine in Maharashtra, so the summary's "India's
  national highways" overstates the geography. That's flagged with suggested
  wording in the morning report. The owner's framing wasn't changed
  overnight.
- Real outcome counts for an optional results line: Critical 221, Poor
  4,937, Fair 7,390, Good 3,764; final scores 17.53–94.86. Offered to the
  owner and not added: the app's A+–E bands differ from these categories, and
  a new metric deserves the owner's eye.
