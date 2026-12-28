// HE SANK HIS BRAND-NEW BOAT ON PURPOSE - sets: H gold harbour before the storm, N storm night, D morning after, R sea floor
import { ctx, clamp, lerp, eo, eio, eob } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import { Toon, PROPS, INK } from './core/toon.js';
import { wave, V3, rnd } from './duckset.js';
import { harbor, reef, rock, outboard, DOCK } from './harborset.js';
const mix = (a, b, k) => a.clone().lerp(b, k), blink = (t, off = 0) => (((t + off) % 3.3) < 0.12 ? 1 : 0);
const hold = (f) => (g, x, y) => { g.save(); g.translate(x, y); g.strokeStyle = INK; g.lineWidth = 7; g.lineJoin = g.lineCap = 'round'; f(g); g.restore(); };
const stone = (g, x, y, r, i) => { g.fillStyle = ['#A3A8B6', '#8F95A6', '#B4B9C6'][i % 3]; g.beginPath(); for (let k = 0; k < 9; k++) { const a = k / 9 * 6.283, q = r * (0.88 + 0.16 * rnd(k + i * 9)); g[k ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q * 0.82); } g.closePath(); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(x - r * 0.3, y - r * 0.32, r * 0.28, r * 0.13, -0.4, 0, 7); g.fill(); };
Object.assign(PROPS, {
  rocks3: hold((g) => { [[-52, -30, 56], [54, -34, 60], [0, -112, 62]].forEach(([x, y, r], i) => stone(g, x, y, r, i)); }), rock1: hold((g) => stone(g, 0, -44, 64, 1)),
  hat: hold((g) => { g.fillStyle = '#F7D774'; g.beginPath(); g.ellipse(0, -20, 92, 20, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.roundRect(-46, -84, 92, 62, 12); g.fill(); g.stroke(); g.fillStyle = '#E8243C'; g.fillRect(-46, -46, 92, 18); }),
  fish: hold((g) => { g.rotate(-0.35); g.fillStyle = '#FF8A1E'; g.beginPath(); g.moveTo(-60, -40); g.lineTo(-112, -86); g.lineTo(-108, 6); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.ellipse(6, -40, 78, 46, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#FFFFFF'; g.beginPath(); g.ellipse(0, -40, 13, 42, 0, 0, 7); g.fill(); g.beginPath(); g.arc(46, -52, 15, 0, 7); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(49, -52, 6, 0, 7); g.fill(); g.beginPath(); g.arc(72, -26, 9, 1.8, 4.4); g.stroke(); }),
  cloth: hold((g) => { g.fillStyle = '#7FE3F0'; g.beginPath(); g.moveTo(-50, -20); g.quadraticCurveTo(0, -46, 50, -18); g.lineTo(42, 40); g.quadraticCurveTo(0, 20, -44, 44); g.closePath(); g.fill(); g.stroke(); }),
});
const LOOK = {
  manny: { body: '#FFC21A', pattern: 'stripes', patCol: '#FFFFFF', hat: 'boater', hatCol: '#F7D774', band: '#E8243C', neck: 'scarf', neckCol: '#14B8C9', extra: ['mustache'] },
  rick: { body: '#FF5FA2', pattern: 'plain', hat: 'quiff', hatCol: '#8A4B1F', neck: 'scarf', neckCol: '#FFFFFF', extra: [] },
};
LOOK.bald = { ...LOOK.manny, hat: 'bob0' };
export function buildShots(E) {
  const S = [], CUES = []; let pending = null, scene = null;
  const flush = () => { if (pending) { E.render(scene, cam, pending); pending = null; } };
  const add = (id, at, note, fn) => S.push({ id, at, note, draw(lt, d, t, blit) { pending = null; fn(lt, d, t, () => { flush(); blit(); }); flush(); } });
  const cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06), W = (w, l) => Wd(w, l) - 0.05;
  const cam = camera(50), H = harbor(E), N = harbor(E, { mode: 'storm' }), D = harbor(E, { mode: 'dawn' }), R = reef(E);
  const shoot = (ps, from, to, a1, a2, k, o = {}) => { const f = o.fov || 50; if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); } cam.position.copy(to ? mix(from, to, k) : from); const tg = a2 ? mix(a1, a2, k) : a1; cam.up.set(0, 1, 0); cam.lookAt(tg); if (o.roll) cam.rotateZ(o.roll); ps.forEach((p) => p.face(cam)); pending = { exposure: 1.2, sat: 1.18, warm: 0.02, bloom: 0.05, aperture: 0.0004, maxblur: 0.004, ...o, focus: o.focus ?? cam.position.distanceTo(tg) }; };
  const mk = (X, tint) => { const o = {}; ['manny', 'rick', 'bald'].forEach((k) => { o[k] = new Toon({ ...LOOK[k], extra: [...LOOK[k].extra] }, { height: 1.75, res: 2 }); if (tint) o[k].tint(tint); X.scene.add(o[k].group); }); return o; };
  const mot = outboard(1.25); H.scene.add(mot); { const r0 = H.reset; H.reset = (t) => { r0(t); mot.visible = false; }; }
  const h = mk(H), n = mk(N, '#AEB8EE'), q = mk(D), r = mk(R, '#D8F6FF');
  const go = (X, ps, t) => { scene = X.scene; X.reset(t); Object.values(ps).forEach((p) => { p.group.visible = false; p.group.scale.setScalar(1); p.blob.visible = true; p.group.rotation.set(0, 0, 0); }); };
  const show = (p, x, y, z, st, sc = 1, blob = true, rz = 0) => { p.group.visible = true; p.group.scale.setScalar(sc); p.at(x, y, z); p.blob.visible = blob; p.set(st); p.group.rotation.z = rz; return p; };
  const vis = (o) => Object.values(o).filter((p) => p.group.visible);
  const put = (o, x, y, z, rx = 0, ry = 0, rz = 0) => { o.visible = true; o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; };
  const K = (lt, d) => eo(clamp(lt / d)), KI = (lt, d) => eio(clamp(lt / d)), lin = (lt, d) => clamp(lt / d), pop = (lt, dd = 0) => eob(clamp((lt - dd) / 0.18));
  const pill = (text, x, y, bg = '#FFE14A', fg = INK, sc = 1, size = 64, rot = 0) => { if (sc <= 0.01) return; ctx.save(); ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(text).width + size * 1.1; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 6, -size * 0.72, w, size * 1.5, size * 0.75); ctx.fill(); ctx.fillStyle = bg; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(-w / 2, -size * 0.8, w, size * 1.5, size * 0.75); ctx.fill(); ctx.stroke(); ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, -size * 0.05); ctx.restore(); };
  const laugh = (t, o = {}) => ({ mood: 'laugh', bob: Math.sin(t * 22) * 9, lean: Math.sin(t * 7) * 5, armL: [35, 70], armR: [120 + Math.sin(t * 9) * 10, 25], ...o });
  // the skiff floating (sink 0) .. rim under water (1) .. gone (2)
  const skiffAt = (X, t, x, z, { ry = 0.3, sink = 0, rx = 0, rz = 0, rocks = 0, bow = true, pitch = 0 } = {}) => { const b = X.boat; put(b, x, wave(x, z, t) * (sink > 0.2 ? 0.5 : 1) - 0.03 - sink * 0.62, z, rx + Math.sin(t * 1.9) * 0.02, 0, rz + Math.sin(t * 2.3) * 0.025); b.ry(ry, pitch); b.rocks(rocks); b.bow.visible = bow; return b.position.y; };
  // water arcs pouring over the rim into the boat (boat along +z), splashes at (x, z)
  const pourIn = (X, t, x, z, w, L0, y0, k0 = 0, n = 170) => { let k = k0; for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1, u = (t * 1.7 + rnd(i * 3)) % 1, zz = z + (rnd(i * 7) - 0.5) * L0; X.dr.put(k++, x + s * (w + 0.12 - u * 0.62), y0 + 0.18 * Math.sin(u * 3.1) - u * u * 0.35 + rnd(i * 5) * 0.08, zz, 0.7 + rnd(i) * 1.1, 1); } return k; };
  const splash = (X, t0, x, z, k0 = 0, n = 90, v = 1, y0 = 0.05) => { let k = k0; if (t0 > 0) for (let i = 0; i < n; i++) { const a = rnd(i * 1.3) * 6.283, s = (0.5 + rnd(i * 3) * 1.1) * v, y = y0 + (2 + rnd(i * 7) * 2.6) * v * t0 - 5 * t0 * t0; if (y < 0) continue; X.dr.put(k++, x + Math.cos(a) * s * t0, y, z + Math.sin(a) * s * t0, 1 + rnd(i) * 1.3); } return k; };
  const foam = (X, t, x, z, rad, n = 16, i0 = 0, sc = 0.5) => { for (let i = 0; i < n; i++) { const s = X.foams[i0 + i]; if (!s) return; const a = i / n * 6.283, w = 1 + 0.08 * Math.sin(t * 5 + i * 2), fx = x + Math.cos(a) * rad[0] * w, fz = z + Math.sin(a) * rad[1] * w; s.visible = true; s.position.set(fx, wave(fx, fz, t) + 0.03, fz); s.rotation.z = i * 2 + t * 0.3; s.scale.setScalar(sc * (0.8 + 0.6 * rnd(i))); } };

  // 0 · He's sinking his own BRAND-NEW boat...
  const front = (lt, d, t) => {
    H.Y.position.x = 2.2; const sk = lerp(0.52, 0.72, lin(lt, d)); skiffAt(H, t, 0.12, 0.1, { ry: -0.95, sink: sk, rx: 0.12, pitch: 0.24, rocks: 18 }); H.boat.pour(t, 1, 1); const m = H.boat.pt(-0.62, 0.3, 0);
    show(h.manny, m.x, m.y, m.z, { mood: 'happy', armL: [142, 26], armR: [142, 26], lean: Math.sin(t * 9) * 3 }, 1.2, false); put(H.boulder, m.x + 0.02, m.y + 2.4 + Math.sin(t * 14) * 0.02, m.z + 0.1, 0.3, 0.6, Math.sin(t * 9) * 0.06); H.boulder.scale.set(1.5, 1.05, 1.1);
    let k = 0; foam(H, t, 0.05, 0.12, [1.2, 1.12], 34, 0, 0.4); for (let j = 0; j < 4; j++) k = splash(H, (t * 1.3 + j * 0.25 + 0.1) % 1 * 0.75, [-1.1, 1.0, -0.6, 0.2][j], [0.2, 0.2, 1.0, 1.3][j], k, 60, 0.75); H.dr.done(k); return m;
  };
  add('F00', 0, 'FRAME 0: Manny grins in his red gift-bowed boat as it goes under, boulder overhead; Rick screams on the dock', (lt, d, t, blit) => {
    go(H, h, t); front(lt, d, t); show(h.rick, 0.86, DOCK, -1.75, { mood: 'shock', scream: 1, armL: [150, 30 + Math.sin(t * 20) * 20], armR: [150, 30 - Math.sin(t * 20) * 20], bob: Math.sin(t * 40) * 4 }, 1.3);
    shoot(vis(h), V3(0.3, 2.6, 5.1), V3(0.25, 2.45, 4.6), V3(0.1, 1.42, 0), null, lin(lt, d), { fov: 48 }); blit();
  });
  add('F01', W('brand', 0), 'the gold bow and NEW tag go glug', (lt, d, t, blit) => {
    go(H, h, t); skiffAt(H, t, 0, 0, { ry: -0.75, sink: lerp(0.25, 0.6, KI(lt, d)), rx: 0.05, pitch: 0.12, rocks: 16 }); H.boat.pour(t, 0.6, 1); foam(H, t, 0, 0, [1.4, 1.15], 34, 0, 0.42); const k = splash(H, (t * 1.6) % 1 * 0.6, 0.2, 1.1, 0, 80, 0.7); H.dr.done(k);
    shoot([], V3(1.5, 1.6, 3.6), V3(1.2, 1.25, 2.9), V3(0.55, 0.45, 0.4), V3(0.7, 0.3, 0.5), K(lt, d), { fov: 46 }); blit();
  }); cue(W('brand', 0) + 0.1, 'sparkle', { dur: 0.8, gain: 0.5 }); cue(0.05, 'gasp', { dur: 0.6, gain: 0.5 });
  // 1 · on PURPOSE.
  add('F02', cut(1), 'Manny close, waist deep, delighted', (lt, d, t, blit) => {
    go(H, h, t); skiffAt(H, t, 0.1, 0, { ry: -0.95, sink: 0.95, pitch: 0.15, rocks: 16 }); foam(H, t, 0, 0, [1.3, 1.0], 30, 0, 0.4); show(h.manny, 0, -0.45, 0.1, { mood: 'smug', armL: [48, 105], armR: [48, 105], bob: Math.sin(t * 9) * 5, look: [0, 0] }, 1.12, false);
    shoot(vis(h), V3(0.35, 1.55, 3.6), V3(0.15, 1.45, 2.8), V3(0, 1.0, 0), null, K(lt, d)); blit();
  }); cue(W('purpose', 1), 'plop', { gain: 0.7 });
  // 2 · Manny saved THREE years for her.
  add('F03', cut(2), 'before: Manny polishes the shining new boat', (lt, d, t, blit) => {
    go(H, h, t); H.ropes.visible = false; H.Y.visible = false; const y = skiffAt(H, t, 0.62, 0.35, { ry: -0.5 }); H.boat.motor.visible = true; show(h.manny, -0.75, DOCK - 0.05, -1.55, { mood: 'happy', armR: [70 + Math.sin(t * 16) * 12, 20], holdR: PROPS.cloth, armL: [30, 100], lean: 5 }, 1.15);
    shoot(vis(h), V3(-0.7, 2.0, 4.9), V3(-0.3, 1.8, 4.3), V3(0.05, 1.15, 0), null, K(lt, d)); blit(); pill('3 YEARS OF SAVINGS', 540, 250, '#FFFFFF', INK, pop(lt, 0.1), 74, -0.03);
    for (let i = 0; i < 5; i++) { const k = Math.max(0, Math.sin(t * 6 + i * 1.7)), x = [380, 640, 860, 560, 950][i], yy = [1150, 1080, 1190, 1240, 1050][i]; ctx.save(); ctx.translate(x, yy); ctx.scale(k, k); ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); for (let j = 0; j < 8; j++) { const a = j / 8 * 6.283, q0 = j % 2 ? 9 : 44; ctx.lineTo(Math.cos(a) * q0, Math.sin(a) * q0); } ctx.closePath(); ctx.fill(); ctx.restore(); }
  }); cue(cut(2) + 0.1, 'squeak', { gain: 0.5 });
  add('F04', W('years', 2) + 0.12, 'he hugs the bow', (lt, d, t, blit) => {
    go(H, h, t); H.ropes.visible = false; H.Y.visible = false; skiffAt(H, t, 0.35, -0.2, { ry: -Math.PI / 2 + 0.25 }); const m = H.boat.pt(0.45, 0.17, 0); show(h.manny, m.x, m.y, m.z, { mood: 'happy', armL: [62, 28], armR: [62, 28], lean: Math.sin(t * 5) * 4 }, 0.95, false); 
    shoot(vis(h), V3(0.3, 1.75, 4.3), V3(0.3, 1.6, 3.6), V3(0.25, 1.05, 0), null, K(lt, d)); blit(); for (let i = 0; i < 4; i++) { const u = (lt * 1.2 + i / 4) % 1, x = 330 + i * 150 + Math.sin(u * 6 + i) * 30, y = 620 - u * 380, k = 0.6 + 0.5 * Math.sin(u * 3.1); ctx.save(); ctx.translate(x, y); ctx.scale(k * 1.6, k * 1.6); ctx.fillStyle = '#FF3D6E'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, 30); ctx.bezierCurveTo(-60, -10, -34, -52, 0, -22); ctx.bezierCurveTo(34, -52, 60, -10, 0, 30); ctx.fill(); ctx.stroke(); ctx.restore(); }
  });
  // 3 · And now? He's filling her with ROCKS.
  add('F05', cut(3), 'Manny on the dock hurls a rock down into the boat', (lt, d, t, blit) => {
    go(H, h, t); skiffAt(H, t, 0.35, 0.15, { ry: -0.6, sink: 0.12, rocks: 6 }); put(H.pile, -1.35, DOCK, -1.9); put(mot, 0.42, DOCK + 0.55, -1.85, 0, -0.6, 0.12); const u = clamp((lt - 0.15) / 0.5); show(h.manny, -0.45, DOCK, -1.75, { mood: 'happy', armL: u > 0 ? [60, 0] : [150, 20], armR: u > 0 ? [60, 0] : [150, 20], lean: u > 0 ? 8 : -6 }, 1.15);
    put(H.boulder, lerp(-0.45, 0.45, eo(u)), lerp(3.0, 0.45, u * u) + Math.sin(u * 3.1) * 0.5, lerp(-1.5, 0.15, u), t * 3, t * 2, 0); H.boulder.scale.setScalar(0.85); shoot(vis(h), V3(0.7, 2.7, 5.2), V3(0.5, 2.5, 4.7), V3(0.0, 1.2, -0.6), null, K(lt, d), { fov: 52 }); blit();
  }); cue(cut(3) + 0.65, 'thud', { gain: 0.8 });
  add('F06', W('filling', 3) + 0.1, 'from above: rocks crash into the hull, water jumps', (lt, d, t, blit) => {
    go(H, h, t); const n = 8 + Math.floor(lin(lt, d) * 9); skiffAt(H, t, 0, 0, { ry: -Math.PI / 2 + 0.3, sink: lerp(0.15, 0.42, lin(lt, d)), rocks: n }); H.boat.pour(t, lt / d > 0.5 ? 1 : 0, lt / d > 0.5 ? 1 : 0); foam(H, t, 0, 0, [1.1, 1.8], 30, 0, 0.35); let k = 0; [0, 0.22, 0.44, 0.66].forEach((q0, i) => { const a = lt - q0; if (a > 0 && a < 0.7) k = splash(H, a, [0.2, -0.2, 0.1, 0][i], [0.4, -0.4, 0, 0.7][i], k, 60, 0.7, 0.4); }); H.dr.done(k); const u = (lt / 0.22) % 1; put(H.boulder, 0.1, lerp(2.6, 0.5, u * u), 0.1, t * 5, t * 3); H.boulder.scale.setScalar(0.65);
    shoot([], V3(1.0, 3.9, 2.9), V3(0.5, 3.5, 2.5), V3(0, 0.3, 0.05), null, K(lt, d), { fov: 48 }); blit();
  }); [0, 0.22, 0.44, 0.66].forEach((x) => cue(W('filling', 3) + 0.12 + x, 'thud', { gain: 0.6 }));
  // 4 · Next door, Rick is HOWLING.
  add('F07', cut(4), 'Rick howls on his yacht deck', (lt, d, t, blit) => {
    go(H, h, t); show(h.rick, 0.35, 0.68, -4.0, laugh(t, { armL: [40, 95] }), 1.2, false); H.Y.position.set(-0.9, H.Y.position.y, -4.5); shoot(vis(h), V3(-0.5, 1.5, 0.3), V3(-0.1, 1.7, -0.3), V3(0.3, 1.75, -4), null, K(lt, d)); blit();
  });
  add('F08', W('howling', 4), 'tears, slapping his knee', (lt, d, t, blit) => {
    go(H, h, t); show(h.rick, 0.35, 0.68, -4.0, laugh(t, { tears: 1, armL: [150, 60], armR: [30, 130], lean: Math.sin(t * 12) * 3 }), 1.2, false); H.Y.position.set(-0.9, H.Y.position.y, -4.5); shoot(vis(h), V3(0.6, 2.1, -1.2), V3(0.45, 2.15, -1.6), V3(0.35, 2.05, -4), null, K(lt, d), { roll: Math.sin(t * 18) * 0.01 }); blit();
  });
  // 5 · There's a hurricane coming... (weather map)
  const spiral = (x, y, r0, t) => { ctx.save(); ctx.translate(x, y); ctx.rotate(-t * 2.2); for (let a = 0; a < 5; a++) { ctx.save(); ctx.rotate(a * 1.2566); [[INK, 1.0], ['#E8243C', 0.8], ['#FFFFFF', 0.3]].forEach(([c0, w]) => { ctx.strokeStyle = c0; ctx.lineCap = 'round'; ctx.lineWidth = r0 * 0.3 * w; ctx.beginPath(); for (let i = 0; i <= 20; i++) { const u = i / 20, an = u * 2.4, q0 = r0 * (0.28 + u * 0.75); ctx.lineTo(Math.cos(an) * q0, Math.sin(an) * q0); } ctx.stroke(); }); ctx.restore(); } ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, 0, r0 * 0.34, 0, 7); ctx.fill(); ctx.fillStyle = '#FFE14A'; ctx.beginPath(); ctx.arc(0, 0, r0 * 0.22, 0, 7); ctx.fill(); ctx.restore(); };
  add('F09', cut(5), 'weather map: a huge red hurricane spins at one tiny harbour pin', (lt, d, t) => {
    const k = lin(lt, d); ctx.save(); const z = 1 + 0.12 * k; ctx.translate(540, 960); ctx.scale(z, z); ctx.translate(-540, -960); const g = ctx.createLinearGradient(0, 0, 0, 1920); g.addColorStop(0, '#1FA8E0'); g.addColorStop(1, '#0E6FC4'); ctx.fillStyle = g; ctx.fillRect(-80, -80, 1240, 2080); ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.lineWidth = 4; for (let i = 0; i < 14; i++) { ctx.beginPath(); ctx.moveTo(i * 90, -80); ctx.lineTo(i * 90, 2000); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-80, i * 150); ctx.lineTo(1160, i * 150); ctx.stroke(); }
    ctx.fillStyle = '#7ED05A'; ctx.strokeStyle = '#FFE0A0'; ctx.lineWidth = 34; ctx.beginPath(); ctx.moveTo(-100, 1500); ctx.bezierCurveTo(140, 1440, 220, 1580, 420, 1560); ctx.bezierCurveTo(560, 1540, 600, 1660, 820, 1650); ctx.bezierCurveTo(960, 1650, 1000, 1560, 1180, 1600); ctx.lineTo(1180, 2100); ctx.lineTo(-100, 2100); ctx.closePath(); ctx.stroke(); ctx.fill(); 
    ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 16; ctx.setLineDash([34, 28]); ctx.lineDashOffset = -t * 200; ctx.beginPath(); ctx.moveTo(620, 620); ctx.quadraticCurveTo(720, 1100, 430, 1500); ctx.stroke(); ctx.setLineDash([]); spiral(lerp(640, 600, k), lerp(480, 760, k), lerp(330, 400, k), t);
    const b = Math.abs(Math.sin(t * 7)) * 18; ctx.fillStyle = '#FFE14A'; ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(425, 1570 - b); ctx.bezierCurveTo(330, 1450 - b, 370, 1390 - b, 425, 1390 - b); ctx.bezierCurveTo(480, 1390 - b, 520, 1450 - b, 425, 1570 - b); ctx.fill(); ctx.stroke(); pill('YOU ARE HERE', 470, 1660, '#FFFFFF', INK, pop(lt, 0.05), 58, 0.02); pill('TONIGHT', 540, 210, '#E8243C', '#FFFFFF', pop(lt, 0.12), 110, -0.03); ctx.restore();
  }); cue(cut(5) + 0.1, 'alarm', { dur: 0.9, gain: 0.5 });
  // 6 · and HIS yacht's got TWENTY ropes on it.
  add('F10', cut(6), 'the yacht, trussed up in ropes, Rick proud', (lt, d, t, blit) => {
    go(H, h, t); H.ropes.visible = true; show(h.rick, 0.15, DOCK, -2.5, { mood: 'proud', armL: [40, 105], armR: [95, 12], look: [0.4, -0.2], blink: blink(t) }, 1.15); shoot(vis(h), V3(-1.5, 2.2, 2.4), V3(-0.9, 2.0, 1.8), V3(0.15, 1.45, -3.2), null, K(lt, d), { fov: 52 }); blit();
  }); cue(cut(6) + 0.1, 'ding', { gain: 0.4 });
  add('F11', W('twenty', 6), 'close on the ropes: a counter spins to 20', (lt, d, t, blit) => {
    go(H, h, t); H.ropes.visible = true; show(h.rick, 0.95, DOCK, -2.45, { mood: 'smug', armR: [30, 90], armL: [58 + Math.sin(t * 20) * 8, 60], lean: -Math.abs(Math.sin(t * 10)) * 6, look: [-0.8, 0.5] }, 1.15); shoot(vis(h), V3(-2.3, 1.7, -0.1), V3(-1.7, 1.6, 0.0), V3(0.55, 1.62, -2.8), null, K(lt, d), { fov: 54 }); blit(); const c = Math.min(20, 1 + Math.floor(lt / 0.03)); pill(c + (c > 1 ? ' ROPES' : ' ROPE'), 540, 200, '#FFE14A', INK, 1 + 0.06 * Math.sin(t * 26) * (c < 20 ? 1 : 0), 120, -0.03);
  }); [0, 0.12, 0.24, 0.36, 0.48].forEach((x) => cue(W('twenty', 6) + x, 'tock', { gain: 0.7 }));
  // 7 · "Nice submarine, Manny!"
  add('F12', cut(7), 'Rick cups his hands and shouts down', (lt, d, t, blit) => {
    go(H, h, t); show(h.rick, 0.1, DOCK, -1.9, { mood: 'laugh', talk: 0.6 + 0.4 * Math.sin(t * 19), armL: [112, 50], armR: [112, 50], lean: Math.sin(t * 9) * 4, look: [-0.4, 0.6] }, 1.15); shoot(vis(h), V3(0.7, 1.25, 1.7), V3(0.4, 1.35, 1.2), V3(0.1, 1.85, -1.9), null, K(lt, d)); blit();
  });
  add('F13', W('manny', 7), 'Manny shrugs, water to his chest', (lt, d, t, blit) => {
    go(H, h, t); skiffAt(H, t, 0, 0, { ry: -0.9, sink: 1.15, pitch: 0.22, rocks: 16 }); show(h.manny, -0.1, -0.78, 0.1, { mood: 'proud', armL: [75, 60], armR: [75, 60], look: [0.5, -0.4] }, 1.12, false); foam(H, t, 0, 0.1, [0.9, 0.7], 22, 0, 0.35); shoot(vis(h), V3(-0.3, 1.5, 3.2), V3(-0.15, 1.3, 2.8), V3(-0.05, 0.75, 0), null, K(lt, d)); blit();
  });
  // 8 · Glug. Glug.
  add('F14', cut(8), 'going down: hat and salute', (lt, d, t, blit) => {
    go(H, h, t); const k = lin(lt, d), st = lt < 0.42 ? 0 : 1; skiffAt(H, t, 0.1, 0, { ry: -0.9, sink: 1.1 + st * 0.5, pitch: 0.42, rocks: 16 }); show(h.manny, -0.05, -1.0 - st * 0.42 - k * 0.12, 0.1, { mood: st ? 'happy' : 'smug', armR: [125, 95], armL: [20, 20] }, 1.12, false); foam(H, t, 0, 0.1, [0.75, 0.6], 22, 0, 0.35); let c = 0; for (let i = 0; i < 40; i++) { const u = (t * 1.4 + rnd(i)) % 1; H.dr.put(c++, (rnd(i * 3) - 0.5) * 1.7, 0.02 + u * 0.12, 0.3 + rnd(i * 5) * 0.6, 2.2 * (1 - u) + 0.8); } H.dr.done(c);
    shoot(vis(h), V3(0.3, 1.2, 3.2), V3(0.15, 1.0, 2.6), V3(0, 0.5, 0), V3(0, 0.25, 0), KI(lt, d)); blit();
  }); cue(L(8) + 0.05, 'gulp', { gain: 1 }); cue(L(8) + 0.5, 'gulp', { gain: 1 });
  // 9 · Gone.
  add('F15', cut(9), 'a straw hat floats on empty water; Rick stares', (lt, d, t, blit) => {
    go(H, h, t); show(h.rick, 0.55, DOCK, -1.9, { mood: 'neutral', armL: [10, 8], armR: [10, 8], look: [-0.4, 0.7], blink: lt > 0.35 && lt < 0.45 ? 1 : 0 }, 1.2); show(h.manny, -0.1, -1.72 + wave(0, 0.4, t), 0.4, { mood: 'neutral', armL: [0, 0], armR: [0, 0] }, 1.05, false); foam(H, t, -0.1, 0.4, [0.5, 0.35], 14, 0, 0.3); shoot(vis(h), V3(0.3, 1.7, 4.0), V3(0.2, 1.6, 3.6), V3(0.15, 0.95, 0), null, K(lt, d)); blit();
  }); cue(L(9) + 0.2, 'plop', { gain: 0.8 });
  // 10 · Then the storm hits.
  const rain = (t, k = 1, slant = 0.45) => { ctx.save(); ctx.strokeStyle = 'rgba(210,230,255,.55)'; ctx.lineCap = 'round'; for (let i = 0; i < 90; i++) { const v = 2.6 + rnd(i) * 1.4, y = ((t * v + rnd(i * 3)) % 1) * 2300 - 200, x = rnd(i * 5) * 1700 - 100 - y * slant * 0.5, l = 90 + rnd(i * 7) * 90; ctx.lineWidth = 3 + rnd(i * 9) * 4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - l * slant, y + l); ctx.stroke(); } ctx.restore(); };
  const bolt = (x, y0, y1, sd) => { const P = []; for (let i = 0; i <= 7; i++) P.push([x + (rnd(sd + i * 3) - 0.5) * 210 * (i ? 1 : 0.3), lerp(y0, y1, i / 7)]); [[24, 'rgba(150,170,255,.5)'], [11, '#FFFFFF']].forEach(([w, c]) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.beginPath(); P.forEach(([a, b], i) => ctx[i ? 'lineTo' : 'moveTo'](a, b)); ctx.stroke(); }); };
  const flashAt = (lt, a) => (lt > a && lt < a + 0.16 ? 1 : 0);
  add('F16', cut(10), 'night: lightning over the heaving harbour', (lt, d, t, blit) => {
    go(N, n, t); N.ropes.visible = true; const f = flashAt(lt, 0.02) || flashAt(lt, 0.55); N.Y.position.set(0.3, wave(0, -4.8, t * 1.8) * 4 + 0.1, -4.8); N.Y.rotation.set(Math.sin(t * 4) * 0.12, 0, Math.sin(t * 3.3) * 0.14); shoot([], V3(-0.6, 2.4, 5.4), V3(-0.2, 2.1, 4.4), V3(0, 1.9, -4), null, KI(lt, d), { exposure: f ? 2.6 : 1.45, fov: 54, roll: Math.sin(t * 5) * 0.03 }); blit(); if (f) bolt(lt < 0.3 ? 720 : 300, -40, 760, Math.floor(lt * 3) + 4); rain(t);
  }); cue(cut(10), 'slam', { gain: 0.9 }); cue(cut(10) + 0.05, 'rumble', { dur: 2.6, gain: 0.9 });
  // 11 · All night, that harbor SCREAMS.
  add('F17', cut(11), 'the yacht bucks, ropes at full stretch', (lt, d, t, blit) => {
    go(N, n, t); N.ropes.visible = true; N.Y.position.set(0.5, 0.35 + Math.sin(t * 6) * 0.4, -4.6); N.Y.rotation.set(Math.sin(t * 5) * 0.2, 0, Math.sin(t * 6 + 1) * 0.26); let k = 0; for (let j = 0; j < 4; j++) k = splash(N, (t * 1.2 + j * 0.25) % 1 * 0.9, -2 + j * 1.3, -3.3, k, 120, 1.5); N.dr.done(k); shoot([], V3(-1.6, 1.5, 1.4), V3(-1.2, 1.7, 0.9), V3(0.4, 1.7, -4), null, lin(lt, d), { exposure: flashAt(lt, 0.3) ? 2.5 : 1.45, fov: 56, roll: Math.sin(t * 7) * 0.05 }); blit(); rain(t);
  });
  add('F18', W('that', 11) + 0.05, 'SNAP: ropes whip loose in close-up', (lt, d, t, blit) => {
    go(N, n, t); const m = Math.floor(lt / 0.09); N.ropes.visible = true; N.ropes.children.forEach((c, i) => { const ri = Math.floor(i / 2); c.visible = i % 2 ? true : ri * 7 % 20 > m * 2; }); N.Y.position.set(0.5, 0.5 + Math.sin(t * 7) * 0.3, -4.9 - lt * 0.6); N.Y.rotation.z = 0.2 + Math.sin(t * 6) * 0.15; shoot([], V3(-1.9, 1.7, -0.2), V3(-1.5, 1.6, -0.2), V3(0.4, 1.2, -2.8), null, lin(lt, d), { exposure: flashAt(lt, 0.18) ? 2.4 : 1.5, fov: 56, roll: Math.sin(t * 9) * 0.05 }); blit(); rain(t);
    ['SNAP!', 'SNAP!', 'SNAP!'].forEach((w, i) => { const p = pop(lt, 0.02 + i * 0.16); if (p > 0.01) { ctx.save(); ctx.translate([300, 760, 480][i], [430, 640, 900][i]); ctx.rotate([-0.14, 0.12, -0.05][i]); ctx.scale(p, p); ctx.font = '900 130px Inter'; ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.lineWidth = 24; ctx.strokeStyle = INK; ctx.strokeText(w, 0, 0); ctx.fillStyle = i === 1 ? '#FFE14A' : '#FFFFFF'; ctx.fillText(w, 0, 0); ctx.restore(); } });
  }); [0.04, 0.2, 0.36].forEach((x) => cue(W('that', 11) + 0.05 + x, 'crack', { gain: 0.9 }));
  add('F19', W('screams', 11) + 0.12, 'a roof sails off a hut', (lt, d, t, blit) => {
    go(N, n, t); const rf = N.roofs[3], u = lt + 0.1; rf.position.set(0 + u * 3.2, 3.9 + u * 3.6 - u * u * 0.8, -13 + u * 7); rf.rotation.set(u * 3, 0.8, u * 4); N.Y.visible = false; shoot([], V3(0, 1.6, -3.4), V3(0, 1.9, -4.2), V3(0.4, 3.4, -12), null, lin(lt, d), { exposure: flashAt(lt, 0.12) ? 2.6 : 1.5, fov: 54, roll: -0.05 }); blit(); if (flashAt(lt, 0.12)) bolt(760, -40, 700, 21); rain(t, 1, 0.8); rf.position.set(0, 3.65, -13); rf.rotation.set(0, Math.PI / 4, 0);
  }); cue(W('screams', 11) + 0.12, 'roar', { dur: 0.9, gain: 0.4 });
  // 12 · By morning? It's matchsticks.
  add('F20', cut(12), 'dawn, blue sky: the whole harbour is planks', (lt, d, t, blit) => {
    go(D, q, t); shoot([], V3(0.5, 5.4, 6.8), V3(0.3, 4.4, 5.6), V3(0, 0.3, -3.6), null, K(lt, d), { fov: 54, aperture: 0 }); blit();
  }); cue(cut(12) + 0.1, 'chirp', { dur: 0.8, gain: 0.6 });
  add('F21', W("it's", 12), 'low over floating planks and an upturned hull', (lt, d, t, blit) => {
    go(D, q, t); show(q.manny, 0.2, DOCK, -2.0, { mood: 'worried', armL: [30, 130], armR: [30, 130], look: [Math.sin(t * 5) * 0.8, 0.5] }, 1.15); shoot(vis(q), V3(-0.8, 0.75, 3.6), V3(-0.3, 0.85, 3.0), V3(0.1, 1.15, -2), null, K(lt, d)); blit();
  }); cue(W('matchsticks', 12), 'clunk', { gain: 0.8 });
  // 13 · And Rick's yacht...
  add('F22', cut(13), 'twenty posts, limp ropes, no yacht', (lt, d, t, blit) => {
    go(D, q, t); D.loose.visible = true; show(q.manny, -0.95, DOCK, -2.4, { mood: 'shock', armL: [20, 20], armR: [88, 10], look: [0.7, 0.4] }, 1.15); shoot(vis(q), V3(0.9, 1.6, 2.0), V3(0.7, 1.55, 1.5), V3(-0.25, 1.35, -2.2), null, K(lt, d)); blit();
  });
  // 14 · is in a TREE.
  const treeSet = (t, st, o = {}) => { D.isle.visible = true; D.isle.position.set(0.6, 0, -3.4); D.dock.visible = false; const sw = Math.sin(t * 2.4) * 0.035; D.isle.rotation.z = sw; D.Y.visible = true; D.Y.scale.setScalar(0.62); D.Y.position.set(0.95 - sw * 6, 5.75, -3.4); D.Y.rotation.set(0.12, -0.35, 0.17 + sw); show(q.rick, 0.95 - sw * 6 + 0.72, 6.0 + 0.17, -2.62, st, o.sc || 0.95, false); };
  add('F23', cut(14), 'REVEAL: the yacht sits in the top of a palm tree, Rick on it', (lt, d, t, blit) => {
    go(D, q, t); treeSet(t, { mood: 'shock', scream: 1, armL: [150, 20 + Math.sin(t * 20) * 20], armR: [150, 20 - Math.sin(t * 20) * 20] }, { sc: 1.05 }); shoot(vis(q), V3(0.2, 1.4, 5.8), V3(0.3, 3.2, 6.6), V3(0.8, 2.2, -3.4), V3(0.95, 4.35, -3.4), eo(clamp(lt / 0.55)), { fov: 50, aperture: 0 }); blit();
  }); cue(W('tree', 14), 'boing', { gain: 1 });
  // 15 · So Manny dives.
  add('F24', cut(15), 'Manny leaps off the dock', (lt, d, t, blit) => {
    go(D, q, t); const u = clamp((lt - 0.1) / 0.52); show(q.bald, lerp(-1.0, -0.35, u), DOCK + Math.sin(u * 2.2) * 1.3 - u * u * 1.9 + (u > 0 ? 0.9 * Math.min(1, u * 3) : 0), lerp(-1.8, 0.4, u), { mood: 'happy', armL: [170, 5], armR: [170, 5], legs: u > 0 ? 'jump' : 'stand' }, 1.05, u === 0, -u * 2.5); shoot(vis(q), V3(0.9, 1.7, 5.4), V3(0.7, 1.4, 4.8), V3(0, 1.4, -0.6), V3(0.2, 0.9, 0), KI(lt, d), { fov: 52 }); blit();
  }); cue(cut(15) + 0.6, 'plop', { gain: 1 });
  add('F25', W('dives', 15) + 0.05, 'splash, then green-blue deep', (lt, d, t, blit) => {
    go(R, r, t); const y = lerp(4.2, 2.0, eo(lin(lt, d))); show(r.bald, 0.15, y + 0.9, -0.2, { mood: 'happy', armL: [165, 5], armR: [165, 5], legs: 'run', phase: t * 14 }, 1.0, false, Math.PI + 0.25); let k = 0; for (let i = 0; i < 120; i++) { const u = (rnd(i) + t * 0.6) % 1; R.bub.put(k++, 0.1 + (rnd(i * 3) - 0.5) * 0.8, y - 0.4 + u * 3.2, -0.2 + (rnd(i * 5) - 0.5) * 0.7, 0.5 + rnd(i * 7) * 1.1); } R.bub.done(k); shoot(vis(r), V3(0.5, y - 0.6, 4.4), V3(0.3, y - 0.2, 3.9), V3(0.05, y + 0.1, 0), null, lin(lt, d), { fov: 54 }); blit();
  }); cue(W('dives', 15) + 0.1, 'bubbles', { dur: 0.7, gain: 0.8 });
  // 16 · He comes up with... a fish.
  add('F26', cut(16), 'he bursts up, arm still under', (lt, d, t, blit) => {
    go(D, q, t); const u = eob(clamp(lt / 0.28)); show(q.bald, 0, lerp(-1.9, -0.95, u), 0.4, { mood: 'happy', armL: [70, 20], armR: [35, 10], bob: Math.sin(t * 8) * 6 }, 1.15, false); foam(D, t, 0, 0.45, [0.6, 0.45], 18, 0, 0.35); D.dr.done(splash(D, lt, 0, 0.45, 0, 140, 0.8)); shoot(vis(q), V3(0.35, 1.3, 3.9), V3(0.2, 1.2, 3.3), V3(0, 0.72, 0.3), null, K(lt, d)); blit();
  }); cue(cut(16) + 0.08, 'plop', { gain: 0.9 });
  add('F27', W('a', 16), 'the fish, unimpressed', (lt, d, t, blit) => {
    go(D, q, t); show(q.bald, 0, -0.95, 0.4, { mood: 'worried', armL: [40, 20], armR: [lerp(60, 122, eob(clamp(lt / 0.16))), 22 + Math.sin(t * 30) * 5], holdR: PROPS.fish, look: [0.9, -0.3] }, 1.15, false); foam(D, t, 0, 0.45, [0.6, 0.45], 18, 0, 0.35); shoot(vis(q), V3(0.35, 1.1, 3.1), V3(0.3, 1.05, 2.6), V3(0.17, 0.62, 0.3), null, K(lt, d)); blit();
  }); cue(W('fish', 16), 'squish', { gain: 0.9 });
  // 17 · "HA!" yells Rick. From the tree.
  add('F28', cut(17), 'Rick jeers', (lt, d, t, blit) => {
    go(D, q, t); treeSet(t, laugh(t, { armR: [92, 0], armL: [35, 95] })); shoot(vis(q), V3(1.2, 6.7, 0.6), V3(1.4, 6.8, 0.1), V3(1.62, 7.0, -2.6), null, K(lt, d)); blit();
  }); 
  add('F29', W('from', 17), 'pull out: he is still up a palm tree, coconut falls', (lt, d, t, blit) => {
    go(D, q, t); treeSet(t, lt < d * 0.5 ? laugh(t, { armR: [92, 0], armL: [35, 95] }) : { mood: 'worried', sweat: 1, armL: [95, 20 + Math.sin(t * 22) * 15], armR: [95, 20 - Math.sin(t * 22) * 15], look: [0, 0.9] }); D.Y.rotation.z += lin(lt, d) * 0.12; put(D.boulder, 0.7, 5.2 - 4 * lt * lt, -2.9, t * 4); D.boulder.scale.setScalar(0.32); shoot(vis(q), V3(0.6, 2.4, 5.4), V3(0.5, 2.6, 6.2), V3(0.95, 3.9, -3.4), null, K(lt, d), { fov: 52, aperture: 0 }); blit();
  }); cue(W('tree', 17), 'boing', { gain: 0.6 });
  // 18 · But then... bubbles.
  const bubbling = (X, t, k, rad = 0.8) => { let c = 0; for (let i = 0; i < 150 * k; i++) { const u = (t * 1.6 + rnd(i)) % 1, a = rnd(i * 3) * 6.283, q0 = Math.sqrt(rnd(i * 5)) * rad; X.dr.put(c++, Math.cos(a) * q0, 0.03 + u * 0.13, 0.2 + Math.sin(a) * q0 * 0.8, (1 - u) * (2.5 + rnd(i * 7) * 3)); } X.dr.done(c); };
  add('F30', cut(18), 'Manny grins, water starts to fizz', (lt, d, t, blit) => {
    go(D, q, t); show(q.manny, -0.6, DOCK, -1.8, { mood: 'sly', armL: [40, 105], armR: [40, 105], look: [0.3, 0.7] }, 1.15); bubbling(D, t, 0.2 + 0.4 * lin(lt, d), 0.5); foam(D, t, 0, 0.2, [0.5, 0.4], 14, 0, 0.3); shoot(vis(q), V3(0.5, 1.7, 4.2), V3(0.3, 1.5, 3.7), V3(-0.2, 1.0, -0.8), null, K(lt, d)); blit();
  }); cue(cut(18) + 0.1, 'bubbles', { dur: 1.3, gain: 0.9 });
  add('F31', W('bubbles', 18), 'the sea boils', (lt, d, t, blit) => {
    go(D, q, t); bubbling(D, t, 2 + 1.5 * lin(lt, d), 0.7 + 0.5 * lin(lt, d)); foam(D, t, 0, 0.2, [0.9 + lt * 0.5, 0.75 + lt * 0.4], 34, 0, 0.42); shoot([], V3(0.5, 2.3, 3.4), V3(0.2, 1.6, 2.8), V3(0, 0.1, 0.1), null, KI(lt, d), { roll: Math.sin(t * 40) * 0.008 }); blit();
  });
  // 19 · And UP she pops! Not a scratch.
  add('F32', cut(19), 'the red boat bursts out of the sea, Manny aboard', (lt, d, t, blit) => {
    go(D, q, t); const a = lt + 0.05, y = Math.max(-0.05, -0.9 + 4.6 * a - 4.8 * a * a), p = lerp(0.6, 0.0, clamp(a / 0.95)); put(D.boat, 0.1, y, 0.1, 0.05, 0, 0); D.boat.ry(-0.8, p); const m = D.boat.pt(-0.5, 0.2, 0); show(q.manny, m.x, m.y, m.z, { mood: 'laugh', armL: [150, 15], armR: [150, 15], bob: Math.sin(t * 20) * 5 }, 1.05, false); foam(D, t, 0, 0.1, [1.2, 1.0], 34, 0, 0.45); let k = splash(D, a, 0, 0.5, 0, 150, 1.3); k = splash(D, a - 0.12, 0, 0.7, k, 90, 0.8); D.dr.done(k); shoot(vis(q), V3(0.7, 1.0, 5.0), V3(0.5, 1.5, 4.6), V3(0.05, 0.9, 0), V3(0.05, 0.86, 0), K(lt, d), { fov: 52 }); blit();
  }); cue(cut(19) + 0.05, 'plop', { gain: 1 }); cue(W('up', 19), 'chime', { gain: 0.8 });
  add('F33', W('not', 19), 'Manny scoops the last water out with his hat; the wreckage behind', (lt, d, t, blit) => {
    go(D, q, t); skiffAt(D, t, 0.2, 0.2, { ry: -0.7 }); const m = D.boat.pt(-0.55, 0.17, 0), u = (t * 2.6) % 1; show(q.bald, m.x, m.y, m.z, { mood: 'happy', armR: [40 + 50 * Math.sin(u * 3.1), 40], holdR: PROPS.hat, armL: [35, 95], lean: 5 * Math.sin(u * 6.28) }, 1.05, false); let k = 0; for (let i = 0; i < 60; i++) { const a = ((t * 1.7 + rnd(i)) % 1) * 0.6, y = 1.2 + 1.2 * a - 5 * a * a; if (y > 0) D.dr.put(k++, m.x + 0.5 + (1.2 + rnd(i * 3)) * a, y, m.z + 0.3 + (rnd(i * 5) - 0.5) * 0.4, 1 + rnd(i * 7)); } D.dr.done(k); shoot(vis(q), V3(1.0, 1.6, 4.4), V3(0.8, 1.45, 3.9), V3(0.15, 0.72, 0), null, K(lt, d)); blit();
  }); cue(W('scratch', 19), 'sparkle', { dur: 0.8, gain: 0.6 });
  // 20-21 · cross-section
  const boat2 = (g, x, y, rot, s, col, name) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.strokeStyle = INK; g.lineWidth = 10; g.lineJoin = 'round'; if (name === 'y') { g.fillStyle = '#FFFFFF'; g.beginPath(); g.roundRect(-90, -120, 170, 74, 12); g.fill(); g.stroke(); g.fillStyle = '#1C3F78'; g.fillRect(-74, -100, 138, 26); g.fillStyle = '#14B8C9'; g.fillRect(-100, -132, 190, 16); } g.fillStyle = col; g.beginPath(); g.moveTo(-190, -50); g.lineTo(200, -62); g.quadraticCurveTo(170, 44, 90, 52); g.lineTo(-130, 52); g.quadraticCurveTo(-180, 40, -190, -50); g.closePath(); g.fill(); g.stroke(); g.fillStyle = name === 'y' ? '#14B8C9' : '#FFFFFF'; g.beginPath(); g.roundRect(-204, -66, 416, 22, 11); g.fill(); g.stroke(); g.font = 'italic 900 58px Inter'; g.textAlign = 'center'; g.lineWidth = 9; g.strokeText(name === 'y' ? 'BIG RICK' : 'ROSIE', -10, 26); g.fillStyle = name === 'y' ? '#FF5FA2' : '#FFE14A'; g.fillText(name === 'y' ? 'BIG RICK' : 'ROSIE', -10, 26); g.restore(); };
  const waveL = (t, y0, amp, len, v, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-60, 4200); for (let x = -60; x <= 1140; x += 12) { const u = ((x / len + t * v) % 1 + 1) % 1, h0 = Math.pow(Math.sin(u * Math.PI), 1.6) * amp + Math.max(0, Math.sin(u * 6.28 - 0.8)) * amp * 0.25; ctx.lineTo(x, y0 - h0); } ctx.lineTo(1140, 4200); ctx.closePath(); ctx.fill(); };
  const cross = (lt, t, camY) => { // world 1080 x ~3300, sea level ~1000
    ctx.save(); ctx.translate(0, -camY); let g = ctx.createLinearGradient(0, 0, 0, 1000); g.addColorStop(0, '#5A4FC0'); g.addColorStop(1, '#D8B8F0'); ctx.fillStyle = g; ctx.fillRect(-40, -200, 1160, 1500); ctx.fillStyle = '#7468C8'; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(i * 145 - 20 + Math.sin(t + i) * 12, 40 + rnd(i) * 70, 130, 0, 7); ctx.fill(); }
    waveL(t, 960, 330, 760, 0.75, '#6CCBF4'); const u = t * 5.2, yx = 520 + Math.sin(t * 3) * 90, yy = 690 + Math.sin(u) * 120; boat2(ctx, yx, yy, Math.sin(u + 0.8) * 0.5, 1.6, '#FFFFFF', 'y'); waveL(t + 0.3, 1050, 260, 620, 0.95, '#2A9CE4'); ctx.save(); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 12; ctx.lineCap = 'round'; for (let i = 0; i < 46; i++) { const a = (t * 1.6 + rnd(i)) % 1, x = rnd(i * 3) * 1080, y = 900 - 360 * a + 520 * a * a; ctx.globalAlpha = 1 - a; ctx.beginPath(); ctx.arc(x, y, 8 + rnd(i * 5) * 16, 0, 7); ctx.fillStyle = '#FFFFFF'; ctx.fill(); } ctx.restore();
    g = ctx.createLinearGradient(0, 1000, 0, 3100); g.addColorStop(0, '#2A9CE4'); g.addColorStop(0.45, '#22B4E0'); g.addColorStop(1, '#3FD0E4'); ctx.fillStyle = g; ctx.fillRect(-40, 1048, 1160, 2300); 
    for (let i = 0; i < 6; i++) { const rg = ctx.createLinearGradient(0, 1300, 0, 2700); rg.addColorStop(0, 'rgba(255,255,255,0)'); rg.addColorStop(1, 'rgba(255,255,255,.13)'); ctx.fillStyle = rg; ctx.beginPath(); ctx.moveTo(120 + i * 170, 1200); ctx.lineTo(220 + i * 170, 1200); ctx.lineTo(120 + i * 190, 3100); ctx.lineTo(-60 + i * 190, 3100); ctx.fill(); }
    ctx.fillStyle = '#F6DDA0'; ctx.beginPath(); ctx.moveTo(-40, 2760); ctx.bezierCurveTo(300, 2700, 700, 2800, 1120, 2740); ctx.lineTo(1120, 3900); ctx.lineTo(-40, 3900); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 9; [[110, '#FF5F8F', 1], [970, '#B070F0', 1.2], [880, '#FF9A3C', 0.8]].forEach(([x, c, s], j) => { for (let i = -2; i <= 2; i++) { const a = i * 0.32 + Math.sin(t * 1.3 + i + j) * 0.05; [[30, INK], [18, c]].forEach(([w, cc]) => { ctx.strokeStyle = cc; ctx.lineWidth = w * s; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, 2770); ctx.lineTo(x + Math.sin(a) * 190 * s, 2770 - Math.cos(a) * 190 * s); ctx.stroke(); }); } });
    ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = 9; for (let i = 0; i < 7; i++) stone(ctx, 385 + i * 52, 2628 - (i % 2) * 34, 50, i); ctx.restore(); boat2(ctx, 540, 2690 + Math.sin(t * 1.4) * 3, 0.02, 1.55, '#F01420', 'r');
    const fx = 565, fy = 2510 + Math.sin(t * 1.6) * 10; ctx.save(); ctx.translate(fx, fy); ctx.scale(1.35, 1.35); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.fillStyle = '#FF8A1E'; ctx.beginPath(); ctx.moveTo(-64, 0); ctx.lineTo(-116, -40); ctx.lineTo(-112, 40); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(0, 0, 78, 48, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.ellipse(-6, 0, 13, 44, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(30, -8); ctx.quadraticCurveTo(44, 4, 58, -8); ctx.stroke(); ctx.fillStyle = '#5A6BFF'; ctx.beginPath(); ctx.moveTo(-2, -42); ctx.quadraticCurveTo(60, -120, 84, -36); ctx.quadraticCurveTo(40, -48, -2, -42); ctx.fill(); ctx.stroke(); ctx.restore();
    ['Z', 'z', 'z'].forEach((z, i) => { const a = (t * 0.6 + i / 3) % 1; ctx.save(); ctx.globalAlpha = Math.sin(a * 3.1); ctx.font = `900 ${90 - i * 14}px Inter`; ctx.lineWidth = 14; ctx.strokeStyle = INK; ctx.fillStyle = '#FFFFFF'; ctx.strokeText('z', 690 + a * 110, 2440 - a * 190); ctx.fillText('z', 690 + a * 110, 2440 - a * 190); ctx.restore(); }); ctx.restore(); };
  add('F34', cut(20), 'cutaway: monster waves hurl the yacht on top', (lt, d, t) => { ctx.save(); const s = 1.2 + 0.08 * lin(lt, d); ctx.translate(540, 820); ctx.rotate(Math.sin(t * 9) * 0.012); ctx.scale(s, s); ctx.translate(-540, -760); cross(lt, t, 0 + Math.sin(t * 11) * 14); ctx.restore(); rain(t, 1, 0.6); }); cue(cut(20) + 0.1, 'rumble', { dur: 1.9, gain: 0.8 });
  add('F35', W('whatever', 20), 'tighter: smash', (lt, d, t) => { ctx.save(); const k = 1.45; ctx.translate(540, 1000); ctx.rotate(-0.04 + Math.sin(t * 9) * 0.02); ctx.scale(k, k); ctx.translate(-540, -690); cross(lt, t + 0.4, 0); ctx.restore(); rain(t, 1, 0.6); const p = pop(lt, 0.25); if (p > 0.01) { ctx.save(); ctx.translate(560, 330); ctx.rotate(-0.08); ctx.scale(p, p); ctx.font = '900 190px Inter'; ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.lineWidth = 32; ctx.strokeStyle = INK; ctx.strokeText('SMASH!', 0, 0); ctx.fillStyle = '#FFE14A'; ctx.fillText('SMASH!', 0, 0); ctx.restore(); } }); cue(W('whatever', 20) + 0.25, 'slam', { gain: 0.9 });
  add('F36', cut(21), 'the camera sinks past the waves into still water', (lt, d, t) => { const k = eio(clamp(lt / (d * 0.62))); cross(lt, t, lerp(420, 1600, k)); }); cue(cut(21) + 0.1, 'bubbles', { dur: 1.6, gain: 0.4 });
  add('F37', W("it's", 21), 'Rosie on the bottom, rocks aboard, a fish asleep on her', (lt, d, t) => { ctx.save(); const s = lerp(1.0, 1.12, K(lt, d)); ctx.translate(540, 900); ctx.scale(s, s); ctx.translate(-540, -900); cross(lt, t, 1640); ctx.restore(); });
  // 22 · So, motor off, rocks in...
  add('F38', cut(22), 'motor lifted onto the dock', (lt, d, t, blit) => {
    go(H, h, t); H.Y.visible = false; skiffAt(H, t, 0.6, 0.3, { ry: -0.6 }); show(h.manny, -0.35, DOCK, -1.8, { mood: 'happy', armL: [55, 70], armR: [55, 70], lean: Math.sin(t * 12) * 3 }, 1.15); const e = mot; const u = eo(clamp(lt / 0.35)); put(e, -0.35, lerp(0.9, 1.35, u), -1.55, 0, Math.PI / 2, 0); e.scale.setScalar(1.25); shoot(vis(h), V3(0.3, 2.0, 3.4), V3(0.1, 1.9, 2.8), V3(-0.1, 1.4, -1.4), null, K(lt, d)); blit(); pill('1. MOTOR OFF', 540, 250, '#FFFFFF', INK, pop(lt, 0.1), 92, -0.03); 
  }); cue(W('motor', 22) + 0.1, 'clunk', { gain: 0.8 });
  add('F39', W('rocks', 22) - 0.05, 'rocks tumble in, she settles', (lt, d, t, blit) => {
    go(H, h, t); H.boat.motor.visible = false; skiffAt(H, t, 0, 0, { ry: -0.9, sink: lerp(0.2, 0.62, lin(lt, d)), rocks: 6 + Math.floor(lin(lt, d) * 14), pitch: 0.05 }); H.boat.pour(t, lt > 0.3 ? 1 : 0, lt > 0.3 ? 1 : 0); foam(H, t, 0, 0, [1.25, 1.0], 30, 0, 0.38); const u = (lt / 0.2) % 1; put(H.boulder, 0, lerp(2.4, 0.5, u * u), 0.1, t * 4, t * 3); H.boulder.scale.setScalar(0.6); H.dr.done(splash(H, u * 0.4, 0, 0.3, 0, 90, 0.7, 0.3)); shoot([], V3(0.5, 2.6, 3.7), V3(0.4, 2.3, 3.3), V3(0, 0.55, 0), null, K(lt, d)); blit(); pill('2. ROCKS IN', 540, 250, '#FFFFFF', INK, pop(lt, 0.04), 92, 0.03);
  }); cue(W('rocks', 22) + 0.15, 'thud', { gain: 0.8 });
  // 23 · storm's over? Rocks out. Wood floats!
  add('F40', cut(23), 'on the sea floor Manny flings the rocks out', (lt, d, t, blit) => {
    go(R, r, t); put(R.boat, 0.25, 0.05, 0, 0.02, 0, 0); R.boat.ry(-0.6, 0.03).rocks(Math.max(4, 18 - Math.floor(lt * 14))); show(r.bald, -0.35, 0.75, -0.6, { mood: 'happy', armL: [120, 20 + Math.sin(t * 16) * 40], armR: [120, 20 - Math.sin(t * 16) * 40], legs: 'run', phase: t * 9 }, 1.0, false, 0.15); R.fly.forEach((f, i) => { const u = (lt * 1.5 + i / 6) % 1, s = i % 2 ? 1 : -1; put(f, 0.1 + s * u * 1.7, 0.9 + Math.sin(u * 3.1) * 0.9 - u * 0.7, 0.3 + u * 0.4, t * 3 + i, i); }); let k = 0; for (let i = 0; i < 60; i++) { const u = (rnd(i) + t * 0.5) % 1; R.bub.put(k++, -0.3 + (rnd(i * 3) - 0.5) * 0.9, 1.7 + u * 3, -0.5, 0.4 + rnd(i * 7)); } R.bub.done(k); shoot(vis(r), V3(0.6, 1.9, 5.3), V3(0.4, 1.7, 4.9), V3(0.05, 0.86, 0), null, K(lt, d), { fov: 52 }); blit(); pill('3. ROCKS OUT', 540, 170, '#FFFFFF', INK, pop(lt, 0.5), 92, -0.03);
  }); cue(W('rocks', 23), 'thud', { gain: 0.6 });
  add('F41', W('wood', 23), 'she rises to the light, Manny holding on', (lt, d, t, blit) => {
    go(R, r, t); const y = lerp(0.7, 3.4, KI(lt, d)); put(R.boat, 0.1, y, 0, 0.1, 0, Math.sin(t * 3) * 0.06); R.boat.ry(-0.7, 0.18); show(r.bald, 0.0, y - 1.72, 0.35, { mood: 'laugh', armL: [165, 5], armR: [165, 5], legs: 'run', phase: t * 7 }, 0.95, false); let k = 0; for (let i = 0; i < 160; i++) { const u = (rnd(i) + t * 0.7) % 1; R.bub.put(k++, 0.1 + (rnd(i * 3) - 0.5) * 2.2, y + 0.3 - u * 2.6, (rnd(i * 5) - 0.5) * 1.2, 0.5 + rnd(i * 7) * 1.4); } R.bub.done(k); shoot(vis(r), V3(0.4, y - 1.2, 4.6), V3(0.2, y - 0.9, 4.3), V3(0.05, y - 0.15, 0), null, lin(lt, d), { fov: 54 }); blit();
  }); cue(W('wood', 23), 'bubbles', { dur: 0.9, gain: 0.7 });
  // 24 · Subscribe, before the next storm.
  add('F42', cut(24), 'Manny lounging in Rosie in the sun; SUBSCRIBE', (lt, d, t, blit) => {
    go(D, q, t); skiffAt(D, t, 0.15, 0.2, { ry: -0.75 }); const m = D.boat.pt(-0.35, 0.17, 0); show(q.manny, m.x, m.y, m.z, { mood: 'smug', armL: [40, 105], armR: [118, 30 + Math.sin(t * 9) * 14], look: [0, 0], blink: blink(t, 0.5) }, 1.1, false); shoot(vis(q), V3(0.6, 1.6, 4.5), V3(0.4, 1.55, 4.0), V3(0.1, 1.1, 0), null, K(lt, d)); blit(); pill('SUBSCRIBE', 540, 260, '#FF2D3C', '#FFFFFF', pop(lt, 0.02) * (1 + 0.04 * Math.sin(t * 14)), 112, -0.03);
  }); cue(cut(24) + 0.05, 'pop', { gain: 0.8 });
  add('F43', W('next', 24), 'the purple wall is back on the horizon', (lt, d, t, blit) => {
    go(H, h, t); H.Y.visible = false; H.quay.visible = false; H.dock.visible = false; skiffAt(H, t, 0.1, -0.5, { ry: 2.3 }); show(h.manny, -0.1, H.boat.pt(0, 0.17, 0).y, -0.5, { mood: 'shock', armL: [20, 20], armR: [92, 0], look: [0.8, -0.4] }, 1.1, false); shoot(vis(h), V3(0.2, 0.9, 4.0), V3(0.1, 0.8, 3.4), V3(0.1, 1.55, -1), null, K(lt, d), { fov: 54 }); blit(); if (flashAt(lt, 0.2) || flashAt(lt, 0.5)) bolt(760, 60, 830, 9);
  }); cue(W('storm', 24), 'rumble', { dur: 1.0, gain: 0.7 });
  // 25 · 'Cause Rick brought his OWN rocks.
  add('F44', cut(25), 'Rick marches down the dock with an armful of rocks', (lt, d, t, blit) => {
    go(H, h, t); H.Y.position.x = -0.6; const x = lerp(-0.9, 0.35, lin(lt, d)); show(h.rick, x, DOCK, -2.1, { mood: 'proud', legs: 'walk', phase: t * 11, armR: [40, 95], holdR: PROPS.rocks3, armL: [30, 60], bob: Math.abs(Math.sin(t * 11)) * -10 }, 1.15); shoot(vis(h), V3(0.7, 1.7, 2.2), V3(0.6, 1.75, 1.8), V3(x * 0.7 + 0.25, 1.5, -2.1), null, lin(lt, d)); blit();
  }); [0.05, 0.33, 0.61].forEach((x) => cue(cut(25) + x, 'tock', { gain: 0.6 }));
  const yachtSink = (t, sk) => { H.Y.position.set(-0.7, -sk, -4.3); H.Y.rotation.set(0.05, 0, sk * 0.16 + Math.sin(t * 2) * 0.02); };
  add('F45', W('own', 25), 'he heaves a boulder onto his gleaming yacht', (lt, d, t, blit) => {
    go(H, h, t); yachtSink(t, 0.35); const u = clamp((lt - 0.05) / 0.4); show(h.rick, 0.75, 0.42, -3.75, { mood: 'laugh', armL: u > 0.1 ? [60, 5] : [150, 20], armR: u > 0.1 ? [60, 5] : [150, 20], lean: -6 }, 1.2, false); put(H.pile, 1.0, 0.5, -4.4); H.pile.scale.setScalar(1.5); put(H.boulder, lerp(0.75, 1.5, u), lerp(3.0, 0.9, u * u), -3.6, t * 3, t * 2); H.boulder.scale.setScalar(1.0); shoot(vis(h), V3(0.2, 1.9, 0.6), V3(0.4, 1.8, 0.2), V3(0.75, 1.55, -4), null, K(lt, d), { fov: 54 }); blit(); H.pile.scale.setScalar(1);
  }); cue(W('own', 25) + 0.4, 'slam', { gain: 0.8 });
  // 26 · "Rick... RICK! Take the ENGINE out first!"
  add('F46', cut(26), 'Manny sees it', (lt, d, t, blit) => {
    go(H, h, t); H.Y.visible = false; show(h.manny, 0, DOCK, -1.9, { mood: 'shock', armL: [12, 10], armR: [12, 10], look: [-0.5, 0], talk: 0.4 }, 1.15); shoot(vis(h), V3(0.3, 1.9, 1.6), V3(0.15, 1.95, 1.0), V3(0, 1.85, -1.9), null, K(lt, d)); blit();
  });
  add('F47', T.words.filter((w) => w.line === 26)[1].s - 0.05, 'Manny sprints, waving', (lt, d, t, blit) => {
    go(H, h, t); H.Y.visible = false; const x = lerp(-0.7, 0.5, lin(lt, d)); show(h.manny, x, DOCK, -1.9, { mood: 'shock', scream: 1, legs: 'run', phase: t * 17, armL: [150, 10 + Math.sin(t * 22) * 25], armR: [150, 10 - Math.sin(t * 22) * 25], lean: 10 }, 1.15); shoot(vis(h), V3(0.4, 1.4, 2.7), V3(0.5, 1.5, 2.3), V3(x * 0.6 + 0.1, 1.5, -1.9), null, lin(lt, d)); blit();
  }); cue(T.words.filter((w) => w.line === 26)[1].s, 'skid', { dur: 0.4, gain: 0.4 });
  add('F48', W('take', 26), 'the huge engine gulps water and coughs smoke', (lt, d, t, blit) => {
    go(H, h, t); H.Y.position.set(2.95, lerp(-0.3, -0.6, lin(lt, d)), -1.0); H.dock.visible = false; H.Y.rotation.set(0, 0.35, 0.12); for (let i = 0; i < 22; i++) { const s = H.smoke[i], u = (t * 0.9 + i / 22) % 1; s.visible = true; s.material.color.set('#3A3646'); s.material.opacity = (1 - u) * 0.95; s.position.set(-0.15 + (rnd(i) - 0.5) * 0.5 - u * 0.4, 1.1 + u * 2.4, 0.3 + (rnd(i * 3) - 0.5) * 0.4); s.scale.setScalar(0.4 + u * 1.3); } let k = splash(H, (t * 1.8) % 1 * 0.6, -0.4, 0.4, 0, 120, 0.9); H.dr.done(k); foam(H, t, -0.3, 0.3, [0.7, 0.6], 20, 0, 0.4); shoot([], V3(-0.9, 1.4, 4.6), V3(-0.7, 1.4, 4.1), V3(0.0, 1.05, 0), null, K(lt, d), { roll: Math.sin(t * 40) * 0.012 }); blit();
    const c = V3(-0.2, 1.05, 0.4).project(cam); ctx.save(); ctx.translate((c.x * 0.5 + 0.5) * 1080 - 230, (0.5 - c.y * 0.5) * 1920 - 330); const p = pop(lt, 0.08); ctx.scale(p, p); ctx.rotate(0.75 + Math.sin(t * 14) * 0.05); ctx.fillStyle = '#FFE14A'; ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(-150, -34); ctx.lineTo(30, -34); ctx.lineTo(30, -84); ctx.lineTo(130, 0); ctx.lineTo(30, 84); ctx.lineTo(30, 34); ctx.lineTo(-150, 34); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  }); cue(W('engine', 26) - 0.1, 'chug', { dur: 0.6, gain: 0.9 });
  add('F49', W('out', 26), 'Rick, captain proud, sinks past his chin', (lt, d, t, blit) => {
    go(H, h, t); yachtSink(t, lerp(1.1, 1.75, lin(lt, d))); H.Y.position.x = 0.75; H.Y.position.z = -1.3; H.Y.position.x = 1.0; H.Y.rotation.z = 0.2; show(h.manny, -0.72, DOCK, -2.0, { mood: 'shock', scream: 1, armL: [150, 10 + Math.sin(t * 20) * 25], armR: [150, 10 - Math.sin(t * 20) * 25], bob: -Math.abs(Math.sin(t * 14)) * 20 }, 1.2); const y = lerp(-0.35, -1.05, lin(lt, d)); const late = lt / d > 0.45; show(h.rick, 0, y, 0, late ? { mood: 'shock', armL: [12, 10], armR: [12, 10], look: [Math.sin(t * 9) > 0 ? 0.8 : -0.8, 0.6] } : { mood: 'proud', armL: [40, 105], armR: [125, 95] }, 1.2, false); foam(H, t, 0, 0.1, [0.75, 0.6], 24, 0, 0.36); let k = 0; for (let i = 0; i < 60; i++) { const u = (t * 1.5 + rnd(i)) % 1; H.dr.put(k++, (rnd(i * 3) - 0.5) * 2.2, 0.03 + u * 0.12, 0.3 + rnd(i * 5) * 0.8, 3 * (1 - u) + 0.6); } H.dr.done(k); shoot(vis(h), V3(0.3, 1.6, 4.1), V3(0.15, 1.4, 3.6), V3(0, 1.0, 0), V3(0, 0.92, 0), KI(lt, d)); blit();
  }); cue(W('first', 26) + 0.15, 'gulp', { gain: 1 });
  return { shots: S, cues: CUES };
}
