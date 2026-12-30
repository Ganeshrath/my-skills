# Asset Director — Raw Video Editing Pipeline

## Stage Purpose

The `assets` stage sources all the creative material specified in the `edit_plan`: b-roll clips, SFX audio files, background music, and motion graphics templates. Everything must be on disk and validated before the edit stage can use it.

## Inputs

- `edit_plan` (required) — b-roll insert specs, BGM query, SFX list
- `analyze_report` (required) — source video metadata for resolution/aspect ratio matching

## B-Roll Sourcing — Priority Order

For each b-roll insert in the edit plan, source clips in this order:

### 1. Stock Video APIs (Primary)

Use `pexels_video` and `pixabay_video` (free, royalty-free):

```python
from tools.video.pexels_video import PexelsVideo
result = PexelsVideo().execute({
    "query": insert["content_query"],
    "orientation": "portrait",  # 9:16 videos
    "per_page": 5,
    "min_duration": insert["duration_seconds"],
    "output_dir": "projects/<project-id>/assets/video/"
})
```

**Selection criteria:**
- Resolution ≥ source video resolution
- Aspect ratio matches source (9:16 for vertical shorts)
- Duration ≥ planned insert duration
- Content visually matches the query (review frame samples if available)
- No watermarks, no text overlays from the stock source

**Processing after download:**
- Scale/crop to exact source resolution using ffmpeg
- Trim to exact planned duration
- Apply any planned overlay mode (PIP, split screen)

### 2. AI-Generated Video (Fallback)

If stock APIs return no suitable matches, use `video_selector` to generate:

```python
from tools.video.video_selector import VideoSelector
result = VideoSelector().execute({
    "prompt": f"Professional b-roll footage of {insert['content_query']}, vertical format, 9:16 aspect ratio, cinematic quality",
    "duration": insert["duration_seconds"],
    "aspect_ratio": "9:16",
    "output_path": "projects/<project-id>/assets/video/"
})
```

**Important:** Announce the provider, model, and cost before any paid generation call. Get user approval per the Decision Communication Contract.

### B-Roll Post-Processing

Every b-roll clip must be normalized to match the source video:

```bash
# Scale and crop to exact source dimensions
ffmpeg -i broll_raw.mp4 -vf "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920" -c:a copy broll_processed.mp4
```

Write processed clips to `projects/<project-id>/assets/video/broll_001.mp4`.

## BGM Sourcing

### 1. Music Library (check first)

```python
from tools.audio.music_library import MusicLibrary
result = MusicLibrary().execute({"operation": "list"})
```

If user has tracks in `music_library/`, present them as options.

### 2. Stock Music APIs

Use `freesound_music`, `pixabay_music` for royalty-free tracks:

```python
from tools.audio.pixabay_music import PixabayMusic
result = PixabayMusic().execute({
    "query": edit_plan["bgm"]["bgm_query"],
    "min_duration": analyze_report["metadata"]["duration_seconds"],
    "output_dir": "projects/<project-id>/assets/music/"
})
```

### 3. AI Music Generation (last resort)

Use `music_gen` or `suno_music` if configured.

### BGM Post-Processing

- Trim/loop to match video duration
- Apply fade-in (1.5s) and fade-out (2.5s) as specified in edit plan
- Pre-duck to the planned volume level

## SFX Sourcing

For each SFX in the edit plan:

1. Check `freesound_music` with specific sound queries ("whoosh", "digital accent", "notification ping")
2. Download and normalize volume to the planned SFX level (0.25–0.40)
3. Trim to < 1.5 seconds

Write to `projects/<project-id>/assets/audio/sfx/`.

## Motion Graphics

If the edit plan calls for lower thirds, text callouts, or animated overlays:

- These are defined as Remotion scene types (`text_card`, `stat_card`, `callout`) in the edit decisions
- No separate asset generation needed — they're rendered at compose time
- But any image assets they reference (icons, logos) must be sourced here

## Canonical Output: `asset_manifest`

Write to `projects/<project-id>/artifacts/asset_manifest.json`:

```json
{
  "branch": "raw-video-editing",
  "source_file": "raw video markup/filename.mp4",
  "assets": {
    "broll_clips": [
      {
        "id": "broll_001",
        "source": "pexels",
        "source_id": "12345",
        "query": "AI code editor interface",
        "original_path": "assets/video/broll_001_raw.mp4",
        "processed_path": "assets/video/broll_001.mp4",
        "resolution": "1080x1920",
        "duration_seconds": 2.5,
        "license": "Pexels License (free)"
      }
    ],
    "bgm": {
      "id": "bgm_001",
      "source": "pixabay_music",
      "path": "assets/music/bgm_001.mp3",
      "duration_seconds": 50.0,
      "mood": "educational-energetic",
      "license": "Pixabay Content License"
    },
    "sfx": [
      {
        "id": "sfx_001",
        "source": "freesound",
        "path": "assets/audio/sfx/whoosh_001.wav",
        "duration_seconds": 0.8,
        "type": "whoosh",
        "volume": 0.35
      }
    ],
    "motion_graphics": []
  },
  "missing_assets": [],
  "cost_incurred_usd": 0.00
}
```

## Quality Bar

- All `processed_path` files exist on disk
- All b-roll clips match source resolution and aspect ratio
- BGM duration ≥ source video duration (or is loopable)
- All SFX are ≤ 1.5 seconds
- `missing_assets` is empty (or each missing asset has a documented workaround)
- Licensing information is recorded for every sourced asset

## Review Checklist

1. ✅ Every b-roll insert from the edit plan has a corresponding clip in the manifest
2. ✅ B-roll clips are pre-processed to source dimensions
3. ✅ BGM mood matches the edit plan specification
4. ✅ SFX files are short, normalized, and contextually appropriate
5. ✅ No assets are missing or placeholder
6. ✅ Cost summary is accurate (especially if AI generation was used)
