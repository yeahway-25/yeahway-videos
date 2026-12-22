// Sets for "The Real Reason It's Called A Fire Plug" (Tall Tale 3D).
// OLD STREET (1820s): mainStreet dirt road x -4..4 along -z, with a PIT dug in the road at x -1.3..1.3, z -7..-5.2,
// a hollow LOG water main across it (axis x, y -0.72, z PZ), a burning HOUSE at the street's end (z -19),
// a stack of spare hollow log pipes on the boardwalk, a 3D hand AUGER, a GEYSER, a pit puddle, a wooden PLUG,
// and a red HYDRANT that can grow out of the road.
// MODERN CORNER: asphalt road + concrete sidewalk + glassy shopfronts + hydrant on the corner.
import * as THREE from 'three';
import * as WD from './core/world.js';
import { house } from './core/props.js';

export const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const M = (o) => WD.mat(o);
const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const box = (w, h, d, m, x = 0, y = 0, z = 0, parent) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; if (parent) parent.add(b); return b; };
const cyl = (r1, r2, h, m, x, y, z, parent, seg = 18) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m); c.position.set(x, y, z); c.castShadow = c.receiveShadow = true; if (parent) parent.add(c); return c; };
export const PZ = -6.1, LOGY = -0.72, LOGR = 0.36, PIT = { x0: -1.3, x1: 1.3, z0: -7.0, z1: -5.2, floor: -1.15 };
export const HOLE = V3(0.42, LOGY + LOGR, PZ);     // where the auger bites / the plug sits

const barkTex = () => WD.canvasTex('bark2', 256, 512, (g, w, h) => {
  g.fillStyle = '#8A5A34'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 60; i++) { const x = rnd(i) * w; g.strokeStyle = rnd(i * 3) > 0.5 ? '#5E3A20' : '#A8723F'; g.lineWidth = 3 + rnd(i * 5) * 6; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + (rnd(i * 7) - 0.5) * 30, h * 0.3, x + (rnd(i * 9) - 0.5) * 30, h * 0.7, x + (rnd(i * 2) - 0.5) * 20, h); g.stroke(); }
  for (let i = 0; i < 6; i++) { const x = rnd(i * 13) * w, y = rnd(i * 17) * h; g.fillStyle = '#4A2C18'; g.beginPath(); g.ellipse(x, y, 10, 16, 0, 0, 7); g.fill(); g.strokeStyle = '#C08A52'; g.lineWidth = 3; g.beginPath(); g.ellipse(x, y, 14, 22, 0, 0, 7); g.stroke(); }
}, [3, 1]);
const ringTex = () => WD.canvasTex('logend', 256, 256, (g, w, h) => {
  g.fillStyle = '#6A4226'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#E2B47A'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill();
  for (let r = 40; r < 120; r += 9) { g.strokeStyle = r % 2 ? '#C9965E' : '#B88250'; g.lineWidth = 3; g.beginPath(); g.arc(128, 128, r, 0, 7); g.stroke(); }
  g.fillStyle = '#2A2130'; g.beginPath(); g.arc(128, 128, 44, 0, 7); g.fill();      // the bored hollow
  g.fillStyle = '#5EB8F0'; g.beginPath(); g.ellipse(128, 150, 38, 18, 0, 0, Math.PI); g.fill();   // water inside
  g.strokeStyle = '#1F1C33'; g.lineWidth = 6; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.stroke();
});
const flameTex = () => WD.canvasTex('flame', 256, 384, (g) => {
  const sh = (sc, col) => { g.save(); g.translate(128, 360); g.scale(sc, sc); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-120, -10, -110, -150, -40, -220); g.bezierCurveTo(-30, -160, 10, -170, 0, -330); g.bezierCurveTo(60, -250, 120, -170, 110, -90); g.bezierCurveTo(105, -30, 60, 0, 0, 0); g.closePath(); g.fillStyle = col; g.fill(); g.restore(); };
  g.save(); g.lineWidth = 14; g.strokeStyle = '#7A1E10'; g.translate(0, 0); g.restore();
  sh(1.0, '#E8361C'); sh(0.78, '#FF8A1C'); sh(0.5, '#FFE14A'); sh(0.25, '#FFF6C8');
});
const puffTex = (col) => WD.canvasTex('puff' + col, 128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 6, 64, 64, 62); gr.addColorStop(0, col); gr.addColorStop(0.7, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });

function hydrantModel(col = '#E0242C') {
  const g = new THREE.Group(), m = M({ color: col, roughness: 0.38, metalness: 0.15 }), dk = M({ color: '#B01A22', roughness: 0.4 }), cap = M({ color: '#F2C230', roughness: 0.35, metalness: 0.3 });
  cyl(0.28, 0.3, 0.1, dk, 0, 0.05, 0, g);
  cyl(0.19, 0.21, 0.7, m, 0, 0.45, 0, g);
  cyl(0.24, 0.24, 0.08, dk, 0, 0.82, 0, g);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.2, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), m); dome.position.y = 0.85; dome.castShadow = true; g.add(dome);
  cyl(0.06, 0.07, 0.12, cap, 0, 1.08, 0, g, 6);
  [[-1, 0.12], [1, 0.12]].forEach(([s, r]) => { const n = cyl(r * 0.7, r * 0.7, 0.18, m, s * 0.25, 0.58, 0, g); n.rotation.z = Math.PI / 2; const c = cyl(r * 0.8, r * 0.8, 0.06, cap, s * 0.35, 0.58, 0, g, 6); c.rotation.z = Math.PI / 2; });
  const f = cyl(0.11, 0.11, 0.2, m, 0, 0.5, 0.22, g); f.rotation.x = Math.PI / 2; const fc = cyl(0.13, 0.13, 0.06, cap, 0, 0.5, 0.33, g, 6); fc.rotation.x = Math.PI / 2;
  return g;
}

