// Sets + 2D animal cut-outs for "Why Did He Paint His Dog Like A Tiger?" (Tall Tale 3D).
//  Card: camera-facing 2D cut-out (like Toon) drawn by a function   ·   dogDraw / monkeyDraw / plushDraw / tigerDraw
//  farm(E): sunny hillside coffee plantation (rows of bushes with red cherries, areca palms, farmhouse with porch,
//           paint bucket, sun rays)   ·   village(E): lane with colourful houses (end gag)
import * as THREE from 'three';
import * as WD from './core/world.js';
import { house } from './core/props.js';
import { INK } from './core/toon.js';

export const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const M = (o) => WD.mat(o);
export const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const box = (w, h, d, m, x = 0, y = 0, z = 0, parent) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; if (parent) parent.add(b); return b; };
const cyl = (r1, r2, h, m, x, y, z, parent, seg = 14) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m); c.position.set(x, y, z); c.castShadow = c.receiveShadow = true; if (parent) parent.add(c); return c; };
const R2D = Math.PI / 180;
const mixc = (a, b, k) => { const A = new THREE.Color(a), B = new THREE.Color(b); return '#' + A.lerp(B, k).getHexString(); };

// ── blob shadow ──
let BLOB = null;
const blobTex = () => BLOB || (BLOB = WD.canvasTex('cblob', 128, 64, (g) => { const r = g.createRadialGradient(64, 32, 2, 64, 32, 60); r.addColorStop(0, 'rgba(0,0,0,0.5)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 64); }));

/** camera-facing 2D cut-out. draw(g, st) paints into a cw x ch box with the feet at (cw/2, ch - foot). size = metres tall of the box */
export class Card {
  constructor(draw, { cw = 1024, ch = 1024, size = 1.2, foot = 40, res = 1, shadow = true } = {}) {
    this.draw = draw; this.res = res; this.cw = cw; this.ch = ch;
    this.canvas = document.createElement('canvas'); this.canvas.width = cw * res; this.canvas.height = ch * res; this.g = this.canvas.getContext('2d');
    this.tex = new THREE.CanvasTexture(this.canvas); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 4;
    const Hm = size, Wm = size * cw / ch; const geo = new THREE.PlaneGeometry(Wm, Hm); geo.translate(0, Hm / 2 - Hm * foot / ch, 0);
    this.mat = new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, alphaTest: 0.04, side: THREE.DoubleSide, toneMapped: false });
    this.mesh = new THREE.Mesh(geo, this.mat); this.mesh.castShadow = shadow;
    this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.tex, alphaTest: 0.5 });
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(Wm * 0.7, Wm * 0.22), new THREE.MeshBasicMaterial({ map: blobTex(), transparent: true, depthWrite: false, opacity: 0.6 }));
    this.blob.rotation.x = -Math.PI / 2; this.blob.position.y = 0.01;
    this.group = new THREE.Group(); this.pivot = new THREE.Group(); this.pivot.add(this.mesh); this.group.add(this.pivot, this.blob); this.key = ''; this.set({});
  }
  set(st = {}) {
    const key = JSON.stringify(st, (k, v) => (typeof v === 'number' ? Math.round(v * 100) / 100 : v)); if (key === this.key) return this;
    this.key = key; this.st = st; const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.canvas.width, this.canvas.height); g.scale(this.res, this.res);
    g.lineJoin = 'round'; g.lineCap = 'round'; this.draw(g, st, this.cw, this.ch); this.tex.needsUpdate = true; return this;
  }
  face(cam) { const p = new THREE.Vector3(); this.group.getWorldPosition(p); this.pivot.rotation.y = Math.atan2(cam.position.x - p.x, cam.position.z - p.z) - this.group.rotation.y; return this; }
  at(x, y, z) { this.group.position.set(x, y, z); return this; }
}

// ── shared face bits ──
function eyes(g, pts, r, st, lid = 0) {
  const [lx, ly] = st.look || [0, 0];
  pts.forEach(([x, y], i) => {
    g.fillStyle = '#FFFFFF'; g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.ellipse(x, y, r, r * 1.15, 0, 0, 7); g.fill(); g.stroke();
    if (st.blink) { g.fillStyle = st.fur || '#E9A23B'; g.beginPath(); g.ellipse(x, y, r + 4, r * 1.15 + 4, 0, 0, 7); g.fill(); g.lineWidth = 9; g.beginPath(); g.moveTo(x - r, y); g.quadraticCurveTo(x, y + r * 0.5, x + r, y); g.stroke(); return; }
    const pr = st.mood === 'shock' || st.mood === 'scream' ? r * 0.32 : r * 0.5;
    g.fillStyle = INK; g.beginPath(); g.arc(x + lx * r * 0.42, y + ly * r * 0.42, pr, 0, 7); g.fill();
    g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(x + lx * r * 0.42 - pr * 0.35, y + ly * r * 0.42 - pr * 0.4, pr * 0.32, 0, 7); g.fill();
    const L = lid || (st.mood === 'smug' || st.mood === 'sly' || st.mood === 'bored' ? 0.45 : 0);
    if (L) { g.save(); g.beginPath(); g.ellipse(x, y, r, r * 1.15, 0, 0, 7); g.clip(); g.fillStyle = st.lidCol || st.fur || '#E9A23B'; g.fillRect(x - r - 5, y - r * 1.2 - 5, 2 * r + 10, r * 2.3 * L + 5); g.restore(); g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.moveTo(x - r, y - r * 1.15 + r * 2.3 * L); g.lineTo(x + r, y - r * 1.15 + r * 2.3 * L); g.stroke(); }
  });
}
function brows(g, pts, mood, w = 40) {
  g.strokeStyle = INK; g.lineWidth = 11;
  pts.forEach(([x, y], i) => { const s = i ? 1 : -1; let a = 0, dy = 0;
    if (mood === 'angry' || mood === 'roar' || mood === 'proud') a = s * -0.35; else if (mood === 'worried' || mood === 'sad' || mood === 'scream') a = s * 0.35; else if (mood === 'shock') dy = -14; else if (mood === 'smug' || mood === 'sly') a = i ? -0.25 : 0.1;
    g.save(); g.translate(x, y + dy); g.rotate(a); g.beginPath(); g.moveTo(-w / 2, 0); g.lineTo(w / 2, 0); g.stroke(); g.restore(); });
}

