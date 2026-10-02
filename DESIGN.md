# DESIGN — Sahil Dhawane portfolio

> **Concept: “Legible.”** The site is a beautifully typeset engineering
> document with an x-ray layer underneath it. The surface is calm, editorial and
> confident. Point a lens at it and you see how it's built.

This file records the creative direction, why it was chosen, and the design
system that every page is built from. If you change the system, change it here
first.

---

## 1. Who this is for, and what it has to do

**Sahil Arun Dhawane**: full-stack developer in Pune, B.Tech (E&TC) at VIT
Pune graduating May 2027, currently a Full Stack Developer Intern at Kadlag
Investment. Sahil builds web apps and AI tools end to end (React, Node/Express,
Python/FastAPI, RAG).

**Audience**: engineering managers and recruiters at product companies and
startups hiring for SWE internships and entry-level roles, plus founders
evaluating Sahil for projects. They are busy, often technical, and allergic to
fluff.

**The 30-second job.** In one screen: *who Sahil is* (name, role, city), *what Sahil
does* (one sharp thesis plus three concrete examples), *proof* (named projects,
real metrics, current role), *how to reach Sahil* (email / résumé within
thumb-reach). Everything past the first screen is depth for those who want it.

---

## 2. Creative direction

### The thesis we build on

Sahil's existing site had one genuinely distinctive line: **“I build tools that
make opaque systems legible.”** It's true of every project:

| Project | The opaque system | Made legible as |
| --- | --- | --- |
| RepoExplorer | an unfamiliar codebase | cited answers + an execution-flow map |
| LayerForge | a Docker image's bytes | per-layer attribution, measured fixes |
| RoadRakshak | the national highways in nine districts of Maharashtra | a 0–100 health score per segment |

A thesis that's *true of the work* is worth more than any visual trick, so the
whole design enacts it.

### Concepts considered

1. **“Signal from noise.”** A generative hero where a field of noisy tokens
   resolves into the name as you move. *Rejected:* scramble/decode text is a
   well-worn trope. It's decoration, and it says nothing about the work.
2. **“System map.”** The whole site as an interactive node graph of projects
   and skills, echoing RepoExplorer's execution map. *Rejected:* skill graphs
   get tangled fast (ironic, for a thesis about legibility), navigation
   suffers, and recruiters have to decode the UI before they can read the
   content.
3. **“Terminal / IDE portfolio.”** *Rejected:* a developer cliché that
   excludes non-technical readers and caps the ceiling on visual quality.
4. **“Legible” (chosen).** An editorial surface (serif, paper, ink,
   generous grid) with a schematic **x-ray layer** beneath it. Point at the
   headline and a lens reveals the actual letterforms: outlines, on/off-curve
   points, metric lines. Click the lens (or press **X**) and the whole page
   x-rays itself: grid, element specs and live performance numbers.

**Why it wins on all three goals:**
- *Professional*: the default view is a quiet, well-set document. Nothing
  blocks reading; the gimmick is opt-in and thematically earned.
- *Beautiful*: typography is the hero. A classic editorial serif at
  display size on warm paper with one confident accent.
- *Lively*: a signature interaction nobody else has (because it's *Sahil's*
  thesis), plus crafted micro-interactions everywhere a hand lands.
- *Memorable / shareable*: “press X on Sahil's site” is a sentence people repeat.

### The signature moment

