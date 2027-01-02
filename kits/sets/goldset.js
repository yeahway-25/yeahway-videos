// Gold-heist house (Jan 2, 2027). world(E): one scene, groups switched with .on(name, {night}):
//  'kitchen' (turquoise, counter, shelf, freezer .frz(k) door), 'den' (coral, safe spot, fish tank), 'bed' (violet, .mat(k) lifts the mattress),
//  'yard' (sunny garden with brick furnace .fire(t)), 'street' (night row of five houses), 'porch' (yellow front door).
//  safe3() steel safe with .open(k). 2D helpers that need a ctx: jar2, trophy2 (gold cup that melts from below), sack2, parcel2.
import * as THREE from 'three';
import * as WD from './core/world.js';
import { INK } from './core/toon.js';
export const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const M = (o) => WD.mat(o), cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const box = (w, h, d, m, x = 0, y = 0, z = 0, p) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; if (p) p.add(b); return b; };
const cyl = (a, b, h, m, x, y, z, p, s = 20) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(a, b, h, s), m); c.position.set(x, y, z); c.castShadow = c.receiveShadow = true; if (p) p.add(c); return c; };
export function safe3() {
  const g = new THREE.Group(), st = M({ color: '#3E4C7A', roughness: .35, metalness: .25 }), dk = M({ color: '#232B4A' }), yl = M({ color: '#FFD02E', roughness: .3 });
  box(1.0, 1.1, .08, dk, 0, .6, -.38, g); [-.46, .46].forEach((x) => box(.08, 1.1, .8, st, x, .6, 0, g)); [.09, 1.11].forEach((y) => box(1.0, .08, .8, st, 0, y, 0, g));
  const h = new THREE.Group(); h.position.set(-.5, .6, .4); g.add(h); box(1.0, 1.1, .1, st, .5, 0, .03, h); box(.8, .9, .04, M({ color: '#5468A8', roughness: .35 }), .5, 0, .09, h); const dial = cyl(.16, .16, .08, yl, .5, .08, .14, h, 28); dial.rotation.x = Math.PI / 2; box(.03, .12, .02, dk, .5, .14, .19, h); box(.3, .06, .06, yl, .5, -.22, .14, h);
  [[-.38, .03], [.38, .03]].forEach(([x, y]) => box(.12, .08, .5, dk, x, y, 0, g)); g.open = (k) => { h.rotation.y = -k * 2.1; return g; }; g.h = h; return g;
}
export function world(E) {
  const scene = new THREE.Scene(), G = {}, W = { scene };
  WD.sky(scene, { top: '#3C9BF2', horizon: '#D3EEFF', ground: '#8FD06A' }); WD.sunlight(scene, E, { col: '#FFF3DC', i: 2.5, pos: [3, 6, 9], target: [0, 1, 0], box: 6, sky: '#FFFFFF', ground: '#FFF6EA', hemi: 1.7, env: .45 }); WD.clouds(scene, [[-20, 26, -80, 12], [18, 34, -90, 15]]);
  const lights = []; scene.traverse((o) => { if (o.isLight) lights.push([o, o.intensity, o.color.clone()]); });
  const nsky = new THREE.Mesh(new THREE.SphereGeometry(70, 24, 16), new THREE.MeshBasicMaterial({ color: '#2B2F8F', side: THREE.BackSide, fog: false })); scene.add(nsky);
  const grp = (n) => { const g = new THREE.Group(); scene.add(g); G[n] = g; return g; };
  const stripes = (a, b, r) => M({ map: WD.canvasTex('w' + a, 256, 256, (g) => { g.fillStyle = a; g.fillRect(0, 0, 256, 256); g.fillStyle = b; for (let i = 0; i < 4; i++) g.fillRect(i * 64, 0, 28, 256); }, r) });
  const check = (a, b, r) => M({ roughness: .4, map: WD.canvasTex('c' + a, 256, 256, (g) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? a : b; g.fillRect(i * 64, j * 64, 64, 64); } }, r) });
  const white = M({ color: '#FFFFFF' });
  const room = (g, wall, floor) => { box(12, 5, .1, wall, 0, 2.5, -1.9, g); box(12, .1, 9, floor, 0, -.05, 2.4, g); box(12, .18, .05, white, 0, .09, -1.82, g); };
  const win = (g, x, y) => { box(1.3, 1.5, .06, white, x, y, -1.83, g); const p = box(1.1, 1.3, .03, new THREE.MeshBasicMaterial({ color: '#9ADFFF' }), x, y, -1.79, g); box(.06, 1.3, .05, white, x, y, -1.76, g); box(1.1, .06, .05, white, x, y, -1.76, g); (W.wins ||= []).push(p); };
  // kitchen
  { const g = grp('kitchen'); room(g, stripes('#21C7BE', '#3AD6CC', [5, 1]), check('#FFFFFF', '#FF8FB4', [4, 3])); const co = M({ color: '#FF6F4E' }), top = M({ color: '#FFF3DC', roughness: .3 });
    box(5.2, .85, .7, co, -.6, .43, -1.4, g); box(5.3, .09, .8, top, -.6, .9, -1.38, g); for (let i = 0; i < 5; i++) { box(.9, .66, .03, M({ color: '#FF8666' }), -2.7 + i * 1.03, .43, -1.03, g); box(.2, .04, .04, white, -2.7 + i * 1.03, .68, -1.0, g); }
    win(g, -1.9, 2.1); box(2.5, .09, .5, M({ color: '#B5652B' }), .5, 1.75, -1.6, g); [-.5, 1.5].forEach((x) => box(.07, .25, .35, M({ color: '#8A4A1E' }), x, 1.6, -1.65, g));
    const f = new THREE.Group(); f.position.set(2.75, 0, -1.3); g.add(f); const fm = M({ color: '#FFD94A', roughness: .25 }); box(1.1, 1.2, .1, fm, 0, .62, -.4, f); box(1.1, 1.15, .85, fm, 0, .6, 0, f); box(1.1, .06, .85, fm, 0, 2.15, 0, f); [-.52, .52].forEach((x) => box(.06, 1, .85, fm, x, 1.67, 0, f)); box(1, .95, .04, M({ color: '#DDF6FF', emissive: '#9FE8FF', emissiveIntensity: .6 }), 0, 1.66, -.38, f); const d = new THREE.Group(); d.position.set(-.55, 1.67, .44); f.add(d); box(1.1, .98, .08, fm, .55, 0, .02, d); box(.06, .5, .07, white, .95, 0, .1, d); W.frz = (k) => { d.rotation.y = -k * 2; }; }
  // den
  { const g = grp('den'); room(g, stripes('#FF7E5F', '#FF9276', [5, 1]), M({ map: WD.T.planks('#B9793F', [3, 3]), roughness: .5 })); win(g, -2.2, 2.1); const rug = cyl(1.7, 1.7, .03, M({ color: '#FFD94A' }), 0, .015, .4, g, 40); rug.scale.z = .7; box(1.5, .8, .6, M({ color: '#7A3FE4' }), 2.3, .4, -1.4, g); const wa = box(1.3, .75, .5, new THREE.MeshStandardMaterial({ color: '#35B8FF', emissive: '#1C8FE0', emissiveIntensity: .5, roughness: .1 }), 2.3, 1.2, -1.4, g); box(1.38, .06, .58, white, 2.3, .83, -1.4, g); box(.9, .7, .05, M({ color: '#FFD94A' }), .3, 2.5, -1.83, g); box(.76, .56, .05, M({ color: '#3AD6CC' }), .3, 2.5, -1.81, g); W.tank = wa; W.tankAt = V3(2.3, 1.2, -1.14); }
  // bedroom
  { const g = grp('bed'); room(g, stripes('#8B5CF0', '#9C72F7', [5, 1]), M({ map: WD.T.planks('#E3A15E', [3, 3]), roughness: .5 })); win(g, 1.6, 2.2); box(2.6, .35, 1.9, M({ color: '#B5652B' }), 0, .25, -.5, g); box(.14, 1.3, 1.9, M({ color: '#8A4A1E' }), -1.35, .65, -.5, g); const m = new THREE.Group(); m.position.set(-1.25, .43, -.5); g.add(m); box(2.5, .3, 1.85, white, 1.25, .15, 0, m); box(1.7, .32, 1.9, M({ color: '#FFD94A' }), 1.66, .17, 0, m); box(.5, .16, 1.1, M({ color: '#FF8FB4' }), .35, .38, 0, m); W.mat = (k) => { m.rotation.z = k * .55; }; }
  // yard
  { const g = grp('yard'); box(60, .2, 60, M({ map: WD.T.grass('#6FC24C', [14, 14]) }), 0, -.1, 0, g); for (let i = 0; i < 17; i++) box(.55, 1.3, .08, M({ color: i % 2 ? '#FFFFFF' : '#FFF0DC' }), -4.9 + i * .62, .65, -3, g); [[-4, -5], [3.8, -5.5], [.4, -7]].forEach(([x, z], i) => { cyl(.2, .25, 2, M({ color: '#8A4A1E' }), x, 1, z, g); const b = new THREE.Mesh(new THREE.IcosahedronGeometry(1.5, 2), M({ color: ['#3FAF4C', '#57C24A', '#2F9E5A'][i] })); b.position.set(x, 2.9, z); b.castShadow = true; g.add(b); });
    const br = M({ map: WD.T.brick('#D9694A', [2, 2]) }); box(1.5, .5, 1.1, br, 1.1, .25, -.9, g); [.47, 1.73].forEach((x) => box(.24, .9, 1.1, br, x, .9, -.9, g)); box(1.5, .3, 1.1, br, 1.1, 1.48, -.9, g); box(1.1, .9, .1, M({ color: '#5A1A10', emissive: '#FF5A10', emissiveIntensity: .8 }), 1.1, .9, -1.38, g); box(.5, .9, .5, br, 1.1, 2, -1.1, g); W.fireAt = V3(1.1, .55, -.35); }
  // street at night
  { const g = grp('street'); box(60, .2, 60, M({ color: '#3E8F5C' }), 0, -.1, 0, g); box(60, .04, 3, M({ color: '#4A4F86' }), 0, .03, 2.2, g); box(60, .1, .9, M({ color: '#C9C3E6' }), 0, .05, .1, g); ['#FF7E5F', '#FFD94A', '#21C7BE', '#FF8FB4', '#8B5CF0'].forEach((c, i) => { const x = (i - 2) * 2.7; box(2.1, 2.1, 2, M({ color: c }), x, 1.05, -1.8, g); const r = new THREE.Mesh(new THREE.ConeGeometry(1.75, 1.2, 4), M({ color: ['#3D5BD9', '#E8152F', '#7A3FE4', '#2F9E5A', '#FF8A1C'][i] })); r.position.set(x, 2.7, -1.8); r.rotation.y = Math.PI / 4; r.castShadow = true; g.add(r); box(.5, 1, .06, white, x - .45, .5, -.78, g); box(.6, .6, .06, new THREE.MeshBasicMaterial({ color: '#FFE88A' }), x + .45, 1.2, -.78, g); }); const mo = new THREE.Mesh(new THREE.SphereGeometry(1.7, 24, 16), new THREE.MeshBasicMaterial({ color: '#FFF6C9', fog: false })); mo.position.set(3.2, 10, -20); g.add(mo); }
  // porch
  { const g = grp('porch'); box(12, 5, .1, M({ map: WD.T.siding ? WD.T.siding('#FFD94A', [3, 3]) : null, color: '#FFE27A' }), 0, 2.5, -1.2, g); box(12, .1, 9, M({ map: WD.T.planks('#C98A52', [3, 3]) }), 0, -.05, 3, g); box(1.4, 2.6, .08, white, 0, 1.3, -1.13, g); box(1.16, 2.45, .08, M({ color: '#E8152F', roughness: .3 }), 0, 1.22, -1.09, g); cyl(.05, .05, .1, M({ color: '#FFD02E' }), .42, 1.15, -1.0, g).rotation.x = Math.PI / 2; box(1.5, .04, .8, M({ color: '#2F9E5A' }), 0, .02, -.4, g); [-1.6, 1.6].forEach((x) => { cyl(.28, .2, .45, M({ color: '#3D5BD9' }), x, .22, -.7, g); for (let i = 0; i < 7; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.17, 12, 10), M({ color: i % 2 ? '#FF4F8B' : '#3FAF4C' })); b.position.set(x + Math.cos(i * 2.4) * .2, .6 + rnd(i) * .3, -.7 + Math.sin(i * 2.4) * .15); g.add(b); } }); }
  W.S = safe3(); scene.add(W.S); W.sun = lights;
  W.on = (n, o = {}) => { Object.entries(G).forEach(([k, g]) => { g.visible = k === n; }); nsky.visible = W.night = !!o.night; const k = o.night ? .8 : 1, c = new THREE.Color('#8FA0FF'); lights.forEach(([l, i, q]) => { l.intensity = i * k; l.color.copy(q); if (o.night) l.color.lerp(c, .55); }); W.wins.forEach((p) => p.material.color.set(o.night ? '#3A3FB8' : '#9ADFFF')); W.S.visible = false; W.S.position.set(0, 0, 0); W.S.rotation.set(0, 0, 0); W.S.scale.setScalar(1); W.S.open(0); W.frz(0); W.mat(0); return W; };
  return W;
}
// ---------- 2D hero props (canvas ctx g, centre-bottom x,y) ----------
const gold = (g, x0, x1, pl) => { const q = g.createLinearGradient(x0, 0, x1, 0); (pl ? ['#FFE873', '#FFF6B8', '#F2CF3A', '#E5B91F'] : ['#FFD21F', '#FFF3A0', '#FFC400', '#E08A00']).forEach((c, i) => q.addColorStop([0, .28, .55, 1][i], c)); return q; };
/** gold cup, 300 wide x 420 tall at s=1, base at y=0 going up. m 0..1 = eaten from below */
export function trophy2(g, x, y, s, { m = 0, t = 0, rot = 0, plastic = 0, sh = 1, bend = 0 } = {}) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); if (bend) g.transform(1, 0, bend, 1, 0, 0);
  if (m > 0) { const Y = -m * 420; g.beginPath(); g.moveTo(-400, -700); g.lineTo(400, -700); for (let i = 0; i <= 24; i++) { const a = 400 - i * 800 / 24; g.lineTo(a, Y + Math.sin(i * 1.9 + t * 5) * 16 + Math.sin(i * .8 - t * 3) * 12); } g.closePath(); g.clip(); }
  g.lineJoin = g.lineCap = 'round'; const st = (w = 12) => { g.strokeStyle = INK; g.lineWidth = w; g.stroke(); };
  [-1, 1].forEach((k) => { for (const [c, w] of [[INK, 50], ['#FFC400', 27]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(k * 110, -365); g.bezierCurveTo(k * 215, -385, k * 215, -215, k * 80, -215); g.stroke(); } });
  g.fillStyle = gold(g, -120, 120, plastic); g.beginPath(); g.roundRect(-100, -60, 200, 60, 10); g.fill(); st(); g.beginPath(); g.moveTo(-28, -170); g.quadraticCurveTo(-20, -90, -62, -58); g.lineTo(62, -58); g.quadraticCurveTo(20, -90, 28, -170); g.closePath(); g.fill(); st();
  g.beginPath(); g.moveTo(-130, -410); g.bezierCurveTo(-128, -250, -80, -165, 0, -160); g.bezierCurveTo(80, -165, 128, -250, 130, -410); g.closePath(); g.fill(); st(); g.beginPath(); g.roundRect(-146, -436, 292, 42, 20); g.fill(); st();
  g.fillStyle = '#FFFFFF'; g.globalAlpha = .75; g.beginPath(); g.ellipse(-82, -320, 13, 56, .12, 0, 7); g.fill(); g.globalAlpha = 1;
  g.fillStyle = '#E8152F'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 25 : 58; g.lineTo(6 + Math.cos(a) * r, -300 + Math.sin(a) * r); } g.closePath(); g.fill(); st(8);
  g.restore();
}
/** big glass jar, 460 x 560 at s=1, bottom at y. lv = liquid level 0..1, inside(g) draws things in the liquid */
export function jar2(g, x, y, s, t, { lv = .78, col = '#FF8A1C', hi = '#FFC04A', bub = 1, lid = 0, label = '', clear = 0, inside, back } = {}) {
  g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = g.lineCap = 'round'; const P = (o = 0) => { g.beginPath(); g.moveTo(-170 + o, -560 + o); g.lineTo(-170 + o, -520); g.bezierCurveTo(-240 + o, -490, -232 + o, -440, -232 + o, -400); g.lineTo(-232 + o, -50); g.quadraticCurveTo(-232 + o, -o, -180, -o); g.lineTo(180, -o); g.quadraticCurveTo(232 - o, -o, 232 - o, -50); g.lineTo(232 - o, -400); g.bezierCurveTo(232 - o, -440, 240 - o, -490, 170 - o, -520); g.lineTo(170 - o, -560 + o); g.closePath(); };
  P(); g.fillStyle = 'rgba(225,250,255,.5)'; g.fill(); if (back) back(g);
  g.save(); P(14); g.clip(); const Y = -14 - lv * 490; const q = g.createLinearGradient(0, Y, 0, 0); q.addColorStop(0, hi); q.addColorStop(.25, col); q.addColorStop(1, col); g.fillStyle = q; g.globalAlpha = clear ? .55 : .93; g.beginPath(); g.moveTo(-260, 10); for (let i = 0; i <= 20; i++) g.lineTo(-260 + i * 26, Y + Math.sin(i * .9 + t * 7) * 7 * (bub ? 1 : .3)); g.lineTo(260, 10); g.closePath(); g.fill(); g.globalAlpha = 1; if (inside) inside(g, Y);
  if (bub) for (let i = 0; i < 20; i++) { const u = (t * (.7 + rnd(i) * .9) + rnd(i * 3)) % 1, r = (7 + rnd(i * 5) * 17) * bub; g.fillStyle = 'rgba(255,240,190,.85)'; g.strokeStyle = 'rgba(150,60,0,.55)'; g.lineWidth = 4; g.beginPath(); g.arc((rnd(i * 7) - .5) * 400 + Math.sin(t * 6 + i) * 8, -20 - u * (lv * 490 - 10), r, 0, 7); g.fill(); g.stroke(); }
  g.restore(); P(); g.strokeStyle = INK; g.lineWidth = 14; g.stroke(); g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 20; g.beginPath(); g.moveTo(-196, -400); g.lineTo(-196, -180); g.moveTo(-196, -130); g.lineTo(-196, -112); g.stroke();
  if (lid) { g.fillStyle = lid; g.strokeStyle = INK; g.lineWidth = 14; g.beginPath(); g.roundRect(-196, -616, 392, 74, 18); g.fill(); g.stroke(); } else { g.fillStyle = '#EAFBFF'; g.lineWidth = 12; g.strokeStyle = INK; g.beginPath(); g.roundRect(-188, -582, 376, 34, 16); g.fill(); g.stroke(); }
  if (label) { g.fillStyle = '#FFFFFF'; g.strokeStyle = INK; g.lineWidth = 11; g.beginPath(); g.roundRect(-170, -290, 340, 130, 16); g.fill(); g.stroke(); g.fillStyle = INK; let f = 92; g.font = `900 ${f}px Inter`; while (g.measureText(label).width > 300) { f -= 2; g.font = `900 ${f}px Inter`; } g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(label, 0, -222); } g.restore();
}
