---
title: RoadRakshak
order: 2
accent: '#ff8a3c'
question: Which roads need fixing first?
summary: A road-condition platform for the national highways in nine districts of Maharashtra. It maps every segment, scores its health from 0 to 100 and tracks it through inspection and repair, with AI that marks the damage in citizens’ photos.
year: '2026'
kind: Team project
role: I built the ML road-health scoring engine, the Gemini photo-verification overlay and the automated PDF report pipeline.
stack:
  - React 19
  - Vite
  - Tailwind CSS
  - Leaflet
  - Express
  - FastAPI
  - scikit-learn
  - Gemini 2.5 Flash
links:
  - label: Live demo
    href: https://www.sahildhawane.in/road-rakshak
    note: Real roads, demo data for their condition. The map takes a few seconds to load.
  - label: Team repo on GitHub
    href: https://github.com/VedantChandore/RoadRakshak
metrics:
  - value: '16,312'
    label: highway segments scored
    note: RandomForest “Road-CIBIL” engine
  - value: 110+
    label: national highways covered
  - value: 0–100
    label: one comparable health score
cover:
  src: ../../assets/projects/roadrakshak-01-map.png
  alt: RoadRakshak GeoView map of national highways across Maharashtra, each segment colored green, amber or red by condition, beside a panel of condition statistics.
  caption: GeoView colors every highway segment by its condition.
  label: road-rakshak · geoview
  tone: light
secondary:
  label: road registry
  src: ../../assets/projects/crop-roadrakshak-registry.png
  alt: Road registry detail showing the band distribution, 2,717 critical roads, and segments in band E with Road-CIBIL scores of 25.
  tone: light
credit: Team project. I built the scoring engine.
proof:
  value: '16,312'
  label: highway segments scored on one scale
plate:
  bg: '#171b1e'
  fg: '#ff8a3c'
layers:
  - name: The answer
    made: One score, 0 to 100
    what: Every road on the same scale, so the worst ones are easy to find.
  - name: The platform
    made: React, Leaflet, Express
    what: 'The team’s app: map, road registry, inspections and complaints, all fed by the scores.'
  - name: The scoring engine
    made: FastAPI, scikit-learn
    what: Weighs ten kinds of damage, then blends in a RandomForest, 70 to 30.
    mine: true
  - name: The roads
    what: 16,312 segments of national highway. Real shapes from OpenStreetMap, demo data for their condition.
pipeline:
  - step: Score every segment
    detail: A scikit-learn RandomForest, served through FastAPI, turns each segment’s attributes (demo data in this build) into a 0–100 “Road-CIBIL” health score, a credit score for roads.
  - step: Put the score to work
    detail: Scores flow into the road registry and the inspection-scheduling screens, where bands from A+ to E surface the worst segments first.
  - step: Verify complaints
    detail: Citizens report damage with a photo. A Gemini-powered overlay draws bounding boxes around what it detects, so a complaint can be checked before anyone acts on it.
  - step: Report automatically
    detail: A pipeline turns the numbers into government-style governance reports, with the narrative written by Gemini and the charts embedded, exported as PDF.
gallery:
  - src: ../../assets/projects/roadrakshak-02-roadregistry.png
    alt: RoadRakshak road registry listing 16,312 road segments with length, surface, lanes, traffic, band and Road-CIBIL score, sorted with critical segments first.
    caption: The road registry, sorted by Road-CIBIL score so critical segments come first.
    tone: light
  - src: ../../assets/projects/roadrakshak-04-report.png
    alt: AI-generated network overview report with summary statistics, an executive summary and a condition analysis table.
    caption: A generated network overview report, ready to export as PDF.
    tone: light
description: RoadRakshak, a road-condition platform for the national highways in nine districts of Maharashtra. Sahil Dhawane built its RandomForest health-scoring engine (16,312 segments, 0–100), Gemini photo verification and PDF reporting.
---

## The problem

A national highway network is thousands of segments, each with its own surface, traffic, age and inspection history. Deciding which one to fix first means comparing all of them on one scale, and trusting the complaints that come in from the people who drive on them.

## My role

RoadRakshak was a team build, and this case study covers my part. I owned three pieces end to end: the ML scoring engine, the complaint-verification overlay and the report pipeline. The engine plugs into the platform’s road registry and inspection-scheduling screens.

## Approach

Like a credit score, the Road-CIBIL score collapses many attributes into one number you can compare across the whole network, and its bands make the worst segments obvious at a glance.

The engine starts from engineering, not from labels. A Pavement Distress Index weighs ten measured distresses: roughness (IRI) counts most, at 22%, then alligator cracking, potholes per kilometre and rutting. Each is normalised against a fixed engineering ceiling, so the formula gives the same answer however the data is sampled. Inverting it gives a first, rule-based score.

A RandomForest regressor (200 trees) then learns that score from each segment’s wider record, including road age, years since its last rehabilitation and a traffic-stress proxy built from daily traffic and the share of trucks, with SHAP showing which attributes drive it. The published score blends the two, 70% formula and 30% model, which keeps it anchored to the engineering definition. Every phase is a pure function that can be tested on its own.

## Result

All 16,312 segments across 110+ national highways carry a comparable health score that feeds the road registry and inspection scheduling. Citizen photos arrive with the damage boxed, and governance reports come out of the pipeline as PDFs with the charts already embedded.