**The x-ray loupe.** The hero headline is typeset **at build time from the font
file's real outlines** (opentype.js → SVG). Two perfectly aligned layers render:
the filled *surface* and a schematic *x-ray* (glyph outlines, TrueType points,
control polygons, glyph cells, baseline / x-height / cap-height guides). A
circular loupe follows the pointer, magnifies 1.35× and shows the x-ray
through it. A readout names what it's inspecting (`h1 › "opaque" · 6 glyphs ·
128 pts`). It looks like an instrument: a glass highlight, a bezel shadow, a
slowly turning dashed focus ring and a centre crosshair.

- On load (first visit per session) a target glides along an arc-length
  Catmull-Rom spline through the first words to **"opaque"**. The loupe
  chases it on the same spring the pointer uses, so it drags slightly and
  settles with a ~2 px overshoot.
- On touch devices the loupe is parked and draggable, and drifts gently when idle.
- Clicking the loupe flips the **entire site into X-ray mode** with a circular
  reveal from the click point (View Transitions). X-ray mode shows the 12-col
  grid, element outlines with their real rendered sizes, and a HUD of live
  metrics measured from the running page (LCP, CLS, requests, transfer, DOM
  size, FPS). Everything shown is measured, never faked.
- **Bookends.** The footer ends on the name set full width from real glyph
  outlines, with its own small x-ray lens. It sweeps once when it comes into
  view, then follows the cursor, reading out each word's glyph and point
  counts. The **404** inverts the idea: the headline is drawn as its x-ray,
  and the lens parks on "opaque.", where solid type shows through.
- Reduced motion: no sweeps, drift or springs. Lenses are static (the 404's
  is parked), and the mode switch is an instant swap.

Engineering note: every lens is compositor-only. The aperture moves with
`transform` and its content moves with the inverse `transform` (plus the zoom),
so nothing repaints per frame. Two headlines can share a page because glyph
`<defs>` are namespaced (`idPrefix`).

---

## 3. Story structure

**Home** (`/`). The rhythm alternates paper and ink, wide and narrow.
1. *Hero*: a masthead row that complements the nav rather than repeating it
   (the role and city on phones and tablets; from 64em, where the nav shows the
   role, just a dateline, "Pune, India", against the live local time), the
   thesis headline with the loupe, a lede that names and links the three
   projects in their colours, current role + availability, CTAs. As you scroll away the stage
   recedes (it sinks a little slower than the page and dims).
2. *Selected work*: a full-width statement ("Three opaque systems, / made
   *readable*."). Then three feature blocks, each in its **project colour**, led
   by the question it answers, with a real metric, role, spec line and a scene
   (tinted stage, framed real screens, outline numeral).
3. *Experience*: the header holds still in a sticky column while the timeline
   scrolls past; the current role's node breathes.
4. *How I build*: an **ink chapter**. The stack is laid out as a request's
   route: a rail with a node per layer. Pick a project and a packet travels
   the rail in its colour, lighting each layer and underlining the tools it
   used. On first view it traces each project once (4.5 s).
5. *Recognition*: podium numerals that arrive as outlines and pour full of
   ink; certificates as a quiet list, each linked to proof.
6. *Contact + footer*: one closing **ink chapter**. The email is set like a
   headline, followed by a form, profiles and résumé, then the wordmark lens.

**Case study** (`/work/[slug]`): the whole article wears the project colour.
Question → summary with the **headline number** ("…, in one number") beside
the meta (role, year, stack, links), so the outcome is in the first screen →
cover scene (with Enlarge) → the remaining numbers → Problem → My role →
Approach (diagram + steps) → Result → figures → a full-bleed band in the
**next** project's colour.

**Work** (`/work/`): one row per project with a tinted thumbnail stage; hover
wipes the row's colour in and lifts the window.

**About** (`/about`): story beside an ink "Now" card. Then how I work
(principles, each in the colour of the project it cites), experience +
education, skills, recognition, résumé.

**404**: "This page is opaque.", drawn as an x-ray, with the inverted lens.

---

## 4. Design system

### Color

Warm paper, deep ink, and one site accent: **vermilion**, the colour of an
editor's redline. Each project adds one colour of its own. Depth comes from
material, not from extra hues: film grain, layered shadows on windows, soft
radial light in ink chapters. There's no glass and no decorative gradient
text.

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `--bg` | `#F2EFE8` | `#100F0D` | page |
| `--bg-2` | `#E9E5DB` | `#191815` | mats, raised panels |
| `--bg-3` | `#DFDACD` | `#24221E` | hover fills |
| `--fg` | `#16140F` | `#EDE9E0` | primary text (16.0 / 15.8 : 1) |
| `--fg-2` | `#4A463E` | `#BDB8AC` | secondary text (8.2 / 9.7 : 1) |
| `--fg-3` | `#6B665C` | `#928C81` | meta text (5.0 / 5.7 : 1) |
| `--line` | `#D6D1C5` | `#2A2824` | hairlines (decorative) |
| `--line-2` | `#BDB6A7` | `#3D3A34` | stronger rules, input borders |
| `--accent` | `#E0421F` | `#FF5C3D` | graphics, large text, focus (≥ 3:1) |
| `--accent-fg` | `#B5331A` | `#FF6E52` | small accent text (5.3 / 6.9 : 1) |
| `--selection` | accent at 30% | | text selection |

