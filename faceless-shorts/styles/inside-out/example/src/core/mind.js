// MindVisualizer: 4 distinct procedural mind & brain modes preserving the flat-vector Inside Out palette.
import { ctx, C, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line, fillAll, bob } from './lib.js';
import { _audit } from './kit.js';

/**
 * Mode A: Head-Hinge Cutaway (Control Room / Internal Mechanism)
 * Top of the head swings open on a hinge (0° -> -65°, easeOutBack), revealing a mini-scene:
 * subScene: 'lever' | 'gears' | 'cabinet'
 */
export function drawHeadHinge(cx, cy, s = 1, openProgress = 1, t = 0, subScene = 'gears') {
  _audit.organDraws.push({ type: 'mind_hinge', subScene });
  const hingeAng = lerp(0, -65 * Math.PI / 180, eob(clamp(openProgress)));
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);

  // Lower head base (skin + face area)
  ell(0, 12, 102, 112, C.skin);
  // Cutaway interior cavity
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, -26, 84, 58, 0, Math.PI, TAU);
  ctx.lineTo(84, -18); ctx.lineTo(-84, -18); ctx.closePath();
  ctx.fillStyle = C.xnavy; ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = C.cyan; ctx.stroke();
  ctx.clip();

  if (subScene === 'gears') {
    const drawGear = (gx, gy, r, teeth, rot, color) => {
      ctx.save(); ctx.translate(gx, gy); ctx.rotate(rot);
      ctx.fillStyle = color;
      for (let i = 0; i < teeth; i++) {
        ctx.save(); ctx.rotate((i / teeth) * TAU);
        rr(-5, -r - 7, 10, 14, 3); ctx.fill();
        ctx.restore();
      }
      circle(0, 0, r, color);
      circle(0, 0, r * 0.38, C.xnavy);
      ctx.restore();
    };
    drawGear(-24, -44, 22, 8, t * 2.4, C.cyan);
    drawGear(20, -34, 18, 7, -t * 2.75 + 0.3, C.yellow);
    drawGear(0, -68, 14, 6, t * 3.1, C.pink);
  } else if (subScene === 'lever') {
    // Tiny control-room stickman pulling a lever
    const pull = Math.sin(t * 4) * 0.45;
    line([[-38, -22], [38, -22]], C.cyan, 4);
    ctx.save(); ctx.translate(18, -24); ctx.rotate(pull);
    line([[0, 0], [0, -34]], C.white, 5);
    circle(0, -36, 7, C.red);
    ctx.restore();
    // Tiny stickman
    circle(-18, -56, 9, C.yellow);
    line([[-18, -47], [-18, -26]], C.yellow, 5);
    line([[-18, -42], [6, -42 + pull * 10]], C.yellow, 4);
    line([[-18, -26], [-28, -22]], C.yellow, 4);
    line([[-18, -26], [-8, -22]], C.yellow, 4);
  } else {
    // Glowing filing cabinet with sliding drawer
    const slide = (Math.sin(t * 3) * 0.5 + 0.5) * 18;
    rr(-30, -76, 60, 56, 6); ctx.fillStyle = C.cyan; ctx.fill();
    rr(-24, -70, 48, 14, 3); ctx.fillStyle = C.xnavy; ctx.fill();
    rr(-24 + slide, -50, 48, 16, 3); ctx.fillStyle = C.yellow; ctx.fill();
  }
  ctx.restore();

  // Hinged top skull/hair cap swinging open at left temple (-96, -26)
  ctx.save();
  ctx.translate(-96, -26);
  ctx.rotate(hingeAng);
  ctx.translate(96, 26);
  ctx.beginPath();
  ctx.moveTo(-104, -6);
  ctx.quadraticCurveTo(-118, -112, -14, -124);
  ctx.quadraticCurveTo(96, -132, 112, -26);
  ctx.quadraticCurveTo(92, -48, 40, -52);
  ctx.quadraticCurveTo(-20, -54, -58, -36);
  ctx.closePath();
  ctx.fillStyle = C.hair; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-60, -98); ctx.quadraticCurveTo(0, -118, 62, -96);
  ctx.strokeStyle = C.hairHi; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.stroke();
  ctx.restore();

  // Simple face below cutaway
  for (const sd of [-1, 1]) { ell(sd * 40, 10, 11, 14, C.ink); circle(sd * 44, 5, 4, C.white); }
  ctx.beginPath(); ctx.moveTo(-22, 66); ctx.quadraticCurveTo(0, 84, 22, 66);
  ctx.strokeStyle = C.mouth; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.stroke();
  ctx.restore();
}

