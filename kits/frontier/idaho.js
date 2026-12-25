// Idaho 1885: green mountains, pines, a glittering silver crag; judge's bench; town welcome sign.
import * as THREE from 'three';
import { canvasTex, mat, sky, clouds, sunlight, T } from './core/world.js';
import * as F from './core/frontier.js';
const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const box = (w, h, d, m, x, y, z, p) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; p.add(b); return b; };
/** list: [x, z, scale][] -> instanced pines (4 draw calls) */
export function pines(list, tint = 1) {
  const g = new THREE.Group(), q = new THREE.Quaternion(), m4 = new THREE.Matrix4();
  [['#3E7F4B', 1.25, 1.9, 1.7], ['#4C9257', 1.0, 1.7, 2.8], ['#62A867', 0.7, 1.5, 3.8], ['#6B4A32', 0.16, 1.4, 0.6]].forEach(([c, r, h, y], k) => {
    const geo = k < 3 ? new THREE.ConeGeometry(r, h, 9) : new THREE.CylinderGeometry(r, r * 1.2, h, 7);
    const im = new THREE.InstancedMesh(geo, mat({ color: new THREE.Color(c).multiplyScalar(tint), flatShading: true }), list.length);
    list.forEach(([x, z, s, y0 = 0], i) => { q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), i); m4.compose(new THREE.Vector3(x, y0 + y * s, z), q, new THREE.Vector3(s, s, s)); im.setMatrixAt(i, m4); });
    im.castShadow = im.receiveShadow = true; im.frustumCulled = false; g.add(im); });
  return g;
}
export const spots = (n, seed, x0, x1, z0, z1, gap = 0) => Array.from({ length: n }, (_, i) => { let x = x0 + rnd(i * 3.3 + seed) * (x1 - x0); if (Math.abs(x) < gap) x = x < 0 ? -gap - rnd(i) * 3 : gap + rnd(i) * 3; return [x, z0 + rnd(i * 7.7 + seed) * (z1 - z0), 0.9 + rnd(i * 5.1) * 1.1]; });
function mountain(r, h, seed, col = '#6F8FB8') {
  const geo = new THREE.ConeGeometry(r, h, 11, 5), p = geo.attributes.position; const cs = [], c = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), k = 1 + Math.sin(a * 3 + seed + y * 0.1) * 0.16; p.setX(i, x * k); p.setZ(i, z * k); const f = y / h + 0.5 + Math.sin(a * 5) * 0.06; c.set(f > 0.62 ? '#F4F8FF' : f > 0.3 ? col : '#5E8F6A'); cs.push(c.r, c.g, c.b); }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(cs, 3)); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.9 })); m.position.y = h / 2 - 2; return m;
}
export function backdrop(scene, mode = 'day') {
  [[-45, -110, 42, 46], [22, -130, 50, 60], [80, -110, 40, 42], [-110, -90, 44, 40]].forEach(([x, z, r, h], i) => { const m = mountain(r, h, i * 2, mode === 'dusk' ? '#8A6FA8' : '#6F8FB8'); m.position.x = x; m.position.z = z; scene.add(m); (scene.userData.mt = scene.userData.mt || []).push(m); });
}
export function valley(E, { mode = 'day', trees = true, gap = 5 } = {}) {
  const scene = new THREE.Scene(), dusk = mode === 'dusk';
  sky(scene, dusk ? { top: '#4A4FA8', horizon: '#FFB07A', ground: '#FFB07A' } : { top: '#1F78E0', horizon: '#BFE6FA', ground: '#BFE6FA' });
  const sun = sunlight(scene, E, dusk ? { col: '#FFB27A', i: 2.6, pos: [-10, 9, 9], box: 16, sky: '#C9B4E8', ground: '#6A7A4A', hemi: 1.1 } : { col: '#FFF3DC', i: 2.9, pos: [-8, 13, 9], box: 16, sky: '#DCEEFF', ground: '#7A9A5A', hemi: 1.2, env: 0.45 });
  clouds(scene, [[-34, 34, -140, 20], [18, 44, -150, 24], [60, 30, -130, 16]], dusk ? '#FFD0B0' : '#FFFFFF');
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), mat({ map: T.grass(dusk ? '#7FA050' : '#7DBB57', [70, 70]) })); gr.rotation.x = -Math.PI / 2; gr.receiveShadow = true; scene.add(gr);
  backdrop(scene, mode);
  if (trees) scene.add(pines(spots(70, 4, -34, 34, -60, -8, gap)));
  return { scene, sun };
}
/** the silver crag: a jagged pinnacle; flat top at y = h. `.h` */
let SV = null;
/** two shiny silver materials with their own reflections */
const chrome = (tint, k) => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 40, 256);
  [[0, '#FFFFFF'], [0.2, tint], [0.4, '#FFFFFF'], [0.5, '#5B7396'], [0.6, '#2F4364'], [0.7, '#8FA9CC'], [0.86, '#E9F2FF'], [1, '#7F97BA']].forEach(([a, b]) => gr.addColorStop(a, b)); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  g.filter = 'blur(7px)'; g.fillStyle = '#FFFFFF'; g.beginPath(); g.ellipse(88, 74, 44, 22, -0.6, 0, 7); g.fill(); g.filter = 'none'; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
