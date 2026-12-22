// Sets for "The Real Reason Paper Cups Exist" (Tall Tale 3D):
// STATION = sunny 1908 train platform (planks, brick depot, steam train, big BLUE water barrel with ONE tin cup on a chain, penny-cup machine),
// SCHOOL = 1908 classroom (blue walls, chalkboard, desks, RED water bucket + dipper, professor's desk + microscope),
// OFFICE = Jay's modern office (mustard walls, water cooler with paper cups, desks, plants).
import * as THREE from 'three';
import * as WD from './core/world.js';
import { train, rails, poster } from './core/props.js';
export const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const M = (o) => WD.mat(o);
const box = (w, h, d, m, x = 0, y = 0, z = 0, parent) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; if (parent) parent.add(b); return b; };
const cyl = (r1, r2, h, m, x, y, z, parent, seg = 24) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m); c.position.set(x, y, z); c.castShadow = c.receiveShadow = true; if (parent) parent.add(c); return c; };
const label = (text, w, h, bg, fg, size = 0.6) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ roughness: 0.6, map: WD.canvasTex('lab' + text + bg + fg, Math.round(w * 400), Math.round(h * 400), (g, cw, ch) => { g.fillStyle = bg; g.fillRect(0, 0, cw, ch); g.strokeStyle = fg; g.lineWidth = 10; g.strokeRect(12, 12, cw - 24, ch - 24); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; const ls = text.split('|'); let fs = ch * size / ls.length; g.font = `900 ${fs}px Inter`; while (Math.max(...ls.map((l) => g.measureText(l).width)) > cw * 0.86) { fs -= 2; g.font = `900 ${fs}px Inter`; } ls.forEach((l, i) => g.fillText(l, cw / 2, ch * (i + 0.5) / ls.length + 4)); }) }));

