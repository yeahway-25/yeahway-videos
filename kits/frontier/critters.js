// Critters: flat 2D cartoon animals in the same recipe as the people (thick ink outline, flat fill, one darker shade,
// dot eyes that act), living in the 3D world as camera-facing cut-outs with real shadows.
//
//   drawCritter(g, kind, look, st)   draws into a 1024 x 768 box, side view facing RIGHT, hooves on y 740
//   new Critter(kind, look, { length })   3D cut-out (length = metres nose to tail): .set(st) .face(cam) .at(x,y,z) .tint(col)
//
// kind: 'camel' | 'horse' | 'mule'
// look = { body, shade?, mane, blanket (camel saddle cloth colour, null = none), fringe, saddle (horse: true) }
// st   = { mood: neutral|smug|happy|shock|angry|sad|tired|proud, blink 0..1, talk 0..1 (mouth open), look: [dx, dy],
//          legs: stand|walk|run|sit, phase (gait, radians), rear 0..1 (horse rears up), lean° (whole body tilt), bob (px),
//          load 0..4 (crates stacked on the back), hat: null|'kepi', tongue (bool), sweat, flip (face LEFT) }
import * as THREE from 'three';
import { INK, shadeOf } from './toon.js';

const LW = 9, R2D = Math.PI / 180;
const DEF = {
  camel: { body: '#D9A066', blanket: '#B5372E', fringe: '#F2C230' },
  horse: { body: '#A0623A', mane: '#3A2A22', saddle: false },
  mule: { body: '#9A8F86', mane: '#4A4440', saddle: false },
};

