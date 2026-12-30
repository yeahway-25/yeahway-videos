// SHE DUMPS HER INTERNET EVERY SINGLE YEAR - sets: R restaurant, M sunset meadow, H home, C call room, P porch (split screen), O office
import * as THREE from 'three';
import { ctx, clamp, lerp, eo, eio, eob } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import { Toon, PROPS, INK } from './core/toon.js';
import { Card } from './tigerset.js';
import { meadow } from './core/world.js';
import { V3, rnd, routerDraw, restaurant, home, callroom, porch, office, paper2, cash2 } from './dateset.js';
const mix = (a, b, k) => a.clone().lerp(b, k), blink = (t, off = 0) => (((t + off) % 3.3) < 0.12 ? 1 : 0);
const hold = (f, noDot = true) => { const q = (g, x, y, a, s) => { g.save(); g.translate(x, y); g.strokeStyle = INK; g.lineWidth = 7; g.lineJoin = g.lineCap = 'round'; f(g, s); g.restore(); }; q.noDot = noDot; return q; };
const glassP = (full, rot) => hold((g) => { g.rotate(rot); g.scale(1.25, 1.25); g.lineWidth = 8; const bowl = () => { g.beginPath(); g.moveTo(-40, -118); g.bezierCurveTo(-52, -40, -30, -14, 0, -12); g.bezierCurveTo(30, -14, 52, -40, 40, -118); g.closePath(); }; g.fillStyle = '#FFFFFF'; g.beginPath(); g.moveTo(0, -12); g.lineTo(0, 30); g.stroke(); g.beginPath(); g.ellipse(0, 34, 28, 8, 0, 0, 7); g.fill(); g.stroke(); bowl(); g.fillStyle = '#EAF8FF'; g.fill(); g.save(); g.clip(); g.fillStyle = '#FF2F8E'; g.fillRect(-60, -130, 34, 130); g.restore(); bowl(); g.stroke(); }, false);
const tipped = glassP(0, 1.75);
const offer = hold((g) => paper2(g, 0, -60, '$40', '#12B565', .8), false), cashP = hold((g) => cash2(g, 0, 20, 5, .85), false);
const phone = hold((g) => { g.rotate(.12); g.fillStyle = '#FF2F6E'; g.beginPath(); g.roundRect(-34, -70, 68, 124, 14); g.fill(); g.stroke(); g.fillStyle = '#2A2140'; g.beginPath(); g.arc(0, -46, 9, 0, 7); g.fill(); }, false);
const purse = hold((g) => { g.fillStyle = '#FFC414'; g.lineWidth = 8; g.beginPath(); g.arc(0, 10, 46, Math.PI, 0); g.stroke(); g.beginPath(); g.roundRect(-84, 10, 168, 120, 24); g.fill(); g.stroke(); g.fillStyle = '#E8152F'; g.beginPath(); g.arc(0, 40, 17, 0, 7); g.fill(); g.stroke(); });
const boxP = hold((g) => { g.fillStyle = '#5CCB6B'; g.beginPath(); g.arc(-30, -128, 40, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#FF2F6E'; g.beginPath(); g.roundRect(10, -160, 56, 80, 8); g.fill(); g.stroke(); g.fillStyle = '#D9A066'; g.beginPath(); g.rect(-110, -90, 220, 160); g.fill(); g.stroke(); g.fillStyle = INK; g.font = '900 44px Inter'; g.textAlign = 'center'; g.fillText('DOUG', 0, 8); });
const LOOK = {
  nina: { body: '#12B07A', gown: '#12B07A', hat: 'bob', hatCol: '#FFD84A', extra: ['blush'] }, coat: { body: '#FFC414', gown: '#FFC414', hat: 'bob', hatCol: '#FFD84A', neck: 'scarf', neckCol: '#FF2F6E', extra: ['blush'] },
  doug: { body: '#7A3FF2', pattern: 'stripes', patCol: '#A57BFF', neck: 'tie', neckCol: '#FFC414', extra: ['glasses', 'mustache'], mustacheCol: '#8A4B22' },
  boss: { body: '#2A2F55', hat: 'bun', hatCol: '#8E9AB5', neck: 'collar', extra: ['glasses'] },
  e0: { body: '#FFC21A', hat: 'cap', hatCol: '#E8152F', extra: [] }, e1: { body: '#1FB5B0', hat: 'pigtails', hatCol: '#5A2F1A', band: '#FF2F6E', extra: ['glasses'] }, e2: { body: '#FF6FB5', hat: 'quiff', hatCol: '#2A2140', extra: [] }, e3: { body: '#48B96A', hat: 'beanie', hatCol: '#7A3FF2', extra: ['beard'], beardCol: '#C9702F' },
};
export function buildShots(E) {
  const S = [], CUES = []; let pending = null, scene = null; const GL = document.getElementById('gl');
  const flush = () => { if (pending) { E.render(scene, cam, pending); pending = null; } };
  const add = (id, at, note, fn) => S.push({ id, at, note, draw(lt, d, t, blit) { pending = null; fn(lt, d, t, () => { flush(); blit(); }); flush(); } });
  const cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06), nth = (l, k) => T.words.filter((w) => w.line === l)[k].s - 0.05;
  const cam = camera(50), R = restaurant(E), M = meadow(E, { sunset: true }), H = home(E), C = callroom(E), P = porch(E), O = office(E); M.reset = () => {};
  const BL = { body: '#1E9BFF', bow: '#FFD02E' }, DL = { body: '#1E9BFF', chain: 1, hat: 'top' }, RV = { body: '#FF2F8E', bow: '#2A2140', shades: 1, name: 'NEW!', tip: '#7CFF6B' };
  const wide = (l) => { const f = routerDraw(l); return (g, st) => { g.save(); g.translate(200, 0); f(g, st); g.restore(); }; }; // room for props in the hands
  const mk = (X, names) => { const o = {}; names.forEach((k) => { o[k] = new Toon({ ...LOOK[k], extra: [...LOOK[k].extra] }, { height: 1.75, res: k[0] === 'e' ? 1 : 2 }); }); o.r = new Card(wide(BL), { cw: 1300, ch: 1100, size: 2.0, foot: 50, res: 1.4 }); o.dr = new Card(wide(DL), { cw: 1300, ch: 1100, size: 2.0, foot: 50, res: 1.4 }); o.rv = new Card(wide(RV), { cw: 1300, ch: 1100, size: 2.0, foot: 50, res: 1.4 }); Object.values(o).forEach((q) => X.scene.add(q.group)); return o; };
  const r = mk(R, ['nina', 'coat', 'doug', 'e0', 'e1', 'e2', 'e3']), m = mk(M, ['nina']), h = mk(H, ['nina']), c = mk(C, ['e0', 'e1', 'e2', 'e3']), p = mk(P, ['coat', 'doug']), o_ = mk(O, ['doug', 'boss']);
  const shoot = (ps, from, to, a1, a2, k, o = {}) => { const f = o.fov || 50; cam.aspect = o.aspect || 1080 / 1920; cam.fov = f; cam.updateProjectionMatrix(); cam.position.copy(to ? mix(from, to, k) : from); const tg = (a2 ? mix(a1, a2, k) : a1).clone(); cam.lookAt(tg); if (o.roll) cam.rotateZ(o.roll); ps.forEach((q) => q.face(cam)); cam.updateMatrixWorld(); pending = { exposure: 1.1, sat: 1.18, warm: 0.02, bloom: 0.05, aperture: 0.0004, maxblur: 0.004, ...o, focus: o.focus ?? cam.position.distanceTo(tg) }; };
  const go = (X, ps, t) => { scene = X.scene; X.reset(t); Object.values(ps).forEach((q) => { q.group.visible = false; q.group.scale.setScalar(1); q.blob.visible = true; }); };
  const show = (q, x, y, z, st, sc = 1, blob = true) => { q.group.visible = true; q.group.scale.setScalar(sc); q.at(x, y, z); q.blob.visible = blob; q.set(st); return q; };
  const vis = (o) => Object.values(o).filter((q) => q.group.visible), pj = (v) => { const q = v.clone().project(cam); return [(q.x * .5 + .5) * 1080, (.5 - q.y * .5) * 1920]; };
  const K = (lt, d) => eo(clamp(lt / d)), lin = (lt, d) => clamp(lt / d), pop = (lt, dd = 0) => (lt < dd ? 0 : eob(clamp((lt - dd) / 0.18)));
  const pill = (text, x, y, bg = '#FFE14A', fg = INK, sc = 1, size = 64, rot = 0) => { if (sc <= 0.01) return; ctx.save(); ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(text).width + size * 1.1; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 6, -size * 0.72, w, size * 1.5, size * 0.75); ctx.fill(); ctx.fillStyle = bg; ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.beginPath(); ctx.roundRect(-w / 2, -size * 0.8, w, size * 1.5, size * 0.75); ctx.fill(); ctx.stroke(); ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, -size * 0.05); ctx.restore(); };
  const talk = (t) => 0.35 + 0.4 * Math.abs(Math.sin(t * 17));
  // the water: a fat ink-outlined arc from the glass into his face, with a crown of drops
  const splash = (a, b, t, k = 1, sc = 1) => { splash0([a[0] + 95, a[1] - 5], b, t, k, sc); ctx.save(); ctx.translate(a[0], a[1]); ctx.translate(18, 0); ctx.rotate(.12); ctx.scale(1.6, 1.6); tipped(ctx, 0, 0, 0, 1); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, 0, 17, 0, 7); ctx.fill(); ctx.restore(); };
  const splash0 = (a, b, t, k = 1, sc = 1) => { const [ax, ay] = a, [bx, by] = b, cx = (ax + bx) / 2, cy = Math.min(ay, by) - 40 * sc, at = (u) => [(1 - u) ** 2 * ax + 2 * (1 - u) * u * cx + u * u * bx, (1 - u) ** 2 * ay + 2 * (1 - u) * u * cy + u * u * by]; ctx.save(); ctx.lineCap = ctx.lineJoin = 'round';
    const path = () => { ctx.beginPath(); for (let i = 0; i <= 16; i++) { const u = i / 16 * k, [x, y] = at(u); ctx.lineTo(x, y + Math.sin(u * 14 - t * 30) * 9 * sc); } ctx.stroke(); }; for (const [col, w] of [[INK, 116], ['#FF2F8E', 90], ['#FF9CCB', 32]]) { ctx.strokeStyle = col; ctx.lineWidth = w * sc; path(); }
    if (k > .9) { const N = 13, pt = (i, R) => { const q = i / N * 6.283 + .2; return [bx + Math.cos(q) * R, by + Math.sin(q) * R * .9]; }; ctx.beginPath(); for (let i = 0; i < N; i++) { const R1 = (165 + 50 * Math.sin(i * 5 + t * 24)) * sc, a1 = pt(i, R1), a2 = pt(i + .5, 105 * sc); const a0 = pt(i - .5, 105 * sc), c1 = pt(i - .24, R1 * .78), c2 = pt(i + .24, R1 * .78); if (!i) ctx.moveTo(...a0); ctx.quadraticCurveTo(...c1, ...a1); ctx.quadraticCurveTo(...c2, ...a2); } ctx.closePath(); ctx.fillStyle = '#FF4FA3'; ctx.strokeStyle = INK; ctx.lineWidth = 13 * sc; ctx.fill(); ctx.stroke(); }
    for (let i = 0; i < 12; i++) { const q = rnd(i) * 6.283, u = (t * 2.2 + rnd(i * 3)) % 1, R1 = (170 + u * 250) * sc, x = bx + Math.cos(q) * R1, y = by + Math.sin(q) * R1 * .8 + u * u * 160 * sc, s = (10 + rnd(i * 7) * 15) * sc * (1.2 - u); if (k < .9) break; ctx.fillStyle = '#FF7FBC'; ctx.strokeStyle = INK; ctx.lineWidth = 7 * sc; ctx.beginPath(); ctx.arc(x, y, s, 0, 7); ctx.fill(); ctx.stroke(); } ctx.restore(); };
  const RX = .5, RY = .62, RZ = .22, face = V3(RX, 1.16, RZ + .1);           // her router, on his chair
  const him = (st, sc = .88, x = RX) => show(r.r, x, RY, RZ, { legs: 'sit', ...st }, sc);
  const her = (st, sc = 1.16, x = -.76, z = .1) => show(r.nina, x, 0, z, st, sc);
  const throwG = (t, j = 0) => ({ mood: 'angry', armR: [138 + Math.sin(t * 22) * 3, -14], armL: [-30, 60], lean: 9, look: [.9, .3], scream: 1 });
  const handAt = () => pj(V3(-.76 + .75, 1.54, .16));
  const dougSet = (t, D, B) => { show(r.doug, -.78, 0, -2.55, { mood: 'shock', legs: 'sit', armL: [150, -30], armR: [150, -30], ...D }, 1.08); show(r.dr, .8, .55, -2.5, { legs: 'sit', mood: 'smug', t, ...B }, 1.02); };
  // 0 · She's DUMPING her internet...
  add('F00', 0, 'FRAME 0: she throws a glass of water in the face of a crying WiFi router in a bow tie', (lt, d, t, blit) => {
    go(R, r, t); dougSet(t, {}, { mood: 'shock' }); r.dr.group.visible = r.doug.group.visible = false; her(throwG(t)); him({ mood: 'cry', t, wet: 1, wetCol: '#FF5FAE', aL: 118 + Math.sin(t * 20) * 10, aR: 118 - Math.sin(t * 23) * 10, ant: .3, lean: 5 }); shoot(vis(r), V3(0, 1.45, 4.1), V3(-.02, 1.42, 3.8), V3(-.02, 1.2, 0), null, lin(lt, d)); blit(); const f = pj(face); splash(handAt(), [f[0] - 20, f[1] - 175], t, 1, .82);
  }); cue(0, 'squish', { gain: 1.1 }); cue(0.02, 'gasp', { dur: .7, gain: .7 });
  add('F01', nth(0, 3), 'close: soaked, blubbering', (lt, d, t, blit) => {
    go(R, r, t); him({ mood: 'cry', t, wet: 1, wetCol: '#FF5FAE', tears: 1, ant: .95, aL: 40, eL: 100, aR: 40, eR: 100, bob: Math.sin(t * 30) * 5 }); shoot(vis(r), V3(.3, 1.3, 2.9), V3(.42, 1.25, 2.45), V3(RX, 1.08, RZ), null, K(lt, d)); blit();
  }); cue(nth(0, 3), 'squeak', { gain: .5 });
  add('F02', cut(1), 'wide: whole restaurant stares', (lt, d, t, blit) => {
    go(R, r, t); dougSet(t, {}, { mood: 'shock', aL: 120, aR: 120 }); her({ mood: 'angry', armR: [92, 0], armL: [-50, 95], lean: 6, look: [.9, .1], talk: talk(t) }); him({ mood: 'cry', t, wet: 1, wetCol: '#FF5FAE', tears: 1, ant: .9 }); show(r.e1, -3.2, 0, -1.9, { mood: 'shock', legs: 'sit', armL: [140, 10], armR: [140, 10] }, 1.05); show(r.e2, -1.95, 0, -1.9, { mood: 'shock', legs: 'sit', armL: [140, 10], armR: [140, 10] }, 1.05); shoot(vis(r), V3(1.9, 1.7, 5.3), V3(1.5, 1.9, 6.3), V3(-.1, 1.15, -.4), V3(-.2, 1.35, -.6), K(lt, d), { aperture: 0 }); blit();
  });
  // 2 · Every single YEAR.
  [['2024', 'party', '#FF6FB5', -1], ['2025', 'straw', '#FFE14A', 1], ['2026', 'santa', '#7CFF6B', -1]].forEach(([y, hat, col, s], i) => { const at = i ? nth(2, i) : cut(2); add('F03' + 'abc'[i], at, 'same splash, year ' + y, (lt, d, t, blit) => {
    go(R, r, t); her({ ...throwG(t), mood: ['angry', 'tired', 'smug'][i] }); him({ mood: 'cry', t: t + i, hat, ant: .4, aL: 118, aR: 118, noBow: i === 1, lean: 5 }); shoot(vis(r), V3(s * .4, 1.5, 4.2), V3(s * .3, 1.45, 3.9), V3(-.05, 1.3, 0), null, K(lt, d), { roll: s * .045 }); blit(); const f = pj(face); splash(handAt(), [f[0] - 20, f[1] - 175], t + i, clamp(.45 + lt / .1), .82); pill(y, 540, 250, col, INK, 1 + .25 * Math.exp(-lt * 14), 170, s * .04);
  }); cue(at, 'squish', { gain: .9 }); });
  // 3 · They met at forty bucks a month.
  const heart = (x, y, s, rot = 0) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.fillStyle = '#FF2F6E'; ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(0, 34); ctx.bezierCurveTo(-60, -6, -34, -50, 0, -18); ctx.bezierCurveTo(34, -50, 60, -6, 0, 34); ctx.fill(); ctx.stroke(); ctx.restore(); };
  add('F04', cut(3), 'flashback: running through a sunset meadow hand in hand', (lt, d, t, blit) => {
    go(M, m, t); const z = lerp(-.9, 1.1, lin(lt, d)); show(m.nina, -.55, 0, z, { mood: 'happy', legs: 'run', phase: t * 13, armR: [66, 10], armL: [120 + Math.sin(t * 13) * 15, 10], bob: -Math.abs(Math.sin(t * 13)) * 30 }, 1.05); show(m.r, .72, 0, z, { mood: 'love', t, legs: 'walk', phase: t * 13, aL: 78, eL: 10, aR: 130, eR: 10, wig: 14, bob: -Math.abs(Math.cos(t * 13)) * 50 }, 1); shoot(vis(m), V3(.1, 1.1, 5.2), V3(.05, 1.2, 5.0), V3(.05, 1.15, -.5), null, lin(lt, d)); blit(); for (let i = 0; i < 7; i++) { const u = (t * .7 + rnd(i)) % 1; heart(90 + rnd(i * 3) * 900, 560 - u * 520, 1.1 + rnd(i * 5), Math.sin(t * 4 + i) * .3); }
  }); cue(cut(3) + .05, 'sparkle', { dur: .8, gain: .7 });
  add('F05', nth(3, 3), '$40 a month, heart eyes', (lt, d, t, blit) => {
    go(M, m, t); show(m.r, .1, 0, 0, { mood: 'love', t, aL: 60, eL: 80, aR: 60, eR: 80, wig: 10, bob: Math.sin(t * 9) * 8 }, 1.05); shoot(vis(m), V3(.4, 1.0, 3.5), V3(.2, 1.0, 3.1), V3(.1, 1.0, 0), null, K(lt, d)); blit(); pill('$40', 540, 270, '#7CFF6B', INK, pop(lt, .02), 210, -.05); heart(170, 560 - lt * 80, 1.8, -.2); heart(920, 480 - lt * 110, 1.5, .25);
  }); cue(nth(3, 3) + .02, 'ding', { gain: .9 });
  // 4-5 · Then he got... comfortable.
  const lounge = (t, f, st = {}, n = 0) => { H.boxes(n); show(h.r, 0, .4, .42, { legs: 'sit', mood: 'smug', t, fat: f, noBow: 1, ant: .3 + f * .3, aL: 40, eL: 90, aR: 50, eR: 20, ...st }, 1.08, false); };
  add('F06', cut(4), 'home: he drops into the beanbag', (lt, d, t, blit) => {
    go(H, h, t); const k = clamp(lt / .28); lounge(t, .1, { bob: -420 * (1 - k) ** 2, sq: k >= 1 ? .14 * Math.exp(-(lt - .28) * 7) * Math.cos((lt - .28) * 24) : 0, mood: 'happy' }, 2); shoot(vis(h), V3(-.4, 1.5, 4.3), V3(-.15, 1.4, 3.8), V3(0, 1.0, 0), null, K(lt, d)); blit();
  }); cue(cut(4) + .26, 'thud', { gain: .8 });
  add('F07', nth(4, 4), 'she stands there with a trash bag, he does not move', (lt, d, t, blit) => {
    go(H, h, t); lounge(t, .25, { mood: 'smug', look: [-.8, 0], aR: 150, eR: -80 }, 4); show(h.nina, -1.12, 0, -.7, { mood: 'tired', look: [.9, .2], armL: [30, 100], armR: [30, 100] }, 1.08); shoot(vis(h), V3(.5, 1.3, 4.6), V3(.3, 1.3, 4.1), V3(-.15, 1.02, 0), null, K(lt, d)); blit();
  });
  [[55, .3, 6, '#FFE14A'], [70, .75, 9, '#FF9A1C'], [90, 1.25, 12, '#E8152F']].forEach(([n, f, b, col], i) => { const at = i ? nth(5, i) : cut(5); add('F0' + (8 + i), at, '$' + n + ', fatter', (lt, d, t, blit) => {
    go(H, h, t); const e = Math.exp(-lt * 9) * Math.cos(lt * 30); lounge(t, f + .25 * e, { sq: -.08 * e, mood: i === 2 ? 'happy' : 'smug', talk: i === 2 ? .8 * Math.exp(-lt * 3) : 0, look: [0, 0] }, b); shoot(vis(h), V3([.5, -.5, 0][i], 1.2, 4.3 - i * .1), V3([.3, -.3, 0][i], 1.2, 3.9 - i * .15), V3(0, .98, 0), null, K(lt, d)); blit(); pill('$' + n, 540, 260, col, i === 2 ? '#FFFFFF' : INK, pop(lt, .01) * (1 + i * .12), 200, [-.05, .05, -.04][i]);
  }); cue(at, 'boing', { gain: .6 + i * .15 }); cue(at + .03, 'stamp', { gain: .5 }); });
  // 6 · Same SPEED.
  add('F11', cut(6), 'face to face: the loading circle spins', (lt, d, t, blit) => {
    go(H, h, t); lounge(t, 1.25, { mood: 'bored', look: [0, 0] }, 12); shoot(vis(h), V3(0, 1.25, 3.4), V3(0, 1.2, 3.1), V3(0, 1.12, 0), null, K(lt, d)); blit(); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283 + Math.floor(t * 12) / 10 * 6.283; ctx.fillStyle = `rgba(255,255,255,${.25 + .75 * i / 10})`; ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(540 + Math.cos(a) * 120, 285 + Math.sin(a) * 120, 27, 0, 7); ctx.fill(); ctx.stroke(); }
  }); [0, .16, .32, .48].forEach((x) => cue(cut(6) + x, 'tock', { gain: .5 }));
  // 7 · Doug's horrified.
  const D = (t, d = {}, b = {}) => { R.T1.visible = false; show(r.doug, -.7, 0, -2.45, { legs: 'sit', ...d }, 1.12); show(r.dr, .74, .55, -2.42, { legs: 'sit', mood: 'smug', t, ...b }, 1.04); };
  add('F12', cut(7), 'next table: Doug, hands on his head', (lt, d, t, blit) => {
    go(R, r, t); D(t, { mood: 'shock', armL: [112, 112], armR: [112, 112], look: [0, 0], bob: Math.sin(t * 40) * 4 }, { mood: 'shock', aL: 110, aR: 110 }); shoot(vis(r), V3(-.9, 1.5, 1.2), V3(-.6, 1.5, .7), V3(-.35, 1.18, -2.5), null, K(lt, d)); blit();
  }); cue(cut(7), 'gasp', { dur: .6, gain: .8 });
  // 8 · "Twelve years with MINE! Loyalty pays off!"
  add('F13', cut(8), 'he hugs his router, top hat and gold chain', (lt, d, t, blit) => {
    go(R, r, t); R.T1.visible = R.T2.visible = false; show(r.doug, -.42, 0, -2.45, { legs: 'sit', mood: 'happy', armR: [88, -10], armL: [40, 100], lean: 9, talk: talk(t) }, 1.12); show(r.dr, .5, .55, -2.4, { legs: 'sit', mood: 'smug', t, aL: 30, eL: 60, aR: 60, eR: 70 }, 1.06); shoot(vis(r), V3(.7, 1.5, 1.3), V3(.35, 1.45, .9), V3(.02, 1.18, -2.5), null, K(lt, d)); blit(); pill('12 YEARS', 540, 260, '#FFE14A', INK, pop(lt, .1), 130, -.04);
  });
  add('F14', nth(8, 4), 'close: Doug, finger up, very sure of himself', (lt, d, t, blit) => {
    go(R, r, t); R.T1.visible = R.T2.visible = false; show(r.doug, 0, 0, -2.2, { legs: 'sit', mood: 'proud', armR: [128 + Math.sin(t * 14) * 7, 24], armL: [30, 100], talk: talk(t) }, 1.15); shoot(vis(r), V3(-.4, 1.4, .9), V3(-.15, 1.42, .3), V3(.03, 1.2, -2.2), null, K(lt, d)); blit();
  });
  // 9 · Doug pays one-ten.
  add('F15', cut(9), 'behind him: his router fans out the cash', (lt, d, t, blit) => {
    go(R, r, t); R.T1.visible = R.T2.visible = false; show(r.dr, .1, .55, -2.3, { legs: 'sit', mood: 'happy', t, aL: 100 + Math.sin(t * 16) * 9, eL: 24, aR: 100 - Math.sin(t * 16) * 9, eR: 24, holdL: 'cash', holdR: 'cash', wig: 10, bob: Math.sin(t * 16) * 8 }, 1.08); shoot(vis(r), V3(.5, 1.3, 1.5), V3(.2, 1.25, 1.1), V3(.1, 1.12, -2.3), null, K(lt, d)); blit(); pill('$110', 540, 240, '#E8152F', '#FFFFFF', pop(lt, Math.max(0, nth(9, 2) - cut(9))), 200, -.05);
  }); cue(nth(9, 2), 'ding', { gain: .9 }); cue(cut(9), 'rustle', { dur: .8, gain: .7 });
  // 10 · Loyalty just PAYS.
  add('F16', cut(10), 'Nina to us, deadpan', (lt, d, t, blit) => {
    go(R, r, t); R.T1.visible = false; her({ mood: 'smug', look: [0, 0], armL: [24, 104], armR: [24, 104], blink: blink(t, 1.6), talk: lt < 1.0 ? talk(t) * .7 : 0 }, 1.2, 0, .3); shoot(vis(r), V3(.35, 1.6, 3.6), V3(.08, 1.66, 2.6), V3(0, 1.55, .3), null, eio(clamp(lt / d))); blit();
  }); cue(nth(10, 2), 'stamp', { gain: .7 });
  // 11 · So... three magic words.
  add('F17', cut(11), 'phone comes up, he freezes with a breadstick smile', (lt, d, t, blit) => {
    go(R, r, t); const k = eo(clamp((lt - .15) / .3)); her({ mood: 'sly', look: [.9, 0], armR: [20, 60], armL: [lerp(10, 40, k), lerp(20, 128, k)], holdL: k > .3 ? phone : undefined }, 1.16); him({ mood: lt > .5 ? 'shock' : 'smug', t, look: [-.9, 0], ant: lt > .5 ? -.15 : .3 }, .98); shoot(vis(r), V3(-.5, 1.6, 4.4), V3(-.25, 1.5, 3.8), V3(-.02, 1.2, 0), null, K(lt, d)); blit();
  }); cue(cut(11) + .3, 'click', { gain: .9 }); cue(cut(11) + .5, 'tock', { gain: .7 });
  add('F18', nth(11, 2), 'his face: oh no', (lt, d, t, blit) => {
    go(R, r, t); him({ mood: 'shock', t, look: [-.6, 0], ant: -.2, wig: 9, aL: 60, eL: 110, aR: 60, eR: 110, bob: Math.sin(t * 46) * 5 }); shoot(vis(r), V3(.3, 1.3, 2.7), V3(.45, 1.22, 2.2), V3(RX, .95, RZ), null, K(lt, d)); blit();
  });
  // 12 · "Cancel my service."
  add('F19', cut(12), 'close: she says it into the phone', (lt, d, t, blit) => {
    go(R, r, t); R.T1.visible = false; her({ mood: 'sly', look: [.3, 0], armL: [40, 128], holdL: phone, armR: [12, 10], talk: talk(t) }, 1.2, 0, .3); shoot(vis(r), V3(-.2, 1.68, 3.0), V3(-.05, 1.7, 2.35), V3(-.02, 1.55, .3), null, K(lt, d)); blit();
  }); cue(nth(12, 0), 'click', { gain: .5 });
  // 13-14 · the team
  const agents = (t, st, n0 = 0) => [['e0', -.95, -2.75], ['e1', .95, -2.75], ['e2', -.72, -1.0], ['e3', .72, -1.0]].slice(n0).forEach(([n, x, z], i) => show(c[n], x, 0, z, st(i, t), 1.08));
  const headset = () => ['e0', 'e1', 'e2', 'e3'].forEach((n) => { const q = c[n].group.position; if (!c[n].group.visible) return; const s = 1.08 * .00178, y = q.y + (1000 - 178) * s; const a = pj(V3(q.x, y, q.z)), b = pj(V3(q.x + 138 * s, y, q.z)), R1 = Math.hypot(b[0] - a[0], b[1] - a[1]); ctx.save(); ctx.lineCap = 'round'; for (const [col, w] of [[INK, .2], ['#FF2F6E', .11]]) { ctx.strokeStyle = col; ctx.lineWidth = R1 * w; ctx.beginPath(); ctx.arc(a[0], a[1], R1 * 1.06, Math.PI * 1.02, Math.PI * 1.98); ctx.stroke(); ctx.lineWidth = R1 * w * .8; ctx.beginPath(); ctx.moveTo(a[0] + R1 * 1.05, a[1] + R1 * .2); ctx.quadraticCurveTo(a[0] + R1 * 1.0, a[1] + R1 * .85, a[0] + R1 * .5, a[1] + R1 * .78); ctx.stroke(); } ctx.fillStyle = '#FF2F6E'; ctx.strokeStyle = INK; ctx.lineWidth = R1 * .06; [-1, 1].forEach((k) => { ctx.beginPath(); ctx.roundRect(a[0] + k * R1 * 1.06 - R1 * .16, a[1] - R1 * .22, R1 * .32, R1 * .5, R1 * .12); ctx.fill(); ctx.stroke(); }); ctx.restore(); });
  add('F20', cut(13), 'the PLEASE DON\'T GO department, alarm on', (lt, d, t, blit) => {
    go(C, c, t); C.alarm(.5 + .5 * Math.sin(t * 20)); agents(t, (i) => ({ mood: 'shock', armL: [130, 20], armR: [130, 20], bob: Math.sin(t * 22 + i) * 9 }), 2); shoot(vis(c), V3(0, 2.7, 3.7), V3(0, 2.4, 2.8), V3(0, 2.0, -2), V3(0, 1.8, -2), K(lt, d), { fov: 56 }); blit(); headset();
  }); cue(cut(13), 'alarm', { dur: 1.1, gain: .5 });
  add('F21', nth(13, 3), 'one agent begs into his mic', (lt, d, t, blit) => {
    go(C, c, t); C.alarm(.5 + .5 * Math.sin(t * 20)); show(c.e2, -.72, 0, -1.0, { mood: 'worried', talk: talk(t), armL: [60, 100], armR: [60, 100], sweat: 1, look: [0, 0], lean: Math.sin(t * 12) * 3 }, 1.08); show(c.e1, .95, 0, -2.75, { mood: 'shock', armL: [130, 20], armR: [130, 20] }, 1.08); shoot(vis(c), V3(-.2, 1.7, 2.1), V3(-.45, 1.6, 1.6), V3(-.62, 1.35, -1), null, K(lt, d)); blit(); headset();
  });
  add('F22', cut(14), 'all four drop to begging hands: STAY!', (lt, d, t, blit) => {
    go(C, c, t); C.alarm(.5 + .5 * Math.sin(t * 20)); agents(t, (i) => ({ mood: 'sad', tears: 1, armL: [50, 118], armR: [50, 118], bob: 30 * Math.abs(Math.sin(t * 9 + i)), talk: talk(t + i), look: [0, -.2] }), 2); shoot(vis(c), V3(.5, 1.5, 3.4), V3(.2, 1.6, 2.9), V3(0, 1.45, -1.6), null, K(lt, d), { fov: 56 }); blit(); headset(); pill('STAAAY!', 540, 270, '#FFFFFF', '#E8152F', pop(lt, .15), 140, -.05);
  }); cue(cut(14) + .1, 'shriek', { dur: .75, gain: .3 });
  // 15 · Suddenly, flowers.
  add('F23', cut(15), 'he pops up from behind the table with flowers', (lt, d, t, blit) => {
    go(R, r, t); R.T1.visible = false; const k = eob(clamp(lt / .3)); show(r.r, .28, lerp(-1.5, 0, k), .5, { mood: 'happy', t, legs: 'kneel', aL: 104, eL: 30, holdL: 'flowers', aR: 60, eR: 80, wig: 9 }, 1.05); shoot(vis(r), V3(-.2, 1.3, 4.3), V3(-.05, 1.2, 3.7), V3(.0, .7, .4), null, K(lt, d)); blit();
  }); cue(cut(15) + .02, 'pop', { gain: 1 }); cue(cut(15) + .1, 'sparkle', { dur: .6, gain: .6 });
  // 16 · "Seventy!"
  add('F24', cut(16), 'he begs: $70. She turns away', (lt, d, t, blit) => {
    go(R, r, t); R.T1.visible = false; show(r.nina, -.68, 0, -.1, { mood: 'tired', look: [-.7, -.2], armL: [24, 104], armR: [24, 104] }, 1.16); show(r.r, .5, 0, .45, { mood: 'beg', t, legs: 'kneel', look: [-.8, -.6], aL: 100, eL: 44, holdL: 'flowers', aR: 50, eR: 90, talk: talk(t) }, 1); shoot(vis(r), V3(.5, 1.4, 4.7), V3(.25, 1.3, 4.2), V3(0, .84, .2), null, K(lt, d)); blit(); pill('$70?', 770, 330, '#FFE14A', INK, pop(lt, .05), 150, .05);
  }); cue(cut(16) + .05, 'pop', { gain: .8 });
  // 17 · "Fifty-five!"
  add('F25', cut(17), 'coat on, at the exit; he hops after her: $55', (lt, d, t, blit) => {
    go(R, r, t); R.T1.visible = false; show(r.coat, 3.0, 0, -2.6, { mood: 'smug', legs: 'walk', phase: t * 10, look: [.6, 0], armL: [20, 20], armR: [60, 30] }, 1.14); show(r.r, 1.9, 0, -1.9, { mood: 'beg', t, legs: 'walk', phase: t * 22, look: [.8, -.4], aL: 110, aR: 96, eR: 14, holdR: 'choc', talk: talk(t), ant: .5 }, .96); shoot(vis(r), V3(2.2, 1.6, 2.6), V3(2.35, 1.5, 1.9), V3(2.5, 1.05, -2.3), null, K(lt, d)); blit(); pill('$55??', 330, 330, '#FF9A1C', INK, pop(lt, .05), 150, -.05);
  }); cue(cut(17) + .05, 'pop', { gain: .8 }); cue(cut(17) + .3, 'squeak', { gain: .5 });
  // 18 · But this year... he shrugs.
  add('F26', cut(18), 'her hand is on the door, she looks back, waiting', (lt, d, t, blit) => {
    go(R, r, t); show(r.coat, 3.05, 0, -3.1, { mood: 'sly', look: [-.9, 0], armR: [70, 10], armL: [12, 10] }, 1.14); shoot(vis(r), V3(2.6, 1.6, .9), V3(2.8, 1.6, .2), V3(3.12, 1.4, -3.1), null, K(lt, d)); blit();
  });
  const cold = (st) => (lt, d, t, blit) => { go(R, r, t); R.T1.visible = false; const z = st(lt, t); show(r.r, .0, .0, .2, { t, legs: 'stand', mood: 'bored', ...z.s }, 1.05); shoot(vis(r), z.a, z.b, V3(0, .7, .2), null, K(lt, d)); blit(); };
  add('F27', nth(18, 3), 'the router shrugs', cold((lt, t) => { const k = eob(clamp((lt - .22) / .16)) * (lt > .85 ? 1 - clamp((lt - .85) / .12) : 1); return { s: { look: [.4, 0], aL: lerp(10, 62, k), eL: lerp(10, 62, k), aR: lerp(10, 62, k), eR: lerp(10, 62, k), bob: -26 * k, ant: .1 + .2 * k }, a: V3(-.5, 1.1, 4.2), b: V3(-.25, 1.05, 3.6) }; })); cue(nth(18, 3) + .25, 'squeak', { gain: .5 });
  // 19 · "Fine. Go."
  add('F28', cut(19), 'close, dead eyes: Fine. Go.', cold((lt, t) => ({ s: { look: [0, 0], aL: 30, eL: 100, aR: 30, eR: 100, talk: (Math.abs(lt - .3) < .22 || Math.abs(lt - .98) < .2) ? .5 : 0 }, a: V3(.25, 1.05, 2.9), b: V3(.05, 1.05, 2.2) })));
  add('F29', Le(19) - .12, 'silence: the whole restaurant freezes, one breadstick drops', (lt, d, t, blit) => {
    go(R, r, t); R.T1.visible = false; [['e1', -.95, -1.6], ['e0', .98, -1.6]].forEach(([n, x, z]) => show(r[n], x, 0, z, { mood: 'shock', look: [0, 0], armL: [14, 10], armR: [14, 10] }, 1.14)); show(r.coat, .1, 0, -.4, { mood: 'shock', look: [0, 0], armL: [16, 20], armR: [16, 20] }, 1.18); shoot(vis(r), V3(0, 1.6, 4.4), V3(0, 1.6, 4.1), V3(0, 1.3, -1), null, lin(lt, d)); blit();
  }); cue(Le(19), 'crickets', { dur: .6, gain: .9 });
  // 20 · So she opens her purse...
  add('F30', cut(20), 'she smiles and lifts a yellow purse', (lt, d, t, blit) => {
    go(R, r, t); R.T1.visible = false; show(r.coat, 0, 0, .2, { mood: 'sly', look: [0, 0], armL: [44, 78], armR: [20, 90], holdL: purse }, 1.18); shoot(vis(r), V3(-.5, 1.4, 4.2), V3(-.2, 1.4, 3.3), V3(0, 1.3, .2), null, K(lt, d)); blit();
  }); cue(nth(20, 2), 'zip', { gain: .9 });
  add('F31', nth(20, 3), 'inside the purse: two shades light up', (lt, d, t, blit) => {
    const gr = ctx.createLinearGradient(0, 0, 0, 1920); gr.addColorStop(0, '#FFC414'); gr.addColorStop(1, '#F59A00'); ctx.fillStyle = gr; ctx.fillRect(0, 0, 1080, 1920); const k = 1 + .08 * lin(lt, d); ctx.save(); ctx.translate(540, 900); ctx.scale(k, k); ctx.beginPath(); ctx.ellipse(0, 0, 470, lerp(40, 520, eo(clamp(lt / .25))), 0, 0, 7); ctx.fillStyle = '#2A1040'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 26; ctx.stroke(); ctx.save(); ctx.clip(); ctx.translate(-450 * 1.25, -350 + (1 - eo(clamp((lt - .1) / .3))) * 600); ctx.scale(1.25, 1.25); ctx.translate(0, -300); routerDraw(RV)(ctx, { t, mood: 'smug', ant: -.1, aL: 20, aR: 20 }); ctx.restore(); ctx.restore(); ctx.save(); ctx.fillStyle = '#FFF'; ctx.translate(790, 560); ctx.rotate(t * 3); ctx.scale(pop(lt, .35), pop(lt, .35)); ctx.beginPath(); for (let i = 0; i < 8; i++) { const q = i / 8 * 6.283, R1 = i % 2 ? 18 : 90; ctx.lineTo(Math.cos(q) * R1, Math.sin(q) * R1); } ctx.fill(); ctx.restore();
  }); cue(nth(20, 3) + .33, 'chime', { gain: .7 });
  // 21 · and pulls out the OTHER guy.
  const lift = (t, st = {}, y = 1.78, sc = .62) => { show(r.coat, 0, 0, 0, { mood: 'proud', armL: [158, 8], armR: [158, 8], look: [0, -.5] }, 1.12); show(r.rv, 0, y, .05, { t, mood: 'smug', aL: 70, eL: 60, aR: 70, eR: 60, legs: 'sit', ...st }, sc, false); };
  add('F32', cut(21), 'she holds up a pink router in shades', (lt, d, t, blit) => {
    go(R, r, t); R.T1.visible = false; const k = eob(clamp(lt / .3)); lift(t, {}, lerp(.6, 2.0, k), lerp(.2, .72, k)); shoot(vis(r), V3(.5, 1.2, 5.6), V3(.2, 1.4, 5.1), V3(0, 1.72, 0), null, K(lt, d)); blit();
  }); cue(cut(21) + .1, 'boing', { gain: .8 });
  add('F33', nth(21, 4), 'blue router: jaw drops', (lt, d, t, blit) => {
    go(R, r, t); R.T1.visible = false; const e = Math.exp(-lt * 6); show(r.r, .0, 0, .2, { t, mood: 'shock', ant: -.25, wig: 12, aL: 100, eL: 40, aR: 100, eR: 40, sq: -.14 * e * Math.cos(lt * 30), bob: Math.sin(t * 50) * 4 }, 1.05); shoot(vis(r), V3(-.2, 1.1, 3.5), V3(-.05, 1.05, 2.6), V3(0, .74, .2), null, K(lt, d)); blit();
  }); cue(nth(21, 4), 'gasp', { dur: .5, gain: .9 });
  // 22 · New customers pay FORTY.
  add('F34', cut(22), 'the pink one, finger guns', (lt, d, t, blit) => {
    go(R, r, t); R.T1.visible = false; show(r.rv, 0, 0, .3, { t, mood: 'smug', aL: 84, eL: 8 + Math.sin(t * 16) * 8, aR: 84, eR: 8 - Math.sin(t * 16) * 8, lean: Math.sin(t * 8) * 5, wig: 6 }, 1.02); shoot(vis(r), V3(.5, 1.1, 3.9), V3(.2, 1.05, 3.3), V3(0, .7, .3), null, K(lt, d)); blit(); pill('$40', 540, 260, '#7CFF6B', INK, pop(lt, Math.max(0, nth(22, 3) - cut(22))), 220, -.05);
  }); cue(nth(22, 3), 'ding', { gain: 1 });
  // 23 · "FORTY! I can do forty!"
  add('F35', cut(23), 'he throws himself at her feet', (lt, d, t, blit) => {
    go(R, r, t); R.T1.visible = false; const k = eo(clamp(lt / .32)); show(r.coat, -.5, 0, 0, { mood: k > .9 ? 'shock' : 'smug', look: [.8, .5], armL: [40, 40], armR: [20, 90] }, 1.14); show(r.r, lerp(2.2, .44, k), 0, .35, { t, mood: 'cry', tears: 1, legs: 'kneel', aL: 82, eL: 6, aR: 100, eR: 50, talk: .7, lean: -14, ant: .8, look: [-.7, -.7] }, .98); shoot(vis(r), V3(.4, 1.3, 4.9), V3(.2, 1.2, 4.3), V3(-.03, .8, .1), null, K(lt, d)); blit();
  }); cue(cut(23) + .28, 'skid', { dur: .4, gain: .6 }); cue(cut(23) + .3, 'thud', { gain: .7 });
  add('F36', nth(23, 1), 'close: sobbing with a white flag', (lt, d, t, blit) => {
    go(R, r, t); R.T1.visible = false; show(r.r, 0, 0, .2, { t, mood: 'beg', tears: 1, look: [0, -.5], aL: 48, eL: 116, aR: 48, eR: 116, ant: .85, talk: talk(t), bob: Math.sin(t * 24) * 7 }, 1.05); shoot(vis(r), V3(.4, 1.5, 3.3), V3(.15, 1.45, 2.7), V3(0, .7, .2), null, K(lt, d)); blit();
  }); cue(nth(23, 1), 'squeak', { gain: .5 });
  // 24-25 · split screen
  const half = (t, y, ps, k, o) => { go(P, p, t); ps(); shoot(vis(p), V3(0, 1.35, 5.0 - k * .5), null, V3(0, 1.12, 0), null, 0, { fov: 40, aspect: 1080 / 960, aperture: 0, ...o }); E.render(scene, cam, pending); pending = null; ctx.drawImage(GL, 0, 0, GL.width, GL.height, 0, y, 1080, 960); };
  const split = (t, k) => { half(t, 0, () => { show(p.coat, -.62, 0, 0, { mood: 'laugh', armR: [70, 10], armL: [120 + Math.sin(t * 9) * 12, 10], bob: Math.sin(t * 18) * 6 }, 1.04); show(p.r, .68, 0, .05, { t, mood: 'happy', aL: 70, eL: 20, aR: 120, eR: 14, wig: 6 }, .96); }, k); half(t, 960, () => { show(p.doug, -.62, 0, 0, { mood: 'worried', look: [.7, 0], armL: [20, 14], armR: [20, 14] }, 1.04); show(p.dr, .68, 0, .05, { t, mood: 'smug', aL: 60, eL: 60, aR: 100 + Math.sin(t * 12) * 8, eR: 24, holdR: 'cash' }, .96); }, k, { sat: .95 }); ctx.fillStyle = INK; ctx.fillRect(0, 950, 1080, 20); };
  add('F37', cut(24), 'top: Nina. bottom: Doug. same house, same router', (lt, d, t, blit) => { split(t, K(lt, d)); }); cue(cut(24), 'pop', { gain: .7 });
  add('F38', cut(25), '$40 against $110', (lt, d, t, blit) => { split(t, 1 + .3 * lin(lt, d)); const b = Math.max(0, nth(25, 2) - cut(25)); pill('$40', 235, 140, '#12B565', '#FFFFFF', pop(lt, .04), 150, -.05); pill('$110', 250, 1105, '#E8152F', '#FFFFFF', pop(lt, b) * (1 + .06 * Math.sin(t * 20)), 150, .04); }); cue(cut(25) + .05, 'ding', { gain: .9 }); cue(nth(25, 2), 'slam', { gain: .6 });
  // 26 · Don't bluff. Bring a REAL offer.
  add('F39', cut(26), 'Nina wags a finger at us', (lt, d, t, blit) => {
    go(R, r, t); R.T1.visible = false; show(r.coat, 0, 0, .3, { mood: 'neutral', armR: [96, 62 + Math.sin(t * 20) * 14], armL: [24, 104], talk: talk(t) }, 1.2); shoot(vis(r), V3(-.3, 1.6, 3.8), V3(-.1, 1.6, 3.2), V3(0.05, 1.5, .3), null, K(lt, d)); blit();
  });
  add('F40', nth(26, 2), 'the paper: OFFER $40', (lt, d, t, blit) => {
    go(R, r, t); R.T1.visible = false; show(r.coat, -.3, 0, .2, { mood: 'proud', armR: [104, 34], armL: [24, 104], holdR: offer, talk: talk(t) * .8 }, 1.2); show(r.rv, .75, 0, -.5, { t, mood: 'smug', aL: 60, eL: 70, aR: 84, eR: 10 }, .8); shoot(vis(r), V3(.4, 1.6, 4.2), V3(.2, 1.6, 3.5), V3(.12, 1.4, .1), null, K(lt, d)); blit();
  }); cue(nth(26, 2) + .03, 'rustle', { dur: .3, gain: .8 });
  // 27 · So Doug tried it on his boss.
  add('F41', cut(27), 'Doug struts into the office', (lt, d, t, blit) => {
    go(O, o_, t); show(o_.doug, lerp(-.9, -.55, lin(lt, .8)), 0, .55, { mood: 'proud', legs: lt < .8 ? 'walk' : 'stand', phase: t * 12, armL: [30, 80], armR: [30, 80], lean: -4 }, 1.12); show(o_.boss, .3, 0, -.55, { mood: 'neutral', look: [-.8, 0], armL: [30, 70], armR: [30, 70] }, 1.12); shoot(vis(o_), V3(.4, 1.7, 5.0), V3(.1, 1.55, 4.4), V3(-.12, 1.25, 0), null, K(lt, d)); blit();
  }); [0.08, .34, .6].forEach((x) => cue(cut(27) + x, 'tock', { gain: .5 }));
  // 28 · "Give me a raise, or I'm LEAVING!"
  add('F42', cut(28), 'fist on the desk', (lt, d, t, blit) => {
    go(O, o_, t); show(o_.doug, -.62, 0, .5, { mood: 'angry', look: [.9, 0], armR: [lt < .14 ? 120 : 72, 0], armL: [30, 90], lean: 8, talk: talk(t) }, 1.16); show(o_.boss, .5, 0, -.6, { mood: 'neutral', look: [-.8, 0], armL: [30, 70], armR: [30, 70], blink: blink(t, .3) }, 1.1); shoot(vis(o_), V3(-.4, 1.5, 4.4), V3(-.15, 1.5, 3.9), V3(-.05, 1.25, 0), null, K(lt, d)); blit();
  }); cue(cut(28) + .14, 'slam', { gain: .7 });
  add('F43', nth(28, 4), 'close: Doug, enormous confidence', (lt, d, t, blit) => {
    go(O, o_, t); show(o_.doug, 0, 0, .9, { mood: lt < .8 ? 'angry' : 'proud', look: [.2, 0], armR: [130, 20 + Math.sin(t * 18) * 8], armL: [30, 100], talk: lt < .75 ? talk(t) : 0 }, 1.18); shoot(vis(o_), V3(-.3, 1.55, 4.1), V3(-.1, 1.62, 3.3), V3(.03, 1.45, .9), null, K(lt, d)); blit();
  });
  // 29 · "Okay."
  add('F44', Le(28) + .14, 'the boss looks at him. Blink.', (lt, d, t, blit) => {
    go(O, o_, t); show(o_.boss, .1, 0, -.45, { mood: lt > cut(29) - Le(28) - .14 ? 'happy' : 'neutral', look: [0, 0], armL: [30, 70], armR: [30, 70], blink: lt > .12 && lt < .24 ? 1 : 0, talk: t > L(29) && t < Le(29) - .1 ? .5 : 0 }, 1.14); shoot(vis(o_), V3(.1, 1.55, 3.0), V3(.1, 1.6, 2.4), V3(.1, 1.45, -.45), null, lin(lt, d)); blit();
  }); cue(Le(28) + .2, 'tock', { gain: .7 });
  add('F45', Le(29) - .16, 'Doug, holding a box with his plant', (lt, d, t, blit) => {
    go(O, o_, t); show(o_.doug, 0, 0, .9, { mood: 'shock', look: [0, 0], armL: [34, -58], armR: [34, -58] }, 1.18); shoot(vis(o_), V3(0, 1.5, 4.3), V3(0, 1.52, 4.0), V3(0, 1.25, .9), null, lin(lt, d)); blit(); const a = pj(V3(0, .98, 1)); ctx.save(); ctx.translate(a[0], a[1] + 70); ctx.scale(2.2, 2.2); boxP(ctx, 0, 0, 0, 1); ctx.restore();
  }); cue(Le(29) - .14, 'honk', { gain: .6 });
  window.CAPY = (t) => (t >= cut(24) && t < cut(26) ? 960 : 0);
  return { shots: S, cues: CUES };
}
