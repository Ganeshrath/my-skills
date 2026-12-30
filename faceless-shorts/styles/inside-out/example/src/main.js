// Boot: fonts → script + timing → captions → shots. Then draw(t) renders film time t (pure function of t).
// window.OP is the API tools/capture.mjs drives: ready, bootError, duration(), draw(t), frame(t, q), cues(), shots(), validate().
import { W, H, TAU, CAM_PRESETS, setCtx, ctx, clamp, lerp, eo, eio, impactShake } from './core/lib.js';
import { T, loadTiming } from './core/timing.js';
import { buildCaptions, drawCaption, captionList, validateCaptionScript } from './core/captions.js';
import { _audit } from './core/kit.js';
import { buildShots } from './shots.js';

const cv = document.getElementById('cv');
setCtx(cv.getContext('2d'));
const OP = (window.OP = { ready: false });

function applyParallaxLayer(cx, cy, panX, panY, totalZoom, sx, sy, factor, drawFn) {
  if (!drawFn) return;
  const z = 1 + (totalZoom - 1) * factor;
  ctx.save();
  ctx.translate(cx + panX * factor + sx * factor, cy + panY * factor + sy * factor);
  ctx.scale(z, z);
  ctx.translate(-cx, -cy);
  drawFn();
  ctx.restore();
}

function renderShot(sh, lt, d, t) {
  const preset = CAM_PRESETS[sh.camPreset || 'MEDIUM'] || CAM_PRESETS.MEDIUM;
  const punch = 1 + 0.08 * (1 - eo(clamp(lt / 0.32)));
  const drift = 1 + (sh.zoom ?? 0.06) * eio(clamp(lt / d));
  const totalZoom = preset.zoom * punch * drift;
  const [cx, cy] = sh.cam || [540, 900];
  const panX = preset.panX || 0, panY = preset.panY || 0;
  const [sx, sy] = sh.shakeAt != null ? impactShake(lt, sh.shakeAt, 0.2, 6) : [0, 0];

  // 3-Layer Depth Staging: Layer 0 (0.3x Background), Layer 1 (1.0x Midground), Layer 2 (1.25x Foreground)
  applyParallaxLayer(cx, cy, panX, panY, totalZoom, sx, sy, 0.3, sh.drawBg ? () => sh.drawBg(lt, d, t) : null);
  applyParallaxLayer(cx, cy, panX, panY, totalZoom, sx, sy, 1.0, () => sh.draw(lt, d, t));
  applyParallaxLayer(cx, cy, panX, panY, totalZoom, sx, sy, 1.25, sh.drawFg ? () => sh.drawFg(lt, d, t) : null);

  // Damped red vignette pulse on shock/error/overload beats
  if (sh.shakeAt != null) {
    const dt = lt - sh.shakeAt;
    if (dt >= 0 && dt <= 0.25) {
      const a = 0.28 * (1 - dt / 0.25);
      ctx.save();
      ctx.strokeStyle = '#D62839';
      ctx.lineWidth = 60;
      ctx.globalAlpha = a;
      ctx.strokeRect(0, 0, W, H);
      ctx.restore();
    }
  }
}

