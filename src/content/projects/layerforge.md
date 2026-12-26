---
title: LayerForge
order: 3
accent: '#4fa8d8'
question: Why is my Docker image this big?
summary: A local-first, fully offline CLI that reads a Docker or OCI image layer by layer and explains why it’s the size it is, what risks it carries and exactly what to change, with the bytes each fix saves.
year: '2026'
kind: Solo project
role: Designed and built end to end, including the archive reader, layer replay, rule engine, reports and tests.
stack:
  - Node.js (ESM)
  - Commander
  - dockerode
  - tar-stream
  - Zod
  - Vitest
links:
  - label: Source on GitHub
    href: https://github.com/Sahil0282/LayerForge
credit: Command-line tool, solo project
proof:
  value: 29 rules
  label: behind every report, checked by 245 unit tests
metrics:
  - value: '29'
    label: deterministic rules
    note: pure, synchronous, no I/O
  - value: '245'
    label: unit tests
  - value: 84%
    label: line coverage
terminal:
  title: layerforge analyze my-app
  source: Excerpt from the LayerForge README. The image is a single-stage Python build that installs build tools, skips .dockerignore, keeps its pip cache and bakes a secret into ENV.
  lines: |
    $ layerforge analyze my-app

      Health 47/100 (F)   Security 0 · Efficiency 92 · Size 65
      ↳ security: 4 critical, 2 medium (−136) · efficiency: 2.1% of shipped bytes never used · size: 289 MB provably removable

      WASTED SPACE — ships with every pull, invisible at runtime
        11.1 MB  /tmp/big.tgz (added L12, deleted later)
        2.44 MB  /var/cache/debconf/templates.dat (overwritten; final copy L3)
        ...

      ✖ LF-SEC-004 · critical  Secrets baked into image ENV
        1 ENV variable contains a recognizable credential (API_SECRET_KEY)
          — API_SECRET_KEY · Stripe live key: sk_liv…

      ✖ LF-OPT-008 · high  Files ship with the image but are invisible in the final filesystem
        24.6 MB (2.1% of shipped file bytes) never appear in the running container
        save ~24.6 MB (high confidence)
        fix:
          RUN curl -O big.tgz && tar xf big.tgz && rm big.tgz   # one layer, nothing ships

      ▲ LF-OPT-007 · medium  Build toolchain present in the final image
        save ~168 MB (medium confidence)
        fix:  Compile in a builder stage and copy only the result...

      Next: the top 3 fixes (LF-OPT-008, LF-OPT-007, LF-OPT-003) would cut ~226 MB (19.5% of the
      final filesystem).
secondary:
  label: --json | jq .summary
  tone: dark
  code: |
    {
      "findingCount": 15,
      "bySeverity": { "critical": 4, "high": 1, "medium": 7, "low": 3, "info": 0 },
      "potentialSavingsBytes": 444721305,
      "savingsMayOverlap": true,
      "ranRules": 29,
      "ignoredRules": []
    }
plate:
  bg: '#cfe6f2'
  fg: '#06283d'
layers:
  - name: The report
    made: Node.js, Commander
    what: What is wrong, what to change, and how many bytes each fix saves.
  - name: 29 rules
    made: Pure functions, 245 tests
    what: Each one looks for a single mistake, and says how sure it is.
  - name: The replay
    made: tar-stream, dockerode
    what: Applies the layers in order, so a file that was deleted but still ships can’t hide.
  - name: The image
    what: At first glance, all you get is one number.
pipeline:
  - step: Read the image
    detail: Talks to the local Docker daemon through dockerode, or streams a docker save tarball with tar-stream, covering legacy and OCI layouts, gzip and zstd layers, and multi-platform archives.
  - step: Replay the layers
    detail: Applies each layer in order, whiteouts included, to compare what ships with every pull against what survives in the final filesystem. The difference is the “wasted” bytes.
  - step: Run pure rules
    detail: 29 deterministic rules, synchronous and fully decoupled from I/O. Each finding says why it matters and gives the saving measured from your image, a concrete fix and a confidence level.
  - step: Redact, validate, gate
    detail: Secrets are redacted by a tested contract (sk_liv…, never the full key). JSON output is checked against a versioned schema before it’s emitted, and exit code 3 fails a CI job when health drops or a build regresses.
description: LayerForge, an offline CLI by Sahil Dhawane that explains why a Docker image is the size it is and what to change, with measured savings per fix. 29 pure rules, 245 unit tests, 84% coverage.
---

## The problem

A bloated image is easy to spot and hard to diagnose. The size is one number, but the cause is scattered across a dozen layers: caches nobody cleaned, build tools that shipped to production, files deleted in a later layer that still download with every pull. A secret “removed” that way is still sitting in the image.

The existing tools split the job. dive shows a wasted-space score but not what to change, and scanners like Trivy and Grype say nothing about size at all. The ecosystem is good at diagnosis and weak at prescription. LayerForge answers the whole question: *why is this image the size it is, what exactly do I change, and how many bytes will each change save?*

## My role

Solo project, designed and built end to end. That covers the archive reader, the layer replay, the rule engine, the health score, the terminal / JSON / Markdown reports and the test suite.

## Approach

One decision holds the rest up: the analysis core never touches I/O. The CLI is a thin shell that reads the image and prints the report. In between, the rules are pure functions over an in-memory model, which keeps the engine deterministic, reusable as a library and cheap to test.

The health score weighs Security 40%, Efficiency 30% and Size 30%. The weights are a design choice; what they weigh is measured from the image’s own bytes. Absolute size is never punished, so a 2 GB ML image can score 100 if nothing in it is provably removable.

## Result

On the README’s deliberately bloated Python image, LayerForge flags **289 MB** as provably removable and estimates that its top three fixes alone would cut about **226 MB**, 19.5% of the final filesystem. A clean `alpine:3.22` gets a clean report (97/100) with no invented findings. It’s been exercised against Alpine, scratch, multi-stage and deliberately corrupt archives.

Keeping the core pure paid off where it matters for a tool people wire into CI: 29 rules, 245 unit tests and 84% line coverage.
