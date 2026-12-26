---
# HOW TO ADD A PROJECT
# 1. Copy this file and rename it, e.g. my-project.md. The name becomes the
#    address: /work/my-project/
# 2. Put one screenshot in src/assets/projects/ and name it below.
# 3. Change the words. The site does the rest: the home page, the Work page, the
#    case study, the share image and the sitemap.
# Files that start with "_" are ignored, so this one never shows.

title: My Project
order: 4                    # 1 comes first; the first five are taken apart
featured: true              # false keeps it off the home page
# side: true                # built to learn or for fun: goes on the closing slide
accent: '#5b5bd6'           # one colour from the project itself

question: What question does it answer?
summary: One or two sentences that say what it is.
year: '2026'
kind: Solo project          # or: Team project
# credit: Team project. I built the search.     # for team projects, say your part
role: One line on what you did.
stack: [React, Node.js, MongoDB]

links:
  - label: Live demo
    href: https://example.com
    # wake: https://my-server.onrender.com/health   # free hosting that falls asleep
  - label: Source on GitHub
    href: https://github.com/Sahil0282/my-project

# proof:                    # the one result shown beside the name on the home page;
#   value: '12'             # without it, the first metric below is used
#   label: a short line that says what it counts

metrics:                    # the first one is shown big; use a real number
  - value: '12'
    label: what this number counts

cover:
  src: ../../assets/projects/my-project.png
  alt: Say what the screenshot shows.

# What it is made of, from what people see down to the raw thing underneath.
# Two to four layers. This is what the page takes apart.
layers:
  - name: The app
    made: React
    what: What people see and press.
  - name: The API
    made: Node.js, Express
    what: What it does with each request.
    # mine: true            # on a team project: adds "I built this"
    # image: ../../assets/projects/my-project-api.png     # a picture for this plate
    # code: |                                             # or a few real lines
    #   GET /api/items → 200
  - name: The data
    made: MongoDB
    what: What it stores, and why that way.
---

## The problem

What was hard, and for whom.

## My role

What you did yourself.

## Approach

The one or two decisions that mattered, and why.

## Result

What came out of it. Use real numbers.
