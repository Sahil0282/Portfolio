# Sahil Dhawane — portfolio

A fast, static portfolio built with **Astro 7**. The concept is **“Legible”**: an
editorial surface with an x-ray layer underneath. Point at the headline and a lens
reveals the real letterforms; press **X** and the whole page shows how it's built.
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

1. Put screenshots in `src/assets/projects/` (16:10 PNGs look best; Astro
   converts them to AVIF/WebP at several sizes automatically).
2. Copy an existing file in `src/content/projects/`, e.g. `layerforge.md`, to
   `my-project.md`. The file name becomes the URL: `/work/my-project/`.
3. Edit the front matter. The build tells you exactly what's missing if a field is wrong:

   ```yaml
   title: My Project
   order: 4                      # position in lists (lower = first)
   featured: true                # show on the home page
   question: What does it answer?
   summary: One or two sentences on what it is.
   year: '2026'
   kind: Solo project            # or Team project
   role: One specific line about what *you* did.
   stack: [React, FastAPI]
   links:
     - label: Source on GitHub
       href: https://github.com/...
   metrics:                      # the first one is the headline number
     - value: 40% → 65%
       label: what the number measures
   accent: '#5b5bd6'             # the project's colour (6-digit hex): its stage,
                                 # case study, thumbnails, OG image. Pick it from
                                 # the product's own UI.
   cover:                        # or `terminal:` for CLI tools (real output only)
     src: ../../assets/projects/my-project-cover.png
     alt: Describe what the screenshot shows.
     label: my-project · home    # optional: the window title over the screenshot
     tone: dark                  # dark UIs sit on ink, light UIs on paper
   secondary:                    # optional: a second, smaller window in the scene
     label: execution flow       #   (a crop of another real screen, or real output)
     src: ../../assets/projects/crop-my-project-detail.png
     alt: What the crop shows.   #   or instead of src/alt: `code: |` with real text
     tone: dark
   pipeline:                     # optional: drawn as a diagram in "Approach"
     - step: Step name
       detail: What happens.
   gallery: []                   # optional extra screenshots
   ```

4. Write the story below the front matter using `## The problem`, `## My role`,
   `## Approach` and `## Result`. Each `##` becomes a numbered section; the
   pipeline diagram appears at the end of whichever section is titled
   “Approach”.

That's it. The home page, work index, sitemap, Open Graph image
(`/og/my-project.png`) and “next case study” links all update on their own.

To crop a detail from a real screenshot for `secondary`, add an entry to
`scripts/crop-screens.mjs` (exact pixel regions, no editing of the content)
and run `node scripts/crop-screens.mjs`.

### Change the hero headline

The headline is typeset at build time from the font's real outlines
(`src/lib/headline.ts`), so you edit it as data in `src/data/profile.ts` →
`hero.headline`. `break: true` ends a line on wide screens; `italic: true`
sets a word in italics; `lensWord` is the word the lens parks on.

### Fonts

Newsreader and JetBrains Mono (both SIL Open Font License) are self-hosted and
subset in `src/assets/fonts/`. To change weights or character sets, see
`scripts/fonts/build-fonts.sh`. To regenerate the favicon set: `npm run icons`.

---

## Architecture

```
src/
  content.config.ts        schema for the projects collection (validated at build)
  content/projects/*.md    case studies
  data/profile.ts          everything that isn't a project
  pages/
    index.astro            home
    work/index.astro       work index
    work/[slug].astro      case-study template
    about.astro, 404.astro
    og/[slug].png.ts       Open Graph images, drawn at build time
    sitemap.xml.ts, robots.txt.ts
  layouts/Base.astro       head, SEO, fonts, nav, contact, footer
  components/              Hero (loupe), LensHeadline, ProjectFeature,
                           ProjectScene + Window (tinted stage, framed real
                           screens), Figure, Terminal, Pipeline, Timeline,
                           StackMap (request route), Recognition,
                           ContactSection, Nav, Footer (wordmark lens), …
  lib/headline.ts          build-time typesetter (opentype.js → SVG glyphs)
  lib/og.ts                Open Graph renderer (glyph paths → SVG → sharp)
  scripts/                 small vanilla TS modules: theme, X-ray + HUD,
                           reveals, counters, magnetic buttons, tilt + cursor
                           badge (interactions.ts), mark lens, clock, copy
  styles/                  tokens.css (design system), base.css, xray.css
tests/site.spec.ts         Playwright + axe end-to-end checks
scripts/                   tooling: contrast.mjs (WCAG report), screenshots.mjs
                           (every page × width × theme), crop-screens.mjs,
                           make-icons.mjs, fonts/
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
  (`color-mix`, OKLCH relative colour), and `npm run contrast` verifies them.

---

## Quality checks

`npm test` builds the site, serves it, and checks every page on desktop and
mobile: HTTP 200, one `<h1>`, meta description and canonical, **axe WCAG 2.1 AA
with zero violations**, no console errors, no horizontal overflow, all internal
links resolve, the 404 page, theme persistence, X-ray mode and HUD, the lens,
the mobile menu, the stack-map trace, and the contact form (EmailJS request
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

Typefaces: [Newsreader](https://github.com/productiontype/Newsreader) by
Production Type and [JetBrains Mono](https://www.jetbrains.com/lp/mono/), both
under the SIL Open Font License (licenses in `src/assets/fonts/`).
