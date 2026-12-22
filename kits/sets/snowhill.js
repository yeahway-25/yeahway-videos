// Snow hill set for "Milo Tries Building A Snowman": a snowy suburban hill street (flat top z > -1, ~11.5° slope,
// flat bottom z < -67), houses with snowy roofs, pines, snowbanks; props along the way (mailbox, gnome, hot tub,
// delivery van, Brad's inflatable snowman) and the SNOWMAN CONTEST at the bottom (banner, judges' table, entries).
// The runaway snowball: SB.place(z, x) puts it on the hill with the right radius + roll; SB.stick(item, dir) glues items.
import * as THREE from 'three';
import * as WD from './core/world.js';
import * as PR from './core/props.js';
import { clamp, lerp } from './core/lib.js';

export const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const M = (o) => WD.mat(o);
const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const box = (w, h, d, m, x = 0, y = 0, z = 0, parent) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; if (parent) parent.add(b); return b; };
export const cyl = (r1, r2, h, m, x, y, z, parent, seg = 14) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m); c.position.set(x, y, z); c.castShadow = c.receiveShadow = true; if (parent) parent.add(c); return c; };
export const sph = (r, m, x, y, z, parent, sx = 1, sy = 1, sz = 1, seg = 20) => { const s = new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.round(seg * 0.7)), m); s.position.set(x, y, z); s.scale.set(sx, sy, sz); s.castShadow = true; s.receiveShadow = true; if (parent) parent.add(s); return s; };
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

// ── hill profile ──
export const SLOPE = 0.2;
const HT = []; { let y = 0; for (let k = 0; k <= 2000; k++) { const z = 40 - k * 0.1; HT.push(y); const f = smooth(-1, -5, z) * (1 - smooth(-62, -67, z)); y -= Math.tan(SLOPE) * f * 0.1; } }
export const hy = (z) => { const k = clamp((40 - z) / 0.1, 0, 1999); const i = Math.floor(k), f = k - i; return lerp(HT[i], HT[i + 1], f); };
export const pitch = (z) => Math.atan((hy(z + 0.25) - hy(z - 0.25)) / 0.5);
function profile(w, z0, z1, m, x = 0, lift = 0) {
  const len = z0 - z1, geo = new THREE.PlaneGeometry(w, len, 1, Math.round(len * 2)); geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i) + (z0 + z1) / 2; p.setY(i, hy(z) + lift); }
  geo.computeVertexNormals(); const mesh = new THREE.Mesh(geo, m); mesh.position.set(x, 0, (z0 + z1) / 2); mesh.receiveShadow = true; return mesh;
}

