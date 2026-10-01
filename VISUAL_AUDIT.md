# Visual audit — refinement pass

Reviewed: every page at 375 / 768 / 1280 / 1920, light and dark, plus the key
interactions (intro, lens, reveals, hovers, theme switch, X-ray, page changes).
Baseline captures: `screenshots/before/`. The brief for this pass is how the site
**looks, feels and moves**. Architecture, stack and content stay as they are.

The honest one-line verdict: **the hero is award-level; everything below it
is a well-typeset Word document.** The signature idea carries the first screen,
then the page falls into a repeating template: small label, two-line serif
title, grey aside, list of rows. That repeats five times on the same flat paper,
with one fade-up animation applied to everything. It looks competent. It doesn't
look designed, and after the hero nothing makes you stop.

---

## Section by section

For each section: where the eye lands first, whether it could belong to anyone,
whether there's a focal point, and whether it feels alive.

**Hero.** Eye lands on the headline and the black lens (correct). Distinctive,
yes: nobody else has this. Focal point is clear. It's alive, but only on first
visit. After that the lens sits still as a flat black disk that reads
as a *stain* on "opaque" to anyone who doesn't know to move the mouse. There's
a 200px dead band between the eyebrow and the headline on laptop and desktop
widths, and the top-right quadrant is empty.

**Selected work (the most important section on the site).** Eye lands on
the dark RepoExplorer screenshot, a flat black rectangle pasted onto paper.
Could belong to anyone: alternating "screenshot left / text right" rows are
the most common portfolio pattern there is. Every block has the same visual
weight: title, italic question, metric, paragraph, role, pill chips, button.
Nothing tells the three projects apart except their screenshots. No depth, no
colour identity, no motion beyond the global fade.

**Experience.** Eye lands on nothing in particular. It's a résumé timeline
left-aligned in a 64rem column, with half the screen empty at 1280 and up.
Generic.

**How I build.** Eye lands on the big title, then a grey table of words.
The "trace a project" interaction is the cleverest thing below the fold and
it's hidden behind three small pill buttons nobody will press. It looks flat.

**Recognition.** Eye lands on the vermilion "3rd / 2nd". It's the one
confident moment below the fold, but the numerals are only ~110px wide in cards
that could hold twice that. The certificate list is fine.

**Contact.** Eye lands on the title. The same paper, the same layout grammar;
the page just *stops*. A portfolio's last screen should feel like an ending.

**Footer.** Forgettable. Three mono labels and a paragraph.

**Case studies.** Eye lands on the huge title (good), then the header's right
half is empty until the meta rows. The cover is a screenshot on a flat mat, and
the page never uses the project's own character. All three case studies look
identical apart from the images. The "next case study" teaser is a thin row.

**Work index.** Three text rows and a sea of paper; the previews only exist
on hover. The page feels unfinished.

**About.** Competent editorial layout, but the same grammar again.

**404.** Charming (the outline drawing of the words), but static.

---

## Prioritized problems (highest visual impact first)

1. **Projects look pasted, not presented.** Flat screenshots on flat mats, no
   depth, no per-project identity, dark UIs read as black holes on paper.
   → Give each project its own colour, drawn from its product, on a tinted
   stage panel with an engineering-paper grid and a giant outline index
   number. Show the screenshots in real window frames with layered shadows and a
   second overlapping window cropped from another real screen. Entrance: the
   panel wipes in and the windows tilt up into place in 3D. On hover the
   composition tilts toward the cursor with depth parallax.

2. **One animation for everything.** Every paragraph, list row, card and
   image does the identical 28px fade-up, so nothing is choreographed.
   → A motion vocabulary with distinct verbs: *lines* (headings rise out of a
   mask with a slight rotation), *wipe* (images unveil with a clip-path while
   zooming from 1.12 to 1), *rule* (hairlines draw left to right: this is an
   engineering drawing), *pop* (small tokens spring in), *rise* (body copy), and
   *count* (numbers). Orchestrate them per group with explicit delays so every
   section enters in a deliberate order.

3. **The page is one flat colour and one repeated layout.** No tonal shifts,
   no full-bleed moments, no asymmetry.
   → Two inked full-bleed chapters: *How I build* and the closing *Contact +
   footer*, with grain and a soft vermilion light. Experience gets a sticky
   title column with the timeline scrolling beside it. The work header becomes a
   full-width statement. Recognition numerals get twice as big.

