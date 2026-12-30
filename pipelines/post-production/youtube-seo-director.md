# YouTube SEO Director — Post-Production SEO Branch

## Stage Purpose

Generate the complete YouTube SEO package: 10 high-CTR title options across all psychological angles, a structured description with chapters and LSI keywords, and a 15-tag matrix. Every output is validated against mobile character limits and the CTR > 7% target.

This stage implements **viral-video-metadata Sections 2, 4, and 5**.

> **Skill Reference:** `~/.claude/skills/viral-video-metadata` → Sections 2, 4, 5 + Algorithmic Principles

---

## Inputs

- `ingest_report` — video duration, transcript, niche, tone
- `keyword_report` — primary keyword, LSI cluster, audience avatar, emotional trigger

---

## Workflow

### Step 1: Generate 10 High-CTR Title Options

Generate exactly 10 titles, one per psychological angle. Every title must:
- Be **≤ 70 characters** (YouTube limit)
- Be **≤ 50 characters** for mobile-safe display (note if truncated)
- Contain the **primary keyword** naturally (not keyword-stuffed)
- Avoid clickbait that cannot be backed up by the video content

**The 10 Psychological Angles (from viral-video-metadata):**

| # | Angle | Formula | Mobile-Safe? |
|---|-------|---------|--------------|
| 1 | Curiosity Gap / Intrigue | Hidden truth, impossible contradiction | Prioritize |
| 2 | Contrarian / Shock | Challenges mainstream belief | Prioritize |
| 3 | High-Search SEO | Direct query match, high search volume | Required |
| 4 | Quantified Transformation | "I did X for 30 days…" / specific numbers | Good |
| 5 | Urgency / FOMO / Warning | Time pressure, "before it's too late" | Good |
| 6 | Ultimate Guide / Breakdown | "The Only X You Need in 2026" | Good |
| 7 | Negative Framing | Warnings outperform tips by 30% CTR | Prioritize |
| 8 | Extreme Comparison | "$10 vs $1,000" / Beginner vs Pro | Good |
| 9 | Secret / Insider Method | "What Experts Won't Tell You" | Good |
| 10 | Short-Form Hook | ≤ 30 chars, ultra-punchy, Shorts-ready | Required |

**Output format for each title:**
```json
{
  "angle": "Curiosity Gap / Intrigue",
  "title": "The Free Tool That's Outranking Paid SEO Software (No One Talks About This)",
  "char_count": 76,
  "mobile_safe": false,
  "mobile_truncated_at": "The Free Tool That's Outranking Paid SEO Software",
  "contains_primary_keyword": true,
  "ctr_confidence": "high"
}
```

**CTR Confidence Scoring:**
- `high` — uses power words + curiosity gap + number/specificity
- `medium` — matches search intent but lacks emotional trigger
- `low` — too generic or too clever (clever ≠ clicks)

**Mark the recommended title** (highest CTR confidence, mobile-safe preferred).

### Step 2: YouTube Description Architecture

Structure the description in exactly this order:

```
[ABOVE THE FOLD — First 120 characters, contains primary keyword]
[Hook sentence that creates urgency or curiosity to expand the description]

[PARAGRAPH 1 — 60-80 words, contextual overview, weaves in LSI keywords 1-3]

[PARAGRAPH 2 — 60-80 words, deeper insight or steps, weaves in LSI keywords 4-7]

⏱️ TIMESTAMPS / KEY MOMENTS:
00:00 - [Hook / The Problem Stated]
[auto-generate remaining chapters from transcript, named with LSI keywords]
[Minimum 5 chapters, ideally 7-10 for videos > 5 minutes]

🔗 RESOURCES & LINKS MENTIONED:
- [Placeholder — agent fills from script references]

💬 QUESTION OF THE DAY:
"[Specific open-ended question tied to the core video topic — drives comments]"

---
[3-4 niche hashtags at bottom: #AITools #SEOAutomation #DeveloperProductivity]
```

**Chapter Generation Rules:**
- Name each chapter using an LSI keyword phrase (improves Google rich snippets)
- Never name a chapter "Introduction" — make it the actual hook/pain point
- Calculate timestamps from `duration_seconds` + transcript word count proportions
- Minimum 5 chapters; aim for one chapter every 60–90 seconds

**Description Validation:**
```python
assert description_above_fold[:120].count(primary_keyword) >= 1
assert sum(lsi in description for lsi in lsi_keywords) >= 5  # 5 of 7 LSI embedded
assert keyword_density(description, primary_keyword) <= 0.02  # Never keyword-stuff
assert chapter_count >= 5
```

### Step 3: 15-Tag SEO Matrix

Generate exactly 15 comma-separated tags in this exact structure:

| Slot | Type | Count | Example |
|------|------|-------|---------|
| 1 | Exact Match (primary keyword verbatim) | 1 | `free AI SEO tools for developers 2026` |
| 2–5 | Long-Tail Keyword Phrases (3–5 words each) | 4 | `how to automate SEO with Claude AI` |
| 6–9 | Topic / Niche Variations | 4 | `developer productivity hacks`, `AI coding tools` |
| 10–12 | Broad Category Identifiers | 3 | `SEO tools`, `AI productivity`, `tech tutorials` |
| 13–15 | Common Queries / Misspellings | 3 | `AI seo tool free`, `cluade code plugins`, `best seo ai 2026` |

