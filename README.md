# Portfolio — Sahil Dhawane

**DESIGN FROZEN (2026-07-17).** Only content changes from here: screenshots,
metrics, links, the RoadRakshak role line. No theme changes, no effect
libraries (hard ban: GSAP/Lottie/ReactBits/Remotion/Three.js), no light
re-theme. Copy rule: the WORLD is nautical, the WORDS are engineering —
metaphor lives in visuals only; section headers stay plain ("01 — WORK"),
chart annotations (SURVEY N°, PLOTTING, YOU ARE HERE) belong to the drawings.

A navigator's sea chart in phosphor on deep ocean black. The page opens on
near-empty "uncharted" dark and draws itself into a full chart as you scroll —
because the thesis of the work is *I build tools that make opaque systems
legible*.

**The Opening Moment.** First load only: near-black with just the ship
bobbing → compass draws (0.4s) → the chart assembles around it (0.8s) → text
rises (1.4s), settled by 2.2s. Pure CSS keyframes gated by `html.intro`,
added pre-paint by a tiny head script (sessionStorage once-per-visit; any
scroll/click/key skips instantly; reduced-motion and no-JS load settled).
Entrance keyframes start at opacity 0.001 — content counts as painted, so
LCP stays 0.4s even with the intro playing.

**One character: the ship.** A ~24-path engraved gaff sloop (planking, layered
sails with seams, forestay/backstay/shroud rigging, bowsprit, orange pennant)
moors in the hero under "YOU ARE HERE", casts off as you scroll, sails the
plotted route through the project archipelago, and docks at the completed
chart in Contact. Six motions, all transform/opacity: bob, heel into course
changes (`--heel`), a dissolving wake gated by `.is-moving`, breathing bow-wave
foam, a faint swaying reflection, and a barely-visible mainsail flex. Reduced
motion: static ship, no trail. No other ships, no monsters, no mascots.

**The chart paper.** A fixed, static, build-time-generated SVG layer fills the
empty black with faint map furniture: open-water depth contours in the
corners, scattered soundings, rhumb lines from two compass points — all at
≤6% opacity so it never competes with text (`src/components/ChartPaper.astro`).

**Projects.** Full-paragraph descriptions with galleries (RepoExplorer,
RoadRakshak) or a terminal artifact (LayerForge — `artifact.lines` in
`data.ts`; markup: `$ ` prompt, `> ` query, ●/○ dots, `{{key}}` highlight).
An artifact-per-project variant (one-line descriptions, query→answer panels)
was tried on 2026-07-17 and reverted at Sahil's request — keep the full
descriptions. Screenshots render inside a browser-chrome frame (three dots +
label pill, teal hairline, `--shelf` panel) so dark captures never sit raw on
the dark page.

**Skills — constellation.** Three real-button controls (LANGUAGES / BACKEND &
WEB / DATA & INFRA; frontend folded into web, ChromaDB into infra). The
active category plots as labelled stars on a dashed route; switching fades
out and stroke-draws in (~250ms). Desktop and vertical-mobile layouts are
both generated deterministically at build time. Star "sounding" numbers are
decorative chart furniture, NOT proficiency scores. No-JS / reduced-motion:
all three render static, stacked, controls hidden.

**Recognition — expedition log.** A dashed leg grows down the section; each
entry is a stroke-drawn marker with the year as its coordinate label.

Built with **Astro** (static output), vanilla CSS, self-hosted subset fonts
(Archivo + IBM Plex Mono), and one inline script (~1.5KB gzipped). No WebGL,
no libraries, no scroll-jacking — native scroll drives everything.

## Commands

```bash
npm install
npm run dev       # dev server
npm run build     # static output → dist/
npm run preview   # serve the production build (http://localhost:4321)
```

## The voyage (projects section)

- **Desktop (JS on):** the stage pins at one viewport; scrolling pans the
  island strip west→east while the boat holds the bottom cruising lane,
  rising/falling and leaning with each route leg. A horizontal chart-index
  rail marks the island under survey; `PLOTTING · 02/03` ticks in the corner.
  Unpins after the last island.
- **Mobile (<900px):** no pinning — the strip is a native `scroll-snap`
  carousel of island cards (next card peeks in); the boat, smaller, cruises
  the top-starboard corner and still docks at the end.
