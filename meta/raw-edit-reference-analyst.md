# Raw Edit Reference Analyst — Learning from Existing Videos

## Purpose

This meta skill teaches the agent to analyze videos in the `raw video markup/` folder as **reference material** — extracting editing patterns, styles, and quality benchmarks that inform future raw video editing decisions. It is the self-learning backbone of the raw-video-editing branch.

## When to Run

- **On first use:** Before the first raw video edit, analyze all reference videos in the folder to bootstrap the editing patterns
- **After each build:** Compare the output against reference quality and update patterns
- **On demand:** When the user asks "learn from this video" or "analyze editing style"

## Reference Analysis Workflow

### Step 1: Identify Reference Videos

Scan `raw video markup/` for completed, professionally edited videos. These are your learning material — videos that represent the **target output quality**.

```python
from pathlib import Path

markup_dir = Path("raw video markup")
reference_videos = [f for f in markup_dir.glob("*.mp4") if not f.stem.endswith("_edited")]
```

### Step 2: Analyze Each Reference Video

For each reference video, run the full analysis suite:

#### Scene Detection
```python
from tools.analysis.scene_detect import SceneDetect
scenes = SceneDetect().execute({
    "video_path": str(video_path),
    "threshold": 27.0,
    "min_scene_length": 0.5
})
```

Extract:
- Average scene/cut duration
- Scene duration distribution (min, max, median, std dev)
- Cut frequency (cuts per minute)

#### Audio Analysis
```python
from tools.analysis.audio_energy import AudioEnergy
energy = AudioEnergy().execute({
    "audio_path": str(video_path),
    "window_size": 0.5
})
```

Extract:
- Music-to-speech ratio
- Overall volume profile
- Dynamic range
- Presence of SFX layers

#### Visual Analysis
```python
from tools.analysis.video_analyzer import VideoAnalyzer
visual = VideoAnalyzer().execute({
    "video_path": str(video_path),
    "operations": ["metadata", "quality", "motion"]
})
```

Extract:
- Resolution, aspect ratio, fps
- Color palette tendency
- Motion intensity (static vs dynamic)
- Text overlay frequency

#### Transcription
```python
from tools.analysis.transcriber import Transcriber
transcript = Transcriber().execute({
    "audio_path": str(video_path),
    "word_level": True
})
```

Extract:
- Words per minute (pacing)
- Language
- Caption style (if burned-in captions are detected)

### Step 3: Extract Editing Patterns

From the analysis results, compute aggregate patterns:

```python
patterns = {
    "avg_cut_duration_seconds": round(sum(scene_durations) / len(scene_durations), 1),
    "transition_preferences": detect_transition_types(scenes),
    "broll_density_per_minute": estimate_broll_density(scenes, visual_analysis),
    "broll_avg_duration_seconds": estimate_broll_avg_duration(scenes),
    "audio_mix_profile": {
        "original_voice_target_lufs": -14,
        "bgm_volume": estimate_bgm_level(energy),
        "sfx_volume": estimate_sfx_level(energy)
    },
    "caption_style": {
        "position": detect_caption_position(visual_analysis),
        "font_size": estimate_caption_size(visual_analysis),
        "highlight_style": detect_highlight_style(visual_analysis)
    },
    "color_grade_profile": detect_color_grade(visual_analysis),
    "effect_density": estimate_effect_density(scenes, visual_analysis)
}
```

**Note:** These are estimates from analysis — the agent uses its judgment to interpret the analysis results. Perfect extraction isn't possible without labeled training data, but approximate patterns are vastly better than no patterns.

### Step 4: Store Reference Analysis

Append to `raw_edit_lessons.json`:

```python
import json
from datetime import datetime

lessons = json.load(open("raw_edit_lessons.json"))

analysis_entry = {
    "video_file": str(video_path),
    "analyzed_at": datetime.now().isoformat(),
    "metadata": {
        "duration_seconds": visual["duration"],
        "resolution": visual["resolution"],
        "aspect_ratio": visual["aspect_ratio"],
        "fps": visual["fps"]
    },
    "scene_stats": {
        "total_scenes": len(scenes),
        "avg_duration": avg_cut_duration,
        "min_duration": min(scene_durations),
        "max_duration": max(scene_durations),
        "cuts_per_minute": cuts_per_minute
    },
    "audio_profile": {
        "has_music": True,
        "has_sfx": True,
        "speech_ratio": speech_to_total_ratio,
        "peak_db": peak_db,
        "rms_db": rms_db
    },
    "visual_profile": {
        "dominant_colors": [...],
        "motion_intensity": "medium",
        "text_overlay_frequency": "frequent"
    },
    "learning_notes": "Professional short-form video with fast cuts, frequent text overlays, and energetic BGM"
}

lessons["reference_analyses"].append(analysis_entry)

# Update the aggregate editing patterns
lessons["editing_patterns"] = patterns

with open("raw_edit_lessons.json", "w") as f:
    json.dump(lessons, f, indent=2)
```

### Step 5: Pattern Application

When the `plan-director` runs for a new video, it reads `raw_edit_lessons.json.editing_patterns` and uses them as defaults. Patterns are **guides, not rules** — the agent should adapt based on the specific video's content and style.

**Application rules:**
- If `avg_cut_duration_seconds` is known → use as the default b-roll insert duration
- If `broll_density_per_minute` is known → use as the target insert count
- If `audio_mix_profile.bgm_volume` is known → use as the BGM volume
- If `caption_style` is known → use as the caption configuration
- Always allow the edit plan to override patterns based on content analysis

## Reverse-Engineering Editing Approach

For videos that represent **target output quality** (what the user wants their edited videos to look like):

1. **Identify the editing style category:**
   - Fast-paced social media (cuts every 1–3s, lots of text, high energy)
   - Tutorial/educational (longer cuts, screen recordings, calm music)
   - Cinematic/dramatic (slow builds, emotional music, minimal text)
   - Vlog/casual (medium cuts, personality-driven, upbeat music)

2. **Document the specific techniques used:**
   - How b-rolls are integrated (full replace, PIP, split screen)
   - Caption style (bottom center, animated word-by-word, static blocks)
   - Transition preferences (hard cuts, slides, fades, glitches)
   - Audio mix character (heavy BGM, minimal BGM, SFX-heavy)
   - Color grading approach (warm, cool, vibrant, muted)

3. **Store as a named "editing profile" in the patterns:**

```json
{
  "editing_patterns": {
    "profile_name": "fast-paced-social-short",
    "profile_description": "Quick cuts, frequent text overlays, energetic BGM, word-level captions",
    ...
  }
}
```

## Quality of Learning

- Analysis should run on at least 2 reference videos for meaningful patterns
- Single-video analysis is valid but noted as "preliminary"
- Patterns improve with each analyzed reference and each completed build
- Contradictory patterns across references → note the variance, use the median
