// WHY DID SHE POUR HOT WATER ON THE HOCKEY RINK? — shot list. One indoor arena set ('scratched' night-before ice, then
// 'split' game-day ice: Nia's half = glass, Rick's half = bumpy). Every shot poses everyone it needs (frames render out of order).
import * as THREE from 'three';
import { ctx, clamp, lerp, eo, eio, eob, rnd } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import { Toon, PROPS, INK } from './core/toon.js';
import { arena, handWorld, addMirror, V3, RW, RL } from './sets.js';

const mix = (a, b, k) => a.clone().lerp(b, k);
const talk = (t, on = 1) => (on ? 0.25 + 0.75 * Math.abs(Math.sin(t * 13)) * (0.6 + 0.4 * Math.sin(t * 5.3)) : 0);
const blink = (t, off = 0) => (((t + off) % 3.3) < 0.12 ? 1 : 0);

const LOOK = {
  nia: { body: '#1FB5A8', pattern: 'plain', hat: 'bun', hatCol: '#3A2418', extra: ['freckles'], neck: 'none', skates: true, skateCol: '#F4F4F6' },
  rick: { body: '#7B4FD6', pattern: 'plain', hat: 'cap', hatCol: '#F2B632', extra: ['mustache'], neck: 'collar', neckCol: '#FFFFFF' },
  cap: { body: '#6A3FC4', pattern: 'stripes', patCol: '#F2B632', hat: 'helmet', hatCol: '#6A3FC4', extra: [], skates: true },
  goalie: { body: '#6A3FC4', pattern: 'check', patCol: '#5A2FB4', hat: 'helmet', hatCol: '#F2B632', extra: [], skates: true },
  ref: { body: '#FFFFFF', pattern: 'stripes', patCol: '#1E2230', hat: 'helmet', hatCol: '#1E2230', extra: [], skates: true },
  bear: { body: '#FF8A1C', pattern: 'stripes', patCol: '#FFFFFF', hat: 'helmet', hatCol: '#FF8A1C', extra: [], skates: true },
  kid: { body: '#6A3FC4', pattern: 'stripes', patCol: '#F2B632', hat: 'helmet', hatCol: '#6A3FC4', extra: ['freckles'], skates: true, kid: true },
};

