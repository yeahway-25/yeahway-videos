// THE REAL REASON STOP SIGNS WERE YELLOW - shot list. Sets: OLD crossroads (1920s day), NIGHT (same road at night), OFFICE 1923, NEW street today. Host: JAY (coral tee).
import * as THREE from 'three';
import { ctx, clamp, lerp, eo, eio, eob, rnd } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import { Toon, PROPS, INK } from './core/toon.js';
import { road, office, drawSign, shapePts, V3 } from './stopset.js';

const mix = (a, b, k) => a.clone().lerp(b, k);
const talk = (t, on = 1) => (on ? 0.25 + 0.75 * Math.abs(Math.sin(t * 13)) * (0.6 + 0.4 * Math.sin(t * 5.3)) : 0);
const blink = (t, off = 0) => (((t + off) % 3.3) < 0.12 ? 1 : 0);
const at = (g, x, y, r, f) => { g.save(); g.translate(x, y); g.rotate(r); g.strokeStyle = INK; g.lineWidth = 6; g.lineJoin = 'round'; f(); g.restore(); };
Object.assign(PROPS, {
  rr: (g, x, y) => at(g, x, y - 20, 0, () => { g.fillStyle = '#8C939C'; g.fillRect(-8, -60, 16, 90); g.strokeRect(-8, -60, 16, 90); g.translate(0, -120); drawSign(g, 'circle', 95, '#FFD23E', 'RR'); }),
  pizza: (g, x, y) => at(g, x, y - 70, -0.1, () => { g.fillStyle = '#E8A24A'; g.beginPath(); g.arc(0, 0, 120, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#E8243C'; g.beginPath(); g.arc(0, 0, 100, 0, 7); g.fill(); g.fillStyle = '#FFE08A'; g.beginPath(); g.arc(0, 0, 92, 0, 7); g.fill(); g.fillStyle = '#C42A2A'; [[-40, -30], [35, -45], [10, 20], [-50, 40], [55, 35], [-5, -70], [60, -5]].forEach(([a, b]) => { g.beginPath(); g.arc(a, b, 17, 0, 7); g.fill(); g.stroke(); }); }),
  brush: (g, x, y, ang = 0, side = 1) => at(g, x, y, side * -0.6, () => { g.fillStyle = '#C98A4E'; g.beginPath(); g.roundRect(-10, -120, 20, 120, 6); g.fill(); g.stroke(); g.fillStyle = '#C9D2DC'; g.fillRect(-22, -150, 44, 30); g.strokeRect(-22, -150, 44, 30); g.fillStyle = '#E8243C'; g.beginPath(); g.roundRect(-24, -200, 48, 52, 10); g.fill(); g.stroke(); }),
  wrench: (g, x, y, ang = 0, side = 1) => at(g, x, y, side * -0.5, () => { g.fillStyle = '#C9D2DC'; g.beginPath(); g.roundRect(-9, -150, 18, 150, 6); g.fill(); g.stroke(); g.beginPath(); g.arc(0, -165, 26, 0.6, Math.PI * 2 - 0.6); g.fill(); g.stroke(); }),
});

const LOOK = {
  jay: { body: '#FF5A5F', pattern: 'plain', hat: 'quiff', hatCol: '#3A2418', neck: 'none', extra: [] },
  drvA: { body: '#C9A26B', pattern: 'vest', patCol: '#7A3E24', hat: 'cap', hatCol: '#3B3346', neck: 'scarf', neckCol: '#E8243C', extra: ['mustache', 'glasses'] },
  drvB: { body: '#8C4FC9', pattern: 'plain', hat: 'flower', hatCol: '#FF5A8A', neck: 'scarf', neckCol: '#FFD23E', extra: ['blush'] },
  eng: { body: '#F4EFE4', pattern: 'vest', patCol: '#2E5A44', hat: 'none', neck: 'bowtie', neckCol: '#E8243C', extra: ['glasses', 'mustache'] },
  eng2: { body: '#5BB8F0', pattern: 'vest', patCol: '#1F3A7A', hat: 'bowler', hatCol: '#3B3346', neck: 'tie', neckCol: '#FFD23E', extra: [] },
  work: { body: '#FF8A1C', pattern: 'overalls', patCol: '#2466D8', hat: 'cap', hatCol: '#FFD23E', extra: ['freckles'] },
};

export function buildShots(E) {
  const S = [], CUES = [];
  let pending = null, scene = null, expo = 1.0;
  const add = (o) => { const dr = o.draw; o.draw = (lt, d, t, blit) => { pending = null; dr(lt, d, t, () => { flush(); blit(); }); flush(); }; S.push(o); return o; };
  const cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const W = (w, l) => Wd(w, l) - 0.05;
  const cam = camera(50);
  const O = road(E, { era: 'old' }), N = road(E, { era: 'old', night: true }), D = office(E), Nw = road(E, { era: 'new' });
  const shoot = (people, from, to, a1, a2, k, look = {}) => {
    const f = look.fov || 50; if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); }
    cam.position.copy(mix(from, to, k)); const tgt = a2 ? mix(a1, a2, k) : a1; cam.up.set(0, 1, 0); cam.lookAt(tgt); if (look.roll) cam.rotateZ(look.roll);
    people.forEach((p) => p.face(cam));
    pending = { exposure: expo, sat: 1.22, warm: 0.03, bloom: 0.08, aperture: 0.0007, maxblur: 0.005, ...look, focus: look.focus ?? cam.position.distanceTo(tgt) };
  };
  const flush = () => { if (pending) { E.render(scene, cam, pending); pending = null; } };
  const P = (k, h = 1.78) => new Toon({ ...LOOK[k], extra: [...(LOOK[k].extra || [])] }, { height: h });
  const o = { jay: P('jay'), drvA: P('drvA'), drvB: P('drvB', 1.66), work: P('work') };
  const n = { drvA: P('drvA') };
  const d = { jay: P('jay'), eng: P('eng'), eng2: P('eng2') };
  const w = { jay: P('jay') };
  Object.values(o).forEach((p) => O.scene.add(p.group)); Object.values(n).forEach((p) => N.scene.add(p.group)); Object.values(d).forEach((p) => D.scene.add(p.group)); Object.values(w).forEach((p) => Nw.scene.add(p.group));
  const hide = (list) => list.forEach((p) => { p.group.visible = false; p.mesh.rotation.z = 0; });
  const inO = () => { scene = O.scene; expo = 1.0; O.reset(); hide(Object.values(o)); }, inN = () => { scene = N.scene; expo = 1.4; N.reset(); hide(Object.values(n)); N.stop.face('#E8243C', 'STOP', '#FFFFFF'); N.stop.faceMesh.material.color.set('#5A4E66'); },
    inD = () => { scene = D.scene; expo = 0.95; hide(Object.values(d)); }, inW = () => { scene = Nw.scene; expo = 1.0; Nw.reset(); hide(Object.values(w)); };
  const show = (p, x, y, z, st) => { p.group.visible = true; p.at(x, y, z); p.set(st); return p; };
  const toScreen = (v) => { cam.updateMatrixWorld(); const p = v.clone().project(cam); return [(p.x + 1) / 2 * 1080, (1 - p.y) / 2 * 1920]; };
  const drive = (R, p, c, st) => { const s = R.seatOf(c); return show(p, s.x, s.y, s.z, { legs: 'sit', ...st }); };

  // ── 2D overlays ──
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
  const SIGN = V3(3.7, 2.05, -0.3);
  const BRUSH = (p, t, dx, dy, sc) => { const sw = Math.sin(t * 22); ctx.save(); ctx.translate(p[0] + dx + sw * 50 * sc, p[1] + dy - sw * 35 * sc); ctx.rotate(-0.5 + sw * 0.2); ctx.scale(sc, sc); ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.fillStyle = '#C98A4E'; ctx.beginPath(); ctx.roundRect(-18, 40, 36, 220, 10); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#C9D2DC'; ctx.fillRect(-40, 0, 80, 44); ctx.strokeRect(-40, 0, 80, 44); ctx.fillStyle = '#E8243C'; ctx.beginPath(); ctx.roundRect(-44, -70, 88, 74, 14); ctx.fill(); ctx.stroke(); ctx.restore(); };

  // ═════ 0 · Stop signs used to be YELLOW. ═════
  const TAG = (sc) => { pill('STOP SIGNS WERE', 540, 160, '#FFFFFF', INK, sc, 62, -0.03); pill('YELLOW?!', 540, 290, '#FFE14A', INK, sc, 96, -0.03); };
  add({ id: 'F00', at: 0, note: 'FRAME 0: giant YELLOW STOP sign, Jay screaming + pointing at it, an old roadster skids in behind him in a dust cloud', draw(lt, dd, t, blit) {
    inO(); O.stop.face('HALF', 'STOP', INK);
    show(o.jay, 2.97, 0, 0.62, PANIC(t, { armR: [135 + Math.sin(t * 22) * 14, 10], armL: [150, 20], look: [0.5, -0.6] }));
    shoot([o.jay, o.drvA], V3(2.95, 1.2, 2.05), V3(2.97, 1.23, 1.9), V3(3.45, 1.85, -0.3), null, K(lt, dd), { fov: 62, roll: 0.06 }); blit(); TAG(1);
  } });
  cue(0.02, 'squish', { gain: 0.6 }); cue(0.35, 'squish', { gain: 0.5 }); cue(0.45, 'honk', { gain: 0.5 });
  add({ id: 'F01', at: 0.76, note: 'macro: Jay\'s brush slaps red paint across the YELLOW sign, drips', draw(lt, dd, t, blit) {
    inO(); O.stop.face('HALF', 'STOP', INK);
    shoot([], V3(3.25, 1.85, 1.4), V3(3.4, 1.95, 1.0), SIGN, null, K(lt, dd), { fov: 48 }); blit(); TAG(1);
    BRUSH(toScreen(SIGN), t, 290, -150, 1.7);
  } });
  cue(0.9, 'squish', { gain: 0.5 });
  // ═════ 1 · ...and the real reason is wild. ═════
  add({ id: 'F02', at: cut(1), note: 'Jay turns to camera, finger up, the yellow sign right behind him', draw(lt, dd, t, blit) {
    inO(); O.car(O.carA, 1.2, -2.8, 0, 0); drive(O, o.drvA, O.carA, { mood: 'dizzy', armL: [20, 20], armR: [20, 20], blink: 0 });
    show(o.jay, 2.7, 0, 0.9, { mood: lt < 0.5 ? 'shock' : 'smug', armR: [150, 10], armL: [20, 20], look: [0, 0], blink: blink(t), talk: talk(t) });
    shoot([o.jay, o.drvA], V3(2.1, 1.6, 3.4), V3(2.2, 1.62, 3.0), V3(3.0, 1.75, -0.2), null, K(lt, dd), { fov: 54 }); blit();
  } });
  add({ id: 'F03', at: W('code', 1), note: 'punch-in on the YELLOW STOP sign, sparkles', draw(lt, dd, t, blit) {
    inO(); shoot([], V3(3.15, 1.85, 1.6), V3(3.35, 1.95, 1.05), SIGN, null, K(lt, dd), { fov: 46 }); blit(); sparkles(lt, [[250, 600], [830, 700], [300, 1150]], 1);
  } });
  cue(W('code', 1), 'sparkle', { dur: 0.8, gain: 0.6 });
  // ═════ 2 · So. Nineteen twenty-three. ═════
  const traffic = (t, k) => { O.stop.visible = false; O.car(O.carA, 1.2, lerp(4, -3.0, k), Math.PI, t); O.car(O.carB, lerp(-14, -1.5, k), -5.3, Math.PI / 2, t); drive(O, o.drvA, O.carA, { mood: 'happy', armL: [60, 90], armR: [60, 90], blink: 0, look: [-0.5, 0] }); drive(O, o.drvB, O.carB, { mood: 'happy', armL: [60, 90], armR: [60, 90], blink: blink(t), look: [0.5, 0] }); };
  add({ id: 'F04', at: cut(2), note: 'crane down onto the dirt crossroads, two old roadsters heading for the same corner; 1923 pill', draw(lt, dd, t, blit) {
    inO(); traffic(t, 0.15 + KI(lt, dd) * 0.35);
    shoot([o.drvA, o.drvB], V3(6.5, 5.5, 6), V3(4.9, 2.1, 2.7), V3(0.5, 0.8, -4), V3(2.4, 1.3, -2.2), KI(lt, dd), { fov: 56 }); blit(); pill('1923', 540, 230, '#E8243C', '#FFFFFF', pop(lt), 96);
  } });
  cue(L(2) + 0.2, 'chug', { dur: 1.2, gain: 0.5 });
  // ═════ 3 · Cars everywhere... and crossroads are CHAOS. ═════
  add({ id: 'F05', at: cut(3), note: 'both roadsters reach the crossroads at once, honking; near miss', draw(lt, dd, t, blit) {
    inO(); const k = 0.5 + KI(lt, dd) * 0.42; traffic(t, k);
    o.drvA.set({ legs: 'sit', ...PANIC(t, { look: [-0.6, 0] }) }); o.drvB.set({ legs: 'sit', ...PANIC(t, { look: [0.6, 0] }) });
    shoot([o.drvA, o.drvB], V3(-3.6, 1.7, 2.4), V3(-3.2, 1.6, 1.8), V3(-0.2, 1.0, -4.2), null, K(lt, dd), { fov: 56 }); blit(); burst(760, 330, 'HONK!', pop(lt, 0.3), '#FFE14A', 92, 0.08, INK);
  } });
  cue(L(3) + 0.35, 'honk', { gain: 0.6 }); cue(L(3) + 0.8, 'honk', { gain: 0.5 }); cue(W('CHAOS', 3), 'skid', { dur: 0.6, gain: 0.6 });
  add({ id: 'F06', at: W('CHAOS', 3), note: 'close: the flower-hat driver screams, CHAOS stamp', draw(lt, dd, t, blit) {
    inO(); traffic(t, 0.93); o.drvB.set({ legs: 'sit', ...PANIC(t, { look: [0.6, 0] }) }); o.drvA.set({ legs: 'sit', ...PANIC(t, { look: [-0.6, 0] }) });
    const s = O.seatOf(O.carB); shoot([o.drvB, o.drvA], V3(s.x - 0.3, 1.6, s.z + 2.6), V3(s.x - 0.2, 1.6, s.z + 2.2), V3(s.x + 0.3, 1.4, s.z), null, K(lt, dd), { fov: 54, roll: -0.05 }); blit(); stamp(540, 300, 'CHAOS', pop(lt, 0.05), '#E8243C', -0.12, 120);
  } });
  // ═════ 4 · So highway engineers make a secret code: ═════
  const team = (t, ov = {}) => { show(d.eng, -0.55, 0, -4.25, { mood: 'smug', armL: [60, 100], armR: [20, 20], look: [0, 0], blink: blink(t), ...(ov.eng || {}) }); show(d.eng2, 0.75, 0, -4.3, { mood: 'happy', armL: [20, 20], armR: [70, 90], look: [-0.4, 0], blink: blink(t, 1.2), ...(ov.eng2 || {}) }); if (!ov.nojay) show(d.jay, -1.75, 0, -2.3, { mood: 'happy', armL: [20, 20], armR: [20, 20], look: [0.6, 0], blink: blink(t, 0.6), ...(ov.jay || {}) }); };
  add({ id: 'F07', at: cut(4), note: 'office 1923: two engineers behind a drafting table with sign stands, danger chart on the wall; Jay leans in', draw(lt, dd, t, blit) {
    inD(); team(t);
    shoot(Object.values(d), V3(0.6, 2.0, 0.9), V3(0.35, 1.9, 0.4), V3(0, 1.4, -3.9), null, KI(lt, dd), { fov: 56 }); blit(); pill('HIGHWAY ENGINEERS', 540, 230, '#2466D8', '#FFFFFF', pop(lt), 62);
  } });
  cue(L(4) + 0.1, 'rustle', { dur: 0.6, gain: 0.5 });
  add({ id: 'F08', at: W('rule', 4), note: 'close: the mustached engineer, sly, finger to his lips; SECRET CODE', draw(lt, dd, t, blit) {
    inD(); team(t, { eng: { mood: 'sly', armR: [150, 150], look: [0, 0], blink: 0 }, nojay: true });
    shoot([d.eng, d.eng2], V3(-0.35, 1.75, -2.4), V3(-0.4, 1.75, -2.65), V3(-0.55, 1.6, -4.25), null, K(lt, dd), { fov: 50 }); blit(); pill('THE RULE', 540, 260, '#FFE14A', INK, pop(lt, 0.1), 74, -0.04);
  } });
  cue(W('rule', 4), 'tock', { gain: 0.6 });
  // ═════ 5 · the more CORNERS a sign has... ═════
  const OCT = V3(0.85, 1.49, -3.5);
  add({ id: 'F09', at: cut(5), note: 'macro: the yellow octagon on the table, corners light up and count 1..8', draw(lt, dd, t, blit) {
    inD(); team(t, { nojay: true, eng2: { armR: [100, 40] } });
    shoot([d.eng, d.eng2], V3(0.92, 1.62, -1.75), V3(0.88, 1.58, -1.98), OCT, null, K(lt, dd), { fov: 44 }); blit();
    const nShow = Math.min(8, Math.floor(clamp(lt / (dd * 0.8)) * 8.99));
    shapePts('oct', 0.3).forEach(([x, y], i) => { if (i >= nShow) return; const p = toScreen(V3(OCT.x + x * 1.12, OCT.y + y * 1.12, OCT.z + 0.02)); const s = pop(lt, i * dd * 0.1); ctx.save(); ctx.translate(p[0], p[1]); ctx.scale(s, s); ctx.fillStyle = '#E8243C'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, 38, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#FFFFFF'; ctx.font = '900 44px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(i + 1), 0, 2); ctx.restore(); });
  } });
  for (let i = 0; i < 8; i++) cue(L(5) + i * (Le(5) - L(5)) * 0.1, 'tock', { gain: 0.35 });
  // ═════ 6 · the more DANGER it means. ═════
  add({ id: 'F10', at: cut(6), note: 'Jay close, shocked, sweating; MORE CORNERS = MORE DANGER', draw(lt, dd, t, blit) {
    inD(); team(t, { jay: PANIC(t, { scream: 0, armL: [100, 140], armR: [100, 140], look: [0.5, 0], bob: 0 }) });
    shoot([d.jay, d.eng], V3(-1.25, 1.7, -0.75), V3(-1.35, 1.68, -1.0), V3(-1.7, 1.5, -2.3), null, K(lt, dd), { fov: 52 }); blit(); pill('MORE SIDES', 540, 200, '#FFFFFF', INK, pop(lt), 66, -0.03); pill('= MORE DANGER', 540, 330, '#E8243C', '#FFFFFF', pop(lt, W('DANGER', 6) - L(6)), 72, -0.03);
  } });
  cue(W('DANGER', 6), 'boing', { gain: 0.5 });
  // ═════ 7 · Diamond? Careful. ═════
  const DIA = V3(-0.9, 1.49, -3.5);
  add({ id: 'F11', at: cut(7), note: 'push-in on the yellow diamond sign; CAREFUL', draw(lt, dd, t, blit) {
    inD(); team(t, { nojay: true });
    shoot([d.eng, d.eng2], V3(-1.05, 1.64, -1.75), V3(-0.98, 1.58, -2.05), DIA, null, K(lt, dd), { fov: 44 }); blit(); pill('CAREFUL', 540, 260, '#FFE14A', INK, pop(lt, W('Careful', 7) - L(7)), 80, -0.04);
  } });
  cue(W('Careful', 7), 'pop', { gain: 0.6 });
  // ═════ 8 · Eight corners? STOP. ═════
  add({ id: 'F12', at: cut(8), note: 'punch on the yellow octagon; STOP stamp', draw(lt, dd, t, blit) {
    inD(); team(t, { nojay: true });
    shoot([d.eng, d.eng2], V3(0.7, 1.62, -1.8), V3(0.82, 1.55, -2.2), OCT, null, K(lt, dd), { fov: 44, roll: 0.04 }); blit(); stamp(540, 300, 'STOP', pop(lt, W('STOP', 8) - L(8)), '#E8243C', -0.1, 140);
  } });
  cue(W('STOP', 8), 'stamp', { gain: 0.8 });
  // ═════ 9 · And the scariest shape of all? ═════
  add({ id: 'F13', at: cut(9), note: 'the engineer hides a sign behind his back, sly; Jay leans in, sweating', draw(lt, dd, t, blit) {
    inD(); team(t, { eng: { mood: 'sly', armL: [30, 20], armR: [30, 20], look: [-0.4, 0], blink: 0 }, eng2: { mood: 'worried', look: [-0.4, 0] }, jay: { mood: 'worried', sweat: 1, armL: [60, 120], armR: [20, 20], look: [0.6, 0], lean: 10, blink: 0 } });
    shoot(Object.values(d), V3(-0.6, 1.75, -0.9), V3(-0.75, 1.7, -1.5), V3(-1.0, 1.45, -3.4), null, KI(lt, dd), { fov: 52 }); blit();
  } });
  cue(L(9) + 0.2, 'heartbeat', { gain: 0.5 }); cue(L(9) + 0.85, 'heartbeat', { gain: 0.5 });
  // ═════ 10 · Infinite corners. A circle. ═════
  add({ id: 'F14', at: cut(10), note: 'REVEAL: the engineer raises a round yellow RR sign; Jay mind-blown; INFINITE CORNERS', draw(lt, dd, t, blit) {
    inD(); team(t, { eng: { mood: 'proud', armR: [140, 20], holdR: PROPS.rr, armL: [150, 20], look: [0, 0], blink: 0, v: 'rr' }, jay: PANIC(t, { look: [0.6, -0.1] }) });
    shoot(Object.values(d), V3(-0.4, 1.8, -1.3), V3(-0.5, 1.78, -1.6), V3(-0.8, 1.7, -3.6), null, K(lt, dd), { fov: 54 }); blit(); { const p = toScreen(V3(-1.75, 1.9, -2.3)); lines(p[0], p[1], pop(lt, 0.1), INK, 110); } pill('INFINITE SIDES', 540, 250, '#FFFFFF', INK, pop(lt, 0.1), 64);
  } });
  cue(L(10) + 0.1, 'ding', { gain: 0.5 });
  add({ id: 'F15', at: W('circle', 10), note: 'the DANGER LEVEL chart: the circle has the most danger dots; MAX!', draw(lt, dd, t, blit) {
    inD(); team(t, { nojay: true, eng: { mood: 'proud', armR: [140, 20], holdR: PROPS.rr, armL: [150, 20], look: [0.3, 0], blink: 0, v: 'rr' }, eng2: { mood: 'shock', armR: [120, 30], armL: [150, 20], look: [0.5, -0.3], blink: 0, sweat: 1 } });
    shoot([d.eng, d.eng2], V3(0.5, 2.35, -2.1), V3(0.7, 2.35, -2.75), V3(1.0, 2.0, -5.88), null, KI(lt, dd), { fov: 54 }); blit(); burst(780, 300, 'MAX!', pop(lt, 0.1), '#E8243C', 96, 0.08);
  } });
  cue(W('circle', 10), 'boing', { gain: 0.5 });
  // ═════ 11 · For train crossings. ═════
  add({ id: 'F16', at: cut(11), note: 'the round RR sign at the railroad crossing; steam train charging in with smoke', draw(lt, dd, t, blit) {
    inO(); O.tr.position.x = lerp(-20, -6, KI(lt, dd)); O.tr.update(t, 6);
    shoot([], V3(2.0, 1.5, -5.0), V3(2.2, 1.6, -5.7), V3(3.2, 1.9, -10.0), V3(2.0, 1.9, -13), KI(lt, dd), { fov: 58 }); blit(); pill('TRAIN CROSSING', 540, 230, '#1F3A7A', '#FFFFFF', pop(lt), 66);
  } });
  cue(L(11), 'whistle', { dur: 1.2, gain: 0.8 }); cue(L(11) + 0.2, 'chug', { dur: 2.2, gain: 0.6 });
  // ═════ 12 · Infinite corners? RUN. ═════
  add({ id: 'F17', at: cut(12), note: 'Jay sprints toward camera down the dirt road, screaming, the train blasting through behind him; RUN!', draw(lt, dd, t, blit) {
    inO(); O.tr.position.x = lerp(-7, 7, clamp(lt / dd)); O.tr.update(t, 8);
    show(o.jay, 1.0, 0, lerp(-11.4, -9.0, clamp(lt / dd)), PANIC(t, { legs: 'run', phase: t * 16, armL: [150, 40], armR: [120, 60] }));
    shoot([o.jay], V3(1.0, 1.4, -6.0), V3(1.0, 1.45, -6.4), V3(1.0, 1.5, -11), null, K(lt, dd), { fov: 56 }); blit(); burst(540, 330, 'RUN!', pop(lt, W('RUN', 12) - L(12)), '#E8243C', 120, -0.08); speed(60, 520, 1020, 900, 0.8);
  } });
  cue(W('RUN', 12), 'whistle', { dur: 0.8, gain: 0.6 });
  // ═════ 13 · But stop signs had a problem. ═════
  add({ id: 'F18', at: cut(13), note: 'NIGHT: the roadster rolls toward the crossroads, headlights on; AT NIGHT pill', draw(lt, dd, t, blit) {
    inN(); const c = N.car(N.carA, 1.2, lerp(9, 4.5, KI(lt, dd)), Math.PI, t); N.lights(c); drive(N, n.drvA, c, { mood: 'happy', armL: [60, 90], armR: [60, 90], blink: blink(t), look: [0, 0] });
    shoot([n.drvA], V3(-1.8, 1.9, 8.4), V3(-1.4, 1.8, 6.6), V3(2.0, 1.3, -1), null, KI(lt, dd), { fov: 56 }); blit(); pill('AT NIGHT', 540, 230, '#FFE14A', INK, pop(lt, -0.2), 100);
  } });
  cue(L(13), 'chug', { dur: 1.4, gain: 0.4 });
  // ═════ 14 · Red at night? Barely visible. ═════
  add({ id: 'F19', at: cut(14), note: 'over the driver shoulder: a RED stop sign, almost black in the dark, he drives right past it', draw(lt, dd, t, blit) {
    inN(); const c = N.car(N.carA, 1.2, lerp(3.6, 0.4, clamp(lt / dd)), Math.PI, t); N.lights(c); drive(N, n.drvA, c, { mood: 'happy', armL: [60, 90], armR: [60, 90], blink: 0, look: [-0.3, 0] });
    shoot([n.drvA], V3(0.6, 1.9, 6.0), V3(0.8, 1.85, 4.4), V3(3.4, 1.9, -0.3), null, K(lt, dd), { fov: 52 }); blit(); { const p = toScreen(V3(3.7, 2.05, -0.3)); pill('?', p[0], p[1] - 230, '#FFFFFF', INK, pop(lt, 0.3), 70); }
  } });
  add({ id: 'F20', at: W('Barely', 14), note: 'macro: the red sign, dull and dark; BARELY VISIBLE stamp', draw(lt, dd, t, blit) {
    inN(); shoot([], V3(3.3, 1.9, 1.5), V3(3.45, 1.98, 1.0), V3(3.7, 2.05, -0.3), null, K(lt, dd), { fov: 46 }); blit(); stamp(540, 330, 'BARELY VISIBLE', pop(lt, 0.05), '#E8243C', -0.1, 74);
  } });
  cue(W('Barely', 14), 'thud', { gain: 0.5 });
  // ═════ 15 · So they went with yellow... ═════
  add({ id: 'F21', at: cut(15), note: 'night: the YELLOW sign blazes in the headlights, the driver brakes hard, happy', draw(lt, dd, t, blit) {
    inN(); N.stop.face('#FFD23E', 'STOP', INK); const k = eo(clamp(lt / 0.7)); N.stop.glow(0.15 + 0.5 * k); const c = N.car(N.carA, 1.2, lerp(4.4, 2.6, k), Math.PI, t * (1 - k)); N.lights(c); drive(N, n.drvA, c, { mood: k > 0.7 ? 'happy' : 'shock', armL: [60, 90], armR: [60, 90], blink: 0, look: [0.5, -0.2] });
    shoot([n.drvA], V3(2.0, 1.6, 4.4), V3(2.3, 1.65, 3.8), V3(2.9, 1.6, -0.5), null, K(lt, dd), { fov: 54 }); blit(); sparkles(lt, [[700, 500], [900, 760]], 0.9);
  } });
  cue(L(15) + 0.1, 'skid', { dur: 0.5, gain: 0.5 }); cue(L(15) + 0.5, 'ding', { gain: 0.5 });
  // ═════ 16 · for THIRTY years. ═════
  add({ id: 'F22', at: cut(16), note: 'day: orbit around the yellow sign while a year counter rolls 1924 -> 1954; 30 YEARS', draw(lt, dd, t, blit) {
    inO(); shoot([], V3(1.9, 1.7, 2.3), V3(4.9, 1.8, 2.0), SIGN, null, KI(lt, dd), { fov: 52 }); blit();
    const yr = Math.round(lerp(1924, 1954, clamp(lt / (dd * 0.9)))); pill(String(yr), 540, 250, '#FFFFFF', INK, pop(lt), 110); stamp(540, 430, '30 YEARS', pop(lt, W('THIRTY', 16) - L(16)), '#E8243C', -0.08, 84);
  } });
  cue(W('THIRTY', 16), 'stamp', { gain: 0.6 });
  // ═════ 17 · Until 1954, when they finally got a red that glows. ═════
  add({ id: 'F23', at: cut(17), note: '1954: a road worker in orange overalls swaps the yellow face for a RED one; 1954 pill', draw(lt, dd, t, blit) {
    inO(); const swapAt = dd * 0.45, sw = lt > swapAt; if (sw) O.stop.face('#E8243C', 'STOP', '#FFFFFF');
    show(o.work, 3.05, 0, 0.35, { mood: sw ? 'proud' : 'happy', armR: [150 + Math.sin(t * 18) * (sw ? 0 : 10), 20], holdR: PROPS.wrench, armL: [20, 20], look: [0.4, -0.5], blink: blink(t), v: 'wr' });
    shoot([o.work], V3(1.7, 1.7, 3.2), V3(1.9, 1.75, 2.8), V3(3.2, 1.6, -0.1), null, K(lt, dd), { fov: 54 }); blit(); pill('1954', 540, 230, '#E8243C', '#FFFFFF', pop(lt), 96);
    if (sw) { const p = toScreen(SIGN); lines(p[0], p[1], pop(lt, swapAt), '#FFFFFF', 120); }
  } });
  cue(L(17) + 0.3, 'clunk', { gain: 0.5 });
  add({ id: 'F24', at: W('shines', 17) - 0.25, note: 'hero macro: the new RED stop sign shines, sparkles', draw(lt, dd, t, blit) {
    inO(); O.stop.face('#E8243C', 'STOP', '#FFFFFF'); O.stop.glow(0.15);
    shoot([], V3(3.25, 1.85, 1.4), V3(3.45, 1.98, 0.85), SIGN, null, K(lt, dd), { fov: 46 }); blit(); sparkles(lt, [[240, 560], [840, 640], [280, 1120], [820, 1180]], 1.1);
  } });
  cue(W('shines', 17), 'sparkle', { dur: 1.0, gain: 0.7 });
  // ═════ 18 · And in the US? Train warning signs are STILL round. ═════
  const RRW = V3(3.7, 2.16, -9.5);
  const jayCar = (t, z, st) => { const c = Nw.car(Nw.carA, 1.4, z, Math.PI, t); drive(Nw, w.jay, c, st); return c; };
  add({ id: 'F25', at: cut(18), note: 'TODAY: Jay in his teal convertible pulls up to the railroad crossing, round yellow sign; USA TODAY pill', draw(lt, dd, t, blit) {
    inW(); jayCar(t * (1 - KI(lt, dd)), lerp(-3.5, -6.6, eo(clamp(lt / dd))), { mood: 'happy', armL: [60, 90], armR: [60, 90], blink: blink(t), look: [0.4, 0] });
    shoot([w.jay], V3(-0.6, 1.9, -1.6), V3(-0.3, 1.85, -2.6), V3(2.6, 1.5, -9.2), null, KI(lt, dd), { fov: 54 }); blit(); pill('USA · TODAY', 540, 230, '#2466D8', '#FFFFFF', pop(lt), 76);
  } });
  cue(L(18) + 0.2, 'chug', { dur: 1.0, gain: 0.3 });
  add({ id: 'F26', at: W('STILL', 18), note: 'Jay double-take at the round sign, close; STILL ROUND?!', draw(lt, dd, t, blit) {
    inW(); const c = jayCar(0, -6.6, PANIC(t, { scream: 0, armL: [130, 40], armR: [60, 90], look: [0.6, -0.2], bob: 0 }));
    const s = Nw.seatOf(c); shoot([w.jay], V3(s.x + 0.5, 1.95, s.z + 1.9), V3(s.x + 0.45, 1.92, s.z + 1.55), V3(s.x + 0.1, 1.7, s.z), null, K(lt, dd), { fov: 52 }); blit(); burst(760, 330, 'STILL ROUND?!', pop(lt, 0.05), '#FFE14A', 62, 0.08, INK);
  } });
  cue(W('STILL', 18), 'boing', { gain: 0.5 });
  // ═════ 19 · The most dangerous shape on the road. ═════
  add({ id: 'F27', at: cut(19), note: 'low hero shot up at the round yellow sign; MOST DANGEROUS SHAPE', draw(lt, dd, t, blit) {
    inW(); jayCar(0, -6.6, { mood: 'worried', armL: [60, 90], armR: [60, 90], blink: 0, look: [0.6, -0.3], sweat: 1 });
    shoot([w.jay], V3(2.75, 0.85, -6.6), V3(3.1, 0.95, -7.4), RRW, null, KI(lt, dd), { fov: 54 }); blit(); pill('100 YEARS LATER', 540, 230, '#E8243C', '#FFFFFF', pop(lt, 0.2), 66);
  } });
  // ═════ 20 · Which means your pizza? ═════
  add({ id: 'F28', at: cut(20), note: 'Jay on the sidewalk with a whole pizza, slowly looks down at it', draw(lt, dd, t, blit) {
    inW(); show(w.jay, -4.2, 0.16, -1.2, { mood: lt < dd * 0.5 ? 'happy' : 'worried', armR: [110, 40], holdR: PROPS.pizza, armL: [20, 20], look: [lt < dd * 0.5 ? 0 : 0.3, lt < dd * 0.5 ? 0 : 0.6], blink: 0, v: 'pz' });
    shoot([w.jay], V3(-3.3, 1.75, 1.1), V3(-3.5, 1.7, 0.6), V3(-4.1, 1.45, -1.2), null, K(lt, dd), { fov: 52 }); blit();
  } });
  // ═════ 21 · Maximum danger. ═════
  add({ id: 'F29', at: cut(21), note: 'close: Jay holds the pizza at arm length, terrified; MAXIMUM DANGER stamp', draw(lt, dd, t, blit) {
    inW(); show(w.jay, -4.2, 0.16, -1.2, PANIC(t, { scream: 0, armR: [120, 20], holdR: PROPS.pizza, armL: [150, 20], look: [0.4, 0.2], v: 'pz' }));
    shoot([w.jay], V3(-3.8, 1.7, 0.1), V3(-3.9, 1.68, -0.15), V3(-4.15, 1.55, -1.2), null, K(lt, dd), { fov: 52, roll: 0.05 }); blit(); stamp(540, 300, 'MAXIMUM DANGER', pop(lt, 0.15), '#E8243C', -0.1, 76);
  } });
  cue(L(21) + 0.15, 'stamp', { gain: 0.7 });
  // ═════ 22 · So be honest... ═════
  const stopCar = (t, z, st) => { const c = Nw.car(Nw.carA, 1.4, z, Math.PI, t); drive(Nw, w.jay, c, st); return c; };
  add({ id: 'F30', at: cut(22), note: 'Jay in his convertible at the modern red STOP sign, sly look to camera', draw(lt, dd, t, blit) {
    inW(); stopCar(0, 1.4, { mood: 'sly', armL: [60, 90], armR: [140, 20], blink: blink(t), look: [0, 0], talk: talk(t) });
    shoot([w.jay], V3(1.6, 1.95, 4.6), V3(1.7, 1.9, 4.1), V3(2.75, 1.65, 0.2), null, K(lt, dd), { fov: 54 }); blit();
  } });
  // ═════ 23 · what round thing in YOUR house is the scariest? ═════
  add({ id: 'F31', at: cut(23), note: 'Jay on the sidewalk, pizza in hand, sly to camera; round-thing pills pop: DONUT? CLOCK? YOUR HEAD?', draw(lt, dd, t, blit) {
    inW(); show(w.jay, -4.2, 0.16, -1.2, { mood: 'sly', armR: [110, 40], holdR: PROPS.pizza, armL: [150, 10], look: [0, 0], blink: blink(t), talk: talk(t), v: 'pz' });
    shoot([w.jay], V3(-3.6, 1.75, 0.9), V3(-3.75, 1.72, 0.45), V3(-4.15, 1.5, -1.2), null, K(lt, dd), { fov: 54 }); blit();
    pill('DONUT?', 260, 240, '#FFFFFF', INK, pop(lt, 0.15), 58, -0.06); pill('CLOCK?', 800, 330, '#FFE14A', INK, pop(lt, 0.55), 58, 0.05); pill('YOUR HEAD?', 330, 470, '#FF5A8A', '#FFFFFF', pop(lt, W('scariest', 23) - L(23)), 60, -0.04);
  } });
  cue(L(23) + 0.15, 'pop', { gain: 0.5 }); cue(L(23) + 0.55, 'pop', { gain: 0.5 }); cue(W('scariest', 23), 'boing', { gain: 0.5 });
  return { shots: S, cues: CUES };
}