**Misspelling Guidance:** include common misspellings of the primary keyword or tool names only. Do not invent misspellings — base them on what autocomplete reveals.

---

## ⚡ Stickmen Branch Override: Stickmen Motion Hindi (@StickmenMotionHindi)

> **Applies when:** `branch == 'stickmen_branch'` OR niche == `stickman_animation` / `stickmen_motion_hindi`

Load `stickmen_lessons.json → seo_rules` before generating metadata.

### Strict Anti-Generic Rules (Hard Constraints)
1. **NO Pure-English Generic Titles:** Every video has a Hindi voiceover. Never output titles like `"Stickman vs Deadly Beast Tracks"`. Every title MUST include either **Devanagari Hindi** or **Conversational Roman Hinglish** (or a Bilingual `Hindi | English` split).
2. **BANNED TAGS (Zero Tolerance):** NEVER use gaming or combat animation tags (`stick figure fight`, `stickman battle`, `doodle fight animation`, `pivot stickman`, `alan becker`, `sticman animation`).
3. **True Niche Classification:** Hindi Infotainment, Prehistoric Human Survival (आदिमानव का इतिहास / Stone Age), Evolutionary Psychology (इंसानी दिमाग के रहस्य), and 2D Explainer Animation (Kurzgesagt / Dhruv Rathee Shorts style in Hindi).
4. **Curiosity Gap Over Textbook Labels:** Turn every premise into an urgent survival dilemma, weird brain glitch, or unsolved mystery.
5. **ZERO HASHTAGS in Long-Form (16:9) Titles (CRITICAL):**
   - NEVER put hashtags (`#aadimanav`, `#history`, `#shorts`, `#stickman`) in a Long-Form video title!
   - On 16:9 videos, hashtags in the title look spammy, amateurish, and waste precious search indexing space.
   - For Shorts (9:16), at most ONE `#Shorts` tag may be placed at the very end.
6. **238-View Winner Title Structure (MANDATORY BENCHMARK FOR LONG-FORM):**
   - Proven channel winner formula: `Hindi Question | English Search Title | स्टिकमैन एनीमेशन`
   - Example: `"कीचड़ में छिपा वो निशान क्या था? | Ancient Human Survival Secret | स्टिकमैन एनीमेशन"`
   - Why it wins: High-emotion Devanagari question triggers Indian viewer CTR + English title matches search intent queries + clean brand suffix (`स्टिकमैन एनीमेशन`) builds channel identity without spamming hashtags.
7. **Strict YouTube Chapter Timestamps Syntax:**
   - Every Long-Form description MUST contain valid YouTube chapters.
   - First timestamp MUST start strictly with `0:00` (or `00:00`) on its own line.
   - Strictly NO bullet points, NO dashes, NO numbers at line start (`0:00 Chapter Title`, NEVER `- 0:00 ...` or `1. 0:00 ...`).
   - Format: `0:00 Hindi Chapter Title (English Meaning)`.

### Stickmen 10 Proven Title Angles (MANDATORY)

| # | Angle | Proven Formula / Channel Benchmark | Mobile-Safe? |
|---|-------|------------------------------------|--------------|
| 1 | **238-View Winner Format** | `Hindi Question \| English Search Title \| स्टिकमैन एनीमेशन` | ✅ Recommended Winner |
| 2 | Pure Devanagari Curiosity Question | `"रात को पुरानी बेइज्जती याद क्यों आती है 🧠"` | ✅ Prioritize (<55 chars) |
| 3 | Conversational Hinglish Search Hook | `"36,000 saal pehle andheri gufa mein ye kisne banaya? 🔦"` | ✅ Prioritize (<55 chars) |
| 4 | Bilingual "बनाम / VS" Conflict Format | `"आदिमानव बनाम काली रात \| Stickman vs The Ancient Night \| स्टिकमैन एनीमेशन"` | ✅ High Search CTR |
| 5 | Life-or-Death Survival Stake | `"कीचड़ में छपे एक निशान से आदिमानव मौत कैसे भांपते थे? 🐾"` | ✅ High CTR |
| 6 | Specific Number / Time-Travel Mystery | `"50,000 साल पहले बर्फ में जमा मिला ये रहस्य..."` | ✅ High CTR |
| 7 | Contrarian / Myth-Buster Shock | `"आदिमानव के बारे में सबसे बड़ा झूठ जो आपको सिखाया गया"` | ✅ High CTR |
| 8 | 2nd-Person Relatable Brain/Survival Glitch | `"अगर आप घने जंगल में खो जाएं, तो दिमाग क्या करता है?"` | ✅ High CTR |
| 9 | Ultra-Short Mobile Punch (<42 chars) | `"शिकारी या शिकार? 🐾"` / `"अंधेरे का खौफ"` | ✅ Ultra-safe |
| 10 | A/B Test Alternative Hook | Twist ending tease without spoiling the revelation | ✅ A/B Test |

