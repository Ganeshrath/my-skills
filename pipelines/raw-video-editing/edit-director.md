# Edit Director — Raw Video Editing Pipeline

## Stage Purpose

The `edit` stage transforms the `edit_plan`, `asset_manifest`, and `enhance_report` into concrete, timeline-precise `edit_decisions` — the final cut sheet that the compose stage will render. This is where b-roll clips get exact frame-level timecodes, captions get word-boundary timestamps, and every audio layer gets its precise volume envelope.

## Inputs

- `edit_plan` (required) — the creative blueprint: insert points, transitions, effects, BGM, SFX, captions
- `asset_manifest` (required) — all sourced assets with on-disk paths
- `enhance_report` (required) — enhanced audio/video paths and quality metrics
- `analyze_report` (optional) — transcript with word-level timestamps for caption timing

## Workflow

### Step 1: Build the Master Timeline

Create a frame-accurate timeline of the entire video:

```
[0.0s] ─── original footage ─── [5.3s] ─── broll_001 ─── [7.8s] ─── original ─── [12.1s] ...
         ├── transition_001 at 5.3s (slide, 0.2s)
         ├── transition_002 at 7.8s (fade, 0.15s)
         ├── sfx_001 at 5.3s (whoosh)
         └── bgm continuous (ducked during speech)
```

**Rules:**
- Timeline must be continuous — no gaps, no overlaps in the primary video track
- B-roll overlays occupy specific time ranges as defined in `edit_plan.broll_inserts`
- Transitions straddle cut points (half before, half after)
- Captions run continuously during speech segments

### Step 2: B-Roll Overlay Cuts

For each b-roll insert from `edit_plan`, create a cut entry:

```json
{
  "cut_id": "broll_overlay_001",
  "type": "broll_insert",
  "source_path": "assets/video/broll_001.mp4",
  "in_seconds": 5.3,
  "out_seconds": 7.8,
  "overlay_mode": "full_replace",
  "transition_in": {"type": "slide", "direction": "left", "duration": 0.2},
  "transition_out": {"type": "slide", "direction": "right", "duration": 0.2},
  "opacity": 1.0,
  "z_index": 1
}
```

**Timing precision rules:**
- Align b-roll entries to speech pause boundaries (from transcript word timestamps)
- Never cut mid-word — snap to the nearest word boundary
- B-roll should start 0.1s after the last word before the pause
- B-roll should end 0.1s before the first word after the pause

### Step 3: Caption Timeline

Generate caption entries from the `analyze_report.transcript.words`:

```json
{
  "caption_id": "cap_001",
  "type": "word_caption",
  "word": "plugins",
  "start_seconds": 1.2,
  "end_seconds": 1.6,
  "is_punch_word": true,
  "punch_effects": ["glow", "scale_1.2x"],
  "style": {
    "position": "bottom_center",
    "font_size": 42,
    "highlight_color": "#22D3EE",
    "background": "rgba(0, 0, 0, 0.7)"
  }
}
```

**Caption grouping:**
- Group words into display chunks of 3–5 words
- Each chunk appears/disappears together
- Highlight the active word within the chunk
- Punch words get special effects (glow, scale, color burst)

**Punch word detection:**
- Words matching the `analyze_report.content_topics` → highlight
- Words in ALL CAPS in transcript → highlight
- Numbers and statistics → highlight
- Emotional intensifiers (amazing, incredible, critical, warning) → highlight

### Step 4: Audio Mix Decisions

Build the audio layer stack:

```json
{
  "audio_layers": [
    {
      "layer_id": "voice",
      "type": "enhanced_original",
      "source_path": "assets/audio/enhanced_audio.wav",
      "volume": 1.0,
      "priority": 1,
      "ducking": false
    },
    {
      "layer_id": "bgm",
      "type": "background_music",
      "source_path": "assets/music/bgm_001.mp3",
      "volume": 0.18,
      "priority": 3,
      "ducking": true,
      "duck_trigger": "voice",
      "duck_threshold_db": -20,
      "fade_in_seconds": 1.5,
      "fade_out_seconds": 2.5
    },
    {
      "layer_id": "sfx_track",
      "type": "sound_effects",
      "events": [
        {
          "sfx_id": "sfx_001",
          "source_path": "assets/audio/sfx/whoosh_001.wav",
          "at_seconds": 5.3,
          "volume": 0.35
        }
      ],
      "priority": 2
    }
  ]
}
```

**Audio mix rules (from AGENT_GUIDE.md global standards):**
- Voice: 1.0 (already normalized to -14 LUFS in enhance stage)
- BGM: 0.18–0.22 (-14dB to -18dB) during speech, with ducking
- SFX: 0.30–0.45 (-15dB to -18dB), brief and contextual
- BGM fade-in: 1.5s, fade-out: 2.5s

### Step 5: Effect Entries

Convert `edit_plan.effects` into renderable entries:

```json
{
  "effect_id": "effect_001",
  "type": "zoom_emphasis",
  "start_seconds": 15.0,
  "end_seconds": 17.5,
  "parameters": {
    "scale_from": 1.0,
    "scale_to": 1.15,
    "easing": "ease_in_out",
    "center": "face"
  }
}
```

### Step 6: Set Render Runtime

Choose the composition engine:

- **Remotion** (recommended for raw video editing) — handles video compositing, caption burn, overlays, transitions with spring physics
- **FFmpeg** — fallback if Remotion is unavailable; less dynamic but functional
- **HyperFrames** — only if the edit plan calls for HTML/GSAP-native motion graphics

```json
{
  "render_runtime": "remotion",
  "render_runtime_rationale": "Raw video editing uses video compositing with caption burn and b-roll overlays — Remotion handles this natively"
}
```

## Canonical Output: `edit_decisions`

Write to `projects/<project-id>/artifacts/edit_decisions.json`:

```json
{
  "branch": "raw-video-editing",
  "source_file": "raw video markup/filename.mp4",
  "render_runtime": "remotion",
  "total_duration_seconds": 45.2,
  "video_track": {
    "base_video": "assets/video/enhanced_video.mp4 OR original source",
    "broll_overlays": [...]
  },
  "transitions": [...],
  "effects": [...],
  "captions": [...],
  "audio_layers": [...],
  "timeline_validation": {
    "continuous": true,
    "gaps": [],
    "overlaps": [],
    "total_cuts": 12
  }
}
```

## Quality Bar

- Timeline is continuous with no unintended gaps
- Every asset reference points to a real file on disk (cross-check with `asset_manifest`)
- Caption timestamps align with transcript word boundaries (±0.05s)
- Audio layer priorities are correct (voice > SFX > BGM)
- B-roll cuts snap to word boundaries, never mid-word
- `render_runtime` matches what was planned (no silent swap)

## Review Checklist

1. ✅ Timeline covers 100% of the video duration
2. ✅ All asset paths exist on disk
3. ✅ Caption words match the transcript
4. ✅ Audio mix follows the global standards (voice > SFX > BGM)
5. ✅ No two transitions are the same type consecutively
6. ✅ B-roll doesn't overlap with face-visible speaker moments (unless PIP)
7. ✅ `render_runtime` is explicitly set with rationale
