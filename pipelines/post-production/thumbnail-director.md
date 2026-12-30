# Thumbnail Director — Post-Production SEO Branch

## Stage Purpose

Produce the exact, actionable thumbnail creative brief that a designer (or AI image generator) can execute without ambiguity. The brief covers visual concept, subject, on-thumbnail text, color system, and a title–thumbnail synergy audit to guarantee they are thematically complementary but never redundant.

This stage implements **viral-video-metadata Section 3**.

> **Skill Reference:** `~/.claude/skills/viral-video-metadata` → Section 3 + Title vs Thumbnail Synergy
> **The Golden Rule:** The thumbnail creates the *Curiosity or Stakes*. The title provides the *Context or Promise*. NEVER repeat the title on the thumbnail.

---

## Inputs

- `ingest_report` — niche, tone, video style (from Video Style Bible for raw video edits)
- `keyword_report` — emotional trigger, audience avatar, competitive angle
- `youtube_seo_report` — recommended title (for synergy audit)

---

## Workflow

### Step 1: Visual Concept Development

Define the thumbnail scene with enough specificity to hand directly to Midjourney, DALL-E 3, or a human designer.

**Concept Template:**

```
SCENE: [One sentence describing the main visual]
FOCAL SUBJECT: [The primary element the eye lands on first]
BACKGROUND: [What's behind the subject — must contrast strongly]
LIGHTING: [Style and direction of light]
COLOR PALETTE: [2–3 dominant hex colors + rationale]
COMPOSITION: [Where is the subject? Rule of thirds? Center-weighted?]
MOOD/ENERGY: [Single adjective: urgent, mysterious, aspirational, alarming]
```

**Example:**

```
SCENE: A developer's laptop screen showing a massive green "100%" SEO score next to a red receipt showing $300 crossed out
FOCAL SUBJECT: The laptop screen with the score + receipt, filling 60% of frame
BACKGROUND: Clean dark desk surface, slight depth of field blur, warm ambient glow
LIGHTING: Screen glow casting cool blue on desk, contrasting with warm desk lamp from upper-right
COLOR PALETTE: #1A1A2E (dark navy), #00FF87 (electric green), #FF4444 (alarm red)
COMPOSITION: Subject centered-left, text space on right third
MOOD/ENERGY: Alarming-but-triumphant (the expensive way is crossed out, the free way wins)
```

### Step 2: On-Thumbnail Text (≤ 4 Words)

