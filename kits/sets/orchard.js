// Backyard orchard set for "Why Did Grandpa Turn His Orange Trees Into Ice?" (Tall Tale 3D, modern Florida suburb).
// Two backyards split by a white picket fence along x = 0.25 (grandpa x < 0, Kyle x > 0). Houses at z = -10 face +z.
// Grandpa's orange trees G[0..2] (G[0] = hero at -1.4, -1.2), Kyle's trees K[0..1] (K[0] hero at 1.9, -1.4).
// time(mode): 'morning' | 'dusk' | 'night'.  tree.setIce(k) 0..1.  K tree.setBlanket(k), setFairy(k).  setRocks(on).
// spray(on, from, to, t): water stream particles.  heater.set(k).  crack(on, at, k): ice shards.
import * as THREE from 'three';
import * as WD from './core/world.js';
import * as PR from './core/props.js';
import { clamp, lerp } from './core/lib.js';

export const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const M = (o) => WD.mat(o);
const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const box = (w, h, d, m, x = 0, y = 0, z = 0, parent) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; if (parent) parent.add(b); return b; };
export const cyl = (r1, r2, h, m, x, y, z, parent, seg = 14) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m); c.position.set(x, y, z); c.castShadow = c.receiveShadow = true; if (parent) parent.add(c); return c; };
export const sph = (r, m, x, y, z, parent, seg = 18) => { const s = new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.round(seg * 0.7)), m); s.position.set(x, y, z); s.castShadow = true; if (parent) parent.add(s); return s; };

export const GT = [[-1.4, -1.2, 1.0], [-3.4, -2.8, 0.9], [-1.7, -5.0, 0.95]];
export const KT = [[1.9, -1.4, 1.0], [3.9, -3.3, 0.92]];
export const SPIGOT = V3(-0.75, 0.78, -5.4);

const leafTex = () => WD.canvasTex('citrusLeaves', 256, 256, (g, w, h) => {
  g.fillStyle = '#2E7D3A'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 520; i++) { const x = rnd(i) * w, y = rnd(i * 3.1) * h, a = rnd(i * 5.7) * 6.28; g.save(); g.translate(x, y); g.rotate(a);
    g.fillStyle = ['#3A9A45', '#2A6E33', '#46A84E', '#236029'][i % 4]; g.beginPath(); g.ellipse(0, 0, 11, 5, 0, 0, 7); g.fill(); g.restore(); }
}, [2, 2]);
const blanketTex = (a, b, key) => WD.canvasTex('blanket' + key, 256, 256, (g, w, h) => {
  g.fillStyle = a; g.fillRect(0, 0, w, h); g.globalAlpha = 0.55; g.fillStyle = b;
  for (let x = 0; x < w; x += 64) g.fillRect(x, 0, 26, h); for (let y = 0; y < h; y += 64) g.fillRect(0, y, w, 26);
  g.globalAlpha = 0.25; g.fillStyle = '#FFFFFF'; for (let x = 0; x < w; x += 64) g.fillRect(x + 40, 0, 4, h); for (let y = 0; y < h; y += 64) g.fillRect(0, y + 40, w, 4);
  g.globalAlpha = 1; for (let i = 0; i < 1200; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.07)'; g.fillRect(rnd(i * 7) * w, rnd(i * 11) * h, 2, 2); }
}, [2, 2]);
let SPK = null;
export function sparkTex() {
  if (SPK) return SPK;
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 30); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(220,245,255,0.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  g.strokeStyle = 'rgba(255,255,255,0.95)'; g.lineWidth = 2; g.beginPath(); g.moveTo(32, 2); g.lineTo(32, 62); g.moveTo(2, 32); g.lineTo(62, 32); g.stroke();
  SPK = new THREE.CanvasTexture(c); return SPK;
}

