// POV: YOU'RE KING UNTIL THURSDAY - one set (castleset.js) seen from many places, 2D dragon Card, POV hands + crown rim as overlays
import { ctx, clamp, lerp, eo, eio, eob } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import { Toon, PROPS, INK } from './core/toon.js';
import { castle, DCard, crown2d, V3 } from './castleset.js';
const mix = (a, b, k) => a.clone().lerp(b, k), blink = (t, off = 0) => (((t + off) % 3.1) < 0.12 ? 1 : 0);
const hold = (f) => (g, x, y) => { g.save(); g.translate(x, y); g.strokeStyle = INK; g.lineWidth = 7; g.lineJoin = g.lineCap = 'round'; f(g); g.restore(); };
Object.assign(PROPS, {
  spoon: hold((g) => { g.rotate(-0.5); g.fillStyle = '#DDE4EE'; g.beginPath(); g.roundRect(-7, -120, 14, 150, 6); g.fill(); g.stroke(); g.beginPath(); g.ellipse(0, -142, 30, 38, 0, 0, 7); g.fill(); g.stroke(); }),
  horn: hold((g) => { g.fillStyle = '#FFC62E'; g.beginPath(); g.moveTo(-10, 10); g.lineTo(-20, -190); g.lineTo(-64, -250); g.lineTo(64, -250); g.lineTo(20, -190); g.lineTo(10, 10); g.closePath(); g.fill(); g.stroke(); }),
  fan: hold((g) => { g.fillStyle = '#35C25A'; for (let i = -3; i <= 3; i++) { g.save(); g.rotate(i * 0.3); g.beginPath(); g.ellipse(0, -170, 26, 110, 0, 0, 7); g.fill(); g.stroke(); g.restore(); } g.fillStyle = '#B0682E'; g.beginPath(); g.roundRect(-8, -70, 16, 200, 6); g.fill(); g.stroke(); }),
  scroll: hold((g) => { g.fillStyle = '#FFF3CF'; g.beginPath(); g.roundRect(-52, -100, 104, 150, 6); g.fill(); g.stroke(); g.fillStyle = '#C98A3A'; [-104, 48].forEach((y) => { g.beginPath(); g.roundRect(-64, y - 10, 128, 22, 10); g.fill(); g.stroke(); }); }),
});
const LOOK = {
  king: { body: '#F7F7FA', pattern: 'boxers', patCol: '#FF4F86', hat: 'quiff', hatCol: '#F0812A', extra: ['beard', 'blush'] },
  butler: { body: '#2A2D4A', pattern: 'vest', patCol: '#1C1E36', shade: '#1A1C33', hat: 'none', neck: 'bowtie', neckCol: '#FFFFFF', extra: ['monocle', 'mustache'], mustacheCol: '#8A8FA6' },
  chef: { body: '#FFFFFF', pattern: 'apron', patCol: '#FF9A2E', hat: 'toque', hatCol: '#FFFFFF', neck: 'scarf', neckCol: '#2F8BEA', extra: ['mustache', 'blush'] },
  lady: { body: '#17B8A6', pattern: 'stripes', patCol: '#0E9A8B', hat: 'bob', hatCol: '#7A3FE0', extra: ['blush'] },
  guard: { body: '#F2B01E', pattern: 'check', patCol: '#C8800A', hat: 'helmet', hatCol: '#B9C6D8', extra: ['mustache'], mustacheCol: '#5A2A18' },
  maid: { body: '#FF7A45', pattern: 'apron', patCol: '#FFFFFF', hat: 'bun', hatCol: '#5A2A18', extra: ['glasses', 'freckles'] },
};
export function buildShots(E) {
  const S = [], CUES = [], C = castle(E), scene = C.scene, cam = camera(50); let pending = null;
  const flush = () => { if (pending) { E.render(scene, cam, pending); pending = null; } };
  const add = (id, at, note, fn) => S.push({ id, at, note, draw(lt, d, t, blit) { pending = null; go(); fn(lt, d, t, () => { flush(); blit(); }); flush(); } });
  const cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06), W = (w, l) => Wd(w, l) - 0.05;
  const a = {}; Object.keys(LOOK).forEach((k) => { a[k] = new Toon({ ...LOOK[k] }, { height: 1.75, res: 2 }); scene.add(a[k].group); }); const D = DCard(4.6, 0.9); scene.add(D.group);
  const go = () => { C.reset(); [...Object.values(a), D].forEach((p) => { p.group.visible = false; p.group.scale.setScalar(1); p.group.rotation.set(0, 0, 0); p.blob.visible = true; }); };
  const show = (p, x, y, z, st, sc = 1, blob = true) => { p.group.visible = true; p.group.scale.setScalar(sc); p.at(x, y, z); p.blob.visible = blob; p.set(st); return p; };
  const shoot = (from, to, a1, a2, k, o = {}) => { const f = o.fov || 50; if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); } cam.position.copy(to ? mix(from, to, k) : from); const tg = a2 ? mix(a1, a2, k) : a1.clone(); if (o.shake) { cam.position.x += Math.sin(o.st * 71) * o.shake; cam.position.y += Math.cos(o.st * 83) * o.shake; } cam.up.set(0, 1, 0); cam.lookAt(tg); if (o.roll) cam.rotateZ(o.roll); [...Object.values(a), D].forEach((p) => p.group.visible && p.face(cam)); pending = { exposure: 1.08, sat: 1.16, warm: 0.015, bloom: 0.05, aperture: 0.0005, maxblur: 0.004, ...o, focus: o.focus ?? cam.position.distanceTo(tg) }; };
  const K = (lt, d) => eo(clamp(lt / d)), KI = (lt, d) => eio(clamp(lt / d)), lin = (lt, d) => clamp(lt / d), pop = (lt, dd = 0) => eob(clamp((lt - dd) / 0.18));
  const talk = (t) => 0.4 + 0.4 * Math.sin(t * 17);
  // ---------- POV overlays ----------
  const hand = (x, y, s, ang = 0, o = {}) => { const g = ctx; g.save(); g.translate(x, y); g.rotate(ang); g.scale(s, 1); g.strokeStyle = INK; g.lineWidth = 13; g.lineJoin = g.lineCap = 'round'; g.fillStyle = '#E8283C'; g.beginPath(); g.moveTo(-62, 90); g.lineTo(-88, 760); g.lineTo(96, 760); g.lineTo(62, 90); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#FFD21F'; g.beginPath(); g.roundRect(-72, 76, 144, 46, 16); g.fill(); g.stroke();
    g.fillStyle = '#F7F7FA'; g.beginPath(); g.moveTo(-56, 84); g.bezierCurveTo(-92, 20, -84, -50, -50, -74); g.bezierCurveTo(-10, -96, 44, -92, 66, -58); g.bezierCurveTo(88, -20, 82, 40, 54, 84); g.closePath(); g.fill(); g.stroke(); if (o.fingers !== 0) { g.lineWidth = 9; [-26, 6, 38].forEach((d) => { g.beginPath(); g.moveTo(d, -78); g.quadraticCurveTo(d + 3, -46, d - 1, -22); g.stroke(); }); } g.lineWidth = 13; g.beginPath(); g.ellipse(-64, -6, 25, 48, 0.5, 0, 7); g.fill(); g.stroke(); g.restore(); };
  const rim = (t, k = 1, extra = 0) => { const g = ctx, y = -190 + 190 * k + Math.sin(t * 5) * 5 + extra; if (k <= 0) return; g.save(); g.translate(540, y); g.strokeStyle = INK; g.lineWidth = 14; const gr = g.createLinearGradient(-600, 0, 600, 0); gr.addColorStop(0, '#E08A12'); gr.addColorStop(0.35, '#FFE560'); gr.addColorStop(0.65, '#FFC928'); gr.addColorStop(1, '#E08A12'); g.fillStyle = gr; g.beginPath(); g.moveTo(-640, -420); g.lineTo(-640, 170); g.quadraticCurveTo(0, 60, 640, 170); g.lineTo(640, -420); g.closePath(); g.fill(); g.stroke(); g.lineWidth = 9; g.beginPath(); g.moveTo(-640, 40); g.quadraticCurveTo(0, -66, 640, 40); g.stroke(); [[-430, 72, '#35C6F4'], [-215, 40, '#3BD16F'], [0, 30, '#FF3D5E'], [215, 40, '#3BD16F'], [430, 72, '#35C6F4']].forEach(([x, yy, c]) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, yy, 44, 32, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.ellipse(x - 14, yy - 11, 10, 6, 0, 0, 7); g.fill(); }); g.restore(); };
  const pizzaBox = (x, y, sc = 1, rot = 0) => { const g = ctx; g.save(); g.translate(x, y); g.rotate(rot); g.scale(sc, sc); g.strokeStyle = INK; g.lineWidth = 13; g.lineJoin = 'round'; g.fillStyle = '#E9B878'; g.beginPath(); g.moveTo(-350, 70); g.lineTo(350, 70); g.lineTo(344, 150); g.lineTo(-344, 150); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#FFF6E2'; g.beginPath(); g.moveTo(-270, -110); g.lineTo(270, -110); g.lineTo(350, 70); g.lineTo(-350, 70); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#E8283C'; g.save(); g.scale(1, 0.55); g.font = '900 150px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('PIZZA', 0, -28); g.restore(); g.restore(); };
  const holdBox = (t, y = 1650) => { const b = Math.sin(t * 7) * 6; pizzaBox(540, y + b, 1.0); hand(190, y + 110 + b, -1, 0.12); hand(890, y + 110 + b, 1, -0.12); };
  const lines = (t, n = 26, a0 = 0.8) => { const g = ctx; g.save(); g.translate(540, 760); g.fillStyle = `rgba(255,255,255,${a0})`; for (let i = 0; i < n; i++) { const an = i / n * 6.283 + Math.sin(i * 7 + Math.floor(t * 12)) * 0.07, r0 = 760 + 90 * Math.sin(i * 3.1 + Math.floor(t * 12)); g.save(); g.rotate(an); g.beginPath(); g.moveTo(r0, 0); g.lineTo(1500, -26); g.lineTo(1500, 26); g.fill(); g.restore(); } g.restore(); };
  const mark = (x, y, sc, ch = '?', col = '#FFE14A', size = 190) => { if (sc <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.font = `900 ${size}px Inter`; ctx.textAlign = 'center'; ctx.lineWidth = 20; ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.strokeText(ch, 0, 0); ctx.fillStyle = col; ctx.fillText(ch, 0, 0); ctx.restore(); };
  // the king's schedule, a parchment. hl 0..1 = red ring around THU
  const sched = (t, hl = 0, sc = 1, x = 540, y = 700, rot = -0.02) => { const g = ctx; g.save(); g.translate(x, y); g.rotate(rot); g.scale(sc, sc); g.strokeStyle = INK; g.lineWidth = 13; g.lineJoin = g.lineCap = 'round'; g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(-410, -500, 850, 1040); g.fillStyle = '#FFF1C9'; g.beginPath(); g.roundRect(-430, -520, 860, 1040, 10); g.fill(); g.stroke(); g.fillStyle = '#C98A3A'; [-540, 500].forEach((yy) => { g.beginPath(); g.roundRect(-475, yy, 950, 56, 28); g.fill(); g.stroke(); });
    g.textBaseline = 'middle'; g.fillStyle = '#C81E46'; g.textAlign = 'center'; g.font = '900 92px Inter'; g.fillText("KING'S WEEK", 0, -400); g.lineWidth = 8; g.beginPath(); g.moveTo(-370, -330); g.lineTo(370, -330); g.stroke(); const row = (i, d, s, c = INK) => { const yy = -230 + i * 150; g.textAlign = 'left'; g.font = '900 78px Inter'; g.fillStyle = '#7A3FE0'; g.fillText(d, -370, yy); g.fillStyle = c; g.fillText(s, -130, yy); }; row(0, 'MON', 'BATH'); row(1, 'TUE', 'NAP'); row(2, 'WED', 'GOLF');
    const yy = 300; g.fillStyle = '#FF3D4E'; g.beginPath(); g.roundRect(-400, yy - 100, 800, 200, 24); g.fill(); g.lineWidth = 11; g.stroke(); g.textAlign = 'left'; g.fillStyle = '#FFE14A'; g.font = '900 92px Inter'; g.fillText('THU', -370, yy); g.fillStyle = '#FFFFFF'; g.font = '900 72px Inter'; g.fillText('DRAGON', -130, yy - 42); g.fillText('EATS KING', -130, yy + 42, 500);
    if (hl > 0) { g.strokeStyle = '#FFE14A'; g.lineWidth = 22; g.beginPath(); g.ellipse(0, yy, 450, 140, -0.03, -2.2, -2.2 + 6.5 * hl); g.stroke(); } g.restore(); };
  const extras = [['guard', -0.34], ['lady', -0.74], ['chef', 0.74], ['maid', 0.34]];
  const POTY = 1.44, pot = (i, p, sc = 1, dy = 0) => { const g = C.pots[i]; g.visible = true; g.position.copy(p.group.position); g.position.y += POTY + dy; g.scale.setScalar(sc); };
  const OUT = V3(-4, 1.6, -1.6);
  // 0 · You came to deliver a pizza...
  const kingAt = (st, x = -3.15, z = -1.6, sc = 1) => show(a.king, x, 0, z, { mood: 'laugh', ...st }, sc);
  add('F00', 0, 'FRAME 0: a king in heart boxers jams his giant crown onto YOU', (lt, d, t, blit) => {
    const u = lin(lt, d), jt = Math.sin(t * 30) * 5; kingAt({ armL: [176, 0], armR: [176, 0], lean: Math.sin(t * 9) * 2, bob: Math.sin(t * 18) * 5 }, -1.95); shoot(V3(0.42, 1.6, -1.6), V3(0.2, 1.6, -1.6), V3(-1.95, 1.24, -1.6), null, u); blit(); lines(t, 26, 0.5);
    const w = lerp(545, 720, eio(u)), cy = lerp(432, 440, u) + jt; { const p = V3(-1.95, 1.17, -1.6).project(cam), py = (0.5 - p.y * 0.5) * 1920, px = (p.x * 0.5 + 0.5) * 1080; ctx.strokeStyle = INK; ctx.lineWidth = 27; ctx.lineCap = 'round'; [-1, 1].forEach((q) => { ctx.beginPath(); ctx.moveTo(px + q * 100, py + 22); ctx.quadraticCurveTo(540 + q * w * 0.78, py + 10, 540 + q * w * 0.475, cy); ctx.stroke(); }); } ctx.save(); ctx.translate(540, cy); ctx.rotate(-0.04 + Math.sin(t * 12) * 0.025); crown2d(ctx, w, { open: 0.55 }); ctx.fillStyle = INK; [-1, 1].forEach((q) => { ctx.beginPath(); ctx.ellipse(q * w * 0.475, 6, 36, 44, 0, 0, 7); ctx.fill(); }); ctx.restore(); holdBox(t, 1690);
  }); cue(0.02, 'sparkle', { dur: 0.5, gain: 0.6 });
  add('F00b', 0.78, 'your pizza box, the king charges with the crown', (lt, d, t, blit) => {
    const u = lin(lt, d); kingAt({ mood: 'happy', legs: 'run', phase: t * 24, armL: [150, 15], armR: [150, 15] }, lerp(-0.7, -0.2, u), lerp(-5.4, -3.0, u)); shoot(V3(0.1, 1.62, 0.3), V3(0.05, 1.6, 0), V3(-0.25, 1.25, -4), null, u); blit(); const p = a.king.group.position.clone(); p.y = 1.95; p.project(cam); ctx.save(); ctx.translate((p.x * 0.5 + 0.5) * 1080, (0.5 - p.y * 0.5) * 1920 + Math.sin(t * 24) * 8); crown2d(ctx, lerp(210, 380, u)); ctx.restore(); holdBox(t, 1600 + 20 * Math.sin(t * 9));
  });
  // 1 · and the KING just put his crown on YOUR head.
  const land = W('crown', 1);
  add('F01', cut(1), 'the crown comes down over the lens', (lt, d, t, blit) => {
    const at = land - cut(1), u = clamp(lt / at), h = Math.max(0, 1 - (lt - at) / 0.25); kingAt({ mood: 'laugh', armL: [lerp(150, 100, u), 30], armR: [lerp(150, 100, u), 30], look: [0, -0.4] }, -3.0); shoot(V3(-1.15, 1.5, -1.6), V3(-1.25, 1.48, -1.6), V3(-3.0, 1.2, -1.6), null, u, { shake: lt > at ? 0.03 * h : 0, st: t }); blit();
    if (lt < at) { const k = u * u; ctx.save(); ctx.translate(540, lerp(420, 120, k)); crown2d(ctx, lerp(820, 2100, k), { open: 1 }); ctx.restore(); } else rim(t, 1, 50 * h); holdBox(t, 1720);
  }); cue(land, 'thud', { gain: 0.9 }); cue(land + 0.03, 'ding', { gain: 0.8 });
  add('F01b', W('your', 1) - 0.05, 'the king points at you with both hands', (lt, d, t, blit) => {
    kingAt({ mood: 'laugh', armL: [70, 40 + Math.sin(t * 16) * 14], armR: [70, 40 - Math.sin(t * 16) * 14], bob: -Math.abs(Math.sin(t * 13)) * 22 }, -3.2); shoot(V3(-0.6, 1.0, -0.9), V3(-0.9, 1.05, -1.1), V3(-3.2, 1.2, -1.6), null, K(lt, d)); blit(); rim(t);
  });
  // 2 · Then he jumped out the window.
  add('F02', cut(2), 'he sprints for the open window', (lt, d, t, blit) => {
    const u = lin(lt, d); show(a.king, lerp(-1.6, -3.7, u), lerp(0, 0.35, u * u), -1.6, { mood: 'happy', legs: 'run', phase: t * 28, armL: [120, 30], armR: [120, 30], lean: -10 }); shoot(V3(0.9, 1.7, 0.7), V3(0.6, 1.6, 0.4), V3(-3.0, 1.5, -1.6), null, u); blit(); rim(t);
  });
  add('F02b', W('jumped', 2) + 0.1, 'he dives out, boxers last', (lt, d, t, blit) => {
    const u = lin(lt, d * 0.9), p = show(a.king, lerp(-3.9, -6.6, u), 1.0 + 1.9 * u - 2.9 * u * u, -1.6, { mood: 'laugh', legs: 'jump', armL: [150, 10], armR: [150, 10] }, 1, false); p.group.rotation.z = 0.3 + u * 1.5; shoot(V3(-0.4, 1.9, -1.4), V3(-1.2, 1.9, -1.55), V3(-4, 1.75, -1.6), null, K(lt, d)); blit(); rim(t);
  }); cue(W('jumped', 2) + 0.12, 'boing', { gain: 1 }); cue(Le(2) + 0.05, 'thud', { gain: 0.5 });
  // 3 · "Long live the king!"
  add('F03', cut(3), 'the butler pops up, deadpan', (lt, d, t, blit) => {
    show(a.butler, 0.05, 0, -2.6, { mood: 'proud', talk: talk(t), armL: [38, 100], armR: [lerp(20, 150, pop(lt, 0.05)), 15], blink: blink(t, 1) }); shoot(V3(0.1, 1.5, 0.0), V3(0.05, 1.5, -0.45), V3(0.05, 1.28, -2.6), null, K(lt, d)); blit(); rim(t);
  }); cue(cut(3) + 0.02, 'pop', { gain: 0.8 });
  // 4 · Now everybody bows... to you.
  const row = (st, z = -3.2, f = null) => extras.forEach(([k, x], i) => show(a[k], x, 0, z - (i % 3 ? 0 : 1.3), f ? f(i, k) : st, 1));
  add('F04', cut(4), 'the whole court drops into a bow', (lt, d, t, blit) => {
    const u = eob(clamp((lt - 0.12) / 0.3)); row(null, -3.1, (i) => ({ mood: 'happy', squash: 0, bob: 150 * u, legs: 'stand', lean: (i % 2 ? 1 : -1) * 9 * u, armL: [lerp(10, 60, u), 60], armR: [lerp(10, 60, u), 60] })); shoot(V3(0, 3.1, 1.2), V3(0, 2.9, 0.8), V3(0, 0.95, -3.4), null, K(lt, d)); blit(); rim(t);
  }); cue(cut(4) + 0.12, 'slide', { dur: 0.4, gain: 0.8 });
  add('F04b', W('to', 4) - 0.1, 'you point at yourself: me?', (lt, d, t, blit) => {
    row(null, -3.1, (i) => ({ mood: 'happy', bob: 150, lean: (i % 2 ? 1 : -1) * 9, armL: [60, 60], armR: [60, 60] })); show(a.butler, 0, 0, -1.9, { mood: 'smug', armL: [20, 10], armR: [75, 30], look: [0, 0], lean: 4 }); shoot(V3(0.35, 1.6, 0.7), V3(0.2, 1.55, 0.3), V3(0, 1.3, -2), null, K(lt, d)); blit(); rim(t); const b = Math.sin(t * 14) * 14; hand(330, 1640 + b, -1, 0.5); hand(750, 1640 - b, 1, -0.5);
  });
  // foreshadow: a dragon-shaped shadow glides over the room
  const shade = (k) => { if (k <= 0 || k >= 1) return; const g = ctx; g.save(); g.translate(lerp(-900, 1980, k), 760 - 120 * Math.sin(k * 3.14)); g.scale(1.5, 1.5 + 0.12 * Math.sin(k * 16)); g.rotate(0.12); g.fillStyle = 'rgba(22,8,52,.55)'; g.beginPath(); g.moveTo(420, -10); g.quadraticCurveTo(330, -70, 230, -34); g.quadraticCurveTo(170, -50, 120, -46); g.quadraticCurveTo(40, -330, -230, -400); g.quadraticCurveTo(-170, -300, -210, -220); g.quadraticCurveTo(-120, -230, -130, -130); g.quadraticCurveTo(-60, -140, -60, -44); g.quadraticCurveTo(-260, -30, -470, -110); g.lineTo(-540, -150); g.lineTo(-520, -80); g.lineTo(-580, -40); g.lineTo(-470, -50); g.quadraticCurveTo(-260, 60, -60, 44); g.quadraticCurveTo(-60, 140, -130, 130); g.quadraticCurveTo(-120, 230, -210, 220); g.quadraticCurveTo(-170, 300, -230, 400); g.quadraticCurveTo(40, 330, 120, 46); g.quadraticCurveTo(170, 50, 230, 34); g.quadraticCurveTo(330, 60, 420, 10); g.closePath(); g.fill(); g.restore(); };
  // 5 · You get gold.
  add('F05', cut(5), 'gold pours into a heap', (lt, d, t, blit) => {
    C.coins(t, 0, -2.6, 1.25); show(a.lady, -0.95, 0, -3.5, { mood: 'laugh', armL: [120, 20], armR: [150, 10 + Math.sin(t * 14) * 20] }); show(a.guard, 0.95, 0, -3.5, { mood: 'happy', armL: [150, 10 + Math.sin(t * 13) * 20], armR: [120, 20] }); shoot(V3(0.3, 1.7, 1.1), V3(0.1, 1.5, 0.5), V3(0, 0.95, -2.7), null, K(lt, d)); blit(); rim(t);
  }); [0, 0.12, 0.25, 0.38, 0.5].forEach((x) => cue(cut(5) + x, 'ding', { gain: 0.3 }));
  // 6 · You get a guy who blows on your soup.
  const bowl = (t, y = 1640) => { const g = ctx; g.save(); g.translate(540, y); g.strokeStyle = INK; g.lineWidth = 14; g.fillStyle = '#35C6F4'; g.beginPath(); g.moveTo(-300, 0); g.quadraticCurveTo(-250, 300, 0, 310); g.quadraticCurveTo(250, 300, 300, 0); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#FFFFFF'; g.beginPath(); g.ellipse(0, 0, 306, 86, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#FF7A2E'; g.beginPath(); g.ellipse(0, 8, 262, 64, 0, 0, 7); g.fill(); g.lineWidth = 7; g.stroke(); g.fillStyle = '#3BBF5A'; [[-120, 0], [40, 26], [130, -10], [-20, -22]].forEach(([x, yy], i) => { g.beginPath(); g.ellipse(x + Math.sin(t * 5 + i) * 10, yy, 20, 10, 0.3, 0, 7); g.fill(); }); g.restore(); };
  add('F06', cut(6), 'the chef blows on your soup, cheeks round', (lt, d, t, blit) => {
    const b = Math.max(0, Math.sin(t * 7)); show(a.chef, 0, 0, -1.9, { mood: 'worried', sweat: 0, scream: 0, talk: 0.2 + 0.25 * b, lean: 0, bob: 34 * b, squash: 0.03 * b, look: [0, 0.9], armL: [38, 100], armR: [38, 100] }); shoot(V3(0.1, 1.75, 0.3), V3(0.05, 1.7, 0.0), V3(0, 1.12, -1.9), null, K(lt, d)); blit(); rim(t); bowl(t);
    ctx.save(); ctx.lineCap = 'round'; for (let i = 0; i < 6; i++) { const u = (t * 2.4 + i / 6) % 1; ctx.strokeStyle = `rgba(255,255,255,${(1 - u) * (0.35 + 0.6 * b)})`; ctx.lineWidth = 16; const x = 540 + (i - 2.5) * 46 * (1 + u), y = 1130 + u * 440; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 24, y + 40, x, y + 80); ctx.stroke(); } ctx.restore(); hand(200, 1800, -1, 0.35); hand(880, 1800, 1, -0.35);
  }); [0.1, 0.95].forEach((x) => cue(cut(6) + x, 'inhale', { dur: 0.6, gain: 0.7 }));
  add('F06b', W('blows', 6) + 0.05, 'closer: puff, puff', (lt, d, t, blit) => {
    const b = Math.max(0, Math.sin(t * 9)); show(a.chef, 0, 0, -1.9, { mood: 'shock', talk: b, look: [0, 0], bob: 20 * b, squash: 0.05 * b, armL: [38, 100], armR: [90, 60], holdR: PROPS.spoon }); shoot(V3(-0.35, 1.55, -0.1), V3(-0.25, 1.55, -0.35), V3(0.05, 1.32, -1.9), null, K(lt, d)); blit(); rim(t);
  });
  // 7 · Best tip EVER.
  add('F07', cut(7), 'your throne view: fans, gold, a slice in your hand', (lt, d, t, blit) => {
    const f = Math.sin(t * 5) * 16; C.coins(t, 0, -4.1, 1.2); show(a.lady, -0.78, 0, -2.3, { mood: 'happy', armR: [100 + f, 20], holdR: PROPS.fan, armL: [20, 40] }); show(a.maid, 0.78, 0, -2.3, { mood: 'happy', armL: [100 + f, 20], holdL: PROPS.fan, armR: [20, 40] }); shoot(V3(0, 1.75, 1.2), V3(0, 1.65, 0.8), V3(0, 1.15, -2.6), null, K(lt, d), { shake: 0.035 * clamp((lt - 0.2) / 0.2), st: t }); blit(); shade((lt - 0.1) / (d - 0.1)); rim(t);
    const g = ctx, y = 1650 + Math.sin(t * 6) * 14; g.save(); g.translate(560, y); g.rotate(-0.1); g.strokeStyle = INK; g.lineWidth = 13; g.lineJoin = 'round'; g.fillStyle = '#FFC93A'; g.beginPath(); g.moveTo(-160, 140); g.lineTo(0, -190); g.lineTo(160, 140); g.quadraticCurveTo(0, 190, -160, 140); g.fill(); g.stroke(); g.fillStyle = '#D9883A'; g.beginPath(); g.roundRect(-184, 120, 368, 62, 30); g.fill(); g.stroke(); g.fillStyle = '#E8283C'; [[-6, -60], [-54, 50], [54, 60]].forEach(([x, yy]) => { g.beginPath(); g.arc(x, yy, 32, 0, 7); g.fill(); g.lineWidth = 8; g.stroke(); }); g.restore(); hand(560, y + 250, 1, 0.04);
  }); cue(cut(7) + 0.12, 'rumble', { dur: 1.0, gain: 1.1 });
  // 8 · But... why was he running?
  add('F08', cut(8), 'out of the window: the old king sprints over the hills', (lt, d, t, blit) => {
    const u = lin(lt, d); show(a.king, lerp(-11.5, -13.5, u), -0.9, lerp(-0.4, -3.2, u), { mood: 'shock', legs: 'run', phase: t * 30, armL: [130 + Math.sin(t * 24) * 20, 20], armR: [130 - Math.sin(t * 24) * 20, 20], bob: -Math.abs(Math.sin(t * 15)) * 26 }, 1.35); shoot(V3(-1.7, 1.75, -1.4), V3(-2.3, 1.6, -1.5), V3(-12, 0.7, -1.7), null, KI(lt, d), { aperture: 0 }); blit(); rim(t); const k = pop(lt, 0.35); mark(860, 470, k); 
  });
  // 9 · "Oh, the dragon eats the king. Every Thursday."
  add('F09', cut(9), 'butler, sipping tea, tells you', (lt, d, t, blit) => {
    show(a.butler, 0.1, 0, -2.3, { mood: 'smug', talk: talk(t), armL: [38, 100], armR: [48, 105], holdR: PROPS.mug, look: [-0.1, 0], blink: blink(t, 0.4) }); shoot(V3(-0.2, 1.5, 0.0), V3(-0.1, 1.5, -0.35), V3(0.1, 1.27, -2.3), null, K(lt, d)); blit(); rim(t);
  });
  add('F09b', W('eats', 9) - 0.05, "the KING'S WEEK schedule unrolls", (lt, d, t, blit) => {
    show(a.butler, 0.1, 0, -2.3, { mood: 'smug' }); shoot(V3(-0.1, 1.5, -0.3), null, V3(0.1, 1.27, -2.3), null, 0, { exposure: 0.8 }); blit(); rim(t, 1, -40); sched(t, 0, lerp(0.7, 1, pop(lt)) + 0.05 * lin(lt, d), 540, 720);
  }); cue(W('eats', 9), 'rustle', { dur: 0.4, gain: 0.9 });
  add('F09c', W('thursday', 9) - 0.1, 'butler shrugs, cheerful', (lt, d, t, blit) => {
    show(a.butler, 0.1, 0, -2.3, { mood: 'happy', talk: lt < 0.5 ? talk(t) : 0, armL: [60, 60], armR: [60, 60], bob: -14 * pop(lt) }); shoot(V3(0.35, 1.25, -0.35), V3(0.25, 1.3, -0.65), V3(0.1, 1.32, -2.3), null, K(lt, d)); blit(); rim(t);
  });
  // 10 · It's Thursday.
  add('F10', cut(10), 'zoom into THU, ringed', (lt, d, t, blit) => {
    show(a.butler, 0.1, 0, -2.3, { mood: 'smug' }); shoot(V3(-0.1, 1.5, -0.3), null, V3(0.1, 1.27, -2.3), null, 0, { exposure: 0.7 }); blit(); const z = lerp(1.05, 1.22, eo(clamp(lt / d))), sh = Math.sin(t * 60) * 5 * clamp(1 - lt / 0.5); sched(t, eo(clamp((lt - 0.12) / 0.4)), z, 540 + sh, 720 - 230 * (z - 0.85));
  }); cue(cut(10) + 0.05, 'slam', { gain: 0.7 }); cue(cut(10) + 0.5, 'heartbeat', { gain: 0.9 });
  // 11 · You try to give the crown away.
  const offer = (t, x = 540, y = 1500, w = 560) => { ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 9) * 0.04); crown2d(ctx, w); ctx.restore(); hand(x - w * 0.5, y + 40, -1, 0.2); hand(x + w * 0.5, y + 40, 1, -0.2); };
  add('F11', cut(11), 'you hold the crown out: they recoil', (lt, d, t, blit) => {
    const u = clamp((lt - 0.1) / 0.25); row(null, -2.8, (i) => ({ mood: 'shock', lean: (i < 2 ? -1 : 1) * 8 * u, armL: [lerp(10, 95, u), 70], armR: [lerp(10, 95, u), 70], look: [0, 0.6], bob: Math.sin(t * 40 + i) * 3 })); extras.forEach(([k, x]) => { a[k].group.position.x = x * (1 + 0.08 * u); a[k].group.position.z -= 0.5 * eo(u); }); shoot(V3(0.2, 2.6, 1.1), V3(-0.1, 2.5, 0.8), V3(0, 0.75, -3.2), null, K(lt, d)); blit(); offer(t, 540 + Math.sin(t * 4) * 90, 1600, 480);
  }); cue(cut(11) + 0.1, 'gasp', { dur: 0.7, gain: 0.8 });
  // 12 · Suddenly, nobody has a head.
  const potheads = (t, lt, drop = true, z = -2.8, st = {}) => { extras.forEach(([k, x], i) => { const p = show(a[k], x, 0, z - (i % 3 ? 0 : 1.3), { mood: 'neutral', armL: [12, 8], armR: [12, 8], ...(typeof st === 'function' ? st(i) : st) }); const u = drop ? clamp((lt - i * 0.11) / 0.12) : 1; pot(i, p, 0.95, 1.1 * (1 - u * u)); }); };
  add('F12', cut(12), 'bucket, plant pot, vase, lampshade: heads gone', (lt, d, t, blit) => {
    potheads(t, lt); shoot(V3(0.2, 2.6, 1.0), V3(0, 2.5, 0.6), V3(0, 0.8, -2.9), null, K(lt, d)); blit(); offer(t, 540, 1690, 440);
  }); [0, 1, 2, 3].forEach((i) => cue(cut(12) + 0.1 + i * 0.11, 'clunk', { gain: 0.55 }));
  add('F12b', W('head', 12) - 0.12, 'the lampshade peeks and drops again', (lt, d, t, blit) => {
    const p = show(a.maid, 0, 0, -2.0, { mood: 'worried', look: [0, 0], armL: [20, 90], armR: [20, 90] }); const u = Math.sin(clamp(lt / d) * Math.PI); pot(3, p, 1.0, 0.42 * u); shoot(V3(0.1, 1.5, 0.3), V3(0.05, 1.48, 0.0), V3(0, 1.28, -2.0), null, K(lt, d)); blit();
  }); cue(W('head', 12) - 0.05, 'squeak', { gain: 0.6 });
  // 13 · "Which one... is the king?"
  const boom = Le(12) + 0.06, dg = (st, x = 0, y = 0, z = -6.7, sc = 1) => show(D, x, y, z, { mood: 'menace', sway: 0, ...st }, sc);
  add('F13', boom, 'the far wall bursts, a dragon fills the hole', (lt, d, t, blit) => {
    C.broken(true); C.debris(lt + 0.12); C.puff(lt * 1.1 + 0.05, 0, 2.2, -5.6, 1.4); dg({ look: [0, 0.4], flap: Math.sin(t * 9), sway: Math.sin(t * 4) }, 0, 0.1, lerp(-9.5, -7.6, K(lt, 0.35))); shoot(V3(0, 1.4, 1.6), V3(0, 1.5, 1.0), V3(0, 2.25, -7), null, K(lt, d), { shake: 0.09 * Math.max(0, 1 - lt / 0.4), st: t }); blit(); if (lt < 0.06) { ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fillRect(0, 0, 1080, 1920); }
  }); cue(boom, 'slam', { gain: 1.1 }); cue(boom + 0.05, 'rumble', { dur: 0.9, gain: 1 });
  add('F13b', cut(13) + 0.12, 'his face fills the screen', (lt, d, t, blit) => {
    C.broken(true); dg({ look: [Math.sin(t * 3.2) * 0.9, 0.35], talk: 0.25 + 0.3 * Math.sin(t * 13), sway: Math.sin(t * 4) }); shoot(V3(-0.2, 2.2, -2.0), V3(0.15, 2.5, -2.9), V3(0, 2.95, -6.7), null, lin(lt, d)); blit();
  }); cue(cut(13) + 0.1, 'roar', { dur: 0.7, gain: 0.6 });
  add('F13c', W('king', 13) + 0.05, 'every pot-head points at YOU', (lt, d, t, blit) => {
    C.broken(true); dg({ look: [0, 0.8], tilt: 6 }, 0, 0, -6.4); const u = pop(lt, 0.03); potheads(t, 9, false, -2.6, (i) => (i < 2 ? { armR: [lerp(10, 70, u), 25], armL: [10, 8] } : { armL: [lerp(10, 70, u), 25], armR: [10, 8] })); shoot(V3(0, 2.3, 1.2), V3(0, 2.2, 0.9), V3(0, 1.45, -3.2), null, K(lt, d)); blit(); offer(t, 540, 1720, 420);
  }); cue(W('king', 13) + 0.12, 'pop', { gain: 1 });
  // 14 · Okay, think. He eats the KING.
  add('F14', cut(14), 'the crown trembles in your hands', (lt, d, t, blit) => {
    C.broken(true); dg({ look: [0, 0.9], sway: Math.sin(t * 4) }, 0, 0, -5.6); shoot(V3(0, 1.7, -0.6), V3(0, 1.75, -1.0), V3(0, 2.1, -5.6), null, K(lt, d)); blit(); offer(t * 3, 540, 1560, 640); const k = pop(lt, 0.15); mark(200, 330, k, '?', '#FFFFFF'); mark(890, 330, pop(lt, 0.28));
  }); cue(cut(14), 'heartbeat', { gain: 0.9 });
  add('F14b', W('eats', 14) - 0.12, 'schedule again: EATS KING', (lt, d, t, blit) => {
    C.broken(true); dg({ look: [0, 0.9] }, 0, 0, -5.6); shoot(V3(0, 1.75, -1.0), null, V3(0, 2.1, -5.6), null, 0, { exposure: 0.7 }); blit(); const z = lerp(1.12, 1.2, lin(lt, d)); sched(t, 1, z, 540, 760 - 300 * z, 0);
  });
  // 15 · Not you. The KING.
  add('F15', cut(15), 'not your hands... the crown', (lt, d, t, blit) => {
    C.broken(true); dg({ mood: 'menace', look: [0, 0.9] }, 0, 0, -5.6); shoot(V3(0, 1.8, -0.5), V3(0, 1.8, -0.8), V3(0, 2.15, -5.6), null, K(lt, d), { exposure: 0.95 }); blit(); const k = clamp((lt - (W('the', 15) - cut(15))) / 0.15); ctx.save(); ctx.translate(540, 900); ctx.scale(1 + 0.25 * eob(k), 1 + 0.25 * eob(k)); if (k > 0) { ctx.fillStyle = 'rgba(255,240,130,.5)'; for (let i = 0; i < 14; i++) { ctx.rotate(Math.PI / 7); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-60, -900); ctx.lineTo(60, -900); ctx.fill(); } } ctx.restore(); offer(t, 540, lerp(1250, 1090, eob(k)), lerp(620, 740, eob(k)));
  }); cue(W('king', 15), 'ding', { gain: 1 });
  // 16-17 · So you put the crown... on the dragon.
  add('F16', cut(16), 'you reach up toward the snout', (lt, d, t, blit) => {
    C.broken(true); dg({ mood: 'read', look: [0, -0.7 + 0.2 * Math.sin(t * 5)] }, 0, 0, -5.6); const u = KI(lt, d); shoot(V3(0, 2.0, -1.2), V3(0, 2.75, -2.1), V3(0, 2.9, -5.6), V3(0, 3.15, -5.6), u); blit(); offer(t, 540, lerp(1500, 900, u), lerp(700, 560, u));
  });
  const plop = W('dragon', 17);
  add('F17', cut(17), 'plop: the crown sits on the dragon', (lt, d, t, blit) => {
    C.broken(true); const at = plop - cut(17), u = clamp(lt / at), h = lt > at ? Math.max(0, 1 - (lt - at) / 0.3) : 0; dg({ mood: lt > at ? 'shock' : 'read', look: [0, -1], crown: 1, crownY: 330 * (1 - u * u) - 22 * h, sway: Math.sin(t * 4) }); shoot(V3(0, 2.6, -2.2), V3(0, 2.75, -2.6), V3(0, 3.2, -6.7), null, K(lt, d), { shake: 0.03 * h, st: t }); blit();
  }); cue(plop, 'plop', { gain: 1.2 }); cue(plop + 0.03, 'ding', { gain: 0.9 });
  // 18 · "Long live the king!"
  add('F18', cut(18), 'the butler, instantly', (lt, d, t, blit) => {
    C.broken(true); show(a.butler, 0.3, 0, -2.2, { mood: 'happy', talk: talk(t), armL: [38, 100], armR: [150, 15] }); dg({ mood: 'happy', crown: 1, flap: Math.sin(t * 12) }, -0.5, 0, -6.6); shoot(V3(0.1, 1.35, 0.7), V3(0.0, 1.35, 0.3), V3(0.05, 1.75, -3), null, K(lt, d)); blit();
  });
  // 19 · He's so happy.
  add('F19', cut(19), 'the dragon dances, coins rain', (lt, d, t, blit) => {
    C.broken(true); C.coins(t, 0, -4.4, 0.01, 1.5); C.heap.visible = false; dg({ mood: 'happy', crown: 1, crownA: Math.sin(t * 12) * 0.08, flap: Math.sin(t * 14), armUp: 1, sway: Math.sin(t * 10), tilt: Math.sin(t * 9) * 7 }, 0, Math.abs(Math.sin(t * 9)) * 0.25, -6.4); shoot(V3(0.3, 1.7, 0.4), V3(-0.1, 1.9, -0.3), V3(0, 2.35, -6.4), null, K(lt, d)); blit();
  }); cue(cut(19), 'sparkle', { dur: 0.8, gain: 0.8 });
  // 20 · Then he checks the calendar.
  add('F20', cut(20), 'dragon reads his schedule', (lt, d, t, blit) => {
    C.broken(true); const v = lt > d * 0.72; dg({ mood: v ? 'shock' : 'read', look: [v ? 0 : Math.sin(t * 7) * 0.5, v ? 0 : 0.95], crown: 1 }, 0, 0, -6.4); shoot(V3(0, 2.3, -1.9), V3(0, 2.45, -2.4), V3(0, 2.45, -6.4), null, K(lt, d)); blit(); const u = pop(lt, 0.05); ctx.save(); sched(t, 0, 0.42, 540, 2100 - 400 * u, 0.02); ctx.restore();
  }); cue(cut(20) + 0.06, 'rustle', { dur: 0.4, gain: 0.9 });
  add('F20b', W('calendar', 20) + 0.12, 'EATS KING, again', (lt, d, t, blit) => {
    C.broken(true); shoot(V3(0, 1.75, -1.0), null, V3(0, 2.1, -5.6), null, 0, { exposure: 0.8 }); blit(); const z = lerp(1.02, 1.2, K(lt, d)); sched(t, 1, z, 540, 760 - 300 * z, 0);
  }); cue(W('calendar', 20) + 0.14, 'slam', { gain: 0.6 });
  // 21 · And looks at his tail.
  const bite = Le(21) + 0.14;
  add('F21', cut(21), 'slowly, his tail rises beside his face', (lt, d, t, blit) => {
    C.broken(true); const u = KI(lt - 0.15, d * 0.7); dg({ mood: lt < d * 0.62 ? 'shock' : 'sly', look: [0.9 * u, 0.25], crown: 1, tail: 0.29 * u, sway: Math.sin(t * 5) * 0.4 }); shoot(V3(0, 2.3, -1.4), V3(0.3, 2.45, -2.0), V3(0.35, 2.55, -6.7), null, K(lt, d)); blit();
  }); cue(cut(21) + 0.2, 'slide', { dur: 0.8, gain: 0.8 });
  add('F21b', bite, 'CHOMP', (lt, d, t, blit) => {
    C.broken(true); const h = Math.max(0, 1 - lt / 0.25); dg({ mood: 'chomp', bite: 1, look: [0, 0.2], crown: 1, crownY: 90 * h, tail: 1, drip: lt * 2, tilt: Math.sin(t * 40) * 2 }); shoot(V3(0, 2.7, -2.6), V3(0, 2.75, -2.9), V3(0, 2.75, -6.7), null, K(lt, d), { shake: 0.07 * h, st: t }); blit(); if (lt < 0.05) { ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fillRect(0, 0, 1080, 1920); } const k = pop(lt); ctx.save(); ctx.translate(540, 330); ctx.rotate(-0.08); ctx.scale(k, k); ctx.font = '900 210px Inter'; ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.lineWidth = 34; ctx.strokeStyle = INK; ctx.strokeText('CHOMP', 0, 0); ctx.fillStyle = '#FF3D4E'; ctx.fillText('CHOMP', 0, 0); ctx.restore();
  }); cue(bite, 'slam', { gain: 1 }); cue(bite + 0.02, 'crack', { gain: 1 }); cue(bite + 0.18, 'shriek', { dur: 0.5, gain: 0.35 });
  // 22-23 · So next Thursday... somebody orders a pizza.
  const throne = (t, st) => { dg({ band: 1, crown: 1, sway: Math.sin(t * 5), ...st }, 0, 0.1, 1.75, 0.92); };
  add('F22', cut(22), 'the dragon on the throne, tail bandaged', (lt, d, t, blit) => {
    throne(t, { mood: 'read', look: [0.7, 0.5] }); show(a.butler, 0.95, 0, 0.1, { mood: 'smug', armL: [38, 100], armR: [20, 10], blink: blink(t) }); shoot(V3(0.5, 1.6, -5.6), V3(0.3, 1.8, -4.8), V3(0, 2.0, 1.5), null, K(lt, d)); blit();
  });
  add('F23', cut(23), 'he picks up a phone', (lt, d, t, blit) => {
    throne(t, { mood: 'read', hold: 'phone', talk: 0.2 + 0.25 * Math.sin(t * 15), look: [-0.6, -0.2] }); shoot(V3(-0.2, 2.6, -3.4), V3(0, 2.7, -2.9), V3(0.15, 2.65, 1.7), null, lin(lt, d)); blit();
  }); cue(cut(23), 'clunk', { gain: 0.6 });
  add('F23b', W('pizza', 23) - 0.12, 'and looks right at you', (lt, d, t, blit) => {
    throne(t, { mood: 'sly', hold: 'phone', look: [0, 0.1], tilt: 5 }); shoot(V3(0, 2.7, -2.6), V3(0, 2.75, -2.1), V3(0.05, 2.75, 1.7), null, K(lt, d)); blit(); holdBox(t, lerp(2250, 1690, pop(lt, 0.12)));
  }); cue(W('pizza', 23) + 0.02, 'chime', { gain: 1.1 });
  return { shots: S, cues: CUES };
}
