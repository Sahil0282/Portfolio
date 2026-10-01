I'm going to sleep now, and I'm handing you the whole night. Great work on the visual refinement pass. Commit it as part of the backup in Step 1.

YOUR MISSION
Research how the best websites in the world are designed, and keep improving my portfolio based on what you learn, in continuous cycles, until 9:00 a.m. local time. When I wake up, I want a polished, cohesive, near-perfect site, plus a clear report of everything you did.

I'm asleep, so do not ask me anything and do not wait for any reply. Make reasonable decisions, record your assumptions in the log, and keep going.

FIRST: SAVE THESE INSTRUCTIONS
Save this entire message, word for word, to OVERNIGHT_TASK.md in the project root. Every future session, including ones restarted by the watcher, must read it first and follow it exactly.

STEP 1: BACKUP (mandatory before any change; verify before continuing)
a) Folder backup: copy the whole project to a folder OUTSIDE it, e.g. ../portfolio-backup-<YYYYMMDD-HHMM>/ (exclude node_modules and build output). Verify the file count matches.
b) Git backup:
   - If this project is a git repo: commit all current work on a new branch `visual-refinement`, then create and switch to `overnight-improvements` for tonight's work.
   - If there is NO git repo here: find the repository at development/active/portfolio (check ~/development/active/portfolio first, then search the home directory). Back up into it WITHOUT touching its current branch, working files, or uncommitted changes: use `git worktree add` to create a new branch `backup/redesign-<YYYYMMDD-HHMM>` in a temporary location, copy this project into it (excluding node_modules, build output, and .git), commit, then remove the worktree so only the branch remains. Then run `git init` here and make an initial commit, so tonight's cycles have their own local history.
   - If neither exists, rely on the folder backup and note it in the log.
c) Never push anything to any remote. Never modify the backup folder or backup branches afterwards.
d) Record all backup locations and branch names at the top of OVERNIGHT_LOG.md.

STEP 2: AUTO-RESTART WATCHER (so the night continues if this session ends or hits the usage limit)
a) Resumable state: keep a CURRENT STATE section at the top of OVERNIGHT_LOG.md, updated after every cycle (finished, in progress, exact next steps). Commit after every successful cycle. Every new session starts by reading OVERNIGHT_TASK.md, OVERNIGHT_LOG.md and RESEARCH_NOTES.md, checking git status, finishing or reverting any half-done change, confirming tests pass, then continuing the loop.
b) Heartbeat: every session writes the current time to .overnight/heartbeat at least every 10 minutes, and before and after long commands. Write the first heartbeat before launching the watcher.
c) Write scripts/overnight-watcher.sh that:
   - Runs in a loop. If the heartbeat is older than 30 minutes, assumes the session has ended and starts a fresh headless session using the absolute path of the claude binary, -p with the prompt "Continue the overnight task. Read OVERNIGHT_TASK.md and OVERNIGHT_LOG.md first and follow them exactly.", and permissions that allow file edits, shell commands and web access without prompts.
   - When a headless session exits: if the output mentions a usage limit, parse the reset time and sleep until 5 minutes after it (if it can't be parsed, retry every 20 minutes). Otherwise wait 2 minutes and start a new session.
   - Uses lock files so only one watcher and one Claude session ever run at a time.
   - Logs every start, exit, sleep and restart with timestamps to logs/watcher.log.
   - Stops at 9:00 a.m., or immediately if a file named STOP_OVERNIGHT exists in the project root. After 8:45 a.m. it starts no new sessions, except one final wrap-up session if MORNING_REPORT.md is missing or outdated.
   - Stops and logs the reason if the same failure repeats 5 times in a row.
   - On macOS, keeps the machine awake while running (e.g. caffeinate).
d) Launch it fully detached (nohup or setsid) so it survives this session ending. Test it: process running, log being written, locks working, and a simulated stale heartbeat triggering the restart logic correctly (dry run, without spawning a duplicate session). Record its PID, log path and stop instructions in OVERNIGHT_LOG.md.

After Steps 1 and 2, print a short confirmation (backup paths, branches, watcher PID) and continue immediately. Do not wait for a reply.

STEP 3: RESEARCH DEEPLY AND CONTINUOUSLY
Search the web and read widely: design critiques, case studies, award jury comments, designer write-ups, and discussions among experienced practitioners. Cover:
- Visual design: typography (pairing, scale, rhythm, measure, optical details), grids, composition, white space, hierarchy, color, contrast, depth, texture.
- Motion: easing, choreography, timing, scroll-driven animation, transitions, micro-interactions, premium versus gimmicky.
- UX: the first 5 seconds, scanning patterns, navigation, storytelling, calls to action, what recruiters and clients look for in developer portfolios.
- Craft: hover, focus and cursor states, loading, error and 404 states, social cards, favicons.
- Responsive and touch design, accessibility (WCAG), performance (Core Web Vitals).
- Award-winning sites and portfolios (Awwwards, Godly, Siteinspire, CSS Design Awards, respected designers' and engineers' personal sites).
Record each useful source in RESEARCH_NOTES.md: URL, the insight in your own words, and how it applies to my site. Learn principles; never copy any site's design or assets.

STEP 4: THE IMPROVEMENT LOOP (repeat until the stop time)
1. Pick the highest-impact improvement, based on research and a fresh look at the site.
2. Screenshot affected pages BEFORE (375, 768, 1280, 1920px; light and dark).
3. Implement it.
4. Screenshot AFTER and compare honestly: genuinely better, or just different? If not clearly better, revert.
5. Run tests, production build, npm run contrast, and Lighthouse on affected pages.
6. All pass: commit with a descriptive message. Anything fails: fix or revert.
7. Log the cycle in OVERNIGHT_LOG.md: change, reason (cite the research), result, scores.
8. Update the heartbeat and CURRENT STATE, then start the next cycle with fresh research.
Every few cycles, review the whole site top to bottom as a first-time visitor and as a demanding creative director, so it stays cohesive rather than becoming a patchwork. When obvious improvements run out, research deeper and look harder: small details, edge cases, unusual screen sizes, slow connections, keyboard-only use, reduced motion, dark mode. Do not declare the job finished while time remains.

GUARDRAILS
- Quality floors at every commit: all tests pass; Lighthouse Performance 95+, Accessibility, Best Practices and SEO 100; zero layout shift; all contrast checks pass; full prefers-reduced-motion support.
- Keep content truthful. Improve wording, but never invent projects, metrics, employers, awards or testimonials.
- Keep everything that currently works working.
- Restraint is part of good design: removing something weak is as valuable as adding something new. No change for the sake of change.
- Never push, deploy, or change hosting or DNS. No paid services, trackers, or dependencies that need credentials.
- Never modify the backup folder, the backup branches, or the development/active/portfolio repo beyond creating the backup branch.
- Do not touch the other project's processes on ports 4321 and 9333. Stop any servers you start before a session ends.
- Ignore the Blender brief I pasted earlier by mistake.

MORNING REPORT
Keep MORNING_REPORT.md updated every few cycles, so it is complete even if the night ends unexpectedly. The final version must cover:
1. Backup locations and branches, and how to restore the backup.
2. The most valuable research insights, with sources.
3. Every change made, grouped by area, with reasoning.
4. Changes tried and reverted, and why.
5. Before-and-after screenshots of the biggest improvements (screenshots/overnight/).
6. Final Lighthouse, accessibility, contrast and test results.
7. Watcher summary: restarts, usage-limit pauses, and confirmation it has stopped.
8. What still needs my input, content or assets.
9. The exact command to run the site for review.
