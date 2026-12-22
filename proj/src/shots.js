// WHY DID SCIENTISTS LOCK PEANUT BUTTER IN A CAGE? - shot list. Sets: BUSH (B, Sydney bushland), STORE (K, sneaker store).
import * as THREE from 'three';
import { ctx, clamp, lerp, eo, eio, eob, rnd } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import { Toon, PROPS, INK } from './core/toon.js';
import { bush, store, Card, ratDraw, birdDraw, V3 } from './ratset.js';

const mix = (a, b, k) => a.clone().lerp(b, k);
const blink = (t, off = 0) => (((t + off) % 3.3) < 0.12 ? 1 : 0);
const at = (g, x, y, r, f) => { g.save(); g.translate(x, y); g.rotate(r); g.strokeStyle = INK; g.lineWidth = 6; g.lineJoin = 'round'; f(); g.restore(); };
Object.assign(PROPS, {
  spoon: (g, x, y) => at(g, x, y, -0.4, () => { g.fillStyle = '#C9D2DC'; g.beginPath(); g.roundRect(-8, -150, 16, 150, 6); g.fill(); g.stroke(); g.beginPath(); g.ellipse(0, -170, 34, 44, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#B8742E'; g.beginPath(); g.ellipse(0, -186, 40, 34, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,0.6)'; g.beginPath(); g.ellipse(-12, -196, 12, 7, -0.4, 0, 7); g.fill(); }),
  chart: (g, x, y) => at(g, x, y - 40, 0.1, () => { g.fillStyle = '#C98A4A'; g.beginPath(); g.roundRect(-80, -110, 160, 210, 10); g.fill(); g.stroke(); g.fillStyle = '#FFFFFF'; g.fillRect(-66, -92, 132, 178); g.strokeRect(-66, -92, 132, 178); g.fillStyle = '#2FCB5A'; g.fillRect(10, -60, 40, 130); g.strokeRect(10, -60, 40, 130); g.fillStyle = '#B9B4C8'; g.fillRect(-46, 10, 40, 60); g.strokeRect(-46, 10, 40, 60); }),
  shoe: (g, x, y) => at(g, x, y - 30, -0.15, () => { g.fillStyle = '#B9A98A'; g.beginPath(); g.moveTo(-90, 20); g.lineTo(-90, -50); g.quadraticCurveTo(-60, -70, -30, -40); g.quadraticCurveTo(40, -40, 90, 0); g.lineTo(90, 20); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#EDE6DA'; g.beginPath(); g.roundRect(-96, 14, 192, 26, 10); g.fill(); g.stroke(); g.strokeStyle = '#8A7A5E'; g.lineWidth = 6; g.beginPath(); g.moveTo(-60, -10); g.lineTo(40, -10); g.stroke(); }),
});

const LOOK = {
  sci: { body: '#F4F6F8', pattern: 'vest', patCol: '#DCE4EE', hat: 'none', neck: 'tie', neckCol: '#E8243C', extra: ['glasses', 'mustache'] },
  sci2: { body: '#5E8F4E', pattern: 'vest', patCol: '#3F6A34', hat: 'cap', hatCol: '#FF8A1C', neck: 'scarf', neckCol: '#FFD23E', extra: ['blush'] },
  kid: { body: '#FFD23E', pattern: 'stripes', patCol: '#2466D8', hat: 'cap', hatCol: '#E8243C', neck: 'none', extra: ['freckles'] },
  clerk: { body: '#1F1C33', pattern: 'plain', hat: 'beanie', hatCol: '#FF5FA2', neck: 'none', extra: ['glasses'] },
};

export function buildShots(E) {
  const S = [], CUES = [];
  let pending = null, scene = null, expo = 1.0;
  const add = (o) => { const dr = o.draw; o.draw = (lt, d, t, blit) => { pending = null; dr(lt, d, t, () => { flush(); blit(); }); flush(); }; S.push(o); return o; };
  const cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const W = (w, l) => Wd(w, l) - 0.05;
  const cam = camera(50);
  const B = bush(E), K = store(E);
  const shoot = (people, from, to, a1, a2, k, look = {}) => {
    const f = look.fov || 50; if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); }
    cam.position.copy(to ? mix(from, to, k) : from); const tgt = a2 ? mix(a1, a2, k) : a1; cam.up.set(0, 1, 0); cam.lookAt(tgt); if (look.roll) cam.rotateZ(look.roll);
    people.forEach((p) => p.face(cam));
    pending = { exposure: expo, sat: 1.22, warm: 0.03, bloom: 0.06, aperture: 0.0007, maxblur: 0.005, ...look, focus: look.focus ?? cam.position.distanceTo(tgt) };
  };
  const flush = () => { if (pending) { E.render(scene, cam, pending); pending = null; } };
  const P = (k) => new Toon({ ...LOOK[k], extra: [...(LOOK[k].extra || [])] }, { height: k === 'kid' ? 1.62 : 1.8 });
  const mk = (sc, ks) => { const o = {}; ks.forEach((k) => { o[k] = P(k); sc.add(o[k].group); }); return o; };
  const b = mk(B.scene, ['sci', 'sci2']);
  const k = mk(K.scene, ['kid', 'clerk']);
  const RAT = () => new Card(ratDraw, { cw: 1000, ch: 760, size: 0.46, foot: 30 });
  const rat = RAT(), rats = [RAT(), RAT(), RAT()]; B.scene.add(rat.group); rats.forEach((r) => B.scene.add(r.group));
  const krat = RAT(); K.scene.add(krat.group);
  const bird = new Card(birdDraw, { cw: 600, ch: 600, size: 0.34, foot: 20 }); B.scene.add(bird.group);
  b.rat = rat; rats.forEach((r, i) => (b['r' + i] = r)); b.bird = bird; k.rat = krat;
  const start = (X, ps, ex) => { scene = X.scene; expo = ex; X.reset(); Object.values(ps).forEach((p) => { p.group.visible = false; if (p.mesh) p.mesh.rotation.z = 0; }); };
  const inB = (tun = true) => { start(B, b, 1.0); B.tunnel.visible = tun; }, inK = () => start(K, k, 0.95);
  const show = (p, x, y, z, st) => { p.group.visible = true; p.at(x, y, z); p.set(st); return p; };
  const vis = (o) => Object.values(o).filter((p) => p.group.visible);

  const pill = (text, x, y, bg = '#FFE14A', fg = INK, sc = 1, size = 64, rot = 0) => { if (sc <= 0.01) return; ctx.save(); ctx.font = `900 ${size}px Inter`; const wd = ctx.measureText(text).width + size * 1.1; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(-wd / 2 + 6, -size * 0.72, wd, size * 1.5, size * 0.75); ctx.fill(); ctx.fillStyle = bg; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(-wd / 2, -size * 0.8, wd, size * 1.5, size * 0.75); ctx.fill(); ctx.stroke();
    ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, -size * 0.05); ctx.restore(); };
  const burst = (x, y, text, sc, col = '#FFE14A', size = 92, rot = -0.08, fg = '#FFFFFF') => { if (sc <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.beginPath();
    for (let j = 0; j < 24; j++) { const an = j / 24 * Math.PI * 2, r = j % 2 ? 150 : 205; ctx.lineTo(Math.cos(an) * r * 1.25, Math.sin(an) * r * 0.8); } ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.font = `900 ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; if (fg !== INK) { ctx.lineWidth = 14; ctx.strokeStyle = INK; ctx.strokeText(text, 0, 4); } ctx.fillStyle = fg; ctx.fillText(text, 0, 4); ctx.restore(); };
  const sparkles = (lt, pts, s0 = 1) => pts.forEach(([x, y], i) => { const kk = Math.max(0, Math.sin(lt * 5 + i * 1.3)) * s0; if (kk < 0.05) return; ctx.save(); ctx.translate(x, y); ctx.scale(kk, kk); ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); for (let j = 0; j < 8; j++) { const an = j * Math.PI / 4, r = j % 2 ? 14 : 58; ctx.lineTo(Math.cos(an) * r, Math.sin(an) * r); } ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); });
  const qmark = (x, y, sc) => { if (sc <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.font = '900 150px Inter'; ctx.textAlign = 'center'; ctx.lineWidth = 16; ctx.strokeStyle = INK; ctx.strokeText('?', 0, 0); ctx.fillStyle = '#FFE14A'; ctx.fillText('?', 0, 0); ctx.restore(); };
  const hearts = (lt, pts) => pts.forEach(([x, y], i) => { const q = (lt * 0.8 + i * 0.3) % 1, s = 0.6 + 0.4 * Math.sin(q * 3.1); ctx.save(); ctx.translate(x + Math.sin(lt * 3 + i) * 20, y - q * 160); ctx.scale(s, s); ctx.globalAlpha = clamp((1 - q) * 3); ctx.fillStyle = '#FF3B6B'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, 30); ctx.bezierCurveTo(-60, -10, -30, -50, 0, -20); ctx.bezierCurveTo(30, -50, 60, -10, 0, 30); ctx.fill(); ctx.stroke(); ctx.restore(); });
  const smell = (lt, x, y, x2, y2, a = 1) => { ctx.save(); ctx.globalAlpha = a; ctx.lineCap = 'round'; for (let i = 0; i < 3; i++) { const q = 0.35 + 0.65 * ((lt * 0.7 + i / 3) % 1); ctx.strokeStyle = '#E8A04A'; ctx.lineWidth = 14; ctx.beginPath(); for (let s = 0; s <= 1.0001; s += 0.1) { const xx = lerp(x, x2, s * q), yy = lerp(y, y2, s * q) + Math.sin(s * 9 + lt * 6 + i * 2) * 22 + (i - 1) * 26; s === 0 ? ctx.moveTo(xx, yy) : ctx.lineTo(xx, yy); } ctx.stroke(); } ctx.restore(); };
  const stars = (n, x, y, sc) => { if (sc <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(-404, -86, 820, 172, 86); ctx.fill(); ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(-410, -94, 820, 172, 86); ctx.fill(); ctx.stroke();
    for (let i = 0; i < 5; i++) { ctx.save(); ctx.translate(-320 + i * 160, -8); const kk = clamp(n - i); ctx.scale(0.6 + 0.4 * kk, 0.6 + 0.4 * kk); ctx.fillStyle = kk > 0 ? '#FFC21A' : '#D8D4E0'; ctx.beginPath(); for (let j = 0; j < 10; j++) { const an = -Math.PI / 2 + j * Math.PI / 5, r = j % 2 ? 26 : 64; ctx.lineTo(Math.cos(an) * r, Math.sin(an) * r); } ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); } ctx.restore(); };
  const pop = (lt, dd = 0) => eob(clamp((lt - dd) / 0.18));
  const Kk = (lt, dd) => eo(clamp(lt / dd)), KI = (lt, dd) => eio(clamp(lt / dd));
  const TAG = (sc) => { pill('PEANUT BUTTER...', 540, 160, '#FFFFFF', INK, sc, 66, -0.03); pill('LOCKED UP?!', 540, 285, '#E8243C', '#FFFFFF', sc, 96, -0.03); };
  const RS = (t, o = {}) => ({ phase: t * 6, blink: blink(t, 0.7), ...o });

  // 0 · Scientists just locked peanut butter...
  add({ id: 'F00', at: 0, note: 'FRAME 0: rat rearing against the cage, nose squished, drooling at the PB ball; laughing scientist with PB spoon; tag', draw(lt, d, t, blit) {
    inB(false); B.cage.position.set(0.12, 0, 0.55); B.jar.visible = false;
    show(rat, -0.2, 0, 0.6, RS(t, { mood: 'greedy', rear: 0.55, paw: 1, squish: 0.6 + 0.4 * Math.sin(t * 7), drool: 1, tears: 1, look: [0.8, 0] }));
    show(b.sci, 0.42, 0, -0.55, { mood: 'laugh', legs: 'stand', armR: [150 + Math.sin(t * 9) * 10, 20], holdR: PROPS.key, armL: [40, 40], bob: Math.sin(t * 20) * 5, blink: 0, look: [-0.7, 0.6], v: 'k' });
    shoot(vis(b), V3(-0.06, 0.5, 2.1), V3(-0.04, 0.5, 1.92), V3(0.0, 0.66, 0.4), null, Kk(lt, d), { fov: 54, roll: 0.03, aperture: 0.0005 }); blit(); TAG(1);
  } });
  cue(0.05, 'squeak', { gain: 0.55 });
  add({ id: 'F01', at: 0.78, note: 'macro: rat nose through the mesh, tongue out, PB just out of reach', draw(lt, d, t, blit) {
    inB(false); B.cage.position.set(0.16, 0, 0.6); show(rat, -0.2 + Math.abs(Math.sin(t * 10)) * 0.04, 0, 0.62, RS(t, { mood: 'greedy', rear: 0.6, paw: 1, squish: 1, drool: 1, tongue: 1, look: [1, 0] }));
    shoot([rat], V3(-0.15, 0.4, 1.6), V3(-0.1, 0.4, 1.45), V3(0.0, 0.3, 0.6), null, Kk(lt, d), { fov: 50, aperture: 0.0016 }); blit(); TAG(1 - clamp((lt - 0.3) / 0.2));
  } });
  // 1 · in a CAGE.
  add({ id: 'F02', at: cut(1), note: 'scientist slams the lid shut, CLICK; rat recoils', draw(lt, d, t, blit) {
    inB(false); B.cage.position.set(0.1, 0, 0.3); const c = W('cage', 1) - L(1) + 0.06, kl = eob(clamp((lt - c + 0.25) / 0.25)); B.lid.rotation.x = -1.6 * (1 - kl);
    show(b.sci, 0.2, 0, -0.35, { mood: kl > 0.8 ? 'smug' : 'sly', legs: 'sit', armR: [lerp(150, 70, kl), 60], armL: [30, 20], blink: 0, look: [-0.2, 0.9] });
    show(rat, -0.5, 0, 0.45, RS(t, { mood: kl > 0.8 ? 'shock' : 'greedy', look: [0.8, -0.3] }));
    shoot(vis(b), V3(-0.45, 0.72, 1.55), V3(-0.4, 0.72, 1.4), V3(-0.12, 0.45, 0.25), null, Kk(lt, d), { fov: 54 }); blit(); burst(760, 360, 'CLICK!', pop(lt, c), '#FFE14A', 92, 0.08, INK);
  } });
  cue(W('cage', 1) + 0.06, 'clunk', { gain: 0.75 });
  // 2 · In front of a hungry rat.
  add({ id: 'F03', at: cut(2), note: 'rat close, sad hungry eyes, tongue; GRRRUMBLE', draw(lt, d, t, blit) {
    inB(false); B.cage.position.set(0.25, 0, 0.3); show(rat, -0.05, 0, 0.35, RS(t, { mood: 'sad', tears: 1, tongue: 1, look: [1, -0.2] }));
    shoot([rat], V3(-0.35, 0.28, 1.05), V3(-0.28, 0.3, 0.92), V3(0.0, 0.2, 0.35), null, Kk(lt, d), { fov: 50, aperture: 0.0014 }); blit();
    pill('GRRRUMBLE', 540, 300, '#FFFFFF', INK, pop(lt, 0.4), 70, Math.sin(t * 30) * 0.03);
  } });
  cue(L(2) + 0.45, 'rumble', { gain: 0.5, dur: 0.6 });
  // 3 · But why?
  add({ id: 'F04', at: cut(3), note: 'scientists fist-bump over the cage; rat stares up; ? marks', draw(lt, d, t, blit) {
    inB(false); B.cage.position.set(0.25, 0, 0.3);
    show(b.sci, -0.35, 0, -0.2, { mood: 'smug', armR: [110, 40], armL: [20, 20], blink: 0, look: [0.6, 0] }); show(b.sci2, 0.75, 0, -0.35, { mood: 'laugh', armL: [110, 40], armR: [20, 20], blink: 0, look: [-0.6, 0] });
    show(rat, 0.15, 0, 0.75, RS(t, { mood: 'shock', look: [0, -1] }));
    shoot(vis(b), V3(0.15, 0.9, 3.0), V3(0.15, 1.05, 2.8), V3(0.2, 0.85, 0), null, Kk(lt, d), { fov: 56 }); blit(); qmark(220, 330, pop(lt, 0.05)); qmark(860, 300, pop(lt, 0.2));
  } });
  cue(L(3), 'boing', { gain: 0.35 });
  // 4 · In the bush around Sydney,
  add({ id: 'F05', at: cut(4), note: 'crane down from the gum canopy to the bush floor; SYDNEY pill', draw(lt, d, t, blit) {
    inB(); B.cage.visible = false; B.tunnel.visible = false;
    show(rat, -0.6 + lt * 0.5, 0, 0.2, RS(t, { mood: 'smug', run: 0.6, phase: t * 9, look: [0.6, 0] }));
    shoot(vis(b), V3(1.0, 3.6, 3.6), V3(0.2, 0.6, 1.5), V3(-0.5, 3.0, -3), V3(-0.25, 0.25, 0.2), KI(lt, d), { fov: 58 }); blit(); pill('SYDNEY, AUSTRALIA', 540, 250, '#2466D8', '#FFFFFF', pop(lt, 0.2), 64);
  } });
  cue(L(4) + 0.1, 'chirp', { gain: 0.45, dur: 1.0 });
  // 5 · black rats are a nightmare.
  add({ id: 'F06', at: cut(5), note: 'rat struts along the log, smug; PEST', draw(lt, d, t, blit) {
    inB(); B.cage.visible = false; B.tunnel.visible = false;
    show(rat, -1.9 + lt * 0.35, 0.46, -1.35, RS(t, { mood: 'smug', run: 0.4, phase: t * 8, look: [0.5, 0] }));
    shoot([rat], V3(-1.5, 0.72, -0.45), V3(-1.45, 0.72, -0.55), V3(-1.72 + lt * 0.3, 0.62, -1.35), null, Kk(lt, d), { fov: 50 }); blit(); burst(540, 330, 'PEST!', pop(lt, W('nightmare', 5) - L(5)), '#E8243C', 110, -0.06);
  } });
  cue(W('nightmare', 5), 'stamp', { gain: 0.6 });
  // 6 · They raid nests.
  add({ id: 'F07', at: cut(6), note: 'rat creeps along the branch to the nest; fairy-wren shrieks', draw(lt, d, t, blit) {
    inB(false); const nx = -2.0, ny = 1.55, nz = -2.9; const kq = eo(clamp(lt / 0.6));
    show(rat, nx - 0.55 + kq * 0.3, ny + 0.02, nz, RS(t, { mood: 'sly', run: 0.6, phase: t * 9, look: [1, 0] }));
    show(bird, nx + 0.35, ny + 0.03, nz + 0.05, { mood: 'shock', flap: 1, phase: t * 8, flip: true });
    shoot([rat, bird], V3(nx + 0.2, ny + 0.45, nz + 1.6), V3(nx + 0.12, ny + 0.4, nz + 1.4), V3(nx + 0.05, ny + 0.18, nz), null, Kk(lt, d), { fov: 52 }); blit();
  } });
  cue(L(6) + 0.2, 'chirp', { gain: 0.6, dur: 0.6 });
  // 7 · They eat the eggs.
  add({ id: 'F08', at: cut(7), note: 'rat with a blue egg in its mouth; angry bird flapping', draw(lt, d, t, blit) {
    inB(false); const nx = -2.0, ny = 1.55, nz = -2.9; B.nest.eggs[0].visible = false; B.nest.eggs[1].visible = lt < 0.4;
    show(rat, nx - 0.2, ny + 0.02, nz + 0.02, RS(t, { mood: 'happy', egg: 1, look: [0.6, 0] }));
    show(bird, nx + 0.3, ny + 0.03 + Math.abs(Math.sin(t * 8)) * 0.05, nz + 0.05, { mood: 'angry', flap: 1, phase: t * 9, flip: true });
    shoot([rat, bird], V3(nx + 0.2, ny + 0.32, nz + 1.25), V3(nx + 0.15, ny + 0.33, nz + 1.12), V3(nx + 0.08, ny + 0.18, nz), null, Kk(lt, d), { fov: 50, roll: -0.04 }); blit();
  } });
  cue(L(7) + 0.3, 'crack', { gain: 0.6 });
  // 8 · So scientists want them in traps.
  add({ id: 'F09', at: cut(8), note: 'scientists set the bright green tunnel down; clipboard', draw(lt, d, t, blit) {
    inB(); B.cage.visible = false; const kq = eo(clamp(lt / 0.5)); B.tunnel.position.set(0, (1 - kq) * 0.6, 0);
    show(b.sci, -0.2, 0, -0.45, { mood: 'happy', legs: 'sit', armL: [60, 30], armR: [60, 30], blink: blink(t), look: [0, 0.9] }); show(b.sci2, 1.0, 0, -0.7, { mood: 'smug', armR: [90, 40], holdR: PROPS.chart, armL: [20, 20], blink: 0, v: 'c' });
    shoot(vis(b), V3(0.9, 1.3, 2.3), V3(0.7, 1.2, 2.1), V3(0.2, 0.4, -0.2), null, Kk(lt, d), { fov: 54 }); blit(); pill('TUNNEL', 540, 260, '#2FCB5A', '#FFFFFF', pop(lt, W('tunnels', 8) - L(8)), 90);
  } });
  cue(L(8) + 0.5, 'thud', { gain: 0.5 });
  // 9 · Problem?
  add({ id: 'F10', at: cut(9), note: 'rat peeks at the tunnel, eyes narrow', draw(lt, d, t, blit) {
    inB(); B.cage.visible = false; show(rat, 0.8, 0, 0.35, RS(t, { mood: 'sus', look: [-1, 0], flip: true }));
    shoot([rat], V3(1.6, 0.3, 1.2), V3(1.5, 0.3, 1.05), V3(0.6, 0.22, 0.2), null, Kk(lt, d), { fov: 50 }); blit(); pill('PROBLEM:', 540, 260, '#FFFFFF', INK, pop(lt, 0.05), 80);
  } });
  // 10 · Rats hate anything new.
  add({ id: 'F11', at: cut(10), note: 'rat sniffs the tunnel mouth, leaps back in shock', draw(lt, d, t, blit) {
    inB(); B.cage.visible = false; const jump = clamp((lt - 0.55) / 0.2), back = eo(jump);
    show(rat, 0.75 + back * 0.35, Math.sin(jump * Math.PI) * 0.15, 0.05, RS(t, { mood: jump > 0 ? 'shock' : 'sniff', look: [-1, 0], flip: true, phase: t * 6 }));
    shoot([rat], V3(1.0, 0.38, 1.3), V3(0.98, 0.4, 1.15), V3(0.85, 0.22, 0), null, Kk(lt, d), { fov: 52 }); blit(); burst(760, 330, 'NEW?!', pop(lt, 0.55), '#FFE14A', 100, 0.06, INK);
  } });
  cue(L(10) + 0.55, 'boing', { gain: 0.45 });
  // 11 · A weird tunnel in the woods?
  add({ id: 'F12', at: cut(11), note: 'low angle past the tunnel: rat squints, suspicious', draw(lt, d, t, blit) {
    inB(); B.cage.visible = false; show(rat, 1.2, 0, 0.1, RS(t, { mood: 'sus', look: [-1, 0.1], flip: true }));
    shoot([rat], V3(-0.4, 0.22, 0.9), V3(-0.25, 0.24, 0.8), V3(1.1, 0.25, 0.1), null, Kk(lt, d), { fov: 48 }); blit();
  } });
  // 12 · Nope.
  add({ id: 'F13', at: cut(12), note: 'rat walks off; NOPE', draw(lt, d, t, blit) {
    inB(); B.cage.visible = false; show(rat, 1.3 + lt * 0.6, 0, 0.1, RS(t, { mood: 'smug', run: 0.5, phase: t * 9, look: [1, 0] }));
    shoot([rat], V3(0.9, 0.45, 1.3), null, V3(1.4 + lt * 0.4, 0.2, 0.1), null, 0, { fov: 50 }); blit(); burst(540, 320, 'NOPE.', pop(lt, 0.02), '#E8243C', 120, -0.05);
  } });
  cue(L(12), 'pop', { gain: 0.6 });
  // 13 · So the team stole a trick...
  add({ id: 'F14', at: cut(13), note: 'scientist sly grin, finger up, sparkle', draw(lt, d, t, blit) {
    inB(); B.cage.visible = false; show(b.sci, 0, 0, -0.5, { mood: 'sly', armR: [150, 0], armL: [20, 20], blink: 0, look: [0.3, -0.2] });
    shoot([b.sci], V3(0.35, 1.5, 0.95), V3(0.25, 1.52, 0.75), V3(0, 1.45, -0.5), null, Kk(lt, d), { fov: 50 }); blit(); sparkles(lt, [[820, 380], [250, 520]], 1.1);
  } });
  cue(L(13) + 0.3, 'sparkle', { gain: 0.5, dur: 0.6 });
  // 14 · from the MALL.
  add({ id: 'F15', at: cut(14), note: 'STORE: glide into the neon sneaker store; THE MALL', draw(lt, d, t, blit) {
    inK(); show(k.kid, 0.0, 0, 1.4 - lt * 0.8, { mood: 'happy', legs: 'walk', phase: t * 9, armL: [20, 20], armR: [20, 20], blink: 0 });
    shoot(vis(k), V3(0.4, 1.9, 5.2), V3(0.1, 1.6, 4.2), V3(-0.3, 1.3, -2), null, KI(lt, d), { fov: 54 }); blit(); pill('THE MALL', 540, 250, '#FF5FA2', '#FFFFFF', pop(lt, W('mall', 14) - L(14)), 100);
  } });
  cue(W('mall', 14), 'ding', { gain: 0.55 });
  // 15 · You know when the sneakers you want are sold out...
  add({ id: 'F16', at: cut(15), note: 'kid rushes at the GOLD pair', draw(lt, d, t, blit) {
    inK(); const kq = eo(clamp(lt / 0.8)); show(k.kid, lerp(0.3, 0.0, kq), 0, lerp(0.6, -1.25, kq), { mood: 'happy', legs: kq < 1 ? 'run' : 'stand', phase: t * 12, armL: [140, 20], armR: [140, 20], blink: 0, look: [-0.5, -0.2] });
    shoot(vis(k), V3(1.0, 1.5, 1.6), V3(0.7, 1.45, 1.2), V3(-0.7, 1.15, -1.6), null, Kk(lt, d), { fov: 52 }); blit(); sparkles(lt, [[300, 600], [520, 520]], 1);
  } });
  add({ id: 'F17', at: W('sold', 15), note: 'SOLD OUT sign slams down; kid face crumples', draw(lt, d, t, blit) {
    inK(); const kq = eob(clamp(lt / 0.2)); K.sold.visible = true; K.sold.position.set(-0.9, lerp(2.6, 1.78, kq), -2.08);
    show(k.kid, -0.35, 0, -1.0, { mood: kq > 0.6 ? 'sad' : 'happy', tears: kq > 0.6 ? 1 : 0, armL: [kq > 0.6 ? 20 : 140, 20], armR: [kq > 0.6 ? 20 : 140, 20], blink: 0, look: [-0.6, 0] });
    shoot(vis(k), V3(-0.2, 1.4, 1.0), V3(-0.25, 1.42, 0.85), V3(-0.65, 1.3, -1.6), null, Kk(lt, d), { fov: 50 }); blit();
  } });
  cue(W('sold', 15), 'stamp', { gain: 0.7 });
  // 16 · and suddenly the pair next to them looks... amazing?
  add({ id: 'F18', at: cut(16), note: 'kid turns to the plain beige pair; the spotlight slides onto it', draw(lt, d, t, blit) {
    inK(); K.sold.visible = true; const kq = clamp(lt / d); K.halo.position.set(lerp(-0.9, 0.75, kq), 1.35, -2.25);
    show(k.kid, 0.05, 0, -1.0, { mood: kq > 0.5 ? 'shock' : 'sad', armL: [20, 20], armR: [20, 20], blink: 0, look: [lerp(-0.8, 0.8, kq), 0] });
    shoot(vis(k), V3(-0.4, 1.35, 1.2), V3(-0.1, 1.35, 1.0), V3(0.2, 1.2, -1.7), null, KI(lt, d), { fov: 54 }); blit(); if (kq > 0.6) sparkles(lt, [[820, 700], [700, 560]], 1);
  } });
  add({ id: 'F19', at: W('amazing', 16), note: 'kid hugs the plain sneaker, hearts', draw(lt, d, t, blit) {
    inK(); K.sold.visible = true; K.plainPair.visible = false; show(k.kid, 0.4, 0, -1.2, { mood: 'laugh', armL: [100, 60], armR: [100, 60], holdR: PROPS.shoe, blink: 0, bob: Math.sin(t * 18) * 6, v: 'sh' });
    shoot([k.kid], V3(0.55, 1.45, 0.4), V3(0.5, 1.45, 0.25), V3(0.4, 1.3, -1.2), null, Kk(lt, d), { fov: 50 }); blit(); hearts(lt, [[260, 560], [820, 520], [740, 760]]);
  } });
  cue(W('amazing', 16), 'sparkle', { gain: 0.6, dur: 0.7 });
  // 17 · That's called a phantom decoy.
  add({ id: 'F20', at: cut(17), note: 'gold pair behind SOLD OUT, glow, camera orbits; PHANTOM DECOY', draw(lt, d, t, blit) {
    inK(); K.sold.visible = true; K.halo.scale.setScalar(1.3); const an = 0.3 + lt * 0.25;
    shoot([], V3(-0.9 + Math.sin(an) * 1.8, 1.5, -1.8 + Math.cos(an) * 1.8), null, V3(-0.9, 1.45, -1.9), null, 0, { fov: 46, bloom: 0.14 }); blit(); K.halo.scale.setScalar(1);
    pill('PHANTOM', 540, 230, '#8C4FC9', '#FFFFFF', pop(lt, W('phantom', 17) - L(17)), 96, -0.04); pill('DECOY', 540, 370, '#FFE14A', INK, pop(lt, W('decoy', 17) - L(17)), 96, -0.04);
  } });
  cue(W('phantom', 17), 'ding', { gain: 0.5 });
  // 18 · What you can't have...
  add({ id: 'F21', at: cut(18), note: 'kid reaches for the gold pair, smug clerk blocks', draw(lt, d, t, blit) {
    inK(); K.sold.visible = true; show(k.kid, -0.6, 0, -1.0, { mood: 'sad', armL: [120, 40], armR: [40, 40], blink: 0, look: [-0.5, 0] }); show(k.clerk, -1.45, 0, -1.6, { mood: 'smug', armL: [100, 30], armR: [20, 20], blink: 0, look: [0.6, 0] });
    shoot(vis(k), V3(0.3, 1.45, 1.3), V3(0.15, 1.4, 1.1), V3(-0.9, 1.25, -1.5), null, Kk(lt, d), { fov: 52 }); blit();
  } });
  // 19 · makes what you CAN have feel like a win.
  add({ id: 'F22', at: cut(19), note: 'kid at the register, fist pump with the plain sneaker; WIN', draw(lt, d, t, blit) {
    inK(); K.sold.visible = true; K.plainPair.visible = false;
    show(k.kid, 1.75, 0, 0.1, { mood: 'laugh', armL: [160, 10], armR: [90, 50], holdR: PROPS.shoe, legs: lt > 0.4 ? 'jump' : 'stand', bob: lt > 0.4 ? -Math.abs(Math.sin(t * 9)) * 30 : 0, blink: 0, v: 'sh' }); show(k.clerk, 2.9, 0, -1.3, { mood: 'tired', armL: [30, 30], armR: [30, 30], blink: blink(t) });
    shoot(vis(k), V3(1.3, 1.4, 2.6), V3(1.45, 1.35, 2.3), V3(2.2, 1.2, -0.5), null, Kk(lt, d), { fov: 54 }); blit(); burst(540, 320, 'WIN!', pop(lt, W('win', 19) - L(19)), '#2FCB5A', 120, -0.06);
  } });
  cue(W('win', 19), 'ding', { gain: 0.6 });
  // 20 · Peanut butter, locked up... right by the tunnel.
  add({ id: 'F23', at: cut(20), note: 'BUSH: scientist sets the PB cage at the tunnel entrance', draw(lt, d, t, blit) {
    inB(); const kq = eo(clamp(lt / 0.6)); B.cage.position.set(0.68, (1 - kq) * 0.5, 0);
    show(b.sci, 1.05, 0, -0.45, { mood: 'sly', legs: 'sit', armL: [70, 30], armR: [70, 30], blink: 0, look: [-0.5, 0.8] });
    shoot(vis(b), V3(-0.6, 1.5, 1.6), V3(-0.3, 1.1, 1.5), V3(0.35, 0.2, 0), null, KI(lt, d), { fov: 54 }); blit(); pill('LOCKED', 380, 1000, '#E8243C', '#FFFFFF', pop(lt, 0.6), 66, -0.06); pill('TUNNEL', 760, 820, '#2FCB5A', '#FFFFFF', pop(lt, W('tunnel', 20) - L(20)), 66, 0.05);
  } });
  cue(L(20) + 0.55, 'clunk', { gain: 0.5 });
  // 21 · The rat smells it.
  add({ id: 'F24', at: cut(21), note: 'rat nose up, sniffing, smell wisps', draw(lt, d, t, blit) {
    inB(); show(rat, 1.5, 0, 0.15, RS(t, { mood: 'sniff', look: [-1, -0.3], flip: true, phase: t * 6 }));
    shoot([rat], V3(1.75, 0.3, 0.95), V3(1.7, 0.32, 0.85), V3(1.25, 0.25, 0.1), null, Kk(lt, d), { fov: 50 }); blit(); smell(t, 120, 1050, 700, 900, 1);
  } });
  cue(L(21) + 0.1, 'inhale', { gain: 0.5, dur: 0.6 });
  // 22 · Wants it.
  add({ id: 'F25', at: cut(22), note: 'rat rearing on the cage, $-eyes, drool', draw(lt, d, t, blit) {
    inB(); show(rat, 1.08, 0, 0.05, RS(t, { mood: 'greedy', rear: 1, paw: 1, drool: 1, look: [-1, 0], flip: true }));
    shoot([rat], V3(1.15, 0.42, 1.25), V3(1.12, 0.43, 1.12), V3(1.12, 0.36, 0), null, Kk(lt, d), { fov: 50, roll: 0.04 }); blit();
  } });
  // 23 · Can't have it.
  add({ id: 'F26', at: cut(23), note: 'rat paws at the mesh, nose squished, tears', draw(lt, d, t, blit) {
    inB(); show(rat, 1.02, 0, 0.05, RS(t, { mood: 'sad', rear: 1, paw: 1, squish: 1, tears: 1, look: [-1, 0], flip: true }));
    shoot([rat], V3(0.85, 0.42, 1.2), V3(0.9, 0.43, 1.08), V3(1.08, 0.34, 0), null, Kk(lt, d), { fov: 50 }); blit(); burst(540, 330, 'NOPE.', pop(lt, 0.25), '#E8243C', 96, 0.05);
  } });
  cue(L(23) + 0.2, 'clunk', { gain: 0.4 });
  // 24 · And the boring snack inside the tunnel?
  add({ id: 'F27', at: cut(24), note: 'dolly INTO the green tunnel: one plain grey pellet', draw(lt, d, t, blit) {
    inB(); B.cage.visible = false;
    shoot([], V3(0.95, 0.19, 0.05), V3(0.55, 0.18, 0.02), V3(-0.15, 0.06, 0), null, KI(lt, d), { fov: 60, exposure: 1.35 }); blit(); pill('BORING', 540, 300, '#B9B4C8', INK, pop(lt, W('boring', 24) - L(24)), 90, -0.04);
  } });
  // 25 · Suddenly... five stars.
  add({ id: 'F28', at: cut(25), note: 'rat dives into the tunnel, rays; 5 stars', draw(lt, d, t, blit) {
    inB(); const go = clamp((lt - 0.45) / 0.45); B.rays.visible = go > 0; B.rays.position.set(0.5, 0.25, -0.2); B.rays.rotation.z = t;
    show(rat, lerp(1.0, 0.25, eio(go)), Math.sin(go * Math.PI) * 0.12, 0, RS(t, { mood: go > 0 ? 'love' : 'sus', run: go > 0 ? 1 : 0, phase: t * 14, look: [-1, 0], flip: true }));
    shoot([rat], V3(0.9, 0.5, 1.4), V3(0.8, 0.45, 1.25), V3(0.5, 0.18, 0), null, Kk(lt, d), { fov: 52 }); blit(); stars(5 * clamp((lt - W('five', 25) + L(25) + 0.1) / 0.22), 540, 300, pop(lt, W('five', 25) - L(25) - 0.1));
  } });
  cue(L(25) + 0.5, 'boing', { gain: 0.5 }); cue(W('five', 25), 'sparkle', { gain: 0.6, dur: 0.8 });
  // 26 · Rats were eighty-three percent more likely to walk in.
  add({ id: 'F29', at: cut(26), note: 'rats queue into the tunnel, scientists cheer; +83%', draw(lt, d, t, blit) {
    inB(); [rat, ...rats].forEach((r, i) => show(r, 1.0 + i * 0.42 - ((lt * 0.4) % 0.42), 0, 0.05 + (i % 2) * 0.12, RS(t + i, { mood: 'happy', run: 0.6, phase: t * 10 + i, look: [-1, 0], flip: true })));
    show(b.sci, 0.6, 0, -1.2, { mood: 'laugh', armR: [110, 40], holdR: PROPS.chart, armL: [150, 10], blink: 0, bob: Math.sin(t * 16) * 8, v: 'c' }); show(b.sci2, -0.4, 0, -0.9, { mood: 'happy', armL: [160, 10], armR: [160, 10], blink: 0 });
    shoot(vis(b), V3(1.45, 0.75, 1.8), V3(1.35, 0.8, 1.65), V3(0.9, 0.55, -0.4), null, Kk(lt, d), { fov: 56 }); blit(); burst(540, 300, '+83%', pop(lt, W('eighty-three', 26) - L(26)), '#2FCB5A', 130, -0.05);
  } });
  cue(W('eighty-three', 26), 'ding', { gain: 0.6 });
  // 27 · Same trick. Same brain.
  add({ id: 'F30', at: cut(27), note: 'STORE: kid hugs the sneaker, rat on the bench hugs a pellet; same pose', draw(lt, d, t, blit) {
    inK(); K.sold.visible = true; K.plainPair.visible = false; show(k.kid, -2.35, 0, -0.35, { mood: 'laugh', armL: [100, 60], armR: [100, 60], holdR: PROPS.shoe, blink: 0, v: 'sh' });
    show(krat, -3.1, 0.45, -0.55, RS(t, { mood: 'love', look: [0.5, 0] }));
    shoot(vis(k), V3(-2.6, 1.2, 1.7), V3(-2.65, 1.15, 1.5), V3(-2.75, 0.8, -0.5), null, Kk(lt, d), { fov: 54 }); blit(); pill('WORKS ON US', 540, 260, '#FFE14A', INK, pop(lt, W('works', 27) - L(27)), 90); hearts(lt, [[260, 900], [700, 500]]);
  } });
  cue(W('works', 27), 'pop', { gain: 0.5 });
  // 28 · So what did YOU buy...
  add({ id: 'F31', at: cut(28), note: 'kid points at the viewer, sly', draw(lt, d, t, blit) {
    inK(); K.sold.visible = true; show(k.kid, -0.2, 0, -0.3, { mood: 'sly', armR: [90, 0], armL: [20, 10], blink: 0, look: [0, 0], lean: 6 });
    shoot([k.kid], V3(-0.05, 1.45, 1.1), V3(-0.1, 1.45, 0.8), V3(-0.2, 1.38, -0.3), null, Kk(lt, d), { fov: 50 }); blit();
  } });
  // 29 · because the one you wanted was sold out?
  add({ id: 'F32', at: cut(29), note: 'pull back: kid + rat look at camera by the SOLD OUT pedestal; ?', draw(lt, d, t, blit) {
    inK(); K.sold.visible = true; show(k.kid, -0.15, 0, -0.9, { mood: 'happy', armL: [30, 20], armR: [100, 60], holdR: PROPS.shoe, blink: blink(t), look: [0, 0], v: 'sh' });
    show(krat, -0.1, 1.6, -0.86, RS(t, { mood: 'smug', look: [-0.4, 0.3], flip: true }));
    shoot(vis(k), V3(0.1, 1.2, 0.9), V3(0.2, 1.4, 2.2), V3(-0.3, 0.9, -1.2), null, KI(lt, d), { fov: 54 }); blit(); qmark(840, 330, pop(lt, 0.5)); qmark(230, 360, pop(lt, 0.8));
  } });
  cue(L(29) + 0.5, 'pop', { gain: 0.5 });
  return { shots: S, cues: CUES };
}
