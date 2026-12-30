# Package Director — Post-Production SEO Branch

## Stage Purpose

Assemble all upstream SEO reports into the final canonical artifacts: `seo_package.json`, `youtube_upload.md`, `instagram_upload.md`, and the interactive `seo_dashboard.html`. Record the build in `seo_lessons.json` and present a completion summary to the user.

This stage implements **viral-video-metadata Section 7 (Interactive HTML Dashboard)** plus OpenMontage artifact conventions.

> **Skill Reference:** `~/.claude/skills/viral-video-metadata` → Section 7 + scripts/generate_html_dashboard.py
> **Script:** `scripts/generate_seo_dashboard.py` (extends viral-video-metadata's dashboard with YouTube + Instagram tabs)

---

## Inputs

- `ingest_report`
- `keyword_report`
- `youtube_seo_report`
- `instagram_seo_report`
- `thumbnail_brief`

---

## Workflow

### Step 1: Assemble Canonical `seo_package.json`

Merge all upstream reports into one machine-readable canonical artifact:

```python
import json
from datetime import datetime
from pathlib import Path

seo_package = {
    "schema_version": "1.0",
    "generated_at": datetime.now().isoformat(),
    "project_id": ingest_report["project_id"],
    "video_file": ingest_report["video_file"],
    "duration_seconds": ingest_report["duration_seconds"],
    "branch_source": ingest_report["branch_source"],

    "niche": ingest_report["detected_niche"],
    "tone": ingest_report["detected_tone"],
    "platforms": ingest_report["platforms"],

    "keyword_strategy": {
        "primary_keyword": keyword_report["primary_keyword"],
        "lsi_keywords": keyword_report["lsi_keywords"],
        "audience_avatar": keyword_report["audience_avatar"],
        "emotional_trigger": keyword_report["emotional_trigger"],
        "competitive_angle": keyword_report["competitive_angle"],
    },

    "youtube": {
        "recommended_title": youtube_seo_report["recommended_title"],
        "all_titles": youtube_seo_report["titles"],
        "description": youtube_seo_report["description"],
        "chapters": youtube_seo_report["chapters"],
        "tags": youtube_seo_report["tags"],
        "validation": youtube_seo_report["validation"],
    },

    "instagram": {
        "hooks": instagram_seo_report["hooks"],
        "caption": instagram_seo_report["caption"],
        "hashtags": instagram_seo_report["hashtags"],
        "shorts": instagram_seo_report.get("shorts"),
        "platform_compliance": instagram_seo_report["platform_compliance"],
    },

    "thumbnail": {
        "visual_concept": thumbnail_brief["visual_concept"],
        "on_thumbnail_text": thumbnail_brief["on_thumbnail_text"],
        "subject_direction": thumbnail_brief["subject_direction"],
        "synergy_audit": thumbnail_brief["synergy_audit"],
        "ai_generation_prompt": thumbnail_brief["ai_generation_prompt"],
    }
}

output_dir = Path(f"projects/{ingest_report['project_id']}/seo/")
output_dir.mkdir(parents=True, exist_ok=True)
(output_dir / "seo_package.json").write_text(json.dumps(seo_package, indent=2))
```

### Step 2: Generate `youtube_upload.md`

A single markdown file the creator can open alongside YouTube Studio and copy-paste from:

```markdown
# YouTube Upload Package
> Project: {project_id} | Generated: {timestamp}
> Video: {video_file}

---

## ✅ RECOMMENDED TITLE
{recommended_title}
*({char_count} chars — mobile safe)*

## 📝 ALL 10 TITLE OPTIONS

| # | Angle | Title | Chars | Mobile Safe |
|---|-------|-------|-------|-------------|
| 1 | Curiosity Gap | ... | 68 | ⚠️ |
| 2 | Contrarian | ... | 47 | ✅ |
...

---

## 📋 DESCRIPTION
*(Copy everything below this line into YouTube Studio → Description)*

---
{full_description}
---

## 🏷️ TAGS
*(Paste as-is into YouTube Studio → Tags)*

{comma_separated_tags}

---

## 🖼️ THUMBNAIL BRIEF
On-Thumbnail Text: **{on_thumbnail_text}**
Visual Concept: {scene_summary}
AI Prompt: `{ai_generation_prompt}`

---

## 📊 SEO VALIDATION SUMMARY
- Primary keyword in title: {✅ / ❌}
- Primary keyword in first 120 chars: {✅ / ❌}
- LSI keywords embedded: {count}/7
- Chapter count: {count} (target: ≥5)
- Tag count: {count}/15
- Keyword density: {pct}% (target: ≤2%)
```

### Step 3: Generate `instagram_upload.md`

A clean copy-paste ready document for Instagram scheduling tools (Later, Buffer, etc.):

```markdown
# Instagram Upload Package
> Project: {project_id} | Generated: {timestamp}

---

## 🎬 0–3 SECOND HOOKS

### Visual On-Screen Text (silent-compatible)
"{visual_text_hook}"

### Verbal Spoken Hook
"{verbal_spoken_hook}"

### Scroll-Stop Question
"{question_hook}"

---

## 📝 CAPTION
*(Copy everything between the lines)*

---
{full_caption}

{hashtag_combined_string}
---

## 📊 PLATFORM COMPLIANCE
- Hook ≤ 125 chars: {✅ / ❌} ({hook_char_count} chars)
- Hashtag count: {count} / 8 (3-3-2 rule)
- Save/Share CTA (no Like CTA): {✅ / ❌}
- LSI keywords in caption: {count}

---

## 🩳 YOUTUBE SHORTS ADAPTATION
Title: {shorts_title}
Description: {shorts_description}
```

### Step 4: Generate Interactive HTML Dashboard

Call `scripts/generate_seo_dashboard.py` with the assembled package:

```python
import subprocess

subprocess.run([
    "python", "scripts/generate_seo_dashboard.py",
    "--input", str(output_dir / "seo_package.json"),
    "--output", str(output_dir / "seo_dashboard.html"),
    "--viral-skill", ".claude/skills/viral-video-metadata"
], check=True)
```

The dashboard provides:
- **YouTube Tab**: Searchresult preview (title + description snippet + chapters) with character counter
- **Instagram Tab**: Caption preview with character count + hashtag display
- **Thumbnail Tab**: Visual brief + AI prompt display
- **1-Click Copy** buttons for every copyable field
- **Mobile Truncation Highlighter** — visually grays out text beyond 50 chars in title previews
- **Validation Scorecard** — green/red indicators for all virality targets

### Step 5: Record Build in `seo_lessons.json`

```python
import json
from datetime import datetime
from pathlib import Path

lessons_path = Path("seo_lessons.json")
if not lessons_path.exists():
    lessons_path.write_text(json.dumps({"builds": [], "lessons": [], "patterns": {}}, indent=2))

lessons = json.loads(lessons_path.read_text())

build_entry = {
    "id": f"seo_build_{len(lessons['builds']) + 1:04d}",
    "branch": "post-production",
    "project_id": ingest_report["project_id"],
    "video_file": ingest_report["video_file"],
    "timestamp": datetime.now().isoformat(),
    "niche": ingest_report["detected_niche"],
    "primary_keyword": keyword_report["primary_keyword"],
    "recommended_title": youtube_seo_report["recommended_title"],
    "recommended_title_char_count": youtube_seo_report["validation"]["recommended_title_char_count"],
    "platforms": ingest_report["platforms"],
    "validation": youtube_seo_report["validation"],
    "instagram_compliance": instagram_seo_report["platform_compliance"],
}

lessons["builds"].append(build_entry)
lessons_path.write_text(json.dumps(lessons, indent=2))
```

### Step 6: Present Completion Summary

```
╔══════════════════════════════════════════════════════════╗
║        ✅ POST-PRODUCTION SEO PACKAGE COMPLETE           ║
╚══════════════════════════════════════════════════════════╝

Video: {video_file}
Project: {project_id}
Niche: {niche} | Tone: {tone}
Platforms: {platforms}

━━━━━━━━━━━━━━━━━ YOUTUBE ━━━━━━━━━━━━━━━━━
🎯 Recommended Title ({char_count} chars):
   "{recommended_title}"
📝 Description: {word_count} words, {chapter_count} chapters
🏷️  Tags: 15 tags | Keyword density: {density}%
📊 Validation: {pass_count}/6 checks passed

━━━━━━━━━━━━━━━━ INSTAGRAM ━━━━━━━━━━━━━━━━
🪝 Hook ({hook_char_count} chars): "{caption_hook}"
📸 Hashtags: 8 tags (3-3-2) | CTA: {cta_type}
✅ Platform compliance: {compliance_count}/4 checks

━━━━━━━━━━━━━━━━ THUMBNAIL ━━━━━━━━━━━━━━━━
🖼️  On-thumbnail text: "{on_thumbnail_text}"
🔍 Synergy audit: {synergy_status}

━━━━━━━━━━━━━━━━━ OUTPUT ━━━━━━━━━━━━━━━━━
📁 projects/{project_id}/seo/
   ├── seo_package.json        (canonical)
   ├── youtube_upload.md       (copy-paste ready)
   ├── instagram_upload.md     (copy-paste ready)
   ├── thumbnail_brief.json    (designer brief)
   └── seo_dashboard.html      (open in browser)

Build recorded: seo_lessons.json → seo_build_{build_id}
```

---

## Canonical Outputs

| File | Format | Purpose |
|------|--------|---------|
| `seo_package.json` | JSON | Machine-readable canonical SEO artifact |
| `youtube_upload.md` | Markdown | Copy-paste into YouTube Studio |
| `instagram_upload.md` | Markdown | Copy-paste into Instagram / scheduling tool |
| `thumbnail_brief.md` | Markdown | For designer / AI image generator |
| `seo_dashboard.html` | HTML | Interactive local preview dashboard |

---

## Quality Bar

- All 5 output files are written and non-empty
- `seo_package.json` passes JSON schema validation
- Dashboard HTML opens without JavaScript errors
- Build recorded in `seo_lessons.json`
- Completion summary accurately reflects validation results

## Review Checklist

1. ✅ `seo_package.json` — all sections present, JSON valid
2. ✅ `youtube_upload.md` — complete, all fields populated
3. ✅ `instagram_upload.md` — caption + hooks + hashtags all present
4. ✅ `seo_dashboard.html` — generated successfully
5. ✅ `seo_lessons.json` — build entry appended
6. ✅ Completion summary displayed to user
