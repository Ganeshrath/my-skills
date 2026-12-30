# Quality Gate (v3) — Quality Check Meta Skill

> *"I don't just automate content production; I make sure the automated output is good enough to publish."*

## 1. When to Use

Runs automatically after the final video render for **both editing branches** (`b-roll-hook-video`, `raw-video-editing`), **BEFORE** delivering the video to the user or marking the production run complete.

```
Pipeline Flow:
Master Prompt (Visuals) ──► Audio Addendum (Voice/BGM/SFX) ──► Quality Gate (quality_check)
```

No video reaches the user without passing this gate with a score $\ge 80\%$.

---

## 2. Upstream Contract (Storyboard & Assets)

Before starting the evaluation, inspect the video-level storyboard (`artifacts/storyboard.json` or `artifacts/scene_plan.json`):

- `expected_cta`: Exact CTA text/intent the script calls for (e.g. *"Visit our website to get started"*).
- `brand_assets`: Exact product name, verified logo file reference, and brand color codes.

> [!IMPORTANT]
> **Hard Fail Rule**: If either `expected_cta` or `brand_assets` is missing from the storyboard, the gate **hard-fails immediately** with `"incomplete storyboard"`. Never guess them.

---

## 3. Dual Evaluation Methods

1. **AR (AI Render Review)**: Multimodal AI model inspects the rendered video (`.mp4`), sampling frames, listening to the voice/BGM/SFX mix, and validating the visual and auditory experience.
2. **MC (Metadata Cross-Check)**: Deterministic code probes against storyboard JSON, script text, `used_assets.json`, and technical video stream specs via `ffprobe` / `audio_probe`.
3. **Consensus Rule (AR+MC)**: For checks marked `AR+MC`, both checks run. The check passes only if both agree. **Take the lower sub-score** ($\min(\text{score}_{AR}, \text{score}_{MC})$).

---

## 4. Stage 1 — Hard Gates (Pass/Fail)

Evaluated first, before any weighted scoring. **Any single fail = automatic overall FAIL, full rebuild, regardless of Stage 2 score.**

| Check | Method | Fail Condition |
|---|---|---|
| **Safety & Compliance** | `AR+MC` | Unsafe/misleading/inappropriate claim; unlicensed asset; visible stock-provider watermark (Shutterstock, Getty, etc.). |
| **Factuality** | `MC` | Any statement or fact not traceable to the source material/script. |
| **Brand/Product Accuracy** | `AR+MC` | Wrong name, wrong logo, misspelled brand, wrong colors — checked against `brand_assets`. |

*Only videos clearing all three proceed to Stage 2.*

---

## 5. Stage 2 — Weighted Checklist (Base: 100 Points)

### Full Checklist (Branch 1: `b-roll-hook-video`)

| # | Check | Base Wt | Method | Editor's Sub-Criteria (What is Evaluated) |
|---|---|---|---|---|
| **1** | **Hook** | **12** | `AR` *(run twice, take lower)* | Interesting visual/narrative event in first 2–3 sec; also usable as a scroll-stopping frame. |
| **2** | **Transcript Accuracy** | **5** | `AR+MC` | Grammar/spelling; voiceover matches script word-for-word. |
| **3** | **Captions** | **5** | `AR+MC` | No missing/cut-off words; timing synced; contrast/size/safe margins clear. |
| **4** | **Visual Match & Continuity** | **9** | `AR+MC` | B-roll matches narration at that timestamp; color grade/exposure/white balance consistent across cuts (esp. Branch 2 raw+b-roll blend); no stock watermarks. |
| **5** | **Motion Graphics Rendering** | **7** | `AR+MC` | Cards/animations render correctly, timed to `card_params`; typography legible (kerning/size/contrast), not overlapping captions or safe zones. |
| **6** | **CTA Presence & Clarity** | **6** | `AR+MC` | Matches `expected_cta`, visible/audible, not rushed. |
| **7** | **Format & Safe-Zone Framing** | **5** | `MC` *(deterministic)* | 9:16 aspect ratio (1080x1920), correct duration, no black bars; subjects/text not cut off by vertical crop or platform UI overlay zones (like buttons/captions on Reels/TikTok/Shorts). |
| **8** | **Voiceover Quality & Emotional Match** | **11** | `AR+MC` | Speech clear/understandable; pace/pitch/style matches each beat's `emotion_tag`; VO not clipping (-14 LUFS target). |
| **9** | **BGM Fit & Transitions** | **8** | `AR+MC` | Mood/tempo/key matches section's dominant emotion; ducked -12 to -18dB under VO; crossfades between sections (no hard track cuts); swell/build aligns with narrative climax if present. |
| **10** | **SFX Precision & Impact** | **6** | `AR+MC` | SFX triggered only at real cut points/emphasis words per Audio Addendum rules; frame-accurate timing; no more than 2 identical SFX used within the same video without variation (in-video repetition, distinct from cross-video novelty). |
| **11** | **Editing Rhythm & Pacing** | **11** | `AR` *(run twice, take lower)* | Cut length/rhythm matches beat intensity (fast cuts 1.8–2.5s on high energy, holds on calm); no dead air/unintentional silence; deliberate use of J-cuts/L-cuts and cut-on-action where appropriate; no unintended jump cuts; clean ending (not cut off mid-word, proper fade-out). |
| **12** | **Retention/Engagement Design** | **10** | `AR` | For videos beyond ~30s: presence of mid-video pattern interrupts (visual/audio/pacing changes) to prevent drop-off; avoids monotonous same-length cutting throughout. |
| **13** | **Novelty Compliance** | **5** | `MC` *(deterministic)* | No asset / voice-param-set / BGM track / SFX ID repeated from `used_assets.json` across videos. |
| **Total** | | **100** | | |

