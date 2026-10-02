# Research notes — overnight run, 2026-10-02

Principles learned, in my own words, and what each one means for this site.
No designs or assets are copied from any source.

## Recruiters and the first seconds

- **Developer Portfolio Guide 2026 (hakia)** — https://hakia.com/skills/building-portfolio/
  Recruiters skim for about 8 seconds, so the top projects, with role and
  stack, should be visible without scrolling. A good portfolio can be
  scanned in about 20 seconds.
  → *Here:* the hero describes the three projects in prose but never names
  or links them. Name each project in the first screen and link it to its
  case study.
- **Developer Portfolio Checklist: 20 Things Hiring Managers Look For (DEV)** —
  https://dev.to/_d7eb1c1703182e3ce1782/developer-portfolio-checklist-20-things-hiring-managers-look-for-388p
  Each project needs its name, a one-line description, the stack and
  demo/code links at a glance. Broken links and dead demos destroy
  credibility.
  → *Here:* feature blocks already have name, question, metric, role, spec
  line and links. Keep the links verified, since the test suite checks
  internal ones.
- **Dice: what tech hiring managers want** —
  https://www.dice.com/career-advice/your-first-resume-and-portfolio-what-tech-hiring-managers-really-want-to-see
  Context, problem-solving and communication matter as much as code. Explain
  the problem, the decisions and the value.
  → *Here:* the question → approach → result case-study structure is right.
  Keep summaries tight and scannable.
- **Sites Placed: software engineer portfolio examples** —
  https://sitesplaced.com/blog/best-portfolio-website-for-software-engineers
  Load in under 3 s. 68% of first views are on mobile. Test iOS Safari and
  Android Chrome widths.
  → *Here:* mobile is a first-class review target in every cycle (375 px
  captures).

## Award juries

- **Awwwards evaluation system** — https://www.awwwards.com/about-evaluation/
  Design 40%, usability 30%, creativity 20%, content 10%. At least 18 jurors,
  and outlier scores are dropped.
  → *Here:* usability counts for nearly a third, so craft never trumps
  reading. Every flourish must leave content immediately readable.

## Motion

- **Emil Kowalski, "Great animations"** — https://emilkowal.ski/ui/great-animations
  UI animations mostly under 300 ms, with ease-out for responsiveness. Never
  animate actions people repeat constantly (keyboard shortcuts). Animate
  transform and opacity at 60 fps. Keep everything interruptible. Overuse
  kills impact.
  → *Here:* state changes (hover, press, toggles) are already 150–280 ms.
  The scroll choreography is much longer: project text takes about 1.7 s
  before its CTA appears. That's worth compressing.
- **Rauno Freiberg, "Invisible details of interaction design"** —
  https://rauno.me/craft/interaction-design
  Frequent interactions should feel instant; novelty is for rare moments.
  Respond during the interaction, not after it. Motion should start from
  where its cause is (spatial consistency).
  → *Here:* the loupe and lens sweeps are rare, signature moments, which is
  right. Repeated hovers stay quick. Reveals should start from the element's
  own position (they do).
- **NN/g, "Executing UX animations: duration and motion characteristics"** —
  https://www.nngroup.com/articles/animation-duration/
  100–500 ms depending on distance and complexity. About 100 ms for simple
  feedback, 200–300 ms for bigger changes. Beyond 500 ms feels cumbersome.
  Entrances run a little longer than exits.
  → *Here:* above 500 ms is acceptable only for one-shot, non-blocking
  entrances. Even those shouldn't hold back the text people came to read.
- **Premium vs gimmicky (summary of several motion-design write-ups)** —
  https://cssanimation.rocks/principles/ ,
  https://uxplanet.org/animation-that-matters-adding-value-to-your-interface-65496fe4c182
  What separates premium from amateur is timing, easing and restraint. If
  you can't say why something moves, cut it.

## Typography

