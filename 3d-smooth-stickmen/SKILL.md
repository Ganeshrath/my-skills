---
name: 3d-smooth-stickmen
description: Branch 5 for OpenMontage — Generates ultra-smooth, narrative-driven 2D/3D stickman animations from voiceover audio. Segments narration into 2.5s–3.5s visual beats with story-oriented physical character actions, rich 5–7 prop 2.5D/3D room sets, minimal on-screen text, sub-pixel floating camera motion, and optical transitions. Use when the user requests 3d smooth stickmen or asks to storyboard/animate a voiceover into a smooth stickman video.
---

# 3D Smooth Stickmen Branch (`3d_smooth_stickmen`)

Follow this execution protocol whenever Branch 5 is invoked. This branch is governed by [`VIDEO_PRODUCTION_OS.md`](../../../VIDEO_PRODUCTION_OS.md) at the project root.

## Dynamic Theme Router & Anti-Repetition Contract (`VIDEO_PRODUCTION_OS.md`)
- **Dynamic Theme Router (`--theme dark|light|hybrid|auto`)**: Automatically routes beats across `DARK_NOIR` (`#0B0C10`–`#14161F`, `#FF2E63` cv2 Gaussian bloom `sigma=18` additive `0.45`, rain/dust, vignette `0.45`, grain `0.03`), `WARM_STORY` (layered interiors with mandatory `cv2.GaussianBlur(..., sigmaX=7)` DOF), and `DATA_CUTAWAY` (`#0F1B2D` + `40px` architectural grid on stats/studies/mechanisms).
- **Anti-Repetition Ledger (`shot_ledger.json`)**: Enforced before rendering in `render_opus.py`: no consecutive identical shot sizes (cycles `ESTABLISHING_WS`, `MEDIUM_TWO_SHOT`, `CLOSE_UP_FACE`, `EXTREME_CLOSE_UP_PROP`, `OVER_THE_SHOULDER`, `POV_FIRST_PERSON`, `DATA_CUTAWAY`), `left-character / right-box` capped at `<= 2` per 60s, multi-path props (`>= 6` PyCairo sub-paths), and no duplicate HUD/diagram text.
- **Motion & Easing Physics**: `ease_out_back(t)` (`1.08x` overshoot), continuous `cv2.warpAffine` sub-pixel camera motion on every shot `>= 2.0s`, continuous character idle loop (torso breathing `scale_y ± 1.2%`, eye blink `2.8–4.5s`, head-tilt), and narrative-mapped transitions (`whip_pan_blur`, `dip_to_black`, `hard_cut` + 3-frame micro-shake `±6px`, `iris_blink_wipe`, `zoom_through`).

## Overview
The **3D Smooth Stickmen Branch** transforms voiceover narration into a cinematic, Monk Mode / Awaken-inspired narrative animation with high-fluidity character acting, rich physical 2.5D/3D staging, and zero repetitive loops.

## Core Rules & Storyboard Contract

### 1. Pacing & Beat Duration Law
- Every visual scene beat in `storyboard.json` MUST span **between 2.5 and 3.5 seconds** (never exceed 3.5s, never shorter than 2.0s unless final tail).
- New visual cut / perspective / action change on every single beat to maintain high retention.

### 2. Audio-First 3-Column Alignment & Disney 12 Principles Acting (Rule 9)
- **Zero Reference-Cloning**: Never copy another video's setting or props literally (e.g., do not put a hallway/flashlight in a brain-science script). Extract only **craft** (character appeal, rim lighting, camera cuts) and build **original, script-driven scenes**.
- **3-Column Blueprint**: Anchor every 2.5s–3.5s beat to Whisper word timestamps:
  1. `Timecode & Spoken Words`
  2. `Kinetic Word Hook & Visual Cue` — punchy scene-integrated kinetic words (`100% SACH?`, `5 KHEL`, `DOORWAY EFFECT`) that pop with **110% overshoot** and micro-SFX (`whoosh` / `pop`) on the exact spoken keyword. Never use bulky dashboard panels or top HUD pills.
  3. `Character Acting & Camera Shot` — real locomotion, prop interaction, and eye-line continuity (character reacts/points toward kinetic words) with **Wide → Medium → Close-Up** cuts.
- **Disney 12 Principles Motion**: Apply **anticipation** (4–6 frame wind-up before big gestures/turns), **curved motion arcs**, **squash & stretch / overshoot settle**, and **secondary follow-through** (hood/collar/arm lag) so character motion feels alive.