**Project colours.** Each project's front matter sets one `accent`
(RepoExplorer `#5B5BD6` indigo, RoadRakshak `#C98A12` saffron, LayerForge
`#1B8A7A` teal). An element sets `--p` and carries `.p-scope`, which derives
the rest *on that element*:

| Derived | How | Use |
| --- | --- | --- |
| `--p-soft` / `--p-mid` / `--p-line` | `color-mix(oklab)` with `--bg` at 12 / 32 / 45% | stages, bands, hover fills, outline numerals |
| `--p-ink` | OKLCH L clamped dark on paper, light on ink | text in the project colour (≥ 6.8:1 everywhere) |
| `--p-bright` | OKLCH L +0.12 on ink | readouts and glows on dark surfaces |
| `--p-strong` | OKLCH L ≤ 0.6 on paper | meaningful graphics: pipeline, markers, filled controls, metric arrows (≥ 3.5:1) |

**Ink chapters** (`.ink`) flip `color-scheme`, so every token inverts. On a
dark page they can't get darker, so they lift instead: `#1B1916` surface, a
lighter line set and a lit top edge. **X-ray surfaces** are always the inverse
of the current theme.

Every ratio above is measured by `npm run contrast`, which also derives each
project's colours exactly as the CSS does and exits non-zero if any pair drops
below AA. Primary buttons are **ink**, not accent:
paper-on-vermilion fails AA for small text.

### Typography

Two families, both SIL Open Font License, self-hosted and subset (121 KB for
all five files; a page only downloads the faces it uses):

- **Newsreader** (Production Type), cut into static optical sizes, which are
  about 2.5× smaller than shipping the full `opsz` axis:
  - *Newsreader* (text, opsz 18): variable `wght 400–600` roman + 400 italic.
    Body copy, leads, UI prose.
  - *Newsreader Display* (opsz 60): 400 roman + italic. Both are preloaded,
    because italic display (case-study questions, page titles) is above the
    fold on most pages.
  - The hero, footer and 404 headlines use **SVG glyph outlines generated at
    build time**, not a webfont (see §2).
- **JetBrains Mono**: variable `wght 400–600`. Labels, UI, numbers, x-ray
  annotations, terminal transcripts. The machine voice to Newsreader's human
  one.

| Step | Size (fluid) | Line height | Tracking | Face |
| --- | --- | --- | --- | --- |
| hero | fit to the longest line, ≤ 152px | 1.02 | −0.008em | SVG glyphs |
| `--t-mega` | 50 → 152px | 0.90 | −0.042em | Display: work statement, page titles, next-project band |
| `--t-display` | 44 → 104px | 0.96 | −0.032em | Display: section titles |
| `--t-h2` | 36 → 68px | 1.04 | −0.022em | Display |
| `--t-h3` | 24 → 32px | 1.18 | | Newsreader 500 |
| `--t-lead` | 20 → 26px | 1.4 | | Newsreader |
| `--t-body` | 17 → 18px | 1.6 | | Newsreader |
| `--t-small` | 15px | 1.5 | | Newsreader |
| `--t-mono` | 12px, caps | 1.45 | +0.06em | JetBrains Mono 450 |

The type hierarchy is deliberately steep: headings run 6–8× body size, not 4×.
Italic is the *only* emphasis inside display type (never a coloured keyword).
Arrows are drawn icons, never font glyphs (Newsreader has none). Numbers use
lining, tabular figures. Headlines force greedy wrapping, because a surface
and its x-ray twin must break at the same words.

