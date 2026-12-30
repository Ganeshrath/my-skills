---
name: cinematic-camera-director
description: Plans shot lists with strict shot-size variety, 2.5–4.5s visual refresh pacing, OpenCV sub-pixel camera moves, and anti-repetition enforcement.
---

# Cinematic Camera Director

## Shot Grammar Rules
1. **Visual Refresh Cadence:** Never hold a static composition longer than **4.0 seconds**. Change either the camera framing, character expression/pose, or cut to a `DATA_CUTAWAY`.
2. **Mandatory Shot Rotation:** Every 30 seconds of script MUST contain at least:
   - 1× `ESTABLISHING_WS` (sets location, 100% scale)
   - 2× `MEDIUM_SHOT` or `TWO_SHOT` (interaction/acting)
   - 2× `CLOSE_UP_FACE` or `EXTREME_CLOSE_UP_PROP` (emotion, eyes, phone screen, clock)
   - 1× `POV_FIRST_PERSON` or `OVER_THE_SHOULDER` (immersion)
   - 1× `DATA_CUTAWAY` (dark-blue infographic beat)
3. **Rule of Thirds & Composition:** Place hero subjects on `x = 33%` or `x = 67%` (alternating sides between shots). Never lock the character at `x = 30%` for more than 2 scenes in a row.
4. **OpenCV Camera Rig:** Pass every rendered PyCairo frame through `apply_camera_transform(frame, zoom, pan_x, pan_y, shake)` using `cv2.INTER_LINEAR` + sub-pixel float matrices so motion is silky at 30fps.
