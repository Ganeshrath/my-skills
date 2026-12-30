# Branch Router — Multi-Branch Production System

## Purpose

OpenMontage operates across distinct production **branches**. This skill teaches you how to detect which branch the user wants and activate the correct pipeline family. **Read this skill before Rule Zero** when the user's first message arrives.

## The Production Branches

### Branch 1: `seo-optimized` (Terminal SEO & Virality Branch)

**What it is:** The user has already created or rendered a video (or provided scripts of finished videos) and wants **SEO optimization, publishing metadata, YouTube/Instagram upload packages, and the HTML dashboard**. This branch does **NOT** edit video; it produces:
- 10 algorithmic YouTube title angles (mobile-safe)
- YouTube description with chapters and LSI tags
- Instagram Reels hooks (0–3s visual/spoken), 3-3-2 hashtag matrices, and save-first captions
- Thumbnail creative brief (≤4 words punch text + AI prompt)
- Interactive local HTML dashboard (`seo_dashboard.html`)

**Pipeline:** `seo-optimized` (aliases: `seo_optimized`, `post-production`).

**Learning system:** `seo_lessons.json`.

### Branch 2: `stickmen_branch` (Photo Synthesis Explainer Branch)

**What it is:** The user creates high-retention 2D stickman / doodle explainer videos using one of two entry workflows:

1. **Flow MCP Prompt Deck Mode (New Default)**:
   - User provides a Character Bible & Prompts Markdown file (e.g., `project18_File1_character_bible_image_prompts.md`) containing character definitions, palette locks, and text-free image prompts for all scenes.
   - Spoken voiceover narration audio (`voiceover.mp3` or `.wav`).
   - Image sync / synthesis table (`voiceover_sync.json` or `synthesis_table.json`).
   - Editor specification (`editor_guide.md`).
   - The pipeline locks character identity via Flow MCP (`flow_character`), generates all scene images in parallel/batch via Flow MCP (`flow_agent_images` / `flow_generate`, 0 credits), downloads them to `assets/images/scene_001.png`...`scene_148.png`, and feeds them into the synthesis engine.

2. **Pre-Generated Photos Mode**:
   - The user provides a folder containing pre-existing photos/illustrations (PNG/JPG), voiceover narration audio (MP3/WAV), and synthesis table JSON.

The pipeline synthesizes the video without AI video generation APIs by applying:
- Dynamic 2D camera motion (snap-zooms, Ken Burns push/pull, emotional screen shakes)
- Emotion-based color grading and visual filters
- SFX library audio cues (whooshes, micro pops, sub-impacts)
- Ducked BGM bed (-20dB to -24dB)
- Word-level kinetic captions with punch word neon highlighting
- Autonomous Quality Gate (v3) check
- Branch 1 SEO Suite (`seo_package.json`, `seo_dashboard.html`)

**Mandatory Stickmen Production Rules (Memorized):**
1. **Safe Margins & Visual Padding**: Always preserve a 5% safe margin/padding on top and bottom so character heads, illustrations, and words are never cut off during camera zoompan motion or transitions. Keep subtitle safe vertical margins at 85–95px in 16:9.
2. **CapCut Audio Balance**: Master audio to CapCut optimal ratios: Voiceover at 150%–200% (`volume=1.60`, `-14 LUFS`), and BGM at 15%–30% (`volume=0.20`, `-16dB to -18dB` ducked under speech). Always use FFmpeg `amix=...:normalize=0` to prevent input gain division.
3. **Timestampless JSON Ingestion**: The user will provide a JSON file containing `image` and `voiceover` text pairings, but WITHOUT timestamps. The pipeline automatically aligns the voiceover dialogue text with the audio using faster-whisper, generating frame-accurate timestamps and avoiding any timing confusion.
4. **Dynamic Emotional BGM & SFX**: BGM must evolve dynamically across the video arc (hook -> suspense dip -> revelation swell -> climax outro). Match track emotion to the topic (dark suspense for horror/fear, curious investigative for science/history) and layer contextual SFX (pops, whooshes, sub-impacts).