// ── an orange tree: trunk + 4-blob canopy + 38 oranges on the outside; ice shell + icicles + sparkles; blanket cover ──
function orangeTree(s, seed, withBlanket) {
  const g = new THREE.Group();
  const bark = M({ color: '#6E4A30', roughness: 0.95 });
  cyl(0.09 * s, 0.13 * s, 1.1 * s, bark, 0, 0.55 * s, 0, g, 10);
  const leafM = M({ map: leafTex(), color: '#FFFFFF', roughness: 0.75 });
  const blobs = [[0, 1.75, 0, 0.82], [0.48, 1.5, 0.15, 0.58], [-0.5, 1.52, -0.05, 0.6], [0.05, 2.25, -0.05, 0.55]];
  blobs.forEach(([x, y, z, r]) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r * s, 3), leafM); m.position.set(x * s, y * s, z * s); m.castShadow = true; m.receiveShadow = true; g.add(m); });
  const orM = M({ color: '#FF8A1C', roughness: 0.4, emissive: '#D05A00', emissiveIntensity: 0.45 });
  const rockM = M({ color: '#5E4636', roughness: 0.95, emissive: '#1A1E2A', emissiveIntensity: 0.2 });
  const oranges = [];
  for (let i = 0; i < 38; i++) {
    const b = blobs[i % blobs.length], th = rnd(seed * 31 + i) * 6.28, ph = 0.35 + rnd(seed * 17 + i * 3) * 1.9;
    const d = V3(Math.sin(ph) * Math.cos(th), Math.cos(ph) * 0.85, Math.sin(ph) * Math.sin(th));
    if (d.z < -0.6) d.z *= -1;
    const p = V3(b[0], b[1], b[2]).multiplyScalar(s).add(d.multiplyScalar(b[3] * s * 0.98));
    oranges.push(sph(0.095 * s, orM, p.x, p.y, p.z, g, 16));
  }
  const iceM = new THREE.MeshStandardMaterial({ color: '#D4F0FF', transparent: true, opacity: 0, roughness: 0.03, metalness: 0.25, envMapIntensity: 2.2, depthWrite: false });
  const ice = new THREE.Group(); g.add(ice);
  blobs.forEach(([x, y, z, r]) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r * s * 1.12, 3), iceM); m.position.set(x * s, y * s, z * s); ice.add(m); });
  const tr = cyl(0.14 * s, 0.18 * s, 1.1 * s, iceM, 0, 0.55 * s, 0, ice, 10); tr.castShadow = false;
  const icM = new THREE.MeshStandardMaterial({ color: '#BFE8FF', transparent: true, opacity: 0.78, roughness: 0.05, metalness: 0.2, envMapIntensity: 2, emissive: '#9FD8FF', emissiveIntensity: 0.15 });
  const icicles = [];
  for (let i = 0; i < 90; i++) {
    const b = blobs[i % 3], th = rnd(seed * 13 + i * 7) * 6.28, rr = b[3] * s * (0.55 + rnd(i * 9 + seed) * 0.5);
    const len = (0.16 + rnd(i * 5 + seed) * 0.42) * s;
    const c = new THREE.Mesh(new THREE.ConeGeometry(0.03 * s, len, 6), icM); c.rotation.x = Math.PI;
    c.position.set(b[0] * s + Math.cos(th) * rr, b[1] * s - Math.sqrt(Math.max(0, (b[3] * s) ** 2 - rr * rr)) * 0.9 - len / 2, b[2] * s + Math.sin(th) * rr);
    ice.add(c); icicles.push(c);
  }
  const sparks = [];
  for (let i = 0; i < 16; i++) { const b = blobs[i % blobs.length]; const th = rnd(i * 3 + seed) * 6.28, ph = 0.4 + rnd(i * 5 + seed) * 1.4;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: sparkTex(), color: '#FFFFFF', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
    sp.position.set(b[0] * s + Math.sin(ph) * Math.cos(th) * b[3] * s * 1.14, b[1] * s + Math.cos(ph) * b[3] * s, b[2] * s + Math.abs(Math.sin(ph) * Math.sin(th)) * b[3] * s * 1.14); sp.scale.setScalar(0.16 * s); ice.add(sp); sparks.push(sp); }
  g.setIce = (k, t = 0) => {
    ice.visible = k > 0.01; iceM.opacity = 0.5 * clamp(k * 1.4);
    icicles.forEach((c, i) => { const kk = clamp((k - rnd(i) * 0.5) * 2); c.scale.set(1, Math.max(0.01, kk), 1); c.visible = kk > 0.02; });
    sparks.forEach((sp, i) => { sp.material.opacity = clamp(k * 1.5 - 0.5) * (0.4 + 0.6 * Math.max(0, Math.sin(t * 3 + i * 1.7))); sp.material.rotation = t * 0.6 + i; });
  };
  g.setRocks = (on) => oranges.forEach((o) => (o.material = on ? rockM : orM));
  g.oranges = oranges;
  if (withBlanket) {
    const prof = (k) => Math.sin(Math.min(1, k * 1.25) * Math.PI * 0.62) * 1.08 + (k > 0.8 ? (k - 0.8) * 0.4 : 0);
    const pts = []; for (let i = 0; i <= 14; i++) { const k = i / 14; pts.push(new THREE.Vector2(Math.max(0.02, prof(k)), lerp(2.95, 0.55, k))); }
    const bl = new THREE.Mesh(new THREE.LatheGeometry(pts, 28), M({ map: blanketTex(seed % 2 ? '#7A4FC4' : '#E05A8A', seed % 2 ? '#F2C230' : '#3C6FB6', seed), roughness: 0.95, side: THREE.DoubleSide }));
    bl.castShadow = true; bl.receiveShadow = true; g.add(bl);
    const fl = new THREE.Group(); g.add(fl); const cols = ['#FF4D6D', '#FFE14A', '#4DD2FF', '#7CFF6B', '#FF9E3D'];
    for (let i = 0; i < 44; i++) { const k = 0.08 + (i / 44) * 0.8, y = lerp(2.95, 0.55, k) * s, a = k * 6.28 * 3.2, r = (prof(k) + 0.03) * s;
      const c = cols[i % 5]; const b = new THREE.Mesh(new THREE.SphereGeometry(0.032 * s, 8, 6), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0 })); b.position.set(Math.cos(a) * r, y, Math.sin(a) * r); fl.add(b); }
    g.setBlanket = (k) => { bl.visible = k > 0.01; bl.scale.set(s * (0.7 + 0.3 * k), s * Math.max(0.01, k), s * (0.7 + 0.3 * k)); bl.position.y = (1 - k) * 2.6 * s; fl.visible = k > 0.98; };
    g.setFairy = (k, t = 0) => fl.children.forEach((b, i) => (b.material.emissiveIntensity = k * (1.4 + 0.8 * Math.sin(t * 4 + i * 2.1))));
  }
  return g;
}