### Space, grid, shape

- **Spacing** (4px base): 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96 · 128 · 176.
- **Section rhythm**: `clamp(96px, 12vw, 176px)` between major sections.
  Contact and footer share a sheet, so the gap between them is a beat, not a
  break.
- **Grid**: 12 columns; gutter `clamp(16px, 1.6vw, 28px)`; outer margin
  `clamp(20px, 5vw, 80px)`; content max 1600px. Body copy never exceeds
  ~68ch. Asymmetry is used on purpose: features alternate sides, the work
  statement's last line steps in, and experience splits 5 / 6 columns.
- **Radius**: a document's corners. `2px` for buttons and inputs, `4px` for
  mats and stages, and `clamp(6px, 1.6cqi, 10px)` for app windows, which are
  real screens with real corners. Ink sheets use `clamp(20px, 3vw, 44px)`;
  `999px` is only for dots, chips and round controls.
- **Lines**: 1px hairlines divide sections like rules on a printed page. Rules
  that matter draw themselves in.
- **Depth**: `--shadow-window` is layered like real light (contact, near,
  far). The loupe's bezel and the next-project arrow cast soft shadows.
  Film grain sits over everything (one static, composited layer) and is
  baked into the ink sheets.

### Motion

| Token | Value | Use |
| --- | --- | --- |
| `--ease-out` | `cubic-bezier(.16,1,.3,1)` | arrivals, reveals |
| `--ease-out-quart` | `cubic-bezier(.25,1,.5,1)` | UI settles |
| `--ease-in-out` | `cubic-bezier(.76,0,.24,1)` | wipes, rules, page turns, pours |
| `--ease-emph` | `cubic-bezier(.2,0,0,1)` | decisive changes |
| `--ease-spring` | `linear()` spring | press states, toggles, arrows |
| `--ease-pop` | `linear()` overshoot | tokens, nodes, cursor badge |
| `--dur-1 … --dur-5` | 150 · 280 · 560 · 1000 · 1400ms | |

**Vocabulary.** Sections enter as choreographed groups, not identical fades. A
`[data-reveal-group]` gets `.is-in` once as it scrolls in; its children
declare a verb and a delay (`style="--d: 240ms"`):

| Verb | What it does | Used for |
| --- | --- | --- |
| `lines` | each line rises out of a mask with a 3° tilt | headings |
| `rise` | lift 20px + fade | copy, rows |
| `fade` | opacity only | labels, numerals |
| `rule` | a hairline draws left to right | section rules, podium lines |
| `wipe` | clip-path unveil (+ an optional inner zoom) | stages, thumbnails |
| `pop` | spring scale-in | nodes, arrows, tokens |
| `tilt` | windows swing up in 3D | project windows |

Above the fold, `[data-enter]` plays the same verbs once on load with CSS
alone, starting at opacity .001 so LCP still counts the paint.

**Scroll-driven** (CSS `animation-timeline`, compositor): ink sheets open from
inset to full width; the hero recedes; the timeline spine and pipeline line
draw; project scenes drift; the footer wordmark rises; the nav carries a
reading-progress hairline.

**Pointer** (fine pointers only, off under reduced motion): magnetic primary
buttons; project scenes tilt toward the cursor with depth parallax and a moving
light; a label badge replaces the cursor over cards ("Case study", "Open",
"Next"); lenses spring after the pointer.

Principles:
1. **Motion explains structure.** Things arrive in reading order; nothing
   moves unless it tells you something (arrival, state, relationship, path).
2. **Enter slow, leave fast.** Reveals take 0.9–1.4s; state changes take
   150–280ms. Press states dip in 90ms and spring back.
3. **Compositor only** (`transform`, `translate`, `scale`, `rotate`,
   `opacity`, `clip-path`). Use individual transform properties so CSS and
   JS motion never overwrite each other. 60fps, no scroll-jacking, native
   scroll. Batch layout reads before style writes.
