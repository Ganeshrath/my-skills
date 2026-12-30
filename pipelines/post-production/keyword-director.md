# Keyword Director — Post-Production SEO Branch

## Stage Purpose

Perform deep keyword and trend analysis from the ingest report. Output the primary keyword, semantic LSI cluster, target audience avatar, and the emotional trigger angle that will anchor every piece of metadata generated downstream.

This stage directly implements **viral-video-metadata Section 1: Algorithmic Diagnostic & Target Keyword Strategy**.

> **Skill Reference:** `~/.claude/skills/viral-video-metadata` → Section 1 & Organic Growth Doctrine

---

## Inputs

- `ingest_report` (required) — from `ingest-director`

---

## Workflow

### Step 1: Primary Keyword Identification

Using `content_pillars`, `detected_niche`, and `raw_text`, identify the **single highest-intent search query** a viewer would type to find this video.

**Criteria for Primary Keyword Selection:**
1. Matches the core transformation/answer the video delivers
2. Is a phrase a real human would search (not jargon)
3. Has implied search volume — a specific, common question or action phrase
4. Is between 3–7 words (mid-tail: specific enough to rank, broad enough to matter)

```
Good: "best free AI tools for developers 2026"
Bad:  "AI-powered productivity enhancement strategies"  ← too abstract
Bad:  "AI"  ← too broad
```

### Step 2: LSI / Semantic Keyword Cluster (5–7 Keywords)

Generate 5–7 semantically related keywords that Google's NLP (and YouTube's algorithm) associates with the primary keyword. These are NOT synonyms — they are the supporting vocabulary of the topic space.

**LSI Keyword Rules:**
- Must appear naturally in a 300-word description without feeling forced
- Include at least 2 question-format keywords (e.g., "how to use Claude for SEO")
- Include at least 1 comparison keyword (e.g., "Claude vs ChatGPT for coding")
- Include at least 1 "best of" or "top" variation

**Output format:**
```json
"lsi_keywords": [
  "how to automate SEO with AI",
  "Claude Code plugins review",
  "best AI SEO tools free",
  "AI vs manual SEO 2026",
  "developer productivity tools comparison",
  "SEO automation tutorial",
  "free AI tools for content creators"
]
```

### Step 3: Target Audience Avatar

Define the exact human who will click this video:

```json
"audience_avatar": {
  "primary": "Freelance developer or indie maker, 22–38, looking to save time on SEO without paying for enterprise tools",
  "secondary": "Content creator or YouTuber trying to rank videos without hiring an SEO agency",
  "pain_point": "Spending hours manually optimizing content that still doesn't rank",
  "aspiration": "Automate 80% of their SEO workflow in under 10 minutes using free AI tools"
}
```

### Step 4: Emotional Trigger Selection

Choose the **primary emotional trigger** from the viral-video-metadata taxonomy. This single trigger governs the psychological angle of all 10 title options in the next stage.

| Trigger | When to Use | Example Signal Words |
|---------|-------------|----------------------|
| `curiosity_gap` | Reveals something counterintuitive or hidden | "secret", "nobody talks about", "what really happens" |
| `fomo` | Time-sensitive opportunity or trend | "in 2026", "before it's gone", "everyone is switching to" |
| `aspiration` | Clear transformation or outcome | "I went from X to Y", "how I", "finally" |
| `fear_of_failure` | Warns against a costly mistake | "stop doing", "you're doing X wrong", "the mistake that" |
| `counter_intuitive` | Challenges a mainstream belief | "why X doesn't work", "the truth about", "forget everything you know" |

**Select the trigger that best matches the video's core promise:**

```json
"emotional_trigger": {
  "primary": "counter_intuitive",
  "rationale": "The video challenges the assumption that you need paid tools to do professional SEO",
  "secondary": "aspiration"
}
```

### Step 5: Competitive Positioning Signal

Identify the **angle differentiation** — what makes this video worth watching over the top 3 search results:

```json
"competitive_angle": {
  "hook": "Free tools only — no subscriptions mentioned",
  "differentiator": "Comparison with real developer workflow, not just feature lists",
  "credibility_signal": "Actual before/after ranking results or live demo"
}
```

---

