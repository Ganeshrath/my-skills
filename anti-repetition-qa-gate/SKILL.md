---
name: anti-repetition-qa-gate
description: Pre-render automated quality gate that audits the generated scene JSON/code before FFmpeg runs and forces rewrites on visual bottlenecks.
---

# Anti-Repetition & Quality QA Gate

Run this checklist automatically BEFORE executing `render_opus.py`:

## Hard Fail Conditions (Must Fix Before Render)
1. **Layout Repetition:** >2 consecutive scenes share the same `shot_type` OR `character_x` within `±80px`.
2. **Primitive Prop Violation:** Any prop is defined as a single rectangle/circle/oval with text inside instead of a multi-part vector asset.
3. **Duplicate Text Violation:** Top HUD badge text matches >50% of the words inside the scene's diagram/prop.
4. **Static Camera Violation:** Any scene `> 2.0s` has `zoom_start == zoom_end` AND `pan_start == pan_end`.
5. **Flat Background Violation:** Background has `< 3` environmental elements OR `blur_sigma == 0` on a `WARM_STORY` medium/close-up shot.
6. **Linear Easing Violation:** Any prop entrance uses linear interpolation instead of `ease_out_cubic` or `ease_out_back`.
7. **Environment Repetition (`ENV_REPETITION`):** Any single `environment` exceeds 25% of total runtime in a `>= 60s` video.
8. **Prop Repetition (`PROP_REPETITION`):** Any single `hero_prop` is reused more than 2 times across the video.
9. **Missing Data Cutaway / Monotone Theme (`MISSING_CUTAWAY`, `MONOTONE_THEME`):** A `>= 60s` video lacks `DATA_CUTAWAY` beats or uses fewer than 2 distinct themes.
10. **Protagonist Outfit Drift (`OUTFIT_DRIFT`):** `protagonist_shirt` changes across beats.

If any Hard Fail triggers, rewrite ONLY the failing scene specs and re-validate until 0 Hard Fails remain. `render_opus.py` enforces `validate_storyboard_v2()` automatically before rendering.
