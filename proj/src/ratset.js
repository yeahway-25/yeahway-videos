// Sets for "Why Did Scientists Lock Peanut Butter In A Cage?" (Tall Tale 3D).
//  Card (camera-facing 2D cut-out) + ratDraw / birdDraw
//  bush(E): Sydney bushland (eucalyptus, ferns, rocks, log, leaf litter), green tracking TUNNEL, steel mesh CAGE with a
//           peanut-butter ball (lid hinge), nest with blue eggs on a branch
//  store(E): bright modern sneaker store (shoe wall, GOLD pair on a pedestal + SOLD OUT sign, plain pair, register)
import * as THREE from 'three';
import * as WD from './core/world.js';
import { INK } from './core/toon.js';

export const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const M = (o) => WD.mat(o);
export const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const box = (w, h, d, m, x = 0, y = 0, z = 0, parent) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; if (parent) parent.add(b); return b; };
const cyl = (r1, r2, h, m, x, y, z, parent, seg = 20) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m); c.position.set(x, y, z); c.castShadow = c.receiveShadow = true; if (parent) parent.add(c); return c; };
const sph = (r, m, x, y, z, parent, a = 20, b = 14) => { const s = new THREE.Mesh(new THREE.SphereGeometry(r, a, b), m); s.position.set(x, y, z); s.castShadow = s.receiveShadow = true; if (parent) parent.add(s); return s; };
const glow = (col, i = 1.4) => new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: i, toneMapped: false });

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

