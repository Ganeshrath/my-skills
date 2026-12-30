# Compose Director — Raw Video Editing Pipeline

## Stage Purpose

The `compose` stage renders the final video from the `edit_decisions`. It takes the enhanced audio, b-roll clips, original footage, captions, effects, BGM, and SFX — and produces a single polished MP4 output.

**Key difference from Branch 1 compose:** The original footage is the backbone. B-rolls are inserts layered on top. The output should feel like the same video, but professionally edited — not a completely new production.

## Inputs

- `edit_decisions` (required) — the complete cut sheet with timeline, assets, audio layers
- `asset_manifest` (required) — all asset file paths
- `enhance_report` (required) — enhanced audio/video paths
- `analyze_report` (optional) — source metadata for validation
- `edit_plan` (optional) — original plan for cross-referencing

## Workflow

### Step 1: Validate Runtime Availability

```python
from tools.tool_registry import registry
import json
registry.discover()
info = registry._tools['video_compose'].get_info()
print('Render engines:', info.get('render_engines'))
```

Verify that `edit_decisions.render_runtime` is available. If not, **stop and escalate** per the Decision Communication Contract. Do NOT silently swap runtimes.

### Step 2: Prepare Video Layers

#### Base Video Track
- Use enhanced video from `enhance_report.video_enhancements.enhanced_video_path`
- If `use_original_video: true`, use the original source file

#### B-Roll Overlays
- For each `broll_overlay` in `edit_decisions.video_track.broll_overlays`:
  - Verify the clip file exists at the specified path
  - Confirm resolution matches the base video
  - Note the in/out timestamps and overlay mode

### Step 3: Render via Chosen Runtime

#### Remotion Path (recommended)

Build a composition that layers:
1. Base video (continuous)
2. B-roll inserts at specified timestamps (z-index above base)
3. Transitions between cuts (spring physics)
4. Effects (zoom, Ken Burns)
5. Caption overlay (word-level with punch effects)

The composition structure follows the Remotion `video_compose` pattern but uses the raw video as the primary `Sequence` instead of generated scenes.

```python
from tools.video.video_compose import VideoCompose
result = VideoCompose().execute({
    "operation": "render",
    "edit_decisions": edit_decisions,
    "project_dir": "projects/<project-id>/",
    "output_path": "projects/<project-id>/renders/raw_edit_final.mp4",
    "render_runtime": "remotion"
})
```

#### FFmpeg Path (fallback)

If Remotion is unavailable and the user approved FFmpeg fallback:

1. **Video assembly:** Use ffmpeg complex filter to overlay b-rolls at timestamps
2. **Caption burn:** Use `remotion_caption_burn` or ffmpeg subtitle filter
3. **Transitions:** Use ffmpeg xfade filter between segments

```bash
# B-roll overlay at specific timestamp
ffmpeg -i base_video.mp4 -i broll_001.mp4 \
  -filter_complex "[0:v][1:v]overlay=enable='between(t,5.3,7.8)'" \
  -c:a copy output_with_broll.mp4
```

### Step 4: Audio Master Mix

Use `AudioMixer` to combine all audio layers:

```python
from tools.audio.audio_mixer import AudioMixer
result = AudioMixer().execute({
    "operation": "mix",
    "layers": [
        {
            "path": "assets/audio/enhanced_audio.wav",
            "volume": 1.0,
            "type": "voice"
        },
        {
            "path": "assets/music/bgm_001.mp3",
            "volume": 0.18,
            "ducking": True,
            "duck_reference": "assets/audio/enhanced_audio.wav",
            "fade_in": 1.5,
            "fade_out": 2.5
        },
        {
            "path": "assets/audio/sfx/whoosh_001.wav",
            "volume": 0.35,
            "at_seconds": 5.3
        }
    ],
    "output_path": "projects/<project-id>/assets/audio/master_mix.wav",
    "target_lufs": -14
})
```

### Step 5: Final Mux

Combine the rendered video with the master audio mix:

```bash
ffmpeg -y -i rendered_video.mp4 -i master_mix.wav \
  -map 0:v:0 -map 1:a:0 \
  -c:v copy -c:a aac -b:a 192k \
  -shortest -movflags +faststart \
  projects/<project-id>/renders/raw_edit_final.mp4
```

**CRITICAL:** Always use explicit stream mapping (`-map 0:v:0 -map 1:a:0`). Default mapping drops external audio — this is a known bug pattern from AGENT_GUIDE.md §5 "Robust Audio/Video Muxing."

### Step 6: Output Validation

Validate the final output:

```bash
ffprobe -v error -show_entries format=duration,size,bit_rate -show_entries stream=codec_name,width,height,sample_rate,channels \
  -of json projects/<project-id>/renders/raw_edit_final.mp4
```

Check:
- Duration matches original (±2 seconds for transition padding)
- Resolution matches source
- Audio stream is present with correct sample rate
- File size is reasonable

## Canonical Output: `render_report`

Write to `projects/<project-id>/artifacts/render_report.json`:

```json
{
  "branch": "raw-video-editing",
  "source_file": "raw video markup/filename.mp4",
  "render_runtime": "remotion",
  "output_path": "projects/<project-id>/renders/raw_edit_final.mp4",
  "output_metadata": {
    "duration_seconds": 45.5,
    "resolution": "1080x1920",
    "fps": 30,
    "codec": "h264",
    "audio_codec": "aac",
    "file_size_mb": 28.5
  },
  "composition_summary": {
    "base_video_source": "original",
    "broll_inserts": 3,
    "transitions": 6,
    "effects": 2,
    "caption_words": 280,
    "audio_layers": 3,
    "render_time_seconds": 45
  },
  "validation": {
    "ffprobe_passed": true,
    "duration_delta_seconds": 0.3,
    "audio_present": true,
    "resolution_matches": true
  }
}
```

## Quality Bar

- Output file exists and plays correctly
- Duration is within ±2 seconds of the original
- Audio is present and balanced (voice dominant, BGM subtle)
- B-roll inserts are visible at the planned timestamps
- Captions are readable and correctly timed
- Transitions are smooth (no black frames, no glitches)
- File uses H.264/AAC encoding with faststart flag

## Review Checklist

1. ✅ Output file exists at the documented path
2. ✅ ffprobe validation passes
3. ✅ Audio stream is present and not silent
4. ✅ Resolution matches the source video
5. ✅ Explicit stream mapping was used for muxing
6. ✅ `render_runtime` in the report matches `edit_decisions` (no silent swap)
