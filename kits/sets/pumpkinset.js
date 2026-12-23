// Sets + props for "Why Did She Put 200 Band-Aids On A Pumpkin?" (Tall Tale 3D). Needs tigerset.js only for V3/rnd-free use: none.
// Standalone: needs no other set. Used by example-shots/pumpkin-band-aids.shots.js
//  patch(E, { night })  vegetable patch with soil bed, vines, picket fence, house, shed   ·   fair(E)  county fair: tents, ferris wheel, bunting, scale, crane, wagon   ·   shed(E)  Brock's shed
import * as THREE from 'three';
import * as WD from './core/world.js';
import { house } from './core/props.js';
export const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
export const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const M = (o) => WD.mat(o);
const box = (w, h, d, m, x, y, z, p) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; p.add(b); return b; };
const cyl = (r1, r2, h, m, x, y, z, p, seg = 16) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m); c.position.set(x, y, z); c.castShadow = c.receiveShadow = true; p.add(c); return c; };
const rod = (a, b, r, m, p) => { const d = b.clone().sub(a), c = cyl(r, r, d.length(), m, 0, 0, 0, p, 10); c.position.copy(a).addScaledVector(d, 0.5); c.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); return c; };
const ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const NR = 13;
/** surface point of a unit pumpkin (centre 0): u = around, v = 0 top .. PI bottom */
export function surf(u, v, out = V3(0, 0, 0)) {
  const s = Math.sin(v), g = Math.pow(1 - Math.abs(Math.sin(u * NR / 2)), 3), low = 1 - 0.8 * ss(2.1, 2.7, v), k = 1 - 0.12 * g * Math.pow(s, 0.5) * low;
  const dim = Math.exp(-Math.pow(s / 0.28, 2)) * (v < 1.57 ? 0.24 : 0.07);
  return out.set(Math.cos(u) * s * k, Math.cos(v) * 0.78 * (1 - dim) * (0.94 + 0.06 * k), Math.sin(u) * s * k);
}
function pumpGeo() {
  const nu = 182, nv = 60, P = [], C = [], I = [], p = V3(0, 0, 0), a = new THREE.Color('#FF8A12'), b = new THREE.Color('#D9560A'), hi = new THREE.Color('#FFA63A'), c = new THREE.Color();
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu * Math.PI * 2, v = j / nv * Math.PI; surf(u, v, p); P.push(p.x, p.y, p.z); const g = Math.pow(1 - Math.abs(Math.sin(u * NR / 2)), 2) * (1 - 0.7 * ss(2.1, 2.7, v)); c.copy(a).lerp(b, g * 0.85).lerp(hi, (1 - g) * 0.3 * rnd(i * 7 + j * 131)); C.push(c.r, c.g, c.b); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const q = j * (nu + 1) + i; I.push(q, q + 1, q + nu + 1, q + 1, q + nu + 2, q + nu + 1); }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); G.setIndex(I); G.computeVertexNormals(); return G;
}
// scratched letters (polylines in a 0..4 x 0..6 box)
const LET = { B: [[[0, 0], [0, 6]], [[0, 0], [2.6, 0.3], [3, 1.5], [2.4, 2.8], [0, 3]], [[0, 3], [3, 3.3], [3.4, 4.6], [2.8, 5.8], [0, 6]]], R: [[[0, 6], [0, 0], [2.7, 0.2], [3.2, 1.6], [2.6, 3], [0, 3.2]], [[1.3, 3.2], [3.5, 6]]], O: [[[1.8, 0], [0.3, 1.2], [0, 3.2], [0.6, 5.3], [2, 6], [3.4, 5], [3.7, 2.8], [3, 0.8], [1.8, 0]]], C: [[[3.5, 0.9], [2, 0], [0.5, 1], [0, 3], [0.6, 5.2], [2.1, 6], [3.6, 5.2]]], K: [[[0, 0], [0, 6]], [[3.3, 0], [0.1, 3.2], [3.6, 6]]], S: [[[3.4, 0.8], [1.9, 0], [0.3, 0.9], [0.5, 2.4], [2.9, 3.4], [3.5, 4.8], [1.9, 6], [0, 5.1]]], T: [[[0, 0.1], [3.8, 0]], [[1.9, 0], [1.9, 6]]], L: [[[0, 0], [0.1, 6], [3.3, 5.9]]], E: [[[3.3, 0], [0, 0], [0, 6], [3.5, 6]], [[0, 3], [2.7, 2.9]]], H: [[[0, 0], [0, 6]], [[3.5, 0], [3.5, 6]], [[0, 3], [3.5, 2.9]]], I: [[[1, 0], [1, 6]]] };
const scarTex = () => WD.canvasTex('scar', 1024, 1024, (g) => {
  const rows = ['BROCK', 'STOLE', 'THIS'], sz = 31, ad = (c) => (c === 'I' ? 2.6 : 4.7);
  const pass = (w, col, dx = 0, dy = 0) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; rows.forEach((r, j) => { const W = [...r].reduce((s, c) => s + ad(c), 0) * sz - 1.1 * sz; let x = 512 - W / 2 + dx; const y = 176 + j * 238 + dy; [...r].forEach((ch) => { LET[ch].forEach((pl) => { g.beginPath(); pl.forEach(([a, b], i) => (i ? g.lineTo(x + a * sz, y + b * sz * 0.98) : g.moveTo(x + a * sz, y + b * sz * 0.98))); g.stroke(); }); x += ad(ch) * sz; }); }); };
  pass(52, '#6E2C08', 3, 5); pass(37, '#EBC78E'); pass(16, '#FFF3D4', -3, -4);
});
const aidTex = () => WD.canvasTex('aid', 512, 1024, (g) => {
  const C = [['#FFD3A6', '#FFF3E2'], ['#FF5F9E', '#FFFFFF'], ['#2FB4FF', '#FFFFFF'], ['#FFC690', '#FFF0DC']];
  C.forEach(([a, b], i) => { const y = i * 256 + 28; g.fillStyle = '#3A2030'; g.beginPath(); g.roundRect(4, y, 504, 200, 98); g.fill(); g.fillStyle = a; g.beginPath(); g.roundRect(14, y + 10, 484, 180, 90); g.fill(); g.fillStyle = b; g.beginPath(); g.roundRect(168, y + 14, 176, 172, 18); g.fill(); g.fillStyle = 'rgba(80,30,30,0.35)'; [[70, 60], [110, 60], [70, 100], [110, 100], [70, 140], [110, 140]].forEach(([x, yy]) => { [x, 512 - x].forEach((q) => { g.beginPath(); g.arc(q, y + yy, 8, 0, 7); g.fill(); }); }); });
});
function aidsGeo(n) {
  const P = [], U = [], I = [], N = [], c = V3(0, 0, 0), t1 = V3(0, 0, 0), t2 = V3(0, 0, 0), q = V3(0, 0, 0), sx = 14, sy = 3, L = 0.2, Wd = 0.07;
  for (let k = 0; k < n; k++) { const r = (k * 0.618034) % 1, y = 0.93 - 1.42 * ((k * 0.754877 + 0.13) % 1), v0 = Math.acos(Math.max(-1, Math.min(1, y))), u0 = r * Math.PI * 2, an = (rnd(k * 3) - 0.5) * 2.4, col = k % 4, b0 = P.length / 3;
    c.setFromSphericalCoords(1, v0, u0); t1.set(Math.cos(u0), 0, -Math.sin(u0)); t2.crossVectors(c, t1).normalize();
    for (let j = 0; j <= sy; j++) for (let i = 0; i <= sx; i++) { const a = (i / sx - 0.5) * 2 * L, b = (j / sy - 0.5) * 2 * Wd, x = a * Math.cos(an) - b * Math.sin(an), z = a * Math.sin(an) + b * Math.cos(an); q.copy(c).addScaledVector(t1, x).addScaledVector(t2, z).normalize(); const v = Math.acos(q.y), u = Math.atan2(q.z, q.x); surf(u, v, q); const m = 1.012 + (k % 19) * 0.0026; P.push(q.x * m, q.y * m, q.z * m); N.push(c.x, c.y, c.z); U.push(i / sx, 1 - (col * 256 + 28 + (j / sy) * 200) / 1024); }
    for (let j = 0; j < sy; j++) for (let i = 0; i < sx; i++) { const o = b0 + j * (sx + 1) + i; I.push(o, o + sx + 1, o + 1, o + 1, o + sx + 1, o + sx + 2); } }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); G.setIndex(I); G.userData = { per: sx * sy * 6 }; return G;
}
function scarGeo() {
  const nu = 72, nv = 24, P = [], U = [], I = [], N = [], p = V3(0, 0, 0), v0 = 2.12, a = 0.8;
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const v = v0 + (Math.PI - v0) * j / nv; surf(i / nu * Math.PI * 2, v, p); P.push(p.x * 1.012, p.y * 1.012, p.z * 1.012); N.push(0, -1, 0); U.push(0.5 + p.x / (2 * a), 0.5 + p.z / (2 * a)); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const q = j * (nu + 1) + i; I.push(q, q + 1, q + nu + 1, q + 1, q + nu + 2, q + nu + 1); }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); G.setIndex(I); return G;
}
let GEO = null;
export function pumpkin({ R = 1.12, aids = 200 } = {}) {
  GEO = GEO || { p: pumpGeo(), a: aidsGeo(200), s: scarGeo() };
  const g = new THREE.Group(), inner = new THREE.Group(); g.add(inner); inner.scale.setScalar(R); inner.position.y = 0.72 * R;
  const body = new THREE.Mesh(GEO.p, new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.48, clearcoat: 0.35, clearcoatRoughness: 0.35 })); body.castShadow = body.receiveShadow = true; inner.add(body);
  const sm = M({ color: '#5E8F2E', roughness: 0.8 }), pts = [V3(0, 0.52, 0), V3(0.01, 0.72, 0), V3(0.06, 0.86, 0.02), V3(0.17, 0.95, 0.04)], st = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.075, 7), sm); st.castShadow = true; inner.add(st);
  const ag = GEO.a.clone(); ag.userData = GEO.a.userData; const am = new THREE.Mesh(ag, new THREE.MeshStandardMaterial({ map: aidTex(), emissiveMap: aidTex(), emissive: '#FFFFFF', emissiveIntensity: 0.38, alphaTest: 0.5, roughness: 0.7, side: THREE.DoubleSide })); am.receiveShadow = true; inner.add(am);
  g.fill = (k) => { const n = Math.round(Math.max(0, Math.min(1, k)) * aids); am.visible = n > 0; ag.setDrawRange(0, n * GEO.a.userData.per); };
  g.scar = new THREE.Mesh(GEO.s, new THREE.MeshBasicMaterial({ map: scarTex(), transparent: true, side: THREE.DoubleSide, toneMapped: false, depthWrite: false })); inner.add(g.scar);
  g.straps = new THREE.Group(); inner.add(g.straps); const sM = M({ color: '#2466D8', roughness: 0.6 }), q = V3(0, 0, 0);
  for (let k = 0; k < 6; k++) { const u = k / 6 * Math.PI * 2 + 0.26, pp = [V3(0, 1.75, 0), V3(0, 1.72, 0)]; for (let v = 0.75; v <= 2.05; v += 0.13) { surf(u, v, q); pp.push(q.clone().multiplyScalar(1.02)); } const tb = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pp), 40, 0.024, 6), sM); tb.castShadow = true; g.straps.add(tb); }
  const ring = []; for (let i = 0; i < 40; i++) { surf(i / 40 * Math.PI * 2, 2.04, q); ring.push(q.clone().multiplyScalar(1.02)); } g.straps.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ring, true), 90, 0.03, 6, true), sM));
  /** 0 = young green, 1 = ripe orange */ g.ripe = (k) => body.material.color.setRGB(0.5 + 0.5 * k, 1.35 - 0.35 * k, 1.6 - 0.6 * k);
  g.inner = inner; g.R = R; g.reset = () => { g.visible = false; g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); g.scale.setScalar(1); g.fill(0); g.straps.visible = false; g.scar.visible = false; inner.rotation.x = 0; g.ripe(1); }; g.reset(); return g;
}
const leafGeo = () => { const s = new THREE.Shape(); for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2, r = 0.8 + 0.2 * Math.cos(a * 5) + 0.04 * Math.cos(a * 15); i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(r, 0); } const G = new THREE.ShapeGeometry(s, 2); const p = G.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.22 * Math.hypot(p.getX(i), p.getY(i)) ** 2); G.computeVertexNormals(); return G; };
const stripes = (a, b, n = 8) => WD.canvasTex('st' + a + b + n, 512, 64, (g, w, h) => { for (let i = 0; i < n * 2; i++) { g.fillStyle = i % 2 ? b : a; g.fillRect(i * w / (n * 2), 0, w / (n * 2) + 1, h); } });
/** one band-aid as a loose 3D strip */
export function looseAid(c = 0) { const G = new THREE.PlaneGeometry(0.42, 0.16, 6, 1), uv = G.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - (c * 256 + 28 + (1 - uv.getY(i)) * 200) / 1024); const p = G.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.5 * p.getX(i) ** 2); const m = new THREE.Mesh(G, new THREE.MeshStandardMaterial({ map: aidTex(), emissiveMap: aidTex(), emissive: '#FFFFFF', emissiveIntensity: 0.38, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.7 })); m.castShadow = true; return m; }