- **Readable line length and vertical rhythm for UI text** —
  https://artofstyleframe.com/blog/readable-line-length-vertical-rhythm-ui-text/
  Body text 45–75 characters per line, captions and UI 35–50. Longer lines
  need more leading (about +0.1 for every 10 characters over 65).
  → *Here:* body copy is capped at about 68ch. Check case-study prose and
  feature summaries at 1920 px.
- **Zell Liew, responsive typography** — https://zellwk.com/blog/responsive-typography/
  Let line height and the space scale follow the type size. Rhythm is a
  guide, not pixel law.

## Accessibility craft (round 2)

- **Sara Soueidan, accessible focus indicators** — https://www.sarasoueidan.com/blog/focus-indicators/
  Indicators need an area of at least a 2 px perimeter and 3:1 against
  adjacent colours, and 3:1 between focused and unfocused states. A two-tone
  ring (inner and outer) survives any background. Use an offset for
  breathing room. Test in forced-colours mode.
  → *Here:* the 2 px vermilion ring at a 3 px offset clears 3:1 on paper,
  ink, tints and coloured bands (verified by screenshot in cycle 3).
  Forced-colours mode is still to check.
- **WCAG 2.4.11 Focus Not Obscured (Minimum), AA** —
  https://www.allaccessible.org/blog/wcag-2411-focus-not-obscured-minimum-implementation-guide
  A sticky header must never fully cover the focused element.
  `scroll-padding-top` set to the header height is the usual fix.
  → *Here:* `scroll-padding-top: 5.5rem`, and the nav hides on scroll down.
  The Tab walk found no obscured stops.
- **W3C, Understanding 2.4.7 Focus Visible** — https://w3c.github.io/wcag/understanding/focus-visible.html
  `:focus-visible` gives keyboard users a ring without showing it on mouse
  clicks.

## Case studies (round 2)

- **How to write developer case studies recruiters understand (DEV)** —
  https://dev.to/brianyoung/how-to-write-developer-project-case-studies-recruiters-can-actually-understand-4oe4
  Project → my role → contribution → challenges → architecture →
  technologies → result, in 300–600 useful words. Use active verbs, state the
  role explicitly, and never invent metrics.
  → *Here:* the case studies follow problem → role → approach → result, with
  role and stack in the header meta. Check the word counts.
- **UX case-study structure / recruiter logic (uxfol.io and others)** —
  https://blog.uxfol.io/ux-case-study-structure/
  Recruiters scan for impact. Put role, goal and key outcome in an overview
  at the top, so the page can be skimmed in 60–90 s.
  → *Here:* the summary, role and stack are at the top. The key numbers come
  after a large cover, below the fold on desktop. Candidate cycle.

## Typography details (round 2)

- **WebKit, "Better typography with text-wrap: pretty"** —
  https://webkit.org/blog/16547/better-typography-with-text-wrap-pretty/
  `pretty` reworks only the last lines of a paragraph to avoid orphans and
  bad rag. `balance` is for headings only.
  → *Here:* `p, li, dd, figcaption { text-wrap: pretty }` and headings use
  `balance` already. Headlines that need identical wrapping in two copies
  force `wrap` (cycle-3 fix in the earlier pass).
- **A List Apart, "Web typography: numerals"** —
  https://alistapart.com/article/web-typography-numerals/
  Tabular lining figures for data that changes or aligns; oldstyle figures
  sit better in running text.
  → *Here:* metrics and counters use tabular lining figures (no layout shift
  while counting). Running text uses the font's default lining figures,
  which suits Newsreader's display role.

## Forced colours / high contrast (round 3)

- **Microsoft Edge blog, styling for forced colours** —
  https://blogs.windows.com/msedgedev/2020/09/17/styling-for-windows-high-contrast-with-new-standards-for-forced-colors/
  `@media (forced-colors: active)`. The browser replaces author colours with
  system colours, and backgrounds, box-shadows and background images are
  dropped. Use system colour keywords (`Highlight`, `HighlightText`,
  `CanvasText`) and `forced-color-adjust` sparingly.
  → *Here:* applied in cycle 5 to selected chips, pressed buttons, focused
  fields and current-page marks.