## ⚡ Stickmen Branch Override

> **Applies when:** `branch == 'stickmen_branch'` OR niche auto-detected as `stickman_animation` / `stickmen_motion_hindi`

When operating in the stickmen branch, **load `stickmen_lessons.json → seo_rules`** before generating the keyword report and apply all overrides below.

### True Niche Classification
Classify every stickmen video under:
- **Hindi Infotainment & Prehistoric Human Survival (आदिमानव का इतिहास / Stone Age)**
- **Evolutionary Psychology (इंसानी दिमाग के रहस्य)**
- **2D Explainer Animation (Kurzgesagt / Dhruv Rathee Shorts style in Hindi)**

### Stickmen Keyword Tiers (Bilingual & Hinglish Search Patterns)

| Tier | Language / Type | Keywords |
|------|-----------------|----------|
| **Devanagari Hindi** | Primary Regional Search | `आदिमानव`, `प्राचीन इंसान`, `स्टिकमैन एनीमेशन`, `मानव इतिहास`, `जंगल में सर्वाइवल`, `दिमाग के रहस्य`, `पाषाण काल` |
| **Roman Hinglish** | Mobile Autocomplete Volume | `aadimanav kaise rehte the`, `aadimanav shikar kaise karte the`, `stone age in hindi`, `stickman animation hindi`, `prachin bharat aur aadimanav`, `dimag ke rehasya`, `hindi science facts` |
| **English Niche** | Global Semantic Anchors | `prehistoric human survival`, `stone age survival explained`, `human evolution hindi`, `2d stickman explainer`, `stickmen motion hindi` |

*(BANNED TAGS — Zero Tolerance: `stick figure fight`, `stickman battle`, `doodle fight animation`, `pivot stickman`, `alan becker`, `sticman animation`)*

### Stickmen Emotional Trigger
For Stickmen Motion Hindi the primary triggers are:
- `curiosity_gap` — Eerie prehistoric mysteries, unsolved archaeological relics ("36,000 साल पहले...").
- `fear_of_failure / life_or_death` — Extreme survival dilemmas ("1 गलती = मौत...").
- `counter_intuitive` — Debunking assumptions about cavemen or primitive instincts.

### Anti-Pattern Guard (ENFORCE)
```
❌ Pure English generic titles ("Stickman vs Deadly Beast Tracks")
❌ Academic/textbook labels ("How Ancient Humans Tracked Animals")
❌ Combat/gaming fight labels ("Stickman Fight #3", "Stickman vs Monster")
❌ Misspelled filler tags ("sticman animation", "pivot stickman")
```

---


Write to `projects/{project_id}/seo/keyword_report.json`:

```json
{
  "primary_keyword": "free AI SEO tools for developers 2026",
  "lsi_keywords": [
    "how to automate SEO with AI",
    "Claude Code plugins review",
    "best AI SEO tools free",
    "AI vs manual SEO 2026",
    "developer productivity tools comparison",
    "SEO automation tutorial",
    "free AI tools for content creators"
  ],
  "audience_avatar": {
    "primary": "Freelance developer or indie maker, 22–38...",
    "pain_point": "Spending hours manually optimizing...",
    "aspiration": "Automate 80% of SEO in under 10 minutes..."
  },
  "emotional_trigger": {
    "primary": "counter_intuitive",
    "rationale": "...",
    "secondary": "aspiration"
  },
  "competitive_angle": {
    "hook": "Free tools only — no subscriptions",
    "differentiator": "Real developer workflow demo",
    "credibility_signal": "Before/after ranking comparison"
  }
}
```

---

## Quality Bar

- Primary keyword is 3–7 words, human-search phrasing
- LSI cluster has 5–7 items with at least 1 question and 1 comparison keyword
- Audience avatar has a defined pain point AND aspiration
- Emotional trigger is selected with a written rationale

## Review Checklist

1. ✅ `primary_keyword` is specific, search-intent-matched
2. ✅ `lsi_keywords` are semantically related (not just synonyms)
3. ✅ `audience_avatar` is concrete, not vague ("content creators" alone is too broad)
4. ✅ `emotional_trigger` matches the video's core hook
5. ✅ `competitive_angle` articulates a real differentiation
