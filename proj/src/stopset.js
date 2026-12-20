// Sets for "The Real Reason Stop Signs Were Yellow" (Tall Tale 3D):
// ROAD (era 'old' = 1920s dirt crossroads, rails + round RR sign, open roadsters; era 'new' = today, asphalt, lane lines, sidewalks),
// night variant of the old road (blue moonlight + headlights), OFFICE = 1923 highway engineers' office (drafting table, sign stands, danger chart).
import * as THREE from 'three';
import * as WD from './core/world.js';
import { train, rails, house } from './core/props.js';
export const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const M = (o) => WD.mat(o);
const box = (w, h, d, m, x = 0, y = 0, z = 0, parent) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; if (parent) parent.add(b); return b; };
const cyl = (r1, r2, h, m, x, y, z, parent, seg = 24) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m); c.position.set(x, y, z); c.castShadow = c.receiveShadow = true; if (parent) parent.add(c); return c; };
const INK = '#1F1C33';

// ── sign shapes (unit radius) ──
export function shapePts(kind, r = 1) {
  if (kind === 'circle') return Array.from({ length: 48 }, (_, i) => [Math.cos(i / 48 * Math.PI * 2) * r, Math.sin(i / 48 * Math.PI * 2) * r]);
  if (kind === 'oct') return Array.from({ length: 8 }, (_, i) => [Math.cos((i + 0.5) / 8 * Math.PI * 2) * r, Math.sin((i + 0.5) / 8 * Math.PI * 2) * r]);
  if (kind === 'diamond') return [[r, 0], [0, r], [-r, 0], [0, -r]];
  return [[r * 0.72, r * 0.72], [-r * 0.72, r * 0.72], [-r * 0.72, -r * 0.72], [r * 0.72, -r * 0.72]];
}
/** draws a sign face on a 2D context at (0,0), radius R; kind, background col, text, text colour */
export function drawSign(g, kind, R, col, text, fg = INK, lineCol = '#FFFFFF') {
  const path = (r) => { g.beginPath(); shapePts(kind, r).forEach(([x, y], i) => (i ? g.lineTo(x, -y) : g.moveTo(x, -y))); g.closePath(); };
  g.save(); g.lineJoin = 'round';
  const half = col === 'HALF'; if (half) col = '#FFD23E';
  path(R); g.fillStyle = INK; g.fill(); path(R * 0.95); g.fillStyle = lineCol; g.fill(); path(R * 0.88); g.fillStyle = col; g.fill();
  if (half) { g.save(); path(R * 0.88); g.clip(); g.fillStyle = '#E8243C'; g.beginPath(); g.moveTo(R * 0.15, -R); g.bezierCurveTo(R * 0.4, -R * 0.45, R * 0.62, -R * 0.05, R, R * 0.3); g.lineTo(R, -R); g.closePath(); g.fill();
    [0.25, 0.42, 0.6, 0.78].forEach((u, i) => { const x = R * 0.15 + R * 0.85 * u, y = -R + R * 1.3 * u, l = R * (0.1 + 0.07 * (i % 2)); g.beginPath(); g.moveTo(x - R * 0.035, y - R * 0.05); g.lineTo(x - R * 0.03, y + l); g.arc(x, y + l, R * 0.035, Math.PI, 0, true); g.lineTo(x + R * 0.035, y - R * 0.05); g.fill(); }); g.restore(); }
  if (kind === 'circle' && text === 'RR') {
    g.strokeStyle = fg; g.lineWidth = R * 0.11; g.lineCap = 'butt'; g.beginPath(); g.moveTo(-R * 0.62, -R * 0.62); g.lineTo(R * 0.62, R * 0.62); g.moveTo(R * 0.62, -R * 0.62); g.lineTo(-R * 0.62, R * 0.62); g.stroke();
    g.fillStyle = fg; g.font = `900 ${R * 0.5}px Inter`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('R', -R * 0.5, 0); g.fillText('R', R * 0.5, 0);
  } else if (text) { g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; let fs = R * 0.62; g.font = `900 ${fs}px Inter`; while (g.measureText(text).width > R * 1.5) { fs -= 2; g.font = `900 ${fs}px Inter`; } g.fillText(text, 0, R * 0.04); }
  g.restore();
}
/** a road sign on a post; origin = foot of the post; faces +z. .face(col,text,fg) swaps the face; .glow(k) */
export function roadSign(kind, col, text, fg = INK, { size = 0.42, post = 2.1 } = {}) {
  const g = new THREE.Group();
  cyl(0.035, 0.035, post + 0.1, M({ color: '#8C939C', metalness: 0.6, roughness: 0.35 }), 0, (post + 0.1) / 2, -0.03, g, 10);
  const sh = new THREE.Shape(); shapePts(kind, size).forEach(([x, y], i) => (i ? sh.lineTo(x, y) : sh.moveTo(x, y))); sh.closePath();
  const body = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.025, bevelEnabled: false }), M({ color: '#B8C0C8', metalness: 0.5, roughness: 0.4 })); body.position.set(0, post, -0.02); body.castShadow = true; g.add(body);
  const mats = {};
  const faceMat = (c, t, f) => { const k = kind + c + t + f; if (!mats[k]) mats[k] = new THREE.MeshStandardMaterial({ roughness: 0.45, transparent: true, alphaTest: 0.5, emissive: '#FFFFFF', emissiveIntensity: 0, map: WD.canvasTex('sg' + k, 512, 512, (cx, w, h) => { cx.clearRect(0, 0, w, h); cx.save(); cx.translate(w / 2, h / 2); drawSign(cx, kind, w * 0.49, c, t, f); cx.restore(); }) }); mats[k].emissiveMap = mats[k].map; return mats[k]; };
  const face = new THREE.Mesh(new THREE.PlaneGeometry(size * 2.04, size * 2.04), faceMat(col, text, fg)); face.position.set(0, post, 0.008); face.castShadow = false; g.add(face);
  g.face = (c, t, f = INK) => { face.material = faceMat(c, t, f); };
  g.glow = (k) => { face.material.emissiveIntensity = k; };
  g.top = post; g.size = size; g.faceMesh = face;
  return g;
}

