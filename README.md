# Sahil Dhawane — portfolio

A fast, static portfolio built with **Astro 7**. The concept is
**“Taken apart”**: each project opens as a working thing, and scrolling lifts it
into the layers it is made of. Press **X** and the page shows how it's built.
Design rationale and the full design system live in [`DESIGN.md`](DESIGN.md).

---

## Quick start

Requires **Node.js 22.12+** (tested on Node 26).

```bash
npm install        # install dependencies
npm run dev        # local dev server → http://localhost:4321
npm run build      # production build → dist/
npm run preview    # serve the production build locally
npm run check      # TypeScript + Astro diagnostics
npm test           # build + end-to-end checks (Playwright + axe)
```

First time running the tests on a machine: `npx playwright install chromium`.

---

## Deploy

The output is plain static files in `dist/`, so any static host works. No server, database or paid service is required.

**Vercel** (recommended): import the repo, keep the defaults (framework: Astro,
build `npm run build`, output `dist`). Add the environment variables below.
**Netlify:** build command `npm run build`, publish directory `dist`.
**Cloudflare Pages:** build `npm run build`, output `dist`.

The public URL (used for canonical links, Open Graph images and the sitemap) is
detected automatically on Vercel and Netlify. On a custom domain, set `SITE_URL`.

### Environment variables

Copy `.env.example` to `.env` for local development and add the same values in
your host's dashboard:

| Variable | What it's for |
| --- | --- |
| `PUBLIC_EMAILJS_SERVICE_ID` | EmailJS service (dashboard → Email Services) |
| `PUBLIC_EMAILJS_TEMPLATE_ID` | EmailJS template (dashboard → Email Templates) |
| `PUBLIC_EMAILJS_PUBLIC_KEY` | EmailJS public key (dashboard → Account) |
| `SITE_URL` | Optional. Your custom domain, e.g. `https://sahildhawane.dev` |

The EmailJS template receives `from_name`, `from_email`, `reply_to`, `topic` and
`message`, the same names the previous site used, so the existing template keeps
working. These keys are public by design (they ship in browser code). Restrict
allowed origins in the EmailJS dashboard.

**If the EmailJS variables are missing, the form still works:** it opens the
visitor's email app with the message pre-filled. The local `.env` in this folder
already holds the values from the previous site.

---

## Editing content

All content lives outside the layout code:

| What | Where |
| --- | --- |
| Name, links, availability, hero, experience, education, skills, awards, principles | `src/data/profile.ts` |
| Projects / case studies | `src/content/projects/*.md` |
| Screenshots | `src/assets/projects/` |
| Résumé PDF | `public/Sahil-Dhawane-Resume.pdf` (replace the file, keep the name) |

### Add a project

1. Copy `src/content/projects/_template.md` and rename the copy, e.g.
   `my-project.md`. The name becomes the address: `/work/my-project/`.
2. Put one screenshot in `src/assets/projects/` and name it under `cover:`.
   (A command-line tool can use `terminal:` with its real output instead, as
   `layerforge.md` does.)
3. Change the words. Every field is explained in the template, and the build
   says exactly what is missing if one is wrong.

That's it. The home page, Work page, case study, sitemap, share image
(`/og/my-project.png`) and “next case study” links update on their own.

**The page does not keep growing.** Scrolling goes through the projects one by
one, and together they share a set distance: five screens at most, reached with
the fourth project. The first five by `order` are taken
apart. Projects marked `side: true` share one closing slide, “Side projects”, up
to three of them in small working phones; beyond that it becomes a grid.
`featured: false` keeps a project off the home page but on the Work page. The
hero shows the first three.

**The one number to remember** stands beside the project's name: `proof:`, or else
the first of `metrics:`. A demo on free hosting that falls asleep can have
`wake:` under its link, an address that is fetched when a visitor reaches the
project, so the server is up by the time they press it.

**What it is taken apart into** is the `layers:` list, two to four of them. A
plate shows the layer's `image`, or its `code`, or else its name, in colours
made from `accent` (or set by `plate:`).