function draw(t) {
  t = clamp(t, 0, T.dur - 1e-4);
  _audit.reset();
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.letterSpacing = '0px';
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  const S = OP._shots; let i = S.length - 1; while (i > 0 && S[i].at > t) i--;
  const sh = S[i], end = i < S.length - 1 ? S[i + 1].at : T.dur, d = end - sh.at, lt = t - sh.at;

  const tr = sh.transition;
  const trDur = tr ? clamp(tr.dur ?? 0.30, 0.25, 0.35) : 0.25;
  if (i > 0 && lt < trDur) {
    const prev = S[i - 1], prevEnd = sh.at, prevD = prevEnd - prev.at, prevLt = t - prev.at;
    const p = clamp(lt / trDur);
    const kind = tr?.type || 'dissolve';

    if (kind === 'brain_zoom') {
      // Head/Brain Zoom-Through: scale-zoom into forehead while cross-fading to dark navy canvas
      const [zx, zy] = tr.center || [540, 520];
      const zScale = lerp(1, tr.reverse ? 0.55 : 2.2, eio(p));
      ctx.save();
      ctx.translate(zx, zy); ctx.scale(zScale, zScale); ctx.translate(-zx, -zy);
      ctx.globalAlpha = 1 - eio(p);
      renderShot(prev, prevLt, prevD, t);
      ctx.restore();

      ctx.save();
      ctx.globalAlpha = eio(p);
      renderShot(sh, lt, d, t);
      ctx.restore();
    } else if (kind === 'whip_pan') {
      // Directional Whip-Pan / Slide with subtle horizontal motion stretch
      const ep = eo(p);
      const stretch = 1 + 0.04 * Math.sin(p * Math.PI);
      ctx.save();
      ctx.translate(-W * ep, 0);
      ctx.scale(stretch, 1);
      renderShot(prev, prevLt, prevD, t);
      ctx.restore();

      ctx.save();
      ctx.translate(W * (1 - ep), 0);
      ctx.scale(stretch, 1);
      renderShot(sh, lt, d, t);
      ctx.restore();
    } else if (kind === 'iris_wipe') {
      // Circle/Iris Wipe for quick Myth vs Reality or Red X rejections
      renderShot(prev, prevLt, prevD, t);
      const [ix, iy] = tr.center || [W / 2, H / 2];
      const maxR = Math.hypot(W, H);
      ctx.save();
      ctx.beginPath();
      ctx.arc(ix, iy, eo(p) * maxR, 0, TAU);
      ctx.clip();
      renderShot(sh, lt, d, t);
      ctx.restore();
    } else if (kind === 'match_cut') {
      // Object Match-Cut: cross-fade scenes while keeping shared hero object persistent
      renderShot(prev, prevLt, prevD, t);
      ctx.save();
      ctx.globalAlpha = eio(p);
      renderShot(sh, lt, d, t);
      ctx.restore();
      if (tr.drawHero) tr.drawHero(eio(p), lt, t);
    } else {
      // Clean 0.25s cross-dissolve (no jarring white/cream-to-navy flash)
      renderShot(prev, prevLt, prevD, t);
      ctx.save();
      ctx.globalAlpha = eio(p);
      renderShot(sh, lt, d, t);
      ctx.restore();
    }
  } else {
    renderShot(sh, lt, d, t);
  }

  ctx.globalAlpha = 1; ctx.letterSpacing = '0px';
  // fade from / to black on the first and last 0.25 s
  const fade = Math.min(clamp(t / 0.25), clamp((T.dur - t) / 0.35));
  if (fade < 1) { ctx.fillStyle = '#000'; ctx.globalAlpha = 1 - fade; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  drawCaption(t);
}

(async () => {
  try {
    await document.fonts.load('900 100px Inter');
    const script = await (await fetch('script.json', { cache: 'no-store' })).json();
    await loadTiming();
    buildCaptions(script);
    const { shots, cues } = buildShots();
    shots.sort((a, b) => a.at - b.at);
    OP._shots = shots; OP.script = script;
    OP.duration = () => T.dur;
    OP.draw = draw;
    OP.frame = (t, q = 0.92) => { draw(t); return cv.toDataURL('image/jpeg', q); };
    OP.shots = () => shots.map((s, i) => ({ id: s.id, at: +s.at.toFixed(3), end: +(i < shots.length - 1 ? shots[i + 1].at : T.dur).toFixed(3), note: s.note || '' }));
    OP.captions = () => captionList().map((c) => ({ s: +c.s.toFixed(3), e: +c.e.toFixed(3), text: c.words.map((w) => (w.hi ? '*' : '') + w.txt).join(' ') }));
    OP.cues = () => cues.slice().sort((a, b) => a.t - b.t);
    OP.validate = () => {
      const errors = [];
      const capCheck = validateCaptionScript(script);
      if (!capCheck.ok) errors.push(...capCheck.errors);
      for (let t = 0; t < T.dur; t += 0.25) {
        draw(t);
        let idx = shots.length - 1; while (idx > 0 && shots[idx].at > t) idx--;
        const sh = shots[idx];
        if (sh.topic === 'brain') {
          const badOrgan = _audit.organDraws.find((o) => o.type === 'stomach' || o.type === 'esophagus');
          if (badOrgan) errors.push(`${sh.id} at ${t.toFixed(2)}s: "${badOrgan.type}" rendered in brain-topic scene`);
        }
        for (const fz of _audit.faceZones) {
          for (const ob of _audit.overlayBoxes) {
            const hit = ob.x + ob.w > fz.x && ob.x < fz.x + fz.w && ob.y + ob.h > fz.y && ob.y < fz.y + fz.h;
            if (hit) errors.push(`${sh.id} at ${t.toFixed(2)}s: overlay/pill overlaps face exclusion zone`);
          }
        }
      }
      return { ok: errors.length === 0, captionScript: capCheck.mode, errors };
    };
    OP.ready = true;
    // preview mode (not capture): play in real time, ?t=12.3 to hold a frame
    const q = new URLSearchParams(location.search);
    if (!q.has('capture')) {
      if (q.has('t')) draw(+q.get('t'));
      else {
        const audio = new Audio('data/mix.wav'); let t0 = null;
        const btn = document.getElementById('play'); btn.hidden = false;
        btn.onclick = () => { btn.hidden = true; t0 = performance.now(); audio.currentTime = 0; audio.play().catch(() => {}); };
        const loop = (now) => { const t = t0 == null ? 0 : (now - t0) / 1000; draw(t0 == null ? 0 : t); if (t0 != null && t > T.dur) { t0 = null; btn.hidden = false; } requestAnimationFrame(loop); };
        requestAnimationFrame(loop);
      }
    }
  } catch (e) { OP.bootError = String(e && e.stack || e); console.error(e); }
})();
