// WHY DID SHE DUMP 5,000 RUBBER DUCKS IN THE OCEAN? - sets: BAY (B day, G fog), COVE (C day, D dawn)
import { ctx, clamp, lerp, eo, eio, eob } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import { Toon, PROPS, INK } from './core/toon.js';
import { bay, cove, wave, sandY, V3, rnd } from './duckset.js';
const mix = (a, b, k) => a.clone().lerp(b, k), blink = (t, off = 0) => (((t + off) % 3.3) < 0.12 ? 1 : 0);
const duck2 = (g, s = 1, sq = 0) => { g.save(); g.scale(s * (1 + sq * 0.25), s * (1 - sq * 0.3)); g.strokeStyle = INK; g.lineWidth = 8; g.lineJoin = 'round'; g.fillStyle = '#FFCB14'; g.beginPath(); g.moveTo(-78, -58); g.quadraticCurveTo(-88, 24, -10, 26); g.quadraticCurveTo(72, 26, 66, -40); g.quadraticCurveTo(20, -74, -20, -48); g.quadraticCurveTo(-50, -40, -78, -58); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.arc(34, -84, 44, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#FF6A00'; g.beginPath(); g.ellipse(84, -78, 28, 13, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(46, -96, 8, 0, 7); g.fill(); g.strokeStyle = '#E89A00'; g.lineWidth = 7; g.beginPath(); g.arc(-4, -26, 26, 0.1, 2.4); g.stroke(); g.restore(); };
const hold = (f) => (g, x, y) => { g.save(); g.translate(x, y); g.strokeStyle = INK; g.lineWidth = 7; g.lineJoin = g.lineCap = 'round'; f(g); g.restore(); };
Object.assign(PROPS, {
  duckA: hold((g) => { g.translate(0, -14); duck2(g, 1); }), duckB: hold((g) => { g.translate(0, -10); duck2(g, 1, 1); }),
  lemon2: hold((g) => { g.fillStyle = '#FFE64A'; g.beginPath(); g.moveTo(-34, -70); g.lineTo(34, -70); g.lineTo(26, 20); g.lineTo(-26, 20); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = '#E8243C'; g.lineWidth = 9; g.beginPath(); g.moveTo(4, -70); g.lineTo(16, -128); g.stroke(); }),
  sock: hold((g) => { g.fillStyle = '#FF5FA2'; g.beginPath(); g.moveTo(-26, -10); g.lineTo(26, -10); g.lineTo(28, 80); g.quadraticCurveTo(84, 92, 74, 124); g.quadraticCurveTo(60, 142, -4, 132); g.quadraticCurveTo(-34, 124, -28, 80); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#FFFFFF'; [18, 50].forEach((y) => g.fillRect(-24, y, 48, 14)); }),
  net: hold((g) => { g.rotate(0.15); g.fillStyle = '#B9793F'; g.beginPath(); g.roundRect(-9, -150, 18, 230, 8); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.ellipse(0, -190, 74, 46, 0, 0, 7); g.fill(); g.strokeStyle = '#1FC7D8'; g.lineWidth = 12; g.stroke(); g.save(); g.translate(-6, -196); duck2(g, 0.75); g.restore(); }),
});
const LOOK = {
  penny: { body: '#FF4B3E', pattern: 'stripes', patCol: '#FFFFFF', hat: 'pigtails', hatCol: '#5A2A18', band: '#1FC7D8', neck: 'scarf', neckCol: '#1FC7D8', extra: ['freckles', 'blush'] },
  chad: { body: '#2A3FB8', pattern: 'vest', patCol: '#1B2A80', hat: 'captain', hatCol: '#1B2A80', neck: 'scarf', neckCol: '#FF4FA0', extra: [] },
  r1: { body: '#FF7A1C', pattern: 'vest', patCol: '#FFC21A', hat: 'helmet', hatCol: '#FFFFFF' }, r2: { body: '#FF7A1C', pattern: 'vest', patCol: '#FFC21A', hat: 'helmet', hatCol: '#E8243C', extra: ['mustache'] },
};
export function buildShots(E) {
  const S = [], CUES = []; let pending = null, scene = null;
  const flush = () => { if (pending) { E.render(scene, cam, pending); pending = null; } };
  const add = (id, at, note, fn) => S.push({ id, at, note, draw(lt, d, t, blit) { pending = null; fn(lt, d, t, () => { flush(); blit(); }); flush(); } });
  const cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06), W = (w, l) => Wd(w, l) - 0.05;
  const cam = camera(50), B = bay(E), G = bay(E, { fog: true }), C = cove(E), D = cove(E, { dawn: true });
  const shoot = (ps, from, to, a1, a2, k, o = {}) => { const f = o.fov || 50; if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); } cam.position.copy(to ? mix(from, to, k) : from); const tg = a2 ? mix(a1, a2, k) : a1; cam.up.set(0, 1, 0); cam.lookAt(tg); if (o.roll) cam.rotateZ(o.roll); ps.forEach((p) => p.face(cam)); pending = { exposure: 1.13, sat: 1.18, warm: 0.02, bloom: 0.05, aperture: 0.0005, maxblur: 0.004, ...o, focus: o.focus ?? cam.position.distanceTo(tg) }; };
  const mk = (X, ks, tint) => { const o = {}; ks.forEach((k) => { o[k] = new Toon({ ...LOOK[k], extra: [...(LOOK[k].extra || [])] }, { height: 1.75, res: 2 }); if (tint) o[k].tint(tint); X.scene.add(o[k].group); }); return o; };
  const b = mk(B, ['penny', 'chad', 'r1', 'r2']), g = mk(G, ['chad'], '#E2EEF2'), c = mk(C, ['penny', 'chad']), q = mk(D, ['penny', 'chad'], '#FFF0E4');
  const go = (X, ps, t) => { scene = X.scene; X.reset(t); Object.values(ps).forEach((p) => { p.group.visible = false; p.group.scale.setScalar(1); p.blob.visible = true; p.group.rotation.set(0, 0, 0); }); };
  const show = (p, x, y, z, st, sc = 1, blob = true) => { p.group.visible = true; p.group.scale.setScalar(sc); p.at(x, y, z); p.blob.visible = blob; p.set(st); return p; };
  const vis = (o) => Object.values(o).filter((p) => p.group.visible);
  const place = (o, x, y, z, rx = 0, ry = 0, rz = 0) => { o.visible = true; o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; };
  const K = (lt, d) => eo(clamp(lt / d)), KI = (lt, d) => eio(clamp(lt / d)), lin = (lt, d) => clamp(lt / d), pop = (lt, dd = 0) => eob(clamp((lt - dd) / 0.18));
  const pill = (text, x, y, bg = '#FFE14A', fg = INK, sc = 1, size = 64, rot = 0) => { if (sc <= 0.01) return; ctx.save(); ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(text).width + size * 1.1; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 6, -size * 0.72, w, size * 1.5, size * 0.75); ctx.fill(); ctx.fillStyle = bg; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(-w / 2, -size * 0.8, w, size * 1.5, size * 0.75); ctx.fill(); ctx.stroke(); ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, -size * 0.05); ctx.restore(); };
  const q2 = (x, y, sc, ch = '?', col = '#FFE14A', size = 170) => { if (sc <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.font = `900 ${size}px Inter`; ctx.textAlign = 'center'; ctx.lineWidth = 18; ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.strokeText(ch, 0, 0); ctx.fillStyle = col; ctx.fillText(ch, 0, 0); ctx.restore(); };
  const laugh = (t, o = {}) => ({ mood: 'laugh', bob: Math.sin(t * 22) * 9, lean: Math.sin(t * 7) * 5, armL: [35, 70], armR: [120 + Math.sin(t * 9) * 10, 25], ...o });
  // ducks pouring out of the tub at (0, 1.0, 0.75) toward +z, and the raft of ducks already floating
  const pour = (X, t, o = {}) => { const { r = 3.4, z0 = 1.75, zl = 1.12, yl = 0.98, n = 190 } = o; let k = 0; for (let i = 0; i < n; i++) { const T0 = 1.0, u = ((t * 1.25 + i / n * T0 * 1.0) % T0) / T0, a = u * 0.78, x0 = (rnd(i * 3) - 0.5) * 1.5, vx = x0 * 0.55 + (rnd(i * 7) - 0.5) * 0.5, vz = 0.9 + rnd(i * 11) * 1.0, x = x0 + vx * a, z = zl + vz * a, y = yl + 0.6 * a - 4.2 * a * a + (rnd(i * 13) - 0.5) * 0.2; if (y < 0) continue; X.near.put(k++, x, y, z, rnd(i) * 6.28 + a * 3, a * 5 * (rnd(i * 5) - 0.3) + rnd(i * 9) * 2, 0, 1.0); }
    for (let i = 0; i < (o.raft || 380); i++) { const an = rnd(i * 1.3) * 6.283, rr = Math.sqrt(rnd(i * 2.7)) * r, x = Math.cos(an) * rr * 1.25, z = z0 + 0.3 + Math.abs(Math.sin(an)) * rr; X.near.put(k++, x, wave(x, z, t) + (rnd(i * 6) > 0.82 ? 0.1 : -0.04), z, rnd(i * 5) * 6.28 + Math.sin(t * 2 + i) * 0.3, Math.sin(t * 5 + i) * 0.18, Math.sin(t * 4 + i * 2) * 0.15, 0.95 + rnd(i) * 0.25); } if (o.fly) for (let i = 0; i < 10; i++) { const u = (t * 1.1 + i / 10) % 1, a = u * 0.95, sd = i % 2 ? 1 : -1, x = sd * (0.75 + rnd(i * 3) * 0.25 + a * (0.5 + rnd(i * 7) * 0.7)), y = 1.15 + (2.3 + rnd(i * 5) * 0.7) * a - 3.4 * a * a, z = 0.9 + a * (0.8 + rnd(i * 9) * 0.9); if (y > 0) X.near.put(k++, x, y, z, i + t * 5, t * 7 + i, i, 1.05); } X.near.done(k); };
  const tugAt = (X, t, tilt = 1.15) => { place(X.tug, 0, 0.02 + wave(0, 0, t) * 0.6, 0, 0.03 * Math.sin(t * 2.2), 0, 0.02 * Math.sin(t * 1.7)); place(X.tub, 0, 0.72, 0.62, tilt, 0, 0); };

  // 0 · She dumped FIVE THOUSAND rubber ducks...
  add('F00', 0, 'FRAME 0: Penny tips a bathtub of rubber ducks into the sea; Chad howls in his speedboat behind', (lt, d, t, blit) => {
    go(B, b, t); tugAt(B, t, 1.1 + 0.08 * Math.sin(t * 9)); pour(B, t, { fly: 1, raft: 300, n: 150 });
    show(b.penny, 0.0, 0.3, -0.12, { mood: 'happy', armL: [44, -14 + Math.sin(t * 9) * 5], armR: [44, -14 - Math.sin(t * 9) * 5], lean: Math.sin(t * 9) * 3, bob: Math.sin(t * 18) * 4 }, 1.3, false);
    B.spd.eng.visible = false; place(B.spd, 2.75, 0.0, -2.9, 0, 0.12, 0.02 * Math.sin(t * 3)); show(b.chad, 1.42, 0.45, -2.7, laugh(t, { armL: [88, 4 + Math.sin(t * 9) * 8], armR: [40, 100], lean: 6 }), 1.3, false);
    shoot(vis(b), V3(0.1, 2.75, 5.5), V3(0.1, 2.55, 4.95), V3(0.14, 1.12, 0.3), null, lin(lt, d), { fov: 48 }); blit(); B.spd.eng.visible = true;
  });
  [0.12, 0.42].forEach((t) => cue(t, 'squeak', { gain: 0.8 }));
  add('F01', W('thousand', 0) + 0.02, 'macro: a wall of ducks splashing down', (lt, d, t, blit) => {
    go(B, b, t); tugAt(B, t, 1.15); pour(B, t, { n: 260, raft: 480 }); shoot([], V3(-1.0, 0.75, 3.9), V3(-0.3, 0.55, 3.3), V3(0, 0.5, 1.6), null, lin(lt, d), { fov: 52 }); blit();
  }); [0, 0.13, 0.27, 0.42].forEach((x) => cue(W('thousand', 0) + 0.1 + x, 'plop', { gain: 0.6 }));
  // 1 · in the OCEAN
  add('F02', cut(1), 'aerial: tiny red boat, yellow slick spreading on turquoise', (lt, d, t, blit) => {
    go(B, b, t); tugAt(B, t); show(b.penny, 0, 0.35, -0.12, { mood: 'happy', armL: [150, 10 + Math.sin(t * 12) * 15], armR: [150, 10 - Math.sin(t * 12) * 15] }, 1.1, false); place(B.spd, 3.0, 0, -3.4, 0, 0.5, 0); B.spd.names.forEach((n) => (n.visible = true)); show(b.chad, 2.7, 0.45, -3.2, laugh(t), 1.1, false);
    let k = 0; const R = lerp(3.2, 4.6, K(lt, d)); for (let i = 0; i < 1500; i++) { const a = rnd(i * 1.3) * 6.283, r = Math.pow(rnd(i * 2.7), 0.62) * R * (1 + 0.16 * Math.sin(a * 5 + 1)), x = Math.cos(a) * r * 1.0, z = 2.0 + Math.sin(a) * r * 1.25; if (Math.abs(x) < 2.3 && z < 1.05 && z > -1.1) continue; B.far.put(k++, x, wave(x, z, t) - 0.03, z, rnd(i * 5) * 6.28 + Math.sin(t + i) * 0.2, 0, Math.sin(t * 4 + i) * 0.1, 1.05); } B.far.done(k);
    shoot(vis(b), V3(0.4, 7.4, 8.4), V3(0.4, 9.6, 10.4), V3(0.15, 0, 0.7), null, K(lt, d), { fov: 52, aperture: 0 }); blit();
  });
  // 2 · But why?
  add('F03', cut(2), 'Penny close, smug, squeaks a duck', (lt, d, t, blit) => {
    go(B, b, t); tugAt(B, t, 0); B.tub.visible = false; const sq = Math.sin(t * 16) > 0.3; show(b.penny, -0.05, 0.36, 0.3, { mood: 'smug', armR: [48, 100], holdR: sq ? PROPS.duckB : PROPS.duckA, armL: [30, 60], look: [0.2, 0], blink: blink(t, 0.3) }, 1, false);
    shoot(vis(b), V3(0.25, 1.75, 2.7), V3(0.12, 1.76, 2.35), V3(0.06, 1.6, 0.3), null, K(lt, d)); blit(); q2(190, 430, pop(lt, 0.12)); q2(900, 330, pop(lt, 0.24), '?', '#FFFFFF');
  }); cue(cut(2) + 0.12, 'squeak', { gain: 0.7 });
  // 3 · Captain Chad is CRYING laughing.
  const chadBoat = (X, x, z, t, ry = 0.12) => { place(X.spd, x, wave(x, z, t) * 0.6, z, 0, ry, 0.03 * Math.sin(t * 2.4)); };
  add('F04', cut(3), 'Chad, chest out, on his speedboat', (lt, d, t, blit) => {
    go(B, b, t); chadBoat(B, 0.45, 0, t, 0.3); show(b.chad, 0.1, 0.45, 0.1, laugh(t, { armL: [50, 95], armR: [70, -10 + Math.sin(t * 20) * 14] }), 1.12, false);
    shoot(vis(b), V3(-0.9, 0.95, 5.2), V3(-0.4, 1.15, 4.3), V3(0.1, 1.38, 0), null, K(lt, d)); blit();
  });
  add('F04b', W('crying', 3), 'tears streaming', (lt, d, t, blit) => {
    go(B, b, t); chadBoat(B, 0.45, 0, t, 0.3); show(b.chad, 0.1, 0.45, 0.1, laugh(t, { tears: 1, armL: [150, 60], armR: [30, 130], lean: Math.sin(t * 12) * 2.5 }), 1.12, false);
    shoot(vis(b), V3(0.35, 1.85, 2.9), V3(0.2, 1.9, 2.45), V3(0.1, 1.72, 0), null, K(lt, d), { roll: Math.sin(t * 18) * 0.01 }); blit();
    const h = V3(0.1, 1.98, 0.1).project(cam), hx = (h.x * 0.5 + 0.5) * 1080, hy = (0.5 - h.y * 0.5) * 1920; for (let i = 0; i < 14; i++) { const u = (t * 1.9 + i / 14) % 1, sd = i % 2 ? 1 : -1; ctx.save(); ctx.translate(hx + sd * (175 + u * 330), hy - 10 - 260 * u + 620 * u * u); ctx.rotate(sd * (1.4 - u * 1.5)); ctx.scale(1.5, 1.5); ctx.fillStyle = '#7FD8FF'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, -34); ctx.quadraticCurveTo(24, 0, 0, 20); ctx.quadraticCurveTo(-24, 0, 0, -34); ctx.fill(); ctx.stroke(); ctx.restore(); }
  });
  // 4 · "Aww... is it BATH time?"
  add('F05', cut(4), 'Chad mocks, scrubbing with a duck', (lt, d, t, blit) => {
    go(B, b, t); chadBoat(B, -0.4, -0.2, t, -0.2); show(b.chad, 0.05, 0.45, 0.2, { mood: 'sad', tears: 0, talk: 0.35 + 0.35 * Math.sin(t * 17), armR: [60 + Math.sin(t * 13) * 16, 95], holdR: PROPS.duckA, armL: [35, 100], lean: -7, look: [-0.4, 0.2] }, 1.1, false);
    shoot(vis(b), V3(0.5, 1.6, 3.6), V3(0.3, 1.65, 3.1), V3(0.12, 1.5, 0), null, K(lt, d)); blit();
  });
  add('F06', W('bath', 4), 'Penny deadpan in front of the empty tub; one duck lands on her head', (lt, d, t, blit) => {
    go(B, b, t); tugAt(B, t, 0); B.tub.position.set(0.15, 0.52, -0.55); show(b.penny, -0.05, 0.32, 0.45, { mood: 'tired', armL: [12, 12], armR: [12, 12], look: [0.7, 0], blink: blink(t) }, 1, false); const y = lerp(3.2, 2.05, clamp(lt / 0.16)); B.near.put(0, 0.0, y - (lt < 0.24 && lt > 0.16 ? 0.04 : 0), 0.5, -0.9, 0, 0, 1.25); B.near.done(1);
    shoot(vis(b), V3(0.1, 1.9, 3.4), V3(0.05, 1.9, 3.1), V3(0, 1.62, 0.4), null, K(lt, d)); blit();
  }); cue(W('bath', 4) + 0.16, 'squeak', { gain: 0.9 });
  // 5 · One week later...
  const smoke = (X, x, y, z, t, k = 1, col = '#4A4756') => X.smoke.forEach((s, i) => { const u = (t * 0.7 + i / X.smoke.length) % 1; s.visible = true; s.material.color.set(col); s.material.opacity = (1 - u) * 0.9 * k; s.position.set(x - u * 0.7 + (rnd(i) - 0.5) * 0.4, y + u * 2.3, z + (rnd(i * 3) - 0.5) * 0.3); s.scale.setScalar(0.35 + u * 1.2); });
  const wake = (X, x0, z0, t, len = 6, w = 0.5) => X.smoke.forEach((s, i) => { const u = (t * 1.6 + i / X.smoke.length) % 1; s.visible = true; s.material.color.set('#FFFFFF'); s.material.opacity = (1 - u) * 0.95; s.position.set(x0 - u * len, 0.12 + 0.35 * Math.sin(u * 3.1) * rnd(i), z0 + (i % 2 ? 1 : -1) * (w + u * 0.8)); s.scale.setScalar(0.4 + u * 0.8); });
  add('F07', cut(5), 'Chad blasting across the bay, no ducks', (lt, d, t, blit) => {
    go(B, b, t); const x = lerp(-1.6, 0.4, lin(lt, d)); place(B.spd, x, 0.1 + Math.abs(Math.sin(t * 9)) * 0.1, -0.4, 0, 0.1, 0.1); B.spd.names.forEach((n) => (n.visible = true)); wake(B, x - 1.9, -0.2, t, 5); show(b.chad, x - 0.05, 0.6, -0.3, { mood: 'laugh', armL: [120, 10], armR: [85, 0], lean: -6, bob: Math.sin(t * 20) * 6 }, 1.1, false);
    shoot(vis(b), V3(1.6, 1.0, 5.6), V3(1.2, 1.1, 5.2), V3(x + 0.35, 1.05, 0), null, lin(lt, d), { fov: 52 }); blit(); pill('1 WEEK LATER', 540, 250, '#FFFFFF', INK, pop(lt, 0.05), 84, -0.03);
  }); cue(cut(5), 'chug', { dur: 0.9, gain: 0.7 });
  add('F08', cut(6), 'engine coughs black smoke', (lt, d, t, blit) => {
    go(B, b, t); chadBoat(B, 1.55, 0, t, 0.2); smoke(B, -0.75, 1.1, 0.3, t); show(b.chad, 0.62, 0.45, 0.1, { mood: 'shock', armL: [95, 20], armR: [150, 40], look: [-0.9, 0.2], lean: 6 }, 1.1, false);
    shoot(vis(b), V3(-0.1, 1.5, 5.0), V3(-0.15, 1.45, 4.5), V3(-0.12, 1.3, 0), null, K(lt, d), { roll: Math.sin(t * 40) * 0.012 * (1 - lin(lt, d)) }); blit();
  }); cue(W('dies', 6), 'clunk', { gain: 1 });
  // 7 · The fog rolls in.
  add('F09', cut(7), 'fog bank swallows the boat', (lt, d, t, blit) => {
    go(G, g, t); const k = lin(lt, d); G.scene.fog.density = lerp(0.035, 0.12, k); chadBoat(G, 0.45, -0.4, t, 0.3); show(g.chad, 0.1, 0.45, -0.3, { mood: 'worried', sweat: 1, armL: [30, 130], armR: [30, 130], look: [Math.sin(t * 5), 0] }, 1.1, false);
    G.smoke.forEach((s, i) => { s.visible = true; s.material.color.set('#EAF4F7'); s.material.opacity = 0.32; const x = lerp(-9, 1, k) + (i % 9) * 1.1 - 3; s.position.set(x + Math.sin(i) * 0.6, 0.4 + rnd(i) * 1.3, i % 3 === 0 ? 1.1 : -1.6); s.scale.set(3.4, 1.9, 1); });
    shoot(vis(g), V3(-0.3, 1.5, 4.8), V3(0, 1.5, 5.4), V3(0.12, 1.3, 0), null, KI(lt, d), { bloom: 0.02 }); blit();
  }); cue(cut(7) + 0.2, 'honk', { gain: 0.4 });
  // 8 · And Chad? Gone.
  add('F10', cut(8), 'the boat fades into white', (lt, d, t, blit) => {
    go(G, g, t); const z = lerp(-4, -13, KI(lt, d)); G.scene.fog.density = 0.125; chadBoat(G, 0.35, z, t, 0.3); show(g.chad, 0.0, 0.45, z + 0.1, { mood: 'shock', scream: 1, armL: [150, 20 + Math.sin(t * 20) * 20], armR: [150, 20 - Math.sin(t * 20) * 20] }, 1.15, false); g.chad.tint(lt / d > 0.25 ? '#C9DDE4' : '#E2EEF2'); g.chad.mat.opacity = 1 - clamp((lt / d - 0.25) / 0.55); 
    shoot(vis(g), V3(0, 1.25, 1.4), V3(0, 1.3, 0.8), V3(0.02, 1.25, -5), null, lin(lt, d), { aperture: 0 }); blit(); g.chad.mat.opacity = 1; g.chad.tint('#E2EEF2');
  });
  add('F11', W('gone', 8) + 0.02, 'empty fog; one rubber duck drifts through', (lt, d, t, blit) => {
    go(G, g, t); G.scene.fog.density = 0.1; const x = lerp(-0.45, 0.25, lin(lt, d)); G.near.put(0, x, wave(x, 0, t) + 0.0, 0, 0.35, 0, Math.sin(t * 5) * 0.12, 1.7); G.near.done(1); shoot([], V3(0.1, 0.75, 2.3), V3(0, 0.65, 1.9), V3(0, 0.32, 0), null, K(lt, d)); blit();
  }); cue(W('gone', 8) + 0.15, 'squeak', { gain: 0.8 });
  // 9 · The rescue boats race out to sea.
  add('F12', cut(9), 'rescue boat charges past, light flashing', (lt, d, t, blit) => {
    go(B, b, t); const x = lerp(-3.2, 1.4, lin(lt, d)); place(B.res, x, 0.12 + Math.abs(Math.sin(t * 8)) * 0.1, -0.6, 0, -0.35, 0.08); wake(B, x - 2.1, -0.9, t, 6, 0.7); B.res.lamp.material.emissiveIntensity = Math.sin(t * 22) > 0 ? 3 : 0.3; show(b.r1, x + 1.35, 0.72, 0.15, { mood: 'angry', armR: [95, 0], armL: [20, 60], lean: 8 }, 1, false); show(b.r2, x - 1.35, 0.68, -0.5, { mood: 'worried', armL: [40, 100], armR: [120, 60], lean: 6 }, 1, false);
    shoot(vis(b), V3(2.4, 0.9, 5.6), V3(2.2, 1.3, 5.0), V3(x * 0.75 + 0.3, 1.0, 0), null, lin(lt, d), { fov: 54 }); blit(); 
  }); cue(cut(9), 'alarm', { dur: 1.5, gain: 0.8 });
  // 10 · "Wrong way!" yells Penny.
  add('F13', cut(10), 'Penny on the pier points the other way', (lt, d, t, blit) => {
    go(B, b, t); place(B.pier, -0.1, 0, 0.2); const x = lerp(1.0, 4.4, lin(lt, d)); place(B.res, x, 0.1, -4.2, 0, 0.1, 0.08); wake(B, x - 2.1, -4.2, t, 5, 0.6); show(b.penny, 0.05, 0.67, 0.5, { mood: 'angry', talk: 0.6 + 0.4 * Math.sin(t * 18), armL: [98, -4 + Math.sin(t * 16) * 6], armR: [150, 20 + Math.sin(t * 14) * 22], look: [0.8, 0], bob: -Math.abs(Math.sin(t * 13)) * 16 }, 1, false);
    shoot(vis(b), V3(-0.5, 1.7, 3.9), V3(-0.25, 1.8, 3.4), V3(0.03, 1.72, 0.3), null, K(lt, d)); blit(); const k = pop(lt, 0.12), ax = 195 + Math.sin(t * 14) * 16; if (k > 0.01) { ctx.save(); ctx.translate(ax, 420); ctx.scale(-k, k); ctx.fillStyle = '#FFE14A'; ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(-110, -36); ctx.lineTo(20, -36); ctx.lineTo(20, -86); ctx.lineTo(120, 0); ctx.lineTo(20, 86); ctx.lineTo(20, 36); ctx.lineTo(-110, 36); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
  });
  // 11 · Nobody listens.
  add('F14', cut(11), 'the crew laughs her off', (lt, d, t, blit) => {
    go(B, b, t); place(B.res, 0.3, 0.05, -0.8, 0, 0.1, 0.05); wake(B, -1.8, -0.8, t, 5, 0.7); show(b.r1, -0.42, 0.68, 0.0, laugh(t, { armL: [120, 40 + Math.sin(t * 12) * 20], armR: [30, 100] }), 1, false); show(b.r2, 0.52, 0.68, -0.05, { mood: 'smug', armR: [130, 30 + Math.sin(t * 9) * 15], armL: [20, 90], look: [-0.6, 0] }, 1, false);
    shoot(vis(b), V3(0.3, 1.85, 3.9), V3(0.1, 1.85, 3.4), V3(0.05, 1.68, 0), null, K(lt, d)); blit();
  });
  // 12 · So she drives to one tiny beach...
  add('F15', cut(12), 'Penny chugs off alone, tub on deck', (lt, d, t, blit) => {
    go(B, b, t); const x = lerp(0.9, -0.7, lin(lt, d)); B.tug.scale.x = -1; place(B.tug, x, 0.05 + wave(x, 0, t) * 0.7, 0, 0, 0, -0.03 + 0.03 * Math.sin(t * 5)); place(B.tub, x + 0.2, 0.56, -0.35, 0, 0, 0); B.smoke.forEach((s, i) => { const u = (t * 1.4 + i / 26) % 1; s.visible = true; s.material.color.set('#FFFFFF'); s.material.opacity = 1 - u; s.position.set(x + 2 + u * 4, 0.12, (i % 2 ? 1 : -1) * (0.5 + u * 0.6)); s.scale.setScalar(0.35 + u * 0.7); }); show(b.penny, x - 0.55, 0.4, 0.4, { mood: 'smug', armL: [80, 0], armR: [30, 90], look: [-0.8, 0], lean: -4 }, 1.1, false);
    shoot(vis(b), V3(-0.9, 1.2, 5.2), V3(-1.0, 1.4, 4.7), V3(x - 0.15, 1.3, 0), null, lin(lt, d)); blit(); B.tug.scale.x = 1;
  }); cue(cut(12), 'chug', { dur: 0.9, gain: 0.55 });
  add('F16', W('one', 12), 'tiny cove between cliffs, from the water', (lt, d, t, blit) => {
    go(C, c, t); const y = sandY(-0.1, 3.4); place(C.umb, 0.75, y + lerp(0.5, 0, eob(clamp(lt / 0.3))), 3.5, 0, 0, -0.08); show(c.penny, -0.15, y, 3.4, { mood: 'proud', armL: [40, 100], armR: [96, 10], look: [-0.5, 0] }); [[0.55, 2.7, 2.2], [-0.75, 2.9, 0.6], [0.95, 3.9, 1.4], [-1.0, 4.6, 2.6], [0.35, 5.0, 0.3]].forEach(([x, z, a], i) => C.near.put(i, x, sandY(x, z), z, a, 0, 0, 1.1)); C.near.done(5);
    shoot(vis(c), V3(0.7, y + 1.75, -0.6), V3(0.3, y + 1.8, 0.3), V3(-0.02, y + 1.12, 3.4), null, K(lt, d), { fov: 46 }); blit();
  });
  const bathe = (X, p, t, st, x = 0, z = 1.0) => { const y = sandY(x, z) + 0.13; place(X.tub, x, y, z); return show(p, x, y - 0.42, z - 0.02, st, 1, false); };
  // 13 · and WAITS.
  add('F17', cut(13), 'Penny in the tub under the umbrella, lemonade', (lt, d, t, blit) => {
    go(C, c, t); bathe(C, c.penny, t, { mood: 'smug', legs: 'stand', armR: [55, 118], holdR: PROPS.lemon2, armL: [70, 60], look: [0.1, 0], blink: blink(t, 1.2) }); place(C.umb, 0.95, sandY(1, 0.6), 0.5, 0, 0, 0.1); shoot(vis(c), V3(0.3, 1.45, 4.4), V3(0.1, 1.5, 3.7), V3(0.06, 1.32, 0.9), null, K(lt, d)); blit();
  }); cue(W('waits', 13) + 0.15, 'gulp', { gain: 0.5 });
  // 14-15 · sunrise, guess who floats in?
  const float = (X, p, x, z, t, st, sc = 1) => { const y = wave(x, z, t); place(X.ring, x, y + 0.02, z, 0, t * 0.2, 0); show(p, x, y - 0.95 * sc, z, st, sc, false); };
  add('F18', cut(14), 'sunrise over the sea, a tiny shape bobbing', (lt, d, t, blit) => {
    go(D, q, t); float(D, q.chad, lerp(0.1, 0.0, lin(lt, d)), lerp(-13, -11, lin(lt, d)), t, { mood: 'tired', armL: [100, 60], armR: [100, 60] }, 1.15); shoot(vis(q), V3(-0.4, 1.7, -4.8), V3(-0.1, 1.35, -5.6), V3(0.3, 1.5, -14), V3(0.15, 1.2, -14), K(lt, d), { fov: 46 }); blit();
  }); cue(cut(14), 'sparkle', { dur: 0.9, gain: 0.5 });
  add('F19', cut(15), 'Chad in a life ring, duck on his cap', (lt, d, t, blit) => {
    go(D, q, t); const y = wave(0, -7, t); float(D, q.chad, 0, -7, t, { mood: 'tired', armL: [75, 50], armR: [75, 50], look: [0, -0.7 * lin(lt, 0.6)], blink: blink(t, 2) }); D.near.put(0, 0.0, y - 0.95 + 1.8, -6.98, -0.6 + Math.sin(t * 3) * 0.2, 0, Math.sin(t * 4) * 0.08, 1.2); D.near.done(1);
    shoot(vis(q), V3(0.35, 0.9, -4.1), V3(0.15, 0.85, -4.55), V3(0.02, 0.62, -7), null, K(lt, d)); blit();
  }); cue(L(15) + 0.45, 'squeak', { gain: 0.8 });
  // 16 · Face-first... into five thousand DUCKS.
  add('F20', cut(16), 'he staggers ashore and tips forward', (lt, d, t, blit) => {
    go(D, q, t); const f = eio(clamp((lt - 0.12) / (d - 0.12))); D.scatter(t, [[0.2, 0.4, 0.5]]); const p = show(q.chad, 0.1, sandY(0, 0.2) - 0.05, 0.3, { mood: f > 0.3 ? 'shock' : 'dizzy', legs: 'walk', phase: t * 9, armL: [100 + Math.sin(t * 22) * 30, 10], armR: [100 - Math.sin(t * 22) * 30, 10], lean: 0 }); p.group.rotation.z = -f * 0.95;
    shoot(vis(q), V3(0.1, 1.5, 4.6), V3(0.35, 1.2, 4.0), V3(0.1, 1.05, 0.3), V3(0.4, 0.85, 0.3), lin(lt, d)); blit();
  });
  add('F21', W('into', 16), 'REVEAL: the whole cove is ducks, two legs kicking out', (lt, d, t, blit) => {
    go(D, q, t); D.scatter(t, []); D.tub.visible = true; bathe(D, q.penny, t, { mood: 'happy', armR: [55, 118], holdR: PROPS.lemon2, armL: [70, 60], look: [0.8, 0.2] }, -1.35, 0.7); place(D.umb, -2.3, sandY(-2.3, 0.3), 0.2, 0, 0, 0.1); const p = show(q.chad, 0.75, sandY(0.7, 1) + 1.62, 1.0, { mood: 'shock', legs: 'run', phase: t * 16, armL: [20, 20], armR: [20, 20] }, 1.25, false); p.group.rotation.z = Math.PI;
    shoot(vis(q), V3(0.6, 1.9, 4.6), V3(0.0, 3.2, 6.9), V3(0.6, 1.0, 0.8), V3(0, 0.75, 0.2), KI(lt, d), { fov: 52, aperture: 0 }); blit();
  }); cue(W('into', 16), 'thud', { gain: 0.9 }); [0.12, 0.3, 0.5, 0.72].forEach((x) => cue(W('into', 16) + x, 'squeak', { gain: 0.7 }));
  add('F22', W('ducks', 16), 'he bursts out screaming, ducks flying', (lt, d, t, blit) => {
    go(D, q, t); D.scatter(t, [[0, 1.0, 0.34]], 700); const y0 = sandY(0, 1), u = eob(clamp(lt / 0.2)); show(q.chad, 0, y0 - 1.0 + 0.45 * u, 1.0, { mood: 'shock', scream: 1, armL: [150, 30], armR: [150, 30], bob: Math.sin(t * 45) * 4 }, 1, false); let k = 700; for (let i = 0; i < 70; i++) { const a = lt + 0.06, an = rnd(i) * 6.283, v = 1 + rnd(i * 3) * 1.6, x = Math.cos(an) * v * a, y = y0 + 0.2 + (2.2 + rnd(i * 7) * 2) * a - 4 * a * a, z = 1.0 + Math.sin(an) * v * a * 0.9; if (y < y0 || (Math.abs(x) < 0.62 && z > 0.85)) continue; D.near.put(k++, x, y, z, i + t * 6, t * 7 + i, 0, 1.05); } D.near.put(k++, 0.02, y0 + 0.77 + 0.45 * u, 1.02, -0.8, 0, 0.1, 1.15); D.near.done(k);
    shoot(vis(q), V3(0.15, 1.65, 3.9), V3(0.05, 1.5, 3.4), V3(0, 1.05, 1), null, K(lt, d)); blit();
  }); cue(W('ducks', 16) + 0.05, 'shriek', { dur: 0.8, gain: 0.35 });
  // 17 · See, they weren't a prank.
  add('F23', cut(17), 'Penny in the tub, finger wag, ducks all round', (lt, d, t, blit) => {
    go(D, q, t); D.scatter(t, [[0, 1.0, 1.0]]); D.tub.visible = true; bathe(D, q.penny, t, { mood: 'smug', armR: [60, 105 + Math.sin(t * 14) * 14], armL: [40, 105], holdL: PROPS.duckA, look: [0.1, 0], blink: blink(t) }); D.tub.ducks(0);
    shoot(vis(q), V3(-0.4, 1.7, 4.3), V3(-0.15, 1.6, 3.6), V3(0.02, 1.28, 0.9), null, K(lt, d)); blit();
  });
  // 18-19 · They were a MAP.
  const RIV = [[[250, 1600], [60, 1050], [330, 480], [760, 800]], [[250, 1600], [420, 1350], [380, 1020], [760, 800]], [[250, 1600], [900, 1760], [980, 1180], [760, 800]]];
  const bz = (p, u) => { const v = 1 - u, f = (i) => v * v * v * p[0][i] + 3 * v * v * u * p[1][i] + 3 * v * u * u * p[2][i] + u * u * u * p[3][i]; return [f(0), f(1)]; };
  const land = () => { ctx.beginPath(); ctx.moveTo(-40, -40); ctx.lineTo(1120, -40); ctx.lineTo(1120, 1180); ctx.bezierCurveTo(1010, 1190, 1000, 1010, 960, 940); ctx.bezierCurveTo(930, 880, 860, 850, 800, 860); ctx.bezierCurveTo(690, 850, 660, 760, 740, 700); ctx.bezierCurveTo(840, 640, 800, 420, 660, 330); ctx.bezierCurveTo(500, 240, 330, 300, 230, 410); ctx.bezierCurveTo(130, 520, 130, 700, -40, 760); ctx.closePath(); };
  const map = (t, k, lt) => {
    const gr = ctx.createLinearGradient(0, 300, 0, 1920); gr.addColorStop(0, '#2CC6E6'); gr.addColorStop(1, '#0E86CE'); ctx.fillStyle = gr; ctx.fillRect(-60, -60, 1200, 2040); ctx.strokeStyle = 'rgba(255,255,255,.3)'; ctx.lineWidth = 7; ctx.lineCap = 'round'; for (let i = 0; i < 46; i++) { const x = rnd(i) * 1080 + Math.sin(t * 1.5 + i) * 12, y = 420 + rnd(i * 3) * 1500; ctx.beginPath(); ctx.moveTo(x - 34, y); ctx.quadraticCurveTo(x - 17, y - 16, x, y); ctx.quadraticCurveTo(x + 17, y + 16, x + 34, y); ctx.stroke(); }
    ctx.save(); ctx.lineJoin = 'round'; land(); ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 92; ctx.stroke(); ctx.strokeStyle = '#FFE0A0'; ctx.lineWidth = 56; ctx.stroke(); ctx.fillStyle = '#6CCB50'; ctx.fill(); ctx.strokeStyle = '#3E9A3A'; ctx.lineWidth = 8; ctx.stroke(); ctx.clip(); for (let i = 0; i < 60; i++) { const x = rnd(i * 5) * 1080, y = rnd(i * 7) * 1150; ctx.fillStyle = i % 2 ? '#3F9A44' : '#55B548'; ctx.beginPath(); ctx.arc(x, y, 20 + rnd(i) * 16, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.beginPath(); ctx.arc(x - 7, y - 8, 8, 0, 7); ctx.fill(); } ctx.restore();
    RIV.forEach((p, j) => { ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = 15; ctx.setLineDash([36, 30]); ctx.lineDashOffset = -t * 160; ctx.beginPath(); for (let i = 0; i <= 40 * k; i++) { const [x, y] = bz(p, i / 40 * 0.94); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); ctx.setLineDash([]); });
    const items = []; RIV.forEach((p, j) => { for (let i = 0; i < 8; i++) { const u = ((i / 8 + t * 0.26 + j * 0.05) % 1); if (u > k) continue; const [x, y] = bz(p, u * 0.96); items.push([y, x + Math.sin(i * 9 + j) * 20, i + j * 7]); } }); items.sort((a, b) => a[0] - b[0]).forEach(([y, x, i]) => { ctx.save(); ctx.translate(x, y + Math.sin(t * 7 + i) * 6); ctx.rotate(Math.sin(t * 5 + i) * 0.12); duck2(ctx, 0.62); ctx.restore(); });
    const m = pop(lt, 0.35), pu = 1 + 0.07 * Math.sin(t * 9); if (m > 0.01) { ctx.save(); ctx.translate(762, 792); ctx.scale(m * pu, m * pu); [[INK, 52], ['#FF2D3C', 30]].forEach(([c0, w]) => { ctx.strokeStyle = c0; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(-54, -54); ctx.lineTo(54, 54); ctx.moveTo(54, -54); ctx.lineTo(-54, 54); ctx.stroke(); }); ctx.restore(); pill('THIS BEACH', 700, 625, '#FF2D3C', '#FFFFFF', m, 62, -0.03); }
    pill('DUMPED HERE', 330, 1660, '#FFFFFF', INK, pop(lt, 0.02), 54, 0.02);
  };
  const mapShot = (id, at, note, k0, k1, z0, z1, extra) => add(id, at, note, (lt, d, t) => { const z = lerp(z0, z1, KI(lt, d)); ctx.save(); ctx.translate(540, 960); ctx.scale(z, z); ctx.translate(lerp(-540, -640, clamp((z - 1) / 0.6)), lerp(-960, -900, clamp((z - 1) / 0.6))); map(t, lerp(k0, k1, eo(lin(lt, d * 0.8))), k0 > 0.5 ? 9 : lt); ctx.restore(); if (extra) extra(lt, d, t); });
  mapShot('F24', cut(18), 'the bay from above: duck trails draw themselves to one X', 0, 1, 1.0, 1.08); cue(W('map', 18), 'ding', { gain: 0.7 }); cue(cut(18), 'slide', { dur: 0.9, gain: 0.4 });
  mapShot('F25', cut(19), 'push in: everything flows to the X', 1, 1, 1.12, 1.55);
  add('F26', W('the', 19), 'sea level: a river of ducks riding the current', (lt, d, t, blit) => {
    go(B, b, t); let k = 0; for (let i = 0; i < 700; i++) { const u = (rnd(i * 1.9) + t * 0.05) % 1, z = 4.2 - u * 24, x = Math.sin(z * 0.34 + 0.7) * 1.7 * (1 + u) + (rnd(i * 7) - 0.5) * (1.5 + u * 1.2); (z > -7 ? B.near : B.far).put(z > -7 ? k++ : (B.kk = (B.kk || 0) + 1) - 1, x, wave(x, z, t) - 0.03, z, 1.6 + Math.cos(z * 0.34 + 0.7) * 0.5 + Math.sin(t + i) * 0.15, 0, Math.sin(t * 4 + i) * 0.13, 1.1); } B.near.done(k); B.far.done(B.kk || 0); B.kk = 0;
    shoot([], V3(0.6, 1.5, 6.4), V3(0.2, 1.9, 4.6), V3(0.1, 0.1, -1.5), null, lin(lt, d), { fov: 54, aperture: 0 }); blit();
  }); cue(W('drops', 19), 'plop', { gain: 0.8 });
  // 20 · on this ONE beach.
  add('F27', cut(20), 'high wide of the cove full of ducks and lost things', (lt, d, t, blit) => {
    go(C, c, t); C.scatter(t, [[-3.1, -0.7, 1.0], [3.3, -0.9, 0.9], [2.1, 0.6, 0.35]], 880); C.hats.visible = true; shoot([], V3(1.6, 6.8, 9.2), V3(0.2, 4.6, 7.2), V3(0, 0, -1.2), null, K(lt, d), { fov: 54, aperture: 0 }); blit(); const k = pop(lt, 0.3), p = V3(0, 0.6, 0.6).project(cam); if (k > 0) { ctx.save(); ctx.translate((p.x * 0.5 + 0.5) * 1080, (0.5 - p.y * 0.5) * 1920 + Math.sin(t * 12) * 16 - 60); ctx.scale(k, k); ctx.fillStyle = '#FF2D3C'; ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(-34, -190); ctx.lineTo(34, -190); ctx.lineTo(34, -80); ctx.lineTo(88, -80); ctx.lineTo(0, 20); ctx.lineTo(-88, -80); ctx.lineTo(-34, -80); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
  });
  // 21-23 · Hats. Boats. Chads.
  add('F28', cut(21), 'close: lost hats among ducks', (lt, d, t, blit) => { go(C, c, t); C.scatter(t, [[0, 1.6, 1.35]], 600); C.hats.visible = true; shoot([], V3(0.6, 1.75, 4.3), V3(0.3, 1.45, 3.7), V3(0.05, 0.42, 1.45), null, K(lt, d)); blit(); }); cue(L(21), 'pop', { gain: 0.8 });
  add('F29', cut(22), 'close: two washed-up boats', (lt, d, t, blit) => { go(C, c, t); C.scatter(t, [[-3.1, -0.7, 1.1]], 700); shoot([], V3(-1.3, 1.9, 3.4), V3(-1.7, 1.5, 2.7), V3(-2.9, 0.5, -0.7), null, K(lt, d)); blit(); }); cue(L(22), 'pop', { gain: 0.8 });
  add('F30', cut(23), 'Chad, buried to the waist, dead eyes, duck on cap', (lt, d, t, blit) => {
    go(C, c, t); C.scatter(t, [[0, 1.0, 0.3]], 760); const y = sandY(0, 1); show(c.chad, 0, y - 0.72, 1.0, { mood: 'tired', armL: [12, 10], armR: [12, 10], look: [0, 0], blink: lt > 0.35 && lt < 0.47 ? 1 : 0 }, 1, false); C.near.put(760, 0.02, y + 1.05, 1.02, -0.8, 0, 0.1, 1.15); C.near.done(761); shoot(vis(c), V3(0.1, 1.3, 3.6), V3(0.05, 1.25, 3.0), V3(0, 0.88, 1), null, K(lt, d)); blit();
  }); cue(L(23) + 0.05, 'squeak', { gain: 0.9 });
  // 24 · "Bath time," says Penny.
  add('F31', cut(24), 'Chad in the tub, Penny plops another duck on him', (lt, d, t, blit) => {
    go(C, c, t); C.scatter(t, [[0.1, 1.0, 1.35]], 700); const y = sandY(0.4, 1) + 0.13; place(C.tub, 0.4, y, 1.0); C.tub.ducks(46); show(c.chad, 0.5, y - 0.5, 0.98, { mood: 'sad', tears: 1, armL: [30, 130], armR: [30, 130], look: [-0.7, -0.3] }, 1, false); const a = eob(clamp((lt - 0.05) / 0.3)); show(c.penny, -0.62, sandY(-0.62, 0.6), 0.6, { mood: 'happy', talk: lt < 0.55 ? 0.5 + 0.4 * Math.sin(t * 18) : 0, armR: [lerp(60, 128, a), 10], holdR: lt < 0.42 ? PROPS.duckA : null, armL: [30, 80], look: [0.8, 0] }); if (lt >= 0.42) { C.near.put(700, 0.5, y + 1.28 + (lt < 0.5 ? -0.05 : 0), 1.0, -0.7, 0, 0.08, 1.2); C.near.done(701); }
    shoot(vis(c), V3(0.0, 1.65, 5.3), V3(0.0, 1.6, 4.7), V3(0.04, 1.2, 0.9), null, K(lt, d), { fov: 54 }); blit();
  }); cue(cut(24) + 0.42, 'squeak', { gain: 1 });
  // 25 · Subscribe... or get lost with Chad.
  add('F32', cut(25), 'beach clean again: Penny with a net, tub heaped; SUBSCRIBE', (lt, d, t, blit) => {
    go(C, c, t); place(C.tub, 0.7, sandY(0.7, 0.2) + 0.13, 0.1); C.tub.ducks(60); show(c.penny, -0.1, sandY(-0.1, 1.0), 1.0, { mood: 'happy', armL: [35, 95], holdL: PROPS.net, armR: [80, 10 + Math.sin(t * 12) * 10], bob: Math.sin(t * 9) * 5 }); shoot(vis(c), V3(0.0, 1.6, 5.4), V3(0.0, 1.6, 4.9), V3(-0.02, 1.42, 0.9), null, K(lt, d), { fov: 52 }); blit(); pill('ALL 5,000 DUCKS PICKED UP', 540, 1530, '#FFFFFF', INK, pop(lt, 0.2), 50); pill('SUBSCRIBE', 540, 260, '#FF2D3C', '#FFFFFF', pop(lt, 0.02) * (1 + 0.04 * Math.sin(t * 14)), 104, -0.03);
  }); cue(cut(25) + 0.05, 'pop', { gain: 0.8 });
  add('F33', W('get', 25), 'Chad drifts back out to sea in the bathtub', (lt, d, t, blit) => {
    go(B, b, t); const z = lerp(-0.5, -4.5, lin(lt, d)), y = wave(0, z, t); B.tub.ducks(0); place(B.tub, 0, y - 0.1, z, Math.sin(t * 3) * 0.06, lt * 0.2, Math.sin(t * 2.4) * 0.08); show(b.chad, 0, y - 0.4, z, { mood: 'shock', scream: 1, armL: [150, 20 + Math.sin(t * 18) * 25], armR: [150, 20 - Math.sin(t * 18) * 25] }, 1, false); shoot(vis(b), V3(0.3, 1.5, 4.2), V3(0.1, 1.6, 3.4), V3(0, 0.95, -1.5), null, lin(lt, d)); blit();
  });
  // 26 · So... what did YOU lose that's on that beach?
  add('F34', cut(26), 'Penny digs in the sand pile, looks up at you', (lt, d, t, blit) => {
    go(C, c, t); C.hats.visible = true; show(c.penny, 0, sandY(0, 0.4), 0.4, { mood: 'sly', armL: [40, 105], armR: [60, 60], look: [0, 0], blink: blink(t, 1) }); shoot(vis(c), V3(-0.5, 1.7, 4.2), V3(-0.3, 1.6, 3.7), V3(0, 1.18, 0.4), null, K(lt, d)); blit();
  });
  add('F35', W('you', 26), 'she holds up one pink sock at the camera', (lt, d, t, blit) => {
    go(C, c, t); show(c.penny, -0.12, sandY(0, 0.8), 0.8, { mood: 'happy', armR: [lerp(40, 122, eob(clamp(lt / 0.2))), 20 + Math.sin(t * 9) * 8], holdR: PROPS.sock, armL: [70, 60], look: [0.2, 0] }); shoot(vis(c), V3(0.2, 1.6, 4.0), V3(0.14, 1.55, 3.4), V3(0.14, 1.32, 0.8), null, K(lt, d)); blit(); q2(890, 330, pop(lt, 0.35), '?', '#FFE14A', 200);
  }); cue(W('you', 26), 'pop', { gain: 0.7 });
  return { shots: S, cues: CUES };

}