4. **Display type is timid for an editorial concept.** Section titles top out
   at ~84px with −0.018em tracking. Headings to body is under 5:1.
   → Display up to ~120px, −0.035em tracking, 0.94 leading. Body stays 18px.

5. **The signature moment stops being special after one second.** A parked flat
   disk, no sense of an optical instrument.
   → Make it a **loupe**: 1.4× magnification, a bezel with a slowly
   rotating focus ring, a crosshair and a soft cast shadow. The intro sweep
   follows a smooth spline with a springy settle instead of straight
   segments. Bookend it: the footer's giant wordmark reveals its own x-ray
   under a lens, and the 404's lens turns the outline drawing back into solid
   type.

6. **No depth or texture.** Everything sits on the same plane.
   → Subtle film grain everywhere, soft layered shadows on windows, radial
   light in inked chapters, and a warmer, more deliberate dark mode.

7. **Case studies don't feel like their project.**
   → Each case study inherits its project colour (section numbers, pipeline,
   TOC, metric arrows, cover stage). The header composition gets filled out, the
   entrance is orchestrated on load, and "next case study" becomes a full-bleed band
   in the *next* project's colour.

8. **Page transitions are a generic crossfade.**
   → A curtain wipe: the new page rises over the old one, which settles
   back. Cover and title morphs stay.

9. **The work index is sparse.**
   → Rows with always-visible framed thumbnails on project-colour stages;
   hover tints the row and tilts the thumbnail.

10. **"Trace a project" is invisible.**
    → When a project is traced, an animated request path draws through the
    layers it touched. When the section first scrolls into view, it demos
    itself once.

11. **Missing finish details.** No press states for touch, default
    scrollbars, images pop in, no reading progress, generic pill chips.
    → Press states everywhere, a styled scrollbar, images develop in as they
    load, nav reading-progress hairline, tags reset as a mono spec line.

12. **Hero composition.** Dead top band, empty top-right quadrant.
    → A masthead row: the eyebrow on the left, availability and live Pune time on
    the right. On scroll the hero drifts back with a soft parallax.

---

## Guardrails for this pass

- Motion: `transform` / `opacity` / `clip-path` only, 60fps, native scroll (no
  scroll-jacking or smooth-scroll library), everything disabled under
  `prefers-reduced-motion`.
- Budgets: Lighthouse performance ≥ 90 and accessibility ≥ 95 on every page;
  JS stays small and lazy.
- No invented content: every visual is either a real screenshot, real CLI
  output, or a pattern drawn in code.

---

## Rounds

Each round was judged against captures of every page at 375 / 768 / 1280 /
1920 in both themes, plus filmstrips of the motion (frames every 80–250 ms),
not against the code.

### Round 1 — projects, motion vocabulary, material (problems 1, 2, 6)

- Per-project colour (`accent` in front matter): RepoExplorer indigo,
  RoadRakshak saffron, LayerForge teal. Each project now sits on a tinted
  stage with an engineering-paper grid and a huge outline numeral. Its real
  screens appear in window frames with layered shadows, plus a second window
  cropped from another real screen (or real `--json` output for LayerForge).
- Scenes wipe in, then the windows tilt up in 3D. On hover they lean toward
  the cursor with depth parallax and a soft light; a "Case study" cursor
  badge appears.
- A motion vocabulary instead of one fade: `lines`, `rise`, `fade`, `wipe`,
  `rule`, `pop`, `tilt`, orchestrated per group with explicit delays. Page-load
  entrances use CSS-only `[data-enter]` (LCP-safe).
- Film grain over everything, layered window shadows, a richer dark palette,
  press states, a styled scrollbar, and images that develop in as they load.

### Round 2 — rhythm, the signature, identity everywhere (problems 3, 4, 5, 7–12)

- **Rhythm.**
  - Selected work opens with a full-width mega statement whose last line
    steps in.
  - The experience header is a sticky column, with the timeline scrolling
    beside it.
  - *How I build* and *Contact + footer* are full-bleed ink chapters: grain,
    vermilion light, a blueprint grid, and a sheet that opens from inset to
    full width as it scrolls in. In dark mode they become a lifted warm
    charcoal with a lit edge instead of disappearing.