/** an open 1920s roadster (also used as a modern convertible). faces +z; origin = ground centre. .seat = local seat pos */
export function roadster(col = '#2E5A44', { modern = false } = {}) {
  const g = new THREE.Group(), m = M({ color: col, roughness: 0.35, metalness: 0.25 }), dark = M({ color: '#1E1E24', roughness: 0.6 }), chrome = M({ color: '#E6ECF2', metalness: 0.9, roughness: 0.15 });
  box(1.5, 0.5, 3.3, m, 0, 0.72, 0, g); box(1.24, 0.32, 1.15, m, 0, 1.08, 1.02, g);
  box(1.0, 0.5, 0.06, chrome, 0, 1.0, 1.66, g);
  box(1.36, 0.42, 0.04, M({ color: '#CFEAFF', transparent: true, opacity: 0.35, roughness: 0.05 }), 0, 1.45, 0.42, g); box(1.4, 0.05, 0.06, chrome, 0, 1.67, 0.42, g);
  box(1.36, 0.36, 0.16, M({ color: modern ? '#1F1C33' : '#8E2A22', roughness: 0.6 }), 0, 1.06, -0.85, g);
  [-0.86, 0.86].forEach((x) => box(0.18, 0.06, 2.0, dark, x, 0.45, 0, g));
  const wheels = [];
  [[-0.8, 1.1], [0.8, 1.1], [-0.8, -1.15], [0.8, -1.15]].forEach(([x, z]) => { const w = cyl(0.42, 0.42, 0.24, dark, x, 0.42, z, g, 18); w.rotation.z = Math.PI / 2; const hub = cyl(0.2, 0.2, 0.26, modern ? chrome : M({ color: '#F2E6CF' }), x, 0.42, z, g, 12); hub.rotation.z = Math.PI / 2; wheels.push(w, hub); });
  const lampM = new THREE.MeshStandardMaterial({ color: '#FFF3C8', emissive: '#FFE7A0', emissiveIntensity: 0.4 });
  [-0.55, 0.55].forEach((x) => { const l = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 8), lampM); l.position.set(x, 1.12, 1.68); g.add(l); cyl(0.14, 0.14, 0.08, chrome, x, 1.12, 1.62, g, 12).rotation.x = Math.PI / 2; });
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.025, 6, 16), dark); wheel.position.set(-0.32, 1.35, 0.15); wheel.rotation.x = -0.9; g.add(wheel);
  g.lamps = lampM; g.wheels = wheels; g.seat = V3(-0.32, 0.58, -0.3);
  g.spin = (t) => wheels.forEach((w) => (w.rotation.x = -t * 8));
  return g;
}