export function oldStreet(E) {
  const S = WD.mainStreet(E, { cars: false, people: false });
  const scene = S.scene;
  S.sun.key.position.set(7, 12, 4); S.sun.key.target.position.set(0, 0, -8); S.sun.key.intensity = 3.0;
  Object.assign(S.sun.key.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16 }); S.sun.key.shadow.camera.updateProjectionMatrix();
  // replace the road plane with 4 pieces around the pit
  const road = scene.children.find((c) => c.isMesh && c.geometry.type === 'PlaneGeometry' && c.geometry.parameters.width === 8); road.visible = false;
  const RC = '#B5733E'; const rm = M({ map: WD.T.dirt(RC, [1, 1]) });
  const piece = (x0, x1, z0, z1) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), rm.clone()); p.material.map = WD.T.dirt(RC, [(x1 - x0) / 4, (z1 - z0) / 4]); p.rotation.x = -Math.PI / 2; p.position.set((x0 + x1) / 2, 0.001, (z0 + z1) / 2); p.receiveShadow = true; scene.add(p); return p; };
  const pieces = [piece(-4, PIT.x0, -80, 30), piece(PIT.x1, 4, -80, 30), piece(PIT.x0, PIT.x1, PIT.z1, 30), piece(PIT.x0, PIT.x1, -80, PIT.z0)];
  const grassP = scene.children.find((c) => c.isMesh && c.geometry.type === 'PlaneGeometry' && c.geometry.parameters.width === 300); grassP.visible = false;
  const gm0 = M({}); const gpiece = (x0, x1, z0, z1) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), M({ map: WD.T.grass('#79C25A', [(x1 - x0) / 5, (z1 - z0) / 5]) })); p.rotation.x = -Math.PI / 2; p.position.set((x0 + x1) / 2, -0.02, (z0 + z1) / 2); p.receiveShadow = true; scene.add(p); return p; };
  gpiece(-150, PIT.x0, -150, 150); gpiece(PIT.x1, 150, -150, 150); gpiece(PIT.x0, PIT.x1, PIT.z1, 150); gpiece(PIT.x0, PIT.x1, -150, PIT.z0);
  const patch = piece(PIT.x0, PIT.x1, PIT.z0, PIT.z1); patch.material.map = WD.T.dirt('#B5763F', [0.7, 0.5], false); patch.visible = false;   // filled-in road
  // pit walls + floor
  const pit = new THREE.Group(); scene.add(pit);
  const dm = M({ map: WD.T.dirt('#8E5A30', [1, 1], false) }), D = -PIT.floor;
  box(PIT.x1 - PIT.x0, 0.05, PIT.z1 - PIT.z0, dm, 0, PIT.floor, (PIT.z0 + PIT.z1) / 2, pit);
  box(PIT.x1 - PIT.x0, D, 0.05, dm, 0, PIT.floor / 2, PIT.z0, pit); box(PIT.x1 - PIT.x0, D, 0.05, dm, 0, PIT.floor / 2, PIT.z1, pit);
  box(0.05, D, PIT.z1 - PIT.z0, dm, PIT.x0, PIT.floor / 2, (PIT.z0 + PIT.z1) / 2, pit); box(0.05, D, PIT.z1 - PIT.z0, dm, PIT.x1, PIT.floor / 2, (PIT.z0 + PIT.z1) / 2, pit);
  // dirt mounds
  const mounds = new THREE.Group(); scene.add(mounds);
  [[-2.1, -6.6, 0.75], [2.0, -6.9, 0.65], [-0.6, -7.9, 0.6], [2.4, -5.4, 0.45]].forEach(([x, z, s], i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 10), M({ map: WD.T.dirt('#9E6436', [2, 1], false) })); m.scale.set(s * 1.3, s * 0.55, s); m.position.set(x, 0, z); m.castShadow = m.receiveShadow = true; mounds.add(m); });
  const shovel = new THREE.Group(); cyl(0.025, 0.025, 1.3, M({ color: '#C9965E' }), 0, 0.65, 0, shovel, 8); box(0.26, 0.32, 0.03, M({ color: '#8A8F98', metalness: 0.5, roughness: 0.4 }), 0, 0.02, 0, shovel);
  shovel.position.set(-2.0, 0.3, -6.4); shovel.rotation.z = 0.5; scene.add(shovel);
  // the LOG main
  const logM = M({ map: barkTex() }), endM = M({ map: ringTex() });
  const log = new THREE.Mesh(new THREE.CylinderGeometry(LOGR, LOGR, PIT.x1 - PIT.x0 + 0.1, 24, 1, false), [logM, endM, endM]); log.rotation.z = Math.PI / 2; log.position.set(0, LOGY, PZ); log.castShadow = log.receiveShadow = true; scene.add(log);
  const sprout = new THREE.Group(); cyl(0.012, 0.012, 0.16, M({ color: '#4E9A3C' }), 0, 0.08, 0, sprout, 6);
  [[-1, 0.4], [1, -0.4]].forEach(([s, r]) => { const l = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 6), M({ color: '#5DBB4A' })); l.scale.set(1.6, 0.4, 0.9); l.position.set(s * 0.06, 0.15, 0); l.rotation.z = r; sprout.add(l); });
  const pitL = new THREE.PointLight('#FFE2B8', 6, 4, 1.2); pitL.position.set(-0.2, 0.4, -5.3); scene.add(pitL);
  sprout.position.set(-0.7, LOGY + LOGR - 0.02, PZ + 0.1); scene.add(sprout);
  const holeMark = new THREE.Mesh(new THREE.CircleGeometry(0.07, 18), new THREE.MeshBasicMaterial({ color: '#2A1A12' })); holeMark.rotation.x = -Math.PI / 2; holeMark.position.copy(HOLE).add(V3(0, 0.005, 0)); holeMark.visible = false; scene.add(holeMark);
  // pit puddle
  const water = new THREE.Mesh(new THREE.PlaneGeometry(PIT.x1 - PIT.x0 - 0.06, PIT.z1 - PIT.z0 - 0.06), new THREE.MeshStandardMaterial({ color: '#4FB2EE', roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.88, emissive: '#1C6FB0', emissiveIntensity: 0.25 }));
  water.rotation.x = -Math.PI / 2; water.position.set(0, PIT.floor + 0.05, (PIT.z0 + PIT.z1) / 2); scene.add(water);
  const spill = new THREE.Mesh(new THREE.CircleGeometry(1, 32), water.material); spill.rotation.x = -Math.PI / 2; spill.position.set(0.2, 0.012, -4.35); spill.scale.set(1.5, 0.6, 1); scene.add(spill);
  // the wooden PLUG
  const plug = new THREE.Group(); cyl(0.075, 0.05, 0.24, M({ color: '#D9A464', map: WD.T.planks('#C98F50', [0.3, 0.3]) }), 0, 0.08, 0, plug, 14); cyl(0.08, 0.08, 0.02, M({ color: '#E8C08A' }), 0, 0.2, 0, plug, 14); scene.add(plug);
  // the AUGER (shaft + T handle), pivot at the bite point
  const aug = new THREE.Group(); const am = M({ color: '#9AA0AA', metalness: 0.6, roughness: 0.35 });
  cyl(0.022, 0.022, 1.6, am, 0, 0.8, 0, aug, 8); const tip = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.16, 10), am); tip.rotation.x = Math.PI; tip.position.y = -0.02; aug.add(tip);
  for (let i = 0; i < 4; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.012, 6, 14), am); r.rotation.x = Math.PI / 2 + 0.3; r.position.y = 0.08 + i * 0.06; aug.add(r); }
  const bar = cyl(0.035, 0.035, 0.8, M({ color: '#B07A48', map: WD.T.planks('#B07A48', [0.2, 0.2]) }), 0, 1.58, 0, aug, 10); bar.rotation.z = Math.PI / 2;
  aug.position.copy(HOLE); scene.add(aug);
  // GEYSER: a column + droplets + top splash
  const gm = new THREE.MeshStandardMaterial({ color: '#8FD8FF', roughness: 0.1, transparent: true, opacity: 0.86, emissive: '#3A9AE0', emissiveIntensity: 0.35 });
  const gey = new THREE.Group(); scene.add(gey);
  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.08, 1, 16, 1, true), gm); col.geometry.translate(0, 0.5, 0); gey.add(col);
  const hi = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.03, 1, 8, 1, true), new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.6 })); hi.geometry.translate(0, 0.5, 0); hi.position.set(-0.06, 0, 0.12); gey.add(hi);
  const crown = new THREE.Mesh(new THREE.SphereGeometry(0.35, 16, 10), gm); gey.add(crown);
  const foam = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.05, 1, 10, 1, true), new THREE.MeshBasicMaterial({ color: '#E8F7FF', transparent: true, opacity: 0.75 })); foam.geometry.translate(0, 0.5, 0); foam.position.set(0.05, 0, 0.1); gey.add(foam);
  const drops = []; for (let i = 0; i < 110; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.022 + rnd(i) * 0.03, 6, 5), i % 3 ? gm : foam.material); d.castShadow = false; gey.add(d); drops.push(d); }
  gey.position.copy(HOLE);
  // spare hollow log pipes on the left boardwalk
  const stack = new THREE.Group(); [[0, 0.36], [0.74, 0.36], [0.37, 0.98]].forEach(([dz, y], i) => { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 2.6, 22), [logM, endM, endM]); l.rotation.x = Math.PI / 2; l.position.set(0, y + 0.18, dz); l.castShadow = l.receiveShadow = true; stack.add(l); });
  stack.position.set(-4.95, 0, -2.6); scene.add(stack);
  // HOUSE at the end of the street + fire + smoke
  const H = house({ wall: '#8EC3E8', roof: '#8E3B2E', door: '#2E6FB6' }); H.position.set(0.4, 0, -19.5); scene.add(H);
  const cloudP = (col, dk) => WD.canvasTex('cp' + col, 256, 256, (g) => { [[128, 140, 80], [80, 150, 56], [176, 150, 58], [110, 100, 56], [158, 104, 50]].forEach(([x, y, r]) => { g.fillStyle = '#4A4450'; g.beginPath(); g.arc(x, y, r + 6, 0, 7); g.fill(); }); [[128, 140, 80], [80, 150, 56], [176, 150, 58], [110, 100, 56], [158, 104, 50]].forEach(([x, y, r]) => { g.fillStyle = dk; g.beginPath(); g.arc(x, y + 6, r, 0, 7); g.fill(); g.fillStyle = col; g.beginPath(); g.arc(x - 4, y - 4, r * 0.9, 0, 7); g.fill(); }); });
  const fT = flameTex(), sT = cloudP('#A9A2AE', '#8A8390'), wT = cloudP('#F2F0F4', '#D8D4DC');
  const flames = [], smoke = [];
  const FL = [[-1.5, 1.4, -17.2, 1.3], [2.3, 1.4, -17.2, 1.3], [-1.2, 4.0, -18.2, 1.9], [0.9, 4.6, -19.0, 2.3], [2.6, 3.8, -18.4, 1.6], [-2.7, 3.2, -18.0, 1.3], [0.2, 3.3, -17.6, 1.5]];
  FL.forEach(([x, y, z, s], i) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: fT, transparent: true, depthWrite: false, toneMapped: false })); sp.position.set(x + 0.4, y, z); sp.userData = { s, i, y }; scene.add(sp); flames.push(sp); });
  for (let i = 0; i < 12; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: sT, transparent: true, depthWrite: false })); sp.userData = { i }; scene.add(sp); smoke.push(sp); }
  const fireLight = new THREE.PointLight('#FF8A3A', 0, 18, 1.5); fireLight.position.set(0.4, 3, -16); scene.add(fireLight);
  // red hydrant (grows out of the road at the pit) + more hydrants down the street
  const hyd = hydrantModel(); hyd.position.set(0.42, 0, PZ); scene.add(hyd);
  const street = []; [[-4.4, -14], [4.4, -26], [-4.4, -38], [4.4, -2]].forEach(([x, z]) => { const h = hydrantModel(); h.position.set(x, 0.18, z); scene.add(h); street.push(h); });

  const api = {
    scene, sun: S.sun, house: H, gb: { col, crown, hi, foam }, log, aug, plug, hyd, stack, holeMark,
    reset() {
      pit.visible = true; mounds.visible = true; shovel.visible = true; log.visible = true; sprout.visible = true; patch.visible = false;
      water.visible = false; spill.visible = false; plug.visible = false; aug.visible = false; gey.visible = false; holeMark.visible = false;
      hyd.visible = false; street.forEach((h) => (h.visible = false)); flames.forEach((f) => (f.visible = false)); smoke.forEach((s) => (s.visible = false)); fireLight.intensity = 0;
    },
    /** paved over (no pit) */
    paved() { pit.visible = false; mounds.visible = false; shovel.visible = false; log.visible = false; sprout.visible = false; patch.visible = true; },
    water(level, spillK = 0) { water.visible = level > 0; water.position.y = PIT.floor + 0.05 + level * (-PIT.floor - 0.12); spill.visible = spillK > 0; spill.scale.set(1.5 * spillK, 0.6 * spillK, 1); },
    auger(on, t = 0, spin = 1) { aug.visible = on; aug.rotation.set(0, t * 7 * spin, 0); },
    plugAt(on, lift = 0) { plug.visible = on; plug.position.copy(HOLE).add(V3(0, -0.12 + lift, 0)); plug.rotation.set(0, 0, lift > 0.05 ? 0.3 : 0); },
    geyser(k, t, h = 3.2) {
      gey.visible = k > 0.01; if (!gey.visible) return;
      col.visible = crown.visible = hi.visible = true; const H = h * k; col.scale.set(0.6 + 0.6 * k, H, 0.6 + 0.6 * k); hi.scale.set(1, H, 1); foam.scale.set(1 + 0.2 * Math.sin(t * 23), H * 0.97, 1); crown.position.y = H; const cs = 0.35 + 0.45 * k + 0.06 * Math.sin(t * 20); crown.scale.set(cs * 1.1, cs * 0.8, cs * 1.1);
      drops.forEach((d, i) => { const p = ((t * 0.9 + rnd(i * 7)) % 1), a = rnd(i * 3) * 6.283, r = (0.3 + rnd(i * 5) * 0.9) * (0.4 + k);
        const v = 1.0, g = H + v; d.position.set(Math.cos(a) * r * p, H + v * p - g * p * p, Math.sin(a) * r * p * 0.7); d.scale.set(0.8, 1.9, 0.8); d.visible = d.position.y > -0.5; });
    },
    fire(k, t, smokeK = 0) {
      flames.forEach((f) => { const { s, i, y } = f.userData; f.visible = k > 0.02; const fl = 1 + 0.12 * Math.sin(t * 17 + i * 2) + 0.08 * Math.sin(t * 29 + i); f.scale.set(s * 0.95 * k * (2 - fl), s * 1.5 * k * fl, 1); f.position.y = y + s * 0.3 * k; });
      fireLight.intensity = 10 * k;
      const sk = Math.max(k, smokeK);
      smoke.forEach((sp) => { const i = sp.userData.i, p = (t * 0.25 + rnd(i * 3)) % 1; sp.visible = sk > 0.02; sp.material.map = k > 0.2 ? sT : wT; sp.position.set(0.4 + (rnd(i) - 0.5) * 4 + p * 1.5, 5 + p * 7, -18.6 + (rnd(i * 2) - 0.5) * 2); const s = (1.4 + p * 2.4) * sk; sp.scale.set(s, s, 1); sp.material.opacity = Math.min(1, (1 - p) * 2.2); });
    },
    hydrant(on, grow = 1) { hyd.visible = on; hyd.scale.set(1, Math.max(0.001, grow), 1); hyd.position.y = 0; },
    streetHydrants(on) { street.forEach((h) => (h.visible = on)); },
  };
  return api;
}