### 3. Character Bible, Casting Matrix & Prop Economy (v4 Standard)
- **Locked Character Bible (`character_bible.json`)**: Every project MUST define and lock exact proportions (`1 : 3.2` head-to-body ratio; `head_r = 52px`, `torso = 145px`, `legs = 148px` at `scale = 1.0`), fixed signature hoodie/pants hex colors, and consistent eye/brow/mouth geometry across Wide, Medium, and Close-Up shots.
- **Hero Scale & Apparel**: Standing characters in wide/medium shots MUST be **`460px to 520px` tall** at 1080p; close-up shots frame head-and-shoulders tightly. Arms MUST animate purposefully (tossing coins, holding phones, wearing tinted glasses, clutching head in shock)—never frozen at the sides.
- **Casting Matrix**: Always anchor with **1 Hero**; add **0–6 Secondary Characters** only when the beat demands it (1 Hero for isolation, Hero + 1 Contrast Character for debates/bias, Hero + 4–6 desaturated Slate Silhouettes for social/spotlight beats).
- **60-30-10 Light-Theme-First Progression**: Default to **bright, warm, readable Light/Daylight palettes** (e.g., Warm Ivory `#FAF6EE`, Soft Sky-Mint `#EBF4F6`, Pastel Lavender `#ECE8F4`, Oatmeal `#F4EFE6`) with deep slate-charcoal `#1E2434` typography and vibrant accents—NEVER default to empty black/dark voids unless a specific night/horror beat explicitly requires it. Never repeat the same room theme across consecutive scenes.
- **Sentence-to-Metaphor Anti-Repetition Rule (Blindfold Test)**: Never recycle a generic room template or just walk the character left/right across scenes. Every single beat MUST pass the **Blindfold Test** — a viewer looking at the frame *without* subtitles must immediately recognize that sentence's exact visual metaphor (e.g., wearing a weird T-shirt for the Cornell study, a macro jeans-pocket fabric rustle for Phantom Vibration, a literal cinema projector/clapperboard for "own movie hero", 100 green checks vs 1 giant red magnifying glass for Confirmation Bias, a glowing neuron spark jumping to Long-Term Memory for Déjà Vu, and a literal circuit-board bug for "software bug").
- **No-Repeat Constraint Checklist**: Never repeat the same room/action/composition in consecutive scenes; alternate **Composition** (Left / Right / Center / Split / Macro) and **Scale** (Wide → Macro Close-Up → Medium) on every beat.

### 4. Rich 2.5D/3D Environment Set Dressing (5–7 Props Per Scene)
Every scene MUST include a list of **5 to 7 specific physical objects** that ground the character in three-dimensional space:
- Architectural elements (recessed windows with volumetric moonlight beams, wainscoting, frosted glass dividers, exposed brick pillars)
- Midground furniture (solid wood nightstands, drafting desks, dual monitor stands, ergonomic mesh chairs, laboratory consoles, hospital gurneys)
- Physical props (digital alarm clocks with brass bells, steaming coffee mugs, barbells with cast-iron weight plates, ECG medical monitors, crushed ice buckets, steel lockers)

### 5. Mandatory Scene Schema (`storyboard.json`)
Every scene object in `storyboard.json` MUST contain:
1. `scene_id`: integer (1, 2, 3...)
2. `start`: float timestamp in seconds
3. `end`: float timestamp in seconds
4. `subtitle`: exact spoken words in this time window
5. `hud_banner`: `{ "category": "UPPERCASE CATEGORY", "badge": "STATUS TAG", "main_metric": "BIG NUMBER OR KEYWORD" }`
6. `layout_type`: one of `"hero_center"`, `"split_2_panel"`, `"split_3_panel"`, `"bedroom_cutaway"`, `"lab_medical_scan"`, `"comparison_bars"`
7. `character_action`: detailed description of what the 480px character is doing, including pose (`stand`, `walk`, `run`, `sleep_horizontal`, `sit_desk`, `slump_exhausted`, `awake_aura`) and expression (`neutral`, `shocked`, `exhausted`, `focused`, `happy`, `frown`)
8. `environment_props`: list of 5 to 7 specific 2D/3D background and midground objects filling the left, center, and right zones.

## Pipeline Workflow
1. **Analyze Audio**: Measure exact voiceover length with `ffprobe` and extract word-level Whisper timestamps.
2. **Build Storyboard**: Generate `storyboard.json` adhering to the v4/v5 rules (2.5s–3.5s beats, Light-Theme-First 60-30-10 palettes, 5-Plane 6–8 layered objects per scene, Character Bible consistency, zero duplicate frames).
3. **Multi-Section Dynamic Audio Mix & Mastering**:
   - Segment BGM by narrative act/mood starting **immediately at `0.0s`** with a curiosity/mystery hook track (avoid silent/ambient-only intros), using **1.5s crossfades** between acts.
   - Normalize Voiceover with `loudnorm=I=-14:TP=-1.5:LRA=7` and normalize BGM with `loudnorm=I=-16:TP=-2:LRA=11` at **`0.62`+ gain (boosted +5 dB)** using gentle `sidechaincompress=threshold=0.05:ratio=1.8:attack=100:release=250` + `alimiter=limit=0.95` so music is clearly listenable without masking the voiceover.
   - Layer beat-synced SFX (`whoosh`, `pop`, `click-soft`, `impact-bass-1`, `notification`) on kinetic word hits and scene cuts.
4. **Caption Font Rule**: On Windows/environments where `PIL.features.check("raqm")` is `False`, render Hindi/Urdu captions in clean **Hinglish (Latin script)** so Devanagari matras never break.
5. **Preview Gate**: Verify the first 15 seconds (`preview_15s.mp4`) with a 5-point visual audit before proceeding to full render.
6. **Master Render**: Execute full render at `1920×1080 @ 30 FPS` with sub-pixel camera easing, optical transitions, and mastered multi-track audio.

