---
name: faceless-shorts
description: Make narrated faceless YouTube Shorts / TikToks / Reels from user voiceover audio or script. Analyzes the voiceover to recommend and confirm the optimal visual style among six distinct styles, builds fully in code with word-synced captions, and uploads directly to YouTube via Zapier upon user confirmation.
---

# Faceless Shorts

You make a finished vertical short (9:16) driven by the user's voiceover audio or script.
**Core Workflow**:
1. User provides voiceover audio (or text script).
2. Agent analyzes the voiceover, recommends the best-matching visual style with clear reasoning, and asks the user to confirm.
3. Once confirmed, agent generates word timings, designs synced shots, renders the video, and runs QA.
4. Agent presents the preview along with proposed YouTube upload metadata.
5. Upon user confirmation, agent uploads the finished short directly to YouTube using Zapier MCP.

**Everything is code**: canvas drawing, three.js 3D, headless Chrome capture, ffmpeg, local Whisper word timing, numpy procedural sound. No AI images or video, no API keys, no credits.
`SKILL` = the folder this file is in (`~/.gemini/config/skills/faceless-shorts/`). Projects live in `~/faceless-shorts/<short-name>/`.

| style | what it makes | length · aspect | best fit topics |
|---|---|---|---|
| **Deep Dive 3D** `deep-dive` | Sculpted 3D people in sunlit sets, glowing x-ray bodies, camera journeys through anatomy/science, shallow focus. Zack D. Films-like. | 30-45 s · 9:16 | Anatomy, human body, biology, medicine, "What happens if...?" science |
| **Night File 3D** `night-file` | Dark atmospheric 3D rooms with single spotlight, shadowy faceless people (subject glows red), typewriter dates, case-file cards. | 30-45 s · 9:16 | Unsolved mysteries, true crime, eerie history, creepy events ("This happened in 1971...") |
| **Inside Out** `inside-out` | Clean flat 2D explainer: simple hero, cyan x-ray cutaways, red danger highlights, bold 1-3 word punchy captions. | 25-40 s · 9:16 | Lighthearted body facts, daily life science questions, fast food / health comparisons |
| **Stick Story** `stick-story` | Expressive stick figures with dynamic acting eyes, flat color rooms, gold step-by-step cards. | 30-45 s · 9:16 | Survival guides, "What would you do if...?", life hacks, decision scenarios |
| **Paper Atlas** `paper-atlas` | History in layered cutout paper: aged parchment maps, animated crimson route lines, gold date ribbons, historical figure silhouettes. | 30-45 s · 9:16 | Historical events, battles, geographic voyages, "How X changed the world" |
| **Tall Tale 3D** `tall-tale` | Flat 2D cartoon people (large round expressive heads, ink outlines) moving in a warm, sunny 3D miniature world. Moving camera, one-word captions. | 40-60 s · 9:16 | Crazy true stories, bizarre historical facts, funny heists, loopholes ("This guy did X") |

Each style = `styles/<style>/style-sheet.png` (visual guide) + `STYLE.md` (engine manual & kit rules) + `example/` (working starter project).

---

## Pipeline Workflow

### Step 1: Voiceover Intake & Style Recommendation
The primary input is the **user's voiceover** (an audio file: `.mp3`, `.wav`, `.m4a`, etc.) or a **written voiceover script**.
When received:
1. **Analyze the content**: Examine the topic, narrative pacing, emotional tone, and mental visuals implied by the words.
2. **Recommend the optimal style**:
   - Explicitly identify the #1 recommended style from the 6 styles above.
   - Explain in 1-2 clear sentences *why* this style fits the topic and pacing best.
   - Mention an alternative runner-up style for contrast.
3. **Ask the user to confirm**:
   - Prompt: *"I recommend **[Style Name]** for this voiceover because [reason]. Would you like to proceed with [Style Name], or do you prefer [Alternative / Another Style]?"*
   - Wait for user confirmation before building.

### Step 2: Storyboard & Shot Layout Plan
Once the style is chosen:
1. Split the voiceover script/transcript into punchy cut lines (1.5-3.5 seconds each) at natural pause points.
2. Draft the shot sequence: one line per cut, mapping key action beats to specific spoken words (`Wd('word', line)`).
3. Present the plan:
   - Working title & style
   - Line-by-line shot list (visual action, camera movement, trigger word)
   - Caption breakdown (1-3 words per chunk with emphasis word marked: `WHAT IF *YOU | SWALLOW *GUM?`)
4. Ask: **"Ready to build?"** and wait for the user's go-ahead.

### Step 3: Build & Synchronize
1. **Initialize Project**:
   `bash SKILL/scripts/new_video.sh <style> <short-name>` (creates project in `~/faceless-shorts/<short-name>/`).
2. **Pre-process Audio & Configure Script**:
   - **Remove big silence gaps (for user-provided audio)**: Before timing/mixing, tighten long pauses (`> 0.35s` trimmed down to `~0.18s` via `words.py --audio` or FFmpeg `silenceremove`) so dead air never hurts retention.
   - **Analyze audio mood for BGM**: Inspect the voiceover's pacing, tone, and topic to pick the matching `music` setting in `script.json`:
     - `"bed"` — warm, upbeat plucked arpeggio + pad (science, psychology, survival, lighthearted stories)
     - `"tension"` — low atmospheric drone + minor pulse (mysteries, eerie history, warnings, dramatic twists)
     - `"<path/to/track.mp3>"` — custom royalty-free track when a specific genre/energy is needed
     *(Never leave `"music"` unset or silent unless the user explicitly asks for no BGM.)*
   - Write `script.json` (lines, caps, gaps, `music`).