The text overlay on the thumbnail must:
- Be **2–4 words maximum** — any longer and it fails on mobile
- **NOT repeat the video title** (this is the #1 thumbnail mistake)
- Complement the title by adding the emotional *stakes* the title doesn't state
- Use high-contrast typography (near-white or vivid yellow on dark, never grey-on-dark)

**Synergy Formula:**
```
Title = Context/Promise  →  Thumbnail Text = Stakes/Curiosity
```

**Examples:**

| Title | Thumbnail Text | Why It Works |
|-------|---------------|--------------|
| "3 Free AI Tools That Replaced My $300 SEO Stack" | "$300 WASTED" | Title = the promise; Thumbnail = the stakes that create urgency |
| "Why I Stopped Using ChatGPT for SEO" | "BIG MISTAKE" | Title = the reason; Thumbnail = the emotional severity |
| "How to Rank #1 on YouTube in 30 Days" | "IT WORKED" | Title = the method; Thumbnail = the proof/aspiration |

**Output format:**
```json
"on_thumbnail_text": {
  "text": "$300 WASTED",
  "word_count": 2,
  "contrast_check": "white + drop-shadow on dark background",
  "font_recommendation": "Montserrat Black / Impact",
  "placement": "upper-left or lower-right (avoid center — leave space for subject)"
}
```

### Step 3: Subject / Facial Expression Direction

If the thumbnail includes a person (creator or character):

```json
"subject_direction": {
  "expression": "wide-eyed alarm transitioning to knowing smirk (two-emotion read)",
  "gaze_direction": "slightly off-camera toward on-thumbnail text (leads eye to text)",
  "body_language": "hand pointing at laptop screen or receipt",
  "framing": "shoulders-up, high contrast against background",
  "clothing": "solid dark color — avoids pattern noise competing with text"
}
```

If no person (product, screenshot, graphic):
```json
"subject_direction": {
  "primary_element": "laptop screen showing SEO score dashboard",
  "secondary_element": "receipt or price tag crossed out in red",
  "framing": "slight dutch angle for dynamism, not flat product shot"
}
```

### Step 4: Title–Thumbnail Synergy Audit

Run the synergy check before finalizing:

```python
def synergy_audit(title, thumbnail_text):
    # Rule 1: No word overlap (except articles/prepositions)
    title_words = set(title.lower().split()) - STOP_WORDS
    thumb_words = set(thumbnail_text.lower().split()) - STOP_WORDS
    overlap = title_words & thumb_words
    assert len(overlap) == 0, f"Title and thumbnail share words: {overlap}"

    # Rule 2: They tell different parts of the same story
    # (manual review — agent must justify the pairing)

    # Rule 3: Thumbnail text adds stakes/curiosity; title adds context/promise
    # (manual review — agent must categorize each)
```

**Synergy Statement (required in output):**

Write one sentence explaining the title-thumbnail story arc:

```
"The title promises the transformation (free tools replace paid stack).
The thumbnail shows the financial stakes ($300 wasted) that make the viewer NEED to click.
Together: viewer sees cost → clicks for the solution → title confirms it's free."
```

### Step 5: AI Generation Prompt (Bonus)

If the user wants to generate the thumbnail with an AI tool, provide a production-ready prompt:

**Midjourney / DALL-E 3 Prompt:**
```
A developer's laptop screen showing a glowing green "100% SEO Score" metric dashboard,
next to a crumpled receipt stamped "VOID" in red, on a dark desk with soft screen glow lighting,
cinematic depth of field, electric green and red accent colors against dark navy background,
high-contrast, bold graphic design style, no text overlay --ar 16:9 --style raw --q 2
```

---

## ⚡ Stickmen Branch Override: Stickmen Motion Hindi (@StickmenMotionHindi)

> **Applies when:** `branch == 'stickmen_branch'` OR niche == `stickman_animation` / `stickmen_motion_hindi`

Load `stickmen_lessons.json → thumbnail_rules` before producing the brief.

### Stickmen Thumbnail Blueprint Rules
- **Golden Rule:** Thumbnail = Stakes/Curiosity. Title = Context/Promise. NEVER repeat the exact video title on the thumbnail.
- **Scene Layout (Max 3 Visual Elements):**
  1. Pure-white 2D stickman in expressive posture (≥60% frame height).
  2. Environmental threat or mystery element (e.g., glowing predator eyes in pitch darkness, giant muddy beast tracks, glowing brain neural pathways).
  3. Directional danger cue / arrow / circle if needed.
- **Hindi/Hinglish Thumbnail Text Overlay (2–4 Words Max):**
  - Font: Bold Yellow (`#FFD700`) and White (`#FFFFFF`) with thick black stroke and drop shadow.
  - Approved text examples: `1 निशान = मौत?`, `शिकारी कहाँ है?`, `रात का खौफ`, `असली सच?`, `अकेला आदिमानव`, `बच नहीं पाएगा!`
  - Zero word overlap with video title.
- **Color Palette:**
  - Background: Deep pitch-black/charcoal (`#0B0C10`). NEVER light or white.
  - Accent Color: Fire Orange (`#FF5722`), Danger Red (`#FF1744`), or Electric Cyan (`#00E5FF`).

### Dual Thumbnail Concepts (MANDATORY IN OUTPUT)
- **Concept A (High-Stakes Survival Danger):**
  - Layout: Pure-white stickman crouching over fresh beast track, glowing red predator eyes in dark jungle background.
  - Text: `1 निशान = मौत?` (Bold Yellow `#FFD700`)
  - Mood/Palette: Deep charcoal `#0B0C10` + Danger Red `#FF1744` rim lighting.
- **Concept B (Curiosity Mystery / Brain Focus):**
  - Layout: Stickman in pitch-black cave looking at glowing ancient handprint / glowing neural pathways.
  - Text: `शिकारी कहाँ है?` or `रात का खौफ`
  - Mood/Palette: Deep charcoal `#0B0C10` + Electric Cyan `#00E5FF`.

### Ready-to-Generate AI Prompts
- **Prompt A (Clean Text-Free Artwork):**
  *"Minimalist 2D stickman animation frame, pure white glowing stick figure character with expressive posture [action], dark atmospheric prehistoric background, dramatic glowing [accent color] rim lighting, high contrast, clean vector illustration style, Kurzgesagt meets dark minimalist stickman aesthetic, cinematic depth, text-free, no labels, no watermarks --ar 16:9"*
- **Prompt B (With High-Contrast Text Composition):**
  *"Minimalist 2D stickman animation frame, pure white glowing stick figure character with expressive posture, dark atmospheric prehistoric background, bold headline text '[TEXT]' in high-contrast yellow and white typography top-left, Kurzgesagt meets dark minimalist stickman aesthetic --ar 16:9"*

### Stickmen Synergy Statement Template

Write the synergy statement in this format:
```
"The title promises [KEYWORD + HOOK, e.g. 'Stickman vs 1000 Enemies — can he win?'].
The thumbnail delivers [VISUAL STAKES, e.g. the stickman surrounded, outnumbered — backed
against the wall]. Together: viewer sees overwhelming odds → clicks to find out the outcome."
```

---


Write to `projects/{project_id}/seo/thumbnail_brief.json` AND `projects/{project_id}/seo/thumbnail_brief.md`:

```json
{
  "visual_concept": {
    "scene": "Developer laptop showing green SEO score + crossed-out $300 receipt",
    "focal_subject": "Laptop screen with score and receipt, 60% of frame",
    "background": "Dark desk, depth-of-field blur, warm ambient glow",
    "lighting": "Screen glow (cool blue) + desk lamp (warm, upper-right)",
    "color_palette": ["#1A1A2E", "#00FF87", "#FF4444"],
    "composition": "Subject centered-left, text space on right third",
    "mood": "Alarming-but-triumphant"
  },
  "on_thumbnail_text": {
    "text": "$300 WASTED",
    "word_count": 2,
    "font_recommendation": "Montserrat Black",
    "placement": "upper-left"
  },
  "subject_direction": { ... },
  "synergy_audit": {
    "word_overlap": [],
    "synergy_statement": "Title promises transformation; thumbnail reveals financial stakes.",
    "passed": true
  },
  "ai_generation_prompt": "A developer's laptop screen showing..."
}
```

---

## Quality Bar

- On-thumbnail text is ≤ 4 words
- Zero word overlap between title and thumbnail text
- Synergy statement written and coherent
- Color palette specified with hex codes
- AI generation prompt is production-ready (works in Midjourney/DALL-E without modification)

## Review Checklist

1. ✅ Visual concept — scene, focal subject, background, lighting, palette, composition
2. ✅ On-thumbnail text — ≤ 4 words, no title overlap, font + placement specified
3. ✅ Subject direction — expression, gaze, framing (or product framing if no person)
4. ✅ Synergy audit — zero word overlap, synergy statement written
5. ✅ AI generation prompt — AR 16:9, no text in prompt, production-ready
