// THE REAL REASON PAPER CUPS EXIST - shot list. Sets: STATION 1908 (one tin cup on a chain), SCHOOL 1908 (one dipper), OFFICE today. Host: JAY (coral tee).
import * as THREE from 'three';
import { ctx, clamp, lerp, eo, eio, eob, rnd } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import { Toon, PROPS, INK } from './core/toon.js';
import { station, school, office, paperCup, tinCup, V3 } from './cupset.js';

const mix = (a, b, k) => a.clone().lerp(b, k);
const talk = (t, on = 1) => (on ? 0.25 + 0.75 * Math.abs(Math.sin(t * 13)) * (0.6 + 0.4 * Math.sin(t * 5.3)) : 0);
const blink = (t, off = 0) => (((t + off) % 3.3) < 0.12 ? 1 : 0);
const at = (g, x, y, r, f) => { g.save(); g.translate(x, y); g.rotate(r); g.strokeStyle = INK; g.lineWidth = 6; g.lineJoin = 'round'; f(); g.restore(); };
const cup2d = (g, txt = '', s = 1) => { g.scale(s, s); g.fillStyle = '#FFFFFF'; g.beginPath(); g.moveTo(-46, -120); g.lineTo(46, -120); g.lineTo(34, 0); g.lineTo(-34, 0); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#2466D8'; g.beginPath(); g.moveTo(-42, -86); g.lineTo(42, -86); g.lineTo(38, -46); g.lineTo(-38, -46); g.closePath(); g.fill(); g.stroke(); if (txt) { g.fillStyle = '#FFFFFF'; g.font = '900 26px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 0, -65); } g.fillStyle = '#6CC6FF'; g.beginPath(); g.ellipse(0, -120, 44, 9, 0, 0, 7); g.fill(); g.stroke(); };
Object.assign(PROPS, {
  pcup: (g, x, y) => at(g, x, y - 10, 0, () => cup2d(g, '', 1)),
  dipper: (g, x, y, ang = 0, side = 1) => at(g, x, y, side * -0.4, () => { g.fillStyle = '#DCE4EE'; g.beginPath(); g.roundRect(-8, -150, 16, 160, 6); g.fill(); g.stroke(); g.beginPath(); g.ellipse(0, -170, 48, 30, 0, 0, Math.PI); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#9AA6B4'; g.beginPath(); g.ellipse(0, -170, 48, 10, 0, 0, 7); g.fill(); g.stroke(); }),
  scissors: (g, x, y, ang = 0, side = 1) => at(g, x, y - 20, side * -0.5, () => { g.fillStyle = '#E8EEF4'; g.beginPath(); g.moveTo(-10, 0); g.lineTo(-4, -190); g.lineTo(6, -190); g.lineTo(12, 0); g.closePath(); g.fill(); g.stroke(); g.save(); g.rotate(0.22); g.beginPath(); g.moveTo(-10, 0); g.lineTo(-4, -180); g.lineTo(6, -180); g.lineTo(12, 0); g.closePath(); g.fill(); g.stroke(); g.restore(); g.fillStyle = '#E8243C'; [[-26, 34], [26, 30]].forEach(([dx, dy]) => { g.beginPath(); g.ellipse(dx, dy, 24, 30, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#FFF'; g.beginPath(); g.ellipse(dx, dy, 10, 15, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#E8243C'; }); }),
  article: (g, x, y) => at(g, x, y - 110, -0.05, () => { g.fillStyle = '#FFF6DE'; g.beginPath(); g.rect(-120, -150, 240, 300); g.fill(); g.stroke(); g.fillStyle = '#E8243C'; g.fillRect(-120, -150, 240, 46); g.strokeRect(-120, -150, 240, 46); g.fillStyle = '#FFFFFF'; g.font = '900 22px Inter'; g.textAlign = 'center'; g.fillText('MAGAZINE · 1908', 0, -120); g.fillStyle = INK; g.font = '900 44px Inter'; g.fillText('DEATH', 0, -54); g.font = '900 30px Inter'; g.fillText('IN SCHOOL', 0, -14); g.fillText('DRINKING', 0, 22); g.fillStyle = '#E8243C'; g.font = '900 46px Inter'; g.fillText('CUPS', 0, 70); g.fillStyle = '#9B958A'; for (let i = 0; i < 3; i++) g.fillRect(-90, 92 + i * 16, 180, 7); }),
  pen: (g, x, y, ang = 0, side = 1) => at(g, x, y, side * -0.6, () => { g.fillStyle = '#1F1C33'; g.beginPath(); g.roundRect(-7, -110, 14, 110, 5); g.fill(); g.stroke(); g.fillStyle = '#FFD23E'; g.beginPath(); g.moveTo(-7, -110); g.lineTo(7, -110); g.lineTo(0, -135); g.closePath(); g.fill(); g.stroke(); }),
  bag: (g, x, y) => at(g, x, y + 20, 0, () => { g.fillStyle = '#7A3E24'; g.beginPath(); g.roundRect(-80, -40, 160, 110, 12); g.fill(); g.stroke(); g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.arc(0, -40, 30, Math.PI, 0); g.stroke(); g.fillStyle = '#FFD23E'; g.fillRect(-12, -10, 24, 18); }),
  kup: (g, x, y) => at(g, x, y - 60, -0.06, () => { g.fillStyle = '#FFFFFF'; g.beginPath(); g.rect(-95, -80, 190, 150); g.fill(); g.stroke(); g.fillStyle = '#2FA34E'; g.fillRect(-95, -80, 190, 40); g.strokeRect(-95, -80, 190, 40); g.fillStyle = '#FFFFFF'; g.font = '900 30px Inter'; g.textAlign = 'center'; g.fillText('HEALTH', 0, -50); g.fillStyle = INK; g.font = '900 52px Inter'; g.fillText('KUP', 0, 20); g.fillStyle = '#E8243C'; g.fillRect(-18, 34, 36, 14); g.fillRect(-7, 23, 14, 36); }),
  jug: (g, x, y) => at(g, x - 30, y - 40, 2.5, () => { g.fillStyle = 'rgba(70,170,255,0.92)'; g.beginPath(); g.roundRect(-70, -90, 140, 170, 30); g.fill(); g.stroke(); g.beginPath(); g.roundRect(-24, -130, 48, 44, 8); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,0.6)'; g.fillRect(-48, -70, 14, 120); g.strokeStyle = 'rgba(31,28,51,0.5)'; g.lineWidth = 4; [-30, 10, 50].forEach((yy) => { g.beginPath(); g.moveTo(-70, yy); g.lineTo(70, yy); g.stroke(); }); }),
  doll: (g, x, y) => at(g, x, y - 40, 0.08, () => { g.fillStyle = '#FF5A8A'; g.beginPath(); g.moveTo(-50, 70); g.lineTo(50, 70); g.lineTo(26, -20); g.lineTo(-26, -20); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#FFE2CC'; g.beginPath(); g.arc(0, -52, 36, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#F2B632'; g.beginPath(); g.arc(0, -66, 38, Math.PI, 0); g.fill(); g.stroke(); g.fillStyle = INK; [-12, 12].forEach((dx) => { g.beginPath(); g.arc(dx, -52, 5, 0, 7); g.fill(); }); g.strokeStyle = '#E8243C'; g.lineWidth = 4; g.beginPath(); g.arc(0, -42, 10, 0.2, Math.PI - 0.2); g.stroke(); }),
});

const LOOK = {
  jay: { body: '#FF5A5F', pattern: 'plain', hat: 'quiff', hatCol: '#3A2418', neck: 'none', extra: [] },
  slurp: { body: '#8E5A2E', pattern: 'check', patCol: '#6A3E1E', hat: 'bowler', hatCol: '#3B3346', neck: 'bowtie', neckCol: '#E8243C', extra: ['mustache'] },
  lady: { body: '#3FB86A', pattern: 'plain', hat: 'flower', hatCol: '#FF5A8A', neck: 'scarf', neckCol: '#E8243C', extra: ['blush'] },
  gent: { body: '#2466D8', pattern: 'plain', hat: 'tophat', hatCol: '#2A2638', band: '#FFE14A', neck: 'bowtie', neckCol: '#E8243C', extra: ['mustache'] },
  kid: { body: '#FF8A1C', pattern: 'stripes', patCol: '#FFD9A8', hat: 'cap', hatCol: '#2466D8', extra: ['freckles'], kid: true },
  kid2: { body: '#8C4FC9', pattern: 'plain', hat: 'bow', hatCol: '#FF5A8A', extra: ['blush'], kid: true },
  kid3: { body: '#2FA34E', pattern: 'overalls', patCol: '#2466D8', hat: 'none', extra: ['freckles'], kid: true },
  prof: { body: '#C9A26B', pattern: 'vest', patCol: '#7A3E24', hat: 'none', neck: 'bowtie', neckCol: '#2466D8', extra: ['mustache', 'glasses'] },
  inv: { body: '#19A88A', pattern: 'vest', patCol: '#0E6E5A', hat: 'boater', hatCol: '#F2D37A', band: '#E8243C', neck: 'tie', neckCol: '#FFD23E', extra: ['glasses'] },
  cond: { body: '#1F3A7A', pattern: 'plain', hat: 'mailcap', hatCol: '#1F3A7A', neck: 'tie', neckCol: '#FFD23E', extra: ['mustache'] },
  gary: { body: '#5BB8F0', pattern: 'plain', hat: 'none', neck: 'tie', neckCol: '#E8243C', extra: ['glasses'] },
};

export function buildShots(E) {
  const S = [], CUES = [];
  let pending = null, scene = null;
  const add = (o) => { const dr = o.draw; o.draw = (lt, d, t, blit) => { pending = null; dr(lt, d, t, () => { flush(); blit(); }); flush(); }; S.push(o); return o; };
  const cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const W = (w, l) => Wd(w, l) - 0.05;
  const cam = camera(50);
  const A = station(E), B = school(E), C = office(E);
  const shoot = (people, from, to, a1, a2, k, look = {}) => {
    const f = look.fov || 50; if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); }
    cam.position.copy(mix(from, to, k)); const tgt = a2 ? mix(a1, a2, k) : a1; cam.up.set(0, 1, 0); cam.lookAt(tgt); if (look.roll) cam.rotateZ(look.roll);
    people.forEach((p) => p.face(cam));
    pending = { exposure: scene === A.scene ? 1.0 : 0.95, sat: 1.22, warm: 0.03, bloom: 0.08, aperture: 0.0007, maxblur: 0.005, ...look, focus: look.focus ?? cam.position.distanceTo(tgt) };
  };
  const flush = () => { if (pending) { E.render(scene, cam, pending); pending = null; } };
  const P = (k, h = 1.78) => new Toon({ ...LOOK[k], extra: [...(LOOK[k].extra || [])] }, { height: h });
  const a = { jay: P('jay'), slurp: P('slurp'), lady: P('lady', 1.66), gent: P('gent'), kid: P('kid', 1.25), inv: P('inv'), cond: P('cond') };
  const b = { jay: P('jay'), kid: P('kid', 1.25), kid2: P('kid2', 1.2), kid3: P('kid3', 1.22), prof: P('prof') };
  const c = { jay: P('jay'), gary: P('gary') };
  Object.values(a).forEach((p) => A.scene.add(p.group)); Object.values(b).forEach((p) => B.scene.add(p.group)); Object.values(c).forEach((p) => C.scene.add(p.group));
  const hcup = paperCup(1.0); C.scene.add(hcup); const acup = paperCup(1.0, 'DIXIE'); A.scene.add(acup); const pcupA = paperCup(1.0); A.scene.add(pcupA);
  const hide = (list) => list.forEach((p) => { p.group.visible = false; p.mesh.rotation.z = 0; });
  const inA = () => { scene = A.scene; A.reset(); A.bin.visible = true; hide(Object.values(a)); acup.visible = false; pcupA.visible = false; }, inB = () => { scene = B.scene; B.reset(); hide(Object.values(b)); }, inC = () => { scene = C.scene; C.reset(); hide(Object.values(c)); hcup.visible = false; };
  const show = (p, x, y, z, st) => { p.group.visible = true; p.at(x, y, z); p.set(st); return p; };
  const toScreen = (v) => { cam.updateMatrixWorld(); const p = v.clone().project(cam); return [(p.x + 1) / 2 * 1080, (1 - p.y) / 2 * 1920]; };
  // the mouth of a toon, pushed toward the camera position
  const MY = { v: 1.27 };
  const mouth = (p, toward, dy = 0) => { const v = new THREE.Vector3(p.group.position.x, p.group.position.y + MY.v * (p.H * 0.96 / 1.78) + dy, p.group.position.z); const d = toward.clone().sub(v); d.y = 0; d.normalize(); return v.add(d.multiplyScalar(0.16)); };

  // ── 2D overlays ──
  const pill = (text, x, y, bg = '#FFE14A', fg = INK, sc = 1, size = 64, rot = 0) => { if (sc <= 0.01) return; ctx.save(); ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(text).width + size * 1.1; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 6, -size * 0.72, w, size * 1.5, size * 0.75); ctx.fill(); ctx.fillStyle = bg; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(-w / 2, -size * 0.8, w, size * 1.5, size * 0.75); ctx.fill(); ctx.stroke();
    ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, -size * 0.05); ctx.restore(); };
  const burst = (x, y, text, sc, col = '#FFE14A', size = 92, rot = -0.08, fg = '#FFFFFF') => { if (sc <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.beginPath();
    for (let j = 0; j < 24; j++) { const an = j / 24 * Math.PI * 2, r = j % 2 ? 150 : 205; ctx.lineTo(Math.cos(an) * r * 1.25, Math.sin(an) * r * 0.8); } ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.font = `900 ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; if (fg !== INK) { ctx.lineWidth = 14; ctx.strokeStyle = INK; ctx.strokeText(text, 0, 4); } ctx.fillStyle = fg; ctx.fillText(text, 0, 4); ctx.restore(); };
  const stamp = (x, y, text, sc, col = '#E8243C', rot = -0.15, size = 96) => { if (sc <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); const s2 = sc < 1 ? sc : 1; ctx.scale(s2 * (1 + 0.5 * (1 - s2)), s2 * (1 + 0.5 * (1 - s2))); ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(text).width + 60; ctx.fillStyle = 'rgba(255,255,255,0.88)'; ctx.fillRect(-w / 2, -size * 0.72, w, size * 1.4); ctx.strokeStyle = col; ctx.lineWidth = 12; ctx.strokeRect(-w / 2, -size * 0.72, w, size * 1.4); ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 4); ctx.restore(); };
  const sparkles = (lt, pts, s0 = 1) => pts.forEach(([x, y], i) => { const s = Math.max(0, Math.sin(lt * 5 + i * 1.3)) * s0; if (s < 0.05) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); for (let j = 0; j < 8; j++) { const an = j * Math.PI / 4, r = j % 2 ? 14 : 58; ctx.lineTo(Math.cos(an) * r, Math.sin(an) * r); } ctx.closePath(); ctx.stroke(); ctx.fill(); ctx.restore(); });
  const lines = (x, y, k = 1, col = INK, r0 = 80) => { if (k <= 0) return; ctx.save(); ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineWidth = 10; ctx.globalAlpha = Math.min(1, k); for (let i = 0; i < 10; i++) { const an = i / 10 * Math.PI * 2 + 0.2, r1 = r0 + 30 * (1 - Math.min(1, k)); ctx.beginPath(); ctx.moveTo(x + Math.cos(an) * r1, y + Math.sin(an) * r1); ctx.lineTo(x + Math.cos(an) * (r1 + 60), y + Math.sin(an) * (r1 + 60)); ctx.stroke(); } ctx.restore(); };
  const drips = (lt, x, y, n = 4, col = '#6CC6FF') => { for (let i = 0; i < n; i++) { const ph = (lt * 1.6 + i / n) % 1; ctx.save(); ctx.globalAlpha = 1 - ph; ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); const xx = x + (i - n / 2) * 14, yy = y + ph * 160; ctx.moveTo(xx, yy - 18); ctx.quadraticCurveTo(xx + 11, yy + 4, xx, yy + 10); ctx.quadraticCurveTo(xx - 11, yy + 4, xx, yy - 18); ctx.fill(); ctx.stroke(); ctx.restore(); } };
  const stink = (lt, x, y, k = 1) => { if (k <= 0) return; ctx.save(); ctx.strokeStyle = '#7FD34E'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.globalAlpha = k; for (let i = 0; i < 3; i++) { ctx.beginPath(); for (let s = 0; s < 20; s++) { const yy = y - s * 9 - (lt * 40 % 30), xx = x + (i - 1) * 46 + Math.sin(s * 0.6 + lt * 6 + i) * 12; s ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); } ctx.restore(); };
  const germs = (lt, x, y, R, k) => { if (k <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.fillStyle = '#1F1C33'; ctx.beginPath(); ctx.arc(0, 0, R + 26, 0, 7); ctx.fill(); ctx.fillStyle = '#E9FBEF'; ctx.beginPath(); ctx.arc(0, 0, R, 0, 7); ctx.fill(); ctx.save(); ctx.clip();
    for (let i = 0; i < 9; i++) { const gx = Math.cos(i * 2.4 + lt * 0.8) * R * (0.25 + 0.55 * rnd(i)), gy = Math.sin(i * 1.9 + lt * 0.7) * R * (0.25 + 0.55 * rnd(i * 3)), r = 34 + rnd(i * 5) * 22; ctx.fillStyle = ['#7FD34E', '#B05CE8', '#FF8A1C'][i % 3]; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); for (let j = 0; j < 14; j++) { const an = j / 14 * 6.283, rr = r * (j % 2 ? 0.8 : 1.05); ctx.lineTo(gx + Math.cos(an) * rr, gy + Math.sin(an) * rr); } ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#FFFFFF'; [-1, 1].forEach((s) => { ctx.beginPath(); ctx.arc(gx + s * r * 0.3, gy - r * 0.15, r * 0.2, 0, 7); ctx.fill(); ctx.stroke(); }); ctx.fillStyle = INK; [-1, 1].forEach((s) => { ctx.beginPath(); ctx.arc(gx + s * r * 0.3, gy - r * 0.12, r * 0.09, 0, 7); ctx.fill(); }); ctx.beginPath(); ctx.arc(gx, gy + r * 0.2, r * 0.25, 0.1, Math.PI - 0.1); ctx.stroke(); }
    ctx.restore(); ctx.strokeStyle = '#C9A13B'; ctx.lineWidth = 14; ctx.beginPath(); ctx.arc(0, 0, R + 8, 0, 7); ctx.stroke(); ctx.restore(); };
  const pop = (lt, d = 0) => eob(clamp((lt - d) / 0.18));
  const K = (lt, d) => eo(clamp(lt / d)), KI = (lt, d) => eio(clamp(lt / d));
  const PANIC = (t, o = {}) => ({ mood: 'shock', scream: 1, armL: [150 + Math.sin(t * 26) * 8, 20], armR: [150 - Math.sin(t * 23) * 8, 20], blink: 0, look: [0, -0.2], sweat: 1, bob: Math.sin(t * 34) * 7, ...o });
  const GROSS = (t, o = {}) => ({ mood: 'worried', armL: [60, 120], armR: [20, 20], blink: 0, sweat: 1, look: [-0.6, 0], bob: Math.sin(t * 30) * 3, ...o });
  // the queue at the barrel: slurper drinking, then Jay, lady, gent, kid
  const Q = [['slurp', 0.42, -1.42], ['jay', 1.02, -1.22], ['lady', 1.6, -1.0], ['gent', 2.2, -0.8], ['kid', 2.75, -0.6]];
  const queue = (t, camPos, o = {}) => { Q.forEach(([k, x, z], i) => { if (o.skip && o.skip.includes(k)) return; const st = k === 'slurp' ? { mood: 'happy', armR: [150, 150], armL: [20, 20], look: [-0.6, -0.3], blink: 1, bob: Math.sin(t * 8) * 3 } : k === 'jay' ? PANIC(t, { look: [-0.7, 0], armR: [130 + Math.sin(t * 23) * 8, 40], armL: [150, 20], ...(o.jay || {}) }) : k === 'lady' ? { mood: 'happy', armL: [20, 20], armR: [60, 90], look: [-0.7, 0], blink: blink(t, i), talk: talk(t, (t % 2) > 1) } : k === 'gent' ? { mood: 'smug', armL: [20, 20], armR: [20, 20], look: [-0.7, 0], blink: blink(t, i * 0.7) } : { mood: 'happy', armL: [150, 20], armR: [20, 20], look: [-0.7, -0.3], blink: 0, legs: 'jump', bob: -Math.abs(Math.sin(t * 9)) * 18 }; show(a[k], x, 0, z, st); }); };
  const drink = (t, camPos, sip = 1) => { const m = mouth(a.slurp, camPos, -0.02); m.x += 0.06; A.cupAt(m, [0, 0, 0.9 + Math.sin(t * 6) * 0.08 * sip], 0.25); return m; };

  const JUG = (t) => { const m = toScreen(V3(-0.45, 1.36, -2.85)), up = toScreen(V3(-0.45, 1.66, -2.85)); const k = (m[1] - up[1]) / 300; ctx.save(); ctx.translate(m[0], m[1]); ctx.rotate(Math.PI - 1.0 + Math.sin(t * 6) * 0.05); ctx.scale(k * 1.25, k * 1.25); ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.fillStyle = 'rgba(60,165,255,0.95)'; ctx.beginPath(); ctx.roundRect(-30, -10, 60, 150, 10); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.roundRect(-130, 130, 260, 330, 60); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillRect(70, 180, 26, 220); ctx.strokeStyle = 'rgba(31,28,51,0.45)'; ctx.lineWidth = 6; [230, 310, 390].forEach((yy) => { ctx.beginPath(); ctx.moveTo(-130, yy); ctx.lineTo(130, yy); ctx.stroke(); }); ctx.fillStyle = 'rgba(255,255,255,0.85)'; for (let i = 0; i < 6; i++) { const ph = (t * 0.9 + i / 6) % 1; ctx.beginPath(); ctx.arc(-60 + (i * 37) % 120, 440 - ph * 280, 10 + ph * 8, 0, 7); ctx.fill(); } ctx.restore(); drips(t, m[0] + 40 * k, m[1] + 20 * k, 3); };
  const queue0 = (t) => { [['slurp', 0.3, -0.85], ['jay', 1.2, -1.25], ['lady', 1.9, -1.7], ['gent', 2.55, -2.15], ['kid', 3.15, -2.6]].forEach(([k, x, z], i) => { const st = k === 'slurp' ? { mood: 'happy', armR: [150, 150], armL: [20, 20], look: [-0.6, -0.3], blink: 1, bob: Math.sin(t * 8) * 3 } : k === 'jay' ? PANIC(t, { look: [-0.7, 0.2], armR: [130 + Math.sin(t * 23) * 8, 40], armL: [150, 20] }) : k === 'lady' ? { mood: 'laugh', armL: [150, 20], armR: [60, 90], look: [-0.7, 0], blink: 0, bob: Math.sin(t * 9) * 3 } : k === 'gent' ? { mood: 'happy', armL: [20, 20], armR: [150, 30], look: [-0.7, 0], blink: 0 } : { mood: 'happy', armL: [150, 20], armR: [150, 20], look: [-0.7, -0.3], blink: 0, legs: 'jump', bob: -Math.abs(Math.sin(t * 9)) * 18 }; show(a[k], x, 0, z, st); }); };
  // ═════ 0 · Everyone in this line... drinks from the SAME cup. ═════
  const TAG = (sc) => { pill('ONE CUP', 540, 165, '#FFFFFF', INK, sc, 66, -0.03); pill('FOR EVERYONE?!', 540, 300, '#E8243C', '#FFFFFF', sc, 76, -0.03); };
  add({ id: 'F00', at: 0, note: 'FRAME 0: mustached guy slurps from the chained tin cup at the FREE WATER barrel; Jay right behind him screaming; the whole line waits for the same cup', draw(lt, d, t, blit) {
    inA(); const cp = V3(-0.45, 2.35, 0.8); queue0(t); A.bin.visible = false; A.cup.scale.setScalar(1.6); const m = drink(t, cp);
    shoot(Object.values(a), V3(-0.45, 2.35, 0.8), V3(-0.35, 2.25, 0.6), V3(1.05, 1.15, -1.75), null, K(lt, d), { fov: 60 }); blit();
    { const p = toScreen(m); drips(lt, p[0] - 10, p[1] + 50, 4); } TAG(1);
  } });
  cue(0.02, 'gulp', { gain: 0.8 }); cue(0.5, 'gulp', { gain: 0.6 });
  add({ id: 'F01', at: 0.74, note: 'macro: the dented tin cup on its red chain at his mustache, drips', draw(lt, d, t, blit) {
    inA(); const cp = V3(0.05, 1.55, -0.6); queue(t, cp, { skip: ['kid', 'gent'] }); const m = drink(t, cp);
    shoot([a.slurp, a.jay, a.lady], V3(-0.25, 1.55, -0.2), V3(-0.15, 1.55, -0.35), V3(0.5, 1.4, -1.4), null, K(lt, d), { fov: 46 }); blit();
    { const p = toScreen(m); drips(lt, p[0], p[1] + 60, 3); } TAG(1);
  } });
  add({ id: 'F02', at: W('SAME', 0), note: 'Jay close, screaming, the long queue behind him; SAME CUP burst', draw(lt, d, t, blit) {
    inA(); const cp = V3(1.45, 1.6, 0.15); queue(t, cp); drink(t, cp);
    shoot(Object.values(a), cp, V3(1.38, 1.6, 0.0), V3(0.95, 1.45, -1.25), null, K(lt, d), { fov: 54, roll: 0.04 }); blit();
    burst(760, 330, 'SAME CUP!', pop(lt, 0.05), '#FFE14A', 72, 0.08, INK);
  } });
  cue(W('SAME', 0), 'boing', { gain: 0.4 });
  // ═════ 1 · And why we stopped? Wild. ═════
  add({ id: 'F03', at: cut(1), note: 'reverse: Jay steps out of the line toward camera, holds up a modern PAPER CUP, eyebrows up: WHY?', draw(lt, d, t, blit) {
    inA(); const cp = V3(1.3, 1.6, 0.7); queue(t, cp, { skip: ['jay'] }); drink(t, cp);
    show(a.jay, 1.15, 0, -0.55, { mood: lt > d * 0.55 ? 'shock' : 'worried', armR: [118, 40], holdR: PROPS.pcup, armL: [40, 120], look: [0, 0], blink: 0, talk: talk(t), v: 'pc' });
    shoot(Object.values(a), cp, V3(1.25, 1.6, 0.45), V3(1.1, 1.45, -0.6), null, K(lt, d), { fov: 54 }); blit();
    burst(760, 330, 'A DOLL?!', pop(lt, W('DOLL', 1) - L(1)), '#FFE14A', 84, 0.08, INK);
  } });
  cue(W('DOLL', 1), 'boing', { gain: 0.6 });
  // ═════ 2 · A hundred years ago, train stations had free water... ═════
  add({ id: 'F04', at: cut(2), note: 'crane down the station: steam train puffing, brick depot, the big BLUE FREE WATER barrel; 1908 pill', draw(lt, d, t, blit) {
    inA(); A.tr.update(t, 1); const cp = mix(V3(-1.2, 3.2, 3.8), V3(-0.6, 2.1, 2.6), KI(lt, d)); queue(t, cp, { skip: ['jay'] }); drink(t, cp);
    shoot(Object.values(a), V3(-1.2, 3.2, 3.8), V3(-0.6, 2.1, 2.6), V3(0.4, 1.8, -2.0), V3(0.3, 1.4, -2.0), KI(lt, d), { fov: 56 }); blit(); pill('AROUND 1908', 540, 220, '#E8243C', '#FFFFFF', pop(lt), 76);
  } });
  cue(L(2) + 0.1, 'chug', { dur: 1.6, gain: 0.35 });
  add({ id: 'F05', at: W('free', 2), note: 'macro: the brass spigot pours into the tin cup, FREE WATER sign', draw(lt, d, t, blit) {
    inA(); A.stream.visible = true; A.cupAt(V3(0, 0.62, -1.58), [0, 0, 0], 0.1);
    shoot([], V3(0.45, 1.25, -0.6), V3(0.35, 1.2, -0.8), V3(0, 0.95, -1.75), null, K(lt, d), { fov: 46, focus: 1.1 }); blit(); sparkles(lt, [[300, 700], [780, 900]], 0.8);
  } });
  cue(W('free', 2), 'bubbles', { dur: 0.9, gain: 0.45 });
  // ═════ 3 · and ONE tin cup. For everybody. ═════
  add({ id: 'F06', at: cut(3), note: 'macro: the ONE tin cup swinging on its red chain against the blue barrel', draw(lt, d, t, blit) {
    inA(); const sw = Math.sin(t * 3.2) * 0.12; A.cupAt(V3(0.32 + sw, 0.95, -1.62), [0, 0, sw * 1.5], 0.18);
    shoot([], V3(0.95, 1.2, -0.4), V3(0.75, 1.15, -0.6), V3(0.3, 1.1, -1.7), null, K(lt, d), { fov: 44, focus: 1.1 }); blit(); stamp(540, 330, 'ONE', pop(lt, Wd('ONE', 3) - L(3)), '#E8243C', -0.12, 130);
  } });
  cue(Wd('ONE', 3), 'stamp', { gain: 0.7 }); cue(L(3) + 0.1, 'clunk', { gain: 0.3 });
  add({ id: 'F07', at: W('For', 3), note: 'track down the whole line waiting, everyone eager', draw(lt, d, t, blit) {
    inA(); const cp = mix(V3(3.4, 1.55, 0.6), V3(1.6, 1.6, 0.9), KI(lt, d)); queue(t, cp, { jay: { mood: 'worried', scream: 0, armL: [60, 120], armR: [20, 20], bob: 0 } }); drink(t, cp);
    shoot(Object.values(a), V3(3.4, 1.55, 0.6), V3(1.6, 1.6, 0.9), V3(2.2, 1.3, -0.9), V3(0.6, 1.4, -1.4), KI(lt, d), { fov: 54 }); blit();
  } });
  // ═════ 4 · School? Same deal. ═════
  add({ id: 'F08', at: cut(4), note: 'classroom: kids line up at the RED bucket, first kid gulps from the dipper', draw(lt, d, t, blit) {
    inB(); B.dip.visible = false;
    show(b.kid, 1.25, 0, -3.0, { mood: 'happy', armR: [150, 150], holdR: PROPS.dipper, armL: [20, 20], look: [0, -0.4], blink: 1, v: 'dp' });
    show(b.kid2, 0.65, 0, -2.6, { mood: 'happy', armL: [150, 20], armR: [20, 20], look: [0.6, 0], blink: 0, legs: 'jump', bob: -Math.abs(Math.sin(t * 9)) * 16 });
    show(b.kid3, 0.1, 0, -2.2, { mood: 'happy', armL: [20, 20], armR: [20, 20], look: [0.6, 0], blink: blink(t) });
    shoot([b.kid, b.kid2, b.kid3], V3(-0.2, 1.3, -1.0), V3(0.0, 1.25, -1.3), V3(0.9, 0.95, -3.0), null, K(lt, d), { fov: 52 }); blit(); pill('SCHOOL · 1908', 540, 220, '#2466D8', '#FFFFFF', pop(lt), 76);
  } });
  cue(L(4) + 0.3, 'gulp', { gain: 0.6 });
  // ═════ 5 · One dipper... whole class. ═════
  add({ id: 'F09', at: cut(5), note: 'macro: the steel dipper lifted from the red bucket, drips', draw(lt, d, t, blit) {
    inB(); const k = KI(lt, d * 0.8) * 0.15; B.dip.position.set(0.1, 1.02 + k * 0.25, -0.05); B.dip.rotation.x = -0.5 + k * 0.4;
    shoot([], V3(1.75, 1.55, -2.7), V3(1.65, 1.5, -2.9), V3(1.45, 1.05, -3.6), null, K(lt, d), { fov: 44, focus: 0.9 }); blit(); { const p = toScreen(V3(1.5, 1.2 + k * 0.25, -3.62)); drips(lt, p[0], p[1] + 30, 3); }
  } });
  add({ id: 'F10', at: W('whole', 5), note: 'pull back: the WHOLE class in line for one dipper', draw(lt, d, t, blit) {
    inB(); B.dip.visible = false;
    show(b.kid, 1.25, 0, -3.0, { mood: 'happy', armR: [150, 150], holdR: PROPS.dipper, armL: [20, 20], look: [0, -0.4], blink: 1, v: 'dp' });
    [['kid2', 0.6, -2.5], ['kid3', 0.0, -2.0], ['jay', -0.7, -1.5]].forEach(([k, x, z], i) => show(b[k], x, 0, z, k === 'jay' ? GROSS(t, { look: [0.6, 0] }) : { mood: 'happy', armL: [20, 20], armR: [20, 20], look: [0.6, 0], blink: blink(t, i), bob: Math.sin(t * 6 + i) * 3 }));
    shoot([b.kid, b.kid2, b.kid3, b.jay], V3(-1.4, 1.6, 0.2), V3(-1.6, 1.62, 0.45), V3(0.3, 1.0, -2.5), null, K(lt, d), { fov: 56 }); blit(); pill('ONE DIPPER · WHOLE CLASS', 540, 300, '#FFE14A', INK, pop(lt, 0.05), 54);
  } });
  // ═════ 6 · Wipe it on your shirt? Optional. ═════
  add({ id: 'F11', at: cut(6), note: 'kid wipes the dipper on his striped shirt, proud', draw(lt, d, t, blit) {
    inB(); B.dip.visible = false; const w = Math.sin(t * 16);
    show(b.kid, 0.9, 0, -2.6, { mood: 'proud', armR: [40 + w * 15, 120], holdR: PROPS.dipper, armL: [50, 110], look: [0, 0.3], blink: 0, v: 'dp' });
    shoot([b.kid], V3(0.75, 1.0, -1.3), V3(0.8, 0.98, -1.55), V3(0.9, 0.75, -2.6), null, K(lt, d), { fov: 50 }); blit();
  } });
  cue(L(6) + 0.1, 'rustle', { dur: 0.7, gain: 0.5 });
  add({ id: 'F12', at: W('Optional', 6), note: 'Jay close, gagging, green stink lines; OPTIONAL stamp', draw(lt, d, t, blit) {
    inB(); show(b.jay, -0.7, 0, -1.5, GROSS(t, { mood: 'shock', armL: [100, 140], look: [0.5, 0] }));
    shoot([b.jay], V3(-0.5, 1.6, -0.2), V3(-0.55, 1.6, -0.4), V3(-0.7, 1.45, -1.5), null, K(lt, d), { fov: 50 }); blit(); stink(lt, 380, 600, 1); stamp(560, 300, 'OPTIONAL', pop(lt, 0.05), '#E8243C', -0.1, 96);
  } });
  cue(W('Optional', 6), 'stamp', { gain: 0.6 });
  // ═════ 7 · Then a professor tests the school cups, ═════
  add({ id: 'F13', at: cut(7), note: 'professor at his desk, eye to the brass microscope', draw(lt, d, t, blit) {
    inB(); B.dip.visible = false;
    show(b.prof, -1.75, 0, -3.05, { mood: 'worried', armL: [60, 60], armR: [60, 60], lean: -16, look: [0.4, 0.6], blink: 0 });
    shoot([b.prof], V3(-0.9, 1.65, -1.1), V3(-1.1, 1.62, -1.4), V3(-1.7, 1.35, -3.1), null, KI(lt, d), { fov: 52 }); blit(); pill('A PROFESSOR', 540, 220, '#FFFFFF', INK, pop(lt), 70);
  } });
  add({ id: 'F14', at: W('school', 7), note: 'microscope view: cartoon GERMS swarming, grinning', draw(lt, d, t, blit) {
    inB(); shoot([], V3(-1.35, 1.35, -3.0), V3(-1.4, 1.3, -3.1), V3(-1.6, 1.1, -3.45), null, K(lt, d), { fov: 40, maxblur: 0.01 }); blit(); germs(t, 540, 760, 360, pop(lt, 0));
  } });
  cue(W('school', 7), 'squish', { gain: 0.6 });
  // ═════ 8 · and writes this: ═════
  add({ id: 'F15', at: cut(8), note: 'professor scribbles fast, sweat flying', draw(lt, d, t, blit) {
    inB(); show(b.prof, -1.75, 0, -3.05, { mood: 'angry', armR: [70 + Math.sin(t * 30) * 12, 70], holdR: PROPS.pen, armL: [40, 60], lean: -10, look: [0.2, 0.7], blink: 0, sweat: 1, v: 'pen' });
    shoot([b.prof], V3(-1.0, 1.6, -1.7), V3(-1.15, 1.6, -1.95), V3(-1.75, 1.3, -3.05), null, K(lt, d), { fov: 52 }); blit();
  } });
  cue(L(8) + 0.05, 'rustle', { dur: 0.6, gain: 0.5 });
  // ═════ 9 · "Death in School Drinking Cups." ═════
  add({ id: 'F16', at: cut(9), note: 'professor slaps the magazine up to camera: DEATH IN SCHOOL DRINKING CUPS', draw(lt, d, t, blit) {
    inB(); show(b.prof, -1.75, 0, -3.05, { mood: 'shock', armR: [120, 40], holdR: PROPS.article, armL: [150, 20], look: [0, 0], blink: 0, v: 'art' });
    shoot([b.prof], V3(-1.45, 1.55, -1.75), V3(-1.55, 1.55, -2.0), V3(-1.75, 1.45, -3.05), null, K(lt, d), { fov: 54 }); blit();
  } });
  cue(L(9), 'thud', { gain: 0.6 }); cue(L(9) + 0.1, 'gasp', { gain: 0.5 });
  // ═════ 10 · Real title. ═════
  add({ id: 'F17', at: cut(10), note: 'Jay deadpan to camera, holding the magazine: REAL TITLE stamp', draw(lt, d, t, blit) {
    inB(); show(b.jay, -0.6, 0, -2.4, { mood: 'tired', armR: [120, 40], holdR: PROPS.article, armL: [20, 20], look: [0, 0], blink: 0, talk: talk(t, lt < 0.6), v: 'art' });
    shoot([b.jay], V3(-0.4, 1.55, -0.9), V3(-0.45, 1.55, -1.1), V3(-0.6, 1.45, -2.4), null, K(lt, d), { fov: 52 }); blit(); stamp(560, 330, 'REAL TITLE', pop(lt, 0.2), '#2FA34E', 0.12, 92);
  } });
  cue(L(10) + 0.2, 'stamp', { gain: 0.6 });
  // ═════ 11 · Meanwhile, a Boston inventor has a weird idea: ═════
  add({ id: 'F18', at: cut(11), note: 'station: the inventor strides in with his briefcase, sly; BOSTON pill', draw(lt, d, t, blit) {
    inA(); const cp = mix(V3(-2.6, 1.7, 1.6), V3(-1.8, 1.65, 1.1), KI(lt, d)); queue(t, cp, { skip: ['jay'] }); drink(t, cp);
    show(a.inv, -2.4 + KI(lt, d) * 1.0, 0, -0.9, { mood: 'sly', legs: 'walk', phase: t * 8, armR: [20, 20], holdR: PROPS.bag, armL: [20, 20], look: [0.4, 0], blink: blink(t), v: 'bag' });
    shoot(Object.values(a), V3(-2.6, 1.7, 1.6), V3(-1.8, 1.65, 1.1), V3(-1.6, 1.4, -1.0), V3(-1.2, 1.4, -1.2), KI(lt, d), { fov: 54 }); blit(); pill('BOSTON', 540, 220, '#1F3A7A', '#FFFFFF', pop(lt), 76);
  } });
  add({ id: 'F19', at: W('weird', 11), note: 'inventor close, finger up, lightbulb idea', draw(lt, d, t, blit) {
    inA(); show(a.inv, -1.4, 0, -0.9, { mood: 'sly', armR: [150, 10], armL: [20, 20], holdL: PROPS.bag, look: [0.2, -0.5], blink: 0, v: 'id' });
    shoot([a.inv], V3(-1.1, 1.65, 0.35), V3(-1.2, 1.65, 0.15), V3(-1.4, 1.5, -0.9), null, K(lt, d), { fov: 52 }); blit();
    { const s = pop(lt, 0.1); if (s > 0.01) { const p = toScreen(V3(-1.4, 2.15, -0.9)); ctx.save(); ctx.translate(p[0], p[1] - 40); ctx.scale(s, s); ctx.fillStyle = '#FFE14A'; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(0, 0, 60, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#C9D2DC'; ctx.fillRect(-24, 52, 48, 34); ctx.strokeRect(-24, 52, 48, 34); ctx.restore(); lines(p[0], p[1] - 40, s, '#FFB020', 80); } }
  } });
  cue(W('weird', 11) + 0.1, 'ding', { gain: 0.5 });
  // ═════ 12 · a cup you use once... ═════
  add({ id: 'F20', at: cut(12), note: 'inventor sips from a little paper cup, then tosses it over his shoulder into the green bin', draw(lt, d, t, blit) {
    inA(); const k = clamp((lt - d * 0.45) / (d * 0.45)); const toss = k > 0;
    show(a.inv, 0.6, 0, -1.6, { mood: toss ? 'laugh' : 'happy', armR: toss ? [150, 10] : [120, 120], holdR: toss ? null : PROPS.pcup, armL: [20, 20], look: [0, -0.2], blink: toss ? 0 : 1, v: toss ? 'n' : 'pc' });
    if (toss) { pcupA.visible = true; pcupA.position.set(lerp(0.9, 1.3, k), 2.0 + Math.sin(k * Math.PI) * 0.6 - k * 1.45, lerp(-1.6, -2.4, k)); pcupA.rotation.set(k * 6, 0, k * 4); pcupA.scale.setScalar(1.3); }
    shoot([a.inv], V3(0.0, 1.6, 0.6), V3(0.15, 1.6, 0.35), V3(0.8, 1.35, -1.8), null, K(lt, d), { fov: 54 }); blit(); pill('USE ONCE', 540, 250, '#FFFFFF', INK, pop(lt, 0.15), 70);
  } });
  cue(L(12) + 0.2, 'gulp', { gain: 0.5 }); cue(Le(12) - 0.05, 'plop', { gain: 0.6 });
  // ═════ 13 · made of PAPER. ═════
  add({ id: 'F21', at: cut(13), note: 'hero macro: a fresh paper cup spins up, PAPER! burst', draw(lt, d, t, blit) {
    inA(); pcupA.visible = true; pcupA.scale.setScalar(2.2); pcupA.position.set(-0.6, 0.9, 0.2); pcupA.rotation.set(0.1, t * 2, 0);
    shoot([], V3(-0.6, 1.4, 1.15), V3(-0.6, 1.35, 1.0), V3(-0.6, 1.1, 0.2), null, K(lt, d), { fov: 44, focus: 0.9, maxblur: 0.008 }); blit(); burst(540, 330, 'PAPER!', pop(lt, 0.02), '#FFE14A', 100, -0.06, INK); sparkles(lt, [[250, 800], [830, 900]], 0.9);
  } });
  cue(L(13), 'pop', { gain: 0.7 });
  // ═════ 14 · Problem? Water's FREE. ═════
  add({ id: 'F22', at: cut(14), note: 'queue at the free barrel laughs at him; IT\'S FREE! pill', draw(lt, d, t, blit) {
    inA(); const cp = V3(0.2, 1.7, 1.6); queue(t, cp, { skip: ['jay'] }); drink(t, cp);
    ['lady', 'gent', 'kid'].forEach((k, i) => a[k].set({ mood: 'laugh', armL: [120 + Math.sin(t * 14 + i) * 15, 60], armR: [40, 120], look: [-0.4, 0], blink: 0, bob: Math.sin(t * 16 + i) * 5 }));
    show(a.inv, -0.9, 0, -0.9, { mood: 'sad', armR: [30, 60], holdR: PROPS.pcup, armL: [20, 20], look: [0.5, 0], blink: 0, sweat: 1, v: 'pc' });
    shoot(Object.values(a), cp, V3(0.4, 1.7, 1.3), V3(1.2, 1.3, -1.1), null, K(lt, d), { fov: 56 }); blit(); pill("IT'S FREE!", 760, 300, '#FFE14A', INK, pop(lt, W('FREE', 14) - L(14)), 72, 0.06);
  } });
  cue(W('FREE', 14), 'clap', { n: 3, gain: 0.4 });
  // ═════ 15 · Who pays for a cup? ═════
  add({ id: 'F23', at: cut(15), note: 'gent close, laughing at him, hand on hat', draw(lt, d, t, blit) {
    inA(); const cp = V3(2.15, 1.75, 0.3); queue(t, cp, { skip: ['jay', 'slurp', 'kid'] });
    a.gent.set({ mood: 'laugh', armL: [150, 150], armR: [40, 120], look: [-0.3, 0], blink: 0, talk: talk(t), bob: Math.sin(t * 16) * 4 });
    shoot([a.gent, a.lady], cp, V3(2.15, 1.75, 0.12), V3(2.2, 1.55, -0.8), null, K(lt, d), { fov: 52 }); blit(); burst(760, 320, 'PAY?!', pop(lt, 0.2), '#FFFFFF', 96, 0.08, INK);
  } });
  // ═════ 16 · Then Kansas bans the shared cup. ═════
  add({ id: 'F24', at: cut(16), note: 'conductor SNIPS the red chain with giant scissors; BANNED poster on the depot wall', draw(lt, d, t, blit) {
    inA(); A.ban.visible = true; const snip = lt > d * 0.45; A.cupAt(snip ? V3(0.45, 1.0 - clamp((lt - d * 0.45) / 0.3) * 0.9, -1.5) : V3(0.45, 1.0, -1.55), [0, 0, snip ? lt * 3 : 0], 0.1); if (snip) A.ch.visible = false;
    show(a.cond, 0.95, 0, -1.4, { mood: snip ? 'proud' : 'angry', armR: [150, 150], holdR: PROPS.scissors, armL: [70, 40], look: [-0.6, 0.3], blink: 0, v: snip ? 's2' : 's1' });
    shoot([a.cond], V3(1.2, 1.7, 0.9), V3(1.0, 1.7, 0.65), V3(0.8, 1.5, -1.8), null, K(lt, d), { fov: 54 }); blit(); stamp(540, 300, 'BANNED', pop(lt, W('bans', 16) - L(16)), '#E8243C', -0.12, 120);
  } });
  cue(W('bans', 16), 'stamp', { gain: 0.8 }); cue(L(16) + 0.7, 'crack', { gain: 0.4 });
  // ═════ 17 · Then more states... ═════
  add({ id: 'F25', at: cut(17), note: 'BANNED stamps slap over the depot poster one after another', draw(lt, d, t, blit) {
    inA(); A.ban.visible = true;
    shoot([], V3(1.0, 2.0, -0.9), V3(1.5, 2.1, -2.0), V3(1.6, 2.1, -4.0), null, K(lt, d), { fov: 54 }); blit();
    ['BANNED', 'BANNED', 'BANNED'].forEach((s, i) => stamp(300 + i * 230, 700 + i * 260, s, pop(lt, 0.15 + i * 0.22), '#E8243C', -0.2 + i * 0.15, 70));
  } });
  [0.15, 0.37, 0.59].forEach((o) => cue(L(17) + o, 'stamp', { gain: 0.5 }));
  // ═════ 18 · and his penny cups end up on every train. ═════
  add({ id: 'F26', at: cut(18), note: 'the 1 cent machine is MOBBED: the whole line now queues at it, inventor laughing', draw(lt, d, t, blit) {
    inA(); A.ch.visible = false; A.cup.visible = false; A.tr.update(t, 1); const cp = V3(-1.3, 1.7, 1.3);
    show(a.inv, -2.75, 0, -2.3, { mood: 'laugh', armL: [150, 20], armR: [150, 20], look: [0.4, 0], blink: 0, bob: Math.sin(t * 14) * 4 });
    [['lady', -1.7, -1.9], ['gent', -1.1, -1.6], ['slurp', -0.5, -1.3], ['kid', 0.05, -1.0]].forEach(([k, x, z], i) => show(a[k], x, 0, z, { mood: 'happy', armR: [110, 60], holdR: i === 0 ? PROPS.pcup : null, armL: [20, 20], look: [-0.6, 0], blink: blink(t, i), legs: i === 3 ? 'jump' : 'stand', bob: i === 3 ? -Math.abs(Math.sin(t * 9)) * 16 : 0, v: i === 0 ? 'pc' : 'n' }));
    shoot([a.inv, a.lady, a.gent, a.slurp, a.kid], cp, V3(-1.0, 1.7, 1.0), V3(-1.6, 1.3, -2.0), null, K(lt, d), { fov: 56 }); blit(); pill('1 CENT A CUP', 540, 230, '#2466D8', '#FFFFFF', pop(lt, 0.1), 72);
  } });
  cue(L(18) + 0.2, 'ding', { gain: 0.5 }); cue(L(18) + 0.7, 'ding', { gain: 0.4 });
  add({ id: 'F27', at: W('every', 18), note: 'the steam train pulls in, puffing; the conductor waves a paper cup', draw(lt, d, t, blit) {
    inA(); A.ch.visible = false; A.cup.visible = false; A.tr.update(t, 3); A.tr.position.z = -1.0 - (1 - KI(lt, d)) * 4;
    show(a.cond, 7.2, 0, 0.6, { mood: 'happy', armL: [150, 20], armR: [150, 20], holdR: PROPS.pcup, look: [0.5, 0], blink: 0, v: 'pc' });
    shoot([a.cond], V3(4.3, 1.8, 3.3), V3(4.6, 1.8, 3.0), V3(8.5, 1.8, -0.8), null, K(lt, d), { fov: 54 }); blit(); A.tr.position.z = -1.0; pill('EVERY TRAIN', 540, 230, '#FFE14A', INK, pop(lt, 0.1), 72);
  } });
  cue(W('every', 18), 'chug', { dur: 1.4, gain: 0.45 });
  // ═════ 19 · He calls it the Health Kup... ═════
  add({ id: 'F28', at: cut(19), note: 'inventor proudly shows a HEALTH KUP box; lady unsure', draw(lt, d, t, blit) {
    inA(); A.ch.visible = false; A.cup.visible = false;
    show(a.inv, -1.0, 0, -1.2, { mood: 'proud', armR: [120, 40], holdR: PROPS.kup, armL: [30, 50], look: [0.3, 0], blink: blink(t), v: 'kup' });
    show(a.lady, -0.25, 0, -1.6, { mood: 'worried', armL: [60, 120], armR: [20, 20], look: [-0.6, 0], blink: 0 });
    shoot([a.inv, a.lady], V3(-0.8, 1.6, 0.6), V3(-0.75, 1.6, 0.35), V3(-0.7, 1.4, -1.3), null, K(lt, d), { fov: 52 }); blit(); pill('MEH.', 800, 360, '#FFFFFF', INK, pop(lt, 0.8), 64, 0.08);
  } });
  // ═════ 20 · then borrows a name from a doll company: ═════
  add({ id: 'F29', at: cut(20), note: 'inventor holds up a little DOLL, sly grin', draw(lt, d, t, blit) {
    inA(); A.ch.visible = false; A.cup.visible = false;
    show(a.inv, -1.0, 0, -1.2, { mood: 'sly', armR: [125, 40], holdR: PROPS.doll, armL: [150, 10], look: [0.3, -0.2], blink: 0, v: 'doll' });
    shoot([a.inv], V3(-0.7, 1.55, 0.2), V3(-0.8, 1.55, -0.05), V3(-1.0, 1.4, -1.2), null, K(lt, d), { fov: 50 }); blit(); pill('DOLL COMPANY', 540, 250, '#FF5A8A', '#FFFFFF', pop(lt, Wd('doll', 20) - L(20)), 66);
  } });
  cue(Wd('doll', 20), 'boing', { gain: 0.35 });
  // ═════ 21 · Dixie. ═════
  add({ id: 'F30', at: cut(21), note: 'hero macro: the cup spins to show DIXIE, sparkles', draw(lt, d, t, blit) {
    inA(); A.ch.visible = false; A.cup.visible = false; acup.visible = true; acup.scale.setScalar(2.2); acup.position.set(-0.6, 0.9, 0.2); acup.rotation.set(0.1, -0.6 + lt * 1.2, 0);
    shoot([], V3(-0.6, 1.35, 1.12), V3(-0.6, 1.33, 1.0), V3(-0.6, 1.1, 0.2), null, K(lt, d), { fov: 44, focus: 0.9, maxblur: 0.008 }); blit(); sparkles(lt, [[260, 700], [820, 820], [300, 1100]], 1);
  } });
  cue(L(21), 'chime', { gain: 0.6 });
  // ═════ 22 · So that paper cup at your water cooler? ═════
  add({ id: 'F31', at: cut(22), note: "today: Jay's office, he pulls a paper cup from the cooler; TODAY pill", draw(lt, d, t, blit) {
    inC(); C.bubble(t, 1);
    show(c.jay, 0.75, 0, -2.75, { mood: 'happy', armL: [100, 40], holdL: PROPS.pcup, armR: [20, 20], look: [-0.5, 0], blink: blink(t), v: 'pc' });
    shoot([c.jay], V3(1.6, 1.75, 0.2), V3(1.2, 1.7, -0.3), V3(0.4, 1.2, -3.3), null, KI(lt, d), { fov: 54 }); blit(); pill('TODAY', 540, 220, '#2466D8', '#FFFFFF', pop(lt), 84);
  } });
  add({ id: 'F32', at: W('water', 22), note: 'macro: cooler bubbles, water fills the cup', draw(lt, d, t, blit) {
    inC(); C.bubble(t, 1); hcup.visible = true; hcup.scale.setScalar(1.3); hcup.position.set(0.1, 0.66, -3.08); hcup.water.position.y = 0.04 + KI(lt, d) * 0.11;
    shoot([], V3(0.45, 1.25, -2.2), V3(0.35, 1.2, -2.35), V3(0.1, 1.0, -3.2), null, K(lt, d), { fov: 46, focus: 1.0 }); blit();
  } });
  cue(W('water', 22), 'bubbles', { dur: 0.9, gain: 0.5 });
  // ═════ 23 · It's here because people got sick of... ═════
  add({ id: 'F33', at: cut(23), note: 'Jay sips, raises the paper cup like a toast', draw(lt, d, t, blit) {
    inC(); C.bubble(t, 0.5);
    show(c.jay, 0.6, 0, -2.4, { mood: lt < d * 0.5 ? 'happy' : 'smug', armR: lt < d * 0.5 ? [150, 150] : [130, 30], holdR: PROPS.pcup, armL: [20, 20], look: [0, 0], blink: lt < d * 0.5 ? 1 : blink(t), talk: talk(t, lt > d * 0.5), v: 'pc' });
    shoot([c.jay], V3(0.3, 1.6, -0.9), V3(0.35, 1.6, -1.15), V3(0.6, 1.45, -2.4), null, K(lt, d), { fov: 52 }); blit();
  } });
  cue(L(23) + 0.1, 'gulp', { gain: 0.5 });
  // ═════ 24 · sharing spit. ═════
  add({ id: 'F34', at: cut(24), note: 'smash back to 1908: the slurper at the tin cup rim, drips; THIS GUY stamp', draw(lt, d, t, blit) {
    inA(); const cp = V3(0.1, 1.6, -0.55); queue(t, cp, { skip: ['gent', 'kid'] }); const m = drink(t * 1.5, cp, 2);
    shoot([a.slurp, a.jay, a.lady], cp, V3(0.12, 1.58, -0.68), m, null, K(lt, d), { fov: 48, focus: 0.8 }); blit(); { const p = toScreen(m); drips(lt, p[0], p[1] + 60, 5); } stamp(540, 320, 'THIS GUY', pop(lt, 0.05), '#2FA34E', -0.12, 110);
  } });
  cue(L(24) + 0.05, 'squish', { gain: 0.7 });
  // ═════ 25 · So be honest... ═════
  add({ id: 'F35', at: cut(25), note: 'office: Jay turns to camera with his cup... behind him coworker Gary chugs straight from the cooler jug', draw(lt, d, t, blit) {
    inC(); C.bubble(t, 0);
    C.jug.visible = false; show(c.gary, -0.45, 0, -2.85, { mood: 'happy', armL: [160, 25], armR: [160, 25], look: [0, -0.7], blink: 1, bob: Math.sin(t * 8) * 3 });
    show(c.jay, 0.75, 0, -2.0, { mood: 'sly', armR: [110, 40], holdR: PROPS.pcup, armL: [20, 20], look: [0, 0], blink: blink(t), talk: talk(t), v: 'pc' });
    shoot([c.gary, c.jay], V3(0.5, 1.6, 0.1), V3(0.45, 1.6, -0.1), V3(0.0, 1.4, -2.4), null, K(lt, d), { fov: 54 }); blit(); JUG(t);
  } });
  cue(L(25) + 0.2, 'gulp', { gain: 0.5 });
  // ═════ 26 · what do we STILL share that's this gross? ═════
  add({ id: 'F36', at: cut(26), note: 'Jay spins, sees Gary at the tap, SCREAMS', draw(lt, d, t, blit) {
    inC(); C.bubble(t, 0);
    C.jug.visible = false; show(c.gary, -0.45, 0, -2.85, { mood: 'happy', armL: [160, 25], armR: [160, 25], look: [0, -0.7], blink: 1, bob: Math.sin(t * 8) * 3 });
    show(c.jay, 0.75, 0, -2.0, PANIC(t, { armR: [95, 5], holdR: PROPS.pcup, armL: [150, 20], look: [-0.6, 0], v: 'pc' }));
    shoot([c.gary, c.jay], V3(1.5, 1.6, -0.2), V3(1.35, 1.6, -0.4), V3(0.2, 1.4, -2.5), null, K(lt, d), { fov: 56, roll: -0.04 }); blit(); JUG(t);
  } });
  add({ id: 'F37', at: W('gross', 26) - 0.3, note: 'close: Gary chugs straight from the cooler JUG; YOUR ANSWER? pill', draw(lt, d, t, blit) {
    inC(); C.bubble(t, 0);
    C.jug.visible = false; show(c.gary, -0.45, 0, -2.85, { mood: 'happy', armL: [160, 25], armR: [160, 25], look: [0, -0.7], blink: 1, bob: Math.sin(t * 8) * 3 });
    shoot([c.gary], V3(-0.2, 1.75, -1.0), V3(-0.25, 1.75, -1.2), V3(-0.45, 1.75, -2.85), null, K(lt, d), { fov: 50 }); blit(); JUG(t); pill('YOUR ANSWER?', 540, 300, '#FFE14A', INK, pop(lt, 0.1), 70);
  } });
  cue(W('gross', 26), 'gulp', { gain: 0.6 });
  return { shots: S, cues: CUES };
}