// ── modern corner ──
const asphalt = () => WD.canvasTex('asph', 512, 512, (g, w, h) => { g.fillStyle = '#3E424C'; g.fillRect(0, 0, w, h); for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(${rnd(i) > 0.5 ? 255 : 0},${rnd(i) > 0.5 ? 255 : 0},${rnd(i) > 0.5 ? 255 : 0},0.06)`; g.fillRect(rnd(i * 3) * w, rnd(i * 7) * h, 2, 2); }
  g.fillStyle = '#F2C230'; for (let y = 0; y < h; y += 128) g.fillRect(w / 2 - 6, y, 12, 70); g.fillStyle = '#EDEDED'; g.fillRect(16, 0, 10, h); g.fillRect(w - 26, 0, 10, h); });
const concrete = () => WD.canvasTex('conc', 256, 256, (g, w, h) => { g.fillStyle = '#D6D1C8'; g.fillRect(0, 0, w, h); for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(0,0,0,${rnd(i) * 0.06})`; g.fillRect(rnd(i * 3) * w, rnd(i * 5) * h, 2, 2); } g.fillStyle = '#B3ADA3'; g.fillRect(0, 0, w, 4); g.fillRect(0, 0, 4, h); }, [3, 16]);
const shopTex = (name, wall, accent, i) => WD.canvasTex('shop' + name, 512, 768, (g, w, h) => {
  g.fillStyle = wall; g.fillRect(0, 0, w, h);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { g.fillStyle = '#9FD0F0'; g.fillRect(40 + c * 150, 60 + r * 130, 120, 100); g.fillStyle = 'rgba(255,255,255,0.45)'; g.fillRect(48 + c * 150, 68 + r * 130, 26, 84); }
  g.fillStyle = accent; g.fillRect(0, 470, w, 70); g.fillStyle = '#FFFFFF'; g.font = '900 54px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(name, w / 2, 506);
  g.fillStyle = '#7FC4F0'; g.fillRect(30, 560, w - 60, 190); g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(50, 575, 40, 160); g.fillStyle = '#2A2F3A'; g.fillRect(w / 2 - 6, 560, 12, 190);
});
export function modernCorner(E) {
  const scene = new THREE.Scene();
  WD.sky(scene, { top: '#2F86E8', horizon: '#C4E8FA' });
  const sun = WD.sunlight(scene, E, { pos: [7, 12, 6], target: [3, 0, -6], box: 14, i: 2.8, ground: '#9A9A9A' });
  WD.clouds(scene, [[-30, 26, -100, 16], [20, 34, -110, 20], [55, 22, -90, 12]]);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(8, 120), M({ map: asphalt(), roughness: 0.9 })); road.material.map.repeat.set(1, 12); road.rotation.x = -Math.PI / 2; road.position.set(0, 0, -40); road.receiveShadow = true; scene.add(road);
  const cm = M({ map: concrete() });
  [-1, 1].forEach((s) => { box(3.2, 0.16, 120, cm, s * 5.6, 0.08, -40, scene); box(0.2, 0.18, 120, M({ color: '#BDB7AD' }), s * 4.05, 0.09, -40, scene); });
  const SH = [['COFFEE', '#E8734A', '#2E4E3F'], ['PHONES', '#5C8FD6', '#1E2230'], ['PIZZA', '#F2C230', '#D8343F'], ['GYM', '#8C6FC9', '#1E2230'], ['BOOKS', '#4FB3A9', '#8E3B2E'], ['BAKERY', '#F29BB5', '#7A2E4A']];
  [-1, 1].forEach((s) => { let z = 6; for (let k = 0; k < 6; k++) { const [n, wall, ac] = SH[(k + (s > 0 ? 3 : 0)) % SH.length], w = 6, h = 8 + rnd(k * 5 + s) * 4;
    const f = M({ map: shopTex(n, wall, ac, k) }), side = M({ color: wall });
    const b = new THREE.Mesh(new THREE.BoxGeometry(6, h, w), s < 0 ? [f, side, side, side, side, side] : [side, f, side, side, side, side]); b.material.forEach?.(() => 0);
    if (s < 0) { b.material[0].map.repeat.set(1, 1); } b.position.set(s * 10.2, h / 2, z - w / 2); b.castShadow = b.receiveShadow = true; scene.add(b); z -= w + 0.2; } });
  [[-5.2, -3], [5.2, -14], [-5.2, -20], [5.2, -30]].forEach(([x, z], i) => { const t = WD.tree(0.9, '#4E9A3C'); t.position.set(x, 0.16, z); scene.add(t); });
  const hyd = hydrantModel(); hyd.position.set(4.6, 0.16, -6); scene.add(hyd);
  const sign = new THREE.Group(); cyl(0.04, 0.04, 2.6, M({ color: '#7C808A', metalness: 0.5 }), 0, 1.3, 0, sign, 8); box(0.9, 0.22, 0.03, M({ color: '#2F8F5B' }), 0, 2.5, 0, sign); sign.position.set(4.8, 0.16, -3.4); scene.add(sign);
  return { scene, sun, hyd };
}

export function handWorld(toon, side = 'R') {
  const h = toon.hands && toon.hands[side]; if (!h) return toon.group.position.clone().add(V3(0, 1, 0));
  const Hh = toon.H, Wd = Hh / 2; toon.group.updateMatrixWorld(true);
  return toon.mesh.localToWorld(V3((h[0] / 512 - 0.5) * Wd, Hh * (1 - 24 / 1024) - (h[1] / 1024) * Hh, 0.02));
}
