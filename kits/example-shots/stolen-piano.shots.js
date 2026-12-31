// HE CHEERED WHILE THIEVES STOLE HIS PIANO - sets: Y yard by day, N yard at night, D yard at dawn, U dump, O Otis's room, G Denise's room, B bedroom
import * as THREE from 'three';
import { ctx, clamp, lerp, eo, eio, eob } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import { Toon, PROPS, INK } from './core/toon.js';
import { Card } from './tigerset.js';
import { V3, rnd, yard, dump, room, raccoonDraw } from './yardset.js';
const mix = (a, b, k) => a.clone().lerp(b, k), blink = (t, off = 0) => (((t + off) % 3.3) < 0.12 ? 1 : 0);
const hold = (f, noDot = false) => { const q = (g, x, y, a, s) => { g.save(); g.translate(x, y); g.strokeStyle = INK; g.lineWidth = 7; g.lineJoin = g.lineCap = 'round'; f(g, s, a); g.restore(); }; q.noDot = noDot; return q; };
const popcorn = hold((g) => { g.translate(0, -30); [[-46, -66], [-16, -84], [18, -80], [46, -64], [0, -62], [-30, -54], [30, -54]].forEach(([x, y]) => { g.fillStyle = '#FFF3B8'; g.beginPath(); g.arc(x, y, 24, 0, 7); g.fill(); g.stroke(); }); const p = new Path2D('M-66 -56 L66 -56 L48 70 L-48 70 Z'); g.fillStyle = '#FFFFFF'; g.fill(p); g.save(); g.clip(p); g.fillStyle = '#E8152F'; [-60, -14, 32].forEach((x) => g.fillRect(x, -60, 24, 140)); g.restore(); g.lineWidth = 8; g.stroke(p); }, true);
const flag = hold((g) => { g.lineWidth = 12; g.beginPath(); g.moveTo(0, 30); g.lineTo(0, -150); g.stroke(); g.fillStyle = '#FFE14A'; g.lineWidth = 8; g.beginPath(); g.moveTo(-4, -156); g.lineTo(-196, -106); g.lineTo(-4, -50); g.closePath(); g.fill(); g.stroke(); g.fillStyle = INK; g.font = '900 56px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('GO!', -64, -101); });
const hammer = hold((g) => { g.rotate(.5); g.strokeStyle = INK; g.lineWidth = 26; g.beginPath(); g.moveTo(0, 30); g.lineTo(0, -100); g.stroke(); g.strokeStyle = '#E8A05A'; g.lineWidth = 12; g.stroke(); g.strokeStyle = INK; g.lineWidth = 7; g.fillStyle = '#A9B4C8'; g.beginPath(); g.roundRect(-52, -136, 104, 46, 8); g.fill(); g.stroke(); });
const brush = hold((g) => { g.rotate(.35); g.strokeStyle = INK; g.lineWidth = 24; g.beginPath(); g.moveTo(0, 40); g.lineTo(0, -70); g.stroke(); g.strokeStyle = '#E8A05A'; g.lineWidth = 10; g.stroke(); g.strokeStyle = INK; g.lineWidth = 7; g.fillStyle = '#E8152F'; g.beginPath(); g.roundRect(-26, -140, 52, 74, 10); g.fill(); g.stroke(); });
const coffee = hold((g) => { g.translate(0, -30); g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(44, 0, 24, 0, 7); g.stroke(); g.beginPath(); g.roundRect(-40, -44, 80, 84, 12); g.fill(); g.stroke(); });
const cashH = hold((g) => { for (let i = -2; i <= 2; i++) { g.save(); g.rotate(i * .24); g.fillStyle = i % 2 ? '#2FD06A' : '#7CFF6B'; g.beginPath(); g.roundRect(-34, -150, 68, 130, 8); g.fill(); g.stroke(); g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(0, -90, 18, 0, 7); g.fill(); g.restore(); } });
const board = (a, b, bg) => hold((g) => { g.lineWidth = 9; g.translate(0, -40); g.fillStyle = bg; g.beginPath(); g.roundRect(-150, -120, 300, 210, 18); g.fill(); g.stroke(); g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 42px Inter'; g.fillText(a, 0, -78); let s = 128; g.font = `900 ${s}px Inter`; while (g.measureText(b).width > 270) { s -= 4; g.font = `900 ${s}px Inter`; } g.fillText(b, 0, 14); });
const LOOK = {
  otis: { body: '#12B8AA', pattern: 'team', print: ['OTIS'], patCol: '#FFFFFF', hat: 'nightcap', hatCol: '#7A3FF2', extra: ['blush'] },
  den: { body: '#FFC61A', gown: '#FFC61A', hat: 'bun', hatCol: '#FF6A1A', neck: 'scarf', neckCol: '#FF2F8E', extra: ['glasses'] },
  t1: { body: '#F4F4F8', pattern: 'stripes', patCol: '#2A2740', hat: 'beanie', hatCol: '#E8152F', extra: ['mask'] }, t2: { body: '#F4F4F8', pattern: 'stripes', patCol: '#2A2740', hat: 'beanie', hatCol: '#2FA84A', extra: ['mask', 'freckles'] },
  man: { body: '#FF8A1F', pattern: 'overalls', patCol: '#1F7A3A', hat: 'cap', hatCol: '#1F7A3A', extra: ['mustache'] }, a: { body: '#FF5FA8', hat: 'bob', hatCol: '#5A2F1A', extra: [] }, b: { body: '#3F7BFF', hat: 'quiff', hatCol: '#2A2140', extra: ['glasses'] },
};
export function buildShots(E) {
  const S = [], CUES = []; let pending = null, scene = null; const GL = document.getElementById('gl');
  const flush = () => { if (pending) { E.render(scene, cam, pending); pending = null; } };
  const add = (id, at, note, fn) => S.push({ id, at, note, draw(lt, d, t, blit) { pending = null; fn(lt, d, t, () => { flush(); blit(); }); flush(); } });
  const cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06), nth = (l, k) => T.words.filter((w) => w.line === l)[k].s - 0.05;
  const cam = camera(50), Y = yard(E, 'day'), N = yard(E, 'night'), D = yard(E, 'dawn'), U = dump(E), O = room(E, 'otis'), G = room(E, 'denise'), B = room(E, 'bed');
  const mk = (X, names) => { const o = {}; names.forEach((k) => { o[k] = new Toon({ ...LOOK[k], extra: [...LOOK[k].extra] }, { height: 1.75, res: 2 }); }); o.r = new Card(raccoonDraw, { cw: 512, ch: 512, size: .82, foot: 42, res: 1.3 }); o.r.blob.visible = false; Object.values(o).forEach((q) => X.scene.add(q.group)); return o; };
  const y = mk(Y, ['otis', 'den', 'a', 'b']), n = mk(N, ['otis', 'den', 't1', 't2']), w = mk(D, ['otis', 'den']), u = mk(U, ['otis', 'man']), o = mk(O, ['otis']), g = mk(G, ['den']), b = mk(B, ['otis']);
  const shoot = (ps, from, to, a1, a2, k, q = {}) => { const f = q.fov || 50; cam.aspect = q.aspect || 1080 / 1920; cam.fov = f; cam.updateProjectionMatrix(); cam.position.copy(to ? mix(from, to, k) : from); const tg = (a2 ? mix(a1, a2, k) : a1).clone(); if (q.yaw) cam.position.sub(tg).applyAxisAngle(V3(0, 1, 0), q.yaw).add(tg); cam.lookAt(tg); if (q.roll) cam.rotateZ(q.roll); ps.forEach((p) => p.face(cam)); cam.updateMatrixWorld(); pending = { exposure: 1.08, sat: 1.2, warm: 0.02, bloom: 0.05, aperture: 0.0004, maxblur: 0.004, ...q, focus: q.focus ?? cam.position.distanceTo(tg) }; };
  const go = (X, ps, t) => { scene = X.scene; X.reset(t); Object.values(ps).forEach((q) => { q.group.visible = false; q.group.scale.setScalar(1); q.blob.visible = true; }); };
  const show = (q, x, yy, z, st, sc = 1, blob = true) => { q.group.visible = true; q.group.scale.setScalar(sc); q.at(x, yy, z); q.blob.visible = blob; q.set(st); return q; };
  const vis = (ps) => Object.values(ps).filter((q) => q.group.visible), pj = (v) => { const q = v.clone().project(cam); return [(q.x * .5 + .5) * 1080, (.5 - q.y * .5) * 1920]; };
  const K = (lt, d) => eo(clamp(lt / d)), lin = (lt, d) => clamp(lt / d), pop = (lt, dd = 0) => (lt < dd ? 0 : eob(clamp((lt - dd) / 0.18))), talk = (t) => 0.35 + 0.4 * Math.abs(Math.sin(t * 17));
  const pill = (text, x, yy, bg = '#FFE14A', fg = INK, sc = 1, size = 64, rot = 0) => { if (sc <= 0.01) return; ctx.save(); ctx.font = `900 ${size}px Inter`; const ww = ctx.measureText(text).width + size * 1.1; ctx.translate(x, yy); ctx.rotate(rot); ctx.scale(sc, sc); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.roundRect(-ww / 2 + 6, -size * 0.72, ww, size * 1.5, size * 0.75); ctx.fill(); ctx.fillStyle = bg; ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.beginPath(); ctx.roundRect(-ww / 2, -size * 0.8, ww, size * 1.5, size * 0.75); ctx.fill(); ctx.stroke(); ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, -size * 0.05); ctx.restore(); };
  const note = (x, yy, s, rot, col) => { ctx.save(); ctx.translate(x, yy); ctx.rotate(rot); ctx.scale(s, s); ctx.lineJoin = ctx.lineCap = 'round'; const p = () => { ctx.beginPath(); ctx.ellipse(0, 0, 26, 19, -.4, 0, 7); ctx.moveTo(22, -6); ctx.lineTo(22, -100); ctx.lineTo(64, -78); }; p(); ctx.strokeStyle = INK; ctx.lineWidth = 34; ctx.stroke(); p(); ctx.strokeStyle = ctx.fillStyle = col; ctx.lineWidth = 15; ctx.stroke(); ctx.beginPath(); ctx.ellipse(0, 0, 26, 19, -.4, 0, 7); ctx.fill(); ctx.restore(); };
  const notes = (t, cx, cy, m = 8, sc = 1) => { for (let i = 0; i < m; i++) { const v = (t * .9 + rnd(i)) % 1, a = rnd(i * 3) * 6.283; note(cx + Math.cos(a) * (120 + v * 420) * sc, cy + Math.sin(a) * (90 + v * 380) * sc - v * 120, (.7 + rnd(i * 5) * .7) * Math.sin(Math.PI * Math.min(1, v + .15)), Math.sin(t * 9 + i) * .4, ['#FF4FA3', '#7CFF6B', '#FFE14A', '#5AE0FF'][i % 4]); } };
  const kernels = (t, p, m = 12, s = 1) => { for (let i = 0; i < m; i++) { const v = (t * 1.5 + rnd(i)) % 1, a = (rnd(i * 3) - .5) * 2, x = p[0] + a * 260 * v * s, yy = p[1] - (520 * v - 640 * v * v) * s * (1 + rnd(i * 7) * .4); ctx.fillStyle = '#FFF3B8'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(x, yy, 17 * s, 0, 7); ctx.arc(x + 16 * s, yy + 6 * s, 13 * s, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(x + 4 * s, yy + 2 * s, 12 * s, 0, 7); ctx.fill(); } };
  const rac = (X, ps, st, x = .3, sc = 1) => { X.P.updateMatrixWorld(true); const v = X.P.localToWorld(V3(x, 1.27, -.12)); show(ps.r, v.x, v.y, v.z, st, sc, false); };
  // thieves with the piano over their heads
  const heist = (t, z = -.5, x0 = 0, st = {}) => { const ph = t * 9, wob = Math.sin(ph) * .035; show(n.t1, x0 - .5, 0, z, { mood: 'worried', legs: 'walk', phase: ph, armL: [160, 6], armR: [168, 0], sweat: 1, look: [.3, -.7], bob: Math.abs(Math.sin(ph)) * -8, ...st }, 1); show(n.t2, x0 + .52, 0, z, { mood: 'angry', legs: 'walk', phase: ph + 1.5, armL: [168, 0], armR: [160, 6], sweat: 1, look: [-.3, -.7], ...st }, 1); N.P.position.set(x0, 1.66 + Math.abs(Math.sin(ph)) * .03, z - .02); N.P.rotation.set(.3, 0, .07 + wob); };
  const fan = (t, x, z, st = {}, sc = 1) => { N.C.visible = true; N.C.position.set(x, 0, z); show(n.otis, x, 0, z + .02, { legs: 'sit', mood: 'laugh', look: [.4, -.7], armL: [138 + Math.sin(t * 15) * 16, 12], armR: [58, 96], holdL: flag, holdR: popcorn, bob: -Math.abs(Math.sin(t * 13)) * 16, ...st }, sc, false); };
  // 0 · This guy's CHEERING...
  add('F00', 0, 'FRAME 0: Otis cheers in a lawn chair while two masked thieves carry his red piano', (lt, d, t, blit) => {
    go(N, n, t); heist(t, -.7, .16); N.S.visible = false; fan(t, -.13, 1.1); shoot(vis(n), V3(.1, 1.75, 4.3), V3(.06, 1.7, 4.05), V3(.04, 1.5, 0), null, lin(lt, d)); blit(); const p = pj(V3(.2, 1.1, 1.1)); kernels(t + .5, p, 4, .8);
  }); cue(0, 'jangle', { dur: 1.4, gain: .9 }); cue(0.1, 'sparkle', { gain: .3 });
  add('F01', nth(0, 2), 'close: Otis screaming with joy', (lt, d, t, blit) => {
    go(N, n, t); heist(t, -2.0, .75); N.S.visible = false; fan(t, 0, .8, { look: [.3, -.4], mood: 'laugh' }, 1.1); shoot(vis(n), V3(-.5, 1.25, 3.9), V3(-.25, 1.25, 3.3), V3(.04, 1.05, .8), null, K(lt, d), { roll: -.05 }); blit(); kernels(t, [700, 900], 12, 1.2);
  });
  add('F02', cut(1), 'low: thieves stagger, piano slides', (lt, d, t, blit) => {
    go(N, n, t); heist(t * 1.15, -.2, lerp(.35, -.05, lin(lt, d))); rac(N, n, { mood: 'shock' }, .35); N.S.visible = false; shoot(vis(n), V3(-.7, .55, 3.9), V3(-.35, .6, 3.6), V3(0, 1.62, -.2), null, lin(lt, d), { roll: .05, fov: 54 }); blit();
  }); cue(cut(1), 'thud', { gain: .6 }); cue(cut(1) + .35, 'thud', { gain: .5 });
  add('F03', nth(1, 4), 'the piano, tilting, raccoon on top', (lt, d, t, blit) => {
    go(N, n, t); heist(t, -.5, 0); N.P.rotation.z = -.12 + Math.sin(t * 9) * .05; rac(N, n, { mood: 'happy', wave: 1, t }, -.1); N.S.visible = false; shoot(vis(n), V3(.9, 2.0, 3.0), V3(.65, 2.1, 2.7), V3(0, 2.15, -.5), null, K(lt, d)); blit();
  }); cue(nth(1, 5), 'plonk', { gain: .8 });
  // 2 · The piano came with the house.
  add('F04', cut(2), 'inside: new keys, old piano, cobweb', (lt, d, t, blit) => {
    go(O, o, t); O.P.position.set(.35, 0, -.9); O.P.web(true); show(o.otis, -.55, 0, .1, { mood: 'happy', look: [.8, 0], armR: [112, 20], armL: [24, 100], holdR: PROPS.key, blink: blink(t) }, 1.05); shoot(vis(o), V3(-.7, 1.6, 4.4), V3(-.3, 1.5, 3.8), V3(.02, 1.15, -.3), null, K(lt, d)); blit();
  }); cue(cut(2) + .1, 'ding', { gain: .6 });
  add('F05', nth(2, 3), 'he looks at it: dust', (lt, d, t, blit) => {
    go(O, o, t); O.P.web(true); O.P.position.set(0, 0, -.7); show(o.otis, -.5, 0, -1.15, { mood: 'neutral', look: [.8, .5] }, 1.05); shoot(vis(o), V3(.9, 1.5, 2.6), V3(.6, 1.4, 2.2), V3(-.05, 1.0, -.7), null, K(lt, d)); blit(); for (let i = 0; i < 16; i++) { ctx.fillStyle = `rgba(255,255,255,${.7 * (1 - lin(lt, 1))})`; ctx.beginPath(); ctx.arc(540 + (rnd(i) - .5) * 900, 600 + (rnd(i * 3) - .5) * 700 - lt * 60, 5 + rnd(i * 5) * 9, 0, 7); ctx.fill(); }
  });
  // 3 · Eighty-eight keys. ALL of them wrong.
  add('F06', cut(3), 'he presses the keys', (lt, d, t, blit) => {
    go(O, o, t); O.P.position.set(0, 0, 0); O.P.web(true); O.P.keys(t, 1); show(o.otis, .1, .42, -.52, { mood: 'happy', look: [0, .8], armL: [40, -30], armR: [40, -30] }, 1.0, false); shoot(vis(o), V3(.7, 1.9, 2.4), V3(.4, 1.85, 2.0), V3(.04, 1.2, 0), null, K(lt, d)); blit();
  }); cue(nth(3, 1), 'plonk', { gain: .8 });
  add('F07', nth(3, 2), 'BLAM: keys jump, frames shake, his face', (lt, d, t, blit) => {
    go(O, o, t); O.P.position.set(0, 0, 0); O.P.keys(t, 2); O.shake(t, 1.4); show(o.otis, .1, .42, -.52, { mood: 'dizzy', armL: [118, 118], armR: [118, 118], bob: Math.sin(t * 60) * 5 }, 1.0, false); shoot(vis(o), V3(-.2, 1.7, 2.3), V3(-.1, 1.65, 1.9), V3(.04, 1.35, 0), null, K(lt, d), { roll: Math.sin(t * 34) * .02 }); blit(); notes(t, 560, 800, 9);
  }); cue(nth(3, 2), 'plonk', { gain: 1.2 }); cue(nth(3, 4), 'plonk', { gain: 1.1 });
  // 4 · The dump wants FOUR hundred bucks.
  add('F08', cut(4), 'dump man holds out his hand', (lt, d, t, blit) => {
    go(U, u, t); U.P.position.set(-.95, 0, -1.0); U.P.rotation.y = .3; show(u.man, .38, 0, .2, { mood: 'smug', armL: [84 + Math.sin(t * 12) * 5, 8], armR: [30, 104], look: [-.8, 0], talk: talk(t) }, 1.12); show(u.otis, -.72, 0, .5, { mood: 'worried', look: [.8, 0] }, 1.0); shoot(vis(u), V3(.5, 1.5, 4.7), V3(.2, 1.5, 4.2), V3(-.1, 1.3, 0), null, K(lt, d)); blit();
  });
  add('F09', nth(4, 3), '$400, Otis turns out his pockets', (lt, d, t, blit) => {
    go(U, u, t); U.P.position.set(.65, 0, -1.2); show(u.otis, 0, 0, .3, { mood: 'shock', armL: [44, 30], armR: [44, 30], bob: Math.sin(t * 40) * 3 }, 1.15); shoot(vis(u), V3(-.4, 1.5, 3.8), V3(-.15, 1.45, 3.2), V3(.02, 1.3, .3), null, K(lt, d)); blit(); pill('$400', 540, 270, '#E8152F', '#FFFFFF', pop(lt, .02), 210, -.05);
  }); cue(nth(4, 3), 'stamp', { gain: .8 });
  // 5 · So he puts out a sign. FREE.
  const lawn = (t, top = 'PIANO', big = 'FREE', bg = '#FFE14A') => { Y.P.position.set(-.35, 0, -.4); Y.S.text(top, big, bg); Y.S.position.set(.5, 0, .5); };
  add('F10', cut(5), 'lawn: he hammers the sign in', (lt, d, t, blit) => {
    go(Y, y, t); lawn(t); const h = Math.abs(Math.sin(t * 9)); Y.S.position.y = -.05 - lin(lt, d) * .1; show(y.otis, -.35, 0, .75, { mood: 'happy', look: [.8, -.1], armR: [lerp(100, 160, h), 0], armL: [24, 90], holdR: hammer }, 1.05); shoot(vis(y), V3(.7, 1.6, 4.9), V3(.4, 1.5, 4.3), V3(.08, 1.15, 0), null, K(lt, d)); blit();
  }); [.1, .45, .8].forEach((q) => cue(cut(5) + q, 'tock', { gain: .8 }));
  add('F11', nth(5, 6), 'FREE', (lt, d, t, blit) => {
    go(Y, y, t); lawn(t); show(y.otis, .5, 0, .1, { mood: 'proud', armL: [150, 14], armR: [150, 14] }, 1.22); shoot(vis(y), V3(.7, 1.5, 3.8), V3(.62, 1.5, 3.4), V3(.5, 1.4, .4), null, K(lt, d)); blit();
  }); cue(nth(5, 6), 'ding', { gain: .8 });
  // 6 · Week one? A RACCOON moves in.
  add('F12', cut(6), 'week one: nobody', (lt, d, t, blit) => {
    go(Y, y, t); lawn(t); Y.P.web(true); shoot([], V3(-.7, 1.4, 4.4), V3(-.4, 1.3, 4.0), V3(.05, .95, 0), null, lin(lt, d), { yaw: -0.45 }); blit(); pill('WEEK 1', 540, 270, '#FFFFFF', INK, pop(lt, .02), 130, -.04);
  }); cue(cut(6), 'crickets', { dur: .7, gain: 1.2 });
  add('F13', nth(6, 3), 'a raccoon pops out of the top', (lt, d, t, blit) => {
    go(Y, y, t); lawn(t); Y.P.web(true); Y.S.visible = false; const k = eob(clamp(lt / .22)); rac(Y, y, { mood: 'happy', wave: 1, t }, .05, 1.25); y.r.group.position.y -= (1 - k) * .8; shoot(vis(y), V3(.3, 1.8, 2.7), V3(.0, 1.75, 2.3), V3(-.25, 1.45, -.4), null, K(lt, d)); blit();
  }); cue(nth(6, 3) + .02, 'boing', { gain: .9 }); cue(nth(6, 4), 'squeak', { gain: .5 });
  // 7 · Week two? People leave him THEIR junk.
  add('F14', cut(7), 'week two: a couple dumps a toilet', (lt, d, t, blit) => {
    go(Y, y, t); lawn(t); Y.P.position.x = -.1; Y.S.position.set(.95, 0, .1); Y.junk(lt > .75 ? 3 : lt > .4 ? 2 : 1); rac(Y, y, { mood: 'shock', lx: -.8 }, .1); show(y.a, -.5, 0, 1.4, { mood: 'sly', look: [.8, 0], legs: 'walk', phase: t * 11, armR: [80, 10] }, 1.0); shoot(vis(y), V3(-.3, 1.7, 5.6), V3(-.1, 1.6, 5.1), V3(.05, 1.1, 0), null, K(lt, d)); blit(); pill('WEEK 2', 540, 270, '#FFFFFF', INK, pop(lt, .02), 130, .04);
  }); cue(cut(7) + .4, 'thud', { gain: .7 }); cue(cut(7) + .75, 'clunk', { gain: .7 });
  add('F15', nth(7, 5), 'the pile, Otis behind it', (lt, d, t, blit) => {
    go(Y, y, t); lawn(t); Y.P.position.x = 0; Y.S.visible = false; Y.junk(6); Y.P.web(true); rac(Y, y, { mood: 'calm' }, -.35); show(y.otis, .3, 0, -.75, { mood: 'tired', look: [0, .5], bob: -170 }, 1.15); shoot(vis(y), V3(.4, 1.9, 4.8), V3(.2, 1.8, 4.2), V3(0, 1.05, 0), null, K(lt, d), { yaw: -0.55 }); blit();
  }); cue(nth(7, 5), 'slam', { gain: .6 });
  // 8-9 · Denise
  add('F16', cut(8), 'Denise over the fence', (lt, d, t, blit) => {
    go(Y, y, t); lawn(t); Y.P.position.set(.2, 0, -1.4); Y.S.visible = false; Y.jg.position.set(.2, 0, -1.4); Y.junk(6); show(y.den, 2.55, 0, -1.7, { mood: 'laugh', armL: [110, 20], armR: [30, 100], look: [-.8, 0], bob: Math.sin(t * 26) * 8 }, 1.15); shoot(vis(y), V3(.9, 1.5, 2.9), V3(1.3, 1.5, 2.3), V3(2.2, 1.2, -1.8), null, K(lt, d)); blit(); Y.jg.position.set(0, 0, 0);
  });
  add('F17', cut(9), 'close: Denise howls', (lt, d, t, blit) => {
    go(Y, y, t); lawn(t); show(y.den, 2.5, 0, -1.5, { mood: lt > .55 ? 'laugh' : 'smug', armL: [86, 6 + Math.sin(t * 20) * 6], armR: [40, 110], look: [-.6, 0], talk: talk(t) }, 1.15); shoot(vis(y), V3(2.1, 1.6, 1.6), V3(2.25, 1.6, 1.1), V3(2.42, 1.42, -1.5), null, K(lt, d)); blit();
  }); cue(cut(9) + .1, 'squeak', { gain: .5 });
  add('F18', nth(9, 4), 'Otis in the junk, a banana peel lands on him', (lt, d, t, blit) => {
    go(Y, y, t); lawn(t); Y.S.visible = false; Y.P.position.set(.3, 0, -.9); Y.jg.position.set(.1, 0, -.7); Y.junk(6); show(y.otis, 0, 0, .75, { mood: 'tired', look: [.7, 0], armL: [14, 4], armR: [14, 4], blink: blink(t, 1.4) }, 1.12); shoot(vis(y), V3(-.4, 1.5, 4.2), V3(-.2, 1.5, 3.6), V3(0, 1.3, .75), null, K(lt, d), { yaw: 0.5 }); blit(); Y.jg.position.set(0, 0, 0);
  });
  // 10 · So he changes ONE thing. The SIGN.
  add('F19', cut(10), 'an idea: he raises a red brush', (lt, d, t, blit) => {
    go(Y, y, t); lawn(t); Y.S.position.set(.55, 0, -1.0); Y.P.position.set(-.75, 0, -1.5); show(y.otis, -.1, 0, 1.0, { mood: 'sly', look: [.3, 0], armR: [116, 30], armL: [30, 104], holdR: brush }, 1.15); shoot(vis(y), V3(.4, 1.5, 4.4), V3(.15, 1.55, 3.6), V3(.04, 1.38, 1.0), null, K(lt, d)); blit();
  }); cue(cut(10) + .05, 'pop', { gain: .7 });
  add('F20', nth(10, 5), 'he paints; we do not see it yet', (lt, d, t, blit) => {
    go(Y, y, t); lawn(t); Y.S.position.set(.15, 0, .7); Y.S.rotation.y = Math.PI; show(y.otis, .0, 0, .1, { mood: 'sly', look: [.3, .5], armR: [70 + Math.sin(t * 20) * 14, 20], holdR: brush }, 1.25); shoot(vis(y), V3(.3, 1.6, 4.0), V3(.15, 1.55, 3.5), V3(.08, 1.35, .4), null, K(lt, d), { yaw: -0.5 }); blit();
  }); cue(nth(10, 5), 'rustle', { dur: .6, gain: .9 });
  // 11 · Nine hundred dollars.
  add('F21', cut(11), '$900', (lt, d, t, blit) => {
    go(Y, y, t); lawn(t, 'PIANO', '$900', '#FFFFFF'); Y.S.scale.setScalar(1 + .12 * Math.exp(-lt * 9)); show(y.otis, .5, 0, .1, { mood: 'proud', armL: [30, 104], armR: [120, 20], holdR: brush }, 1.22); shoot(vis(y), V3(.3, 1.5, 3.6), V3(.42, 1.46, 3.0), V3(.5, 1.36, .4), null, K(lt, d)); blit();
  }); cue(cut(11), 'stamp', { gain: 1 }); cue(nth(11, 2), 'chime', { gain: .6 });
  // 12 · Same piano. Same raccoon.
  add('F22', cut(12), 'same piano, cobweb and all', (lt, d, t, blit) => {
    go(Y, y, t); lawn(t, 'PIANO', '$900', '#FFFFFF'); Y.P.web(true); shoot([], V3(-.7, 1.4, 4.0), V3(-.45, 1.3, 3.6), V3(.05, .98, 0), null, lin(lt, d), { yaw: 0.6 }); blit();
  }); cue(cut(12) + .3, 'plonk', { gain: .5 });
  add('F23', nth(12, 2), 'same raccoon, now in a bow tie', (lt, d, t, blit) => {
    go(Y, y, t); lawn(t, 'PIANO', '$900', '#FFFFFF'); Y.P.web(true); Y.S.visible = false; rac(Y, y, { mood: 'cool', bow: 1 }, .05, 1.25); shoot(vis(y), V3(.2, 1.75, 2.6), V3(-.1, 1.75, 2.1), V3(-.27, 1.5, -.4), null, K(lt, d)); blit();
  }); cue(nth(12, 2), 'pop', { gain: .8 });
  // 13 · GONE by midnight.
  add('F24', cut(13), 'night: flat patch of grass, sign gone sideways', (lt, d, t, blit) => {
    go(N, n, t); N.P.visible = false; N.dent.visible = true; N.dent.position.set(-.25, 0, -.2); N.S.text('PIANO', '$900', '#FFFFFF').position.set(.4, 0, .3); N.S.rotation.z = -.14; shoot([], V3(-.5, 1.9, 4.6), V3(-.3, 1.7, 4.0), V3(.05, .85, 0), null, K(lt, d), { yaw: -0.6 }); blit(); pill('11:58 PM', 540, 270, '#2A2740', '#FFE14A', pop(lt, .02), 120, -.03);
  }); cue(cut(13), 'whistle', { gain: .5 });
  add('F25', nth(13, 2), 'Otis, happiest man alive', (lt, d, t, blit) => {
    go(N, n, t); N.P.visible = false; N.S.visible = false; N.dent.visible = true; N.dent.position.set(.2, 0, -.6); const j = Math.abs(Math.sin(t * 8)); show(n.otis, 0, j * .22, .6, { mood: 'laugh', legs: 'jump', armL: [150, 10], armR: [150, 10] }, 1.12); shoot(vis(n), V3(.3, 1.3, 4.4), V3(.1, 1.3, 3.9), V3(0, 1.25, .5), null, K(lt, d), { yaw: 0.5 }); blit();
  }); cue(nth(13, 2), 'boing', { gain: .7 });
  // 14 · Because FREE says... what's WRONG with it?
  const free = (t, z = 0) => { Y.S.text('PIANO', 'FREE').position.set(.95, 0, .25); Y.P.position.set(.05, 0, -.6); Y.P.web(true); Y.junk(4); };
  add('F26', cut(14), 'a couple stops: FREE', (lt, d, t, blit) => {
    go(Y, y, t); free(t); show(y.a, -.95, 0, .9, { mood: 'worried', look: [.8, 0], armR: [30, 110], armL: [10, 6] }, 1.05); show(y.b, -.22, 0, 1.15, { mood: 'worried', look: [.8, 0], armR: [88, 0], armL: [10, 6] }, 1.05); rac(Y, y, { mood: 'calm', lx: -.8 }, .25); shoot(vis(y), V3(.35, 1.6, 5.4), V3(.28, 1.55, 4.9), V3(.2, 1.15, 0), null, K(lt, d), { yaw: 0.35 }); blit();
  });
  add('F27', nth(14, 3), 'close: they squint, hold their noses', (lt, d, t, blit) => {
    go(Y, y, t); free(t); Y.S.visible = false; rac(Y, y, { mood: 'shock' }, 0); show(y.a, -.4, 0, .9, { mood: 'angry', look: [.2, .3], armR: [54, 122], armL: [10, 6], talk: talk(t) * .7 }, 1.08); show(y.b, .42, 0, .8, { mood: 'shock', look: [-.8, 0], armL: [40, 118], armR: [10, 6] }, 1.08); shoot(vis(y), V3(-.2, 1.6, 4.1), V3(-.05, 1.6, 3.6), V3(0, 1.36, .8), null, K(lt, d)); blit(); [[250, 330, -.2], [540, 250, .05], [830, 340, .2]].forEach(([x, yy, r], i) => { ctx.save(); ctx.translate(x, yy); ctx.rotate(r + Math.sin(t * 6 + i) * .08); ctx.scale(pop(lt, .1 + i * .12), pop(lt, .1 + i * .12)); ctx.font = '900 230px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 34; ctx.strokeStyle = INK; ctx.strokeText('?', 0, 0); ctx.fillStyle = ['#FF4FA3', '#FFE14A', '#7CFF6B'][i]; ctx.fillText('?', 0, 0); ctx.restore(); });
  }); cue(nth(14, 3) + .1, 'pop', { gain: .6 });
  // 15 · Nine hundred says... TREASURE.
  add('F28', cut(15), 'two thieves behind the bush see $900', (lt, d, t, blit) => {
    go(N, n, t); N.S.text('PIANO', '$900', '#FFFFFF').position.set(.62, 0, .5); N.P.position.set(.5, 0, -1.6); const k = eob(clamp(lt / .3)); show(n.t1, -.72, lerp(-.8, 0, k), .1, { mood: 'shock', look: [.8, 0], armR: [90, 4], armL: [20, 10] }, 1.1); show(n.t2, .05, lerp(-.8, 0, clamp(k * .9)), -.3, { mood: 'shock', look: [.8, 0], armR: [20, 10], armL: [90, 40] }, 1.1); shoot(vis(n), V3(0, 1.5, 4.8), V3(.08, 1.5, 4.4), V3(.16, 1.2, 0), null, K(lt, d), { yaw: -0.45 }); blit();
  }); cue(cut(15) + .05, 'gasp', { dur: .5, gain: .8 });
  add('F29', nth(15, 3), 'they hug it: golden rays', (lt, d, t, blit) => {
    go(N, n, t); N.S.visible = false; N.rays(t); N.P.web(true); N.P.position.set(0, 0, -.2); rac(N, n, { mood: 'cool', bow: 1 }, 0, 1.1); show(n.t1, -.86, 0, .25, { mood: 'laugh', lean: 12, armR: [86, 10], armL: [60, 40] }, 1.05); show(n.t2, .86, 0, .25, { mood: 'laugh', lean: -12, armL: [86, 10], armR: [60, 40] }, 1.05); shoot(vis(n), V3(0, 1.35, 5.0), V3(0, 1.3, 4.5), V3(0, 1.2, 0), null, K(lt, d)); blit(); for (let i = 0; i < 9; i++) { const v = (t * 1.3 + rnd(i)) % 1; ctx.save(); ctx.translate(120 + rnd(i * 3) * 840, 250 + rnd(i * 7) * 800); ctx.rotate(t + i); const s = 70 * Math.sin(v * Math.PI); ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); for (let j = 0; j < 8; j++) ctx.lineTo(Math.cos(j * .785) * (j % 2 ? s * .25 : s), Math.sin(j * .785) * (j % 2 ? s * .25 : s)); ctx.fill(); ctx.restore(); }
  }); cue(nth(15, 3), 'chime', { gain: 1 }); cue(nth(15, 3) + .1, 'sparkle', { gain: .5 });
  // 16 · So if nobody wants your free stuff, put a PRICE on it.
  const half = (X, ps, yy, f, cfg) => { f(); shoot(vis(ps), ...cfg, { fov: 42, aspect: 1080 / 960, aperture: 0 }); E.render(scene, cam, pending); pending = null; ctx.drawImage(GL, 0, 0, GL.width, GL.height, 0, yy, 1080, 960); };
  const split = (t, k) => { const c = [V3(0, 1.45, 5.0 - k * .35), null, V3(0, 1.0, 0), null, 0]; half(Y, y, 0, () => { go(Y, y, t); free(t); Y.junk(6); Y.S.position.set(-.95, 0, .9); show(y.otis, .5, 0, .5, { mood: 'tired', legs: 'stand', armL: [20, 110], armR: [14, 6], blink: blink(t) }, .98); rac(Y, y, { mood: 'calm' }, -.1); }, c); half(N, n, 960, () => { go(N, n, t); N.rays(t); N.S.text('PIANO', '$900', '#FFFFFF').position.set(-.95, 0, .9); N.P.position.set(.2, .16 + Math.abs(Math.sin(t * 10)) * .08, -.3); N.P.rotation.z = Math.sin(t * 10) * .05; show(n.t1, -.5, 0, .1, { mood: 'laugh', armR: [70, 10], legs: 'run', phase: t * 12 }, .95); show(n.t2, 1.2, 0, .1, { mood: 'laugh', armL: [70, 10], legs: 'run', phase: t * 12 }, .95); rac(N, n, { mood: 'cool', bow: 1 }, 0); }, c); ctx.fillStyle = INK; ctx.fillRect(0, 950, 1080, 20); };
  add('F30', cut(16), 'split: FREE, junk, nobody / $900, thieves', (lt, d, t, blit) => { split(t, K(lt, d)); }); cue(cut(16), 'pop', { gain: .7 });
  add('F31', nth(16, 7), 'Otis slaps price tags on things', (lt, d, t, blit) => {
    go(Y, y, t); lawn(t, 'JUNK', '$250', '#FFFFFF'); Y.P.visible = false; Y.jg.position.set(.1, 0, -.6); Y.junk(6); show(y.otis, -.3, 0, .8, { mood: 'happy', look: [.5, 0], armR: [90, 10 + Math.sin(t * 18) * 8], armL: [30, 104], talk: talk(t) }, 1.1); shoot(vis(y), V3(.5, 1.5, 4.5), V3(.25, 1.45, 3.9), V3(.1, 1.2, .4), null, K(lt, d), { yaw: 0.45 }); blit(); Y.jg.position.set(0, 0, 0); [[880, 330, '$80'], [190, 1130, '$120']].forEach(([x, yy, s], i) => pill(s, x, yy, '#FFE14A', INK, pop(lt, .12 + i * .16), 82, [-.12, .1, -.06][i]));
  }); [.12, .28].forEach((q) => cue(nth(16, 7) + q, 'stamp', { gain: .5 }));
  // 17-18 · Subscribe. It's free. / FINE. Nine hundred.
  add('F32', cut(17), 'Otis holds up SUBSCRIBE: FREE', (lt, d, t, blit) => {
    go(Y, y, t); lawn(t); Y.S.visible = false; Y.P.position.x = .3; rac(Y, y, { mood: 'calm' }, .25); show(y.otis, 0, 0, .9, { mood: lt > 1.25 ? 'worried' : 'happy', armL: [42, -72], armR: [42, -72], look: [0, 0], blink: blink(t, .4) }, 1.15); shoot(vis(y), V3(-.2, 1.45, 4.2), V3(-.05, 1.42, 3.8), V3(0, 1.25, .9), null, K(lt, d), { yaw: -0.5 }); blit(); const p = pj(V3(0, .98, 1.0)); ctx.save(); ctx.translate(p[0], p[1] + 70); ctx.scale(1.75, 1.75); board('SUBSCRIBE', 'FREE', '#FFE14A')(ctx, 0, 0, 0, 1); ctx.restore();
  }); cue(cut(17), 'pop', { gain: .6 }); cue(Le(17) + .05, 'crickets', { dur: .3, gain: 1.1 });
  add('F33', cut(18), 'flips it: SUBSCRIBE $900', (lt, d, t, blit) => {
    go(Y, y, t); lawn(t); Y.S.visible = false; Y.P.position.x = .3; rac(Y, y, { mood: 'shock' }, .25); show(y.otis, 0, 0, .9, { mood: 'sly', armL: [42, -72], armR: [42, -72], look: [0, 0] }, 1.15); shoot(vis(y), V3(.15, 1.42, 3.8), V3(.05, 1.4, 3.4), V3(0, 1.25, .9), null, K(lt, d), { yaw: -0.5 }); blit(); const p = pj(V3(0, .98, 1.0)), f = eob(clamp(lt / .22)); ctx.save(); ctx.translate(p[0], p[1] + 70); ctx.scale(1.95 * Math.max(.05, f), 1.95); board('SUBSCRIBE', '$900', '#FFFFFF')(ctx, 0, 0, 0, 1); ctx.restore();
  }); cue(cut(18), 'stamp', { gain: 1 });
  // 19 · Next morning, Denise runs over.
  add('F34', cut(19), 'dawn: coffee on the empty lawn, Denise sprints in', (lt, d, t, blit) => {
    go(D, w, t); D.P.visible = false; D.dent.visible = true; D.dent.position.set(.3, 0, -1.2); D.S.visible = false; const k = eo(clamp((lt - .45) / .7)); show(w.otis, -.5, 0, .5, { mood: k > .5 ? 'shock' : 'happy', look: [.8, 0], armL: [40, 104], armR: [12, 6], holdL: coffee }, 1.05); show(w.den, lerp(3.2, .48, k), 0, .3, { mood: 'laugh', legs: 'run', phase: t * 15, armL: [120, 20], armR: [130, 10], lean: -6, look: [-.7, 0] }, 1.08); shoot(vis(w), V3(.3, 1.6, 4.9), V3(.1, 1.5, 4.4), V3(0, 1.2, .2), null, K(lt, d), { yaw: -0.45 }); blit();
  }); [.5, .65, .8, .95].forEach((q) => cue(cut(19) + q, 'tock', { gain: .6 }));
  // 20 · Look what I got! HALF price! From two men in masks!
  add('F35', cut(20), 'her living room: THE piano', (lt, d, t, blit) => {
    go(G, g, t); G.P.position.set(.3, 0, -.9); G.P.web(true); rac(G, g, { mood: 'happy', bow: 1, wave: 1, t }, .15); show(g.den, -.55, 0, .1, { mood: 'laugh', armR: [92, 6], armL: [130 + Math.sin(t * 14) * 10, 10], talk: talk(t) }, 1.06); shoot(vis(g), V3(.5, 1.6, 4.4), V3(.25, 1.5, 3.9), V3(0, 1.2, -.3), null, K(lt, d)); blit();
  }); cue(cut(20), 'chime', { gain: .7 });
  add('F36', nth(20, 4), '$450, she is very proud', (lt, d, t, blit) => {
    go(G, g, t); G.P.position.set(.4, 0, -1.0); show(g.den, 0, 0, .3, { mood: 'proud', armR: [120, 30 + Math.sin(t * 16) * 8], armL: [30, 104], talk: talk(t) }, 1.15); shoot(vis(g), V3(-.35, 1.6, 3.9), V3(-.1, 1.55, 3.3), V3(.03, 1.38, .3), null, K(lt, d)); blit(); pill('$450', 540, 260, '#7CFF6B', INK, pop(lt, .05), 180, -.05);
  }); cue(nth(20, 4) + .05, 'ding', { gain: .8 });
  add('F37', nth(20, 6), 'flashback: she pays the two thieves', (lt, d, t, blit) => {
    go(N, n, t); N.S.visible = false; N.P.position.set(.1, 0, -.9); show(n.t1, -.05, 0, -.15, { mood: 'happy', look: [.7, 0], armR: [66, 24], armL: [20, 100] }, 1.05); show(n.t2, -.78, 0, .1, { mood: 'happy', look: [.7, 0], armL: [128, 20 + Math.sin(t * 16) * 14] }, 1.05); show(n.den, .82, 0, .25, { mood: 'happy', look: [-.8, 0], armL: [74, 8], armR: [20, 30], holdL: cashH }, 1.05); shoot(vis(n), V3(-.3, 1.6, 5.0), V3(-.1, 1.55, 4.6), V3(0, 1.15, 0), null, K(lt, d), { yaw: 0.4 }); blit();
  }); cue(nth(20, 6), 'rustle', { dur: .5, gain: .7 });
  // 21 · Now she practices. At SIX a.m.
  add('F38', cut(21), 'Denise hammers the keys, raccoon sings', (lt, d, t, blit) => {
    go(G, g, t); G.P.position.set(0, 0, 0); G.P.keys(t, 2); G.shake(t, 1); rac(G, g, { mood: 'shock', bow: 1 }, .4, .8); show(g.den, -.12, .42, -.5, { mood: 'laugh', armL: [Math.sin(t * 19) > 0 ? 70 : 30, -20], armR: [Math.sin(t * 19) > 0 ? 30 : 70, -20], lean: Math.sin(t * 9) * 6, bob: Math.abs(Math.sin(t * 19)) * -12 }, 1.0, false); shoot(vis(g), V3(.5, 1.75, 3.0), V3(.25, 1.7, 2.6), V3(0, 1.3, -.1), null, K(lt, d)); blit(); notes(t, 540, 760, 9);
  }); cue(cut(21) + .1, 'badelise', { dur: 3.0, gain: 1 });
  add('F39', nth(21, 3), '6:00 AM: Otis in bed, wide awake', (lt, d, t, blit) => {
    go(B, b, t); B.shake(t, 1); const e = lt > 1.25 ? 1 : 0; show(b.otis, 0, .2, -.35, { legs: 'sit', mood: e ? 'tired' : 'shock', armL: [118, 118], armR: [118, 118], look: [0, 0], bob: Math.sin(t * 50) * 4 }, 1.15, false); shoot(vis(b), V3(.2, 1.7, 3.7), V3(.05, 1.6, 2.7), V3(0, 1.25, -.3), null, eio(lin(lt, d))); blit(); pill('6:00 AM', 540, 260, '#2A2740', '#FF5A5A', pop(lt, .02), 140, -.03); notes(t, 700, 700, 5, .9);
  }); cue(nth(21, 3), 'gasp', { dur: .4, gain: .5 });
  // 22 · So tonight... he's got a NEW sign.
  add('F40', cut(22), 'night: he tiptoes over the lawn with a sign on his shoulder', (lt, d, t, blit) => {
    go(N, n, t); N.P.visible = false; N.S.text('PIANO', '?', '#FFFFFF').visible = false; const x = lerp(-.7, .15, lin(lt, d)); show(n.otis, x, 0, .6, { mood: 'sly', look: [.8, 0], legs: 'walk', phase: t * 8, armR: [70, 40], armL: [50, 80], holdR: hammer, bob: Math.sin(t * 8) * 8 }, 1.1); shoot(vis(n), V3(.9, 1.4, 4.6), V3(.9, 1.4, 4.1), V3(.1, 1.2, .3), null, lin(lt, d), { yaw: -0.4 }); blit();
  }); [.1, .45, .8].forEach((q) => cue(cut(22) + q, 'tock', { gain: .5 }));
  add('F41', nth(22, 4), 'he hammers it in at Denise\'s house, back to us', (lt, d, t, blit) => {
    go(N, n, t); N.P.visible = false; const h = Math.abs(Math.sin(t * 9)); N.S.text('PIANO', '$1,200', '#FFFFFF').position.set(4.4, -.3, .5); N.S.rotation.y = Math.PI; show(n.otis, 4.25, 0, 0, { mood: 'happy', look: [.5, .4], armR: [lerp(96, 150, h), 0], holdR: hammer }, 1.3); shoot(vis(n), V3(4.5, 1.6, 4.4), V3(4.4, 1.5, 3.9), V3(4.4, 1.25, 0), null, K(lt, d)); blit();
  }); [.12, .47].forEach((q) => cue(nth(22, 4) + q, 'thud', { gain: .7 }));
  // 23 · Twelve HUNDRED.
  add('F42', cut(23), 'the sign $1,200, thieves pop up behind it, Otis with popcorn', (lt, d, t, blit) => {
    go(N, n, t); N.P.visible = false; N.S.text('PIANO INSIDE', '$1,200', '#FFFFFF').position.set(4.45, .05, 1.0); N.S.scale.setScalar(1.1 + .12 * Math.exp(-lt * 9)); const k = eob(clamp((lt - .3) / .25)); if (lt > .28) { show(n.t1, 3.95, lerp(-.9, .32, k), -.2, { mood: 'laugh', armL: [140, 20] }, 1.15); show(n.t2, 4.85, lerp(-.9, .32, k), -.25, { mood: 'laugh', armR: [140, 20] }, 1.15); } shoot(vis(n), V3(4.5, 1.5, 4.9), V3(4.45, 1.45, 4.3), V3(4.42, 1.25, .3), null, K(lt, d)); blit();
  }); cue(cut(23), 'stamp', { gain: 1 }); cue(cut(23) + .32, 'boing', { gain: .8 });
  add('F43', cut(23) + .78, 'loop: the thieves carry it out again, Otis cheers, same picture as frame 0', (lt, d, t, blit) => {
    go(N, n, t); heist(t, -.7, 4.56); rac(N, n, { mood: 'cool', bow: 1 }, -.2); N.S.visible = false; fan(t, 4.27, 1.1); shoot(vis(n), V3(4.5, 1.75, 4.5), V3(4.46, 1.75, 4.2), V3(4.44, 1.55, 0), null, lin(lt, d)); blit(); kernels(t + .5, pj(V3(4.6, 1.1, 1.1)), 9, .8);
  }); cue(cut(23) + .8, 'jangle', { dur: .75, gain: .9 });
  window.CAPY = (t) => (t >= nth(1, 4) && t < cut(2) ? 1700 : t < nth(0, 2) || t >= cut(23) + .78 ? 1700 : (t >= nth(5, 6) && t < cut(6)) || (t >= cut(11) && t < cut(12)) ? 1640 : t >= cut(3) && t < cut(4) ? 1700 : t >= nth(6, 3) && t < cut(7) ? 1640 : t >= nth(12, 2) && t < cut(13) ? 1640 : t >= cut(16) && t < nth(16, 7) ? 960 : t >= cut(17) && t < cut(19) ? 1560 : 0);
  return { shots: S, cues: CUES };
}
