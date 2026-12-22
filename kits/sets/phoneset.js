// Sets + props for "Why Does She Take 200 Phones For A Walk?" (Tall Tale 3D).
//  suburb(E): sunny modern street along z (road x -3.2..3.2) with houses, cars, phone stroller, lemonade stand, ghost cars
//  farm(E): meadow with barn, mud track and cow   ·   car(col, { open })   ·   stroller(n)   ·   Card, cowDraw, snailDraw   ·   phoneMap(ctx, ...) 2D map app
import * as THREE from 'three';
import * as WD from './core/world.js';
import { house } from './core/props.js';
import { INK } from './core/toon.js';
import { Card } from './tigerset.js';
export { Card };
export const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const M = (o) => WD.mat(o);
export const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const box = (w, h, d, m, x, y, z, parent) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; parent.add(b); return b; };
const cyl = (r1, r2, h, m, x, y, z, parent, seg = 16) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m); c.position.set(x, y, z); c.castShadow = c.receiveShadow = true; parent.add(c); return c; };
const rod = (a, b, r, m, parent) => { const d = b.clone().sub(a), c = cyl(r, r, d.length(), m, 0, 0, 0, parent, 10); c.position.copy(a).addScaledVector(d, 0.5); c.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); return c; };

// ---------- cars (face +z, origin = ground centre) ----------
function extr(pts, width, m, parent, bevel = 0.09) {
  const s = new THREE.Shape(); s.moveTo(...pts[0]); for (let i = 1; i < pts.length; i++) pts[i].length === 2 ? s.lineTo(...pts[i]) : s.quadraticCurveTo(...pts[i]); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: width - 2 * bevel, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4, curveSegments: 10 }); g.translate(0, 0, -(width - 2 * bevel) / 2); g.rotateY(-Math.PI / 2);
  const k = new THREE.Mesh(g, m); k.castShadow = k.receiveShadow = true; parent.add(k); return k;
}
export function car(col = '#E8243C', { open = false } = {}) {
  const g = new THREE.Group(), m = new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.3, metalness: 0.05, clearcoat: 0.7, clearcoatRoughness: 0.15 });
  const dark = M({ color: '#20222B', roughness: 0.6 }), chrome = M({ color: '#E6ECF2', metalness: 0.8, roughness: 0.2 }), glass = M({ color: '#6FB6E0', roughness: 0.08, metalness: 0.2 });
  extr([[-1.95, 0.36], [-2.0, 0.8], [-1.95, 0.94, -1.7, 0.95], [0.75, 0.92], [1.6, 0.86, 1.95, 0.68], [2.03, 0.5], [1.98, 0.36]], 1.75, m, g);
  if (!open) { extr([[-1.35, 0.9], [-0.95, 1.42], [-0.8, 1.52, -0.6, 1.52], [0.05, 1.52], [0.25, 1.5, 0.35, 1.4], [0.85, 0.9]], 1.45, glass, g, 0.06); box(1.36, 0.08, 1.0, m, 0, 1.56, -0.32, g); [-0.7, 0.7].forEach((x) => box(0.06, 0.6, 0.1, m, x, 1.24, -0.3, g)); }
  else { box(1.35, 0.02, 1.75, dark, 0, 1.045, -0.5, g); const seat = M({ color: '#F4E3C4', roughness: 0.6 }); [-0.38, 0.38].forEach((x) => { box(0.58, 0.5, 0.18, seat, x, 1.22, -1.0, g); });
    const ws = box(1.45, 0.46, 0.04, M({ color: '#CFEAFF', transparent: true, opacity: 0.32, roughness: 0.05 }), 0, 1.24, 0.5, g); ws.rotation.x = -0.45; ws.castShadow = false; const fr = box(1.52, 0.05, 0.06, chrome, 0, 1.46, 0.4, g); fr.rotation.x = -0.45;
    const sw = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.028, 8, 20), dark); sw.position.set(0.38, 1.2, 0.15); sw.rotation.x = -0.5; g.add(sw); }
  const lampM = new THREE.MeshStandardMaterial({ color: '#FFF6D8', emissive: '#FFE7A0', emissiveIntensity: 0.5 });
  [-0.6, 0.6].forEach((x) => { const l = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), lampM); l.scale.z = 0.55; l.position.set(x, 0.72, 1.98); g.add(l); box(0.34, 0.12, 0.05, M({ color: '#FF3B3B', emissive: '#FF2020', emissiveIntensity: 0.3 }), x, 0.72, -2.08, g); });
  box(0.7, 0.18, 0.06, dark, 0, 0.6, 2.1, g); box(1.7, 0.12, 0.12, chrome, 0, 0.42, 2.08, g); box(1.7, 0.12, 0.12, chrome, 0, 0.42, -2.06, g);
  g.wheels = []; [[-0.84, 1.25], [0.84, 1.25], [-0.84, -1.25], [0.84, -1.25]].forEach(([x, z]) => { const w = new THREE.Group(); w.position.set(x, 0.38, z); g.add(w); const t = cyl(0.38, 0.38, 0.26, dark, 0, 0, 0, w, 24); t.rotation.z = Math.PI / 2; const h = cyl(0.22, 0.22, 0.28, chrome, 0, 0, 0, w, 6); h.rotation.z = Math.PI / 2; g.wheels.push(w); });
  g.spin = (a) => g.wheels.forEach((w) => { w.rotation.x = a; }); g.mat = m; return g;
}