function patioHeater() {
  const g = new THREE.Group(), steel = M({ color: '#B9C0C8', metalness: 0.7, roughness: 0.3 });
  cyl(0.28, 0.32, 0.12, steel, 0, 0.06, 0, g, 20); cyl(0.04, 0.04, 2.0, steel, 0, 1.06, 0, g, 10);
  cyl(0.12, 0.16, 0.36, M({ color: '#2B2E38', metalness: 0.4 }), 0, 2.1, 0, g, 16);
  const glowM = new THREE.MeshStandardMaterial({ color: '#FF7A2A', emissive: '#FF5A10', emissiveIntensity: 0 }); const glow = cyl(0.15, 0.15, 0.24, glowM, 0, 2.12, 0, g, 16); glow.castShadow = false;
  const hood = new THREE.Mesh(new THREE.ConeGeometry(0.6, 0.22, 24, 1, true), M({ color: '#C9CED6', metalness: 0.75, roughness: 0.25, side: THREE.DoubleSide })); hood.position.y = 2.42; g.add(hood);
  const L = new THREE.PointLight('#FF8A3D', 0, 6, 1.6); L.position.y = 2.0; g.add(L);
  g.set = (k) => { glowM.emissiveIntensity = 2.5 * k; L.intensity = 6 * k; };
  return g;
}
function lawnChair() {
  const g = new THREE.Group(), al = M({ color: '#D9DDE2', metalness: 0.6, roughness: 0.35 });
  const web = WD.canvasTex('chairweb', 128, 128, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#FFFFFF' : '#2F8FD8'; c.fillRect(0, i * 16, w, 16); } });
  box(0.62, 0.04, 0.55, M({ map: web, roughness: 0.8 }), 0, 0.38, 0, g);
  const back = box(0.62, 0.7, 0.04, M({ map: web, roughness: 0.8 }), 0, 0.72, -0.3, g); back.rotation.x = -0.35;
  [-0.31, 0.31].forEach((x) => { box(0.03, 0.03, 0.6, al, x, 0.38, 0, g); box(0.03, 0.4, 0.03, al, x, 0.19, 0.26, g); box(0.03, 0.4, 0.03, al, x, 0.19, -0.26, g); box(0.03, 0.03, 0.5, al, x, 0.6, 0.02, g); });
  return g;
}
function palm(s = 1) {
  const g = new THREE.Group(); const tm = M({ color: '#9A7552', roughness: 0.95 });
  for (let i = 0; i < 9; i++) { const c = cyl(0.16 * s, 0.19 * s, 0.6 * s, tm, Math.sin(i * 0.25) * 0.25 * s, (0.3 + i * 0.58) * s, 0, g, 8); c.rotation.z = -0.08; }
  const fm = M({ color: '#3E9A44', roughness: 0.8, side: THREE.DoubleSide });
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; const f = new THREE.Mesh(new THREE.PlaneGeometry(0.5 * s, 2.4 * s, 1, 4), fm); const pos = f.geometry.attributes.position; for (let k = 0; k < pos.count; k++) { const y = pos.getY(k); pos.setZ(k, -Math.pow((y + 1.2 * s) / (2.4 * s), 2) * 0.9 * s); } f.geometry.computeVertexNormals();
    const piv = new THREE.Group(); piv.position.set(0.25 * s, 5.4 * s, 0); piv.rotation.y = a; g.add(piv); f.rotation.x = -1.0; f.position.set(0, 0.9 * s * Math.cos(1.0), 0.9 * s * Math.sin(1.0) * -1); piv.add(f); f.castShadow = true; }
  return g;
}

