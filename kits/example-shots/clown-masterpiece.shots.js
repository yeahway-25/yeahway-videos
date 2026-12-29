// GRANDPA PAINTED A CLOWN ON HIS $2 MILLION MASTERPIECE - sets: S violet living room, G front garden, U museum, R wash garage with 40 clowns, B exploded layers
import * as THREE from 'three';
import { ctx, clamp, lerp, eo, eio, eob } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import { CAP } from './core/captions.js';
import { Toon, PROPS, INK } from './core/toon.js';
import { V3, rnd, studio, garden, gallery, garage, lab, wipePt } from './artset.js';
CAP.y = 1450;
const mix = (a, b, k) => a.clone().lerp(b, k), blink = (t, o = 0) => (((t + o) % 3.3) < 0.12 ? 1 : 0);
const hold = (f, noDot = true) => { const h = (g, x, y) => { g.save(); g.translate(x, y); g.strokeStyle = INK; g.lineWidth = 7; g.lineJoin = g.lineCap = 'round'; f(g); g.restore(); }; h.noDot = noDot; return h; };
const spongeD = (g) => { g.fillStyle = '#22A95B'; g.beginPath(); g.roundRect(-58, -46, 116, 70, 14); g.fill(); g.stroke(); g.fillStyle = '#FFD21F'; g.beginPath(); g.roundRect(-58, -46, 116, 50, 14); g.fill(); g.stroke(); g.fillStyle = '#D99A0C'; [[-34, -30, 6], [-6, -18, 8], [24, -32, 6], [38, -14, 5], [-26, -10, 4]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }); };
const capY = (y) => { CAP.y = y; };
Object.assign(PROPS, {
  sponge: hold(spongeD),
  brush: hold((g) => { g.rotate(0.35); g.fillStyle = '#C8702F'; g.beginPath(); g.roundRect(-9, -110, 18, 150, 8); g.fill(); g.stroke(); g.fillStyle = '#C9D3E4'; g.fillRect(-14, -140, 28, 34); g.strokeRect(-14, -140, 28, 34); g.fillStyle = '#F0182D'; g.beginPath(); g.moveTo(-16, -140); g.quadraticCurveTo(-26, -180, 4, -208); g.quadraticCurveTo(26, -178, 16, -140); g.closePath(); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(0, 0, 16, 0, 7); g.fill(); }),
  palette: hold((g) => { g.fillStyle = '#E8B06A'; g.beginPath(); g.ellipse(0, -30, 96, 66, -0.15, 0, 7); g.fill(); g.stroke(); [['#F0182D', -56, -46], ['#1F8BFF', -16, -70], ['#22C55E', 30, -66], ['#FFD21F', 62, -36], ['#FFFFFF', -50, -8]].forEach(([c, x, y]) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, 16, 0, 7); g.fill(); }); g.fillStyle = INK; g.beginPath(); g.arc(10, -14, 16, 0, 7); g.fill(); }),
  boxP: hold((g) => { g.fillStyle = '#D9A05E'; g.beginPath(); g.rect(-80, -120, 160, 130); g.fill(); g.stroke(); g.fillStyle = '#F2D9A8'; g.fillRect(-14, -117, 28, 124); g.fillStyle = INK; g.beginPath(); g.arc(0, 0, 16, 0, 7); g.fill(); }),
});
const LOOK = {
  gramps: { body: '#2B7BFF', pattern: 'apron', patCol: '#FFFFFF', hat: 'beret', hatCol: '#E8243C', neck: 'scarf', neckCol: '#FFD21F', extra: ['glasses', 'mustache'], mustacheCol: '#FFFFFF' },
  rick: { body: '#FF8A1A', hat: 'quiff', hatCol: '#2A1A12', neck: 'tie', neckCol: '#7A1FA2', extra: [] },
  mia: { body: '#FFD21F', hat: 'pigtails', hatCol: '#C9562E', band: '#1FC7D8', neck: 'collar', extra: ['freckles', 'blush'], kid: true },
  artist: { body: '#FFFFFF', hat: 'none', neck: 'scarf', neckCol: '#1FC7D8', extra: ['beard'], beardCol: '#5A3A2A' },
};
export function buildShots(E) {
  const S = [], CUES = []; let pending = null, scene = null;
  const flush = () => { if (pending) { E.render(scene, cam, pending); pending = null; } };
  const add = (id, at, note, fn) => S.push({ id, at, note, draw(lt, d, t, blit) { pending = null; fn(lt, d, t, () => { flush(); blit(); }); flush(); } });
  const cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06), W = (w, l) => Wd(w, l) - 0.05;
  const cam = camera(50), H = studio(E), G = garden(E), U = gallery(E), R = garage(E), B = lab(E);
  const shoot = (ps, from, to, a1, a2, k, o = {}) => { const f = o.fov || 50; if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); } cam.position.copy(to ? mix(from, to, k) : from); const tg = a2 ? mix(a1, a2, k) : a1; cam.up.set(0, 1, 0); cam.lookAt(tg); if (o.roll) cam.rotateZ(o.roll); cam.updateMatrixWorld(true); ps.forEach((p) => p.face(cam)); pending = { exposure: 1.12, sat: 1.18, warm: 0.02, bloom: 0.05, aperture: 0.0004, maxblur: 0.004, ...o, focus: o.focus ?? cam.position.distanceTo(tg) }; };
  const mk = (X, ks) => { const o = {}; ks.forEach((k) => { o[k] = new Toon({ ...LOOK[k], extra: [...LOOK[k].extra] }, { height: LOOK[k].kid ? 1.4 : 1.75, res: 2 }); X.scene.add(o[k].group); }); return o; };
  const h = mk(H, ['gramps', 'rick', 'mia']), g_ = mk(G, ['gramps', 'rick', 'mia']), u_ = mk(U, ['artist']), r_ = mk(R, ['rick']), b_ = {};
  const go = (X, ps, t) => { CAP.y = 1450; scene = X.scene; X.reset(t); Object.values(ps).forEach((p) => { p.group.visible = false; p.group.scale.setScalar(1); p.blob.visible = true; p.group.rotation.set(0, 0, 0); }); };
  const show = (p, x, y, z, st, sc = 1, blob = true, rz = 0) => { p.group.visible = true; p.group.scale.setScalar(sc); p.at(x, y, z); p.blob.visible = blob; p.set(st); p.group.rotation.z = rz; return p; };
  const vis = (o) => Object.values(o).filter((p) => p.group.visible);
  const Q = (lt, d) => eo(clamp(lt / d)), QI = (lt, d) => eio(clamp(lt / d)), lin = (lt, d) => clamp(lt / d), pop = (lt, dd = 0) => eob(clamp((lt - dd) / 0.18));
  const pill = (text, x, y, bg = '#FFE14A', fg = INK, sc = 1, size = 64, rot = 0) => { if (sc <= 0.01) return; ctx.save(); ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(text).width + size * 1.1; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 6, -size * 0.72, w, size * 1.5, size * 0.75); ctx.fill(); ctx.fillStyle = bg; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(-w / 2, -size * 0.8, w, size * 1.5, size * 0.75); ctx.fill(); ctx.stroke(); ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, -size * 0.05); ctx.restore(); };
  const word = (w, x, y, size, col, rot, p) => { if (p <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(p, p); ctx.font = `900 ${size}px Inter`; ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.lineWidth = size * 0.17; ctx.strokeStyle = INK; ctx.strokeText(w, 0, 0); ctx.fillStyle = col; ctx.fillText(w, 0, 0); ctx.restore(); };
  const flail = (t, o = {}) => ({ mood: 'shock', scream: 1, armL: [130, 20 + Math.sin(t * 24) * 35], armR: [130, 20 - Math.sin(t * 24) * 35], ...o });
  const pj = (v) => { const q = v.clone().project(cam); return [(q.x * 0.5 + 0.5) * 1080, (0.5 - q.y * 0.5) * 1920]; };
  // 2D arm from a world point to a screen point, with a tool in the hand; tip of the tool lands on (x, y)
  const arm2 = (sh, x, y, tool, sc = 1, bend = 60, col = '#F0182D') => { const a = pj(sh); let hx, hy; ctx.save(); ctx.strokeStyle = INK; ctx.lineCap = ctx.lineJoin = 'round';
    if (tool === 'brush') { const dx = a[0] - x, dy = a[1] - y + 160 * sc, l = Math.hypot(dx, dy); hx = x + dx / l * 250 * sc; hy = y + dy / l * 250 * sc; } else { hx = x; hy = y; }
    ctx.lineWidth = 20 * sc; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo((a[0] + hx) / 2, (a[1] + hy) / 2 + bend * sc, hx, hy); ctx.stroke();
    if (tool === 'brush') { ctx.save(); ctx.translate(hx, hy); ctx.rotate(Math.atan2(y - hy, x - hx) + 1.571); ctx.scale(sc, sc); ctx.lineWidth = 9; ctx.fillStyle = '#E88A3C'; ctx.beginPath(); ctx.roundRect(-14, -140, 28, 230, 12); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#C9D3E4'; ctx.beginPath(); ctx.rect(-21, -182, 42, 48); ctx.fill(); ctx.stroke(); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-25, -180); ctx.quadraticCurveTo(-42, -230, 0, -262); ctx.quadraticCurveTo(42, -230, 25, -180); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
    if (tool === 'sponge') { ctx.save(); ctx.translate(hx, hy); ctx.rotate(-0.2); ctx.scale(1.9 * sc, 1.9 * sc); ctx.lineWidth = 6; spongeD(ctx); ctx.restore(); }
    ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(hx, hy + (tool === 'sponge' ? 6 : 0), 38 * sc, 42 * sc, 0, 0, 7); ctx.fill(); ctx.restore(); };
  // 0 · Grandpa's painting a CLOWN...
  add('F00', 0, 'FRAME 0: grinning Grandpa slaps a fat red clown nose on a gold-framed masterpiece; Rick screams behind', (lt, d, t, blit) => {
    go(H, h, t); H.P.position.set(0.3, 1.66, -0.3); H.P.scale.setScalar(1.06); H.P.set({ paint: lerp(0.335, 0.42, lin(lt, d)), tagOn: 1 }); H.es.position.x = 0.3; H.P.tag.scale.setScalar(1.4); H.P.tag.position.set(0.3, 0.6, 0.14);
    show(h.gramps, -0.55, 0.0, 0.3, { mood: 'laugh', armL: [28, 62], noR: 1, holdL: PROPS.palette, bob: Math.sin(t * 16) * 4 }, 1.04);
    show(h.rick, 0.36, 1.2, -0.95, flail(t, { armL: [148, 96 + Math.sin(t * 30) * 8], armR: [148, 96 - Math.sin(t * 30) * 8], bob: Math.sin(t * 40) * 5 }), 1.2, false);
    shoot(vis(h), V3(0.06, 1.95, 3.6), V3(0.06, 1.95, 3.45), V3(-0.06, 1.78, -0.1), null, lin(lt, d), { fov: 49 }); blit();
    const n = pj(H.P.pt(360 + Math.sin(t * 14) * 26, 372 + Math.cos(t * 14) * 20)); arm2(V3(-0.5, 1.17, 0.32), n[0] - 10, n[1] + 10, 'brush', 0.95, 90);
  }); cue(0.05, 'squish', { gain: 1 }); cue(0.1, 'shriek', { dur: 0.7, gain: 0.4 });
  add('F01', 0.82, 'macro: the red grin is finished with a fat stroke', (lt, d, t, blit) => {
    go(H, h, t); H.P.set({ paint: lerp(0.24, 0.46, lin(lt, d)) }); shoot([], V3(0.55, 1.72, 1.35), V3(0.42, 1.66, 1.12), V3(0.36, 1.55, -0.2), null, lin(lt, d), { fov: 48 }); blit();
    const u = lin(lt, d), q = Math.PI * (0.93 - u * 0.86), n = pj(H.P.pt(360 + Math.cos(q) * 118, 420 + Math.sin(q) * 62)); arm2(V3(-0.35, 0.75, 0.3), n[0], n[1], 'brush', 1.5, 60);
  }); cue(0.85, 'squish', { gain: 1.2 });
  // 1 · on his two-million-dollar MASTERPIECE.
  add('F02', cut(1), 'the $2 MILLION tag swings; the painting as it was a minute ago', (lt, d, t, blit) => {
    go(H, h, t); H.P.set({ paint: 0.46, tagOn: 1 }); H.P.tag.position.x = 0.27; H.P.tag.rotation.z = -0.1 + Math.sin(t * 7) * 0.1; shoot([], V3(0.95, 2.2, 2.0), V3(0.7, 2.1, 1.65), V3(0.43, 1.72, -0.2), null, Q(lt, d), { fov: 44 }); blit();
  }); cue(W('two', 1), 'ding', { gain: 0.9 });
  add('F03', W('masterpiece', 1) - 0.05, 'Grandpa flicks blue paint on, delighted', (lt, d, t, blit) => {
    go(H, h, t); H.P.position.set(0.55, 1.55, -0.35); H.P.rotation.y = -0.35; H.es.position.x = 0.55; H.P.set({ paint: lerp(0.45, 0.62, lin(lt, d)) }); show(h.gramps, -0.4, 0, 0.15, { mood: 'laugh', armL: [28, 62], holdL: PROPS.palette, armR: [96, 28], holdR: PROPS.brush, bob: Math.sin(t * 20) * 5, lean: 4 }, 1.12); shoot(vis(h), V3(-0.3, 1.75, 2.7), V3(-0.2, 1.75, 2.3), V3(0.0, 1.62, -0.1), null, Q(lt, d)); blit();
  }); cue(W('masterpiece', 1) + 0.1, 'squish', { gain: 1.1 });
  // 2 · Nephew Rick? NOT taking it well.
  add('F04', cut(2), 'Rick close, both hands on his head', (lt, d, t, blit) => {
    go(H, h, t); H.P.visible = H.es.visible = false; show(h.rick, 0.6, 0, -0.8, { mood: 'shock', armL: [148, 96], armR: [148, 96], bob: Math.sin(t * 34) * 4, look: [-0.7, 0.2] }, 1.25); shoot(vis(h), V3(0.4, 1.95, 1.7), V3(0.5, 1.95, 1.2), V3(0.58, 1.78, -0.8), null, Q(lt, d)); blit();
  }); cue(cut(2), 'gasp', { dur: 0.6, gain: 0.8 });
  add('F05', W('not', 2), 'he bites the sofa', (lt, d, t, blit) => {
    go(H, h, t); H.P.visible = H.es.visible = false; show(h.rick, 2.35, -0.25, -1.45, { mood: 'angry', scream: 1, tears: 1, armL: [150 + Math.sin(t * 30) * 20, 20], armR: [150 - Math.sin(t * 30) * 20, 20], legs: 'jump' }, 1.2, false, Math.sin(t * 22) * 0.12); if (0) show(h.gramps, 1.2, 0, -0.6, { mood: 'smug', armL: [28, 62], holdL: PROPS.palette, armR: [20, 60], look: [0.9, 0], blink: blink(t) }, 1.1); shoot(vis(h), V3(1.9, 1.8, 1.9), V3(2.0, 1.75, 1.5), V3(2.2, 1.45, -1.2), null, Q(lt, d)); blit();
  }); cue(W('not', 2) + 0.05, 'shriek', { dur: 0.9, gain: 0.45 });
  // 3 · See, Grandpa's moving out,
  add('F06', cut(3), 'sunny garden: BYE HOUSE truck, Grandpa waves a box', (lt, d, t, blit) => {
    go(G, g_, t); G.P.visible = true; G.P.position.set(0.55, 0.78 + Math.abs(Math.sin(t * 10)) * 0.04, 1.45); G.P.rotation.set(0, -0.12, 0.06); G.P.set({ paint: 1 }); show(g_.gramps, -0.35, 0, 1.2, { mood: 'happy', armR: [150, 10 + Math.sin(t * 14) * 25], armL: [40, 60], holdL: PROPS.boxP, legs: 'walk', phase: t * 10, bob: -Math.abs(Math.sin(t * 10)) * 10 }, 1.15); shoot(vis(g_), V3(-0.8, 1.5, 5.4), V3(-0.2, 1.6, 4.8), V3(0.5, 1.75, -1), null, Q(lt, d), { fov: 54 }); blit();
  }); cue(cut(3) + 0.1, 'honk', { gain: 0.6 });
  // 4 · so everybody gets ONE thing.
  add('F07', cut(4), 'three in a row; ONE', (lt, d, t, blit) => {
    go(G, g_, t); show(g_.gramps, 0, 0.0, 0.2, { mood: 'happy', armR: [158, 6], armL: [16, 30], blink: blink(t) }, 1.15); show(g_.rick, -0.68, 0, 0.6, { mood: 'sly', armL: [40, 118 + Math.sin(t * 20) * 6], armR: [40, 118 - Math.sin(t * 20) * 6], look: [0.6, -0.2] }, 1.12); show(g_.mia, 0.68, 0, 0.7, { mood: 'happy', armL: [20, 20], armR: [20, 20], bob: -Math.abs(Math.sin(t * 9)) * 22 }, 1.15); shoot(vis(g_), V3(0.2, 1.7, 5.0), V3(0.0, 1.75, 4.6), V3(0, 1.5, 0.2), null, Q(lt, d), { fov: 52 }); blit(); word('1', 590, 330, 330, '#FFE14A', -0.06, pop(lt, W('one', 4) - cut(4)));
  }); cue(W('one', 4) + 0.05, 'ding', { gain: 0.9 });
  // 5 · And greedy Rick picks first.
  add('F08', cut(5), 'Rick elbows to the front rubbing his hands', (lt, d, t, blit) => {
    go(G, g_, t); const u = eo(clamp(lt / 0.4)); show(g_.mia, lerp(0.1, 1.9, u), 0, 0.5, { mood: 'worried', armL: [60, 20], armR: [60, 20] }, 1.15, true, -0.22 * u); show(g_.rick, lerp(-1.4, -0.2, u), 0, 1.2, { mood: 'sly', armL: [40, 118 + Math.sin(t * 22) * 8], armR: [40, 118 - Math.sin(t * 22) * 8], lean: 5 }, 1.2); shoot(vis(g_), V3(0.4, 1.5, 4.0), V3(0.1, 1.7, 3.2), V3(0, 1.62, 1), null, Q(lt, d)); blit(); pill('1ST', 760, 420, '#FFE14A', INK, pop(lt, W('first', 5) - cut(5)), 110, 0.1);
  }); cue(cut(5) + 0.1, 'boing', { gain: 0.6 }); cue(W('first', 5) + 0.05, 'pop', { gain: 0.9 });
  // 6 · He called that painting in MARCH.
  add('F09', cut(6), 'flashback: clean masterpiece with his sticker, Rick hugs the frame', (lt, d, t, blit) => {
    go(H, h, t); const k = clamp((lt - 0.35) / 0.12); H.P.position.set(0.3, 1.66, -0.3); H.P.scale.setScalar(1.06); H.es.position.x = 0.3; H.P.set({ name: k > 0 ? 1 : 0 }); H.P.name_.scale.setScalar(k > 0 ? lerp(3.2, 1.9, k) : 1); H.P.name_.position.set(-0.05, -0.4, 0.13 + (1 - k) * 0.5); H.P.name_.rotation.z = 0.12; show(h.rick, -0.52, 0, 0.2, { mood: 'sly', armR: [k > 0 && k < 1 ? 100 : 78, 20], armL: [30, 80], look: [0.8, 0] }, 1.08); shoot(vis(h), V3(-0.5, 1.8, 3.3), V3(-0.1, 1.8, 2.9), V3(0.0, 1.62, -0.1), null, Q(lt, d)); blit(); H.P.name_.scale.setScalar(1);
  }); cue(cut(6) + 0.42, 'stamp', { gain: 1.1 });
  add('F10', W('march', 6), 'close: RICK\'S! sticker across her gown', (lt, d, t, blit) => {
    go(H, h, t); H.P.set({ name: 1 }); H.P.name_.scale.setScalar(1.9); H.P.name_.position.set(-0.05, -0.3, 0.13); H.P.name_.rotation.z = 0.12; shoot([], V3(0.1, 1.55, 2.0), V3(0.22, 1.5, 1.7), V3(0.34, 1.32, -0.2), null, Q(lt, d), { fov: 46 }); blit(); H.P.name_.scale.setScalar(1); pill('MARCH', 540, 300, '#FFFFFF', '#E8243C', pop(lt, 0.02), 110, -0.05);
  });
  // 7 · Now it's got a big red NOSE.
  add('F11', cut(7), 'the full clown, dripping, curls and bow tie', (lt, d, t, blit) => {
    go(H, h, t); H.P.position.set(0.0, 1.62, -0.3); H.P.scale.setScalar(1.1); H.es.position.x = 0; H.P.set({ paint: 1 }); shoot([], V3(-0.5, 1.7, 2.6), V3(0.1, 1.68, 2.2), V3(0, 1.62, -0.3), null, Q(lt, d)); blit();
  }); cue(cut(7) + 0.05, 'boing', { gain: 0.8 });
  add('F12', W('nose', 7) - 0.1, 'crash zoom on the nose, Rick reflected in horror', (lt, d, t, blit) => {
    go(H, h, t); H.P.position.set(0.0, 1.62, -0.3); H.P.scale.setScalar(1.1); H.P.set({ paint: 1 }); shoot([], V3(0.05, 1.75, 1.3), V3(0.0, 1.73, 0.75), V3(0, 1.72, -0.3), null, Q(lt, 0.3), { fov: 46 }); blit();
  }); cue(W('nose', 7), 'honk', { gain: 0.9 });
  // 8 · Rick rubs it. Nothing.
  add('F13', cut(8), 'Rick scrubs the nose with his sleeve', (lt, d, t, blit) => {
    go(H, h, t); H.P.position.set(0.32, 1.62, -0.35); H.es.position.x = 0.32; H.P.set({ paint: 1 }); show(h.rick, -0.5, 0, 0.1, { mood: 'angry', noR: 1, armL: [30, 100], sweat: 1, lean: 3 + Math.sin(t * 26) * 2 }, 1.1); shoot(vis(h), V3(-0.1, 1.8, 3.0), V3(0.0, 1.8, 2.5), V3(0.02, 1.62, -0.1), null, Q(lt, d)); blit(); const n = pj(H.P.pt(360 + Math.sin(t * 26) * 70, 375)); arm2(V3(-0.33, 1.25, 0.12), n[0], n[1], 'hand', 1.1, 80);
  }); cue(cut(8) + 0.05, 'squeak', { gain: 0.8 }); cue(cut(8) + 0.35, 'squeak', { gain: 0.8 });
  add('F14', W('nothing', 8), 'the clown grins on; Rick stares at a clean hand', (lt, d, t, blit) => {
    go(H, h, t); H.P.position.set(0.4, 1.7, -0.35); H.es.position.x = 0.4; H.P.set({ paint: 1 }); show(h.rick, -0.42, 0, 0.0, { mood: 'worried', armR: [40, 128], armL: [10, 10], look: [0.9, 0.5] }, 1.1); shoot(vis(h), V3(0.2, 1.9, 3.1), V3(0.1, 1.88, 2.8), V3(0.03, 1.68, -0.1), null, Q(lt, d)); blit();
  });
  // 9 · "It's GARBAGE!"
  add('F15', cut(9), 'Rick screams at camera, arms flung', (lt, d, t, blit) => {
    go(H, h, t); H.P.position.set(0.55, 1.75, -1.0); H.es.position.set(0.55, 0, -1.1); H.P.set({ paint: 1 }); show(h.rick, 0, 0, 0.2, flail(t, { mood: 'angry', talk: 1, armL: [100, 20 + Math.sin(t * 24) * 25], armR: [100, 20 - Math.sin(t * 24) * 25] }), 1.2); shoot(vis(h), V3(0.1, 1.6, 2.7), V3(0.05, 1.75, 1.9), V3(0.05, 1.75, 0.1), null, Q(lt, 0.4), { fov: 54 }); blit(); H.es.position.z = -0.35;
  }); cue(cut(9), 'slam', { gain: 0.7 });
  // 10 · So he grabs the giant gold clock.
  add('F16', cut(10), 'the clock gleams, hands tick, Rick rises behind', (lt, d, t, blit) => {
    go(H, h, t); H.P.visible = H.es.visible = false; H.ck.visible = true; H.ck.position.set(0, 0.5, -0.2); H.ck.scale.setScalar(0.95); H.ck.tick(t); show(h.rick, 0.0, lerp(-0.2, 0.85, eo(clamp((lt - 0.15) / 0.35))), -0.75, { mood: 'laugh', armL: [120, 60], armR: [120, 60] }, 1.2, false); shoot(vis(h), V3(-0.6, 1.9, 3.2), V3(-0.1, 2.0, 2.9), V3(0, 1.85, -0.3), null, Q(lt, d)); capY(190); blit(); for (let i = 0; i < 5; i++) { const q = Math.max(0, Math.sin(t * 6 + i * 1.7)); ctx.save(); ctx.translate([260, 800, 760, 330, 560][i], [900, 820, 1180, 1230, 760][i]); ctx.scale(q, q); ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); for (let j = 0; j < 8; j++) { const a = j / 8 * 6.283, r = j % 2 ? 9 : 52; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.fill(); ctx.restore(); }
  }); cue(cut(10) + 0.1, 'sparkle', { dur: 0.9, gain: 0.6 }); H.ck.scale.setScalar(1);
  add('F17', W('gold', 10), 'he waddles off down the path hugging it', (lt, d, t, blit) => {
    go(G, g_, t); const z = lerp(-1.4, 1.5, lin(lt, d)), x = lerp(-0.3, 0.1, lin(lt, d)), w = Math.sin(t * 16) * 0.08; show(g_.rick, x, 0, z, { mood: 'laugh', armL: [70, 40], armR: [70, 40], legs: 'run', phase: t * 16 }, 1.2, true, w); G.ck.visible = true; G.ck.scale.setScalar(0.72); G.ck.position.set(x, 0.32, z + 0.3); G.ck.rotation.z = w; G.ck.tick(t * 3); shoot(vis(g_), V3(0.9, 1.3, 4.6), V3(0.5, 1.5, 4.4), V3(0.05, 1.5, -0.5), null, lin(lt, d), { fov: 52 }); blit();
  }); [0.1, 0.35, 0.6].forEach((x) => cue(W('gold', 10) + x, 'tock', { gain: 0.8 }));
  // 11 · Then little Mia picks...
  add('F18', cut(11), 'Mia tiptoes past the gold pictures, finger on chin', (lt, d, t, blit) => {
    go(H, h, t); H.P.visible = H.es.visible = false; show(h.mia, lerp(-0.7, 0.1, lin(lt, d)), 0, 0.2, { mood: 'neutral', legs: 'walk', phase: t * 9, armR: [48, 122], armL: [14, 20], look: [Math.sin(t * 5) * 0.9, -0.6], bob: -Math.abs(Math.sin(t * 9)) * 10 }, 1.3); shoot(vis(h), V3(0.5, 1.15, 3.0), V3(0.3, 1.25, 2.6), V3(0.0, 1.35, 0), null, Q(lt, d)); blit();
  });
  add('F19', W('picks', 11), 'her eyes stop on something', (lt, d, t, blit) => {
    go(H, h, t); H.P.visible = H.es.visible = false; show(h.mia, 0, 0, 0.2, { mood: lt < 0.25 ? 'neutral' : 'happy', armL: [30, 128], armR: [30, 128], look: [0, -0.4], bob: -Math.max(0, Math.sin(lt * 9)) * 14 }, 1.3); shoot(vis(h), V3(0.05, 1.35, 1.9), V3(0.0, 1.32, 1.35), V3(0, 1.25, 0.2), null, Q(lt, d)); blit();
  }); cue(W('picks', 11) + 0.25, 'pop', { gain: 0.7 });
  // 12 · the clown.
  add('F20', cut(12), 'she hugs the ugly clown', (lt, d, t, blit) => {
    go(H, h, t); H.es.visible = false; H.P.position.set(0.12, 1.2, -0.1); H.P.rotation.z = Math.sin(t * 8) * 0.05; H.P.set({ paint: 1 }); show(h.mia, 0.02, 0, 0.28, { mood: 'happy', armL: [100, 36], armR: [100, 36] }, 0.86); shoot(vis(h), V3(0.4, 1.5, 3.0), V3(0.15, 1.4, 2.55), V3(0.08, 1.2, 0), null, Q(lt, d)); blit();
  }); cue(cut(12) + 0.05, 'squeak', { gain: 0.8 });
  // 13 · "Because YOU made it, Grandpa."
  add('F21', cut(13), 'Mia looks up', (lt, d, t, blit) => {
    go(H, h, t); H.es.visible = false; H.P.position.set(0.5, 1.0, -0.2); H.P.rotation.z = -0.1; H.P.set({ paint: 1 }); show(h.mia, -0.2, 0, 0.3, { mood: 'happy', talk: Math.abs(Math.sin(t * 13)), armL: [16, 10], armR: [70, 20], look: [-0.5, -0.9] }, 1.2); shoot(vis(h), V3(-0.3, 1.9, 2.4), V3(-0.15, 1.75, 2.0), V3(0.0, 1.2, 0.1), null, Q(lt, d)); blit();
  });
  add('F22', W('made', 13), 'Grandpa melts, hand on heart, a tear', (lt, d, t, blit) => {
    go(H, h, t); H.P.visible = H.es.visible = false; show(h.gramps, -0.7, 0, -0.5, { mood: 'happy', tears: 1, armR: [30, -100], armL: [10, 10], lean: Math.sin(t * 3) * 2 }, 1.2); shoot(vis(h), V3(-0.3, 1.8, 1.7), V3(-0.55, 1.85, 1.3), V3(-0.7, 1.7, -0.5), null, Q(lt, d)); blit(); for (let i = 0; i < 4; i++) { const u = clamp((lt - i * 0.1) / 0.9); if (u <= 0) continue; ctx.save(); ctx.translate([260, 830, 330, 770][i], [700, 640, 1000, 960][i] - u * 260); const s = Math.sin(u * 3.14) * [1.4, 1.8, 1.1, 1.2][i]; ctx.scale(s, s); ctx.fillStyle = '#FF3B5C'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, 34); ctx.bezierCurveTo(-60, -10, -34, -50, 0, -20); ctx.bezierCurveTo(34, -50, 60, -10, 0, 34); ctx.fill(); ctx.stroke(); ctx.restore(); }
  }); cue(W('made', 13) + 0.1, 'sparkle', { dur: 0.7, gain: 0.45 });
  // 14 · Grandpa hands her... a wet sponge.
  add('F23', cut(14), 'he winks, reaches behind his back', (lt, d, t, blit) => {
    go(H, h, t); H.es.visible = H.P.visible = false; show(h.gramps, -0.35, 0, 0, { mood: 'sly', armR: [30, 40], armL: [24, -40], look: [0.7, 0.6] }, 1.15); show(h.mia, 0.46, 0, 0.3, { mood: 'neutral', look: [-0.8, -0.8], armL: [12, 10], armR: [12, 10], blink: blink(t) }, 1.15); shoot(vis(h), V3(0.5, 1.6, 3.4), V3(0.3, 1.6, 3.0), V3(0.1, 1.45, 0), null, Q(lt, d)); blit();
  });
  add('F24', W('a', 14) - 0.12, 'the dripping sponge fills the frame', (lt, d, t, blit) => {
    go(H, h, t); H.es.visible = H.P.visible = false; H.sp.visible = true; H.sp.scale.setScalar(0.95); H.sp.position.set(0, lerp(0.7, 1.25, eob(clamp(lt / 0.25))), 0.6); H.sp.rotation.set(0.35, Math.PI + 0.45 + Math.sin(t * 3) * 0.15, 0.15); show(h.mia, 0.0, 0.35, -0.9, { mood: 'shock', look: [0, 0.9], armL: [12, 10], armR: [12, 10] }, 1.35, false); shoot(vis(h), V3(0.25, 1.75, 2.5), V3(0.1, 1.7, 2.1), V3(0, 1.5, 0.3), null, Q(lt, d), { focus: 1.7 }); blit(); const c = pj(V3(0, 1.08, 0.6)); for (let i = 0; i < 7; i++) { const u = (t * 1.5 + rnd(i)) % 1; ctx.fillStyle = '#6FC8FF'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(c[0] - 140 + i * 46, c[1] + u * u * 620, 13, 20, 0, 0, 7); ctx.fill(); ctx.stroke(); }
  }); cue(W('a', 14) - 0.08, 'plop', { gain: 1 }); cue(W('sponge', 14), 'squish', { gain: 1.1 });
  // 15 · One wipe...
  const wipeShot = (lt, a, b, k, o) => { H.P.position.set(0.0, 1.62, -0.3); H.P.scale.setScalar(1.1); H.es.position.x = 0; H.P.set(o); shoot([], a, b, V3(0, 1.62, -0.3), null, k); };
  add('F25', cut(15), 'sponge lands on the wig and drags', (lt, d, t, blit) => {
    go(H, h, t); const u = clamp((lt - 0.2) / (d - 0.2)), k = lerp(0, 0.2, eio(u)); H.P.position.set(0.0, 1.62, -0.3); H.P.scale.setScalar(1.1); H.es.position.x = 0; H.P.set({ paint: 1, wipe: lt > 0.2 ? Math.max(0.004, k) : 0, melt: u * 0.3 }); shoot([], V3(-0.2, 1.95, 2.0), V3(-0.16, 1.9, 1.7), V3(-0.12, 1.75, -0.3), null, Q(lt, d), { fov: 48 }); blit(); const p = pj(H.P.pt(...wipePt(k))), s = clamp(lt / 0.2); arm2(V3(-1.1, 1.0, 0.5), lerp(p[0] - 500, p[0], eo(s)), lerp(p[1] + 700, p[1], eo(s)), 'sponge', 1.35, 100);
  }); cue(cut(15) + 0.22, 'squish', { gain: 1.2 }); cue(cut(15) + 0.5, 'squeak', { gain: 0.5 });
  // 16 · and the clown MELTS off.
  add('F26', cut(16) - 0.12, 'left half washes clean: half clown, half masterpiece', (lt, d, t, blit) => {
    go(H, h, t); const u = lin(lt, d * 0.92), k = lerp(0.2, 0.5, eio(u)); wipeShot(lt, V3(-0.4, 1.7, 2.35), V3(0.1, 1.66, 2.05), Q(lt, d), { paint: 1, wipe: k, melt: lerp(0.3, 1, u), water: 1 }); blit(); const p = pj(H.P.pt(...wipePt(k))); arm2(V3(-1.2, 0.8, 0.5), p[0], p[1], 'sponge', 1.15, 100);
  }); cue(cut(16), 'squish', { gain: 1.1 }); cue(cut(16) + 0.3, 'squish', { gain: 1 }); cue(W('melts', 16), 'sparkle', { dur: 1.0, gain: 0.6 });
  add('F27', W('off', 16) - 0.02, 'Mia stunned beside the half-and-half', (lt, d, t, blit) => {
    go(H, h, t); H.P.position.set(0.32, 1.65, -0.35); H.es.position.x = 0.32; H.P.set({ paint: 1, wipe: 0.5, melt: 1 }); show(h.mia, -0.48, 0.15, 0.2, { mood: 'shock', armR: [70, 60], holdR: PROPS.sponge, armL: [120, 70] }, 1.2); shoot(vis(h), V3(-0.1, 1.7, 3.1), V3(0.0, 1.7, 2.8), V3(0.02, 1.55, -0.1), null, Q(lt, d)); blit();
  });
  // 17 · The masterpiece? OIL paint, under varnish.
  const layers = (lt, k, o) => { scene = B.scene; const s = o.s ?? 1; B.A.position.set(-0.32 * s, -0.12 * s, -0.75 * s); B.B.position.set(0, 0, 0); B.C.position.set(0.32 * s, 0.12 * s, 0.75 * s); [B.A, B.B, B.C].forEach((g) => { g.rotation.y = -0.42; }); B.B.visible = !!o.v; B.C.visible = !!o.c; B.C.position.x += (1 - (o.cIn ?? 1)) * 3; B.B.position.x += (1 - (o.vIn ?? 1)) * 3; };
  add('F28', cut(17), 'the clean oil painting turns in yellow space', (lt, d, t, blit) => { layers(lt, 0, { s: 1 }); shoot([], V3(0.6, 0.3, 4.4), V3(0.9, 0.2, 4.1), V3(-0.1, -0.12, -0.4), null, Q(lt, d), { fov: 46, aperture: 0, vignette: 0 }); blit(); pill('OIL PAINT', 540, 330, '#FFFFFF', INK, pop(lt, W('oil', 17) - cut(17)), 100, -0.04); }); cue(W('oil', 17) + 0.03, 'pop', { gain: 0.8 });
  add('F29', W('under', 17), 'a glassy varnish sheet slides over it', (lt, d, t, blit) => { layers(lt, 0, { s: 1, v: 1, vIn: eo(clamp(lt / 0.4)) }); shoot([], V3(0.9, 0.2, 4.1), V3(1.2, 0.35, 4.3), V3(0.0, -0.05, -0.2), null, Q(lt, d), { fov: 48, aperture: 0, vignette: 0 }); blit(); pill('VARNISH', 540, 330, '#BFEFFF', INK, pop(lt, W('varnish', 17) - W('under', 17)), 100, 0.04); }); cue(W('under', 17) + 0.05, 'slide', { dur: 0.5, gain: 1.3 }); cue(W('varnish', 17) + 0.1, 'ding', { gain: 0.6 });
  // 18 · The clown? Just watercolor on top.
  add('F30', cut(18), 'the clown layer slaps on in front', (lt, d, t, blit) => { layers(lt, 0, { s: 1, v: 1, c: 1, cIn: eo(clamp(lt / 0.35)) }); shoot([], V3(1.0, 0.3, 4.9), V3(0.7, 0.3, 4.6), V3(0.1, 0.02, 0), null, Q(lt, d), { fov: 50, aperture: 0, vignette: 0 }); blit(); pill('WATERCOLOR', 540, 300, '#FF5FA2', '#FFFFFF', pop(lt, W('watercolor', 18) - cut(18)), 96, -0.04); }); cue(cut(18) + 0.2, 'plop', { gain: 1 }); cue(W('watercolor', 18) + 0.03, 'pop', { gain: 0.7 });
  add('F31', W('on', 18) - 0.02, 'it slides off like a wet sticker', (lt, d, t, blit) => { layers(lt, 0, { s: 1, v: 1, c: 1 }); const u = lin(lt, d); B.C.position.y -= u * u * 2.6; B.C.rotation.z = -u * 0.5; shoot([], V3(0.7, 0.3, 4.6), V3(0.6, 0.2, 4.3), V3(0.05, 0.0, 0), null, Q(lt, d), { fov: 50, aperture: 0, vignette: 0 }); blit(); B.C.rotation.z = 0; }); cue(W('on', 18), 'squish', { gain: 0.9 });
  // 19 · An artist really saved dozens of paintings this way.
  add('F32', cut(19), 'museum: portraits disappear under painted flowers', (lt, d, t, blit) => { go(U, u_, t); U.state((i) => [clamp(lt / d * 2.2 - i * 0.14), 0]); show(u_.artist, 0.0, 0, -0.6, { mood: 'sly', armL: [118 + Math.sin(t * 18) * 22, 20], armR: [118 - Math.sin(t * 18) * 22, 20], holdL: PROPS.brush, holdR: PROPS.brush }, 1.15); shoot(vis(u_), V3(-0.7, 1.9, 4.0), V3(-0.1, 2.1, 3.7), V3(0, 2.2, -2), null, Q(lt, d), { fov: 54 }); blit(); }); cue(cut(19) + 0.1, 'squish', { gain: 0.9 }); cue(cut(19) + 0.45, 'squish', { gain: 0.8 });
  add('F33', W('saved', 19), 'a sponge sweeps down and every face comes back', (lt, d, t, blit) => { go(U, u_, t); U.state((i) => [1, clamp(lt / d * 1.9 - (i % 4) * 0.2)]); show(u_.artist, 0.0, 0, -0.4, { mood: 'laugh', armL: [100, 40], armR: [128 + Math.sin(t * 16) * 26, 20], holdR: PROPS.sponge }, 1.15); shoot(vis(u_), V3(0.7, 2.0, 3.8), V3(0.1, 2.15, 3.5), V3(0, 2.25, -2), null, Q(lt, d), { fov: 54 }); blit(); pill('TRUE STORY', 540, 260, '#FFE14A', INK, pop(lt, 0.15), 84, -0.04); }); cue(W('saved', 19) + 0.05, 'squish', { gain: 1 }); cue(W('dozens', 19), 'sparkle', { dur: 1.0, gain: 0.6 });
  // 20 · Rick sprints back. "TRADE! TRADE!"
  add('F34', cut(20), 'Rick sprints up the path with the clock', (lt, d, t, blit) => { go(G, g_, t); const z = lerp(-3, 2.1, lin(lt, d)), w = Math.sin(t * 24) * 0.1; show(g_.rick, 0, 0, z, { mood: 'shock', scream: 1, sweat: 1, armL: [70, 40], armR: [70, 40], legs: 'run', phase: t * 26, bob: -Math.abs(Math.sin(t * 13)) * 24 }, 1.2, true, w); G.ck.visible = true; G.ck.scale.setScalar(0.72); G.ck.position.set(0, 0.34 + Math.abs(Math.sin(t * 13)) * 0.06, z + 0.3); G.ck.rotation.z = w; G.ck.tick(t * 8); shoot(vis(g_), V3(-0.6, 1.0, 5.0), V3(-0.2, 1.2, 4.9), V3(0, 1.6, -2), V3(0, 1.45, 1), lin(lt, d), { fov: 54, roll: w * 0.3 }); blit(); }); [0.05, 0.25, 0.45, 0.65].forEach((x) => cue(cut(20) + x, 'tock', { gain: 0.9 }));
  add('F35', W('trade', 20), 'he shoves the clock at them', (lt, d, t, blit) => { go(H, h, t); H.P.visible = H.es.visible = false; H.ck.visible = true; H.ck.tick(t * 4); H.ck.position.set(0.1, 0.6 + Math.sin(t * 22) * 0.04, 0.6); H.ck.rotation.set(0.05, 0, Math.sin(t * 22) * 0.06); H.ck.scale.setScalar(0.72); show(h.rick, 0.1, 0.45, 0.2, { mood: 'shock', scream: 1, tears: 1, armL: [80, 40], armR: [80, 40], bob: Math.sin(t * 30) * 5 }, 1.15, false); shoot(vis(h), V3(0.3, 2.0, 3.1), V3(0.15, 2.0, 2.7), V3(0.1, 1.75, 0.3), null, Q(lt, d)); blit(); capY(190); });
  // 21 · Sorry, Rick. ONE thing each.
  add('F36', cut(21), 'Grandpa and Mia arms crossed in front of the clean masterpiece', (lt, d, t, blit) => { go(H, h, t); H.P.position.set(0.0, 2.0, -0.6); H.P.scale.setScalar(1.05); H.es.visible = false; H.P.set({ tagOn: 1 }); show(h.gramps, -0.55, 0, 0.2, { mood: 'smug', armL: [30, -110], armR: [30, -110], blink: blink(t) }, 1.05); show(h.mia, 0.52, 0, 0.35, { mood: 'smug', armL: [30, -110], armR: [30, -110], blink: blink(t, 1) }, 1.2); shoot(vis(h), V3(0.2, 1.75, 4.2), V3(0.05, 1.8, 3.8), V3(0, 1.72, 0), null, Q(lt, d)); blit(); });
  add('F37', W('one', 21), 'Mia holds up one finger', (lt, d, t, blit) => { go(H, h, t); H.es.visible = H.P.visible = false; show(h.mia, 0, 0, 0.2, { mood: 'smug', topR: 1, armR: [84, 84], armL: [34, -100], look: [0, 0] }, 1.3); shoot(vis(h), V3(0.15, 1.45, 2.6), V3(0.1, 1.42, 2.3), V3(0.08, 1.4, 0.2), null, Q(lt, d)); blit(); word('1', 800, 480, 260, '#FFE14A', 0.08, pop(lt, 0.05)); }); cue(W('one', 21) + 0.05, 'ding', { gain: 0.8 });
  // 22 · Oh, and the gold clock? Plastic.
  add('F38', cut(22), 'Rick clutches the clock, hopeful', (lt, d, t, blit) => { go(G, g_, t); show(g_.rick, 0, 0, 0.4, { mood: 'worried', armL: [70, 40], armR: [70, 40], look: [0, 0.8] }, 1.2); G.ck.visible = true; G.ck.scale.setScalar(0.74); G.ck.position.set(0, 0.2, 0.7); G.ck.tick(t); capY(250); shoot(vis(g_), V3(-0.5, 1.7, 4.0), V3(-0.2, 1.65, 3.3), V3(0, 1.45, 0.5), null, Q(lt, d)); blit(); });
  add('F39', W('plastic', 22), 'BOING: the face pops off on a spring', (lt, d, t, blit) => { go(G, g_, t); const k = eob(clamp(lt / 0.25)); show(g_.rick, 0, 0, 0.4, { mood: 'shock', scream: 1, armL: [110, 40], armR: [110, 40], look: [0, 0.9] }, 1.2); G.ck.visible = true; G.ck.scale.setScalar(0.74); G.ck.position.set(0, 0.2, 0.7); G.ck.pop(k * (0.9 + Math.sin(t * 16) * 0.08)); shoot(vis(g_), V3(-0.3, 1.7, 3.5), V3(-0.2, 1.7, 3.2), V3(0.05, 1.45, 0.5), null, Q(lt, d)); blit(); capY(250); pill('$9.99', 330, 1560, '#FFE14A', INK, pop(lt, 0.12), 120, -0.1); }); cue(W('plastic', 22) + 0.02, 'boing', { gain: 1.2 }); cue(W('plastic', 22) + 0.35, 'clunk', { gain: 0.8 });
  // 23 · Now Rick washes every clown painting in town.
  const scrub = (t, o = {}) => ({ mood: 'tired', sweat: 1, armL: [52, 60], armR: [70 + Math.sin(t * 20) * 18, 50], holdR: PROPS.sponge, ...o });
  const foamUp = (t) => R.foam.forEach((b, i) => { b.scale.setScalar(1 + Math.sin(t * 5 + i) * 0.12); });
  add('F40', cut(23), 'wash tub, foam, Rick scrubbing a clown that will not budge', (lt, d, t, blit) => { go(R, r_, t); foamUp(t); R.hold.visible = true; R.hold.position.set(0.32, 1.45, 0.35); R.hold.rotation.set(-0.1, -0.2, Math.sin(t * 20) * 0.03); show(r_.rick, -0.42, 0, -0.35, { mood: 'angry', noR: 1, armL: [50, 80], sweat: 1, lean: Math.sin(t * 20) * 2 }, 1.2); shoot(vis(r_), V3(0.2, 1.8, 3.4), V3(0.05, 1.75, 3.0), V3(0, 1.45, 0), null, Q(lt, d)); blit(); const n = pj(V3(0.32 + Math.sin(t * 20) * 0.13, 1.5 + Math.cos(t * 20) * 0.05, 0.42)); arm2(V3(-0.25, 1.35, -0.3), n[0], n[1], 'sponge', 1.0, 70); }); cue(cut(23) + 0.05, 'squeak', { gain: 0.7 }); cue(cut(23) + 0.4, 'squish', { gain: 0.9 });
  add('F41', W('every', 23), 'pull back along a wall of clowns', (lt, d, t, blit) => { go(R, r_, t); foamUp(t); show(r_.rick, 0.1, 0, -0.45, scrub(t), 1.05); shoot(vis(r_), V3(-1.6, 1.5, 1.6), V3(-0.6, 1.9, 3.6), V3(-1.6, 1.9, -2.8), V3(0, 1.9, -1.5), QI(lt, d), { fov: 56 }); blit(); }); cue(W('every', 23) + 0.3, 'squeak', { gain: 0.6 });
  // 24 · So far? FORTY clowns.
  add('F42', cut(24), 'Rick looks up, exhausted, paint on his face', (lt, d, t, blit) => { go(R, r_, t); foamUp(t); show(r_.rick, 0, 0, -0.45, scrub(t, { armR: [40, 40], rednose: 1, look: [0, 0] }), 1.2); shoot(vis(r_), V3(0.2, 1.9, 2.0), V3(0.1, 1.9, 1.7), V3(0, 1.72, -0.45), null, Q(lt, d)); blit(); });
  add('F43', W('forty', 24), 'the whole garage: forty grinning clowns and one more', (lt, d, t, blit) => { go(R, r_, t); foamUp(t); show(r_.rick, 0, 0, -0.45, { mood: 'sad', armL: [14, 10], armR: [20, 10], holdR: PROPS.sponge, rednose: 1 }, 1.15); shoot(vis(r_), V3(0.05, 1.9, 3.6), V3(0, 2.1, 5.0), V3(0, 1.9, -1.2), null, Q(lt, d * 0.8), { fov: 54, aperture: 0 }); blit(); pill('40', 540, 250, '#FFE14A', INK, pop(lt, 0.05) * (lt < 0.75 ? 1 : 0), 130, -0.04); pill('41', 540, 250, '#F0182D', '#FFFFFF', lt < 0.75 ? 0 : pop(lt, 0.75), 150, 0.05); }); cue(W('forty', 24) + 0.05, 'ding', { gain: 0.7 }); cue(W('forty', 24) + 0.78, 'honk', { gain: 1 });
  return { shots: S, cues: CUES };
}