// ── RAT (black rat, side view facing right; canvas 1000 x 760, ground y 730) ──
// st: { mood: calm|happy|shock|smug|sad|greedy|sniff|sus|love, phase, run 0..1, rear 0..1 (stands up on hind legs, paws forward),
//       look:[x,y], blink, drool, egg, tongue, flip, squish (nose pressed flat), tears }
export function ratDraw(g, st, cw, ch) {
  const ph = st.phase || 0, run = st.run || 0, rear = st.rear || 0, m = st.mood || 'calm';
  if (st.flip) { g.translate(cw, 0); g.scale(-1, 1); }
  const F = '#5E5A6E', FD = '#48445A', FL = '#8A86A0', PK = '#FF9DB4', PKD = '#F07A98', LW = 10; g.strokeStyle = INK; g.lineWidth = LW;
  const bob = run ? -Math.abs(Math.sin(ph)) * 22 * run : 0;
  // tail (always from the hind end, curling behind)
  g.lineWidth = 16; g.strokeStyle = INK; const tw = Math.sin(ph * 1.7) * 30;
  const tail = () => { g.beginPath(); g.moveTo(250, 600 + bob); g.bezierCurveTo(120, 640 + tw, 40, 560, 70, 470 + tw * 0.6); g.stroke(); };
  tail(); g.lineWidth = 9; g.strokeStyle = PK; tail(); g.strokeStyle = INK; g.lineWidth = LW;
  // hind legs
  const foot = (x, y, back) => { g.fillStyle = back ? PKD : PK; g.beginPath(); g.ellipse(x, y, 46, 18, 0, 0, 7); g.fill(); g.stroke(); };
  const hsw = run ? Math.sin(ph) * 36 * run : 0;
  g.fillStyle = FD; g.beginPath(); g.ellipse(310 + hsw * 0.5, 620 + bob, 70, 80, 0.2, 0, 7); g.fill(); g.stroke(); foot(330 + hsw, 712, 1);
  // body + head rotate up when rearing (pivot at hindquarters)
  g.save(); g.translate(330, 640 + bob); g.rotate(-rear * 0.95); g.translate(-330, -640);
  // front legs (behind body)
  const fsw = run ? Math.sin(ph + 2) * 36 * run : 0;
  const frontLeg = (x0, back, off) => { g.fillStyle = back ? FD : F; g.lineWidth = LW;
    if (rear > 0.3) { const reach = Math.sin(ph * 3 + off) * 10 * (st.paw ? 1 : 0); g.beginPath(); g.moveTo(x0 - 20, 520); g.lineTo(x0 + 120 + reach, 500 - off * 20); g.lineTo(x0 + 120 + reach, 548 - off * 20); g.lineTo(x0 + 10, 570); g.closePath(); g.fill(); g.stroke(); g.fillStyle = back ? PKD : PK; g.beginPath(); g.ellipse(x0 + 136 + reach, 522 - off * 20, 26, 20, 0, 0, 7); g.fill(); g.stroke(); }
    else { g.beginPath(); g.moveTo(x0 - 22, 560); g.lineTo(x0 + 22, 560); g.lineTo(x0 + 14 + fsw, 700); g.lineTo(x0 - 14 + fsw, 700); g.closePath(); g.fill(); g.stroke(); g.fillStyle = back ? PKD : PK; g.beginPath(); g.ellipse(x0 + 10 + fsw, 710, 30, 14, 0, 0, 7); g.fill(); g.stroke(); } };
  frontLeg(590, 1, 1);
  // body
  g.fillStyle = F; g.beginPath(); g.ellipse(440, 540, 250, 150, -0.08, 0, 7); g.fill(); g.stroke();
  g.save(); g.beginPath(); g.ellipse(440, 540, 250, 150, -0.08, 0, 7); g.clip();
  g.fillStyle = FL; g.beginPath(); g.ellipse(470, 680, 240, 80, 0, 0, 7); g.fill();
  g.strokeStyle = 'rgba(30,26,48,0.28)'; g.lineWidth = 4; for (let i = 0; i < 46; i++) { const x = 230 + rnd(i) * 420, y = 420 + rnd(i * 3) * 200; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 14, y + 8); g.stroke(); }
  g.fillStyle = 'rgba(255,255,255,0.16)'; g.beginPath(); g.ellipse(420, 430, 170, 40, -0.1, 0, 7); g.fill();
  g.restore(); g.strokeStyle = INK; g.lineWidth = LW; g.beginPath(); g.ellipse(440, 540, 250, 150, -0.08, 0, 7); g.stroke();
  // head
  const sq = st.squish || 0;
  g.save(); g.translate(680, 430);
  // back ear
  g.fillStyle = PKD; g.beginPath(); g.ellipse(-40, -120, 62, 70, -0.3, 0, 7); g.fill(); g.stroke();
  g.fillStyle = F; g.beginPath(); g.moveTo(-110, -70); g.quadraticCurveTo(-60, -150, 60, -110); g.quadraticCurveTo(230 - sq * 30, -40, 270 - sq * 40, 30); g.quadraticCurveTo(200, 120, 40, 120); g.quadraticCurveTo(-120, 110, -130, 10); g.closePath(); g.fill(); g.stroke();
  // nose
  g.fillStyle = PK; g.beginPath(); g.ellipse(268 - sq * 40, 26, 24 + sq * 8, 20 + sq * 10, 0, 0, 7); g.fill(); g.stroke();
  // whiskers
  g.lineWidth = 4; const wk = st.mood === 'sniff' ? Math.sin(ph * 14) * 8 : 0; [[-14, 0], [0, 1], [14, 2]].forEach(([dy, i]) => { g.beginPath(); g.moveTo(230 - sq * 30, 40 + dy * 0.3); g.lineTo(340 - sq * 30, 18 + dy * 2.4 + wk); g.stroke(); g.beginPath(); g.moveTo(230 - sq * 30, 44 + dy * 0.3); g.lineTo(150, 70 + dy * 2.6 - wk); g.stroke(); });
  g.lineWidth = LW;
  // mouth
  const tk = st.talk ? Math.abs(Math.sin(ph * 6)) : 0; g.lineWidth = 8;
  if (m === 'shock' || tk > 0.1) { g.fillStyle = '#7A1E3A'; g.beginPath(); g.ellipse(190, 84, 26, m === 'shock' ? 30 : 10 + 20 * tk, 0, 0, 7); g.fill(); g.stroke(); }
  else if (m === 'happy' || m === 'smug' || m === 'love' || m === 'greedy') { g.beginPath(); g.moveTo(140, 76); g.quadraticCurveTo(190, 120, 236, 70); g.stroke(); g.fillStyle = '#FFFFFF'; g.fillRect(196, 80, 20, 26); g.strokeRect(196, 80, 20, 26); }
  else if (m === 'sad' || m === 'sus') { g.beginPath(); g.moveTo(150, 100); g.quadraticCurveTo(190, 80, 230, 96); g.stroke(); }
  else { g.beginPath(); g.moveTo(150, 86); g.quadraticCurveTo(190, 98, 230, 84); g.stroke(); }
  if (st.tongue) { g.fillStyle = '#FF6E8E'; g.beginPath(); g.ellipse(200, 116, 18, 26, 0.2, 0, 7); g.fill(); g.stroke(); }
  if (st.egg) { g.fillStyle = '#7FD3F2'; g.beginPath(); g.ellipse(236, 96, 40, 52, 0.4, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#4A8FB8'; [[226, 80], [246, 108], [220, 112]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); }); }
  if (st.drool) { const d = (ph * 0.6) % 1; g.fillStyle = '#BFE8FF'; g.lineWidth = 5; g.beginPath(); g.moveTo(206, 104); g.quadraticCurveTo(214, 150 + d * 80, 206, 170 + d * 90); g.quadraticCurveTo(196, 150 + d * 80, 206, 104); g.fill(); g.stroke(); }
  // eye (big)
  g.lineWidth = 8; const ex = 90, ey = -20;
  if (st.blink || m === 'happy' || m === 'love') { if (m === 'love') { g.fillStyle = '#FF3B6B'; g.beginPath(); g.moveTo(ex, ey + 30); g.bezierCurveTo(ex - 60, ey - 10, ex - 30, ey - 50, ex, ey - 20); g.bezierCurveTo(ex + 30, ey - 50, ex + 60, ey - 10, ex, ey + 30); g.fill(); g.stroke(); } else { g.lineWidth = 9; g.beginPath(); g.moveTo(ex - 32, ey + 6); g.quadraticCurveTo(ex, ey - 26, ex + 32, ey + 6); g.stroke(); } }
  else { const r = m === 'shock' ? 44 : m === 'greedy' ? 40 : 36; g.fillStyle = '#FFFFFF'; g.beginPath(); g.ellipse(ex, ey, r, r * 1.12, 0, 0, 7); g.fill(); g.stroke(); const [lx, ly] = st.look || [0.4, 0]; g.fillStyle = INK; g.beginPath(); g.arc(ex + lx * 14, ey + ly * 14, m === 'shock' ? 13 : 20, 0, 7); g.fill(); g.fillStyle = '#FFF'; g.beginPath(); g.arc(ex + lx * 14 - 7, ey + ly * 14 - 8, 7, 0, 7); g.fill();
    if (m === 'smug' || m === 'sus' || m === 'sad') { g.fillStyle = F; g.fillRect(ex - r - 6, ey - r * 1.3, 2 * r + 12, r * (m === 'sus' ? 1.15 : 1.0)); g.lineWidth = 8; g.beginPath(); g.moveTo(ex - r, ey - r * (m === 'sus' ? 0.15 : 0.3)); g.lineTo(ex + r, ey - r * (m === 'sus' ? 0.15 : 0.3)); g.stroke(); }
    if (m === 'greedy') { g.fillStyle = '#FFD23E'; g.font = '900 34px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$', ex + lx * 14, ey + ly * 14 + 2); } }
  // brow
  g.lineWidth = 10; g.beginPath(); if (m === 'shock') { g.moveTo(ex - 36, ey - 72); g.lineTo(ex + 36, ey - 82); } else if (m === 'smug' || m === 'sus') { g.moveTo(ex - 40, ey - 52); g.lineTo(ex + 36, ey - 66); } else if (m === 'sad') { g.moveTo(ex - 36, ey - 70); g.lineTo(ex + 34, ey - 56); } else { g.moveTo(ex - 34, ey - 60); g.lineTo(ex + 34, ey - 62); } g.stroke();
  if (st.tears) { g.fillStyle = '#7FD3F2'; g.lineWidth = 5; const d = (ph * 0.8) % 1; g.beginPath(); g.ellipse(ex + 10, ey + 50 + d * 60, 10, 16, 0, 0, 7); g.fill(); g.stroke(); }
  // cheek
  g.fillStyle = '#FF8FB1'; g.globalAlpha = 0.5; g.beginPath(); g.ellipse(120, 60, 30, 18, 0, 0, 7); g.fill(); g.globalAlpha = 1;
  // front ear
  g.lineWidth = LW; g.fillStyle = F; g.beginPath(); g.ellipse(-60, -96, 74, 82, -0.35, 0, 7); g.fill(); g.stroke(); g.fillStyle = PK; g.beginPath(); g.ellipse(-56, -92, 46, 54, -0.35, 0, 7); g.fill();
  g.restore();
  frontLeg(530, 0, 0);
  g.restore();
  // front hind leg + foot
  g.fillStyle = F; g.beginPath(); g.ellipse(330 - hsw * 0.5, 640 + bob, 66, 70, 0.3, 0, 7); g.fill(); g.stroke(); foot(370 - hsw, 716, 0);
}

