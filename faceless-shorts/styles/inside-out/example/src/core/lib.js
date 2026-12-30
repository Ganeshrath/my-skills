// Inside Out engine: canvas, palette, math and drawing primitives.
// Every drawing function in the kit uses the shared `ctx` exported here (set once by main.js).
export const W = 1080, H = 1920, FPS = 30;
export let ctx = null;
export function setCtx(c) { ctx = c; }

// The style sheet palette. Only these (plus the derived shades) appear on screen.
export const C = {
  skin: '#E8B89A', pink: '#E57A8A', red: '#D62839', cyan: '#4FD1E8', yellow: '#FFD43B', bg: '#F4F1EA',
  // derived shades (darker / lighter tones of the palette, used for flat shading)
  pinkLight: '#F29AA7', pinkDark: '#C9566E', skinShade: '#D49C7E', navy: '#0E1A2B', xnavy: '#0B2238',
  hair: '#3B2A20', hairHi: '#5A4030', shirt: '#3A7BD5', shirtShade: '#2F67BE', pants: '#1F2A44', pantsShade: '#18213A',
  ink: '#1A1A1E', mouth: '#6B2A2A', gum: '#F7F4EE', gumEdge: '#C9C2B5', white: '#FFFFFF',
  stomachBg: '#B83A55', stomachBgDark: '#A3304A', stomachFold: '#D4637C', floor: '#E4DCCB', sky: '#BFE3F2',
  leaf: '#5BAE6A', pot: '#C8734A', watch: '#1E2A44',
  // room variants, exterior, and card surfaces (derived from the same flat palette)
  eveningBg: '#EDE2D3', eveningFloor: '#D7C8B5', eveningSky: '#233554',
  sofa: '#587291', sofaShade: '#425975', desk: '#C9B396', deskShade: '#B0997B',
  asphalt: '#2E3440', asphaltLine: '#E4DCCB', curb: '#C8C1B4', skyline: '#C7D3DF',
  cardBg: '#FFFFFF', cardShade: '#E9E4DA',
};

// Strict render layers (Z-index order)
export const LAYERS = {
  BACKGROUND: 0,
  WALL_PROPS: 1,
  CHARACTER: 2,
  HANDHELD_PROPS: 3,
  DIAGRAMS: 4,
  UI_PILLS: 5,
  CAPTIONS: 6,
};

// Top-safe header band for UI pills/badges (y: 12%-18% of frame height)
export const SAFE_BAND = {
  yMin: Math.round(H * 0.12),   // 230
  yMax: Math.round(H * 0.18),   // 346
  yCenter: Math.round(H * 0.15), // 288
};

// Virtual 2D camera framing presets
export const CAM_PRESETS = {
  MEDIUM: { zoom: 1.0, panX: 0, panY: 0 },
  CLOSE_UP: { zoom: 1.35, panX: 0, panY: 120 },
  SIDE_OFFSET: { zoom: 1.0, panX: -216, panY: 0, charX: W * 0.30, diagramX: W * 0.70 },
  DIAGRAM_FULL: { zoom: 1.0, panX: 0, panY: 0, hideCharacter: true },
};

// ---------- math ----------
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const seg = (t, a, b) => clamp((t - a) / ((b - a) || 1e-6));
export const eo = (t) => 1 - Math.pow(1 - t, 3);
export const eio = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const eob = (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
export const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const TAU = Math.PI * 2;

/** Continuous floating bob for hovering cards, thought bubbles, and badges */
export const bob = (t, phase = 0, amp = 5) => Math.sin(t * 3.0 + phase) * amp;

/** Damped 0.2s camera shake (±6px decaying to 0) for shock/error/overload beats */
export function impactShake(lt, triggerAt = 0, dur = 0.2, amp = 6) {
  const dt = lt - triggerAt;
  if (dt < 0 || dt > dur) return [0, 0];
  const decay = 1 - dt / dur;
  return [
    Math.sin(dt * 95) * amp * decay,
    Math.cos(dt * 120) * (amp * 0.6) * decay,
  ];
}

/** 2-bone analytical IK solver for arm rigging (shoulder -> elbow -> hand) */
export function solve2BoneIK(shoulder, target, L1 = 175, L2 = 175, bendDir = 1) {
  const dx = target[0] - shoulder[0], dy = target[1] - shoulder[1];
  const maxR = Math.max(1e-3, L1 + L2 - 2), minR = Math.abs(L1 - L2) + 2;
  const dist = clamp(Math.hypot(dx, dy), minR, maxR);
  const baseAng = Math.atan2(dy, dx);
  const cosA = clamp((L1 * L1 + dist * dist - L2 * L2) / (2 * L1 * dist), -1, 1);
  const elbowAng = baseAng + bendDir * Math.acos(cosA);
  const elbow = [shoulder[0] + Math.cos(elbowAng) * L1, shoulder[1] + Math.sin(elbowAng) * L1];
  const hand = [
    shoulder[0] + Math.cos(baseAng) * dist,
    shoulder[1] + Math.sin(baseAng) * dist,
  ];
  return { e: elbow, h: hand, angle: Math.atan2(hand[1] - elbow[1], hand[0] - elbow[0]) };
}

/** Tangent rotation for sprites placed along a curved/circular path */
export const tangentAngle = (dx, dy) => Math.atan2(dy, dx);

// ---------- primitives ----------
export function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
export function circle(x, y, r, fill) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = fill; ctx.fill(); }
export function ell(x, y, rx, ry, fill, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, TAU); ctx.fillStyle = fill; ctx.fill(); }
export function line(pts, color, w) {
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
}
export function fillAll(color) { ctx.fillStyle = color; ctx.fillRect(-300, -300, W + 600, H + 600); }
/** outlined bold text (the caption look), centred at x, y */
export function bigText(text, x, y, size, fill = C.white, rot = 0, sc = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc);
  ctx.font = `900 ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.lineWidth = size * 0.2; ctx.strokeStyle = C.ink; ctx.strokeText(text, 0, 0); ctx.fillStyle = fill; ctx.fillText(text, 0, 0);
  ctx.restore();
}