export function orchard(E) {
  const scene = new THREE.Scene();
  const skyM = WD.sky(scene, { top: '#2F86E8', horizon: '#CFEFFF' });
  const sun = WD.sunlight(scene, E, { col: '#FFE6C2', i: 3.0, pos: [7, 7, 6], target: [-0.5, 0, -2], box: 9, sky: '#D8ECFF', ground: '#7DAF5A', hemi: 1.15, env: 0.35 });
  const hemi = []; sun.group.traverse((o) => { if (o.isHemisphereLight) hemi.push(o); });
  const cl = WD.clouds(scene, [[-30, 22, -70, 14], [18, 26, -80, 18], [50, 20, -60, 12], [-60, 30, -40, 16]]);
  const grassM = M({ map: WD.T.grass('#5FB848', [14, 14]), color: '#FFFFFF' });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), grassM); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const fence = WD.fence(12, '#FFFFFF'); fence.rotation.y = Math.PI / 2; fence.position.set(0.25, 0, 3.5); scene.add(fence);
  const fence2 = WD.fence(18, '#FFFFFF'); fence2.position.set(-9, 0, -12.6); scene.add(fence2);
  const gh = PR.house({ wall: '#F6D98A', roof: '#C9553C', door: '#2F8F7A' }); gh.position.set(-3.2, 0, -10.2); scene.add(gh);
  const kh = PR.house({ wall: '#E3EAF2', roof: '#3B4252', door: '#D8343F' }); kh.position.set(5.2, 0, -10.2); scene.add(kh);
  const porch = [];
  [-3.2, 5.2].forEach((x) => { const pl = new THREE.PointLight('#FFC879', 0, 9, 1.4); pl.position.set(x - 1.3, 2.4, -7.2); scene.add(pl); porch.push(pl);
    porch.push(sph(0.09, new THREE.MeshStandardMaterial({ color: '#FFF3C8', emissive: '#FFD27A', emissiveIntensity: 0 }), x - 1.3, 2.5, -7.75, scene, 10)); });
  // spigot (red wheel handle) + hose reel on grandpa's house wall
  const sp = new THREE.Group(); sp.position.copy(SPIGOT); scene.add(sp);
  const brass = M({ color: '#C9A04A', metalness: 0.7, roughness: 0.3 });
  cyl(0.045, 0.05, 0.9, M({ color: '#5E6B7A', metalness: 0.5, roughness: 0.4 }), 0, -0.36, 0, sp, 12); const pipe = cyl(0.035, 0.035, 0.22, brass, 0, 0, 0.11, sp, 10); pipe.rotation.x = Math.PI / 2;
  const pad = box(0.5, 0.05, 0.5, M({ color: '#B8B2A6', roughness: 0.95 }), 0, -0.78, 0.05, sp);
  cyl(0.03, 0.03, 0.12, brass, 0, -0.06, 0.2, sp, 10);
  const handle = new THREE.Group(); handle.position.set(0, 0.08, 0.14); sp.add(handle);
  const hw = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.018, 8, 16), M({ color: '#D8343F', roughness: 0.4 })); hw.rotation.x = Math.PI / 2; handle.add(hw);
  [0, 1].forEach((k) => { const bar = box(0.14, 0.018, 0.018, M({ color: '#D8343F' }), 0, 0, 0, handle); bar.rotation.y = k * Math.PI / 2; });
  const reel = new THREE.Group(); reel.position.set(-1.4, 0, -7.55); scene.add(reel);
  const coil = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.12, 10, 24), M({ color: '#2FA34E', roughness: 0.6 })); coil.position.y = 0.45; reel.add(coil);
  const hosePts = [V3(-0.75, 0.72, -5.2), V3(-0.72, 0.3, -5.0), V3(-0.55, 0.05, -4.6), V3(-0.3, 0.05, -3.6), V3(-0.6, 0.05, -1.8), V3(-0.35, 0.05, -0.2), V3(-0.15, 0.05, 0.6)];
  const hose = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hosePts), 60, 0.025, 6), M({ color: '#2FA34E', roughness: 0.55 })); hose.castShadow = true; scene.add(hose);
  const G = GT.map(([x, z, s], i) => { const t = orangeTree(s, i + 1, false); t.position.set(x, 0, z); scene.add(t); return t; });
  const K = KT.map(([x, z, s], i) => { const t = orangeTree(s, i + 11, true); t.position.set(x, 0, z); scene.add(t); return t; });
  const heater = patioHeater(); heater.position.set(3.0, 0, 0.0); scene.add(heater);
  const chair = lawnChair(); chair.position.set(-0.75, 0, 0.9); chair.rotation.y = 0.5; scene.add(chair);
  [[-9, -14, 1.1], [-6.5, -15, 0.9], [9.5, -14, 1.05], [12, -16, 1.2], [-12, -9, 1.0]].forEach(([x, z, s]) => { const p = palm(s); p.position.set(x, 0, z); scene.add(p); });
  [[-7.5, -8], [8.6, -8.2], [-6, -6.5], [7.2, -6]].forEach(([x, z], i) => { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.7 + rnd(i) * 0.3, 2), M({ color: ['#3E8F3E', '#4FA64A'][i % 2] })); b.position.set(x, 0.45, z); b.scale.y = 0.75; b.castShadow = true; scene.add(b); });
  const sky2 = new THREE.Group(); scene.add(sky2);
  for (let i = 0; i < 160; i++) { const a = rnd(i) * 6.28, e = 0.15 + rnd(i * 3) * 1.2; const st = new THREE.Mesh(new THREE.SphereGeometry(0.35 + rnd(i * 7) * 0.4, 6, 4), new THREE.MeshBasicMaterial({ color: '#FFFFFF', fog: false })); st.position.set(Math.cos(a) * Math.cos(e) * 300, Math.sin(e) * 300, Math.sin(a) * Math.cos(e) * 300); sky2.add(st); }
  const moon = new THREE.Mesh(new THREE.SphereGeometry(9, 24, 16), new THREE.MeshBasicMaterial({ color: '#FFF6D8', fog: false })); moon.position.set(-60, 90, -200); sky2.add(moon);
  // spray
  const NDROP = 110; const drops = new THREE.InstancedMesh(new THREE.SphereGeometry(0.022, 10, 8), new THREE.MeshStandardMaterial({ color: '#CFEFFF', emissive: '#7FC8FF', emissiveIntensity: 0.45, roughness: 0.1, transparent: true, opacity: 0.9 }), NDROP);
  drops.frustumCulled = false; scene.add(drops);
  const mist = []; for (let i = 0; i < 10; i++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: sparkTex(), color: '#DFF4FF', transparent: true, opacity: 0, depthWrite: false })); scene.add(m); mist.push(m); }
  const dummy = new THREE.Object3D();
  const spray = (on, from, to, t, k = 1) => {
    drops.visible = !!on; mist.forEach((m) => (m.visible = !!on)); if (!on) return;
    const mid = from.clone().lerp(to, 0.5); mid.y += from.distanceTo(to) * 0.18;
    for (let i = 0; i < NDROP; i++) {
      const u = ((t * 1.6 + i / NDROP) % 1) * k; const a = 1 - u;
      const p = from.clone().multiplyScalar(a * a).add(mid.clone().multiplyScalar(2 * a * u)).add(to.clone().multiplyScalar(u * u));
      p.x += (rnd(i) - 0.5) * 0.16 * u; p.y += (rnd(i * 3) - 0.5) * 0.16 * u; p.z += (rnd(i * 5) - 0.5) * 0.16 * u;
      dummy.position.copy(p); dummy.scale.setScalar(0.7 + rnd(i * 7) * 0.8); dummy.updateMatrix(); drops.setMatrixAt(i, dummy.matrix);
    }
    drops.instanceMatrix.needsUpdate = true;
    mist.forEach((m, i) => { const a = t * 2 + i; m.position.set(to.x + Math.cos(a) * 0.35, to.y + Math.sin(a * 1.3) * 0.25, to.z + Math.sin(a) * 0.3); m.scale.setScalar(0.5 + 0.3 * Math.sin(a * 0.7)); m.material.opacity = 0.35 * k; });
  };
  const shards = []; const shM = new THREE.MeshStandardMaterial({ color: '#E8F8FF', transparent: true, opacity: 0.85, roughness: 0.05, metalness: 0.3, envMapIntensity: 2 });
  for (let i = 0; i < 16; i++) { const s = new THREE.Mesh(new THREE.TetrahedronGeometry(0.05 + rnd(i) * 0.05), shM); scene.add(s); shards.push(s); }
  const crack = (on, at, k = 0) => shards.forEach((s, i) => { s.visible = !!on && k > 0; if (!s.visible) return; const a = rnd(i * 3) * 6.28, v = 0.6 + rnd(i * 5) * 0.8;
    s.position.set(at.x + Math.cos(a) * v * k * 0.6, at.y + (rnd(i) * 0.8) * k - 2.2 * k * k, at.z + Math.sin(a) * v * k * 0.5 + 0.2 * k); s.rotation.set(k * 5 + i, k * 3, i); });

  const FROST = new THREE.Color('#C6DCEB'), WHITE = new THREE.Color('#FFFFFF');
  let mode = '';
  const time = (m, frost = 0) => {
    grassM.color.copy(WHITE).lerp(FROST, frost);
    if (m === mode) return; mode = m;
    const night = m === 'night', dusk = m === 'dusk';
    skyM.material.uniforms.top.value.set(night ? '#13235A' : dusk ? '#3A4FA8' : '#2F86E8');
    skyM.material.uniforms.hor.value.set(night ? '#3A5AA0' : dusk ? '#FF9A6A' : '#CFEFFF');
    sky2.visible = night; cl.forEach((c) => { c.visible = !night; c.material.color.set(dusk ? '#FFC2A8' : '#FFFFFF'); });
    sun.key.color.set(night ? '#9DB8FF' : dusk ? '#FFB07A' : '#FFE6C2'); sun.key.intensity = night ? 1.6 : dusk ? 2.4 : 3.0;
    sun.key.position.set(night ? -5 : dusk ? -8 : 7, night ? 9 : dusk ? 3.5 : 7, night ? 4 : dusk ? 3 : 6);
    hemi.forEach((h) => { h.color.set(night ? '#6A88D8' : dusk ? '#FFD2B8' : '#D8ECFF'); h.intensity = night ? 1.0 : 1.15; });
    sun.rim.intensity = night ? 0.9 : 0.4; sun.rim.color.set(night ? '#9FC0FF' : '#FFFFFF');
    porch.forEach((p) => { if (p.isPointLight) p.intensity = night || dusk ? 7 : 0; else p.material.emissiveIntensity = night || dusk ? 2 : 0; });
  };
  const reset = () => { G.forEach((t) => { t.setIce(0); t.setRocks(false); }); K.forEach((t) => { t.setBlanket(0); t.setFairy(0); t.setRocks(false); t.setIce(0); }); heater.set(0); spray(false); crack(false); handle.rotation.z = 0; };
  time('morning'); reset();
  return { scene, sun, G, K, heater, chair, spray, crack, time, reset, handle, sp, hose, porch };
}

/** world position of a Toon's hand ('L' | 'R'), using its last drawn canvas */
export function handWorld(toon, side = 'R') {
  const h = toon.hands && toon.hands[side]; if (!h) return toon.group.position.clone().add(V3(0, 1, 0));
  const Hh = toon.H, Wd = Hh / 2; toon.group.updateMatrixWorld(true);
  return toon.mesh.localToWorld(V3((h[0] / 512 - 0.5) * Wd, Hh * (1 - 24 / 1024) - (h[1] / 1024) * Hh, 0.02));
}
