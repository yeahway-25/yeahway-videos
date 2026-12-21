// Sets for "Why Did This Airport Hire 20 Pigs?" (Tall Tale 3D).
//  Card (camera-facing 2D cut-out) + pigDraw / gooseDraw
//  airfield(E): beet field (z -9..5) beside a runway (z -11..-25, along x), tower, terminal, windsock, runway sign,
//               livestock trailer + pickup, jet (taxi / takeoff), free-buffet board, beets (instanced; .beets(k) shows k of them)
//  cockpit(): small cockpit group (dash, screens, window frame, seat) to drop into the airfield scene
import * as THREE from 'three';
import * as WD from './core/world.js';
import { INK } from './core/toon.js';

export const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const M = (o) => WD.mat(o);
export const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const box = (w, h, d, m, x = 0, y = 0, z = 0, parent) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; if (parent) parent.add(b); return b; };
const cyl = (r1, r2, h, m, x, y, z, parent, seg = 20) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m); c.position.set(x, y, z); c.castShadow = c.receiveShadow = true; if (parent) parent.add(c); return c; };
const txt = (key, w, h, bg, fg, text, size, font = '900') => WD.canvasTex(key, w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.font = `${font} ${size}px Inter`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + 4); });

// ── blob + Card ──
let BLOB = null;
const blobTex = () => BLOB || (BLOB = WD.canvasTex('cblob', 128, 64, (g) => { const r = g.createRadialGradient(64, 32, 2, 64, 32, 60); r.addColorStop(0, 'rgba(0,0,0,0.5)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 64); }));
export class Card {
  constructor(draw, { cw = 1024, ch = 1024, size = 1.2, foot = 40, res = 1, shadow = true } = {}) {
    this.draw = draw; this.res = res; this.cw = cw; this.ch = ch;
    this.canvas = document.createElement('canvas'); this.canvas.width = cw * res; this.canvas.height = ch * res; this.g = this.canvas.getContext('2d');
    this.tex = new THREE.CanvasTexture(this.canvas); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 4;
    const Hm = size, Wm = size * cw / ch; const geo = new THREE.PlaneGeometry(Wm, Hm); geo.translate(0, Hm / 2 - Hm * foot / ch, 0);
    this.mat = new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, alphaTest: 0.04, side: THREE.DoubleSide, toneMapped: false });
    this.mesh = new THREE.Mesh(geo, this.mat); this.mesh.castShadow = shadow;
    this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.tex, alphaTest: 0.5 });
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(Wm * 0.8, Wm * 0.25), new THREE.MeshBasicMaterial({ map: blobTex(), transparent: true, depthWrite: false, opacity: 0.6 }));
    this.blob.rotation.x = -Math.PI / 2; this.blob.position.y = 0.01;
    this.group = new THREE.Group(); this.pivot = new THREE.Group(); this.pivot.add(this.mesh); this.group.add(this.pivot, this.blob); this.key = ''; this.set({});
  }
  set(st = {}) {
    const k = JSON.stringify(st, (kk, v) => (typeof v === 'number' ? Math.round(v * 100) / 100 : v)); if (k === this.key) return this;
    this.key = k; this.st = st; const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.canvas.width, this.canvas.height); g.scale(this.res, this.res);
    g.lineJoin = 'round'; g.lineCap = 'round'; this.draw(g, st, this.cw, this.ch); this.tex.needsUpdate = true; return this;
  }
  face(cam) { const p = new THREE.Vector3(); this.group.getWorldPosition(p); this.pivot.rotation.y = Math.atan2(cam.position.x - p.x, cam.position.z - p.z) - this.group.rotation.y; return this; }
  at(x, y, z) { this.group.position.set(x, y, z); return this; }
}

