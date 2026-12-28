// Sets + props for "Why Did She Dump 5,000 Rubber Ducks In The Ocean?" (Tall Tale 3D). Standalone.
//  bay(E, { fog })  open turquoise bay with animated waves, islands, lighthouse, red tug + tipping bathtub, speedboat, rescue boat, pier
//  cove(E, { dawn }) sandy cove between cliffs, sea behind, palms, tub, umbrella, lost things, sand ducks
//  ducks(scene, n, { lo })  instanced rubber ducks: .put(k, x, y, z, ry, rx, rz, s) then .done(count)
//  wave(x, z, t)  sea height · hull(L, W, H, col, rim) lofted boat hull along +x · bathtub() · seaMap(ctx, k, t) 2D current map
import * as THREE from 'three';
import * as WD from './core/world.js';
export const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
export const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const M = (o) => WD.mat(o), INK = '#1F1C33';
export const box = (w, h, d, m, x, y, z, p) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; p.add(b); return b; };
export const cyl = (r1, r2, h, m, x, y, z, p, seg = 16) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m); c.position.set(x, y, z); c.castShadow = c.receiveShadow = true; p.add(c); return c; };
export const ball = (r, m, x, y, z, p, sx = 1, sy = 1, sz = 1) => { const c = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), m); c.position.set(x, y, z); c.scale.set(sx, sy, sz); c.castShadow = c.receiveShadow = true; p.add(c); return c; };

