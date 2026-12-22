// Sets for "The Real Reason You Push A Shopping Cart" (Tall Tale 3D):
// GROCERY 1937 (yellow wallpaper, centre aisle between two shelf islands, back counter, window to a sunny street),
// MODERN market (white/mint, tiles, light panels, the same aisle layout), STREET (main street + FOOD MARKET front, ACTORS WANTED board).
// Props: chairCart() (red folding-chair frame + wheels + 2 chrome wire baskets, .parts(chairs, wheels, baskets)), modernCart(), folding chair().
import * as THREE from 'three';
import * as WD from './core/world.js';
export const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const M = (o) => WD.mat(o);
export const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const box = (w, h, d, m, x = 0, y = 0, z = 0, p) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; if (p) p.add(b); return b; };
const cyl = (r1, r2, h, m, x, y, z, p, seg = 16) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m); c.position.set(x, y, z); c.castShadow = c.receiveShadow = true; if (p) p.add(c); return c; };
const glow = (col, i = 1.4) => new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: i, toneMapped: false });
const key = (scene, p, t, i, b) => { const k = new THREE.DirectionalLight('#FFF1D8', i); k.position.set(...p); k.target.position.set(...t); k.castShadow = true; k.shadow.mapSize.set(2048, 2048); Object.assign(k.shadow.camera, { left: -b, right: b, top: b, bottom: -b, near: 0.5, far: 30 }); k.shadow.bias = -0.0006; k.shadow.normalBias = 0.02; k.shadow.radius = 5; k.shadow.camera.updateProjectionMatrix(); scene.add(k, k.target); return k; };
/** a tube between two points */
const tube = (a, b, r, m, p) => { const d = b.clone().sub(a), c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 10), m); c.position.copy(a.clone().add(b).multiplyScalar(0.5)); c.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); c.castShadow = true; p.add(c); return c; };

// ── wire basket texture (alpha grid) ──
const wireTex = (col) => WD.canvasTex('wire' + col, 256, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = col; g.lineWidth = 10; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 32); g.lineTo(w, i * 32); g.stroke(); } g.lineWidth = 18; g.strokeRect(0, 0, w, h); });
/** open-top wire basket (w x h x d), origin at the bottom centre; fill = goods inside */
export function basket(w = 0.56, h = 0.26, d = 0.4, col = '#E8EEF4', fill = true, seed = 1) {
  const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ map: wireTex(col), transparent: true, alphaTest: 0.3, side: THREE.DoubleSide, metalness: 0.55, roughness: 0.3 });
  [[w, h, 0, h / 2, d / 2, 0], [w, h, 0, h / 2, -d / 2, 0], [d, h, 0, h / 2, 0, Math.PI / 2, w / 2], [d, h, 0, h / 2, 0, Math.PI / 2, -w / 2]].forEach(([a, b, _, y, z, ry, x = 0]) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(a, b), m); p.position.set(x, y, z); p.rotation.y = ry; p.castShadow = true; g.add(p); });
  const bt = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m); bt.rotation.x = -Math.PI / 2; bt.position.y = 0.01; g.add(bt);
  const rim = M({ color: col, metalness: 0.6, roughness: 0.25 }); [[V3(-w / 2, h, d / 2), V3(w / 2, h, d / 2)], [V3(-w / 2, h, -d / 2), V3(w / 2, h, -d / 2)], [V3(-w / 2, h, -d / 2), V3(-w / 2, h, d / 2)], [V3(w / 2, h, -d / 2), V3(w / 2, h, d / 2)]].forEach(([a, b]) => tube(a, b, 0.012, rim, g));
  const goods = new THREE.Group(); g.add(goods); g.goods = goods;
  if (fill) { const C = ['#E8243C', '#FFD23E', '#2466D8', '#2FA34E', '#FF8A1C', '#8C4FC9']; for (let i = 0; i < 7; i++) { const k = i + seed * 7, c = M({ color: C[Math.floor(rnd(k) * 6)], roughness: 0.5 }); const x = (rnd(k * 3) - 0.5) * (w - 0.14), z = (rnd(k * 5) - 0.5) * (d - 0.12); if (i % 3 === 0) { cyl(0.06, 0.06, 0.16, c, x, 0.09 + (i > 3 ? 0.1 : 0), z, goods); } else if (i % 3 === 1) { const b = box(0.13, 0.2, 0.08, c, x, 0.11 + (i > 3 ? 0.08 : 0), z, goods); b.rotation.y = rnd(k) * 2; } else { const br = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.16, 4, 8), M({ color: '#D9963E' })); br.rotation.z = Math.PI / 2; br.position.set(x, 0.12 + (i > 3 ? 0.1 : 0), z); br.castShadow = true; goods.add(br); } } }
  return g;
}