// ---------- shared bits ----------
function legStroke(g, pts, col, w = 26) {
  const path = () => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); };
  g.lineCap = 'round'; g.lineJoin = 'round';
  path(); g.strokeStyle = INK; g.lineWidth = w + LW * 2; g.stroke();
  path(); g.strokeStyle = col; g.lineWidth = w; g.stroke();
}
function hoof(g, x, y, w = 30) { g.fillStyle = INK; g.beginPath(); g.roundRect(x - w / 2, y - 18, w, 20, 6); g.fill(); }
/** leg positions for a gait: returns [kneeDx, footDx, lift] */
function gait(S, i) {
  if (S.legs !== 'walk' && S.legs !== 'run') return [0, 0, 0];
  const amp = S.legs === 'run' ? 1.0 : 0.6, ph = (S.phase || 0) + [0, Math.PI, Math.PI * 0.5, Math.PI * 1.5][i];
  return [Math.sin(ph) * 22 * amp, Math.sin(ph) * 40 * amp, Math.max(0, -Math.cos(ph)) * (S.legs === 'run' ? 60 : 30)];
}
function eyeFace(g, x, y, S, lidCol, big = 1) {
  const m = S.mood, [lx, ly] = S.look || [0, 0];
  g.fillStyle = INK; g.strokeStyle = INK;
  if (m === 'happy' || m === 'laugh') { g.lineWidth = 9; g.beginPath(); g.arc(x, y + 8, 16 * big, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); return; }
  if (m === 'shock') { g.fillStyle = '#FFFFFF'; g.lineWidth = 6; g.beginPath(); g.ellipse(x, y, 22 * big, 26 * big, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(x + lx * 6, y + ly * 6, 7, 0, 7); g.fill(); return; }
  if ((S.blink || 0) > 0.6) { g.lineWidth = 7; g.beginPath(); g.moveTo(x - 12, y + 4); g.quadraticCurveTo(x, y + 10, x + 12, y + 4); g.stroke(); return; }
  g.beginPath(); g.ellipse(x + lx * 6, y + ly * 6, 10 * big, 14 * big, 0, 0, 7); g.fill();
  if (m === 'smug' || m === 'proud' || m === 'tired' || m === 'neutral_camel') {
    g.fillStyle = lidCol; g.fillRect(x - 20, y - 24, 40, 22 + (m === 'tired' ? 6 : 0));
    g.lineWidth = 6; g.beginPath(); g.moveTo(x - 17, y - 2 + (m === 'tired' ? 6 : 0)); g.lineTo(x + 17, y - 2 + (m === 'tired' ? 6 : 0)); g.stroke();
  }
  if (m === 'angry') { g.lineWidth = 9; g.beginPath(); g.moveTo(x - 22, y - 34); g.lineTo(x + 20, y - 18); g.stroke(); }
  if (m === 'sad') { g.lineWidth = 8; g.beginPath(); g.moveTo(x - 20, y - 20); g.lineTo(x + 18, y - 32); g.stroke(); }
  if (m === 'sad' || S.tears) { g.fillStyle = '#8FD3F4'; g.beginPath(); g.ellipse(x - 4, y + 26, 6, 12, 0, 0, 7); g.fill(); }
}
function sweat(g, x, y, k) { if (!k) return; g.globalAlpha = Math.min(1, k); g.fillStyle = '#8FD3F4'; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y - 24); g.quadraticCurveTo(x + 16, y, x, y + 11); g.quadraticCurveTo(x - 16, y, x, y - 24); g.fill(); g.stroke(); g.globalAlpha = 1; }
function kepi(g, x, y, s = 1, col = '#2E3F73') {
  g.save(); g.translate(x, y); g.scale(s, s); g.rotate(-0.12); g.strokeStyle = INK; g.lineWidth = 7; g.lineJoin = 'round';
  g.fillStyle = col; g.beginPath(); g.moveTo(-50, 20); g.lineTo(-46, -40); g.quadraticCurveTo(-44, -52, -28, -50); g.lineTo(40, -32); g.quadraticCurveTo(50, -30, 50, -16); g.lineTo(52, 20); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = INK; g.beginPath(); g.ellipse(18, 22, 50, 12, 0.05, 0, Math.PI); g.fill();
  g.fillStyle = '#E2B33C'; g.beginPath(); g.arc(4, -6, 10, 0, 7); g.fill(); g.lineWidth = 4; g.stroke();
  g.restore();
}
function crates(g, x, y, n) {
  const C = ['#C8935A', '#B9844E', '#D3A26A', '#A8763F'];
  for (let i = 0; i < n; i++) {
    const w = [150, 130, 120, 96][i], h = [70, 66, 62, 56][i], cy = y - [0, 70, 136, 198][i], cx = x + [0, -10, 8, -4][i];
    g.fillStyle = C[i]; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.rect(cx - w / 2, cy - h, w, h); g.fill(); g.stroke();
    g.strokeStyle = shadeOf(C[i], 0.7); g.lineWidth = 4; g.beginPath(); g.moveTo(cx - w / 2 + 8, cy - h + 8); g.lineTo(cx + w / 2 - 8, cy - 8); g.stroke();
  }
  if (n > 0) { g.strokeStyle = '#6E4E36'; g.lineWidth = 7; g.beginPath(); g.moveTo(x - 50, y + 4); g.lineTo(x - 40, y - [70, 136, 198, 254][n - 1]); g.stroke(); g.beginPath(); g.moveTo(x + 50, y + 4); g.lineTo(x + 44, y - [70, 136, 198, 254][n - 1]); g.stroke(); }
}