// ── DOG (3/4 view facing the viewer's right). st: { mood, stripes 0..1, pose: 'sit'|'stand'|'walk'|'roar', phase, wag, tongue, look, blink, sweat, wet: 0..1 (paint drip highlight), hero } ──
const STRIPES = (() => { const a = []; for (let i = 0; i < 34; i++) a.push(i); return a; })();
export function dogDraw(g, st, cw, ch) {
  if (st.half) { dogDraw0(g, { ...st, stripes: 0 }, cw, ch); g.save(); g.beginPath(); g.rect(0, 0, cw * st.half, ch); g.clip(); dogDraw0(g, { ...st, stripes: 1, wet: 1 }, cw, ch); g.restore(); return; }
  dogDraw0(g, st, cw, ch);
}
function dogDraw0(g, st, cw, ch) {
  const fur = st.fur || '#F2BF5E', furD = st.furD || '#C98A3E', belly = '#FFF6E2', ink = INK, k = st.stripes || 0, pose = st.pose || 'sit', ph = st.phase || 0;
  const S = st.scale || 1; g.translate(cw / 2, ch - 40); g.scale(S, S); g.translate(-cw / 2, -(ch - 40));
  const fy = ch - 40, cx = cw / 2; g.lineWidth = 10; g.strokeStyle = ink;
  const sit = pose === 'sit';
  const bodyC = sit ? [cx - 40, fy - 270] : [cx - 60, fy - 300], bodyR = sit ? [190, 230] : [270, 150];
  const head = sit ? [cx + 90, fy - 560] : [cx + 230, fy - 470], HR = 170;
  // stripe clip helper: draws `n` of the black tiger stripes inside the current path
  const stripesIn = (seed, x0, y0, w, h, dir = 0) => { const n = Math.round(k * 9); if (!n) return; g.save(); g.clip(); g.strokeStyle = '#1B1626'; g.lineCap = 'round';
    for (let i = 0; i < n; i++) { const t = (i + 0.5) / 9, x = x0 + t * w, wv = (rnd(seed + i) - 0.5) * 30; g.lineWidth = 20 + rnd(seed * 3 + i) * 16; g.beginPath();
      if (dir) { const y = y0 + t * h; g.moveTo(x0 - 20, y + wv); g.quadraticCurveTo(x0 + w * 0.45, y - 26 + wv, x0 + w * (0.55 + rnd(i + seed) * 0.35), y + 14); }
      else { g.moveTo(x + wv, y0 - 20); g.quadraticCurveTo(x - 24 + wv, y0 + h * 0.45, x + 10, y0 + h * (0.55 + rnd(i + seed * 7) * 0.35)); } g.stroke(); } g.restore(); };
  // tail
  const wag = st.wag ?? Math.sin(ph * 2) * 0.5; g.save(); g.translate(bodyC[0] - bodyR[0] * 0.8, bodyC[1] + (sit ? 120 : -40)); g.rotate(-0.9 + wag * 0.6);
  g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-90, -60, -120, -200); g.lineWidth = 64; g.strokeStyle = ink; g.stroke(); g.lineWidth = 46; g.strokeStyle = fur; g.stroke();
  if (k > 0.3) { g.lineWidth = 46; g.strokeStyle = '#1B1626'; g.setLineDash([22, 30]); g.beginPath(); g.moveTo(-20, -15); g.quadraticCurveTo(-90, -60, -120, -200); g.stroke(); g.setLineDash([]); }
  g.restore();
  // legs
  const leg = (x, y, len, a, front) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = front ? fur : furD; g.strokeStyle = ink; g.lineWidth = 10; g.beginPath(); g.roundRect(-34, -10, 68, len, 30); g.fill(); g.stroke();
    if (k > 0.2) { g.save(); g.beginPath(); g.roundRect(-34, -10, 68, len, 30); g.clip(); g.strokeStyle = '#1B1626'; g.lineWidth = 18; for (let i = 0; i < Math.round(k * 3); i++) { g.beginPath(); g.moveTo(-40, 30 + i * 55); g.lineTo(40, 18 + i * 55); g.stroke(); } g.restore(); }
    g.fillStyle = belly; g.beginPath(); g.ellipse(6, len - 4, 44, 24, 0, 0, 7); g.fill(); g.stroke(); g.restore(); };
  if (sit) { leg(bodyC[0] - 120, fy - 110, 100, 1.4, false); leg(cx + 40, fy - 330, 290, 0.08, false); }
  else { const s = pose === 'walk' ? Math.sin(ph) * 0.45 : 0; leg(bodyC[0] - 170, bodyC[1] + 60, 200, s, false); leg(bodyC[0] + 150, bodyC[1] + 60, 200, -s, false); }
  // body
  g.beginPath(); g.ellipse(bodyC[0], bodyC[1], bodyR[0], bodyR[1], sit ? -0.25 : 0, 0, 7); g.fillStyle = fur; g.fill(); g.lineWidth = 10; g.strokeStyle = ink; g.stroke();
  g.beginPath(); g.ellipse(bodyC[0], bodyC[1], bodyR[0], bodyR[1], sit ? -0.25 : 0, 0, 7); stripesIn(11, bodyC[0] - bodyR[0], bodyC[1] - bodyR[1], bodyR[0] * 2, bodyR[1] * 2, sit ? 1 : 0);
  g.fillStyle = belly; g.beginPath(); g.ellipse(sit ? bodyC[0] + 110 : bodyC[0] + 40, bodyC[1] + (sit ? 30 : 80), sit ? 80 : 180, sit ? 170 : 60, sit ? -0.2 : 0, 0, 7); g.fill();
  if (sit) { leg(bodyC[0] - 40, fy - 130, 100, 1.45, true); leg(cx + 110, fy - 330, 300, -0.06, true); }
  else { const s = pose === 'walk' ? -Math.sin(ph) * 0.45 : 0; leg(bodyC[0] - 120, bodyC[1] + 70, 210, s, true); leg(bodyC[0] + 200, bodyC[1] + 70, 210, -s, true); }
  // head
  const [hx, hy] = head; const bob = st.bob || 0; g.save(); g.translate(0, bob);
  // ears (behind)
  const ear = (sx) => { g.save(); g.translate(hx + sx * 120, hy - 70); g.rotate(sx * (st.mood === 'roar' ? -0.5 : 0.35)); g.fillStyle = furD; g.beginPath(); g.ellipse(0, 70, 60, 120, 0, 0, 7); g.fill(); g.stroke(); g.restore(); };
  ear(-1); ear(1);
  g.beginPath(); g.ellipse(hx, hy, HR, HR * 0.92, 0, 0, 7); g.fillStyle = fur; g.fill(); g.stroke();
  // forehead stripes
  if (k > 0) { g.beginPath(); g.ellipse(hx, hy, HR, HR * 0.92, 0, 0, 7); g.save(); g.clip(); g.strokeStyle = '#1B1626'; g.lineCap = 'round'; const n = Math.round(k * 7);
    const P = [[0, -150, 0, -85, 24], [-50, -145, -38, -90, 18], [50, -145, 38, -90, 18], [-170, -20, -110, -10, 22], [170, -20, 110, -10, 22], [-165, 40, -115, 30, 18], [165, 40, 115, 30, 18]];
    P.slice(0, n).forEach(([a, b, c, d, w]) => { g.lineWidth = w; g.beginPath(); g.moveTo(hx + a, hy + b); g.lineTo(hx + c, hy + d); g.stroke(); }); g.restore(); }
  // muzzle
  g.fillStyle = belly; g.beginPath(); g.ellipse(hx + 10, hy + 70, 105, 78, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = ink; g.beginPath(); g.ellipse(hx + 10, hy + 30, 34, 24, 0, 0, 7); g.fill(); g.fillStyle = '#FFFFFF'; g.beginPath(); g.ellipse(hx, hy + 22, 10, 6, 0, 0, 7); g.fill();
  // mouth
  const m = st.mood || 'neutral'; g.strokeStyle = ink; g.lineWidth = 9;
  if (m === 'roar' || m === 'scream') { g.fillStyle = '#6A1E2A'; g.beginPath(); g.ellipse(hx + 10, hy + 108, 58, 42 + (st.open || 0) * 10, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#FFFFFF'; [-34, 54].forEach((x) => { g.beginPath(); g.moveTo(hx + x, hy + 75); g.lineTo(hx + x + 10, hy + 100); g.lineTo(hx + x + 20, hy + 75); g.fill(); }); g.fillStyle = '#F26A84'; g.beginPath(); g.ellipse(hx + 10, hy + 132, 30, 14, 0, 0, 7); g.fill(); }
  else { g.beginPath(); g.moveTo(hx + 10, hy + 54); g.lineTo(hx + 10, hy + 78); g.stroke();
    if (m === 'worried' || m === 'sad') { g.beginPath(); g.moveTo(hx - 40, hy + 108); g.quadraticCurveTo(hx + 10, hy + 74, hx + 60, hy + 108); g.stroke(); }
    else { g.beginPath(); g.moveTo(hx - 50, hy + 80); g.quadraticCurveTo(hx - 20, hy + 112, hx + 10, hy + 78); g.quadraticCurveTo(hx + 40, hy + 112, hx + 70, hy + 80); g.stroke();
      if (st.tongue) { g.fillStyle = '#F26A84'; g.beginPath(); g.moveTo(hx - 8, hy + 96); g.quadraticCurveTo(hx - 10, hy + 170, hx + 22, hy + 170); g.quadraticCurveTo(hx + 44, hy + 160, hx + 34, hy + 96); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(hx + 14, hy + 110); g.lineTo(hx + 14, hy + 150); g.stroke(); } } }
  eyes(g, [[hx - 62, hy - 30], [hx + 72, hy - 30]], 38, { ...st, fur });
  brows(g, [[hx - 62, hy - 92], [hx + 72, hy - 92]], m, 50);
  if (st.sweat) { g.fillStyle = '#7CC4FF'; g.strokeStyle = ink; g.lineWidth = 6; g.beginPath(); g.moveTo(hx + 165, hy - 120); g.quadraticCurveTo(hx + 190, hy - 70, hx + 165, hy - 60); g.quadraticCurveTo(hx + 140, hy - 70, hx + 165, hy - 120); g.fill(); g.stroke(); }
  if (st.blush) { g.fillStyle = 'rgba(255,110,140,0.5)'; [[-110, 40], [125, 40]].forEach(([a, b]) => { g.beginPath(); g.ellipse(hx + a, hy + b, 30, 16, 0, 0, 7); g.fill(); }); }
  // collar
  g.restore(); g.fillStyle = '#E8243C'; g.strokeStyle = ink; g.lineWidth = 9; g.beginPath(); g.roundRect(hx - 120, hy + 150 + (sit ? 0 : -10), 220, 38, 18); g.fill(); g.stroke(); g.fillStyle = '#FFD23E'; g.beginPath(); g.arc(hx - 10, hy + 205, 22, 0, 7); g.fill(); g.stroke();
  if (st.wet) { g.fillStyle = 'rgba(255,255,255,0.55)'; for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(bodyC[0] - 100 + i * 45, bodyC[1] - 80 + i * 30, 8, 18, 0.4, 0, 7); g.fill(); } }
}

// ── MONKEY (sitting / running / clinging). st: { mood: grin|chew|scream|bored|shock|smug, pose: sit|run|hang, phase, hold: 'lunch'|'hat'|'banana'|'cherry'|null, hatOn, look, blink, tint } ──
export function monkeyDraw(g, st, cw, ch) {
  const fur = st.tint || '#9A6B4B', furD = mixc(fur, '#3A2418', 0.35), face = '#F5BCA0', ink = INK, ph = st.phase || 0, pose = st.pose || 'sit';
  const cx = cw / 2, fy = ch - 30; g.strokeStyle = ink; g.lineWidth = 9; const run = pose === 'run';
  const fluff = st.mood === 'scream' ? 1 : 0;
  // tail
  g.save(); g.lineWidth = 34; g.strokeStyle = ink; g.beginPath(); g.moveTo(cx - 70, fy - 90); g.bezierCurveTo(cx - 260, fy - 60 + Math.sin(ph * 2) * 30, cx - 260, fy - 330, cx - 170 + Math.sin(ph) * 20, fy - 360); g.stroke(); g.lineWidth = 20; g.strokeStyle = fur; g.stroke(); g.restore();
  // legs
  const limb = (x, y, a, len, w = 40) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = fur; g.beginPath(); g.roundRect(-w / 2, -6, w, len, w / 2); g.fill(); g.stroke(); g.fillStyle = face; g.beginPath(); g.ellipse(0, len, w * 0.7, w * 0.45, 0, 0, 7); g.fill(); g.stroke(); g.restore(); };
  const s = run ? Math.sin(ph) * 0.9 : 0;
  if (pose === 'sit') { limb(cx - 70, fy - 120, -1.2, 120, 46); limb(cx + 70, fy - 120, 1.2, 120, 46); }
  else { limb(cx - 50, fy - 170, s, 160, 44); limb(cx + 50, fy - 170, -s, 160, 44); }
  // body
  const by = run ? fy - 270 : fy - 210; g.fillStyle = fur; g.beginPath(); g.ellipse(cx, by, 120 + fluff * 14, 140 + fluff * 10, run ? 0.35 : 0, 0, 7); g.fill(); g.stroke();
  if (fluff) { g.save(); g.lineWidth = 8; for (let i = 0; i < 14; i++) { const a = -Math.PI + i / 13 * Math.PI, r = 150; g.beginPath(); g.moveTo(cx + Math.cos(a) * r * 0.85, by + Math.sin(a) * r * 0.9); g.lineTo(cx + Math.cos(a) * (r + 36), by + Math.sin(a) * (r + 30)); g.stroke(); } g.restore(); }
  g.fillStyle = mixc(face, fur, 0.25); g.beginPath(); g.ellipse(cx, by + 30, 70, 90, 0, 0, 7); g.fill();
  // arms
  const hold = st.hold, hy = by - 40, up = st.mood === 'scream' || st.mood === 'shock';
  const armA = up ? 2.7 : hold ? 2.1 : run ? 0.8 + s : 0.5;
  limb(cx - 100, hy, armA, 170, 38); limb(cx + 100, hy, -armA, 170, 38);
  // head
  const hx = cx + (run ? 40 : 0), hyy = by - 210, HR = 120;
  [-1, 1].forEach((k) => { g.fillStyle = face; g.beginPath(); g.ellipse(hx + k * 128, hyy + 10, 46, 52, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#E79A84'; g.beginPath(); g.ellipse(hx + k * 128, hyy + 12, 22, 28, 0, 0, 7); g.fill(); });
  g.fillStyle = fur; g.beginPath(); g.ellipse(hx, hyy, HR, HR * 0.95, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = face; g.beginPath(); g.moveTo(hx - 92, hyy - 10); g.bezierCurveTo(hx - 92, hyy - 100, hx - 10, hyy - 90, hx, hyy - 50); g.bezierCurveTo(hx + 10, hyy - 90, hx + 92, hyy - 100, hx + 92, hyy - 10); g.bezierCurveTo(hx + 100, hyy + 100, hx - 100, hyy + 100, hx - 92, hyy - 10); g.fill(); g.stroke();
  const m = st.mood || 'grin';
  eyes(g, [[hx - 38, hyy - 22], [hx + 38, hyy - 22]], 26, { ...st, mood: m === 'chew' ? 'smug' : m, fur: face, lidCol: face });
  brows(g, [[hx - 38, hyy - 66], [hx + 38, hyy - 66]], m === 'grin' ? 'sly' : m, 34);
  g.fillStyle = ink; [-12, 12].forEach((d) => { g.beginPath(); g.ellipse(hx + d, hyy + 20, 5, 7, 0, 0, 7); g.fill(); });
  if (m === 'scream' || m === 'shock') { g.fillStyle = '#5A1622'; g.beginPath(); g.ellipse(hx, hyy + 62, 34, m === 'scream' ? 34 : 18, 0, 0, 7); g.fill(); g.stroke(); if (m === 'scream') { g.fillStyle = '#FFFFFF'; g.fillRect(hx - 24, hyy + 32, 48, 10); } }
  else if (m === 'chew') { g.fillStyle = mixc(face, '#E79A84', 0.4); [-1, 1].forEach((k) => { g.beginPath(); g.ellipse(hx + k * 62, hyy + 50, 34, 28 + Math.abs(Math.sin(ph * 6)) * 6, 0, 0, 7); g.fill(); g.stroke(); }); g.beginPath(); g.moveTo(hx - 20, hyy + 58); g.quadraticCurveTo(hx, hyy + 62 + Math.sin(ph * 6) * 6, hx + 20, hyy + 58); g.stroke(); }
  else { g.fillStyle = '#FFFFFF'; g.beginPath(); g.moveTo(hx - 44, hyy + 44); g.quadraticCurveTo(hx, hyy + 96, hx + 44, hyy + 44); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(hx - 30, hyy + 52); g.lineTo(hx + 30, hyy + 52); g.lineWidth = 4; g.stroke(); g.lineWidth = 9; }
  if (st.hatOn) strawHat(g, hx + 6, hyy - 96, 1.15, -0.12);
  // held item between the hands (in front of the chest)
  const ix = cx + (up ? 0 : 0), iy = up ? hyy - 150 : by + 10;
  if (hold === 'lunch') { g.save(); g.translate(ix, iy); g.rotate(-0.08); g.fillStyle = '#E8243C'; g.beginPath(); g.roundRect(-80, -40, 160, 90, 14); g.fill(); g.stroke(); g.fillStyle = '#FFD23E'; g.fillRect(-80, -8, 160, 14); g.strokeRect(-80, -8, 160, 14); g.fillStyle = '#FFFFFF'; g.beginPath(); g.ellipse(-30, -48, 26, 16, 0, 0, 7); g.ellipse(20, -52, 24, 14, 0, 0, 7); g.fill(); g.restore(); }
  if (hold === 'banana') { g.save(); g.translate(ix + 20, iy - 30); g.rotate(-0.4); g.fillStyle = '#FFD21E'; g.beginPath(); g.moveTo(-70, -20); g.quadraticCurveTo(0, 60, 80, -30); g.quadraticCurveTo(0, 30, -70, -20); g.fill(); g.stroke(); g.restore(); }
  if (hold === 'cherry') { g.fillStyle = '#E0243C'; [[-26, -10], [10, -20], [30, 10], [-6, 16]].forEach(([a, b]) => { g.beginPath(); g.arc(ix + a, iy + b, 22, 0, 7); g.fill(); g.stroke(); }); }
  if (hold === 'hat') strawHat(g, ix, iy - 10, 1.1, 0.25);
  // sweat drops
  if (st.sweat) { g.fillStyle = '#7CC4FF'; g.lineWidth = 6; [[hx + 130, hyy - 90], [hx - 140, hyy - 70]].forEach(([a, b]) => { g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(a + 20, b + 40, a, b + 48); g.quadraticCurveTo(a - 20, b + 40, a, b); g.fill(); g.stroke(); }); }
}
export function strawHat(g, x, y, s = 1, rot = 0) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.strokeStyle = INK; g.lineWidth = 8; g.fillStyle = '#F2CE6E'; g.beginPath(); g.ellipse(0, 20, 130, 34, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-70, 20); g.quadraticCurveTo(-70, -70, 0, -72); g.quadraticCurveTo(70, -70, 70, 20); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#E8243C'; g.fillRect(-70, -6, 140, 22); g.strokeRect(-70, -6, 140, 22); g.restore(); }

// ── PLUSH TIGER (stuffed toy). st: { fade 0..1, mood, look } ──
export function plushDraw(g, st, cw, ch) {
  const f = st.fade || 0, fur = mixc('#FF7A12', '#F7D9CF', f), str = mixc('#1B1626', '#C9B8B4', f * 0.9), bel = mixc('#FFF3D8', '#FFFFFF', f), ink = mixc(INK, '#8E7F86', f * 0.5);
  const cx = cw / 2, fy = ch - 40; g.strokeStyle = ink; g.lineWidth = 11;
  // body sitting
  g.fillStyle = fur; g.beginPath(); g.ellipse(cx, fy - 220, 230, 210, 0, 0, 7); g.fill(); g.stroke();
  g.save(); g.beginPath(); g.ellipse(cx, fy - 220, 230, 210, 0, 0, 7); g.clip(); g.strokeStyle = str; g.lineWidth = 30; for (let i = 0; i < 6; i++) { const x = cx - 200 + i * 80; g.beginPath(); g.moveTo(x, fy - 440); g.quadraticCurveTo(x - 30, fy - 330, x + 6, fy - 250); g.stroke(); } g.restore();
  g.fillStyle = bel; g.beginPath(); g.ellipse(cx, fy - 170, 120, 130, 0, 0, 7); g.fill(); g.stroke();
  [-1, 1].forEach((k) => { g.fillStyle = fur; g.beginPath(); g.ellipse(cx + k * 130, fy - 40, 90, 54, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = bel; [-30, 0, 30].forEach((d) => { g.beginPath(); g.arc(cx + k * 130 + d, fy - 20, 14, 0, 7); g.fill(); }); });
  // head
  const hx = cx, hy = fy - 560, R = 230;
  [-1, 1].forEach((k) => { g.fillStyle = fur; g.beginPath(); g.arc(hx + k * 170, hy - 160, 70, 0, 7); g.fill(); g.stroke(); g.fillStyle = bel; g.beginPath(); g.arc(hx + k * 170, hy - 160, 36, 0, 7); g.fill(); });
  g.fillStyle = fur; g.beginPath(); g.ellipse(hx, hy, R, R * 0.88, 0, 0, 7); g.fill(); g.stroke();
  g.save(); g.beginPath(); g.ellipse(hx, hy, R, R * 0.88, 0, 0, 7); g.clip(); g.strokeStyle = str; g.lineWidth = 26; [[0, -200, 0, -130], [-60, -195, -50, -140], [60, -195, 50, -140], [-235, -30, -150, -20], [235, -30, 150, -20], [-230, 40, -160, 40], [230, 40, 160, 40]].forEach(([a, b, c, d]) => { g.beginPath(); g.moveTo(hx + a, hy + b); g.lineTo(hx + c, hy + d); g.stroke(); }); g.restore();
  g.fillStyle = bel; g.beginPath(); g.ellipse(hx, hy + 80, 130, 90, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = mixc('#F26A84', '#F7D9CF', f); g.beginPath(); g.moveTo(hx - 34, hy + 30); g.lineTo(hx + 34, hy + 30); g.lineTo(hx, hy + 62); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(hx, hy + 62); g.lineTo(hx, hy + 90); g.moveTo(hx - 50, hy + 100); g.quadraticCurveTo(hx - 25, hy + 125, hx, hy + 90); g.quadraticCurveTo(hx + 25, hy + 125, hx + 50, hy + 100); g.stroke();
  // button eyes (+ stitches)
  [-80, 80].forEach((d) => { g.fillStyle = ink; g.beginPath(); g.arc(hx + d, hy - 40, 34, 0, 7); g.fill(); g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(hx + d - 10, hy - 52, 10, 0, 7); g.fill(); });
  g.strokeStyle = mixc('#FFFFFF', ink, 0.3); g.lineWidth = 5; g.setLineDash([12, 10]); g.beginPath(); g.moveTo(hx, hy - 200); g.lineTo(hx, hy - 120); g.stroke(); g.setLineDash([]);
}

// ── SUN RAYS plane ──
export function rays(size = 7, col = 'rgba(255,240,150,0.95)') { const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, map: WD.canvasTex('rays', 512, 512, (g) => { g.translate(256, 256); for (let i = 0; i < 16; i++) { g.rotate(Math.PI / 8); const q = g.createRadialGradient(0, 0, 20, 0, 0, 250); q.addColorStop(0, col); q.addColorStop(1, 'rgba(255,225,74,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(0, 0); g.lineTo(250, -34); g.lineTo(250, 34); g.fill(); } }) })); return m; }

// ── plants ──
let BUSH = null;
function coffeeRow(n, len, seed) {   // a row of round coffee bushes with red cherries, along x, length len
  const g = new THREE.Group(); const lm = [M({ color: '#2E8F3A', roughness: 0.8 }), M({ color: '#3AA046', roughness: 0.8 }), M({ color: '#257A31', roughness: 0.8 })];
  const geo = new THREE.IcosahedronGeometry(0.62, 1); const cher = new THREE.InstancedMesh(new THREE.SphereGeometry(0.06, 8, 6), M({ color: '#E0243C', roughness: 0.35 }), n * 14), m4 = new THREE.Matrix4(); let c = 0;
  for (let i = 0; i < n; i++) { const x = -len / 2 + (i + 0.5) * len / n + (rnd(seed + i) - 0.5) * 0.3, s = 0.85 + rnd(seed * 3 + i) * 0.35; const b = new THREE.Mesh(geo, lm[i % 3]); b.scale.set(s, s * 1.25, s); b.position.set(x, 0.62 * s * 1.15, 0); b.castShadow = b.receiveShadow = true; g.add(b);
    for (let k = 0; k < 14; k++) { const a = rnd(i * 31 + k) * 6.283, y = 0.25 + rnd(i * 17 + k) * 1.1; m4.makeTranslation(x + Math.cos(a) * 0.6 * s, y * s, Math.sin(a) * 0.6 * s); cher.setMatrixAt(c++, m4); } }
  cher.castShadow = true; g.add(cher); return g;
}
export function palm(h = 6, seed = 1) {   // areca palm: thin ringed trunk + a crown of fronds
  const g = new THREE.Group(); const tex = WD.canvasTex('areca', 64, 256, (c) => { c.fillStyle = '#B9A88A'; c.fillRect(0, 0, 64, 256); for (let y = 0; y < 256; y += 14) { c.fillStyle = '#8E7C60'; c.fillRect(0, y, 64, 4); } }, [1, h / 2]);
  const t = cyl(0.11, 0.15, h, M({ map: tex }), 0, h / 2, 0, g, 10); t.rotation.z = (rnd(seed) - 0.5) * 0.06;
  const fm = M({ color: '#2F9A3A', side: THREE.DoubleSide, roughness: 0.7 }), fm2 = M({ color: '#4AB54A', side: THREE.DoubleSide, roughness: 0.7 });
  for (let i = 0; i < 9; i++) { const f = new THREE.Group(); const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(0.35, 1.2, 0.05, 2.6); sh.quadraticCurveTo(-0.3, 1.2, 0, 0); const m = new THREE.Mesh(new THREE.ShapeGeometry(sh, 6), i % 2 ? fm : fm2); m.castShadow = true; m.rotation.x = -1.05 + rnd(seed * 7 + i) * 0.5; f.add(m); f.rotation.y = i / 9 * 6.283; f.position.y = h; g.add(f); }
  const nuts = M({ color: '#FF8A1C', roughness: 0.5 }); for (let i = 0; i < 6; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), nuts); s.position.set(Math.cos(i) * 0.18, h - 0.4 - (i % 2) * 0.12, Math.sin(i) * 0.18); g.add(s); }
  g.top = h; return g;
}

// ── 1 · FARM (hillside coffee plantation + farmhouse) ──
export function farm(E) {
  const S = WD.meadow(E, { fenceOn: false, treesOn: false }), { scene } = S;
  S.sun.key.position.set(6, 10, 7); S.sun.key.target.position.set(0, 0.5, -1); S.sun.key.intensity = 2.9; Object.assign(S.sun.key.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9 }); S.sun.key.shadow.camera.updateProjectionMatrix();
  // terraced hill behind: green steps with rows of bushes
  const hill = new THREE.Group(); scene.add(hill);
  for (let r = 0; r < 6; r++) { const z = -5 - r * 2.2, y = r * 0.9; box(40, 1.0 + y, 2.2, M({ map: WD.T.grass('#5FB44A', [10, 1]) }), 0, (1.0 + y) / 2 - 0.5, z, hill); const row = coffeeRow(14 - r, 22, r * 13); row.position.set(0, y + 0.05, z + 0.3); hill.add(row); }
  // two near rows framing the yard
  const nearL = coffeeRow(4, 5, 99); nearL.position.set(-5.2, 0, 1.0); nearL.rotation.y = Math.PI / 2; scene.add(nearL);
  const nearR = coffeeRow(4, 5, 77); nearR.position.set(5.4, 0, 0.5); nearR.rotation.y = Math.PI / 2; scene.add(nearR);
  const palms = []; [[-3.6, -3.2, 6.2], [3.3, -3.8, 7], [-7.5, -6, 7.5], [7.8, -7, 6.5], [0.8, -9.5, 8], [-1.8, -12, 7.2], [11, -3, 6.8]].forEach(([x, z, h], i) => { const p = palm(h, i + 1); p.position.set(x, z < -5 ? (Math.min(5, Math.floor((-z - 5) / 2.2)) * 0.9) : 0, z); scene.add(p); palms.push(p); });
  // farmhouse to the left with porch (yard in front)
  const H = house({ wall: '#F7C948', roof: '#D8343F', door: '#1E9A8A', trim: '#FFFFFF' }); H.position.set(-10.5, 0, -5.0); H.rotation.y = 0.7; scene.add(H);
  // yard ground: packed red earth patch
  const yard = new THREE.Mesh(new THREE.CircleGeometry(4.2, 40), M({ map: WD.T.dirt('#D9884E', [3, 3], false) })); yard.rotation.x = -Math.PI / 2; yard.position.set(0, 0.012, 0.3); yard.receiveShadow = true; scene.add(yard);
  // paint bucket (black hair dye) + brush
  const bucket = new THREE.Group(); cyl(0.2, 0.17, 0.32, M({ color: '#2466D8', roughness: 0.4 }), 0, 0.16, 0, bucket, 20); const dye = cyl(0.19, 0.19, 0.01, M({ color: '#16121E', roughness: 0.15 }), 0, 0.3, 0, bucket, 20); const lab = new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.18, 0.16, 20, 1, true), M({ map: WD.canvasTex('dyelab2', 1024, 128, (g) => { g.fillStyle = '#FFE14A'; g.fillRect(0, 0, 1024, 128); g.fillStyle = '#1F1C33'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 50px Inter'; [128, 384, 640, 896].forEach((x) => g.fillText('HAIR DYE', x, 66)); }) })); lab.position.y = 0.16; bucket.add(lab); scene.add(bucket);
  // drying-rack / bench
  const bench = new THREE.Group(); box(1.6, 0.08, 0.5, M({ map: WD.T.planks('#B8713A', [1, 0.3]) }), 0, 0.45, 0, bench); [-0.7, 0.7].forEach((x) => box(0.08, 0.45, 0.45, M({ color: '#8E4A18' }), x, 0.22, 0, bench)); bench.position.set(2.2, 0, -1.2); scene.add(bench);
  const lunch = box(0.38, 0.22, 0.26, M({ color: '#E8243C', roughness: 0.5 }), 2.0, 0.6, -1.2, scene);
  const R = rays(9); scene.add(R); R.visible = false;
  // falling leaves (for the 'gone' shot)
  const leaves = []; for (let i = 0; i < 14; i++) { const l = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.4), M({ color: i % 2 ? '#3AA046' : '#5FC04A', side: THREE.DoubleSide })); scene.add(l); leaves.push(l); }
  // cherries flying
  const fly = []; for (let i = 0; i < 26; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), M({ color: '#E0243C', roughness: 0.3 })); s.castShadow = true; scene.add(s); fly.push(s); }
  // dust puffs for the bolt
  const puffT = WD.canvasTex('dpuff', 128, 128, (g) => { const r = g.createRadialGradient(64, 64, 4, 64, 64, 60); r.addColorStop(0, 'rgba(230,180,130,0.9)'); r.addColorStop(1, 'rgba(230,180,130,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
  const dust = []; for (let i = 0; i < 12; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffT, transparent: true, depthWrite: false })); scene.add(s); dust.push(s); }
  return { scene, sun: S.sun, palms, house: H, bucket, bench, lunch, rays: R,
    reset() { R.visible = false; leaves.forEach((l) => (l.visible = false)); fly.forEach((s) => (s.visible = false)); dust.forEach((s) => (s.visible = false)); bucket.visible = true; bucket.position.set(0.9, 0, 0.6); bucket.scale.setScalar(1); bucket.rotation.y = 0; lunch.visible = true; palms.forEach((p) => p.rotation.set(0, 0, 0)); },
    shakePalm(i, t, k = 1) { palms[i].rotation.z = Math.sin(t * 30) * 0.03 * k; palms[i].rotation.x = Math.cos(t * 26) * 0.02 * k; },
    fall(t, o) { leaves.forEach((l, i) => { l.visible = true; const q = (t * 0.6 + i / 14) % 1; l.position.set(o.x + (rnd(i) - 0.5) * 2.4 + Math.sin(q * 9 + i) * 0.3, o.y - q * 4.5, o.z + (rnd(i * 3) - 0.5) * 1.6); l.rotation.set(q * 6 + i, q * 4, Math.sin(q * 10) * 0.8); }); },
    toss(t, o) { fly.forEach((s, i) => { s.visible = true; const q = (t * 1.3 + i / 26) % 1, a = rnd(i * 3) * 6.283; s.position.set(o.x + Math.cos(a) * 1.4 * q, o.y + 1.4 * q * (0.5 + rnd(i)) - 2.4 * q * q, o.z + Math.abs(Math.sin(a)) * 1.2 * q + 0.2); }); },
    dust(t, xs, z) { dust.forEach((s, i) => { s.visible = true; const q = (t * 1.6 + i / 12) % 1; s.position.set(xs[i % xs.length] - q * 1.2, 0.2 + q * 0.5, z + (rnd(i) - 0.5) * 0.8); const sc = 0.4 + q * 1.1; s.scale.set(sc, sc, 1); s.material.opacity = 1 - q; }); } };
}

// ── 2 · VILLAGE LANE (end gag) ──
export function village(E) {
  const S = WD.meadow(E, { fenceOn: false, treesOn: false, flowers: false }), { scene } = S;
  S.sun.key.position.set(5, 11, 8); S.sun.key.target.position.set(0, 0, -3); Object.assign(S.sun.key.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12 }); S.sun.key.shadow.camera.updateProjectionMatrix();
  const lane = new THREE.Mesh(new THREE.PlaneGeometry(4, 60), M({ map: WD.T.dirt('#D9884E', [1, 12], true) })); lane.rotation.x = -Math.PI / 2; lane.position.set(0, 0.012, -20); lane.receiveShadow = true; scene.add(lane);
  const C = [['#FF7AA2', '#2466D8'], ['#5FC0E8', '#D8343F'], ['#F7C948', '#1E9A8A'], ['#9B7BE0', '#E8243C'], ['#7ED17A', '#8E4A18'], ['#FF9E4A', '#2466D8']];
  C.forEach(([w, r], i) => { const h = house({ wall: w, roof: r, door: '#FFFFFF' }); const side = i % 2 ? 1 : -1; h.scale.setScalar(0.85); h.position.set(side * 6.2, 0, -4 - Math.floor(i / 2) * 7.5); h.rotation.y = -side * Math.PI / 2; scene.add(h); });
  [[-3, -2], [3.2, -9], [-3.3, -16], [3.4, -23]].forEach(([x, z], i) => { const p = palm(6.5, i + 20); p.position.set(x, 0, z); scene.add(p); });
  for (let i = 0; i < 10; i++) { const r = coffeeRow(2, 2, 200 + i); r.scale.setScalar(0.7); r.position.set((i % 2 ? 1 : -1) * 3.0, 0, -5 - i * 3.6); scene.add(r); }
  return { scene, sun: S.sun, reset() {} };
}
