// FX: Lightweight procedural 2D vector micro-animations using the Inside Out palette.
import { ctx, C, W, H, TAU, clamp, lerp, seg, eo, eob, rr, circle, ell, line, bob } from './lib.js';

/** Emotion FX: Confusion — 2-3 floating '?' icons rotating/bobbing on staggered phases around faceBox */
export function confusion(faceBox, t = 0, count = 3) {
  if (!faceBox) return;
  const offsets = [
    [-faceBox.w * 0.45, -faceBox.h * 0.45],
    [faceBox.w * 0.48, -faceBox.h * 0.42],
    [0, -faceBox.h * 0.62],
  ];
  for (let i = 0; i < Math.min(count, offsets.length); i++) {
    const [ox, oy] = offsets[i];
    const x = faceBox.cx + ox;
    const y = faceBox.cy + oy + bob(t, i * 1.3, 8);
    const rot = Math.sin(t * 2.4 + i) * 0.22;
    ctx.save();
    ctx.translate(x, y); ctx.rotate(rot);
    ctx.font = '900 58px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.strokeText('?', 0, 0);
    ctx.fillStyle = C.yellow; ctx.fillText('?', 0, 0);
    ctx.restore();
  }
}

/** Emotion FX: Stress / Hang — animated cyan sweat-drop + rising curved steam puffs + jittering squiggle cloud */
export function stress(faceBox, t = 0) {
  if (!faceBox) return;
  // Sliding sweat-drop on right temple
  const dropP = (t * 0.85) % 1;
  const dx = faceBox.cx + faceBox.w * 0.36;
  const dy = faceBox.cy - faceBox.h * 0.12 + dropP * 48;
  ctx.save();
  ctx.globalAlpha = 1 - dropP * 0.5;
  ctx.translate(dx, dy);
  ctx.beginPath();
  ctx.moveTo(0, -16);
  ctx.quadraticCurveTo(14, 4, 0, 16);
  ctx.quadraticCurveTo(-14, 4, 0, -16);
  ctx.fillStyle = C.cyan; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.restore();

  // Rising curved steam puffs
  for (const sd of [-1, 1]) {
    const sp = (t * 0.7 + (sd > 0 ? 0.5 : 0)) % 1;
    const sx = faceBox.cx + sd * faceBox.w * 0.32;
    const sy = faceBox.y - 12 - sp * 45;
    ctx.save();
    ctx.globalAlpha = 0.75 * (1 - sp);
    ctx.strokeStyle = C.white; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(sx + sd * 14, sy - 16, sx, sy - 32);
    ctx.stroke();
    ctx.restore();
  }

  // Jittering squiggle cloud above head
  const jx = Math.sin(t * 28) * 3, jy = Math.cos(t * 32) * 2;
  ctx.save();
  ctx.translate(faceBox.cx + jx, faceBox.y - 42 + jy);
  ctx.strokeStyle = C.red; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath();
  for (let i = -3; i <= 3; i++) {
    const px = i * 16, py = (i % 2 === 0 ? -8 : 8);
    i === -3 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.restore();
}

/** Emotion FX: Realization / Idea — 8 radial burst lines expanding outward and shrinking to 0 */
export function realization(faceBox, lt, dur = 0.45) {
  if (!faceBox) return;
  const p = seg(lt, 0, dur);
  if (p <= 0 || p >= 1) return;
  const cx = faceBox.cx, cy = faceBox.y - 36;
  const r0 = lerp(24, 96, eo(p));
  const r1 = lerp(52, 118, eo(p));
  ctx.save();
  ctx.globalAlpha = 1 - p;
  ctx.strokeStyle = C.yellow; ctx.lineWidth = lerp(10, 2, p); ctx.lineCap = 'round';
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
    ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
    ctx.stroke();
  }
  ctx.restore();
}

/** Action FX: Speed Lines — parallel horizontal strokes flashing during whip-pans or fast reveals */
export function speedLines(x, y, a = 1, dir = -1) {
  if (a <= 0) return;
  ctx.save();
  ctx.globalAlpha = a;
  for (let i = 0; i < 5; i++) {
    const x0 = x + dir * (80 + i * 20);
    const x1 = x + dir * (260 + i * 40);
    const yy = y - 60 + i * 30;
    line([[x0, yy], [x1, yy]], C.ink, 10);
  }
  ctx.restore();
}

/**
 * Action FX: Glitch Slice (for "Hang" / "Shock")
 * Briefly offsets 3 horizontal clip-strips by ±8px with a cyan/pink chromatic split for 0.15s.
 */
export function glitchSlice(drawFn, t, triggerAt = 0, dur = 0.15) {
  const dt = t - triggerAt;
  if (dt < 0 || dt > dur) {
    drawFn();
    return;
  }
  const bands = [
    [0, H * 0.34, 8],
    [H * 0.34, H * 0.32, -8],
    [H * 0.66, H * 0.34, 6],
  ];
  // Cyan/pink chromatic split ghost pass
  ctx.save(); ctx.globalAlpha = 0.35; ctx.translate(-6, 0); drawFn(); ctx.restore();
  ctx.save(); ctx.globalAlpha = 0.35; ctx.translate(6, 0); drawFn(); ctx.restore();
  for (const [by, bh, ox] of bands) {
    ctx.save();
    ctx.beginPath(); ctx.rect(-100, by, W + 200, bh); ctx.clip();
    ctx.translate(ox * Math.sin(dt * 90), 0);
    drawFn();
    ctx.restore();
  }
}

/** Action FX: Spotlight / Torch Cone anchored to flashlight tip */
export function torchCone(x, y, ang = 0, len = 460, spread = 0.42, alpha = 0.24) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(ang);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = C.yellow;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(len, -Math.tan(spread) * len);
  ctx.lineTo(len, Math.tan(spread) * len);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** Hit-test whether point (px, py) is inside the torch cone for dynamic illumination */
export function isInCone(px, py, x, y, ang = 0, len = 460, spread = 0.42) {
  const dx = px - x, dy = py - y;
  const dist = Math.hypot(dx, dy);
  if (dist > len || dist < 1) return false;
  let diff = Math.atan2(dy, dx) - ang;
  while (diff > Math.PI) diff -= TAU;
  while (diff < -Math.PI) diff += TAU;
  return Math.abs(diff) <= spread;
}

/** Action FX: Physical Stamp Slam (scale 2.2 -> 1.0, easeInExpo, 0.15s) + radiating impact lines */
export function stampSlam(drawFn, lt, triggerAt = 0) {
  const dt = lt - triggerAt;
  if (dt < 0) return;
  const p = clamp(dt / 0.15);
  const easeInExpo = p === 0 ? 0 : Math.pow(2, 10 * p - 10);
  const sc = lerp(2.2, 1.0, easeInExpo);
  ctx.save();
  ctx.scale(sc, sc);
  drawFn();
  ctx.restore();
  // Radiating impact lines right after landing
  if (dt >= 0.15 && dt < 0.4) {
    const ip = (dt - 0.15) / 0.25;
    ctx.save();
    ctx.globalAlpha = 1 - ip;
    ctx.strokeStyle = C.ink; ctx.lineWidth = 8; ctx.lineCap = 'round';
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      const r0 = lerp(120, 210, eo(ip)), r1 = lerp(160, 260, eo(ip));
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); ctx.stroke();
    }
    ctx.restore();
  }
}

export const FX = { confusion, stress, realization, speedLines, glitchSlice, torchCone, isInCone, stampSlam };