/**
 * Mode B: Neural Circuit / Radar Mode (Focus, Filters, Triggers)
 * Dark-navy canvas with a 15-node brain silhouette graph and animated cyan/yellow signal pulses.
 */
export function drawNeuralCircuit(cx, cy, s = 1, t = 0, opts = {}) {
  const { drawBg = true, highlightNode = -1 } = opts;
  _audit.organDraws.push({ type: 'mind_neural' });
  if (drawBg) fillAll(C.navy);

  const nodes = [
    [-160, -20], [-140, -100], [-70, -145], [20, -150], [110, -125],
    [175, -55], [165, 35], [105, 95], [20, 105], [-75, 90],
    [-145, 50], [-65, -45], [25, -55], [85, -15], [-10, 30],
  ];
  const edges = [
    [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 0],
    [1, 11], [2, 11], [11, 12], [3, 12], [4, 13], [12, 13], [13, 6], [11, 14], [12, 14], [14, 8], [9, 14], [14, 13],
  ];

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);

  // Subtle radar ring
  const radarR = 210 + Math.sin(t * 2.5) * 10;
  ctx.save(); ctx.globalAlpha = 0.12;
  ctx.strokeStyle = C.cyan; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, -15, radarR, 0, TAU); ctx.stroke();
  ctx.restore();

  // Edges + traveling signal pulses
  for (let i = 0; i < edges.length; i++) {
    const [aIdx, bIdx] = edges[i];
    const a = nodes[aIdx], b = nodes[bIdx];
    ctx.strokeStyle = C.cyan; ctx.globalAlpha = 0.3; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();

    // Signal pulse dot traveling along edge
    const u = (t * 0.9 + i * 0.17) % 1;
    const px = lerp(a[0], b[0], u), py = lerp(a[1], b[1], u);
    ctx.globalAlpha = 0.95;
    circle(px, py, 6, i % 3 === 0 ? C.yellow : C.cyan);
  }
  ctx.globalAlpha = 1;

  // Nodes
  for (let i = 0; i < nodes.length; i++) {
    const [nx, ny] = nodes[i];
    const isHi = i === highlightNode || (highlightNode < 0 && i === Math.floor((t * 3) % nodes.length));
    circle(nx, ny, isHi ? 18 : 12, isHi ? C.yellow : C.xnavy);
    ctx.lineWidth = 4; ctx.strokeStyle = isHi ? C.white : C.cyan;
    ctx.beginPath(); ctx.arc(nx, ny, isHi ? 18 : 12, 0, TAU); ctx.stroke();
  }
  ctx.restore();
}

/**
 * Mode C: System UI / Overload Mode (Stress, Choice Overload, "Brain Hang")
 * Clean flat-vector OS interface: 99% stuck spinner, red CPU/temp meter, cascading error popups.
 */
