---
name: kinetic-captions-and-hud
description: Renders high-contrast, mobile-readable kinetic captions and clean HUD badges in locked 1920x1080 screen space.
---

# Kinetic Captions & High-Contrast HUD

## 1. Caption Readability Rules (Non-Negotiable)
Never draw thin white text directly over a light background. Every subtitle block MUST use:
- **Font:** Bold geometric sans-serif (`Montserrat-ExtraBold` / `Poppins-Bold` / `NotoSans-Bold`), size **`46px–54px`** at 1920x1080.
- **Chunking:** Maximum **4–6 words** per screen (1 line, never 2 crowded lines). Sync tightly to ElevenLabs word timestamps.
- **High-Contrast Backing (Pick One):**
  1. **Dark Translucent Pill (Recommended):** Rounded rectangle (`rgba(10, 12, 18, 0.82)`, `padding_x=28, padding_y=14, radius=16`) behind the text, centered at `y = 940px`.
  2. **Heavy Outline + Shadow:** `6px` pure black stroke (`#000000`) + `4px` hard drop shadow.
- **Active Word Highlight:** Highlight the currently spoken word in `#FFD166` (warm gold) or `#FF4D6D` (crimson on dark scenes) with a subtle `1.08x` scale pop.

## 2. Clean Top HUD
- Place top context pill at `y = 48px` (locked in screen space, applied AFTER `cv2.warpAffine`).
- Show chapter context (`LIE 03 // BYSTANDER EFFECT`), not random 2-word filler labels every 3 seconds.