let dustT = null;
function dustTex() { if (dustT) return dustT; const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); const gr = x.createRadialGradient(64, 64, 4, 64, 64, 60); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.6, 'rgba(255,255,255,0.7)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128); dustT = new THREE.CanvasTexture(c); return dustT; }
/** skid dust puffs; .set(pos, k, t) */
export function dust(n = 12, col = '#E8C79A') {
  const g = new THREE.Group(), ps = [];
  for (let i = 0; i < n; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dustTex(), transparent: true, depthWrite: false, color: col })); g.add(s); ps.push(s); }
  g.set = (k, t) => { g.visible = k > 0; ps.forEach((p, i) => { const a = ((t * 1.3 + i / n) % 1); p.position.set(((i * 7) % 5 - 2) * 0.35 + Math.sin(i) * a * 0.6, 0.15 + a * 0.9, -a * 1.6 - (i % 3) * 0.2); const s = (0.4 + a * 1.5) * k; p.scale.set(s, s, 1); p.material.opacity = (1 - a) * 0.85 * Math.min(1, k); }); };
  return g;
}

// ── ROAD: crossroads centred at (0,0,-4). NS road x -3..3, EW road z -7..-1. Stop sign at (3.7,0,-0.3) facing +z.
export function road(E, { era = 'old', night = false } = {}) {
  const scene = new THREE.Scene(); const old = era === 'old';
  if (night) WD.sky(scene, { top: '#101848', horizon: '#3E58A8', ground: '#2A3A70' }); else WD.sky(scene, { top: '#2F86E8', horizon: '#BFE8FF' });
  const sun = night ? WD.sunlight(scene, E, { col: '#AFC4FF', i: 0.9, pos: [-6, 10, 4], target: [1, 0.5, -3], box: 14, sky: '#5A6CB8', ground: '#2A2A40', hemi: 0.55, env: 0.12 })
    : WD.sunlight(scene, E, { pos: [7, 11, 8], target: [1.5, 0.5, -3], box: 14, i: 2.7, hemi: 1.15, env: 0.3 });
  if (!night) { WD.clouds(scene, [[-30, 26, -90, 22], [25, 32, -100, 26], [70, 22, -95, 18]]); }
  WD.hills(scene, { z: -80, col: night ? '#2E5A50' : '#79C25A' });
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), M({ map: WD.T.grass(night ? '#3F7A4E' : '#79C25A', [60, 60]) })); gr.rotation.x = -Math.PI / 2; gr.position.y = -0.02; gr.receiveShadow = true; scene.add(gr);
  const roadMat = old ? M({ map: WD.T.dirt('#C98A52', [2, 10]) }) : M({ color: '#3B3F4A', roughness: 0.9, map: WD.T.dirt('#454A56', [2, 10], false) });
  const rNS = new THREE.Mesh(new THREE.PlaneGeometry(6, 90), roadMat); rNS.rotation.x = -Math.PI / 2; rNS.position.set(0, 0.0, -20); rNS.receiveShadow = true; scene.add(rNS);
  const rEW = new THREE.Mesh(new THREE.PlaneGeometry(90, 6), roadMat.clone()); rEW.rotation.x = -Math.PI / 2; rEW.position.set(0, 0.005, -4); rEW.receiveShadow = true; scene.add(rEW);
  if (!old) {
    const ym = M({ color: '#FFD23E', roughness: 0.6 }), wm = M({ color: '#FFFFFF', roughness: 0.6 });
    for (let z = 20; z > -60; z -= 3) if (z > -1 || z < -7) box(0.14, 0.01, 1.6, ym, 0, 0.012, z, scene);
    for (let x = -40; x < 40; x += 3) if (x < -3 || x > 3) box(1.6, 0.01, 0.14, ym, x, 0.012, -4, scene);
    box(2.9, 0.012, 0.4, wm, 1.5, 0.012, -0.7, scene);
    [-1, 1].forEach((s) => { box(2.2, 0.16, 90, M({ color: '#C9CDD4', roughness: 0.8 }), s * 4.1, 0.08, -20, scene); });
    [-1, 1].forEach((s) => { const sw = box(90, 0.16, 2.2, M({ color: '#C9CDD4', roughness: 0.8 }), 0, 0.081, -4 + s * 4.1, scene); });
  } else {
    [-1, 1].forEach((s) => { const f = WD.fence(30, '#F4EFE4'); f.position.set(s * 4.6, 0, 10); f.rotation.y = Math.PI / 2; scene.add(f); });
  }
  // houses + trees
  const H = old ? [['#F2E6CF', '#B5553C'], ['#9FD8C9', '#7A3E24'], ['#F7B733', '#8E2A22'], ['#C9A0DC', '#3B3346']] : [['#FF8FA3', '#3B3346'], ['#5BB8F0', '#1F3A7A'], ['#FFD23E', '#E8243C'], ['#7FD34E', '#2E5A44']];
  [[-9, -12, 0], [9.5, -13, 1], [-10, 2, 2], [10, 3, 3], [-14, -22, 1], [15, -24, 0]].forEach(([x, z, k], i) => { const h = house({ wall: H[k][0], roof: H[k][1], door: ['#3C6FB6', '#E8243C', '#2FA34E'][i % 3] }); h.position.set(x, 0, z); h.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2; scene.add(h); });
  [[-6.5, -9], [7, -9.5], [-7, 4], [7.5, 5.5], [-12, -6], [13, -6], [-6, -19], [6.5, -20]].forEach(([x, z], i) => { const t = WD.tree(0.8 + (i % 3) * 0.15, night ? '#2E6A48' : ['#4E9A3C', '#5FB04A', '#3F8A34'][i % 3]); t.position.set(x, 0, z); scene.add(t); });
  if (old) for (let z = 6; z > -40; z -= 11) { const p = WD.pole(7); p.position.set(-4.4, 0, z); scene.add(p); }
  else for (let z = 6; z > -40; z -= 14) { const l = WD.lamp(); l.position.set(-4.3, 0.16, z); l.scale.setScalar(1.3); scene.add(l); }
  // rails + round RR sign
  const rl = rails(120); rl.position.set(0, 0.0, -15); scene.add(rl);
  const rr = roadSign('circle', '#FFD23E', 'RR', INK, { size: 0.45, post: 2.0 }); rr.position.set(3.7, old ? 0 : 0.16, -9.5); scene.add(rr);
  if (!old) { const xb = new THREE.Group(); cyl(0.05, 0.05, 3.2, M({ color: '#F4F4F4' }), 0, 1.6, 0, xb, 8); [0.6, -0.6].forEach((a) => { const b = box(1.6, 0.22, 0.04, M({ color: '#FFFFFF' }), 0, 2.8, 0.06, xb); b.rotation.z = a; }); xb.position.set(3.8, 0.16, -13); scene.add(xb); }
  const tr = train(); tr.position.set(-30, -0.0, -15); scene.add(tr);
  // THE stop sign
  const stop = roadSign('oct', old ? '#FFD23E' : '#E8243C', 'STOP', old ? INK : '#FFFFFF', { size: 0.42, post: 2.05 }); stop.position.set(3.7, old ? 0 : 0.16, -0.3); scene.add(stop);
  // cars
  const carA = roadster(old ? '#2E5A44' : '#19A8C8', { modern: !old }); scene.add(carA);
  const carB = roadster(old ? '#8E2A22' : '#8C4FC9', { modern: !old }); scene.add(carB);
  const dA = dust(12, night ? '#8090B8' : old ? '#E8C79A' : '#C9CDD4'); scene.add(dA);
  // headlight beams for night
  let beam = null;
  if (night) { beam = new THREE.SpotLight('#FFF0C8', 60, 26, 0.38, 0.5, 1.2); beam.castShadow = false; scene.add(beam); scene.add(beam.target); carA.lamps.emissiveIntensity = 2.5; }
  return { scene, sun, stop, rr, tr, carA, carB, dA, beam, old, night,
    reset() { carA.visible = carB.visible = false; dA.visible = false; tr.position.set(-30, 0, -15); tr.update(0, 0); stop.face(old ? '#FFD23E' : '#E8243C', 'STOP', old ? INK : '#FFFFFF'); stop.glow(0); stop.visible = true; },
    /** a car at (x,z) heading angle (0 = +z) */
    car(c, x, z, ry = 0, t = 0) { c.visible = true; c.position.set(x, old ? 0 : 0, z); c.rotation.set(0, ry, 0); c.spin(t); return c; },
    seatOf(c) { return c.localToWorld(c.seat.clone()); },
    lights(c) { if (!beam) return; c.updateMatrixWorld(); beam.position.copy(c.localToWorld(V3(0, 1.15, 1.7))); beam.target.position.copy(c.localToWorld(V3(0.6, 0.6, 12))); beam.target.updateMatrixWorld(); },
  };
}