// ── BIRD (superb fairy-wren, side view facing right; canvas 600 x 600, ground y 580) ──
export function birdDraw(g, st, cw, ch) {
  const m = st.mood || 'calm', ph = st.phase || 0, flap = st.flap || 0; if (st.flip) { g.translate(cw, 0); g.scale(-1, 1); }
  g.strokeStyle = INK; g.lineWidth = 8; const B = '#2F7BF2', BL = '#6FD0FF', DK = '#1F2A48';
  g.lineWidth = 6; [[280, 0], [320, 1]].forEach(([x]) => { g.beginPath(); g.moveTo(x, 470); g.lineTo(x - 4, 575); g.stroke(); });
  g.lineWidth = 8;
  // tail (cocked up)
  g.fillStyle = DK; g.beginPath(); g.moveTo(200, 400); g.lineTo(90, 150); g.lineTo(140, 140); g.lineTo(240, 380); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#C9D2E0'; g.beginPath(); g.ellipse(290, 400, 130, 100, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#3B4A70'; g.beginPath(); g.ellipse(250, 370, 90, 60, -0.3, 0, 7); g.fill(); g.stroke();
  // wing flap
  const a = flap ? Math.sin(ph * 3) : 0; g.fillStyle = DK; g.beginPath(); g.moveTo(240, 360); g.quadraticCurveTo(180, 300 - a * 160, 120 + a * 20, 260 - a * 190); g.quadraticCurveTo(220, 380, 320, 400); g.closePath(); g.fill(); g.stroke();
  // head
  g.fillStyle = B; g.beginPath(); g.arc(380, 250, 92, 0, 7); g.fill(); g.stroke(); g.fillStyle = BL; g.beginPath(); g.ellipse(390, 200, 60, 34, 0, 0, 7); g.fill(); g.fillStyle = DK; g.fillRect(330, 240, 120, 22);
  const open = m === 'shock' || m === 'angry' ? 0.6 : 0; g.fillStyle = '#2A2A30'; g.beginPath(); g.moveTo(462, 250); g.lineTo(540, 262 - open * 30); g.lineTo(466, 272); g.closePath(); g.fill(); g.stroke(); if (open) { g.beginPath(); g.moveTo(466, 276); g.lineTo(532, 300); g.lineTo(462, 290); g.closePath(); g.fill(); g.stroke(); }
  const r = m === 'shock' ? 26 : 20; g.fillStyle = '#FFF'; g.lineWidth = 6; g.beginPath(); g.arc(410, 236, r, 0, 7); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(416, 236, 9, 0, 7); g.fill();
  g.lineWidth = 8; g.beginPath(); if (m === 'angry') { g.moveTo(380, 186); g.lineTo(440, 210); } else if (m === 'shock') { g.moveTo(384, 190); g.lineTo(438, 182); } g.stroke();
}