// ---------- the camel (dromedary: one hump) ----------
function drawCamel(g, L, S) {
  const sit = S.legs === 'sit', by = (sit ? 190 : 0) + (S.bob || 0);
  const col = L.body, sh = L.shade || shadeOf(col, 0.82), far = shadeOf(col, 0.7);
  // far legs (darker, behind)
  const legsAt = (xs, colr, idx0) => xs.forEach((x, k) => {
    const i = idx0 + k, [kd, fd, lift] = gait(S, i), top = 470 + by;
    if (sit) { legStroke(g, [[x, top], [x + 50, 700], [x - 40, 728]], colr, 24); return; }
    const pts = [[x, top], [x + kd * 0.6, 610 - lift * 0.5], [x + fd, 738 - lift]]; legStroke(g, pts, colr, 36); hoof(g, x + fd, 742 - lift, 44);
  });
  legsAt([370, 640], far, 2);
  // tail
  g.strokeStyle = INK; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(250, 400 + by); g.quadraticCurveTo(220, 450 + by, 232, 520 + by); g.stroke();
  g.fillStyle = INK; g.beginPath(); g.ellipse(234, 528 + by, 12, 22, 0.1, 0, 7); g.fill();
  // silhouette: body + hump + neck + head as one shape (ink pass, then fill pass)
  const hx = 820, hy = 196 + by * 0.8 + (sit ? 30 : 0);
  const neck = () => { g.beginPath(); g.moveTo(640, 410 + by); g.bezierCurveTo(720, 400 + by, 720, 300 + by * 0.9, hx - 40, hy + 10); };
  const shapes = (pass) => {
    g.beginPath(); g.ellipse(470, 420 + by, 240, 108, 0, 0, 7); pass(); g.beginPath(); g.ellipse(455, 330 + by, 135, 110, -0.05, 0, 7); pass();
    g.beginPath(); g.ellipse(hx, hy, 84, 50, 0.12, 0, 7); pass(); g.beginPath(); g.ellipse(hx + 64, hy + 18, 44, 34, 0.1, 0, 7); pass();
  };
  neck(); g.strokeStyle = INK; g.lineWidth = 86 + LW * 2; g.lineCap = 'round'; g.stroke();
  g.strokeStyle = INK; g.lineWidth = LW * 2; shapes(() => g.stroke());
  neck(); g.strokeStyle = col; g.lineWidth = 86; g.stroke();
  g.fillStyle = col; shapes(() => g.fill());
  // shade: lower belly + under-neck
  g.save(); g.beginPath(); g.ellipse(470, 420 + by, 240, 108, 0, 0, 7); g.ellipse(455, 330 + by, 135, 110, -0.05, 0, 7); g.clip();
  g.fillStyle = sh; g.beginPath(); g.ellipse(470, 520 + by, 260, 70, 0, 0, 7); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.22)'; g.beginPath(); g.ellipse(420, 270 + by, 70, 26, -0.2, 0, 7); g.fill(); g.restore();
  // saddle blanket over the hump
  if (L.blanket) {
    const bl = new Path2D(); bl.moveTo(330, 330 + by); bl.quadraticCurveTo(455, 190 + by, 590, 340 + by); bl.lineTo(570, 460 + by); bl.quadraticCurveTo(455, 490 + by, 350, 460 + by); bl.closePath();
    g.fillStyle = L.blanket; g.fill(bl); g.save(); g.clip(bl); g.fillStyle = shadeOf(L.blanket, 0.8); g.fillRect(470, 150 + by, 200, 400);
    g.strokeStyle = L.fringe || '#F2C230'; g.lineWidth = 8; g.beginPath(); for (let x = 340; x < 580; x += 24) { g.lineTo(x, 432 + by); g.lineTo(x + 12, 446 + by); } g.stroke(); g.restore();
    g.strokeStyle = INK; g.lineWidth = 6; g.stroke(bl);
    g.fillStyle = L.fringe || '#F2C230'; for (let x = 352; x < 570; x += 22) { g.beginPath(); g.moveTo(x, 470 + by); g.lineTo(x + 6, 494 + by); g.lineTo(x + 12, 470 + by); g.fill(); }
  }
  // near legs
  legsAt([330, 600], col, 0);
  // head details
  g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.ellipse(hx - 42, hy - 40, 16, 26, -0.5, 0, 7); g.fill(); g.stroke();
  g.fillStyle = INK; g.beginPath(); g.ellipse(hx + 96, hy + 6, 6, 9, 0.4, 0, 7); g.fill();
  const m = S.mood, mx = hx + 70, my = hy + 40, tk = S.talk || 0;
  g.strokeStyle = INK; g.lineWidth = 7; g.lineCap = 'round';
  if (m === 'shock' || tk > 0.05) { g.fillStyle = '#3A1A2A'; g.beginPath(); g.ellipse(mx + 8, my + 4, 26, 8 + tk * 16 + (m === 'shock' ? 12 : 0), 0, 0, 7); g.fill(); g.stroke(); }
  else if (m === 'happy' || m === 'proud' || m === 'smug') { g.beginPath(); g.moveTo(mx - 24, my); g.quadraticCurveTo(mx + 6, my + 16, mx + 34, my - 6); g.stroke(); }
  else if (m === 'sad' || m === 'angry') { g.beginPath(); g.moveTo(mx - 20, my + 10); g.quadraticCurveTo(mx + 6, my - 4, mx + 30, my + 8); g.stroke(); }
  else { g.beginPath(); g.moveTo(mx - 20, my + 4); g.quadraticCurveTo(mx + 8, my + 10, mx + 32, my + 2); g.stroke(); }
  if (S.tongue) { g.fillStyle = '#E2697A'; g.beginPath(); g.ellipse(mx + 14, my + 22, 14, 20, 0.3, 0, 7); g.fill(); g.lineWidth = 5; g.stroke(); }
  eyeFace(g, hx + 6, hy - 10, { ...S, mood: m === 'neutral' ? 'neutral_camel' : m }, col);
  sweat(g, hx - 80, hy - 60, S.sweat);
  if (S.load) crates(g, 455, 222 + by, Math.min(4, S.load));
  if (S.hat === 'kepi') kepi(g, hx - 8, hy - 62, 1.05);
}

