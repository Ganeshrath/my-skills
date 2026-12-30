# Publish Director — Raw Video Editing Pipeline

## Stage Purpose

The `publish` stage is the final step: export the rendered video to the `raw video markup/` folder alongside the original, record the build in `raw_edit_lessons.json`, and capture any lessons learned.

## Inputs

- `render_report` (required) — output file path, metadata, validation results
- `analyze_report` (optional) — source metadata for before/after comparison
- `edit_plan` (optional) — planned edits for completion audit
- `enhance_report` (optional) — enhancement metrics

## Workflow

### Step 1: Copy to Destination

Copy the rendered output to `raw video markup/` with the naming convention:

```
{original_stem}_edited.mp4
```

Example: If the source was `3 Free AI PLugins to Turn Claude Code Into an SEO Expert.mp4`, the output is:
`3 Free AI PLugins to Turn Claude Code Into an SEO Expert_edited.mp4`

```python
import shutil
from pathlib import Path

source = Path(render_report["output_path"])
original_stem = Path(analyze_report["source_file"]).stem
dest = Path("raw video markup") / f"{original_stem}_edited.mp4"
shutil.copy2(source, dest)
```

### Step 2: Record Build in raw_edit_lessons.json

Append a new build entry:

```python
import json
from datetime import datetime

lessons_path = "raw_edit_lessons.json"
lessons = json.load(open(lessons_path))

build_entry = {
    "id": f"raw_build_{len(lessons['builds']) + 1:04d}",
    "branch": "raw-video-editing",
    "source_file": analyze_report["source_file"],
    "output_file": str(dest),
    "timestamp": datetime.now().isoformat(),
    "metadata": {
        "source_duration_seconds": analyze_report["metadata"]["duration_seconds"],
        "output_duration_seconds": render_report["output_metadata"]["duration_seconds"],
        "resolution": render_report["output_metadata"]["resolution"],
        "file_size_mb": render_report["output_metadata"]["file_size_mb"],
        "render_runtime": render_report["render_runtime"],
        "broll_inserts": render_report["composition_summary"]["broll_inserts"],
        "transitions": render_report["composition_summary"]["transitions"],
        "effects": render_report["composition_summary"]["effects"],
        "caption_words": render_report["composition_summary"]["caption_words"],
        "audio_layers": render_report["composition_summary"]["audio_layers"]
    }
}

lessons["builds"].append(build_entry)
```

### Step 3: Capture Lessons Learned

After each build, the agent must self-assess and record any lessons:

**Questions to answer:**
1. Did any b-roll clip not match the content well? → Lesson about search queries
2. Was the BGM mood appropriate? → Lesson about mood matching
3. Were transitions too frequent or too sparse? → Lesson about density
4. Did audio enhancement improve or degrade quality? → Lesson about processing settings
5. Were captions readable at the source resolution? → Lesson about caption sizing

```python
# Example lesson entry
lesson = {
    "id": f"raw_lesson_{len(lessons['lessons']) + 1:04d}",
    "category": "broll_matching",
    "issue": "Stock footage for 'AI code editor' returned generic laptop typing clips",
    "fix": "Use more specific queries: 'VS Code extension panel', 'terminal command line output', 'code syntax highlighting'",
    "is_global": True,
    "source_file": analyze_report["source_file"],
    "timestamp": datetime.now().isoformat()
}
lessons["lessons"].append(lesson)
```

### Step 4: Update Editing Patterns

If this build produced good results, update the `editing_patterns` running averages:

```python
patterns = lessons["editing_patterns"]

# Update averages (simple running average for now)
builds = lessons["builds"]
if len(builds) >= 2:
    # Average b-roll density across all builds
    total_broll = sum(b["metadata"]["broll_inserts"] for b in builds)
    total_duration = sum(b["metadata"]["source_duration_seconds"] for b in builds)
    patterns["broll_density_per_minute"] = round((total_broll / total_duration) * 60, 1)

    # Average cut duration
    total_transitions = sum(b["metadata"]["transitions"] for b in builds)
    if total_transitions > 0:
        patterns["avg_cut_duration_seconds"] = round(total_duration / total_transitions, 1)
```

### Step 5: Write Updated Lessons

```python
with open(lessons_path, "w") as f:
    json.dump(lessons, f, indent=2)
```

### Step 6: Generate Before/After Summary

Present to the user:

```
✅ RAW VIDEO EDIT COMPLETE

Source: 3 Free AI PLugins to Turn Claude Code Into an SEO Expert.mp4
Output: 3 Free AI PLugins to Turn Claude Code Into an SEO Expert_edited.mp4

ENHANCEMENTS APPLIED:
  🎤 Audio: Denoised + normalized to -14 LUFS
  🎬 B-Roll: 3 inserts (stock footage from Pexels)
  🎵 BGM: Upbeat tech track, ducked under speech
  💬 Captions: 280 words, word-level highlighting
  🔊 SFX: 4 transition whooshes
  ✨ Effects: 2 zoom emphases
  🎨 Color: No adjustment needed (original was good)
  📐 Transitions: 6 cuts (slide, fade, swipe)

METRICS:
  Duration: 45.2s → 45.5s (+0.3s)
  File size: 3.8MB → 28.5MB
  Audio: -18.5 dB RMS → -14.2 dB RMS

Build recorded in raw_edit_lessons.json (raw_build_0001)
```

## Canonical Output: `publish_log`

Write to `projects/<project-id>/artifacts/publish_log.json`:

```json
{
  "branch": "raw-video-editing",
  "source_file": "raw video markup/filename.mp4",
  "output_file": "raw video markup/filename_edited.mp4",
  "output_exists": true,
  "build_id": "raw_build_0001",
  "lessons_recorded": 1,
  "patterns_updated": true,
  "before_after": {
    "duration_delta_seconds": 0.3,
    "file_size_delta_mb": 24.7,
    "audio_rms_delta_db": 4.3,
    "enhancements_summary": "Audio denoise + normalize, 3 b-roll inserts, BGM, 280-word captions, 4 SFX, 2 zoom effects, 6 transitions"
  }
}
```

## Quality Bar

- Output file exists in `raw video markup/` with correct naming
- Build record is in `raw_edit_lessons.json`
- At least one lesson is captured per build (even if it's "everything worked well")
- Before/after summary is presented to the user
- `editing_patterns` are updated if enough data exists

## Review Checklist

1. ✅ Output file exists at `raw video markup/{stem}_edited.mp4`
2. ✅ Build entry appended to `raw_edit_lessons.json`
3. ✅ Lessons captured and categorized
4. ✅ Before/after metrics are accurate
5. ✅ User has seen the completion summary
