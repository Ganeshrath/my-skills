# Inside Out: flat 2D "What happens if…?" shorts, 9:16

Curious, slightly shocking, satisfying. A simple flat hero, x-ray cutaways into the body, organs and props as clean
vector shapes, bold 1-3 word captions with one yellow word, and a cut every 1-3 seconds with the camera always moving.
Example to study and copy: `example/` = **WHAT IF YOU SWALLOW GUM?** (30 s, 11 shots). Style sheet: `style-sheet.png`.

## 1. The look (rules from the sheet: do not break them)
- **Flat shapes only.** No gradients, textures or realistic lighting. Depth comes from flat darker/lighter tones of the
  same colour (shirt shade, organ highlight), never from blur or glow.
- **Palette:** skin `#E8B89A` · organ pink `#E57A8A` · danger red `#D62839` · x-ray cyan `#4FD1E8` · highlight yellow
  `#FFD43B` · background `#F4F1EA`, plus ink `#1A1A1E` and the derived shades in `lib.js` `C`.
- **X-ray cyan is only for inside-the-body views** (skeleton, x-ray film background, gut glow). **Red marks danger or the
  problem** (X, warning, blockage ring, stopwatch hand). **Yellow is the one keyword per caption**, impact bursts and acid.
- **One visual mode per shot.** X-ray means the whole body is x-ray (arms, neck, legs), only the head stays normal.
- Characters are minimal and friendly: round head, dot eyes with a highlight, simple tee and pants, expressive brows and
  mouth. They react on the beat (gulp, shock, smirk, finger wag) and may look at the camera on the twist ending.
- Mood: curious, slightly shocking, satisfying. Accurate science, no gore, no injury on screen.

