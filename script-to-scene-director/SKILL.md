---
name: script-to-scene-director
description: Enforces strict script-to-visual semantic matching, unique environments per chapter, custom script-derived props, multi-character staging, and mandatory Data Cutaways.
---

# Script-to-Scene Director

## 1. BAN THE "GENERIC DESK PROP" FALLBACK
- **NEVER** reuse default test props (`coffee_mug`, `alarm_clock`, `bar_chart_monitor`, `lightbulb`, `smartphone`) unless the script **explicitly mentions** coffee, an alarm, a chart, a bulb, or a phone in that exact sentence.
- Every beat MUST derive its primary prop or visual metaphor directly from the nouns in that beat's voiceover line (e.g., "movie ticket" -> draw a cinema screen + ₹300 ticket; "road accident" -> draw a street + crowd; "stage" -> draw a podium, mic, spotlight, audience).

## 2. MANDATORY ENVIRONMENT DIVERSITY
- A long-form video (>60s) MUST NOT spend more than **20% of its runtime** in the same room/environment.
- Generate distinct procedural PyCairo backdrops matched to each chapter:
  - `DARK_VOID_SPOTLIGHT` (hooks, internal thoughts, dark psychology)
  - `MOVIE_THEATER` (dark rows, projector cone, glowing screen)
  - `CITY_STREET` (road, curb, streetlights, silhouette buildings)
  - `STAGE_AUDIENCE` (wooden stage, mic stand, overhead spotlight cone, dark crowd silhouettes)
  - `OFFICE_OR_HALLWAY` (clean architectural interior)
  - `DATA_CUTAWAY_GRID` (`#0F1B2D` deep navy, subtle 40px grid, animated charts/curves/split-screens)

## 3. MULTI-CHARACTER STAGING & OUTFIT LOCK
- Lock `protagonist.shirt_color` globally for the entire video (e.g., `#1E8E8E` teal). Never change it mid-video.
- Whenever the script mentions another person, a stranger, an expert, a con artist, or a crowd, render **2+ distinct characters** (differentiated by suit/tie, grey crowd silhouettes, or script-specified colors like "blue shirt").

## 4. CHAPTER SLAM CARDS & DATA CUTAWAYS
- Every numbered section ("Lie #1", "Rule #2", etc.) MUST open with a **1.5–2.0s full-screen Chapter Card** (`DARK_NOIR` background, giant bold number + title, kinetic slide-in + whoosh SFX).
- Every statistic, psychological study, or mental model MUST cut to a **3–6s `DATA_CUTAWAY`** with animated vector diagrams (curves, percentage rings, split-screen comparisons)—NO stickman standing in a room.