export const SILVER = () => SV || (SV = ['#C4D6EE', '#DCE8F8'].map((c, i) => new THREE.MeshMatcapMaterial({ matcap: chrome(c, i), toneMapped: false })));
/** lumpy nugget */
export const lump = (r = 1, seed = 1) => { const g = new THREE.IcosahedronGeometry(r, 3), p = g.attributes.position, v = new THREE.Vector3(), n = new THREE.Vector3(), nn = g.attributes.normal; const f = (v) => 1 + 0.17 * Math.sin(v.x * 3.1 / r + seed) * Math.cos(v.y * 2.7 / r + seed * 2) + 0.13 * Math.sin(v.z * 4.3 / r + seed * 3 + v.x * 2 / r);
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = f(v), e = 0.06 * r, o = v.clone().multiplyScalar(k), a = new THREE.Vector3(-v.y - v.z, v.x, v.x).normalize(), b = v.clone().cross(a).normalize(), pa = v.clone().addScaledVector(a, e).setLength(r), pb = v.clone().addScaledVector(b, e).setLength(r); pa.multiplyScalar(f(pa)).sub(o); pb.multiplyScalar(f(pb)).sub(o); n.crossVectors(pa, pb).normalize(); if (n.dot(v) < 0) n.negate(); p.setXYZ(i, o.x, o.y, o.z); nn.setXYZ(i, n.x, n.y, n.z); }
  return g; };
