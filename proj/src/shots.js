// WHY DID THIS AIRPORT HIRE 20 PIGS? - shot list. One set: AIRFIELD (beet field beside runway 18C) + a COCKPIT group dropped into it.
import * as THREE from 'three';
import { ctx, clamp, lerp, eo, eio, eob, rnd } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import { Toon, PROPS, INK } from './core/toon.js';
import { airfield, cockpit, Card, pigDraw, gooseDraw, V3 } from './pigset.js';

const mix = (a, b, k) => a.clone().lerp(b, k);
const talk = (t, on = 1) => (on ? 0.25 + 0.75 * Math.abs(Math.sin(t * 13)) * (0.6 + 0.4 * Math.sin(t * 5.3)) : 0);
const blink = (t, off = 0) => (((t + off) % 3.3) < 0.12 ? 1 : 0);
const at = (g, x, y, r, f) => { g.save(); g.translate(x, y); g.rotate(r); g.strokeStyle = INK; g.lineWidth = 6; g.lineJoin = 'round'; f(); g.restore(); };
Object.assign(PROPS, {
  binoc: (g, x, y) => at(g, x, y - 40, 0, () => { g.fillStyle = '#2A2E38'; [-26, 26].forEach((dx) => { g.beginPath(); g.roundRect(dx - 20, -50, 40, 80, 10); g.fill(); g.stroke(); g.fillStyle = '#7FD0FF'; g.beginPath(); g.arc(dx, -50, 14, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#2A2E38'; }); g.fillRect(-8, -20, 16, 20); }),
  radio: (g, x, y) => at(g, x, y - 40, -0.2, () => { g.fillStyle = '#2A2E38'; g.beginPath(); g.roundRect(-22, -60, 44, 90, 8); g.fill(); g.stroke(); g.fillRect(8, -100, 8, 44); g.fillStyle = '#3FD36A'; g.fillRect(-12, -46, 24, 18); }),
  lever: (g, x, y) => at(g, x, y - 20, -0.5, () => { g.fillStyle = '#C9D2DC'; g.beginPath(); g.roundRect(-8, -120, 16, 130, 6); g.fill(); g.stroke(); g.fillStyle = '#E8243C'; g.beginPath(); g.arc(0, -125, 18, 0, 7); g.fill(); g.stroke(); }),
});

const LOOK = {
  farmer: { body: '#3FA34D', pattern: 'overalls', patCol: '#2466D8', hat: 'cap', hatCol: '#E8243C', neck: 'scarf', neckCol: '#FFD23E', extra: ['mustache'] },
  boss: { body: '#FF8A1C', pattern: 'vest', patCol: '#E8F04A', hat: 'helmet', hatCol: '#FFFFFF', neck: 'tie', neckCol: '#2466D8', extra: ['glasses'] },
  pilot: { body: '#1F3A7A', pattern: 'uniform', patCol: '#FFD23E', hat: 'mailcap', hatCol: '#1F3A7A', neck: 'tie', neckCol: '#E8243C', extra: [] },
};

export function buildShots(E) {
  const S = [], CUES = [];
  let pending = null, scene = null, expo = 1.0;
  const add = (o) => { const dr = o.draw; o.draw = (lt, d, t, blit) => { pending = null; dr(lt, d, t, () => { flush(); blit(); }); flush(); }; S.push(o); return o; };
  const cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const W = (w, l) => Wd(w, l) - 0.05;
  const cam = camera(50);
  const A = airfield(E), C = cockpit(); C.position.set(30, 3.0, 10); A.scene.add(C);
  const shoot = (people, from, to, a1, a2, k, look = {}) => {
    const f = look.fov || 50; if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); }
    cam.position.copy(mix(from, to, k)); const tgt = a2 ? mix(a1, a2, k) : a1; cam.up.set(0, 1, 0); cam.lookAt(tgt); if (look.roll) cam.rotateZ(look.roll);
    people.forEach((p) => p.face(cam));
    pending = { exposure: expo, sat: 1.22, warm: 0.03, bloom: 0.08, aperture: 0.0007, maxblur: 0.005, ...look, focus: look.focus ?? cam.position.distanceTo(tgt) };
  };
  const flush = () => { if (pending) { E.render(scene, cam, pending); pending = null; } };
  const P = (k, h = 1.78) => new Toon({ ...LOOK[k], extra: [...(LOOK[k].extra || [])] }, { height: h });
  const farmer = P('farmer'), boss = P('boss'), pilot = P('pilot');
  const PIGS = Array.from({ length: 9 }, () => new Card(pigDraw, { cw: 1000, ch: 720, size: 1.05, foot: 30 }));
  const GEESE = Array.from({ length: 7 }, () => new Card(gooseDraw, { cw: 900, ch: 900, size: 0.95, foot: 30 }));
  const TOONS = [farmer, boss, pilot], CARDS = [...PIGS, ...GEESE], ALL = [...TOONS, ...CARDS];
  ALL.forEach((p) => A.scene.add(p.group));
  const people = (list) => list.filter((p) => p.group.visible);
  const inA = () => { scene = A.scene; expo = 1.0; A.reset(); C.alarm(0); C.dash.visible = C.scr.visible = true; TOONS.forEach((p) => { p.group.visible = false; p.mesh.rotation.z = 0; }); CARDS.forEach((p) => { p.group.visible = false; p.mesh.rotation.z = 0; p.mesh.position.y = 0; p.blob.visible = true; }); };
  const show = (p, x, y, z, st) => { p.group.visible = true; p.at(x, y, z); p.set(st); return p; };
  const toScreen = (v) => { cam.updateMatrixWorld(); const p = v.clone().project(cam); return [(p.x + 1) / 2 * 1080, (1 - p.y) / 2 * 1920]; };
  const pig = (i, x, z, st = {}, y = 0) => { const p = show(PIGS[i], x, y, z, st); p.blob.visible = y < 0.2; return p; };
  const goose = (i, x, y, z, st = {}) => { const g = show(GEESE[i], x, y, z, st); g.blob.visible = y < 0.2; return g; };
  const RUN = (t, i = 0, ov = {}) => ({ run: 1, phase: t * 15 + i * 1.7, mood: 'happy', vest: true, dust: 1, ...ov });
  const herd = (t, x0, z0, spd, n = 6, ov = {}) => { for (let i = 0; i < n; i++) pig(i, x0 + t * spd - (i % 3) * 1.4 - Math.floor(i / 3) * 0.7 + rnd(i) * 0.5, z0 + (i % 3) * 1.1 - 1.1 + rnd(i * 3) * 0.4, RUN(t, i, { flip: spd < 0, mood: ['happy', 'smug', 'happy', 'shock', 'happy', 'wink'][i % 6], ...ov })); };
  const flock = (t, cx, cy, cz, n = 5, ov = {}) => { const pts = [[0, 0], [-1.3, -0.5], [1.3, -0.5], [-2.6, -1.0], [2.6, -1.0], [-3.9, -1.5], [3.9, -1.5]]; for (let i = 0; i < n; i++) goose(i, cx + pts[i][1] * 1.2, cy + pts[i][1] * 0.4 + Math.sin(t * 3 + i) * 0.08, cz + pts[i][0], { pose: 'fly', phase: t * 7 + i, mood: i === 0 ? 'angry' : 'calm', ...ov }); };
  const jetAir = (x, y, pitch = 0.18) => { A.jet.position.set(x, y, -26); A.jet.rotation.z = pitch; A.jet.gear.visible = false; };

  // ── 2D overlays (from the kit) ──
  const pill = (text, x, y, bg = '#FFE14A', fg = INK, sc = 1, size = 64, rot = 0) => { if (sc <= 0.01) return; ctx.save(); ctx.font = `900 ${size}px Inter`; const wd = ctx.measureText(text).width + size * 1.1; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(-wd / 2 + 6, -size * 0.72, wd, size * 1.5, size * 0.75); ctx.fill(); ctx.fillStyle = bg; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(-wd / 2, -size * 0.8, wd, size * 1.5, size * 0.75); ctx.fill(); ctx.stroke();
    ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, -size * 0.05); ctx.restore(); };
  const burst = (x, y, text, sc, col = '#FFE14A', size = 92, rot = -0.08, fg = '#FFFFFF') => { if (sc <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.beginPath();
    for (let j = 0; j < 24; j++) { const an = j / 24 * Math.PI * 2, r = j % 2 ? 150 : 205; ctx.lineTo(Math.cos(an) * r * 1.25, Math.sin(an) * r * 0.8); } ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.font = `900 ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; if (fg !== INK) { ctx.lineWidth = 14; ctx.strokeStyle = INK; ctx.strokeText(text, 0, 4); } ctx.fillStyle = fg; ctx.fillText(text, 0, 4); ctx.restore(); };
  const stamp = (x, y, text, sc, col = '#E8243C', rot = -0.15, size = 96) => { if (sc <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); const s2 = sc < 1 ? sc : 1; ctx.scale(s2 * (1 + 0.5 * (1 - s2)), s2 * (1 + 0.5 * (1 - s2))); ctx.font = `900 ${size}px Inter`; const wd = ctx.measureText(text).width + 60; ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.fillRect(-wd / 2, -size * 0.72, wd, size * 1.4); ctx.strokeStyle = col; ctx.lineWidth = 12; ctx.strokeRect(-wd / 2, -size * 0.72, wd, size * 1.4); ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 4); ctx.restore(); };
  const sparkles = (lt, pts, s0 = 1) => pts.forEach(([x, y], i) => { const s = Math.max(0, Math.sin(lt * 5 + i * 1.3)) * s0; if (s < 0.05) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); for (let j = 0; j < 8; j++) { const an = j * Math.PI / 4, r = j % 2 ? 14 : 58; ctx.lineTo(Math.cos(an) * r, Math.sin(an) * r); } ctx.closePath(); ctx.stroke(); ctx.fill(); ctx.restore(); });
  const lines = (x, y, k = 1, col = INK, r0 = 80) => { if (k <= 0) return; ctx.save(); ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineWidth = 10; ctx.globalAlpha = Math.min(1, k); for (let i = 0; i < 10; i++) { const an = i / 10 * Math.PI * 2 + 0.2, r1 = r0 + 30 * (1 - Math.min(1, k)); ctx.beginPath(); ctx.moveTo(x + Math.cos(an) * r1, y + Math.sin(an) * r1); ctx.lineTo(x + Math.cos(an) * (r1 + 60), y + Math.sin(an) * (r1 + 60)); ctx.stroke(); } ctx.restore(); };
  const speed = (x0, y0, x1, y1, k = 1) => { ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineCap = 'round'; ctx.lineWidth = 9; for (let i = 0; i < 6; i++) { const yy = lerp(y0, y1, i / 5); ctx.globalAlpha = k * (0.5 + 0.5 * rnd(i)); ctx.beginPath(); ctx.moveTo(x0 + rnd(i * 3) * 60, yy); ctx.lineTo(x1 - rnd(i * 5) * 120, yy); ctx.stroke(); } ctx.restore(); };
  const pop = (lt, dd = 0) => eob(clamp((lt - dd) / 0.18));
  const K = (lt, dd) => eo(clamp(lt / dd)), KI = (lt, dd) => eio(clamp(lt / dd));
  const PANIC = (t, ov = {}) => ({ mood: 'shock', scream: 1, armL: [150 + Math.sin(t * 26) * 8, 20], armR: [150 - Math.sin(t * 23) * 8, 20], blink: 0, look: [0, -0.2], sweat: 1, bob: Math.sin(t * 34) * 7, ...ov });
  const qmark = (x, y, sc) => { if (sc <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.font = '900 150px Inter'; ctx.textAlign = 'center'; ctx.lineWidth = 16; ctx.strokeStyle = INK; ctx.strokeText('?', 0, 0); ctx.fillStyle = '#FFE14A'; ctx.fillText('?', 0, 0); ctx.restore(); };
  const feathers = (x, y, k, t) => { if (k <= 0) return; ctx.save(); for (let i = 0; i < 14; i++) { const a = rnd(i) * 6.28, r = 40 + k * (160 + rnd(i * 3) * 220); ctx.save(); ctx.translate(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.7 + k * 80); ctx.rotate(a + t * 3); ctx.globalAlpha = clamp(1.3 - k); ctx.fillStyle = i % 3 ? '#8A6A4E' : '#F0E6D6'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(0, 0, 34, 12, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); } ctx.restore(); };
  const TAG = (sc) => { pill('THE AIRPORT', 540, 170, '#FFFFFF', INK, sc, 64, -0.03); pill('HIRED PIGS?!', 540, 300, '#FFE14A', INK, sc, 96, -0.03); };
  const ENG = () => { A.jet.updateMatrixWorld(true); const v = new THREE.Vector3(); A.jet.fans[1].getWorldPosition(v); return v; };
  const cockpitPilot = (t, st) => { const s = C.seatL; show(pilot, C.position.x + s.x, C.position.y + 0.12, C.position.z + s.z, { legs: 'sit', ...st }); };

  // ═════ 0 · This airport just hired twenty pigs. ═════
  add({ id: 'F00', at: 0, note: 'FRAME 0: a pig in a hi-vis STAFF vest charges at camera beside runway 18C, jet roaring over, 2 more pigs', draw(lt, dd, t, blit) {
    inA(); jetAir(-11 + t * 7, 5.6 - t * 0.5, 0.06); A.jet.gear.visible = true; A.jet.spin(t);
    pig(0, 0.9 + t * 0.6, -11.6, RUN(t, 0, { mood: 'grin', talk: 1, look: [0.6, -0.6] })); pig(1, -1.3 + t * 0.6, -13.4, RUN(t, 1, { mood: 'smug' })); pig(2, -3.3 + t * 0.6, -12.6, RUN(t, 2, { mood: 'happy' }));
    shoot(people(PIGS), V3(1.05 + t * 0.6, 0.55, -8.7), V3(1.1 + t * 0.6, 0.6, -9.3), V3(1.1 + t * 0.6, 3.0, -20), V3(1.2 + t * 0.6, 3.2, -20), K(lt, dd), { fov: 62, roll: 0.05 }); blit(); TAG(1); speed(0, 1250, 300, 1600, 0.9);
  } });
  cue(0.02, 'rumble', { dur: 2.2, gain: 0.55 }); cue(0.3, 'oink', { gain: 0.7 });
  add({ id: 'F01', at: 0.78, note: 'low tracking: a herd of vest-pigs stampedes along the runway edge, jet lifting off behind', draw(lt, dd, t, blit) {
    inA(); jetAir(-6 + t * 14, 3.5 + t * 2.2, 0.15); A.jet.spin(t); herd(t, -1, -13.5, 2.2, 6);
    const hx = -2.2 + 2.2 * t; shoot(people(PIGS), V3(hx + 2.2, 0.8, -9.6), V3(hx + 2.6, 0.9, -9.9), V3(hx, 1.6, -14.5), null, KI(lt, dd), { fov: 58 }); blit(); TAG(1 - clamp((lt - 0.9) / 0.2));
  } });
  // ═════ 1 · Right next to the runway... but why? ═════
  add({ id: 'F02', at: cut(1), note: 'runway sign 18C, a pig trots right past it, jet taxis behind', draw(lt, dd, t, blit) {
    inA(); A.jet.position.set(-48, 0, -26); pig(0, 3.6 + lt * 1.5, -16.9, RUN(t, 0, { mood: 'smug' })); pig(1, 2.0 + lt * 1.5, -16.1, RUN(t, 2, { mood: 'happy' }));
    shoot(people(PIGS), V3(6.6, 1.0, -12.7), V3(6.2, 1.1, -13.3), V3(4.2, 1.1, -17.9), null, K(lt, dd), { fov: 52 }); blit();
  } });
  add({ id: 'F03', at: W('but', 1), note: 'pig skids to a stop, turns to camera; BUT WHY? pill', draw(lt, dd, t, blit) {
    inA(); A.jet.position.set(-8, 0, -26); const p = pig(0, 4.6, -16.7, { mood: lt < 0.3 ? 'shock' : 'smug', vest: true, look: [0.8, 0], phase: t * 4, blink: blink(t) });
    shoot([p], V3(6.4, 0.8, -14.3), V3(6.0, 0.8, -14.7), V3(4.7, 0.7, -16.8), null, K(lt, dd), { fov: 48 }); blit(); pill('BUT WHY?', 540, 300, '#FFE14A', INK, pop(lt), 92, -0.04);
  } });
  cue(W('but', 1), 'squeak', { gain: 0.5 });
  // ═════ 2 · Amsterdam. Twenty twenty-one. ═════
  add({ id: 'F04', at: cut(2), note: 'crane down over the beet field + runway + tower + windsock; AMSTERDAM 2021', draw(lt, dd, t, blit) {
    inA(); A.jet.position.set(-30 + lt * 4, 0, -26); A.jet.spin(t, 0.4); A.trailer.ramp(0);
    shoot([], V3(16, 13, 16), V3(12, 6, 11), V3(-6, 1, -12), V3(-4, 1.5, -8), KI(lt, dd), { fov: 56 }); blit();
    pill('AMSTERDAM', 540, 200, '#FFFFFF', INK, pop(lt), 70); pill('2021', 540, 330, '#E8243C', '#FFFFFF', pop(lt, 0.5), 92);
  } });
  // ═════ 3 · A farmer pulls up, drops the ramp... ═════
  add({ id: 'F05', at: cut(3), note: 'pickup + red PIG TAXI trailer roll in, farmer walking alongside waving', draw(lt, dd, t, blit) {
    inA(); const k = KI(clamp(lt / 1.1), 1); A.trailer.ramp(0); A.trailer.position.set(-16 + k * 7, 0, 2.6);
    show(farmer, -9 + (k - 1) * 7 + 2.6, 0, 4.2, { mood: 'happy', armR: [140 + Math.sin(t * 12) * 15, 30], armL: [20, 20], blink: blink(t), talk: talk(t), legs: 'walk', phase: t * 9 });
    cam.position.set(0, 0, 0); shoot([farmer], V3(-6.5 + 3 * k, 1.5, 10), V3(-6.5 + 3 * k, 1.5, 10), V3(-11 + 3 * k, 1.3, 2.6), null, 0, { fov: 56 }); blit();
  } });
  cue(L(3) + 0.1, 'chug', { dur: 1.0, gain: 0.4 });
  add({ id: 'F06', at: W('drops', 3), note: 'farmer yanks the lever, the ramp slams down', draw(lt, dd, t, blit) {
    inA(); A.trailer.ramp(eob(clamp(lt / 0.35)));
    show(farmer, -6.3, 0, 4.0, { mood: 'smug', armR: [110, 40], armL: [20, 20], holdR: PROPS.lever, blink: 0, look: [-0.5, 0], v: 'lever' });
    shoot([farmer], V3(-2.4, 1.4, 8.0), V3(-2.7, 1.3, 7.4), V3(-7.2, 1.0, 2.8), null, K(lt, dd), { fov: 56 }); blit(); lines(380, 1080, eo(clamp(lt / 0.3)) * (lt < 0.6 ? 1 : 0), INK, 120);
  } });
  cue(W('ramp', 3) + 0.05, 'thud', { gain: 0.8 });
  // ═════ 4 · and the pigs just BOLT. ═════
  add({ id: 'F07', at: cut(4), note: 'pigs burst down the ramp straight at camera (low), farmer panics', draw(lt, dd, t, blit) {
    inA(); A.trailer.ramp(1);
    for (let i = 0; i < 6; i++) { const k = clamp(lt * 1.6 - i * 0.22); pig(i, -6.7 + k * 6 + (i % 2) * 0.3, 2.6 + (i % 3 - 1) * 0.9 * k, RUN(t, i, { mood: ['shock', 'happy', 'smug', 'happy', 'shock', 'happy'][i] }), Math.max(0, 0.9 * (1 - k * 3))); }
    show(farmer, -5.6, 0, 4.6, PANIC(t, { look: [0.6, 0] }));
    shoot(people([...PIGS, farmer]), V3(2.2, 0.45, 4.2), V3(2.0, 0.5, 4.0), V3(-5, 1.0, 2.6), null, K(lt, dd), { fov: 58, roll: -0.04 }); blit();
  } });
  cue(L(4) + 0.1, 'oink', { gain: 0.7 });
  add({ id: 'F08', at: W('BOLT', 4), note: 'side tracking: 3 pigs at full sprint, speed lines', draw(lt, dd, t, blit) {
    inA(); herd(t * 1.3, 0, 0.5, 4, 3);
    shoot(people(PIGS), V3(-1 + t * 5.2, 0.8, 5.2), V3(-0.6 + t * 5.2, 0.8, 5.0), V3(-0.6 + t * 5.2, 0.6, 0.3), null, KI(lt, dd), { fov: 50 }); blit(); speed(0, 1050, 380, 1350, 1);
  } });
  // ═════ 5 · Pilots rolling past? ═════
  add({ id: 'F09', at: cut(5), note: 'jet taxis down runway 18C, pigs zig-zag in the field in the foreground', draw(lt, dd, t, blit) {
    inA(); A.jet.position.set(-20 + lt * 5, 0, -26); A.jet.spin(t, 0.4);
    for (let i = 0; i < 5; i++) pig(i, -4 + i * 2.2 + Math.sin(t * 2 + i) * 0.8, -3 - (i % 2) * 2.5, RUN(t, i, { flip: i % 2 === 1, dust: 0 }));
    shoot(people(PIGS), V3(4, 1.3, 5), V3(3, 1.6, 4.6), V3(-6, 2.5, -25), null, K(lt, dd), { fov: 50 }); blit();
  } });
  cue(L(5), 'rumble', { dur: 1.6, gain: 0.35 });
  // ═════ 6 · "Uh, tower... there's pigs on my left." ═════
  add({ id: 'F10', at: cut(6), note: 'cockpit: pilot does a double take out the side window, radio to his mouth', draw(lt, dd, t, blit) {
    inA(); cockpitPilot(t, { mood: lt < 0.5 ? 'neutral' : 'shock', look: lt < 0.5 ? [0.6, 0] : [-0.8, 0], armR: [120, 110], holdR: PROPS.radio, armL: [20, 20], talk: talk(t, lt > 0.5), blink: blink(t), v: 'r' });
    shoot([pilot], V3(29.5, 4.35, 11.4), V3(29.45, 4.35, 11.25), V3(29.4, 4.3, 10.05), null, K(lt, dd), { fov: 52 }); blit();
  } });
  add({ id: 'F11', at: W('pigs', 6), note: 'POV from the jet: pigs in the field look up, one winks; OINK burst', draw(lt, dd, t, blit) {
    inA(); A.jet.visible = false; for (let i = 0; i < 4; i++) pig(i, -1 + i * 1.6, -11 + (i % 2) * 1.2, { mood: i === 1 ? 'wink' : 'happy', vest: true, look: [0, -0.8], phase: t * 4 + i, blink: blink(t, i) });
    shoot(people(PIGS), V3(1.5, 4.6, -18.0), V3(1.6, 4.4, -17.6), V3(1.4, 0.2, -10.5), null, K(lt, dd), { fov: 46 }); blit(); burst(760, 420, 'OINK!', pop(lt, 0.2), '#FF8FB1', 96, 0.06, '#FFFFFF');
  } });
  cue(W('pigs', 6) + 0.25, 'oink', { gain: 0.6 });
  // ═════ 7 · And the airport boss? Not even looking at the pigs. ═════
  add({ id: 'F12', at: cut(7), note: 'boss in hi-vis + hard hat stands calm at the field edge, pigs run circles around him', draw(lt, dd, t, blit) {
    inA(); show(boss, 2, 0, -6.6, { mood: 'neutral', armL: [20, 20], armR: [20, 20], blink: blink(t), look: [0, -0.4] });
    for (let i = 0; i < 6; i++) { const a = t * 2.2 + i * 1.05; pig(i, 2 + Math.cos(a) * 2.4, -6.6 + Math.sin(a) * 1.6, RUN(t, i, { flip: Math.sin(a) > 0, dust: 0 })); }
    shoot(people([boss, ...PIGS]), V3(4.2, 1.6, -0.6), V3(3.8, 1.5, -1.4), V3(2, 1.0, -6.6), null, K(lt, dd), { fov: 50 }); blit();
  } });
  add({ id: 'F13', at: W('Ignoring', 7), note: 'close: a pig sniffs the boss\'s boot; he doesn\'t even look down', draw(lt, dd, t, blit) {
    inA(); show(boss, 2, 0, -6.6, { mood: 'smug', armL: [20, 20], armR: [20, 20], blink: blink(t), look: [0, -0.8] });
    pig(0, 2.7, -6.2, { mood: 'happy', vest: true, phase: t * 6, eat: 0.5 + 0.2 * Math.sin(t * 9), flip: true, look: [-0.5, 0.4] });
    shoot([boss, PIGS[0]], V3(3.7, 1.1, -3.6), V3(3.4, 1.2, -4.1), V3(2.3, 0.9, -6.4), null, K(lt, dd), { fov: 48 }); blit();
  } });
  // ═════ 8 · He's watching the sky. ═════
  add({ id: 'F14', at: cut(8), note: 'low angle: boss raises binoculars to the sky, crane up', draw(lt, dd, t, blit) {
    inA(); show(boss, 2, 0, -6.6, { mood: 'worried', armL: [140, 120], armR: [140, 120], holdR: PROPS.binoc, look: [0, -1], blink: 0, v: 'b' });
    shoot([boss], V3(2.6, 0.55, -5.0), V3(2.5, 0.8, -5.3), V3(2, 1.9, -6.6), V3(1.8, 3.0, -7.6), KI(lt, dd), { fov: 54 }); blit();
  } });
  // ═════ 9 · 'Cause the real danger here isn't pigs... ═════
  add({ id: 'F15', at: cut(9), note: 'a pig rolls happily in the dirt, legs up, totally harmless', draw(lt, dd, t, blit) {
    inA(); const p = pig(0, 0, -2, { mood: 'chew', vest: true, mud: 1, phase: t * 4, look: [0.8, 0], beet: true });
    pig(1, -1.6, -3.4, { mood: 'chew', vest: true, eat: 1, phase: t * 3 });
    shoot([PIGS[0], PIGS[1]], V3(1.4, 1.5, 1.4), V3(1.0, 1.3, 0.9), V3(-0.4, 0.6, -2.4), null, K(lt, dd), { fov: 50 }); blit();
  } });
  add({ id: 'F16', at: W('pigs', 9), note: 'pig close-up, innocent smile; NOT THE PROBLEM stamp', draw(lt, dd, t, blit) {
    inA(); const p = pig(0, 0, -2, { mood: 'happy', vest: true, phase: t * 4, look: [0.9, 0], blink: blink(t) });
    shoot([p], V3(1.5, 0.75, 0.4), V3(1.4, 0.75, 0.1), V3(0.4, 0.7, -2), null, K(lt, dd), { fov: 44 }); blit(); stamp(540, 330, 'NOT THE PROBLEM', pop(lt, 0.25), '#2FA34E', -0.1, 64);
  } });
  // ═════ 10 · It's GEESE. ═════
  add({ id: 'F17', at: cut(10), note: 'sky: a V of angry geese dives at camera, HONK', draw(lt, dd, t, blit) {
    inA(); A.jet.visible = false; flock(t, 2 - lt * 1.5, 4.4 - lt * 0.6, -3.5, 7);
    shoot(people(GEESE), V3(2.6, 3.4, 0.6), V3(2.5, 3.5, 0.2), V3(1.6, 4.1, -3.5), null, K(lt, dd), { fov: 50 }); blit(); burst(800, 380, 'HONK!', pop(lt, 0.12), '#FFE14A', 92, 0.08, INK);
  } });
  cue(L(10) + 0.1, 'goose', { gain: 0.8 });
  // ═════ 11 · One big goose into a jet engine... ═════
  add({ id: 'F18', at: cut(11), note: 'jet lifts off; one goose flapping on a collision course with the left engine', draw(lt, dd, t, blit) {
    inA(); jetAir(-10 + t * 3, 3.6 + lt * 0.8, 0.12); A.jet.spin(t); const e = ENG();
    goose(0, e.x + 4.6 - lt * 1.6, e.y + 0.1, e.z + 2.1, { pose: 'fly', phase: t * 7, mood: 'happy', flip: true });
    shoot([GEESE[0]], V3(e.x + 7, e.y + 1.0, e.z + 5.5), V3(e.x + 6, e.y + 0.9, e.z + 5), V3(e.x + 3.5, e.y + 0.2, e.z + 1), null, K(lt, dd), { fov: 50 }); blit();
  } });
  add({ id: 'F19', at: W('jet', 11), note: 'engine close-up: spinning fan fills frame, the goose flaps right into it, shocked', draw(lt, dd, t, blit) {
    inA(); A.jet.position.set(0, 0, -26); A.jet.spin(t); const e = ENG();
    goose(0, e.x + 3.5 - lt * 2.6, e.y + 0.1, e.z + 0.5, { pose: 'fly', phase: t * 9, mood: lt > 0.4 ? 'shock' : 'calm', flip: true });
    shoot([GEESE[0]], V3(e.x + 4.2, e.y + 0.4, e.z + 2.6), V3(e.x + 3.6, e.y + 0.3, e.z + 2.2), V3(e.x + 1.4, e.y, e.z), null, K(lt, dd), { fov: 50 }); blit();
  } });
  // ═════ 12 · and that engine can just quit. ═════
  add({ id: 'F20', at: cut(12), note: 'BANG: feather puff, black smoke, fan winds down', draw(lt, dd, t, blit) {
    inA(); A.jet.position.set(0, 0, -26); const e = ENG(); A.jet.spin(0.3 + (1 - Math.exp(-lt * 2)) * 0.5, 1);
    A.setSmoke(e.clone().add(V3(-1, 0.2, 0)), clamp(lt / 0.3), t);
    shoot([], V3(e.x + 4.6, e.y + 0.6, e.z + 3.2), V3(e.x + 4.9, e.y + 0.7, e.z + 3.6), V3(e.x + 0.6, e.y + 0.4, e.z), null, K(lt, dd), { fov: 50 }); blit();
    const [sx, sy] = toScreen(e); feathers(sx, sy, clamp(lt / 0.9), t); burst(540, 330, 'BANG!', pop(lt, 0.0) * (lt < 0.9 ? 1 : 0), '#E8243C', 100, -0.06, '#FFFFFF');
  } });
  cue(L(12) - 0.05, 'slam', { gain: 0.8 }); cue(L(12) + 0.2, 'pop', { gain: 0.6 });
  add({ id: 'F21', at: W('quit', 12), note: 'cockpit: red alarm, pilot screams', draw(lt, dd, t, blit) {
    inA(); C.alarm(Math.sin(t * 18) > 0 ? 1 : 0.2); cockpitPilot(t, PANIC(t, { look: [0, 0] }));
    shoot([pilot], V3(29.5, 4.35, 11.35), V3(29.45, 4.35, 11.2), V3(29.4, 4.3, 10.05), null, K(lt, dd), { fov: 50, roll: 0.05 }); blit(); if (Math.sin(t * 18) > 0) { ctx.fillStyle = 'rgba(255,30,40,0.22)'; ctx.fillRect(0, 0, 1080, 1920); }
  } });
  cue(W('quit', 12), 'alarm', { dur: 0.9, gain: 0.35 });
  add({ id: 'F21b', at: cut(13), note: '2009: a real jet floating in a river after hitting geese', draw(lt, dd, t, blit) {
    inA(); A.river.visible = true; A.beets(0); A.board.visible = false; A.trailer.visible = false; A.sign.visible = A.sock.visible = false; A.jet.position.set(0, -2.15 + Math.sin(t * 2) * 0.05, -26); A.jet.rotation.z = 0.02;
    goose(0, 22 - lt * 2, 4.4, -13, { pose: 'fly', phase: t * 7, mood: 'shock' });
    shoot([GEESE[0]], V3(30, 3.6, -9), V3(28, 3.2, -10), V3(8, 1.4, -26), V3(7, 1.4, -26), K(lt, dd), { fov: 50 }); blit();
    pill('2009 · TRUE STORY', 540, 220, '#FFFFFF', INK, pop(lt), 62); stamp(540, 380, 'IN A RIVER?!', pop(lt, Wd('RIVER', 13) - L(13) - 0.1), '#E8243C', -0.08, 96);
  } });
  cue(Wd('RIVER', 13), 'splash' in {} ? 'splash' : 'plop', { gain: 0.6 });
  // ═════ 13 · And this field? Used to grow sugar beets. ═════
  add({ id: 'F22', at: cut(14), note: 'low glide over the beet field, beets everywhere, runway beyond', draw(lt, dd, t, blit) {
    inA(); A.jet.position.set(-40, 0, -26);
    shoot([], V3(-4, 2.6, 5), V3(1, 1.6, 1.6), V3(2, 0, -6), V3(5, 0.2, -8), KI(lt, dd), { fov: 54 }); blit(); pill('SUGAR BEETS', 540, 260, '#FFFFFF', INK, pop(lt, 0.9), 74);
  } });
  add({ id: 'F23', at: W('beets', 14), note: 'macro on beets with green tops; sparkle', draw(lt, dd, t, blit) {
    inA(); A.jet.position.set(-40, 0, -26);
    shoot([], V3(0.6, 0.6, 1.6), V3(0.5, 0.45, 1.2), V3(0, 0.1, 0), null, K(lt, dd), { fov: 44 }); blit(); sparkles(lt, [[300, 700], [780, 820], [520, 1100]], 1);
  } });
  // ═════ 14 · After harvest, the leftovers just lie there... ═════
  add({ id: 'F24', at: cut(15), note: 'crane up: the harvested field littered with leftover beets, empty and quiet', draw(lt, dd, t, blit) {
    inA(); A.trailer.visible = false; A.jet.position.set(30, 0, -26); A.beets(0.75);
    shoot([], V3(6, 2, 6), V3(7, 5, 7), V3(0, 0, -3), V3(-2, 0, -4), KI(lt, dd), { fov: 54 }); blit(); pill('LEFTOVERS', 540, 260, '#FFFFFF', INK, pop(lt, 0.3), 74);
  } });
  // ═════ 15 · a free buffet... for geese. ═════
  add({ id: 'F25', at: cut(16), note: 'FREE BUFFET board in the field, geese gliding down onto it', draw(lt, dd, t, blit) {
    inA(); A.trailer.visible = false; A.beets(0.75);
    for (let i = 0; i < 5; i++) { const k = clamp(lt * 0.9 - i * 0.12); goose(i, -1 + i * 1.1 - (1 - k) * 4, Math.max(0, (1 - k) * 4), -4 + (i % 2) * 1.2, { pose: k < 1 ? 'fly' : 'eat', phase: t * 7 + i, mood: 'happy', flip: false }); }
    shoot(people(GEESE), V3(3.6, 1.5, 0.2), V3(3.2, 1.4, -0.4), V3(-0.8, 1.2, -4.5), null, K(lt, dd), { fov: 52 }); blit();
  } });
  add({ id: 'F26', at: W('geese', 16), note: 'goose stuffing its face with a beet; more geese landing behind', draw(lt, dd, t, blit) {
    inA(); A.trailer.visible = false; A.beets(0.75); goose(0, 0.2, 0, -2, { pose: 'eat', phase: t * 7, mood: 'happy' }); goose(1, -1.2, 0, -3.2, { pose: 'stand', phase: t, mood: 'happy', honk: 1 }); goose(2, 1.6, Math.max(0, 1.4 - lt), -4, { pose: 'fly', phase: t * 7 });
    shoot(people(GEESE), V3(1.4, 0.7, 0.4), V3(1.2, 0.65, 0.1), V3(0, 0.5, -2.2), null, K(lt, dd), { fov: 46 }); blit();
  } });
  cue(W('geese', 16) + 0.1, 'goose', { gain: 0.55 });
  // ═════ 16 · So the pigs eat the buffet FIRST. ═════
  add({ id: 'F27', at: cut(17), note: 'the pigs charge into the beet field (low, head-on)', draw(lt, dd, t, blit) {
    inA(); A.trailer.visible = false; A.beets(0.75 - lt * 0.1); herd(t, -6, -2, 3.2, 6, { mood: 'happy' });
    shoot(people(PIGS), V3(2.5, 0.6, 1.5), V3(2.4, 0.7, 1.2), V3(-2 + lt * 2, 0.6, -2), null, K(lt, dd), { fov: 56 }); blit();
  } });
  add({ id: 'F28', at: W('LUNCH', 18), note: 'pig chomps a beet, CRUNCH', draw(lt, dd, t, blit) {
    inA(); A.trailer.visible = false; A.beets(0.5); const p = pig(0, 0, -2, { mood: 'chew', vest: true, phase: t * 3, beet: lt < 0.5, look: [0.6, 0] }); pig(1, -1.5, -3.2, { mood: 'chew', vest: true, eat: 1, phase: t * 3 + 1 });
    shoot([p, PIGS[1]], V3(1.6, 0.8, 0.6), V3(1.5, 0.75, 0.2), V3(0.4, 0.7, -2), null, K(lt, dd), { fov: 44 }); blit(); burst(760, 400, 'CRUNCH!', pop(lt, 0.05), '#FFE14A', 76, 0.08, INK);
  } });
  cue(W('LUNCH', 18), 'crack', { gain: 0.6 });
  // ═════ 17 · No beets... no geese. ═════
  add({ id: 'F29', at: cut(19), note: 'bare field, pigs lying full and happy; geese land, look around confused', draw(lt, dd, t, blit) {
    inA(); A.trailer.visible = false; A.beets(0);
    pig(0, 1.5, -1.5, { mood: 'happy', vest: true, phase: t, blink: 1, flip: true }); pig(1, 2.8, -3.0, { mood: 'happy', vest: true, phase: t, flip: true });
    goose(0, -1.2, 0, -3.2, { pose: 'stand', mood: 'confused', phase: t }); goose(1, -0.2, 0, -4.4, { pose: 'stand', mood: 'confused', phase: t, flip: true });
    shoot(people([...PIGS, ...GEESE]), V3(0.8, 1.4, 3.2), V3(0.5, 1.3, 2.6), V3(0.3, 0.6, -3), null, K(lt, dd), { fov: 52 }); blit(); qmark(330, 760, pop(lt, 0.3)); qmark(560, 700, pop(lt, 0.45));
  } });
  add({ id: 'F30', at: W('geese', 19), note: 'geese take off and leave, annoyed', draw(lt, dd, t, blit) {
    inA(); A.trailer.visible = false; A.beets(0);
    for (let i = 0; i < 4; i++) goose(i, -1 + i * 0.9 - lt * 3, 0.5 + lt * 3 + i * 0.3, -4 + (i % 2), { pose: 'fly', phase: t * 8 + i, mood: 'angry', flip: true });
    shoot(people(GEESE), V3(2, 1.2, 2), V3(1.8, 1.4, 1.6), V3(-1.5, 2.2, -4), null, K(lt, dd), { fov: 54 }); blit();
  } });
  cue(W('geese', 19), 'goose', { gain: 0.4 });
  // ═════ 18 · No geese... no goose in your engine. ═════
  add({ id: 'F31', at: cut(20), note: 'clear sky: jet lifts off smoothly over the field, pigs watch', draw(lt, dd, t, blit) {
    inA(); A.trailer.visible = false; A.beets(0); jetAir(-16 + lt * 9, 2 + lt * 2.4, 0.16); A.jet.spin(t);
    pig(0, 1, -2, { mood: 'happy', vest: true, look: [-0.3, -1], phase: t, flip: true }); pig(1, -0.6, -1.4, { mood: 'happy', vest: true, look: [-0.3, -1], phase: t, flip: true });
    shoot(people(PIGS), V3(2.6, 0.6, 2.2), V3(2.4, 0.7, 1.8), V3(-3, 3, -12), null, K(lt, dd), { fov: 58 }); blit();
  } });
  cue(L(20), 'rumble', { dur: 1.8, gain: 0.5 });
  add({ id: 'F32', at: W('engine', 20), note: 'engine fan spinning clean, sparkles', draw(lt, dd, t, blit) {
    inA(); jetAir(-7 + lt * 8, 7.5 + lt, 0.2); A.jet.spin(t); const p = pig(0, 1.2, -11.6, { mood: 'smug', vest: true, look: [-0.4, -1], phase: t, blink: blink(t) });
    shoot([p], V3(1.3, 0.5, -9.6), V3(1.35, 0.55, -9.9), V3(1.2, 2.6, -20), V3(1.3, 3.0, -20), K(lt, dd), { fov: 60 }); blit(); sparkles(lt, [[260, 600], [820, 760]], 1);
  } });
  cue(W('engine', 20), 'sparkle', { dur: 0.7, gain: 0.5 });
  // ═════ 19 · Turns out... pigs can fly. Kind of. ═════
  const coPig = (t, st) => pig(0, C.position.x + C.seatR.x + 0.15, C.position.z + C.seatR.z + 0.05, { cap: true, vest: true, phase: t, flip: true, ...st }, C.position.y + 0.62);
  add({ id: 'F33', at: cut(21), note: 'cockpit: a PIG in a pilot cap sits in the co-pilot seat, pilot stares at it', draw(lt, dd, t, blit) {
    inA(); C.dash.visible = C.scr.visible = false; cockpitPilot(t, { mood: 'shock', look: [0.8, 0], armL: [20, 20], armR: [20, 20], blink: 0 }); coPig(t, { mood: 'smug', look: [0.6, 0] });
    shoot([pilot, PIGS[0]], V3(29.5, 4.4, 11.45), V3(30.45, 4.25, 11.45), V3(29.4, 4.25, 10.05), V3(30.45, 4.12, 10.1), KI(clamp((lt - 0.35) / 0.8), 1), { fov: 50 }); blit();
  } });
  add({ id: 'F34', at: W('Kind', 21), note: 'close on the pilot-pig: wink', draw(lt, dd, t, blit) {
    inA(); C.dash.visible = C.scr.visible = false; cockpitPilot(t, { mood: 'shock', look: [0.8, 0] }); const p = coPig(t, { mood: lt > 0.25 ? 'wink' : 'smug', look: [0.6, 0] });
    shoot([p, pilot], V3(30.45, 4.22, 11.2), V3(30.45, 4.22, 11.05), V3(30.45, 4.15, 10.1), null, K(lt, dd), { fov: 48 }); blit(); sparkles(lt, [[700, 560]], 1);
  } });
  cue(W('Kind', 21) + 0.25, 'ding', { gain: 0.5 });
  // ═════ 20 · So what animal would YOU hire... to do your job? ═════
  add({ id: 'F35', at: cut(22), note: 'farmer + 2 pigs at the runway sign, farmer shrugs at camera', draw(lt, dd, t, blit) {
    inA(); A.jet.position.set(-30, 0, -26); show(farmer, 4.5, 0, -14.6, { mood: 'happy', armL: [70, 100], armR: [70, 100], talk: talk(t), blink: blink(t), look: [0, 0] });
    pig(0, 3.0, -15.7, { mood: 'happy', vest: true, look: [0.6, 0], phase: t, blink: blink(t, 1) }); pig(1, 6.0, -15.7, { mood: 'smug', vest: true, look: [-0.6, 0], phase: t, flip: true });
    shoot(people([farmer, ...PIGS]), V3(4.6, 1.3, -10.6), V3(4.6, 1.25, -11.4), V3(4.5, 1.1, -16.4), null, K(lt, dd), { fov: 52 }); blit();
  } });
  add({ id: 'F36', at: W('give', 22), note: 'pig close-up looking straight at camera; WHAT WOULD YOU HIRE? pill', draw(lt, dd, t, blit) {
    inA(); A.jet.position.set(-30, 0, -26); const p = pig(0, 3.0, -15.7, { mood: 'smug', vest: true, look: [1, 0], phase: t, blink: blink(t) });
    shoot([p], V3(3.8, 0.75, -14.0), V3(3.7, 0.75, -14.3), V3(3.2, 0.7, -15.7), null, K(lt, dd), { fov: 44 }); blit(); pill('GIVE A PIG A JOB!', 540, 300, '#FFE14A', INK, pop(lt, 0.0), 62, -0.03);
  } });
  return { shots: S, cues: CUES };
}
