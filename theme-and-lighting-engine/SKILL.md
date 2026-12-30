---
name: theme-and-lighting-engine
description: Dynamically selects Dark Noir, Warm Story, or Data Cutaway themes and applies PyCairo + OpenCV lighting, DOF blur, shadows, bloom, and atmospheric layers.
---

# Theme & Lighting Engine

## Execution Rules
1. **Analyze Script Tone First:**
   - Dark psychology, loneliness, manipulation, fear, night scenes -> `DARK_NOIR`.
   - Social scenarios, daily habits, bright explainers -> `WARM_STORY`.
   - Stats, studies, brain mechanics, rules -> `DATA_CUTAWAY`.
2. **Mandatory 5-Layer Compositing Order (Every Frame):**
   - `Layer 0 (Background)`: Gradient wall + architectural details + environmental props. Apply `cv2.GaussianBlur(sigma=6..9)` on `WARM_STORY` and `DARK_NOIR` close-ups to create 2.5D depth.
   - `Layer 1 (Atmosphere Back)`: Volumetric light cones (lamps, windows, doorways) drawn with PyCairo `RadialGradient` / `LinearGradient` (`alpha 0.08 -> 0.22`).
   - `Layer 2 (Shadows & Midground)`: Ground contact shadow directly beneath every character/prop (`alpha=0.30`) + directional cast shadow.
   - `Layer 3 (Foreground Hero)`: Crisp, unblurred characters and hero props with a `1.5px` rim-light stroke on the side facing the key light.
   - `Layer 4 (Post-FX & HUD)`: Additive bloom on glowing objects (`cv2.GaussianBlur` + `cv2.addWeighted`), subtle particles (dust/rain), radial vignette, and Pillow kinetic captions.
