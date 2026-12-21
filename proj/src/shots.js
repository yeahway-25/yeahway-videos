// THE REAL REASON YOU PUSH A SHOPPING CART - shot list. Sets: GROCERY 1937 (G), STREET (S), MODERN market (N). Host: JAY (coral tee).
import * as THREE from 'three';
import { ctx, clamp, lerp, eo, eio, eob, rnd } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import { Toon, PROPS, INK } from './core/toon.js';
import { market, street, V3 } from './cartset.js';

const mix = (a, b, k) => a.clone().lerp(b, k);
const talk = (t, on = 1) => (on ? 0.25 + 0.75 * Math.abs(Math.sin(t * 13)) * (0.6 + 0.4 * Math.sin(t * 5.3)) : 0);
const blink = (t, off = 0) => (((t + off) % 3.3) < 0.12 ? 1 : 0);
const at = (g, x, y, r, f) => { g.save(); g.translate(x, y); g.rotate(r); g.strokeStyle = INK; g.lineWidth = 6; g.lineJoin = 'round'; f(); g.restore(); };
const goods = (g, cx, cy, n = 6, s = 1) => { const C = ['#E8243C', '#2466D8', '#FFD23E', '#2FA34E', '#FF8A1C', '#8C4FC9']; for (let i = 0; i < n; i++) { const x = cx + (i % 3 - 1) * 44 * s, y = cy - Math.floor(i / 3) * 40 * s; g.fillStyle = C[i % 6]; g.beginPath(); if (i % 2) g.roundRect(x - 20 * s, y - 52 * s, 40 * s, 56 * s, 5); else g.roundRect(x - 18 * s, y - 40 * s, 36 * s, 44 * s, 12); g.fill(); g.stroke(); } };
Object.assign(PROPS, {
  /** heavy wicker hand basket piled with groceries (n = how full) */
  hbasket: (n = 6) => (g, x, y) => at(g, x, y + 30, 0, () => { g.lineWidth = 7; g.strokeStyle = INK; g.beginPath(); g.arc(0, -10, 80, Math.PI * 1.05, Math.PI * 1.95); g.stroke(); goods(g, 0, 40, n, 1); g.fillStyle = '#D9A04A'; g.beginPath(); g.moveTo(-100, 20); g.lineTo(100, 20); g.lineTo(82, 120); g.lineTo(-82, 120); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = '#A8702A'; g.lineWidth = 5; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-94 + i * 4, 44 + i * 22); g.lineTo(94 - i * 4, 44 + i * 22); g.stroke(); } }),
  fan: (g, x, y) => at(g, x, y - 20, -0.2, () => { for (let i = 0; i < 5; i++) { g.save(); g.rotate((i - 2) * 0.22); g.fillStyle = i % 2 ? '#7CCB6A' : '#9BDC86'; g.beginPath(); g.roundRect(-34, -120, 68, 120, 6); g.fill(); g.stroke(); g.fillStyle = '#2E7A3A'; g.font = '900 40px Inter'; g.textAlign = 'center'; g.fillText('$', 0, -70); g.restore(); } }),
  can: (g, x, y) => at(g, x, y - 30, 0, () => { g.fillStyle = '#E8243C'; g.beginPath(); g.roundRect(-34, -50, 68, 96, 10); g.fill(); g.stroke(); g.fillStyle = '#FFF4D8'; g.fillRect(-34, -22, 68, 36); g.strokeRect(-34, -22, 68, 36); g.fillStyle = '#E8243C'; g.font = '900 24px Inter'; g.textAlign = 'center'; g.fillText('SOUP', 0, 4); }),
  hammer: (g, x, y) => at(g, x, y, -0.5, () => { g.fillStyle = '#C98A4A'; g.beginPath(); g.roundRect(-9, -150, 18, 170, 6); g.fill(); g.stroke(); g.fillStyle = '#5A6270'; g.beginPath(); g.roundRect(-46, -180, 92, 40, 8); g.fill(); g.stroke(); }),
});

const LOOK = {
  jay: { body: '#FF5A5F', pattern: 'plain', hat: 'quiff', hatCol: '#3A2418', neck: 'none', extra: [] },
  grocer: { body: '#2E9E4F', pattern: 'apron', patCol: '#FFFFFF', hat: 'visor', hatCol: '#E8243C', neck: 'bowtie', neckCol: '#E8243C', extra: ['mustache', 'glasses'] },
  guy: { body: '#8C4FC9', pattern: 'vest', patCol: '#4A2A7A', hat: 'bowler', hatCol: '#3B3346', neck: 'tie', neckCol: '#FFD23E', extra: ['mustache'] },
  mom: { body: '#FF8A1C', pattern: 'check', patCol: '#FFD9A8', hat: 'flower', hatCol: '#E8243C', neck: 'collar', extra: ['blush'] },
  kid: { body: '#19B5C9', pattern: 'stripes', patCol: '#FFFFFF', hat: 'cap', hatCol: '#E8243C', extra: ['freckles'], kid: true },
  model: { body: '#E8243C', pattern: 'plain', hat: 'bow', hatCol: '#FFE14A', neck: 'collar', neckCol: '#FFFFFF', extra: ['blush'] },
  hunk: { body: '#2466D8', pattern: 'vest', patCol: '#16326E', hat: 'boater', hatCol: '#F2E6CF', band: '#E8243C', neck: 'bowtie', neckCol: '#FFE14A', extra: [] },
  g2: { body: '#FFD23E', pattern: 'apron', patCol: '#FFFFFF', hat: 'cap', hatCol: '#2466D8', neck: 'tie', neckCol: '#2466D8', extra: ['mustache'] },
  g3: { body: '#8C4FC9', pattern: 'apron', patCol: '#FFFFFF', hat: 'bowler', hatCol: '#2A2638', neck: 'bowtie', neckCol: '#FFE14A', extra: ['glasses'] },
};

