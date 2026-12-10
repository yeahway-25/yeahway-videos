// Airplane cabin set for "This Flight Has One Weird Rule: Never Clap" (Tall Tale 3D, modern).
// The cabin runs along -z. Front bulkhead + sliding cockpit door at z = 2.6; row r (1..15) seats at z = rowZ(r).
// Seats face +z (toward the cockpit). Seat x: left A -1.51, B -1.03, C -0.55 · aisle |x| < 0.3 · right D 0.55, E 1.03, F 1.51.
// Light modes: setMood(k) 0 = daylight cabin, 1 = purple disco show.
import * as THREE from 'three';
import * as WD from './core/world.js';
import { clamp, lerp } from './core/lib.js';

export const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const M = (o) => WD.mat(o);
const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const box = (w, h, d, m, x = 0, y = 0, z = 0, parent) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; if (parent) parent.add(b); return b; };
export const cyl = (r1, r2, h, m, x, y, z, parent, seg = 14) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m); c.position.set(x, y, z); c.castShadow = c.receiveShadow = true; if (parent) parent.add(c); return c; };
export const sph = (r, m, x, y, z, parent, seg = 20) => { const s = new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.round(seg * 0.7)), m); s.position.set(x, y, z); s.castShadow = true; if (parent) parent.add(s); return s; };

export const SEATX = { A: -1.51, B: -1.03, C: -0.55, D: 0.55, E: 1.03, F: 1.51 };
export const rowZ = (r) => 1.4 - (r - 1) * 0.92;
export const FRONT = 2.6;