// ---------- the horse / mule ----------
function drawHorse(g, L, S, mule) {
  const by = (S.bob || 0), col = L.body, sh = L.shade || shadeOf(col, 0.8), far = shadeOf(col, 0.68), mane = L.mane || '#3A2A22';
  g.save();
  if (S.rear) { g.translate(300, 740); g.rotate(-S.rear * 28 * R2D); g.translate(-300, -740); }
  const legsAt = (xs, colr, idx0) => xs.forEach((x, k) => {
    const i = idx0 + k, [kd, fd, lift0] = gait(S, i), top = 450 + by, rear = (S.rear || 0) * (x > 500 ? 1 : 0), lift = lift0 + rear * 60;
    if (S.kick && x < 500) { const K = S.kick, o = k === 0 && idx0 === 2 ? 34 : 0; legStroke(g, [[x, top], [x - 90 * K, top + 40 - 60 * K + (1 - K) * 110], [x - 250 * K, top + 90 - 170 * K + (1 - K) * 190 + o]], colr, 24); hoof(g, x - 256 * K, top + 98 - 170 * K + (1 - K) * 190 + o, 40); return; }
    const pts = [[x, top], [x + kd * 0.6 + rear * 40, 600 - lift * 0.5], [x + fd + rear * 10, 724 - lift]]; legStroke(g, pts, colr, 22); hoof(g, x + fd + rear * 10, 738 - lift, 30);
  });
  legsAt([360, 620], far, 2);
  // tail
  g.strokeStyle = INK; g.lineWidth = 34; g.lineCap = 'round'; g.beginPath(); g.moveTo(272, 380 + by); g.quadraticCurveTo(220, 450 + by, 236, 560 + by); g.stroke();
  g.strokeStyle = mane; g.lineWidth = 18; g.stroke();
  const hx = 770, hy = 230 + by;
  const neck = () => { g.beginPath(); g.moveTo(610, 390 + by); g.quadraticCurveTo(680, 300 + by, hx - 40, hy - 20); };
  const shapes = (pass) => { g.beginPath(); g.ellipse(460, 410 + by, 215, 92, 0, 0, 7); pass(); g.save(); g.translate(hx + 20, hy + 40); g.rotate(0.95); g.beginPath(); g.ellipse(0, 0, 104, 46, 0, 0, 7); pass(); g.restore(); };
  neck(); g.strokeStyle = INK; g.lineWidth = 92 + LW * 2; g.lineCap = 'round'; g.stroke();
  g.lineWidth = LW * 2; shapes(() => g.stroke());
  neck(); g.strokeStyle = col; g.lineWidth = 92; g.stroke();
  g.fillStyle = col; shapes(() => g.fill());
  g.save(); g.beginPath(); g.ellipse(460, 410 + by, 215, 92, 0, 0, 7); g.clip(); g.fillStyle = sh; g.beginPath(); g.ellipse(460, 500 + by, 240, 60, 0, 0, 7); g.fill(); g.restore();
  // muzzle (darker) + nostril
  g.save(); g.translate(hx + 20, hy + 40); g.rotate(0.95); g.fillStyle = L.muzzle || shadeOf(col, 0.72); g.beginPath(); g.ellipse(70, 0, 40, 42, 0, 0, 7); g.fill(); g.restore();
  g.fillStyle = INK; g.beginPath(); g.ellipse(hx + 78, hy + 110, 7, 9, 0.6, 0, 7); g.fill();
  // mane
  g.strokeStyle = mane; g.lineWidth = 26; g.lineCap = 'round'; g.beginPath(); g.moveTo(600, 330 + by); g.quadraticCurveTo(650, 250 + by, hx - 60, hy - 50); g.stroke();
  if (!mule) { g.lineWidth = 16; for (let k = 0; k < 4; k++) { const t = k / 4, x = 600 + (hx - 60 - 600) * t, y = 330 + by + (hy - 50 - 330 - by) * t; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 26, y + 34); g.stroke(); } }
  // ears
  const ear = (dx, len) => { g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.moveTo(hx - 50 + dx, hy - 40); g.quadraticCurveTo(hx - 60 + dx, hy - 40 - len, hx - 34 + dx, hy - 44 - len); g.quadraticCurveTo(hx - 24 + dx, hy - 50, hx - 30 + dx, hy - 30); g.closePath(); g.fill(); g.stroke(); };
  ear(0, mule ? 110 : 54); ear(22, mule ? 100 : 46);
  if (L.saddle) { g.fillStyle = '#7A4A2A'; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.moveTo(380, 330 + by); g.quadraticCurveTo(470, 300 + by, 560, 326 + by); g.lineTo(540, 410 + by); g.lineTo(400, 410 + by); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#B5372E'; g.fillRect(400, 400 + by, 140, 20); }
  if (L.bandana) { g.fillStyle = L.bandana; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.moveTo(612, 268 + by); g.quadraticCurveTo(680, 330 + by, 752, 352 + by); g.lineTo(690, 452 + by); g.quadraticCurveTo(628, 380 + by, 590, 316 + by); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#FFFFFF'; [[640, 320], [680, 350], [676, 396], [712, 370]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y + by, 7, 0, 7); g.fill(); }); }
  legsAt([330, 590], col, 0);
  eyeFace(g, hx - 6, hy + 4, S, col);
  const m = S.mood, mx = hx + 40, my = hy + 134;
  g.strokeStyle = INK; g.lineWidth = 7;
  if (m === 'shock' || (S.talk || 0) > 0.05) { g.fillStyle = '#3A1A2A'; g.beginPath(); g.ellipse(mx, my, 18, 12 + (S.talk || 0) * 10, 0.9, 0, 7); g.fill(); g.stroke(); }
  else if (m === 'angry') { g.lineWidth = 5; g.fillStyle = '#FFFFFF'; g.beginPath(); g.roundRect(mx - 22, my - 8, 40, 16, 5); g.fill(); g.stroke(); }
  else { g.beginPath(); g.moveTo(mx - 20, my - 8); g.quadraticCurveTo(mx, my + 4, mx + 14, my - 14); g.stroke(); }
  if (S.tongue) { g.fillStyle = '#E2697A'; g.beginPath(); g.ellipse(mx + 6, my + 24, 12, 22, 0.5, 0, 7); g.fill(); g.lineWidth = 5; g.stroke(); }
  sweat(g, hx - 90, hy - 40, S.sweat);
  if (S.hat === 'straw') { g.save(); g.translate(hx - 30, hy - 58); g.rotate(-0.12); g.fillStyle = '#F2CE6B'; g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.ellipse(0, 0, 112, 24, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-58, -4); g.quadraticCurveTo(-54, -84, 0, -84); g.quadraticCurveTo(54, -84, 58, -4); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#C23B3B'; g.fillRect(-55, -28, 110, 20); g.restore(); }
  if (S.hat === 'kepi') kepi(g, hx - 40, hy - 50, 0.9);
  g.restore();
}

export function drawCritter(g, kind, look = {}, st = {}) {
  const L = { ...DEF[kind], ...look }, S = { mood: 'neutral', legs: 'stand', phase: 0, ...st };
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  if (S.flip) { g.translate(1024, 0); g.scale(-1, 1); }
  if (S.lean) { g.translate(512, 740); g.rotate(S.lean * R2D); g.translate(-512, -740); }
  if (kind === 'camel') drawCamel(g, L, S); else drawHorse(g, L, S, kind === 'mule');
  g.restore();
}

// ---------- the 3D cut-out ----------
let shadowTex = null;
function blobTex() {
  if (shadowTex) return shadowTex;
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(30,20,40,0.75)'); gr.addColorStop(0.6, 'rgba(30,20,40,0.25)'); gr.addColorStop(1, 'rgba(30,20,40,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); shadowTex = new THREE.CanvasTexture(c); return shadowTex;
}
export class Critter {
  /** length = metres across the 1024 px box (a camel ≈ 3.2, a horse ≈ 2.8); res = canvas scale */
  constructor(kind, look = {}, { length = kind === 'camel' ? 2.8 : 2.6, res = 1, castShadow = true } = {}) {
    this.kind = kind; this.look = look; this.res = res;
    this.canvas = document.createElement('canvas'); this.canvas.width = 1024 * res; this.canvas.height = 768 * res;
    this.g = this.canvas.getContext('2d');
    this.tex = new THREE.CanvasTexture(this.canvas); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 4;
    const Wd = length, Hh = length * 0.75;
    const geo = new THREE.PlaneGeometry(Wd, Hh); geo.translate(0, Hh / 2 - Hh * (28 / 768), 0);   // hooves (y 740) sit on y = 0
    this.mat = new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, alphaTest: 0.04, side: THREE.DoubleSide, toneMapped: false });
    this.mesh = new THREE.Mesh(geo, this.mat); this.mesh.castShadow = castShadow;
    this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.tex, alphaTest: 0.5 });
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(Wd * 0.7, Wd * 0.22), new THREE.MeshBasicMaterial({ map: blobTex(), transparent: true, depthWrite: false, opacity: 0.55 }));
    this.blob.rotation.x = -Math.PI / 2; this.blob.position.y = 0.01;
    this.group = new THREE.Group(); this.pivot = new THREE.Group(); this.pivot.add(this.mesh); this.group.add(this.pivot, this.blob);
    this.key = ''; this.set({});
  }
  set(st = {}) {
    const key = JSON.stringify(st, (k, v) => (typeof v === 'number' ? Math.round(v * 100) / 100 : v));
    if (key === this.key) return this;
    this.key = key; this.st = st;
    const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.canvas.width, this.canvas.height);
    g.scale(this.res, this.res); drawCritter(g, this.kind, this.look, st); this.tex.needsUpdate = true; return this;
  }
  face(cam) { const p = new THREE.Vector3(); this.group.getWorldPosition(p); this.pivot.rotation.y = Math.atan2(cam.position.x - p.x, cam.position.z - p.z) - this.group.rotation.y; return this; }
  tint(col) { this.mat.color.set(col); return this; }
  restyle(patch) { Object.assign(this.look, patch); this.key = ''; return this; }
  at(x, y, z) { this.group.position.set(x, y, z); return this; }
}
