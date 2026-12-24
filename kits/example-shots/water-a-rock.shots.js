// WHY DOES SHE WATER A ROCK EVERY DAY? - sets: A (day), N (night) of rockset.js + 2D "inside the rock" macro
import * as THREE from 'three';
import { ctx, clamp, lerp, eo, eio, eob } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import { Toon, PROPS, INK } from './core/toon.js';
import { drive, topY, V3, rnd } from './rockset.js';
const Hz = [-0.72, -0.36, 0, 0.36, 0.72];
const mix = (a, b, k) => a.clone().lerp(b, k), blink = (t, off = 0) => (((t + off) % 3.3) < 0.12 ? 1 : 0);
const hold = (f) => (g, x, y) => { g.save(); g.translate(x, y); g.strokeStyle = INK; g.lineWidth = 7; g.lineJoin = g.lineCap = 'round'; f(g); g.restore(); };
/** 2D kidney bean with a face. mood: 'happy' | 'sip' | 'push' | 'smug' */
const bean2 = (g, r, o = {}) => { const { mood = 'happy', t = 0, flex = false, lw = 0.1, a = 0 } = o; g.save(); g.rotate(a); g.strokeStyle = INK; g.lineWidth = r * lw; g.lineJoin = g.lineCap = 'round';
  if (flex) [-1, 1].forEach((s) => { g.lineWidth = r * 0.34; g.strokeStyle = INK; const k = 0.06 * Math.sin(t * 14); const p = () => { g.beginPath(); g.moveTo(s * r * 1.15, r * 0.1); g.quadraticCurveTo(s * r * 1.75, r * 0.35, s * r * 1.85, -r * (0.1 + k)); g.quadraticCurveTo(s * r * 1.9, -r * 0.5, s * r * 1.5, -r * (0.62 + k)); g.stroke(); }; p(); g.lineWidth = r * 0.2; g.strokeStyle = '#E8283C'; p(); g.fillStyle = '#E8283C'; g.strokeStyle = INK; g.lineWidth = r * 0.08; g.beginPath(); g.ellipse(s * r * 1.72, -r * 0.02, r * 0.26, r * 0.2, s * 0.5, 0, 7); g.fill(); g.stroke(); });
  g.lineWidth = r * lw; const p = new Path2D(); p.moveTo(-r * 1.3, r * 0.1); p.bezierCurveTo(-r * 1.4, -r * 1.05, -r * 0.4, -r * 0.95, 0, -r * 0.86); p.bezierCurveTo(r * 0.4, -r * 0.95, r * 1.4, -r * 1.05, r * 1.3, r * 0.1); p.bezierCurveTo(r * 1.2, r * 1.0, r * 0.45, r * 0.95, 0, r * 0.68); p.bezierCurveTo(-r * 0.45, r * 0.95, -r * 1.2, r * 1.0, -r * 1.3, r * 0.1); p.closePath();
  const gr = g.createRadialGradient(-r * 0.4, -r * 0.5, r * 0.1, 0, 0, r * 1.5); gr.addColorStop(0, '#FF5A62'); gr.addColorStop(0.5, '#E0182F'); gr.addColorStop(1, '#9C0A28'); g.fillStyle = gr; g.fill(p); g.stroke(p); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(-r * 0.75, -r * 0.5, r * 0.24, r * 0.1, -0.5, 0, 7); g.fill();
  [-1, 1].forEach((s) => { const x = s * r * 0.36, y = -r * 0.14; if (mood === 'push') { g.lineWidth = r * 0.1; g.strokeStyle = INK; g.beginPath(); g.moveTo(x - r * 0.16, y - r * 0.12 * s * -1 - r * 0.05); g.lineTo(x + r * 0.14 * 1, y + (s < 0 ? r * 0.06 : -r * 0.17)); g.stroke(); g.beginPath(); g.moveTo(x + s * r * 0.14, y - r * 0.02); g.lineTo(x - s * r * 0.1, y + r * 0.08); g.lineTo(x + s * r * 0.14, y + r * 0.16); g.stroke(); return; }
    g.fillStyle = '#FFFFFF'; g.lineWidth = r * 0.06; g.beginPath(); g.ellipse(x, y, r * 0.2, r * 0.24, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(x + r * 0.03, y + (mood === 'sip' ? -r * 0.08 : r * 0.03), r * 0.1, 0, 7); g.fill(); if (mood === 'smug') { g.fillStyle = '#C81430'; g.fillRect(x - r * 0.24, y - r * 0.28, r * 0.48, r * 0.26); g.beginPath(); g.moveTo(x - r * 0.22, y - r * 0.02); g.lineTo(x + r * 0.22, y - r * 0.02); g.lineWidth = r * 0.09; g.stroke(); } });
  g.strokeStyle = INK; g.lineWidth = r * 0.09; const my = r * 0.3; if (mood === 'sip') { g.fillStyle = INK; g.beginPath(); g.ellipse(0, my, r * 0.1, r * (0.12 + 0.05 * Math.sin(t * 20)), 0, 0, 7); g.fill(); } else if (mood === 'push') { g.fillStyle = '#FFFFFF'; g.beginPath(); g.roundRect(-r * 0.26, my - r * 0.08, r * 0.52, r * 0.22, r * 0.06); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-r * 0.09, my - r * 0.08); g.lineTo(-r * 0.09, my + r * 0.14); g.moveTo(r * 0.09, my - r * 0.08); g.lineTo(r * 0.09, my + r * 0.14); g.stroke(); } else { g.beginPath(); g.moveTo(-r * 0.24, my); g.quadraticCurveTo(mood === 'smug' ? r * 0.1 : 0, my + r * 0.24, r * 0.26, my - (mood === 'smug' ? r * 0.08 : 0)); g.stroke(); } g.restore(); };