**Pipeline:** `scripts/stickman_doodle_pipeline.py --branch stickmen_branch --input-dir <folder>`
**Lessons & History:** `stickmen_lessons.json`

### Branch 3: `3d_smooth_stickmen` (3D Smooth Stickmen Narrative Animation Branch)

**What it is:** The user provides a voiceover audio file (or script). The pipeline creates an ultra-smooth, narrative-driven 2D/3D stickman animation featuring:
- Hero-scale characters (450px–520px tall, ~45%–52% frame height)
- 2.5D/3D physical room environments with rich set dressing (5–7 props per scene)
- Story-oriented physical character acting with minimal textual clutter
- Rapid 2.5s–3.5s narrative scene beat segmentation in `storyboard.json`
- Continuous sub-pixel floating-point camera zooms & multi-plane parallax
- Seamless 0.42s optical cross-dissolves, focus pull blurs, and dip-to-dark transitions
- Directional smoke blur-dissolve captions & minimal floating HUD badges

**Workflow Stages:**
1. `analyze_audio`: Inspect audio duration via `ffprobe`, perform word-level alignment or beat detection.
2. `storyboard`: Generate `storyboard.json` with 2.5s–3.5s visual beats, story-oriented actions, 5–7 2D/3D props, minimal text.
3. `preview_gate`: 15-second visual audit verification before full render.
4. `render_full`: Vector/PyCairo/OpenGL continuous kinematic rendering with audio mixing.

**Pipeline:** `render_opus.py --branch 3d_smooth_stickmen`
**Lessons & History:** `3d_stickmen_lessons.json`

### Branch 4: `ai_video_editor` (Autonomous Talking-Head & Motion Graphics Editor)

**What it is:** The user provides a raw talking-head recording. The pipeline cuts silences (natural 0.3s or tight 0.15s) and speech mistakes (retakes, false starts, repeated phrases) using local Whisper, applies code-drawn 2D/3D motion graphics in one of 7 curated Nafay styles (Warm Canvas, Creator Motion Graphics, Clean Tech, Software Walkthrough, Data Story, Chalk Talk, Pop Info), mixes SFX and YouTube loudness normalization, and renders a finished MP4. 100% free and local.

- **Workflow Stages:**
  1. `setup_check`: Verify faster-whisper, playwright, numpy, pillow, and ffmpeg.
  2. `transcribe_and_cut`: Cut silences and identify mistakes/retakes.
  3. `style_selection`: Select from 7 Nafay styles (or prompt-tailored motion graphics).
  4. `graphics_render`: Render animated SVG/Canvas overlays via headless Chromium.
  5. `audio_mix`: Sound effects + YouTube loudness normalization (-14 LUFS).
  6. `composite_mp4`: Final FFmpeg assemble and render.

**Skill & Pipeline:** `.agents/skills/ai-video-editor/SKILL.md` (and scripts in `.agents/skills/ai-video-editor/scripts/`)
**Lessons & History:** `ai_video_editor_lessons.json`

### Branch 5: `stream_clips` (Livestream & VOD Viral Vertical Clipper)

**What it is:** The user provides a long livestream URL (Twitch, YouTube, Kick) or local long video file. The pipeline automates the entire vertical shorts production pipeline:
- Loudness spike detection and chat velocity analysis to pick viral moments.
- Local Whisper transcription with word-by-word timestamps.
- Automated 9:16 layout formatting (e.g. facecam stacked on top, gameplay below).
- Word-level kinetic caption overlay with punch-word highlights.
- Generates `POSTING.md` with viral titles, descriptions, and 3-3-2 hashtag matrices.

**Workflow Stages:**
  1. `audio_ingest`: Download audio-only stream track.
  2. `virality_scoring`: Compute volume + chat density spikes; AI moment selection.
  3. `clip_fetch`: Download high-res video slice for selected moments only.
  4. `face_detect_crop`: Detect streamer facecam and build 9:16 vertical stack layout.
  5. `captions_and_post`: Word-by-word captions + `POSTING.md` publishing kit.