// ---------- sea ----------
export const wave = (x, z, t) => 0.085 * (Math.sin(0.9 * x + 1.5 * t) * 0.5 + Math.sin(0.8 * z + 0.35 * x + 1.9 * t) * 0.45 + Math.sin(2.1 * x - 1.7 * z + 2.6 * t) * 0.16);
const seaTex = (a, b, l) => WD.canvasTex('sea' + a + b, 1024, 1024, (g, w) => {
  g.fillStyle = a; g.fillRect(0, 0, w, w); const wrap = (x, y, f) => { for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { g.save(); g.translate(x + i * w, y + j * w); f(); g.restore(); } };
  for (let k = 0; k < 26; k++) wrap(rnd(k) * w, rnd(k * 3) * w, () => { g.fillStyle = b; g.globalAlpha = 0.3; g.beginPath(); g.ellipse(0, 0, 60 + rnd(k * 5) * 130, 24 + rnd(k * 7) * 50, 0, 0, 7); g.fill(); });
  g.lineCap = 'round'; g.strokeStyle = l;
  for (let k = 0; k < 74; k++) wrap(rnd(k * 11 + 3) * w, rnd(k * 13 + 5) * w, () => { g.globalAlpha = 0.25 + rnd(k) * 0.55; g.lineWidth = 4 + rnd(k * 2) * 7; const r = 34 + rnd(k * 17) * 74; g.beginPath(); g.moveTo(-r, 0); g.bezierCurveTo(-r * 0.6, -r * 0.4, -r * 0.2, r * 0.3, r * 0.1, -r * 0.05); g.bezierCurveTo(r * 0.4, -r * 0.35, r * 0.7, r * 0.2, r, -r * 0.05); g.stroke(); });
  g.globalAlpha = 1;
});
export function sea(scene, { a = '#12B4DC', b = '#0A86C8', l = '#D8FBFF', y = 0 } = {}) {
  const n = 120, P = [], U = [], I = [], f = (i) => { const s = (i / n) * 2 - 1; return 9 * s + 291 * Math.sign(s) * Math.abs(s) ** 5; };
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const x = f(i), z = f(j); P.push(x, 0, z); U.push(x / 7, -z / 7); }
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const q = j * (n + 1) + i; I.push(q, q + n + 1, q + 1, q + 1, q + n + 1, q + n + 2); }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); G.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(P.length), 3)); G.setIndex(I);
  const tx = seaTex(a, b, l), m = new THREE.Mesh(G, new THREE.MeshPhysicalMaterial({ map: tx, roughness: 0.32, clearcoat: 0.5, clearcoatRoughness: 0.2, envMapIntensity: 0.8 })); m.receiveShadow = true; m.position.y = y; m.frustumCulled = false; scene.add(m);
  const p = G.attributes.position, N = G.attributes.normal, v = V3(0, 0, 0);
  m.move = (t) => { for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), d = Math.hypot(x, z), k = Math.max(0, 1 - d / 40); const h = wave(x, z, t); p.setY(i, h * k); v.set((h - wave(x + 0.15, z, t)) / 0.15 * k, 1, (h - wave(x, z + 0.15, t)) / 0.15 * k).normalize(); N.setXYZ(i, v.x, v.y, v.z); } p.needsUpdate = N.needsUpdate = true; tx.offset.set(t * 0.012, t * 0.02); }; m.move(0); return m;
}
// ---------- rubber ducks ----------
function duckGeo(q = 1) {
  const P = [], N = [], C = [], I = [], v = V3(0, 0, 0), c = new THREE.Color();
  const sp = (x, y, z, rx, ry, rz, col, nu, nv) => { nu = Math.max(5, Math.round(nu * q)); nv = Math.max(3, Math.round(nv * q)); const b = P.length / 3; c.set(col); for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { v.setFromSphericalCoords(1, j / nv * Math.PI, i / nu * Math.PI * 2); P.push(x + v.x * rx, y + v.y * ry, z + v.z * rz); v.set(v.x / rx, v.y / ry, v.z / rz).normalize(); N.push(v.x, v.y, v.z); C.push(c.r, c.g, c.b); } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const o = b + j * (nu + 1) + i; I.push(o, o + nu + 1, o + 1, o + 1, o + nu + 1, o + nu + 2); } };
  const Y = '#FFC800'; sp(0, 0.09, 0, 0.18, 0.12, 0.135, Y, 14, 9); sp(0.1, 0.265, 0, 0.1, 0.1, 0.098, Y, 14, 9); sp(-0.155, 0.165, 0, 0.065, 0.045, 0.05, Y, 7, 5);
  [-1, 1].forEach((s) => sp(-0.03, 0.12, s * 0.118, 0.09, 0.055, 0.03, '#FFB400', 8, 5)); sp(0.215, 0.248, 0, 0.066, 0.026, 0.058, '#FF6A00', 8, 5); if (q > 0.6) [-1, 1].forEach((s) => { sp(0.172, 0.302, s * 0.05, 0.022, 0.03, 0.022, '#15131F', 7, 5); });
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); G.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); G.setIndex(I); return G;
}
let DG = null; const dMat = () => new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.34, clearcoat: 0.6, clearcoatRoughness: 0.25, emissive: '#FFB000', emissiveIntensity: 0.07 });
export function ducks(parent, n, { lo = false } = {}) {
  DG = DG || [duckGeo(1), duckGeo(0.5)]; const m = new THREE.InstancedMesh(DG[lo ? 1 : 0], dMat(), n); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; parent.add(m);
  const o = new THREE.Object3D(); o.rotation.order = 'YXZ'; m.put = (k, x, y, z, ry = 0, rx = 0, rz = 0, s = 1) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.scale.setScalar(s); o.updateMatrix(); m.setMatrixAt(k, o.matrix); };
  m.done = (k) => { m.count = k; m.instanceMatrix.needsUpdate = true; m.visible = k > 0; }; m.done(0); return m;
}
// ---------- boats ----------
export function hull(L, W, H, col, rim, deck = '#C98A4A') {
  const g = new THREE.Group(), ns = 34, P = [], I = [], wd = (s) => W / 2 * (s < 0.45 ? 0.82 + 0.4 * s : Math.sqrt(Math.max(0, 1 - ((s - 0.45) / 0.55) ** 2.3))), top = (s) => H * (1 + 0.38 * s ** 3);
  const row = [[1, 1], [0.95, 0.62], [0.8, 0.25], [0.45, 0], [0, -0.06], [-0.45, 0], [-0.8, 0.25], [-0.95, 0.62], [-1, 1]];
  for (let i = 0; i <= ns; i++) { const s = i / ns, w = wd(s), t = top(s), x = -L / 2 + s * L; row.forEach(([a, b]) => P.push(x - (1 - b) * 0.16 * L * s ** 4, b * t + (1 - b) * 0.45 * H * s ** 5, a * w)); }
  const m = row.length; for (let i = 0; i < ns; i++) for (let j = 0; j < m - 1; j++) { const q = i * m + j; I.push(q, q + 1, q + m, q + 1, q + m + 1, q + m); }
  for (let j = 1; j < m - 1; j++) I.push(0, j + 1, j);
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setIndex(I); G.computeVertexNormals();
  const h = new THREE.Mesh(G, new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.35, clearcoat: 0.6, side: THREE.DoubleSide })); h.castShadow = h.receiveShadow = true; g.add(h);
  const sh = new THREE.Shape(); for (let i = 0; i <= ns; i++) { const s = i / ns; sh[i ? 'lineTo' : 'moveTo'](-L / 2 + s * L, wd(s) * 0.97); } for (let i = ns; i >= 0; i--) { const s = i / ns; sh.lineTo(-L / 2 + s * L, -wd(s) * 0.97); }
  const dk = new THREE.Mesh(new THREE.ShapeGeometry(sh), M({ map: WD.T.planks(deck, [0.6, 0.6]) })); dk.rotation.x = -Math.PI / 2; dk.position.y = H * 0.62; dk.receiveShadow = true; g.add(dk);
  const pts = []; for (let i = 0; i <= ns; i++) { const s = i / ns; pts.push(V3(-L / 2 + s * L, top(s), wd(s))); } for (let i = ns - 1; i >= 0; i--) { const s = i / ns; pts.push(V3(-L / 2 + s * L, top(s), -wd(s))); }
  const r = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 120, 0.05, 8, true), M({ color: rim, roughness: 0.4 })); r.castShadow = true; g.add(r); g.deckY = H * 0.62; g.sh = sh; return g;
}
export function bathtub() {
  const g = new THREE.Group(), w = new THREE.MeshPhysicalMaterial({ color: '#FFFFFF', roughness: 0.18, clearcoat: 0.8, side: THREE.DoubleSide }), prof = [[0, 0.02], [0.3, 0.02], [0.42, 0.1], [0.49, 0.3], [0.54, 0.6], [0.62, 0.64], [0.63, 0.7], [0.56, 0.72], [0.49, 0.68], [0.44, 0.34], [0.36, 0.14], [0, 0.1]].map(([a, b]) => new THREE.Vector2(a, b));
  const t = new THREE.Mesh(new THREE.LatheGeometry(prof, 48), w); t.scale.x = 1.55; t.castShadow = t.receiveShadow = true; g.add(t); const band = new THREE.Mesh(new THREE.TorusGeometry(0.625, 0.03, 8, 60), M({ color: '#19B8C9', roughness: 0.4 })); band.rotation.x = Math.PI / 2; band.scale.x = 1.55; band.position.y = 0.665; g.add(band);
  const gd = M({ color: '#FFC21A', metalness: 0.5, roughness: 0.3 }); [[-0.55, 0.28], [0.55, 0.28], [-0.55, -0.28], [0.55, -0.28]].forEach(([x, z]) => { ball(0.09, gd, x, 0.02, z, g, 1, 1.3, 1); ball(0.07, gd, x * 1.08, -0.08, z * 1.1, g); }); return g;
}
const smokeTex = () => WD.canvasTex('puff', 128, 128, (g) => { const r = g.createRadialGradient(64, 64, 6, 64, 64, 60); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.65, 'rgba(255,255,255,.85)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
export const puffs = (p, n, col = '#FFFFFF') => Array.from({ length: n }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex(), color: col, transparent: true, depthWrite: false })); s.visible = false; p.add(s); return s; });
function speedboat() {
  const g = new THREE.Group(), h = hull(4.6, 1.75, 0.72, '#8A2BE2', '#FFFFFF', '#F2E6D0'); g.add(h); const wt = M({ color: '#FFFFFF', roughness: 0.3 }), dk = M({ color: '#23213A', roughness: 0.4 });
  const cov = new THREE.Shape(); [[0.25, 0.78], [1.0, 0.76], [1.6, 0.58], [2.05, 0.28], [2.22, 0], [2.05, -0.28], [1.6, -0.58], [1.0, -0.76], [0.25, -0.78]].forEach(([x, y], i) => cov[i ? 'lineTo' : 'moveTo'](x, y)); const c = new THREE.Mesh(new THREE.ShapeGeometry(cov), wt); c.rotation.set(-Math.PI / 2, -0.07, 0); c.position.y = 0.72; c.castShadow = true; g.add(c);
  const ws = box(0.05, 0.42, 1.36, new THREE.MeshPhysicalMaterial({ color: '#8FE3FF', transparent: true, opacity: 0.55, roughness: 0.05 }), 0.3, 0.98, 0, g); ws.rotation.z = 0.5; box(0.05, 0.05, 1.42, dk, 0.2, 1.18, 0, g);
  box(0.5, 0.5, 1.2, M({ color: '#FF4FA0', roughness: 0.5 }), -1.5, 0.68, 0, g); const eng = new THREE.Group(); box(0.42, 0.55, 0.5, dk, 0, 0.35, 0, eng); box(0.44, 0.12, 0.52, M({ color: '#FFC21A' }), 0, 0.5, 0, eng); box(0.14, 0.7, 0.14, dk, 0, -0.2, 0, eng); eng.position.set(-2.45, 0.42, 0); g.add(eng); g.eng = eng;
  g.names = []; [1, -1].forEach((s) => { const t = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.4), new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false, map: WD.canvasTex('chadname', 680, 160, (c2) => { c2.font = 'italic 900 128px Inter'; c2.textAlign = 'center'; c2.textBaseline = 'middle'; c2.lineWidth = 16; c2.strokeStyle = INK; c2.strokeText('BIG CHAD', 340, 84); c2.fillStyle = '#FFE14A'; c2.fillText('BIG CHAD', 340, 84); }) })); t.position.set(-0.55, 0.46, s * 0.895); t.rotation.set(s > 0 ? 0.1 : -0.1, s > 0 ? 0 : Math.PI, 0); g.add(t); g.names.push(t); }); return g;
}
function rescueBoat() {
  const g = new THREE.Group(), o = '#FF5A1F'; g.add(hull(4.8, 1.9, 0.85, o, '#FFFFFF', '#D8DEE6')); const w = M({ color: '#FFFFFF', roughness: 0.4 }), gl = M({ color: '#2B5E8A', roughness: 0.1 }); box(1.5, 0.95, 1.25, w, 0.3, 1.25, 0, g); box(1.7, 0.1, 1.42, M({ color: o }), 0.3, 1.77, 0, g); box(1.2, 0.42, 1.28, gl, 0.3, 1.4, 0, g); box(0.02, 0.42, 1.0, gl, 1.07, 1.4, 0, g); g.lamp = ball(0.13, new THREE.MeshStandardMaterial({ color: '#2E7BFF', emissive: '#2E7BFF', emissiveIntensity: 1.5 }), 0.3, 1.92, 0, g);
  const s = WD.signBoard('RESCUE', { w: 1.8, h: 0.42, bg: '#FFFFFF', fg: '#E8243C', font: 'Inter' }); s.position.set(-0.9, 0.55, 0.96); g.add(s); return g;
}
function island(scene, x, z, r, h, light) {
  const g = new THREE.Group(), rk = new THREE.MeshStandardMaterial({ color: '#C99A6A', roughness: 0.9, flatShading: true }), gm = M({ map: WD.T.grass('#58B848', [4, 2]) }); const a = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 2), rk); a.scale.set(r, h * 0.55, r * 0.6); g.add(a); const b = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), gm); b.scale.set(r * 0.86, h * 0.8, r * 0.5); b.position.y = h * 0.14; g.add(b); for (let i = 0; i < 9; i++) { const q = rnd(i * 5 + x) * 2 - 1, t = WD.tree(1.4 + rnd(i) * 0.8, i % 2 ? '#3F9A44' : '#4FAE3C'); t.position.set(q * r * 0.7, h * (0.8 - Math.abs(q) * 0.55), r * 0.2); g.add(t); }
  if (light) { const w = M({ color: '#FFFFFF' }), rd = M({ color: '#E8243C' }); for (let i = 0; i < 5; i++) cyl(1.5 - i * 0.14, 1.64 - i * 0.14, 2.6, i % 2 ? w : rd, 0, h * 0.9 + 1.3 + i * 2.6, 0, g, 20); cyl(1.0, 1.0, 1.5, M({ color: '#FFF3A8', emissive: '#FFE070', emissiveIntensity: 0.8 }), 0, h * 0.9 + 13.8, 0, g, 16); cyl(0.1, 1.25, 1.1, rd, 0, h * 0.9 + 15.1, 0, g, 16); }
  g.position.set(x, -0.4, z); scene.add(g); return g;
}
export function lifeRing(R = 0.42) { const g = new THREE.Group(), n = 8; for (let i = 0; i < n; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(R, 0.13, 12, 10, 6.2832 / n + 0.01), M({ color: i % 2 ? '#FFFFFF' : '#E8243C', roughness: 0.45 })); t.rotation.z = i * 6.2832 / n; t.castShadow = true; g.add(t); } g.rotation.x = Math.PI / 2; const o = new THREE.Group(); o.add(g); return o; }