// ── textures ──
const snowTex = (rep) => WD.canvasTex('snowg', 512, 512, (g, w, h) => {
  g.fillStyle = '#EEF4FA'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 2600; i++) { g.fillStyle = i % 3 ? 'rgba(160,190,225,0.12)' : 'rgba(255,255,255,0.7)'; g.beginPath(); g.arc(rnd(i) * w, rnd(i * 3.1) * h, 1 + rnd(i * 7) * 4, 0, 7); g.fill(); }
}, rep);
const roadTex = (rep) => WD.canvasTex('snowroad', 512, 512, (g, w, h) => {
  g.fillStyle = '#80868F'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(255,255,255,${0.04 + rnd(i) * 0.06})`; g.fillRect(rnd(i * 2) * w, rnd(i * 5) * h, 3, 3); }
  g.fillStyle = 'rgba(235,242,250,0.6)'; [0.16, 0.3, 0.64, 0.78].forEach((x) => g.fillRect(x * w, 0, w * 0.07, h));
  g.fillStyle = 'rgba(240,246,252,0.9)'; g.fillRect(0, 0, w * 0.06, h); g.fillRect(w * 0.94, 0, w * 0.06, h);
}, rep);
const SNOWM = () => M({ color: '#F4F8FC', roughness: 0.9 });

function pine(s = 1) {
  const g = new THREE.Group(); cyl(0.1 * s, 0.14 * s, 1 * s, M({ color: '#6B4A34' }), 0, 0.5 * s, 0, g, 8);
  [[2.4, 1.3, 1.1], [1.9, 1.15, 1.9], [1.4, 0.95, 2.6], [0.9, 0.7, 3.2]].forEach(([r, h, y]) => {
    const c = new THREE.Mesh(new THREE.ConeGeometry(r * 0.5 * s, h * s, 9), M({ color: '#2F6B4A' })); c.position.y = y * s; c.castShadow = true; g.add(c);
    const sn = new THREE.Mesh(new THREE.ConeGeometry(r * 0.42 * s, h * 0.45 * s, 9), SNOWM()); sn.position.y = (y + h * 0.3) * s; g.add(sn);
  });
  return g;
}
function snowbank(len, h = 0.5, d = 0.9) { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 10), M({ color: '#F2F6FB', roughness: 0.95 })); m.scale.set(len / 2, h, d / 2); m.receiveShadow = m.castShadow = true; return m; }
function snowRoof(house) {
  const W = 6, D = 4.5, H = 3.2, slope = Math.hypot(W / 2 + 0.6, 2.1);
  [-1, 1].forEach((s) => { const r = box(slope - 0.1, 0.14, D + 0.9, SNOWM(), s * (W / 4 + 0.15), H + 1.1, 0, house); r.rotation.z = -s * Math.atan2(2.1, W / 2 + 0.6); r.position.y += 0.07; });
  const pr = box(W + 0.6, 0.08, 2.0, SNOWM(), 0, 2.86, D / 2 + 0.9, house); pr.rotation.x = 0.12;
}

// ── props ──
export function mailbox() {
  const g = new THREE.Group(); box(0.09, 1.0, 0.09, M({ color: '#6B4A34' }), 0, 0.5, 0, g);
  const body = new THREE.Group(); body.position.y = 1.12; g.add(body);
  box(0.28, 0.24, 0.52, M({ color: '#2E4E8A', metalness: 0.3, roughness: 0.4 }), 0, 0, 0, body); const top = cyl(0.14, 0.14, 0.52, M({ color: '#2E4E8A', metalness: 0.3, roughness: 0.4 }), 0, 0.12, 0, body, 16); top.rotation.x = Math.PI / 2;
  box(0.24, 0.06, 0.5, SNOWM(), 0, 0.28, 0, body);
  const flag = box(0.03, 0.2, 0.08, M({ color: '#D8343F' }), 0.16, 0.12, 0.12, body);
  return g;
}
export function gnome() {
  const g = new THREE.Group();
  cyl(0.16, 0.2, 0.34, M({ color: '#3C6FB6' }), 0, 0.17, 0, g, 16);
  sph(0.12, M({ color: '#F2C9A8' }), 0, 0.42, 0.02, g);
  const beard = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.2, 14), M({ color: '#FFFFFF' })); beard.rotation.x = Math.PI; beard.position.set(0, 0.29, 0.08); g.add(beard);
  const hat = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.4, 16), M({ color: '#D8343F' })); hat.position.set(0, 0.68, 0); hat.rotation.z = 0.15; hat.castShadow = true; g.add(hat);
  sph(0.035, M({ color: '#E88A7A' }), 0, 0.42, 0.13, g);
  [-1, 1].forEach((s) => { sph(0.028, M({ color: '#FFFFFF' }), s * 0.048, 0.465, 0.1, g); sph(0.016, M({ color: '#1F1C33' }), s * 0.048, 0.465, 0.125, g); });
  return g;
}
export function hotTub() {   // open side faces +y (local)
  const g = new THREE.Group(); const wood = M({ map: WD.T.planks('#9A6337', [1, 1]) });
  const shell = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.8, 24, 1, true), wood); shell.position.y = 0.4; shell.castShadow = true; g.add(shell);
  const inner = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.86, 0.78, 24, 1, true), M({ color: '#6E4A2E', side: THREE.BackSide })); inner.position.y = 0.4; g.add(inner);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.05, 8, 32), M({ color: '#7A5236' })); rim.rotation.x = Math.PI / 2; rim.position.y = 0.8; g.add(rim);
  const water = new THREE.Mesh(new THREE.CircleGeometry(0.86, 32), M({ color: '#4FC3E8', roughness: 0.1, metalness: 0.2, emissive: '#1E6E9A', emissiveIntensity: 0.25 })); water.rotation.x = -Math.PI / 2; water.position.y = 0.68; g.add(water);
  const base = new THREE.Mesh(new THREE.CircleGeometry(0.9, 32), wood); base.rotation.x = Math.PI / 2; base.position.y = 0.01; g.add(base);
  return g;
}
const steamTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,0.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
export function puffs(scene, n = 16, col = '#FFFFFF') {
  const ps = []; for (let i = 0; i < n; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: steamTex, color: col, transparent: true, depthWrite: false })); s.visible = false; scene.add(s); ps.push(s); }
  return {
    // a burst/plume at centre c, k 0..1, spread r
    burst(c, k, r = 1, up = 0.6) { ps.forEach((s, i) => { s.visible = k > 0 && k < 1; if (!s.visible) return; const a = (i / n) * 6.283 + rnd(i) * 0.5; const rr = r * (0.2 + k * (0.6 + rnd(i * 3) * 0.6)); s.position.set(c.x + Math.cos(a) * rr, c.y + k * up * (0.5 + rnd(i * 5)), c.z + Math.sin(a) * rr * 0.7); const sc = r * (0.25 + k * 0.5); s.scale.set(sc, sc, 1); s.material.opacity = (1 - k) * 0.9; }); },
    // a continuous trail behind/under a moving point (snow spray), t = time
    spray(c, t, r = 1, dir = V3(0, 0, 1)) { ps.forEach((s, i) => { s.visible = true; const k = (t * 1.6 + i / n) % 1; const side = (i % 2 ? 1 : -1) * (0.5 + rnd(i) * 0.6); s.position.set(c.x + side * r * (0.6 + k * 0.9), c.y + k * r * 0.7 * (0.4 + rnd(i * 7)), c.z + dir.z * k * r * 1.2); const sc = r * (0.3 + k * 0.5); s.scale.set(sc, sc, 1); s.material.opacity = (1 - k) * 0.85; }); },
    steam(c, t, r = 0.6) { ps.forEach((s, i) => { s.visible = true; const k = (t * 0.35 + i / n) % 1; s.position.set(c.x + Math.sin(i * 2.1 + t) * r * 0.6, c.y + k * 1.2, c.z + Math.cos(i * 1.7) * r * 0.5); const sc = 0.3 + k * 0.6; s.scale.set(sc, sc, 1); s.material.opacity = Math.sin(k * Math.PI) * 0.45; }); },
    hide() { ps.forEach((s) => (s.visible = false)); },
  };
}
export function inflatable() {   // Brad's 3.3 m inflatable snowman, faces +z
  const g = new THREE.Group(); const vinyl = M({ color: '#FBFDFF', roughness: 0.3, metalness: 0.05 });
  const body = new THREE.Group(); g.add(body);
  sph(0.85, vinyl, 0, 0.85, 0, body); sph(0.62, vinyl, 0, 2.05, 0, body); sph(0.46, vinyl, 0, 2.95, 0, body);
  const black = M({ color: '#1F1C33', roughness: 0.3 });
  cyl(0.48, 0.48, 0.06, black, 0, 3.36, 0, body, 20); cyl(0.32, 0.32, 0.5, black, 0, 3.64, 0, body, 20); cyl(0.33, 0.33, 0.1, M({ color: '#D8343F' }), 0, 3.45, 0, body, 20);
  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.1, 10, 24), M({ color: '#D8343F', roughness: 0.4 })); scarf.rotation.x = Math.PI / 2; scarf.position.y = 2.55; body.add(scarf);
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.4, 12), M({ color: '#F28C2E' })); nose.rotation.x = Math.PI / 2; nose.position.set(0, 2.95, 0.62); body.add(nose);
  [-1, 1].forEach((s) => sph(0.06, black, s * 0.16, 3.08, 0.4, body));
  [-0.2, 0, 0.2].forEach((y) => sph(0.06, black, 0, 2.05 + y, 0.6, body));
  // a smile of coal
  for (let i = 0; i < 5; i++) { const a = -0.6 + i * 0.3; sph(0.035, black, Math.sin(a) * 0.22, 2.82 - Math.cos(a) * 0.08, 0.42, body); }
  // a bluetooth speaker box + cord to the ground
  box(0.3, 0.2, 0.2, M({ color: '#2A2A30' }), 0.5, 0.1, 0.4, g);
  g.body = body; g.wobble = (t) => { body.rotation.z = Math.sin(t * 2.2) * 0.04; body.rotation.x = Math.sin(t * 1.7) * 0.03; };
  return g;
}
export function van(col = '#7A5232') {
  const g = new THREE.Group(); const m = M({ color: col, roughness: 0.45 }), dark = M({ color: '#1E1E24', roughness: 0.6 });
  box(1.9, 1.9, 4.6, m, 0, 1.25, 0, g); box(1.85, 0.9, 1.0, m, 0, 0.9, 2.7, g);
  box(1.7, 0.6, 0.05, M({ color: '#9CC7E4', roughness: 0.1 }), 0, 1.65, 2.33, g).rotation.x = -0.25;
  [[-1, 1.6], [1, 1.6], [-1, -1.6], [1, -1.6]].forEach(([s, z]) => { const w = cyl(0.38, 0.38, 0.26, dark, s * 0.9, 0.38, z, g, 16); w.rotation.z = Math.PI / 2; });
  const lab = WD.canvasTex('vanlab', 512, 160, (c, w, h) => { c.fillStyle = col; c.fillRect(0, 0, w, h); c.fillStyle = '#FFE14A'; c.font = '900 92px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('PARCELZ', w / 2, h / 2 + 6); });
  [-1, 1].forEach((s) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(3, 0.9), M({ map: lab })); p.position.set(s * 0.96, 1.4, -0.3); p.rotation.y = s * Math.PI / 2; g.add(p); });
  return g;
}
export function parcel3d() { const g = PR.parcel(0.5, 0.36, 0.42, true); return g; }
export function entrySnowman(s = 1, hat = '#1F1C33', scarfCol = '#3C6FB6', lean = 0) {
  const g = new THREE.Group(); const sn = M({ color: '#F4F8FC', roughness: 0.8 });
  sph(0.42 * s, sn, 0, 0.38 * s, 0, g); sph(0.3 * s, sn, 0, 0.95 * s, 0, g); sph(0.21 * s, sn, lean * 0.1, 1.37 * s, 0, g);
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.035 * s, 0.2 * s, 10), M({ color: '#F28C2E' })); nose.rotation.x = Math.PI / 2; nose.position.set(lean * 0.1, 1.37 * s, 0.28 * s); g.add(nose);
  [-1, 1].forEach((k) => sph(0.025 * s, M({ color: '#1F1C33' }), lean * 0.1 + k * 0.07 * s, 1.45 * s, 0.18 * s, g));
  cyl(0.15 * s, 0.15 * s, 0.22 * s, M({ color: hat }), lean * 0.1, 1.62 * s, 0, g, 16);
  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.22 * s, 0.05 * s, 8, 20), M({ color: scarfCol })); scarf.rotation.x = Math.PI / 2; scarf.position.y = 1.2 * s; g.add(scarf);
  return g;
}
function banner(text, sub, z, y, { bg = '#D8343F', fg = '#FFFFFF', sb = '#FFE14A', w = 8.4 } = {}) {
  const g = new THREE.Group(); g.position.set(0, y, z);
  const t = WD.canvasTex('ban' + text + sub, 1600, 280, (c) => { c.fillStyle = bg; c.fillRect(0, 0, 1600, 280); c.strokeStyle = sb; c.lineWidth = 16; c.strokeRect(12, 12, 1576, 256);
    c.fillStyle = fg; c.font = '900 120px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, 800, sub ? 108 : 146); if (sub) { c.fillStyle = sb; c.font = '900 76px Inter'; c.fillText(sub, 800, 212); } });
  [0, Math.PI].forEach((ry) => { const b = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.6, (w - 0.6) * 0.175), new THREE.MeshStandardMaterial({ map: t, roughness: 0.7 })); b.position.y = 3.6; b.rotation.y = ry; b.position.z = ry ? -0.01 : 0.01; b.castShadow = true; g.add(b); });
  [-1, 1].forEach((s) => cyl(0.07, 0.07, 4.8, M({ color: '#E8E2D6' }), s * (w / 2), 2.4, 0, g, 8));
  return g;
}

// ── the runaway snowball ──
// radius grows with distance travelled down the hill; roll angle = ∫ dz / r
export const BALL_R = (z) => {
  if (z > 0) return 0.06 + clamp((12 - z) / 12) * 0.5;                   // top lawn: Milo rolls it from 0.06 to ~0.56
  return Math.min(2.25, 0.56 + (-z) * 0.06);                              // the hill eats snow: ~2.2 m by z -28
};
const ROLL = []; { let a = 0; for (let k = 0; k <= 1400; k++) { const z = 14 - k * 0.1; ROLL.push(a); a += 0.1 / BALL_R(z); } }
export const rollAt = (z) => { const k = clamp((14 - z) / 0.1, 0, 1399); const i = Math.floor(k), f = k - i; return lerp(ROLL[i], ROLL[i + 1], f); };

export function snowball(scene) {
  const g = new THREE.Group(); scene.add(g);
  const tex = WD.canvasTex('ballsnow', 512, 256, (c, w, h) => { c.fillStyle = '#EAF1FA'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 1400; i++) { c.fillStyle = i % 4 ? 'rgba(170,195,225,0.07)' : 'rgba(255,255,255,0.95)'; c.beginPath(); c.arc(rnd(i) * w, rnd(i * 3.3) * h, 2 + rnd(i * 7) * 7, 0, 7); c.fill(); }
    for (let i = 0; i < 60; i++) { c.fillStyle = 'rgba(120,110,100,0.35)'; c.beginPath(); c.arc(rnd(i * 17) * w, rnd(i * 19) * h, 1.5 + rnd(i) * 2.5, 0, 7); c.fill(); }
    // rolled-up layers: wavy blue-grey bands, like a real rolled snowball
    for (let b = 0; b < 9; b++) { const y0 = (b + 0.5) * h / 9; c.strokeStyle = b % 2 ? 'rgba(110,140,190,0.32)' : 'rgba(140,165,210,0.24)'; c.lineWidth = 3 + rnd(b) * 5; c.beginPath();
      for (let x = 0; x <= w; x += 8) { const y = y0 + Math.sin(x * 0.03 + b) * 6 + Math.sin(x * 0.011 + b * 2) * 9; x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }
    // things it picked up: leaves, twigs, a mitten, a sock
    for (let i = 0; i < 26; i++) { const x = rnd(i * 41 + 3) * w, y = rnd(i * 43 + 5) * h; c.save(); c.translate(x, y); c.rotate(rnd(i * 7) * 6);
      if (i % 3 === 0) { c.strokeStyle = '#5A3A22'; c.lineWidth = 3; c.beginPath(); c.moveTo(-14, 0); c.lineTo(14, 0); c.moveTo(4, 0); c.lineTo(10, -7); c.stroke(); }
      else { c.fillStyle = ['#C9662E', '#D99A2B', '#8E3A26'][i % 3]; c.beginPath(); c.ellipse(0, 0, 8, 4, 0, 0, 7); c.fill(); }
      c.restore(); }
    [[0.2, 0.35, '#D8343F'], [0.7, 0.62, '#3C6FB6']].forEach(([u, v, col]) => { c.fillStyle = col; c.strokeStyle = '#1F1C33'; c.lineWidth = 3; c.beginPath(); c.roundRect(u * w - 12, v * h - 16, 24, 32, 10); c.fill(); c.stroke(); c.beginPath(); c.ellipse(u * w + 12, v * h, 7, 9, 0, 0, 7); c.fill(); c.stroke(); });
  }, [2, 1]);
  const spin = new THREE.Group(); g.add(spin);
  const skin = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 5), M({ map: tex, roughness: 1.0, color: '#FFFFFF', envMapIntensity: 0.6, emissive: '#7F93BF', emissiveIntensity: 0.16 }));
  // lumpy: perturb the vertices a little
  { const p = skin.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const v = V3(p.getX(i), p.getY(i), p.getZ(i)); const n = 1 + (Math.sin(v.x * 7.1) * Math.sin(v.y * 6.3) * Math.sin(v.z * 5.7)) * 0.035; v.multiplyScalar(n); p.setXYZ(i, v.x, v.y, v.z); } skin.geometry.computeVertexNormals(); }
  skin.castShadow = skin.receiveShadow = true; spin.add(skin);
  const hull = new THREE.Mesh(skin.geometry, new THREE.MeshBasicMaterial({ color: '#1F1C33', side: THREE.BackSide })); hull.scale.setScalar(1.025); skin.add(hull);
  const stuck = [];   // { obj, dir (unit, ball frame), depth (0..1 how far it pokes out), up }
  const api = {
    group: g, spin, skin, r: 1,
    /** place on the hill at z (and x), radius from z unless given, roll angle from z unless given */
    place(z, x = 0, r = null, roll = null, extraY = 0) {
      const R = r ?? BALL_R(z); api.r = R; skin.scale.setScalar(R);
      g.position.set(x, hy(z) + R * 0.97 + extraY, z);
      spin.rotation.set(-(roll ?? rollAt(z)), 0, 0);
      stuck.forEach((s) => { if (!s.obj.visible) return; const d = s.dir.clone().normalize(); s.obj.position.copy(d.multiplyScalar(R * (1 - s.sink) )); });
      return api;
    },
    /** glue an object onto the ball: dir in the BALL frame; it rotates with the ball. sink 0..1 = how deep (fraction of R) */
    stick(obj, dir, sink = 0.08, orient = null) {
      spin.add(obj); const d = dir.clone().normalize();
      if (orient) obj.quaternion.copy(orient); else obj.quaternion.setFromUnitVectors(V3(0, 1, 0), d);
      stuck.push({ obj, dir: d, sink }); return obj;
    },
    /** world position of a ball-frame direction at the surface */
    surf(dir, out = 1.0) { return spin.localToWorld(dir.clone().normalize().multiplyScalar(api.r * out)); },
  };
  return api;
}

// ── the whole set ──
export function snowHill(E) {
  const scene = new THREE.Scene();
  const skyW = WD.sky(scene, { top: '#4B98E6', horizon: '#D6EEFA', ground: '#E6F0F8' });
  const sun = WD.sunlight(scene, E, { col: '#FFF4E2', i: 2.5, pos: [9, 14, 8], box: 14, sky: '#DCEBFF', ground: '#E8EEF4', hemi: 1.35, env: 0.3 });
  scene.fog = new THREE.Fog('#E3EEF8', 45, 170);
  WD.clouds(scene, [[-40, 30, -150, 18], [25, 36, -160, 22], [70, 26, -140, 14], [-90, 28, -110, 15], [10, 20, -120, 10], [40, 26, 90, 14], [-40, 28, 100, 16]]);
  const snowG = M({ map: snowTex([20, 80]), roughness: 0.9 });
  scene.add(profile(8, 40, -170, M({ map: roadTex([1, 30]), roughness: 0.8 }), 0, 0.0));
  const walkM = M({ color: '#D9DEE4', roughness: 0.85 });
  [-1, 1].forEach((s) => { scene.add(profile(2.2, 40, -170, walkM, s * 5.1, 0.12)); scene.add(profile(60, 40, -170, snowG, s * 36.2, 0.13)); });
  // distant snowy hills
  WD.hills(scene, { col: '#E9F1F8', z: -185, list: [[-60, -200, 50, 18], [10, -210, 60, 22], [70, -195, 45, 16], [-120, -180, 50, 14], [120, -180, 50, 14]] }).position.y = -14;
  // houses
  const HC = [['#7FA36A', '#5A4A44', '#F2B632'], ['#8FA9C4', '#3A4A5A', '#D8343F'], ['#E8D6B0', '#6A4A33', '#2F8F5B'], ['#F2C9D6', '#3E5FA8', '#D8343F'], ['#C9E0C0', '#7A3E24', '#3C6FB6'], ['#F6E3A8', '#A3485A', '#2E4E8A'], ['#E58A6A', '#3A3A44', '#2E4E8A'], ['#B98ACF', '#3A3A44', '#F2C230']];
  const houses = [];
  const addHouse = (s, z, k) => {
    const [w, r, d] = HC[k % HC.length]; const h = PR.house({ wall: w, roof: r, door: d }); const y = Math.min(hy(z - 3), hy(z + 3));
    h.position.set(s * 12.5, y, z); h.rotation.y = s < 0 ? Math.PI / 2 : -Math.PI / 2; scene.add(h); snowRoof(h);
    box(4.6, 14, 6.4, M({ color: '#B8C2CC' }), s * 12.5, y - 7, z, scene);
    const p = pine(0.9 + rnd(k) * 0.4); p.position.set(s * (8.6 + rnd(k * 3) * 1.5), hy(z + 4) + 0.1, z + 4); scene.add(p);
    houses.push(h); return h;
  };
  const miloHouse = addHouse(-1, 12, 0);
  let k = 1; for (let z = 3; z > -150; z -= 9) { if (Math.abs(z - -27) > 3) addHouse(-1, z, k++); addHouse(1, z - 4, k++); }
  const bradHouse = addHouse(-1, -27, 1); bradHouse.position.x = -12.5;
  addHouse(1, 14, 9); addHouse(1, 22, 10); addHouse(-1, 21, 11);
  // snowbanks along the curbs
  for (let z = 30; z > -150; z -= 7) [-1, 1].forEach((s, i) => { const b = snowbank(5 + rnd(z + i) * 2, 0.35 + rnd(z * 3 + i) * 0.2, 0.9); b.position.set(s * 4.25, hy(z) + 0.05, z); b.rotation.y = Math.PI / 2; scene.add(b); });
  // lamps
  for (let z = 18; z > -140; z -= 14) [-1, 1].forEach((s) => { if (z < -6 && z > -40) return; const l = WD.lamp(); l.position.set(s * 5.9, hy(z) + 0.12, z); scene.add(l); });
  // a street sign
  { const s = WD.signBoard('SNOWDEN HILL', { w: 1.6, h: 0.32, bg: '#2F7A4A', fg: '#FFFFFF', font: 'Inter' }); s.position.set(5.9, hy(1) + 2.8, 1); s.rotation.y = -Math.PI / 2 + 0.3; scene.add(s); cyl(0.04, 0.04, 2.8, M({ color: '#8E949C', metalness: 0.6 }), 5.9, hy(1) + 1.4, 1.02, scene, 6); }
  { const s = WD.signBoard('STEEP HILL', { w: 1.1, h: 0.6, bg: '#FFE14A', fg: '#1F1C33', font: 'Inter' }); s.position.set(-5.9, hy(-4) + 2.2, -4); s.rotation.y = Math.PI / 2 - 0.25; scene.add(s); cyl(0.04, 0.04, 2.2, M({ color: '#8E949C', metalness: 0.6 }), -5.9, hy(-4) + 1.1, -4.02, scene, 6); }

  // props along the way
  const mb = mailbox(); mb.position.set(-4.6, hy(-8) + 0.12, -8); mb.rotation.y = Math.PI / 2; scene.add(mb);
  const gn = gnome(); gn.position.set(5.0, hy(-13) + 0.13, -13); gn.rotation.y = 2.62; gn.scale.setScalar(1.4); scene.add(gn);
  const tub = hotTub(); tub.position.set(6.8, hy(-19) + 0.13, -19); scene.add(tub);
  const vn = van(); vn.position.set(6.3, hy(-24.5), -24.5); vn.rotation.x = -pitch(-24.5); scene.add(vn);
  const parcel = parcel3d(); scene.add(parcel);
  const infl = inflatable(); infl.position.set(-7.4, hy(-29) + 0.13, -29); infl.rotation.y = Math.PI / 2 - 0.2; scene.add(infl);
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 3, 6), M({ color: '#2F8F5B' })); cord.rotation.z = Math.PI / 2; cord.position.set(-8.8, hy(-29) + 0.15, -28.6); scene.add(cord);
  // the bottom: SNOWMAN CONTEST
  const CZ = -84, CY = hy(CZ);
  const ban = banner('SNOWMAN CONTEST', 'JUDGING TODAY · 2 PM', CZ - 13, CY + 0.12, { bg: '#2F6FD8', fg: '#FFFFFF', sb: '#FFE14A', w: 11 }); scene.add(ban);
  const table = new THREE.Group(); table.position.set(0, CY + 0.12, CZ - 2.2); scene.add(table);
  { const cloth = M({ map: WD.canvasTex('cloth', 256, 128, (c, w, h) => { c.fillStyle = '#D8343F'; c.fillRect(0, 0, w, h); c.fillStyle = '#FFFFFF'; for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) c.fillRect(i * 32, j * 32, 32, 32); }, [2, 1]) });
    box(3.2, 0.06, 1.0, cloth, 0, 0.8, 0, table); box(3.2, 0.7, 0.04, cloth, 0, 0.45, 0.5, table); [-1.5, 1.5].forEach((x) => box(0.06, 0.8, 0.9, M({ color: '#6B4A34' }), x, 0.4, 0, table));
    const sign = WD.signBoard('JUDGES', { w: 1.3, h: 0.34, bg: '#FFE14A', fg: '#1F1C33', font: 'Inter' }); sign.position.set(0, 0.98, 0.45); table.add(sign);
    cyl(0.1, 0.08, 0.2, M({ color: '#F4F4F6' }), -1.1, 0.93, 0, table, 12); }
  const entries = [[-3.0, 0.9, '#1F1C33', '#D8343F', 0.4], [-1.8, 0.7, '#D8343F', '#2F8F5B', -0.5], [1.9, 1.0, '#3C6FB6', '#F2B632', 0.2], [3.1, 0.6, '#2F8F5B', '#B98ACF', 1]].map(([x, s, h, sc, l], i) => { const e = entrySnowman(s, h, sc, l); e.position.set(x, CY + 0.12, CZ + 1.6 + (i % 2) * 0.4); scene.add(e); return e; });
  const crowd = WD.extras(scene, [[-5.3, CZ + 2.5, 0, 'happy'], [-5.0, CZ - 1.0, 1, 'happy'], [5.2, CZ + 2.0, 2, 'happy'], [5.4, CZ - 1.5, 3, 'happy'], [-5.6, CZ + 5, 4, 'happy'], [5.0, CZ + 5.5, 5, 'happy'], [-4.4, CZ - 3.5, 6, 'happy'], [4.4, CZ - 3.8, 7, 'happy']]);
  crowd.forEach((p) => { p.group.position.y = hy(p.group.position.z) + 0.12; });
  scene.add(WD.bunting(V3(-5.5, CY + 4.2, CZ - 13), V3(5.5, CY + 4.2, CZ - 13.5)));

  const aimSun = (p) => { sun.key.target.position.copy(p); sun.key.position.copy(p).add(V3(8, 13, 7)); };
  return { scene, sun, skyW, aimSun, houses, miloHouse, bradHouse, mb, gn, tub, vn, parcel, infl, cord, table, entries, crowd, CZ, CY, ban };
}
