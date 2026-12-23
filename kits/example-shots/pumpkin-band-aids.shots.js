// WHY DID SHE PUT 200 BAND-AIDS ON A PUMPKIN? - sets: PATCH (day P, night N), FAIR (F), SHED (D)
import * as THREE from 'three';
import { ctx, clamp, lerp, eo, eio, eob, rnd } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import { Toon, PROPS, INK } from './core/toon.js';
import { patch, fair, shed, V3 } from './pumpkinset.js';
const mix = (a, b, k) => a.clone().lerp(b, k), blink = (t, off = 0) => (((t + off) % 3.3) < 0.12 ? 1 : 0);
const pr = (rot, f) => (g, x, y) => { g.save(); g.translate(x, y); g.rotate(rot); g.strokeStyle = INK; g.lineWidth = 7; g.lineJoin = g.lineCap = 'round'; f(g); g.restore(); };
const aidP = (g, c = '#FF6FA5', s = 1) => { g.save(); g.scale(s, s); g.fillStyle = c; g.beginPath(); g.roundRect(-85, -32, 170, 64, 32); g.fill(); g.stroke(); g.fillStyle = '#FFFFFF'; g.beginPath(); g.roundRect(-28, -28, 56, 56, 8); g.fill(); g.fillStyle = 'rgba(80,30,30,.4)'; [-62, -46, 46, 62].forEach((x) => [-12, 12].forEach((y) => { g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); })); g.restore(); };
const NAIL = pr(0.5, (g) => { g.fillStyle = '#DDE5EE'; g.beginPath(); g.moveTo(-9, -120); g.lineTo(9, -120); g.lineTo(7, 10); g.lineTo(0, 34); g.lineTo(-7, 10); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.roundRect(-24, -136, 48, 18, 6); g.fill(); g.stroke(); });
Object.assign(PROPS, {
  aid: pr(-0.25, (g) => aidP(g)), aidBig: pr(-0.2, (g) => { g.translate(0, -30); aidP(g, '#FF6FA5', 1.25); }), nail: NAIL,
  mag: pr(0, (g) => { g.fillStyle = '#7A4A2A'; g.beginPath(); g.roundRect(-13, -10, 26, 110, 10); g.fill(); g.stroke(); g.fillStyle = 'rgba(180,225,255,.35)'; g.lineWidth = 16; g.beginPath(); g.arc(0, -78, 72, 0, 7); g.fill(); g.stroke(); g.strokeStyle = '#FFC21A'; g.lineWidth = 8; g.stroke(); }),
  lemon: pr(0.1, (g) => { g.fillStyle = '#FFE64A'; g.beginPath(); g.moveTo(-34, -70); g.lineTo(34, -70); g.lineTo(26, 20); g.lineTo(-26, 20); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = '#E8243C'; g.lineWidth = 9; g.beginPath(); g.moveTo(4, -70); g.lineTo(16, -128); g.stroke(); }),
  trophy: pr(0, (g) => { g.fillStyle = '#FFC21A'; g.beginPath(); g.moveTo(-46, -130); g.lineTo(46, -130); g.quadraticCurveTo(44, -50, 10, -40); g.lineTo(10, -14); g.lineTo(34, 4); g.lineTo(-34, 4); g.lineTo(-10, -14); g.lineTo(-10, -40); g.quadraticCurveTo(-44, -50, -46, -130); g.closePath(); g.fill(); g.stroke(); [-1, 1].forEach((k) => { g.beginPath(); g.arc(k * 52, -98, 20, 0, 7); g.stroke(); }); }),
  rope: pr(0, (g) => { g.strokeStyle = INK; g.lineWidth = 20; g.beginPath(); g.arc(0, 0, 22, 0, 7); g.stroke(); g.strokeStyle = '#E9C48A'; g.lineWidth = 10; g.stroke(); }),
  babyP: pr(0, (g) => { g.save(); g.translate(0, -52); g.fillStyle = '#A5D645'; g.beginPath(); g.ellipse(0, 0, 74, 62, 0, 0, 7); g.fill(); g.stroke(); g.strokeStyle = '#4E8A1E'; g.lineWidth = 5; [-34, 34].forEach((x) => { g.beginPath(); g.ellipse(0, 0, Math.abs(x), 60, 0, x < 0 ? 1.7 : -1.4, x < 0 ? 4.6 : 1.4); g.stroke(); }); g.strokeStyle = '#7A3208'; g.lineWidth = 5; for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) { const x = -27 + i * 17, y = -24 + r * 22; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 6, y + 12); g.lineTo(x + 10, y); g.stroke(); } g.restore(); }),
});
const LOOK = {
  june: { body: '#2E9BFF', pattern: 'overalls', patCol: '#1C4FB8', hat: 'bun', hatCol: '#C23A22', neck: 'scarf', neckCol: '#FFD23E', extra: ['freckles', 'blush'] },
  brock: { body: '#8BD62E', pattern: 'vest', patCol: '#5A2A9A', hat: 'cap', hatCol: '#E8243C', neck: 'none', extra: ['mustache'], mustacheCol: '#3A2218' },
  judge: { body: '#FFFFFF', pattern: 'vest', patCol: '#7B2FD0', hat: 'boater', hatCol: '#F2D9A0', band: '#7B2FD0', neck: 'bowtie', neckCol: '#E8243C', extra: ['glasses'] },
  c1: { body: '#FF7A1C', hat: 'cap', hatCol: '#1FB573' }, c2: { body: '#FF5FA2', pattern: 'stripes', patCol: '#FFFFFF', hat: 'bob', hatCol: '#5A3420' }, c3: { body: '#1FB5A6', hat: 'beanie', hatCol: '#FFC21A', extra: ['glasses'] }, c4: { body: '#FFD23E', hat: 'flower', hatCol: '#E8243C' },
};
export function buildShots(E) {
  const S = [], CUES = []; let pending = null, scene = null;
  const flush = () => { if (pending) { E.render(scene, cam, pending); pending = null; } };
  const add = (id, at, note, fn) => S.push({ id, at, note, draw(lt, d, t, blit) { pending = null; fn(lt, d, t, () => { flush(); blit(); }); flush(); } });
  const cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06), W = (w, l) => Wd(w, l) - 0.05;
  const cam = camera(50);
  const P = patch(E), N = patch(E, { night: true }), F = fair(E), D = shed(E);
  const shoot = (ps, from, to, a1, a2, k, o = {}) => { const f = o.fov || 50; if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); } cam.position.copy(to ? mix(from, to, k) : from); const tg = a2 ? mix(a1, a2, k) : a1; cam.up.set(0, 1, 0); cam.lookAt(tg); if (o.roll) cam.rotateZ(o.roll); ps.forEach((p) => p.face(cam)); pending = { exposure: 1, sat: 1.2, warm: 0.02, bloom: 0.05, aperture: 0.0006, maxblur: 0.005, ...o, focus: o.focus ?? cam.position.distanceTo(tg) }; };
  const mk = (X, ks, tint) => { const o = {}; ks.forEach((k) => { o[k] = new Toon({ ...LOOK[k], extra: [...(LOOK[k].extra || [])] }, { height: 1.75, res: k[0] === 'c' ? 1 : 2 }); if (tint) o[k].tint(tint); X.scene.add(o[k].group); }); return o; };
  const p = mk(P, ['june', 'brock']), n = mk(N, ['brock'], '#C3CEFF'), f = mk(F, ['june', 'brock', 'judge', 'c1', 'c2', 'c3', 'c4']), s = mk(D, ['brock']);
  const go = (X, ps, t) => { scene = X.scene; X.reset(); if (X.spin) X.spin(t); Object.values(ps).forEach((q) => { q.group.visible = false; q.group.scale.setScalar(1); q.blob.visible = true; q.group.rotation.set(0, 0, 0); }); };
  const show = (q, x, y, z, st, sc = 1) => { q.group.visible = true; q.group.scale.setScalar(sc); q.at(x, y, z); q.blob.visible = y < 0.3; q.set(st); return q; };
  const vis = (o) => Object.values(o).filter((q) => q.group.visible);
  const pk = (X, x, y, z, k = 0, o = {}) => { const q = X.pk; q.visible = true; q.position.set(x, y, z); q.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0); q.scale.setScalar(o.sc || 1); q.fill(k); q.straps.visible = !!o.straps; return q; };
  const pill = (text, x, y, bg = '#FFE14A', fg = INK, sc = 1, size = 64, rot = 0) => { if (sc <= 0.01) return; ctx.save(); ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(text).width + size * 1.1; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 6, -size * 0.72, w, size * 1.5, size * 0.75); ctx.fill(); ctx.fillStyle = bg; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(-w / 2, -size * 0.8, w, size * 1.5, size * 0.75); ctx.fill(); ctx.stroke(); ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, -size * 0.05); ctx.restore(); };
  const q2 = (x, y, sc, ch = '?', col = '#FFE14A', size = 170) => { if (sc <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.font = `900 ${size}px Inter`; ctx.textAlign = 'center'; ctx.lineWidth = 18; ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.strokeText(ch, 0, 0); ctx.fillStyle = col; ctx.fillText(ch, 0, 0); ctx.restore(); };
  const pop = (lt, dd = 0) => eob(clamp((lt - dd) / 0.18)), K = (lt, d) => eo(clamp(lt / d)), KI = (lt, d) => eio(clamp(lt / d)), lin = (lt, d) => clamp(lt / d);
  const crowd = (t, m = 'happy', o = {}) => { [['c1', -1.75, -2.2], ['c2', -0.75, -2.6], ['c3', 0.45, -2.65], ['c4', 1.5, -2.25]].forEach(([k, x, z], i) => show(f[k], x * (o.w || 1), 0, z, { mood: m, armL: o.up ? [140 + Math.sin(t * 9 + i) * 14, 20] : [10, 8], armR: o.up ? [140 - Math.sin(t * 9 + i) * 14, 20] : [10, 8], bob: Math.abs(Math.sin(t * 8 + i * 1.3)) * (o.up ? -26 : -6), blink: blink(t, i), look: o.look || [0, 0] })); };
  const laugh = (t, o = {}) => ({ mood: 'laugh', bob: Math.sin(t * 22) * 9, lean: Math.sin(t * 7) * 4, armL: [35, 70], armR: [120 + Math.sin(t * 9) * 10, 25], ...o });

  // 0 · She stuck TWO HUNDRED band-aids...
  const slap = (t) => Math.max(0, Math.sin(t * 13 + 1.1));
  add('F00', 0, 'FRAME 0: June riding a giant bandaged pumpkin, slapping one more on; Brock howls over the fence', (lt, d, t, blit) => {
    go(P, p, t); pk(P, 0, 0, 0, 0.8 + 0.2 * lt, { ry: 0.12, sc: 1.02 + 0.012 * slap(t) }); const a = slap(t);
    show(p.june, 0.0, 0.98, 1.2, { mood: 'proud', legs: 'sit', armL: [lerp(140, 52, a), lerp(20, -42, a)], holdL: PROPS.aidBig, armR: [70, -30], look: [-0.4, 0.8], bob: a * 8, lean: -a * 4 }, 1.08);
    show(p.brock, 1.25, 0.5, -2.6, laugh(t), 1.2);
    shoot(vis(p), V3(0.1, 1.65, 4.75), V3(0.05, 1.6, 4.3), V3(0.05, 1.42, 0), null, lin(lt, d), { fov: 48 }); blit();
  });
  [0.12, 0.5].forEach((t) => cue(t, 'plop', { gain: 0.8 }));
  add('F01', W('hundred', 0), 'macro: band-aids slapped on in a wave', (lt, d, t, blit) => {
    go(P, p, t); pk(P, 0, 0, 0, 0.35 + 0.65 * lin(lt, d), { ry: 0.5 + lt * 0.5, sc: 1 + 0.015 * slap(t * 1.6) }); shoot([], V3(-0.9, 1.35, 2.35), V3(0.2, 1.05, 2.15), V3(-0.1, 0.92, 0.4), V3(0.05, 0.8, 0.4), lin(lt, d)); blit();
  });
  [0.1, 0.24, 0.38, 0.52].forEach((q) => cue(W('hundred', 0) + q, 'pop', { gain: 0.55 }));
  // 1 · on a PUMPKIN.
  add('F02', cut(1), 'low hero angle, June pats the monster', (lt, d, t, blit) => {
    go(P, p, t); pk(P, 0.42, 0, -0.3, 1, { ry: -0.4 }); show(p.june, -0.55, 0, 1.15, { mood: 'happy', armR: [95 + Math.sin(t * 14) * 14, 10], armL: [25, 60], look: [0.8, 0], lean: 3 }); show(p.brock, 1.5, 0.1, -3.1, laugh(t));
    shoot(vis(p), V3(-0.15, 0.7, 4.7), V3(-0.08, 0.8, 4.0), V3(0.05, 1.12, 0), null, K(lt, d), { fov: 50 }); blit();
  }); cue(W('pumpkin', 1), 'thud', { gain: 0.6 });
  // 2 · But why?
  add('F03', cut(2), 'June close, smug, one band-aid on her finger', (lt, d, t, blit) => {
    go(P, p, t); pk(P, 0.95, 0, -0.9, 1); show(p.june, -0.1, 0, 0.6, { mood: 'smug', armR: [128, 25], holdR: PROPS.aid, armL: [30, 60], look: [0.2, 0], blink: blink(t, 0.3) });
    shoot(vis(p), V3(0.2, 1.4, 2.45), V3(0.1, 1.42, 2.15), V3(0.06, 1.28, 0.4), null, K(lt, d)); blit(); q2(200, 420, pop(lt, 0.12)); q2(890, 330, pop(lt, 0.24), '?', '#FFFFFF');
  });
  // 3 · Brock next door is HOWLING.
  add('F04', cut(3), 'Brock slaps the fence, howling', (lt, d, t, blit) => {
    go(P, p, t); pk(P, -1.7, 0, -1.2, 1); show(p.brock, 0, 0.12, -3.0, laugh(t, { armL: [130, -20 + Math.sin(t * 16) * 20], armR: [130, 20 + Math.sin(t * 16) * 20] }), 1.12);
    shoot(vis(p), V3(-0.5, 1.5, 0.1), V3(-0.2, 1.55, -0.55), V3(-0.02, 1.4, -3), null, K(lt, d), { roll: Math.sin(t * 18) * 0.008 }); blit();
  }); cue(L(3) + 0.1, 'clap', { n: 3, gain: 0.35 });
  // 4 · boo-boo
  add('F05', cut(4), 'Brock mocks: baby voice, pointing at the pumpkin', (lt, d, t, blit) => {
    go(P, p, t); pk(P, -0.75, 0, -0.35, 1, { ry: 0.8 }); show(p.brock, 0.42, 0, 0.75, { mood: 'sad', tears: 0, talk: 0.35 + 0.35 * Math.sin(t * 17), armL: [75, 20 + Math.sin(t * 8) * 12], armR: [40, 95], lean: -8, look: [-0.7, 0.2] });
    shoot(vis(p), V3(0.35, 1.35, 3.1), V3(0.2, 1.38, 2.7), V3(0.12, 1.18, 0.3), null, K(lt, d)); blit();
  });
  add('F06', W('boo', 4), 'June, deadpan, sticks one on Brock\'s nose', (lt, d, t, blit) => {
    go(P, p, t); pk(P, 1.0, 0, -1.3, 1, { ry: 0.3 }); const a = eob(clamp((lt - 0.12) / 0.16)); show(p.june, -0.4, 0, 0.5, { mood: 'tired', armR: [lerp(40, 108, a), 5], armL: [10, 10], look: [0.8, 0] }); show(p.brock, 0.42, 0, 0.45, { mood: a > 0.7 ? 'shock' : 'laugh', look: [0, 0.7], armL: [15, 10], armR: [20, 20], lean: a * 5 });
    shoot(vis(p), V3(0, 1.5, 3.7), V3(0.02, 1.5, 3.4), V3(0, 1.32, 0.4), null, K(lt, d)); blit(); if (lt > 0.12) { ctx.save(); const h = p.brock.group.position.clone().add(V3(0, 1.4, 0.02)).project(cam); ctx.translate((h.x * 0.5 + 0.5) * 1080, (0.5 - h.y * 0.5) * 1920); ctx.rotate(-0.12); ctx.strokeStyle = INK; ctx.lineWidth = 7; aidP(ctx, '#FF6FA5', 1.05 * a); ctx.restore(); }
  }); cue(W('boo', 4) + 0.18, 'plop', { gain: 0.9 });
  // 5 · night before the fair
  add('F07', cut(5), 'moonlit patch, the pumpkin alone; a cap rises behind it', (lt, d, t, blit) => {
    go(N, n, t); pk(N, 0, 0, 0, 1, { ry: 0.3 }); const u = eo(clamp((lt - 0.15) / 0.35)); show(n.brock, 0.15, lerp(-0.9, 0.42, u), -1.25, { mood: 'sly', look: [Math.sin(t * 6), 0], armL: [30, 100], armR: [30, 100] });
    shoot(vis(n), V3(-0.7, 1.5, 4.9), V3(-0.2, 1.5, 4.2), V3(0, 1.15, 0), null, K(lt, d)); blit();
  }); cue(cut(5), 'crickets', { dur: 1.6, gain: 1 });
  add('F08', W('before', 5), 'Brock drags it away on a tarp', (lt, d, t, blit) => {
    go(N, n, t); const x = lerp(-0.2, 0.75, lin(lt, d)); pk(N, x - 0.35, 0.05, 0, 1, { ry: 0.3, rz: Math.sin(t * 14) * 0.02 }); N.tarp.visible = true; N.tarp.position.set(x - 0.35, 0.05, 0); show(n.brock, x + 0.95, 0, 0.75, { mood: 'angry', sweat: 1, lean: 16, armL: [80, -10], armR: [20, -30], legs: 'walk', phase: t * 13, look: [0.5, 0] });
    shoot(vis(n), V3(0.6, 1.2, 5.6), V3(1.0, 1.2, 5.1), V3(0.6, 0.98, 0), V3(0.98, 0.98, 0), lin(lt, d)); blit();
  }); cue(W('before', 5), 'rustle', { dur: 0.7, gain: 0.8 });
  // 6 · it's GONE.
  add('F09', cut(6), 'morning: a crater, one band-aid, June screams', (lt, d, t, blit) => {
    go(P, p, t); P.crater.visible = P.hole.visible = P.aid.visible = true; P.aid.position.set(-0.1, 0.13, 0.02); P.aid.rotation.set(-1.2, 0, 0.5); P.aid.scale.setScalar(1.5);
    show(p.june, 0, 0, -0.75, { mood: 'shock', scream: 1, armL: [150, 40], armR: [150, 40], bob: Math.sin(t * 40) * 3, look: [0, 0.8] }, 1.06); shoot(vis(p), V3(0.15, 2.5, 3.0), V3(0.05, 1.95, 2.25), V3(0, 0.95, -0.4), V3(0, 1.15, -0.6), K(lt, 0.45)); blit();
  }); cue(W('gone', 6), 'gasp', { dur: 0.6, gain: 0.7 });
  // 7 · And guess who shows up
  const wag = (x, z, t, ry = 0) => { F.wag.visible = true; F.wag.position.set(x, 0, z); F.wag.rotation.y = ry; F.wag.wh.forEach((w) => (w.rotation.z = -t * 5)); };
  add('F10', cut(7), 'county fair, crane down; Brock hauls his wagon in', (lt, d, t, blit) => {
    go(F, f, t); F.crane.visible = F.scale.visible = false; const x = lerp(-0.95, -0.3, lin(lt, d)); wag(x, -0.3, t); pk(F, x, 0.5, -0.3, 0, { ry: t * 0.02 }); show(f.brock, x + 1.25, 0, 0.55, { mood: 'proud', legs: 'walk', phase: t * 11, armL: [70, -10], holdL: PROPS.rope, armR: [30, 40], lean: 7 }); crowd(t, 'shock', { w: 1.1 });
    shoot(vis(f), V3(1.0, 3.4, 7.2), V3(0.3, 1.5, 5.6), V3(0.15, 1.9, -2), V3(0.15, 1.12, 0), KI(lt, d), { fov: 52 }); blit();
  }); cue(L(7), 'rumble', { dur: 0.9, gain: 0.4 });
  // 8 · with a giant pumpkin?
  add('F11', cut(8), 'low angle: spotless giant pumpkin, crowd in awe', (lt, d, t, blit) => {
    go(F, f, t); F.crane.visible = F.scale.visible = false; wag(-0.2, 0, 0); pk(F, -0.2, 0.5, 0, 0, { ry: lt * 0.25 }); show(f.brock, 0.78, 0, 1.15, { mood: 'smug', armL: [120, 15], armR: [30, 100], look: [-0.5, -0.3] }); crowd(t, 'shock', { up: 1, w: 1.15 });
    shoot(vis(f), V3(-1.3, 0.6, 5.4), V3(0.6, 0.75, 4.8), V3(0, 1.25, 0), null, lin(lt, d)); blit(); [[210, 620], [830, 560], [620, 1010], [330, 900]].forEach(([x, y], i) => { const k = Math.max(0, Math.sin(lt * 7 + i * 1.6)); ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.fillStyle = '#FFF'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); for (let j = 0; j < 8; j++) { const a = j * Math.PI / 4, r = j % 2 ? 14 : 62; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); });
  }); cue(W('giant', 8), 'sparkle', { dur: 0.8, gain: 0.6 });
  // 9 · "Grew it myself!"
  add('F12', cut(9), 'Brock hugs it, chest out', (lt, d, t, blit) => {
    go(F, f, t); F.crane.visible = F.scale.visible = false; wag(-0.7, -0.5, 0); pk(F, -0.7, 0.5, -0.5, 0); show(f.brock, 0.3, 0, 0.85, { mood: 'laugh', armL: [95, 5], armR: [60, 110 + Math.sin(t * 10) * 15], bob: Math.sin(t * 9) * 6 });
    shoot(vis(f), V3(0.4, 1.35, 3.6), V3(0.25, 1.42, 2.95), V3(0.12, 1.28, 0.4), null, K(lt, d)); blit();
  });
  // 10 · peeled off every band-aid
  const flyAids = (lt, x, y, z) => D.fly.forEach((a, i) => { const b = (i / 40) * 1.7 - 0.25, k = lt - b; if (k < 0 || k > 0.9) return; a.visible = true; const an = rnd(i) * 6.28; a.position.set(x - 0.85 + Math.cos(an) * k * 1.1, y + k * 2.4 - 3.2 * k * k, z + 0.35 + Math.abs(Math.sin(an)) * k * 0.6); a.rotation.set(k * 9 + i, k * 7, i); });
  add('F13', cut(10), 'flashback, Brock\'s shed: band-aids flying off', (lt, d, t, blit) => {
    go(D, s, t); pk(D, 0, 0.02, -0.2, 1 - 0.55 * lin(lt, d), { ry: 0.2 }); flyAids(lt, 0.1, 1.1, 0.4); const a = Math.sin(t * 24); show(s.brock, 0.55, 0, 0.75, { mood: 'angry', armL: [95 + a * 25, 10], armR: [95 - a * 25, 30], holdL: PROPS.aid, look: [-0.8, 0.1], lean: -5 });
    shoot(vis(s), V3(0.5, 1.6, 4.5), V3(0.25, 1.4, 4.0), V3(0.12, 1.08, 0), null, K(lt, d)); blit();
  }); [0.1, 0.35, 0.6, 0.85, 1.1, 1.35].forEach((q) => cue(cut(10) + q, 'zip', { gain: 0.4 }));
  add('F14', W('every', 10), 'close: the last strips rip off', (lt, d, t, blit) => {
    go(D, s, t); pk(D, 0, 0.02, -0.2, 0.42 * (1 - lin(lt, d * 0.85)), { ry: -0.5 }); flyAids(lt + 0.5, 0, 1.0, 0.4); shoot([], V3(0.7, 1.2, 2.7), V3(-0.3, 1.0, 2.3), V3(0, 0.85, 0), null, lin(lt, d)); blit();
  });
  // 11 · hunting for a secret mark.
  add('F15', cut(11), 'Brock with a magnifying glass, one huge eye', (lt, d, t, blit) => {
    go(D, s, t); const q = Math.sin(t * 2.4) * 0.15; pk(D, -0.95, 0.02, -0.6, 0, { ry: 0.4 }); show(s.brock, 0.12 + q, 0, 0.7, { mood: 'sly', armL: [18, 30], armR: [140, 45], look: [-0.6, 0.2], lean: -6 }); shoot(vis(s), V3(0.2, 1.42, 2.75), V3(0.1, 1.4, 2.3), V3(0.04 + q * 0.5, 1.28, 0.5), null, K(lt, d)); blit();
    const h = s.brock.group.position.clone().add(V3(-0.02, 1.4, 0)).project(cam), x = (h.x * 0.5 + 0.5) * 1080 + 40, y = (0.5 - h.y * 0.5) * 1920, R = 165; ctx.save(); ctx.translate(x, y); ctx.rotate(-0.5); ctx.fillStyle = '#7A4A2A'; ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.roundRect(-26, R, 52, 230, 20); ctx.fill(); ctx.stroke(); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.fillStyle = '#F7F7FA'; ctx.fill(); ctx.clip(); ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(x + Math.sin(t * 7) * 44, y + 26, 62, 76, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#FFF'; ctx.beginPath(); ctx.arc(x + Math.sin(t * 7) * 44 - 20, y, 18, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(160,215,255,.28)'; ctx.fillRect(x - R, y - R, 2 * R, 2 * R); ctx.strokeStyle = INK; ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(x - 120, y - 84); ctx.quadraticCurveTo(x, y - 134, x + 120, y - 76); ctx.stroke(); ctx.restore(); ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.strokeStyle = INK; ctx.lineWidth = 34; ctx.stroke(); ctx.strokeStyle = '#FFC21A'; ctx.lineWidth = 18; ctx.stroke();
  }); cue(W('secret', 11), 'squeak', { gain: 0.4 });
  // 12 · Nothing.
  add('F16', cut(12), 'Brock buried in band-aids, thrilled', (lt, d, t, blit) => {
    go(D, s, t); pk(D, 0, 0.02, -1.0, 0); D.pile.visible = true; D.pile.position.set(0, 0, 0.7); show(s.brock, 0, 0, 0.55, { mood: 'laugh', armL: [120, 30], armR: [120, 30], bob: Math.sin(t * 20) * 6 }); shoot(vis(s), V3(0, 1.0, 3.6), V3(0, 1.2, 3.1), V3(0, 1.02, 0), null, K(lt, d)); blit();
  }); cue(W('nothing', 12), 'boing', { gain: 0.4 });
  // 13 · See, he'd only ever DRAGGED it.
  add('F17', cut(13), 'night drag, low: the pumpkin slides on the tarp, bottom never seen', (lt, d, t, blit) => {
    go(N, n, t); const x = lerp(-0.45, 0.2, lin(lt, d)); pk(N, x - 0.3, 0.05, 0, 1, { ry: 0.5, rz: Math.sin(t * 14) * 0.015 }); N.tarp.visible = true; N.tarp.position.set(x - 0.3, 0.05, 0); show(n.brock, x + 0.75, 0, 0.95, { mood: 'angry', sweat: 1, lean: 16, armL: [80, -10], armR: [20, -30], legs: 'walk', phase: t * 13, look: [0.5, 0] });
    shoot(vis(n), V3(-0.5, 0.42, 5.0), V3(0.3, 0.5, 4.9), V3(0.25, 1.05, 0), V3(0.55, 1.02, 0), lin(lt, d)); blit();
  }); cue(W('dragged', 13), 'slide', { dur: 0.8, gain: 0.5 });
  add('F17b', cut(14), 'judge signals; crane hook comes down on the strapped pumpkin', (lt, d, t, blit) => {
    go(F, f, t); pk(F, 0, 0.2, 0, 0, { straps: 1 }); const top = 0.2 + 0.72 * 1.12 + 1.75 * 1.12; F.crane.hook(lerp(4.0, top, eo(clamp(lt / 0.55)))); crowd(t, 'happy'); show(f.judge, -0.98, 0, 1.25, { mood: 'happy', armL: [20, 20], armR: [150, 10 + Math.sin(t * 9) * 12], look: [0.5, -0.6] }); show(f.brock, 1.0, 0, 1.2, { mood: 'smug', armL: [40, 100], armR: [40, 100] });
    shoot(vis(f), V3(0.5, 2.3, 6.4), V3(0, 1.6, 5.7), V3(0, 2.1, 0), V3(0, 1.6, 0), K(lt, d), { fov: 52 }); blit();
  }); cue(cut(14) + 0.1, 'chug', { dur: 1.2, gain: 0.35 });
  // 14 · you have to LIFT it.
  const lift = (h, rx = 0, o = {}) => { const q = pk(F, 0, h, 0, 0, { straps: 1, ...o }); q.rotation.x = 0; q.inner.rotation.x = rx; q.scar.visible = rx !== 0; F.crane.hook(Math.min(4.35, h + 0.8 + 1.75 * 1.12)); };
  add('F18', W('you', 14), 'it rises; Brock\'s smile dies', (lt, d, t, blit) => {
    go(F, f, t); F.pk.inner.rotation.x = 0; lift(0.2 + eio(clamp((lt - 0.1) / d)) * 0.75); crowd(t, 'happy', { look: [0, -0.8] }); const w = lt > W('lift', 14) - W('you', 14); show(f.brock, 0.42, 0, 1.75, { mood: w ? 'worried' : 'smug', sweat: w ? 1 : 0, armL: w ? [30, 130] : [40, 100], armR: [40, 100], look: [-0.5, w ? -0.9 : -0.2] });
    shoot(vis(f), V3(0.1, 1.2, 5.1), V3(0.2, 1.3, 4.4), V3(0.08, 1.4, 0.5), null, K(lt, d)); blit();
  }); cue(W('lift', 14), 'chug', { dur: 0.9, gain: 0.45 });
  // 15 · And on the bottom?
  add('F19', cut(15), 'June in the crowd sips lemonade, looks up', (lt, d, t, blit) => {
    go(F, f, t); F.crane.visible = F.scale.visible = false; F.pk.inner.rotation.x = 0; show(f.june, 0, 0, 0.4, { mood: 'smug', armR: [55, 125], holdR: PROPS.lemon, armL: [20, 20], look: [0.3, -0.9] }); [['c1', -0.85], ['c3', 0.9]].forEach(([k, x], i) => show(f[k], x, 0, -0.5, { mood: 'shock', look: [i ? -0.3 : 0.3, -1], armL: [20, 10], armR: [20, 10] }));
    shoot(vis(f), V3(0.1, 1.75, 3.0), V3(0.05, 1.6, 2.35), V3(0, 1.28, 0.3), null, K(lt, d)); blit();
  });
  // 16 · "Brock stole this."
  add('F20', cut(16), 'REVEAL: from below, letters across the whole underside', (lt, d, t, blit) => {
    go(F, f, t); lift(2.0 + 0.04 * Math.sin(t * 4), -0.5 + Math.sin(t * 3) * 0.03); F.scale.visible = false; const k = eo(clamp(lt / 0.5));
    shoot([], V3(0, 0.35, 4.0), V3(0, 0.3, 3.35), V3(0, 1.9, 0), V3(0, 2.02, 0), k, { fov: 50, roll: Math.sin(t * 40) * 0.012 * (1 - k), aperture: 0 }); blit();
  }); cue(L(16) - 0.05, 'slam', { gain: 0.8 });
  add('F21', Le(16) - 0.16, 'Brock screams', (lt, d, t, blit) => {
    go(F, f, t); F.crane.visible = F.scale.visible = false; F.pk.inner.rotation.x = 0; crowd(t, 'laugh', { w: 0.75 }); show(f.brock, 0, 0, 0.9, { mood: 'shock', scream: 1, sweat: 1, armL: [150, 50], armR: [150, 50], bob: Math.sin(t * 45) * 4, look: [0, -0.6] }); shoot(vis(f), V3(0, 1.45, 2.9), V3(0, 1.45, 2.45), V3(0, 1.3, 0.8), null, K(lt, d)); blit();
  }); cue(Le(16) - 0.12, 'shriek', { dur: 0.9, gain: 0.3 });
  // 17 · scratched it in when it was tiny
  add('F22', cut(17), 'spring: June holds a tiny pumpkin and a nail', (lt, d, t, blit) => {
    go(P, p, t); show(p.june, 0, 0, 0.4, { mood: 'sly', armL: [42, 95], holdL: PROPS.babyP, armR: [30, 112 + Math.sin(t * 24) * 8], holdR: PROPS.nail, look: [-0.35, 0.8] }); shoot(vis(p), V3(0.4, 1.35, 3.0), V3(0.05, 1.22, 2.3), V3(-0.02, 1.16, 0.3), null, K(lt, d)); blit(); pill('3 MONTHS EARLIER', 540, 230, '#FFFFFF', INK, pop(lt, 0.1), 72, -0.03);
  }); [0.5, 0.75, 1.0, 1.25].forEach((q) => cue(cut(17) + q, 'squeak', { gain: 0.3 }));
  // 18-19 · scratch -> scar -> GROWS
  const grow = (sc, lt) => { const q = pk(P, 0, 0, 0, 0, {}); q.scale.setScalar(sc); q.inner.rotation.x = -1.28; q.scar.visible = true; q.position.y = 0.16 * sc; q.ripe(clamp((sc - 0.2) / 0.75)); };
  add('F23', cut(18), 'macro: tiny pumpkin on its side, letters scar over', (lt, d, t, blit) => {
    go(P, p, t); grow(0.13 + 0.03 * lin(lt, d)); P.can.visible = true; shoot([], V3(0.12, 0.3, 0.86), V3(0.0, 0.2, 0.62), V3(0, 0.085, 0), null, K(lt, d), { aperture: 0.0012 }); blit(); pill('THE BOTTOM', 540, 230, '#FFFFFF', INK, pop(lt, 0.1), 80, -0.03);
  });
  add('F24', W('scar', 18) - 0.12, 'time-lapse: it swells, the letters swell with it', (lt, d, t, blit) => {
    const all = L(20) - 0.06 - (W('scar', 18) - 0.12), k = eio(clamp(lt / (all * 0.86))), sc = lerp(0.16, 1.12, k); go(P, p, t); grow(sc * (1 + 0.02 * Math.sin(t * 26) * (1 - k))); p.june.group.visible = false; if (k > 0.35) show(p.june, 0.95, 0, -0.8, { mood: 'happy', armL: [120, 20], armR: [120, 20], bob: Math.sin(t * 14) * 8 });
    const dd = lerp(0.66, 4.3, k); shoot(vis(p), V3(0.02, lerp(0.22, 1.25, k), dd), null, V3(0, lerp(0.085, 0.5, k), 0), null, 0); blit(); const m = 'WEEK ' + (1 + Math.floor(k * 11.99)); pill(m, 540, 230, '#FFE14A', INK, 1, 84, -0.03);
  }); cue(W('scar', 18), 'slide', { dur: 1.1, gain: 0.4 }); cue(W('grows', 19) + 0.3, 'boing', { gain: 0.5 });
  // 20 · The band-aids? Just so he'd never check underneath.
  add('F25', cut(20), 'June beside the bandaged pumpkin, shrug + wink', (lt, d, t, blit) => {
    go(P, p, t); P.pk.inner.rotation.x = 0; pk(P, 0.65, 0, -0.5, 1, { ry: 0.6 }); show(p.june, -0.38, 0, 0.75, { mood: 'smug', armL: [60, 70], armR: [75, 30], holdR: PROPS.aid, look: [0, 0] }); shoot(vis(p), V3(-0.1, 1.4, 3.3), V3(-0.08, 1.4, 2.8), V3(-0.05, 1.22, 0.3), null, K(lt, d)); blit();
  });
  add('F26', W('just', 20), 'Brock ripping away up top; camera sinks to the floor: LOOK DOWN', (lt, d, t, blit) => {
    go(D, s, t); D.pk.inner.rotation.x = 0; pk(D, 0, 0.02, -0.2, 0.6 - 0.3 * lin(lt, d), { ry: 0.2 }); flyAids(lt * 0.8, 0.1, 1.1, 0.4); const a = Math.sin(t * 24); show(s.brock, 0.5, 0, 0.75, { mood: 'happy', armL: [95 + a * 25, 10], armR: [95 - a * 25, 30], look: [-0.8, 0.1] });
    shoot(vis(s), V3(0.2, 1.5, 3.9), V3(0.1, 0.62, 3.5), V3(0.12, 1.2, 0), V3(0.08, 0.82, 0), KI(lt, d)); blit(); const k = pop(lt, 0.55), y = 960 + Math.sin(t * 12) * 16; if (k > 0.01) { ctx.save(); ctx.translate(330, y); ctx.scale(k, k); ctx.fillStyle = '#FFE14A'; ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(-34, -130); ctx.lineTo(34, -130); ctx.lineTo(34, 0); ctx.lineTo(84, 0); ctx.lineTo(0, 100); ctx.lineTo(-84, 0); ctx.lineTo(-34, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
  }); cue(W('underneath', 20), 'ding', { gain: 0.45 });
  // 21 · But how'd she know it'd be Brock?
  add('F27', cut(21), 'the judge leans in', (lt, d, t, blit) => {
    go(F, f, t); F.pk.inner.rotation.x = 0; lift(2.55, -0.6); F.scale.visible = false; F.pk.position.z = -3; F.crane.visible = false; show(f.judge, -0.42, 0, 0.6, { mood: 'worried', sweat: 0, armL: [20, 20], armR: [60, 110], look: [0.8, 0], lean: 5, talk: 0.3 + 0.3 * Math.sin(t * 17) }); show(f.june, 0.48, 0, 0.55, { mood: 'smug', armR: [30, 50], armL: [15, 15], look: [-0.6, 0], blink: blink(t) }); shoot(vis(f), V3(-0.1, 1.45, 3.5), V3(0, 1.45, 2.95), V3(0.02, 1.32, 0.4), null, K(lt, d)); blit();
  });
  // 22 · He stole LAST year's, too.
  add('F28', cut(22), 'June holds up last year\'s newspaper: Brock with the trophy', (lt, d, t, blit) => {
    go(F, f, t); F.crane.visible = F.scale.visible = false; F.pk.inner.rotation.x = 0; pk(F, -0.35, 0, -0.7, 0, { ry: 0.5 }); show(f.brock, 0.1, 0, 0.7, { mood: 'laugh', armL: [105, 10], armR: [150, 10], holdR: PROPS.trophy, bob: Math.sin(t * 12) * 5 }); show(f.june, 0.98, 0, -0.9, { mood: 'sad', armL: [10, 10], armR: [10, 10], look: [-0.6, 0.3] });
    shoot(vis(f), V3(0.25, 1.35, 3.9), V3(0.2, 1.35, 3.4), V3(0.12, 1.14, 0.2), null, K(lt, d), { sat: 0.75, warm: 0.12 }); blit(); ctx.save(); ctx.strokeStyle = '#FFFDF4'; ctx.lineWidth = 56; ctx.strokeRect(20, 20, 1040, 1880); ctx.restore(); pill('LAST YEAR', 540, 220, '#E8243C', '#FFFFFF', pop(lt, 0.05), 88, -0.04);
  }); cue(L(22), 'clunk', { gain: 0.6 });
  // 23 · So... what would YOU scratch on yours?
  add('F29', cut(23), 'June offers you the nail; Brock sobs with band-aids on', (lt, d, t, blit) => {
    go(F, f, t); F.scale.visible = false; lift(2.55, -0.6 + Math.sin(t * 2) * 0.03); F.pk.position.z = -3; F.crane.visible = false; show(f.brock, 0.75, 0, -0.35, { mood: 'sad', tears: 1, armL: [30, 130], armR: [30, 130], bob: Math.sin(t * 14) * 6 }); const pt = lt > W('you', 23) - cut(23); show(f.june, -0.2, 0, 0.8, { mood: pt ? 'happy' : 'sly', armR: pt ? [80, 35] : [40, 110], holdR: PROPS.nail, armL: [30, 60], look: [0, 0], talk: 0 });
    shoot(vis(f), V3(0.1, 1.4, 3.9), V3(0, 1.45, 3.0), V3(0.05, 1.6, 0.2), V3(0.02, 1.5, 0.3), K(lt, d)); blit();
  }); cue(W('you', 23), 'pop', { gain: 0.6 });
  return { shots: S, cues: CUES };
}