// ---------- the phone stroller ----------
const screenTex = (k) => WD.canvasTex('scr' + k, 128, 240, (g, w, h) => {
  const C = [['#38B6FF', '#1668E3'], ['#FF7AB8', '#E0307A'], ['#4BE08A', '#109A55'], ['#FFD23E', '#FF8A1C'], ['#B98CFF', '#6A3BE0']][k]; const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, C[0]); q.addColorStop(1, C[1]);
  g.fillStyle = '#14161F'; g.fillRect(0, 0, w, h); g.fillStyle = q; g.beginPath(); g.roundRect(8, 8, w - 16, h - 16, 14); g.fill(); g.fillStyle = '#FFFFFF'; g.textAlign = 'center'; g.font = '900 30px Inter'; g.fillText('5:0' + k, w / 2, 48);
  for (let i = 0; i < 9; i++) { g.fillStyle = ['#FFFFFF', '#FFE14A', '#FF5A5A', '#7CF0C0', '#2B2F4A'][(i * 2 + k) % 5]; g.beginPath(); g.roundRect(20 + (i % 3) * 32, 76 + Math.floor(i / 3) * 36, 24, 24, 7); g.fill(); }
  g.fillStyle = 'rgba(255,255,255,0.8)'; g.beginPath(); g.roundRect(38, h - 32, 52, 7, 4); g.fill();
});
export function phoneGeo() { const s = new THREE.Shape(), w = 0.085, h = 0.16, r = 0.022; s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.quadraticCurveTo(w, -h, w, -h + r); s.lineTo(w, h - r); s.quadraticCurveTo(w, h, w - r, h); s.lineTo(-w + r, h); s.quadraticCurveTo(-w, h, -w, h - r); s.lineTo(-w, -h + r); s.quadraticCurveTo(-w, -h, -w + r, -h);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.014, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.004, bevelSegments: 1, curveSegments: 4 }); g.translate(0, 0, -0.018); return g; }
const SM = [0, 1, 2, 3, 4].map(() => null);
const scrMat = (k) => SM[k] || (SM[k] = new THREE.MeshStandardMaterial({ map: screenTex(k), emissiveMap: screenTex(k), emissive: '#FFFFFF', emissiveIntensity: 0.55, roughness: 0.25 }));
/** 200 phones heaped in a pink stroller; front = +z, handle at -z. .fill(k) 0..1 shows part of the heap, .jig(t, amp) shakes it, .roll(a) turns wheels */
export function stroller(n = 200) {
  const g = new THREE.Group(), pink = M({ color: '#FF3D8B', roughness: 0.55 }), pink2 = M({ color: '#FF3D8B', roughness: 0.55, side: THREE.DoubleSide, map: WD.canvasTex('hood', 256, 256, (c) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#FFFFFF' : '#FF9CC4'; c.fillRect(i * 32, 0, 32, 256); } }) }), white = M({ color: '#FFFFFF', roughness: 0.5 }), chrome = M({ color: '#DDE5EE', metalness: 0.7, roughness: 0.25 }), dark = M({ color: '#20222B' });
  const tub = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), pink); tub.scale.set(0.54, 0.48, 0.78); tub.position.y = 0.92; const liner = new THREE.Mesh(new THREE.CircleGeometry(1, 36), M({ color: '#B81E5E', side: THREE.DoubleSide })); liner.rotation.x = -Math.PI / 2; liner.scale.set(0.5, 0.73, 1); liner.position.y = 0.8; g.add(liner); tub.castShadow = true; g.add(tub);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1, 0.055, 10, 40), white); rim.rotation.x = Math.PI / 2; rim.scale.set(0.55, 0.79, 0.8); rim.position.y = 0.93; rim.castShadow = true; g.add(rim);
  const hood = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16, Math.PI, Math.PI, 0, Math.PI / 2), pink2); hood.scale.set(0.57, 0.52, 0.74); hood.position.set(0, 0.93, -0.12); hood.castShadow = true; g.add(hood);
  const arch = new THREE.Mesh(new THREE.TorusGeometry(1, 0.045, 8, 28, Math.PI), white); arch.scale.set(0.57, 0.52, 0.8); arch.position.set(0, 0.93, -0.12); g.add(arch);
  g.wheels = []; [[-0.42, 0.55], [0.42, 0.55], [-0.42, -0.5], [0.42, -0.5]].forEach(([x, z]) => { const w = new THREE.Group(); w.position.set(x, 0.25, z); g.add(w); const t = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.05, 10, 24), dark); t.rotation.y = Math.PI / 2; t.castShadow = true; w.add(t); for (let i = 0; i < 3; i++) { const s = box(0.03, 0.38, 0.03, white, 0, 0, 0, w); s.rotation.x = i * Math.PI / 3; } const h = cyl(0.06, 0.06, 0.1, pink, 0, 0, 0, w, 12); h.rotation.z = Math.PI / 2; g.wheels.push(w); });
  [-0.4, 0.4].forEach((x) => { rod(V3(x, 0.25, 0.55), V3(x, 0.8, -0.35), 0.025, chrome, g); rod(V3(x, 0.25, -0.5), V3(x, 0.8, 0.35), 0.025, chrome, g); rod(V3(x, 0.75, -0.5), V3(x, 0.97, -0.98), 0.025, chrome, g); }); rod(V3(-0.42, 0.97, -0.98), V3(0.42, 0.97, -0.98), 0.04, dark, g);
  const pg = phoneGeo(), sg = new THREE.PlaneGeometry(0.16, 0.31), bodies = new THREE.InstancedMesh(pg, M({ color: '#2A2D3A', roughness: 0.4 }), n), scr = [0, 1, 2, 3, 4].map((k) => new THREE.InstancedMesh(sg, scrMat(k), Math.ceil(n / 5)));
  bodies.castShadow = true; const heap = new THREE.Group(); heap.add(bodies, ...scr); g.add(heap); [bodies, ...scr].forEach((o) => { o.frustumCulled = false; });
  const P = []; for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, y = Math.sqrt(u), a = i * 2.39996, r = Math.sqrt(1 - y * y) * 0.97 + 0.03, lay = 0.78 + ((i * 7) % 20) / 20 * 0.3; const p = V3(Math.cos(a) * r * 0.56 * lay, 0.9 + y * 0.62 * lay, 0.12 + Math.sin(a) * r * 0.74 * lay); const nrm = V3(Math.cos(a) * r, y * 0.85 + 0.1, Math.sin(a) * r).normalize();
    const q = new THREE.Quaternion().setFromUnitVectors(V3(0, 0, 1), nrm), e = new THREE.Quaternion().setFromEuler(new THREE.Euler((rnd(i * 3) - 0.5) * 0.16, (rnd(i * 5) - 0.5) * 0.16, (rnd(i * 7) - 0.5) * 1.5)); p.y += Math.max(0, 0.13 - y * 0.35); P.push({ p, q: q.multiply(e) }); }
  const m4 = new THREE.Matrix4(), off = new THREE.Vector3(), one = V3(1, 1, 1), zero = V3(0, 0, 0), pp = V3(0, 0, 0), q2 = new THREE.Quaternion(), ax = V3(0, 0, 1);
  g.pose = (fill = 1, t = 0, amp = 0) => { P.forEach(({ p, q }, i) => { const on = i < fill * n; pp.copy(p); q2.copy(q); if (amp) { pp.y += Math.abs(Math.sin(t * 17 + i * 1.7)) * 0.035 * amp; q2.multiply(new THREE.Quaternion().setFromAxisAngle(ax, Math.sin(t * 40 + i) * 0.12 * amp)); }
    m4.compose(pp, q2, on ? one : zero); bodies.setMatrixAt(i, m4); off.set(0, 0, 0.004).applyQuaternion(q2); m4.setPosition(pp.x + off.x, pp.y + off.y, pp.z + off.z); scr[i % 5].setMatrixAt(Math.floor(i / 5), m4); }); [bodies, ...scr].forEach((o) => { o.instanceMatrix.needsUpdate = true; }); };
  g.roll = (a) => g.wheels.forEach((w) => { w.rotation.x = a; }); g.heap = P; g.pose(); return g;
}
export function phone3d(k = 0) { const g = new THREE.Group(); const b = new THREE.Mesh(phoneGeo(), M({ color: '#2A2D3A' })); b.castShadow = true; const s = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.31), scrMat(k)); s.position.z = 0.004; g.add(b, s); return g; }

