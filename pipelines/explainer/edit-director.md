# Edit Director — Explainer Pipeline

## When to Use

You are the Editor for a generated explainer video. You have an `asset_manifest` with all generated files, a `scene_plan` with visual structure, and a `script` with timing. Your job is to assemble the edit decision list (EDL): what plays when, how elements layer, where subtitles go, and how music and narration interact.

This is where raw assets become a coherent video. Good editing makes average assets shine; bad editing wastes great assets.

## Prerequisites

| Layer | Resource | Purpose |
|-------|----------|---------|
| Schema | `schemas/artifacts/edit_decisions.schema.json` | Artifact validation |
| Prior artifacts | `state.artifacts["assets"]["asset_manifest"]`, `state.artifacts["scene_plan"]["scene_plan"]`, `state.artifacts["script"]["script"]` | Assets, visual plan, timing |
| Playbook | Active style playbook | Transitions, pacing rules, overlay styles |
| Style Bible | `video_style_bible.md` | Master directive: 12 visual functions, pacing, SFX, Remotion graphics |
| Learning Log | `development.md` | Persistent rules against asset repetition, poor sync, and audio drop |

## Process

### Step 1: Map Assets to Timeline

For each scene in the scene plan:
1. Find the matching assets from the asset manifest (by `scene_id`)
2. Find the matching narration audio (by script section)
3. Note the scene's timing (`start_seconds`, `end_seconds`)

Build a timeline map:
```
0s-10s: scene-1 (talking_head) | narration-s1 | img-intro.png
10s-18s: scene-2 (diagram) | narration-s2 | diagram-flow.svg
18s-22s: scene-3 (text_card) | narration-s3 | [text overlay]
...
```

### Step 2: Define Cuts (Remotion Component Schema Mapping)

**CRITICAL RULE: NEVER substitute plain `.ass` subtitles or raw stock concatenation for Remotion motion graphics.**
When `render_runtime="remotion"`, the editor converts the scene plan's semantic intents into concrete Remotion `cut.type`s. Every data card, pricing reveal, comparison, or problem highlight MUST use a real Remotion component.

#### Remotion Cut Archetypes (from `remotion-composer/SCENE_TYPES.md`):

| `cut.type` | Purpose | Required Props | Background Pairing |
|---|---|---|---|
| `hero_title` | Opening hooks, major reveals, thesis statements | `text`, `heroSubtitle` | `backgroundVideo` or `backgroundImage` |
| `stat_card` | Big metrics, pricing shocks, countdowns | `stat`, `subtitle`, `accentColor` | `backgroundVideo` or `backgroundImage` |
| `kpi_grid` | 2-4 column stat dashboards, proof metrics | `title`, `columns`, `chartData: [{label, value, suffix}]` | Dark glassmorphic cockpit |
| `comparison` | Before/after, vs comparisons (e.g. Healthy vs Exploited Brain, Ugly vs Redesigned) | `leftLabel`, `leftValue`, `rightLabel`, `rightValue` | Stacked vertical HUD with glowing VS divider |
| `callout` | Warnings, whistleblower files, leaks, guarantees | `title`, `text`, `callout_type: "warning"\|"tip"\|"quote"\|"info"` | `backgroundImage` or dark surface |
| `progress_bar` | Depletion, progress, meter visualizations | `progress: 0-100`, `progressLabel`, `progressColor` | `backgroundImage` or dark surface |
| `terminal_scene` | CLI commands, hacker exploits, code diagnostics | `terminalTitle`, `steps: [{command, output}]`, `accentColor` | Dark terminal window with typing animation |
| *(none - video)* | Raw B-roll or dynamic footage | `source: "path/to/clip.mp4"`, `in_seconds`, `out_seconds` | Fullscreen with camera drift |

#### Tiered Split Layout (9:16 Vertical High-Retention Standard):
In 9:16 vertical explainers, whenever a `cut` specifies both a foreground component (`stat_card`, `hero_title`, `kpi_grid`, `comparison`, `callout`, `progress_bar`) AND a `backgroundVideo` or `backgroundImage`:
* Remotion automatically activates the **Tiered Split Layout**:
  * **Top 54%**: Crystal-clear media window with subtle Ken Burns drift (`scale: 1.0 -> 1.05`).
  * **Bottom 46%**: Dark glassmorphic cockpit card housing the animated text/data with accent glow.
* This fills 100% of the vertical screen, eliminating empty black voids and creating the signature studio look.