4. **Never fade text that must be read.** Hints and readouts wipe in with
   `clip-path`, so they are at full contrast from their first visible pixel.
5. **Bounded autoplay.** One-shot demos (the loupe intro, the stack trace,
   lens sweeps) each finish in under 5 seconds and stop on any interaction.
   The only loops are the availability pulse, the focus-ring turn and the
   touch-only lens drift, which pauses off-screen.
6. **Reduced motion is a first-class design.** Everything is shown in its
   final state immediately: numerals filled, lenses parked, no transitions.

**Page transitions** use native cross-document View Transitions: a curtain. The
new page rises over the old one, which settles back and dims, and the new
page's own entrance plays as it arrives. Shared-element morphs were tried and
removed, because a case study's cover starts below the fold. Browsers without
support just navigate.

### Components (inventory)

Nav (hide-on-scroll, reading progress, mobile sheet) · Theme toggle (circular
reveal) · X-ray toggle + HUD · Lens headline (surface / x-ray, namespaced
defs) · Mark lens (footer, 404) · Button (ink / outline / text; magnetic;
press dip) · Arrow link (drawn underline) · Section header (default / mega /
stacked) · Project feature · Project scene (stage, windows, outline numeral;
card / cover) · Window (app chrome that scales with its container) · Figure
(mat + caption, lightbox) · Terminal (real transcripts only) · Pipeline ·
Metric (count-up) · Timeline (container-query layout) · Stack map (route,
packet, readout, demo) · Recognition (pour numerals) · Contact form · Footer
(wordmark lens, local time) · Cursor badge · Ink chapter (`.ink`,
`.ink--end`, `.ink--static`).

---

## 5. Non-negotiables

- **Content honesty.** Every fact comes from the résumé, the previous site or
  Sahil's own public repos. No invented metrics, employers, testimonials or
  quotes. Voice lines (opinions in first person) are marked in the README for
  Sahil's review.
- **Accessibility**: semantic landmarks, one `h1` per page, skip link,
  visible focus (2px accent, 3px offset), keyboard paths for everything,
  WCAG AA contrast for text and 3:1 for meaningful graphics (checked by
  `npm run contrast`), real alt text, `prefers-reduced-motion` honored, and
  live regions that announce only what the user asked for.
- **Performance budget**: Lighthouse performance ≥ 95 and accessibility, best
  practices and SEO = 100 on every page, mobile and desktop (currently 99–100
  and 100). CLS 0, TBT 0.
  Fonts < 170KB total; images AVIF/WebP with explicit dimensions. Heavy things
  (x-ray HUD, lightbox) load on demand. Visual upgrades must not cost these.
- **Everything works.** No dead links, no “coming soon”. The contact form
  sends through EmailJS when configured and falls back to the visitor's mail
  app when not.
- **Every reading mode works.** The design must survive the ways people
  actually read it, and each mode has a test:
  - **No JavaScript** (blocked, or the bundle failed on a bad connection):
    content and navigation are plain HTML. Controls that need script (X-ray,
    theme, trace, Copy) and the live clocks hide under
    `@media (scripting: none)`, never shown dead. Enlarge is a link to the
    full image. Phones show the page links directly.
  - **Print** (a recruiter saving a case study as PDF): paper colours from
    any theme, reveal offsets reset, chrome and decoration hidden, buttons
    as outlines, headings and figures never split. (Reset motion offsets with
    the individual `translate` / `rotate` / `scale` properties only. A
    `transform` declaration in the same rule lets the minifier fold them
    away.)
  - **Windows High Contrast** (`forced-colors: active`): selected and focused
    states use system colours (`Highlight` / `HighlightText`) and real
    outlines or underlines, never a fill or box-shadow alone.
  - **Increase contrast** (`prefers-contrast: more`): secondary text and
    rules step up (fg-3 to 8.2:1 on paper) and the grain is dropped.
  - **Reduced motion**: everything shows in its final state, with no
    transitions.
  - **Slow networks**: preload only what the first screen uses. The display
    italic is preloaded only on pages that set italic display above the fold
    (`Base`'s `italicDisplay` prop).
