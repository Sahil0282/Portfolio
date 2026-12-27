---
title: RepoExplorer
order: 1
accent: '#3fa564'
question: What does this codebase actually do?
summary: A full-stack RAG tool that answers plain-English questions about any public GitHub repository, marks the exact lines that back each answer, and draws what happens step by step.
year: '2025'
kind: Solo project
role: Designed and built end to end, from the React front end and Express backend to the FastAPI search service.
stack:
  - React 19
  - Node.js
  - Express
  - FastAPI
  - Vite
  - Tailwind CSS
  - React Flow
  - Babel
  - tree-sitter
  - ChromaDB
  - BM25
  - Gemini API
links:
  - label: Live demo
    href: https://www.sahildhawane.in/repo-explorer
    note: Runs on a free-tier server, so the first visit can take about a minute to wake it.
    wake: https://repo-explorer-backend.onrender.com/api/wake
  - label: Source on GitHub
    href: https://github.com/Sahil0282/repo-explorer
metrics:
  - value: 33% → 77%
    label: Right code in the top five, against keyword search alone
    note: 30 questions about two repos it was never tuned on, minutes after opening them
  - value: 16 / 16
    label: The same test once a repo is fully indexed
    note: psf/requests, never used for tuning
  - value: '13'
    label: Languages read, from TypeScript and Python to Rust and Swift
cover:
  src: ../../assets/projects/repoexplorer-answer.png
  alt: RepoExplorer answering “What does res.send do differently for a Buffer, a string, and an object?” about Express, with three numbered citations and the lines behind the first one marked in orange in lib/response.js.
  caption: An answer about expressjs/express. Each number opens the lines that back it.
  label: repo-explorer · expressjs/express
  tone: light
secondary:
  label: flow
  src: ../../assets/projects/crop-repoexplorer-flow.png
  alt: Part of the flow RepoExplorer drew for a request to Express, from receiving the request to sending the response, with the file and lines behind each step.
  tone: light
credit: Web app, solo project
proof:
  value: 33% → 77%
  label: right code in the top five, against keyword search
plate:
  bg: '#cfe9d1'
  fg: '#12241a'
layers:
  - name: The answer
    made: React, Vite
    what: Every sentence carries a number, and every number opens the lines that prove it.
  - name: The call graph
    made: Express, Babel, tree-sitter
    what: Which function calls which, so an answer can follow a request from file to file.
  - name: The search
    made: FastAPI, BM25, ChromaDB, Gemini
    what: By name and by meaning. The right code makes the top five 77% of the time; keywords alone, 33%.
  - name: The code
    what: Any public GitHub repo. This is Express, and this one file runs past a thousand lines.
pipeline:
  - step: Read the code
    detail: The Express backend copies the repo and parses it with Babel and tree-sitter. It names every function, works out which one calls which, and matches each request a site sends to the server route that answers it.
  - step: Index in two stages
    detail: The FastAPI service has keyword search ready within seconds. Gemini embeddings follow in the background, the most-used functions first.
  - step: Search several ways
    detail: BM25 catches exact names, vectors catch paraphrases. Weighted Reciprocal Rank Fusion merges the rankings, then the call graph adds the steps before and after each match.
  - step: Answer with receipts
    detail: Gemini streams an answer from that code alone, citing line numbers as it writes. It then draws the flow, and the backend checks every link of it against the call graph.
gallery:
  - src: ../../assets/projects/repoexplorer-landing.png
    alt: RepoExplorer’s landing page. “Ask a repo how it works” and a field for a GitHub link on mint green, beside a printout of Express code with the cited lines marked in orange.
    caption: Paste a public GitHub link. Nothing to install, nothing to clone.
    tone: light
  - src: ../../assets/projects/repoexplorer-flow.png
    alt: The Flow view for “What happens to a request from the moment it arrives until the response is sent?”, five steps in plain words, each with its file and lines. One link is dashed.
    caption: Flow. What happens, in plain words. The dashed line marks a link the code doesn’t confirm.
    tone: light
  - src: ../../assets/projects/repoexplorer-uses.png
    alt: The Uses view for res.send in Express, listing 3 functions that use it, 5 it uses, and 32 places in the tests.
    caption: Uses. What a change to res.send would touch, read from the code without any AI.
    tone: light
  - src: ../../assets/projects/repoexplorer-history.png
    alt: The History view for res.send, with a short summary above a real commit, its pull request and the changed lines.
    caption: History. One function’s real commits, followed back through every edit.
    tone: light
description: RepoExplorer, a RAG tool by Sahil Dhawane that answers plain-English questions about any public GitHub repo and marks the exact lines behind each answer. Tested on repos it was never tuned on.
---

## The problem

Reading an unfamiliar codebase is slow. You clone it, grep for names you’re only guessing at, and piece together how one request travels through a dozen files. An AI chat window can shortcut that, but an answer you can’t trace back to the code isn’t worth much.

So the brief was simple: plain-English questions in, answers out, and every claim pinned to the lines it came from.

## My role

Solo project. I designed the product, built all three services (the React front end, the Express backend and the FastAPI search service) and wrote the benchmark that backs its search design.

## Approach

Code search has a split personality. Some questions hinge on an exact identifier (`ETag`, `trust proxy`, a specific header name) that pure embedding search tends to miss. Others are paraphrased and conceptual, where keyword search falls flat. RepoExplorer runs both and fuses the rankings.

Search alone finds one step of a story, though, and rarely the steps around it. So the backend also builds a call graph, following imports from file to file and each `fetch` on a site to the server route behind it. That graph brings the missing steps into the answer, and it keeps the AI honest: when the AI draws a flow, any link the code doesn’t confirm is shown as a dashed line.

The public deployment is hardened like a real service: CORS locked to an allowlist, rate limits (20 repos per 15 minutes, 15 questions a minute), path-traversal protection on every file read and strict GitHub URL validation. Repos are read, never run.

## Result

I didn’t want “hybrid is better” to be a hunch, so I measured it. The first version, tested on 20 questions about `expressjs/express`, took Hit@5 from 40% to 65% over pure vector search. Then I rebuilt the engine and made the test harder.

The test now has 64 plain-language questions about four real repositories, and none of them names the function that answers it. Two repos are for tuning. The other two are held out, like a test set in machine learning. On those, keyword search alone put the right code in the top five for **10 of 30** questions. RepoExplorer gets **23 of 30** in a new repo’s first minutes, before its embeddings are ready. With the index complete, it found the right code for all 16 questions about `psf/requests`.

These numbers say how often it finds the right code, not how often the written answer is right, and the sets are small, so I read them as a guide, not a guarantee. A further 114 automated tests run on every push.