const carpet = (rep) => WD.canvasTex('carpet', 256, 256, (g, w, h) => {
  g.fillStyle = '#2E4A7A'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(255,255,255,${0.03 + rnd(i) * 0.05})`; g.fillRect(rnd(i * 3) * w, rnd(i * 5) * h, 2, 2); }
  g.strokeStyle = 'rgba(120,160,220,0.35)'; g.lineWidth = 3; for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(w / 2, h / 2, 20 + k * 26, 0, 7); g.stroke(); }
}, rep);
const fabric = (col, key) => WD.canvasTex('fab' + key, 128, 128, (g, w, h) => {
  g.fillStyle = col; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 400; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.08)'; g.fillRect(rnd(i * 7) * w, rnd(i * 11) * h, 2, 2); }
  g.strokeStyle = 'rgba(255,255,255,0.12)'; g.lineWidth = 2; for (let y = 8; y < h; y += 16) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
});
const windowTex = (key, gate) => WD.canvasTex('win' + key, 256, 384, (g, w, h) => {
  if (gate) {           // parked at the gate: grey jet bridge + tarmac
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#9FD0F2'); gr.addColorStop(0.5, '#D8ECF8'); gr.addColorStop(0.5, '#8A9098'); gr.addColorStop(1, '#6E747C'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#B8BEC6'; g.fillRect(0, h * 0.28, w * 0.8, h * 0.24); g.fillStyle = '#5A6068'; for (let x = 10; x < w * 0.8; x += 34) g.fillRect(x, h * 0.32, 18, h * 0.08);
    g.fillStyle = '#F2C230'; g.fillRect(0, h * 0.78, w, 8);
  } else {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#4F9BE8'); gr.addColorStop(0.62, '#CFEAFB'); gr.addColorStop(0.62, '#7FB86A'); gr.addColorStop(1, '#5E9A52'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,0.9)'; [[60, 90, 40], [90, 80, 30], [190, 130, 34], [215, 125, 24]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); });
    g.fillStyle = '#8A9098'; g.fillRect(0, h * 0.7, w, h * 0.1); g.fillStyle = '#FFFFFF'; for (let x = 0; x < w; x += 50) g.fillRect(x, h * 0.745, 26, 5);
  }
});

function seat(col, key) {
  const g = new THREE.Group(); const fab = M({ map: fabric(col, key), roughness: 0.9 });
  box(0.44, 0.13, 0.46, fab, 0, 0.47, 0.02, g);                                   // cushion
  const back = box(0.44, 0.78, 0.13, fab, 0, 0.88, -0.2, g); back.rotation.x = -0.12;  // backrest
  const cover = box(0.38, 0.2, 0.14, M({ color: '#F4F4F2', roughness: 0.7 }), 0, 1.2, -0.24, g); cover.rotation.x = -0.12;
  box(0.4, 0.4, 0.05, M({ color: '#9AA4B4', roughness: 0.6 }), 0, 0.2, -0.04, g);           // leg skirt
  box(0.05, 0.05, 0.4, M({ color: '#5A6070', roughness: 0.5 }), 0.24, 0.66, 0.0, g);         // armrest
  const tray = box(0.36, 0.3, 0.03, M({ color: '#B9C0CC' }), 0, 0.88, -0.28, g); tray.rotation.x = -0.12;
  return g;
}
function bins(parent, side, n0, n1) {
  const doors = {};
  for (let r = n0; r <= n1; r++) {
    const z = rowZ(r) - 0.46;
    const b = box(0.95, 0.48, 0.9, M({ color: '#E9ECF0', roughness: 0.5 }), side * 1.32, 2.2, z, parent); b.castShadow = false;
    const hinge = new THREE.Group(); hinge.position.set(side * 0.84, 2.44, z); parent.add(hinge);
    const door = box(0.04, 0.48, 0.86, M({ color: '#F6F7F9', roughness: 0.45 }), 0, -0.24, 0, hinge); door.castShadow = false;
    box(0.02, 0.06, 0.3, M({ color: '#8A93A3' }), side * -0.03, -0.4, 0, hinge);
    doors[r] = hinge; hinge.userData.side = side;
  }
  return doors;
}

export function cabin(E) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#1A1C24');
  scene.environment = E.envMap; scene.environmentIntensity = 0.45;
  const Z0 = FRONT, Z1 = rowZ(15) - 1.0, LEN = Z0 - Z1, ZC = (Z0 + Z1) / 2;
  const shellM = M({ color: '#EEF0F3', roughness: 0.6, side: THREE.BackSide });
  const shell = new THREE.Mesh(new THREE.CylinderGeometry(2.05, 2.05, LEN, 40, 1, true), shellM); shell.rotation.x = Math.PI / 2; shell.position.set(0, 1.25, ZC); shell.receiveShadow = true; scene.add(shell);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(4.2, LEN), M({ map: carpet([3, LEN / 1.2]), roughness: 0.95 })); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, ZC); floor.receiveShadow = true; scene.add(floor);
  const runner = new THREE.Mesh(new THREE.PlaneGeometry(0.56, LEN), M({ color: '#24395F', roughness: 0.95 })); runner.rotation.x = -Math.PI / 2; runner.position.set(0, 0.003, ZC); runner.receiveShadow = true; scene.add(runner);
  const flM = new THREE.MeshStandardMaterial({ color: '#FFFFFF', emissive: '#FFE7B0', emissiveIntensity: 1.4 });
  for (let z = Z0 - 0.5; z > Z1; z -= 0.92) [-1, 1].forEach((s) => box(0.03, 0.02, 0.22, flM, s * 0.3, 0.012, z, scene));
  const ceilLight = new THREE.MeshStandardMaterial({ color: '#FFFFFF', emissive: '#FFF6E0', emissiveIntensity: 1.6 });
  const strip = box(0.5, 0.03, LEN, ceilLight, 0, 2.86, ZC, scene); strip.castShadow = false;
  [-1, 1].forEach((s) => { const cove = box(0.06, 0.06, LEN, ceilLight, s * 0.78, 2.66, ZC, scene); cove.castShadow = false; });
  const winM = new THREE.MeshBasicMaterial({ map: windowTex('sky', false), toneMapped: false });
  const winGate = new THREE.MeshBasicMaterial({ map: windowTex('gate', true), toneMapped: false });
  const wins = [];
  for (let r = 1; r <= 15; r++) [-1, 1].forEach((s) => {
    const z = rowZ(r) + 0.1, frame = new THREE.Group(); frame.position.set(s * 1.86, 1.3, z); frame.rotation.y = -s * Math.PI / 2; scene.add(frame);
    const surround = new THREE.Mesh(new THREE.CircleGeometry(0.24, 24), M({ color: '#D9DDE3', roughness: 0.5 })); surround.scale.set(0.95, 1.4, 1); frame.add(surround);
    const glass = new THREE.Mesh(new THREE.CircleGeometry(0.17, 24), winM); glass.scale.set(0.95, 1.4, 1); glass.position.z = 0.005; frame.add(glass);
    const shadeP = box(0.32, 0.06, 0.02, M({ color: '#C9CED6' }), 0, 0.3, 0.01, frame); shadeP.castShadow = false;
    wins.push(glass);
  });
  const seats = {};
  for (let r = 1; r <= 15; r++) Object.entries(SEATX).forEach(([L, x]) => { const s = seat(r === 1 ? '#B5372E' : '#2F5BB8', r === 1 ? 'red' : 'blue'); s.position.set(x, 0, rowZ(r)); scene.add(s); seats[r + L] = s; });
  const binsL = bins(scene, -1, 1, 15), binsR = bins(scene, 1, 1, 15);
  for (let r = 1; r <= 15; r++) { const t = WD.canvasTex('rown' + r, 128, 64, (g) => { g.fillStyle = '#1F2A44'; g.fillRect(0, 0, 128, 64); g.fillStyle = '#FFFFFF'; g.font = '900 44px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(r), 64, 34); });
    [-1, 1].forEach((s) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.09), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); p.position.set(s * 0.835, 1.93, rowZ(r) - 0.75); p.rotation.y = -s * Math.PI / 2; scene.add(p); }); }
  // front bulkhead + cockpit door
  const bulk = new THREE.Group(); bulk.position.z = Z0; scene.add(bulk);
  const bulkM = M({ color: '#DDE1E7', roughness: 0.55 });
  box(1.6, 3.2, 0.12, bulkM, -1.25, 1.6, 0, bulk); box(1.6, 3.2, 0.12, bulkM, 1.25, 1.6, 0, bulk); box(0.9, 1.1, 0.12, bulkM, 0, 2.65, 0, bulk);
  const cockpit = new THREE.Group(); cockpit.position.z = Z0 + 0.1; scene.add(cockpit);
  const cpGlow = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 2.4), new THREE.MeshBasicMaterial({ color: '#9B5CFF', toneMapped: false })); cpGlow.position.set(0, 1.1, 1.6); cpGlow.rotation.y = Math.PI; cpGlow.rotation.y = 0; cockpit.add(cpGlow);
  box(1.4, 0.06, 2.0, M({ color: '#2A2A30' }), 0, 0, 0.9, cockpit);
  const door = new THREE.Group(); door.position.set(0, 0, 0.07); bulk.add(door);
  box(0.88, 2.04, 0.06, M({ color: '#C9CED6', roughness: 0.4, metalness: 0.2 }), 0, 1.03, 0, door);
  { const t = WD.canvasTex('crew', 256, 80, (g) => { g.fillStyle = '#C9CED6'; g.fillRect(0, 0, 256, 80); g.fillStyle = '#1F2A44'; g.font = '900 40px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('CREW ONLY', 128, 42); });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.16), M({ map: t })); p.position.set(0, 1.75, 0.035); door.add(p); }
  // sign panel over the aisle (row 2): FLIGHT 88 + NO CLAPPING
  const signC = document.createElement('canvas'); signC.width = 512; signC.height = 160; const signT = new THREE.CanvasTexture(signC); signT.colorSpace = THREE.SRGBColorSpace;
  const drawSign = (on, blinkOn) => { const g = signC.getContext('2d'); g.fillStyle = '#1C1F28'; g.fillRect(0, 0, 512, 160);
    g.fillStyle = '#FFFFFF'; g.font = '900 50px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('FLIGHT 88', 165, 56); g.fillStyle = '#FF5A5A'; g.font = '900 34px Inter'; g.fillText('NO CLAPPING', 165, 112);
    const cx = 405, cy = 80; g.globalAlpha = on ? 1 : 0.3; g.fillStyle = blinkOn ? '#FF3B3B' : '#6A2626';
    g.beginPath(); g.arc(cx, cy, 64, 0, 7); g.fill(); clapIcon(g, cx, cy, 1.0, '#FFFFFF');
    g.strokeStyle = '#FFFFFF'; g.lineWidth = 11; g.beginPath(); g.arc(cx, cy, 54, 0, 7); g.stroke(); g.beginPath(); g.moveTo(cx - 38, cy - 38); g.lineTo(cx + 38, cy + 38); g.stroke(); g.globalAlpha = 1; signT.needsUpdate = true; };
  drawSign(true, true); let signKey = 'tt';
  const sign = new THREE.Group(); sign.position.set(0, 2.6, rowZ(2) + 0.3); scene.add(sign);
  box(0.92, 0.32, 0.06, M({ color: '#2A2D36' }), 0, 0, 0, sign);
  const signFace = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.27), new THREE.MeshBasicMaterial({ map: signT, toneMapped: false })); signFace.position.z = 0.035; sign.add(signFace);
  const setSign = (on, blinkOn) => { const k = (on ? 't' : 'f') + (blinkOn ? 't' : 'f'); if (k !== signKey) { signKey = k; drawSign(on, blinkOn); } };
  box(3.8, 3, 0.05, M({ color: '#3C5A8A' }), 0, 1.5, Z1 + 0.05, scene);

  // disco ball
  const disco = new THREE.Group(); scene.add(disco);
  const tiles = WD.canvasTex('disco', 256, 128, (g, w, h) => { for (let y = 0; y < h; y += 8) for (let x = 0; x < w; x += 8) { const v = 140 + rnd(x * 3 + y * 7) * 115; g.fillStyle = `rgb(${v | 0},${v | 0},${Math.min(255, v + 10) | 0})`; g.fillRect(x, y, 7, 7); } });
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.24, 28, 18), new THREE.MeshStandardMaterial({ map: tiles, metalness: 0.9, roughness: 0.2, emissive: '#D8C8FF', emissiveMap: tiles, emissiveIntensity: 0.5 })); ball.castShadow = true; disco.add(ball);
  const string = cyl(0.006, 0.006, 1, M({ color: '#DDDDDD' }), 0, 0.5, 0, disco, 4);
  const sparkles = []; for (let i = 0; i < 30; i++) { const s = new THREE.Mesh(new THREE.CircleGeometry(0.045 + rnd(i) * 0.05, 10), new THREE.MeshBasicMaterial({ color: ['#FF7AD9', '#7AE0FF', '#FFE14A', '#B58CFF'][i % 4], transparent: true, opacity: 0.0, toneMapped: false, depthWrite: false })); scene.add(s); sparkles.push(s); }
  const placeDisco = (x, yTop, z, drop, t) => {
    disco.visible = drop > 0; if (!(drop > 0)) return;
    disco.position.set(x, yTop - drop, z); ball.rotation.y = t * 1.6; string.scale.y = drop; string.position.y = drop / 2;
  };
  const sparkleOn = (t, k, zc = 0) => { sparkles.forEach((s, i) => { s.visible = k > 0; if (!(k > 0)) return; const a = i * 2.39 + t * 0.9, zz = zc + 2.5 - ((i * 0.53 + t * 0.6) % 6);
    const side = i % 3 === 0 ? 0 : i % 3 === 1 ? -1 : 1;
    if (side === 0) { s.position.set(Math.sin(a) * 1.2, 2.84, zz); s.rotation.set(Math.PI / 2, 0, 0); } else { s.position.set(side * 1.9, 1.0 + (Math.sin(a * 1.3) + 1) * 0.6, zz); s.rotation.set(0, -side * Math.PI / 2, 0); }
    s.material.opacity = k * 0.9; }); };

  // lights
  const hemi = new THREE.HemisphereLight('#FFF6EA', '#5A6A88', 1.25); scene.add(hemi);
  const key = new THREE.DirectionalLight('#FFF1DC', 2.0); key.position.set(1.4, 6, 3); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -4, right: 4, top: 5, bottom: -5, near: 0.5, far: 20 }); key.shadow.bias = -0.0008; key.shadow.radius = 4; key.shadow.camera.updateProjectionMatrix();
  scene.add(key, key.target);
  const winFillL = new THREE.PointLight('#DFF0FF', 2.0, 6, 1.5), winFillR = winFillL.clone(); scene.add(winFillL, winFillR);
  const purple = new THREE.PointLight('#B05CFF', 0, 9, 1.2), pink = new THREE.PointLight('#FF5CB8', 0, 7, 1.2), cyan = new THREE.PointLight('#5CE0FF', 0, 7, 1.2); scene.add(purple, pink, cyan);
  const spot = new THREE.SpotLight('#FFF4D8', 0, 10, 0.35, 0.5, 1.0); spot.position.set(0, 2.8, 0); scene.add(spot, spot.target);
  const aim = (p) => { key.target.position.copy(p); key.position.copy(p).add(V3(1.4, 6, 3)); winFillL.position.set(-1.3, 1.6, p.z + 0.5); winFillR.position.set(1.3, 1.6, p.z - 0.5); };
  const setMood = (k, t = 0, zc = 0) => {
    hemi.color.set('#FFF6EA').lerp(new THREE.Color('#8A60FF'), k); hemi.groundColor.set('#5A6A88').lerp(new THREE.Color('#2A1450'), k); hemi.intensity = lerp(1.25, 0.6, k);
    key.intensity = lerp(2.0, 0.45, k); key.color.set('#FFF1DC').lerp(new THREE.Color('#D8B8FF'), k);
    ceilLight.emissive.set('#FFF6E0').lerp(new THREE.Color('#A040FF'), k); ceilLight.emissiveIntensity = lerp(1.6, 1.2, k);
    flM.emissive.set('#FFE7B0').lerp(new THREE.Color('#FF4CD2'), k);
    shellM.color.set('#EEF0F3').lerp(new THREE.Color('#7E6AC0'), k);
    purple.intensity = k * 5; purple.position.set(Math.sin(t * 1.3) * 1.2, 2.4, zc + Math.cos(t) * 1.5);
    pink.intensity = k * 4; pink.position.set(-1.2, 1.8 + Math.sin(t * 2) * 0.3, zc - 1.5 + Math.sin(t * 1.1) * 1.5);
    cyan.intensity = k * 4; cyan.position.set(1.2, 1.8, zc + 1 + Math.cos(t * 1.4) * 1.5);
    winFillL.intensity = winFillR.intensity = lerp(2.0, 0.6, k);
  };
  const setGate = (on) => wins.forEach((w) => (w.material = on ? winGate : winM));
  const closeBins = () => { Object.values(binsL).forEach((h) => (h.rotation.z = 0)); Object.values(binsR).forEach((h) => (h.rotation.z = 0)); };
  /** open a bin door: k 0..1 (swings up toward the ceiling) */
  const openBin = (side, r, k) => { const h = (side < 0 ? binsL : binsR)[r]; h.rotation.z = side * -k * 1.9; };
  setMood(0);
  return { scene, door, cockpit, cpGlow, sign, setSign, binsL, binsR, seats, disco, placeDisco, sparkleOn, aim, setMood, setGate, spot, key, closeBins, openBin };
}

/** a simple clapping-hands pictogram */
export function clapIcon(g, cx, cy, s, col) {
  g.save(); g.translate(cx, cy); g.scale(s, s); g.fillStyle = col;
  [[-1, -0.35], [1, 0.35]].forEach(([k, r]) => { g.save(); g.translate(k * 9, 4); g.rotate(r); g.beginPath(); g.roundRect(-13, -30, 26, 52, 12); g.fill();
    for (let f = 0; f < 3; f++) { g.beginPath(); g.roundRect(-12 + f * 8, -44, 7, 20, 3); g.fill(); } g.restore(); });
  g.lineWidth = 4; g.strokeStyle = col; [[-30, -36, -40, -46], [30, -36, 40, -46], [0, -44, 0, -56]].forEach(([a, b, c, d]) => { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); });
  g.restore();
}

const steamTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,0.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
export function puffs(scene, n = 16, col = '#FFFFFF') {
  const ps = []; for (let i = 0; i < n; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: steamTex, color: col, transparent: true, depthWrite: false })); s.visible = false; scene.add(s); ps.push(s); }
  return {
    fog(c, t, r = 1, k = 1) { ps.forEach((s, i) => { s.visible = k > 0; const q = (t * 0.25 + i / n) % 1; s.position.set(c.x + Math.sin(i * 2.1 + t * 0.7) * r * 0.6, c.y + (rnd(i) - 0.3) * 0.9, c.z - q * r * 1.5); const sc = 0.7 + q * 1.1; s.scale.set(sc, sc, 1); s.material.opacity = Math.sin(q * Math.PI) * 0.28 * k; }); },
    burst(c, k, r = 1, up = 0.6) { ps.forEach((s, i) => { s.visible = k > 0 && k < 1; if (!s.visible) return; const a = (i / n) * 6.283 + rnd(i) * 0.5; const rr = r * (0.2 + k * (0.6 + rnd(i * 3) * 0.6)); s.position.set(c.x + Math.cos(a) * rr, c.y + k * up * (0.5 + rnd(i * 5)), c.z + Math.sin(a) * rr * 0.7); const sc = r * (0.25 + k * 0.5); s.scale.set(sc, sc, 1); s.material.opacity = (1 - k) * 0.9; }); },
    hide() { ps.forEach((s) => (s.visible = false)); },
  };
}