/** red wooden folding chair (seat at 0.46), facing +z */
export function chair(col = '#E8243C') { const g = new THREE.Group(), m = M({ color: col, roughness: 0.45 }), dk = M({ color: '#B0122A', roughness: 0.5 });
  [[-0.2, 0.18], [0.2, 0.18], [-0.2, -0.18], [0.2, -0.18]].forEach(([x, z]) => tube(V3(x, 0, z), V3(x * 0.95, 0.46, -z * 0.6), 0.02, dk, g));
  box(0.46, 0.04, 0.4, m, 0, 0.47, 0, g); [-0.2, 0.2].forEach((x) => tube(V3(x, 0.47, -0.19), V3(x, 0.95, -0.24), 0.02, dk, g)); box(0.46, 0.18, 0.03, m, 0, 0.84, -0.23, g); return g; }

/** the 1937 cart: folding-chair frame on 4 wheels, upper + lower basket, handle on top of the backrest. Origin floor centre, front +z.
 *  .parts(chairs, wheels, baskets) each 0..1 (pop-in scale), .roll(dist) spins wheels */
export function chairCart(s = 1) {
  const g = new THREE.Group(), red = M({ color: '#E8243C', roughness: 0.4, metalness: 0.15 }), dk = M({ color: '#B0122A', roughness: 0.4 });
  const frame = new THREE.Group(); g.add(frame);
  const W = 0.5, D = 0.6, top = 0.98;
  [[-W / 2, D / 2], [W / 2, D / 2], [-W / 2, -D / 2], [W / 2, -D / 2]].forEach(([x, z]) => tube(V3(x, 0.12, z), V3(x, 0.86, z), 0.022, red, frame));
  [[V3(-W / 2, 0.86, D / 2), V3(W / 2, 0.86, D / 2)], [V3(-W / 2, 0.86, -D / 2), V3(W / 2, 0.86, -D / 2)], [V3(-W / 2, 0.86, -D / 2), V3(-W / 2, 0.86, D / 2)], [V3(W / 2, 0.86, -D / 2), V3(W / 2, 0.86, D / 2)],
    [V3(-W / 2, 0.36, -D / 2), V3(-W / 2, 0.36, D / 2)], [V3(W / 2, 0.36, -D / 2), V3(W / 2, 0.36, D / 2)], [V3(-W / 2, 0.36, -D / 2), V3(W / 2, 0.36, D / 2)], [V3(W / 2, 0.36, -D / 2), V3(-W / 2, 0.36, D / 2)]].forEach(([a, b]) => tube(a, b, 0.018, dk, frame));
  // backrest + push handle (behind = -z)
  [-W / 2, W / 2].forEach((x) => tube(V3(x, 0.86, -D / 2), V3(x, top + 0.12, -D / 2 - 0.12), 0.022, red, frame));
  const hb = tube(V3(-W / 2 - 0.05, top + 0.12, -D / 2 - 0.12), V3(W / 2 + 0.05, top + 0.12, -D / 2 - 0.12), 0.03, M({ color: '#FFD23E', roughness: 0.35 }), frame);
  box(W, 0.14, 0.03, M({ color: '#FFD23E', roughness: 0.45 }), 0, 0.98, -D / 2 - 0.05, frame).rotation.x = -0.35;
  const wheels = new THREE.Group(); g.add(wheels); const tyre = M({ color: '#1F1C24', roughness: 0.7 }), hub = M({ color: '#FFD23E', metalness: 0.3, roughness: 0.3 }), spin = [];
  [[-W / 2, D / 2], [W / 2, D / 2], [-W / 2, -D / 2], [W / 2, -D / 2]].forEach(([x, z]) => { const w = new THREE.Group(); w.position.set(x, 0.09, z); wheels.add(w); const t = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.025, 8, 18), tyre); t.rotation.y = Math.PI / 2; t.castShadow = true; w.add(t); const h = cyl(0.045, 0.045, 0.04, hub, 0, 0, 0, w, 12); h.rotation.z = Math.PI / 2; const sp = box(0.03, 0.12, 0.02, M({ color: '#E8243C' }), 0, 0, 0, w); spin.push(w); });
  const bU = basket(0.56, 0.26, 0.64, '#E9EEF3', true, 1), bL = basket(0.56, 0.2, 0.64, '#E9EEF3', true, 2); bU.position.y = 0.87; bL.position.y = 0.37; g.add(bU, bL);
  g.frame = frame; g.wheels = wheels; g.bU = bU; g.bL = bL; g.handle = V3(0, top + 0.12, -D / 2 - 0.12);
  g.parts = (c = 1, w = 1, b = 1) => { frame.scale.setScalar(Math.max(0.001, c)); frame.visible = c > 0.01; wheels.visible = w > 0.01; wheels.children.forEach((x) => x.scale.setScalar(Math.max(0.001, w))); bU.visible = bL.visible = b > 0.01; bU.position.y = 0.87 + (1 - Math.min(1, b)) * 1.2; bL.position.y = 0.37 + (1 - Math.min(1, b)) * 1.6; bL.visible = b > 0.3; };
  g.fill = (on) => { bU.goods.visible = bL.goods.visible = on; };
  g.roll = (dist) => spin.forEach((w) => (w.rotation.x = dist / 0.09));
  g.scale.setScalar(s); return g;
}