// ── textures ──
const leafTex = () => WD.canvasTex('leafLitter', 512, 512, (g, w, h) => { g.fillStyle = '#B07A4A'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2400; i++) { g.fillStyle = 'rgba(80,50,30,0.25)'; g.fillRect(rnd(i) * w, rnd(i * 3) * h, 3, 3); }
  const C = ['#C98A4A', '#D9A35A', '#9A5E36', '#E0B470', '#A86A3A', '#7FA060'];
  for (let i = 0; i < 380; i++) { const x = rnd(i * 2.1) * w, y = rnd(i * 4.7) * h; g.save(); g.translate(x, y); g.rotate(rnd(i * 9) * 6.28); g.fillStyle = C[Math.floor(rnd(i * 7) * 6)]; g.beginPath(); g.ellipse(0, 0, 18 + rnd(i) * 12, 5 + rnd(i * 5) * 3, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(60,36,20,0.5)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-18, 0); g.lineTo(18, 0); g.stroke(); g.restore(); } }, [10, 10]);
const barkTex = () => WD.canvasTex('gumBark', 256, 512, (g, w, h) => { g.fillStyle = '#EDE6DA'; g.fillRect(0, 0, w, h); const C = ['#D8CDBB', '#C9BBA4', '#E8D8B8', '#BFC8C0', '#F2EEE6']; for (let i = 0; i < 70; i++) { g.fillStyle = C[i % 5]; g.beginPath(); g.ellipse(rnd(i) * w, rnd(i * 3) * h, 20 + rnd(i * 5) * 40, 50 + rnd(i * 7) * 80, 0, 0, 7); g.fill(); } g.strokeStyle = 'rgba(120,100,80,0.25)'; g.lineWidth = 2; for (let i = 0; i < 30; i++) { const x = rnd(i * 11) * w; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 6, h); g.stroke(); } }, [1, 2]);
const wireTex = () => WD.canvasTex('mesh', 256, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = '#E8EEF4'; g.lineWidth = 7; for (let i = 0; i <= 10; i++) { g.beginPath(); g.moveTo(i * 25.6, 0); g.lineTo(i * 25.6, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 25.6); g.lineTo(w, i * 25.6); g.stroke(); } g.lineWidth = 16; g.strokeRect(0, 0, w, h); });

// gum tree: pale smooth trunk, a few branches, sparse blue-green canopy clumps
function gum(s = 1, seed = 1) {
  const g = new THREE.Group(), bark = M({ map: barkTex(), roughness: 0.7 }), lm = M({ color: '#5E9E6E', roughness: 0.8 }), lm2 = M({ color: '#7FB48A', roughness: 0.8 });
  cyl(0.16 * s, 0.26 * s, 6 * s, bark, 0, 3 * s, 0, g, 14);
  for (let i = 0; i < 4; i++) { const b = cyl(0.05 * s, 0.09 * s, 2.2 * s, bark, 0, 0, 0, g, 8); const a = rnd(seed * 7 + i) * 6.28; b.position.set(Math.cos(a) * 0.6 * s, (4.4 + i * 0.5) * s, Math.sin(a) * 0.6 * s); b.rotation.set(Math.sin(a) * 0.7, 0, -Math.cos(a) * 0.7); }
  for (let i = 0; i < 9; i++) { const a = rnd(seed * 13 + i) * 6.28, r = 0.6 + rnd(i * 3 + seed) * 1.3; const c = new THREE.Mesh(new THREE.IcosahedronGeometry((0.55 + rnd(i * 5 + seed) * 0.45) * s, 1), i % 2 ? lm : lm2); c.position.set(Math.cos(a) * r * s, (5.4 + rnd(i * 9 + seed) * 1.8) * s, Math.sin(a) * r * s); c.scale.y = 0.7; c.castShadow = true; g.add(c); }
  return g;
}
function fern(s = 1, seed = 1) { const g = new THREE.Group(), m = M({ color: '#3F9A48', roughness: 0.8, side: THREE.DoubleSide }); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28 + rnd(seed + i) * 0.4; const f = new THREE.Mesh(new THREE.PlaneGeometry(0.16 * s, 0.7 * s), m); f.position.set(Math.cos(a) * 0.22 * s, 0.3 * s, Math.sin(a) * 0.22 * s); f.rotation.set(0, -a + Math.PI / 2, 0); f.rotateX(0.7); f.castShadow = true; g.add(f); } return g; }