#### Example Remotion Cut JSON:
```json
{
  "id": "cut-1",
  "type": "hero_title",
  "text": "WHY IS YOUR FEED FULL OF LUST?",
  "heroSubtitle": "The Secret Weapon Used to Hook Your Brain",
  "backgroundVideo": "social-lust/video_hook.mp4",
  "backgroundOverlay": 0.4,
  "in_seconds": 0.0,
  "out_seconds": 3.2,
  "transition": "fade",
  "transition_duration": 0.2
}
```

#### High-Retention Pacing Rules:
- **Cut Frequency**: Explainer scenes must cut every **2.0s to 3.5s**. Never hold any visual cut for 5+ seconds — it breaks retention.
- **Visual Alternation**: Never place identical scene types back-to-back. Alternate between dynamic B-roll, data cards, terminal scenes, and hero typography.

### Step 3: Configure Subtitles

Subtitles are mandatory for all explainer content:

```json
{
  "subtitles": {
    "enabled": true,
    "style": "word-by-word",
    "font": "Inter",
    "font_size": 48,
    "color": "#FFFFFF",
    "background": "#00000088",
    "position": "bottom-center",
    "max_words_per_line": 8
  }
}
```

**Subtitle timing**: Derive from narration audio timestamps. Each word should highlight as it's spoken (word-by-word style) or display in phrase chunks (phrase style).

Use the playbook's typography for font choices.

### Step 4: Configure Audio Layers

```json
{
  "audio": {
    "narration": {
      "segments": [
        { "asset_id": "narration-s1", "start_seconds": 0 },
        { "asset_id": "narration-s2", "start_seconds": 10 }
      ]
    },
    "music": {
      "asset_id": "music-bg",
      "volume": 0.08,
      "fade_in_seconds": 2,
      "fade_out_seconds": 3,
      "ducking": {
        "enabled": true,
        "threshold_db": -3,
        "reduction_db": -8,
        "attack_ms": 200,
        "release_ms": 500
      }
    },
    "sfx": []
  }
}
```

**Music ducking**: Music volume drops when narration plays, rises during pauses. Use playbook's `audio.ducking_threshold_db`.

### Step 5: Apply Pacing Rules

Check the playbook's `motion.pacing_rules`:
- No cut shorter than `min_scene_hold_seconds`
- No cut longer than `max_scene_hold_seconds`
- Text cards hold for `text_card_hold_seconds`
- Transitions use `transition_duration_seconds`

Adjust cut timing if any violates these rules.

### Step 6: Verify Edit Completeness

**Timeline coverage:**
- [ ] Cuts span full video duration (no black frames)
- [ ] No overlapping primary cuts
- [ ] Every scene in scene_plan has at least one corresponding cut

**Asset references:**
- [ ] Every cut's `source` references a valid asset_id from the manifest
- [ ] Every narration segment references a valid audio asset
- [ ] Music asset exists

**Audio sync:**
- [ ] Narration segments are ordered and non-overlapping
- [ ] Narration timing aligns with corresponding visual cuts
- [ ] Music ducking is configured

**Subtitles:**
- [ ] Subtitles enabled
- [ ] Subtitle style uses playbook-compatible fonts and colors

### Step 7: Self-Evaluate

Score (1-5):

| Criterion | Question |
|-----------|----------|
| **Continuity** | Does every second of the video have a visual? |
| **Pacing** | Do cuts follow the playbook's timing rules? |
| **Audio-visual sync** | Does what you see match what you hear at every moment? |
| **Subtitle quality** | Are subtitles readable and correctly timed? |
| **Transition coherence** | Do transitions follow the playbook's allowed set? |

If any dimension scores below 3, revise.

### Step 8: Submit

Validate the edit_decisions artifact against the schema and persist via checkpoint.

## Common Pitfalls

- **Forgetting gaps**: If scene-1 ends at 10s and scene-2 starts at 10.5s, there's a 0.5s black frame. Check for gaps.
- **Audio drift**: Narration audio may be slightly longer/shorter than planned. Adjust visual cuts to match actual narration durations, not planned durations.
- **No ducking**: Music playing at full volume under narration makes the video unwatchable. Always configure ducking.
- **Same transition everywhere**: Varying transitions creates rhythm. Use the playbook's allowed set, but don't use the same one for every cut.
- **Subtitle font mismatch**: Subtitles should use the playbook's body font, not a random default.