Object.assign(PROPS, {
  bill10: hold((g) => { g.translate(12, 0); g.scale(0.92, 0.92); g.rotate(-0.06); g.fillStyle = '#FFFFFF'; g.beginPath(); g.roundRect(-128, -190, 256, 168, 14); g.fill(); g.stroke(); g.fillStyle = '#D8241C'; g.fillRect(-124, -186, 248, 46); g.fillStyle = '#FFFFFF'; g.font = '900 34px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ROCK REMOVAL', 0, -162, 220); g.fillStyle = INK; g.font = '900 62px Inter'; g.fillText('$10,000', 0, -84, 236); }),
  drill: hold((g) => { g.fillStyle = '#C9D2DC'; g.beginPath(); g.moveTo(-14, 60); g.lineTo(14, 60); g.lineTo(10, 210); g.lineTo(0, 236); g.lineTo(-10, 210); g.closePath(); g.fill(); g.stroke(); g.lineWidth = 5; [90, 120, 150, 180].forEach((y) => { g.beginPath(); g.moveTo(-12, y); g.lineTo(12, y + 16); g.stroke(); }); g.lineWidth = 7; g.fillStyle = '#FF7A12'; g.beginPath(); g.roundRect(-42, -80, 84, 146, 18); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.roundRect(-96, -98, 192, 26, 12); g.fill(); g.fillStyle = '#FFFFFF'; g.beginPath(); g.roundRect(-26, -30, 52, 40, 8); g.fill(); g.stroke(); }),
  sack: hold((g) => { g.rotate(0.55); g.fillStyle = '#F2D9A8'; g.beginPath(); g.moveTo(-96, -120); g.quadraticCurveTo(-120, 0, -96, 120); g.quadraticCurveTo(0, 146, 96, 120); g.quadraticCurveTo(118, 0, 96, -120); g.quadraticCurveTo(0, -96, -96, -120); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#E0182F'; g.font = '900 58px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('DRY', 0, -34); g.fillText('BEANS', 0, 32, 176); }),
  handful: hold((g) => { [[-44, -18], [44, -18], [0, -26], [-24, -58], [26, -60], [0, -92]].forEach(([x, y], i) => { g.save(); g.translate(x, y); bean2(g, 27, { mood: i === 5 ? 'smug' : 'happy', a: (i % 3 - 1) * 0.25 }); g.restore(); }); }),
});
const LOOK = {
  mabel: { body: '#FF3D8B', pattern: 'overalls', patCol: '#12B5A6', hat: 'bob', hatCol: '#F0601E', extra: ['freckles', 'blush'] },
  doug: { body: '#2F6BE8', pattern: 'vest', patCol: '#FFD21F', hat: 'helmet', hatCol: '#FFFFFF', extra: ['mustache'], mustacheCol: '#5A2A18' },
};
export function buildShots(E) {
  const S = [], CUES = []; let pending = null, scene = null;
  const flush = () => { if (pending) { E.render(scene, cam, pending); pending = null; } };
  const add = (id, at, note, fn) => S.push({ id, at, note, draw(lt, d, t, blit) { pending = null; fn(lt, d, t, () => { flush(); blit(); }); flush(); } });
  const cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06), W = (w, l) => Wd(w, l) - 0.05;
  const cam = camera(50), A = drive(E), N = drive(E, { time: 'night' });
  const shoot = (ps, from, to, a1, a2, k, o = {}) => { const f = o.fov || 50; if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); } cam.position.copy(to ? mix(from, to, k) : from); const tg = a2 ? mix(a1, a2, k) : a1; if (o.shake) { cam.position.x += Math.sin(o.st * 71) * o.shake; cam.position.y += Math.cos(o.st * 83) * o.shake; } cam.up.set(0, 1, 0); cam.lookAt(tg); if (o.roll) cam.rotateZ(o.roll); ps.forEach((p) => p.face(cam)); pending = { exposure: 1.1, sat: 1.16, warm: 0.02, bloom: 0.05, aperture: 0.0005, maxblur: 0.004, ...o, focus: o.focus ?? cam.position.distanceTo(tg) }; };
  const mk = (X, tint) => { const o = {}; Object.keys(LOOK).forEach((k) => { o[k] = new Toon({ ...LOOK[k] }, { height: 1.75, res: 2 }); if (tint) o[k].tint(tint); X.scene.add(o[k].group); }); return o; };
  const a = mk(A), n = mk(N, '#D3DAFF');
  const go = (X, ps) => { scene = X.scene; X.reset(); X.rock.H.forEach((h) => (h.visible = true)); Object.values(ps).forEach((p) => { p.group.visible = false; p.group.scale.setScalar(1); p.blob.visible = true; p.group.rotation.set(0, 0, 0); }); };
  const show = (p, x, y, z, st, sc = 1, blob = true) => { p.group.visible = true; p.group.scale.setScalar(sc); p.at(x, y, z); p.blob.visible = blob; p.set(st); return p; };
  const vis = (o) => Object.values(o).filter((p) => p.group.visible);
  const place = (o, x, y, z, rx = 0, ry = 0, rz = 0) => { o.visible = true; o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; };
  const K = (lt, d) => eo(clamp(lt / d)), KI = (lt, d) => eio(clamp(lt / d)), lin = (lt, d) => clamp(lt / d), pop = (lt, dd = 0) => eob(clamp((lt - dd) / 0.18));
  const pill = (text, x, y, bg = '#FFE14A', fg = INK, sc = 1, size = 64, rot = 0) => { if (sc <= 0.01) return; ctx.save(); ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(text).width + size * 1.1; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 6, -size * 0.72, w, size * 1.5, size * 0.75); ctx.fill(); ctx.fillStyle = bg; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(-w / 2, -size * 0.8, w, size * 1.5, size * 0.75); ctx.fill(); ctx.stroke(); ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, -size * 0.05); ctx.restore(); };
  const q2 = (x, y, sc, ch = '?', col = '#FFE14A', size = 170) => { if (sc <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.font = `900 ${size}px Inter`; ctx.textAlign = 'center'; ctx.lineWidth = 18; ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.strokeText(ch, 0, 0); ctx.fillStyle = col; ctx.fillText(ch, 0, 0); ctx.restore(); };
  const laugh = (t, o = {}) => ({ mood: 'laugh', bob: Math.sin(t * 22) * 9, lean: Math.sin(t * 7) * 5, armL: [35, 70], armR: [120 + Math.sin(t * 9) * 10, 25], ...o });
  // Mabel on the ladder, giant can over the rock
  const water = (X, m, t, st = {}, o = {}) => { const { x = -0.8, z = 0.95, y = 1.3, cx = -0.17, cy = -0.02, tilt = -0.95 } = o; place(X.lad, x, 0, z, 0, 0, 0); show(m, x, y, z, { mood: 'happy', armL: [98, 38], armR: [88 + Math.sin(t * 8) * 2, 12], look: [0.5, 0.4], bob: Math.sin(t * 8) * 3, blink: blink(t, 1), ...st }, 1.0, false); place(X.can, x + 0.62 + cx, y + 1.18 + cy, z + 0.12, 0, 0, tilt + Math.sin(t * 8) * 0.03); X.can.scale.setScalar(0.76); X.pour(t); };

  const CYF = () => 0.98; // rolling height of the rock's centre
  const broken = (X) => { X.rock.split(1); X.rock.fall(1); X.digger.crush(1); let k = 0; for (let i = 0; i < 70; i++) { const an = rnd(i) * 6.283, r = 0.4 + rnd(i * 3) * 1.5, x = 0.3 + Math.cos(an) * r, z = 1.0 + Math.sin(an) * r * 0.6; X.loose.put(k++, x, 0.05, z, i, i * 2, 0, 0.055); } X.loose.done(k); };
  const holes = (X, k) => { if (!X.holes) { X.holes = Hz.map((z) => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.115, 24), new THREE.MeshBasicMaterial({ color: '#2A1420' })); const e = 0.12, nn = V3((topY(-e, z) - topY(e, z)) / (2 * e), 1, (topY(0, z - e) - topY(0, z + e)) / (2 * e)).normalize(); m.quaternion.setFromUnitVectors(V3(0, 0, 1), nn); m.position.set(0, topY(0, z), z).addScaledVector(nn, 0.03); const r = new THREE.Mesh(new THREE.TorusGeometry(0.118, 0.012, 8, 24), new THREE.MeshStandardMaterial({ color: '#7378B4' })); m.add(r); X.scene.add(m); return m; }); const rs = X.reset; X.reset = () => { rs(); X.rock.H.forEach((h) => (h.visible = true)); X.holes.forEach((m) => (m.visible = false)); }; } X.holes.forEach((m, i) => { m.visible = k * 5.2 > i; m.scale.setScalar(eob(clamp((k * 5.2 - i) / 0.6)) || 0.001); }); };
  // 0 · She's been WATERING this rock...
  add('F00', 0, 'FRAME 0: Mabel on a ladder pours a giant yellow watering can over a truck-size boulder; Doug howls', (lt, d, t, blit) => {
    go(A, a); A.digger.position.set(2.5, 0, -1.2); water(A, a.mabel, t); show(a.doug, 0.86, 0, 1.5, laugh(t, { tears: 1, armL: [60, 100], armR: [40, 100] }), 0.92);
    shoot(vis(a), V3(0.2, 2.35, 6.4), V3(0.17, 2.3, 5.9), V3(0.03, 1.55, 0.2), null, lin(lt, d), { fov: 47 }); blit();
  });

  [0, 0.45, 0.9].forEach((x) => cue(x, 'spray', { dur: 0.6, gain: 0.5 }));
  add('F01', W('rock', 0) - 0.12, 'macro: water hammers the mud-capped rock, day counter flips to 7', (lt, d, t, blit) => {
    go(A, a); water(A, a.mabel, t); shoot(vis(a), V3(1.7, 2.35, 2.9), V3(1.0, 2.55, 2.7), V3(0.12, 1.55, 0.2), null, lin(lt, d), { fov: 50 }); blit();
    const n = Math.min(7, 1 + Math.floor(lin(lt, d * 0.72) * 6.99)), st = d * 0.72 / 7, u = lt - (n - 1) * st; pill('DAY ' + n, 540, 300, n === 7 ? '#FFE14A' : '#FFFFFF', INK, 0.85 + 0.15 * eob(clamp(u / 0.1)) + (n === 7 ? 0.12 : 0), 120, -0.03);
  });
  // 2 · But why?
  add('F02', cut(2), 'Mabel close, hums, pats the rock', (lt, d, t, blit) => {
    go(A, a); show(a.mabel, -0.35, topY(-0.1, 0) - 0.62, -0.75, { mood: 'smug', armR: [40, 40 + Math.sin(t * 16) * 10], armL: [150, 25], look: [0.2, 0.1], blink: blink(t, 0.4) }, 1.05, false);
    shoot(vis(a), V3(0.3, 2.5, 3.2), V3(0.15, 2.45, 2.8), V3(-0.12, 2.12, 0), null, K(lt, d)); blit(); q2(840, 420, pop(lt, 0.1)); q2(200, 330, pop(lt, 0.22), '?', '#FFFFFF');
  });
  // 3 · It rolled onto her only driveway.
  add('F03', cut(3), 'flashback: the boulder bounces down at the camera', (lt, d, t, blit) => {
    go(A, a); A.digger.visible = false; const u = lin(lt, d), z = lerp(-4.6, 0.3, u); A.rock.caps.visible = false; A.rock.position.set(lerp(-0.9, 0, u), Math.abs(Math.sin(u * 9.4 + 0.9)) * 1.3 * (1 - u) + CYF(u * 6.28), z); A.rock.H.forEach((h) => { h.position.set(h.position.x, 0, 0); }); A.rock.rotation.set(u * 6.283, 0, 0); A.puff(u > 0.3 ? ((lt * 3) % 0.9) : 0, A.rock.position.x, z - 0.8, 0.1, 0.9);
    shoot([], V3(0.5, 1.7, 7.4), V3(0.2, 1.5, 6.0), V3(-0.4, 1.6, -3), V3(0, 1.2, 0), u, { shake: 0.03 * u, st: t }); blit();
  }); cue(cut(3), 'rumble', { dur: 1.1, gain: 0.9 });
  add('F03b', W('only', 3), 'it plugs the driveway; Mabel gapes', (lt, d, t, blit) => {
    go(A, a); A.digger.visible = false; A.rock.caps.visible = false; A.puff(lt + 0.06, 0, -0.5, 0.15, 1.2); const j = Math.max(0, 1 - lt / 0.25); show(a.mabel, 0.62, 0, 1.7, { mood: 'shock', scream: lt < 0.45 ? 1 : 0, armL: [125, 40], armR: [125, 40], look: [-0.8, -0.2], bob: -30 * j }, 0.95);
    shoot(vis(a), V3(0.9, 2.5, 6.0), V3(0.7, 2.3, 5.4), V3(0.1, 1.1, 0.4), null, K(lt, d), { shake: 0.06 * j, st: t }); blit();
  }); cue(W('only', 3), 'thud', { gain: 1 });
  // 4 · Digger Doug wants ten THOUSAND dollars to move it.
  add('F04', cut(4), 'Doug in front of his digger, chest out', (lt, d, t, blit) => {
    go(A, a); show(a.doug, 1.35, 0, 1.75, { mood: 'proud', armL: [38, 100], armR: [120, 45 + Math.sin(t * 9) * 8], look: [-0.2, 0], bob: Math.sin(t * 9) * 4 }); shoot(vis(a), V3(0.9, 0.9, 5.2), V3(1.1, 1.15, 4.7), V3(1.6, 1.4, 0.8), null, K(lt, d)); blit();
  }); cue(cut(4) + 0.05, 'honk', { gain: 0.5 });
  add('F04b', W('ten', 4), 'he shoves a bill at the lens', (lt, d, t, blit) => {
    go(A, a); const u = eob(clamp(lt / 0.2)); show(a.doug, 1.35, 0, 1.75, { mood: 'happy', talk: 0.5 + 0.4 * Math.sin(t * 18), armR: [lerp(30, 84, u), lerp(20, 42, u)], holdR: PROPS.bill10, armL: [38, 100], lean: 4 }); shoot(vis(a), V3(1.65, 1.6, 4.8), V3(1.68, 1.55, 4.3), V3(1.7, 1.35, 1.7), null, K(lt, d)); blit();
  }); cue(W('thousand', 4), 'ding', { gain: 0.7 });
  add('F04c', W('move', 4) - 0.1, 'Mabel eyes the bill: nope', (lt, d, t, blit) => {
    go(A, a); show(a.mabel, -0.3, 0, 2.0, { mood: 'tired', armL: [12, 12], armR: [12, 12], look: [0.9 - 1.0 * clamp((lt - 0.25) / 0.1), 0], blink: blink(t, 1) }); shoot(vis(a), V3(0.1, 1.6, 4.9), V3(-0.05, 1.6, 4.4), V3(-0.22, 1.42, 2), null, K(lt, d)); blit();
  });
  // 5 · Mabel grabs a watering can.
  add('F05', cut(5), 'low hero angle: the giant can swings up', (lt, d, t, blit) => {
    go(A, a); const u = eob(clamp((lt - 0.05) / 0.35)); show(a.mabel, -0.35, 0, 1.9, { mood: 'happy', armR: [lerp(30, 150, u), 12], armL: [38, 100], bob: -10 * u }); place(A.can, lerp(0.35, 0.05, u), lerp(0.35, 1.8, u), 2.0, 0, 0, lerp(0, 0.12, u) + Math.sin(t * 6) * 0.05);
    shoot(vis(a), V3(0.2, 0.55, 5.3), V3(0.05, 0.75, 4.9), V3(0.0, 1.0, 1.9), V3(0, 1.55, 1.9), eo(clamp(lt / 0.5)), { fov: 52 }); blit();
  }); cue(cut(5) + 0.1, 'clunk', { gain: 0.7 });
  add('F05b', W('watering', 5) + 0.12, 'she climbs up and tips it, Doug stares', (lt, d, t, blit) => {
    go(A, a); water(A, a.mabel, t, { mood: 'smug' }); show(a.doug, 0.9, 0, 1.4, { mood: 'shock', armL: [10, 10], armR: [10, 10], look: [-0.9, -0.3] }, 0.95); shoot(vis(a), V3(-0.7, 2.7, 5.2), V3(-0.3, 2.5, 5.0), V3(0.12, 1.65, 0.4), null, K(lt, d), { fov: 50 }); blit();
  }); cue(W('watering', 5) + 0.15, 'spray', { dur: 0.7, gain: 0.7 });
  // 6 · Doug is DYING.
  add('F06', cut(6), 'Doug flat on his back, kicking with laughter', (lt, d, t, blit) => {
    go(A, a); const p = show(a.doug, 1.5, 0.22, 2.0, laugh(t, { tears: 1, legs: 'run', phase: t * 20, armL: [60, 90 + Math.sin(t * 20) * 20], armR: [60, 90 - Math.sin(t * 20) * 20], lean: 0 }), 1, false); p.group.rotation.z = 1.35 + Math.sin(t * 16) * 0.08; shoot(vis(a), V3(0.65, 2.4, 5.6), V3(0.62, 1.9, 5.1), V3(0.66, 0.62, 1.9), null, K(lt, d), { roll: Math.sin(t * 14) * 0.03 }); blit();
  });
  // 7 · "Call me... when it BLOOMS!"
  add('F07', cut(7), 'Doug, hand-phone at his ear', (lt, d, t, blit) => {
    go(A, a); show(a.doug, 1.3, 0, 1.9, { mood: 'happy', talk: 0.45 + 0.4 * Math.sin(t * 17), armR: [70, 118], armL: [38, 100], lean: 5, look: [-0.6, 0], tears: 1 }); shoot(vis(a), V3(1.0, 1.7, 4.6), V3(1.1, 1.65, 4.1), V3(1.38, 1.42, 1.9), null, K(lt, d)); blit();
  });
  add('F07b', W('blooms', 7) - 0.1, 'over the rock: Doug howls below, Mabel keeps pouring', (lt, d, t, blit) => {
    go(A, a); water(A, a.mabel, t, { mood: 'smug', look: [0.7, 0.6] }); show(a.doug, 0.85, 0, 1.75, laugh(t, { armL: [100, 60], armR: [150, 20] }), 0.95); shoot(vis(a), V3(0.9, 1.1, 6.0), V3(0.6, 1.3, 5.5), V3(0.08, 1.6, 0.6), null, K(lt, d), { fov: 50 }); blit();
  });
  // 8 · "I'd move your digger," says Mabel.
  add('F08', cut(8), 'Mabel on the ladder, deadpan, points at the digger', (lt, d, t, blit) => {
    go(A, a); place(A.lad, -0.8, 0, 0.95); show(a.mabel, -0.8, 1.3, 0.95, { mood: 'smug', talk: lt < 0.95 ? 0.4 + 0.35 * Math.sin(t * 17) : 0, armR: [92 + Math.sin(t * 10) * 5, 0], armL: [38, 100], look: [0.7, 0.2] }, 1, false); shoot(vis(a), V3(-0.3, 2.5, 4.3), V3(-0.45, 2.55, 3.7), V3(-0.55, 2.55, 0.9), null, K(lt, d)); blit();
  });
  add('F08b', W('says', 8) - 0.1, 'the digger parked an inch from the rock', (lt, d, t, blit) => {
    go(A, a); shoot([], V3(1.0, 1.5, 5.8), V3(1.25, 1.35, 5.0), V3(1.35, 0.95, 0.3), null, K(lt, d), { fov: 50 }); blit(); const p = V3(1.42, 1.15, 0.6).project(cam), k = pop(lt, 0.08); if (k > 0) { ctx.save(); ctx.translate((p.x * 0.5 + 0.5) * 1080, (0.5 - p.y * 0.5) * 1920 - 60 + Math.sin(t * 12) * 14); ctx.scale(k, k); ctx.fillStyle = '#FF2D3C'; ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(-34, -190); ctx.lineTo(34, -190); ctx.lineTo(34, -80); ctx.lineTo(88, -80); ctx.lineTo(0, 20); ctx.lineTo(-88, -80); ctx.lineTo(-34, -80); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
  }); cue(W('says', 8), 'pop', { gain: 0.7 });
  // 9 · He does not move his digger.
  add('F09', cut(9), 'Doug naps against his digger, mug in hand', (lt, d, t, blit) => {
    go(A, a); show(a.doug, 1.85, 0, 1.55, { mood: 'smug', armL: [38, 105], armR: [52, 112], holdR: PROPS.mug, look: [0, 0], blink: lt > d * 0.55 && lt < d * 0.55 + 0.14 ? 1 : 0, lean: -5 }); shoot(vis(a), V3(1.6, 1.5, 5.0), V3(1.7, 1.45, 4.3), V3(1.85, 1.25, 1.2), null, lin(lt, d)); blit();
  }); cue(W('not', 9), 'gulp', { gain: 0.6 });
  // 10 · Then, one night... the rock creaks.
  add('F10', cut(10), 'moonlit wide: rock, digger, quiet', (lt, d, t, blit) => {
    go(N, n); shoot([], V3(-1.0, 2.6, 8.2), V3(-0.3, 2.1, 7.0), V3(0.9, 1.5, -0.5), null, lin(lt, d), { fov: 50, exposure: 1.2 }); blit(); 
  }); cue(cut(10), 'crickets', { dur: 0.9, gain: 0.5 });
  add('F10b', W('rock', 10), 'close: the crack opens a finger, it shivers', (lt, d, t, blit) => {
    go(N, n); N.rock.creak(lin(lt, d) * 1.5); N.rock.position.x = Math.sin(t * 60) * 0.015; N.puff(lt < 0.1 ? 0 : lt * 0.8, 0, 0.6, 1.3, 0.4); shoot([], V3(0.7, 2.2, 3.9), V3(0.35, 1.9, 3.1), V3(0, 1.2, 0.4), null, K(lt, d), { exposure: 1.25, shake: 0.012, st: t }); blit();
  }); cue(W('creaks', 10) - 0.1, 'rumble', { dur: 0.8, gain: 0.9 });
  // 11 · And... CRACK!
  const mc = L(11) + 0.42;
  add('F11', cut(11), 'closer on the shaking crack', (lt, d, t, blit) => {
    go(N, n); N.rock.creak(1.6 + lin(lt, d) * 1.2); shoot([], V3(0.25, 2.9, 2.4), V3(0.12, 2.6, 1.9), V3(0, 1.6, 0.1), null, lin(lt, d), { exposure: 1.3, shake: 0.03, st: t }); blit();
  });
  add('F11b', mc, 'it bursts in two, red beans everywhere', (lt, d, t, blit) => {
    go(N, n); N.rock.split(eo(clamp(lt / 0.22))); N.burst(lt + 0.05, 260); N.puff(lt + 0.05, 0, 0.6, 0.7, 1.1); shoot([], V3(0.3, 2.9, 5.6), V3(0.35, 3.2, 6.1), V3(0.2, 1.15, 0), null, K(lt, d), { exposure: 1.35, shake: 0.09 * Math.max(0, 1 - lt / 0.35), st: t }); blit(); if (lt < 0.05) { ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.fillRect(0, 0, 1080, 1920); }
  }); cue(mc, 'crack', { gain: 1 }); cue(mc + 0.03, 'slam', { gain: 0.9 });
  // 12 · Half of it lands... on Doug's digger.
  const land = W('lands', 12) + 0.22;
  add('F12', cut(12), 'the right half tips over and flattens the digger', (lt, d, t, blit) => {
    go(N, n); const u = clamp(lt / (land - cut(12))), k = u * u; N.rock.split(1); N.rock.fall(k); const c = clamp((lt - (land - cut(12)) + 0.05) / 0.09); N.digger.crush(eo(c)); N.puff((lt - (land - cut(12))) * 1.6, 2.3, -0.9, 0.1, 1.0); N.burst(lt + 0.9, 260); const h = Math.max(0, 1 - (lt - (land - cut(12))) / 0.3);
    shoot([], V3(0.7, 2.6, 6.6), V3(1.2, 2.6, 6.2), V3(0.9, 1.3, 0), V3(1.5, 1.1, 0), K(lt, d), { fov: 52, exposure: 1.35, shake: c > 0 ? 0.1 * h : 0, st: t }); blit();
  }); cue(land, 'slam', { gain: 1 }); cue(land + 0.05, 'clunk', { gain: 1 });
  add('F12b', W("doug's", 12), 'next morning: Doug screams at the pancake', (lt, d, t, blit) => {
    go(A, a); broken(A); show(a.doug, 0.75, 0, 2.0, { mood: 'shock', scream: 1, armL: [150, 25 + Math.sin(t * 22) * 15], armR: [150, 25 - Math.sin(t * 22) * 15], bob: Math.sin(t * 40) * 4 }); shoot(vis(a), V3(1.2, 2.2, 6.3), V3(1.15, 1.95, 5.2), V3(1.35, 1.25, 0.8), null, K(lt, d), { fov: 50 }); blit();
  }); cue(W("doug's", 12) + 0.05, 'shriek', { dur: 0.8, gain: 0.35 });
  // 13 · See, she'd drilled that rock full of holes...
  const onRock = (X, m, st, x = -0.42) => show(m, x, topY(x, 0) - 0.06, 0.12, st, 1, false);
  const drilling = (t, z = 0) => { N.rock.caps.visible = false; onRock(N, n.mabel, { mood: 'angry', armR: [44, -10 + Math.sin(t * 70) * 3], holdR: PROPS.drill, armL: [20, 30], look: [0.6, 0.8], bob: Math.sin(t * 80) * 4 }); };
  add('F13', cut(13), 'flashback: Mabel on top of the rock with a huge drill at night', (lt, d, t, blit) => {
    go(N, n); N.digger.visible = false; drilling(t); N.puff((t * 1.6) % 0.9, 0.05, 0.3, topY(0.05, 0.1), 0.35); shoot(vis(n), V3(0.9, 2.4, 5.6), V3(0.5, 2.7, 4.8), V3(-0.12, 2.35, 0), null, K(lt, d), { exposure: 1.35, shake: 0.012, st: t }); blit(); pill('ONE WEEK EARLIER', 540, 270, '#FFFFFF', INK, pop(lt, 0.03), 72, -0.02);
  }); cue(cut(13) + 0.1, 'chug', { dur: 1.1, gain: 0.8 });
  add('F13b', W('full', 13) - 0.05, 'from above: a row of drill holes', (lt, d, t, blit) => {
    go(N, n); N.digger.visible = false; N.rock.caps.visible = false; holes(N, lin(lt, d * 0.7)); shoot([], V3(0.9, 3.9, 1.9), V3(0.5, 3.6, 1.5), V3(0, 1.7, 0), null, K(lt, d), { exposure: 1.4 }); blit();
  }); [0.08, 0.2, 0.32, 0.44, 0.56].forEach((x) => cue(W('full', 13) - 0.05 + x, 'pop', { gain: 0.6 }));
  // 14 · and packed them with dry BEANS.
  add('F14', cut(14), 'she empties a sack of beans into the holes', (lt, d, t, blit) => {
    go(N, n); N.digger.visible = false; N.rock.caps.visible = false; holes(N, 1); const x = -0.62; onRock(N, n.mabel, { mood: 'happy', armR: [96, 14 + Math.sin(t * 12) * 4], holdR: PROPS.sack, armL: [120, 20], look: [0.7, 0.6] }, x); let k = 0; const y1 = topY(0.05, 0.1), sx = x + 0.92, sy = topY(x, 0) + 0.92; for (let i = 0; i < 90; i++) { const u = (t * 1.9 + i / 90) % 1, xx = lerp(sx, 0.05 + (rnd(i) - 0.5) * 0.3, u) + (rnd(i * 3) - 0.5) * 0.1, yy = lerp(sy, y1, u * u), zz = 0.22 + (rnd(i * 5) - 0.5) * 0.25; N.loose.put(k++, xx, yy, zz, i + t * 8, i, t * 6, 0.05); } for (let i = 0; i < 40; i++) { const q = (rnd(i) - 0.5) * 0.5, z = (rnd(i * 3) - 0.5) * 0.9; N.loose.put(k++, 0.05 + q, topY(0.05 + q, z) + 0.03, z, i, i * 2, 0, 0.05); } N.loose.done(k);
    shoot(vis(n), V3(0.6, 2.8, 5.3), V3(0.35, 2.75, 4.6), V3(-0.02, 2.3, 0), null, K(lt, d), { exposure: 1.4 }); blit();
  }); [0.15, 0.32, 0.5, 0.68].forEach((x) => cue(cut(14) + x, 'rustle', { dur: 0.3, gain: 0.6 }));
  add('F14b', W('beans', 14) - 0.06, 'REVEAL: the split face, five columns of red beans', (lt, d, t, blit) => {
    go(A, a); A.digger.visible = false; A.rock.split(1); A.rock.H[1].visible = false; shoot([], V3(3.4, 2.3, 2.2), V3(2.3, 1.75, 1.0), V3(-0.4, 1.2, 0), null, K(lt, d), { fov: 48, aperture: 0 }); blit(); A.rock.H[1].visible = true;
  }); cue(W('beans', 14), 'ding', { gain: 0.7 });
  // 15-17 · inside the rock (2D cutaway)
  const inside = (t, o = {}) => { const { w = 250, r = 78, fill = 0, mood = 'happy', crack = 0, jit = 0 } = o; const g = ctx; const st = g.createLinearGradient(0, 0, 0, 1920); st.addColorStop(0, '#B9BCEB'); st.addColorStop(1, '#8287C4'); g.fillStyle = st; g.fillRect(-80, -80, 1240, 2080); for (let i = 0; i < 260; i++) { g.fillStyle = i % 3 ? '#6E72AE' : '#E9E9FB'; g.globalAlpha = 0.55; g.beginPath(); g.ellipse(rnd(i) * 1200 - 60, rnd(i * 3) * 1960, 5 + rnd(i * 5) * 13, 3 + rnd(i * 7) * 8, rnd(i) * 3, 0, 7); g.fill(); } g.globalAlpha = 1;
    const jx = () => (jit ? Math.sin(t * 90) * jit : 0), xl = 540 - w / 2 + jx(), xr = 540 + w / 2 - jx(); g.fillStyle = '#5A2E2A'; g.strokeStyle = INK; g.lineWidth = 12; g.beginPath(); g.moveTo(xl, -80); for (let y = 0; y <= 2000; y += 100) g.lineTo(xl + Math.sin(y * 0.03) * 9, y); for (let y = 2000; y >= -80; y -= 100) g.lineTo(xr + Math.sin(y * 0.035 + 1) * 9, y); g.closePath(); g.fill(); g.stroke();
    if (fill > 0) { const top = 1920 - fill * 2000; g.save(); g.clip(); g.fillStyle = 'rgba(60,180,255,.8)'; g.beginPath(); g.moveTo(xl - 30, 2000); g.lineTo(xl - 30, top); for (let x = xl - 30; x <= xr + 30; x += 20) g.lineTo(x, top + Math.sin(x * 0.05 + t * 12) * 12); g.lineTo(xr + 30, 2000); g.fill(); for (let i = 0; i < 26; i++) { const u = (t * 0.9 + rnd(i)) % 1; g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(xl + rnd(i * 3) * w, 1920 - u * 1900 * fill, 6 + rnd(i * 5) * 8, 0, 7); g.fill(); } g.restore(); }
    if (crack > 0) [[-1, 380], [1, 560], [-1, 900], [1, 1050], [-1, 1330], [1, 1500]].forEach(([s, y], i) => { const k = clamp(crack * 1.4 - i * 0.07); if (k <= 0) return; const x0 = s < 0 ? xl : xr, ln = 460 * k; g.fillStyle = INK; g.beginPath(); g.moveTo(x0, y - 34 * k); const pts = [[0.25, -30], [0.5, 22], [0.75, -16], [1, 30]]; pts.forEach(([u, dy]) => g.lineTo(x0 + s * ln * u, y + dy - 14 * (1 - u) * k)); [...pts].reverse().forEach(([u, dy]) => g.lineTo(x0 + s * ln * u, y + dy + 16 * (1 - u) * k)); g.lineTo(x0, y + 34 * k); g.closePath(); g.fill(); });
    const step = r * 1.72, n = Math.ceil(2000 / step), off = w > r * 3.4; for (let i = 0; i < n; i++) { const y = 60 + i * step; (off ? [-1, 1] : [0]).forEach((s) => { g.save(); g.translate(540 + s * w * 0.25 + (off ? 0 : Math.sin(i * 2.1) * (w / 2 - r * 1.25)), y + (s > 0 ? step * 0.4 : 0)); bean2(g, r * (1 + 0.03 * Math.sin(t * 16 + i * 2)), { mood, t: t + i, a: Math.sin(i * 1.7 + s) * 0.35 + Math.sin(t * 8 + i) * 0.05 }); g.restore(); }); } };
  const arrows = (t, k, w) => [-1, 1].forEach((s) => { ctx.save(); ctx.translate(540 + s * (w / 2 + 150 + Math.sin(t * 16) * 18), 800); ctx.scale(s * k, k); ctx.fillStyle = '#FFE14A'; ctx.strokeStyle = INK; ctx.lineWidth = 14; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(-90, -46); ctx.lineTo(20, -46); ctx.lineTo(20, -108); ctx.lineTo(135, 0); ctx.lineTo(20, 108); ctx.lineTo(20, 46); ctx.lineTo(-90, 46); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); });
  add('F15', cut(15), 'cutaway: water fills the hole, small beans slurp', (lt, d, t) => { const z = lerp(1.0, 1.14, K(lt, d)); ctx.save(); ctx.translate(540, 900); ctx.scale(z, z); ctx.translate(-540, -900); inside(t, { w: 330, r: 74, fill: eo(lin(lt, d * 0.75)), mood: lt > 0.35 ? 'sip' : 'happy' }); for (let i = 0; i < 46; i++) { const u = (t * 2.2 + rnd(i * 3)) % 1; ctx.fillStyle = i % 3 ? '#4CC2FF' : '#D6F2FF'; ctx.beginPath(); ctx.ellipse(540 + (rnd(i) - 0.5) * 250, -80 + u * 900, 9, 46, 0, 0, 7); ctx.fill(); } ctx.restore(); }); cue(cut(15) + 0.2, 'gulp', { gain: 0.8 }); cue(cut(15) + 0.6, 'gulp', { gain: 0.8 });
  add('F16', cut(16), 'they swell, jam the walls, arrows push out', (lt, d, t) => { const u = eob(clamp(lt / 0.4)); inside(t, { w: lerp(330, 400, u), r: lerp(74, 158, u), fill: 1, mood: 'push', jit: 3 }); arrows(t, pop(lt, 0.2), 440); }); cue(cut(16) + 0.05, 'boing', { gain: 0.6 });
  add('F17', cut(17), 'one bean flexes at the camera', (lt, d, t) => { const z = lerp(1.0, 1.08, K(lt, d)); ctx.save(); ctx.translate(540, 900); ctx.scale(z, z); ctx.translate(-540, -900); const g = ctx.createRadialGradient(540, 820, 80, 540, 820, 1300); g.addColorStop(0, '#FFE98A'); g.addColorStop(1, '#FF9A1C'); ctx.fillStyle = g; ctx.fillRect(-100, -100, 1300, 2150); ctx.save(); ctx.translate(540, 820); ctx.rotate(t * 0.25); ctx.fillStyle = 'rgba(255,255,255,.3)'; for (let i = 0; i < 14; i++) { ctx.rotate(6.283 / 14); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-110, -1700); ctx.lineTo(110, -1700); ctx.fill(); } ctx.restore(); ctx.save(); ctx.translate(540, 820 + Math.sin(t * 9) * 12); const s = eob(clamp(lt / 0.2)); ctx.scale(s, s); bean2(ctx, 225, { mood: lt > 0.55 ? 'smug' : 'push', flex: true, t, lw: 0.05 }); ctx.restore(); ctx.restore(); }); cue(cut(17), 'pop', { gain: 0.8 });
  add('F17b', W("you're", 17) - 0.25, 'the walls crack wide open', (lt, d, t) => { const u = lin(lt, d); ctx.save(); ctx.translate(540 + Math.sin(t * 80) * 8, 900 + Math.cos(t * 91) * 8); const z = lerp(1.0, 1.1, u); ctx.scale(z, z); ctx.translate(-540, -900); inside(t, { w: lerp(400, 540, eo(u)), r: lerp(158, 196, eo(u)), fill: 1, mood: 'push', crack: eo(u), jit: 5 }); ctx.restore(); }); cue(W("you're", 17) - 0.2, 'crack', { gain: 0.8 });
  // 18 · So now DOUG needs a rock moved.
  add('F18', cut(18), 'Doug heaves at the half rock on his flat digger', (lt, d, t, blit) => {
    go(A, a); broken(A); const h = Math.sin(t * 13); show(a.doug, 1.0, 0, 1.75, { mood: 'angry', sweat: 1, armR: [100 + h * 8, 5], armL: [70, 40], lean: 16 + h * 4, legs: 'walk', phase: t * 14, look: [0.9, 0] }); shoot(vis(a), V3(1.0, 1.5, 6.2), V3(1.3, 1.6, 5.6), V3(1.55, 1.2, 0.6), null, K(lt, d), { fov: 50 }); blit();
  }); cue(cut(18) + 0.3, 'squeak', { gain: 0.5 });
  add('F18b', W('rock', 18) - 0.12, 'he slides down, beaten', (lt, d, t, blit) => {
    go(A, a); broken(A); show(a.doug, 1.35, 0, 1.75, { mood: 'sad', tears: 1, armL: [14, 14], armR: [14, 14], look: [0, 0.6], bob: 10 }); shoot(vis(a), V3(1.3, 1.65, 4.7), V3(1.32, 1.6, 4.2), V3(1.4, 1.42, 1.7), null, K(lt, d)); blit();
  });
  // 19 · "Ten thousand dollars," says Mabel.
  add('F19', cut(19), 'Mabel holds up his own bill', (lt, d, t, blit) => {
    go(A, a); const u = eob(clamp(lt / 0.2)); show(a.mabel, -0.35, 0, 1.9, { mood: 'happy', talk: lt < 1.15 ? 0.45 + 0.4 * Math.sin(t * 17) : 0, armR: [lerp(30, 84, u), lerp(20, 42, u)], holdR: PROPS.bill10, armL: [38, 100], look: [0.3, 0] }); A.rock.split(1); A.rock.fall(1); A.digger.crush(1); shoot(vis(a), V3(-0.1, 1.65, 5.0), V3(-0.08, 1.55, 4.5), V3(-0.06, 1.36, 1.9), null, K(lt, d)); blit();
  }); cue(cut(19) + 0.1, 'ding', { gain: 0.8 });
  add('F19b', W('says', 19) - 0.05, 'Doug topples like a plank', (lt, d, t, blit) => {
    go(A, a); broken(A); const f = eio(clamp((lt - 0.08) / 0.42)); show(a.mabel, -0.3, 0, 1.5, { mood: 'smug', armL: [38, 100], armR: [84, 42], holdR: PROPS.bill10, look: [0.7, 0.3 * f] }, 0.95); const p = show(a.doug, 0.5, 0, 2.1, { mood: f > 0.6 ? 'dizzy' : 'shock', armL: [8, 4], armR: [8, 4] }, 0.85, f < 0.5); p.group.rotation.z = -1.5 * f; p.group.position.y = 0.16 * f; shoot(vis(a), V3(0.75, 2.2, 6.7), V3(0.75, 2.0, 6.2), V3(0.75, 1.1, 1.2), null, K(lt, d), { fov: 52 }); blit();
  }); cue(W('says', 19) + 0.42, 'thud', { gain: 0.9 });
  // 20 · Oh... and it bloomed.
  add('F20', cut(20), 'macro: green sprouts wriggle out of the beans', (lt, d, t, blit) => {
    go(A, a); broken(A); A.rock.bloom(0.12 + 0.5 * eio(lin(lt, d))); shoot([], V3(1.4, 2.9, 2.6), V3(1.7, 2.7, 2.2), V3(2.35, 1.95, 0), null, K(lt, d), { fov: 48, aperture: 0 }); blit();
  }); cue(cut(20) + 0.1, 'sparkle', { dur: 0.9, gain: 0.6 });
  add('F20b', W('bloomed', 20) - 0.05, 'POP: a huge pink flower, Doug nose to nose with it', (lt, d, t, blit) => {
    go(A, a); broken(A); A.rock.bloom(0.55 + 0.45 * clamp(lt / 0.3)); show(a.doug, 1.45, 0.4, 1.3, { mood: 'shock', armL: [20, 20], armR: [20, 20], look: [0.8, -0.4] }, 1, false); shoot(vis(a), V3(1.9, 2.6, 4.8), V3(1.95, 2.45, 4.2), V3(2.05, 2.05, 0.3), null, K(lt, d), { fov: 50, aperture: 0 }); blit();
  }); cue(W('bloomed', 20), 'pop', { gain: 1 });
  // 21 · What's stuck in YOUR way? And have you tried beans?
  add('F21', cut(21), 'Mabel leans in to the camera, clear driveway behind', (lt, d, t, blit) => {
    go(A, a); broken(A); A.rock.H[0].visible = false; show(a.mabel, -0.1, 0, 2.2, { mood: 'sly', talk: 0.35 + 0.3 * Math.sin(t * 16), armL: [38, 100], armR: [58, 40 + Math.sin(t * 7) * 8], look: [0.1, 0], lean: 3, blink: blink(t, 0.6) }); shoot(vis(a), V3(0.1, 1.7, 5.4), V3(0.05, 1.62, 4.7), V3(0.08, 1.42, 2.2), null, K(lt, d)); blit();
  });
  add('F22', W('and', 21) - 0.02, 'she offers you a handful of grinning beans', (lt, d, t, blit) => {
    go(A, a); broken(A); A.rock.bloom(1); A.rock.H[0].visible = false; const u = eob(clamp(lt / 0.22)); show(a.mabel, -0.22, 0, 2.2, { mood: 'happy', talk: lt < 0.85 ? 0.4 + 0.35 * Math.sin(t * 17) : 0, armR: [lerp(30, 72, u), lerp(20, 76, u)], holdR: PROPS.handful, armL: [38, 100] }); shoot(vis(a), V3(0.06, 1.6, 5.1), V3(0.03, 1.52, 4.4), V3(0.02, 1.36, 2.2), null, K(lt, d)); blit();
  }); cue(W('beans', 21), 'pop', { gain: 0.8 });
  return { shots: S, cues: CUES };
}