const BAR = () => { const g = new THREE.BoxGeometry(2.6, 0.8, 1.3).toNonIndexed(), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) { p.setX(i, p.getX(i) * 0.84); p.setZ(i, p.getZ(i) * 0.7); } g.computeVertexNormals(); return g; };
let CN = null;
const COIN = () => CN || (CN = (() => { const map = canvasTex('coin$', 256, 256, (g) => { g.fillStyle = '#E8F0FB'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#5F7699'; g.lineWidth = 12; g.beginPath(); g.arc(128, 128, 104, 0, 7); g.stroke(); g.fillStyle = '#4C6388'; g.font = '900 170px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$', 128, 136); g.strokeStyle = 'rgba(255,255,255,0.75)'; g.lineWidth = 26; g.beginPath(); g.moveTo(30, 190); g.lineTo(190, 30); g.stroke(); }), f = new THREE.MeshBasicMaterial({ map, toneMapped: false }); return [new THREE.MeshBasicMaterial({ color: '#8AA0C2', toneMapped: false }), f, f]; })());
/** n loose nuggets as one instanced mesh; .put(i, x, y, z, size, rot) then .done() */
export function nuggets(E, n, kind = 'coin') {
  const m = new THREE.InstancedMesh(kind === 'coin' ? new THREE.CylinderGeometry(1, 1, 0.24, 26) : kind === 'bar' ? BAR() : lump(1, 2), kind === 'coin' ? COIN() : SILVER()[0], n), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false;
  m.put = (i, x, y, z, s, a = 0) => { e.set(a, a * 1.3 + i, i * 2.1); q.setFromEuler(e); M.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(s, s, s)); m.setMatrixAt(i, M); }; m.done = () => (m.instanceMatrix.needsUpdate = true); return m;
}
export function crag(E, h = 3.2, s = 1) {
  const g = new THREE.Group();
  const dark = mat({ color: '#7A4650', flatShading: true });
  const geo = new THREE.CylinderGeometry(1.75 * s, 3.6 * s, h, 15, 6), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); if (y < h / 2 - 0.01) { const a = Math.round(Math.atan2(z, x) * 10), k = 1 + (rnd(a * 3.1 + Math.round(y * 9) * 1.7) - 0.5) * 0.34; p.setX(i, x * k); p.setZ(i, z * k); } }
  geo.computeVertexNormals(); const core = new THREE.Mesh(geo, dark); core.position.y = h / 2; core.castShadow = core.receiveShadow = true; g.add(core);
  const lg = new THREE.Group(); g.add(lg); g.lumps = lg;
  const LUMPS = [1, 2, 3, 4].map((s2) => lump(0.95, s2));
  // fat silver crystals bursting out of the rock
  for (let i = 0; i < 150; i++) { const a = rnd(i) * Math.PI * 2, y = Math.pow(rnd(i * 2.3), 0.9) * h * 0.95, r = (3.6 - 1.85 * y / h) * s * 0.97, sz = (0.14 + Math.pow(rnd(i * 4), 2) * 0.26) * s;
    const m = new THREE.Mesh(LUMPS[i % 4], SILVER()[i % 2]), n = new THREE.Vector3(Math.cos(a), 0.35 + rnd(i * 6) * 0.7, Math.sin(a)).normalize(); m.position.set(Math.cos(a) * r, y, Math.sin(a) * r).addScaledVector(n, sz * 0.15); m.rotation.set(rnd(i) * 6, rnd(i * 5) * 6, 0); m.scale.set(1.2 * sz, 0.85 * sz, sz); m.castShadow = m.receiveShadow = true; lg.add(m); }
  g.h = h; return g;
}
/** big wooden welcome sign; stage 0 blank, 1 = first half, 2 = all. `.stage(n)` */
export function welcome(w = 4.4, h = 3.1) {
  const g = new THREE.Group(), wood = mat({ map: T.planks('#8A5A36', [1, 0.4]) });
  const tx = [0, 1, 2].map((n) => canvasTex('welcome' + n, 1100, 775, (c, W, H) => {
    c.fillStyle = '#2E6B4A'; c.fillRect(0, 0, W, H); c.strokeStyle = '#F4E6B8'; c.lineWidth = 14; c.strokeRect(24, 24, W - 48, H - 48); c.textAlign = 'center'; c.textBaseline = 'middle';
    const tl = (t, y, s, col) => { c.fillStyle = col; c.font = `900 ${s}px Inter`; while (c.measureText(t).width > W - 110) { s -= 3; c.font = `900 ${s}px Inter`; } c.fillText(t, W / 2, y); };
    tl('THIS IS THE TOWN', 105, 74, '#F4E6B8'); if (n > 0) { tl('FOUNDED BY', 215, 92, '#FFFFFF'); tl('A JACKASS', 350, 168, '#FFD84A'); } if (n > 1) { tl('AND INHABITED BY', 500, 84, '#FFFFFF'); tl('HIS DESCENDANTS', 625, 122, '#FFD84A'); }
  }));
  const m = mat({ map: tx[0] }); const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); face.position.set(0, 1.1 + h / 2, 0.07); face.receiveShadow = true; g.add(face);
  box(w + 0.24, h + 0.24, 0.1, wood, 0, 1.1 + h / 2, 0, g); [-w / 2 + 0.3, w / 2 - 0.3].forEach((x) => box(0.24, 2.6 + h, 0.24, wood, x, (0.6 + h) / 2, -0.14, g));
  g.stage = (n) => { if (m.map !== tx[n]) { m.map = tx[n]; m.needsUpdate = true; } }; return g;
}

/** a tall red boulder that the donkey splits; coins pour from the crack */
export function boulder(s = 1) { const g = new THREE.IcosahedronGeometry(1, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(p, i), k = 1 + Math.sin(v.x * 5 + v.y * 3) * 0.1; p.setXYZ(i, v.x * k * 0.78, v.y * k * 1.15, v.z * k * 0.7); } g.computeVertexNormals(); const m = new THREE.Mesh(g, mat({ color: '#9A7468', flatShading: true })); m.scale.setScalar(s); m.castShadow = m.receiveShadow = true; return m; }