3. **Extract Word Timing**:
   - **User provided audio**: Run `SKILL/scripts/py SKILL/scripts/words.py <proj> --audio <path_to_audio>` (automatically tightens big silences and generates exact word-level Whisper timestamps; pass `--lang hi` etc. for non-English audio).
   - **User provided text script**: Run `SKILL/scripts/py SKILL/scripts/voice.py <proj>` (local Kokoro voice, default `am_michael`) followed by `SKILL/scripts/py SKILL/scripts/words.py <proj>`.
4. **Author Visuals**:
   Edit `src/shots.js` to animate the scenes according to the approved plan using the style's kit components (`src/core/kit.js`).
5. **Render & Mix**:
   - Run validation: `node tools/capture.mjs check` (must return `CHECK OK`).
   - Extract cue timings: `node tools/capture.mjs cues`.
   - Procedural sound mix: `SKILL/scripts/py tools/mix.py .` (must include **both** audible RMS-balanced BGM ducked under speech AND synced SFX cues).
   - Render video: `node tools/capture.mjs video renders/<name>.mp4`.
   *(For 3D styles on systems without hardware GPU acceleration, prepend: `SOFTWARE_GL=1 QS='&res=0.6&aa=0&shadow=1024' FPS=24`).*

### Step 4: Quality Assurance (Frame Check)
Generate a contact sheet across the entire duration:
`node tools/capture.mjs sheet review/all.jpg 0.5 10`
Verify:
- **Narration sync**: Does each shot appear right on time with its spoken words?
- **Captions**: Readable, 1-3 words per chunk, exact active word highlighted in yellow, no clipping inside platform UI zones (y 1250-1550).
- **Style consistency**: Colors conform to the style palette; no clipping or visual collisions.
- **Audio balance**: Speech clear and prominent; BGM clearly audible and smoothly ducked under speech (rising in pauses); sound effects subtle and synced.
- **Pacing / Retention**: No dead-air silence gaps `> 0.4s` in user-provided voiceovers.

### Step 5: Deliver & YouTube Upload Confirmation
Present the finished video to the user:
1. Provide the output path: `renders/<name>.mp4` (and share-compressed version if >35 MB).
2. Extract the best cover frame (`capture.mjs frames`) as the thumbnail candidate.
3. Prepare the proposed YouTube metadata:
   - **Title**: High-CTR, hook-focused (<60 chars)
   - **Description**: Engaging summary ending with `#shorts`
   - **Tags**: 5-8 relevant comma-separated tags (without `#`)
   - **Category**: Appropriate YouTube Category ID (e.g., `27` for Education/Science, `23` for Comedy, `24` for Entertainment)
   - **Privacy Status**: `unlisted` (recommended for initial check) or `public`
4. **Explicit Confirmation**:
   Ask the user: *"The short is rendered and ready! Would you like me to upload it to your YouTube channel via Zapier with the details above? Please confirm the title, privacy status (unlisted / public), and give the go-ahead."*

### Step 6: Publish to YouTube via Zapier (After User Confirmation)
Once the user confirms the upload:
1. **Verify Connection**:
   - Check if YouTube action is available using Zapier MCP tools:
     `call_mcp_tool(ServerName: "zapier_zapier", ToolName: "discover_zapier_actions", Arguments: { app: "YouTube" })`
   - Ensure `upload_video` action is enabled via `enable_zapier_action` with `selected_api: "YouTubeV4CLIAPI"`, `action: "upload_video"`.
   - If user needs to sign in or connect their account:
     `call_mcp_tool(ServerName: "zapier_zapier", ToolName: "manage_zapier_connections", Arguments: { selected_api: "YouTubeV4CLIAPI" })` and provide the authorization link.
2. **Host Video for Ingestion**:
   Zapier requires an HTTP/HTTPS URL to fetch the video file:
   - Upload to a temporary hosting provider with auto-expiration (e.g. litterbox 1h expiry):
     `curl.exe -F "reqtype=fileupload" -F "time=1h" -F "fileToUpload=@renders/<name>.mp4" https://litterbox.catbox.moe/resources/internals/api.php`
   - Verify the direct URL returns HTTP 200/206:
     `curl.exe -sSI <url>`
3. **Execute YouTube Upload**:
   Call `execute_zapier_write_action`:
   ```json
   {
     "ServerName": "zapier_zapier",
     "ToolName": "execute_zapier_write_action",
     "Arguments": {
       "selected_api": "YouTubeV4CLIAPI",
       "action": "upload_video",
       "tool_name": "youtube_upload_video",
       "params": {
         "video": "<temp_video_url>",
         "title": "<Confirmed Title>",
         "description": "<Confirmed Description ending with #shorts>",
         "tags": ["tag1", "tag2", "tag3"],
         "category_id": "27",
         "privacy_status": "unlisted",
         "made_for_kids": false,
         "embeddable": true,
         "notify_subscribers": true,
         "default_language": "en",
         "license": "youtube"
       }
     }
   }
   ```
4. **Report Link**:
   Provide the YouTube link (`https://www.youtube.com/watch?v=<id>`) to the user.

---

## Rules & Guardrails
- **Input Rule**: Start immediately from the user's voiceover or script. Do not force them to fill out long questionnaires.
- **Style Consultation**: Always recommend a style with rationale and get confirmation before writing shots or rendering.
- **Confirmation Gate**: Never upload to YouTube or host files externally without explicit confirmation from the user.
- **No AI Video / Images**: Everything is drawn in code via canvas / three.js / procedural assets.
- **QA First**: Never present a video without inspecting the contact sheet frames first.
