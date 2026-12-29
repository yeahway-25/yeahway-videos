// SHE WORE HER ENTIRE SUITCASE ONTO THE PLANE - sets: G gate, A plane door, C cabin, P two bags side by side
import * as THREE from 'three';
import { ctx, clamp, lerp, eo, eio, eob } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import { Toon, PROPS, INK } from './core/toon.js';
import { Card } from './tigerset.js';
import { cabin, SEATX, rowZ } from './airplane.js';
import { gate, apron, proof, puffyDraw, fold2, shirt2, case3, V3, rnd } from './puffyset.js';
const mix = (a, b, k) => a.clone().lerp(b, k), blink = (t, off = 0) => (((t + off) % 3.3) < 0.12 ? 1 : 0);
const hold = (f, noDot = true) => { const q = (g, x, y) => { g.save(); g.translate(x, y); g.strokeStyle = INK; g.lineWidth = 7; g.lineJoin = g.lineCap = 'round'; f(g); g.restore(); }; q.noDot = noDot; return q; };
const tag = (g, txt, x, y, w = 150, bg = '#FFE14A') => { g.fillStyle = bg; g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.roundRect(x - w / 2, y - 42, w, 84, 14); g.fill(); g.stroke(); g.fillStyle = INK; g.font = '900 58px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, x, y + 3); };
Object.assign(PROPS, {
  card: hold((g) => { g.rotate(-0.15); g.fillStyle = '#FFC61A'; g.beginPath(); g.roundRect(-62, -92, 124, 82, 12); g.fill(); g.stroke(); g.fillStyle = INK; g.fillRect(-62, -74, 124, 18); g.fillStyle = '#FFF'; g.fillRect(-46, -42, 44, 14); }, false),
  tick: hold((g) => { g.rotate(-0.1); g.fillStyle = '#FFFFFF'; g.beginPath(); g.roundRect(-84, -126, 168, 112, 12); g.fill(); g.stroke(); g.fillStyle = '#FF7A1A'; g.fillRect(-80, -122, 160, 28); g.fillStyle = INK; g.font = '900 62px Inter'; g.textAlign = 'center'; g.fillText('$40', 0, -32); }, false),
  sale: hold((g) => { shirt2(g, 14, 0, -40, .78, 0); tag(g, '$90', 62, 42, 150); }, false),
});
const palm = (g) => { g.lineJoin = g.lineCap = 'round'; };
const LOOK = {
  tess: { body: '#FFF3DC', hat: 'bob', hatCol: '#E2502A', extra: ['blush', 'freckles'] }, pres: { body: '#FF3D8B', hat: 'quiff', hatCol: '#FFE27A', neck: 'scarf', neckCol: '#FFFFFF', extra: [] },
  gary: { body: '#12A06E', pattern: 'vest', patCol: '#0B6E4E', hat: 'mailcap', hatCol: '#0B4E8E', neck: 'tie', neckCol: '#FFC61A', extra: ['mustache'], mustacheCol: '#4A2A1A' }, att: { body: '#FF7A1A', hat: 'bun', hatCol: '#1F1C33', neck: 'scarf', neckCol: '#FFE14A', extra: ['blush'] },
  e0: { body: '#48B96A', hat: 'cap', hatCol: '#1E7BFF', extra: [] }, e1: { body: '#A06CE0', hat: 'beanie', hatCol: '#FFC21A', extra: ['glasses'] }, e2: { body: '#FFFFFF', pattern: 'stripes', patCol: '#1E7BFF', hat: 'boater', hatCol: '#F7D774', extra: [] }, e3: { body: '#FFC21A', hat: 'pigtails', hatCol: '#5A2F1A', band: '#E8243C', extra: [] }, e4: { body: '#1FB5B0', hat: 'bowler', hatCol: '#5A2F1A', extra: ['mustache'] }, e5: { body: '#E8553A', hat: 'flower', hatCol: '#FFC21A', extra: ['glasses'] },
};
const DAD = { body: '#FFFFFF', hat: 'cap', hatCol: '#1E4FA8', extra: ['beard'], beardCol: '#B5622A' };
export function buildShots(E) {
  const S = [], CUES = []; let pending = null, scene = null;
  const flush = () => { if (pending) { E.render(scene, cam, pending); pending = null; } };
  const add = (id, at, note, fn) => S.push({ id, at, note, draw(lt, d, t, blit) { pending = null; fn(lt, d, t, () => { flush(); blit(); }); flush(); } });
  const cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06), W = (w, l) => Wd(w, l) - 0.05, nth = (l, k) => T.words.filter((w) => w.line === l)[k].s - 0.05;
  const cam = camera(50), G = gate(E), A = apron(E), C = cabin(E), P = proof(E);
  C.sign.visible = false; C.scene.children.filter((q) => q.isGroup && Math.abs(q.position.z - 2.6) < 0.2).forEach((q) => (q.visible = false)); C.reset = () => { C.placeDisco(0, 0, 0, 0, 0); C.setMood(0); C.aim(V3(0, 0, 0)); cbag.visible = false; };
  { const fl = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.MeshStandardMaterial({ color: '#2E4A7A', roughness: .95 })); fl.rotation.x = -Math.PI / 2; fl.position.set(0, -0.004, 6); C.scene.add(fl); }
  const cbag = case3(); C.scene.add(cbag); G.reset2 = G.reset;
  const sub = new Toon({ ...LOOK.tess }, { height: 1.75 }); sub.group.visible = false;
  const mk = (X, names) => { const o = {}; names.forEach((k) => { o[k] = new Toon({ ...LOOK[k], extra: [...LOOK[k].extra] }, { height: 1.75, res: k[0] === 'e' ? 1 : 2 }); X.scene.add(o[k].group); }); o.big = new Card(puffyDraw(LOOK.tess), { cw: 1500, ch: 1500, size: 1500 / 585, foot: 60 }); X.scene.add(o.big.group); return o; };
  const g = mk(G, ['tess', 'pres', 'gary', 'e0', 'e1', 'e3']), a = mk(A, ['pres', 'gary', 'e0', 'e1', 'e3']), c = mk(C, ['tess', 'pres', 'att', 'e0', 'e1', 'e2', 'e3', 'e4', 'e5']), pr = {};
  g.dad = new Card(puffyDraw(DAD), { cw: 1500, ch: 1500, size: 1500 / 585, foot: 60 }); G.scene.add(g.dad.group);
  const shoot = (ps, from, to, a1, a2, k, o = {}) => { const f = o.fov || 50; if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); } cam.position.copy(to ? mix(from, to, k) : from); const tg = (a2 ? mix(a1, a2, k) : a1).clone(); cam.up.set(0, 1, 0); cam.lookAt(tg); if (o.roll) cam.rotateZ(o.roll); ps.forEach((p) => p.face(cam)); pending = { exposure: 1.12, sat: 1.2, warm: 0.02, bloom: 0.05, aperture: 0.0004, maxblur: 0.004, ...o, focus: o.focus ?? cam.position.distanceTo(tg) }; };
  const go = (X, ps, t) => { scene = X.scene; X.reset(t); Object.values(ps).forEach((q) => { q.group.visible = false; q.group.scale.setScalar(1); q.blob.visible = true; q.group.rotation.set(0, 0, 0); q.pivot.rotation.z = 0; }); };
  const show = (q, x, y, z, st, sc = 1, blob = true) => { q.group.visible = true; q.group.scale.setScalar(sc); q.at(x, y, z); q.blob.visible = blob; q.set(st); return q; };
  const vis = (o) => Object.values(o).filter((q) => q.group.visible);
  const K = (lt, d) => eo(clamp(lt / d)), KI = (lt, d) => eio(clamp(lt / d)), lin = (lt, d) => clamp(lt / d), pop = (lt, dd = 0) => eob(clamp((lt - dd) / 0.18));
  const pill = (text, x, y, bg = '#FFE14A', fg = INK, sc = 1, size = 64, rot = 0) => { if (sc <= 0.01) return; ctx.save(); ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(text).width + size * 1.1; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 6, -size * 0.72, w, size * 1.5, size * 0.75); ctx.fill(); ctx.fillStyle = bg; ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.beginPath(); ctx.roundRect(-w / 2, -size * 0.8, w, size * 1.5, size * 0.75); ctx.fill(); ctx.stroke(); ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, -size * 0.05); ctx.restore(); };
  const talk = (t) => 0.35 + 0.4 * Math.abs(Math.sin(t * 17));
  const pushR = (t, i = 0) => ({ mood: 'angry', armR: [92, -4], armL: [-78, -8], lean: 17 + Math.sin(t * 15 + i) * 3, legs: 'run', phase: t * 14 + i, sweat: 1, look: [0.9, 0] }), pushL = (t, i = 0) => ({ mood: 'angry', armL: [92, -4], armR: [-78, -8], lean: -17 - Math.sin(t * 15 + i) * 3, legs: 'run', phase: t * 14 + i, sweat: 1, look: [-0.9, 0] });
  // the jam: she is plugged into the plane door, two men shove
  const jam = (t, o = {}) => { const j = Math.sin(t * 15); show(a.big, 0, 0.02, 0.32, { n: 15, mood: 'shock', aL: 118 + Math.sin(t * 21) * 12, aR: 118 - Math.sin(t * 19) * 12, sq: 0.03 * j, look: [Math.sin(t * 7) * 0.8, 0.2], ears: true, flap: 0.1 * Math.sin(t * 22), sweat: 1, ...o }, 1.13); };
  // 0 · This girl's wearing her ENTIRE suitcase...
  add('F00', 0, 'FRAME 0: girl in 15 sweaters jammed in the plane door, two men shoving', (lt, d, t, blit) => {
    go(A, a, t); jam(t); show(a.pres, -1.02, -0.42, 1.05, pushR(t), 0.86); show(a.gary, 1.02, -0.42, 1.05, pushL(t, 2), 0.86); shoot(vis(a), V3(0.2, 1.3, 5.5), V3(0.05, 1.3, 4.9), V3(0, 1.16, 0.3), null, lin(lt, d)); blit();
  }); cue(0.05, 'squeak', { gain: 0.8 }); cue(0.6, 'squeak', { gain: 0.6 });
  add('F01', W('entire', 0), 'close on her tiny head on the stack of collars', (lt, d, t, blit) => {
    go(A, a, t); jam(t, { mood: 'worried', talk: 0.3 }); show(a.pres, -1.1, -0.42, 1.05, pushR(t), 0.86); shoot(vis(a), V3(0.6, 1.5, 3.3), V3(0.35, 1.55, 2.9), V3(-0.02, 1.42, 0.3), null, K(lt, d)); blit();
  });
  // 1 · onto a PLANE.
  add('F02', cut(1), 'wide: the whole cheap plane, she plugs the door', (lt, d, t, blit) => {
    go(A, a, t); jam(t); show(a.pres, -1.02, -0.42, 1.05, pushR(t), 0.86); show(a.gary, 1.02, -0.42, 1.05, pushL(t, 2), 0.86); show(a.e0, 0.55, -0.66, 3.6, { mood: 'shock', armL: [130, 20], armR: [130, 20] }, 0.9); shoot(vis(a), V3(-1.6, 1.4, 7.6), V3(-1.9, 1.9, 9.2), V3(0.5, 1.15, 0), V3(1.1, 1.3, 0), K(lt, d), { aperture: 0 }); blit();
  }); cue(W('plane', 1), 'boing', { gain: 0.8 });
  // 2 · That's fifteen sweaters.
  add('F03', cut(2), 'fifteen sweaters pop onto the screen', (lt, d, t, blit) => {
    ctx.fillStyle = '#7A3FF0'; ctx.fillRect(0, 0, 1080, 1920); ctx.save(); ctx.translate(540, 900); ctx.rotate(t * 0.25); ctx.fillStyle = 'rgba(255,255,255,.10)'; for (let i = 0; i < 12; i++) { ctx.rotate(Math.PI / 6); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-150, -1500); ctx.lineTo(150, -1500); ctx.fill(); } ctx.restore();
    const n = 15; for (let i = 0; i < n; i++) { const k = pop(lt, i * 0.05); if (k <= 0.01) continue; const r = Math.floor(i / 3), q = i % 3; shirt2(ctx, i, 210 + q * 330, 200 + r * 252 + (r > 3 ? 240 : 0) + Math.sin(t * 6 + i) * 6, 0.78 * k, Math.sin(t * 5 + i * 1.7) * 0.07); }
  }); for (let i = 0; i < 15; i += 2) cue(cut(2) + i * 0.05, 'pop', { gain: 0.45 });
  // 3 · Her ticket cost forty bucks.
  const scaleBag = (v, o = {}) => { G.sc.position.set(0.35, 0, -0.2); G.sc.show(v); G.bag.visible = true; G.bag.position.set(0.35, 0.21, -0.12); const k = clamp((v - 7) / 8); G.bag.fat(0.15 + k * 0.85); if (o.blue) { G.bag.visible = false; G.bag2.visible = true; G.bag2.position.copy(G.bag.position); G.bag2.fat(1); } };
  add('F04', cut(3), 'the gate, she waves a $40 ticket', (lt, d, t, blit) => {
    go(G, g, t); G.sc.visible = false; show(g.tess, -0.1, 0, 0.6, { mood: 'happy', armR: [128 + Math.sin(t * 13) * 8, 12], holdR: PROPS.tick, armL: [20, 10], bob: -Math.abs(Math.sin(t * 9)) * 12 }, 1.2); G.bag.visible = true; G.bag.position.set(-0.75, 0, 0.7); show(g.gary, 1.75, 0, -2.0, { mood: 'tired', armL: [20, 60], armR: [20, 60] }, 1.15); shoot(vis(g), V3(0.7, 1.7, 5.2), V3(0.35, 1.65, 4.4), V3(0.05, 1.4, 0.3), null, K(lt, d)); blit();
  }); cue(W('forty', 3), 'ding', { gain: 0.6 });
  // 4 · Her BAG? NINETY.
  add('F05', cut(4), 'bag slams on the scale', (lt, d, t, blit) => {
    go(G, g, t); scaleBag(lt < 0.16 ? 7 : 15); const y = (1 - clamp(lt / 0.16)) ** 2 * 0.9; G.bag.position.y += y; show(g.gary, 1.25, 0, -0.9, { mood: 'tired', look: [-0.9, 0.5], armL: [20, 60], armR: [20, 60] }, 1.2); show(g.tess, -0.62, 0, -0.1, { mood: 'happy', look: [0.9, 0.2], armR: [50, 10] }, 1.12); shoot(vis(g), V3(-0.3, 1.5, 4.9), V3(0, 1.45, 4.2), V3(0.28, 1.2, -0.2), null, K(lt, d)); blit();
  }); cue(cut(4) + 0.14, 'thud', { gain: 0.9 });
  add('F06', W('ninety', 4), 'Gary holds out his hand: $90', (lt, d, t, blit) => {
    go(G, g, t); G.sc.visible = false; show(g.gary, 0, 0, 0.4, { mood: 'smug', armR: [62, 62], armL: [15, 40], talk: talk(t) * (lt < 0.45 ? 1 : 0), look: [-0.6, 0] }, 1.25); shoot(vis(g), V3(0.3, 1.7, 3.7), V3(0.12, 1.78, 2.8), V3(0.04, 1.62, 0.4), null, K(lt, d)); blit(); pill('$90!', 540, 300, '#E8243C', '#FFFFFF', pop(lt), 190, -0.05);
  }); cue(W('ninety', 4), 'slam', { gain: 0.7 });
  // 5 · It weighs fifteen kilos,
  add('F07', cut(5), 'the scale: 15.0', (lt, d, t, blit) => {
    go(G, g, t); scaleBag(15); show(g.tess, -0.5, 0, -0.75, { mood: 'worried', look: [0.9, 0], armL: [60, 110], armR: [30, 120] }, 1.12); shoot(vis(g), V3(0.8, 1.35, 3.0), V3(0.55, 1.4, 2.3), V3(0.25, 1.18, -0.4), null, K(lt, d)); blit();
  }); cue(cut(5), 'tock', { gain: 0.8 });
  // 6 · and the limit's seven.
  add('F08', cut(6), 'push in on the sign', (lt, d, t, blit) => {
    go(G, g, t); shoot([], V3(0.4, 1.7, 3.6), V3(0.9, 2.2, 2.3), V3(1.0, 2.45, -2.4), V3(1.05, 2.72, -2.4), K(lt, d), { fov: 54 }); blit();
  }); cue(W('seven', 6), 'stamp', { gain: 0.7 });
  // 7 · Preston just pays his, howling.
  add('F09', cut(7), 'Preston flicks out a gold card, same size bag on the scale', (lt, d, t, blit) => {
    go(G, g, t); scaleBag(15, { blue: true }); show(g.pres, -0.5, 0, 0.1, { mood: 'smug', armR: [118 + Math.sin(t * 11) * 6, 14], holdR: PROPS.card, armL: [40, 100], look: [0.8, 0] }, 1.22); show(g.gary, 1.32, 0, -0.9, { mood: 'happy', armL: [80, 20], armR: [15, 60], look: [-0.9, 0] }, 1.2); shoot(vis(g), V3(0.7, 1.6, 4.9), V3(0.4, 1.55, 4.1), V3(0.2, 1.3, -0.1), null, K(lt, d)); blit(); pill('PAID $90', 640, 300, '#12B565', '#FFFFFF', pop(lt, 0.35), 100, 0.04);
  }); cue(cut(7) + 0.35, 'ding', { gain: 0.8 });
  add('F10', W('howling', 7), 'close: howling', (lt, d, t, blit) => {
    go(G, g, t); G.sc.visible = false; show(g.pres, 0, 0, 0.6, { mood: 'laugh', armR: [40, 105], armL: [40, 105], lean: Math.sin(t * 16) * 7, bob: Math.sin(t * 26) * 10 }, 1.25); shoot(vis(g), V3(-0.5, 1.5, 3.6), V3(-0.25, 1.6, 2.9), V3(0, 1.62, 0.6), null, K(lt, d)); blit();
  });
  // 8 · "Just PAY it, peasant!"
  add('F11', cut(8), 'he leans over her with the card', (lt, d, t, blit) => {
    go(G, g, t); G.sc.visible = false; show(g.pres, 0.42, 0, 0.1, { mood: 'laugh', armL: [96 + Math.sin(t * 13) * 8, 4], holdL: PROPS.card, armR: [40, 100], lean: -7, look: [-0.9, 0.3] }, 1.32); show(g.tess, -0.62, 0, 0.55, { mood: 'sly', look: [0.9, -0.3], armL: [10, 8], armR: [10, 8] }, 1.05); shoot(vis(g), V3(-0.5, 1.6, 5.0), V3(-0.25, 1.6, 4.2), V3(-0.05, 1.42, 0.3), null, K(lt, d)); blit();
  }); cue(W('pay', 8), 'pop', { gain: 0.6 });
  // 9 · So... she puts a sweater on.
  add('F12', cut(9), 'she looks at the bag, at the scale, at us', (lt, d, t, blit) => {
    go(G, g, t); scaleBag(15); G.bag.scale.x = -1; G.bag.open(K(lt - 0.15, 0.4)); show(g.tess, -0.45, 0, 0.1, { mood: 'sly', look: [lt < 0.4 ? 0.9 : 0, lt < 0.4 ? 0.5 : 0], armR: [66, 10], armL: [10, 8] }, 1.18); shoot(vis(g), V3(0.1, 1.6, 4.3), V3(0, 1.6, 3.5), V3(0.0, 1.3, 0), null, K(lt, d)); blit();
  }); cue(cut(9) + 0.12, 'zip', { gain: 0.9 });
  const dress = (id, at, note, n, v, sd, pose, o = {}) => add(id, at, note, (lt, d, t, blit) => {
    go(G, g, t); const k = clamp(lt / (o.dur || 0.34)), done = k >= 1; scaleBag(done ? v[1] : v[0]); G.bag.scale.x = -1; G.bag.position.x = 0.5; G.sc.position.x = 0.5; G.bag.open(1).fill(Math.round((G.sc && (done ? v[1] : v[0]) - 7) / 8 * 15)); show(g.big, -0.72, 0, 0.1, { n: done ? n : n - 1, pull: done ? 0 : k, aL: done ? 40 + n * 2.6 : 150, aR: done ? 40 + n * 2.6 : 150, mood: done ? o.mood || 'happy' : 'neutral', sq: done ? 0.07 * Math.exp(-(lt - 0.34) * 9) : 0, look: [0.7, 0], blink: blink(t) }, 1.12);
    if (o.pres) show(g.pres, 1.25, 0, -1.2, o.pres(t), 1.15); shoot(vis(g), pose[0], pose[1], pose[2], null, K(lt, d), { fov: o.fov || 50 }); blit(); if (o.big !== 0) pill(v[1].toFixed(v[1] % 1 ? 1 : 0) + ' KG', 540, 230, '#E8243C', '#FFFFFF', pop(lt, 0.12), 130, sd * 0.04);
  });
  dress('F13', W('sweater', 9) - 0.2, 'first sweater goes over her head', 1, [15, 14.5], 1, [V3(-0.6, 1.5, 4.6), V3(-0.5, 1.5, 4.0), V3(-0.3, 1.2, 0)], { big: 0, dur: 0.42 });
  cue(W('sweater', 9) - 0.15, 'rustle', { dur: 0.5, gain: 0.8 });
  dress('F14', cut(10), 'fourteen kilos', 2, [14.5, 14], -1, [V3(0.7, 1.5, 4.7), V3(0.4, 1.45, 4.0), V3(-0.15, 1.25, 0)]);
  dress('F15', cut(11), 'twelve, six sweaters', 6, [12.4, 12], 1, [V3(-0.9, 1.0, 4.5), V3(-0.7, 1.1, 4.0), V3(-0.3, 1.25, 0)], { dur: 0.22 });
  const giggle = (m) => (t) => ({ mood: m, armL: [40, 105], armR: [40, 105], bob: m === 'laugh' ? Math.sin(t * 26) * 9 : 0 });
  dress('F16', cut(12), 'ten', 9, [10.5, 10], -1, [V3(0.1, 2.1, 5.6), V3(0, 2.0, 5.2), V3(-0.25, 1.2, 0)], { dur: 0.2, pres: giggle('laugh') });
  dress('F17', nth(12, 1), 'nine', 11, [9.5, 9], 1, [V3(-0.7, 1.0, 5.5), V3(-0.6, 1.05, 5.2), V3(-0.3, 1.25, 0)], { dur: 0.2, pres: giggle('neutral') });
  dress('F18', nth(12, 2), 'eight', 13, [8.5, 8], -1, [V3(0.5, 1.5, 5.8), V3(0.4, 1.5, 5.4), V3(-0.3, 1.25, 0)], { dur: 0.2, pres: giggle('shock') });
  [cut(10), cut(11), cut(12), nth(12, 1), nth(12, 2)].forEach((x) => { cue(x, 'plop', { gain: 0.9 }); cue(x + 0.02, 'rustle', { dur: 0.3, gain: 0.6 }); });
  // 13 · Seven point ONE.
  add('F19', cut(13), 'the display stops at 7.1', (lt, d, t, blit) => {
    go(G, g, t); const v = lt < 0.5 ? 8 - 0.9 * eo(lt / 0.5) : 7.1; scaleBag(Math.max(7.1, v)); G.bag.scale.x = -1; G.bag.fill(0).open(1); show(g.big, -0.95, 0, -0.75, { n: 15, mood: lt > 0.55 ? 'shock' : 'happy', look: [0.9, 0], aL: 78, aR: 78, sweat: 1 }, 1.12); shoot(vis(g), V3(0.3, 1.6, 4.0), V3(0.2, 1.65, 2.9), V3(-0.15, 1.45, -0.5), V3(0.02, 1.55, -0.5), K(lt, d)); blit();
  }); [0.05, 0.17, 0.29, 0.41].forEach((x) => cue(cut(13) + x, 'tock', { gain: 0.8 })); cue(W('one', 13), 'honk', { gain: 0.5 });
  // 14 · "That's still ninety bucks."
  add('F20', cut(14), 'Gary leans in, palm out', (lt, d, t, blit) => {
    go(G, g, t); G.sc.visible = false; show(g.gary, 0.35, 0, 0.5, { mood: 'smug', armL: [70, 46], armR: [15, 60], talk: talk(t), lean: -5, look: [-0.8, 0] }, 1.3); show(g.big, -1.05, 0, -0.5, { n: 15, mood: 'worried', look: [0.9, 0], aL: 70, aR: 70 }, 1.05); shoot(vis(g), V3(0.1, 1.7, 4.4), V3(0.0, 1.7, 3.6), V3(-0.05, 1.5, 0.2), null, K(lt, d)); blit();
  });
  add('F20b', W('ninety', 14), 'Preston giggles into his scarf', (lt, d, t, blit) => {
    go(G, g, t); G.sc.visible = false; show(g.pres, 0.1, 0, 0.5, { mood: 'laugh', armR: [150, 6], armL: [40, 105], bob: Math.sin(t * 26) * 9 }, 1.25); show(g.e3, -0.75, 0, -0.5, { mood: 'shock', look: [0.9, 0] }, 1.12); shoot(vis(g), V3(0.6, 1.4, 4.0), V3(0.4, 1.45, 3.5), V3(-0.08, 1.5, 0.3), null, K(lt, d)); blit();
  });
  // 15 · So the socks... go on her EARS.
  add('F21', cut(15), 'she pulls the last pair of socks from the empty bag', (lt, d, t, blit) => {
    go(G, g, t); scaleBag(7.1); G.bag.scale.x = -1; G.bag.fill(0).open(1); const sock = (gg) => { gg.scale(1.35, 1.35); gg.translate(0, -150); gg.lineJoin = 'round'; const q = new Path2D('M-30,-10 L30,-10 L34,96 Q40,120 66,126 Q94,134 88,164 Q82,188 44,186 L-4,180 Q-32,172 -32,140 Z'); gg.fillStyle = '#FFF'; gg.fill(q); gg.save(); gg.clip(q); gg.fillStyle = '#FF3D7F'; for (let y = -14; y < 200; y += 44) gg.fillRect(-60, y, 200, 22); gg.restore(); gg.strokeStyle = INK; gg.lineWidth = 10; gg.stroke(q); };
    show(g.big, -0.55, 0, 0.1, { n: 15, mood: 'sly', look: [0, 0], aL: 163 + Math.sin(t * 9) * 5, aR: 163 - Math.sin(t * 9) * 5, holdL: sock, holdR: sock, ks: 1 }, 1.12); shoot(vis(g), V3(-0.2, 1.6, 5.9), V3(-0.3, 1.65, 5.2), V3(-0.4, 1.5, 0), null, K(lt, d)); blit();
  }); cue(W('socks', 15), 'squeak', { gain: 0.6 });
  add('F22', W('on', 15), 'socks on ears, like a spaniel', (lt, d, t, blit) => {
    go(G, g, t); G.sc.visible = false; show(g.big, 0, 0, 0.4, { n: 15, mood: 'proud', ears: true, flap: 0.5 * Math.exp(-lt * 4) * Math.sin(lt * 26), aL: 76, aR: 76, look: [0, 0] }, 1.15); shoot(vis(g), V3(0.2, 1.7, 3.6), V3(0.05, 1.72, 2.7), V3(0, 1.55, 0.4), null, K(lt, d)); blit();
  }); cue(W('ears', 15), 'boing', { gain: 0.9 });
  // 16 · SEVEN!
  add('F23', cut(16), 'green 7.0, Gary faints with shock', (lt, d, t, blit) => {
    go(G, g, t); scaleBag(7); G.bag.fill(0).open(0); show(g.gary, 1.2, 0, -0.9, { mood: 'shock', armL: [40, 120], armR: [40, 120], look: [-0.9, 0] }, 1.2); show(g.big, -0.95, 0, -0.4, { n: 15, mood: 'laugh', ears: true, flap: 0.2 * Math.sin(t * 22), aL: 135, aR: 135, bob: -Math.abs(Math.sin(t * 14)) * 30 }, 1.12); shoot(vis(g), V3(0.0, 1.5, 5.4), V3(-0.05, 1.5, 4.7), V3(-0.12, 1.35, -0.4), null, K(lt, d)); blit(); pill('$0', 560, 270, '#12B565', '#FFFFFF', pop(lt, 0.05), 200, -0.05);
  }); cue(cut(16) + 0.04, 'chime', { gain: 1 });
  // 17 · 'Cause they weigh your BAG.
  add('F24', cut(17), 'the skinny bag on the scale', (lt, d, t, blit) => {
    go(G, g, t); scaleBag(7); G.bag.fill(0); show(g.gary, 1.05, 0, -0.75, { mood: 'angry', armL: [58, 20], look: [-0.8, 0.6], armR: [15, 50] }, 1.15); shoot(vis(g), V3(-0.4, 0.9, 3.6), V3(0.05, 1.0, 2.9), V3(0.45, 1.0, -0.2), null, K(lt, d)); blit(); ctx.save(); const y = 720 + Math.sin(t * 12) * 16; ctx.translate(250, y); ctx.fillStyle = '#FFE14A'; ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.lineJoin = 'round'; ctx.rotate(-0.5); ctx.scale(pop(lt, 0.3), pop(lt, 0.3)); ctx.beginPath(); ctx.moveTo(-40, -150); ctx.lineTo(40, -150); ctx.lineTo(40, 0); ctx.lineTo(95, 0); ctx.lineTo(0, 110); ctx.lineTo(-95, 0); ctx.lineTo(-40, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  });
  // 18 · Nobody weighs YOU.
  add('F25', cut(18), 'she waddles past them like a planet', (lt, d, t, blit) => {
    go(G, g, t); G.sc.visible = false; const x = lerp(-0.55, 0.35, lin(lt, d)); show(g.gary, 1.0, 0, -1.2, { mood: 'shock', look: [-0.7, 0], armL: [15, 10], armR: [15, 10] }, 1.15); show(g.pres, -1.0, 0, -1.2, { mood: 'shock', look: [0.8, 0], armL: [15, 10], armR: [40, 120] }, 1.15); show(g.big, x, 0, 0.6, { n: 15, mood: 'smug', ears: true, flap: 0.12 * Math.sin(t * 14), walk: t * 14, lean: Math.sin(t * 14) * 7, aL: 74, aR: 74, look: [0.6, 0] }, 1.12); shoot(vis(g), V3(-0.2, 1.4, 5.2), V3(0.2, 1.4, 4.8), V3(0, 1.3, 0.2), null, lin(lt, d)); blit(); pill('??? KG', 540, 250, '#FFE14A', INK, pop(lt, 0.45), 120, 0.04);
  }); [0.05, 0.27, 0.49, 0.71].forEach((x) => cue(cut(18) + x, 'thud', { gain: 0.45 }));
  // 19 · One tiny problem. The door.
  add('F26', cut(19), 'top of the stairs, she marches at the plane', (lt, d, t, blit) => {
    go(A, a, t); show(a.big, lerp(-0.2, 0.05, lin(lt, d)), 0, lerp(2.3, 1.5, lin(lt, d)), { n: 15, mood: 'happy', ears: true, flap: 0.12 * Math.sin(t * 14), walk: t * 13, lean: Math.sin(t * 13) * 6, look: [0.2, 0] }, 0.98); shoot(vis(a), V3(1.7, 1.9, 6.9), V3(1.3, 1.7, 6.3), V3(-0.08, 1.2, 0.8), null, K(lt, d)); blit();
  });
  add('F27', W('door', 19) - 0.12, 'FOOMP: jammed', (lt, d, t, blit) => {
    go(A, a, t); const k = clamp(lt / 0.12); show(a.big, 0, 0.02, lerp(1.1, 0.32, k), { n: 15, mood: 'shock', ears: true, aL: 98, aR: 98, sq: k < 1 ? 0 : -0.16 * Math.exp(-(lt - 0.12) * 8) * Math.cos((lt - 0.12) * 28), flap: 0.6 * Math.exp(-lt * 5) }, 1.13); shoot(vis(a), V3(0, 1.0, 5.0), V3(0, 1.1, 4.3), V3(0, 1.08, 0.3), null, K(lt, d)); blit();
  }); cue(W('door', 19), 'squish', { gain: 1 }); cue(W('door', 19), 'thud', { gain: 0.9 });
  // 20 · Okay, everybody... PUSH!
  add('F28', cut(20), 'everybody runs in and shoves', (lt, d, t, blit) => {
    go(A, a, t); jam(t, { mood: 'worried' }); const k = eo(clamp(lt / 0.4)); show(a.pres, lerp(-2.6, -1.05, k), -0.42, 1.05, pushR(t), 0.86); show(a.gary, lerp(2.6, 1.05, k), -0.42, 1.05, pushL(t, 2), 0.86); show(a.e1, lerp(-3.0, -1.62, eo(clamp((lt - 0.25) / 0.4))), 0, 0.8, pushR(t, 1), 0.8); show(a.e3, lerp(3.0, 1.62, eo(clamp((lt - 0.25) / 0.4))), 0, 0.8, pushL(t, 3), 0.8); shoot(vis(a), V3(-0.4, 1.4, 7.4), V3(-0.15, 1.3, 6.7), V3(0, 1.05, 0.3), null, K(lt, d)); blit();
  }); cue(cut(20) + 0.2, 'squeak', { gain: 0.8 });
  add('F29', W('push', 20), 'PUSH and pop', (lt, d, t, blit) => {
    go(A, a, t); const pk = clamp((lt - 0.2) / 0.24), gone = lt > 0.2; if (!gone) jam(t, { mood: 'shock', sq: 0.10 * (lt / 0.2) + 0.03 * Math.sin(t * 40) }); [['pres', -1.05, -0.42, 1.05, pushR], ['gary', 1.05, -0.42, 1.05, pushL], ['e1', -1.62, 0, 0.8, pushR], ['e3', 1.62, 0, 0.8, pushL]].forEach(([n, x, y, z, f], i) => show(a[n], gone ? x * (1 - 0.3 * eo(pk)) : x, y, z, gone ? { mood: 'shock', armL: [120, 20], armR: [120, 20], lean: x < 0 ? 24 : -24 } : f(t, i), z < 1 ? 0.8 : 0.86)); A.burst(pk); shoot(vis(a), V3(0.3, 1.2, 6.3), V3(0.1, 1.2, 5.5), V3(0, 1.08, 0.3), null, K(lt, d)); blit(); if (gone) pill('POP!', 540, 330, '#FFE14A', INK, pop(lt, 0.2), 220, -0.07);
  }); cue(W('push', 20) + 0.2, 'pop', { gain: 1.3 }); cue(W('push', 20) + 0.2, 'boing', { gain: 0.9 });
  const seatIn = (k, r, s, st) => show(c[k], SEATX[s], 0.1, rowZ(r) + 0.12, { legs: 'sit', armL: [20, 60], armR: [20, 60], ...st }, 1.02, false);
  add('F30', Le(20) + 0.1, 'she bowls down the aisle', (lt, d, t, blit) => {
    go(C, c, t); const k = lin(lt, d); [['e0', 2, 'C'], ['e1', 2, 'D'], ['e2', 3, 'C'], ['e4', 3, 'D'], ['e5', 2, 'A'], ['e3', 2, 'F']].forEach(([n, r, s], i) => seatIn(n, r, s, { mood: 'shock', armL: [140, 10], armR: [140, 10], bob: Math.sin(t * 26 + i) * 8 })); show(c.big, 0, 0.1, lerp(0.2, 2.2, k), { n: 15, mood: 'shock', ears: true, aL: 95, aR: 95 }, 0.8, false); shoot(vis(c), V3(0, 1.9, 4.9), V3(0, 1.8, 4.7), V3(0, 1.15, 0.6), null, k, { fov: 54 }); c.big.pivot.rotation.z = Math.sin(t * 13) * 0.35; blit();
  }); cue(Le(20) + 0.04, 'rumble', { dur: 0.5, gain: 0.7 });
  // 21 · Then it all goes right back in the bag.
  add('F31', cut(21) + 0.26, 'sweaters fly off her and into the bag', (lt, d, t, blit) => {
    go(C, c, t); const k = lin(lt, d * 0.9), n = Math.max(1, Math.round(15 - 14 * k)); cbag.visible = true; cbag.rotation.x = 0; cbag.position.set(0.42, 0.0, 1.5); cbag.scale.set(-1, 1, 1); cbag.open(1).fat(0.2 + k * 0.8).fill(Math.round(k * 15)); seatIn('e5', 1, 'F', { mood: 'shock', look: [-0.9, 0] }); show(c.big, -0.42, 0, 1.4, { n, mood: 'happy', aL: 120 + Math.sin(t * 30) * 30, aR: 120 - Math.sin(t * 30) * 30, look: [0.8, 0.4] }, 1.02, false); shoot(vis(c), V3(-0.1, 1.55, 5.2), V3(0.05, 1.45, 4.7), V3(0.05, 1.05, 1.5), null, K(lt, d), { fov: 52 }); blit();
    for (let i = 0; i < 9; i++) { const u = (lt * 2.6 - i * 0.42); if (u < 0 || u > 1) continue; shirt2(ctx, 14 - i, lerp(420, 820, u), 900 - Math.sin(u * 3.14) * 480 + u * 330, 0.75 * (1 - u * 0.45), u * 7); }
  }); [0, 0.16, 0.32, 0.48, 0.64, 0.8].forEach((x) => cue(cut(21) + 0.1 + x, 'plop', { gain: 0.6 })); cue(cut(21), 'rustle', { dur: 1.1, gain: 0.7 });
  add('F32', W('back', 21), 'she sits on the bag and zips it', (lt, d, t, blit) => {
    go(C, c, t); cbag.visible = true; const sq = Math.abs(Math.sin(t * 13)); cbag.open(0).fill(15).fat(1); cbag.rotation.x = -Math.PI / 2; cbag.position.set(0, 0.22, 2.1); cbag.scale.set(1.25, 1.1, 1.15 - 0.1 * sq); show(c.tess, 0, 0.5 - 0.06 * Math.abs(Math.sin(t * 13)), 1.55, { mood: 'angry', armL: [30, 30], armR: [30, 30], bob: Math.sin(t * 26) * 5 }, 1.0, false); seatIn('e2', 1, 'C', { mood: 'neutral', look: [0.9, 0] }); seatIn('e4', 1, 'D', { mood: 'neutral', look: [-0.9, 0] }); shoot(vis(c), V3(0.6, 1.4, 5.3), V3(0.35, 1.35, 4.7), V3(0, 1.15, 1.6), null, K(lt, d), { fov: 52 }); blit();
  }); cue(W('bag', 21) - 0.05, 'zip', { gain: 1 });
  // 22 · Same bag. Same fifteen kilos.
  add('F33', cut(22), 'two bags side by side', (lt, d, t, blit) => {
    go(P, pr, t); shoot([], V3(-0.5, 1.3, 5.1), V3(-0.15, 1.2, 4.6), V3(0, 0.95, 0), null, K(lt, d), { fov: 46 }); blit(); pill('HERS', 285, 470, '#FFFFFF', INK, pop(lt, 0.05), 84, -0.03); pill('HIS', 800, 470, '#FFFFFF', INK, pop(lt, 0.15), 84, 0.03);
  }); cue(cut(22) + 0.05, 'pop', { gain: 0.7 }); cue(cut(22) + 0.15, 'pop', { gain: 0.7 });
  add('F34', nth(22, 2), '15 and 15, but $0 and $90', (lt, d, t, blit) => {
    go(P, pr, t); shoot([], V3(0.2, 1.1, 4.6), V3(0.05, 1.1, 4.3), V3(0, 0.98, 0), null, K(lt, d), { fov: 46 }); blit(); const m = W('fifteen', 22) - nth(22, 2); pill('15 KG', 270, 500, '#FFFFFF', INK, pop(lt, m), 88, 0); pill('15 KG', 815, 500, '#FFFFFF', INK, pop(lt, m + 0.08), 88, 0); pill('$0', 270, 310, '#12B565', '#FFFFFF', pop(lt, m + 0.3), 170, -0.05); pill('$90', 790, 310, '#E8243C', '#FFFFFF', pop(lt, m + 0.4), 170, 0.05);
  }); cue(W('fifteen', 22) + 0.3, 'ding', { gain: 0.9 }); cue(W('fifteen', 22) + 0.4, 'stamp', { gain: 0.8 });
  // 23 · Yes, a real dad did this. Fifteen shirts.
  const photo = (id, at, note, f) => add(id, at, note, (lt, d, t, blit) => { go(G, g, t); f(lt, d, t); blit(); ctx.save(); ctx.strokeStyle = '#FFFDF4'; ctx.lineWidth = 70; ctx.strokeRect(20, 20, 1040, 1880); ctx.fillStyle = '#FFFDF4'; ctx.fillRect(0, 1590, 1080, 330); ctx.fillStyle = INK; ctx.font = '900 104px Inter'; ctx.textAlign = 'center'; ctx.fillText('TRUE STORY', 540, 1720); ctx.font = '900 66px Inter'; ctx.fillStyle = '#E8243C'; ctx.fillText('NICE AIRPORT, FRANCE, 2019', 540, 1812); ctx.restore(); });
  photo('F35', cut(23), 'photo card: a dad in fifteen shirts', (lt, d, t) => { G.sc.visible = false; const n = Math.min(15, 4 + Math.floor(lt * 11)); show(g.dad, 0, 0, 0.3, { n, shirt: true, mood: 'happy', aL: 40 + n * 2.4, aR: 40 + n * 2.4, sq: 0.03 * Math.sin(t * 24) }, 1.1); show(g.e0, 1.05, 0, -1.2, { mood: 'laugh', armL: [40, 100], armR: [40, 100] }, 1.1); shoot(vis(g), V3(-0.4, 1.3, 5.4), V3(-0.15, 1.3, 4.7), V3(0.05, 1.05, 0.2), null, K(lt, d)); });
  photo('F36', nth(23, 6), 'close on his collars', (lt, d, t) => { G.sc.visible = false; show(g.dad, 0, 0, 0.3, { n: 15, shirt: true, mood: 'proud', aL: 80, aR: 80, sweat: 1, blink: blink(t, 1) }, 1.1); shoot(vis(g), V3(0.4, 1.6, 3.7), V3(0.2, 1.6, 3.2), V3(0, 1.28, 0.3), null, K(lt, d)); });
  cue(cut(23), 'click', { gain: 1 }); cue(nth(23, 6), 'click', { gain: 1 });
  // 24 · Subscribe. It weighs nothing.
  add('F37', cut(24), 'a subscribe button lands on the scale: 0.0', (lt, d, t, blit) => {
    go(G, g, t); G.sc.position.set(0.1, 0, 0); G.sc.show(0); show(g.tess, -0.75, 0, -0.5, { mood: 'happy', body: 1, armR: [66, 6], look: [0.9, 0.2] }, 1.15); shoot(vis(g), V3(-0.3, 1.45, 4.9), V3(-0.1, 1.4, 4.2), V3(-0.18, 1.15, -0.2), null, K(lt, d)); blit(); const v = V3(0.1, 0.62, 0.1).project(cam), y = (0.5 - v.y * 0.5) * 1920 - (1 - clamp(lt / 0.25)) ** 2 * 700 + Math.sin(t * 5) * 8; pill('SUBSCRIBE', (v.x * 0.5 + 0.5) * 1080, y, '#FF1F2D', '#FFFFFF', 1, 84, Math.sin(t * 5) * 0.03);
  }); cue(cut(24) + 0.24, 'sparkle', { dur: 0.7, gain: 0.8 });
  // 25 · Then the air conditioning kicks in.
  const cold = (t, k) => { ctx.fillStyle = `rgba(60,150,255,${0.13 * k})`; ctx.fillRect(0, 0, 1080, 1920); ctx.fillStyle = `rgba(255,255,255,${0.95 * k})`; for (let i = 0; i < 46; i++) { const u = (rnd(i) + t * (0.35 + rnd(i * 3) * 0.4)) % 1; ctx.beginPath(); ctx.arc((rnd(i * 7) * 1300 + u * 260 + Math.sin(t * 3 + i) * 24) % 1140 - 30, u * 2000 - 40, 5 + rnd(i * 5) * 11, 0, 7); ctx.fill(); } };
  const cosy = (st = {}) => { show(c.big, -0.6, -0.3, 1.42, { n: 1, mood: 'smug', aL: 14, aR: 14, ...st }, 1.02, false); };
  const shiver = (t) => ({ legs: 'sit', armL: [-18 + Math.sin(t * 50) * 3, 118], armR: [-18 - Math.sin(t * 50) * 3, 118], bob: Math.sin(t * 60) * 4, mood: 'worried', lean: Math.sin(t * 55) * 1.6 });
  add('F38', cut(25), 'vents blow snow over the whole cabin', (lt, d, t, blit) => {
    go(C, c, t); const k = clamp((lt - 0.35) / 0.4); [['e0', 1, 'C'], ['e1', 1, 'D'], ['e2', 2, 'C'], ['e4', 2, 'D'], ['e5', 3, 'C'], ['e3', 3, 'D']].forEach(([n, r, s], i) => seatIn(n, r, s, k > 0.3 ? { ...shiver(t + i), mood: 'shock' } : { mood: 'happy' })); shoot(vis(c), V3(0, 2.1, 4.6), V3(0, 1.75, 4.0), V3(0, 1.6, 0), V3(0, 1.2, 0), K(lt, d), { fov: 54 }); blit(); cold(t, k);
  }); cue(cut(25) + 0.3, 'spray', { dur: 1.4, gain: 1.2 });
  add('F39', W('kicks', 25), 'thermometer drops', (lt, d, t, blit) => {
    go(C, c, t); seatIn('e2', 1, 'C', { ...shiver(t), mood: 'shock' }); seatIn('e4', 1, 'D', { ...shiver(t + 1), mood: 'shock' }); shoot(vis(c), V3(0.3, 1.4, 5.4), V3(0.1, 1.4, 4.9), V3(0, 1.2, 1.4), null, K(lt, d), { fov: 54 }); blit(); cold(t, 1);
  });
  // 26 · Preston's FROZEN. "Can I borrow a sweater?"
  const ice = (q) => { const v = q.project(cam), x = (v.x * 0.5 + 0.5) * 1080, y = (0.5 - v.y * 0.5) * 1920; ctx.save(); ctx.translate(x, y); ctx.fillStyle = '#BDEBFF'; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.lineJoin = 'round'; [[-46, 70], [0, 120], [44, 80]].forEach(([dx, h]) => { ctx.beginPath(); ctx.moveTo(dx - 20, 0); ctx.lineTo(dx + 20, 0); ctx.lineTo(dx, h); ctx.closePath(); ctx.fill(); ctx.stroke(); }); ctx.restore(); };
  add('F40', cut(26), 'Preston blue and shaking', (lt, d, t, blit) => {
    go(C, c, t); c.pres.tint('#C4E4FF'); show(c.pres, 0, 0.1, 1.5, { ...shiver(t), talk: 0.5 + 0.5 * Math.sin(t * 60) }, 1.15, false); shoot(vis(c), V3(0.4, 1.5, 4.3), V3(0.2, 1.5, 3.7), V3(0, 1.28, 1.5), null, K(lt, d), { fov: 50 }); blit(); ice(V3(0.0, 1.07, 1.52)); cold(t, 1);
  }); cue(cut(26) + 0.05, 'chirp', { dur: 0.6, gain: 0.5 }); [0, 0.09, 0.18, 0.27, 0.36, 0.45, 0.54].forEach((x) => cue(cut(26) + x + 0.1, 'click', { gain: 0.7 }));
  const pair = (t, tess, pres) => { c.pres.tint('#C4E4FF'); cosy(tess); show(c.pres, 0.55, 0.1, 1.5, { ...shiver(t), look: [-0.9, 0], ...pres }, 1.1, false); };
  add('F41', W('can', 26), 'he leans to cosy Tess', (lt, d, t, blit) => {
    go(C, c, t); pair(t, { blink: 1, mood: 'smug', look: [0, 0] }, { mood: 'sad', talk: talk(t) }); shoot(vis(c), V3(0.2, 1.6, 5.6), V3(0.1, 1.5, 4.9), V3(-0.03, 1.2, 1.4), null, K(lt, d), { fov: 50 }); blit(); cold(t, 0.9);
  });
  // 27 · Sure!
  add('F42', cut(27), 'her sweetest smile', (lt, d, t, blit) => {
    go(C, c, t); show(c.big, 0, -0.1, 1.42, { n: 1, mood: 'happy', aL: 14, aR: 14, talk: lt < 0.4 ? 0.8 : 0 }, 1.12, false); shoot(vis(c), V3(0, 1.6, 3.9), V3(0, 1.6, 3.3), V3(0, 1.42, 1.4), null, K(lt, d), { fov: 46 }); blit(); cold(t, 0.7);
  }); cue(cut(27), 'sparkle', { dur: 0.4, gain: 0.5 });
  // 28 · Ninety bucks.
  add('F43', cut(28), 'she holds up a sweater with a $90 tag, his face falls', (lt, d, t, blit) => {
    go(C, c, t); pair(t, { mood: 'sly', look: [0.8, 0], aR: 14, talk: lt < 0.8 ? talk(t) : 0 }, { mood: lt > 0.25 ? 'shock' : 'sad' }); shoot(vis(c), V3(-0.1, 1.5, 5.3), V3(0, 1.45, 4.9), V3(-0.03, 1.2, 1.4), null, K(lt, d), { fov: 50 }); blit(); cold(t, 0.7); const k = pop(lt, 0.02); ctx.save(); ctx.translate(530, 1090); ctx.scale(k * .92, k * .92); shirt2(ctx, 14, 0, 0, 1.15, Math.sin(t * 6) * 0.05); tag(ctx, '$90', 150, 130, 220, '#FFE14A'); ctx.restore();
  }); cue(cut(28) + 0.03, 'ding', { gain: 1 });
  return { shots: S, cues: CUES };
}