- **Sarah Higley, quick tips for high contrast mode** — https://sarahmhigley.com/writing/whcm-quick-tips/
  Never rely on a background or box-shadow alone to show state or focus.
  Use a border, outline or text decoration that survives.
  → *Here:* the input focus ring was a box-shadow (gone in forced colours),
  so it now gets a real outline there.
- **Harvard, "A deep dive into contrast themes"** — https://accessibility.huit.harvard.edu/news/2026/05/deep-dive-contrast-themes
  Contrast themes are used by low-vision users and people with
  photosensitivity or migraines. Test with the actual themes, light and
  dark.

## Craft benchmarks (round 3)

- **Josh W. Comeau, "The quest for the perfect dark mode"** — https://www.joshwcomeau.com/react/dark-mode/
  Respect the OS preference, persist the user's choice, and never flash the
  wrong theme on load (decide before first paint).
  → *Here:* already done with an inline script in `<head>` that also sets
  `theme-color`. Nothing to change.
- **Minimal developer portfolios (Really Good Designs, Gallereee and others)** —
  https://reallygooddesigns.com/developer-portfolio-examples/
  The best minimal portfolios come down to typography and spacing, not
  tricks. Interaction stays subtle and precise.
  → *Here:* confirms the editorial direction. Restraint stays the default
  for new ideas tonight.

## Resilience: slow networks, no JavaScript, print (round 4)

- **web.dev, "Preload critical assets"** — https://web.dev/articles/preload-critical-assets
  If too many resources are prioritised, effectively none are. Excess
  preloads hurt most on slow networks, where bandwidth contention is
  worst. Preload only a few high-value resources.
  → *Here:* cycle 7 removed the display-italic preload from pages that
  don't use it above the fold. Home's first paint on slow 3G dropped from
  3.7 s to 2.8 s.
- **DebugBear, "Common problems with rel=preload"** — https://www.debugbear.com/blog/rel-preload-problems
  Preloads compete with render-blocking CSS and LCP resources. Measure,
  don't assume.
  → *Here:* measured with a throttled filmstrip (slow 3G, 4× CPU) before
  and after.
- **Stuart Langridge, "Everyone has JavaScript, right?"** — https://www.kryogenix.org/code/browser/everyonehasjs.html
  JavaScript fails for many reasons other than being turned off: flaky
  mobile connections, CDNs and firewalls, ad blockers, extensions,
  unsupported syntax. The UK GDS found JS *failing* in about 1.1% of visits
  against 0.2% with it disabled (as summarised by the write-ups below).
  → *Here:* cycle 10. Phones had no navigation without JS, and six controls
  were dead. Now: real links, `(scripting: none)` fallbacks.
- **"When JavaScript fails" (Jason Godesky) / molily, "Progressive enhancement and JavaScript failure"** —
  https://medium.com/@jason.godesky/when-javascript-fails-52eef47e90db ,
  https://molily.de/javascript-failure/
  Build the baseline in HTML (links, forms), then enhance. A control that
  needs JS shouldn't render until JS can run it.
  → *Here:* Enlarge is now a link to the full image, enhanced into a
  lightbox. JS-only toggles hide under `@media (scripting: none)`.
- **Flavio Copes, "The complete guide to print CSS"** — https://flaviocopes.com/css-printing/ ,
  plus PDF-generation guides such as https://pdf4.dev/blog/css-print-styles-pdf-guide
  Print drops backgrounds, so text colour must work on white. Avoid breaks
  after or inside headings, and keep figures and cards whole. Test with
  three or more pages.
  → *Here:* cycle 9. Dark-theme printouts were near-invisible and the
  contact heading printed as slivers. Print now forces the light scheme,
  resets reveal offsets and keeps headings whole. Verified on 5–6 page
  PDFs.