// ── PIG (side view facing right; canvas 1000 x 720, ground y 690) ──
// st: { mood: calm|happy|shock|smug|chew|wink|dizzy, phase, run 0..1, vest, cap, look, blink, eat 0..1 (head down), flip, talk }
export function pigDraw(g, st, cw, ch) {
  const ph = st.phase || 0, run = st.run || 0, bob = run ? -Math.abs(Math.sin(ph)) * 26 * run : 0;
  if (st.flip) { g.translate(cw, 0); g.scale(-1, 1); }
  const PK = '#FF8FB1', PKD = '#F2709A', PKL = '#FFB8CC', LW = 10; g.strokeStyle = INK; g.lineWidth = LW;
  const leg = (x, back, k) => { const sw = run ? Math.sin(ph + k) * 34 * run : 0; g.fillStyle = back ? PKD : PK; g.beginPath(); g.moveTo(x - 30, 520 + bob); g.lineTo(x + 30, 520 + bob); g.lineTo(x + 26 + sw, 665); g.lineTo(x - 26 + sw, 665); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#7A3E4E'; g.beginPath(); g.roundRect(x - 30 + sw, 652, 60, 30, 8); g.fill(); g.stroke(); };
  leg(250, 1, 0.0); leg(620, 1, 2.2);
  g.save(); g.translate(0, bob);
  // tail
  g.lineWidth = 9; g.beginPath(); g.moveTo(150, 330); const tw = Math.sin(ph * 2) * 8; g.bezierCurveTo(90, 300 + tw, 80, 250, 120, 240); g.bezierCurveTo(160, 232, 160, 285, 120, 290); g.bezierCurveTo(90, 292, 85, 270, 95, 258); g.stroke(); g.lineWidth = LW;
  // body
  g.fillStyle = PK; g.beginPath(); g.ellipse(430, 410, 300, 190, 0, 0, 7); g.fill(); g.stroke();
  g.save(); g.beginPath(); g.ellipse(430, 410, 300, 190, 0, 0, 7); g.clip(); g.fillStyle = PKD; g.beginPath(); g.ellipse(440, 600, 320, 110, 0, 0, 7); g.fill(); g.fillStyle = PKL; g.globalAlpha = 0.7; g.beginPath(); g.ellipse(400, 285, 200, 50, -0.06, 0, 7); g.fill(); g.globalAlpha = 1;
  g.fillStyle = 'rgba(160,60,90,0.18)'; for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(170 + rnd(i) * 520, 260 + rnd(i * 3) * 290, 4 + rnd(i * 7) * 4, 0, 7); g.fill(); }
  if (st.mud) { g.fillStyle = '#7A5234'; [[300, 520, 90, 40], [520, 560, 70, 30], [420, 470, 40, 22]].forEach(([x, y, a, b]) => { g.beginPath(); g.ellipse(x, y, a, b, 0.2, 0, 7); g.fill(); }); }
  if (st.vest) { g.fillStyle = '#FF7A1A'; g.fillRect(300, 180, 250, 460); g.fillStyle = '#E8F04A'; g.fillRect(300, 330, 250, 34); g.fillRect(300, 470, 250, 34); g.fillStyle = '#FFFFFF'; g.fillRect(380, 225, 100, 70); g.lineWidth = 5; g.strokeRect(380, 225, 100, 70); g.fillStyle = INK; g.font = '900 26px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.save(); g.translate(430, 262); if (st.flip) g.scale(-1, 1); g.fillText('STAFF', 0, 0); g.restore(); }
  g.restore(); g.lineWidth = LW; g.beginPath(); g.ellipse(430, 410, 300, 190, 0, 0, 7); g.stroke();
  if (st.vest) { g.lineWidth = 6; g.beginPath(); g.moveTo(300, 236); g.lineTo(300, 590); g.moveTo(550, 228); g.lineTo(550, 596); g.stroke(); g.lineWidth = LW; }
  // head (rotates down when eating)
  const eat = st.eat || 0, m = st.mood || 'calm';
  g.save(); g.translate(690, 330); g.rotate(eat * 0.55); g.translate(-690, -330);
  // back ear
  g.fillStyle = PKD; g.beginPath(); g.moveTo(700, 210); g.lineTo(760, 120); g.lineTo(800, 220); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = PK; g.beginPath(); g.arc(780, 330, 165, 0, 7); g.fill(); g.stroke();
  g.fillStyle = PKL; g.globalAlpha = 0.6; g.beginPath(); g.ellipse(760, 250, 80, 40, -0.3, 0, 7); g.fill(); g.globalAlpha = 1;
  // cheek
  g.fillStyle = '#FF6E9A'; g.globalAlpha = 0.6; g.beginPath(); g.ellipse(810, 420, 46, 28, 0, 0, 7); g.fill(); g.globalAlpha = 1;
  // snout
  const tk = st.talk ? Math.abs(Math.sin(ph * 6)) : 0;
  g.fillStyle = '#FF9EBD'; g.beginPath(); g.ellipse(935, 370, 62, 74, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.ellipse(922, 345, 11, 18, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(950, 392, 11, 18, 0, 0, 7); g.fill();
  // mouth
  g.lineWidth = 8; g.beginPath();
  if (m === 'shock' || tk > 0.1) { g.fillStyle = '#7A1E3A'; g.ellipse(845, 470, 34, m === 'shock' ? 34 : 14 + 22 * tk, 0, 0, 7); g.fill(); g.stroke(); }
  else if (m === 'chew') { g.moveTo(800, 465 + Math.sin(ph * 9) * 6); g.quadraticCurveTo(840, 490, 880, 462); g.stroke(); }
  else if (m === 'happy' || m === 'smug' || m === 'wink' || m === 'grin') { g.moveTo(790, 450); g.quadraticCurveTo(840, 505, 890, 452); g.stroke(); }
  else if (m === 'dizzy' || m === 'worried') { g.moveTo(800, 480); g.quadraticCurveTo(840, 455, 880, 480); g.stroke(); }
  else { g.moveTo(800, 465); g.quadraticCurveTo(840, 480, 880, 465); g.stroke(); }
  // eye
  const ex = 790, ey = 300;
  if (m === 'happy' || st.blink) { g.lineWidth = 9; g.beginPath(); g.moveTo(ex - 26, ey + 4); g.quadraticCurveTo(ex, ey - 22, ex + 26, ey + 4); g.stroke(); }
  else if (m === 'wink') { g.lineWidth = 9; g.beginPath(); g.moveTo(ex - 26, ey); g.lineTo(ex + 26, ey + 4); g.stroke(); }
  else if (m === 'dizzy') { g.lineWidth = 7; g.beginPath(); for (let a = 0; a < 12; a += 0.3) { const r = 3 + a * 2; g.lineTo(ex + Math.cos(a + ph * 4) * r, ey + Math.sin(a + ph * 4) * r); } g.stroke(); }
  else { const r = m === 'shock' ? 34 : 27; g.fillStyle = '#FFFFFF'; g.lineWidth = 8; g.beginPath(); g.ellipse(ex, ey, r, r * 1.1, 0, 0, 7); g.fill(); g.stroke(); const [lx, ly] = st.look || [0.3, 0]; g.fillStyle = INK; g.beginPath(); g.arc(ex + lx * 10, ey + ly * 10, m === 'shock' ? 11 : 15, 0, 7); g.fill(); g.fillStyle = '#FFF'; g.beginPath(); g.arc(ex + lx * 10 - 5, ey + ly * 10 - 6, 5, 0, 7); g.fill();
    if (m === 'smug') { g.fillStyle = PK; g.fillRect(ex - r - 4, ey - r * 1.25, 2 * r + 8, r * 1.05); g.lineWidth = 8; g.beginPath(); g.moveTo(ex - r, ey - r * 0.2); g.lineTo(ex + r, ey - r * 0.2); g.stroke(); } }
  g.lineWidth = 10; g.beginPath(); if (m === 'shock') { g.moveTo(ex - 30, ey - 62); g.lineTo(ex + 28, ey - 70); } else if (m === 'smug' || m === 'wink') { g.moveTo(ex - 30, ey - 44); g.lineTo(ex + 28, ey - 56); } else { g.moveTo(ex - 28, ey - 50); g.lineTo(ex + 26, ey - 48); } g.stroke();
  // front ear (flops)
  g.lineWidth = LW; g.fillStyle = PK; const fl = run ? Math.sin(ph * 2) * 0.15 : 0; g.save(); g.translate(720, 200); g.rotate(-0.2 + fl); g.beginPath(); g.moveTo(-40, 20); g.lineTo(10, -100); g.lineTo(60, 30); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#FF6E9A'; g.beginPath(); g.moveTo(-15, 10); g.lineTo(12, -60); g.lineTo(38, 18); g.closePath(); g.fill(); g.restore();
  if (st.cap) { g.fillStyle = '#1F3A7A'; g.beginPath(); g.moveTo(640, 205); g.quadraticCurveTo(770, 70, 900, 190); g.lineTo(900, 215); g.lineTo(640, 230); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#16264E'; g.beginPath(); g.ellipse(905, 212, 70, 18, 0.1, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#FFD23E'; g.fillRect(700, 185, 170, 16); g.beginPath(); g.arc(785, 150, 16, 0, 7); g.fill(); g.stroke(); }
  if (st.beet) { g.save(); g.translate(990, 470); g.rotate(0.4); g.fillStyle = '#F2E2C4'; g.beginPath(); g.ellipse(0, 0, 40, 60, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#4E9A3C'; [-14, 6].forEach((dx) => { g.beginPath(); g.ellipse(dx, -70, 14, 34, dx * 0.03, 0, 7); g.fill(); g.stroke(); }); g.restore(); }
  g.restore(); g.restore();
  leg(330, 0, 1.1); leg(700, 0, 3.3);
  if (st.dust) { g.fillStyle = 'rgba(200,160,110,0.55)'; [0, 1, 2].forEach((i) => { const q = (ph * 0.4 + i / 3) % 1; g.beginPath(); g.arc(120 - q * 120, 640 - q * 40, 30 + q * 50, 0, 7); g.fill(); }); }
}

// ── GOOSE (Canada goose, side view facing right; canvas 900 x 900, ground y 870) ──
// st: { pose: 'fly'|'stand'|'eat', phase, mood: calm|shock|angry|happy|confused|dizzy, flip, honk }
export function gooseDraw(g, st, cw, ch) {
  const ph = st.phase || 0, fly = st.pose === 'fly', m = st.mood || 'calm';
  if (st.flip) { g.translate(cw, 0); g.scale(-1, 1); }
  const BR = '#8A6A4E', BRD = '#6A4E38', BL = '#F0E6D6', LW = 9; g.strokeStyle = INK; g.lineWidth = LW; g.lineJoin = 'round';
  const oy = fly ? -150 : 0;
  // legs
  if (!fly) { g.strokeStyle = '#2A2A30'; g.lineWidth = 12; [[400, 0], [470, 1]].forEach(([x]) => { g.beginPath(); g.moveTo(x, 640); g.lineTo(x - 6, 850); g.stroke(); g.fillStyle = '#2A2A30'; g.beginPath(); g.moveTo(x - 40, 860); g.lineTo(x + 30, 860); g.lineTo(x - 6, 840); g.fill(); }); g.strokeStyle = INK; g.lineWidth = LW; }
  g.save(); g.translate(0, oy);
  const wing = (back) => { const a = fly ? Math.sin(ph * 2.2) : 0; g.fillStyle = back ? BRD : BR; g.beginPath(); g.moveTo(330, 520); g.quadraticCurveTo(260 + a * 20, 520 - 260 * a, 120, 470 - 330 * a); g.quadraticCurveTo(260, 600 - 120 * a, 520, 560); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(31,28,51,0.5)'; g.lineWidth = 5; for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(330 + i * 40, 540); g.lineTo(200 + i * 20, 500 - 280 * a * (1 - i * 0.2)); g.stroke(); } g.strokeStyle = INK; g.lineWidth = LW; };
  if (fly) wing(1);
  // tail
  g.fillStyle = '#222228'; g.beginPath(); g.moveTo(200, 540); g.lineTo(110, 510); g.lineTo(130, 580); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#FFFFFF'; g.beginPath(); g.moveTo(200, 590); g.lineTo(150, 590); g.lineTo(210, 620); g.fill();
  // body
  g.fillStyle = BR; g.beginPath(); g.ellipse(390, 560, 220, 115, -0.05, 0, 7); g.fill(); g.stroke();
  g.save(); g.beginPath(); g.ellipse(390, 560, 220, 115, -0.05, 0, 7); g.clip(); g.fillStyle = BL; g.beginPath(); g.ellipse(470, 660, 200, 80, 0, 0, 7); g.fill(); g.fillStyle = BRD; for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(250 + i * 50, 520 + (i % 2) * 20, 40, 12, 0.3, 0, 7); g.fill(); } g.restore();
  g.beginPath(); g.ellipse(390, 560, 220, 115, -0.05, 0, 7); g.stroke();
  // neck + head
  const eat = st.pose === 'eat' ? 1 : 0, hx = eat ? 660 : 690, hy = eat ? 760 : 260;
  g.fillStyle = '#1E1E24'; g.beginPath(); g.moveTo(540, 500); g.quadraticCurveTo(600, eat ? 600 : 420, hx - 30, hy + 20); g.lineTo(hx + 20, hy + 40); g.quadraticCurveTo(640, eat ? 640 : 450, 590, 580); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#1E1E24'; g.beginPath(); g.ellipse(hx, hy, 70, 52, eat ? 0.9 : 0.1, 0, 7); g.fill(); g.stroke();
  g.save(); g.translate(hx, hy); g.rotate(eat ? 0.9 : 0.1);
  // white chin strap
  g.fillStyle = '#FFFFFF'; g.beginPath(); g.ellipse(-12, 18, 40, 22, -0.4, 0, 7); g.fill();
  // bill
  const open = m === 'shock' || st.honk ? 0.35 + (st.honk ? 0.25 * Math.abs(Math.sin(ph * 8)) : 0) : 0;
  g.fillStyle = '#2A2A30'; g.beginPath(); g.moveTo(55, -16); g.lineTo(135, -6 - open * 30); g.lineTo(140, 4); g.lineTo(60, 8); g.closePath(); g.fill(); g.stroke();
  if (open) { g.beginPath(); g.moveTo(60, 12); g.lineTo(135, 14 + open * 40); g.lineTo(130, 24 + open * 40); g.lineTo(55, 26); g.closePath(); g.fill(); g.stroke(); }
  // eye
  if (m === 'dizzy') { g.strokeStyle = '#FFFFFF'; g.lineWidth = 5; g.beginPath(); for (let a = 0; a < 10; a += 0.4) { const r = 2 + a * 1.5; g.lineTo(18 + Math.cos(a + ph * 4) * r, -18 + Math.sin(a + ph * 4) * r); } g.stroke(); }
  else { const r = m === 'shock' ? 20 : 15; g.fillStyle = '#FFFFFF'; g.lineWidth = 5; g.beginPath(); g.arc(18, -18, r, 0, 7); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(22, -18, m === 'shock' ? 6 : 8, 0, 7); g.fill(); }
  g.strokeStyle = '#FFFFFF'; g.lineWidth = 7; g.beginPath(); if (m === 'angry') { g.moveTo(-8, -48); g.lineTo(40, -30); } else if (m === 'confused') { g.moveTo(-6, -44); g.quadraticCurveTo(18, -60, 40, -40); } else if (m === 'shock') { g.moveTo(-6, -52); g.lineTo(42, -56); } else if (m === 'happy') { g.moveTo(-4, -42); g.lineTo(40, -44); } g.stroke();
  g.restore();
  if (fly) wing(0); else { g.fillStyle = BR; g.beginPath(); g.moveTo(260, 520); g.quadraticCurveTo(380, 470, 520, 540); g.quadraticCurveTo(400, 610, 250, 560); g.closePath(); g.fill(); g.stroke(); }
  g.restore();
}

// ── pieces ──
function fanTex() { return WD.canvasTex('jetfan', 512, 512, (g) => { g.fillStyle = '#3A3E48'; g.fillRect(0, 0, 512, 512); g.translate(256, 256); for (let i = 0; i < 22; i++) { g.save(); g.rotate(i / 22 * Math.PI * 2); g.fillStyle = i % 2 ? '#8C939E' : '#A8B0BA'; g.beginPath(); g.moveTo(40, -6); g.quadraticCurveTo(160, -40, 250, -20); g.lineTo(250, 12); g.quadraticCurveTo(160, 6, 40, 14); g.closePath(); g.fill(); g.restore(); }
  g.fillStyle = '#E8ECF2'; g.beginPath(); g.arc(0, 0, 62, 0, 7); g.fill(); g.strokeStyle = '#1F1C33'; g.lineWidth = 10; g.beginPath(); for (let a = 0; a < 9; a += 0.2) { const r = 4 + a * 6; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.stroke(); }); }
function fuseTex() { return WD.canvasTex('fuse', 1024, 1024, (g) => { g.fillStyle = '#F6F8FB'; g.fillRect(0, 0, 1024, 1024); // u = around, v = along
  // belly grey
  g.fillStyle = '#C9D0DA'; g.fillRect(0, 0, 1024, 0); [[0.5, 0.18]].forEach(() => {}); g.fillRect(430, 0, 164, 1024);
  [256, 768].forEach((u) => { g.fillStyle = '#2466D8'; g.fillRect(u - 40, 0, 26, 1024); g.fillStyle = '#FF7A1A'; g.fillRect(u - 54, 0, 12, 1024); g.fillStyle = '#26303E'; for (let v = 60; v < 960; v += 34) { g.beginPath(); g.roundRect(u - 8, v, 22, 16, 6); g.fill(); } }); }); }

export function jet() {
  const g = new THREE.Group(), white = M({ color: '#F6F8FB', roughness: 0.35, metalness: 0.1 }), blue = M({ color: '#2466D8', roughness: 0.4 }), grey = M({ color: '#B8C0CA', roughness: 0.4, metalness: 0.4 }), dark = M({ color: '#26262E' });
  const body = new THREE.Group(); g.add(body); body.position.y = 3.2;
  const fus = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, 26, 32, 1, true), M({ map: fuseTex(), roughness: 0.35, side: THREE.DoubleSide })); fus.rotation.z = Math.PI / 2; fus.castShadow = true; body.add(fus);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(1.9, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), white); nose.rotation.z = -Math.PI / 2; nose.scale.set(1, 1.7, 1); nose.position.x = 13; nose.castShadow = true; body.add(nose);
  // cockpit windows
  const cw = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.5), M({ color: '#26303E', roughness: 0.1, metalness: 0.5 })); [-1, 1].forEach((s) => { const w = cw.clone(); w.position.set(14.2, 0.85, s * 1.05); w.rotation.y = s > 0 ? 0.9 : Math.PI - 0.9; w.rotation.x = 0; body.add(w); });
  const tail = new THREE.Mesh(new THREE.ConeGeometry(1.9, 6, 32, 1, true), white); tail.rotation.z = Math.PI / 2; tail.position.x = -16; tail.scale.set(1, 1, 1); tail.position.y = 0.5; body.add(tail);
  const fin = new THREE.Shape(); fin.moveTo(0, 0); fin.lineTo(5, 0); fin.lineTo(1.5, 6.5); fin.lineTo(-1.2, 6.5); fin.closePath();
  const finM = new THREE.Mesh(new THREE.ExtrudeGeometry(fin, { depth: 0.25, bevelEnabled: false }), M({ map: WD.canvasTex('finT', 256, 256, (x) => { x.fillStyle = '#2466D8'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#FFE14A'; x.font = '900 120px Inter'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('YW', 128, 140); }), roughness: 0.4 }));
  finM.geometry.computeBoundingBox(); const uv = finM.geometry.attributes.uv; const pos = finM.geometry.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) + 1.2) / 6.2, pos.getY(i) / 6.5);
  finM.position.set(-18, 1.3, -0.12); finM.castShadow = true; body.add(finM);
  [-1, 1].forEach((s) => { const st = box(3, 0.15, 5, white, -17, 0.9, s * 2.6, body); st.rotation.y = s * 0.3; });
  // wings
  [-1, 1].forEach((s) => { const w = box(4.2, 0.28, 13, white, 0.5, -0.9, s * 8, body); w.rotation.y = s * 0.32; const tip = box(1.2, 1.4, 0.15, blue, -2.0, -0.3, s * 14.3, body); tip.rotation.y = s * 0.32; });
  const fans = [];
  [-1, 1].forEach((s) => { const e = new THREE.Group(); e.position.set(2.4, -2.1, s * 5.6); body.add(e);
    const nac = cyl(1.05, 0.9, 3.6, grey, 0, 0, 0, e, 28); nac.rotation.z = Math.PI / 2; nac.material = M({ color: '#DDE3EA', roughness: 0.3, metalness: 0.5 });
    const lip = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.12, 10, 32), M({ color: '#C9D2DC', metalness: 0.8, roughness: 0.2 })); lip.rotation.y = Math.PI / 2; lip.position.x = 1.8; e.add(lip);
    const fan = new THREE.Mesh(new THREE.CircleGeometry(0.95, 40), new THREE.MeshStandardMaterial({ map: fanTex(), roughness: 0.4, metalness: 0.3 })); fan.rotation.y = Math.PI / 2; fan.position.x = 1.7; e.add(fan); fans.push(fan);
    box(0.8, 0.8, 0.2, white, 0.4, 0.9, 0, e); });
  // gear
  const gear = new THREE.Group(); body.add(gear); [[11, 0], [0, -2.2], [0, 2.2]].forEach(([x, z]) => { cyl(0.08, 0.08, 1.6, grey, x, -2.4, z, gear, 8); [-0.25, 0.25].forEach((dz) => { const w = cyl(0.5, 0.5, 0.35, dark, x, -3.0, z + dz, gear, 18); w.rotation.x = Math.PI / 2; }); });
  g.body = body; g.fans = fans; g.gear = gear;
  g.spin = (t, sp = 1) => fans.forEach((f, i) => (f.rotation.x = t * 30 * sp + i));
  return g;
}

function windsock() { const g = new THREE.Group(); cyl(0.06, 0.06, 6, M({ color: '#E8ECF2', metalness: 0.5 }), 0, 3, 0, g, 8);
  const sock = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.25, 3, 20, 1, true), M({ side: THREE.DoubleSide, map: WD.canvasTex('sock', 256, 64, (x) => { for (let i = 0; i < 5; i++) { x.fillStyle = i % 2 ? '#FFFFFF' : '#FF5A1A'; x.fillRect(0, i * 13, 256, 13); } }), roughness: 0.7 }));
  sock.rotation.z = Math.PI / 2 - 0.15; sock.position.set(1.5, 5.8, 0); sock.castShadow = true; g.add(sock); g.sock = sock; return g; }

