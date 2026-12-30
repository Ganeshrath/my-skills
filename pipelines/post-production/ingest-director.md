# Ingest Director — Post-Production SEO Branch

## Stage Purpose

Parse the incoming finished video and its associated script / transcript. Identify platform targets, niche, tone, video duration, and content pillars. This report becomes the shared context for every downstream SEO stage.

## Inputs

| Input | Required | Source |
|-------|----------|--------|
| `render_report` | ✅ Yes | Branch 1 / 2 / 3 publish stage output |
| `script_artifact` | Preferred | `projects/{id}/artifacts/script.json` or `scene_plan.json` |
| `transcript_file` | Fallback | `.txt` or `.md` uploaded by user |
| `publish_log` | Optional | Branch publish log for metadata like duration, resolution |

If **neither** `script_artifact` nor `transcript_file` is provided, ask the user for the video topic and a brief summary (2–5 sentences) before proceeding.

---

## Workflow

### Step 1: Parse Render Report

Extract the following fields:

```python
ingest = {
    "project_id": render_report.get("project_id", "unknown"),
    "video_file": render_report.get("output_path"),
    "duration_seconds": render_report.get("output_metadata", {}).get("duration_seconds"),
    "resolution": render_report.get("output_metadata", {}).get("resolution", "1920x1080"),
    "branch_source": render_report.get("branch", "unknown"),
    "pipeline_source": render_report.get("pipeline", "unknown"),
}
```

### Step 2: Extract / Receive Script or Transcript

Priority order:
1. `script_artifact` → parse `script.json` body or scene_plan narration fields
2. `transcript_file` → read raw text
3. User-provided topic + summary (manual fallback)

Concatenate all narration/body text into a single `raw_text` string for NLP downstream.

```python
raw_text = extract_narration(script_artifact or transcript_file)
ingest["raw_text"] = raw_text
ingest["word_count"] = len(raw_text.split())
```

### Step 3: Auto-Detect Niche & Tone

Classify the content using the raw text:

**Niche Detection Categories:**
- `tech_software` — AI, coding, tools, apps
- `business_finance` — entrepreneurship, money, investing
- `education_howto` — tutorials, explainers, skill-building
- `motivation_mindset` — self-improvement, productivity
- `lifestyle_vlog` — travel, food, daily life
- `entertainment` — storytelling, commentary, reaction
- `health_fitness` — wellness, workout, nutrition
- `creative_arts` — music, design, film, photography

**Tone Detection:**
- `authoritative` — data-heavy, formal, expert voice
- `conversational` — casual, friendly, relatable
- `motivational` — high energy, aspirational, CTA-forward
- `educational` — step-by-step, clear, structured
- `entertaining` — humor, narrative hooks, casual

```python
ingest["detected_niche"] = classify_niche(raw_text)
ingest["detected_tone"] = classify_tone(raw_text)
```

If confidence is below 70%, surface both top two options and ask the user to confirm.

### Step 4: Identify Platform Targets

Determine which platforms this video will be published to:

```python
# Auto-detect based on duration
if ingest["duration_seconds"] <= 60:
    ingest["platforms"] = ["youtube_shorts", "instagram_reels"]
elif ingest["duration_seconds"] <= 180:
    ingest["platforms"] = ["youtube", "youtube_shorts", "instagram_reels"]
else:
    ingest["platforms"] = ["youtube"]
    ingest["platforms_optional"] = ["instagram_reels"]  # Clip/highlight reel
```

Confirm with user if ambiguous.

### Step 5: Identify Content Pillars

Extract up to 5 key topics/claims from `raw_text`:

```python
# These become the foundation for LSI keyword mapping in keyword-director
ingest["content_pillars"] = extract_top_topics(raw_text, max=5)
# Example: ["AI productivity tools", "time management hacks", "developer workflows"]
```

---

## Canonical Output: `ingest_report`

Write to `projects/{project_id}/seo/ingest_report.json`:

```json
{
  "project_id": "proj_0042",
  "video_file": "raw video markup/my_video_edited.mp4",
  "duration_seconds": 487,
  "resolution": "1920x1080",
  "branch_source": "raw-video-editing",
  "pipeline_source": "raw-video-editing",
  "word_count": 1240,
  "detected_niche": "tech_software",
  "detected_tone": "educational",
  "platforms": ["youtube"],
  "platforms_optional": ["instagram_reels"],
  "content_pillars": [
    "AI tools for productivity",
    "Claude Code automation",
    "SEO plugins comparison",
    "Developer efficiency",
    "Free vs paid tools"
  ],
  "raw_text": "...(full transcript)..."
}
```

---

## Quality Bar

- `raw_text` must be at least 50 words. If shorter, flag and ask user to elaborate.
- `duration_seconds` must be populated — critical for chapter generation downstream.
- `content_pillars` must have at least 2 items.
- Platform targets must be confirmed (auto-detect + user confirmation if ambiguous).

## Review Checklist

1. ✅ `video_file` resolves to a real path
2. ✅ `raw_text` extracted and non-empty
3. ✅ `detected_niche` and `detected_tone` identified
4. ✅ `platforms` list is accurate and confirmed
5. ✅ `content_pillars` extracted (2–5 items)