// sneaker (local: toe towards +x), col = upper colour
export function sneaker(col = '#FFD23E', sole = '#FFFFFF', stripe = '#E8243C', gold = false) {
  const g = new THREE.Group(), up = gold ? new THREE.MeshStandardMaterial({ color: col, metalness: 0.85, roughness: 0.22, emissive: '#7A5200', emissiveIntensity: 0.25 }) : M({ color: col, roughness: 0.55 }), so = M({ color: sole, roughness: 0.5 }), st = M({ color: stripe, roughness: 0.5 });
  box(0.34, 0.05, 0.13, so, 0, 0.025, 0, g); const toe = sph(0.07, up, 0.12, 0.07, 0, g, 16, 10); toe.scale.set(1.2, 0.8, 0.9);
  box(0.22, 0.12, 0.12, up, -0.03, 0.1, 0, g); box(0.1, 0.2, 0.12, up, -0.12, 0.13, 0, g); box(0.18, 0.03, 0.125, st, -0.02, 0.11, 0, g);
  box(0.06, 0.02, 0.09, so, 0.02, 0.165, 0, g);
  return g;
}

// ── BUSH ──
export function bush(E) {
  const scene = new THREE.Scene();
  WD.sky(scene, { top: '#2E8AE8', horizon: '#D2ECFF' });
  const sun = WD.sunlight(scene, E, { col: '#FFF0D2', i: 2.9, pos: [5, 9, 7], target: [0, 0.3, 0], box: 6, sky: '#CFE6FF', ground: '#B08A5A', hemi: 1.25, env: 0.3 });
  WD.clouds(scene, [[-30, 24, -90, 16], [25, 30, -100, 20], [70, 22, -90, 14]]);
  WD.hills(scene, { z: -90, col: '#6FA870', list: [[-50, -100, 50, 12], [30, -110, 70, 16], [100, -100, 50, 10]] });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), M({ map: leafTex(), roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  // trees
  [[-2.6, -3.2, 1.0, 1], [3.2, -5.5, 1.2, 2], [-5.5, -9, 1.3, 3], [1.0, -11, 1.4, 4], [6.5, -10, 1.2, 5], [-9, -4, 1.1, 6], [9, -3, 1.1, 7], [-3.5, -16, 1.5, 8], [5, -18, 1.5, 9], [-12, -14, 1.4, 10], [12, -15, 1.4, 11], [-1.8, 5, 1.1, 12], [3.8, 4, 1.1, 13]].forEach(([x, z, s, i]) => { const t = gum(s, i); t.position.set(x, 0, z); t.rotation.y = rnd(i) * 6; scene.add(t); });
  for (let i = 0; i < 26; i++) { const f = fern(0.8 + rnd(i * 3) * 0.7, i); const a = rnd(i * 5) * 6.28, r = 1.6 + rnd(i * 7) * 7; f.position.set(Math.cos(a) * r, 0, Math.sin(a) * r - 2); if (Math.hypot(f.position.x, f.position.z) < 2.8 && f.position.z > -1.2) continue; scene.add(f); }
  const rockM = M({ color: '#A8A49A', roughness: 0.9 }); for (let i = 0; i < 10; i++) { const r = new THREE.Mesh(new THREE.DodecahedronGeometry(0.2 + rnd(i * 2) * 0.35, 0), rockM); const a = rnd(i * 11) * 6.28, d = 1.4 + rnd(i * 13) * 6; r.position.set(Math.cos(a) * d, 0.08, Math.sin(a) * d - 1); r.rotation.set(rnd(i), rnd(i * 2), 0); r.castShadow = r.receiveShadow = true; scene.add(r); }
  // fallen log (left back)
  const log = cyl(0.22, 0.26, 3.2, M({ map: barkTex(), color: '#C9B89A' }), -1.6, 0.22, -1.6, scene, 16); log.rotation.z = Math.PI / 2; log.rotation.y = 0.5;
  // TUNNEL (bright green tube, axis along x, entrance at +x), with a boring grey pellet inside
  const tunnel = new THREE.Group(); scene.add(tunnel);
  const tub = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.9, 28, 1, true), new THREE.MeshStandardMaterial({ color: '#2FCB5A', roughness: 0.45, side: THREE.DoubleSide })); tub.rotation.z = Math.PI / 2; tub.position.y = 0.17; tub.castShadow = tub.receiveShadow = true; tunnel.add(tub);
  const inner = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.165, 0.9, 28, 1, true), new THREE.MeshStandardMaterial({ color: '#1C5A30', roughness: 0.8, side: THREE.BackSide })); inner.rotation.z = Math.PI / 2; inner.position.y = 0.17; tunnel.add(inner);
  [-0.45, 0.45].forEach((x) => { const rim = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.018, 8, 28), M({ color: '#1FA048' })); rim.rotation.y = Math.PI / 2; rim.position.set(x, 0.17, 0); tunnel.add(rim); });
  const pellet = box(0.07, 0.04, 0.05, M({ color: '#9A948A', roughness: 1 }), -0.1, 0.03, 0, tunnel);
  tunnel.position.set(0, 0, 0);
  // CAGE (steel mesh box) with a hinged lid, peanut-butter ball inside
  const cage = new THREE.Group(); scene.add(cage);
  const meshM = new THREE.MeshStandardMaterial({ map: wireTex(), transparent: true, alphaTest: 0.3, side: THREE.DoubleSide, metalness: 0.35, roughness: 0.3, color: '#FFFFFF' });
  const CS = 0.3; [[0, CS / 2, CS / 2, 0], [0, CS / 2, -CS / 2, 0], [CS / 2, CS / 2, 0, Math.PI / 2], [-CS / 2, CS / 2, 0, Math.PI / 2]].forEach(([x, y, z, ry]) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(CS, CS), meshM); p.position.set(x, y, z); p.rotation.y = ry; p.castShadow = true; cage.add(p); });
  const bot = new THREE.Mesh(new THREE.PlaneGeometry(CS, CS), meshM); bot.rotation.x = -Math.PI / 2; bot.position.y = 0.005; cage.add(bot);
  const hinge = new THREE.Group(); hinge.position.set(0, CS, -CS / 2); cage.add(hinge); const lid = new THREE.Mesh(new THREE.PlaneGeometry(CS, CS), meshM); lid.rotation.x = -Math.PI / 2; lid.position.set(0, 0, CS / 2); hinge.add(lid);
  const frameM = M({ color: '#C9D2DC', metalness: 0.8, roughness: 0.25 }); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => box(0.016, CS, 0.016, frameM, a * CS / 2, CS / 2, b * CS / 2, cage));
  const pbM = new THREE.MeshStandardMaterial({ color: '#9A5A24', roughness: 0.18, metalness: 0.05, emissive: '#3A1C06', emissiveIntensity: 0.3 });
  const pb = sph(0.115, pbM, 0, 0.125, 0, cage, 24, 16); pb.scale.set(1, 0.85, 1); const swirl = sph(0.05, pbM, 0.02, 0.19, 0.01, cage, 16, 10); swirl.scale.set(1, 0.7, 1); pb.visible = false; swirl.visible = false;
  // jar (open, empty) sitting beside the cage — label PEANUT BUTTER
  const jar = new THREE.Group(); scene.add(jar); cyl(0.09, 0.09, 0.2, new THREE.MeshStandardMaterial({ color: '#D99A4E', roughness: 0.3 }), 0, 0.1, 0, jar, 24);
  const lab = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.092, 0.11, 24, 1, true), M({ map: WD.canvasTex('pbLabel', 512, 128, (x) => { x.fillStyle = '#E8243C'; x.fillRect(0, 0, 512, 128); x.fillStyle = '#FFE14A'; x.font = '900 40px Inter'; x.textAlign = 'center'; x.textBaseline = 'middle'; [128, 384].forEach((cx) => { x.fillText('PEANUT', cx, 40); x.fillText('BUTTER', cx, 90); }); }) })); lab.position.y = 0.1; jar.add(lab);
  cyl(0.095, 0.095, 0.04, M({ color: '#E8243C' }), 0, 0.22, 0, jar, 24);
  // jar INSIDE the cage (open, brown peanut butter dome), label faces +z
  const cjar = new THREE.Group(); cage.add(cjar); cyl(0.1, 0.1, 0.2, new THREE.MeshStandardMaterial({ color: '#B06A28', roughness: 0.25 }), 0, 0.1, 0, cjar, 24);
  const clab = new THREE.Mesh(new THREE.CylinderGeometry(0.102, 0.102, 0.12, 24, 1, true), M({ map: WD.canvasTex('pbLabel2', 512, 128, (x) => { x.fillStyle = '#E8243C'; x.fillRect(0, 0, 512, 128); x.fillStyle = '#FFE14A'; x.font = '900 40px Inter'; x.textAlign = 'center'; x.textBaseline = 'middle'; [128, 384].forEach((cx) => { x.fillText('PEANUT', cx, 40); x.fillText('BUTTER', cx, 90); }); }) })); clab.position.y = 0.1; clab.rotation.y = -Math.PI / 2; cjar.add(clab);
  const dome = sph(0.098, pbM, 0, 0.2, 0, cjar, 24, 12); dome.scale.set(1, 0.55, 1); const dtip = sph(0.04, pbM, 0.01, 0.245, 0.01, cjar, 12, 8); dtip.scale.set(1, 1.3, 1);
  // gold PADLOCK on the front face
  const gold = new THREE.MeshStandardMaterial({ color: '#FFC21A', metalness: 0.85, roughness: 0.25, emissive: '#6A4800', emissiveIntensity: 0.3 });
  const lock = new THREE.Group(); box(0.1, 0.085, 0.035, gold, 0, 0, 0, lock); const sh = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.009, 8, 20, Math.PI), M({ color: '#D8DEE6', metalness: 0.9, roughness: 0.2 })); sh.position.y = 0.042; lock.add(sh); const kh = new THREE.Mesh(new THREE.CircleGeometry(0.012, 12), M({ color: '#1F1C33' })); kh.position.set(0, -0.005, 0.019); lock.add(kh);
  lock.position.set(0.06, 0.24, CS / 2 + 0.03); cage.add(lock);
  // NEST on a low branch (gum at -2.6,-3.2): a branch stub + nest + 3 blue eggs
  const nest = new THREE.Group(); scene.add(nest);
  const br = cyl(0.05, 0.07, 1.6, M({ map: barkTex() }), -0.6, 0, 0, nest, 8); br.rotation.z = Math.PI / 2;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.07, 8, 20), M({ color: '#8A5E34', roughness: 1 })); ring.rotation.x = Math.PI / 2; ring.position.y = 0.08; ring.castShadow = true; nest.add(ring);
  const eggM = M({ color: '#7FD3F2', roughness: 0.4 }); const eggs = [[-0.05, 0.02], [0.05, 0.03], [0, -0.05]].map(([x, z]) => { const e = sph(0.045, eggM, x, 0.09, z, nest, 14, 10); e.scale.set(1, 1.3, 1); return e; });
  nest.position.set(-2.0, 1.55, -2.9); nest.eggs = eggs;
  // light rays sprite (for "five stars")
  const rays = new THREE.Mesh(new THREE.CircleGeometry(1.4, 40), new THREE.MeshBasicMaterial({ map: WD.canvasTex('raysY', 512, 512, (x) => { x.translate(256, 256); for (let i = 0; i < 16; i++) { x.rotate(Math.PI / 8); x.fillStyle = i % 2 ? 'rgba(255,225,74,0.85)' : 'rgba(255,255,255,0.0)'; x.beginPath(); x.moveTo(0, 0); x.lineTo(256, -50); x.lineTo(256, 50); x.closePath(); x.fill(); } }), transparent: true, depthWrite: false, toneMapped: false })); rays.visible = false; scene.add(rays);
  return { scene, sun, tunnel, cage, lid: hinge, pb, jar, nest, rays, pellet,
    reset() { tunnel.visible = true; tunnel.position.set(0, 0, 0); tunnel.rotation.set(0, 0, 0); cage.visible = true; cage.position.set(0.68, 0, 0); cage.rotation.set(0, 0, 0); hinge.rotation.x = 0; jar.visible = false; nest.visible = true; eggs.forEach((e) => (e.visible = true)); rays.visible = false; pellet.visible = true; } };
}

