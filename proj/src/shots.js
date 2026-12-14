// THE REAL REASON IT'S CALLED A FIRE PLUG — shot list. Sets: OLD STREET (1820s dirt road with a pit, a log water main,
// a burning house at the end) and MODERN CORNER (asphalt, hydrant). Host: JAY (coral tee). Every shot poses everyone it needs.
import * as THREE from 'three';
import { ctx, clamp, lerp, eo, eio, eob, rnd } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import { Toon, PROPS, INK } from './core/toon.js';
import { oldStreet, modernCorner, V3, HOLE, PZ, PIT, LOGY } from './fireset.js';

const mix = (a, b, k) => a.clone().lerp(b, k);
const talk = (t, on = 1) => (on ? 0.25 + 0.75 * Math.abs(Math.sin(t * 13)) * (0.6 + 0.4 * Math.sin(t * 5.3)) : 0);
const blink = (t, off = 0) => (((t + off) % 3.3) < 0.12 ? 1 : 0);

Object.assign(PROPS, {
  mallet: (g, x, y, ang = 0, side = 1) => { g.save(); g.translate(x, y); g.rotate(side * -0.25); g.strokeStyle = INK; g.lineWidth = 6;
    g.fillStyle = '#C9965E'; g.beginPath(); g.roundRect(-9, -150, 18, 170, 6); g.fill(); g.stroke();
    g.fillStyle = '#8A5A34'; g.beginPath(); g.roundRect(-62, -200, 124, 64, 12); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(-52, -192, 100, 10); g.restore(); },
  peg: (g, x, y) => { g.save(); g.translate(x, y - 50); g.strokeStyle = INK; g.lineWidth = 6; g.fillStyle = '#D9A464';
    g.beginPath(); g.moveTo(-34, -50); g.lineTo(34, -50); g.lineTo(22, 50); g.lineTo(-22, 50); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#E8C08A'; g.beginPath(); g.ellipse(0, -50, 34, 10, 0, 0, 7); g.fill(); g.stroke(); g.strokeStyle = '#B07A48'; g.lineWidth = 3; g.beginPath(); g.moveTo(-10, -30); g.lineTo(-6, 40); g.moveTo(12, -30); g.lineTo(8, 40); g.stroke(); g.restore(); },
});

const LOOK = {
  jay: { body: '#FF5A5F', pattern: 'plain', hat: 'quiff', hatCol: '#3A2418', neck: 'none', extra: [] },
  ff: { body: '#2B4C8C', pattern: 'plain', hat: 'helmet', hatCol: '#D8282E', extra: ['mustache'], neck: 'scarf', neckCol: '#F2C230' },
  top: { body: '#8C6FC9', hat: 'tophat', hatCol: '#2A2638', neck: 'bowtie', neckCol: '#D8343F', extra: ['mustache'] },
  lady: { body: '#F29BB5', pattern: 'apron', patCol: '#FFFFFF', hat: 'bun', hatCol: '#6B3B22', extra: ['blush'] },
  kid: { body: '#F2C230', pattern: 'overalls', patCol: '#3C6FB6', hat: 'cap', hatCol: '#3C6FB6', extra: ['freckles'], kid: true },
  ff2: { body: '#3B3F48', pattern: 'stripes', patCol: '#E8E26A', hat: 'helmet', hatCol: '#F2C230', extra: [], neck: 'none' },
};

export function buildShots(E) {
  const S = [], CUES = [];
  let pending = null, scene = null;
  const add = (o) => { const dr = o.draw; o.draw = (lt, d, t, blit) => { pending = null; dr(lt, d, t, () => { flush(); blit(); }); flush(); }; S.push(o); return o; };
  const cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const cam = camera(50);
  const LK = { wide: { bloom: 0.2, aperture: 0.0005, maxblur: 0.004 }, close: { bloom: 0.22, aperture: 0.0018, maxblur: 0.008 }, macro: { bloom: 0.26, aperture: 0.0035, maxblur: 0.011 } };
  const A = oldStreet(E), B = modernCorner(E);
  const shoot = (people, from, to, at, at2, k, look) => {
    const f = look.fov || 50; if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); }
    cam.position.copy(mix(from, to, k)); const tgt = at2 ? mix(at, at2, k) : at; cam.up.set(0, 1, 0); cam.lookAt(tgt); if (look.roll) cam.rotateZ(look.roll);
    people.forEach((p) => p.face(cam));
    pending = { exposure: 1.04, sat: 1.22, warm: 0.03, ...look, focus: look.focus ?? cam.position.distanceTo(tgt) };
  };
  const flush = () => { if (pending) { E.render(scene, cam, pending); pending = null; } };
  const P = (k, o = {}) => new Toon({ ...LOOK[k], extra: [...(LOOK[k].extra || [])] }, o);
  const jay = P('jay', { height: 1.78 }), ff = P('ff', { height: 1.84 }), top = P('top', { height: 1.82 }), lady = P('lady', { height: 1.66 }), kid = P('kid', { height: 1.25 }),
    jayB = P('jay', { height: 1.78 }), ff2 = P('ff2', { height: 1.84 });
  const OLD = [jay, ff, top, lady, kid], NEW = [jayB, ff2];
  OLD.forEach((p) => A.scene.add(p.group)); NEW.forEach((p) => B.scene.add(p.group));
  const base = () => { scene = A.scene; A.reset(); OLD.forEach((p) => { p.group.visible = false; p.mesh.rotation.z = 0; p.pivot.rotation.set(0, 0, 0); p.blob.visible = true; }); };
  const baseB = () => { scene = B.scene; NEW.forEach((p) => { p.group.visible = false; }); };
  const show = (p, x, z, st, y = 0) => { p.group.visible = true; p.at(x, y, z); p.set(st); return p; };
  const toScreen = (v) => { cam.updateMatrixWorld(); const p = v.clone().project(cam); return [(p.x + 1) / 2 * 1080, (1 - p.y) / 2 * 1920]; };

  // ── 2D overlays ──
  const pill = (text, x, y, bg = '#FFE14A', fg = INK, sc = 1, size = 64, rot = 0) => { if (sc <= 0.01) return; ctx.save(); ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(text).width + size * 1.1; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 6, -size * 0.72, w, size * 1.5, size * 0.75); ctx.fill(); ctx.fillStyle = bg; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(-w / 2, -size * 0.8, w, size * 1.5, size * 0.75); ctx.fill(); ctx.stroke();
    ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, -size * 0.05); ctx.restore(); };
  const burst = (x, y, text, sc, col = '#FFE14A', size = 92, rot = -0.08, fg = '#FFFFFF') => { if (sc <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.beginPath();
    for (let j = 0; j < 24; j++) { const a = j / 24 * Math.PI * 2, r = j % 2 ? 150 : 205; ctx.lineTo(Math.cos(a) * r * 1.25, Math.sin(a) * r * 0.8); } ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.font = `900 ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 14; ctx.strokeStyle = INK; ctx.strokeText(text, 0, 4); ctx.fillStyle = fg; ctx.fillText(text, 0, 4); ctx.restore(); };
  const impact = (x, y, k = 1, col = INK) => { if (k <= 0) return; ctx.save(); ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineWidth = 10; ctx.globalAlpha = k; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + 0.2, r0 = 60 + 40 * (1 - k), r1 = r0 + 60; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); ctx.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1); ctx.stroke(); } ctx.restore(); };
  // the cutaway card: a street cut open, houses on top, hollow LOG pipes underneath with water flowing
  const card = (k, t) => {
    ctx.save(); ctx.fillStyle = '#9FD8F5'; ctx.fillRect(0, 0, 1080, 1920);
    const pan = k * 120;
    ctx.save(); ctx.translate(-pan, 0);
    const hs = [['#F2D9A8', '#8E3B2E'], ['#B5D88A', '#5A6E3A'], ['#F29BB5', '#7A2E4A'], ['#9CC7E4', '#2E4E8A'], ['#F2C230', '#8E3B2E'], ['#E8734A', '#5A2E1E']];
    hs.forEach(([w, r], i) => { const x = 40 + i * 250; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.fillStyle = w; ctx.fillRect(x, 540, 200, 220); ctx.strokeRect(x, 540, 200, 220); ctx.fillStyle = r; ctx.beginPath(); ctx.moveTo(x - 20, 540); ctx.lineTo(x + 100, 440); ctx.lineTo(x + 220, 540); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#5A3A22'; ctx.fillRect(x + 80, 670, 44, 90); ctx.fillStyle = '#BFE6F5'; ctx.fillRect(x + 24, 585, 44, 44); ctx.fillRect(x + 134, 585, 44, 44); });
    ctx.restore();
    ctx.fillStyle = '#C98A52'; ctx.fillRect(0, 760, 1080, 70); ctx.fillStyle = '#7A4A28'; ctx.fillRect(0, 830, 1080, 1090);
    for (let i = 0; i < 260; i++) { ctx.fillStyle = `rgba(0,0,0,${0.05 + rnd(i) * 0.1})`; ctx.beginPath(); ctx.arc(rnd(i * 3) * 1080, 840 + rnd(i * 5) * 1000, 3 + rnd(i * 7) * 8, 0, 7); ctx.fill(); }
    ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(0, 830); ctx.lineTo(1080, 830); ctx.stroke();
    const y0 = 960, hh = 170;
    for (let i = 0; i < 5; i++) { const x = -160 + i * 300 - pan; ctx.fillStyle = '#8A5A34'; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(x, y0, 296, hh, 30); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#5E3A20'; ctx.lineWidth = 5; for (let j = 0; j < 4; j++) { ctx.beginPath(); ctx.moveTo(x + 20, y0 + 22 + j * 38); ctx.bezierCurveTo(x + 100, y0 + 32 + j * 38, x + 200, y0 + 12 + j * 38, x + 280, y0 + 26 + j * 38); ctx.stroke(); } }
    ctx.save(); ctx.beginPath(); ctx.rect(0, y0 + 55, 1080, 60); ctx.clip(); ctx.fillStyle = '#2A2130'; ctx.fillRect(0, y0 + 55, 1080, 60); ctx.fillStyle = '#4FB2EE'; ctx.fillRect(0, y0 + 64, 1080, 46);
    ctx.fillStyle = '#FFFFFF'; for (let i = 0; i < 12; i++) { const x = ((i * 120 + t * 300) % 1300) - 100; ctx.beginPath(); ctx.moveTo(x, y0 + 72); ctx.lineTo(x + 50, y0 + 87); ctx.lineTo(x, y0 + 102); ctx.closePath(); ctx.fill(); } ctx.restore();
    // a firefighter cut-out icon digging down on the right
    ctx.restore();
    pill('HOLLOW LOG', 360, 1290, '#8A5A34', '#FFFFFF', eob(clamp((k - 0.15) * 5)), 58, -0.05); pill('WATER', 800, 1250 - 200, '#2F8FE8', '#FFFFFF', eob(clamp((k - 0.3) * 5)), 58, 0.05);
  };

  // ── standard poses ──
  const FFP = V3(0.82, 0, -7.25);
  const DRILL = (t, mood = 'proud', o = {}) => ({ mood, armL: [62, 38], armR: [62, 38], blink: blink(t), look: [0, 0.6], bob: Math.sin(t * 14) * 5, lean: 6, sweat: 0, ...o });
  const FIRE = (t) => A.fire(1, t);

  // ═════ 0 · He's drilling a hole in the road ═════
  add({ id: 'F00', at: 0, note: 'FRAME 0: Jay big, shocked, pointing back; firefighter drilling the road, water spurting; house in flames', draw(lt, d, t, blit) {
    base(); A.fire(1.35, t); A.auger(true, t); A.geyser(0.2 + 0.04 * Math.sin(t * 17), t, 2.0); A.water(0.25, 0);
    show(ff, 0.45, -6.98, DRILL(t, 'happy', { armL: [48, 12], armR: [48, 12] }));
    show(jay, 1.2, -6.55, { mood: 'shock', armR: [92, 6], armL: [150, 40], blink: 0, sweat: 1, look: [-0.5, 0], bob: Math.sin(t * 20) * 4, talk: 0.7, lean: -6 });
    show(lady, 2.6, -15.0, { mood: 'shock', armL: [160, 20], armR: [160, 20], legs: 'run', phase: t * 14 });
    shoot([jay, ff, lady], V3(0.85, 1.42, -3.85), V3(0.8, 1.4, -4.05), V3(0.62, 0.5, -7.0), null, eo(clamp(lt / 0.7)), { ...LK.close, aperture: 0.0004, fov: 60, focus: 3.0 });
    blit(); burst(880, 300, '?!', eob(clamp(lt / 0.15)), '#E8243C', 110);
  } });
  cue(0.02, 'spray', { dur: 0.7, gain: 0.45 });
  add({ id: 'F01', at: 0.72, note: 'low close on the auger biting the log, water spurting, firefighter cranking', draw(lt, d, t, blit) {
    base(); FIRE(t); A.auger(true, t); A.geyser(0.38 + 0.06 * Math.sin(t * 11), t, 2.4); A.water(0.3, 0.5);
    show(ff, 0.48, -7.3, DRILL(t, 'smug'));
    shoot([ff], V3(1.3, 0.8, -4.3), V3(1.15, 0.9, -4.6), V3(0.6, 0.55, -6.7), V3(0.65, 0.75, -6.9), eo(clamp(lt / d)), { ...LK.close, fov: 50, focus: 2.1 });
    blit();
  } });
  // ═════ 1 · while that house BURNS ═════
  add({ id: 'F02', at: cut(1), note: 'the house in flames, townsfolk running with arms up', draw(lt, d, t, blit) {
    base(); A.fire(1.35, t); A.auger(true, t); A.geyser(0.2, t, 2.0); A.water(0.3, 0);
    show(ff, FFP.x, FFP.z, DRILL(t, 'happy'));
    show(top, 0.45, -12.9 + lt * 1.6, { mood: 'shock', armL: [160, 20], armR: [160, 20], legs: 'run', phase: t * 14, sweat: 1, blink: 0 });
    show(lady, 1.9, -14.4 + lt * 0.8, { mood: 'shock', armL: [165, 15], armR: [150, 25], legs: 'run', phase: t * 15 + 1, blink: 0, talk: 0.8 });
    shoot([ff, top, lady], V3(0.9, 1.5, -9.6), V3(0.5, 1.7, -10.2), V3(0.2, 2.4, -16.5), V3(0.2, 2.6, -17.0), eio(clamp(lt / d)), { ...LK.wide, fov: 54, focus: 8.5 });
    blit();
  } });
  cue(L(1) + 0.1, 'gasp', { gain: 0.5 });
  // ═════ 2 · but why? ═════
  add({ id: 'F03', at: cut(2), note: 'Jay close, arms out, WHY? face to camera', draw(lt, d, t, blit) {
    base(); FIRE(t); A.auger(true, t); A.geyser(0.4, t, 2.4); A.water(0.3, 0.5);
    show(ff, FFP.x, FFP.z, DRILL(t, 'happy'));
    show(jay, 0.2, -3.6, { mood: 'shock', armL: [100, 60], armR: [100, 60], blink: 0, look: [0, 0], talk: talk(t), v: 'why' });
    shoot([jay, ff], V3(0.35, 1.45, -1.9), V3(0.3, 1.45, -2.2), V3(0.15, 1.42, -3.6), null, eo(clamp(lt / d)), { ...LK.close, fov: 50, focus: 1.6 });
    blit(); burst(540, 330, 'GENIUS?!', eob(clamp(lt / 0.18)), '#FFE14A', 64, -0.06, INK);
  } });
  // ═════ 3 · Jay? Losing it. ═════
  add({ id: 'F04', at: cut(3), note: 'Jay hands on head, sweating, dutch tilt', draw(lt, d, t, blit) {
    base(); FIRE(t); A.auger(true, t); A.geyser(0.4, t, 2.4); A.water(0.3, 0.5);
    show(jay, -0.9, -4.0, { mood: 'shock', armL: [155, 150], armR: [155, 150], blink: 0, sweat: 1, tears: 0, talk: talk(t), look: [0.5, 0], bob: Math.sin(t * 24) * 8, lean: Math.sin(t * 9) * 6, legs: 'run', phase: t * 16, v: 'head' });
    show(ff, FFP.x, FFP.z, DRILL(t, 'happy'));
    shoot([jay, ff], V3(-1.9, 1.3, -2.4), V3(-1.7, 1.35, -2.7), V3(-0.6, 1.3, -4.6), null, eo(clamp(lt / d)), { ...LK.close, fov: 50, focus: 1.9, roll: 0.1 });
    blit();
  } });
  // ═════ 4 · "Bro! The HOUSE!" ═════
  add({ id: 'F05', at: cut(4), note: 'over Jay\'s shoulder: he yells at the calm firefighter, house burning behind', draw(lt, d, t, blit) {
    base(); FIRE(t); A.auger(true, t); A.geyser(0.4, t, 2.4); A.water(0.3, 0.5);
    show(jay, -0.9, -4.6, { mood: 'angry', armR: [120, 0], armL: [30, 40], blink: 0, talk: talk(t), look: [-0.5, 0], v: 'yell' });
    show(ff, FFP.x, FFP.z, DRILL(t, 'sly', { look: [0.6, 0] }));
    shoot([jay, ff], V3(-2.0, 1.55, -2.2), V3(-1.75, 1.6, -2.55), V3(0.1, 1.3, -8.0), null, eo(clamp(lt / d)), { ...LK.close, fov: 52, focus: 3.4 });
    blit();
  } });
  cue(L(4) + 0.05, 'boing', { gain: 0.35 });
  // ═════ 5 · But look what's under the road. ═════
  add({ id: 'F06', at: cut(5), note: 'crane down over the pit edge to the log lying in the hole', draw(lt, d, t, blit) {
    base(); FIRE(t); A.auger(true, t, 0.6); A.water(0.15, 0.3);
    show(ff, FFP.x, FFP.z, DRILL(t, 'neutral'));
    shoot([ff], V3(0.9, 1.9, -3.9), V3(0.6, 1.0, -4.6), V3(0.3, 0.3, -6.4), V3(0.2, LOGY + 0.1, -6.1), eio(clamp(lt / d)), { ...LK.close, fov: 50, focus: 2.0 });
    blit();
  } });
  // ═════ 6 · A tree. ═════
  add({ id: 'F07', at: cut(6), note: 'macro on the log: bark, knots, a tiny leaf sprouting', draw(lt, d, t, blit) {
    base(); FIRE(t); A.water(0.15, 0);
    shoot([], V3(-0.55, 1.1, -4.4), V3(-0.45, 0.95, -4.6), V3(-0.3, LOGY, PZ), null, eo(clamp(lt / d)), { ...LK.close, fov: 50, focus: 2.0 });
    blit(); pill('TREE TRUNK', 540, 360, '#4E9A3C', '#FFFFFF', eob(clamp((lt - 0.1) / 0.2)), 72);
  } });
  cue(L(6) + 0.1, 'pop', { gain: 0.5 });
  // ═════ 7 · Two hundred years ago, ═════
  add({ id: 'F08', at: cut(7), note: 'CUTAWAY CARD: houses on top, hollow log pipes under the street, water flowing', draw(lt, d, t, blit) {
    scene = A.scene; card(lt / d, t); pill('1820s', 540, 230, '#E8243C', '#FFFFFF', eob(clamp(lt / 0.2)), 80);
  } });
  cue(L(7), 'tock', { gain: 0.5 });
  // ═════ 8 · city pipes were hollow logs. ═════
  add({ id: 'F09', at: cut(8), note: 'push into the hollow ends of the spare log pipes stacked on the boardwalk', draw(lt, d, t, blit) {
    base(); FIRE(t);
    show(top, -4.4, -5.0, { mood: 'proud', armL: [20, 20], armR: [70, 90], blink: blink(t), look: [0.4, 0] }, 0.18);
    shoot([top], V3(-2.5, 1.35, 0.9), V3(-3.3, 1.15, 0.2), V3(-4.95, 0.65, -1.8), V3(-4.95, 0.6, -1.6), eio(clamp(lt / d)), { ...LK.close, fov: 50, focus: 2.4 });
    blit(); pill('PIPE', 760, 380, '#2F8FE8', '#FFFFFF', eob(clamp((lt - 0.3) / 0.2)), 70);
  } });
  // ═════ 9 · The whole city's plumbing? Trees. ═════
  add({ id: 'F10', at: cut(9), note: 'Jay deadpan close, slow push, the log stack behind him', draw(lt, d, t, blit) {
    base(); FIRE(t);
    show(jay, -3.6, -3.2, { mood: lt < d * 0.55 ? 'shock' : 'tired', armR: [60, 110], holdR: PROPS.phone(''), armL: [10, 10], blink: blink(t), look: [0, 0], talk: lt > d * 0.6 ? talk(t) : 0, v: lt < d * 0.55 ? 'a' : 'b' });
    shoot([jay], V3(-2.6, 1.42, -1.6), V3(-2.75, 1.42, -1.95), V3(-3.6, 1.38, -3.2), null, eo(clamp(lt / d)), { ...LK.close, fov: 46, focus: 1.8 });
    blit();
  } });
  // ═════ 10 · So he drills the log... ═════
  add({ id: 'F11', at: cut(10), note: 'low hero angle: the firefighter cranks hard, auger spinning, sweat', draw(lt, d, t, blit) {
    base(); FIRE(t); A.auger(true, t, 1.6); A.water(0.12, 0.2);
    show(ff, FFP.x, FFP.z, DRILL(t, 'angry', { sweat: 1, bob: Math.sin(t * 22) * 9 }));
    shoot([ff], V3(0.9, 0.35, -4.9), V3(0.75, 0.3, -5.2), V3(0.25, 1.0, -7.2), null, eo(clamp(lt / d)), { ...LK.close, fov: 54, focus: 2.0, roll: -0.06 });
    blit();
  } });
  cue(L(10) + 0.1, 'squeak', { gain: 0.35 });
  // ═════ 11 · Instant fountain. ═════
  add({ id: 'F12', at: cut(11), note: 'GEYSER: water blasts sky-high out of the log, firefighter soaked and laughing, Jay drenched', draw(lt, d, t, blit) {
    base(); FIRE(t); A.auger(true, t * 0.2); const k = eo(clamp(lt / 0.35)); A.geyser(k, t, 3.0); A.water(0.6 * k, 1.0 * k);
    show(ff, FFP.x, FFP.z, { mood: 'laugh', armL: [150, 20], armR: [150, 20], blink: 0, look: [0, -0.4], bob: Math.sin(t * 12) * 4 });
    show(jay, -1.4, -4.4, { mood: 'shock', armL: [120, 90], armR: [120, 90], blink: 0, sweat: 1, look: [0.4, -0.6], v: 'wet' });
    shoot([ff, jay], V3(1.4, 0.8, -1.8), V3(1.25, 0.95, -2.1), V3(0.0, 2.0, -6.4), V3(0.0, 2.4, -6.4), eo(clamp(lt / d)), { ...LK.wide, fov: 58, focus: 4.3 });
    blit(); burst(800, 330, 'GUSH!', eob(clamp((lt - 0.05) / 0.2)), '#2F8FE8', 74, 0.06);
  } });
  cue(L(11) - 0.02, 'spray', { dur: 1.2, gain: 0.7 });
  // ═════ 12 · Bucket, bucket, bucket... ═════
  add({ id: 'F13', at: cut(12), note: 'bucket line: lady dips at the pit, top-hat guy and kid pass red buckets toward the house', draw(lt, d, t, blit) {
    base(); A.fire(1 - 0.5 * clamp(lt / d), t); A.geyser(0.25, t, 2.4); A.water(0.65, 1.0);
    const sw = (i) => Math.sin(t * 9 + i * 1.6);
    show(lady, 1.6, -6.4, { mood: 'happy', armL: [60 + sw(0) * 40, 40], armR: [60 + sw(0) * 40, 40], holdR: PROPS.bucket(0.2 + sw(0) * 0.3, false, 0, true), blink: 0, v: 'b' + Math.round(sw(0) * 4) });
    show(top, 2.1, -9.2, { mood: 'worried', armL: [70 + sw(1) * 40, 40], armR: [70 + sw(1) * 40, 40], holdR: PROPS.bucket(0.2, false, 0, true), blink: 0, sweat: 1, v: 'b' + Math.round(sw(1) * 4) });
    show(kid, 1.5, -11.8, { mood: 'happy', armL: [80 + sw(2) * 40, 40], armR: [80 + sw(2) * 40, 40], holdR: PROPS.bucket(0.1, false, 0, true), blink: 0, v: 'b' + Math.round(sw(2) * 4) });
    show(ff, 1.2, -14.4, { mood: 'proud', armR: [120, 30], armL: [120, 30], holdR: PROPS.bucket(1.6, true, t * 6), blink: 0 });
    shoot([lady, top, kid, ff], V3(3.6, 1.3, -4.6), V3(3.4, 1.5, -8.0), V3(1.4, 1.0, -9.0), V3(1.0, 1.6, -15.5), eio(clamp(lt / d)), { ...LK.wide, fov: 52, focus: 4 });
    blit();
  } });
  cue(L(12) + 0.05, 'plop', { gain: 0.5 }); cue(L(12) + 0.4, 'plop', { gain: 0.5 }); cue(L(12) + 0.75, 'plop', { gain: 0.5 });
  // ═════ 13 · fire's out. ═════
  add({ id: 'F14', at: cut(13), note: 'house smoking but saved, townsfolk cheer', draw(lt, d, t, blit) {
    base(); A.fire(0, t, 0.9); A.water(0.65, 1.0); A.geyser(0.2, t, 2.0);
    show(top, -1.2, -14.2, { mood: 'laugh', armL: [160, 10], armR: [160, 10], blink: 0, bob: -Math.abs(Math.sin(t * 9)) * 30 });
    show(kid, 0.4, -14.0, { mood: 'laugh', armL: [160, 10], armR: [160, 10], blink: 0, bob: -Math.abs(Math.sin(t * 10 + 1)) * 30 });
    show(lady, 2.0, -14.5, { mood: 'happy', armL: [150, 30], armR: [40, 40], blink: 0 });
    shoot([top, kid, lady], V3(0.7, 1.4, -10.8), V3(0.55, 1.5, -11.4), V3(0.4, 1.6, -15.5), null, eo(clamp(lt / d)), { ...LK.wide, fov: 54, focus: 4.5 });
    blit();
  } });
  cue(L(13) + 0.1, 'ding', { gain: 0.45 });
  // ═════ 14 · But now the city's water pipe ═════
  add({ id: 'F15', at: cut(14), note: 'the firefighter by the flooded pit, scratching his helmet, worried', draw(lt, d, t, blit) {
    base(); A.fire(0, t, 0.5); A.water(0.62, 1.0); A.geyser(0.16, t, 2.0);
    show(ff, -0.2, -4.6, { mood: 'worried', armR: [150, 150], armL: [20, 20], blink: blink(t), sweat: 1, look: [0, 0.7] });
    shoot([ff], V3(1.3, 1.6, -2.4), V3(1.05, 1.5, -2.85), V3(-0.1, 0.9, -5.2), null, eo(clamp(lt / d)), { ...LK.close, fov: 52, focus: 2.6 });
    blit();
  } });
  // ═════ 15 · has a hole in it. ═════
  add({ id: 'F16', at: cut(15), note: 'macro: water bubbling out of the drilled hole in the log', draw(lt, d, t, blit) {
    base(); A.fire(0, t, 0.5); A.water(0.12, 0); A.geyser(0.16 + 0.03 * Math.sin(t * 13), t, 1.6); A.gb.crown.visible = false; A.gb.col.visible = false; A.gb.hi.visible = false; A.gb.foam.scale.set(0.5, 0.25, 0.5); A.holeMark.visible = true;
    shoot([], V3(1.17, 0.1, -5.1), V3(1.02, 0.05, -5.3), V3(0.42, LOGY + 0.3, PZ), null, eo(clamp(lt / d)), { ...LK.macro, fov: 48, focus: 1.05 });
    blit(); pill('LEAK!', 300, 420, '#2F8FE8', '#FFFFFF', eob(clamp((lt - 0.15) / 0.2)), 70, -0.06);
  } });
  cue(L(15), 'bubbles', { dur: 1.0, gain: 0.35 });
  // ═════ 16 · So he hammers in a wooden plug. ═════
  add({ id: 'F17', at: cut(16), note: 'firefighter in the pit with a mallet raised and a wooden peg', draw(lt, d, t, blit) {
    base(); A.fire(0, t, 0.35); A.water(0.1, 0.5); A.geyser(0.12, t, 1.6);
    const up = 0.5 + 0.5 * Math.sin(t * 6);
    show(ff, 0.45, -6.75, { mood: 'smug', armR: [lerp(110, 165, up), 30], holdR: PROPS.mallet, armL: [60, 60], holdL: PROPS.peg, blink: blink(t), look: [0, 0.6], v: 'm' + Math.round(up * 6) }, PIT.floor + 0.35);
    ff.blob.visible = false;
    shoot([ff], V3(1.17, 0.9, -3.8), V3(1.02, 0.75, -4.2), V3(0.42, 0.2, -6.7), null, eo(clamp(lt / d)), { ...LK.close, fov: 50, focus: 2.4 });
    blit();
  } });
  // ═════ 17 · Bonk. ═════
  add({ id: 'F18', at: cut(17), note: 'macro: the plug driven into the hole, impact lines, leak stops', draw(lt, d, t, blit) {
    base(); A.fire(0, t, 0.3); A.water(0.1, 0); A.plugAt(true, lt < 0.08 ? 0.12 : 0);
    show(ff, 0.45, -6.75, { mood: 'laugh', armR: [lt < 0.12 ? 150 : 60, 30], holdR: PROPS.mallet, armL: [30, 30], blink: 0, look: [0, 0.6], v: lt < 0.12 ? 'up' : 'down' }, PIT.floor + 0.35); ff.blob.visible = false;
    shoot([ff], V3(1.45, 0.8, -4.5), V3(1.35, 0.72, -4.65), V3(0.5, -0.15, -6.3), null, eo(clamp(lt / d)), { ...LK.close, fov: 50, focus: 2.1 });
    blit(); const p = toScreen(HOLE.clone().add(V3(0, 0.12, 0))); impact(p[0], p[1], 1 - clamp(lt / 0.4)); burst(560, 360, 'BONK!', eob(clamp(lt / 0.15)), '#FFE14A', 96, -0.08, INK);
  } });
  cue(L(17), 'thud', { gain: 0.8 });
  // ═════ 18 · Next fire on this street? ═════
  add({ id: 'F19', at: cut(18), note: 'the SAME house on fire again; top-hat guy facepalms; NEXT WEEK pill', draw(lt, d, t, blit) {
    base(); FIRE(t); A.paved(); A.plugAt(true, 0); A.plug.position.y = -0.1;
    show(top, -0.3, -11.0, { mood: 'tired', armR: [140, 150], armL: [20, 10], blink: 0, look: [0.4, 0], v: 'facepalm' });
    shoot([top], V3(0.6, 1.5, -7.6), V3(0.2, 1.7, -8.3), V3(0.0, 2.6, -16.5), null, eo(clamp(lt / d)), { ...LK.wide, fov: 54, focus: 4.2 });
    blit(); pill('NEXT WEEK...', 540, 300, '#E8243C', '#FFFFFF', eob(clamp(lt / 0.2)), 66);
  } });
  cue(L(18) + 0.2, 'gasp', { gain: 0.4 });
  // ═════ 19 · Nobody drills. ═════
  add({ id: 'F20', at: cut(19), note: 'firefighter smugly tosses the auger over his shoulder', draw(lt, d, t, blit) {
    base(); FIRE(t); A.paved(); A.plugAt(true, 0); A.plug.position.y = -0.1;
    const k = eo(clamp(lt / 0.5));
    show(ff, -0.6, -5.4, { mood: 'smug', armR: [lerp(60, 170, k), 20], armL: [30, 50], blink: blink(t), look: [0.3, 0] });
    A.aug.visible = true; A.aug.position.set(-0.2 + k * 0.6, 0.4 + k * 1.4 - k * k * 0.6, -5.4 - k * 1.0); A.aug.rotation.set(0, 0, 0.5 + k * 3.2);
    shoot([ff], V3(0.6, 1.4, -2.9), V3(0.4, 1.45, -3.2), V3(-0.4, 1.3, -5.5), null, eo(clamp(lt / d)), { ...LK.close, fov: 50, focus: 2.6 });
    blit();
  } });
  // ═════ 20 · You just find the plug... ═════
  add({ id: 'F21', at: cut(20), note: 'firefighter crouched, brushing dirt off the plug top in the road, push in', draw(lt, d, t, blit) {
    base(); FIRE(t); A.paved(); A.plugAt(true, 0); A.plug.position.y = -0.1;
    show(ff, 0.45, -6.75, { mood: 'sly', legs: 'sit', armR: [40 + Math.sin(t * 14) * 15, 60], armL: [20, 20], blink: blink(t), look: [0, 0.8] });
    shoot([ff], V3(1.27, 0.7, -4.6), V3(1.07, 0.55, -5.0), V3(0.42, 0.1, -6.2), null, eo(clamp(lt / d)), { ...LK.close, fov: 48, focus: 1.4 });
    blit(); const p = toScreen(V3(0.42, 0.1, PZ)); pill('PLUG', p[0], p[1] - 220, '#D9A464', INK, eob(clamp((lt - 0.2) / 0.2)), 58);
  } });
  // ═════ 21 · and yank it. ═════
  add({ id: 'F22', at: cut(21), note: 'plug yanked, water geysers up through the road', draw(lt, d, t, blit) {
    base(); FIRE(t); A.paved(); const k = eo(clamp(lt / 0.25));
    A.plugAt(true, 0.1 + k * 1.3); A.plug.position.x = 0.42 + k * 0.4; A.geyser(k, t, 3.6); A.water(0, 0.6 * k);
    show(ff, 1.05, -6.4, { mood: 'laugh', armR: [lerp(60, 160, k), 10], armL: [120, 40], blink: 0, legs: k > 0.5 ? 'jump' : 'stand', lean: -8 * k });
    shoot([ff], V3(1.6, 0.6, -3.4), V3(1.5, 0.7, -3.6), V3(0.3, 1.4, -6.2), V3(0.3, 1.9, -6.2), eo(clamp(lt / d)), { ...LK.wide, fov: 56, focus: 3.2 });
    blit();
  } });
  cue(L(21), 'pop', { gain: 0.7 }); cue(L(21) + 0.08, 'spray', { dur: 1.0, gain: 0.6 });
  // ═════ 22 · The fire... plug. ═════
  add({ id: 'F23', at: cut(22), note: 'hero low angle: firefighter holds the plug high, FIRE PLUG title', draw(lt, d, t, blit) {
    base(); A.fire(0.6, t); A.paved(); A.geyser(0.75, t, 3.2); A.water(0, 0.7);
    show(ff, -0.4, -5.2, { mood: 'proud', armR: [165, 10], holdR: PROPS.peg, armL: [20, 30], blink: 0, look: [0, -0.3] });
    shoot([ff], V3(0.15, 0.4, -3.2), V3(0.05, 0.45, -3.4), V3(-0.35, 1.7, -5.3), null, eo(clamp(lt / d)), { ...LK.close, fov: 54, focus: 2.1 });
    const pk = Wd('plug', 22) - L(22);
    blit(); pill('FIRE', 540, 250, '#E8243C', '#FFFFFF', eob(clamp(lt / 0.2)), 92, -0.05); pill('PLUG', 540, 410, '#D9A464', INK, eob(clamp((lt - pk) / 0.2)), 92, 0.04);
  } });
  cue(Wd('plug', 22), 'ding', { gain: 0.6 });
  // ═════ 23 · Later the plug grew a post, ═════
  add({ id: 'F24', at: cut(23), note: 'the plug grows out of the road into a red hydrant, orbit', draw(lt, d, t, blit) {
    base(); A.paved(); const k = Math.max(0.15, eob(clamp(lt / 0.55)));
    A.hydrant(true, k);
    shoot([], V3(1.87, 0.8, -3.7), V3(0.87, 0.7, -4.4), V3(0.42, 0.45, PZ), null, eio(clamp(lt / d)), { ...LK.close, fov: 50, focus: 2.0 });
    blit();
  } });
  cue(L(23) + 0.2, 'sparkle', { gain: 0.45 });
  // ═════ 24 · so you could find it fast. ═════
  add({ id: 'F25', at: cut(24), note: 'high wide down the street: red hydrants every block, firefighter running to the nearest one', draw(lt, d, t, blit) {
    base(); A.paved(); A.hydrant(true, 1); A.streetHydrants(true); A.fire(0.5, t);
    show(ff, -1.6 + lt * 1.4, -9.5 + lt * 2.4, { mood: 'happy', legs: 'run', phase: t * 14, armL: [60, 60], armR: [60, 60], blink: 0 });
    shoot([ff], V3(2.0, 2.8, -2.2), V3(1.5, 2.3, -3.4), V3(0, 0.4, -9), V3(0.2, 0.5, -7.5), eio(clamp(lt / d)), { ...LK.wide, fov: 56, focus: 8 });
    blit(); [V3(0.42, 1.3, PZ), V3(-4.4, 1.4, -14), V3(4.4, 1.4, -26)].forEach((v, i) => { const p = toScreen(v); if (p[1] > 80 && p[1] < 1200) { ctx.save(); ctx.fillStyle = '#FFE14A'; ctx.strokeStyle = INK; ctx.lineWidth = 6; const s = eob(clamp((lt - i * 0.15) / 0.2)) * (1 - i * 0.2); if (s > 0.01) { ctx.translate(p[0], p[1] - 40 * s); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-26, -44); ctx.lineTo(26, -44); ctx.closePath(); ctx.fill(); ctx.stroke(); } ctx.restore(); } });
  } });
  // ═════ 25 · Yep. That red thing on your corner. ═════
  add({ id: 'F26', at: cut(25), note: 'TODAY: modern corner, Jay points at the red hydrant, camera glides in', draw(lt, d, t, blit) {
    baseB();
    show(jayB, 3.8, -6.6, { mood: 'happy', armR: [95, 10], armL: [20, 20], holdL: PROPS.phone(''), blink: blink(t), look: [0.6, 0.3] }, 0.16);
    shoot(NEW, V3(2.4, 1.2, -2.6), V3(2.8, 1.05, -3.3), V3(4.3, 0.8, -6.3), null, eo(clamp(lt / d)), { ...LK.close, fov: 50, focus: 3.2 });
    blit(); pill('TODAY', 540, 260, '#2F8FE8', '#FFFFFF', eob(clamp(lt / 0.2)), 70);
  } });
  cue(L(25) + 0.1, 'pop', { gain: 0.4 });
  // ═════ 26 · Firefighters still call it a plug. ═════
  add({ id: 'F27', at: cut(26), note: 'modern firefighter leans on the hydrant, thumbs up; "PLUG" pill', draw(lt, d, t, blit) {
    baseB();
    show(ff2, 5.2, -6.2, { mood: 'smug', armL: [70, 80], armR: [140, 20], blink: blink(t), look: [0, 0], talk: talk(t, lt > 0.2 && lt < d - 0.3), lean: -6 }, 0.16);
    shoot(NEW, V3(3.4, 1.3, -3.6), V3(3.6, 1.35, -4.0), V3(4.9, 1.0, -6.2), null, eo(clamp(lt / d)), { ...LK.close, fov: 48, focus: 2.6 });
    blit(); pill('"PLUG"', 380, 330, '#FFE14A', INK, eob(clamp((lt - 0.4) / 0.2)), 80, -0.06);
  } });
  // ═════ 27 · So be honest... ═════
  add({ id: 'F28', at: cut(27), note: 'Jay close, sly eyebrow, to camera', draw(lt, d, t, blit) {
    baseB();
    show(jayB, 4.0, -5.0, { mood: 'sly', armL: [20, 10], armR: [80, 110], blink: 0, look: [0, 0], talk: talk(t), v: 'honest' }, 0.16);
    shoot(NEW, V3(3.6, 1.45, -3.2), V3(3.65, 1.45, -3.45), V3(4.0, 1.42, -5.0), null, eo(clamp(lt / d)), { ...LK.close, fov: 46, focus: 1.6 });
    blit();
  } });
  // ═════ 28 · hydrant, or fire plug? ═════
  add({ id: 'F29', at: cut(28), note: 'Jay shrugs beside the hydrant: HYDRANT vs FIRE PLUG vote pills', draw(lt, d, t, blit) {
    baseB();
    show(jayB, 3.9, -6.6, { mood: 'happy', armL: [100, 100], armR: [100, 100], blink: blink(t), look: [0, 0], v: 'shrug' }, 0.16);
    shoot(NEW, V3(3.0, 1.25, -3.6), V3(3.2, 1.25, -3.9), V3(4.3, 0.95, -6.4), null, eo(clamp(lt / d)), { ...LK.close, fov: 52, focus: 2.8 });
    blit(); pill('HYDRANT?', 300, 300, '#2F8FE8', '#FFFFFF', eob(clamp(lt / 0.2)), 62, -0.06); pill('FIRE PLUG?', 760, 460, '#E8243C', '#FFFFFF', eob(clamp((lt - 0.5) / 0.2)), 62, 0.05);
  } });
  cue(L(28) + 0.5, 'ding', { gain: 0.5 });
  return { shots: S, cues: CUES };
}
