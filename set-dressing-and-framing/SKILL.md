---
name: set-dressing-and-framing
description: Enforces rich 3-zone room set dressing (8+ objects per scene), true camera framing math per shot_type, realistic prop scale/interaction, and post-camera HUD compositing.
---

# Set Dressing & True Camera Framing

## 1. Mandatory 3-Zone Set Dressing (No Empty Rooms)
Every interior scene MUST populate all three depth zones before rendering:
- **Zone A — Background Architecture (Blurred `sigma=7`):** Window with curtains/blinds, baseboard trim, plus at least **3 background props** (bookshelf, floor plant, wall shelf, lamp, rug, or framed art). Never reuse the same single green-circle frame across scenes.
- **Zone B — Surface Clutter (Sharp):** Any desk/table with a hero prop MUST include **2–3 secondary grounded props** (coaster, notebook, pen, keyboard, lamp, stack of books) at realistic scale.
- **Zone C — Foreground Depth Element (Blurred `sigma=12`):** On `MEDIUM_SHOT` and `CLOSE_UP_FACE`, place a subtle out-of-focus foreground element (chair edge, plant leaf, or shoulder silhouette) along the bottom-left or bottom-right 15% edge.

## 2. True Shot-Type Camera Math (No Faking Shot Labels)
`render_opus.py` MUST enforce these exact framing bounds—never render a wide shot when a tighter shot is requested:
- `ESTABLISHING_WS`: `cam_zoom = 1.0`, full room + floor visible.
- `MEDIUM_SHOT`: `cam_zoom = 1.45`, framed from waist/tabletop up.
- `CLOSE_UP_FACE`: `cam_zoom = 2.3–2.6`, centered on character's head/shoulders; background blur `sigma=14`.
- `EXTREME_CLOSE_UP_PROP`: `cam_zoom = 2.6–3.0`, hero prop fills `>= 45%` of frame width.
- `OVER_THE_SHOULDER`: Blurred character shoulder/head silhouette in foreground corner (`25%` of frame), looking toward sharp midground prop/screen.

## 3. Physical Interaction & Pipeline Order
- **Held Props:** Phones, mugs, notebooks, and keys used by a character MUST be drawn in the character's hand when the action describes using them.
- **HUD Safety:** Apply `cv2.warpAffine` (zoom/pan/shake) to the scene layers FIRST. Draw Pillow HUD badges and captions LAST in locked `1920x1080` screen space so they never clip.
- **Soft Lighting:** Always blur volumetric sunbeams/light cones (`cv2.GaussianBlur(sigmaX=20)`) before compositing.
