# Every project under one domain

`www.sahildhawane.in` is the front door. Each project keeps its own repository,
its own deployment and its own address, and also answers under a path here.
Visitors stay on `www.sahildhawane.in` the whole time.

## The map

| Path | Project | Repository | Really served by |
| --- | --- | --- | --- |
| `/` | Portfolio | `Sahil0282/Portfolio` | Vercel, project `portfolio` |
| `/repo-explorer` | RepoExplorer | `Sahil0282/repo-explorer` | Vercel, `repo-explorer-one.vercel.app`; its API stays on Render |
| `/road-rakshak` | RoadRakshak | `Sahil0282/RoadRakshak`, a fork of the team's `VedantChandore/RoadRakshak` | Vercel, `road-rakshak-ten.vercel.app` |
| `/natter` | Natter | `Sahil0282/flutter_chat_app` | Vercel, `natter-chat-delta.vercel.app`; its data stays in Firebase |

`sahildhawane.in` redirects to `www.sahildhawane.in`. DNS is untouched.

RoadRakshak is a team project, and the team's own copy at
`road-rakshak-three.vercel.app` belongs to a teammate's Vercel account. This domain
uses a separate copy, from Sahil's fork, because that one is ours to set up: the
team's expects a whole domain to itself. The two do not affect each other. To take
in the team's later changes, sync the fork on GitHub; it deploys by itself.

Not on the map, because nothing is running to send people to: FaceAi (its old
Vercel address is gone), Ticker (its server on Render is suspended), LayerForge
(a command-line tool) and SwipeClean (an iPhone app).

## How it works

1. A request for `/natter/...` reaches the portfolio's Vercel project.
2. No page of the portfolio has that name, so the rule in `vercel.json` passes
   it on to `natter-chat-delta.vercel.app/natter/...`. The address bar does not
   change. This is a rewrite, and it is part of the free Hobby plan.
3. Natter keeps its files in a folder called `natter`, so every script, picture
   and font is asked for under `/natter/` and can't be mistaken for another
   project's.

The same files answer at the project's own address too, so old links still work.

| Project | Where its path is set | Its own address |
| --- | --- | --- |
| RepoExplorer | `frontend/src/lib/base.js` (the build folder, the router and shared links follow it) | `frontend/vercel.json` sends everything to its page |
| RoadRakshak | `road-health-system/src/lib/base.ts` (Next.js `basePath`, data files and API calls follow it) | `next.config.ts` redirects the root to the path |
| Natter | `scripts/vercel-build.sh` (`--base-href /natter/` and the build folder) | `vercel.json` sends the root into the folder |

RepoExplorer's API only answers to sites it knows. `CORS_ORIGIN` on the Render
service `repo-explorer-backend` lists its own address and both forms of this
domain.

## Adding a project

Pick a short lowercase path, say `my-app`.

**1. Teach the project its path.** Its files have to be served under `/my-app/`.

- *Vite (React, Vue):* set `base: '/my-app/'` and `build.outDir: 'dist/my-app'`
  in `vite.config.js`, give the router `basename="/my-app"`, and use this
  `vercel.json`: `{ "rewrites": [{ "source": "/(.*)", "destination": "/my-app/index.html" }] }`
- *Next.js:* set `basePath: '/my-app'` in `next.config.js`. That covers pages and
  its own files, but not a `fetch('/api/...')` or `fetch('/data.json')` written by
  hand: put the path in front of those.
- *Flutter:* build with `--base-href /my-app/` into a folder called `my-app`.
- *Astro:* set `base: '/my-app'`.
- *Plain HTML:* put the files in a folder called `my-app`.

Look for links that start with `/` in its code, and for places that build a full
address from `window.location.origin`: both need the path in front.

**2. Its API.** If a browser calls an API on another address, add
`https://www.sahildhawane.in` to the origins that API allows.

**3. Cookies and saved data.** All projects here share one origin, so they can
see each other's cookies and local storage. Give a cookie `path: '/my-app'`, and
start storage names with the project's name (`my-app:session`).

**4. Check it at its own address first:** `https://my-app.vercel.app/my-app`.

**5. Add the route, on a branch:**

```bash
node scripts/route-project.mjs my-app https://my-app.vercel.app
```

It refuses a path the portfolio already uses. Then set the project's `Live demo`
link in `src/content/projects/` to `https://www.sahildhawane.in/my-app`, run
`npm test`, push the branch, try the preview, and merge. Add it to the map above.

## Undoing it

- **One project:** `node scripts/route-project.mjs my-app --remove`, commit, push.
  Its own address keeps working.
- **The whole thing, at once:** in Vercel, open the project, then Deployments, and
  choose Instant Rollback on the one before. Or `git revert` the commit.

The last versions from before paths existed: Portfolio `e64b5b2`, RepoExplorer
`ded2a3c`, Natter `5632666`.

## Good to know

- A path can only be used once. `work`, `about`, `og`, `_astro` and the names of
  the portfolio's own pages and files are taken.
- One origin also means one level of trust: only put your own projects here,
  never somebody else's code.
- Every visit to a project passes through the portfolio's Vercel project as well,
  so both count towards the free plan's usage.