### Clean 22–25 Tag Matrix (Strictly Under 500 Characters)
Output a comma-separated list of 22–25 tags split into:
- **8 Devanagari Hindi Tags:** `आदिमानव, प्राचीन इंसान, स्टिकमैन एनीमेशन, मानव इतिहास, जंगल में सर्वाइवल, दिमाग के रहस्य, पाषाण काल, हिंदी एनीमेशन`
- **10 Roman Hinglish Search Phrases:** `aadimanav kaise rehte the, aadimanav shikar kaise karte the, stone age in hindi, stickman animation hindi, prachin bharat aur aadimanav, hindi science facts, dimag ke rehasya, prehistoric human survival hindi, jungle survival hindi, stickman hindi explainer`
- **5 Accurate English Niche Tags:** `prehistoric human survival, stone age survival explained, human evolution hindi, 2d stickman explainer, stickmen motion hindi`
*(BANNED: stick figure fight, stickman battle, doodle fight animation, pivot stickman, alan becker, sticman animation)*

### Trilingual Description Architecture
- **Lines 1–2:** 2 suspenseful sentences in Devanagari Hindi + 1 sentence in Roman Hinglish with primary search keywords.
- **Breakdown:** 3–4 punchy Hindi/Hinglish bullet points teasing the survival/psychology arc.
- **YouTube Chapters (Strict Syntax, NO bullet points):**
```text
⏱️ TIMESTAMPS / CHAPTERS:
0:00 - कीचड़ में छिपा रहस्य (The Mystery in the Mud)
0:45 - शिकारी के पैरों के निशान (Reading Predator Tracks)
01:30 - ज़िंदगी या मौत का फैसला (Life or Death Decision)
02:15 - आज के इंसान में छिपा आदिमानव (Evolutionary Instincts)
```
- **Keyword Paragraph:** 3-line natural blend of Devanagari, Hinglish, and English terms.
- **Standardized Official Channel Footer (NO old handles @stickmenmotion-l8o or stickyyofficial):**
```text
══════════════════════════════════════════
ABOUT STICKMEN MOTION HINDI:
Welcome to Stickmen Motion Hindi (@StickmenMotionHindi)! We create high-retention 2D stickman animation deep dives exploring Prehistoric Human Survival (आदिमानव का इतिहास / Stone Age), Evolutionary Psychology (इंसानी दिमाग के रहस्य), and ancient mysteries.

► Subscribe on YouTube: https://www.youtube.com/@StickmenMotionHindi
► Follow on Instagram: https://www.instagram.com/StickmenMotionHindi
► Business Inquiries: motionstickmen@gmail.com
══════════════════════════════════════════
```
- **Hashtags:** Exactly 4 hyper-targeted hashtags at the very bottom (`#StickmenMotionHindi #Aadimanav #HindiFacts #PrehistoricHumans` — NO `#Shorts` on Long-Form videos!).

---


Write to `projects/{project_id}/seo/youtube_seo_report.json`:

```json
{
  "recommended_title": "3 Free AI Tools That Replaced My $300/mo SEO Stack",
  "titles": [
    {
      "angle": "Quantified Transformation",
      "title": "3 Free AI Tools That Replaced My $300/mo SEO Stack",
      "char_count": 51,
      "mobile_safe": true,
      "contains_primary_keyword": true,
      "ctr_confidence": "high",
      "recommended": true
    },
    ... (9 more)
  ],
  "description": "...(full structured description)...",
  "chapters": [
    {"timestamp": "00:00", "label": "Why paid SEO tools are failing developers"},
    {"timestamp": "01:20", "label": "Claude Code AI SEO plugin — live demo"},
    ...
  ],
  "tags": [
    "free AI SEO tools for developers 2026",
    "how to automate SEO with Claude AI",
    ...
  ],
  "validation": {
    "above_fold_contains_primary_keyword": true,
    "lsi_keywords_embedded": 6,
    "keyword_density_pct": 1.4,
    "chapter_count": 7,
    "tag_count": 15,
    "recommended_title_mobile_safe": true,
    "recommended_title_char_count": 51
  }
}
```

---

## Human Approval Gate

Present to the user:
1. The **recommended title** and the full 10-title table
2. The **full description** (formatted, ready to paste into YouTube Studio)
3. The **15-tag list** (comma-separated, ready to paste)
4. Validation metrics

Ask: *"Approve this YouTube SEO package, or specify which titles/sections to revise?"*

---

## Quality Bar

- All 10 angles populated (never skip an angle)
- Recommended title is ≤ 50 chars (mobile-safe) if possible; always ≤ 70 chars
- Primary keyword appears in first 120 chars of description
- At least 5 of 7 LSI keywords embedded in description body
- Keyword density ≤ 2%
- Exactly 15 tags
- Minimum 5 chapters

## Review Checklist

1. ✅ 10 titles — one per angle, char counts verified
2. ✅ Description — above-fold hook, 2 paragraphs, chapters, links, CTA question
3. ✅ Chapters — LSI keyword names, correct timestamps, ≥ 5
4. ✅ Tags — 15 total, correct slot structure, exact match in slot 1
5. ✅ Validation block passes all assertions