export function patch(E, { night = false } = {}) {
  const scene = new THREE.Scene();
  WD.sky(scene, night ? { top: '#16246B', horizon: '#5A6FD0', ground: '#33489A' } : { top: '#2F86E8', horizon: '#C4E8FA' });
  WD.sunlight(scene, E, night ? { col: '#BFD0FF', i: 2.2, pos: [-6, 9, 6], target: [0, 0, 0], box: 9, sky: '#8FA6FF', ground: '#3A4A7A', hemi: 1.0 } : { pos: [6, 10, 7], target: [0, 0, 0], box: 9, i: 2.8, ground: '#B08A5A' });
  if (!night) WD.clouds(scene, [[-30, 26, -100, 16], [20, 34, -110, 20], [55, 22, -90, 12], [0, 20, -120, 12]]);
  else { const mo = new THREE.Mesh(new THREE.CircleGeometry(9, 40), new THREE.MeshBasicMaterial({ color: '#FFF6C8', fog: false, toneMapped: false })); mo.position.set(-18, 52, -110); scene.add(mo); const sg = new THREE.BufferGeometry(), sp = []; for (let i = 0; i < 160; i++) sp.push((rnd(i) - 0.5) * 240, 24 + rnd(i * 3) * 110, -150); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: '#FFFFFF', size: 1.1, toneMapped: false }))); }
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(220, 220), M({ map: WD.T.grass('#6FC24A', [50, 50]) })); gr.rotation.x = -Math.PI / 2; gr.receiveShadow = true; scene.add(gr); WD.hills(scene, { z: -90 });
  const soil = new THREE.Mesh(new THREE.CircleGeometry(3.1, 48), M({ map: WD.T.dirt('#8A5230', [3, 3], false) })); soil.rotation.x = -Math.PI / 2; soil.position.y = 0.02; soil.scale.y = 0.75; soil.receiveShadow = true; scene.add(soil);
  const vm = M({ color: '#4E9A34' }), lg = leafGeo(), lm = [M({ color: '#3F9A3A', side: THREE.DoubleSide }), M({ color: '#59B84A', side: THREE.DoubleSide })];
  for (let k = 0; k < 11; k++) { const a = k / 11 * 6.283 + 0.25, pp = []; for (let i = 0; i < 7; i++) { const r = 1.25 + i * 0.27, an = a + Math.sin(i * 1.2 + k) * 0.16; pp.push(V3(Math.cos(an) * r, 0.05 + 0.06 * Math.abs(Math.sin(i * 1.7)), Math.sin(an) * r * 0.75)); } if (Math.sin(a) > 0.85) continue; const c = new THREE.CatmullRomCurve3(pp), v = new THREE.Mesh(new THREE.TubeGeometry(c, 30, 0.028, 6), vm); v.castShadow = true; scene.add(v);
    for (let i = 1; i < 6; i++) { const q = c.getPoint(i / 6), l = new THREE.Mesh(lg, lm[(i + k) % 2]); const s = 0.17 + rnd(k * 7 + i) * 0.13; l.scale.setScalar(s); l.position.set(q.x + (rnd(i + k) - 0.5) * 0.3, 0.2 + rnd(k + i * 3) * 0.18, q.z + (rnd(i * 5 + k) - 0.5) * 0.25); l.rotation.set(-Math.PI / 2 + (rnd(k * i) - 0.2) * 0.9, (rnd(i * 9) - 0.5) * 0.6, rnd(i) * 6); l.castShadow = true; scene.add(l); } }
  // picket fence behind
  const w = M({ color: '#FFFFFF' }); for (let i = -26; i <= 26; i++) { const x = i * 0.27; box(0.17, 1.02, 0.05, w, x, 0.51, -2.7, scene); const tp = cyl(0.001, 0.12, 0.14, w, x, 1.09, -2.7, scene, 4); tp.rotation.y = Math.PI / 4; tp.scale.z = 0.35; } [0.3, 0.78].forEach((y) => box(14.4, 0.09, 0.05, w, 0, y, -2.75, scene));
  const h1 = house({ wall: '#FFD95A', roof: '#2F6FB8', door: '#E8243C' }); h1.position.set(-6.6, 0, -9.5); h1.rotation.y = 0.35; scene.add(h1); const h2 = house({ wall: '#A7DDF2', roof: '#8A3E5E', door: '#FFC21A' }); h2.position.set(5.2, 0, -11); h2.rotation.y = -0.25; scene.add(h2);
  [[-3.4, -6, 0.9], [8.8, -7, 1.1], [1.0, -13, 1.3], [-9.6, -4, 1]].forEach(([x, z, s], i) => { const t = WD.tree(s, i % 2 ? '#4FAE3C' : '#3F9A44'); t.position.set(x, 0, z); scene.add(t); });
  for (let k = 0; k < 24; k++) { const x = -6.5 + k * 0.56, b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.15, 1), M({ color: ['#FF5FA2', '#FFD23E', '#FFFFFF', '#B06CFF'][k % 4] })); b.position.set(x, 0.28 + rnd(k) * 0.14, -2.35); b.castShadow = true; scene.add(b); const l = new THREE.Mesh(lg, lm[k % 2]); l.scale.setScalar(0.17); l.position.set(x, 0.12, -2.3); l.rotation.x = -1; scene.add(l); }
  const can = new THREE.Group(), cm = M({ color: '#1FB5A6', roughness: 0.35, metalness: 0.2 }); cyl(0.17, 0.19, 0.34, cm, 0, 0.17, 0, can, 20); const spt = cyl(0.03, 0.05, 0.4, cm, 0.29, 0.26, 0, can, 10); spt.rotation.z = -0.8; const hd = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.022, 8, 20), cm); hd.position.set(-0.12, 0.34, 0); can.add(hd); can.position.set(-1.9, 0, 1.1); scene.add(can);
  const pk = pumpkin(); scene.add(pk); const tarp = new THREE.Mesh(new THREE.CircleGeometry(1.5, 9), M({ color: '#2E9BFF', side: THREE.DoubleSide, roughness: 0.5 })); tarp.rotation.x = -Math.PI / 2; scene.add(tarp);
  const crater = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.16, 10, 40), M({ map: WD.T.dirt('#6B3C20', [6, 1], false) })); crater.rotation.x = -Math.PI / 2; crater.scale.z = 0.7; crater.position.y = 0.04; crater.receiveShadow = true; scene.add(crater); const hole = new THREE.Mesh(new THREE.CircleGeometry(0.82, 36), M({ color: '#4A2814' })); hole.rotation.x = -Math.PI / 2; hole.position.y = 0.035; crater.hole = hole; scene.add(hole);
  const aid = looseAid(1); scene.add(aid); const lad = new THREE.Group(), lw = M({ color: '#E8243C', roughness: 0.5 }); [-0.22, 0.22].forEach((x) => { const s = box(0.05, 2.0, 0.07, lw, x, 1.0, 0, lad); s.rotation.x = -0.16; const s2 = box(0.05, 2.0, 0.05, lw, x, 1.0, -0.38, lad); s2.rotation.x = 0.16; }); for (let i = 0; i < 6; i++) box(0.46, 0.05, 0.12, lw, 0, 0.3 + i * 0.32, 0.12 - i * 0.052, lad); scene.add(lad);
  const reset = () => { pk.reset(); tarp.visible = crater.visible = hole.visible = aid.visible = lad.visible = false; can.visible = true; };
  return { scene, pk, tarp, crater, hole, aid, lad, can, reset };
}
export function fair(E) {
  const scene = new THREE.Scene(); WD.sky(scene, { top: '#2A7FE6', horizon: '#CDEBFA' }); WD.sunlight(scene, E, { pos: [6, 10, 8], target: [0, 0.5, 0], box: 9, i: 2.8, ground: '#C8A070', hemi: 1.45 }); WD.clouds(scene, [[-30, 30, -100, 16], [24, 40, -110, 20], [55, 26, -90, 12]]);
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), M({ map: WD.T.grass('#7CC850', [50, 50]) })); gr.rotation.x = -Math.PI / 2; gr.receiveShadow = true; scene.add(gr); const path = new THREE.Mesh(new THREE.PlaneGeometry(7, 40), M({ map: WD.T.dirt('#DDB37A', [2, 10], false) })); path.rotation.x = -Math.PI / 2; path.position.set(0, 0.01, -8); path.receiveShadow = true; scene.add(path); WD.hills(scene, { z: -100 });
  const tent = (x, z, s, a) => { const g = new THREE.Group(), n = 10; const wl = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 1.9, 24, 1, true), M({ map: stripes(a, '#FFFFFF', n), side: THREE.DoubleSide })); wl.position.y = 0.95; const rf = new THREE.Mesh(new THREE.ConeGeometry(1.95, 1.5, 24, 1, true), M({ map: stripes(a, '#FFFFFF', n), side: THREE.DoubleSide })); rf.position.y = 2.6; [wl, rf].forEach((m) => { m.castShadow = m.receiveShadow = true; g.add(m); }); cyl(0.03, 0.03, 0.7, M({ color: '#FFFFFF' }), 0, 3.6, 0, g, 6); const fl = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.28), M({ color: a, side: THREE.DoubleSide })); fl.position.set(0.25, 3.8, 0); g.add(fl); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g); };
  tent(-5.2, -6, 1.15, '#E8243C'); tent(5.4, -7.5, 1.25, '#2E9BFF'); tent(-6.5, -13, 1.4, '#FFB800'); tent(6.8, -14, 1.4, '#B04AE0'); tent(-5.6, 0.5, 1.0, '#1FB573');
  const fw = new THREE.Group(), wm = M({ color: '#FFFFFF', roughness: 0.4 }), rm = M({ color: '#FF4F8B', roughness: 0.4 }); fw.position.set(1.6, 6.4, -22); scene.add(fw); const spin = new THREE.Group(); fw.add(spin); [-0.4, 0.4].forEach((z) => { const t = new THREE.Mesh(new THREE.TorusGeometry(5, 0.11, 8, 60), rm); t.position.z = z; spin.add(t); }); const gon = []; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; rod(V3(0, 0, 0), V3(Math.cos(a) * 5, Math.sin(a) * 5, 0), 0.06, wm, spin); const c = new THREE.Group(), cc = M({ color: ['#FFD23E', '#2E9BFF', '#1FB573', '#FF7A1C'][i % 4], roughness: 0.4 }); cyl(0.55, 0.42, 0.6, cc, 0, -0.75, 0, c, 14); const rf = cyl(0.02, 0.66, 0.35, cc, 0, 0.15, 0, c, 14); cyl(0.03, 0.03, 0.9, wm, 0, -0.3, 0, c, 6); c.userData.a = a; fw.add(c); gon.push(c); } [-1, 1].forEach((s) => rod(V3(s * 2.6, -6.4, 0.6), V3(0, 0, 0.6), 0.14, wm, fw));
  const spinFn = (t) => { spin.rotation.z = t * 0.35; gon.forEach((c) => { const a = c.userData.a + t * 0.35; c.position.set(Math.cos(a) * 5, Math.sin(a) * 5, 0); }); }; spinFn(0);
  [[-3.6, -4], [3.6, -4], [-3.6, -11], [3.6, -11]].forEach(([x, z]) => cyl(0.05, 0.06, 4.6, wm, x, 2.3, z, scene, 8)); scene.add(WD.bunting(V3(-3.6, 4.5, -4), V3(3.6, 4.5, -4))); scene.add(WD.bunting(V3(-3.6, 4.5, -11), V3(3.6, 4.5, -11))); scene.add(WD.bunting(V3(-3.6, 4.5, -4), V3(-3.6, 4.5, -11))); scene.add(WD.bunting(V3(3.6, 4.5, -4), V3(3.6, 4.5, -11)));
  const bn = WD.signBoard('GIANT PUMPKIN WEIGH-IN', { w: 4.2, h: 0.66, bg: '#7B2FD0', fg: '#FFFFFF', font: 'Inter' }); bn.position.set(0, 3.75, -3.95); scene.add(bn);
  const scale = new THREE.Group(), st = M({ color: '#C9D2DC', metalness: 0.4, roughness: 0.35 }); box(2.5, 0.16, 2.2, st, 0, 0.08, 0, scale); box(2.3, 0.05, 2.0, M({ color: '#3A4254' }), 0, 0.185, 0, scale); scene.add(scale);
  // crane: yellow gantry with hook (cable end at .hook(y))
  const cr = new THREE.Group(), yl = M({ color: '#FFC21A', roughness: 0.4 }); [-1.75, 1.75].forEach((x) => { rod(V3(x, 0, 0.7), V3(x, 4.6, 0), 0.075, yl, cr); rod(V3(x, 0, -0.9), V3(x, 4.6, 0), 0.075, yl, cr); }); box(3.9, 0.26, 0.26, yl, 0, 4.68, 0, cr); box(0.5, 0.36, 0.4, M({ color: '#E8243C' }), 0, 4.5, 0, cr); const cab = cyl(0.025, 0.025, 1, M({ color: '#2A2D3A' }), 0, 4, 0, cr, 8), hk = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.035, 8, 20, 4.6), M({ color: '#E8243C', roughness: 0.4 })); hk.rotation.z = 2.4; cr.add(hk); cr.hook = (y) => { cab.scale.y = 4.4 - y; cab.position.y = (4.4 + y) / 2; hk.position.y = y - 0.1; }; cr.hook(3); scene.add(cr);
  const wag = new THREE.Group(), wd = M({ map: WD.T.planks('#C98A4A', [1, 1]) }); box(2.3, 0.14, 1.7, wd, 0, 0.42, 0, wag); wag.wh = [[-0.8, 0.9], [0.8, 0.9], [-0.8, -0.9], [0.8, -0.9]].map(([x, z]) => { const w = new THREE.Group(); w.position.set(x, 0.3, z); const t = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.05, 8, 24), M({ color: '#E8243C' })); w.add(t); for (let i = 0; i < 4; i++) { const s = box(0.04, 0.48, 0.04, wm, 0, 0, 0, w); s.rotation.z = i * Math.PI / 4; } wag.add(w); return w; }); scene.add(wag);
  const pk = pumpkin(); scene.add(pk); const reset = () => { pk.reset(); wag.visible = false; cr.visible = scale.visible = true; };
  return { scene, pk, scale, crane: cr, wag, spin: spinFn, reset };
}
/** Brock's shed at night: warm lamp, plank walls, tools, tarp, pile of loose band-aids */
export function shed(E) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#2A1D33'); scene.environment = E.envMap; scene.environmentIntensity = 0.35;
  const wl = M({ map: WD.T.planks('#2FA79A', [2.2, 1.6]) }), fl = new THREE.Mesh(new THREE.PlaneGeometry(9, 8), M({ map: WD.T.planks('#B4794A', [3, 3]) })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; scene.add(fl); box(9, 4.6, 0.1, wl, 0, 2.3, -2.6, scene); [-3.2, 3.2].forEach((x) => box(0.1, 4.6, 8, wl, x, 2.3, 0, scene));
  [-1.6, 1.6].forEach((x) => box(0.14, 4.6, 0.12, M({ color: '#1D7A70' }), x, 2.3, -2.5, scene)); box(9, 0.14, 0.12, M({ color: '#1D7A70' }), 0, 3.4, -2.5, scene);
  const win = box(1.1, 1.1, 0.06, new THREE.MeshBasicMaterial({ color: '#2B3FA8', toneMapped: false }), -2.3, 2.4, -2.5, scene); [[1.2, 0.08, 0, 0], [0.08, 1.2, 0, 0], [1.25, 0.1, 0, 0.58], [1.25, 0.1, 0, -0.58]].forEach(([a, b, x, y]) => box(a, b, 0.1, M({ color: '#FFFFFF' }), -2.3 + x, 2.4 + y, -2.46, scene)); const mo = new THREE.Mesh(new THREE.CircleGeometry(0.17, 24), new THREE.MeshBasicMaterial({ color: '#FFF6C8', toneMapped: false })); mo.position.set(-2.05, 2.65, -2.465); scene.add(mo);
  const shelf = M({ color: '#8A5230' }); box(1.9, 0.08, 0.4, shelf, 2.2, 1.9, -2.3, scene); box(1.9, 0.08, 0.4, shelf, 2.2, 2.7, -2.3, scene); for (let i = 0; i < 8; i++) { const y = i < 4 ? 2.09 : 2.89; cyl(0.12, 0.12, 0.3, M({ color: ['#E8243C', '#FFC21A', '#2E9BFF', '#FF7A1C'][i % 4], roughness: 0.4 }), 1.5 + (i % 4) * 0.42, y, -2.3, scene, 14); }
  const rk = M({ color: '#E8E2D4' }); [[-0.9, 0.3], [-0.45, -0.1], [0.2, 0.15]].forEach(([x, r], i) => { const g = new THREE.Group(); cyl(0.03, 0.03, 1.7, shelf, 0, 0, 0, g, 8); box(i === 1 ? 0.5 : 0.28, 0.3, 0.05, M({ color: ['#E8243C', '#C9D2DC', '#FFC21A'][i] }), 0, -0.9, 0, g); g.position.set(x, 2.5, -2.45); scene.add(g); });
  scene.add(new THREE.HemisphereLight('#FFE9D2', '#7A5A4A', 1.5)); const k = new THREE.SpotLight('#FFE0A8', 90, 14, 0.95, 0.5, 1.6); k.position.set(1.2, 4.6, 2.6); k.target.position.set(0, 0.6, 0); k.castShadow = true; k.shadow.mapSize.set(1024, 1024); k.shadow.bias = -0.0006; scene.add(k, k.target);
  const pk = pumpkin(); scene.add(pk); const tarp = new THREE.Mesh(new THREE.CircleGeometry(1.55, 9), M({ color: '#2E9BFF', side: THREE.DoubleSide, roughness: 0.5 })); tarp.rotation.x = -Math.PI / 2; tarp.position.y = 0.01; scene.add(tarp);
  const fly = []; for (let i = 0; i < 40; i++) { const a = looseAid(i % 4); scene.add(a); fly.push(a); } const pile = new THREE.Group(); for (let i = 0; i < 150; i++) { const a = looseAid(i % 4), r = Math.sqrt(rnd(i * 3)) * 0.95, an = rnd(i * 7) * 6.283; a.position.set(Math.cos(an) * r, 0.04 + (1 - r / 0.95) * 0.5 * rnd(i * 5) + 0.02, Math.sin(an) * r * 0.6); a.rotation.set(-1.57 + (rnd(i) - 0.5) * 1.2, (rnd(i * 2) - 0.5), rnd(i * 9) * 6); pile.add(a); } scene.add(pile);
  const reset = () => { pk.reset(); fly.forEach((f) => (f.visible = false)); pile.visible = false; pile.position.set(0, 0, 0); };
  return { scene, pk, fly, pile, reset };
}