export function drawSystemOverload(cx, cy, s = 1, t = 0, opts = {}) {
  const { drawBg = true, label = '404 / TOO MANY OPTIONS' } = opts;
  _audit.organDraws.push({ type: 'mind_overload' });
  if (drawBg) fillAll(C.navy);

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);

  // Main OS Window
  rr(-360, -280, 720, 560, 24); ctx.fillStyle = C.xnavy; ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = C.cyan; ctx.stroke();
  // Window top bar
  rr(-360, -280, 720, 64, [24, 24, 0, 0]); ctx.fillStyle = C.pants; ctx.fill();
  circle(-316, -248, 12, C.red); circle(-278, -248, 12, C.yellow); circle(-240, -248, 12, C.cyan);

  // Stuck 99% loading spinner
  ctx.save(); ctx.translate(-140, -60);
  ctx.strokeStyle = C.pants; ctx.lineWidth = 18;
  ctx.beginPath(); ctx.arc(0, 0, 84, 0, TAU); ctx.stroke();
  const spin = t * 5;
  ctx.strokeStyle = C.yellow; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(0, 0, 84, spin, spin + Math.PI * 1.45); ctx.stroke();
  ctx.fillStyle = C.white; ctx.font = '900 48px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('99%', 0, 2);
  ctx.restore();

  // Rising CPU / Temp meter hitting red
  rr(120, -170, 72, 230, 18); ctx.fillStyle = C.pants; ctx.fill();
  const fillRatio = 0.78 + 0.16 * Math.abs(Math.sin(t * 6));
  const fillH = 210 * fillRatio;
  rr(130, 50 - fillH, 52, fillH, 12); ctx.fillStyle = C.red; ctx.fill();
  ctx.fillStyle = C.white; ctx.font = '900 28px Inter'; ctx.textAlign = 'center';
  ctx.fillText('CPU', 156, 94);

  // Cascading mini error popups
  for (let i = 0; i < 3; i++) {
    const ox = -180 + i * 70 + Math.sin(t * 20 + i) * 2;
    const oy = 60 + i * 52;
    rr(ox, oy, 380, 110, 14); ctx.fillStyle = C.cardBg; ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = C.red; ctx.stroke();
    rr(ox, oy, 380, 34, [14, 14, 0, 0]); ctx.fillStyle = C.red; ctx.fill();
    ctx.fillStyle = C.ink; ctx.font = '900 22px Inter'; ctx.textAlign = 'left';
    ctx.fillText(label, ox + 16, oy + 72);
    // Animated progress bar
    rr(ox + 16, oy + 86, 348, 10, 5); ctx.fillStyle = C.cardShade; ctx.fill();
    rr(ox + 16, oy + 86, 348 * ((t * 0.7 + i * 0.3) % 1), 10, 5); ctx.fillStyle = C.red; ctx.fill();
  }
  ctx.restore();
}

/**
 * Mode D: Spotlight / Conveyor Filter (Attention, Illusions, Bias)
 * Scrolling conveyor belt of muted gray icons; sweeping translucent spotlight cone turns ONLY
 * the target object bright yellow/cyan as it passes through the beam.
 */
export function drawSpotlightConveyor(cx, cy, s = 1, t = 0, opts = {}) {
  const { drawBg = true, targetIndex = 2 } = opts;
  _audit.organDraws.push({ type: 'mind_conveyor' });
  if (drawBg) fillAll(C.navy);

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);

  // Conveyor belt track
  rr(-440, 110, 880, 56, 28); ctx.fillStyle = C.pants; ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = C.cyan; ctx.stroke();
  for (let rx = -380; rx <= 380; rx += 95) {
    circle(rx, 138, 14, C.cardShade);
  }

  // Sweeping spotlight / scanner beam
  const beamX = Math.sin(t * 1.4) * 220;
  ctx.save();
  ctx.globalAlpha = 0.22;
  ctx.fillStyle = C.cyan;
  ctx.beginPath();
  ctx.moveTo(beamX - 28, -320);
  ctx.lineTo(beamX + 28, -320);
  ctx.lineTo(beamX + 180, 120);
  ctx.lineTo(beamX - 180, 120);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  rr(beamX - 42, -340, 84, 28, 10); ctx.fillStyle = C.cyan; ctx.fill();

  // Scrolling items on conveyor
  const count = 6, spacing = 165, span = count * spacing;
  for (let i = 0; i < count; i++) {
    const rawX = ((i * spacing + t * 140) % span) - span / 2;
    const inBeam = Math.abs(rawX - beamX) < 120;
    const isTarget = i === targetIndex;
    const fill = inBeam && isTarget ? C.yellow : (inBeam ? C.cyan : '#5A6577');
    ctx.save();
    ctx.translate(rawX, 54);
    rr(-42, -52, 84, 84, 18); ctx.fillStyle = fill; ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = inBeam ? C.white : C.ink; ctx.stroke();
    if (isTarget) {
      circle(0, -10, 16, C.ink);
    } else {
      rr(-20, -16, 40, 12, 6); ctx.fillStyle = C.xnavy; ctx.fill();
    }
    ctx.restore();
  }
  ctx.restore();
}

export const MindVisualizer = {
  draw(mode, cx, cy, s = 1, t = 0, opts = {}) {
    if (mode === 'hinge') return drawHeadHinge(cx, cy, s, opts.openProgress ?? 1, t, opts.subScene || 'gears');
    if (mode === 'neural') return drawNeuralCircuit(cx, cy, s, t, opts);
    if (mode === 'overload') return drawSystemOverload(cx, cy, s, t, opts);
    if (mode === 'conveyor') return drawSpotlightConveyor(cx, cy, s, t, opts);
    return drawNeuralCircuit(cx, cy, s, t, opts);
  },
};