**Skill & Pipeline:** `.agents/skills/stream-clips/SKILL.md` (and scripts in `.agents/skills/stream-clips/scripts/streamclips.py`)
**Lessons & History:** `stream_clips_lessons.json`

## Detection Rules

The agent detects the branch from **explicit user keywords** in their prompt.

### Branch 1 triggers (`seo-optimized`) (any of these)

- `seo_optimized` / `use seo-optimized` / `seo optimized for this video`
- `i already created the video` / `video is already made`
- `give me seo for this video` / `generate seo package`
- `youtube and instagram seo` / `seo dashboard` / `metadata package`

### Branch 2 triggers (`stickmen_branch`) (any of these)

- `stickmen_branch` / `use stickmen_branch`
- `stickmen branch` / `stickman photo synthesis`
- When user provides an input folder with photos, voiceover, and a synthesis table JSON

### Branch 3 triggers (`3d_smooth_stickmen`) (any of these)

- `3d smooth stickmen` / `3d-smooth-stickmen` / `3d_smooth_stickmen`
- `smooth stickmen` / `make 3d smooth stickman video`
- When user asks to animate voiceover into 3D smooth stickmen with 2.5–3.5s story-oriented beats

### Branch 4 triggers (`ai_video_editor`) (any of these)

- `ai-video-editor` / `ai_video_editor` / `use ai-video-editor`
- `edit talking head` / `cut silences and mistakes`
- `nafay 3d styles` / `talking head motion graphics`

### Branch 5 triggers (`stream_clips`) (any of these)

- `stream-clips` / `stream_clips` / `use stream-clips`
- `clip this stream` / `clip streamer` / `stream clipping`
- `make clips from vod` / `find viral stream clips`

### Ambiguous requests

If the user's intent is unclear:
1. **Ask explicitly.** Present the branches with one-sentence descriptions.
2. **Never guess.** A wrong branch wastes significant time and produces wrong output.
3. **Frame the question simply:**

```
Which branch would you like?

1. **SEO Optimized (Branch 1)** — Video is already created; generate YouTube/Instagram SEO, upload packages, and HTML dashboard.
2. **Stickmen Doodle Synthesis (Branch 2)** — 2D doodle/stickman explainer via photos/prompts + dynamic camera motion.
3. **3D Smooth Stickmen (Branch 3)** — Smooth narrative-driven stickman animation with 2.5–3.5s scene beats.
4. **AI Talking-Head Video Editor (Branch 4)** — Cut silences/mistakes from talking head & add Nafay motion graphics.
5. **Stream Clips Clipper (Branch 5)** — Extract viral vertical shorts (9:16) from livestreams or VODs with facecam stack.
```

## Branch Activation Protocol

Once the branch is identified:

### For Branch 1 (`seo-optimized`)
1. Log: `branch: "seo-optimized"` in the decision log.
2. Load the finished video / transcript / script.
3. Generate title angles, descriptions, chapters, tags, Reels hooks, hashtag matrix, and `seo_dashboard.html`.
4. All builds logged to `seo_lessons.json`.

### For Branch 2 (`stickmen_branch`)
1. Log: `branch: "stickmen_branch"` in the decision log.
2. Ingest Character Bible + prompts / photo directory + voiceover.
3. Run `scripts/stickman_doodle_pipeline.py --branch stickmen_branch`.
4. All builds logged to `stickmen_lessons.json`.

### For Branch 3 (`3d_smooth_stickmen`)
1. Log: `branch: "3d_smooth_stickmen"` in the decision log.
2. Ingest voiceover, generate `storyboard.json` (2.5s–3.5s beats), run preview gate, render full animation.
3. All builds logged to `3d_stickmen_lessons.json`.

### For Branch 4 (`ai_video_editor`)
1. Log: `branch: "ai_video_editor"` in the decision log.
2. Read `.agents/skills/ai-video-editor/SKILL.md`.
3. Check environment setup (`python .agents/skills/ai-video-editor/scripts/setup.py --check`).
4. Ask user questions (pace, mistake cuts, Nafay style, language, captions).
5. Execute silence/mistake cut, render motion graphics, mix audio, and assemble final video.
6. All builds logged to `ai_video_editor_lessons.json`.