- **The signature.**
  - The hero lens is now a loupe: 1.35× magnification, glass highlight,
    bezel shadow, a turning dashed focus ring and a crosshair.
  - Its intro glides along an arc-length Catmull-Rom spline and is chased by
    the same spring the pointer uses, landing with a ~2 px overshoot.
  - A masthead row shows live Pune time, and the stage recedes as you
    scroll away.
- **Bookends.**
  - The footer ends on the name set full-width from real glyph outlines,
    with its own x-ray lens. It sweeps once, then follows the cursor, reading
    out each word's real glyph and point counts.
  - The 404 inverts the idea: its lens shows solid type over the outline
    drawing and parks on "opaque."
- **How I build.** Tracing a project sends a packet down a rail in that
  project's colour. Each layer lights, and its tools underline, as the packet
  reaches it. A readout gives real counts.
  - On first view it traces each project once, in 4.5 s total so it needs no
    pause control. Any interaction stops it, and it never runs under reduced
    motion.
  - Only user-initiated traces are announced.
- **Case studies.**
  - The whole article wears its project's colour: scene cover, metrics, TOC
    marker, section numbers and pipeline.
  - The header has a load choreography and an outlined numeral.
  - The page ends on a full-bleed band in the *next* project's colour.
  - Enlarge still opens the full screenshot.
- **Work index.** Rows carry tinted thumbnail stages. On hover the colour
  wipes across the row, the window lifts and tilts, and an "Open" badge
  appears.
- **Details.** Recognition numerals arrive as outlines and pour full of ink.
  The nav has a scroll-driven reading-progress hairline. About gets an ink
  "Now" card, and its principles wear the colour of the project they cite.

### Round 3 — critique of round 2, fixes

- *Hero/404 lens misregistered on phones.* The surface (`h1`) inherited
  `text-wrap: balance` while its x-ray twin (`div`) wrapped greedily, so they
  broke lines differently. Headlines now force greedy wrapping.
- *Trace lit layers before the packet arrived.* A layout read inside `show()`
  flushed styles before the per-layer delays were set. All reads now happen
  first, then all writes, and JS owns the duration (CSS minified `1100ms` to
  `1.1s`).
- *Intro doubled back at the end.* The spline passed through "opaque"'s
  centre and then the park point beside it, so the path reversed. The
  redundant point was dropped, taking the overshoot from ~70 px to ~2 px.
- *Cover morph slid off screen.* A case study's cover starts below the fold,
  so the card shot downward mid-transition. The morph was removed; the
  curtain plus the header choreography carry the transition.
- *Hint text failed contrast mid-fade (Lighthouse, mobile).* Hints and
  readouts are now clip-wiped, never faded, so they're at full contrast from
  their first pixel.
- *0.03 CLS on case studies (desktop).* The italic question re-wrapped when
  Newsreader Display Italic arrived late. It's now preloaded (20 KB), and
  CLS is 0 everywhere.
- *Spec line used `aria-label` on a `<p>`* (axe: aria-prohibited-attr). It
  now uses a visually hidden sentence.
- *Contact CTA was timid.* The address is now set like a headline, with a
  live availability kicker.
- *Social cards ignored the colour system.* Each case study's Open Graph image
  now uses its project colour for the rule, lens and points, with a tinted
  wash and grid in the corner.

### Scores after the pass

Lighthouse (production build, mobile and desktop presets) on `/`, `/work/`,
`/about/` and all three case studies: **performance 99–100, accessibility 100,
best practices 100, SEO 100**. Total blocking time is 0 ms and CLS 0, with
LCP around 2.0 s on mobile and 0.5 s on desktop. That matches the baseline,
so the visual upgrades cost nothing measurable. Playwright + axe: 45 passed,
3 skipped by design (desktop- or touch-only checks). The 45 include new tests
for the stack trace (selective lighting, aria-pressed, announcement) and the
decorative lenses. `npm run contrast`: every text pair ≥ 4.5:1 and every
meaningful graphic ≥ 3:1, in both themes, for all three project colours.

Before/after stills are in `screenshots/before/` and `screenshots/after/`
(same file names), with motion filmstrips in each folder's `motion/`.

### Still weak

- Experience has two entries; the sticky column is most convincing when there's
  more to scroll past.