**A working part of its own** is optional. Without one the front plate shows the
headline number, the summary and the cover. To make one, add
`src/components/exhibits/my-project.astro` (same name as the project's file) and
it is picked up by itself (`scripts/show.ts` lets it play once on arrival); then run `node scripts/shoot-plates.mjs` with the dev
server on, to photograph it for the hero.
A side project's working part goes in `src/components/pocket/` instead, drawn in
`cqw` for a phone-shaped box, and tall screenshots go under `phones:`.

### Put a hosted project under this domain

`www.sahildhawane.in/repo-explorer`, `/road-rakshak` and `/natter` are separate
projects with their own repositories, passed on by `vercel.json`. The map, how it
works, how to add one and how to undo it are in
[docs/PROJECT-URLS.md](docs/PROJECT-URLS.md).

### Add a skill

Add one line under its group in `stack`, in `src/data/profile.ts`:

```ts
{ name: 'Redis', uses: { 'my-project': 'Keeps answers for a minute, so repeats are instant.' } },
```

It becomes one more slat on the drum, in the colour of its project (white if
several use it), and joins the list beside it. A tool you use on everything, rather than in one project, says so
with `daily: 'What I use it for.'`. `{ name: 'Redis' }` alone is fine
for something that is on the résumé but in none of the projects: it goes on the
list's “Also” line. The drum makes room: with more skills each slat gets a
little narrower, and the section stays at two and a half screens.

### More for a case study

More fields for a project: `secondary` (a second, smaller window),
`pipeline` (steps drawn as a diagram under “Approach”) and `gallery`. See
`repoexplorer.md` for all three.

To crop a detail from a real screenshot for `secondary`, add an entry to
`scripts/crop-screens.mjs` (exact pixel regions, no editing of the content)
and run `node scripts/crop-screens.mjs`.

### Change the hero headline

The headline is typeset at build time from the font's real outlines
(`src/lib/headline.ts`), so you edit it as data in `src/data/profile.ts` →
`hero.headline`. `break: true` ends a line on wide screens.

### Fonts

Mona Sans and JetBrains Mono (both SIL Open Font License) are
self-hosted and subset in `src/assets/fonts/`. To change weights or character
sets, see `scripts/fonts/build-fonts.py`. To regenerate the favicon set: `npm run icons`.

---

## Architecture

```
src/
  content.config.ts        schema for the projects collection (validated at build)
  content/projects/*.md    the projects: one file each (_template.md to start)
  data/profile.ts          everything that isn't a project
  pages/
    index.astro            home
    work/index.astro       work index
    work/[slug].astro      case-study template
    about.astro, 404.astro
    og/[slug].png.ts       Open Graph images, drawn at build time
    sitemap.xml.ts, robots.txt.ts
  layouts/Base.astro       head, SEO, fonts, nav, contact, footer
  components/              Hero, LensHeadline, Bench (every project) + Stage
                           (one of them), exhibits/, plates/, Drum (skills),
                           Rail (where you are in either),
                           ProjectScene + Window (tinted stage, framed real
                           screens), Figure, Terminal, Pipeline, Timeline,
                           Recognition,
                           ContactSection, Nav, Footer (wordmark lens), …
  lib/headline.ts          build-time typesetter (opentype.js → SVG glyphs)
  lib/og.ts                Open Graph renderer (glyph paths → SVG → sharp)
  scripts/                 small vanilla TS modules: theme, X-ray + HUD,
                           whose turn it is on the bench (bench.ts) and the
                           drum (drum.ts), road map, clock, copy
  styles/                  tokens.css (design system), base.css, xray.css
tests/site.spec.ts         Playwright + axe end-to-end checks
scripts/                   tooling: contrast.mjs (WCAG report), screenshots.mjs
                           (every page × width × theme), crop-screens.mjs,
                           make-icons.mjs, build-roads.mjs,
                           shoot-plates.mjs, fonts/
```

**Key decisions**

- **Kept Astro** (upgraded to 7.3): static output, zero JS by default, built-in
  image optimisation, typed content collections and a fonts API that generates
  metric-matched fallbacks (no layout shift when fonts load).
- **No UI framework or animation library.** Motion is CSS (transitions,
  scroll-driven animations, View Transitions) plus a few small TypeScript
  modules. Home ships about 8 KB of JavaScript (gzipped); the X-ray HUD (2 KB)
  loads only when X-ray mode is first switched on.
- **The headline is SVG glyphs, not a webfont.** The surface and the x-ray are
  geometrically identical, so the lens lines up to the pixel. The headline also
  paints before any font downloads.
- **Compositor-only lens.** The aperture moves with `transform` and its content
  with the inverse transform, so nothing repaints per frame.
- **`light-dark()` tokens.** One palette definition. Dark mode, the lens and X-ray
  mode are all just `color-scheme` flips.
- **Cross-document View Transitions** with no JS: a curtain (the new page
  rises over the old one) while the new page's entrance plays. Browsers
  without support navigate normally.
- **Per-project colour from one hex.** `accent` becomes `--p` on a `.p-scope`
  element; tints, text-safe and graphics-safe variants are derived in CSS
  (`color-mix`), and `npm run contrast` verifies them.

---

## Quality checks

`npm test` builds the site, serves it, and checks every page on desktop and
mobile: HTTP 200, one `<h1>`, meta description and canonical, **axe WCAG 2.1 AA
with zero violations**, no console errors, no horizontal overflow, all internal
links resolve, the 404 page, theme persistence, X-ray mode and HUD, the lens,
the mobile menu, that scrolling alone shows every project, layer and skill, and
the contact form (EmailJS request
mocked, so no email is sent). It also checks the reading modes in DESIGN.md §5:
printing (headings visible, dark text from a dark theme, no chrome), no
JavaScript (no dead controls, phone navigation, no placeholder clocks),
Windows High Contrast (selected states visible), and Increase contrast.

`npm run contrast` measures every text and graphics colour pair, including
each project's derived colours, and fails if anything drops below WCAG AA.

`node scripts/screenshots.mjs --base http://127.0.0.1:4331 --out screenshots/after`
captures every page at 375 / 768 / 1280 / 1920 in light and dark (needs a
running preview). `screenshots/` is git-ignored, so captures stay local.

Lighthouse (from a local production build). If something else is already on
4321, Astro silently picks another port, so pass one explicitly:

```bash
npm run build && npx astro preview --port 4331
npx lighthouse http://127.0.0.1:4331/ --preset=desktop
npx lighthouse http://127.0.0.1:4331/             # mobile profile
```

---

## Projects, taken apart

`src/components/Stage.astro` is one project on the home page. Its words are in
`src/content/projects/*.md`, the drawing on each plate is in
`src/components/plates/Plate.astro`, and the working part on top is in
`src/components/exhibits/`. After changing how a working part looks, photograph
it again for the hero and for phones:

```bash
npm run dev
node scripts/shoot-plates.mjs http://localhost:4321/
```

## The road map

`public/roads.bin` holds the 16,312 road segments behind the RoadRakshak
exhibit. Rebuild it from a checkout of that repo:

```bash
node scripts/build-roads.mjs <path to RoadRakshak>
```

The road shapes are real (OpenStreetMap, ODbL, credited on the page). The road
conditions behind the scores are demo data that the project generates, so the
page says so, and no text may present a score as a fact about a real road.

---

## Voice lines to review

Every fact on the site comes from the résumé, the previous site or the project
READMEs. These lines are written in your first-person voice (opinions, not
facts). Keep, edit or cut them:

- About headline: “I build software end to end, and I’m happiest when an opaque
  system finally reads clearly.”
- About: “…that’s the part of engineering I enjoy most.” and “…a team where I
  can own features end to end.”
- Principle 4: “I’d rather understand every hop than hand one off.”
- Hero lede: “I work end to end, from the retrieval pipeline to the last pixel.”
- RepoExplorer: “I didn’t want ‘hybrid is better’ to be a hunch, so I measured it.”

---

## Credits

Typefaces: [Mona Sans](https://github.com/github/mona-sans) by GitHub and [JetBrains Mono](https://www.jetbrains.com/lp/mono/), both
under the SIL Open Font License (licenses in `src/assets/fonts/`).
