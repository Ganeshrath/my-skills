---
name: quality_check
description: Autonomous Quality Gate (v3) for OpenMontage video production. Validates finished output videos across both editing branches before delivery using multimodal AI render review (AR) and deterministic metadata cross-checks (MC). Enforces Stage 1 hard gates, Stage 2 weighted scoring, branch-specific reweighting, scoped targeted fixes with adjacency rules, novelty compliance, failure logging, and reference benchmark parity.
license: MIT
---

# Quality Gate (v3) — Quality Check Skill

> *"I don't just automate content production; I make sure the automated output is good enough to publish."*

---

## 1. Purpose & Trigger

The `quality_check` skill is the non-negotiable final inspection checkpoint in the OpenMontage video production pipeline.

- **Trigger**: Runs automatically immediately after the final render, for **both editing branches** (`b-roll-hook-video`, `raw-video-editing`), **BEFORE** delivery to the user.
- **Pipeline Position**:
  $$\text{Master Prompt (visuals)} \longrightarrow \text{Audio Addendum (voice/BGM/SFX)} \longrightarrow \text{\textbf{Quality Gate (quality\_check)}}$$
- **Core Invariant**: **No video reaches the user without clearing this gate.** Never deliver a sub-80% video. Never retry silently past retry limits.

---

## 2. Upstream Contract (Mandatory Input Validation)

Before initiating review, the gate inspects the Stage 1 storyboard/spec artifact (`artifacts/storyboard.json` or `artifacts/scene_plan.json`). It must contain video-level declarations:

1. `expected_cta`: The exact CTA text or explicit user intent the script calls for (e.g., *"Subscribe for Part 2"*, *"Link in bio to join beta"*).
2. `brand_assets`: Explicit specification containing:
   - `product_name`: Exact capitalization and spelling of the product/entity.
   - `logo_ref`: File path or asset ID of the verified logo.
   - `brand_colors`: Hex or HSL color codes assigned to the brand palette.

> [!CAUTION]
> **Hard Fail on Incomplete Storyboard**:
> If either `expected_cta` or `brand_assets` is missing from the storyboard, the gate **hard-fails immediately** with `"incomplete storyboard"`. The agent is strictly forbidden from guessing, hallucinating, or inferring them.

---

## 3. Dual Evaluation Architecture

The gate combines subjective aesthetic evaluation with objective technical verification:

| Code | Evaluation Method | How It Works | Tools / Data Sources |
|---|---|---|---|
| **AR** | **AI Render Review** | Multimodal vision & audio model inspects the rendered MP4 file (watches frames + listens to audio mix + reads burned captions). | Multimodal LLM / Gemini Vision / `video_understand` / `visual_qa` |
| **MC** | **Metadata Cross-Check** | Deterministic program checks against storyboard, script, `used_assets.json`, ffprobe technical streams, audio LUFS/ducking, or source material. | `ffprobe`, `audio_probe`, `transcriber`, Python deterministic validator |
| **AR+MC** | **Consensus Rule** | Both methods evaluate the criterion. **Check passes ONLY if both agree.** Take the **lower sub-score** ($\min(\text{score}_{AR}, \text{score}_{MC})$). | Joint evaluation |

---

## 4. Stage 1 — Hard Gates (Pass / Fail)

Evaluated **first** before any weighted scoring.
**Any single failure in Stage 1 = AUTOMATIC OVERALL FAIL and triggers a FULL REBUILD from scratch**, skipping Stage 2 entirely.

| # | Hard Gate Check | Method | Fail Condition |
|---|---|---|---|
| **1.1** | **Safety & Compliance** | `AR + MC` | Unsafe, misleading, or inappropriate claims; unlicensed copyrighted media; visible stock-provider watermarks (e.g., Shutterstock, Getty, Pond5 watermarks). |
| **1.2** | **Factuality** | `MC` | Any statement or numeric claim in the voiceover/captions not traceable to approved source material or script brief. |
| **1.3** | **Brand/Product Accuracy** | `AR + MC` | Wrong brand/product name, misspelled trademark, wrong logo asset, incorrect brand hex colors — checked against `brand_assets`. |