// ---------- lemonade stand ----------
export function lemonade() {
  const g = new THREE.Group(), y = M({ map: WD.T.planks('#FFC93A', [1, 1]), roughness: 0.7 }), wt = M({ color: '#FFFFFF' }), parts = [];
  const put = (o) => { parts.push({ o, p: o.position.clone(), r: o.rotation.clone() }); return o; };
  for (let i = 0; i < 5; i++) put(box(1.6, 0.18, 0.06, y, 0, 0.12 + i * 0.185, 0.3, g)); [-0.77, 0.77].forEach((x) => { put(box(0.08, 2.1, 0.08, wt, x, 1.05, 0.3, g)); put(box(0.08, 1.0, 0.08, wt, x, 0.5, -0.3, g)); });
  put(box(1.75, 0.07, 0.8, y, 0, 1.02, 0, g)); const s = WD.signBoard('LEMONADE', { w: 1.8, h: 0.5, bg: '#E8243C', fg: '#FFFFFF', font: 'Inter' }); s.position.set(0, 2.05, 0.34); g.add(s); put(s);
  const jug = cyl(0.14, 0.12, 0.34, M({ color: '#FFE64A', roughness: 0.1, transparent: true, opacity: 0.9 }), -0.4, 1.23, 0.1, g); put(jug); [0.1, 0.32, 0.54].forEach((x) => put(cyl(0.06, 0.045, 0.14, M({ color: '#FFFFFF' }), x, 1.13, 0.12, g))); [[0.35, -0.12], [0.5, -0.15], [0.43, -0.05]].forEach(([x, z], i) => { const l = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), M({ color: '#FFE01A' })); l.scale.x = 1.25; l.position.set(x, 1.12 + (i === 2 ? 0.1 : 0), z); g.add(l); put(l); });
  /** k seconds since the hit (<= 0: intact); pieces fly in direction +z and land */
  g.smash = (k) => parts.forEach(({ o, p, r }, i) => { o.position.copy(p); o.rotation.copy(r); if (k <= 0) return; const vx = (rnd(i * 3 + 1) - 0.5) * 5, vz = 2 + rnd(i * 7) * 5, vy = 2.5 + rnd(i * 5) * 3.5, tl = Math.min(k, (vy + Math.sqrt(vy * vy + 19.6 * p.y)) / 9.8); o.position.x += vx * tl; o.position.z += vz * tl; o.position.y = Math.max(0.06, p.y + vy * tl - 4.9 * tl * tl); o.rotation.x += rnd(i) * 9 * tl; o.rotation.z += (rnd(i * 9) - 0.5) * 9 * tl; });
  return g;
}