export function buildShots(E) {
  const S = [], CUES = [];
  let pending = null, scene = null, expo = 1.0;
  const add = (o) => { const dr = o.draw; o.draw = (lt, d, t, blit) => { pending = null; dr(lt, d, t, () => { flush(); blit(); }); flush(); }; S.push(o); return o; };
  const cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const W = (w, l) => Wd(w, l) - 0.05;
  const cam = camera(50);
  const G = market(E, false), N = market(E, true), ST = street(E);
  const shoot = (people, from, to, a1, a2, k, look = {}) => {
    const f = look.fov || 50; if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); }
    cam.position.copy(mix(from, to, k)); const tgt = a2 ? mix(a1, a2, k) : a1; cam.up.set(0, 1, 0); cam.lookAt(tgt); if (look.roll) cam.rotateZ(look.roll);
    people.forEach((p) => p.face(cam));
    pending = { exposure: expo, sat: 1.22, warm: 0.03, bloom: 0.08, aperture: 0.0007, maxblur: 0.005, ...look, focus: look.focus ?? cam.position.distanceTo(tgt) };
  };
  const flush = () => { if (pending) { E.render(scene, cam, pending); pending = null; } };
  const P = (k) => new Toon({ ...LOOK[k], extra: [...(LOOK[k].extra || [])] }, { height: k === 'kid' ? 1.25 : k === 'mom' || k === 'model' ? 1.68 : 1.8 });
  const mk = (sc, ks) => { const o = {}; ks.forEach((k) => { o[k] = P(k); sc.add(o[k].group); }); return o; };
  const g = mk(G.scene, ['jay', 'grocer', 'guy', 'mom', 'kid', 'model', 'hunk', 'g2', 'g3']);
  const s = mk(ST.scene, ['jay', 'grocer', 'guy', 'mom', 'kid', 'model', 'hunk']);
  const n = mk(N.scene, ['jay', 'guy', 'mom', 'kid', 'model']);
  const start = (X, ps, ex) => { scene = X.scene; expo = ex; X.reset(); Object.values(ps).forEach((p) => { p.group.visible = false; p.mesh.rotation.z = 0; p.blob.visible = true; }); };
  const inG = () => start(G, g, 0.92), inS = () => start(ST, s, 1.02), inN = () => start(N, n, 0.9);
  const show = (p, x, y, z, st) => { p.group.visible = true; p.at(x, y, z); p.set(st); return p; };
  const vis = (o) => Object.values(o).filter((p) => p.group.visible);
  const place = (c, x, z, ry = 0, dist = 0) => { c.visible = true; c.position.set(x, 0, z); c.rotation.y = ry; if (c.roll) c.roll(dist); return c; };
  // pusher stands behind the cart handle (cart front faces +z, person at z - 0.78)
  const PUSH = (t, ov = {}) => ({ armL: [42, 18], armR: [42, 18], legs: 'walk', phase: t * 9, blink: blink(t), ...ov });

  // ── 2D overlays ──
  const pill = (text, x, y, bg = '#FFE14A', fg = INK, sc = 1, size = 64, rot = 0) => { if (sc <= 0.01) return; ctx.save(); ctx.font = `900 ${size}px Inter`; const wd = ctx.measureText(text).width + size * 1.1; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(-wd / 2 + 6, -size * 0.72, wd, size * 1.5, size * 0.75); ctx.fill(); ctx.fillStyle = bg; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(-wd / 2, -size * 0.8, wd, size * 1.5, size * 0.75); ctx.fill(); ctx.stroke();
    ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, -size * 0.05); ctx.restore(); };
  const burst = (x, y, text, sc, col = '#FFE14A', size = 92, rot = -0.08, fg = '#FFFFFF') => { if (sc <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.beginPath();
    for (let j = 0; j < 24; j++) { const an = j / 24 * Math.PI * 2, r = j % 2 ? 150 : 205; ctx.lineTo(Math.cos(an) * r * 1.25, Math.sin(an) * r * 0.8); } ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.font = `900 ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; if (fg !== INK) { ctx.lineWidth = 14; ctx.strokeStyle = INK; ctx.strokeText(text, 0, 4); } ctx.fillStyle = fg; ctx.fillText(text, 0, 4); ctx.restore(); };
  const sparkles = (lt, pts, s0 = 1) => pts.forEach(([x, y], i) => { const k = Math.max(0, Math.sin(lt * 5 + i * 1.3)) * s0; if (k < 0.05) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); for (let j = 0; j < 8; j++) { const an = j * Math.PI / 4, r = j % 2 ? 14 : 58; ctx.lineTo(Math.cos(an) * r, Math.sin(an) * r); } ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); });
  const bills = (t, k = 1, x0 = 540, y0 = 700, sp = 1) => { if (k <= 0) return; for (let i = 0; i < 9; i++) { const q = (t * 0.45 * sp + i / 9) % 1, x = x0 + (i % 2 ? 1 : -1) * (300 + rnd(i) * 170) + Math.sin(t * 2 + i) * 40, y = y0 - 600 + q * 1000; ctx.save(); ctx.globalAlpha = k * clamp((1 - q) * 4); ctx.translate(x, y); ctx.rotate(Math.sin(t * 3 + i * 2) * 0.8); ctx.scale(1, 0.55 + 0.45 * Math.abs(Math.sin(t * 4 + i))); ctx.fillStyle = '#8BD67A'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(-62, -32, 124, 64, 6); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#2E7A3A'; ctx.font = '900 44px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('$', 0, 2); ctx.restore(); } };
  const qmark = (x, y, sc) => { if (sc <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.font = '900 150px Inter'; ctx.textAlign = 'center'; ctx.lineWidth = 16; ctx.strokeStyle = INK; ctx.strokeText('?', 0, 0); ctx.fillStyle = '#FFE14A'; ctx.fillText('?', 0, 0); ctx.restore(); };
  const pop = (lt, dd = 0) => eob(clamp((lt - dd) / 0.18));
  const K = (lt, dd) => eo(clamp(lt / dd)), KI = (lt, dd) => eio(clamp(lt / dd));
  const TAG = (sc) => { pill('PAID TO PUSH', 540, 170, '#FFFFFF', INK, sc, 70, -0.03); pill('AN EMPTY CART?!', 540, 300, '#FFE14A', INK, sc, 90, -0.03); };
  const LAUGH = (t, o = 0, ov = {}) => ({ mood: 'laugh', armL: [20, 20], armR: [120 + Math.sin(t * 14 + o) * 10, 30], bob: Math.sin(t * 22 + o) * 7, lean: Math.sin(t * 11 + o) * 6, blink: 0, ...ov });

  // ═════ 0 · This guy is getting PAID... ═════
  add({ id: 'F00', at: 0, note: 'FRAME 0: Jay grins pushing an EMPTY red cart; sweating shopper hauls a huge basket beside him; grocer fans cash at Jay; bills', draw(lt, d, t, blit) {
    inG(); const z = -0.6 + t * 0.5; place(G.hero, 0.1, z + 0.78, 0, t * 0.5); G.hero.fill(false);
    show(g.jay, 0.1, 0, z, PUSH(t, { mood: 'laugh', armL: [150 + Math.sin(t * 9) * 10, 20], armR: [42, 18], look: [0, 0] }));
    show(g.grocer, 0.8, 0, z - 0.3, { mood: 'sly', armR: [100, 30], holdR: PROPS.fan, armL: [20, 20], legs: 'walk', phase: t * 9 + 1, blink: 0, look: [-0.8, 0], v: 'f' });
    show(g.guy, -0.85, 0, z - 0.15, { mood: 'worried', sweat: 1, holdL: PROPS.hbasket(6), armL: [6, 4], armR: [20, 120], lean: 16 + Math.sin(t * 7) * 3, legs: 'walk', phase: t * 5, blink: 0, look: [0.7, -0.2], v: 'b' });
    show(g.mom, -0.2, 0, -3.0, { mood: 'shock', holdL: PROPS.hbasket(5), armL: [8, 4], armR: [30, 110], blink: 0, look: [0.3, 0], v: 'b' });
    shoot(vis(g), V3(0.1, 1.4, z + 3.75), V3(0.05, 1.42, z + 3.5), V3(0.0, 1.12, z), null, K(lt, d), { fov: 52, roll: 0.03 }); blit(); bills(t, 1, 540, 760); TAG(1);
  } });
  cue(0.02, 'squeak', { gain: 0.55 }); cue(0.5, 'squeak', { gain: 0.45 });
  add({ id: 'F01', at: 0.74, note: 'close: grocer slaps a fan of cash into Jay\'s hand; Jay shock-grin', draw(lt, d, t, blit) {
    inG(); const z = 0.0; place(G.hero, 0, z + 0.78, 0, t * 0.5); G.hero.fill(false);
    show(g.jay, 0, 0, z, { mood: lt < 0.25 ? 'shock' : 'laugh', armR: [92, 40], holdR: PROPS.fan, armL: [42, 18], blink: 0, look: [0.5, -0.2], v: 'cash' });
    show(g.grocer, 0.7, 0, z - 0.3, { mood: 'smug', armL: [70, 40], armR: [20, 20], blink: 0, look: [-0.8, 0] });
    shoot(vis(g), V3(-0.25, 1.55, z + 2.0), V3(-0.15, 1.55, z + 1.7), V3(0.2, 1.45, z), null, K(lt, d), { fov: 50 }); blit(); TAG(1 - clamp((lt - 0.45) / 0.2)); bills(t, 0.8, 540, 600, 1.3);
  } });
  cue(0.8, 'ding', { gain: 0.5 });
  // ═════ 1 · to push a shopping cart. ═════
  add({ id: 'F02', at: cut(1), note: 'high 3/4: Jay pushes the EMPTY cart in circles in the aisle, shoppers with heavy baskets stare', draw(lt, d, t, blit) {
    inG(); const an = 0.6 + lt * 2.6, cx = 0, cz = -1.0, R = 0.75, dir = V3(Math.cos(an), 0, -Math.sin(an)), px = cx + Math.sin(an) * R, pz = cz + Math.cos(an) * R;
    place(G.hero, px + dir.x * 0.78, pz + dir.z * 0.78, Math.atan2(dir.x, dir.z), lt * 2); G.hero.fill(false);
    show(g.jay, px, 0, pz, PUSH(t, { mood: 'laugh', armL: [150 + Math.sin(t * 9) * 10, 20], armR: [42, 18] }));
    show(g.guy, -1.0, 0, 0.6, { mood: 'shock', sweat: 1, holdL: PROPS.hbasket(6), armL: [6, 4], armR: [20, 20], lean: 12, blink: 0, look: [0.8, -0.4], v: 'b' }); show(g.mom, 0.95, 0, -2.4, { mood: 'shock', holdR: PROPS.hbasket(5), armR: [8, 4], armL: [20, 120], blink: 0, look: [-0.7, 0], v: 'b' });
    shoot(vis(g), V3(0.5, 2.7, 2.7), V3(0.35, 2.55, 2.45), V3(0, 0.7, -0.95), null, KI(lt, d), { fov: 58 }); blit(); pill('EMPTY!', 540, 280, '#E8243C', '#FFFFFF', pop(lt, 0.4), 90, -0.05);
  } });
  cue(L(1) + 0.1, 'squeak', { gain: 0.6 });
  // ═════ 2 · But why? ═════
  add({ id: 'F03', at: cut(2), note: 'shoppers staring, jaws dropped, ? marks', draw(lt, d, t, blit) {
    inG(); show(g.guy, -0.42, 0, -1.4, { mood: 'shock', holdL: PROPS.hbasket(5), armL: [10, 10], armR: [30, 90], blink: 0, look: [0.3, 0], v: 'b' }); show(g.mom, 0.45, 0, -1.6, { mood: 'shock', holdR: PROPS.hbasket(4), armR: [10, 10], armL: [20, 120], blink: 0, look: [-0.3, 0], v: 'b' });
    shoot(vis(g), V3(0.0, 1.5, 1.4), V3(0.05, 1.52, 1.0), V3(0, 1.45, -1.5), null, K(lt, d), { fov: 50 }); blit(); qmark(260, 330, pop(lt, 0.05)); qmark(820, 300, pop(lt, 0.2));
  } });
  cue(L(2), 'boing', { gain: 0.35 });
  // ═════ 3 · Back in thirty-seven, a grocer notices a problem. ═════
  add({ id: 'F04', at: cut(3), note: 'crane down the 1937 FOOD MARKET aisle; 1937 pill', draw(lt, d, t, blit) {
    inG(); show(g.grocer, 0, 0, -5.9, { mood: 'happy', armL: [20, 20], armR: [120 + Math.sin(t * 10) * 15, 20], blink: blink(t) }); show(g.guy, -0.5, 0, -3.0, { mood: 'neutral', holdL: PROPS.hbasket(3), armL: [10, 10], legs: 'walk', phase: t * 8, blink: blink(t), v: 'b' }); show(g.mom, 0.55, 0, -2.2, { mood: 'happy', holdR: PROPS.hbasket(2), armR: [10, 10], blink: blink(t, 1), v: 'b2' });
    shoot(vis(g), V3(0.4, 3.0, 2.6), V3(0.1, 1.8, 1.8), V3(0, 1.0, -4.5), V3(0, 1.2, -4.5), KI(lt, d), { fov: 54 }); blit(); pill('1937', 540, 230, '#E8243C', '#FFFFFF', pop(lt), 110);
  } });
  add({ id: 'F05', at: W('this', 3), note: 'grocer behind his counter, squints, suspicious', draw(lt, d, t, blit) {
    inG(); show(g.grocer, -0.3, 0, -5.95, { mood: lt < 0.6 ? 'neutral' : 'worried', armL: [40, 100], armR: [20, 20], look: [-0.9, 0.1], blink: blink(t) });
    shoot([g.grocer], V3(0.05, 1.55, -4.0), V3(-0.12, 1.55, -4.35), V3(-0.3, 1.45, -6), null, K(lt, d), { fov: 48 }); blit(); if (lt > 0.6) qmark(820, 360, pop(lt, 0.6));
  } });
  // ═════ 4 · The second a basket gets heavy... ═════
  add({ id: 'F06', at: cut(4), note: 'mom piles cans into her hand basket, it sags, she leans + sweats', draw(lt, d, t, blit) {
    inG(); const k = clamp(lt / d), nn = 2 + Math.floor(k * 5); show(g.mom, -0.55, 0, -2.4, { mood: k < 0.45 ? 'happy' : 'worried', holdR: PROPS.hbasket(nn), armR: [8, 4], armL: [60 + Math.sin(t * 10) * 15, 80], lean: 4 + k * 14, sweat: k > 0.5 ? 1 : 0, blink: 0, look: [0.6, 0.6], v: 'h' + nn });
    shoot([g.mom], V3(-1.05, 1.2, -0.6), V3(-0.85, 1.15, -0.9), V3(-0.4, 0.95, -2.4), null, KI(lt, d), { fov: 52 }); blit();
  } });
  [0.3, 0.75, 1.2].forEach((q) => cue(L(4) + q, 'clunk', { gain: 0.35 }));
  // ═════ 5 · people stop shopping. ═════
  add({ id: 'F07', at: cut(5), note: 'guy thunks his full basket on the floor, walks out; grocer in background facepalm', draw(lt, d, t, blit) {
    inG(); const k = clamp((lt - 0.25) / 0.6); G.hb[0].visible = true; G.hb[0].position.set(0.1, 0, -0.6); G.hb[0].rotation.y = 0.3;
    show(g.guy, 0.15 + k * 1.3, 0, -1.0, { mood: 'angry', armL: [10, 10], armR: [10, 10], legs: k > 0 ? 'walk' : 'stand', phase: t * 10, flip: true, blink: 0 });
    show(g.grocer, -0.7, 0, -3.4, { mood: 'sad', armL: [140, 140], armR: [20, 20], blink: 0, tears: lt > 0.5 ? 1 : 0 });
    shoot(vis(g), V3(0.1, 1.2, 2.3), V3(0.25, 1.25, 2.0), V3(0.3, 1.0, -1.2), null, K(lt, d), { fov: 54 }); blit(); burst(780, 330, 'NOPE.', pop(lt, 0.1), '#E8243C', 96, 0.06);
  } });
  cue(L(5) + 0.06, 'thud', { gain: 0.7 });
  // ═════ 6 · So he builds... THIS. ═════
  add({ id: 'F08', at: cut(6), note: 'grocer yanks a sheet off: the red chair-cart, golden rays', draw(lt, d, t, blit) {
    inG(); const rv = W('this', 6) - L(6) + 0.04, k = clamp((lt - rv) / 0.25); place(G.hero, 0, -1.4, 0.3); G.sheet.visible = k < 1; G.sheet.position.set(0, 0.06 + k * 1.4, -1.4 - k * 0.4); G.sheet.rotation.set(-k * 0.6, 0, k * 0.8);
    if (lt > rv) { G.rays.visible = true; G.rays.position.set(0, 1.0, -2.6); G.rays.rotation.z = t * 0.5; }
    show(g.grocer, 0.75, 0, -1.9, { mood: lt > rv ? 'proud' : 'sly', armL: lt > rv ? [150, 10] : [60, 60], armR: lt > rv ? [150, 10] : [20, 20], blink: 0, look: [-0.6, 0.3] });
    shoot(vis(g), V3(-0.2, 1.3, 1.6), V3(-0.05, 1.15, 0.5), V3(0.15, 0.85, -1.5), null, K(lt, d), { fov: 50, bloom: 0.15 }); blit(); if (lt > rv) sparkles(lt, [[240, 600], [850, 700], [300, 1000], [800, 1100]], 1);
  } });
  cue(W('this', 6) + 0.05, 'sparkle', { dur: 0.9, gain: 0.7 });
  // ═════ 7 · Two folding chairs. ═════
  add({ id: 'F09', at: cut(7), note: 'two red folding chairs flip open with a bounce, back to back', draw(lt, d, t, blit) {
    inG(); G.chairs.forEach((c, i) => { const k = eob(clamp((lt - i * 0.2) / 0.3)); c.visible = true; c.position.set(i ? 0.32 : -0.32, 0, -1.2); c.rotation.y = i ? -Math.PI / 2 : Math.PI / 2; c.scale.set(1, Math.max(0.05, k), 1); });
    show(g.grocer, 0, 0, -2.3, { mood: 'happy', armL: [120, 20], armR: [120, 20], blink: 0 });
    shoot(vis(g), V3(0.6, 1.1, 1.0), V3(0.4, 1.05, 0.7), V3(0, 0.6, -1.4), null, K(lt, d), { fov: 50 }); blit();
  } });
  cue(L(7) + 0.05, 'clunk', { gain: 0.6 }); cue(L(7) + 0.25, 'clunk', { gain: 0.6 });
  // ═════ 8 · Some wheels. ═════
  add({ id: 'F10', at: cut(8), note: 'macro low: wheels pop on, grocer hammering', draw(lt, d, t, blit) {
    inG(); const c = place(G.hero, 0, -1.2, 0.5, lt * 3); c.parts(1, eob(clamp(lt / 0.3)), 0);
    show(g.grocer, 0.55, 0, -1.6, { mood: 'happy', armR: [100 + Math.sin(t * 24) * 30, 40], holdR: PROPS.hammer, armL: [20, 20], legs: 'sit', blink: 0, look: [-0.7, 0.6], v: 'hm' });
    shoot(vis(g), V3(-0.6, 0.35, 0.3), V3(-0.4, 0.33, 0.1), V3(0.05, 0.25, -1.2), null, K(lt, d), { fov: 52 }); blit();
  } });
  cue(L(8) + 0.04, 'pop', { gain: 0.7 }); cue(L(8) + 0.2, 'pop', { gain: 0.6 });
  // ═════ 9 · Two baskets. ═════
  add({ id: 'F11', at: cut(9), note: 'two wire baskets drop in from above, clank', draw(lt, d, t, blit) {
    inG(); const c = place(G.hero, 0, -1.2, 0.35); c.parts(1, 1, eo(clamp(lt / 0.35)));
    show(g.grocer, 0.7, 0, -1.9, { mood: 'happy', armL: [140, 20], armR: [30, 20], blink: 0, look: [-0.6, 0.4] });
    shoot(vis(g), V3(0.4, 1.7, 1.2), V3(0.3, 1.6, 0.9), V3(0, 0.8, -1.3), null, K(lt, d), { fov: 50 }); blit();
  } });
  cue(L(9) + 0.3, 'clunk', { gain: 0.7 });
  // ═════ 10 · Genius, right? ═════
  add({ id: 'F12', at: cut(10), note: 'grocer proud beside his cart, low hero angle, rays', draw(lt, d, t, blit) {
    inG(); place(G.hero, -0.35, -1.1, 0.25); G.rays.visible = true; G.rays.position.set(0, 1.4, -2.8); G.rays.rotation.z = t * 0.4;
    show(g.grocer, 0.45, 0, -1.5, { mood: 'proud', armL: [150, 10], armR: [70, 60], blink: blink(t), lean: -5 });
    shoot(vis(g), V3(0.3, 0.6, 1.4), V3(0.2, 0.65, 1.15), V3(0.1, 1.2, -1.4), null, K(lt, d), { fov: 54, bloom: 0.15 }); blit(); sparkles(lt, [[200, 500], [880, 560]], 1);
  } });
  // ═════ 11 · Nobody touches it. ═════
  add({ id: 'F13', at: cut(11), note: 'STREET: the cart parked alone outside the FOOD MARKET; shoppers walk past it with heavy baskets; grocer sad in the doorway', draw(lt, d, t, blit) {
    inS(); ST.board.visible = false; place(ST.fleet[0], 4.5, 3.4, -0.4).position.y = 0.18;
    show(s.guy, 2.5 + lt * 0.45, 0, 2.6, { mood: 'neutral', holdL: PROPS.hbasket(6), armL: [8, 4], lean: 8, legs: 'walk', phase: t * 7, blink: 0, look: [0.8, 0], v: 'b' });
    show(s.mom, 5.0 - lt * 0.4, 0.18, 2.4, { mood: 'neutral', holdR: PROPS.hbasket(5), armR: [8, 4], lean: -8, legs: 'walk', phase: t * 7 + 2, blink: 0, look: [-0.6, 0], v: 'b' });
    show(s.grocer, 5.5, 0.18, 4.6, { mood: 'sad', armL: [30, 30], armR: [20, 20], blink: 0, look: [-0.6, 0.3], tears: 1 });
    shoot(vis(s), V3(2.4, 1.5, 6.9), V3(2.7, 1.45, 6.5), V3(4.1, 0.9, 3.2), null, KI(lt, d), { fov: 54 }); blit();
  } });
  cue(L(11) + 0.15, 'chirp', { dur: 1.1, gain: 0.5 });
  // ═════ 12-13 · The guys? "I've got ARMS, thanks." ═════
  add({ id: 'F14', at: cut(12), note: 'macho guy with a huge basket, smug', draw(lt, d, t, blit) {
    inG(); show(g.guy, 0, 0, -1.2, { mood: 'smug', holdL: PROPS.hbasket(6), armL: [10, 10], armR: [30, 20], blink: 0, look: [0, 0], v: 'b' });
    shoot([g.guy], V3(0.6, 1.3, 1.5), V3(0.4, 1.35, 1.2), V3(0, 1.2, -1.2), null, K(lt, d), { fov: 50 }); blit();
  } });
  add({ id: 'F15', at: W('arms', 13), note: 'punch in: he flexes, basket hoisted overhead one-handed', draw(lt, d, t, blit) {
    inG(); const k = eob(clamp(lt / 0.25)); show(g.guy, 0, 0, -1.2, { mood: 'proud', holdR: PROPS.hbasket(6), armR: [lerp(30, 160, k), 10], armL: [120, 150], blink: 0, look: [0, 0], talk: talk(t, lt < 0.7), v: 'flex' });
    shoot([g.guy], V3(0.2, 1.4, 0.4), V3(0.15, 1.45, 0.2), V3(0, 1.55, -1.2), null, K(lt, d), { fov: 52, roll: 0.05 }); blit(); burst(800, 300, 'FLEX', pop(lt, 0.1), '#FFE14A', 92, 0.08, INK);
  } });
  cue(W('arms', 13) + 0.1, 'boing', { gain: 0.4 });
  // ═════ 14-15 · The moms? "I just got done pushing a stroller." ═════
  add({ id: 'F16', at: cut(14), note: 'mom with kid tugging her, basket on arm', draw(lt, d, t, blit) {
    inG(); show(g.mom, -0.2, 0, -1.3, { mood: 'tired', holdR: PROPS.hbasket(5), armR: [10, 10], armL: [30, 40], blink: blink(t), look: [0.4, 0.4], v: 'b' }); show(g.kid, 0.45, 0, -1.0, { mood: 'laugh', armL: [100 + Math.sin(t * 18) * 30, 20], armR: [150, 10], legs: 'jump', bob: -Math.abs(Math.sin(t * 9)) * 30, blink: 0 });
    shoot(vis(g), V3(-0.3, 1.2, 1.6), V3(-0.15, 1.25, 1.3), V3(0.1, 1.05, -1.2), null, K(lt, d), { fov: 50 }); blit();
  } });
  add({ id: 'F17', at: W('done', 15), note: 'mom deadpan close, eyes half shut, talking', draw(lt, d, t, blit) {
    inG(); show(g.mom, 0, 0, -1.3, { mood: 'tired', holdR: PROPS.hbasket(5), armR: [10, 10], armL: [70, 100], blink: 0, look: [0, 0], talk: talk(t, lt < d - 0.3), v: 'b' });
    shoot([g.mom], V3(0.15, 1.45, 0.3), V3(0.1, 1.45, 0.15), V3(0, 1.38, -1.3), null, K(lt, d), { fov: 50 }); blit(); burst(760, 300, 'NO.', pop(lt, d - 0.45), '#E8243C', 110, 0.06);
  } });
  // ═════ 16 · So he tries the sneakiest move ever... ═════
  add({ id: 'F18', at: cut(16), note: 'STREET: grocer hammers up an ACTORS WANTED board outside the FOOD MARKET, sly look back', draw(lt, d, t, blit) {
    inS(); show(s.grocer, 4.5, 0.18, 1.75, { mood: 'sly', armR: [100 + Math.sin(t * 22) * 30, 40], holdR: PROPS.hammer, armL: [20, 20], blink: 0, look: [-0.7, 0], v: 'hm' });
    shoot([s.grocer], V3(1.9, 1.5, 4.9), V3(2.4, 1.55, 4.3), V3(4.0, 1.3, 1.4), null, KI(lt, d), { fov: 52 }); blit();
  } });
  [0.2, 0.5, 0.8].forEach((q) => cue(L(16) + q, 'tock', { gain: 0.7 }));
  // ═════ 17 · He hires actors. ═════
  add({ id: 'F19', at: cut(17), note: 'line of fancy actors posing by the board; grocer hands out cash; ACTORS!', draw(lt, d, t, blit) {
    inS(); const k = eo(clamp(lt / 0.4));
    show(s.model, 1.4, 0, 1.8, { mood: 'happy', armL: [150, 30], armR: [40, 120], blink: 0, lean: -6 }); show(s.hunk, 2.25, 0, 2.0, { mood: 'smug', armL: [30, 100], armR: [120, 60], blink: 0 }); show(s.jay, 3.05, 0, 2.2, { mood: 'laugh', armL: [150, 10], armR: [150, 10], blink: 0, bob: Math.sin(t * 14) * 6 });
    show(s.grocer, 3.95, 0.18, 1.4, { mood: 'sly', armL: [80, 30], holdL: PROPS.fan, armR: [20, 20], blink: 0, look: [-0.8, 0], v: 'f' });
    shoot(vis(s), V3(lerp(1.7, 2.1, k), 1.45, 4.9), V3(2.3, 1.45, 4.5), V3(2.7, 1.2, 1.8), null, KI(lt, d), { fov: 52 }); blit(); burst(540, 300, 'ACTORS!', pop(lt, Wd('actors', 17) - L(17) + 0.04), '#FFE14A', 96, -0.06, INK);
  } });
  cue(Wd('actors', 17), 'ding', { gain: 0.7 });
  // ═════ 18 · Models. Handsome guys. ═════
  add({ id: 'F20', at: cut(18), note: 'model close: glamour pose, sparkles', draw(lt, d, t, blit) {
    inS(); show(s.model, 1.4, 0, 1.8, { mood: 'happy', armL: [150, 30], armR: [40, 120], blink: lt > 0.4 && lt < 0.55 ? 1 : 0, lean: -6 - lt * 4 });
    shoot([s.model], V3(1.0, 1.5, 3.4), V3(1.15, 1.48, 3.1), V3(1.4, 1.35, 1.8), null, K(lt, d), { fov: 48 }); blit(); sparkles(lt, [[250, 420], [820, 520], [760, 900]], 1);
  } });
  cue(L(18) + 0.1, 'sparkle', { dur: 0.6, gain: 0.5 });
  add({ id: 'F21', at: W('handsome', 18), note: 'hunk close: wink + tip boater', draw(lt, d, t, blit) {
    inS(); show(s.hunk, 2.25, 0, 2.0, { mood: lt > 0.25 ? 'sly' : 'smug', armL: [30, 100], armR: [145, 60], blink: lt > 0.3 ? 1 : 0, look: [0, 0] });
    shoot([s.hunk], V3(2.7, 1.5, 3.6), V3(2.55, 1.52, 3.3), V3(2.25, 1.48, 2.0), null, K(lt, d), { fov: 48, roll: -0.04 }); blit(); sparkles(lt + 1, [[800, 420], [280, 560]], 1.1);
  } });
  cue(W('handsome', 18) + 0.3, 'ding', { gain: 0.45 });
  // ═════ 19 · Pushing his carts up and down the aisles... ═════
  add({ id: 'F22', at: cut(19), note: 'GROCERY: the parade: model, hunk, Jay push chair-carts down the aisle toward camera', draw(lt, d, t, blit) {
    inG(); const z0 = -4.2 + lt * 0.7; [[G.hero, g.model, 0, 0], [G.hero2, g.hunk, 0, -1.6], [G.hero3, g.jay, 0, -3.2]].forEach(([c, p, x, dz], i) => { const z = z0 + dz; place(c, x, z + 0.78, 0, z); show(p, x, 0, z, PUSH(t + i, { mood: ['happy', 'smug', 'laugh'][i] })); });
    show(g.grocer, -0.9, 0, -0.2, { mood: 'sly', armL: [40, 100], armR: [20, 20], blink: blink(t), look: [0.8, -0.2] });
    shoot(vis(g), V3(0.35, 1.9, 1.8), V3(0.3, 1.7, 1.4), V3(0, 1.0, -3.0), null, KI(lt, d), { fov: 52 }); blit();
  } });
  cue(L(19) + 0.1, 'squeak', { gain: 0.5 });
  add({ id: 'F23', at: W('up', 19), note: 'side dolly: carts glide past between shelves', draw(lt, d, t, blit) {
    inG(); const x0 = -2.4 + lt * 1.0; [[G.hero, g.model], [G.hero2, g.hunk]].forEach(([c, p], i) => { const x = x0 - i * 1.6; place(c, x + 0.78, -0.4, Math.PI / 2, x); show(p, x, 0, -0.4, PUSH(t + i, { mood: ['happy', 'smug'][i] })); });
    shoot(vis(g), V3(x0 + 0.4, 1.2, 1.6), V3(x0 + 0.6, 1.2, 1.5), V3(x0 - 0.2, 1.0, -0.4), null, 0, { fov: 54 }); blit();
  } });
  // ═════ 20 · all day. ═════
  add({ id: 'F24', at: cut(20), note: 'Jay pushing, exhausted, sweat; HOUR 7', draw(lt, d, t, blit) {
    inG(); const z = -1.4 + lt * 0.3; place(G.hero3, 0, z + 0.78, 0, z); show(g.jay, 0, 0, z, PUSH(t * 0.5, { mood: 'tired', sweat: 1, lean: 8, look: [0, 0.3] }));
    shoot([g.jay], V3(-0.5, 1.45, z + 2.0), V3(-0.4, 1.45, z + 1.8), V3(0, 1.3, z), null, K(lt, d), { fov: 50 }); blit(); pill('HOUR 7', 540, 260, '#E8243C', '#FFFFFF', pop(lt), 84);
  } });
  // ═════ 21 · Fake shopping. ═════
  add({ id: 'F25', at: cut(21), note: 'model admires a soup can; grocer sneaks it back out behind her', draw(lt, d, t, blit) {
    inG(); place(G.hero, 0.05, -0.85, 0.25); show(g.model, -0.45, 0, -1.4, { mood: 'happy', armL: [100, 40], holdL: PROPS.can, armR: [30, 20], blink: 0, look: [-0.5, -0.4], v: 'c' });
    show(g.grocer, 0.65, 0, -1.9, { mood: 'sly', armR: [lt > 0.45 ? 120 : 60, 40], holdR: lt > 0.45 ? PROPS.can : null, armL: [20, 20], blink: 0, look: [-0.8, 0.3], v: lt > 0.45 ? 'c1' : 'c0' });
    shoot(vis(g), V3(0.3, 1.5, 0.9), V3(0.2, 1.5, 0.65), V3(0.0, 1.25, -1.5), null, K(lt, d), { fov: 50 }); blit(); pill('FAKE!', 540, 260, '#FFE14A', INK, pop(lt, 0.5), 96, 0.04);
  } });
  cue(L(21) + 0.5, 'pop', { gain: 0.6 });
  // ═════ 22 · And the real shoppers go... ═════
  add({ id: 'F26', at: cut(22), note: 'guy + mom peek from behind the endcap, eyes sliding', draw(lt, d, t, blit) {
    inG(); show(g.guy, 1.35, 0, -1.2, { mood: 'worried', holdL: PROPS.hbasket(6), armL: [8, 4], lean: -14, blink: 0, look: [-0.9 + lt * 0.4, 0], v: 'b' }); show(g.mom, 1.95, 0, -1.5, { mood: 'worried', holdR: PROPS.hbasket(5), armR: [8, 4], lean: -10, blink: 0, look: [-0.9 + lt * 0.4, 0], v: 'b' });
    shoot(vis(g), V3(0.4, 1.45, 1.1), V3(0.55, 1.45, 0.85), V3(1.55, 1.3, -1.4), null, K(lt, d), { fov: 50 }); blit();
  } });
  // ═════ 23 · "Huh. Maybe I'll grab one." ═════
  add({ id: 'F27', at: cut(23), note: 'guy grabs a cart handle, sheepish', draw(lt, d, t, blit) {
    inG(); place(G.hero2, 0.1, -0.5, 0); const go = lt > 0.6; show(g.guy, 0.1, 0, -1.28, go ? PUSH(t, { mood: 'happy', talk: talk(t, lt < d - 0.2) }) : { mood: 'sly', armL: [30, 30], armR: [20, 20], blink: 0, look: [0.3, 0.5], talk: talk(t) });
    shoot([g.guy], V3(-0.4, 1.35, 1.4), V3(-0.3, 1.35, 1.1), V3(0.1, 1.15, -1.0), null, K(lt, d), { fov: 50 }); blit(); if (go) burst(780, 320, 'OK FINE', pop(lt, 0.6), '#FFE14A', 76, 0.06, INK);
  } });
  cue(L(23) + 0.6, 'squeak', { gain: 0.5 });
  // ═════ 24 · Within weeks, his stores are packed with carts. ═════
  add({ id: 'F28', at: cut(24), note: 'STREET: crowd rolling carts out of the FOOD MARKET, crane up; WEEKS LATER', draw(lt, d, t, blit) {
    inS(); const cast = [[s.guy, 'happy'], [s.mom, 'laugh'], [s.kid, 'laugh'], [s.model, 'happy'], [s.hunk, 'smug'], [s.jay, 'laugh']]; cast.forEach(([p, m], i) => { const x = 4.3 - (i % 3) * 1.1 - lt * 0.6 - Math.floor(i / 3) * 0.4, z = 2.6 - Math.floor(i / 3) * 2.2 - (i % 3) * 0.5; place(ST.fleet[i], x - 0.78, z, -Math.PI / 2, x); show(p, x, 0, z, PUSH(t + i, { mood: m })); });
    for (let i = 6; i < 9; i++) place(ST.fleet[i], 5.0, 4.0 - (i - 6) * 0.5, -0.2);
    shoot(vis(s), V3(0.9, 1.5, 6.6), V3(1.2, 2.4, 6.0), V3(3.0, 1.0, 1.6), V3(3.1, 1.1, 1.4), KI(lt, d), { fov: 54 }); blit(); pill('WEEKS LATER', 540, 230, '#FFFFFF', INK, pop(lt), 76);
  } });
  cue(L(24) + 0.2, 'squeak', { gain: 0.5 }); cue(L(24) + 0.7, 'squeak', { gain: 0.4 });
  add({ id: 'F29', at: W('carts', 24), note: 'GROCERY packed: carts everywhere, grocer in the middle laughing', draw(lt, d, t, blit) {
    inG(); G.fleet.forEach((c, i) => place(c, (i % 4 - 1.5) * 0.85 + (Math.floor(i / 4) ? 0.4 : 0), -0.6 - Math.floor(i / 4) * 1.6, (rnd(i) - 0.5) * 0.8));
    show(g.grocer, 0.0, 0, -1.4, { mood: 'laugh', armL: [150, 10], armR: [150, 10], blink: 0, bob: Math.sin(t * 16) * 8 }); show(g.mom, -1.1, 0, -2.6, PUSH(t, { mood: 'happy' })); show(g.guy, 1.0, 0, -2.8, PUSH(t + 1, { mood: 'happy' }));
    shoot(vis(g), V3(0.3, 2.4, 2.4), V3(0.2, 2.1, 2.0), V3(0, 0.8, -1.6), null, K(lt, d), { fov: 56 }); blit();
  } });
  // ═════ 26 · So next time you grab a cart... ═════
  add({ id: 'F31', at: cut(25), note: 'TODAY: modern market, Jay yanks a red cart from the row', draw(lt, d, t, blit) {
    inN(); N.fleet.forEach((c, i) => { if (i < 5) place(c, 1.0, 0.4 - i * 0.28, 0); }); const k = eo(clamp(lt / 0.5)); place(N.mcart, lerp(1.0, 0.15, k), lerp(0.4, 0.9, k), 0);
    show(n.jay, lerp(1.0, 0.15, k), 0, lerp(0.4, 0.9, k) - 0.85, PUSH(t, { mood: 'happy', legs: 'stand' }));
    shoot(vis(n), V3(-0.7, 1.5, 3.4), V3(-0.5, 1.45, 3.1), V3(0.5, 1.05, 0.2), null, K(lt, d), { fov: 52 }); blit(); pill('TODAY', 540, 230, '#2466D8', '#FFFFFF', pop(lt), 90);
  } });
  cue(L(25) + 0.15, 'clunk', { gain: 0.6 });
  // ═════ 26 · It was built so you'd buy MORE. ═════
  add({ id: 'F32', at: cut(26), note: 'Jay\'s cart is suddenly overflowing; he gasps; BUY MORE', draw(lt, d, t, blit) {
    inN(); const k = eob(clamp((lt - 0.15) / 0.3)); place(N.mfull, 0, 0.6, 0); N.mfull.scale.set(1, 0.6 + 0.4 * k, 1); show(n.jay, 0, 0, -0.25, { mood: k > 0.5 ? 'shock' : 'neutral', armL: [42, 18], armR: [42, 18], blink: 0, look: k > 0.5 ? [0, 0] : [0, 0.9], sweat: k > 0.5 ? 1 : 0 });
    shoot([n.jay], V3(0.25, 1.6, 2.0), V3(0.12, 1.55, 1.6), V3(0, 1.2, 0.0), null, K(lt, d), { fov: 52 }); blit(); N.mfull.scale.set(1, 1, 1); burst(540, 300, 'BUY MORE!', pop(lt, Wd('more', 26) - L(26)), '#FFE14A', 86, -0.05, INK);
  } });
  cue(L(26) + 0.2, 'plop', { gain: 0.6 }); cue(L(26) + 0.35, 'plop', { gain: 0.5 }); cue(Wd('more', 26), 'ding', { gain: 0.6 });
  // ═════ 27 · And sold to you... by fake shoppers. ═════
  add({ id: 'F33b', at: cut(27), note: '1937 callback: model + hunk push empty carts, grocer winks at camera', draw(lt, d, t, blit) {
    inG(); [[G.hero, g.model, -0.45, 0], [G.hero2, g.hunk, 0.5, -0.5]].forEach(([c, p, x, dz], i) => { const z = -1.4 + dz + lt * 0.4; place(c, x, z + 0.78, 0, z); c.fill(false); show(p, x, 0, z, PUSH(t + i, { mood: ['happy', 'smug'][i], armL: [150, 15] })); });
    show(g.grocer, 1.25, 0, -2.4, { mood: 'sly', armL: [80, 30], holdL: PROPS.fan, armR: [20, 20], blink: lt > 0.8 ? 1 : 0, look: [0, 0], v: 'f' });
    shoot(vis(g), V3(0.2, 1.5, 2.4), V3(0.3, 1.45, 2.0), V3(0.3, 1.2, -1.4), null, KI(lt, d), { fov: 54 }); blit(); pill('FAKE SHOPPERS', 540, 250, '#E8243C', '#FFFFFF', pop(lt, Wd('fake', 27) - L(27)), 76, -0.04); sparkles(lt, [[220, 520], [860, 600]], 1);
  } });
  cue(Wd('fake', 27), 'sparkle', { dur: 0.6, gain: 0.5 });
  // ═════ 28 · So what did YOU refuse to use... ═════
  add({ id: 'F33', at: cut(28), note: 'Jay leans into camera, sly, pointing at the viewer', draw(lt, d, t, blit) {
    inN(); show(n.jay, 0, 0, -0.4, { mood: 'sly', armR: [90, 0], armL: [20, 10], blink: 0, look: [0, 0], lean: 6, talk: talk(t) });
    shoot([n.jay], V3(0.25, 1.5, 1.4), V3(0.12, 1.5, 0.85), V3(0, 1.42, -0.4), null, K(lt, d), { fov: 50 }); blit();
  } });
  // ═════ 29 · until everybody else did? ═════
  add({ id: 'F34', at: cut(29), note: 'pull back: Jay + cart, shoppers with carts stream past behind; ? pops', draw(lt, d, t, blit) {
    inN(); place(N.mcart, 0.05, 0.55, 0.1); show(n.jay, 0, 0, -0.3, { mood: 'happy', armL: [150, 10], armR: [42, 18], blink: blink(t), look: [0, 0] });
    [[n.guy, -1.0], [n.mom, -2.6]].forEach(([p, x0], i) => { const x = x0 + lt * 1.2; place(N.fleet[i], x + 0.78, -2.0 - i * 0.6, Math.PI / 2, x); show(p, x, 0, -2.0 - i * 0.6, PUSH(t + i, { mood: 'happy' })); });
    shoot(vis(n), V3(0.1, 1.5, 1.5), V3(0.2, 1.6, 2.6), V3(0, 1.2, -0.8), null, KI(lt, d), { fov: 52 }); blit(); qmark(820, 330, pop(lt, 0.5));
  } });
  cue(L(29) + 0.5, 'pop', { gain: 0.5 });
  return { shots: S, cues: CUES };
}
