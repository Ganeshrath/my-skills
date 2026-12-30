---
name: character-acting-rig
description: Replaces stiff 3-pose stickmen with a multi-state pose library, expressive face rig, idle breathing/blinking, and physical prop interaction.
---

# Character Acting Rig

## Rigging & Acting Rules
1. **Banned Crutch:** Do NOT reuse the "arm raised pointing up-right" pose more than once per minute.
2. **Minimum Pose Library (10 Distinct States):**
   `idle_relaxed`, `walk_cycle`, `hands_on_head_panic`, `chin_scratch_thinking`, `crossed_arms_skeptical`, `leaning_forward_curious`, `looking_at_phone_glow`, `slumped_exhausted`, `pointing_at_prop`, `head_turn_reaction`.
3. **Facial Expression State Machine (Independent of Body Pose):**
   Swap `eyebrows`, `eyelids`, `pupils` (directional gaze tracking toward the active prop or speaker), and `mouth` every 1.5–2.5s to match ElevenLabs voiceover emphasis.
4. **Continuous Micro-Motion:**
   - Breathing: `torso_scale_y = 1.0 + 0.012 * sin(2 * pi * t / 3.2)`
   - Blinking: 4-frame eyelid close every `3.2s` (randomized `±0.8s`).