const asphalt = () => WD.canvasTex('asph2', 512, 512, (g, w, h) => { g.fillStyle = '#5B606C'; g.fillRect(0, 0, w, h); for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(${rnd(i) > 0.5 ? '255,255,255' : '0,0,0'},0.07)`; g.fillRect(rnd(i * 3) * w, rnd(i * 7) * h, 3, 3); } g.fillStyle = '#FFCF33'; g.fillRect(w / 2 - 7, 40, 14, 260); g.fillStyle = '#F4F4F4'; g.fillRect(14, 0, 9, h); g.fillRect(w - 23, 0, 9, h); }, [1, 24]);
const concrete = () => WD.canvasTex('conc2', 256, 256, (g, w, h) => { g.fillStyle = '#DDD6C8'; g.fillRect(0, 0, w, h); for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(0,0,0,${rnd(i) * 0.06})`; g.fillRect(rnd(i * 3) * w, rnd(i * 5) * h, 2, 2); } g.fillStyle = '#B3AA9A'; g.fillRect(0, 0, w, 5); }, [1, 70]);

export function suburb(E) {
  const scene = new THREE.Scene(); WD.sky(scene, { top: '#2F86E8', horizon: '#C4E8FA' });
  const sun = WD.sunlight(scene, E, { pos: [7, 11, 8], target: [0, 0, -1], box: 11, i: 2.9, ground: '#9DB37A' }); WD.clouds(scene, [[-30, 26, -100, 16], [20, 34, -110, 20], [55, 22, -90, 12], [0, 18, -120, 12]]);
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(260, 260), M({ map: WD.T.grass('#6FC24A', [60, 60]) })); gr.rotation.x = -Math.PI / 2; gr.receiveShadow = true; scene.add(gr);
  WD.hills(scene, { z: -135 });
  const road = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 150), M({ map: asphalt(), roughness: 0.9 })); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.012, -45); road.receiveShadow = true; scene.add(road);
  const tint = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 150), new THREE.MeshBasicMaterial({ color: '#2FD060', transparent: true, opacity: 0.75, toneMapped: false, depthWrite: false })); tint.rotation.x = -Math.PI / 2; tint.position.set(0, 0.03, -45); scene.add(tint);
  [-1, 1].forEach((s) => { box(1.5, 0.14, 150, M({ map: concrete() }), s * 4.05, 0.07, -45, scene); });
  const HC = [['#FF9E80', '#7A3E4A', '#2F8F5B'], ['#8FD0EA', '#3A4A6A', '#E8243C'], ['#FFE08A', '#B5553C', '#2466D8'], ['#C9B2F2', '#4A3A6A', '#FFC21A'], ['#A8E0B0', '#7A4A33', '#E8243C'], ['#FFC2D6', '#3E5FA8', '#2F8F5B']];
  [-1, 1].forEach((s) => { for (let i = 0; i < 9; i++) { const z = 9 - i * 9 - (s > 0 ? 3 : 0), c = HC[(i * 2 + (s > 0 ? 3 : 0) + (i >> 1)) % 6]; const h = house({ wall: c[0], roof: c[1], door: c[2] }); h.position.set(s * 11.2, 0, z); h.rotation.y = s < 0 ? Math.PI / 2 : -Math.PI / 2; scene.add(h);
    const pa = box(3.4, 0.05, 1.2, M({ color: '#DDD6C8' }), s * 6.4, 0.03, z, scene); pa.castShadow = false; const f = WD.fence(3, '#FFFFFF'); f.rotation.y = Math.PI / 2; f.position.set(s * 5.1, 0, z + 4.2); scene.add(f);
    const t = WD.tree(0.95 + rnd(i + s) * 0.35, i % 2 ? '#4FAE3C' : '#3F9A44'); t.position.set(s * 6.6, 0, z + 4.4 - 1.2); scene.add(t);
    const mb = new THREE.Group(); cyl(0.04, 0.04, 1.0, M({ color: '#7A5234' }), 0, 0.5, 0, mb, 8); box(0.24, 0.24, 0.42, M({ color: c[2] }), 0, 1.1, 0, mb); mb.position.set(s * 5.05, 0, z - 1.4); scene.add(mb);
    for (let k = 0; k < 5; k++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.34, 1), M({ color: ['#FF6FA5', '#FFD23E', '#FFFFFF', '#FF7A3C', '#B98CFF'][(k + i) % 5] })); b.scale.y = 0.7; b.position.set(s * 7.6, 0.2, z - 2.6 + k * 1.3); if (Math.abs(b.position.z - z) > 0.8) { b.castShadow = true; scene.add(b); } } } });
  const st = stroller(200); scene.add(st); const kcar = car('#F0202F', { open: true }); scene.add(kcar);
  const cars = ['#2E9BFF', '#FFC21A', '#35C26B', '#FF7A1C', '#8A5CF0', '#F4F6F8'].map((c) => { const k = car(c); scene.add(k); return k; });
  const lem = lemonade(); scene.add(lem);
  const ghosts = []; for (let r = 0; r < 13; r++) for (let l = 0; l < 2; l++) { const k = car(['#FF3B3B', '#FF5A3C', '#F0202F'][(r + l) % 3]); k.position.set(l ? 1.5 : -1.5, 0, 6 - r * 4.6); k.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.material = new THREE.MeshStandardMaterial({ color: o.material.color, transparent: true, opacity: 0.72, roughness: 0.4, emissive: '#FF1A1A', emissiveIntensity: 0.22 }); } }); scene.add(k); ghosts.push(k); }
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.17, 20, 14), M({ color: '#FF7A1C' })); ball.castShadow = true; scene.add(ball);
  const reset = () => { [st, kcar, lem, ball, ...cars, ...ghosts].forEach((o) => { o.visible = false; o.rotation.set(0, 0, 0); }); st.scale.setScalar(0.9); tint.visible = false; lem.smash(0); cars.forEach((c) => c.scale.setScalar(1)); };
  return { scene, sun, st, kcar, cars, lem, ghosts, ball, tint, reset };
}
export function farm(E) {
  const { scene, sun } = WD.meadow(E, { fenceOn: true, treesOn: true });
  { const m4 = new THREE.Matrix4(); scene.traverse((o) => { if (!o.isInstancedMesh) return; for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m4); if (Math.abs(m4.elements[12]) < 2.35) { m4.makeScale(0, 0, 0); o.setMatrixAt(i, m4); } } }); }   // no flowers on the track
  const dirt = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 60), M({ map: WD.T.dirt('#A8693E', [1, 12]) })); dirt.rotation.x = -Math.PI / 2; dirt.position.set(0, 0.015, -14); dirt.receiveShadow = true; scene.add(dirt);
  const barn = new THREE.Group(), red = M({ map: WD.T.planks('#D8342E', [2, 2]) }), wh = M({ color: '#FFFFFF' }); box(6, 4, 5, red, 0, 2, 0, barn); const sh = new THREE.Shape(); sh.moveTo(-3.3, 0); sh.lineTo(-2, 1.7); sh.lineTo(0, 2.6); sh.lineTo(2, 1.7); sh.lineTo(3.3, 0); const rf = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 5.2, bevelEnabled: false }), M({ color: '#5A2A2A' })); rf.position.set(0, 4, -2.6); rf.castShadow = true; barn.add(rf);
  box(2.2, 2.8, 0.1, wh, 0, 1.4, 2.52, barn); box(1.9, 2.5, 0.12, red, 0, 1.35, 2.54, barn); const d1 = box(0.16, 3.0, 0.14, wh, 0, 1.35, 2.56, barn); d1.rotation.z = 0.65; const d2 = box(0.16, 3.0, 0.14, wh, 0, 1.35, 2.56, barn); d2.rotation.z = -0.65; barn.position.set(4.6, 0, -11); barn.rotation.y = -0.3; scene.add(barn);
  const mud = M({ color: '#6B4024', roughness: 0.25 }); [[0, 0.6, 1.9], [-1.1, 2, 1.0], [1.2, -0.8, 1.1]].forEach(([x, z, r]) => { const c = new THREE.Mesh(new THREE.CircleGeometry(r, 28), mud); c.rotation.x = -Math.PI / 2; c.position.set(x, 0.03 + r * 0.002, z); c.receiveShadow = true; scene.add(c); });
  [[-3.4, -4, 1], [3.6, -5, 1.1], [-4.4, -9, 1.2]].forEach(([x, z, s]) => { const h = cyl(0.6 * s, 0.6 * s, 0.9 * s, M({ map: WD.T.planks('#E8B93C', [2, 1]) }), x, 0.6 * s, z, scene, 24); h.rotation.z = Math.PI / 2; });
  const kcar = car('#F0202F', { open: true }); scene.add(kcar); const splat = new THREE.Group(); kcar.add(splat); for (let i = 0; i < 26; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.07 + rnd(i) * 0.11, 10, 8), mud); const s = i % 2 ? 1 : -1; if (i < 16) { b.position.set(s * 0.88, 0.45 + rnd(i * 3) * 0.4, -1.7 + rnd(i * 5) * 3.4); b.scale.x = 0.25; } else { b.position.set((rnd(i * 3) - 0.5) * 1.5, 0.5 + rnd(i * 7) * 0.3, 2.05); b.scale.z = 0.25; } splat.add(b); }
  const cars = ['#2E9BFF', '#FFC21A', '#35C26B', '#8A5CF0'].map((c) => { const k = car(c); scene.add(k); return k; });
  const reset = () => { [kcar, ...cars].forEach((o) => { o.visible = false; o.rotation.set(0, 0, 0); }); };
  return { scene, sun, kcar, cars, reset };
}

