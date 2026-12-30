---
name: make-2d-video
description: Builds a viral-quality, audio-synchronized 2D stick-figure animated video (MP4) with large hero-scale characters (45-50% screen height), rich multi-prop 2D room environments, separated camera/HUD layers, 2x supersampled anti-aliasing, Gaussian glows, a 15-second preview gate, and FFmpeg rendering. Use when the user invokes /make-2d-video or asks to animate a voiceover into a 2D stick-figure video.
---

# Make 2D Stick-Figure Video Skill v3.0 (`/make-2d-video`)

Follow this mandatory 5-step execution protocol. Never skip the interactive settings interview or the 15-second preview visual verification gate.

## Step 1: Audio Discovery & Interactive Configuration
1. Scan the workspace for any voiceover audio file (`.mp3`, `.wav`, `.m4a`) and inspect its exact duration using `ffprobe`.
2. Ask the user to confirm these 4 settings before writing any rendering code:
   - **Aspect Ratio**: `16:9` (1920x1080 YouTube Landscape - Recommended) or `9:16` (1080x1920 Shorts/Reels)
   - **Resolution**: `1080p` (Recommended), `2K` (2560x1440), or `4K` (3840x2160)
   - **Audio Mix**:
     1. `Generate Background Music + Sound Effects` (Recommended)
     2. `Sound Effects Only`
     3. `Voiceover Only`
     4. `Custom Background Music File`
   - **Visual Theme**: `Dusk`, `Midnight` (Recommended), `Golden`, `Neon`, or `Storybook`.

Wait for the user's reply before proceeding to Step 2.

## Step 2: Mandatory Stage Composition & Hero Scale Laws
Every single scene in `storyboard.json` and the frame renderer MUST obey these 5 visual art-direction laws (inspired by IFirst and Last Soul):

1. **Hero Character Scale (`45%–52%` of Frame Height)**:
   - At 1080p (`1920x1080`), standing stick figures MUST be **`460px to 520px` tall** (`scale = 2.0 to 2.3`, head radius `52px–60px`, torso length `165px–185px`, limb stroke width `18px–22px`). Never draw tiny `200px` stick figures!
2. **Separated Camera Layer vs. Pinned UI Layer (Zero HUD Clipping)**:
   - Always render the background, floor, environment props, and stick figures onto `world_canvas`.
   - Apply camera zoom (`1.0x -> 1.15x`) and camera pan/shake ONLY to `world_canvas`.
   - Composite the **Top HUD Header Banner** (`y = 36..156`) and **Bottom Subtitle Bar** (`y = 950..1035`) onto the output frame **AFTER** zooming `world_canvas` so HUD banners are NEVER cropped off the edge of the screen!
3. **Strict 3-Zone Anti-Overlap Layout Grid**:
   - **Top Zone (`y = 36..165`)**: Reserved for the Top HUD Banner.
   - **Stage Zone (`y = 180..850`)**: Divided into Left Column (`x = 100..600`), Center Stage (`x = 640..1280`), and Right Column (`x = 1320..1820`). Never place a character's head or body at the same `(x, y)` coordinates as a data card or text callout!
   - **Floor & Subtitle Zone (`y = 850..1080`)**: Draw a textured 2.5D floor plane (`y = 850..1080`) with subtle perspective grid lines and baseboards, with the Subtitle Box pinned cleanly at `y = 950..1035`.
4. **Rich Environment Set Dressing (Minimum 5–8 Props Per Scene)**:
   - Never leave more than 30% of the background as blank solid color. Every scene must include architectural depth (wall framing, windows with diagonal light beams, or background grids) plus **at least 4 detailed vector props** (desks, computers, lamps, beds with pillows/blankets, nightstands with digital clocks, medical monitors, telemetry side-cards, or split-screen panels).
5. **Multi-Panel / Split-Screen Layouts for Group Lines**:
   - Whenever the narration lists multiple people, places, or comparisons (e.g., *"friends, coworkers, and family"* or *"normal human vs. you"*), render a **2-Panel or 3-Panel Split Screen** with distinct framed cards, category badges, and unique props in each panel rather than repeating identical clones.

## Step 3: Anti-Aliased Forward-Kinematics Capsule Renderer
Render at **2x Supersampling (`3840x2160` downscaled via `Image.Resampling.LANCZOS` to `1920x1080`)**, use `ImageFilter.GaussianBlur(radius=24)` on an RGBA layer for head/object glows, and draw all stickman limbs using rounded capsule segments (`line` + filled circles at both endpoints) with `scale >= 2.0`.

## Step 4: Mandatory 15-Second Preview & 5-Point Visual Audit
1. Render `preview_15s.mp4` and extract 5 PNG frames (`1s, 4s, 8s, 11s, 14s`).
2. Visually inspect all 5 PNG frames before responding to the user:
   - [ ] Are stick figures large (`450px–520px` tall, ~45–50% of screen height)?
   - [ ] Is the Top HUD Banner 100% visible at the end of every scene (zero top-edge clipping)?
   - [ ] Is there zero overlap between character heads/bodies and text cards?
   - [ ] Does every scene have rich room/environment props or split-screen panels filling the left, center, and right zones?
   - [ ] Are all joints smooth capsules and all glows soft Gaussian blurs?
   Fix any failed check before showing `preview_15s.mp4` to the user.

## Step 5: Full Multi-Scene Render & FFmpeg Master Mux
1. Upon user approval, render the full video at 30 FPS and mux voiceover + ducked ambient score + procedural SFX into `<project_name>_final.mp4`.