### For Branch 5 (`stream_clips`)
1. Log: `branch: "stream_clips"` in the decision log.
2. Read `.agents/skills/stream-clips/SKILL.md`.
3. Check environment setup (`python .agents/skills/stream-clips/scripts/streamclips.py setup`).
4. Ingest livestream URL or VOD, detect volume/chat spikes, select top moments.
5. Crop facecam/gameplay stack, generate word-by-word captions, produce 9:16 vertical clips and `POSTING.md`.
6. All builds logged to `stream_clips_lessons.json`.

## Cross-Branch Rules

- **Never mix branches in one production run.** A single run follows one chosen branch.
- **Tools are shared.** All branches use the same tool registry, selectors, and providers where applicable.
- **Lessons are separate.** Each branch logs lessons into its designated lessons file.
- **Config is shared.** Output format, quality gates, and checkpoint conventions apply across all production branches.

### Non-Negotiable Asset Novelty & Anti-Reuse Contract (All Active Production Branches)

**NON-NEGOTIABLE RULE**: You must **NEVER reuse a specific image, video clip, motion graphic, paper card layout, emoji, or transition from any previous output**. Every asset, layout choice, and emoji must be freshly derived from **THIS script's content and emotional beats** — never recalled from past generations, even if it performed well. *"Best previous video" is a style reference only, never a content source.*

1. **Step 1 — Load Style Rules, NOT Style Examples**: Load distilled style specs (pacing, typography, color grading, card layout rules, emoji placement logic). Do NOT load raw transcripts, frame captures, or asset lists from prior videos as few-shot examples. Strip all literal asset references before saving style specs.
2. **Step 2 — Mandatory Storyboard Pass (every run, no exceptions)**: Before touching any API, segment the script into beats with `beat_id`, `text_segment`, `emotion_tag`, `intensity` (1–5), `motion_intensity` (1–5), `keywords` (3–6 fresh keywords), `visual_need`, and `card_params`. This storyboard is the ONLY input allowed to drive asset search, image generation, and card generation.
3. **Step 2.5 — Motion Profile Selection**:
   For each beat, select `emotion_tag` and `motion_intensity` based on script:
   - `shock_awe`: sudden revelation, data collapse, unexpected loss → uses quick damping (16+), high overshoot (1.25+)
   - `calm_authority`: expert guidance, confidence, mastery → smooth damping (9-10), minimal overshoot (1.08)
   - `slow_revelation`: gradual building, montage, reflection → low damping (7-8), long entry duration (0.9s)
   - `punch_impact`: stat drop, punchline, product reveal → tight damping (18+), fast entry (0.25s)
   Assign `motion_intensity` 1–5 based on how much motion energy the beat needs. Do NOT leave `emotion_tag` empty.
4. **Step 3 — Novelty Check (Hard Gate via `used_assets.json`)**: Maintain a running log (`used_assets.json`) of every asset ID, card layout hash, and emoji used across all past outputs. Diff every new asset/layout/emoji against the log before finalizing. Any overlap → discard and resample with modified queries. Only append to log after finalization.
5. **Step 4 — Storyboard & Novelty Execution**:
   - Every visual or prompt query must be generated programmatically from that beat's keywords + emotion_tag. Never reuse a prompt query from a prior run.
   - When working with video footage or livestreams (Branches 4 & 5), run energy analysis (silence detection, volume spikes, pacing) to anchor beats to detected moments in the footage.
6. **Step 4.1 — Typography Choreography**:
   For each beat, specify choreography based on `motion_intensity`:
   - `motion_intensity 5` (`punch_impact`): `staggerMode: "tight"` (50–80ms between layers), `leadInScale: [0.7, 1.0]`, `headlineOvershoot: 1.3`
   - `motion_intensity 2` (`calm_authority`): `staggerMode: "loose"` (140–200ms between layers), `leadInScale: [0.95, 1.0]`, `headlineOvershoot: 1.05`
   - Other intensities (3–4): `staggerMode: "medium"` (100ms between layers), `leadInScale: [0.85, 1.0]`, `headlineOvershoot: 1.15`