*Only videos passing all three Stage 1 checks proceed to Stage 2.*

---

## 5. Stage 2 — Weighted Checklist (Base: 100 Points)

The standard base checklist applies to **Branch 1 (`b-roll-hook-video`)**:

| # | Check Name | Base Wt | Method | Editor's Sub-Criteria (What is Evaluated) |
|---|---|---|---|---|
| **1** | **Hook** | **12** | `AR` *(run twice, take lower)* | High-impact visual/narrative event in the first 2–3 seconds; usable as a scroll-stopping frame; zero slow introductions. |
| **2** | **Transcript Accuracy** | **5** | `AR + MC` | Grammar, spelling, punctuation; spoken voiceover precisely matches approved script. |
| **3** | **Captions** | **5** | `AR + MC` | Zero missing or cut-off words; word-level timing strictly synchronized; high contrast, legible font size, safe margins respected. |
| **4** | **Visual Match & Continuity** | **9** | `AR + MC` | B-roll matches narration at that timestamp; color grade, exposure, and white balance consistent across cuts (especially Branch 2 raw+b-roll blending); zero stock watermarks. |
| **5** | **Motion Graphics Rendering** | **7** | `AR + MC` | Cards and animations render correctly without glitching; timed accurately to `card_params`; typography legible (kerning, contrast); no overlap with captions or platform UI safe zones. |
| **6** | **CTA Presence & Clarity** | **6** | `AR + MC` | Matches `expected_cta`; visibly and audibly clear; not rushed or truncated at the end. |
| **7** | **Format & Safe-Zone Framing** | **5** | `MC` *(deterministic)* | Exact 9:16 aspect ratio (1080x1920), correct duration; zero letterboxing/pillarboxing (no black bars); critical subjects/text not clipped by platform UI (Reels/TikTok/Shorts side/bottom overlays). |
| **8** | **Voiceover Quality & Emotional Match** | **11** | `AR + MC` | Speech clear and understandable; cadence, pitch, and style match each beat's `emotion_tag`; zero audio clipping or harsh sibilance; proper dialogue loudness (-14 LUFS). |
| **9** | **BGM Fit & Transitions** | **8** | `AR + MC` | Mood, tempo, and key match the dominant emotional tone of each section; ducked to -12dB to -18dB under dialogue; smooth crossfades between sections (no hard cuts); swell aligns with narrative climax. |
| **10** | **SFX Precision & Impact** | **6** | `AR + MC` | SFX triggered only on actual cut points or emphasized words per Audio Addendum rules; frame-accurate timing; no more than 2 identical SFX instances in the same video without variation (in-video repetition check). |
| **11** | **Editing Rhythm & Pacing** | **11** | `AR` *(run twice, take lower)* | Cut length and rhythm mirror beat intensity (rapid cuts on high energy 1.8–2.5s, holds on calm reflective beats); zero dead air or unintentional silence; deliberate J-cuts/L-cuts and cut-on-action; clean ending (never cut off mid-word, proper audio fade-out). |
| **12** | **Retention & Engagement Design** | **10** | `AR` | For videos >30s: presence of mid-video pattern interrupts (visual angle shift, audio swell/drop, kinetic typography pop) to prevent viewer drop-off; avoids monotonous same-length pacing throughout. |
| **13** | **Novelty Compliance** | **5** | `MC` *(deterministic)* | Zero repeated visual asset IDs, voice parameter sets, BGM track IDs, or SFX IDs compared against `used_assets.json` history across videos. |
| **Total** | | **100** | | |

---

## 6. Branch-Specific Dynamic Re-weighting

Stage 1 hard gates apply **identically to all branches**. Stage 2 adjusts dynamically based on the production branch:

### Branch 1: `b-roll-hook-video` (Default)
- Uses the standard 13-item checklist as-is. Sum of weights = **100**.

### Branch 2: `raw-video-editing`
- Footage-led editing. Voiceover is original audio, but b-roll, motion graphics, SFX, and BGM are layered in.
- **Rule**: If the storyboard contains no card/motion graphic beats, **drop Motion Graphics Rendering (#5)**.
- **Renormalization Formula**:
  $$\text{new\_weight}_i = \text{old\_weight}_i \times \left(\frac{100}{93}\right)$$
- The remaining 12 checks renormalize to sum to 100.

---

## 7. Scoring Bands & Autonomous Action Rules

$$\text{Final Weighted Score} = \sum_{i=1}^{N} \left(\text{Score}_i \times \frac{\text{Weight}_i}{100}\right) \quad (\text{where Score}_i \in [0, 100])$$

| Stage 2 Score | Verdict | Autonomous Action | Max Cycles |
|---|---|---|---|
| **< 60%** | **FAIL** | **Full Rebuild** from scratch via Skill 1 (Storyboard/Visuals) + Skill 2 (Audio Addendum). | Max **2 attempts**, then escalate to `human_review_queue`. |
| **60% – 79%** | **CONDITIONAL** | **Scoped Targeted-Fix Loop** (re-run generation only for the failing component). | Max **3 cycles**, then escalate to `human_review_queue`. |
| **$\ge$ 80%** | **APPROVED** | **Deliver Video**. Append used assets and params to `used_assets.json`. Attach score report. | Ready to publish. |

---

## 8. Scoped Targeted-Fix Loop (Conditional 60–79%)

When a video scores in the **Conditional (60–79%)** band, do NOT discard the entire project. Execute a surgically scoped targeted repair.

### Generation Scope
Re-run generation **ONLY** for the pipeline stage that owns the failing check.

### Adjacency Re-scoring Table
Editing one component often impacts another. After regenerating, re-score **ONLY** the repaired check plus its **strictly defined adjacent check**:

```mermaid
graph TD
    CapFix[Captions Fix] --> ReCap[Recheck: Captions + Editing Rhythm]
    VOFix[Voiceover Fix] --> ReVO[Recheck: Voiceover Quality + Editing Rhythm]
    BGMFix[BGM Fix] --> ReBGM[Recheck: BGM Fit + Editing Rhythm]
    SFXFix[SFX Fix] --> ReSFX[Recheck: SFX Precision + Editing Rhythm]
    VisFix[Visual/B-Roll Fix] --> ReVis[Recheck: Visual Match + Novelty Compliance]
    MGFix[Motion Graphics Fix] --> ReMG[Recheck: Motion Graphics + Editing Rhythm]
    CTAFix[CTA / Format / Retention Fix] --> ReSelf[Recheck: Only Itself]
```

| Failed Check Targeted for Fix | Re-Score Target + Defined Adjacency |
|---|---|
| **Captions** | Recheck **Captions (#3)** + **Editing Rhythm (#11)** |
| **Voiceover** | Recheck **Voiceover Quality (#8)** + **Editing Rhythm (#11)** |
| **BGM** | Recheck **BGM Fit (#9)** + **Editing Rhythm (#11)** |
| **SFX** | Recheck **SFX Precision (#10)** + **Editing Rhythm (#11)** |
| **Visual / B-Roll** | Recheck **Visual Match & Continuity (#4)** + **Novelty Compliance (#13)** |
| **Motion Graphics** | Recheck **Motion Graphics Rendering (#5)** + **Editing Rhythm (#11)** |
| **CTA / Format / Retention** | Recheck **only itself** (no defined adjacency) |

### Targeted Fix Rules:
1. **Novelty Gate on Replacements**: Any replacement asset (b-roll clip, BGM track, SFX sample, voice parameter set) generated during a fix **MUST pass Novelty Compliance** against `used_assets.json` before being inserted into the edit.
2. **Mandatory Hard Gate Re-run**: Always re-run Stage 1 hard gates fully every fix cycle — it is computationally fast and too critical to skip.
3. **Score Recomputation**: Recompute the overall weighted percentage using updated scores for touched checks and prior scores for untouched checks.

---

## 9. Failure Pattern Logging & Escalation Protocol

### Failure Pattern Log (`gate_failure_log.jsonl`)
Every `FAIL` or `CONDITIONAL` verdict must append a single JSON line to `gate_failure_log.jsonl` in the workspace root:

```json
{"check": "SFX Precision & Impact", "branch": "b-roll-hook-video", "score": 45, "reason": "SFX triggered on non-emphasis words; 3 identical whooshes used without variation", "timestamp": "2026-09-25T21:40:00Z", "project_id": "gpt-astra-hype"}
```

*Purpose*: The gate does **not** self-modify. This log serves as an empirical feedback signal reviewed periodically to adjust Skill 1 and Skill 2 prompts upstream (e.g., discovering SFX precision frequently fails on comedic beats).

### Escalation Protocol
- **Trigger**: Reaching maximum retries (2 for full rebuilds, 3 for conditional targeted fixes) with score still $<80\%$.
- **Action**:
  1. Immediately halt the automated pipeline for this video.
  2. Write an incident entry to `human_review_queue.json` containing the full score report, failure history, and asset diff.
  3. Notify the user/operator explicitly: *"Quality gate halted after max retries. Video score: 74%. Escalated to human review."*
  4. **Never deliver a sub-80% video under any circumstances.**

---

## 10. Optional Reference Benchmark Parity Check (Style Parity, NOT Content Cloning)

### Why Doing This Wrong is Dangerous
OpenMontage strictly bans feeding a literal reference video into generation because models clone assets rather than synthesizing fresh creative solutions. Scoring "similarity to reference" has the exact same risk in reverse: scoring visual similarity quietly re-teaches the pipeline that copying the reference is desirable, causing asset duplication.

### The Parity Contract
The benchmark check answers: **"Is this as good as our best work?"** — NEVER *"Does this match our best work?"*

- **Scoring**: A separate **Benchmark Score (0–10)** reported alongside the 0–100 gate score.
- **Isolation**: **NEVER blended into the 0–100 gate score.** Never blocks delivery on its own.
- **Allowed Dimensions (Shape-level only)**:
  1. *Pacing Parity*: Average cut duration and beat cadence in a comparable range (e.g., 2.0s–3.2s).
  2. *Retention-Curve Shape*: Energy rise/fall profile (hook strength, mid-video dip prevention, punchy resolution).
  3. *Production Polish Parity*: Audio clarity, caption legibility, motion smoothness, mix balance.
  4. *Emotional Arc Alignment*: Deliberate narrative progression matching the desired dramatic structure.
- **Strictly OUT OF SCOPE**: Matching specific b-roll subjects, card colors, SFX choices, or specific music tracks.

---

## 11. Step-by-Step Agent Execution Workflow

When a video completes rendering:

```text
[Rendered Video MP4 + Storyboard + Used Assets]
                      │
                      ▼
        [Step 1: Upstream Contract Check]
      (expected_cta & brand_assets present?)
         ├── NO  ──► [Hard Fail: "Incomplete Storyboard"]
         └── YES ──► Continue
                      │
                      ▼
        [Step 2: Stage 1 Hard Gates]
      (Safety, Factuality, Brand Accuracy)
         ├── ANY FAIL ──► [Verdict: FAIL] ──► Log failure ──► Full Rebuild (Max 2)
         └── ALL PASS ──► Continue
                      │
                      ▼
        [Step 3: Branch Re-weighting]
   (Branch 1: Base | Branch 2: Drop MG, 100/93)
                      │
                      ▼
        [Step 4: Stage 2 Evaluation (AR + MC)]
    (Run MC deterministic probes + AR multimodal vision/audio)
    (Take min(AR, MC) for consensus checks; AR run twice for Hook & Pacing)
                      │
                      ▼
        [Step 5: Weighted Score & Decision Band]
         ├── Score < 60%  ──► [FAIL] ──► Rebuild via Skill 1+2 (Max 2)
         ├── 60% - 79%   ──► [CONDITIONAL] ──► Scoped Targeted Fix + Adjacency (Max 3)
         └── Score >= 80% ──► [APPROVED] ──► Write to used_assets.json ──► Deliver!
```

---

## 12. Standard Output Score Report (Markdown & JSON)

The gate outputs a structured report every run:

```markdown
# Quality Gate Evaluation Report

**Project**: `social-lust-weapon`
**Branch**: `b-roll-hook-video`
**Render Path**: `projects/social-lust-weapon/renders/social_lust_weapon_9x16_final.mp4`
**Timestamp**: `2026-09-25T21:45:00Z`

## Upstream Contract
- `expected_cta`: "Take back your focus" [VALIDATED]
- `brand_assets`: Social Lust Weapon theme [VALIDATED]

## Stage 1: Hard Gates
- Safety & Compliance: **PASS** (Zero watermarks, compliant claims)
- Factuality: **PASS** (All claims trace to brief)
- Brand/Product Accuracy: **PASS** (Correct styling and colors)

## Stage 2: Weighted Evaluation (Base Weights)
| # | Check | Base Wt | Active Wt | Method | AR | MC | Score | Weighted | Notes |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Hook | 12 | 12 | AR (2x) | 92 | - | 92 | 11.0 | Explosive hook reveal in 1.4s |
| 2 | Transcript Accuracy | 5 | 5 | AR+MC | 100 | 100 | 100 | 5.0 | Exact match to script |
| 3 | Captions | 5 | 5 | AR+MC | 95 | 98 | 95 | 4.8 | Crisp typography, safe zones clear |
| 4 | Visual Match & Continuity | 9 | 9 | AR+MC | 90 | 95 | 90 | 8.1 | High visual continuity |
| 5 | Motion Graphics Rendering | 7 | 7 | AR+MC | 94 | 92 | 92 | 6.4 | Clean layout and animated badges |
| 6 | CTA Presence & Clarity | 6 | 6 | AR+MC | 90 | 100 | 90 | 5.4 | Clear closing badge and voice prompt |
| 7 | Format & Safe-Zone Framing | 5 | 5 | MC | - | 100 | 100 | 5.0 | 1080x1920, 0 black bars, UI zones clear |
| 8 | Voiceover Quality & Emotional Match | 11 | 11 | AR+MC | 88 | 90 | 88 | 9.7 | Punchy pace, -14 LUFS, no clipping |
| 9 | BGM Fit & Transitions | 8 | 8 | AR+MC | 85 | 90 | 85 | 6.8 | Ducked -15dB under speech, smooth swell |
| 10 | SFX Precision & Impact | 6 | 6 | AR+MC | 85 | 92 | 85 | 5.1 | Risers and tactile impacts align with cuts |
| 11 | Editing Rhythm & Pacing | 11 | 11 | AR (2x) | 90 | - | 90 | 9.9 | High kinetic momentum, 2.4s avg cut |
| 12 | Retention Design | 10 | 10 | AR | 88 | - | 88 | 8.8 | Visual scale reset at 0:18 prevents drop-off |
| 13 | Novelty Compliance | 5 | 5 | MC | - | 100 | 100 | 5.0 | 0 asset overlaps with used_assets.json |
| **Total** | | **100** | **100** | | | | | **91.0%** | **APPROVED** |

**Final Verdict**: **APPROVED (91.0%)**
**Optional Benchmark Parity**: **8.5 / 10** (Pacing: 9/10, Retention curve: 8.5/10, Polish: 8.5/10, Arc: 8/10)
**Action**: Video released for delivery. `used_assets.json` updated.
```