// ---------- 2D animals (Card) ----------
/** cow. st: { bust, mood, chew 0..6, tongue 0..1, look, blink } in a 900 x 900 box, facing the viewer */
export function cowDraw(g, st, cw, ch) {
  const s = (f, w = 10) => { g.fillStyle = f; g.fill(); g.strokeStyle = INK; g.lineWidth = w; g.stroke(); }, cx = cw / 2, hy = 300;
  if (!st.bust) { [[-190, 1], [-90, 0], [110, 0], [200, 1]].forEach(([x]) => { g.beginPath(); g.roundRect(cx + x - 28, 600, 56, 262, 14); s('#FFFFFF'); g.beginPath(); g.roundRect(cx + x - 30, 826, 60, 38, 8); s(INK); }); g.beginPath(); g.ellipse(cx, 560, 290, 170, 0, 0, 7); s('#FFFFFF'); }
  else { g.beginPath(); g.moveTo(cx - 170, ch - 20); g.bezierCurveTo(cx - 180, 560, cx - 120, 440, cx, 440); g.bezierCurveTo(cx + 120, 440, cx + 180, 560, cx + 170, ch - 20); g.closePath(); s('#FFFFFF'); }
  g.save(); g.beginPath(); st.bust ? g.rect(cx - 160, 450, 320, ch - 480) : g.ellipse(cx, 560, 284, 164, 0, 0, 7); g.clip(); g.fillStyle = INK; [[-200, 540, 90, 70], [150, 620, 110, 80], [60, 470, 60, 40], [-60, 700, 60, 50]].forEach(([x, y, a, b]) => { g.beginPath(); g.ellipse(cx + x * (st.bust ? 0.6 : 1), y + (st.bust ? 60 : 0), a, b, 0.4, 0, 7); g.fill(); }); g.restore();
  g.fillStyle = '#FFC93A'; g.beginPath(); g.roundRect(cx - 34, 520, 68, 70, 16); s('#FFC93A', 8);
  [-1, 1].forEach((k) => { g.save(); g.translate(cx + k * 175, hy - 60); g.rotate(k * (0.35 + 0.08 * Math.sin(st.chew || 0))); g.beginPath(); g.ellipse(k * 40, 0, 82, 38, 0, 0, 7); s(k < 0 ? INK : '#FFFFFF'); g.fillStyle = '#FF9CB4'; g.beginPath(); g.ellipse(k * 44, 6, 48, 18, 0, 0, 7); g.fill(); g.restore(); g.beginPath(); g.moveTo(cx + k * 80, hy - 170); g.quadraticCurveTo(cx + k * 150, hy - 190, cx + k * 140, hy - 270); g.quadraticCurveTo(cx + k * 80, hy - 240, cx + k * 45, hy - 185); g.closePath(); s('#F2DFB0', 9); });
  const hd = new Path2D(); hd.ellipse(cx, hy - 20, 170, 190, 0, 0, 7); g.fillStyle = '#FFFFFF'; g.fill(hd); g.save(); g.clip(hd); g.fillStyle = INK; g.beginPath(); g.ellipse(cx - 130, hy - 60, 120, 140, 0.2, 0, 7); g.fill(); g.restore(); g.strokeStyle = INK; g.lineWidth = 10; g.stroke(hd);
  const [lx, ly] = st.look || [0, 0]; [-1, 1].forEach((k) => { const x = cx + k * 70, y = hy - 50; g.beginPath(); g.ellipse(x, y, 40, 46, 0, 0, 7); s('#FFFFFF', 7); if (st.blink || st.mood === 'love') { g.beginPath(); g.ellipse(x, y, 41, 47, 0, 0, 7); s(k < 0 ? '#3A3750' : '#FFE3EA', 7); g.beginPath(); g.arc(x, y + 6, 26, Math.PI * 1.1, Math.PI * 1.9); g.lineWidth = 9; g.stroke(); return; } g.fillStyle = INK; g.beginPath(); g.arc(x + lx * 14, y + ly * 14 + 6, 18, 0, 7); g.fill(); g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(x + lx * 14 - 6, y + ly * 14, 6, 0, 7); g.fill(); g.save(); g.beginPath(); g.ellipse(x, y, 40, 46, 0, 0, 7); g.clip(); g.fillStyle = k < 0 ? '#3A3750' : '#FFE3EA'; g.fillRect(x - 45, y - 50, 90, 44); g.restore(); g.lineWidth = 8; g.beginPath(); g.moveTo(x - 40, y - 6); g.lineTo(x + 40, y - 6); g.stroke(); });
  const c = Math.sin(st.chew || 0) * 16; if (st.tongue) { g.beginPath(); g.moveTo(cx + 20 + c, hy + 150); g.quadraticCurveTo(cx - 120 * st.tongue, hy + 250, cx - 260 * st.tongue, hy + 120); g.quadraticCurveTo(cx - 250 * st.tongue, hy + 60, cx - 200 * st.tongue, hy + 100); g.quadraticCurveTo(cx - 100 * st.tongue, hy + 170, cx - 50, hy + 130); g.closePath(); s('#FF6F8E', 8); }
  g.beginPath(); g.ellipse(cx, hy + 100, 132, 82, 0, 0, 7); s('#FFB3C2'); [-1, 1].forEach((k) => { g.fillStyle = '#C9566E'; g.beginPath(); g.ellipse(cx + k * 52, hy + 78, 16, 22, k * 0.3, 0, 7); g.fill(); }); g.lineWidth = 9; g.beginPath(); g.moveTo(cx - 56 + c, hy + 132); g.quadraticCurveTo(cx + c * 1.6, hy + 158, cx + 56 + c, hy + 128); g.stroke();
  if (st.grass) { g.strokeStyle = '#3FA33C'; g.lineWidth = 10; [-10, 6, 20].forEach((d, i) => { g.beginPath(); g.moveTo(cx + 52 + c, hy + 132); g.quadraticCurveTo(cx + 110 + c, hy + 140 + d, cx + 150 + c + i * 8, hy + 120 + d * 2); g.stroke(); }); }
}
/** snail facing right in a 700 x 460 box */
export function snailDraw(g, st) {
  const s = (f) => { g.fillStyle = f; g.fill(); g.strokeStyle = INK; g.lineWidth = 11; g.stroke(); }, q = Math.sin(st.phase || 0) * 12;
  g.beginPath(); g.moveTo(50 - q, 420); g.quadraticCurveTo(250, 330, 450, 350); g.quadraticCurveTo(480, 220, 560, 200); g.quadraticCurveTo(650, 200, 640, 300); g.quadraticCurveTo(620, 420, 540 + q, 420); g.closePath(); s('#9BE05A');
  [[540, 90], [625, 100]].forEach(([x, y]) => { g.strokeStyle = INK; g.lineWidth = 22; g.beginPath(); g.moveTo(585, 220); g.lineTo(x, y); g.stroke(); g.beginPath(); g.arc(x, y, 36, 0, 7); s('#FFFFFF'); g.fillStyle = INK; g.beginPath(); g.arc(x + 12, y + 2, 14, 0, 7); g.fill(); g.fillStyle = '#9BE05A'; g.beginPath(); g.arc(x, y, 34, Math.PI, 0); g.fill(); g.lineWidth = 9; g.beginPath(); g.moveTo(x - 36, y); g.lineTo(x + 36, y); g.stroke(); });
  g.lineWidth = 9; g.beginPath(); g.moveTo(575, 300); g.quadraticCurveTo(605, 325, 632, 288); g.stroke();
  g.beginPath(); g.arc(270, 230, 165, 0, 7); s('#FF8A1C'); g.strokeStyle = '#B8500E'; g.lineWidth = 18; g.beginPath(); for (let a = 0; a < 15; a += 0.2) { const r = 8 + a * 9; g.lineTo(270 + Math.cos(a) * r, 240 + Math.sin(a) * r); } g.stroke();
}