export function bay(E, { fog = false } = {}) {
  const scene = new THREE.Scene(), F = '#C3DCE4';
  WD.sky(scene, fog ? { top: '#A9CBD8', horizon: F, ground: F } : { top: '#0F6FEF', horizon: '#A5E4FF', ground: '#12A4D0' }); WD.sunlight(scene, E, fog ? { col: '#EAF6FF', i: 1.3, box: 8, sky: '#E6F4FA', ground: '#7FB0C0', hemi: 1.5 } : { pos: [5, 10, 8], box: 9, i: 2.9, sky: '#CFE9FF', ground: '#4FC0DC', hemi: 1.35 });
  if (fog) scene.fog = new THREE.FogExp2(F, 0.1); else { WD.clouds(scene, [[-34, 30, -120, 18], [26, 40, -130, 22], [70, 26, -120, 14], [-4, 22, -140, 14]]); island(scene, -34, -95, 24, 10, true); island(scene, 46, -120, 34, 13); island(scene, 8, -170, 40, 9); }
  const sw = sea(scene, fog ? { a: '#3FA9BE', b: '#2A8AA4' } : {});
  const tug = new THREE.Group(); tug.add(hull(4.2, 1.9, 0.62, '#E8243C', '#FFFFFF')); const wh = M({ color: '#FFFFFF', roughness: 0.4 }); box(0.9, 1.05, 1.0, wh, -1.35, 0.95, -0.15, tug); box(1.1, 0.1, 1.2, M({ color: '#19B8C9' }), -1.35, 1.52, -0.15, tug); box(0.6, 0.4, 0.02, M({ color: '#2B5E8A', roughness: 0.1 }), -1.35, 1.12, 0.36, tug); scene.add(tug);
  const tub = bathtub(); scene.add(tub); const inTub = ducks(tub, 90); for (let i = 0; i < 90; i++) { const a = rnd(i) * 6.283, r = Math.sqrt(rnd(i * 3)) * 0.44; inTub.put(i, Math.cos(a) * r * 1.5, 0.42 + rnd(i * 7) * 0.3, Math.sin(a) * r, rnd(i * 5) * 6.28, (rnd(i * 9) - 0.5) * 1.6, 0, 0.8); } tub.ducks = (k) => inTub.done(k);
  const spd = speedboat(); scene.add(spd); const res = rescueBoat(); scene.add(res);
  const pier = new THREE.Group(), pw = M({ map: WD.T.planks('#B9793F', [0.5, 1.4]) }); for (let i = 0; i < 16; i++) box(2.0, 0.09, 0.34, pw, 0, 0.62, 1.4 - i * 0.37, pier); [[-0.9, 1.3], [0.9, 1.3], [-0.9, -1.6], [0.9, -1.6], [-0.9, -4], [0.9, -4]].forEach(([x, z]) => cyl(0.1, 0.1, 1.9, M({ color: '#8A5630' }), x, 0.05, z, pier, 12)); scene.add(pier);
  const near = ducks(scene, 760), far = ducks(scene, 1500, { lo: true }), smoke = puffs(scene, 26), ring = lifeRing(); scene.add(ring);
  const reset = (t) => { [tug, tub, spd, res, pier, ring].forEach((o) => { o.visible = false; o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); }); tub.ducks(90); spd.names.forEach((n) => (n.visible = false)); near.done(0); far.done(0); smoke.forEach((s) => (s.visible = false)); sw.move(t); };
  return { scene, tug, tub, spd, res, pier, near, far, smoke, ring, reset };
}
export const palm = (s, lean) => { const g = new THREE.Group(), pts = []; for (let i = 0; i <= 6; i++) pts.push(V3(lean * (i / 6) ** 2, i * 0.62, 0)); const tr = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.13, 8), M({ map: WD.T.planks('#B07A48', [6, 1]) })); tr.castShadow = true; g.add(tr); const lm = [M({ color: '#2FA94A', side: THREE.DoubleSide }), M({ color: '#4CC45A', side: THREE.DoubleSide })];
  for (let k = 0; k < 11; k++) { const G = new THREE.PlaneGeometry(1.9, 0.62, 10, 2), p = G.attributes.position; for (let i = 0; i < p.count; i++) { const u = (p.getX(i) + 0.95) / 1.9, w = Math.sin(Math.min(1, u * 1.05 + 0.08) * Math.PI) ** 0.6; p.setXYZ(i, u * 1.9, 0.5 * Math.sin(u * 2.1) - 1.05 * u * u - Math.abs(p.getY(i)) * 0.5 * w, p.getY(i) * w); } G.computeVertexNormals(); const l = new THREE.Mesh(G, lm[k % 2]); l.castShadow = true; l.position.set(lean, 3.72, 0); l.rotation.y = k / 11 * 6.283; g.add(l); } [0, 2, 4].forEach((a) => ball(0.13, M({ color: '#7A4A24' }), lean + Math.cos(a) * 0.16, 3.58, Math.sin(a) * 0.16, g)); g.scale.setScalar(s); return g; };