/** the tin cup (origin = bottom centre), shiny steel with a handle; scale ~1 = 0.16 m tall */
export function tinCup(s = 1) {
  const g = new THREE.Group(), steel = M({ color: '#DCE4EE', metalness: 0.85, roughness: 0.18 });
  const c = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.062, 0.16, 32, 1, true), new THREE.MeshStandardMaterial({ color: '#DCE4EE', metalness: 0.85, roughness: 0.18, side: THREE.DoubleSide })); c.position.y = 0.08; c.castShadow = true; g.add(c);
  cyl(0.062, 0.062, 0.01, steel, 0, 0.005, 0, g, 24); const rim = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.007, 8, 32), steel); rim.rotation.x = Math.PI / 2; rim.position.y = 0.16; g.add(rim);
  const h = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.01, 8, 20, Math.PI), steel); h.position.set(0.075, 0.09, 0); h.rotation.z = -Math.PI / 2; g.add(h);
  const dent = new THREE.Mesh(new THREE.CircleGeometry(0.02, 12), M({ color: '#9AA6B4', metalness: 0.6, roughness: 0.4 })); dent.position.set(-0.03, 0.1, 0.07); dent.rotation.y = -0.4; g.add(dent);
  g.scale.setScalar(s); return g;
}
/** a chain from point a to b (world), returns group with .set(a,b,sag) */
function chain(n = 22) {
  const g = new THREE.Group(), m = M({ color: '#E8243C', metalness: 0.4, roughness: 0.35 }), links = [];
  for (let i = 0; i < n; i++) { const l = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.007, 6, 12), m); l.castShadow = true; g.add(l); links.push(l); }
  g.set = (a, b, sag = 0.2) => links.forEach((l, i) => { const k = (i + 0.5) / n; l.position.set(a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k - Math.sin(k * Math.PI) * sag, a.z + (b.z - a.z) * k); l.rotation.set(0, i % 2 ? Math.PI / 2 : 0, Math.atan2(b.y - a.y, b.x - a.x) + Math.PI / 2); });
  return g;
}
/** a white paper cup (origin = bottom), blue band; text on band */
export function paperCup(s = 1, text = '') {
  const g = new THREE.Group();
  const t = WD.canvasTex('pcup' + text, 512, 256, (c, w, h) => { c.fillStyle = '#FFFFFF'; c.fillRect(0, 0, w, h); c.fillStyle = '#2466D8'; c.fillRect(0, h * 0.35, w, h * 0.34); c.fillStyle = '#E8243C'; c.fillRect(0, h * 0.3, w, h * 0.05); c.fillRect(0, h * 0.69, w, h * 0.05); if (text) { c.fillStyle = '#FFFFFF'; c.font = '900 64px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, w * 0.25, h * 0.52); c.fillText(text, w * 0.75, h * 0.52); } });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.052, 0.17, 32, 1, true), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6, side: THREE.DoubleSide })); body.position.y = 0.085; body.castShadow = true; g.add(body);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.006, 6, 32), M({ color: '#FFFFFF' })); rim.rotation.x = Math.PI / 2; rim.position.y = 0.17; g.add(rim);
  cyl(0.052, 0.052, 0.006, M({ color: '#F4F4F4' }), 0, 0.003, 0, g, 24);
  const water = new THREE.Mesh(new THREE.CircleGeometry(0.07, 24), M({ color: '#6CC6FF', emissive: '#2A8AD8', emissiveIntensity: 0.3, roughness: 0.1 })); water.rotation.x = -Math.PI / 2; water.position.y = 0.15; g.add(water); g.water = water;
  g.scale.setScalar(s); return g;
}

// ── 1 · STATION, 1908 ──
export function station(E) {
  const scene = new THREE.Scene(); WD.sky(scene, { top: '#2F86E8', horizon: '#BFE8FF' });
  const sun = WD.sunlight(scene, E, { pos: [5, 9, 7], target: [0, 0.8, -1.5], box: 6, i: 2.7, hemi: 1.15, env: 0.3 });
  WD.clouds(scene, [[-30, 26, -90, 22], [25, 32, -100, 26], [70, 22, -95, 18]]); WD.hills(scene, { z: -80 });
  // platform
  const pl = box(30, 0.4, 7, M({ map: WD.T.planks('#C98A4E', [10, 3]) }), 0, -0.2, -0.5, scene); pl.material.map.rotation = Math.PI / 2;
  box(30, 0.1, 0.25, M({ color: '#FFD23E' }), 0, 0.01, 2.9, scene);
  // depot wall behind (back = -z), with windows + sign
  const dep = new THREE.Group(); dep.position.z = -4.2; scene.add(dep);
  box(16, 4.4, 0.4, M({ map: WD.T.brick('#C9503A', [6, 2]) }), 0, 2.2, 0, dep); box(16.4, 0.4, 0.9, M({ color: '#2E5A44' }), 0, 4.5, 0.2, dep);
  [-5.5, -3, 3, 5.5].forEach((x) => { box(1.3, 1.8, 0.1, M({ color: '#9FD8FF', emissive: '#4AA8E0', emissiveIntensity: 0.15, roughness: 0.1 }), x, 2.1, 0.22, dep); box(1.5, 0.14, 0.2, M({ color: '#2E5A44' }), x, 3.06, 0.25, dep); box(1.5, 0.14, 0.2, M({ color: '#2E5A44' }), x, 1.14, 0.25, dep); });
  const sb = WD.signBoard('UNION DEPOT', { w: 4.2, h: 0.7, bg: '#2E5A44', fg: '#F2D37A' }); sb.position.set(0, 3.6, 0.25); dep.add(sb);
  const clock = cyl(0.36, 0.36, 0.08, M({ color: '#FFF6DE' }), -1.6, 3.6, 0.3, dep, 32); clock.rotation.x = Math.PI / 2; const hand = box(0.03, 0.28, 0.02, M({ color: '#1F1C33' }), -1.6, 3.7, 0.36, dep);
  // benches + luggage
  [[-4.4, -3.6], [4.6, -3.6]].forEach(([x, z]) => { const b = new THREE.Group(); b.position.set(x, 0, z); scene.add(b); box(1.8, 0.08, 0.45, M({ map: WD.T.planks('#8E4A18', [1, 0.3]) }), 0, 0.46, 0, b); box(1.8, 0.45, 0.06, M({ map: WD.T.planks('#8E4A18', [1, 0.3]) }), 0, 0.8, -0.2, b); [-0.8, 0.8].forEach((xx) => box(0.08, 0.46, 0.4, M({ color: '#2A2638' }), xx, 0.23, 0, b)); });
  [['#E8243C', -3.2, -2.9], ['#2FA34E', -2.75, -3.0], ['#8C4FC9', 3.4, -3.1]].forEach(([c, x, z], i) => { box(0.6, 0.4, 0.3, M({ color: c, roughness: 0.5 }), x, 0.2 + (i === 1 ? 0.4 : 0), z, scene); });
  // train on the track in front (+z), low so it sits behind people in reverse shots... put it BEHIND: track at z = -7 is hidden by depot; so track runs at z = +5.5 (camera-side) only for wide shots. Instead, a train behind a low wall on the right side:
  const tr = train(); tr.position.set(9, -0.25, -1.0); tr.rotation.y = Math.PI / 2; scene.add(tr); const rl = rails(30); rl.position.set(9, -0.3, -1.0); rl.rotation.y = Math.PI / 2; scene.add(rl);
  // THE WATER BARREL: big blue barrel on a stand, spigot, sign, ONE tin cup on a red chain
  const wb = new THREE.Group(); wb.position.set(0, 0, -2.2); scene.add(wb);
  const stand = M({ map: WD.T.planks('#7A3E24', [0.5, 0.5]) }); [[-0.42, -0.3], [0.42, -0.3], [-0.42, 0.3], [0.42, 0.3]].forEach(([x, z]) => box(0.1, 0.8, 0.1, stand, x, 0.4, z, wb)); box(1.0, 0.08, 0.8, stand, 0, 0.82, 0, wb);
  const bar = cyl(0.46, 0.46, 1.0, M({ map: WD.T.planks('#1F7FE0', [3, 1]), roughness: 0.5 }), 0, 1.36, 0, wb, 32); bar.material.map.rotation = Math.PI / 2;
  [0.95, 1.36, 1.77].forEach((y) => cyl(0.475, 0.475, 0.06, M({ color: '#FFD23E', metalness: 0.5, roughness: 0.3 }), 0, y, 0, wb, 32));
  cyl(0.47, 0.47, 0.04, M({ color: '#7A3E24' }), 0, 1.87, 0, wb, 32);
  const sp = cyl(0.03, 0.03, 0.2, M({ color: '#C9A13B', metalness: 0.7, roughness: 0.3 }), 0, 1.0, 0.52, wb, 10); sp.rotation.x = Math.PI / 2; cyl(0.035, 0.035, 0.08, M({ color: '#C9A13B', metalness: 0.7 }), 0, 0.96, 0.6, wb, 10);
  const fw = label('FREE|WATER', 0.7, 0.42, '#FFFFFF', '#E8243C', 0.8); fw.position.set(0, 1.46, 0.47); wb.add(fw);
  const sign2 = label('ONE CUP|PLEASE SHARE', 1.2, 0.5, '#FFE14A', '#1F1C33', 0.7); sign2.position.set(0, 2.35, 0.0); wb.add(sign2); [-0.5, 0.5].forEach((x) => box(0.05, 0.55, 0.05, stand, x, 2.05, -0.02, wb));
  const stream = cyl(0.012, 0.012, 0.3, new THREE.MeshStandardMaterial({ color: '#8FD8FF', emissive: '#3AA0F0', emissiveIntensity: 0.4, transparent: true, opacity: 0.85 }), 0, 0.78, 0.62, wb, 8);
  const cup = tinCup(1.15); scene.add(cup); const ch = chain(26); scene.add(ch); const anchor = V3(0.3, 1.0, -1.72);
  // penny-cup vending machine (white porcelain, red top)
  const vend = new THREE.Group(); vend.position.set(-2.1, 0, -2.6); scene.add(vend);
  box(0.8, 1.5, 0.6, M({ color: '#FFFFFF', roughness: 0.25 }), 0, 0.75, 0, vend); box(0.86, 0.18, 0.66, M({ color: '#E8243C', roughness: 0.3 }), 0, 1.58, 0, vend);
  const vjug = cyl(0.26, 0.26, 0.55, M({ color: '#6CC6FF', emissive: '#2A8AD8', emissiveIntensity: 0.25, transparent: true, opacity: 0.8, roughness: 0.05 }), 0, 1.95, 0, vend, 32);
  const vl = label('COLD WATER|1¢ A CUP', 0.66, 0.5, '#2466D8', '#FFFFFF', 0.72); vl.position.set(0, 1.1, 0.31); vend.add(vl);
  const slot = box(0.2, 0.05, 0.04, M({ color: '#C9A13B', metalness: 0.7 }), 0.22, 1.42, 0.31, vend);
  const tube = cyl(0.085, 0.085, 0.5, M({ color: '#E8F4FF', transparent: true, opacity: 0.5, roughness: 0.05 }), -0.48, 1.0, 0.1, vend, 16);
  const vcups = []; for (let i = 0; i < 6; i++) { const c = paperCup(0.95); c.rotation.x = Math.PI; c.position.set(-0.48, 1.25 - i * 0.05, 0.1); vend.add(c); vcups.push(c); }
  const vcup = paperCup(1.0); vcup.position.set(0, 0.52, 0.32); vend.add(vcup); box(0.36, 0.04, 0.2, M({ color: '#C9A13B', metalness: 0.6 }), 0, 0.5, 0.36, vend);
  // ban poster on the depot wall
  const ban = poster(['BANNED', '!THE COMMON CUP', 'KANSAS · 1909', 'BOARD OF HEALTH'], { w: 1.2, h: 1.5, bg: '#FFF6DE', accent: '#E8243C' }); ban.position.set(1.6, 2.1, -3.95); scene.add(ban);
  const bin = new THREE.Group(); cyl(0.25, 0.21, 0.6, M({ color: '#2FA34E', roughness: 0.5 }), 0, 0.3, 0, bin, 20); bin.position.set(1.3, 0, -2.4); scene.add(bin);
  return { scene, sun, wb, cup, ch, anchor, vend, vcup, vcups, slot, ban, bin, tr, stream, hand, bar,
    reset() { cup.visible = ch.visible = true; cup.position.set(0.3, 1.0, -1.72); cup.rotation.set(0, 0, 0); cup.scale.setScalar(1.15); ch.set(anchor, V3(0.3, 1.0, -1.72), 0.1); ban.visible = false; stream.visible = false; vcup.visible = false; vend.visible = true; tr.update(0, 0); },
    /** put the cup at p (world) with the chain from the barrel */
    cupAt(p, rot = [0, 0, 0], sag = 0.15) { cup.position.copy(p); cup.rotation.set(...rot); ch.set(anchor, V3(p.x, p.y + 0.09, p.z), sag); },
  };
}

// ── 2 · SCHOOL, 1908 ──
export function school(E) {
  const R = WD.interior(E, { w: 7, depth: 6, h: 3.8, wall: '#2F8FD8', motif: '#3FA0E8', floor: '#B8743E', ceiling: '#F2E6CF', signText: null, counterOn: false, picture: false, litter: false, bulbs: false });
  const scene = R.scene; scene.background = new THREE.Color('#BFE4F7');
  // chalkboard on the left wall
  const cb = new THREE.Group(); cb.position.set(-3.35, 1.9, -3.0); cb.rotation.y = Math.PI / 2; scene.add(cb);
  box(3.2, 1.5, 0.06, M({ color: '#7A3E24' }), 0, 0, 0, cb); const bd = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 1.3), M({ roughness: 0.9, map: WD.canvasTex('chalk', 900, 390, (g, w, h) => { g.fillStyle = '#2E5A44'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,0.85)'; g.font = '700 70px Caladea, Georgia'; g.fillText('2 + 2 = 4', 60, 120); g.fillText('C - A - T', 60, 230); g.font = '700 54px Caladea, Georgia'; g.fillText('Sept. 1908', 560, 330); }) })); bd.position.z = 0.04; cb.add(bd);
  // desks (rows)
  const wood = M({ map: WD.T.planks('#8E4A18', [0.5, 0.5]) }), iron = M({ color: '#2A2638', metalness: 0.4, roughness: 0.5 });
  [[-1.6, -1.2], [0, -1.2], [1.6, -1.2], [-1.6, 0.2], [1.6, 0.2]].forEach(([x, z]) => { const d = new THREE.Group(); d.position.set(x, 0, z); scene.add(d); box(0.9, 0.06, 0.5, wood, 0, 0.72, 0, d); [-0.38, 0.38].forEach((xx) => box(0.06, 0.72, 0.4, iron, xx, 0.36, 0, d)); box(0.85, 0.05, 0.35, wood, 0, 0.42, 0.45, d); });
  // red bucket on a stool + dipper
  const bk = new THREE.Group(); bk.position.set(1.4, 0, -3.6); scene.add(bk);
  box(0.6, 0.6, 0.6, wood, 0, 0.3, 0, bk); const bu = cyl(0.26, 0.21, 0.42, M({ color: '#E8243C', roughness: 0.45 }), 0, 0.81, 0, bk, 28); [0.66, 0.96].forEach((y) => cyl(0.265, 0.265, 0.03, M({ color: '#FFD23E', metalness: 0.5 }), 0, y, 0, bk, 28));
  const wat = new THREE.Mesh(new THREE.CircleGeometry(0.24, 24), M({ color: '#6CC6FF', emissive: '#2A8AD8', emissiveIntensity: 0.3, roughness: 0.05 })); wat.rotation.x = -Math.PI / 2; wat.position.y = 0.98; bk.add(wat);
  const dip = new THREE.Group(); const dm = M({ color: '#DCE4EE', metalness: 0.85, roughness: 0.2 }); const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.07, 20, 10, 0, 6.3, Math.PI / 2, Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#DCE4EE', metalness: 0.85, roughness: 0.2, side: THREE.DoubleSide })); bowl.position.y = 0.0; dip.add(bowl); const hd = box(0.02, 0.02, 0.38, dm, 0, 0.0, -0.22, dip); dip.position.set(0.1, 1.02, -0.05); dip.rotation.x = -0.5; bk.add(dip);
  const bs = label('DRINKING WATER|ONE DIPPER', 0.9, 0.36, '#FFE14A', '#1F1C33', 0.7); bs.position.set(0, 1.6, -0.28); bk.add(bs);
  // professor desk + microscope + books (right side, front)
  const pd = new THREE.Group(); pd.position.set(-1.9, 0, -3.5); scene.add(pd); box(1.5, 0.08, 0.75, wood, 0, 0.82, 0, pd); [[-0.65, -0.3], [0.65, -0.3], [-0.65, 0.3], [0.65, 0.3]].forEach(([x, z]) => box(0.07, 0.82, 0.07, wood, x, 0.41, z, pd));
  const mic = new THREE.Group(); mic.position.set(0.3, 0.86, 0.05); pd.add(mic); const brass = M({ color: '#D9A52B', metalness: 0.75, roughness: 0.25 }); box(0.22, 0.04, 0.26, M({ color: '#2A2638' }), 0, 0.02, 0, mic); cyl(0.025, 0.025, 0.3, brass, 0, 0.17, -0.08, mic, 10); const tb = cyl(0.04, 0.04, 0.26, brass, 0, 0.32, 0.0, mic, 14); tb.rotation.x = 0.4; box(0.16, 0.02, 0.14, M({ color: '#2A2638' }), 0, 0.14, 0.03, mic);
  [['#E8243C', -0.5], ['#2FA34E', -0.38], ['#2466D8', -0.26]].forEach(([c, x]) => box(0.1, 0.32, 0.24, M({ color: c }), x, 1.02, -0.15, pd));
  // flag-ish pennant + clock
  const ck = cyl(0.25, 0.25, 0.06, M({ color: '#FFF6DE' }), 0, 2.9, -5.88, scene, 28); ck.rotation.x = Math.PI / 2;
  R.sun.key.target.position.set(0, 0.5, -2.5);
  return { scene, bk, dip, mic, pd, reset() { dip.visible = true; } };
}

// ── 3 · OFFICE, today ──
export function office(E) {
  const R = WD.interior(E, { w: 7, depth: 6, h: 3.4, wall: '#F7B733', motif: '#F9C552', floor: '#7E8C9A', ceiling: '#FFFFFF', signText: null, counterOn: false, picture: false, litter: false, bulbs: false });
  const scene = R.scene; scene.background = new THREE.Color('#BFE4F7');
  // water cooler
  const wc = new THREE.Group(); wc.position.set(0.2, 0, -3.4); scene.add(wc);
  box(0.5, 1.05, 0.5, M({ color: '#F4F6F8', roughness: 0.3 }), 0, 0.525, 0, wc); box(0.52, 0.06, 0.52, M({ color: '#C9D2DC', metalness: 0.4 }), 0, 1.08, 0, wc);
  const jug = cyl(0.24, 0.24, 0.62, M({ color: '#3AA8FF', emissive: '#1E78D0', emissiveIntensity: 0.3, transparent: true, opacity: 0.75, roughness: 0.03 }), 0, 1.43, 0, wc, 32); cyl(0.1, 0.24, 0.12, jug.material, 0, 1.15, 0, wc, 32);
  const tapB = box(0.06, 0.08, 0.08, M({ color: '#2466D8' }), -0.1, 0.85, 0.27, wc), tapR = box(0.06, 0.08, 0.08, M({ color: '#E8243C' }), 0.1, 0.85, 0.27, wc);
  const tube = cyl(0.085, 0.085, 0.6, M({ color: '#E8F4FF', transparent: true, opacity: 0.45, roughness: 0.05 }), 0.36, 0.85, 0.05, wc, 16);
  for (let i = 0; i < 7; i++) { const c = paperCup(0.95); c.rotation.x = Math.PI; c.position.set(0.36, 1.12 - i * 0.05, 0.05); wc.add(c); }
  const bubs = []; for (let i = 0; i < 8; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), M({ color: '#FFFFFF', transparent: true, opacity: 0.8, emissive: '#BFE8FF', emissiveIntensity: 0.4 })); wc.add(b); bubs.push(b); }
  // desks with monitors + plant
  [[-2.2, -2.6], [2.3, -2.6]].forEach(([x, z]) => { const d = new THREE.Group(); d.position.set(x, 0, z); scene.add(d); box(1.6, 0.05, 0.8, M({ color: '#FFFFFF', roughness: 0.4 }), 0, 0.75, 0, d); [-0.72, 0.72].forEach((xx) => box(0.05, 0.75, 0.7, M({ color: '#2A2638' }), xx, 0.375, 0, d)); box(0.7, 0.42, 0.04, M({ color: '#1F1C33' }), 0, 1.05, -0.2, d); box(0.64, 0.36, 0.01, M({ color: '#5BB8F0', emissive: '#2A8AD8', emissiveIntensity: 0.5 }), 0, 1.05, -0.177, d); box(0.06, 0.2, 0.06, M({ color: '#2A2638' }), 0, 0.85, -0.2, d); });
  const pot = new THREE.Group(); pot.position.set(-1.0, 0, -3.6); scene.add(pot); cyl(0.2, 0.16, 0.4, M({ color: '#E8243C' }), 0, 0.2, 0, pot); const tr = WD.tree(0.35, '#3FB86A'); tr.position.y = 0.3; pot.add(tr);
  const poster2 = label('STAY|HYDRATED!', 0.9, 0.7, '#2466D8', '#FFFFFF', 0.7); poster2.position.set(1.4, 1.9, -5.88); scene.add(poster2);
  R.sun.key.target.position.set(0, 0.5, -2.5);
  return { scene, wc, jug, bubs, bubble(t, k = 1) { bubs.forEach((b, i) => { const ph = (t * 0.8 + i / 8) % 1; b.visible = k > 0; b.position.set(Math.sin(i * 2.1) * 0.12, 1.15 + ph * 0.6, Math.cos(i * 1.7) * 0.12); b.scale.setScalar(0.5 + ph); }); }, reset() { jug.visible = true; bubs.forEach((b) => (b.visible = false)); } };
}
