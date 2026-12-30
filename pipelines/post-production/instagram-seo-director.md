# Instagram SEO Director — Post-Production SEO Branch

## Stage Purpose

Generate the complete Instagram Reels and YouTube Shorts social package: three platform-native 0–3s hook variants, a fully engineered caption optimized for Instagram's semantic NLP search and Save/Share algorithm, the 3-3-2 hashtag matrix (8 tags max), and a Shorts-adapted title/description.

This stage implements **viral-video-metadata Section 6** plus Shorts adaptations.

> **Skill Reference:** `~/.claude/skills/viral-video-metadata` → Section 6 + Instagram/TikTok Conversion Package
> **Algorithm Truth:** Saves and Shares drive reach. Likes do NOT drive algorithmic distribution on Instagram.

---

## Inputs

- `ingest_report` — transcript, niche, tone, duration, platforms
- `keyword_report` — primary keyword, LSI cluster, audience avatar, emotional trigger
- `youtube_seo_report` — recommended title (for adaptation), competitive angle

---

## Workflow

### Step 1: Three 0–3 Second Hook Variants

The first 3 seconds determine whether the algorithm serves the video to the next batch.
**Target: ≥ 65% first-3-second retention.**

Generate three distinct hook types:

#### Hook Type A — Visual On-Screen Text (Text Overlay)
- Appears as big, bold text on screen in the first 2 seconds
- Maximum 7 words
- Creates an open loop that the video closes
- Must work with NO audio (silent viewing)

```
Example: "This tool does your SEO in 3 minutes"
Example: "You're wasting $300/month on THIS"
```

#### Hook Type B — Verbal Spoken Hook (Voice-First)
- What the creator SAYS in the first 3 seconds
- Drives curiosity gap immediately
- Ends on an unresolved statement (open loop)

```
Example: "I replaced my entire $300 SEO stack with three free tools — and my rankings doubled."
Example: "Nobody's talking about this, but it's been in Claude this whole time."
```

#### Hook Type C — Question / Scroll-Stop (Hybrid)
- On-screen text posed as a direct audience question
- Makes the viewer feel it's talking to them specifically
- Creates a "wait, that's me" recognition moment

```
Example: "Still paying for SEO tools when these exist for free?"
Example: "What if your AI assistant was already doing your SEO?"
```

**Output format:**
```json
"hooks": {
  "visual_text": {
    "text": "This tool does your SEO in 3 minutes",
    "word_count": 7,
    "works_silent": true,
    "open_loop": true
  },
  "verbal_spoken": {
    "script": "I replaced my entire $300 SEO stack with three free tools — and my rankings doubled.",
    "duration_estimate_seconds": 4.5,
    "open_loop": true
  },
  "question_scroll_stop": {
    "text": "Still paying for SEO tools when these exist for free?",
    "word_count": 10,
    "works_silent": true,
    "triggers_recognition": true
  }
}
```

### Step 2: Instagram Caption Engineering

Structure the caption using Instagram's NLP-optimized architecture:

#### Line 1: The Hook (Forces "...more" click)
- ≤ 125 characters (Instagram truncates here with "...more")
- Must be so compelling that NOT clicking feels like a loss
- Use the emotional trigger from `keyword_report`

```
Example: "3 free AI tools just replaced my $300/mo SEO stack — and my rankings are higher than ever 🧵"
```