/** ground height of the cove (sea level 0, sea at z < -2.2) */
export const sandY = (x, z) => 0.1 * (z + 2.2) + 0.05 * Math.sin(x * 1.1 + z * 0.7) + 0.03 * Math.sin(x * 2.3 - z) + (z > 5 ? (z - 5) * 0.12 : 0);
export function cove(E, { dawn = false } = {}) {
  const scene = new THREE.Scene(); WD.sky(scene, dawn ? { top: '#5A63D8', horizon: '#FFB072', ground: '#FF9A6A' } : { top: '#1F7DEB', horizon: '#BFEBFB', ground: '#12A4D0' });
  WD.sunlight(scene, E, dawn ? { col: '#FFD9A8', i: 2.7, pos: [-5, 8, 7], box: 9, sky: '#FFD8E0', ground: '#E8A070', hemi: 1.35 } : { pos: [5, 10, 7], box: 9, i: 2.8, sky: '#CFE9FF', ground: '#E8C890', hemi: 1.35 });
  WD.clouds(scene, [[-34, 26, -120, 18], [30, 34, -130, 22], [4, 20, -140, 12]], dawn ? '#FFD0B8' : '#FFFFFF'); if (dawn) { const s = new THREE.Mesh(new THREE.CircleGeometry(13, 48), new THREE.MeshBasicMaterial({ color: '#FFF0B0', toneMapped: false, fog: false })); s.position.set(10, 9, -200); scene.add(s); }
  const sw = sea(scene, dawn ? { a: '#28AFD0', b: '#5C86D8', l: '#FFE9C8' } : {});
  const G = new THREE.PlaneGeometry(40, 24, 90, 60); G.rotateX(-Math.PI / 2); G.translate(0, 0, 8); const p = G.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, sandY(p.getX(i), p.getZ(i))); G.computeVertexNormals(); const sd = new THREE.Mesh(G, M({ map: WD.T.dirt('#F6D28A', [10, 6], false) })); sd.receiveShadow = true; scene.add(sd);
  const rk = ['#C98F62', '#B87C54', '#D6A274'].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.92, flatShading: true })), gr = M({ map: WD.T.grass('#5CBD48', [2, 2]) });
  const rock = (x, y, z, sx, sy, sz, i) => { const G2 = new THREE.IcosahedronGeometry(1, 2), q = G2.attributes.position; for (let k = 0; k < q.count; k++) { const a = q.getX(k), b = q.getY(k), c = q.getZ(k), n = 1 + 0.16 * Math.sin(a * 5 + i) * Math.cos(b * 6 + i * 2) + 0.1 * Math.sin(c * 9 + i); q.setXYZ(k, a * n, b * n, c * n); } G2.computeVertexNormals(); const m = new THREE.Mesh(G2, rk[i % 3]); m.scale.set(sx, sy, sz); m.position.set(x, y, z); m.rotation.y = i; m.castShadow = m.receiveShadow = true; scene.add(m); };
  [[-6.4, 1.2, -5, 2.4, 3.4, 2.4], [-7.4, 1.6, -1.4, 2.4, 4.4, 2.8], [-7.8, 1.6, 3, 2.3, 4, 3], [6.6, 1.0, -5.4, 2.3, 3.0, 2.2], [7.6, 1.6, -1.6, 2.4, 4.6, 2.8], [7.9, 1.6, 3, 2.3, 3.8, 3], [-3.9, 0.1, -6.2, 0.8, 0.9, 0.8], [4.4, 0, -7, 1.0, 1.2, 0.9], [-6, 2, 12, 4, 5, 3], [0, 2.2, 15, 5, 5, 3], [6, 2, 12, 4, 5.6, 3]].forEach((a, i) => rock(...a, i));
  [[-7.3, 5.4, -1.4, 2.2], [7.5, 5.6, -1.6, 2.2], [0, 6.6, 15, 4], [-6, 6.4, 12, 3.4], [6, 6.8, 12, 3.4]].forEach(([x, y, z, r]) => ball(1, gr, x, y, z, scene, r, 0.8, r * 0.9)); [[-4.7, 0.6, 1.1, 1.3], [4.9, 0.1, 1.15, -1.3], [-3.6, 7.5, 1.2, 0.8], [3.8, 7.2, 1.1, -0.9], [1.2, 9.2, 1.25, 0.6]].forEach(([x, z, s, l]) => { const q = palm(s, l); q.position.set(x, sandY(x, z) - 0.1, z); scene.add(q); });
  const tub = bathtub(); scene.add(tub); const inTub = ducks(tub, 60); for (let i = 0; i < 60; i++) { const a = rnd(i) * 6.283, r = Math.sqrt(rnd(i * 3)) * 0.42; inTub.put(i, Math.cos(a) * r * 1.5, 0.46 + rnd(i * 7) * 0.2, Math.sin(a) * r, rnd(i * 5) * 6.28, (rnd(i * 9) - 0.5) * 0.8, 0, 0.75); } tub.ducks = (k) => inTub.done(k); 
  const umb = new THREE.Group(); cyl(0.04, 0.04, 2.7, M({ color: '#FFFFFF' }), 0, 1.35, 0, umb, 10); const cn = new THREE.Mesh(new THREE.ConeGeometry(1.35, 0.6, 16, 1, true), M({ side: THREE.DoubleSide, map: WD.canvasTex('umb', 512, 32, (g) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#FFFFFF' : '#FF4F8B'; g.fillRect(i * 64, 0, 65, 32); } }) })); cn.position.y = 2.7; cn.castShadow = true; umb.add(cn); umb.rotation.z = -0.12; scene.add(umb);
  // lost things
  const lost = new THREE.Group(); scene.add(lost); const wreck = new THREE.Group(); wreck.add(hull(3.0, 1.3, 0.55, '#2FA36B', '#FFFFFF')); wreck.position.set(-3.1, sandY(-3.1, -0.4) + 0.02, -0.7); wreck.rotation.set(0.35, 0.7, 0.18); lost.add(wreck); const dinghy = new THREE.Group(); dinghy.add(hull(2.4, 1.1, 0.5, '#2E7BFF', '#FFC21A')); dinghy.position.set(3.3, sandY(3.3, -0.6), -0.9); dinghy.rotation.set(-0.3, 2.3, 0.1); lost.add(dinghy);
  const bb = new THREE.Mesh(new THREE.SphereGeometry(0.34, 24, 16), M({ roughness: 0.4, map: WD.canvasTex('bball', 384, 32, (g) => { ['#E8243C', '#FFFFFF', '#2E7BFF', '#FFFFFF', '#1FB573', '#FFFFFF'].forEach((c, i) => { g.fillStyle = c; g.fillRect(i * 64, 0, 65, 32); }); }) })); bb.position.set(2.1, sandY(2.1, 0.8) + 0.32, 0.6); bb.rotation.set(0.5, 0, 0.6); bb.castShadow = true; lost.add(bb); const srf = ball(1, M({ color: '#FF5FA2', roughness: 0.35 }), -2.0, 1.15, -1.9, lost, 0.28, 1.05, 0.05); srf.rotation.z = 0.2;
  const hats = new THREE.Group(); scene.add(hats); const hat = (x, z, c, b, kind) => { const g = new THREE.Group(); cyl(0.36, 0.38, 0.04, M({ color: c }), 0, 0.02, 0, g, 28); if (kind) cyl(0.2, 0.22, 0.34, M({ color: c }), 0, 0.2, 0, g, 24); else ball(0.21, M({ color: c }), 0, 0.05, 0, g, 1, 1.1, 1); cyl(0.225, 0.235, 0.07, M({ color: b }), 0, 0.08, 0, g, 24); g.position.set(x, sandY(x, z) + 0.05, z); g.rotation.set((rnd(x * 9) - 0.3) * 0.5, 0, (rnd(z * 7) - 0.5) * 0.7); hats.add(g); };
  [[-0.75, 1.9, '#FFE08A', '#E8243C', 0], [0.05, 2.5, '#2E3A5A', '#FFC21A', 1], [0.8, 1.8, '#FF5FA2', '#FFFFFF', 0], [-0.25, 1.1, '#FFFFFF', '#2E7BFF', 1], [0.55, 0.8, '#8A5A36', '#1F1C33', 0], [-1.1, 0.7, '#1FB573', '#FFFFFF', 1], [1.25, 0.9, '#FFC21A', '#8A2BE2', 0]].forEach((a) => hat(...a));
  const near = ducks(scene, 900), far = ducks(scene, 700, { lo: true }), ring = lifeRing(), spray = puffs(scene, 16); scene.add(ring);
  /** scatter ducks over sand and shallows; hole = [x, z, r] kept free */
  const scatter = (t, holes = [], n = 760) => { let k = 0, f = 0; for (let i = 0; i < 2600 && k < n; i++) { const x = (rnd(i * 1.7) - 0.5) * 9.6, z = -4.6 + rnd(i * 2.9 + 1) * 8.6; if (holes.some(([a, b, r]) => (x - a) ** 2 + (z - b) ** 2 < r * r)) continue; const y = sandY(x, z), w = wave(x, z, t), fl = y < w; near.put(k++, x, (fl ? w - 0.04 : y - 0.01), z, rnd(i * 5) * 6.28 + (fl ? Math.sin(t + i) * 0.2 : 0), fl ? Math.sin(t * 2.4 + i) * 0.12 : (rnd(i * 3) < 0.16 ? 1.4 : (rnd(i * 7) - 0.5) * 0.3), 0, 0.9 + rnd(i) * 0.25); } near.done(k); for (let i = 0; i < 600; i++) { const x = (rnd(i * 3.1) - 0.5) * 11, z = -5 - rnd(i * 4.3) * 11; far.put(f++, x * (1 - (z + 5) * 0.02), wave(x, z, t) - 0.04, z, rnd(i) * 6.28, 0, 0, 1.05); } far.done(f); };
  const reset = (t) => { [tub, umb, ring, hats].forEach((o) => { o.visible = false; o.position.set(0, 0, 0); }); ring.rotation.set(0, 0, 0); tub.rotation.set(0, 0, 0); tub.ducks(0); lost.visible = true; near.done(0); far.done(0); spray.forEach((s) => (s.visible = false)); sw.move(t); };
  return { scene, tub, umb, lost, hats, near, far, ring, spray, scatter, reset };
}
