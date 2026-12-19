// THE REAL REASON SNOW GLOBES EXIST - shot list. Sets: OPERATING ROOM 1900, VIENNA CHRISTMAS MARKET, JAY'S LIVING ROOM. Host: JAY (coral tee).
import * as THREE from 'three';
import { ctx, clamp, lerp, eo, eio, eob, rnd } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import { Toon, PROPS, INK } from './core/toon.js';
import { oproom, market, home, globe, church, V3 } from './globeset.js';

const mix = (a, b, k) => a.clone().lerp(b, k);
const talk = (t, on = 1) => (on ? 0.25 + 0.75 * Math.abs(Math.sin(t * 13)) * (0.6 + 0.4 * Math.sin(t * 5.3)) : 0);
const blink = (t, off = 0) => (((t + off) % 3.3) < 0.12 ? 1 : 0);
const at = (g, x, y, r, f) => { g.save(); g.translate(x, y); g.rotate(r); g.strokeStyle = INK; g.lineWidth = 6; g.lineJoin = 'round'; f(); g.restore(); };
Object.assign(PROPS, {
  scissors: (g, x, y, ang = 0, side = 1) => at(g, x, y - 20, side * -0.5, () => { g.fillStyle = '#E8EEF4'; g.beginPath(); g.moveTo(-10, 0); g.lineTo(-4, -190); g.lineTo(6, -190); g.lineTo(12, 0); g.closePath(); g.fill(); g.stroke(); g.save(); g.rotate(0.22); g.beginPath(); g.moveTo(-10, 0); g.lineTo(-4, -180); g.lineTo(6, -180); g.lineTo(12, 0); g.closePath(); g.fill(); g.stroke(); g.restore(); g.fillStyle = '#E8243C'; [[-26, 34], [26, 30]].forEach(([dx, dy]) => { g.beginPath(); g.ellipse(dx, dy, 24, 30, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#FFF'; g.beginPath(); g.ellipse(dx, dy, 10, 15, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#E8243C'; }); }),
  wrench: (g, x, y, ang = 0, side = 1) => at(g, x, y - 10, side * -0.6, () => { g.fillStyle = '#C9D2DC'; g.beginPath(); g.roundRect(-12, -150, 24, 160, 10); g.fill(); g.stroke(); g.beginPath(); g.arc(0, -165, 36, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#FFF4DE'; g.beginPath(); g.roundRect(-14, -215, 28, 54, 4); g.fill(); g.stroke(); }),
  magnify: (g, x, y, ang = 0, side = 1) => at(g, x, y, side * -0.3, () => { g.fillStyle = '#7A3E24'; g.beginPath(); g.roundRect(-11, -70, 22, 90, 8); g.fill(); g.stroke(); g.fillStyle = '#FFD23E'; g.beginPath(); g.arc(0, -130, 64, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#CFF0FF'; g.beginPath(); g.arc(0, -130, 50, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,0.85)'; g.beginPath(); g.ellipse(-18, -150, 10, 22, 0.6, 0, 7); g.fill(); }),
  candle: (g, x, y) => at(g, x, y - 30, 0, () => { g.fillStyle = '#FFF4DE'; g.beginPath(); g.roundRect(-16, -90, 32, 100, 6); g.fill(); g.stroke(); g.fillStyle = '#FFB020'; g.beginPath(); g.ellipse(0, -118, 12, 26, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#FFF3A0'; g.beginPath(); g.ellipse(0, -112, 5, 12, 0, 0, 7); g.fill(); }),
  hammer: (g, x, y, ang = 0, side = 1) => at(g, x, y, side * -0.9, () => { g.fillStyle = '#C8813E'; g.beginPath(); g.roundRect(-9, -130, 18, 150, 6); g.fill(); g.stroke(); g.fillStyle = '#5A6270'; g.beginPath(); g.roundRect(-44, -160, 88, 36, 6); g.fill(); g.stroke(); }),
  tinP: (g, x, y) => at(g, x, y - 70, 0, () => { g.fillStyle = '#8C4FC9'; g.beginPath(); g.roundRect(-62, -80, 124, 150, 12); g.fill(); g.stroke(); g.fillStyle = '#FFD23E'; g.fillRect(-62, -80, 124, 22); g.strokeRect(-62, -80, 124, 22); g.fillStyle = '#FFFFFF'; g.font = '900 30px Inter'; g.textAlign = 'center'; g.fillText('SHINY', 0, -14); g.fillStyle = '#FFE14A'; g.font = '900 32px Inter'; g.fillText('FLAKES', 0, 26); g.fillStyle = '#FFFFFF'; [[-40, 52], [36, 48], [0, 60]].forEach(([a, b]) => { g.beginPath(); for (let j = 0; j < 8; j++) { const an = j * Math.PI / 4, r = j % 2 ? 4 : 13; g.lineTo(a + Math.cos(an) * r, b + Math.sin(an) * r); } g.fill(); }); }),
  patent: (g, x, y) => at(g, x, y - 90, -0.05, () => { g.fillStyle = '#FFF6DE'; g.beginPath(); g.rect(-110, -130, 220, 270); g.fill(); g.stroke(); g.fillStyle = INK; g.textAlign = 'center'; g.font = '900 40px Inter'; g.fillText('PATENT', 0, -84); g.font = '900 22px Inter'; g.fillText('GLASS BALL', 0, -40); g.fillText('WITH', 0, -12); g.fillStyle = '#2466D8'; g.font = '900 30px Inter'; g.fillText('SNOW EFFECT', 0, 24); g.fillStyle = '#9B958A'; for (let i = 0; i < 3; i++) g.fillRect(-84, 50 + i * 16, 168, 7); g.strokeStyle = '#E8243C'; g.lineWidth = 6; g.beginPath(); g.arc(60, 104, 26, 0, 7); g.stroke(); }),
});

const LOOK = {
  jay: { body: '#FF5A5F', pattern: 'plain', hat: 'quiff', hatCol: '#3A2418', neck: 'none', extra: [] },
  tool: { body: '#F2C230', pattern: 'vest', patCol: '#7A3E24', hat: 'cap', hatCol: '#2A2638', neck: 'none', extra: ['mustache', 'glasses'] },
  surg: { body: '#19A88A', pattern: 'plain', hat: 'cap', hatCol: '#19A88A', neck: 'none', extra: ['mustache', 'monocle'] },
  nurse: { body: '#5BB8F0', pattern: 'apron', patCol: '#FFFFFF', hat: 'bun', hatCol: '#5A2E1A', extra: ['blush'] },
  shoe: { body: '#8C4FC9', pattern: 'apron', patCol: '#7A3E24', hat: 'bowler', hatCol: '#3B3346', extra: ['mustache'] },
  lady: { body: '#3FB86A', pattern: 'plain', hat: 'flower', hatCol: '#FF5A8A', neck: 'scarf', neckCol: '#E8243C', extra: ['blush'] },
  kid: { body: '#FF8A1C', pattern: 'stripes', patCol: '#FFD9A8', hat: 'beanie', hatCol: '#2466D8', extra: ['freckles'], kid: true },
  gent: { body: '#2466D8', pattern: 'plain', hat: 'tophat', hatCol: '#2A2638', band: '#FFE14A', neck: 'bowtie', neckCol: '#E8243C', extra: ['mustache'] },
};

export function buildShots(E) {
  const S = [], CUES = [];
  let pending = null, scene = null;
  const add = (o) => { const dr = o.draw; o.draw = (lt, d, t, blit) => { pending = null; dr(lt, d, t, () => { flush(); blit(); }); flush(); }; S.push(o); return o; };
  const cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const W = (w, l) => Wd(w, l) - 0.05;
  const cam = camera(50);
  const A = oproom(E), B = market(E), C = home(E);
  const shoot = (people, from, to, a1, a2, k, look = {}) => {
    const f = look.fov || 50; if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); }
    cam.position.copy(mix(from, to, k)); const tgt = a2 ? mix(a1, a2, k) : a1; cam.up.set(0, 1, 0); cam.lookAt(tgt); if (look.roll) cam.rotateZ(look.roll);
    people.forEach((p) => p.face(cam));
    pending = { exposure: scene === A.scene ? 0.92 : scene === C.scene ? 0.9 : 1.02, sat: 1.22, warm: 0.03, bloom: 0.12, aperture: 0.0007, maxblur: 0.005, ...look, focus: look.focus ?? cam.position.distanceTo(tgt) };
  };
  const flush = () => { if (pending) { E.render(scene, cam, pending); pending = null; } };
  const P = (k, h = 1.78) => new Toon({ ...LOOK[k], extra: [...(LOOK[k].extra || [])] }, { height: h });
  const a = { jay: P('jay'), tool: P('tool'), surg: P('surg'), nurse: P('nurse', 1.66) }, b = { shoe: P('shoe'), tool: P('tool'), lady: P('lady', 1.66), kid: P('kid', 1.25), gent: P('gent') }, c = { jay: P('jay') };
  Object.values(a).forEach((p) => A.scene.add(p.group)); Object.values(b).forEach((p) => B.scene.add(p.group)); Object.values(c).forEach((p) => C.scene.add(p.group));
  const held = globe({ R: 0.2, base: '#E8243C', trim: '#FFD23E', inside: null, N: 70 }); A.scene.add(held); const heldC = globe({ R: 0.2, base: '#E8243C', trim: '#FFD23E', inside: 'church', N: 70 }); A.scene.add(heldC);
  const mini = church(0.2); A.scene.add(mini);
  const hide = (list) => list.forEach((p) => { p.group.visible = false; p.mesh.rotation.z = 0; });
  const inA = () => { scene = A.scene; A.reset(); hide(Object.values(a)); held.visible = heldC.visible = mini.visible = false; }, inB = () => { scene = B.scene; B.reset(); hide(Object.values(b)); }, inC = () => { scene = C.scene; C.reset(); hide(Object.values(c)); };
  const show = (p, x, y, z, st) => { p.group.visible = true; p.at(x, y, z); p.set(st); return p; };
  const toScreen = (v) => { cam.updateMatrixWorld(); const p = v.clone().project(cam); return [(p.x + 1) / 2 * 1080, (1 - p.y) / 2 * 1920]; };

  // ── 2D overlays ──
  const pill = (text, x, y, bg = '#FFE14A', fg = INK, sc = 1, size = 64, rot = 0) => { if (sc <= 0.01) return; ctx.save(); ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(text).width + size * 1.1; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 6, -size * 0.72, w, size * 1.5, size * 0.75); ctx.fill(); ctx.fillStyle = bg; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(-w / 2, -size * 0.8, w, size * 1.5, size * 0.75); ctx.fill(); ctx.stroke();
    ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, -size * 0.05); ctx.restore(); };
  const burst = (x, y, text, sc, col = '#FFE14A', size = 92, rot = -0.08, fg = '#FFFFFF') => { if (sc <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.beginPath();
    for (let j = 0; j < 24; j++) { const an = j / 24 * Math.PI * 2, r = j % 2 ? 150 : 205; ctx.lineTo(Math.cos(an) * r * 1.25, Math.sin(an) * r * 0.8); } ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.font = `900 ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; if (fg !== INK) { ctx.lineWidth = 14; ctx.strokeStyle = INK; ctx.strokeText(text, 0, 4); } ctx.fillStyle = fg; ctx.fillText(text, 0, 4); ctx.restore(); };
  const stamp = (x, y, text, sc, col = '#E8243C', rot = -0.15, size = 96) => { if (sc <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); const s2 = sc < 1 ? sc : 1; ctx.scale(s2 * (1 + 0.5 * (1 - s2)), s2 * (1 + 0.5 * (1 - s2))); ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(text).width + 60; ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fillRect(-w / 2, -size * 0.72, w, size * 1.4); ctx.strokeStyle = col; ctx.lineWidth = 12; ctx.strokeRect(-w / 2, -size * 0.72, w, size * 1.4); ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 4); ctx.restore(); };
  const sparkles = (lt, pts, s0 = 1) => pts.forEach(([x, y], i) => { const s = Math.max(0, Math.sin(lt * 5 + i * 1.3)) * s0; if (s < 0.05) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); for (let j = 0; j < 8; j++) { const an = j * Math.PI / 4, r = j % 2 ? 14 : 58; ctx.lineTo(Math.cos(an) * r, Math.sin(an) * r); } ctx.closePath(); ctx.stroke(); ctx.fill(); ctx.restore(); });
  const lines = (x, y, k = 1, col = INK, r0 = 80) => { if (k <= 0) return; ctx.save(); ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineWidth = 10; ctx.globalAlpha = Math.min(1, k); for (let i = 0; i < 10; i++) { const an = i / 10 * Math.PI * 2 + 0.2, r1 = r0 + 30 * (1 - Math.min(1, k)); ctx.beginPath(); ctx.moveTo(x + Math.cos(an) * r1, y + Math.sin(an) * r1); ctx.lineTo(x + Math.cos(an) * (r1 + 60), y + Math.sin(an) * (r1 + 60)); ctx.stroke(); } ctx.restore(); };
  const pop = (lt, d = 0) => eob(clamp((lt - d) / 0.18));
  const K = (lt, d) => eo(clamp(lt / d)), KI = (lt, d) => eio(clamp(lt / d));
  const PANIC = (t, o = {}) => ({ mood: 'shock', scream: 1, armL: [150 + Math.sin(t * 26) * 8, 20], armR: [150 - Math.sin(t * 23) * 8, 20], blink: 0, look: [0, -0.8], sweat: 1, bob: Math.sin(t * 34) * 7, ...o });
  const holdG = (g, x, y, z, t, shake = 0, s = 1) => { g.visible = true; g.scale.setScalar(s); g.position.set(x + Math.sin(t * 24) * 0.05 * shake, y + Math.abs(Math.sin(t * 12)) * 0.08 * shake, z); g.rotation.set(0, 0.3, Math.sin(t * 24) * 0.35 * shake); g.snow(t, Math.min(1, 0.3 + shake)); };
  const BG = (x, y, z) => { A.bg.visible = true; A.bg.position.set(x, y, z); A.bg.lookAt(x, y, z + 5); };
  const d0 = (i) => Math.min(1.1, (Le(i) - L(i)) * 0.7);

  // ═════ 0 · This snow globe was built for SURGERY. ═════
  const TAG = (sc) => { pill('THIS WAS A', 540, 175, '#FFFFFF', INK, sc, 60, -0.03); pill('SURGERY LAMP?!', 540, 300, '#E8243C', '#FFFFFF', sc, 78, -0.03); };
  add({ id: 'F00', at: 0, note: 'FRAME 0: a giant glowing snow globe hangs as the operating lamp, snow whirling inside; surgeon gapes up with scissors; patient Jay panics on the table', draw(lt, d, t, blit) {
    inA(); A.light(t, 1, true, 0, 1.0); A.lamp.position.y = -0.4; A.lg.water.material.emissiveIntensity = 1.1; A.lg.children.forEach((c) => { if (c.isInstancedMesh) { c.material.emissiveIntensity = 1.0; } }); A.lamp.position.x = Math.sin(t * 7) * 0.05; A.lamp.rotation.z = Math.sin(t * 7) * 0.07;
    show(a.jay, 1.12, 1.2, -0.62, PANIC(t, { look: [-0.2, -1], bob: 0, armL: [150 + Math.sin(t * 26) * 10, 20], armR: [110 + Math.sin(t * 23) * 10, 30] })); a.jay.blob.visible = false; a.jay.mesh.rotation.z = Math.PI / 2 + Math.sin(t * 30) * 0.02;
    show(a.surg, 0.68, 0, -1.65, { mood: 'shock', scream: 1, armR: [150, 30], holdR: PROPS.scissors, armL: [120, 40], look: [-0.4, -1], blink: 0, sweat: 1, bob: Math.sin(t * 30) * 5, v: 'sc' });
    shoot([a.jay, a.surg], V3(0.15, 2.3, 1.5), V3(0.12, 2.33, 1.3), V3(0.1, 2.05, -1.1), null, K(lt, d), { fov: 60, focus: 2.1, bloom: 0.1, exposure: 0.95, warm: 0.08 }); blit();
    TAG(1);
  } });
  cue(0.02, 'gasp', { gain: 0.8 }); cue(0.05, 'sparkle', { dur: 1.2, gain: 0.6 });
  add({ id: 'F01', at: 0.72, note: 'macro: the globe lamp, snow whirling inside, beam pouring down', draw(lt, d, t, blit) {
    inA(); A.light(t, 1, true, 1, 1);
    shoot([], V3(0.75, 2.6, 0.55), V3(0.55, 2.65, 0.35), V3(0, 2.75, -1.1), null, K(lt, d), { fov: 46, focus: 1.6, bloom: 0.08, exposure: 0.84 }); blit(); TAG(1);
  } });
  add({ id: 'F02', at: W('surgery', 0), note: 'reverse angle: surgeon shields his eyes from the snowing lamp, scissors up, patient below', draw(lt, d, t, blit) {
    inA(); A.light(t, 0.55, true, 1, 0.9); A.lamp.position.y = -0.4;
    show(a.jay, 0.84, 1.2, -0.62, PANIC(t, { look: [0.3, -1], bob: 0 })); a.jay.blob.visible = false; a.jay.mesh.rotation.z = Math.PI / 2;
    show(a.surg, 0.9, 0, -1.7, { mood: 'shock', armR: [150, 20], holdR: PROPS.scissors, armL: [130, 140], look: [0.3, -0.9], blink: 0, sweat: 1, v: 'sc2' });
    shoot([a.jay, a.surg], V3(-1.65, 1.5, 1.25), V3(-1.45, 1.55, 1.05), V3(0.1, 2.2, -1.2), null, K(lt, d), { fov: 56, bloom: 0.08, roll: -0.05 }); blit(); TAG(1);
  } });
  cue(W('surgery', 0) + 0.1, 'zip', { gain: 0.6 });
  // ═════ 1 · Wait... why? ═════
  add({ id: 'F03', at: cut(1), note: 'surgeon close, gaping up at the snowing lamp, WHY? burst', draw(lt, d, t, blit) {
    inA(); A.light(t, 1, true, 0, 0.8); A.lamp.position.y = -0.4;
    show(a.surg, 0.8, 0, -1.65, { mood: 'shock', armL: [60, 120], armR: [100, 30], holdR: PROPS.scissors, look: [-0.3, -0.9], blink: 0, sweat: 1, bob: Math.sin(t * 20) * 3 });
    shoot([a.surg], V3(0.35, 1.6, -0.05), V3(0.4, 1.58, -0.3), V3(0.75, 1.7, -1.65), null, K(lt, d), { fov: 50, warm: 0.08 }); blit(); burst(780, 330, 'WHY?', pop(lt, 0.45), '#FFE14A', 100, 0.08, INK);
  } });
  // ═════ 2 · Back in 1900, surgeons worked under one tiny bulb... ═════
  add({ id: 'F04', at: cut(2), note: 'OR, no globe: tiny weak bulb, surgeon + nurse lean over the table', draw(lt, d, t, blit) {
    inA(); A.light(t, 0.02, false);
    show(a.surg, 0.55, 0, -0.75, { mood: 'worried', armL: [70, 60], armR: [60, 60], lean: -14, look: [-0.7, 0.4], blink: blink(t), v: 'n' });
    show(a.nurse, -0.75, 0, -0.55, { mood: 'neutral', armL: [70, 60], holdL: PROPS.candle, armR: [20, 20], look: [0.6, 0.3], blink: blink(t, 1), v: 'c' });
    shoot([a.surg, a.nurse], V3(-0.3, 2.1, 3.2), V3(-0.1, 2.0, 2.4), V3(0, 1.6, -1.1), null, KI(lt, d), { fov: 54 }); blit(); pill('VIENNA · 1900', 540, 220, '#E8243C', '#FFFFFF', pop(lt), 80);
  } });
  add({ id: 'F05', at: W('light', 2), note: 'macro: the tiny bulb flickers in the big shade', draw(lt, d, t, blit) {
    inA(); A.light(t, 0.02 + 0.05 * (Math.sin(t * 40) > 0.6 ? 1 : 0), false);
    shoot([], V3(0.35, 2.55, 0.2), V3(0.25, 2.6, -0.25), V3(0, 2.95, -1.1), null, K(lt, d), { fov: 46, focus: 1.0 }); blit();
  } });
  cue(W('light', 2) + 0.2, 'tock', { gain: 0.5 });
  // ═════ 3 · and it's DIM. ═════
  add({ id: 'F06', at: cut(3), note: 'surgeon nose-down with a magnifier, nurse holds a candle by his face', draw(lt, d, t, blit) {
    inA(); A.light(t, 0.02, false);
    show(a.surg, 0.3, 0, -0.85, { mood: 'worried', armR: [90, 50], holdR: PROPS.magnify, armL: [40, 40], lean: -22, look: [-0.4, 0.8], blink: 0, sweat: 1, v: 'm' });
    show(a.nurse, -0.4, 0, -0.55, { mood: 'tired', armL: [100, 40], holdL: PROPS.candle, armR: [20, 20], look: [0.6, 0.2], blink: 0, v: 'c' });
    shoot([a.surg, a.nurse], V3(0.15, 1.5, 1.1), V3(0.05, 1.5, 0.8), V3(0.0, 1.3, -0.8), null, K(lt, d), { fov: 50, exposure: 0.85 }); blit();
  } });
  // ═════ 4 · So they go to the guy who fixes their tools: ═════
  add({ id: 'F07', at: cut(4), note: 'glide to the tool guy at his bench, wrench up, proud', draw(lt, d, t, blit) {
    inA(); A.light(t, 0.02, false);
    show(a.tool, -2.1, 0, -2.2, { mood: 'proud', armR: [120, 40], holdR: PROPS.wrench, armL: [30, 50], look: [0.3, 0], blink: blink(t), v: 'w' });
    show(a.surg, -0.9, 0, -0.9, { mood: 'neutral', armL: [20, 20], armR: [90, 10], look: [-0.8, 0], blink: 0, legs: 'walk', phase: t * 9 });
    shoot([a.tool, a.surg], V3(0.2, 1.7, 1.5), V3(-0.6, 1.65, 0.9), V3(-1.0, 1.5, -1.6), V3(-1.7, 1.5, -1.9), KI(lt, d), { fov: 52 }); blit();
  } });
  cue(L(4) + 0.4, 'tock', { gain: 0.4 }); cue(L(4) + 0.7, 'tock', { gain: 0.4 });
  // ═════ 5 · "Make it brighter. And cheap." ═════
  add({ id: 'F08', at: cut(5), note: 'surgeon in his face, finger up: BRIGHTER!', draw(lt, d, t, blit) {
    inA(); show(a.surg, -1.6, 0, -1.5, { mood: 'angry', armR: [150, 10], armL: [40, 60], look: [-0.6, 0], blink: 0, talk: talk(t), lean: -8 });
    show(a.tool, -2.15, 0, -2.2, { mood: 'worried', armL: [20, 20], armR: [20, 20], look: [0.6, 0], blink: 0, sweat: 1 });
    shoot([a.surg, a.tool], V3(-1.1, 1.65, 0.6), V3(-1.25, 1.62, 0.35), V3(-1.85, 1.52, -1.8), null, K(lt, d), { fov: 50 }); blit(); burst(780, 320, 'BRIGHTER!', pop(lt, 0.1), '#FFE14A', 74, 0.08, INK);
  } });
  add({ id: 'F09', at: W('cheap', 5), note: 'tool guy close, sweating: CHEAP stamp', draw(lt, d, t, blit) {
    inA(); show(a.tool, -2.1, 0, -2.2, { mood: 'shock', armL: [60, 90], armR: [60, 90], look: [0, 0], blink: 0, sweat: 1, bob: Math.sin(t * 30) * 3 });
    shoot([a.tool], V3(-1.85, 1.62, -0.6), V3(-1.95, 1.6, -0.85), V3(-2.1, 1.5, -2.2), null, K(lt, d), { fov: 50 }); blit(); stamp(540, 330, 'CHEAP', pop(lt, 0.1), '#E8243C', -0.12, 110);
  } });
  cue(W('cheap', 5) + 0.1, 'stamp', { gain: 0.7 });
  // ═════ 6 · Shoemakers had this old trick. ═════
  const cobbler = (t) => { B.cob.visible = true; B.flame.visible = true; B.flame.scale.set(1 + Math.sin(t * 20) * 0.15, 1.8 + Math.sin(t * 17) * 0.3, 1); };
  add({ id: 'F10', at: cut(6), note: 'Christmas market, sunny: cobbler at his red stall taps a boot, sly', draw(lt, d, t, blit) {
    inB(); cobbler(t); const hit = Math.abs(Math.sin(t * 9));
    show(b.shoe, -0.2, 0, -3.15, { mood: 'sly', armR: [60 + hit * 50, 40], holdR: PROPS.hammer, armL: [40, 60], look: [0.3, 0.2], blink: blink(t), v: 'h' });
    show(b.lady, 2.3, 0, 0.2, { mood: 'happy', legs: 'walk', phase: t * 8, armL: [20, 20], armR: [20, 20], blink: 0 });
    shoot([b.shoe, b.lady], V3(1.3, 1.85, 2.2), V3(0.6, 1.72, 1.2), V3(-0.1, 1.55, -2.6), null, KI(lt, d), { fov: 52 }); blit();
  } });
  cue(L(6) + 0.2, 'tock', { gain: 0.5 }); cue(L(6) + 0.55, 'tock', { gain: 0.5 });
  // ═════ 7 · A glass ball full of water, ═════
  add({ id: 'F11', at: cut(7), note: 'macro on the water ball on its stand, glinting', draw(lt, d, t, blit) {
    inB(); B.cob.visible = true; B.flame.visible = false; show(b.shoe, 0.15, -0.05, -3.15, { mood: 'sly', look: [0, 0], armL: [20, 20], armR: [20, 20], blink: blink(t) });
    shoot([b.shoe], V3(0.55, 1.5, -1.3), V3(0.35, 1.45, -1.55), V3(0.15, 1.35, -2.4), null, K(lt, d), { fov: 44, focus: 0.95 }); blit(); sparkles(lt, [[380, 620], [700, 820]], 0.9);
  } });
  cue(L(7) + 0.1, 'bubbles', { dur: 0.9, gain: 0.4 });
  // ═════ 8 · in front of a flame... ═════
  add({ id: 'F12', at: cut(8), note: 'the candle behind the ball is lit, flame flickers', draw(lt, d, t, blit) {
    inB(); cobbler(t); const k = clamp(lt / 0.2); B.flame.scale.multiplyScalar(Math.max(0.01, k));
    shoot([], V3(0.95, 1.55, -1.45), V3(0.8, 1.52, -1.65), V3(0.45, 1.38, -2.5), null, K(lt, d), { fov: 46, focus: 1.0 }); blit();
  } });
  cue(L(8) + 0.05, 'sizzle', { dur: 0.5, gain: 0.4 });
  // ═════ 9 · boom. Focused light. ═════
  add({ id: 'F13', at: cut(9), note: 'BOOM: a bright beam shoots through the ball onto the boot; cobbler delighted', draw(lt, d, t, blit) {
    inB(); cobbler(t); const k = pop(lt, 0.05); B.fbeam.visible = B.spot.visible = k > 0.01; B.fbeam.scale.set(1, Math.max(0.01, k), 1); B.spot.scale.setScalar(0.5 + 0.5 * k);
    show(b.shoe, -0.2, 0, -3.15, { mood: 'laugh', armR: [130, 30], armL: [130, 30], look: [-0.2, 0.4], blink: 0, bob: Math.sin(t * 14) * 4 });
    shoot([b.shoe], V3(0.4, 1.75, -0.5), V3(0.25, 1.7, -0.75), V3(0, 1.45, -2.5), null, K(lt, d), { fov: 50, bloom: 0.3 }); blit(); { const p = toScreen(V3(-0.55, 1.3, -2.2)); lines(p[0], p[1], k, '#FFB020', 90); }
  } });
  cue(L(9) + 0.03, 'ding', { gain: 0.7 });
  // ═════ 10 · So he hangs one in front of a bulb. ═════
  add({ id: 'F14', at: cut(10), note: 'OR: tool guy on a stool hooks the water globe under the lamp', draw(lt, d, t, blit) {
    inA(); const k = KI(clamp((lt - 0.15) / 0.8), 1); A.light(t, 0.02, true, 0, 0.1); A.lg.position.y = 2.8 - A.lg.cy - (1 - k) * 0.5; A.ring.visible = k > 0.95;
    A.stool.visible = true; A.stool.position.set(0.45, 0, -1.35); show(a.tool, 0.45, 0.47, -1.35, { mood: 'happy', armL: [150, 20], armR: [150, 20], look: [-0.4, -0.9], blink: 0, v: 'up' });
    shoot([a.tool], V3(0.9, 1.9, 1.6), V3(0.7, 2.0, 1.2), V3(0.25, 2.2, -1.2), null, KI(lt, d), { fov: 54 }); blit(); A.lg.position.y = 2.8 - A.lg.cy;
  } });
  add({ id: 'F15', at: W('bulb', 10), note: 'click: bulb on behind the globe, a bit brighter; surgeon shrugs MEH', draw(lt, d, t, blit) {
    inA(); A.light(t, 0.35, true, 0, 0.1);
    show(a.surg, 0.6, 0, -0.75, { mood: 'tired', armL: [60, 100], armR: [60, 100], look: [-0.5, -0.6], blink: 0, talk: talk(t) });
    shoot([a.surg], V3(-0.4, 1.7, 1.1), V3(-0.25, 1.75, 0.8), V3(0.3, 1.9, -1.0), null, K(lt, d), { fov: 54, bloom: 0.2 }); blit(); pill('MEH.', 780, 330, '#FFFFFF', INK, pop(lt, 0.05), 72, 0.08);
  } });
  cue(W('bulb', 10) + 0.04, 'clunk', { gain: 0.6 });
  // ═════ 11 · Then he thinks... shiny flakes! ═════
  add({ id: 'F16', at: cut(11), note: 'tool guy at his bench, finger up, lightbulb idea', draw(lt, d, t, blit) {
    inA(); A.tin.visible = true;
    show(a.tool, -2.1, 0, -2.2, { mood: lt > d * 0.5 ? 'laugh' : 'sly', armR: [150, 10], armL: [30, 50], look: [0.2, -0.6], blink: 0 });
    shoot([a.tool], V3(-1.55, 1.7, -0.3), V3(-1.75, 1.7, -0.6), V3(-2.0, 1.55, -2.0), null, K(lt, d), { fov: 50 }); blit();
    { const s = pop(lt, 0.15); if (s > 0.01) { const p = toScreen(V3(-2.1, 2.25, -2.2)); ctx.save(); ctx.translate(p[0], p[1] - 40); ctx.scale(s, s); ctx.fillStyle = '#FFE14A'; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(0, 0, 60, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#C9D2DC'; ctx.fillRect(-24, 52, 48, 34); ctx.strokeRect(-24, 52, 48, 34); ctx.restore(); lines(p[0], p[1] - 40, s, '#FFB020', 80); } }
  } });
  cue(L(11) + 0.2, 'ding', { gain: 0.5 });
  add({ id: 'F17', at: W('shiny', 11), note: 'tin of SHINY FLAKES held up, sparkling', draw(lt, d, t, blit) {
    inA(); show(a.tool, -2.0, 0, -2.0, { mood: 'laugh', armR: [118, 40], holdR: PROPS.tinP, armL: [130, 30], look: [0, 0], blink: 0, v: 'tin' });
    shoot([a.tool], V3(-1.6, 1.6, -0.55), V3(-1.7, 1.58, -0.8), V3(-1.82, 1.4, -2.0), null, K(lt, d), { fov: 54 }); blit(); sparkles(lt, [[300, 600], [760, 520], [640, 900], [250, 1000]]);
  } });
  cue(W('shiny', 11), 'sparkle', { dur: 0.9, gain: 0.7 });
  // ═════ 12 · Bounce the light around! ═════
  add({ id: 'F18', at: cut(12), note: 'macro: glitter whirls inside the globe', draw(lt, d, t, blit) {
    inA(); A.tin.visible = false; holdG(held, -1.95, 1.0, -1.6, t, 0.2, 1.4); BG(-1.95, 1.45, -2.3);
    shoot([], V3(-1.72, 1.5, -0.45), V3(-1.8, 1.47, -0.7), V3(-1.95, 1.4, -1.6), null, K(lt, d), { fov: 46, focus: 0.75, bloom: 0.25 }); blit(); sparkles(lt * 1.5, [[260, 560], [820, 700], [300, 1100], [820, 1160]], 1.1);
  } });
  // ═════ 13 · He gives it a shake... ═════
  add({ id: 'F19', at: cut(13), note: 'tool guy shakes the globe hard', draw(lt, d, t, blit) {
    inA(); A.tin.visible = false; holdG(held, -1.98, 0.78, -1.8, t, 1, 1.0);
    show(a.tool, -2.0, 0, -2.1, { mood: 'laugh', armL: [80 + Math.sin(t * 24) * 20, 60], armR: [80 - Math.sin(t * 24) * 20, 60], look: [0, 0.3], blink: 0, bob: Math.sin(t * 24) * 5 });
    shoot([a.tool], V3(-1.75, 1.55, -0.2), V3(-1.85, 1.55, -0.45), V3(-2.0, 1.35, -2.0), null, K(lt, d), { fov: 50 }); blit();
  } });
  cue(L(13) + 0.05, 'rustle', { dur: 0.9, gain: 0.6 });
  // ═════ 14 · and the flakes float down... slow... ═════
  add({ id: 'F20', at: cut(14), note: 'macro: flakes drifting down in the globe, slow push-in', draw(lt, d, t, blit) {
    inA(); held.visible = true; held.scale.setScalar(1.4); held.position.set(-1.95, 1.0, -1.6); held.rotation.set(0, 0.3, 0); BG(-1.95, 1.45, -3.0); A.tin.visible = false; show(a.tool, -1.95, -0.12, -2.35, { mood: 'happy', armL: [20, 20], armR: [20, 20], look: [0, 0.5], blink: 0 }); held.snow(10 + lt * 0.6, 0.05);
    shoot([], V3(-1.83, 1.62, -0.5), V3(-1.88, 1.55, -0.78), V3(-1.95, 1.45, -1.6), null, eio(clamp(lt / d)), { fov: 44, focus: 0.65, bloom: 0.2 }); blit();
  } });
  add({ id: 'F21', at: W('slow', 14), note: 'tool guy face, mesmerised, globe below his chin', draw(lt, d, t, blit) {
    inA(); A.tin.visible = false; held.visible = true; held.scale.setScalar(1.0); held.position.set(-1.98, 0.8, -1.75); held.rotation.set(0, 0.3, 0); held.snow(11 + lt * 0.6, 0.05);
    show(a.tool, -2.0, 0, -2.1, { mood: 'happy', armL: [70, 70], armR: [70, 70], look: [0, 0.6], blink: 0 });
    shoot([a.tool], V3(-1.9, 1.55, -0.85), V3(-1.95, 1.55, -1.05), V3(-2.0, 1.45, -2.1), null, K(lt, d), { fov: 48 }); blit();
  } });
  // ═════ 15 · Like SNOW. ═════
  add({ id: 'F22', at: cut(15), note: 'hero macro: globe full of falling snow, sparkles', draw(lt, d, t, blit) {
    inA(); held.visible = true; held.scale.setScalar(1.4); held.position.set(-1.95, 1.0, -1.6); held.rotation.set(0, 0.3 + lt * 0.2, 0); BG(-1.95, 1.45, -3.0); A.tin.visible = false; show(a.tool, -1.95, -0.12, -2.35, { mood: 'happy', armL: [20, 20], armR: [20, 20], look: [0, 0.5], blink: 0 }); held.snow(12 + lt * 0.5, 0.1);
    shoot([], V3(-1.55, 1.52, -0.6), V3(-1.7, 1.5, -0.8), V3(-1.95, 1.42, -1.6), null, K(lt, d), { fov: 44, focus: 0.6, bloom: 0.3 }); blit(); sparkles(lt, [[250, 520], [840, 640], [260, 1150]], 1.0);
  } });
  cue(L(15), 'chime', { gain: 0.6 });
  // ═════ 16 · The surgeon? "It's snowing on my patient." ═════
  add({ id: 'F23', at: cut(16), note: 'surgeon under the globe lamp, flecks swirling in the beam, deadpan', draw(lt, d, t, blit) {
    inA(); A.light(t, 0.3, true, 0, 0.8);
    show(a.surg, 0.25, 0, -0.75, { mood: 'tired', armL: [20, 20], armR: [20, 20], look: [0, 0], blink: 0, talk: talk(t, lt > 0.4) });
    shoot([a.surg], V3(0.45, 1.45, 1.3), V3(0.36, 1.45, 1.05), V3(0.15, 2.0, -0.75), null, K(lt, d), { fov: 54, bloom: 0.06, exposure: 0.9, warm: 0.06 }); blit();
  } });
  add({ id: 'F24', at: W('still', 16), note: 'patient Jay on the table shivering under the flecks; nurse gasps', draw(lt, d, t, blit) {
    inA(); A.light(t, 0.25, true, 0, 0.9);
    show(a.jay, -0.1, 0.55, -1.0, { mood: 'worried', legs: 'sit', armL: [40, 130], armR: [40, 130], look: [0.1, -0.7], blink: 0, bob: Math.sin(t * 40) * 4 });
    show(a.nurse, -0.95, 0, -0.65, { mood: 'shock', armL: [140, 30], armR: [20, 20], look: [0.6, -0.6], blink: 0 });
    shoot([a.jay, a.nurse], V3(0.6, 1.85, 1.3), V3(0.45, 1.85, 1.05), V3(-0.2, 1.75, -1.0), null, K(lt, d), { fov: 54, bloom: 0.2 }); blit(); pill('STILL DARK', 640, 420, '#2A2638', '#FFFFFF', pop(lt, 0.2), 70, 0.1);
  } });
  cue(W('still', 16), 'boing', { gain: 0.35 });
  // ═════ 17 · Lamp? Total flop. ═════
  add({ id: 'F25', at: cut(17), note: 'FLOP stamp: surgeon points the tool guy away, lamp swinging', draw(lt, d, t, blit) {
    inA(); A.light(t, 0.6, true, 0.5, 0.6); A.lamp.rotation.z = Math.sin(t * 4) * 0.08;
    show(a.surg, 0.6, 0, -0.6, { mood: 'angry', armR: [100, 5], armL: [30, 50], look: [-0.8, 0], blink: 0 });
    show(a.tool, -0.6, 0, -0.4, { mood: 'sad', armL: [5, 5], armR: [5, 5], look: [0.5, 0.4], blink: 0, tears: 1 });
    shoot([a.surg, a.tool], V3(0.1, 1.7, 2.3), V3(0.0, 1.68, 1.9), V3(0, 1.55, -0.6), null, K(lt, d), { fov: 52 }); blit(); stamp(540, 300, 'FLOP', pop(lt, Wd('total', 17) - L(17)), '#E8243C', -0.14, 130);
  } });
  cue(Wd('total', 17) + 0.05, 'stamp', { gain: 0.8 });
  // ═════ 18 · But he can't stop shaking it. ═════
  add({ id: 'F26', at: cut(18), note: 'TURN: alone at the bench, he grins and shakes the little globe again', draw(lt, d, t, blit) {
    inA(); A.tin.visible = false; A.light(t, 0.02, false); holdG(held, -1.98, 0.78, -1.8, t, 0.7 + 0.3 * Math.sin(t * 2), 1.0);
    show(a.tool, -2.0, 0, -2.1, { mood: 'laugh', armL: [80 + Math.sin(t * 24) * 18, 60], armR: [80 - Math.sin(t * 24) * 18, 60], look: [0, 0.4], blink: 0, bob: Math.sin(t * 24) * 4 });
    shoot([a.tool], V3(-0.9, 1.6, 0.2), V3(-1.4, 1.6, -0.3), V3(-2.0, 1.35, -2.0), null, KI(lt, d), { fov: 52 }); blit(); burst(790, 360, 'AGAIN!', pop(lt, 0.6), '#FFE14A', 80, 0.08, INK);
  } });
  cue(L(18) + 0.1, 'rustle', { dur: 0.6, gain: 0.5 }); cue(L(18) + 0.8, 'rustle', { dur: 0.6, gain: 0.5 });
  // ═════ 19 · So he drops a tiny church inside, ═════
  add({ id: 'F27', at: cut(19), note: 'macro: a tiny church lowers into the globe', draw(lt, d, t, blit) {
    inA(); heldC.visible = true; heldC.scale.setScalar(1.4); heldC.position.set(-1.95, 1.0, -1.6); heldC.rotation.set(0, 0.25, 0); heldC.inside.visible = false; BG(-1.95, 1.45, -2.3); heldC.snow(t, 0.1);
    const k = eo(clamp(lt / (d * 0.7))); mini.visible = true; mini.scale.setScalar(0.27); mini.position.set(-1.95, 1.0 + 0.2 * 1.4 * 0.56 + (1 - k) * 1.0, -1.6); mini.rotation.set(0, 0.25 + (1 - k) * 0.8, (1 - k) * 0.3);
    shoot([], V3(-1.75, 1.75, -0.65), V3(-1.82, 1.65, -0.85), V3(-1.95, 1.5 - 0.1 * k, -1.6), null, K(lt, d), { fov: 46, focus: 0.85 }); blit();
  } });
  cue(L(19) + d0(19), 'plop', { gain: 0.6 });
  // ═════ 20 · and patents a "glass ball with snow effect." ═════
  add({ id: 'F28', at: cut(20), note: 'tool guy holds up the PATENT, globe with church on the bench, APPROVED stamp', draw(lt, d, t, blit) {
    inA(); A.tin.visible = false; A.light(t, 0.02, false); heldC.visible = true; heldC.inside.visible = true; heldC.scale.setScalar(1.0); heldC.position.set(-1.65, 0.99, -1.55); heldC.rotation.set(0, 0.4, 0); heldC.snow(t, 0.3);
    show(a.tool, -2.25, 0, -2.2, { mood: 'proud', armR: [120, 40], holdR: PROPS.patent, armL: [30, 50], look: [0.2, 0], blink: blink(t), v: 'pat' });
    shoot([a.tool], V3(-1.35, 1.7, 0.1), V3(-1.55, 1.7, -0.25), V3(-1.95, 1.55, -2.0), null, K(lt, d), { fov: 52 }); blit(); stamp(760, 420, 'APPROVED', pop(lt, Wd('snow', 20) - L(20)), '#2FA34E', 0.14, 70);
  } });
  cue(Wd('snow', 20), 'stamp', { gain: 0.7 });
  // ═════ 21 · People went NUTS. ═════
  add({ id: 'F29', at: cut(21), note: 'market: SNOW GLOBES stall mobbed, globes flying, tool guy beaming', draw(lt, d, t, blit) {
    inB(); B.gst.visible = true; B.snowAll(t, 0.6); B.toss(t);
    show(b.tool, 0, 0, -3.2, { mood: 'laugh', armL: [150, 20], armR: [150, 20], blink: 0, bob: Math.sin(t * 14) * 5 });
    [['lady', -0.9, 0], ['gent', 0.85, 1], ['kid', 0.0, 2]].forEach(([k, x, o]) => show(b[k], x, 0, -1.2 + (k === 'kid' ? 0.4 : 0), { mood: 'laugh', armL: [150 + Math.sin(t * 15 + o) * 15, 20], armR: [150 - Math.sin(t * 14 + o) * 15, 20], legs: 'jump', bob: -Math.abs(Math.sin(t * 10 + o)) * 30, blink: 0 }));
    shoot([b.tool, b.lady, b.gent, b.kid], V3(0.6, 1.9, 2.6), V3(0.1, 1.8, 2.0), V3(0, 1.55, -2.2), null, KI(lt, d), { fov: 56 }); blit();
  } });
  cue(L(21) + 0.05, 'gasp', { gain: 0.6 }); cue(L(21) + 0.3, 'plop', { gain: 0.5 }); cue(L(21) + 0.6, 'plop', { gain: 0.5 });
  // ═════ 22 · His family still makes them... ═════
  add({ id: 'F30', at: cut(22), note: "today: Jay's living room, the shelf wall of globes, Jay amazed", draw(lt, d, t, blit) {
    inC(); C.snowShelf(t, 0.35);
    show(c.jay, 0.7, 0, -1.6, { mood: 'shock', armL: [40, 120], armR: [20, 20], look: [-0.7, -0.2], blink: 0, legs: lt < 0.6 ? 'walk' : 'stand', phase: t * 9 });
    shoot([c.jay], V3(1.3, 1.9, 1.6), V3(0.6, 1.85, 1.2), V3(-0.3, 1.85, -3.0), V3(0, 1.8, -2.8), KI(lt, d), { fov: 54 }); blit(); pill('TODAY', 540, 220, '#2466D8', '#FFFFFF', pop(lt), 84);
  } });
  // ═════ 23 · three hundred thousand a year. ═════
  add({ id: 'F31', at: cut(23), note: 'track along the shelf of globes, 300,000 A YEAR pill', draw(lt, d, t, blit) {
    inC(); C.snowShelf(t, 0.6);
    shoot([], V3(-1.9, 2.1, -1.7), V3(0.3, 2.0, -1.9), V3(-1.2, 2.0, -3.25), V3(0.4, 1.9, -3.25), KI(lt, d), { fov: 50, focus: 1.4 }); blit(); pill('300,000 A YEAR', 540, 380, '#FFE14A', INK, pop(lt, 0.25), 76, -0.04);
  } });
  cue(L(23) + 0.25, 'ding', { gain: 0.6 });
  // ═════ 24 · And the snow recipe? ═════
  add({ id: 'F32', at: cut(24), note: 'Jay leans in at the big globe with a magnifier, sly', draw(lt, d, t, blit) {
    inC(); C.big.visible = true; C.big.scale.setScalar(0.6); C.big.position.set(0.6, 0.78, -1.8); C.big.rotation.y = 0.3; C.big.snow(t, 0.3);
    show(c.jay, 0.05, 0, -1.75, { mood: 'sly', armR: [80, 70], holdR: PROPS.magnify, armL: [20, 20], look: [0.7, 0.4], lean: 8, blink: 0, v: 'mg' });
    shoot([c.jay], V3(0.7, 1.55, 0.2), V3(0.5, 1.5, -0.1), V3(0.35, 1.3, -1.8), null, K(lt, d), { fov: 50 }); blit();
  } });
  // ═════ 25 · Still a family SECRET. ═════
  add({ id: 'F33', at: cut(25), note: 'padlocked SECRET SNOW jar, TOP SECRET stamp', draw(lt, d, t, blit) {
    inC(); C.jar.visible = true; C.jar.position.set(0.6, 0.78, -1.8); C.jar.rotation.y = -0.25 + lt * 0.15;
    shoot([], V3(0.95, 1.45, 0.15), V3(0.85, 1.4, -0.2), V3(0.6, 1.12, -1.8), null, K(lt, d), { fov: 46, focus: 1.0 }); blit(); stamp(540, 380, 'TOP SECRET', pop(lt, Wd('secret', 25) - L(25)), '#E8243C', -0.12, 86);
  } });
  cue(Wd('secret', 25), 'stamp', { gain: 0.8 });
  // ═════ 26 · So be honest... ═════
  add({ id: 'F34', at: cut(26), note: 'Jay by the tree shakes the big globe, sly look to camera', draw(lt, d, t, blit) {
    inC(); holdG(C.big, 0.05, 0.55, -1.2, t, 0.4, 0.6);
    show(c.jay, 0.0, 0, -1.55, { mood: 'sly', armL: [70 + Math.sin(t * 20) * 10, 70], armR: [70 - Math.sin(t * 20) * 10, 70], look: [0, 0], blink: 0, talk: talk(t) });
    shoot([c.jay], V3(0.6, 1.65, 0.7), V3(0.4, 1.6, 0.4), V3(0.1, 1.5, -1.55), null, K(lt, d), { fov: 50 }); blit();
  } });
  // ═════ 27 · what goes inside YOUR snow globe? ═════
  add({ id: 'F35', at: cut(27), note: 'Jay holds the question-mark globe to camera', draw(lt, d, t, blit) {
    inC(); holdG(C.big, 0.0, 0.55, -1.05, t, 0.25, 0.6);
    show(c.jay, 0.0, 0, -1.5, { mood: 'happy', armL: [70, 70], armR: [70, 70], look: [0, 0], blink: blink(t), talk: talk(t) });
    shoot([c.jay], V3(0.15, 1.55, 0.95), V3(0.1, 1.5, 0.55), V3(0.0, 1.45, -1.5), null, K(lt, d), { fov: 50 }); blit();
  } });
  add({ id: 'F36', at: W('gift', 27), note: 'macro: the ? globe, YOU? pill', draw(lt, d, t, blit) {
    inC(); C.big.visible = true; C.big.scale.setScalar(0.6); C.big.position.set(0.6, 0.78, -1.8); C.big.rotation.set(0, 0.2 + lt * 0.3, 0); C.big.snow(t, 0.8);
    shoot([], V3(0.75, 1.45, -0.6), V3(0.7, 1.4, -0.85), V3(0.6, 1.25, -1.8), null, K(lt, d), { fov: 46, focus: 0.95, bloom: 0.08, exposure: 0.82 }); blit(); pill('BEST GIFT EVER', 540, 300, '#FFE14A', INK, pop(lt, 0.15), 84, -0.05);
  } });
  cue(W('gift', 27) + 0.1, 'pop', { gain: 0.6 });
  return { shots: S, cues: CUES };
}