export function trailer() { const g = new THREE.Group(), red = M({ map: WD.canvasTex('trl', 512, 256, (x) => { x.fillStyle = '#D8343F'; x.fillRect(0, 0, 512, 256); for (let i = 0; i < 6; i++) { x.fillStyle = 'rgba(0,0,0,0.22)'; x.fillRect(0, 30 + i * 36, 512, 10); } x.fillStyle = '#FFFFFF'; x.font = '900 54px Inter'; x.textAlign = 'center'; x.fillText('PIG TAXI', 256, 150); }), roughness: 0.6 }), dark = M({ color: '#26262E' });
  box(4.6, 2.1, 2.2, red, 0, 1.55, 0, g); box(4.7, 0.12, 2.3, M({ color: '#3A3A44' }), 0, 0.48, 0, g);
  [[-0.8, 1.05], [0.8, 1.05], [-0.8, -1.05], [0.8, -1.05]].forEach(([x, z]) => { const w = cyl(0.42, 0.42, 0.25, dark, x, 0.42, z, g, 18); w.rotation.x = Math.PI / 2; });
  const hinge = new THREE.Group(); hinge.position.set(2.32, 0.52, 0); g.add(hinge); const ramp = box(0.1, 2.0, 2.0, M({ map: WD.T.planks('#B07A48', [1, 1]) }), 0.05, 1.0, 0, hinge);
  g.ramp = (k) => { hinge.rotation.z = -k * (Math.PI / 2 - 0.25); };
  const car = WD.car('#2E8B57'); car.rotation.y = -Math.PI / 2; car.position.set(-4.4, 0, 0); g.add(car);
  return g; }