// ── STORE (modern sneaker store; back wall z -4, pedestals at x -0.9 (GOLD, SOLD OUT) and x 0.6 (plain), counter right) ──
export function store(E) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#F4F1EA'); scene.environment = E.envMap; scene.environmentIntensity = 0.45;
  const W = 9, D = 8, H = 4;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D + 4), M({ map: WD.T.planks('#D9B48A', [3, 4]), roughness: 0.5 })); floor.rotation.x = -Math.PI / 2; floor.position.z = -D / 2 + 2; floor.receiveShadow = true; scene.add(floor);
  // back wall: teal with a lit shoe grid
  const shoeWall = WD.canvasTex('shoeWall', 1024, 512, (g, w, h) => { g.fillStyle = '#1FA3A8'; g.fillRect(0, 0, w, h); for (let r = 0; r < 4; r++) for (let c = 0; c < 8; c++) { const x = 24 + c * 125, y = 30 + r * 120; g.fillStyle = '#F7F4EE'; g.fillRect(x, y + 70, 110, 10); const C = ['#E8243C', '#FFD23E', '#2466D8', '#8C4FC9', '#FF8A1C', '#2FCB5A', '#FF5FA2', '#1F1C33']; g.fillStyle = C[(r * 3 + c) % 8]; g.beginPath(); g.moveTo(x + 10, y + 64); g.lineTo(x + 10, y + 22); g.quadraticCurveTo(x + 24, y + 14, x + 36, y + 30); g.quadraticCurveTo(x + 70, y + 32, x + 96, y + 52); g.lineTo(x + 98, y + 64); g.closePath(); g.fill(); g.strokeStyle = '#1F1C33'; g.lineWidth = 3; g.stroke(); g.fillStyle = '#FFFFFF'; g.fillRect(x + 8, y + 62, 92, 9); g.strokeRect(x + 8, y + 62, 92, 9); g.strokeStyle = '#FFFFFF'; g.lineWidth = 4; g.beginPath(); g.moveTo(x + 30, y + 44); g.lineTo(x + 70, y + 50); g.stroke(); } });
  box(W, H, 0.2, M({ map: shoeWall, roughness: 0.6 }), 0, H / 2, -D / 2, scene);
  [-1, 1].forEach((s) => box(0.2, H, D + 2, M({ color: '#F7F4EE' }), s * W / 2, H / 2, -D / 2 + 1, scene));
  box(W, 0.2, D + 2, M({ color: '#FFFFFF' }), 0, H, -D / 2 + 1, scene);
  // neon sign KICKS
  const neon = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.7), new THREE.MeshBasicMaterial({ map: WD.canvasTex('neonK', 700, 190, (x) => { x.clearRect(0, 0, 700, 190); x.shadowColor = '#FF5FA2'; x.shadowBlur = 30; x.fillStyle = '#FFD1E6'; x.font = '900 150px Inter'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('KICKS', 350, 100); }), transparent: true, toneMapped: false })); neon.position.set(0, 3.4, -D / 2 + 0.12); scene.add(neon);
  // lights
  const key = new THREE.DirectionalLight('#FFF1D8', 2.4); key.position.set(3, 6, 5); key.target.position.set(0, 0.5, -1.5); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 0.5, far: 30 }); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.02; key.shadow.camera.updateProjectionMatrix(); scene.add(key, key.target);
  scene.add(new THREE.HemisphereLight('#FFFFFF', '#C8A880', 1.3));
  for (let i = 0; i < 3; i++) box(1.6, 0.04, 0.4, glow('#FFFFFF', 1.6), -2.5 + i * 2.5, H - 0.12, -1.5, scene);
  // pedestals
  const ped = (x, col) => { const p = new THREE.Group(); cyl(0.42, 0.46, 1.0, M({ color: col, roughness: 0.4 }), 0, 0.5, 0, p, 32); cyl(0.46, 0.46, 0.05, M({ color: '#FFFFFF' }), 0, 1.02, 0, p, 32); p.position.set(x, 0, -1.8); scene.add(p); return p; };
  const pGold = ped(-0.9, '#1F1C33'), pPlain = ped(0.75, '#F7F4EE');
  const goldPair = new THREE.Group(); [-0.08, 0.08].forEach((z, i) => { const s = sneaker('#FFC21A', '#FFFFFF', '#FFFFFF', true); s.position.set(i * 0.06, 0, z); goldPair.add(s); }); goldPair.position.set(-0.9, 1.045, -1.8); goldPair.rotation.y = 0.5; goldPair.scale.setScalar(1.5); scene.add(goldPair);
  const plainPair = new THREE.Group(); [-0.08, 0.08].forEach((z, i) => { const s = sneaker('#B9A98A', '#EDE6DA', '#8A7A5E'); s.position.set(i * 0.06, 0, z); plainPair.add(s); }); plainPair.position.set(0.75, 1.045, -1.8); plainPair.rotation.y = -0.4; plainPair.scale.setScalar(1.5); scene.add(plainPair);
  // spotlight halo over the gold pair
  const halo = new THREE.Mesh(new THREE.CircleGeometry(0.75, 40), new THREE.MeshBasicMaterial({ map: WD.canvasTex('haloG', 256, 256, (x) => { const r = x.createRadialGradient(128, 128, 10, 128, 128, 128); r.addColorStop(0, 'rgba(255,230,120,0.9)'); r.addColorStop(1, 'rgba(255,230,120,0)'); x.fillStyle = r; x.fillRect(0, 0, 256, 256); }), transparent: true, depthWrite: false, toneMapped: false })); halo.position.set(-0.9, 1.35, -2.25); scene.add(halo);
  // SOLD OUT sign (drops onto the gold pedestal)
  const sold = new THREE.Group(); const sp = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.42), new THREE.MeshBasicMaterial({ map: WD.canvasTex('soldOut', 512, 240, (x) => { x.fillStyle = '#E8243C'; x.beginPath(); x.roundRect(4, 4, 504, 232, 28); x.fill(); x.strokeStyle = '#FFFFFF'; x.lineWidth = 14; x.beginPath(); x.roundRect(18, 18, 476, 204, 20); x.stroke(); x.fillStyle = '#FFFFFF'; x.font = '900 104px Inter'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('SOLD OUT', 256, 124); }), side: THREE.DoubleSide, toneMapped: false })); sold.add(sp); sp.castShadow = true;
  cyl(0.012, 0.012, 0.35, M({ color: '#C9D2DC', metalness: 0.8 }), 0, -0.36, 0, sold, 8); scene.add(sold);
  // counter + register (right)
  const counter = new THREE.Group(); box(2.0, 1.05, 0.7, M({ color: '#FF5FA2', roughness: 0.5 }), 0, 0.525, 0, counter); box(2.1, 0.06, 0.8, M({ color: '#FFFFFF', roughness: 0.3 }), 0, 1.08, 0, counter);
  const reg = new THREE.Group(); box(0.4, 0.06, 0.3, M({ color: '#2A2A33' }), 0, 0.03, 0, reg); const scr = box(0.36, 0.24, 0.03, M({ color: '#2A2A33' }), 0, 0.2, -0.05, reg); scr.rotation.x = -0.25; const sc2 = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.2), glow('#38D9FF', 0.9)); sc2.position.set(0, 0.205, -0.03); sc2.rotation.x = -0.25; reg.add(sc2); reg.position.set(0.4, 1.11, 0); counter.add(reg);
  counter.position.set(2.6, 0, -0.6); counter.rotation.y = -0.5; scene.add(counter);
  // plants + bench
  [[-3.6, -3.2], [3.7, -3.3]].forEach(([x, z]) => { const p = new THREE.Group(); cyl(0.25, 0.2, 0.5, M({ color: '#FFFFFF' }), 0, 0.25, 0, p); for (let i = 0; i < 6; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), M({ color: '#3FA650' })); l.position.set((rnd(i) - 0.5) * 0.4, 0.7 + rnd(i * 3) * 0.5, (rnd(i * 5) - 0.5) * 0.4); l.castShadow = true; p.add(l); } p.position.set(x, 0, z); scene.add(p); });
  const bench = box(1.6, 0.45, 0.5, M({ color: '#FFD23E', roughness: 0.5 }), -2.8, 0.225, -0.6, scene);
  // confetti not here (2D overlay)
  return { scene, goldPair, plainPair, sold, halo, counter, pGold, pPlain,
    reset() { sold.visible = false; sold.position.set(-0.9, 1.78, -2.08); sold.rotation.set(0, 0.0, 0); goldPair.visible = plainPair.visible = true; plainPair.position.set(0.75, 1.045, -1.8); plainPair.rotation.set(0, -0.4, 0); halo.visible = true; } };
}