## 2. Format
- **1080x1920, 30 fps, 25-45 s.** Lead silence 0.45 s, outro 0.9 s (they're in `script.json`).
- **Story shape:** hook question (hero + the thing) → x-ray: where it goes → close-up of what happens → the key fact →
  myth busted (red X) → what really happens → time passes → **twist: "but if you…"** (danger, red) → the hero's punchy
  last line to camera (loops back to the hook).
- **One line = one shot = one cut**, and a sentence usually spans 2-3 lines (`"It slides down your throat and lands
  right in your stomach,"` / `"where strong acid gets to work on it."`). The voice speaks each sentence in one pass, so
  it sounds natural, and the cuts are found at the pauses inside it. Shots are 1.5-3.5 s; split a line that runs longer. Every cut gets a punch-in + a brief
  white flash + a whoosh (automatic in `main.js`; add the whoosh cue yourself).
- **Narration:** conversational, like explaining to a friend: flowing sentences with connecting words, never a list of
  caption-like fragments. Kokoro `am_michael` x1.0 (or `am_puck` for playful, `af_heart` for a warm female voice). Calm, curious,
  matter-of-fact. Numbers spelled as said.

## 3. Captions
`script.json` line: `{ "text": "Stuck for seven years? Total myth.", "caps": "STUCK 7 *YEARS? | TOTAL *MYTH" }`
- `|` splits the line into caption chunks; `*` marks the ONE yellow word of each chunk. 1-3 words per chunk.
- A chunk appears when its first word is spoken (matched by spelling, else by word count), pops in (0.2 s overshoot), and
  stays until the next chunk. Inter Black 150 px, white, ink outline 30 px + drop, centred at y 1400 (`CAP` in captions.js).
- Caps may differ from the spoken words ("7" for "seven") but should start with the same word as the spoken chunk.
- Without `caps`, lines are auto-chunked (2-3 words, longest word yellow): fine for drafts, write caps for the final.

## 4. Engine map (`example/`)
| file | gives you |
|---|---|
| `script.json` | title, voice, speed, lead, outro, gap, music (`bed`·`none`·`audio/x.mp3`), sources, lines `{text, caps, gap}` |
| `src/shots.js` | **the per-video file**: the shot list + sound cues |
| `src/core/kit.js` | the component zoo (below) |
| `src/core/lib.js` | `W H FPS`, palette `C`, `clamp lerp seg eo eio eob rnd`, `rr circle ell line fillAll bigText` |
| `src/core/timing.js` | `L(i)` line start, `Le(i)` line end, `Wd(word, line)` word start (prefix match, throws if missing), `T.dur` |
| `src/core/captions.js` | caption chunking + drawing (`CAP` = position/size) |
| `src/main.js` | boot, camera (punch-in + slow push), cut flash, fades, `window.OP` for capture |
| `tools/capture.mjs` | `check` · `cues` · `sheet` · `frames` · `video [start end] [--draft]` · `preview` |
| `tools/mix.py` | voice + music bed (ducked) + procedural effects → `data/mix.wav` |
| `data/` | `lines.json`, `words.json` (timing), `narration.wav`, `cues.json`, `mix.wav` |

## 5. The component zoo (`kit.js`, `import * as K`)
**Hero** `K.man({ x, y, s, t, groundY, shadow, arm, armL, handTarget, handTargetL, finger, eyes, mouth, chew, brow, smirk, frown, look, xray, organMode, showBrain, brainTint, brainGlow, pulse, holding, holdingL, inside })`
- origin = chest centre; at `s: 1` he is ~1100 px tall (head top ≈ -480, feet ≈ +620). Close-up: `s: 1.6-2.0`, y 1150-1300.
- Pass `t` (film time) for always-active idle life: breathing (`sin(t * 2.2) * 3px`) and automatic blinking every ~3.4s.
- `organMode`: `'digestive' | 'brain' | 'heart' | 'none'`. Never render stomach/esophagus in `'brain'` scenes; `showBrain: true` renders the canonical two-lobe `K.brain(...)` anchored inside the upper cranium above the brows.
- `handTarget` / `handTargetL` drive 2-bone IK (`K.solve2BoneIK`); `holding` / `holdingL` receive `(x, y, angle)` from `left_hand_socket` / `right_hand_socket` (`K.getHandSockets(o)`).
- `groundY` / `shadow: true` anchors feet above the curb line with a soft elliptical ground shadow (`opacity: 0.25`).
- `K.getFaceExclusionZone(o)` returns `head_bbox` padded by 20px; use `K.drawOutsideFaceZone(...)` to route or dim (0.4) colliding cards/particles.
**Organs & props** `K.gum(x, y, s, rot, sx, sy)` · `K.stomach(x, y, s, pulse)` + `K.stomachTop(x, y, s)` · `K.brain(x, y, s, { tint, glow, pulse })` · `K.heart(x, y, s, beat)`
· `K.phone(x, y, s, rot, { shimmerT })` · `K.flashlight(x, y, s, rot, on)` · `K.foodTray(x, y, s, rot)` · `K.table(y)` · `K.tabletopView(drawFn)`
· `K.car(x, y, s, rot, variant, t)` · `K.streamTile(x, y, w, h, variant, t)` · `K.questionCard(x, y, s, rot, variant, t)` · `K.placeOnCircle(cx, cy, r, angle, drawFn)`
· `K.stopwatch(x, y, s, angle)` · `K.calendar(x, y, s, '7', 'YEARS', rot, flip)` · `K.mirror(x, y, w, h, t)` · `K.makeGut()` · `K.gutTube(y, t)`.
**Graphics** `K.pill(text, x, y, size, bg, fg, scale)` · `K.headerPill(text, x, opts)` (clamped to `SAFE_BAND` y 12%-18%) · `K.tag(text, x, y, targetX, targetY, size, scale)` · `K.redX(x, y, s, alpha)`
· `K.arrow(x, y, len, angle, alpha)` · `K.warning(x, y, s)` · `K.chomper(x, y, r, open, flip)` · `K.burst(x, y, s, a)`
· `K.speedLines(x, y, a)` · `K.shockLines(x, y, r, a)` · `bigText(text, x, y, size, fill, rot, scale)`.
**Backgrounds** `K.room(variant)` (`'living' | 'desk' | 'evening'`, continuous within a scene) · `K.street(t, opts)` (parallax skyline + scrolling lane dashes) · `K.xray(t)` · `K.insideStomach(t, acid)`.
**Camera & Transitions (`main.js`)**
- `camPreset`: `'MEDIUM' | 'CLOSE_UP' | 'SIDE_OFFSET' | 'DIAGRAM_FULL'` (alternate across consecutive beats).
- `transition`: `{ type: 'brain_zoom' | 'whip_pan' | 'match_cut' | 'iris_wipe' | 'dissolve', dur: 0.25..0.35 }`.
- `shakeAt`: triggers damped `0.2s` camera shake (`±6px`) + red vignette pulse.
- `script.json` `"captionScript"`: lock to `"latin"`, `"hinglish"`, or `"devanagari"` per channel.

## 5b. Visual Engine v2 — Metaphor Library, Composite Props & 2D FX
- **Multi-Mode `MindVisualizer` (`src/core/mind.js`, `import { MindVisualizer }`)**: Never reuse one static brain across psychology concepts. Pick the mode matching the beat:
  - `'hinge'`: Head-hinge cutaway (`0° -> -65°`, `easeOutBack`) with `subScene: 'lever' | 'gears' | 'cabinet'`.
  - `'neural'`: Dark-navy 15-node neural circuit with animated cyan/yellow signal pulses and radar ring.
  - `'overload'`: Flat-vector OS interface (`99%` stuck spinner, red CPU meter, cascading `404` popups).
  - `'conveyor'`: Scrolling conveyor of muted icons; sweeping translucent spotlight illuminates only the target object.
- **Composite Props (`kit.js`)**:
  - `K.car(...)`: chassis vibration + spinning wheels + headlight cone + exhaust puffs.
  - `K.screenDevice(...)`: device frame + clipped inner viewport + scrolling thumbnails + selection box + glass glint.
  - `K.mirror(..., { flipProgress, drawSubject })`: frame + clipped reflection layer animating horizontal flip (`scaleX: -1 -> 1`).
  - `K.stampBadge(text, x, y, lt, triggerAt, opts)`: physical slam-down (`2.2 -> 1.0`, `easeInExpo`, `0.15s`) + radiating impact lines.
- **Procedural 2D FX (`src/core/fx.js`, `import { FX }`)**:
  - Emotion FX (attached to `faceBox = K.getFaceExclusionZone(...)`): `FX.confusion(faceBox, t)` · `FX.stress(faceBox, t)` · `FX.realization(faceBox, lt)`.
  - Action FX: `FX.speedLines(...)` · `FX.glitchSlice(drawFn, t, triggerAt)` · `FX.torchCone(...)` / `FX.isInCone(...)` · `FX.stampSlam(...)`.
- **3-Layer Depth Staging (`main.js`)**: Define `drawBg(lt, d, t)` (`0.3x` parallax), `draw(lt, d, t)` (`1.0x`), and optional `drawFg(lt, d, t)` (`1.25x`).
- **Script-to-Scene Planner Rules**:
  - **3-Second Visual Rule**: No single visual state may hold unchanged for more than `2.5–3.0s`.
  - **No Generic Icon Dumping**: Ban placing 3+ identical flat icons in a row; animate a *behavior* instead.
  - **Show, Don't Just Label**: Establish the visual metaphor/action before adding a text pill.
New topic = new components: add them to kit.js in the same look (flat fills, one darker shade, one light highlight, ink
outlines only on graphics), document them here, and check them full size.

## 6. A shot
```js
const st = cut(5), slam = Wd('myth', 5) - st - 0.05;          // cut just before line 5; the X lands on "myth"
add({ id: 'S06', at: st, cam: [540, 800], zoom: 0.06, note: 'calendar drops, red X on "myth"',
  draw(lt, d, t) {                                              // pure function of time: no state between frames
    ctx.fillStyle = C.bg; ctx.fillRect(-300, -300, W + 600, H + 600);   // fill past the edges (the camera zooms)
    K.calendar(540, lerp(-400, 780, eob(seg(lt, 0, 0.45))), 1, '7', 'YEARS');
    if (lt > slam) K.redX(540, 780, lerp(1.9, 1, eo(seg(lt, slam, slam + 0.2))), 1);
  } });
cue(st, 'whoosh'); cue(st + 0.4, 'thud'); cue(st + slam + 0.1, 'slam');
```
`cam` = the point the camera pushes toward; `zoom` = how much it pushes over the shot (0.06 default, 0.3 = strong).
Keep the hero and key objects between y 250 and 1250 so the caption (y 1250-1550) never covers them.

**Sound cues** `cue(t, type, { gain, dur })`: `whoosh` (every cut) · `slide` (dur, something travelling) · `pop` (a label
appears) · `plop` (lands in liquid) · `gulp` · `boing` (bounce, comedic beat) · `bubbles` (dur) · `sizzle` (dur, acid) ·
`sparkle` (dur, dissolving / magic) · `thud` (something lands) · `slam` (the big X / impact) · `tock` (time passing,
soft) · `zip` (fast exit) · `alarm` (dur, low danger pulse). All soft and rounded by design.

## 7. QA pitfalls we've hit (check these first)
- An x-ray body with normal shirt sleeves or skin arms → `xray: true` handles the whole body; never x-ray only part.
- A prop floating where it will be, before the hand gets there → use `holding`, which follows the hand.
- A moving object crossing a label or counter (the gum zipping through "DAY 3") → give moving things their own lane.
- A caption landing a word early → put `caps` chunk boundaries on real spoken words; check `capture.mjs check` output.
- Things hidden under the caption → keep key action above y 1250.
