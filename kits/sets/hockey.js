// Hockey arena set for "Why Did She Pour Hot Water On The Hockey Rink?" (Tall Tale 3D, modern indoor rink).
// Rink: x -7.5..7.5 (width), z -15..15 (length). Red centre line at z = 0. NIA's half z < 0, RICK's half z > 0.
// ice(mode): 'scratched' (whole rink rough) | 'split' (Nia half = glass, Rick half = bumpy/cloudy).
// pour(on, from, to, t, k): water streak stream.  steam(at, k, t, spread, n, rise): steam puffs.  setPuddle / setFlood.
// crowd(on, t, cam, cheer): fans in the stands.  puck: mesh.  machine: the resurfacer (generic, no brand).
import * as THREE from 'three';
import * as WD from './core/world.js';
import { Toon } from './core/toon.js';

export const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const M = (o) => WD.mat(o);
const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const box = (w, h, d, m, x = 0, y = 0, z = 0, parent) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; if (parent) parent.add(b); return b; };
export const cyl = (r1, r2, h, m, x, y, z, parent, seg = 14) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m); c.position.set(x, y, z); c.castShadow = c.receiveShadow = true; if (parent) parent.add(c); return c; };
export const RW = 7.5, RL = 15;

function iceTex(kind) {
  return WD.canvasTex('ice' + kind, 1024, 2048, (g, w, h) => {
    const X = (x) => (x / (2 * RW) + 0.5) * w, Z = (z) => (z / (2 * RL) + 0.5) * h, S = w / (2 * RW);
    g.fillStyle = kind === 'bumpy' ? '#EEF3F7' : kind === 'scratched' ? '#DCE9F4' : '#F3F9FD'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(150,195,230,${0.04 + rnd(i) * 0.05})`; g.beginPath(); g.ellipse(rnd(i * 3) * w, rnd(i * 5) * h, 40 + rnd(i * 7) * 120, 20 + rnd(i * 9) * 60, rnd(i) * 3, 0, 7); g.fill(); }
    g.fillStyle = '#D8202F'; g.fillRect(0, Z(0) - 0.15 * S, w, 0.3 * S);
    g.fillStyle = '#FFFFFF'; for (let x = 0; x < w; x += 0.6 * S) g.fillRect(x, Z(0) - 0.03 * S, 0.3 * S, 0.06 * S);
    g.fillStyle = '#1E5FD0'; [-5, 5].forEach((z) => g.fillRect(0, Z(z) - 0.15 * S, w, 0.3 * S));
    g.fillStyle = '#D8202F'; [-12.5, 12.5].forEach((z) => g.fillRect(0, Z(z) - 0.03 * S, w, 0.06 * S));
    g.strokeStyle = '#1E5FD0'; g.lineWidth = 0.08 * S; g.beginPath(); g.arc(X(0), Z(0), 3 * S, 0, 7); g.stroke();
    g.fillStyle = '#1E5FD0'; g.beginPath(); g.arc(X(0), Z(0), 0.2 * S, 0, 7); g.fill();
    g.strokeStyle = '#D8202F'; [[-3.8, -9.5], [3.8, -9.5], [-3.8, 9.5], [3.8, 9.5]].forEach(([x, z]) => { g.beginPath(); g.arc(X(x), Z(z), 2.6 * S, 0, 7); g.stroke(); g.fillStyle = '#D8202F'; g.beginPath(); g.arc(X(x), Z(z), 0.22 * S, 0, 7); g.fill(); });
    g.fillStyle = 'rgba(80,160,230,0.55)'; [-12.5, 12.5].forEach((z) => { g.beginPath(); g.arc(X(0), Z(z), 1.5 * S, z < 0 ? 0 : Math.PI, z < 0 ? Math.PI : 0); g.fill(); });
    if (kind === 'scratched' || kind === 'bumpy') {
      for (let i = 0; i < (kind === 'bumpy' ? 900 : 2600); i++) {
        const x = rnd(i * 1.3) * w, y = rnd(i * 2.7) * h, a = rnd(i * 4.1) * 6.28, l = 20 + rnd(i * 6.3) * 140;
        g.strokeStyle = `rgba(${150 + rnd(i) * 60},${165 + rnd(i) * 60},${180 + rnd(i) * 50},${0.35 + rnd(i * 8) * 0.4})`; g.lineWidth = 1 + rnd(i * 9) * 3;
        g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + 10, y + Math.sin(a) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
      }
      for (let i = 0; i < 200; i++) { g.fillStyle = `rgba(255,255,255,${0.4 + rnd(i) * 0.4})`; g.beginPath(); g.ellipse(rnd(i * 11) * w, rnd(i * 13) * h, 8 + rnd(i) * 20, 4 + rnd(i * 2) * 8, rnd(i) * 3, 0, 7); g.fill(); }
    }
    if (kind === 'bumpy') {
      for (let i = 0; i < 2200; i++) { g.fillStyle = `rgba(255,255,255,${0.3 + rnd(i * 3) * 0.5})`; g.beginPath(); g.arc(rnd(i * 17) * w, rnd(i * 19) * h, 1.5 + rnd(i * 23) * 5, 0, 7); g.fill(); }
      for (let i = 0; i < 90; i++) { g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.ellipse(rnd(i * 29) * w, rnd(i * 31) * h, 50 + rnd(i) * 120, 30 + rnd(i * 2) * 60, rnd(i) * 3, 0, 7); g.fill(); }
    }
  });
}
let SPK = null, STM = null;
export function sparkTex() {
  if (SPK) return SPK;
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 30); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(220,245,255,0.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  g.strokeStyle = 'rgba(255,255,255,0.95)'; g.lineWidth = 2; g.beginPath(); g.moveTo(32, 2); g.lineTo(32, 62); g.moveTo(2, 32); g.lineTo(62, 32); g.stroke();
  SPK = new THREE.CanvasTexture(c); return SPK;
}
function steamTex() {
  if (STM) return STM;
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  for (let i = 0; i < 9; i++) { const x = 70 + rnd(i) * 116, y = 70 + rnd(i * 3) * 116, r = 40 + rnd(i * 5) * 50;
    const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,0.75)'); gr.addColorStop(0.6, 'rgba(255,255,255,0.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }
  STM = new THREE.CanvasTexture(c); return STM;
}
const crowdLooks = ['#E8243C', '#2F6FD8', '#F2C230', '#6A3FC4', '#1FB5A8', '#FF8A1C', '#E05A8A', '#3E9A44'];

export function arena(E) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#2B3550');
  const sun = WD.sunlight(scene, E, { col: '#FFFFFF', i: 2.6, pos: [3, 14, 5], target: [0, 0, 0], box: 16, sky: '#EAF4FF', ground: '#C8DDF0', hemi: 1.35, env: 0.6 });
  sun.key.shadow.camera.far = 60; sun.key.shadow.camera.updateProjectionMatrix();
  const fill = new THREE.DirectionalLight('#FFF4E2', 0.9); fill.position.set(-6, 10, -8); scene.add(fill);
  const shell = new THREE.Mesh(new THREE.BoxGeometry(46, 30, 64), M({ color: '#33406A', roughness: 0.9, side: THREE.BackSide })); shell.position.y = 6; scene.add(shell);
  const flM = M({ color: '#4A4F5E' }); [[-15.25, 0, 15.5, 64], [15.25, 0, 15.5, 64], [0, -23.5, 15, 17], [0, 23.5, 15, 17]].forEach(([x, z, w, d]) => box(w, 0.2, d, flM, x, -0.12, z, scene));
  const panM = new THREE.MeshStandardMaterial({ color: '#FFFFFF', emissive: '#FFF6E0', emissiveIntensity: 2.4 });
  for (let x = -12; x <= 12; x += 6) for (let z = -24; z <= 24; z += 8) box(2.4, 0.15, 1.0, panM, x, 19.5, z, scene).castShadow = false;
  const trussM = M({ color: '#5A637A', metalness: 0.5, roughness: 0.5 });
  for (let z = -28; z <= 28; z += 8) box(44, 0.35, 0.35, trussM, 0, 19.0, z + 4, scene).castShadow = false;
  // ice
  const iceScr = new THREE.Mesh(new THREE.PlaneGeometry(2 * RW, 2 * RL), M({ map: iceTex('scratched'), roughness: 0.42, envMapIntensity: 0.8 }));
  iceScr.rotation.x = -Math.PI / 2; iceScr.position.y = 0.002; iceScr.receiveShadow = true; scene.add(iceScr);
  const glassTex = iceTex('clean'); glassTex.repeat.set(1, 0.5); glassTex.offset.set(0, 0.5);
  const glassM = new THREE.MeshStandardMaterial({ map: glassTex, color: '#8FC2EC', roughness: 0.02, metalness: 0.35, envMapIntensity: 3.2, depthWrite: false });
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(2 * RW, RL), glassM); glass.rotation.x = -Math.PI / 2; glass.position.set(0, 0.002, -RL / 2); glass.renderOrder = 10; glass.receiveShadow = true; scene.add(glass);
  const bumpTex = iceTex('bumpy'); bumpTex.repeat.set(1, 0.5); bumpTex.offset.set(0, 0);
  const bg = new THREE.PlaneGeometry(2 * RW, RL, 150, 150); const bp = bg.attributes.position;
  for (let i = 0; i < bp.count; i++) { const x = bp.getX(i), y = bp.getY(i); let h = 0; for (let k = 0; k < 7; k++) h += Math.max(0, Math.sin(x * (1.3 + k * 0.7) + k * 2.1) * Math.sin(y * (1.1 + k * 0.9) + k)) * 0.03; if (y < -RL / 2 + 0.3) h *= (y + RL / 2) / 0.3; bp.setZ(i, h); }
  bg.computeVertexNormals();
  const bumpy = new THREE.Mesh(bg, M({ map: bumpTex, roughness: 0.75, envMapIntensity: 0.6, color: '#F4F8FF' })); bumpy.rotation.x = -Math.PI / 2; bumpy.position.z = RL / 2; bumpy.receiveShadow = true; bumpy.castShadow = true; scene.add(bumpy);
  // boards
  const boards = new THREE.Group(); scene.add(boards);
  const bW = M({ color: '#FAFAFA', roughness: 0.6 }), kick = M({ color: '#F2C230', roughness: 0.6 }), cap = M({ color: '#1E5FD0', roughness: 0.4 });
  const glassP = new THREE.MeshStandardMaterial({ color: '#DDF0FF', transparent: true, opacity: 0.16, roughness: 0.05, metalness: 0.1, depthWrite: false, side: THREE.DoubleSide });
  const adCols = ['#E8243C', '#1E5FD0', '#1FB5A8', '#FF8A1C', '#6A3FC4'];
  const ads = ['GO PUCKS!', 'ICE CITY', 'SNACKS', 'HOT COCOA', 'BIG GAME', 'SKATE FREE'];
  const adTex = (i) => WD.canvasTex('ad' + (i % 6), 512, 128, (g, w, h) => { g.fillStyle = adCols[i % 5]; g.fillRect(0, 0, w, h); g.fillStyle = '#FFFFFF'; g.font = '900 64px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ads[i % 6], w / 2, h / 2 + 4); });
  const wallSeg = (x, z, len, rotY, i) => { const s = new THREE.Group(); s.position.set(x, 0, z); s.rotation.y = rotY; boards.add(s);
    box(len, 1.0, 0.12, bW, 0, 0.6, 0, s); box(len, 0.22, 0.13, kick, 0, 0.11, 0, s); box(len, 0.08, 0.22, cap, 0, 1.14, 0, s);
    const ad = new THREE.Mesh(new THREE.PlaneGeometry(len * 0.8, 0.4), new THREE.MeshStandardMaterial({ map: adTex(i), roughness: 0.6, side: THREE.DoubleSide })); ad.position.set(0, 0.62, 0.07); s.add(ad);
    const gp = new THREE.Mesh(new THREE.PlaneGeometry(len, 1.8), glassP); gp.position.set(0, 2.1, 0); s.add(gp); return s; };
  let si = 0;
  for (let z = -RL + 2.5; z < RL - 2.4; z += 2.5) { wallSeg(-RW, z + 1.25, 2.5, Math.PI / 2, si++); wallSeg(RW, z + 1.25, 2.5, -Math.PI / 2, si++); }
  for (let x = -RW + 2.5; x < RW - 2.4; x += 2.5) { wallSeg(x + 1.25, -RL, 2.5, 0, si++); wallSeg(x + 1.25, RL, 2.5, Math.PI, si++); }
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => { const r = 2.5; for (let k = 0; k < 4; k++) { const am = (k + 0.5) / 4 * Math.PI / 2;
    const px = sx * (RW - r) + sx * Math.sin(am) * r, pz = sz * (RL - r) + sz * Math.cos(am) * r;
    const sg = wallSeg(px, pz, r * (Math.PI / 8) * 1.08, 0, si++); sg.rotation.y = Math.atan2(-sx * Math.sin(am), -sz * Math.cos(am)); } });
  const mBoards = boards.clone(true); mBoards.scale.y = -1; mBoards.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = 0.3; o.material.depthWrite = false; o.material.side = THREE.DoubleSide; o.castShadow = false; } }); scene.add(mBoards);
  // goals
  const goal = (z, dir) => { const g = new THREE.Group(); g.position.set(0, 0, z); scene.add(g); const red = M({ color: '#E8243C', roughness: 0.4, metalness: 0.2 });
    [-0.9, 0.9].forEach((x) => cyl(0.045, 0.045, 1.2, red, x, 0.6, 0, g, 8)); const top = cyl(0.045, 0.045, 1.8, red, 0, 1.2, 0, g, 8); top.rotation.z = Math.PI / 2;
    const net = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.2, 0.9), new THREE.MeshStandardMaterial({ map: WD.canvasTex('net', 128, 128, (c, w, h) => { c.clearRect(0, 0, w, h); c.strokeStyle = '#FFFFFF'; c.lineWidth = 3; for (let i = 0; i < w; i += 16) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, h); c.stroke(); c.beginPath(); c.moveTo(0, i); c.lineTo(w, i); c.stroke(); } }, [3, 2]), transparent: true, alphaTest: 0.3, side: THREE.DoubleSide }));
    net.position.set(0, 0.6, dir * 0.45); g.add(net); return g; };
  goal(-12.5, -1); goal(12.5, 1);
  // stands
  const seatM = [M({ color: '#D8202F' }), M({ color: '#1E5FD0' })], stepM = M({ color: '#6B7287' });
  [-1, 1].forEach((sx) => { for (let r = 0; r < 9; r++) { const x = sx * (9.0 + r * 1.0), y = 0.4 + r * 0.7; box(1.0, y, 34, stepM, x, y / 2, 0, scene).castShadow = false;
    const seats = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.45, 33), seatM[(r + (sx > 0 ? 1 : 0)) % 2]); seats.position.set(x + sx * 0.15, y + 0.22, 0); scene.add(seats); } });
  const fans = [];
  for (let i = 0; i < 46; i++) { const sx = i % 2 ? 1 : -1, r = 1 + Math.floor(rnd(i * 3) * 6), z = -15 + rnd(i * 7) * 30;
    const look = { body: crowdLooks[i % 8], hat: ['none', 'beanie', 'cap', 'none', 'quiff'][i % 5], hatCol: crowdLooks[(i + 3) % 8], extra: i % 4 === 0 ? ['glasses'] : [] };
    const f = new Toon(look, { height: 1.5, res: 0.5, castShadow: false }); f.at(sx * (9.0 + r * 1.0), 0.4 + r * 0.7, z); f.group.visible = false; f.blob.visible = false; scene.add(f.group); fans.push(f); }
  const crowd = (on, t = 0, cam = null, cheer = 0) => fans.forEach((f, i) => { f.group.visible = !!on; if (!on) return; if (cam) f.face(cam);
    const upA = cheer > 0 && Math.sin(t * 7 + i) > -0.2; f.set({ mood: cheer > 0 ? (i % 3 ? 'laugh' : 'shock') : (i % 4 ? 'happy' : 'neutral'), armL: upA ? [150, 20] : [10, 10], armR: upA ? [140, 30] : [10, 10], bob: Math.round(Math.abs(Math.sin(t * 6 + i)) * (cheer ? 14 : 4)) }); });
  // scoreboard + banners
  const sbT = WD.canvasTex('sbHG', 512, 256, (g, w, h) => { g.fillStyle = '#12141C'; g.fillRect(0, 0, w, h); g.strokeStyle = '#F2C230'; g.lineWidth = 10; g.strokeRect(6, 6, w - 12, h - 12);
    g.fillStyle = '#FF4D3D'; g.font = '900 54px Inter'; g.textAlign = 'center'; g.fillText('HOME  GUEST', w / 2, 78); g.fillStyle = '#FFE14A'; g.font = '900 96px Inter'; g.fillText('0 : 0', w / 2, 200); });
  const sb = new THREE.Group(); sb.position.set(0, 9.5, 0); scene.add(sb);
  const sbM = new THREE.MeshStandardMaterial({ map: sbT, emissive: '#FFFFFF', emissiveMap: sbT, emissiveIntensity: 0.9 });
  for (let k = 0; k < 4; k++) { const f = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.6), sbM); f.rotation.y = k * Math.PI / 2; f.position.set(Math.sin(k * Math.PI / 2) * 1.6, 0, Math.cos(k * Math.PI / 2) * 1.6); sb.add(f); }
  box(3.3, 0.3, 3.3, M({ color: '#1E2230' }), 0, 0.95, 0, sb); box(3.3, 0.3, 3.3, M({ color: '#1E2230' }), 0, -0.95, 0, sb);
  const banner = (text, sub, col, x, y, z, ry, w = 6) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w / 4), new THREE.MeshStandardMaterial({ map: WD.canvasTex('ban' + text, 1024, 256, (g, W, H) => { g.fillStyle = col; g.fillRect(0, 0, W, H); g.strokeStyle = '#FFFFFF'; g.lineWidth = 14; g.strokeRect(12, 12, W - 24, H - 24);
    g.fillStyle = '#FFFFFF'; g.font = '900 104px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, W / 2, sub ? 100 : H / 2); if (sub) { g.fillStyle = '#FFE14A'; g.font = '900 60px Inter'; g.fillText(sub, W / 2, 196); } }), roughness: 0.7, side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); return m; };
  const bTomorrow = banner('BIG GAME', 'TOMORROW · 7 PM', '#E8243C', -RW - 0.6, 4.2, -6, Math.PI / 2, 6);
  const bGame = banner('GAME DAY!', 'PUCKS vs BEARS', '#6A3FC4', RW + 0.6, 4.2, 4, -Math.PI / 2, 6);
  banner('ICE CITY', null, '#1E5FD0', 0, 6.5, -RL - 3, 0, 8); banner('GO PUCKS!', null, '#E8243C', 0, 6.5, RL + 3, Math.PI, 8);
  // resurfacer
  const machine = new THREE.Group(); scene.add(machine); machine.position.set(-4.4, 0, -11.4); machine.rotation.y = 0.6;
  const mBody = M({ color: '#1FB5A8', roughness: 0.5 }), mDark = M({ color: '#1E2230' });
  box(1.7, 1.1, 2.8, mBody, 0, 0.85, 0, machine); box(1.7, 0.6, 1.1, M({ color: '#F4F4F6' }), 0, 1.7, 0.9, machine); box(1.6, 0.2, 0.5, M({ color: '#FFE14A' }), 0, 0.42, -1.55, machine);
  [[-0.85, 0.9], [0.85, 0.9], [-0.85, -0.9], [0.85, -0.9]].forEach(([x, z]) => { const w = cyl(0.32, 0.32, 0.22, mDark, x, 0.32, z, machine, 16); w.rotation.z = Math.PI / 2; });
  box(0.5, 0.5, 0.5, mDark, 0, 1.6, -0.4, machine); cyl(0.04, 0.04, 0.6, mDark, 0, 1.95, -0.1, machine);
  const oo = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.62), new THREE.MeshStandardMaterial({ map: WD.canvasTex('ooo', 256, 160, (g, w, h) => { g.fillStyle = '#FFFDF4'; g.fillRect(0, 0, w, h); g.fillStyle = '#E8243C'; g.font = '900 44px Inter'; g.textAlign = 'center'; g.fillText('OUT OF', w / 2, 66); g.fillText('ORDER', w / 2, 120); }), roughness: 0.8 }));
  oo.position.set(0, 1.05, 1.41); oo.rotation.z = 0.08; machine.add(oo);
  const puck = cyl(0.1, 0.1, 0.05, M({ color: '#15161C', roughness: 0.35 }), 0, 0.02, 0, scene, 20); puck.visible = false;
  // water streaks + steam + puddle + flood + sparkles
  const NDROP = 18; const drops = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.012, 0.012, 0.12, 6), new THREE.MeshStandardMaterial({ color: '#DFF3FF', emissive: '#9FD8FF', emissiveIntensity: 0.35, roughness: 0.05, transparent: true, opacity: 0.85 }), NDROP);
  drops.frustumCulled = false; scene.add(drops); drops.visible = false;
  const steams = []; for (let i = 0; i < 40; i++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: steamTex(), color: '#FFFFFF', transparent: true, opacity: 0, depthWrite: false })); m.visible = false; scene.add(m); steams.push(m); }
  const dummy = new THREE.Object3D(), up = V3(0, 1, 0);
  const tubeM = new THREE.MeshStandardMaterial({ color: '#8CCBFF', emissive: '#5AAEF0', emissiveIntensity: 0.4, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.92, envMapIntensity: 2 });
  let tube = null;
  const pour = (on, from, to, t, k = 1, col = '#DFF3FF') => {
    drops.visible = !!on; if (tube) tube.visible = !!on; if (!on) return; drops.material.color.set(col);
    { const m2 = from.clone().lerp(to, 0.5); m2.y += from.distanceTo(to) * 0.12; const pts = []; for (let i = 0; i <= 16; i++) { const u = i / 16, a = 1 - u; const p = from.clone().multiplyScalar(a * a).add(m2.clone().multiplyScalar(2 * a * u)).add(to.clone().multiplyScalar(u * u)); pts.push(p); }
      if (tube) { tube.geometry.dispose(); scene.remove(tube); } tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 32, 0.06, 8), tubeM); tube.castShadow = false; scene.add(tube); }
    const mid = from.clone().lerp(to, 0.5); mid.y += from.distanceTo(to) * 0.12;
    for (let i = 0; i < NDROP; i++) {
      const u = ((t * 1.4 + i / NDROP) % 1) * k, a = 1 - u, u2 = Math.min(1, u + 0.03), a2 = 1 - u2;
      const p = from.clone().multiplyScalar(a * a).add(mid.clone().multiplyScalar(2 * a * u)).add(to.clone().multiplyScalar(u * u));
      const p2 = from.clone().multiplyScalar(a2 * a2).add(mid.clone().multiplyScalar(2 * a2 * u2)).add(to.clone().multiplyScalar(u2 * u2));
      p.x += (rnd(i) - 0.5) * 0.16 * u; p.z += (rnd(i * 5) - 0.5) * 0.16 * u; p.y += 0.04;
      const dir = p2.sub(p); if (dir.lengthSq() < 1e-8) dir.set(0, -1, 0);
      dummy.position.copy(p); dummy.quaternion.setFromUnitVectors(up, dir.normalize()); dummy.scale.set(1, 0.7 + rnd(i * 7) * 0.8, 1); dummy.updateMatrix(); drops.setMatrixAt(i, dummy.matrix);
    }
    drops.instanceMatrix.needsUpdate = true;
  };
  let sUsed = 0;
  const steam = (at, k, t, spread = 1, n = 8, rise = 1.4) => { for (let j = 0; j < n && sUsed < steams.length; j++, sUsed++) { const m = steams[sUsed]; m.visible = true;
    const ph = (t * 0.45 + j / n) % 1; m.position.set(at.x + (rnd(j * 3 + sUsed) - 0.5) * spread + Math.sin(t + j) * 0.15, at.y + ph * rise, at.z + (rnd(j * 7 + sUsed) - 0.5) * spread);
    m.scale.setScalar((0.4 + ph * 1.0) * spread); m.material.opacity = Math.min(0.5, k * 0.16) * Math.sin(ph * Math.PI); m.material.rotation = j + t * 0.3; } };
  const puddleM = new THREE.MeshStandardMaterial({ color: '#CFE8F8', roughness: 0.02, metalness: 0.3, envMapIntensity: 3, transparent: true, opacity: 0.8, depthWrite: false });
  const puddle = new THREE.Mesh(new THREE.CircleGeometry(1, 40), puddleM); puddle.rotation.x = -Math.PI / 2; scene.add(puddle);
  const floodM = new THREE.MeshStandardMaterial({ color: '#A8CCF0', roughness: 0.05, metalness: 0.2, envMapIntensity: 2.4, transparent: true, opacity: 0.7, depthWrite: false });
  const flood = new THREE.Mesh(new THREE.PlaneGeometry(2 * RW, RL), floodM); flood.rotation.x = -Math.PI / 2; scene.add(flood);
  const sparks = []; for (let i = 0; i < 22; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: sparkTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); sp.position.set(-6 + rnd(i) * 12, 0.06, -0.5 - rnd(i * 3) * 13); sp.scale.setScalar(0.4); scene.add(sp); sparks.push(sp); }
  const sparkle = (k, t) => sparks.forEach((s, i) => { s.visible = k > 0; s.material.opacity = k * Math.max(0, Math.sin(t * 3 + i * 1.9)); s.material.rotation = t + i; });

  let iceMode = '';
  const ice = (m) => { iceMode = m; const split = m === 'split'; iceScr.visible = !split; glass.visible = split; bumpy.visible = split; mBoards.visible = split; };
  const setPuddle = (k, at = V3(0, 0, -4)) => { puddle.visible = k > 0.01; puddle.position.set(at.x, 0.008, at.z); puddle.scale.setScalar(Math.max(0.01, k)); };
  const setFlood = (k) => { flood.visible = k > 0.01; flood.scale.set(1, Math.max(0.01, k), 1); flood.position.set(0, 0.012, RL - (RL * k) / 2); };
  const reset = () => { ice('scratched'); pour(false); steams.forEach((s) => (s.visible = false)); sUsed = 0; setPuddle(0); setFlood(0); puck.visible = false; crowd(false); sparkle(0, 0); };
  reset();
  return { scene, sun, ice, reset, pour, steam, setPuddle, setFlood, puck, crowd, sparkle, machine, mode: () => iceMode };
}

/** mirrored copy of a Toon (its reflection in the glass half) */
export function addMirror(toon) {
  const m = new THREE.Mesh(toon.mesh.geometry, new THREE.MeshBasicMaterial({ map: toon.tex, transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
  m.scale.y = -1; m.visible = false; toon.pivot.add(m);
  toon.mirror = (on, op = 0.35) => { m.visible = !!on; m.material.opacity = op; m.rotation.z = toon.mesh.rotation.z; };
  return toon;
}

export function handWorld(toon, side = 'R') {
  const h = toon.hands && toon.hands[side]; if (!h) return toon.group.position.clone().add(V3(0, 1, 0));
  const Hh = toon.H, Wd = Hh / 2; toon.group.updateMatrixWorld(true);
  return toon.mesh.localToWorld(V3((h[0] / 512 - 0.5) * Wd, Hh * (1 - 24 / 1024) - (h[1] / 1024) * Hh, 0.02));
}
