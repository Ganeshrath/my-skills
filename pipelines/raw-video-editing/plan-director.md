# Plan Director — Raw Video Editing Pipeline

## Stage Purpose

The `plan` stage takes the `analyze_report` and produces a detailed **edit blueprint** — an `edit_plan` artifact that specifies exactly where every b-roll insert, transition, effect, caption, SFX hit, and BGM cue goes. This is the creative brain of raw video editing.

**This is the most important human-gated stage.** The user reviews and approves the edit plan before any assets are sourced or money is spent.

## Inputs

- `analyze_report` (required) — scene boundaries, transcript, audio quality, content topics, b-roll keywords

## Consulting Reference Patterns

**Before creating the plan**, check `raw_edit_lessons.json` for learned editing patterns:

```python
import json
lessons = json.load(open("raw_edit_lessons.json"))
patterns = lessons.get("editing_patterns", {})
```

If patterns have been learned from reference videos (via `skills/meta/raw-edit-reference-analyst.md`), use them as defaults:
- `avg_cut_duration_seconds` → guides b-roll insert duration
- `transition_preferences` → guides transition selection
- `broll_density_per_minute` → guides how many inserts to plan
- `audio_mix_profile` → guides BGM/SFX levels
- `caption_style` → guides caption design

If no patterns exist yet, use the sensible defaults documented below.

## Workflow

### Step 1: B-Roll Insert Planning

Identify natural insert points from the `analyze_report`:
- **Pause points** — gaps in speech where b-roll won't compete with dialogue
- **Topic transitions** — scene boundaries where the subject changes
- **Illustrative moments** — when the speaker describes something visual ("look at this dashboard", "the AI generates...")

For each insert point, specify:
```json
{
  "insert_id": "broll_001",
  "start_seconds": 5.3,
  "duration_seconds": 2.5,
  "content_query": "AI code editor interface",
  "source_priority": ["stock_api", "ai_generated"],
  "overlay_mode": "full_replace",
  "rationale": "Speaker describes Claude Code — show the interface"
}
```

**Density rules (defaults when no learned patterns exist):**
- Short videos (<60s): 2–4 b-roll inserts
- Medium videos (60–180s): 4–8 b-roll inserts
- Long videos (>180s): 1 insert per 20–30 seconds
- Never exceed 40% of total duration as b-roll
- Never insert b-roll over the speaker's face during emotional/important delivery

**Overlay modes:**
- `full_replace` — b-roll completely replaces the frame (most common)
- `picture_in_picture` — b-roll in a corner while original plays
- `split_screen` — side by side
- `background_blur` — b-roll behind translucent overlay with speaker on top

### Step 2: Transition Planning

Place transitions at:
- Scene boundaries (from `analyze_report.scenes`)
- B-roll entry/exit points
- Major topic shifts

**Default transition rules:**
- Duration: 0.15s–0.25s (fast, snappy)
- Types to use: `fade`, `slide`, `zoom`, `glitch`, `swipe`
- Never use the same transition type consecutively
- Reserve `glitch` for high-energy or tech-themed moments
- Use `fade` sparingly (max 2 per video)

```json
{
  "transition_id": "trans_001",
  "at_seconds": 5.3,
  "type": "slide",
  "direction": "left",
  "duration_seconds": 0.2
}
```

### Step 3: Effect Planning

Plan visual effects that enhance without overwhelming:

**Motion graphics:**
- Lower thirds for key stats or names
- Animated text callouts for key phrases
- Progress bars or counters for numerical data
- Icon overlays for topic tags

**Visual effects:**
- Zoom emphasis on key moments (1.1x–1.2x, subtle)
- Speed ramp for montage sections (1.2x–1.5x)
- Vignette on dramatic moments
- Ken Burns on static shots (slow pan/zoom to add life)

**Rules:**
- Max 3 simultaneous visual layers (original + overlay + caption)
- Effects should support the content, not distract from it
- Every effect must have a content rationale

### Step 4: BGM Selection

Based on the `analyze_report.transcript.emotional_tone`:

| Tone | BGM Style | BPM Range |
|------|-----------|-----------|
| educational-calm | Lo-fi ambient, soft piano | 70–90 |
| educational-energetic | Upbeat electronic, tech pop | 110–130 |
| dramatic | Cinematic strings, tension builds | 80–100 |
| casual-conversational | Acoustic, light pop | 90–110 |
| hype-energy | Trap beats, EDM drops | 130–150 |

```json
{
  "bgm_mood": "educational-energetic",
  "bgm_query": "upbeat tech background music",
  "bgm_source_priority": ["music_library", "stock_api", "ai_generated"],
  "bgm_volume": 0.18,
  "bgm_ducking": true,
  "bgm_duck_threshold_db": -20,
  "bgm_fade_in_seconds": 1.5,
  "bgm_fade_out_seconds": 2.5
}
```

### Step 5: SFX Planning

Place subtle sound effects at:
- Transitions: whoosh, swipe sound
- B-roll entries: soft impact or reveal
- Key stat appearances: notification ping, digital accent
- Scene changes: ambient shift

**Rules:**
- SFX volume: 0.25–0.40 (always under speech)
- Max 1 SFX per 3 seconds (avoid audio clutter)
- SFX must match the visual event it accompanies

### Step 6: Caption Strategy

Define the caption approach:
```json
{
  "caption_enabled": true,
  "caption_source": "transcription",
  "caption_style": "word_highlight",
  "caption_position": "bottom_center",
  "caption_font_size": 42,
  "caption_highlight_color": "#22D3EE",
  "caption_background": "rgba(0, 0, 0, 0.7)",
  "punch_word_detection": true,
  "punch_word_effects": ["glow", "scale_1.2x"]
}
```

## Canonical Output: `edit_plan`

Write to `projects/<project-id>/artifacts/edit_plan.json`:

```json
{
  "branch": "raw-video-editing",
  "source_file": "raw video markup/filename.mp4",
  "total_duration_seconds": 45.2,
  "broll_inserts": [...],
  "transitions": [...],
  "effects": [...],
  "bgm": {...},
  "sfx": [...],
  "captions": {...},
  "render_runtime": "remotion",
  "edit_density": {
    "broll_percent": 22,
    "effects_count": 5,
    "transitions_count": 8,
    "sfx_count": 6
  }
}
```

## Quality Bar

- Every b-roll insert has a `rationale` explaining why it belongs there
- B-roll total duration ≤ 40% of video duration
- No two consecutive transitions use the same type
- BGM mood matches the transcript's emotional tone
- Caption strategy is defined even if captions are disabled (document why)

## Review Checklist

1. ✅ B-roll inserts don't overlap with face-visible speaker moments (unless `overlay_mode` is PIP)
2. ✅ Transition density is reasonable (not every 1s — but at natural breaks)
3. ✅ BGM mood matches the video's energy
4. ✅ SFX count doesn't exceed 1 per 3 seconds
5. ✅ Edit plan is presentable to the user for approval