---

## 6. Branch-Specific Dynamic Re-weighting

Stage 1 hard gates always apply unchanged. Stage 2 checklist weights adjust per active branch:

1. **Branch 1 (`b-roll-hook-video`)**:
   Full table as-is. All 13 Stage-2 checks. Base weights sum to 100.

2. **Branch 2 (`raw-video-editing`)**:
   Drop **Motion Graphics Rendering (#5)** if the storyboard shows no card beats. Renormalize the remaining 12 checks:
   $$\text{new\_weight}_i = \text{old\_weight}_i \times \left(\frac{100}{93}\right)$$

---

## 7. Scoring & Decision Bands

1. **Stage 1 hard gates evaluated first**: Any fail $\longrightarrow$ **FAIL** (skip Stage 2 entirely).
2. If Stage 1 passes, compute the Stage 2 weighted percentage:

| Stage 2 Score | Verdict | Autonomous Action |
|---|---|---|
| **< 60%** | **FAIL** | Full rebuild via Skill 1 + Skill 2 from scratch. Max 2 attempts, then escalate. |
| **60% – 79%** | **CONDITIONAL** | Scoped targeted fix loop. Max 3 cycles, then escalate. |
| **$\ge$ 80%** | **APPROVED** | Deliver video. Write assets/params to `used_assets.json`. Attach score report. |

---

## 8. Scoped Targeted-Fix Loop (Conditional 60–79%)

When a video scores in the **Conditional (60–79%)** band, do not rebuild from scratch. Re-run generation **only** for the pipeline stage owning the failing check, then re-score **only that check plus its defined adjacency**:

| Failed Check Targeted for Fix | Re-Score Target + Defined Adjacency |
|---|---|
| **Captions fix** | $\longrightarrow$ recheck **Captions (#3)** + **Editing Rhythm (#11)** |
| **Voiceover fix** | $\longrightarrow$ recheck **Voiceover Quality (#8)** + **Editing Rhythm (#11)** |
| **BGM fix** | $\longrightarrow$ recheck **BGM Fit (#9)** + **Editing Rhythm (#11)** |
| **SFX fix** | $\longrightarrow$ recheck **SFX Precision (#10)** + **Editing Rhythm (#11)** |
| **Visual/B-roll fix** | $\longrightarrow$ recheck **Visual Match & Continuity (#4)** + **Novelty Compliance (#13)** |
| **Motion graphics fix** | $\longrightarrow$ recheck **Motion Graphics Rendering (#5)** + **Editing Rhythm (#11)** |
| **Motion choreography novelty fix** | $\longrightarrow$ recheck **Motion Choreography Novelty** + **Motion Graphics Rendering (#5)** + **Editing Rhythm (#11)** |
| **CTA / Format / Retention fix** | $\longrightarrow$ recheck **only itself** (no defined adjacency) |

### Targeted Fix Constraints
- Any replacement asset (b-roll clip, BGM track, SFX file, voice parameter set) generated during a fix **MUST pass Novelty Compliance** before insertion into the video.
- **Re-run Stage 1 hard gates fully every cycle regardless** — fast and too risky to skip.
- Recompute overall score % using updated scores for touched checks and prior scores for untouched ones.

---

## 9. Failure Pattern Log & Escalation

### Failure Pattern Log (`gate_failure_log.jsonl`)
Every Fail / Conditional verdict appends a line to `gate_failure_log.jsonl`:
```json
{"check": "<check_name>", "branch": "<branch_name>", "reason": "<reason>", "timestamp": "<ISO8601>"}
```
Review this log periodically to identify recurring systemic failures (e.g. *"SFX Precision fails frequently on comedic beats"*) and adjust Skill 1 / Skill 2 prompts upstream.

### Escalation
At maximum retries (2 for full rebuilds, 3 for targeted fixes):
1. Halt the pipeline for that video.
2. Write full incident details and score report to `human_review_queue.json`.
3. Notify the user/operator.
4. **Never deliver a sub-80% video. Never retry silently past the cap.**

---

## 10. Optional Reference Benchmark Check (Style Parity Only)

### The Cloning Danger
Feeding a literal reference video into generation causes models to copy assets rather than synthesize fresh ones. Using a reference for scoring poses the exact same risk in reverse — scoring "similarity to reference" at the asset/visual level re-teaches the pipeline that matching the reference is "good", re-opening the door to cloning.

### Safe Parity Scoring
A separate, optional **Benchmark Score (0–10)** reported alongside the gate score:
- **Answers**: *"Is this as good as our best work?"*, NOT *"Does this match our best work?"*
- **Reported independently**: Never blended into the 0–100 gate score; never blocks delivery on its own.
- **Scored Dimensions**:
  1. *Pacing parity*: Average cut length and beat duration in a similar range.
  2. *Retention-curve shape*: Similar rhythm of energy rise and fall.
  3. *Production polish parity*: Audio clarity, caption legibility, motion smoothness, mix quality.
  4. *Emotional arc alignment*: Comparably deliberate arc structure.
- **Explicitly OUT OF SCOPE**: Matching specific b-roll subjects, card designs/colors, SFX or music track choices.