7. **Step 5 — Self-Check Before Output**: Verify: (a) Every visual traces back to beat keywords/emotion tag, (b) Novelty check passed with zero unresolved overlaps, (c) Captions are not the only thing differing from a prior run.
8. **Output Audit Trail**: Return the finished video plus the storyboard JSON and novelty-check diff.

### Audio Addendum — Voiceover, BGM & SFX Rules (All Production Branches)

*(Append to the master prompt. Same nonnegotiable principle applies: every audio choice is computed fresh from THIS beat's emotion/intensity, never recalled from a prior run.)*

- **Step A — Voiceover Direction (per beat, not per video)**: Do not send the whole script with static settings. For each beat, compute `pace` (from intensity), `pitch_variance`/`emphasis_words` (from `emotion_tag` & script punctuation), `pause_after` (ms), and `stability`/`style_exaggeration` mapped from `emotion_tag`. Generate voice per-beat/sentencegroup and stitch. Log exact param sets used per beat.
- **Step B — BGM Selection Logic**: Never hardcode or reuse tracks. Derive a `music_mood_query` per major section from dominant `emotion_tag` + `intensity`. Query fresh each time (tempo, key, instrumentation). Duck automatically under VO (-12 to -18dB under VO, full in gaps). Crossfade sections. Run novelty check against `used_assets.json`.
- **Step C — SFX Placement Logic**: Event-triggered only: whooshes only at cuts with `visual_need` change; emphasis SFX (dings/pops/risers) only on `emphasis_words` or beats with `intensity ≥ 4`; ambient SFX layered under b-roll matching beat keywords. Cap density at max 1 discrete hit per beat unless emotion_tag explicitly layers. Log SFX IDs/seeds.
- **Step D — Audio Novelty Check (`used_assets.json`)**: Check `used_voice_param_sets`, `used_bgm_tracks`, and `used_sfx_ids`. Any exact/near-duplicate triggers re-pick.
- **Step E — Self-Check Before Final Mix**: Verify voiceover pacing changes across beats, BGM shifts mood between sections, SFX hits are tied to storyboard events, and audio novelty passed with zero unresolved overlaps.
- **Output Addition**: Include per-beat voice param table, BGM track/mood log per section, and SFX event list with trigger reasons in the audit trail.

### Quality Gate (v3) Protocol — Mandatory Final Gate (All Production Branches)

*(Mandatory Step 3: Master Prompt (Visuals) → Audio Addendum (Voice/BGM/SFX) → Quality Gate (`quality_check`))*

Every finished video across active branches must clear the Quality Gate (`quality_check`) before delivery:
1. **Upstream Contract**: Storyboard must include `expected_cta` and `brand_assets` (`product_name`, `logo_ref`, `brand_colors`). Missing either = automatic hard fail.
2. **Stage 1 Hard Gates**: Safety & compliance, factuality, brand accuracy. Any fail = full rebuild (max 2 attempts).
3. **Stage 2 Branch Re-weighting**:
   - *Full Motion / Explainer Branches*: Standard 13-check list (100 base points).
   - *Talking-Head / Clip Branches*: Drop Motion Graphics if no cards in storyboard; renormalize remaining 12 checks ($\times 100/93$).
4. **Action Bands**:
   - `< 60%`: Full rebuild from scratch (max 2 cycles).
   - `60%–79%`: Scoped targeted-fix loop with defined adjacency re-check (max 3 cycles).
   - `≥ 80%`: Approved, record assets to `used_assets.json`, deliver video.
   - Never deliver a sub-80% video under any circumstances.


## Branch Label in Artifacts

Every checkpoint, decision log entry, and build record produced during a run must include a `branch` field:

```json
{
  "branch": "stickmen_branch",
  "stage": "scene_plan",
  ...
}
```

This enables the Backlot board and build history to filter by branch.