export function buildShots(E) {
  const S = [], CUES = [];
  let pending = null;
  const add = (o) => { const dr = o.draw; o.draw = (lt, d, t, blit) => { pending = null; dr(lt, d, t, () => { flush(); blit(); }); flush(); }; S.push(o); return o; };
  const cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const cam = camera(50);
  const LK = { wide: { bloom: 0.22, aperture: 0.0006, maxblur: 0.005 }, close: { bloom: 0.25, aperture: 0.002, maxblur: 0.009 }, macro: { bloom: 0.3, aperture: 0.004, maxblur: 0.012 } };
  const A = arena(E), scene = A.scene;
  const shoot = (people, from, to, at, at2, k, look) => {
    const f = look.fov || 50; if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); }
    cam.position.copy(mix(from, to, k)); const tgt = at2 ? mix(at, at2, k) : at; cam.up.set(0, 1, 0); cam.lookAt(tgt); if (look.roll) cam.rotateZ(look.roll);
    people.forEach((p) => p.face(cam));
    pending = { exposure: 1.0, sat: 1.18, ...look, focus: look.focus ?? cam.position.distanceTo(tgt) };
  };
  const flush = () => { if (pending) { E.render(scene, cam, pending); pending = null; } };
  const P = (k, o = {}) => addMirror(new Toon({ ...LOOK[k], extra: [...(LOOK[k].extra || [])] }, o));
  const nia = P('nia', { height: 1.62 }), rick = P('rick', { height: 1.82 }), capt = P('cap', { height: 1.8 }), goalie = P('goalie', { height: 1.86 }),
    ref = P('ref', { height: 1.8 }), bear = P('bear', { height: 1.8 }), kid = P('kid', { height: 1.3 });
  const ALL = [nia, rick, capt, goalie, ref, bear, kid]; ALL.forEach((p) => scene.add(p.group));
  const base = (mode, o = {}) => {
    A.reset(); A.ice(mode);
    ALL.forEach((p) => { p.group.visible = false; p.group.rotation.set(0, 0, 0); p.pivot.rotation.set(0, 0, 0); p.mesh.rotation.z = 0; p.mirror(false); p.blob.visible = true; });
    A.machine.position.set(-4.4, 0, -11.4); A.machine.rotation.y = 0.6; A.machine.children.forEach((c) => (c.visible = true));
    if (o.crowd) A.crowd(true, o.t || 0, null, o.cheer || 0);
  };
  const show = (p, x, z, st, y = 0) => { p.group.visible = true; p.at(x, y, z); p.set(st); if (A.mode() === 'split' && z < -0.1) p.mirror(true, 0.5); return p; };
  const fall = (p, ang) => { p.mesh.rotation.z = ang; };
  const aimBody = (p, k = 1, dy = 0) => { p.group.updateMatrixWorld(true); const mid = p.mesh.localToWorld(V3(0, p.H * 0.6, 0)); const cur = cam.position.clone().add(cam.getWorldDirection(V3(0, 0, 0)).multiplyScalar(cam.position.distanceTo(mid)));
    cam.lookAt(mix(cur, mid.add(V3(0, dy, 0)), k)); if (pending) pending.focus = cam.position.distanceTo(mid); };   // topple around the feet

  // ── 2D overlays ──
  const pill = (text, x, y, bg = '#FFE14A', fg = INK, sc = 1, size = 64) => { if (sc <= 0.01) return; ctx.save(); ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(text).width + size * 1.1; ctx.translate(x, y); ctx.scale(sc, sc);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 6, -size * 0.72, w, size * 1.5, size * 0.75); ctx.fill(); ctx.fillStyle = bg; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(-w / 2, -size * 0.8, w, size * 1.5, size * 0.75); ctx.fill(); ctx.stroke();
    ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, -size * 0.05); ctx.restore(); };
  const sparkle2D = (x, y, s, t, i = 0) => { const k = 0.5 + 0.5 * Math.sin(t * 6 + i * 2); ctx.save(); ctx.translate(x, y); ctx.rotate(t + i); ctx.scale(s * k, s * k); ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); for (let j = 0; j < 8; j++) { const a = j * Math.PI / 4, r = j % 2 ? 10 : 46; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fill(); ctx.restore(); };
  const burst = (x, y, text, sc, col = '#FFE14A', size = 92, rot = -0.08) => { if (sc <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.beginPath();
    for (let j = 0; j < 24; j++) { const a = j / 24 * Math.PI * 2, r = j % 2 ? 150 : 205; ctx.lineTo(Math.cos(a) * r * 1.25, Math.sin(a) * r * 0.8); } ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.font = `900 ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 14; ctx.strokeStyle = INK; ctx.strokeText(text, 0, 4); ctx.fillStyle = '#FFFFFF'; ctx.fillText(text, 0, 4); ctx.restore(); };
  const impact = (x, y, t, k = 1) => { ctx.save(); ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.lineWidth = 10; ctx.globalAlpha = k; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + 0.2, r0 = 70 + 30 * k, r1 = r0 + 60; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); ctx.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1); ctx.stroke(); } ctx.restore(); };
  const stars = (x, y, t) => { for (let i = 0; i < 4; i++) { const a = t * 4 + i * Math.PI / 2; ctx.save(); ctx.translate(x + Math.cos(a) * 90, y + Math.sin(a) * 26); ctx.fillStyle = '#FFE14A'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); for (let j = 0; j < 10; j++) { const b = j * Math.PI / 5 - Math.PI / 2, r = j % 2 ? 11 : 26; ctx.lineTo(Math.cos(b) * r, Math.sin(b) * r); } ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); } };
  // the cutaway diagram card (ice slab cross-section)
  const diagram = (mode, k, t, x = 540, y = 690, sc = 1) => {
    ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.roundRect(-452, -372, 916, 760, 46); ctx.fill();
    ctx.fillStyle = '#FFFDF6'; ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.roundRect(-460, -380, 920, 760, 46); ctx.fill(); ctx.stroke();
    ctx.font = '900 54px Inter'; ctx.textAlign = 'center'; ctx.fillStyle = INK; ctx.fillText(mode === 'air' ? 'INSIDE THE WATER' : 'THE ICE, UP CLOSE', 0, -300);
    // slab
    const top = -60, L0 = -400, R0 = 400; ctx.fillStyle = '#BFE3FA'; ctx.beginPath(); ctx.moveTo(L0, 300);
    const groove = mode === 'melt' ? 1 - eo(clamp(k * 1.3 - 0.25)) : mode === 'fuse' ? 0 : 1;
    for (let gx = L0; gx <= R0; gx += 10) { const ph = ((gx - L0) % 100) / 100; const dep = (ph < 0.5 ? ph : 1 - ph) * 2; ctx.lineTo(gx, top + dep * 70 * groove * (0.6 + 0.4 * rnd(Math.floor((gx - L0) / 100)))); }
    ctx.lineTo(R0, 300); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.55)'; for (let i = 0; i < 6; i++) ctx.fillRect(L0 + 30 + i * 130, 40 + (i % 2) * 60, 70, 10);
    if (mode === 'melt' || mode === 'air') {     // hot water layer pouring on
      const h = mode === 'air' ? 130 : 130 * eo(clamp(k * 1.6));
      const gr = ctx.createLinearGradient(0, top - h, 0, top + 40); gr.addColorStop(0, '#FF6A3D'); gr.addColorStop(1, '#FFB36A'); ctx.fillStyle = gr; ctx.globalAlpha = 0.9;
      ctx.beginPath(); ctx.moveTo(L0, top + 40); for (let gx = L0; gx <= R0; gx += 20) ctx.lineTo(gx, top - h + Math.sin(gx * 0.03 + t * 6) * 8); ctx.lineTo(R0, top + 40); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1; ctx.lineWidth = 8; ctx.stroke();
      for (let i = 0; i < 5; i++) { const sx = -300 + i * 150, ph = (t * 0.8 + i * 0.23) % 1; ctx.strokeStyle = `rgba(255,255,255,${0.9 * (1 - ph)})`; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); for (let j = 0; j < 6; j++) ctx.lineTo(sx + Math.sin(j * 1.4 + t * 5) * 14, top - h - 20 - ph * 120 - j * 16); ctx.stroke(); }
      if (mode === 'air') for (let i = 0; i < 14; i++) { const bx = -360 + rnd(i) * 720, ph = (t * 0.7 + rnd(i * 3)) % 1, by = top + 20 - ph * (h + 160); ctx.globalAlpha = ph > 0.8 ? (1 - ph) * 5 : 1; ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(bx, by, 14 + rnd(i * 5) * 12, 0, 7); ctx.fill(); ctx.stroke(); ctx.globalAlpha = 1; }
      pill(mode === 'air' ? 'AIR ESCAPES' : 'HOT WATER', 0, -205, mode === 'air' ? '#FFFFFF' : '#FF6A3D', mode === 'air' ? INK : '#FFFFFF', 1, 56);
    }
    if (mode === 'fuse') { ctx.fillStyle = '#9FD8FF'; ctx.globalAlpha = 0.7; ctx.fillRect(L0, top - 30, 800, 32); ctx.globalAlpha = 1; for (let i = 0; i < 5; i++) sparkle2D(-320 + i * 160, top - 20, 0.8, t, i); pill('ONE SHEET ✓', 0, -190, '#2FD08A', '#FFFFFF', eob(clamp(k * 3)), 60); }
    if (mode === 'melt') { const kk = clamp(k * 2 - 0.3); ctx.globalAlpha = 1 - kk; pill('SCRATCHES', 0, 200, '#FFFFFF', INK, 1, 50); ctx.globalAlpha = 1; }
    ctx.restore(); };

  const toScreen = (v) => { cam.updateMatrixWorld(); const p = v.clone().project(cam); return [(p.x + 1) / 2 * 1080, (1 - p.y) / 2 * 1920]; };
  const squiggles = (x, y, t, s = 1, n = 3) => { ctx.save(); ctx.lineCap = 'round'; for (let i = 0; i < n; i++) { const ph = (t * 0.9 + i / n) % 1, sx = x + (i - (n - 1) / 2) * 60 * s;
    ctx.globalAlpha = Math.sin(ph * Math.PI); ctx.lineWidth = 16 * s; ctx.strokeStyle = INK; const path = () => { ctx.beginPath(); for (let j = 0; j < 8; j++) ctx.lineTo(sx + Math.sin(j * 1.1 + t * 6 + i) * 16 * s, y - ph * 120 * s - j * 18 * s); }; path(); ctx.stroke(); ctx.lineWidth = 8 * s; ctx.strokeStyle = '#FFFFFF'; path(); ctx.stroke(); } ctx.restore(); };
  // camera helpers
  const NIA_P = V3(-0.9, 0, -4.2), HOTSPOT = V3(-0.15, 0, -3.45);
  const camRight = () => { const f = cam.getWorldDirection(V3(0, 0, 0)); return V3(-f.z, 0, f.x).normalize(); };
  const hotSpot = () => { const h = handWorld(nia, 'R'); const r = camRight(); return V3(h.x + r.x * 0.45, 0.02, h.z + r.z * 0.45 + 0.15); };
  const cvW = (p, cx, cy) => { const Hh = p.H, Wd = Hh / 2; p.group.updateMatrixWorld(true); return p.mesh.localToWorld(V3((cx / 512 - 0.5) * Wd, Hh * (1 - 24 / 1024) - (cy / 1024) * Hh, 0.03)); };
  const niaBucket = (t) => { if (!nia.group.visible) return; const f = toScreen(cvW(nia, 256, 1000)), h2 = toScreen(cvW(nia, 256, 24)); const s = Math.hypot(f[0] - h2[0], f[1] - h2[1]) / 976; if (f[1] < -200 && h2[1] < -200) return;
    const hd = nia.hands && nia.hands.R || [380, 520]; ctx.save(); ctx.translate(f[0] - 256 * s, f[1] - 1000 * s); ctx.scale(s, s); ctx.lineJoin = 'round'; PROPS.bucket(-1.2, true, Math.floor(t * 12), true)(ctx, hd[0] + 40, hd[1]); ctx.restore(); };
  const bucketOver = (p, t) => { if (!p.group.visible) return; const f = toScreen(cvW(p, 256, 1000)), h2 = toScreen(cvW(p, 256, 24)); const sc = Math.hypot(f[0] - h2[0], f[1] - h2[1]) / 976;
    const hd = p.hands && p.hands.R || [380, 520]; ctx.save(); ctx.translate(f[0] - 256 * sc, f[1] - 1000 * sc); ctx.scale(sc, sc); ctx.lineJoin = 'round'; PROPS.bucket(-1.2, true, Math.floor(t * 12), true)(ctx, hd[0] + 40, hd[1]); ctx.restore(); };
  const bucketLand = (p) => { const hd = p.hands && p.hands.R || [380, 520], q = cvW(p, hd[0] + 262, 1000); q.y = 0.02; return q; };
  const puffs = (x, y, t, s = 1) => { ctx.save(); for (let i = 0; i < 6; i++) { const ph = (t * 0.55 + i / 6) % 1, px = x + Math.sin(i * 2.1 + t) * 50 * s + (i % 2 ? 30 : -30) * s * ph, py = y - ph * 420 * s, r = (46 + ph * 80) * s;
    ctx.globalAlpha = Math.min(1, ph * 8) * Math.min(1, (1 - ph) * 1.6); ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = 'rgba(31,28,51,0.85)'; ctx.lineWidth = 7 * s;
    ctx.beginPath(); ctx.arc(px, py, r, 0, 7); ctx.arc(px + r * 0.8, py + r * 0.2, r * 0.7, 0, 7); ctx.arc(px - r * 0.8, py + r * 0.25, r * 0.65, 0, 7); ctx.fill(); } ctx.restore(); };
  const pourHot0 = () => { const hd = nia.hands && nia.hands.R || [380, 520], m = [hd[0] + 262, 1000], Hh = nia.H, Wd = Hh / 2; nia.group.updateMatrixWorld(true); const p = nia.mesh.localToWorld(V3((m[0] / 512 - 0.5) * Wd, Hh * (1 - 24 / 1024) - (m[1] / 1024) * Hh, 0.05)); p.y = 0.02; return p; };
  const POUR_ST = (t, o = {}) => ({ mood: 'happy', armR: [80, 30], armL: [60, 70], blink: blink(t), look: [0.5, 0.5], v: 'pour', ...o });

  // ═════ 0 · FRAME 0: Nia tipping a big red steaming bucket onto the rink ═════
  add({ id: 'A00', at: 0, note: 'FRAME 0: Nia big, mid-pour from a red HOT bucket, steam clouds off the rink', draw(lt, d, t, blit) {
    base('scratched'); A.setPuddle(1.3 + 0.4 * eo(clamp(lt / 1)), HOTSPOT);
    show(nia, NIA_P.x, NIA_P.z, POUR_ST(t, { mood: 'laugh', bob: Math.sin(t * 9) * 5, lean: 6 }));
    show(rick, -0.85, -7.7, { mood: 'shock', armL: [165, 35], armR: [165, 35], blink: 0, talk: 1, sweat: 1, bob: Math.sin(t * 14) * 6 });
    shoot(ALL, V3(0.75, 1.25, -1.85), V3(0.6, 1.15, -2.1), V3(-0.35, 0.8, -4.35), V3(-0.4, 0.9, -4.35), eo(clamp(lt / 0.9)), { ...LK.close, fov: 54, focus: 2.4 });
    const hs = pourHot0(); A.setPuddle(0.8 + 0.3 * eo(clamp(lt / 1)), hs); A.steam(hs, 2.6, t, 0.6, 12, 1.0);
    const bw = toScreen(hs);
    const rh = toScreen(V3(-0.85, 1.95, -7.7));
    blit(); puffs(bw[0], bw[1], t, 1.5); puffs(bw[0] - 20, bw[1] - 200, t + 0.9, 1.0); niaBucket(t); burst(rh[0] - 20, rh[1] - 90, '!!!', 0.5 + 0.05 * Math.sin(t * 20), '#E8243C', 100); pill('♨ HOT WATER', 540, 190, '#E8243C', '#FFFFFF', 1, 66);
  } });
  cue(0.0, 'spray', { dur: 1.8, gain: 0.55 }); cue(0.1, 'sizzle', { dur: 1.6, gain: 0.6 });
  add({ id: 'A01', at: 0.78, note: 'macro: steaming stream hitting the scratched ice, puddle spreading', draw(lt, d, t, blit) {
    base('scratched'); A.setPuddle(1.6 + 0.3 * lt, HOTSPOT);
    show(nia, NIA_P.x, NIA_P.z, POUR_ST(t));
    shoot(ALL, V3(1.5, 1.15, -1.9), V3(1.2, 1.05, -2.3), V3(-0.3, 0.75, -4.2), V3(-0.25, 0.7, -4.2), eo(clamp(lt / d)), { ...LK.close, fov: 50, focus: 2.3 });
    const hs = pourHot0(); A.setPuddle(1.0, hs); A.steam(hs, 2.2, t, 0.6, 10, 1.0); const ls = toScreen(hs);
    blit(); puffs(ls[0], ls[1], t, 1.4); niaBucket(t);
  } });
  // ═════ 1 · all over a hockey rink ═════
  add({ id: 'A02', at: cut(1), note: 'crane up: rink lines, red centre line, steaming puddles across Nia\'s half', draw(lt, d, t, blit) {
    base('scratched'); A.setPuddle(2.2, HOTSPOT);
    show(nia, NIA_P.x, NIA_P.z, POUR_ST(t));
    show(rick, lerp(1.6, 0.6, eo(clamp(lt / d))), -7.2, { mood: 'shock', armL: [160, 30], armR: [160, 30], legs: 'run', phase: t * 14, blink: 0, sweat: 1, talk: 1 });
    shoot(ALL, V3(1.5, 1.35, -1.3), V3(1.0, 1.25, -2.0), V3(-0.3, 0.95, -4.6), V3(-0.4, 0.95, -4.6), eo(clamp(lt / d)), { ...LK.close, fov: 54, focus: 2.8 });
    const hs = pourHot0(); A.setPuddle(2.0, hs); [hs, V3(-2.6, 0, -7.0), V3(1.4, 0, -7.5)].forEach((p, i) => A.steam(p, 1.5, t + i, 1.2, 8, 1.6)); const ls = toScreen(hs);
    const rh2 = toScreen(V3(rick.group.position.x, 2.0, -7.2)); blit(); puffs(ls[0], ls[1], t, 1.3); niaBucket(t); burst(rh2[0], rh2[1] - 60, 'NO!!', 0.45, '#E8243C', 90);
  } });
  // ═════ 2 · but why? ═════
  add({ id: 'A03', at: cut(2), note: '"but why?" kid player at the boards, puzzled, steam drifting past', draw(lt, d, t, blit) {
    base('scratched'); A.setPuddle(2.2, HOTSPOT);
    show(kid, 3.4, -2.4, { mood: 'worried', look: [-0.8, 0.1], armL: [70, 90], armR: [20, 10], holdR: PROPS.stick, blink: 0, lean: -8 });
    show(nia, NIA_P.x, NIA_P.z, POUR_ST(t));
    const h = V3(3.4, 1.0, -2.4);
    shoot(ALL, V3(h.x + 0.2, 1.05, h.z + 1.9), V3(h.x + 0.05, 1.0, h.z + 1.5), V3(h.x - 0.4, 0.95, h.z), null, eo(clamp(lt / d)), { ...LK.close, fov: 46, focus: 1.6 });
    { const hs = pourHot0(); A.setPuddle(2.2, hs); A.steam(hs, 0.8, t, 1.2, 8, 2); }
    blit(); niaBucket(t); pill('BUT WHY?', 540, 300, '#FFFFFF', INK, eob(clamp(lt / 0.22)), 74);
  } });
  // ═════ 3 · The ice machine's broken. ═════
  add({ id: 'A04a', at: cut(3), note: 'close glide on the resurfacer with its OUT OF ORDER sign', draw(lt, d, t, blit) {
    base('scratched'); A.setPuddle(2.2, HOTSPOT);
    shoot(ALL, V3(-1.2, 1.7, -7.0), V3(-1.7, 1.5, -7.6), V3(-4.2, 1.0, -11.0), V3(-4.0, 1.0, -10.8), eo(clamp(lt / d)), { ...LK.close, fov: 48, focus: 2.2 });
    blit();
  } });
  cue(Wd('broken', 3), 'clunk', { gain: 0.6 });
  add({ id: 'A04', at: Wd('big', 3) - 0.08, note: 'glide past the BIG GAME TOMORROW 7 PM banner, Nia pouring below', draw(lt, d, t, blit) {
    base('scratched'); A.setPuddle(2.2, HOTSPOT);
    show(nia, NIA_P.x, NIA_P.z, POUR_ST(t));
    shoot(ALL, V3(2.2, 1.4, -0.6), V3(1.4, 2.0, -1.6), V3(-4.0, 2.3, -5.2), V3(-7.5, 3.9, -6.0), eio(clamp(lt / d)), { ...LK.wide, fov: 54, focus: 8 });
    { const hs = pourHot0(); A.setPuddle(2.2, hs); A.steam(hs, 1, t, 1.2, 8, 2); }
    blit(); niaBucket(t);
  } });
  // ═════ 4 · Coach Rick? Losing it. ═════
  add({ id: 'A05', at: cut(4), note: 'Rick bursts out of the bench, hands on head, clipboard flying', draw(lt, d, t, blit) {
    base('scratched'); A.setPuddle(2.2, HOTSPOT);
    const k = eo(clamp(lt / 0.5));
    show(rick, lerp(4.6, 3.2, k), -0.6, { mood: 'shock', armL: [160, 30], armR: [160, 30], legs: 'run', phase: t * 14, blink: 0, sweat: 1, talk: 0.9, lean: -8 * (1 - k) });
    const h = V3(3.4, 1.4, -0.6);
    shoot(ALL, V3(h.x - 1.7, 1.25, h.z - 1.7), V3(h.x - 1.4, 1.35, h.z - 1.35), V3(h.x, 1.3, h.z), null, eo(clamp(lt / d)), { ...LK.close, fov: 50, focus: 2.2 });
    A.steam(V3(1.6, 0, -1.8), 0.7, t, 1.3, 6, 2);
    blit(); burst(780, 420, '!!!', eob(clamp(lt / 0.2)), '#E8243C', 110);
  } });
  cue(L(4) + 0.05, 'gasp', { gain: 0.7 });
  // ═════ 5 · "You're MELTING my ice!" ═════
  add({ id: 'A06', at: cut(5), note: 'Rick close, yelling, pointing at the steam', draw(lt, d, t, blit) {
    base('scratched'); A.setPuddle(2.2, HOTSPOT);
    show(rick, 2.6, -1.4, { mood: 'angry', armR: [95, 0], armL: [30, 50], holdL: PROPS.clipboard, talk: talk(t), blink: 0, sweat: 1, look: [-0.8, 0.2], bob: Math.sin(t * 16) * 4 });
    const h = V3(2.6, 1.5, -1.4);
    shoot(ALL, V3(h.x + 0.55, 1.5, h.z + 1.55), V3(h.x + 0.4, 1.45, h.z + 1.2), V3(h.x - 0.05, 1.4, h.z), null, eo(clamp(lt / d)), { ...LK.close, fov: 46, focus: 1.6, roll: 0.06 });
    A.steam(V3(1.6, 0.3, -2.2), 0.9, t, 1.2, 8, 2);
    blit();
  } });
  // ═════ 6 · So Rick grabs the cold hose ═════
  add({ id: 'A07', at: cut(6), note: 'Rick, smug, yanks a blue-nozzle hose off the boards on his half', draw(lt, d, t, blit) {
    base('scratched'); A.setPuddle(2.2, HOTSPOT);
    const k = eo(clamp(lt / 0.6));
    show(rick, 1.8, 3.4, { mood: 'smug', armR: [lerp(20, 110, k), 30], holdR: PROPS.hose, armL: [30, 40], blink: blink(t), look: [0.4, 0] });
    const h = V3(1.8, 1.3, 3.4);
    shoot(ALL, V3(h.x - 1.6, 1.0, h.z - 2.0), V3(h.x - 1.2, 1.15, h.z - 1.6), V3(h.x, 1.25, h.z), null, eo(clamp(lt / d)), { ...LK.close, fov: 48, focus: 2.2 });
    blit(); pill('❄ COLD', 300, 330, '#2F8FE8', '#FFFFFF', eob(clamp((lt - 0.3) / 0.25)), 64);
  } });
  // ═════ 7 · and floods the other half himself ═════
  add({ id: 'A08', at: cut(7), note: 'high angle down the rink: Rick floods the top half with cold water, Nia\'s half steams below', draw(lt, d, t, blit) {
    base('scratched'); A.setPuddle(3.0, HOTSPOT); A.setFlood(0.15 + 0.75 * eo(clamp(lt / d)));
    show(rick, 1.0, 2.4, { mood: 'laugh', armR: [100, 10], holdR: PROPS.hose, armL: [40, 40], blink: 0, look: [0, 0.8] });
    show(nia, -1.2, -3.2, { mood: 'sly', armL: [40, 120], armR: [40, 120], holdR: PROPS.bucket(0), blink: blink(t), v: 'arms' });
    shoot(ALL, V3(0.4, 7.2, -9.5), V3(0.2, 8.2, -8.6), V3(0, 0, 0.2), V3(0, 0, 0.8), eio(clamp(lt / d)), { ...LK.wide, fov: 56, focus: 11 });
    const h = handWorld(rick, 'R'); A.pour(true, h, V3(1.6, 0.02, 5.2), t, 1, '#7FC0FF');
    [V3(-0.6, 0, -2.6), V3(-2.6, 0, -6.5), V3(2.2, 0, -7.8)].forEach((p, i) => A.steam(p, 1, t + i, 1.5, 7, 2.2));
    blit(); pill('COLD', 540, 380, '#2F8FE8', '#FFFFFF', 1, 70); pill('HOT', 540, 1080, '#E8243C', '#FFFFFF', 1, 70);
  } });
  cue(L(7), 'spray', { dur: 1.4, gain: 0.5 });
  // ═════ 8 · "Cold water. Like a normal person." ═════
  add({ id: 'A09', at: cut(8), note: 'Rick smug close, hose dripping; Nia behind shrugging', draw(lt, d, t, blit) {
    base('scratched'); A.setPuddle(2.2, HOTSPOT); A.setFlood(0.95);
    show(rick, 0.9, 1.0, { mood: 'smug', armR: [70, 60], holdR: PROPS.hose, armL: [10, 10], talk: talk(t), blink: blink(t), look: [0.6, 0] });
    show(nia, -1.4, -2.0, { mood: 'sly', armL: [80, 100], armR: [80, 100], blink: blink(t, 1.1), look: [0.4, 0], v: 'shrug' });
    const h = V3(0.9, 1.45, 1.0);
    shoot(ALL, V3(h.x + 1.0, 1.4, h.z + 1.9), V3(h.x + 0.75, 1.4, h.z + 1.6), V3(h.x - 0.2, 1.35, h.z - 0.3), null, eo(clamp(lt / d)), { ...LK.close, fov: 50, focus: 2.1 });
    A.steam(V3(-0.6, 0, -2.6), 0.6, t, 1.2, 6, 2);
    blit();
  } });
  // ═════ 9 · Game day. ═════
  add({ id: 'A10', at: cut(9), note: 'GAME DAY: full arena, crowd cheering, the split ice (glass half / bumpy half)', draw(lt, d, t, blit) {
    base('split', { crowd: true, t, cheer: 1 });
    shoot(ALL, V3(-6.0, 6.5, -13.0), V3(-4.6, 5.5, -11.4), V3(0, 1.0, 0), V3(0.5, 0.8, 1.5), eio(clamp(lt / d)), { ...LK.wide, fov: 58, focus: 14 });
    A.crowd(true, t, cam, 1); A.sparkle(1, t);
    blit(); pill('GAME DAY', 540, 260, '#6A3FC4', '#FFFFFF', eob(clamp(lt / 0.25)), 76);
  } });
  cue(L(9), 'clap', { n: 10, gain: 0.5 });
  // ═════ 10 · Puck drops... ═════
  add({ id: 'A11', at: cut(10), note: 'ref drops the puck between the purple captain and an orange Bear, low at centre ice', draw(lt, d, t, blit) {
    base('split', { crowd: true, t });
    show(ref, 0, -0.9, { mood: 'neutral', armR: [lerp(100, 70, eo(clamp(lt / 0.4))), 20], armL: [10, 10], blink: blink(t) });
    show(capt, -0.5, 0.35, { mood: 'angry', armL: [40, 40], armR: [30, 30], holdR: PROPS.stick, lean: 10, look: [0.8, 0.6], blink: 0 });
    show(bear, 0.55, 0.4, { mood: 'angry', armL: [30, 30], holdL: PROPS.stick, armR: [40, 40], lean: -10, look: [-0.8, 0.6], blink: 0, flip: true });
    const py = lerp(1.15, 0.02, clamp((lt - 0.15) / 0.35) ** 2); A.puck.visible = true; A.puck.position.set(0.05, py, -0.15);
    shoot(ALL, V3(0.0, 0.55, 3.4), V3(0.1, 0.5, 3.0), V3(0.0, 0.55, -0.2), V3(0.05, 0.35, -0.2), eo(clamp(lt / d)), { ...LK.close, fov: 54, focus: 2.4 });
    A.crowd(true, t, cam, 0);
    blit();
  } });
  cue(Wd('drops', 10) + 0.25, 'tock', { gain: 0.8 });
  // ═════ 11 · and on Rick's half, ═════
  add({ id: 'A12', at: cut(11), note: 'puck skids onto the bumpy cloudy half, captain chasing, camera tracking low', draw(lt, d, t, blit) {
    base('split', { crowd: true, t });
    const pz = lerp(1.0, 4.2, lt / d); A.puck.visible = true; A.puck.position.set(0.3, 0.06 + Math.abs(Math.sin(lt * 14)) * 0.05, pz);
    show(capt, 0.0, pz - 0.8, { mood: 'happy', legs: 'run', phase: t * 12, armR: [40, 30], holdR: PROPS.stick, lean: 12, blink: 0, look: [0.8, 0.4] });
    shoot(ALL, V3(2.6, 0.75, pz - 2.9), V3(2.4, 0.75, pz - 2.2), V3(0.15, 0.55, pz - 0.4), null, lt / d, { ...LK.close, fov: 50, focus: 2.8 });
    A.crowd(true, t, cam, 0);
    blit(); pill("RICK'S SIDE", 540, 300, '#2F8FE8', '#FFFFFF', eob(clamp(lt / 0.2)), 64);
  } });
  // ═════ 12 · it hops like popcorn ═════
  const PZ = 4.6;
  add({ id: 'A13', at: cut(12), note: 'macro: the puck bouncing like popcorn over the bumps; captain shocked', draw(lt, d, t, blit) {
    base('split', { crowd: true, t });
    const hop = Math.abs(Math.sin(lt * 9)) * 0.55 * (1 - 0.3 * lt / d); A.puck.visible = true; A.puck.position.set(0.3 + lt * 0.4, 0.06 + hop, PZ + lt * 0.5); A.puck.rotation.set(lt * 7, 0, lt * 5);
    show(capt, 0.0, PZ + 1.6, { mood: 'shock', armR: [60, 30], holdR: PROPS.stick, armL: [120, 30], blink: 0, look: [0.7, 0.2], talk: 0.8 });
    shoot(ALL, V3(1.2, 0.45, PZ - 1.9), V3(1.0, 0.5, PZ - 1.6), V3(0.35, 0.55, PZ + 0.4), null, eo(clamp(lt / d)), { ...LK.close, fov: 46, focus: 2.0, aperture: 0.001 });
    A.crowd(true, t, cam, 0);
    blit(); const k = Math.abs(Math.sin(lt * 9)); if (k > 0.85) burst(760, 520, 'BOING', 0.6, '#FFE14A', 80);
  } });
  [0.0, 0.35, 0.7].forEach((o) => cue(L(12) + o, 'boing', { gain: 0.55 }));
  // ═════ 13 · His captain trips. ═════
  add({ id: 'A14', at: cut(13), note: 'captain toppling forward over the bumps, stick flying', draw(lt, d, t, blit) {
    base('split', { crowd: true, t });
    const k = eo(clamp(lt / 0.45));
    show(capt, 0.2, 5.4, { mood: 'shock', armL: [150, 20], armR: [150, 20], legs: 'jump', blink: 0, talk: 1, sweat: 1 }); fall(capt, 1.3 * k);
    capt.group.position.y = 0.18 * k;
    shoot(ALL, V3(-2.4, 0.9, 4.4), V3(-2.1, 0.8, 4.7), V3(0.6, 0.5, 5.4), null, eo(clamp(lt / d)), { ...LK.close, fov: 50, focus: 2.6 }); aimBody(capt, k);
    A.crowd(true, t, cam, 1);
    blit(); if (lt > 0.4) impact(620, 1050, t, clamp((lt - 0.4) / 0.2));
  } });
  cue(L(13) + 0.42, 'thud', { gain: 0.8 });
  // ═════ 14 · Then the goalie. ═════
  add({ id: 'A15', at: cut(14), note: 'goalie faceplants in front of his net on the bumpy half', draw(lt, d, t, blit) {
    base('split', { crowd: true, t });
    const k = eo(clamp(lt / 0.4));
    show(goalie, 0, 11.6, { mood: 'shock', armL: [140, 30], armR: [140, 30], holdR: PROPS.stick, legs: 'jump', blink: 0, talk: 1 }); fall(goalie, 1.3 * k); goalie.group.position.y = 0.18 * k;
    shoot(ALL, V3(1.2, 1.1, 8.4), V3(0.9, 0.95, 8.8), V3(-0.5, 0.4, 11.6), null, eo(clamp(lt / d)), { ...LK.close, fov: 50, focus: 3.2 }); aimBody(goalie, k);
    A.crowd(true, t, cam, 1);
    blit(); if (lt > 0.35) impact(480, 1100, t, clamp((lt - 0.35) / 0.2));
  } });
  cue(L(14) + 0.38, 'thud', { gain: 0.8 });
  // ═════ 15 · Then Rick. ═════
  add({ id: 'A16', at: cut(15), note: 'Rick steps onto his own ice and his feet fly up', draw(lt, d, t, blit) {
    base('split', { crowd: true, t });
    const k = eo(clamp(lt / 0.35));
    show(rick, 4.6, 2.8, { mood: 'shock', armL: [160, 40], armR: [150, 30], holdR: PROPS.clipboard, legs: 'jump', blink: 0, talk: 1, sweat: 1 }); fall(rick, 1.5 * k); rick.group.position.y = 0.18 * k + 0.25 * Math.sin(k * Math.PI);
    shoot(ALL, V3(3.4, 1.1, 0.4), V3(3.5, 1.0, 0.8), V3(4.0, 0.5, 2.8), null, eo(clamp(lt / d)), { ...LK.close, fov: 50, focus: 2.4 }); aimBody(rick, k);
    A.crowd(true, t, cam, 1);
    blit(); if (lt > 0.3) impact(560, 1060, t, clamp((lt - 0.3) / 0.2));
  } });
  cue(L(15) + 0.32, 'thud', { gain: 0.9 });
  // ═════ 16 · Nia's half? Smooth as glass. ═════
  add({ id: 'A17', at: cut(16), note: 'low glide over the mirror-glass half: Nia skating proud, reflection under her, sparkles', draw(lt, d, t, blit) {
    base('split', { crowd: true, t });
    const z = lerp(-4.0, -5.4, lt / d);
    show(nia, -0.6, z, { mood: 'proud', legs: 'walk', phase: t * 5, armL: [40, 20], armR: [40, 20], blink: blink(t), lean: 6 });
    show(bear, 2.2, z - 3.0, { mood: 'happy', legs: 'walk', phase: t * 5 + 1, armL: [30, 20], holdL: PROPS.stick, armR: [30, 20], blink: 0, lean: 6 });
    shoot(ALL, V3(0.9, 0.28, z + 2.6), V3(0.4, 0.32, z + 2.3), V3(-0.4, 0.8, z), null, eo(clamp(lt / d)), { ...LK.close, fov: 52, focus: 2.6 });
    A.crowd(true, t, cam, 0); A.sparkle(1, t);
    blit(); [[200, 1150], [860, 1050], [420, 1500], [760, 1380]].forEach(([x, y], i) => sparkle2D(x, y, 0.9, t, i));
  } });
  cue(Wd('glass', 16), 'sparkle', { gain: 0.6 });
  // ═════ 17 · See, hot water melts the scratched-up top ═════
  add({ id: 'A18', at: cut(17), note: 'cutaway card: hot water melting the scratches, over a blurred macro of the rink', draw(lt, d, t, blit) {
    base('scratched'); A.setPuddle(2.0, HOTSPOT);
    show(nia, NIA_P.x, NIA_P.z, POUR_ST(t));
    shoot(ALL, V3(1.3, 0.6, -1.6), V3(1.0, 0.7, -2.0), V3(-0.5, 0.9, -4.0), null, eo(clamp(lt / d)), { ...LK.close, fov: 54, focus: 0.6, aperture: 0.006, maxblur: 0.014 });
    { const hs = pourHot0(); A.setPuddle(2.0, hs); A.steam(hs, 1, t, 1.0, 8, 1.6); }
    blit(); diagram('melt', lt / d, t, 540, 720, eob(clamp(lt / 0.25)));
  } });
  // ═════ 18 · so it fuses into one smooth sheet ═════
  add({ id: 'A19', at: cut(18), note: 'card: the top fuses flat, ONE SHEET', draw(lt, d, t, blit) {
    base('split', { crowd: true, t });
    shoot(ALL, V3(-1.5, 0.5, -3.0), V3(-1.1, 0.5, -3.3), V3(0.5, 0.1, -6.0), null, eo(clamp(lt / d)), { ...LK.close, fov: 54, focus: 0.5, aperture: 0.006, maxblur: 0.014 });
    A.crowd(true, t, cam, 0); A.sparkle(1, t);
    blit(); diagram('fuse', lt / d, t, 540, 700, lerp(1.0, 1.04, lt / d));
  } });
  cue(Wd('sheet', 18), 'ding', { gain: 0.6 });
  // ═════ 21 · Cold water? It just freezes on the bumps. ═════
  add({ id: 'A22', at: cut(19), note: 'Rick flat on his bumpy cloudy ice, dizzy stars; puck stuck in a bump', draw(lt, d, t, blit) {
    base('split', { crowd: true, t });
    show(rick, 3.0, 4.0, { mood: 'dizzy', armL: [100, 40], armR: [110, 30], legs: 'jump', blink: 0 }); fall(rick, 1.35); rick.group.position.y = 0.2;
    A.puck.visible = true; A.puck.position.set(1.8, 0.07, 4.6); A.puck.rotation.set(0.3, 0, 0.2);
    shoot(ALL, V3(1.0, 0.6, 2.6), V3(1.2, 0.75, 2.4), V3(2.6, 0.2, 4.2), null, eo(clamp(lt / d)), { ...LK.close, fov: 52, focus: 2.2 }); aimBody(rick, 1, 0.3);
    A.crowd(true, t, cam, 0);
    blit(); stars(600, 980, t); pill('BUMPY ✗', 540, 300, '#E8243C', '#FFFFFF', eob(clamp((lt - 0.6) / 0.25)), 66);
  } });
  // ═════ 22 · That's why real Zambonis spray water ═════
  add({ id: 'A23', at: cut(20), note: 'the resurfacer rolling across the glass half, Nia driving, steam pouring off the back', draw(lt, d, t, blit) {
    base('split', { crowd: true, t });
    const z = lerp(-3.0, -5.2, lt / d); A.machine.position.set(0.5, 0, z); A.machine.rotation.y = Math.PI; A.machine.children[A.machine.children.length - 1].visible = false;
    show(nia, 0.5, z - 0.3, { mood: 'proud', legs: 'sit', armL: [60, 60], armR: [60, 60], blink: blink(t), look: [0.3, 0] }, 1.25); nia.mirror(false); nia.blob.visible = false;
    shoot(ALL, V3(-4.6, 2.0, z + 2.4), V3(-4.0, 1.9, z + 1.8), V3(0.4, 1.1, z + 0.2), null, eo(clamp(lt / d)), { ...LK.close, fov: 54, focus: 3.6 });
    A.steam(V3(0.5, 0.1, z + 1.7), 1, t, 1.6, 12, 1.6);
    A.crowd(true, t, cam, 0);
    blit();
  } });
  cue(L(20), 'sizzle', { dur: 2.6, gain: 0.45 });
  // ═════ 23 · hotter than your shower ═════
  add({ id: 'A24', at: cut(21), note: 'behind the machine: big steam over the fresh glass + 140°F / 60°C tag', draw(lt, d, t, blit) {
    base('split', { crowd: true, t });
    const z = -5.4; A.machine.position.set(0.5, 0, z); A.machine.rotation.y = Math.PI; A.machine.children[A.machine.children.length - 1].visible = false;
    show(nia, 0.5, z - 0.3, { mood: 'smug', legs: 'sit', armL: [60, 60], armR: [60, 60], blink: blink(t), look: [0.6, 0.1] }, 1.25); nia.mirror(false); nia.blob.visible = false;
    shoot(ALL, V3(2.4, 1.6, z + 6.4), V3(2.0, 1.5, z + 5.8), V3(0.5, 1.0, z + 1.2), null, eo(clamp(lt / d)), { ...LK.close, fov: 52, focus: 3.0 });
    A.steam(V3(0.5, 0.1, z + 1.8), 1, t, 1.8, 16, 2.0);
    A.crowd(true, t, cam, 0);
    blit(); pill('♨ 140°F · 60°C', 540, 330, '#E8243C', '#FFFFFF', eob(clamp(lt / 0.25)), 66);
  } });
  // ═════ 22 · Rick? Total hot-water guy now. ═════
  add({ id: 'A25', at: cut(22), note: 'payoff: Rick sheepishly pouring the red HOT bucket on his own ice; Nia smug behind', draw(lt, d, t, blit) {
    base('split', { crowd: true, t });
    show(rick, 0.6, 2.2, { mood: 'happy', armR: [80, 30], armL: [30, 30], blink: blink(t), look: [0.5, 0.4], sweat: 1, v: 'rpour' });
    show(nia, -1.0, 0.4, { mood: 'smug', armL: [60, 120], armR: [60, 120], blink: blink(t, 0.7), look: [0.6, 0], v: 'cross' });
    const h = V3(0.0, 1.2, 1.4);
    shoot(ALL, V3(h.x + 0.6, 1.35, h.z - 2.6), V3(h.x + 0.4, 1.3, h.z - 2.2), V3(h.x + 0.1, 1.0, h.z + 0.3), null, eo(clamp(lt / d)), { ...LK.close, fov: 54, focus: 2.6 });
    const hs = bucketLand(rick); A.setPuddle(0.7, hs); A.steam(hs, 2.4, t, 0.6, 10, 1.0);
    A.crowd(true, t, cam, 0);
    blit(); bucketOver(rick, t); const ls = toScreen(hs); puffs(ls[0], ls[1], t, 1);
  } });
  cue(L(22) + 0.2, 'sizzle', { dur: 1.3, gain: 0.4 });
  // ═════ 23 · Did YOU know that? ═════
  add({ id: 'A26', at: cut(23), note: 'Nia close to camera, sly eyebrow, question to the viewer', draw(lt, d, t, blit) {
    base('split', { crowd: true, t });
    show(nia, -0.4, -2.2, { mood: 'sly', armL: [20, 10], armR: [100, 60], blink: 0, look: [0, 0], talk: talk(t), v: 'honest' });
    shoot(ALL, V3(0.05, 1.3, -0.6), V3(-0.05, 1.32, -0.85), V3(-0.4, 1.25, -2.2), null, eo(clamp(lt / d)), { ...LK.close, fov: 44, focus: 1.5 });
    A.crowd(true, t, cam, 0);
    blit(); pill('DID YOU KNOW? 👇', 540, 300, '#FFE14A', INK, eob(clamp((lt - 0.1) / 0.25)), 64);
  } });
  cue(L(23) + 0.1, 'ding', { gain: 0.5 });
  return { shots: S, cues: CUES };
}
