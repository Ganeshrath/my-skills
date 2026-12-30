# Analyze Director — Raw Video Editing Pipeline

## Stage Purpose

The `analyze` stage is the foundation of raw video editing. It replaces the `idea` stage — instead of creating a brief from a topic, you **extract the brief from the footage itself**. Every downstream decision (where to insert b-rolls, what BGM to use, where transitions go) depends on this analysis being thorough and accurate.

## Required Tools

- `video_analyzer` — primary analysis (resolution, duration, fps, codec, bitrate, visual quality)
- `scene_detect` — scene boundary detection with timestamps
- `transcriber` — speech-to-text with word-level timestamps

## Optional Tools

- `audio_energy` — audio energy curve (identifies loud/quiet segments, speech vs silence)
- `audio_probe` — raw audio metadata (sample rate, channels, peak dB, RMS)
- `frame_sampler` — extract representative frames for visual analysis
- `face_tracker` — detect speaker face regions (useful for caption placement)

## Workflow

### Step 1: Video Metadata Extraction

Run `video_analyzer` on the source file to capture:
- Resolution, aspect ratio, duration, fps, codec, bitrate
- Visual quality assessment (sharpness, noise level, exposure)
- Motion analysis (static talking head vs dynamic movement)

```python
from tools.analysis.video_analyzer import VideoAnalyzer
result = VideoAnalyzer().execute({
    "video_path": "<path_to_raw_video>",
    "operations": ["metadata", "quality", "motion"]
})
```

### Step 2: Scene Detection

Run `scene_detect` to find natural cut points:
- Scene boundaries with timestamps
- Scene duration distribution
- Visual change intensity at each boundary

These become candidate positions for b-roll inserts and transitions.

```python
from tools.analysis.scene_detect import SceneDetect
result = SceneDetect().execute({
    "video_path": "<path_to_raw_video>",
    "threshold": 27.0,
    "min_scene_length": 1.0
})
```

### Step 3: Audio Transcription

Run `transcriber` for word-level transcription:
- Full transcript text
- Word-level timestamps (start, end, confidence)
- Language detection
- Speaker segments (if diarization is available)

This powers: caption generation, content topic extraction, b-roll keyword matching.

```python
from tools.analysis.transcriber import Transcriber
result = Transcriber().execute({
    "audio_path": "<path_to_raw_video>",
    "word_level": True,
    "language": "auto"
})
```

### Step 4: Audio Quality Analysis

Run `audio_probe` and optionally `audio_energy`:
- Sample rate, channels, bit depth
- Peak dB, RMS, dynamic range
- Noise floor estimate
- Clipping detection
- Speech-to-silence ratio
- Energy curve for BGM ducking points

### Step 5: Content Classification

From the transcript, extract:
- **Primary topics** — what the video is about (for b-roll keyword matching)
- **Key phrases** — high-impact words for caption punch effects
- **Emotional tone** — for BGM mood matching (energetic, calm, dramatic, educational)
- **Pacing** — words per minute, speech speed zones
- **Pause points** — natural gaps where b-roll inserts won't interrupt flow

### Step 6: Visual Assessment

From frame samples, assess:
- **Lighting quality** — over/underexposed segments
- **Color temperature** — warm/cool/mixed (informs color grading)
- **Composition** — talking head center-frame, handheld motion, etc.
- **Face presence** — where the speaker is visible (avoid b-roll overlays here)
- **Text on screen** — existing graphics or text that shouldn't be covered

## Canonical Output: `analyze_report`

Write the artifact to `projects/<project-id>/artifacts/analyze_report.json`:

```json
{
  "source_file": "raw video markup/filename.mp4",
  "branch": "raw-video-editing",
  "metadata": {
    "duration_seconds": 45.2,
    "resolution": "1080x1920",
    "aspect_ratio": "9:16",
    "fps": 30,
    "codec": "h264",
    "bitrate_kbps": 4500
  },
  "scenes": [
    {
      "index": 0,
      "start_seconds": 0.0,
      "end_seconds": 5.3,
      "duration_seconds": 5.3,
      "visual_change_intensity": 0.0,
      "description": "Speaker introducing topic"
    }
  ],
  "transcript": {
    "full_text": "...",
    "language": "en",
    "word_count": 280,
    "words_per_minute": 155,
    "words": [
      {"word": "hello", "start": 0.5, "end": 0.8, "confidence": 0.95}
    ],
    "key_phrases": ["AI plugins", "Claude Code", "SEO expert"],
    "emotional_tone": "educational-energetic",
    "pause_points": [5.3, 12.1, 18.7]
  },
  "audio_quality": {
    "sample_rate": 44100,
    "channels": 1,
    "peak_db": -3.2,
    "rms_db": -18.5,
    "noise_floor_db": -45.0,
    "clipping_detected": false,
    "needs_denoising": true,
    "needs_normalization": true,
    "needs_eq": false
  },
  "visual_quality": {
    "sharpness": "good",
    "noise_level": "low",
    "exposure": "normal",
    "color_temperature": "neutral",
    "stability": "stable",
    "face_regions": [{"x": 400, "y": 300, "width": 280, "height": 350}]
  },
  "content_topics": ["AI", "plugins", "Claude Code", "SEO"],
  "broll_keywords": ["artificial intelligence", "code editor", "SEO dashboard", "website analytics"]
}
```

## Quality Bar

- Scene detection must cover 100% of the video duration (no gaps)
- Transcript confidence should average > 0.80
- Audio quality metrics must include at least: peak dB, RMS, and noise floor
- Content topics must produce at least 3 b-roll keywords
- All timestamps must be in seconds with at least 0.1s precision

## Review Checklist

Before checkpointing:
1. ✅ Scene count > 0 and scenes cover full duration
2. ✅ Transcript is non-empty with word-level timestamps
3. ✅ Audio quality assessment includes actionable recommendations
4. ✅ Content topics are relevant (not generic/hallucinated)
5. ✅ B-roll keywords are specific enough for stock footage search
6. ✅ Visual quality notes identify any segments needing special treatment