// ── OFFICE, 1923: highway engineers ──
export function office(E) {
  const R = WD.interior(E, { w: 7, depth: 6, h: 3.6, wall: '#2AA39A', motif: '#36B5AB', floor: '#B8743E', ceiling: '#F2E6CF', signText: null, counterOn: false, picture: false, litter: false, bulbs: true });
  const scene = R.scene; scene.background = new THREE.Color('#BFE4F7');
  const wood = M({ map: WD.T.planks('#8E4A18', [0.6, 0.6]) });
  const tb = new THREE.Group(); tb.position.set(0, 0, -3.3); scene.add(tb);
  box(2.8, 0.08, 1.3, wood, 0, 0.9, 0, tb); [[-1.3, -0.55], [1.3, -0.55], [-1.3, 0.55], [1.3, 0.55]].forEach(([x, z]) => box(0.08, 0.9, 0.08, wood, x, 0.45, z, tb));
  const bp = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.9), M({ map: WD.canvasTex('blueprint', 640, 360, (g, w, h) => { g.fillStyle = '#2466D8'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 4; g.strokeRect(14, 14, w - 28, h - 28); g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke(); g.font = '900 34px Inter'; g.fillStyle = '#FFFFFF'; g.fillText('CROSSROADS · 1923', 40, 60); }) })); bp.rotation.x = -Math.PI / 2; bp.position.set(-0.2, 0.945, 0.05); tb.add(bp);
  // sign stands on the table: diamond (left), octagon (right)
  const dia = roadSign('diamond', '#FFD23E', 'SLOW', INK, { size: 0.3, post: 0.55 }); dia.position.set(-0.9, 0.94, -0.2); tb.add(dia);
  const oct = roadSign('oct', '#FFD23E', 'STOP', INK, { size: 0.3, post: 0.55 }); oct.position.set(0.85, 0.94, -0.2); tb.add(oct);
  // the danger chart on the back wall
  const chart = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.5), M({ roughness: 0.7, map: WD.canvasTex('dchart', 1040, 600, (g, w, h) => { g.fillStyle = '#FFF6DE'; g.fillRect(0, 0, w, h); g.strokeStyle = INK; g.lineWidth = 12; g.strokeRect(6, 6, w - 12, h - 12); g.fillStyle = '#E8243C'; g.fillRect(6, 6, w - 12, 100); g.fillStyle = '#FFFFFF'; g.font = '900 62px Inter'; g.textAlign = 'center'; g.fillText('DANGER LEVEL', w / 2, 80);
    [['square', '#FFFFFF', 1], ['diamond', '#FFD23E', 2], ['oct', '#FFD23E', 3], ['circle', '#FFD23E', 4]].forEach(([k, c, n], i) => { g.save(); g.translate(150 + i * 247, 260); drawSign(g, k, 82, c, ''); g.restore(); for (let j = 0; j < n; j++) { g.fillStyle = '#E8243C'; g.beginPath(); g.arc(150 + i * 247 - (n - 1) * 22 + j * 44, 420, 17, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 5; g.stroke(); } g.fillStyle = INK; g.font = '900 40px Inter'; g.fillText(['INFO', 'CAREFUL', 'STOP', 'MAX'][i], 150 + i * 247, 520); }); }) }));
  chart.position.set(0.3, 2.05, -5.88); scene.add(chart);
  // desk lamp, rolls of plans, filing cabinet
  const lmp = new THREE.Group(); lmp.position.set(1.15, 0.94, -3.75); scene.add(lmp); cyl(0.12, 0.14, 0.04, M({ color: '#2E5A44' }), 0, 0.02, 0, lmp); cyl(0.02, 0.02, 0.5, M({ color: '#C9A13B', metalness: 0.7 }), 0, 0.27, 0, lmp, 8); const shade = cyl(0.08, 0.2, 0.18, M({ color: '#2FA34E', roughness: 0.4 }), 0, 0.55, 0.08, lmp, 16); shade.rotation.x = 0.5;
  [[-1.2, -3.0], [-1.0, -2.9]].forEach(([x, z], i) => { const r = cyl(0.05, 0.05, 0.9, M({ color: ['#F2E6CF', '#BFE4F7'][i] }), x, 0.99, z, scene, 12); r.rotation.z = Math.PI / 2; r.rotation.y = 0.3 * i; });
  const fc = box(0.7, 1.4, 0.6, M({ color: '#6E8A9A', metalness: 0.4, roughness: 0.4 }), 3.0, 0.7, -5.4, scene); [0.35, 0.8, 1.2].forEach((y) => box(0.3, 0.06, 0.04, M({ color: '#C9A13B', metalness: 0.7 }), 3.0, y, -5.08, scene));
  R.sun.key.target.position.set(0, 0.5, -3);
  return { scene, tb, dia, oct, chart, reset() {} };
}
