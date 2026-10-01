---
title: RepoExplorer
order: 1
accent: '#5b5bd6'
question: What does this codebase actually do?
summary: A full-stack RAG tool that answers plain-English questions about any public GitHub repository, citing the exact files and functions behind every answer and drawing the execution flow.
year: '2025'
kind: Solo project
role: Designed and built end to end, from the React front end and Express backend to the FastAPI retrieval service.
stack:
  - React 19
  - Vite
  - Tailwind CSS
  - React Flow
  - Node.js
  - Express
  - FastAPI
  - ChromaDB
  - sentence-transformers
  - BM25
  - Gemini 2.5 Flash
links:
  - label: Live demo
    href: https://repo-explorer-one.vercel.app
    note: Runs on a free-tier server, so the first request can take about 30 seconds to wake it.
  - label: Source on GitHub
    href: https://github.com/Sahil0282/repo-explorer
metrics:
  - value: 40% → 65%
    label: Hit@5, hybrid vs. pure vector
    note: 20 hand-written questions about expressjs/express
  - value: 0.375 → 0.500
    label: MRR@5 on the same benchmark
  - value: < 1 s
    label: p95 retrieval latency
cover:
  src: ../../assets/projects/repoexplorer-02-answer.png
  alt: RepoExplorer answering “What does res.send do differently for a Buffer, a string, and an object?” about the Express codebase, with cited functions beside the repository’s file tree.
  caption: An answer about expressjs/express, grounded in the functions it cites.
  label: repo-explorer · expressjs/express
  tone: dark
secondary:
  label: execution flow
  src: ../../assets/projects/crop-repoexplorer-flow.png
  alt: The execution-flow graph RepoExplorer generated for res.send, from the chunk-type check through Content-Length, ETag and freshness handling.
  tone: dark
pipeline:
  - step: Clone & parse
    detail: The Express backend clones the public repo on the server and uses Babel’s AST parser to pull out every function as its own retrievable chunk.
  - step: Embed & index
    detail: The FastAPI service embeds each function and stores it in a persistent ChromaDB collection.
  - step: Retrieve two ways
    detail: BM25 catches exact identifiers; dense vectors catch paraphrases. Reciprocal Rank Fusion (k = 60) merges the two rankings without score normalisation.
  - step: Answer with receipts
    detail: Gemini 2.5 Flash explains the retrieved code, citing files, functions and line numbers, and returns an execution-flow graph laid out with React Flow and Dagre.
gallery:
  - src: ../../assets/projects/repoexplorer-06-landing.png
    alt: RepoExplorer landing page with a single field for pasting a public GitHub repository URL.
    caption: Paste a public repository URL. No IDE, nothing to clone on your machine.
    tone: dark
  - src: ../../assets/projects/repoexplorer-03-executionmap.png
    alt: Auto-generated execution-flow diagram tracing res.send through content-type handling, Content-Length, ETag and freshness checks.
    caption: The Focus Map, showing the runtime path of res.send generated alongside the answer.
    tone: dark
  - src: ../../assets/projects/repoexplorer-05-gitevolution.png
    alt: Git Evolution panel showing a commit diff to res.send, with an AI summary of the Content-Length and Transfer-Encoding change.
    caption: Git Evolution, a function’s real commit history, diffed and summarised.
    tone: dark
description: RepoExplorer, a RAG tool by Sahil Dhawane that answers plain-English questions about any public GitHub repo with cited functions. Hybrid BM25 + vector retrieval lifted Hit@5 from 40% to 65%.
---

## The problem

Reading an unfamiliar codebase is slow. You clone it, grep for names you’re only guessing at, and piece together how one request travels through a dozen files. An AI chat window can shortcut that, but an answer you can’t trace back to the code isn’t worth much.

So the brief was simple: plain-English questions in, answers out, and every claim pinned to the file and function it came from.

## My role

Solo project. I designed the product, built all three services (the React front end, the Express backend and the FastAPI retrieval service) and wrote the benchmark that backs its retrieval design.

## Approach

Code search has a split personality. Some questions hinge on an exact identifier (`ETag`, `trust proxy`, a specific header name) that pure embedding search tends to miss. Others are paraphrased and conceptual, where keyword search falls flat. RepoExplorer runs both searches and fuses the rankings.

Around that core loop sit the features that make an answer checkable. Clicking a citation jumps to the highlighted lines (syntax-highlighted with Shiki), the Focus Map draws the runtime path, and Git Evolution summarises how a function changed across its commits.

The public deployment is hardened like a real service: CORS locked to an allowlist, tiered rate limits (5 analyses per 15 minutes, 30 queries a minute), path-traversal protection on file reads and strict GitHub URL validation.

## Result

I didn’t want “hybrid is better” to be a hunch, so I measured it. On 20 hand-written conceptual questions about real functions in `expressjs/express` (none of which name the target function or file), hybrid retrieval put the right chunk in the top five **65%** of the time, against **40%** for pure vector search with MiniLM embeddings. MRR@5 rose from 0.375 to 0.500, with p95 retrieval latency under a second.

Both methods ran against the same ChromaDB collection using the app’s production retrieval code, so the comparison is like for like.