/** a modern shopping cart: red handle, chrome wire basket, 4 casters. Front +z */
export function modernCart(fill = false) {
  const g = new THREE.Group(), steel = M({ color: '#C9D2DC', metalness: 0.75, roughness: 0.25 }), red = M({ color: '#E8243C', roughness: 0.35 });
  const b = basket(0.6, 0.42, 0.85, '#DCE3EA', fill, 9); if (fill) b.goods.scale.set(1.4, 2.2, 1.6); b.position.y = 0.55; g.add(b);
  [[-0.27, 0.36], [0.27, 0.36], [-0.27, -0.36], [0.27, -0.36]].forEach(([x, z]) => { tube(V3(x, 0.1, z * 1.05), V3(x, 0.55, z), 0.018, steel, g); const t = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.022, 8, 16), M({ color: '#1F1C24' })); t.rotation.y = Math.PI / 2; t.position.set(x, 0.07, z * 1.05); g.add(t); });
  tube(V3(-0.27, 0.36, -0.36), V3(-0.27, 0.13, 0.4), 0.015, steel, g); tube(V3(0.27, 0.36, -0.36), V3(0.27, 0.13, 0.4), 0.015, steel, g);
  [-0.28, 0.28].forEach((x) => tube(V3(x, 0.97, -0.43), V3(x, 1.08, -0.6), 0.02, steel, g)); tube(V3(-0.34, 1.08, -0.6), V3(0.34, 1.08, -0.6), 0.035, red, g);
  const tag = box(0.3, 0.12, 0.01, red, 0, 0.82, -0.44, g); g.handle = V3(0, 1.08, -0.6); return g;
}

