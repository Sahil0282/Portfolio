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