- **No JS / reduced motion:** the DEFAULT layout is a static stacked chart —
  the script opts *in* (`.voyage--on`, `.boat--sail`), so the page is always
  fully readable. `@media (scripting: none)` shows all strokes drawn.

Implementation: a tall track + `position: sticky` stage; one rAF scroll
handler sets a single `--pan` custom property and the boat transform
(translate/rotate/scale only). Harbor heights live in TWO places that must
stay in sync: `HY` in `src/components/Projects.astro` (route SVG) and `HY` in
`src/layouts/Base.astro` (boat sampling).

## Adding a project (the scalability contract)

**Append one object to `projects` in [`src/data.ts`](src/data.ts). That's it.**
Each entry: `id`, `title`, `year`, `stack[]`, `description`, `role`, `metric`,
`links[]`, `images[]`, optional `transcript` (CLI projects render a terminal).
From that one object the site derives: the procedurally generated island
(seeded by `id`, drawn at build time by [`src/lib/island.ts`](src/lib/island.ts)),
the voyage slide, route leg and harbor, rail entry, survey numbering, the
`PLOTTING` count, the track height, and its place on the Contact completed
chart. 3 projects or 12 — nothing else changes.

## Design rules (hold these when editing)

- **Palette discipline:** `--phos` (teal) = drawn/active/links. `--flare`
  (orange) ONLY for measurements and "you are here" — currently 3 places: the
  boat's pennant, LayerForge's metric stamp, the terminal CRIT dot. TODO
  metrics render dim and only turn orange when a real number lands. Keep total
  orange ≤ ~6.
- **Motion:** transform / opacity / stroke-dashoffset only, 60fps. The bob and
  swell are compositor-only CSS animations. If a flourish breaks the perf
  budget, cut the flourish.
- Dark, single mode. No gradients, glow, glass, particles, logo grids, skill
  bars, contact form, or photo.

## Verified (production build, real Chrome — 2026-07-17, final design pass)

| Gate | Measured |
| --- | --- |
| Lighthouse (perf / a11y / BP / SEO) | **100 / 100 / 100 / 100** (intro playing) |
| LCP / CLS / TBT | **0.4s / 0 / 0ms** |
| Total transfer | ~89KB (fonts 64KB) |
| Opening moment | class at t≈0.3s, settled ≤2.4s, skip-on-scroll instant, no replay in-session |
| Skills toggle | aria-pressed tracks, stars stroke-draw on switch |
| Mobile 390px | no overflow; snap strip; vertical constellation legible |
| JS | one inline script, ~1.5KB gzipped |
| Voyage pan | verified via CDP: `--pan` 0→−200%, caption 01→03, stage pinned throughout |
| Boat | holds lane, ±4° leans on legs, parks 1px off the dock anchor |
| Mobile 390px | no overflow; snap `x mandatory`; boat top-corner lane |

Re-run Lighthouse after deploy:

```bash
CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
  npx lighthouse@12 <url> --preset=desktop \
  --only-categories=performance,accessibility,best-practices,seo
```

## Placeholders — visible on the page, do not invent (grep `TODO(` in src/data.ts)

1. **RoadRakshak — Sahil's specific role, one line.** Blocking (team project,
   shared credit). Also missing: description, year, stack, metric.
2. **RepoExplorer — one real metric** (accuracy or p50 latency).
3. **LayerForge — repo link** (publish pending). CLI by design — the terminal
   transcript is the visual.
4. **Resume PDF** hosted URL (`site.resume`).
5. **Impetus Hackathon** — out of how many teams.
6. **Screenshots** — 16:10 crops for RepoExplorer and RoadRakshak. When real:
   replace the `.ph` placeholder in `src/components/Island.astro` with an
   astro:assets `<Picture>` (explicit width/height, lazy) and point
   `images[].src` at the import. Keep total site weight under ~500KB.

## Notes / judgment calls

- Recognition kept as a compact section (real awards) — one include to remove.
- LayerForge/RepoExplorer role lines say "Personal project"; RoadRakshak's is
  a TODO because credit there is genuinely shared.
- Soundings, station networks and the boat's route are decorative chart
  furniture; every *claimed* number is real or a visible TODO.