#### Body: Value Nuggets (Saveability Driver)
- 4–6 bullet points or numbered steps
- Each point delivers a standalone insight (saveable on its own)
- Use emoji strategically as visual anchors (1 per bullet max)
- Weave in 2–3 LSI keywords naturally (Instagram's NLP reads for semantic relevance)
- Keep each bullet ≤ 30 words

```
🔍 Claude Code's SEO plugin analyzes your content gap in real-time
⚡ No subscription. No API key. Works directly in your dev workflow
📊 Compared 3 tools across 47 test queries — here's what actually ranked
🎯 One prompt that generates your full YouTube SEO description + tags
💾 Save this — you'll want to come back when you're ready to try it
```

#### Closing CTA — Save or Share ONLY
- **NEVER ask for a Like.** Likes don't drive reach.
- The CTA must be either a **Save** ("Save this for later") or a **Share** ("Share this with a developer friend")
- Optional: pair with a curiosity re-hook referencing what's in the link in bio

```
Save this before you forget — you're going to want these tools next time you're staring at a content audit. 🔖

Link in bio → full breakdown + free prompt pack.
```

#### Full Caption Template:

```
{hook_line_1}

{bullet_1}
{bullet_2}
{bullet_3}
{bullet_4}
{bullet_5}

{save_or_share_cta}

{hashtags}
```

### Step 3: The 3-3-2 Hashtag Matrix (8 Tags Maximum)

Instagram's algorithm reads hashtag context, not just reach. 8 is the proven ceiling — more dilutes signal.

**3-3-2 Rule:**
| Slot | Type | Size | Example |
|------|------|------|---------|
| 1–3 | Niche/Specific | Small to mid (10K–500K posts) | `#ClaudeAI`, `#SEOAutomation`, `#DeveloperTools` |
| 4–6 | Target Audience / Community | Mid (100K–1M posts) | `#IndieHackers`, `#FreelanceDeveloper`, `#ContentCreators` |
| 7–8 | High-Volume Category | Large (1M+ posts) | `#SEO`, `#AITools` |

**Never use:**
- Tags with > 50M posts (your video drowns instantly)
- Tags with < 5K posts (no one is searching there)
- Generic tags that don't match the video content

```json
"hashtags": {
  "niche": ["#ClaudeAI", "#SEOAutomation", "#DeveloperTools"],
  "community": ["#IndieHackers", "#FreelanceDev", "#ContentCreatorTips"],
  "category": ["#SEO", "#AITools"],
  "combined_string": "#ClaudeAI #SEOAutomation #DeveloperTools #IndieHackers #FreelanceDev #ContentCreatorTips #SEO #AITools"
}
```

### Step 4: YouTube Shorts Adaptation (if `platforms` includes `youtube_shorts`)

Adapt the content for the Shorts feed:

```json
"shorts": {
  "title": "3 Free AI Tools > $300 SEO Stack",
  "title_char_count": 34,
  "description": "Free AI SEO tools that outrank paid subscriptions. Save this! #SEO #AITools #DeveloperTools",
  "description_char_count": 91,
  "first_5s_hook": "verbal_spoken hook from Step 1",
  "cta": "Save for later 🔖"
}
```

---

## Canonical Output: `instagram_seo_report`

Write to `projects/{project_id}/seo/instagram_seo_report.json`:

```json
{
  "hooks": { ... },
  "caption": {
    "hook_line": "3 free AI tools just replaced my $300/mo SEO stack...",
    "hook_char_count": 94,
    "body_bullets": [ ... ],
    "cta": "Save this before you forget...",
    "full_caption": "...(assembled complete caption)...",
    "lsi_keywords_embedded": 3,
    "saveability_score": "high"
  },
  "hashtags": { ... },
  "shorts": { ... },
  "platform_compliance": {
    "hook_under_125_chars": true,
    "hashtag_count": 8,
    "cta_type": "save",
    "no_like_cta": true
  }
}
```

---

## Quality Bar

- Hook line is ≤ 125 chars (hard rule)
- Exactly 8 hashtags (3-3-2 distribution)
- No Like CTA present anywhere
- At least 2 LSI keywords woven into caption body naturally
- All three hook variants are distinct in style and mechanic
- Visual/Text hooks work without audio (silent-compatible)

## Review Checklist

1. ✅ Three hook variants — visual text, verbal spoken, question/scroll-stop
2. ✅ Caption hook ≤ 125 chars, triggers "...more" click
3. ✅ Body has 4–6 bullets, each ≤ 30 words, emoji anchors
4. ✅ CTA is Save or Share — never Like
5. ✅ Hashtags: exactly 8, 3-3-2 distribution
6. ✅ Shorts adaptation present if platform is `youtube_shorts`