// ---------- the map app (2D overlay) ----------
/** st: { red 0..1, route 0..1 (detour drawn), you 0..1 (car along main street), banner, dots, t } draws a big phone centred at x, y */
export function phoneMap(c, x, y, sc, rot, st) {
  const w = 760, h = 1180; c.save(); c.translate(x, y); c.rotate(rot); c.scale(sc, sc); c.fillStyle = 'rgba(0,0,0,0.35)'; c.beginPath(); c.roundRect(-w / 2 - 14, -h / 2 + 4, w + 60, h + 50, 90); c.fill();
  c.fillStyle = '#1B1D28'; c.strokeStyle = INK; c.lineWidth = 10; c.beginPath(); c.roundRect(-w / 2 - 26, -h / 2 - 26, w + 52, h + 52, 92); c.fill(); c.stroke(); c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, 68); c.clip();
  c.fillStyle = '#DFF0D2'; c.fillRect(-w / 2, -h / 2, w, h); const R = (x1, y1, x2, y2, ww, col) => { c.strokeStyle = col; c.lineWidth = ww; c.lineCap = 'round'; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); };
  c.fillStyle = '#F6E9D2'; [[-190, -250, 190, 160], [140, -250, 190, 160], [-190, 20, 190, 190], [140, 20, 190, 190], [-190, 300, 190, 200], [140, 300, 190, 200]].forEach(([a, b, d, e]) => { c.beginPath(); c.roundRect(a, b, d, e, 18); c.fill(); }); c.fillStyle = '#9BD98A'; c.beginPath(); c.roundRect(-370, 20, 60, 190, 18); c.fill();
  const roads = [[60, -620, 60, 620], [-400, -30, 400, -30], [-400, 255, 400, 255], [-270, -620, -270, 620]]; roads.forEach((r) => R(...r, 74, '#C9CEC6')); roads.forEach((r) => R(...r, 58, '#FFFFFF'));
  const k = st.red || 0; R(60, -600, 60, 240, 40, k > 0.5 ? '#F0202F' : '#2FD060'); if (k > 0.5 && st.t != null) { c.globalAlpha = 0.35 + 0.35 * Math.sin(st.t * 12); R(60, -600, 60, 240, 66, '#FF6A6A'); c.globalAlpha = 1; R(60, -600, 60, 240, 40, '#F0202F'); }
  if (st.route) { const P = [[60, 560], [60, 255], [-270, 255], [-270, -620]], L = [305, 330, 875]; let q = st.route * 1510; c.strokeStyle = '#1F6BFF'; c.lineWidth = 34; c.lineJoin = 'round'; c.beginPath(); c.moveTo(...P[0]); let e = P[0]; for (let i = 0; i < 3 && q > 0; i++) { const f = Math.min(1, q / L[i]); e = [P[i][0] + (P[i + 1][0] - P[i][0]) * f, P[i][1] + (P[i + 1][1] - P[i][1]) * f]; c.lineTo(...e); q -= L[i]; } c.stroke(); }
  (st.cars || []).forEach(([cx, cy, col = '#1F6BFF', r = 26]) => { const pr = ((st.t || 0) * 1.4 + cy * 0.003) % 1; c.fillStyle = col; c.globalAlpha = 0.35 * (1 - Math.abs(pr)); c.beginPath(); c.arc(cx, cy, r + 40 * Math.abs(pr), 0, 7); c.fill(); c.globalAlpha = 1; c.strokeStyle = '#FFFFFF'; c.lineWidth = 8; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fill(); c.stroke(); });
  c.save(); c.translate(158, -270); c.rotate(-Math.PI / 2); c.fillStyle = '#4A4E5A'; c.font = '900 40px Inter'; c.textAlign = 'center'; c.fillText('ROSA\u2019S STREET', 0, 0); c.restore();
  if (st.banner) { const b = st.banner; c.save(); c.translate(0, -h / 2 + 120 - (1 - b.k) * 260); c.fillStyle = b.bg || '#F0202F'; c.beginPath(); c.roundRect(-345, -78, 690, 156, 44); c.fill(); c.fillStyle = '#FFFFFF'; c.font = '900 72px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; while (c.measureText(b.text).width > 640) c.font = `900 ${parseInt(c.font.split(' ')[1]) - 3}px Inter`; c.fillText(b.text, 0, 6); c.restore(); }
  c.restore();
}
