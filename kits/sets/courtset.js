// Sets for "Why Did She Bring 10 Chickens To Court?" (Tall Tale 3D).
//  court(E): bright modern courtroom; bench at z -3, witness box on the right, gallery pews and double doors behind (z +6). .doors(k) opens them, .rays
//  shack(E): CLUCK SHACK fast-food counter with register; .night(true) = robbery light, .drawer(k)
//  steps(E): sunny courthouse steps with columns
import * as THREE from 'three';
import * as WD from './core/world.js';
import { INK, chickHead } from './core/toon.js';
export const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const M = (o) => WD.mat(o);
const box = (w, h, d, m, x, y, z, parent) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; parent.add(b); return b; };
const cyl = (r1, r2, h, m, x, y, z, parent, seg = 24) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m); c.position.set(x, y, z); c.castShadow = c.receiveShadow = true; parent.add(c); return c; };
const checker = (a, b, rep) => WD.canvasTex('chk' + a + b, 256, 256, (g) => { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? a : b; g.fillRect(i * 128, j * 128, 128, 128); g.fillStyle = 'rgba(255,255,255,0.14)'; g.beginPath(); g.moveTo(i * 128, j * 128 + 90); g.lineTo(i * 128 + 90, j * 128); g.lineTo(i * 128 + 120, j * 128); g.lineTo(i * 128, j * 128 + 120); g.fill(); g.strokeStyle = 'rgba(60,40,30,0.25)'; g.lineWidth = 3; g.strokeRect(i * 128, j * 128, 128, 128); } }, rep);
const wood = (c, r = [1, 1]) => M({ map: WD.T.planks(c, r), roughness: 0.55 });
const panel = (c, key) => WD.canvasTex('pan' + c + key, 512, 512, (g) => { g.drawImage(WD.T.planks(c).image, 0, 0); for (let i = 0; i < 2; i++) { g.strokeStyle = 'rgba(60,25,10,0.55)'; g.lineWidth = 12; g.strokeRect(36 + i * 256, 50, 184, 412); g.strokeStyle = 'rgba(255,230,180,0.45)'; g.lineWidth = 5; g.strokeRect(46 + i * 256, 60, 164, 392); } });
const pm = (c, r = [1, 1]) => { const t = panel(c, '').clone(); t.repeat.set(r[0], r[1]); t.needsUpdate = true; return M({ map: t, roughness: 0.5 }); };
export function raysPlane(size = 7) { const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, map: WD.canvasTex('rays2', 512, 512, (g) => { g.translate(256, 256); for (let i = 0; i < 14; i++) { g.rotate(Math.PI / 7); g.fillStyle = 'rgba(255,240,160,0.9)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(-32, -256); g.lineTo(32, -256); g.fill(); } }) })); return m; }

export function court(E) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#BFE6F2'); WD.sky(scene, {});
  const sun = WD.sunlight(scene, E, { col: '#FFE9C4', i: 2.5, pos: [-5, 8, 7], target: [0, 0.5, -1], box: 7, sky: '#EAF6FF', ground: '#D9A070', hemi: 1.45, env: 0.3 });
  const wall = M({ map: WD.T.wallpaper('#23A79B', '#35B8AB', [7, 4]) }), cream = M({ color: '#FFF1D6' }), gold = M({ color: '#F5BE3A', metalness: 0.45, roughness: 0.35 });
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(9, 12), M({ map: checker('#FFF3DC', '#F0A868', [4.5, 6]), roughness: 0.4 })); fl.rotation.x = -Math.PI / 2; fl.position.z = 1; fl.receiveShadow = true; scene.add(fl);
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 9), M({ map: WD.canvasTex('rug', 128, 512, (g) => { g.fillStyle = '#D9263C'; g.fillRect(0, 0, 128, 512); g.fillStyle = '#F5BE3A'; g.fillRect(6, 0, 7, 512); g.fillRect(115, 0, 7, 512); for (let i = 0; i < 1500; i++) { g.fillStyle = i % 2 ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.07)'; g.fillRect((i * 37) % 128, (i * 91) % 512, 3, 3); } }) })); rug.rotation.x = -Math.PI / 2; rug.position.set(0, 0.012, 1.8); rug.receiveShadow = true; scene.add(rug);
  // back wall
  box(9, 8.4, 0.2, wall, 0, 4.2, -5, scene); box(9, 1.3, 0.1, pm('#B8692F', [4, 1]), 0, 0.65, -4.86, scene); box(9, 0.12, 0.18, cream, 0, 1.36, -4.84, scene); box(9, 0.3, 0.3, cream, 0, 5.2, -4.85, scene);
  [-3.3, -1.75, 1.75, 3.3].forEach((x) => { cyl(0.2, 0.2, 4.9, cream, x, 2.5, -4.75, scene); box(0.56, 0.22, 0.5, gold, x, 4.95, -4.75, scene); box(0.56, 0.2, 0.5, cream, x, 0.1, -4.7, scene); });
  const sg = WD.signBoard('CITY COURT', { w: 2.7, h: 0.5, bg: '#7A2438', fg: '#FFE07A', font: 'Inter' }); sg.position.set(0, 4.22, -4.8); scene.add(sg);
  // side walls with sunny windows; right wall too
  [-1, 1].forEach((s) => { const w = box(0.2, 8.4, 12, M({ map: WD.T.wallpaper('#23A79B', '#35B8AB', [9, 4]) }), s * 4.5, 4.2, 1, scene); w.castShadow = false; box(0.1, 1.3, 12, pm('#B8692F', [6, 1]), s * 4.37, 0.65, 1, scene).castShadow = false;
    [-3, -0.4, 2.2, 4.8].forEach((z) => { const f = box(0.1, 2.5, 1.4, cream, s * 4.38, 2.95, z, scene); f.castShadow = false; const gl = box(0.06, 2.25, 1.15, new THREE.MeshBasicMaterial({ color: '#CFF1FF', toneMapped: false }), s * 4.33, 2.95, z, scene); gl.castShadow = false; box(0.08, 2.25, 0.06, cream, s * 4.3, 2.95, z, scene).castShadow = false; box(0.08, 0.06, 1.15, cream, s * 4.3, 3.1, z, scene).castShadow = false; }); });
  // judge's bench
  const bench = new THREE.Group(); bench.position.set(0, 0, -3.1); scene.add(bench);
  box(3.0, 1.55, 0.7, pm('#C9782F', [1.5, 1]), 0, 0.78, 0, bench); box(3.3, 0.12, 0.95, wood('#8E4A20', [2, 0.4]), 0, 1.6, 0, bench); box(3.2, 0.16, 0.85, wood('#8E4A20', [2, 0.2]), 0, 0.08, 0, bench);
  const seal = cyl(0.42, 0.42, 0.06, gold, 0, 0.85, 0.37, bench, 40); seal.rotation.x = Math.PI / 2;
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.36, 40), M({ map: WD.canvasTex('scales', 256, 256, (g) => { g.fillStyle = '#7A2438'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#FFE07A'; g.fillStyle = '#FFE07A'; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.moveTo(128, 50); g.lineTo(128, 200); g.moveTo(60, 78); g.lineTo(196, 78); g.moveTo(90, 204); g.lineTo(166, 204); g.stroke(); [60, 196].forEach((x) => { g.lineWidth = 5; g.beginPath(); g.moveTo(x, 78); g.lineTo(x - 28, 138); g.moveTo(x, 78); g.lineTo(x + 28, 138); g.stroke(); g.beginPath(); g.arc(x, 138, 32, 0, Math.PI); g.fill(); }); }) })); face.position.set(0, 0.85, 0.41); bench.add(face);
  box(1.1, 1.9, 0.14, M({ color: '#7A2438', roughness: 0.6 }), 0, 2.3, -1.05, bench);
  // witness box (right)
  const wit = new THREE.Group(); wit.position.set(1.75, 0, -1.35); scene.add(wit); box(1.15, 0.95, 0.1, pm('#C9782F', [0.8, 1]), 0, 0.48, 0.45, wit); [-0.55, 0.55].forEach((x) => box(0.1, 0.95, 0.9, wood('#C9782F'), x, 0.48, 0, wit)); box(1.3, 0.09, 0.24, wood('#8E4A20'), 0, 0.99, 0.45, wit); box(1.1, 0.2, 0.9, wood('#8E4A20'), 0, 0.1, 0, wit);
  // gallery pews + doors
  const gal = new THREE.Group(); scene.add(gal); [2.6, 3.7].forEach((z) => [-1, 1].forEach((s) => { box(2.6, 0.95, 0.12, pm('#C9782F', [1.4, 0.6]), s * 2.75, 0.48, z, gal); box(2.6, 0.1, 0.5, wood('#8E4A20'), s * 2.75, 0.48, z + (-0.3), gal); }));
  const dw = new THREE.Group(); dw.position.z = 6; scene.add(dw); [-1, 1].forEach((s) => box(3.3, 8.4, 0.2, M({ map: WD.T.wallpaper('#23A79B', '#35B8AB', [3, 4]) }), s * 2.85, 4.2, 0, dw)); box(2.6, 5.2, 0.2, M({ map: WD.T.wallpaper('#23A79B', '#35B8AB', [2, 1.6]) }), 0, 5.8, 0, dw); box(2.7, 0.2, 0.35, cream, 0, 3.2, -0.05, dw); [-1.28, 1.28].forEach((x) => box(0.18, 3.2, 0.35, cream, x, 1.6, -0.05, dw));
  const leaf = [-1, 1].map((s) => { const h = new THREE.Group(); h.position.set(s * 1.2, 0, -0.02); dw.add(h); box(1.18, 3.05, 0.1, pm('#C9782F', [0.5, 1]), -s * 0.6, 1.54, 0, h); const k = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 12), gold); k.position.set(-s * 1.05, 1.4, -0.1); h.add(k); return h; });
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.MeshBasicMaterial({ color: '#FFF3C0', toneMapped: false })); glow.position.set(0, 2, 7.6); glow.rotation.y = Math.PI; scene.add(glow);
  const rays = raysPlane(7); rays.position.set(0, 1.6, 7.4); rays.rotation.y = Math.PI; rays.visible = false; scene.add(rays);
  const crowd = WD.extras(scene, [[-2.1, 3.3, 0], [-2.9, 3.35, 3], [2.2, 3.3, 6], [3.0, 3.35, 5]], () => 0); crowd.forEach((p) => p.group.scale.setScalar(0.95));
  return { scene, sun, bench, wit, rays, crowd, gal, dw, doors(k) { leaf.forEach((h, i) => { h.rotation.y = (i ? 1 : -1) * k * 1.75; }); },
    reset() { rays.visible = false; bench.visible = true; wit.visible = true; this.doors(0); crowd.forEach((p) => { p.group.visible = false; }); } };
}

export function shack(E) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#FFD98A'); scene.environment = E.envMap; scene.environmentIntensity = 0.3;
  const sun = WD.sunlight(scene, E, { col: '#FFE2B0', i: 2.4, pos: [4, 7, 6], target: [0, 0.5, -1], box: 6, sky: '#FFF6E6', ground: '#D98A5A', hemi: 1.5, env: 0.3 }); const hemi = sun.group.children.find((c) => c.isHemisphereLight);
  const red = M({ color: '#E8243C', roughness: 0.4 }), cream = M({ color: '#FFF1D6' }), steel = M({ color: '#D5DCE4', metalness: 0.6, roughness: 0.3 });
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), M({ map: checker('#FFFFFF', '#E8344A', [5, 5]), roughness: 0.35 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; scene.add(fl);
  const tile = WD.canvasTex('tile', 256, 256, (g) => { g.fillStyle = '#F7E3B8'; g.fillRect(0, 0, 256, 256); for (let r = 0; r < 4; r++) for (let c = -1; c < 3; c++) { g.fillStyle = (r + c) % 3 ? '#FFC93A' : '#FFD65E'; g.fillRect(c * 128 + (r % 2) * 64 + 4, r * 64 + 4, 120, 56); g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(c * 128 + (r % 2) * 64 + 10, r * 64 + 9, 80, 6); } }, [5, 3]);
  box(9, 4.6, 0.2, M({ map: tile, roughness: 0.4 }), 0, 2.3, -3.2, scene); [-1, 1].forEach((s) => box(0.2, 4.6, 9, M({ map: tile, roughness: 0.4 }), s * 3.6, 2.3, 0, scene).castShadow = false);
  const cw = box(5.4, 1.0, 0.8, M({ map: WD.canvasTex('stripe', 512, 128, (g) => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#FFFFFF' : '#E8243C'; g.fillRect(i * 32, 0, 32, 128); } }), roughness: 0.4 }), 0, 0.5, -1.4, scene); box(5.6, 0.1, 1.0, steel, 0, 1.05, -1.4, scene);
  const menu = (x, k) => { const m = box(1.55, 0.95, 0.08, new THREE.MeshBasicMaterial({ toneMapped: false, map: WD.canvasTex('menu' + k, 384, 240, (g) => { g.fillStyle = '#7A1E30'; g.fillRect(0, 0, 384, 240); g.fillStyle = '#FFE07A'; g.font = '900 40px Inter'; g.textAlign = 'center'; g.fillText(['NUGGETS', 'BUCKETS', 'WINGS'][k], 192, 54); for (let i = 0; i < 5; i++) { g.fillStyle = '#E09A3A'; g.strokeStyle = '#3A1420'; g.lineWidth = 5; g.beginPath(); g.ellipse(80 + i * 56, 128 + (i % 2) * 18, 34, 26, 0.3, 0, 7); g.fill(); g.stroke(); } g.fillStyle = '#FFFFFF'; g.font = '900 38px Inter'; g.fillText(['$5', '$12', '$8'][k], 192, 218); }) }), x, 2.75, -3.05, scene); return m; }; const menus = [menu(-1.7, 0), menu(0, 1), menu(1.7, 2)];
  const sg = WD.signBoard('CLUCK SHACK', { w: 3.4, h: 0.62, bg: '#E8243C', fg: '#FFFFFF', font: 'Inter' }); sg.position.set(0, 3.75, -3.0); scene.add(sg);
  const logo = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.3), new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false, map: WD.canvasTex('logo', 420, 420, (g) => { chickHead(g, 210, 235, 150, '#FFD21F', {}); }) })); logo.position.set(2.75, 1.75, -3.06); scene.add(logo);
  const reg = new THREE.Group(); reg.position.set(0.55, 1.1, -1.4); scene.add(reg); box(0.56, 0.2, 0.5, M({ color: '#2B3450' }), 0, 0.1, 0, reg); const top = box(0.5, 0.3, 0.12, M({ color: '#3D4A70' }), 0, 0.4, -0.12, reg); top.rotation.x = -0.3; box(0.4, 0.18, 0.02, new THREE.MeshBasicMaterial({ color: '#7CF0A8' }), 0, 0.42, -0.04, reg).rotation.x = -0.3;
  const dr = new THREE.Group(); reg.add(dr); box(0.5, 0.12, 0.44, M({ color: '#B9C2D0' }), 0, 0.08, 0.02, dr); for (let i = 0; i < 4; i++) box(0.09, 0.04, 0.3, M({ color: '#6CC46A' }), -0.17 + i * 0.115, 0.15, 0.04, dr);
  const bk = cyl(0.2, 0.15, 0.32, M({ map: WD.canvasTex('bk', 256, 64, (g) => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#FFFFFF' : '#E8243C'; g.fillRect(i * 16, 0, 16, 64); } }) }), -0.9, 1.26, -1.4, scene); for (let i = 0; i < 6; i++) { const n = new THREE.Mesh(new THREE.IcosahedronGeometry(0.085, 1), M({ color: '#D98A2B' })); n.position.set(-0.9 + Math.cos(i) * 0.1, 1.45 + (i % 2) * 0.04, -1.4 + Math.sin(i) * 0.1); n.castShadow = true; scene.add(n); }
  [-2.2, 2.2].forEach((x) => { cyl(0.03, 0.03, 1.1, steel, x, 3.8, -1.2, scene); const l = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.3, 24, 1, true), M({ color: '#E8243C', side: THREE.DoubleSide })); l.position.set(x, 3.2, -1.2); scene.add(l); });
  // flying cash
  const cash = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.2, 0.1), new THREE.MeshStandardMaterial({ color: '#7FD67A', side: THREE.DoubleSide, emissive: '#2E8A3A', emissiveIntensity: 0.25 }), 40); cash.frustumCulled = false; scene.add(cash);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  return { scene, sun, reg, cash, drawer(k) { dr.position.z = k * 0.34; }, fly(t) { for (let i = 0; i < 40; i++) { const u = ((t * 0.7 + i * 0.137) % 1), a = i * 2.4; e.set(t * 6 + i, t * 4 + i * 2, i); q.setFromEuler(e); m4.compose(V3(0.55 + Math.cos(a) * u * 1.3, 1.3 + Math.sin(u * 3.14) * (0.7 + (i % 5) * 0.2), -1.2 + Math.sin(a) * u * 0.9), q, V3(1, 1, 1)); cash.setMatrixAt(i, m4); } cash.instanceMatrix.needsUpdate = true; },
    night(on) { sun.key.color.set(on ? '#9FC0FF' : '#FFE2B0'); sun.key.intensity = on ? 1.5 : 2.4; if (hemi) hemi.intensity = on ? 0.75 : 1.5; menus.forEach((m) => m.material.color.set(on ? '#B8B8D8' : '#FFFFFF')); },
    reset() { this.night(false); this.drawer(0); cash.visible = false; } };
}

export function steps(E) {
  const scene = new THREE.Scene(); WD.sky(scene, {}); const sun = WD.sunlight(scene, E, { pos: [7, 11, 9], target: [0, 1, 0], box: 9 }); WD.clouds(scene, [[-26, 24, -70, 13], [22, 30, -80, 17], [2, 36, -90, 12]]);
  const stone = M({ color: '#FBE7C6', roughness: 0.8 }), stone2 = M({ color: '#F2D3A2' }), gold = M({ color: '#F5BE3A', metalness: 0.4, roughness: 0.4 });
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), M({ map: WD.T.grass('#6CC24A', [30, 30]) })); gr.rotation.x = -Math.PI / 2; gr.position.y = -0.02; gr.receiveShadow = true; scene.add(gr);
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(9, 14), M({ map: checker('#F6E2BE', '#EBC78E', [6, 9]) })); pl.rotation.x = -Math.PI / 2; pl.position.set(0, 0.005, 5); pl.receiveShadow = true; scene.add(pl);
  for (let i = 0; i < 6; i++) box(8.4 - i * 0.1, 0.18, 0.55, i % 2 ? stone : stone2, 0, 0.09 + i * 0.18, -0.5 - i * 0.5, scene); box(9, 1.08, 6, stone, 0, 0.54, -6.4, scene);
  [-3.1, -1.1, 1.1, 3.1].forEach((x) => { cyl(0.32, 0.38, 4.4, stone, x, 3.3, -4.3, scene, 28); box(0.95, 0.24, 0.95, stone2, x, 5.55, -4.3, scene); box(0.95, 0.2, 0.95, stone2, x, 1.16, -4.3, scene); });
  box(8.6, 4.8, 0.3, M({ map: WD.T.brick('#E08A5A', [3, 2]) }), 0, 3.4, -6, scene); box(1.7, 3.0, 0.2, wood('#8E4A20', [1, 1]), 0, 2.55, -5.8, scene); box(8.8, 0.7, 2.4, stone, 0, 6.0, -5, scene);
  const sh = new THREE.Shape(); sh.moveTo(-4.6, 0); sh.lineTo(4.6, 0); sh.lineTo(0, 1.9); sh.closePath(); const pd = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 2.4, bevelEnabled: false }), stone); pd.position.set(0, 6.35, -6.2); pd.castShadow = true; scene.add(pd);
  const sg = WD.signBoard('CITY COURT', { w: 3.6, h: 0.5, bg: '#7A2438', fg: '#FFE07A', font: 'Inter' }); sg.position.set(0, 6.0, -3.76); scene.add(sg);
  [[-6.4, -2, 1.5], [6.4, -2.5, 1.6], [-8, -9, 2], [8.5, -8, 2.1]].forEach(([x, z, s]) => { const t = WD.tree(s); t.position.set(x, 0, z); scene.add(t); });
  return { scene, sun, reset() {} };
}
