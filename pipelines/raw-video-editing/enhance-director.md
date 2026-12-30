# Enhance Director — Raw Video Editing Pipeline

## Stage Purpose

The `enhance` stage improves the raw footage's audio and video quality **before** creative editing begins. This is a technical quality pass, not a creative pass. The goal: make the original footage sound and look as good as possible while preserving its natural character.

**Critical rule: No voiceover generation.** The original audio track is sacred — enhance it, never replace it.

## Inputs

- `analyze_report` (required) — audio quality metrics, visual quality assessment
- `edit_plan` (optional) — may influence EQ and color grade choices

## Audio Enhancement Pipeline

Process the audio track based on `analyze_report.audio_quality` recommendations:

### Step 1: Audio Extraction

```bash
ffmpeg -i "raw video markup/filename.mp4" -vn -acodec pcm_s16le -ar 44100 -ac 1 projects/<project-id>/assets/audio/original_audio.wav
```

### Step 2: Denoising (if `needs_denoising: true`)

Use `audio_enhance` tool:

```python
from tools.audio.audio_enhance import AudioEnhance
result = AudioEnhance().execute({
    "audio_path": "projects/<project-id>/assets/audio/original_audio.wav",
    "operation": "denoise",
    "output_path": "projects/<project-id>/assets/audio/denoised_audio.wav",
    "denoise_strength": 0.5  # conservative — preserve speech naturalness
})
```

**Rules:**
- Start with strength 0.5 (moderate). Only increase if noise is severe.
- After denoising, verify speech clarity is preserved (no metallic artifacts)
- If denoising degrades speech, use strength 0.3 or skip

### Step 3: Normalization (if `needs_normalization: true`)

Target: **-14 LUFS** (YouTube/social media standard for dialogue)

```python
result = AudioEnhance().execute({
    "audio_path": "projects/<project-id>/assets/audio/denoised_audio.wav",
    "operation": "normalize",
    "output_path": "projects/<project-id>/assets/audio/normalized_audio.wav",
    "target_lufs": -14
})
```

Or via ffmpeg:
```bash
ffmpeg -i denoised_audio.wav -af "loudnorm=I=-14:TP=-1.5:LRA=11" normalized_audio.wav
```

### Step 4: EQ (if `needs_eq: true`)

Apply gentle speech-optimized EQ:
- High-pass filter at 80Hz (remove rumble)
- Slight boost at 2–4kHz (speech clarity/presence)
- Gentle roll-off above 12kHz (reduce sibilance)

```bash
ffmpeg -i normalized_audio.wav -af "highpass=f=80,equalizer=f=3000:t=q:w=1.5:g=2,lowpass=f=12000" enhanced_audio.wav
```

### Step 5: Dynamic Compression (always)

Apply gentle compression to even out volume:
```bash
ffmpeg -i enhanced_audio.wav -af "acompressor=threshold=-20dB:ratio=3:attack=5:release=50:makeup=2" final_enhanced_audio.wav
```

### Audio Enhancement Output

Save the final enhanced audio to:
`projects/<project-id>/assets/audio/enhanced_audio.wav`

## Video Enhancement Pipeline

Process the video track based on `analyze_report.visual_quality`:

### Color Grading (if needed)

If `color_temperature` is not "neutral" or `exposure` is not "normal":

```python
# Use color_grade tool if available
from tools.enhancement.color_grade import ColorGrade
result = ColorGrade().execute({
    "video_path": "raw video markup/filename.mp4",
    "output_path": "projects/<project-id>/assets/video/color_graded.mp4",
    "auto_correct": True,
    "preserve_skin_tones": True
})
```

Or via ffmpeg for basic correction:
```bash
# Auto color correction
ffmpeg -i input.mp4 -vf "eq=brightness=0.04:contrast=1.1:saturation=1.15" -c:a copy color_graded.mp4
```

**Rules:**
- Always preserve skin tones
- Don't over-saturate — subtle enhancement only
- If the original looks good, skip color grading

### Stabilization (if `stability` is "shaky")

```bash
# Two-pass stabilization
ffmpeg -i input.mp4 -vf vidstabdetect=shakiness=5:accuracy=15 -f null -
ffmpeg -i input.mp4 -vf vidstabtransform=smoothing=10:crop=black:zoom=1 -c:a copy stabilized.mp4
```

**Rules:**
- Only apply if `analyze_report.visual_quality.stability` indicates instability
- Use conservative smoothing (10–15) to avoid artificial look
- Accept some zoom-in from border cropping

### Sharpening (if `sharpness` is "soft")

```bash
ffmpeg -i input.mp4 -vf "unsharp=5:5:0.5:5:5:0" -c:a copy sharpened.mp4
```

Use very light sharpening. Over-sharpening creates halos and noise.

### Video Enhancement Output

If any video enhancements were applied, save to:
`projects/<project-id>/assets/video/enhanced_video.mp4`

If no video enhancements were needed, note this in the enhance_report — the compose stage will use the original video.

## Canonical Output: `enhance_report`

Write to `projects/<project-id>/artifacts/enhance_report.json`:

```json
{
  "branch": "raw-video-editing",
  "source_file": "raw video markup/filename.mp4",
  "audio_enhancements": {
    "denoised": true,
    "denoise_strength": 0.5,
    "normalized": true,
    "target_lufs": -14,
    "eq_applied": false,
    "compressed": true,
    "enhanced_audio_path": "assets/audio/enhanced_audio.wav",
    "before_metrics": {
      "peak_db": -3.2,
      "rms_db": -18.5,
      "noise_floor_db": -45.0
    },
    "after_metrics": {
      "peak_db": -1.5,
      "rms_db": -14.2,
      "noise_floor_db": -55.0
    }
  },
  "video_enhancements": {
    "color_graded": false,
    "stabilized": false,
    "sharpened": false,
    "enhanced_video_path": null,
    "use_original_video": true,
    "rationale": "Original video quality is good — no enhancement needed"
  }
}
```

## Quality Bar

- Enhanced audio exists and is audibly better than the original (cleaner, louder, more present)
- Speech is not degraded by processing (no metallic artifacts, no clipping)
- Enhanced audio targets -14 LUFS (±1 LUFS)
- If video enhancements were applied, they improve without distorting
- Before/after metrics are recorded for audit

## Review Checklist

1. ✅ Enhanced audio file exists at the documented path
2. ✅ Speech clarity is preserved (no artifacts from over-processing)
3. ✅ Volume level is appropriate (-14 LUFS target)
4. ✅ Video enhancements (if any) preserve natural look
5. ✅ Before/after metrics show measurable improvement
6. ✅ `use_original_video` flag is set correctly
