# DESIGN — Sahil Dhawane portfolio

> **Concept: “Taken apart.”** Each project opens as a working thing. Scroll, and
> it tips over and lifts apart into its real layers: the readable answer on top,
> the raw code, roads or bytes at the bottom. Keep scrolling and it slides away
> for the next one. Nothing has to be pressed to see any of it.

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

### Show it, don't say it

“I build tools that make opaque systems legible” is a claim, so the page acts it
out. One project fills the screen at a time, it can be used, and then it comes
apart:

| Project | Use it | Taken apart, top to bottom |
| --- | --- | --- |
| RepoExplorer | press a number, see the lines behind it | answer, call graph, search, code |
| RoadRakshak | drag the slider, light up the worst roads | answer, the team's platform, **the scoring engine**, roads |
| LayerForge | pick a finding, see its share and the fix | report, 29 rules, replay, one number |

Every plate is drawn from the real thing: Express's own source and calls, the
ten weights in the scoring code, the rule list, the report in the README.

**Say who built what.** On a team project the layer that is Sahil's carries “I
built this”, and the rest is credited to the team.

**Say what the data is.** The road shapes are real; the road conditions are demo
data, and the page says so wherever it shows a score.

### Why this look

- **A studio, not a theme.** The page is an even, cool grey (graphite at night),
  so the only colour comes from the work.
- **One signal.** Orange means the same in all three projects: this is what the
  tool found. Cited lines, roads to fix, bytes to remove.
- **A technical drawing.** The view is orthographic, with no perspective, like
  an exploded view in a manual. Labels line up with the plates exactly.

Two earlier versions are in git: cream paper with a light serif (`main`), and
black on road-sign yellow (`yellow`). The yellow one was too loud and too
crowded; this one says less and shows more.

---

## 3. Page structure

**Home:** headline and three projects as one stack, the projects one after
another on the bench, experience, the skills on their drum, recognition,
contact. The two long sections have a set length, whatever they hold. **Work:** one row per
project. **Case study:** the question, the number that matters, the real
screens, then problem, role, approach, result. **About:** the longer story.
Contact ends every page.

---

## 4. Design system

### Color

Defined once in `src/styles/tokens.css` with `light-dark()`.

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `--bg` | `#E9ECEE` | `#131517` | page |
| `--bg-2` | `#DDE2E5` | `#1E2225` | tags, hover |
| `--fg` | `#15181A` | `#EEF1F2` | text |
| `--fg-2` / `--fg-3` | `#3F474C` / `#555E64` | `#C0C7CB` / `#9AA3A9` | secondary, small print |
| `--signal` | `#FF8A3C` | same | what the tool found, and “I built this” |

Plates keep their own colours in both themes: mint for RepoExplorer, near-black
for RoadRakshak, blue for LayerForge. `npm run contrast` measures the text pairs.

### Typography

Mona Sans. Display sizes are set wide (116%) at weight 560 and tight; everything
else is normal width, 400 to read and 600 for names. Nothing below 14px except
on the plates, which are drawings. JetBrains Mono is for code only.

### Scroll does everything

People scroll; they don't press things to find out what they are. So plain
scrolling has to show all of it, and pressing only ever adds to it (use the
working part, pull a layer out, jump by name). An earlier version put the
projects side by side and asked for a swipe or a click: most of them would never
have been seen.

### The bench

The bench holds still while a project takes its turn: it arrives upright and
works, comes apart, its layers step forward one at a time, and it slides off as
the next arrives. The phases are four numbers at the top of `Bench.astro`. All
turns share at most 400svh (470 on a phone), so with more projects each turn is
a little shorter and the page is not longer.

Movement belongs to the browser: CSS animations on the section's own view
timeline, so everything moves on the compositor in the same frame as the scroll.
The first version set a variable from a scroll script, which was always a frame
behind and redrew the plates as they moved; that was the lag. Keep it this way:
no scroll listeners, nothing but `transform` and `opacity` in motion, and
`view-timeline-inset: 0px`, or the page's scroll padding shifts it all.

Each plate is its own flat transform, so nothing there needs a 3D scene. Open, a
plate shows its left side and bottom half, so what matters on it sits there.

On a phone the working part fills the screen and turns into the stack; the names
stand beside the plates and one sentence at a time runs below. Very short
screens, reduced motion and no JavaScript get every project in the page, one
after another. Browsers without scroll timelines make the same moves in steps.

### It shows itself

When a project arrives, its working part plays once: RepoExplorer steps through
its three sources, RoadRakshak raises the line and more roads light up,
LayerForge goes through its findings. It ends where it began, and stops for good
the moment somebody touches it. Each project also carries one number beside its
name, because a recruiter may only stay twenty seconds.

### Side projects

Things built to learn or for their own sake come after the three that carry the
argument, together, on one slide. Each is a small working phone in the app's own
colours: Natter answers and shows Sending, Sent, Seen; SwipeClean's photos can be
swiped, by the same rule the app uses. The label says why each was built, so
nobody mistakes them for the main work.

### The drum

The skills are slats on a drum, all of them on one turn. It rolls as you scroll,
and the slat that faces you says what it did in which project. A slat's colour is
its project's; white is shared, with a mark for each. It says what each did,
never how good Sahil is at it: no bars, stars or percentages.

Only what a project proves is on the drum, and the agentic tools used on all of
them, in plain grey. The list beside it (below it on a
phone) has everything at once for anyone who scans, with the one in front
marked, and what no project uses goes there as “Also”. This is the one dark
section, so the page has a change of light before its end.

One more skill is one more slat. They share the drum, so each gets narrower and
the section stays as long as it is. The drum is one animated element; the shade
on it is a second, still drum just outside. The slats round the back stay
visible to the browser, behind a core, because drawing each for the first time
as it came round cost a frame.

### Motion

The plates and the drum follow the scroll, and the hero stack opens once on
arrival. Presses answer in 140 to 160ms. No scroll reveals, no counting numbers.

---

## 5. Non-negotiables

- Everything on the page is true, and what is demo data says so.
- WCAG AA in both themes. Every working part runs by keyboard, and tabbing into
  one stands it upright again.
- Without JavaScript the text, map, code and findings are all there, and no
  control is shown that would do nothing.
- No trackers and no cookies.