const tileTex = (a, b, rep) => WD.canvasTex('tl' + a + b + rep, 256, 256, (g, w, h) => { g.fillStyle = a; g.fillRect(0, 0, w, h); g.fillStyle = b; g.fillRect(0, 0, w / 2, h / 2); g.fillRect(w / 2, h / 2, w / 2, h / 2); g.strokeStyle = 'rgba(0,0,0,0.12)'; g.lineWidth = 3; g.strokeRect(0, 0, w, h); }, rep);
const C8 = ['#D8343F', '#F2B632', '#3C6FB6', '#2E9E4F', '#F08A2A', '#9B59B6', '#F4EFE4', '#E86A9A', '#19B5C9'];
/** shelving unit along local x, products facing +z (instanced cans/boxes) */
function shelf(w = 3, h = 2.0, seed = 1, wood = true) {
  const g = new THREE.Group(), fm = wood ? M({ map: WD.T.planks('#9A5A2E', [2, 0.3]) }) : M({ color: '#E9ECEF', roughness: 0.5, metalness: 0.2 });
  box(w, h, 0.08, wood ? M({ map: WD.T.planks('#7A4222', [2, 1]) }) : M({ color: '#D3D8DC' }), 0, h / 2, -0.24, g);
  [0.1, 0.58, 1.06, 1.54, 1.98].forEach((y) => box(w, 0.05, 0.5, fm, 0, y, 0, g)); box(0.06, h, 0.5, fm, -w / 2, h / 2, 0, g); box(0.06, h, 0.5, fm, w / 2, h / 2, 0, g);
  const n = 140, im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), M({ roughness: 0.55 }), n), ic = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.5, 0.5, 1, 14), M({ roughness: 0.4, metalness: 0.2 }), n); im.castShadow = ic.castShadow = true;
  const m4 = new THREE.Matrix4(); let k = 0, j = 0;
  [0.13, 0.61, 1.09, 1.57].forEach((y) => { let x = -w / 2 + 0.07; while (x < w / 2 - 0.16) { const can = rnd(seed * 13 + k + j) > 0.5, bw = can ? 0.12 : 0.12 + rnd(seed * 31 + k) * 0.12, bh = can ? 0.17 : 0.2 + rnd(seed * 17 + k * 3) * 0.2, c = new THREE.Color(C8[Math.floor(rnd(seed * 7 + Math.floor((k + j) / 3)) * 9)]);
    if (can && j < n) { m4.compose(V3(x + bw / 2, y + bh / 2 + 0.02, 0.08), new THREE.Quaternion(), V3(bw, bh, bw)); ic.setMatrixAt(j, m4); ic.setColorAt(j, c); j++; } else if (k < n) { m4.compose(V3(x + bw / 2, y + bh / 2 + 0.02, 0.06), new THREE.Quaternion(), V3(bw, bh, 0.28)); im.setMatrixAt(k, m4); im.setColorAt(k, c); k++; } x += bw + 0.018; } });
  im.count = k; ic.count = j; g.add(im, ic); box(w, 0.07, 0.02, M({ color: '#FFD23E' }), 0, 0.12, 0.26, g); return g;
}
const tagTex = (txt, bg, fg) => WD.canvasTex('tag' + txt + bg, 256, 128, (g, w, h) => { g.fillStyle = bg; g.beginPath(); g.roundRect(0, 0, w, h, 18); g.fill(); g.fillStyle = fg; g.font = '900 58px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 3); });

/** GROCERY 1937 (modern=false) or MODERN market (modern=true). Aisle runs along z at x 0 between islands at x ±1.55 (z -6..-1.5). */
export function market(E, modern = false) {
  const S = WD.interior(E, { w: 7.4, depth: 7.5, h: 4.0, wall: modern ? '#CFEFE3' : '#F2B632', motif: modern ? '#BFE6D6' : '#F7C85A', floor: modern ? '#E9E4D8' : '#C9803E', ceiling: modern ? '#F4F4EE' : '#F2E6CF', signText: null, picture: false, counterOn: false, litter: false, bulbs: !modern });
  const { scene } = S; scene.background = new THREE.Color(modern ? '#DDEFE6' : '#F7D9A0'); S.sun.key.castShadow = false; S.sun.key.intensity = 0.9;
  if (modern) scene.traverse((o) => { if (o.isMesh && o.geometry.type === 'PlaneGeometry' && Math.abs(o.rotation.x + Math.PI / 2) < 1e-3 && o.geometry.parameters.width > 5) o.material = M({ map: tileTex('#F2EFE6', '#DCE9E2', [7.4 / 1.2, 9.5 / 1.2]), roughness: 0.3 }); });
  else scene.traverse((o) => { if (o.isMesh && o.geometry.type === 'PlaneGeometry' && Math.abs(o.rotation.x + Math.PI / 2) < 1e-3 && o.geometry.parameters.width > 5) o.material = M({ map: tileTex('#F4E6C8', '#C8402E', [7.4 / 1.1, 9.5 / 1.1]), roughness: 0.45 }); });
  // extend floor toward camera
  { const f = new THREE.Mesh(new THREE.PlaneGeometry(7.4, 6), M({ map: modern ? tileTex('#F2EFE6', '#DCE9E2', [6, 5]) : tileTex('#F4E6C8', '#C8402E', [6.7, 5.4]), roughness: 0.4 })); f.rotation.x = -Math.PI / 2; f.position.set(0, 0.002, 4); f.receiveShadow = true; scene.add(f); [-1, 1].forEach((s) => box(0.2, 4, 6, M({ map: WD.T.wallpaper(modern ? '#CFEFE3' : '#F2B632', modern ? '#BFE6D6' : '#F7C85A', [4, 3]) }), s * 3.7, 2, 4, scene)); box(7.4, 0.2, 6, M({ color: modern ? '#F4F4EE' : '#F2E6CF' }), 0, 4.1, 4, scene); }
  const kl = key(scene, [3.2, 6.5, 5], [0, 0.6, -2.5], modern ? 1.6 : 2.0, 6); scene.add(new THREE.HemisphereLight('#FFF6E8', modern ? '#CFE3D8' : '#B0703A', modern ? 1.25 : 1.0));
  if (modern) [[-1.6, -1.5], [1.6, -1.5], [-1.6, -4.5], [1.6, -4.5], [0, -3], [0, 1]].forEach(([x, z]) => { const p = box(1.4, 0.04, 0.5, glow('#FFFFFF', 1.3), x, 3.96, z, scene); p.castShadow = false; });
  // shelf islands (two back-to-back units each) + wall shelves
  [-1, 1].forEach((s) => { const isl = new THREE.Group(); isl.position.set(s * 1.55, 0, -3.8); isl.rotation.y = -s * Math.PI / 2; scene.add(isl); const a = shelf(4.2, 2.0, s > 0 ? 3 : 5, !modern); a.position.z = 0.25; isl.add(a); const endcap = box(0.62, 0.36, 0.06, M({ map: tagTex(modern ? (s > 0 ? 'SNACKS' : 'DRINKS') : (s > 0 ? 'CANS 5¢' : 'SOAP 3¢'), modern ? '#2E9E4F' : '#E8243C', '#FFFFFF') }), 0, 1.05, 0, scene); endcap.position.set(s * 1.55, 2.25, -1.66); });
  [[-3.45, -3.8, Math.PI / 2, 7], [3.45, -3.8, -Math.PI / 2, 8]].forEach(([x, z, ry, sd]) => { const u = shelf(5, 2.0, sd, !modern); u.position.set(x, 0, z); u.rotation.y = ry; scene.add(u); });
  // back counter + sign
  const ct = new THREE.Group(); scene.add(ct); ct.position.set(0, 0, -6.6); box(3.2, 1.0, 0.7, modern ? M({ color: '#1E8C7E' }) : M({ map: WD.T.planks('#1E8A7A', [2, 1]) }), 0, 0.5, 0, ct); box(3.4, 0.08, 0.85, M({ color: '#FFD23E', roughness: 0.4 }), 0, 1.04, 0, ct);
  const reg = new THREE.Group(); reg.position.set(0.9, 1.08, -6.6); scene.add(reg); box(0.5, 0.3, 0.4, M({ color: modern ? '#2A2E38' : '#C9A13B', metalness: 0.6, roughness: 0.3 }), 0, 0.15, 0, reg); box(0.44, 0.16, 0.04, M({ color: modern ? '#3FD36A' : '#FFF4D8' }), 0, 0.38, -0.12, reg);
  const sign = WD.signBoard(modern ? 'FRESH MARKET' : 'FOOD MARKET', { w: 3.4, h: 0.55, bg: modern ? '#E8243C' : '#16326E', fg: '#FFFFFF', font: 'Inter' }); sign.position.set(0, 3.45, -7.38); scene.add(sign);
  const hang = (t, x, z, bg) => { const s = WD.signBoard(t, { w: 1.5, h: 0.38, bg, fg: '#FFFFFF', font: 'Inter' }); s.position.set(x, 3.15, z); scene.add(s); };
  hang(modern ? 'AISLE 4' : 'GROCERIES', 0, -2.2, modern ? '#2466D8' : '#2E9E4F');
  // sale posters (1937) on the walls
  if (!modern) [[-3.58, 2.75, -1.2, 'SALE!', '#E8243C'], [3.58, 2.75, -1.6, 'FRESH!', '#2466D8']].forEach(([x, y, z, t, c]) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.6), M({ map: tagTex(t, c, '#FFE14A') })); p.position.set(x, y, z); p.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2; scene.add(p); });
  // cart parking: rows of carts (for 'packed with carts' + modern ending)
  const fleet = []; for (let i = 0; i < 8; i++) { const c = modern ? modernCart() : chairCart(); scene.add(c); fleet.push(c); }
  // hero carts
  const hero = chairCart(), hero2 = chairCart(), hero3 = chairCart(), mcart = modernCart(), mfull = modernCart(true); scene.add(hero, hero2, hero3, mcart, mfull);
  // cover sheet for the reveal
  const sheet = new THREE.Mesh(new THREE.SphereGeometry(0.62, 20, 12, 0, 6.3, 0, 1.75), M({ color: '#F4EFE4', roughness: 0.9, side: THREE.DoubleSide })); sheet.scale.set(1, 1.05, 1.1); scene.add(sheet);
  const rays = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, map: WD.canvasTex('rays', 512, 512, (g) => { g.translate(256, 256); for (let i = 0; i < 16; i++) { g.rotate(Math.PI / 8); const q = g.createRadialGradient(0, 0, 20, 0, 0, 250); q.addColorStop(0, 'rgba(255,240,150,0.95)'); q.addColorStop(1, 'rgba(255,225,74,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(0, 0); g.lineTo(250, -34); g.lineTo(250, 34); g.fill(); } }) })); scene.add(rays);
  const chairs = [chair(), chair()]; chairs.forEach((c) => scene.add(c));
  const hb = [basket(0.5, 0.25, 0.36, '#C9A24A', true, 4)]; hb.forEach((b) => scene.add(b));
  return { scene, key: kl, fleet, hero, hero2, hero3, mcart, mfull, sheet, rays, chairs, hb, ct,
    reset() { fleet.forEach((c) => (c.visible = false)); [hero, hero2, hero3].forEach((c) => { c.visible = false; c.parts(1, 1, 1); c.fill(true); c.rotation.set(0, 0, 0); }); mcart.visible = mfull.visible = false; sheet.visible = rays.visible = false; chairs.forEach((c) => { c.visible = false; c.scale.setScalar(1); c.rotation.set(0, 0, 0); }); hb.forEach((b) => (b.visible = false)); } };
}

/** STREET: main street with our FOOD MARKET front (right side, x 6), ACTORS WANTED board, carts. */
export function street(E) {
  const shops = [['FOOD MARKET', '#E8243C', 'brick', '#FFD23E'], ['BAKERY', '#C9603F', 'brick', '#3C6FB6'], ['HARDWARE', '#6FA3B8', 'wood', null], ['BARBER', '#E3C16F', 'wood', '#3C6FB6'], ['CAFE', '#E58A6A', 'wood', '#2E4E3F'], ['SHOES', '#D9A34A', 'wood', null]];
  const S = WD.mainStreet(E, { len: 60, people: false, cars: true, shops }); const { scene } = S;
  S.sun.key.position.set(-6, 12, 8); S.sun.key.target.position.set(4, 0, 1); Object.assign(S.sun.key.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9 }); S.sun.key.shadow.camera.updateProjectionMatrix();
  const board = new THREE.Group(); scene.add(board); board.position.set(3.4, 0.18, 1.4); board.rotation.y = -0.5;
  [-0.45, 0.45].forEach((x) => box(0.08, 1.7, 0.08, M({ color: '#7A4222' }), x, 0.85, 0, board)); const bp = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 0.9), M({ map: WD.canvasTex('wanted', 400, 288, (g, w, h) => { g.fillStyle = '#FFF4D8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#E8243C'; g.lineWidth = 16; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = '#E8243C'; g.textAlign = 'center'; g.font = '900 78px Inter'; g.fillText('ACTORS', w / 2, 110); g.fillStyle = '#16326E'; g.font = '900 66px Inter'; g.fillText('WANTED', w / 2, 190); g.font = '800 34px Inter'; g.fillText('$ GOOD PAY $', w / 2, 248); }) })); bp.position.set(0, 1.35, 0.05); bp.castShadow = true; board.add(bp);
  const fleet = []; for (let i = 0; i < 9; i++) { const c = chairCart(); scene.add(c); fleet.push(c); }
  return { scene, sun: S.sun, board, fleet, reset() { fleet.forEach((c) => (c.visible = false)); board.visible = true; } };
}