// ── AIRFIELD ──
export function airfield(E) {
  const scene = new THREE.Scene();
  WD.sky(scene, { top: '#2F86E8', horizon: '#CDEBFF' });
  const sun = WD.sunlight(scene, E, { col: '#FFF0D6', i: 2.8, pos: [8, 12, 9], target: [0, 0.5, -2], box: 16, sky: '#CFE6FF', ground: '#8AA060', hemi: 1.2, env: 0.3 });
  WD.clouds(scene, [[-40, 28, -110, 22], [20, 34, -120, 26], [70, 26, -105, 18], [-90, 30, -100, 20]]);
  WD.hills(scene, { z: -140, col: '#86C860', list: [[-80, -150, 60, 8], [20, -160, 80, 10], [120, -150, 60, 7]] });
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), M({ map: WD.T.grass('#7BC452', [80, 80]) })); grass.rotation.x = -Math.PI / 2; grass.position.y = -0.02; grass.receiveShadow = true; scene.add(grass);
  const field = new THREE.Mesh(new THREE.PlaneGeometry(44, 14), M({ map: WD.T.dirt('#9A6A43', [8, 3]) })); field.rotation.x = -Math.PI / 2; field.position.set(0, 0.0, -2); field.receiveShadow = true; scene.add(field);
  // furrows
  const fur = M({ color: '#7E5434', roughness: 1 }); for (let z = -8.5; z < 5; z += 0.9) box(44, 0.06, 0.18, fur, 0, 0.03, z, scene);
  // runway
  const asph = WD.canvasTex('rwy', 512, 512, (g, w, h) => { g.fillStyle = '#4A4E58'; g.fillRect(0, 0, w, h); for (let i = 0; i < 4000; i++) { g.fillStyle = rnd(i) > 0.5 ? '#555A64' : '#40444E'; g.fillRect(rnd(i * 3) * w, rnd(i * 7) * h, 3, 3); } }, [40, 3]);
  const rwy = new THREE.Mesh(new THREE.PlaneGeometry(400, 15), M({ map: asph, roughness: 0.9 })); rwy.rotation.x = -Math.PI / 2; rwy.position.set(0, 0.01, -26); rwy.receiveShadow = true; scene.add(rwy);
  const wm = M({ color: '#FFFFFF', roughness: 0.6 }); for (let x = -200; x < 200; x += 8) box(4, 0.01, 0.35, wm, x, 0.02, -26, scene); [-19.1, -32.9].forEach((z) => box(400, 0.01, 0.25, wm, 0, 0.02, z, scene));
  for (let x = -60; x < 60; x += 6) { cyl(0.03, 0.03, 0.35, M({ color: '#D8DCE2' }), x, 0.17, -18.4, scene, 6); const l = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), new THREE.MeshStandardMaterial({ color: '#FFF3C8', emissive: '#FFD060', emissiveIntensity: 1.2 })); l.position.set(x, 0.38, -18.4); scene.add(l); }
  // runway sign (black + yellow)
  const sign = new THREE.Group(); box(2.6, 0.8, 0.25, M({ color: '#1E1E24' }), 0, 0.75, 0, sign); [-0.9, 0.9].forEach((x) => box(0.08, 0.35, 0.08, M({ color: '#FFD23E' }), x, 0.18, 0, sign));
  const sf = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 0.72), new THREE.MeshBasicMaterial({ map: WD.canvasTex('rsign', 700, 200, (x) => { x.fillStyle = '#1E1E24'; x.fillRect(0, 0, 700, 200); x.fillStyle = '#FFD23E'; x.fillRect(10, 10, 330, 180); x.fillStyle = '#1E1E24'; x.font = '900 120px Inter'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('18C', 175, 106); x.fillStyle = '#FFD23E'; x.fillText('RWY', 520, 106); }), toneMapped: false })); sf.position.set(0, 0.75, 0.13); sign.add(sf);
  sign.position.set(4.5, 0, -17.7); scene.add(sign);
  // tower + terminal
  const tower = new THREE.Group(); cyl(1.6, 2.2, 24, M({ color: '#EEF2F6' }), 0, 12, 0, tower, 24); cyl(4.2, 3.2, 3.2, M({ color: '#3FB8C8', roughness: 0.1, metalness: 0.5 }), 0, 25.6, 0, tower, 24); cyl(4.6, 4.6, 0.6, M({ color: '#EEF2F6' }), 0, 27.5, 0, tower, 24); cyl(0.15, 0.15, 3, M({ color: '#E8243C' }), 0, 29, 0, tower, 8);
  tower.position.set(-34, 0, -62); scene.add(tower);
  const term = new THREE.Group(); box(90, 9, 14, M({ color: '#DDE6EE' }), 0, 4.5, 0, term); box(90, 4, 0.3, M({ color: '#4A9FD8', roughness: 0.1, metalness: 0.5 }), 0, 5, 7.1, term); term.position.set(30, 0, -78); scene.add(term);
  [[-60, -50], [-50, -47], [60, -48], [80, -52], [-80, -46]].forEach(([x, z], i) => { const t = WD.tree(1.4 + rnd(i) * 0.4, ['#4E9A3C', '#5FB04A', '#3F8A34'][i % 3]); t.position.set(x, 0, z); scene.add(t); });
  const sock = windsock(); sock.position.set(12, 0, -17); scene.add(sock);
  // buffet board (stuck in the field)
  const board = new THREE.Group(); box(0.08, 1.3, 0.08, M({ color: '#7A5234' }), 0, 0.65, 0, board); const bf = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.7), new THREE.MeshStandardMaterial({ map: WD.canvasTex('buffet', 400, 200, (x) => { x.fillStyle = '#F4EBD6'; x.fillRect(0, 0, 400, 200); x.strokeStyle = '#1F1C33'; x.lineWidth = 12; x.strokeRect(6, 6, 388, 188); x.fillStyle = '#E8243C'; x.font = '900 64px Inter'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('FREE', 200, 62); x.fillStyle = '#1F1C33'; x.font = '900 56px Inter'; x.fillText('BUFFET', 200, 140); }), roughness: 0.8 })); bf.position.set(0, 1.2, 0.05); bf.castShadow = true; board.add(bf);
  board.position.set(-1.6, 0, -4.5); board.rotation.y = 0.25; scene.add(board);
  // beets (instanced, creamy roots with green tops)
  const NB = 420, beetGeo = new THREE.SphereGeometry(0.13, 10, 8); beetGeo.scale(1, 1.25, 1);
  const beetM = new THREE.InstancedMesh(beetGeo, M({ color: '#EAD6B4', roughness: 0.7 }), NB), leafM = new THREE.InstancedMesh(new THREE.ConeGeometry(0.1, 0.3, 5), M({ color: '#4EA83C' }), NB);
  const BP = []; for (let i = 0; i < NB; i++) BP.push([(rnd(i * 2.3) - 0.5) * 40, -8.6 + rnd(i * 5.7) * 13, rnd(i * 9.1) * 6.28, 0.7 + rnd(i * 3.3) * 0.6]);
  beetM.castShadow = true; leafM.castShadow = true; scene.add(beetM, leafM);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3();
  const beets = (k = 1) => { const n = Math.round(NB * k); BP.forEach(([x, z, r, s], i) => { const on = i < n; sc.set(on ? s : 0.0001, on ? s : 0.0001, on ? s : 0.0001); q.setFromEuler(new THREE.Euler(1.2, r, 0.3)); m4.compose(V3(x, 0.08, z), q, sc); beetM.setMatrixAt(i, m4); q.setFromEuler(new THREE.Euler(0, r, 0.5)); m4.compose(V3(x + 0.08 * s, 0.14, z), q, sc); leafM.setMatrixAt(i, m4); }); beetM.instanceMatrix.needsUpdate = leafM.instanceMatrix.needsUpdate = true; };
  beets(1);
  const tr = trailer(); tr.position.set(-9, 0, 2.6); scene.add(tr);
  const J = jet(); J.position.set(0, 0, -26); scene.add(J);
  // smoke puffs (engine)
  const smokeT = WD.canvasTex('smk', 128, 128, (x) => { const gr = x.createRadialGradient(64, 64, 4, 64, 64, 60); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128); });
  const smoke = new THREE.Group(); const puffs = []; for (let i = 0; i < 14; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeT, transparent: true, depthWrite: false, color: '#5A5E68' })); smoke.add(s); puffs.push(s); } scene.add(smoke);
  const setSmoke = (pos, k, t) => { smoke.visible = k > 0; smoke.position.copy(pos); puffs.forEach((p, i) => { const a = (t * 0.8 + i / puffs.length) % 1; p.position.set(-a * 5 - (i % 3) * 0.3, a * 1.2 + Math.sin(i) * 0.4, Math.cos(i * 2) * a); const s = (0.8 + a * 2.6) * k; p.scale.set(s, s, 1); p.material.opacity = (1 - a) * 0.85; }); };
  const river = new THREE.Mesh(new THREE.PlaneGeometry(400, 90), M({ map: WD.canvasTex('riv', 512, 512, (x, w, h) => { x.fillStyle = '#2C8FD8'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(255,255,255,0.35)'; x.lineWidth = 6; for (let i = 0; i < 40; i++) { const y = rnd(i) * h, x0 = rnd(i * 3) * w; x.beginPath(); x.moveTo(x0, y); x.quadraticCurveTo(x0 + 30, y - 10, x0 + 60, y); x.stroke(); } }, [20, 5]), roughness: 0.15, metalness: 0.2 })); river.rotation.x = -Math.PI / 2; river.position.set(0, 0.45, -30); river.visible = false; scene.add(river);
  return { scene, sun, jet: J, trailer: tr, sign, sock, board, beets, setSmoke, river,
    reset() { beets(1); J.visible = true; J.position.set(0, 0, -26); J.rotation.set(0, 0, 0); J.gear.visible = true; tr.visible = true; tr.ramp(1); board.visible = true; smoke.visible = false; river.visible = false; sign.visible = sock.visible = true; } };
}

// ── COCKPIT (local: pilot seat at origin, windows towards +z) ──
export function cockpit() {
  const g = new THREE.Group(), wall = M({ color: '#D9DEE6', roughness: 0.7 }), dark = M({ color: '#2A2E38', roughness: 0.6 });
  box(3.4, 0.1, 3.2, M({ color: '#4A505C' }), 0, 0, 0.4, g);
  g.dash = box(3.4, 0.95, 0.9, dark, 0, 0.62, 1.55, g);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 0.42), new THREE.MeshBasicMaterial({ map: WD.canvasTex('scr', 700, 105, (x) => { x.fillStyle = '#16181E'; x.fillRect(0, 0, 700, 105); ['#2AA8FF', '#3FD36A', '#2AA8FF', '#FFB020'].forEach((c, i) => { x.fillStyle = '#0E2A44'; x.fillRect(12 + i * 172, 10, 160, 85); x.fillStyle = c; x.fillRect(20 + i * 172, 50, 140, 6); x.beginPath(); x.arc(90 + i * 172, 50, 26, 0, 7); x.strokeStyle = c; x.lineWidth = 4; x.stroke(); }); }), toneMapped: false }));
  scr.position.set(0, 1.0, 1.09); scr.rotation.x = -0.3; g.add(scr); g.scr = scr;
  [-1.65, 1.65].forEach((x) => box(0.12, 1.2, 0.12, wall, x, 1.7, 1.75, g)); box(0.1, 1.2, 0.1, wall, 0, 1.7, 1.78, g); box(3.4, 0.3, 0.3, wall, 0, 2.4, 1.6, g); box(3.4, 0.12, 2.6, wall, 0, 2.55, 0.4, g);
  [-1.72, 1.72].forEach((x) => { box(0.1, 1.0, 3.2, wall, x, 0.55, 0.4, g); box(0.1, 0.3, 3.2, wall, x, 2.4, 0.4, g); box(0.1, 1.0, 0.15, wall, x, 1.6, -0.6, g); });
  box(3.4, 2.6, 0.1, M({ color: '#3F5A8A' }), 0, 1.3, -1.2, g); box(0.9, 1.9, 0.05, M({ color: '#E8ECF2' }), 0.9, 1.05, -1.14, g);
  const seat = new THREE.Group(); box(0.75, 0.12, 0.7, M({ color: '#2B3A5A' }), 0, 0.5, 0, seat); box(0.75, 1.0, 0.15, M({ color: '#2B3A5A' }), 0, 1.0, -0.35, seat); g.add(seat);
  const s2 = seat.clone(); s2.position.x = 1.0; g.add(s2); seat.position.x = -0.6; s2.position.x = 0.7;
  g.seatL = V3(-0.6, 0.0, 0.05); g.seatR = V3(0.7, 0.0, 0.05);
  const alarmM = new THREE.MeshStandardMaterial({ color: '#FF3B3B', emissive: '#FF2020', emissiveIntensity: 0 }); const al = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), alarmM); al.position.set(0, 1.25, 1.12);
  g.alarm = (k) => { alarmM.emissiveIntensity = k * 4; };
  return g;
}
