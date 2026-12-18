// WHY DID HE PAINT HIS DOG LIKE A TIGER? - shot list. Sets: FARM (hillside coffee plantation + farmhouse yard), VILLAGE lane.
import * as THREE from 'three';
import { ctx, clamp, lerp, eo, eio, eob, rnd } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import { Toon, PROPS, INK } from './core/toon.js';
import { farm, village, Card, dogDraw, monkeyDraw, plushDraw, strawHat, V3 } from './tigerset.js';

const mix = (a, b, k) => a.clone().lerp(b, k);
const talk = (t, on = 1) => (on ? 0.25 + 0.75 * Math.abs(Math.sin(t * 13)) * (0.6 + 0.4 * Math.sin(t * 5.3)) : 0);
const blink = (t, off = 0) => (((t + off) % 3.3) < 0.12 ? 1 : 0);
const at = (g, x, y, r, f) => { g.save(); g.translate(x, y); g.rotate(r); g.strokeStyle = INK; g.lineWidth = 6; g.lineJoin = 'round'; f(); g.restore(); };
Object.assign(PROPS, {
  brush: (g, x, y, ang = 0, side = -1) => at(g, x, y, side * 1.05, () => { g.fillStyle = '#C8572E'; g.beginPath(); g.roundRect(-11, -20, 22, 150, 8); g.fill(); g.stroke(); g.fillStyle = '#D9DCE4'; g.beginPath(); g.roundRect(-24, 120, 48, 30, 4); g.fill(); g.stroke(); g.fillStyle = '#16121E'; g.beginPath(); g.moveTo(-26, 148); g.lineTo(26, 148); g.lineTo(20, 210); g.quadraticCurveTo(0, 226, -20, 210); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.ellipse(4, 236, 7, 11, 0, 0, 7); g.fill(); }),
});
const LOOK = {
  farmer: { body: '#2E9BD6', pattern: 'plain', hat: 'boater', hatCol: '#F2CE6E', band: '#E8243C', extra: ['mustache'] },
  bald: { body: '#2E9BD6', pattern: 'plain', hat: 'none', extra: ['mustache'] },
  nb1: { body: '#3FB86A', pattern: 'apron', patCol: '#FFFFFF', hat: 'bun', hatCol: '#2A1A12', extra: ['blush'] },
  nb2: { body: '#8C4FC9', pattern: 'plain', hat: 'cap', hatCol: '#FF8A1C', extra: ['mustache'] },
  kid: { body: '#FF8A1C', pattern: 'stripes', patCol: '#FFD9A8', hat: 'none', extra: ['freckles'], kid: true },
};

export function buildShots(E) {
  const S = [], CUES = [];
  let pending = null, scene = null;
  const add = (o) => { const dr = o.draw; o.draw = (lt, d, t, blit) => { pending = null; dr(lt, d, t, () => { flush(); blit(); }); flush(); }; S.push(o); return o; };
  const cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const cam = camera(50);
  const A = farm(E), B = village(E);
  const shoot = (people, from, to, a1, a2, k, look = {}) => {
    const f = look.fov || 50; if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); }
    cam.position.copy(mix(from, to, k)); const tgt = a2 ? mix(a1, a2, k) : a1; cam.up.set(0, 1, 0); cam.lookAt(tgt); if (look.roll) cam.rotateZ(look.roll);
    people.forEach((p) => p.face(cam));
    pending = { exposure: 1.0, sat: 1.22, warm: 0.03, bloom: 0.12, aperture: 0.0007, maxblur: 0.005, ...look, focus: look.focus ?? cam.position.distanceTo(tgt) };
  };
  const flush = () => { if (pending) { E.render(scene, cam, pending); pending = null; } };
  const P = (k, h = 1.78) => new Toon({ ...LOOK[k], extra: [...(LOOK[k].extra || [])] }, { height: h });
  // cast
  const a = { farmer: P('farmer'), bald: P('bald') }, b = { nb1: P('nb1', 1.66), nb2: P('nb2'), kid: P('kid', 1.25), farmer: P('farmer') };
  const dog = new Card(dogDraw, { size: 1.45, res: 0.75 }), dog2 = new Card(dogDraw, { size: 1.45, res: 0.6 });
  const vdogs = [0, 1, 2].map(() => new Card(dogDraw, { size: 1.2, res: 0.5 }));
  const mk = () => new Card(monkeyDraw, { cw: 768, ch: 900, size: 1.0, foot: 30, res: 0.6 });
  const mon = [0, 1, 2, 3, 4, 5].map(mk), plush = new Card(plushDraw, { size: 1.5, res: 0.6 });
  Object.values(a).forEach((p) => A.scene.add(p.group)); [dog.group, plush.group, ...mon.map((m) => m.group)].forEach((g) => A.scene.add(g));
  Object.values(b).forEach((p) => B.scene.add(p.group)); [dog2.group, ...vdogs.map((d) => d.group)].forEach((g) => B.scene.add(g));
  const ALL_A = [...Object.values(a), dog, plush, ...mon], ALL_B = [...Object.values(b), dog2, ...vdogs];
  const hide = (list) => list.forEach((p) => { p.group.visible = false; p.group.rotation.set(0, 0, 0); if (p.mesh) p.mesh.rotation.z = 0; });
  const inA = () => { scene = A.scene; A.reset(); hide(ALL_A); }, inB = () => { scene = B.scene; B.reset(); hide(ALL_B); };
  const show = (p, x, y, z, st) => { p.group.visible = true; p.at(x, y, z); p.set(st); return p; };
  const toScreen = (v) => { cam.updateMatrixWorld(); const p = v.clone().project(cam); return [(p.x + 1) / 2 * 1080, (1 - p.y) / 2 * 1920]; };

  // ── 2D overlays ──
  const pill = (text, x, y, bg = '#FFE14A', fg = INK, sc = 1, size = 64, rot = 0) => { if (sc <= 0.01) return; ctx.save(); ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(text).width + size * 1.1; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 6, -size * 0.72, w, size * 1.5, size * 0.75); ctx.fill(); ctx.fillStyle = bg; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(-w / 2, -size * 0.8, w, size * 1.5, size * 0.75); ctx.fill(); ctx.stroke();
    ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, -size * 0.05); ctx.restore(); };
  const burst = (x, y, text, sc, col = '#FFE14A', size = 92, rot = -0.08, fg = '#FFFFFF') => { if (sc <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.beginPath();
    for (let j = 0; j < 24; j++) { const an = j / 24 * Math.PI * 2, r = j % 2 ? 150 : 205; ctx.lineTo(Math.cos(an) * r * 1.25, Math.sin(an) * r * 0.8); } ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.font = `900 ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; if (fg !== INK) { ctx.lineWidth = 14; ctx.strokeStyle = INK; ctx.strokeText(text, 0, 4); } ctx.fillStyle = fg; ctx.fillText(text, 0, 4); ctx.restore(); };
  const lines = (x, y, k = 1, col = INK, r0 = 80) => { if (k <= 0) return; ctx.save(); ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineWidth = 10; ctx.globalAlpha = k; for (let i = 0; i < 10; i++) { const an = i / 10 * Math.PI * 2 + 0.2, a0 = r0 + 30 * (1 - k), a1 = a0 + 70; ctx.beginPath(); ctx.moveTo(x + Math.cos(an) * a0, y + Math.sin(an) * a0); ctx.lineTo(x + Math.cos(an) * a1, y + Math.sin(an) * a1); ctx.stroke(); } ctx.restore(); };
  const speed = (y0, y1, k = 1) => { ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineCap = 'round'; ctx.lineWidth = 9; for (let i = 0; i < 9; i++) { const y = y0 + (y1 - y0) * rnd(i), x = 1080 * rnd(i * 7); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 140 * k, y); ctx.stroke(); } ctx.restore(); };
  const heart = (x, y, s) => { if (s <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = '#FF4F7B'; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(0, 40); ctx.bezierCurveTo(-90, -20, -40, -90, 0, -40); ctx.bezierCurveTo(40, -90, 90, -20, 0, 40); ctx.fill(); ctx.stroke(); ctx.restore(); };
  const splat = (x, y, s, i = 0) => { if (s <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = '#16121E'; ctx.beginPath(); for (let j = 0; j < 14; j++) { const an = j / 14 * 6.283, r = j % 2 ? 26 : 40 + rnd(i * 9 + j) * 22; ctx.lineTo(Math.cos(an) * r, Math.sin(an) * r); } ctx.fill(); ctx.restore(); };
  const pop = (lt, d = 0) => eob(clamp((lt - d) / 0.18));
  const K = (lt, d) => eo(clamp(lt / d)), KI = (lt, d) => eio(clamp(lt / d));
  const MON = (i, st) => { const o = { tint: ['#9A6B4B', '#A97A56', '#8A5E42', '#B08360', '#946446', '#A3714E'][i], blink: blink(st.t || 0, i * 0.7), ...st }; delete o.t; return o; };
  const FARM = (t, o = {}) => ({ mood: 'happy', blink: blink(t), armL: [62, 32], armR: [20, 20], holdL: PROPS.brush, look: [-0.7, 0.5], v: 'br', ...o });
  const W = (w, l) => Wd(w, l) - 0.05;

  // ═════ 0 · This guy's painting his DOG... ═════
  add({ id: 'F00', at: 0, note: 'FRAME 0: farmer painting black tiger stripes on his big golden dog, half-done; dog side-eyes the camera', draw(lt, d, t, blit) {
    inA(); A.bucket.position.set(0.62, 0, 0.15); A.bucket.scale.setScalar(1.35); A.bucket.rotation.y = -0.4;
    show(a.farmer, 0.38, 0, -0.45, FARM(t, { holdL: null, armL: [62 + Math.sin(t * 9) * 6, 40], lean: -12 + Math.sin(t * 9) * 3, mood: 'laugh' }));
    show(dog, -0.18, 0, 0, { pose: 'sit', half: 0.6, fur: '#F2BF5E', furD: '#C98A3E', mood: 'neutral', tongue: 1, look: [0.7, 0.1], wag: Math.sin(t * 7) * 0.6 });
    shoot([a.farmer, dog], V3(0.12, 1.0, 2.05), V3(0.1, 1.0, 1.85), V3(0.08, 0.92, -0.1), null, K(lt, d), { fov: 52, focus: 2.0 }); blit();
    pill('HAIR DYE', 880, 1640, '#FFE14A', INK, 1, 54, 0.06); splat(300, 1760, 1.3, 1); splat(820, 1820, 0.9, 2); splat(180, 1640, 0.6, 3);
    { const w = Math.sin(t * 9) * 18; ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = '#16121E'; ctx.lineWidth = 34; ctx.beginPath(); ctx.moveTo(380, 880); ctx.quadraticCurveTo(430, 930 + w * 0.3, 470 + w * 0.4, 975 + w * 0.5); ctx.stroke();
      ctx.fillStyle = '#16121E'; [[410, 960, 9, 22], [455, 1020, 8, 18]].forEach(([x, y, rx, ry], i) => { ctx.beginPath(); ctx.ellipse(x, y + ((t * 60 + i * 30) % 50), rx, ry, 0, 0, 7); ctx.fill(); });
      ctx.translate(480 + w * 0.4, 985 + w * 0.5); ctx.rotate(1.75); ctx.scale(1.35, 1.35); ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.fillStyle = '#16121E'; ctx.beginPath(); ctx.moveTo(-34, 0); ctx.lineTo(34, 0); ctx.lineTo(26, -70); ctx.lineTo(-26, -70); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#D9DCE4'; ctx.beginPath(); ctx.roundRect(-32, -110, 64, 42, 6); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#C8572E'; ctx.beginPath(); ctx.roundRect(-14, -300, 28, 194, 10); ctx.fill(); ctx.stroke(); ctx.restore(); }
  } });
  cue(0.05, 'squish', { gain: 0.6 });
  add({ id: 'F01', at: 0.8, note: 'close: brush slaps a stripe across the dog face, dog winces', draw(lt, d, t, blit) {
    inA(); show(dog, -0.1, 0, 0, { pose: 'sit', half: 0.5 + 0.12 * clamp(lt / 0.6), mood: 'worried', look: [0.9, -0.5], blink: lt > 0.35 && lt < 0.5 ? 1 : 0 });
    show(a.farmer, 0.5, 0, -0.55, FARM(t, { armL: [lerp(80, 40, K(lt, 0.5)), 40], lean: -14 }));
    shoot([dog, a.farmer], V3(0.45, 1.15, 1.55), V3(0.1, 1.0, 1.1), V3(0.0, 0.92, 0), null, K(lt, d), { fov: 48 }); blit();
  } });
  // ═════ 1 · like a TIGER. ═════
  add({ id: 'F02', at: cut(1), note: 'low angle: farmer steps back, arms wide, proud of his half tiger', draw(lt, d, t, blit) {
    inA(); A.bucket.position.set(0.4, 0, 0.6);
    show(dog, -0.3, 0, 0.1, { pose: 'sit', half: 0.75, mood: 'bored', look: [-0.8, 0], wag: 0 });
    show(a.farmer, 0.75, 0, -0.2, FARM(t, { mood: 'laugh', armL: [140, 20], armR: [140, 20], holdL: PROPS.brush, look: [-0.5, 0], bob: -Math.abs(Math.sin(t * 9)) * 10 }));
    shoot([dog, a.farmer], V3(-0.1, 0.55, 2.8), V3(0.0, 0.6, 2.4), V3(0.2, 1.1, 0), null, K(lt, d), { fov: 54 }); blit();
    burst(780, 420, 'RAWR?', pop(lt, Wd('tiger', 1) - L(1)), '#FF7A12', 92, 0.08);
  } });
  // ═════ 2 · And the reason? Honestly genius. ═════
  add({ id: 'F03', at: cut(2), note: 'farmer winks to camera, taps his head with the brush handle', draw(lt, d, t, blit) {
    inA(); show(a.farmer, 0.1, 0, -0.2, FARM(t, { mood: 'sly', armL: [150, 70], look: [0, 0], talk: 0, blink: 0, lean: 4 }));
    show(dog, -0.75, 0, -0.6, { pose: 'sit', half: 0.75, mood: 'neutral', look: [0.7, -0.3] });
    shoot([a.farmer, dog], V3(0.4, 1.55, 2.2), V3(0.25, 1.5, 1.6), V3(0, 1.35, -0.2), null, K(lt, d), { fov: 50 }); blit();
    pill('GENIUS?', 540, 300, '#FFE14A', INK, pop(lt, W('honestly', 2) - L(2)), 80, -0.05);
  } });
  // ═════ 3 · He grows coffee on a hill in India, ═════
  add({ id: 'F04', at: cut(3), note: 'crane over the terraced coffee hill + areca palms, farmer walks the rows with the dog', draw(lt, d, t, blit) {
    inA(); show(a.farmer, 1.2, 0, -2.8, { mood: 'happy', legs: 'walk', phase: t * 8, armL: [20, 20], armR: [30, 40], blink: blink(t) });
    show(dog, 0.2, 0, -2.6, { pose: 'walk', phase: t * 8, stripes: 0, mood: 'happy', tongue: 1, look: [0.6, 0] });
    shoot([a.farmer, dog], V3(-1.4, 4.0, 3.8), V3(0.4, 1.4, 0.6), V3(1.0, 1.6, -6), V3(0.7, 0.9, -2.8), KI(lt, d), { fov: 54, focus: 6 }); blit();
    pill('INDIA · COFFEE FARM', 540, 230, '#2E9BD6', '#FFFFFF', pop(lt, 0.2), 56);
  } });
  // ═════ 4 · and every winter... the monkeys show up. ═════
  add({ id: 'F05', at: cut(4), note: 'palm crown shakes, a monkey pops out grinning', draw(lt, d, t, blit) {
    inA(); A.shakePalm(0, t, 1);
    show(mon[0], -3.45, 4.4 + 0.3 * pop(lt, 0.5), -2.9, MON(0, { mood: 'grin', pose: 'sit', look: [0.6, 0.4], t }));
    shoot([mon[0]], V3(-2.6, 4.0, -0.4), V3(-2.9, 4.3, -1.0), V3(-3.5, 4.6, -3), null, K(lt, d), { fov: 50 }); blit();
  } });
  cue(L(4) + 0.3, 'rustle', { gain: 0.6, dur: 0.8 });
  add({ id: 'F06', at: W('monkeys', 4), note: 'yard: monkeys drop in everywhere - roof, bench, ground', draw(lt, d, t, blit) {
    inA(); const dr = (i, x, y, z, del) => { const k = clamp((lt - del) / 0.35); show(mon[i], x, y + (1 - k) * (1 - k) * 3, z, MON(i, { mood: k < 1 ? 'shock' : 'grin', pose: 'sit', look: [0.2 * (i - 2), 0.3], t })); };
    dr(0, -1.6, 0, -1.2, 0); dr(1, 2.0, 0.49, -1.25, 0.12); dr(2, 0.3, 0, -2.4, 0.25); dr(3, -0.4, 0, 0.2, 0.08); dr(4, 1.3, 0, -0.1, 0.3);
    shoot(mon.slice(0, 5), V3(0.4, 1.2, 2.9), V3(0.3, 1.15, 2.5), V3(0.1, 0.7, -1), null, KI(lt, d), { fov: 54 }); blit();
  } });
  // ═════ 5 · Dozens of them, eating everything. ═════
  add({ id: 'F07', at: cut(5), note: 'monkeys raid the coffee bushes, cherries flying', draw(lt, d, t, blit) {
    inA(); A.toss(t, V3(-4.9, 1.0, 1.0)); [[0, -4.3, 0, 1.9], [1, -4.5, 0, 0.1], [2, -3.6, 0, 0.9]].forEach(([i, x, y, z]) => show(mon[i], x, y, z, MON(i, { mood: 'chew', pose: 'sit', hold: 'cherry', phase: t * 2 + i, t })));
    shoot(mon.slice(0, 3), V3(-1.6, 1.3, 3.2), V3(-2.0, 1.2, 2.6), V3(-4.3, 0.8, 0.9), null, K(lt, d), { fov: 50 }); blit();
    pill('DOZENS', 540, 260, '#E8243C', '#FFFFFF', pop(lt), 90, -0.04);
  } });
  add({ id: 'F08', at: W('eating', 5), note: 'macro: one monkey stuffing its cheeks', draw(lt, d, t, blit) {
    inA(); A.toss(t * 0.8, V3(-4.0, 1.2, 1.2)); show(mon[2], -3.6, 0, 0.9, MON(2, { mood: 'chew', pose: 'sit', hold: 'cherry', phase: t * 3, t }));
    shoot([mon[2]], V3(-3.3, 0.75, 2.2), V3(-3.45, 0.78, 1.95), V3(-3.6, 0.7, 0.9), null, K(lt, d), { fov: 48 }); blit();
  } });
  // ═════ 6 · One steals his lunch. ═════
  add({ id: 'F09', at: cut(6), note: 'monkey sprints off with the red lunchbox, farmer lunges', draw(lt, d, t, blit) {
    inA(); A.lunch.visible = false; const k = KI(lt, d);
    show(mon[1], lerp(1.6, -0.6, k), 0, 0.2, MON(1, { mood: 'grin', pose: 'run', phase: t * 16, hold: 'lunch', t }));
    show(a.farmer, lerp(2.6, 1.6, k), 0, -0.4, { mood: 'shock', legs: 'run', phase: t * 14, armL: [100, 10], armR: [40, 30], blink: 0, look: [-0.9, 0.2] });
    shoot([mon[1], a.farmer], V3(1.4, 1.1, 3.3), V3(0.7, 1.05, 3.0), V3(1.4, 0.8, -0.1), V3(0.5, 0.8, -0.1), k, { fov: 52 }); blit(); speed(1000, 1250, 1);
  } });
  // ═════ 7 · One steals his HAT. ═════
  add({ id: 'F10', at: cut(7), note: 'hat snatched: bald farmer looks up, monkey up the palm wearing his straw hat', draw(lt, d, t, blit) {
    inA(); const k = Wd('hat', 7) - L(7); const got = lt > k - 0.1;
    show(got ? a.bald : a.farmer, -3.0, 0, -2.4, { mood: got ? 'shock' : 'neutral', armL: got ? [150, 20] : [10, 10], armR: got ? [150, 20] : [10, 10], blink: 0, look: [-0.2, -1] });
    show(mon[3], -3.45, lerp(2.0, 3.1, KI(lt, d)), -2.9, MON(3, { mood: 'grin', pose: 'sit', hatOn: got ? 1 : 0, look: [0.4, 0.6], t }));
    shoot([got ? a.bald : a.farmer, mon[3]], V3(-2.3, 1.5, 0.3), V3(-2.5, 1.7, -0.1), V3(-3.2, 2.1, -2.6), null, K(lt, d), { fov: 56 }); blit();
  } });
  cue(Wd('hat', 7), 'pop', { gain: 0.6 });
  // ═════ 8 · He yells. They don't care. ═════
  add({ id: 'F11', at: cut(8), note: 'bald farmer yelling up, fists shaking', draw(lt, d, t, blit) {
    inA(); show(a.bald, -3.0, 0, -2.4, { mood: 'angry', armL: [150 + Math.sin(t * 20) * 10, 40], armR: [150 - Math.sin(t * 22) * 10, 40], blink: 0, talk: talk(t), look: [-0.2, -1], bob: Math.sin(t * 30) * 4 });
    shoot([a.bald], V3(-2.5, 0.9, -0.6), V3(-2.65, 0.95, -0.95), V3(-3.0, 1.55, -2.4), null, K(lt, d), { fov: 50, roll: 0.06 }); blit(); lines(560, 640, 1, INK, 200);
  } });
  add({ id: 'F12', at: W('they', 8), note: 'monkey in the hat, bored, chewing - doesnt care', draw(lt, d, t, blit) {
    inA(); A.shakePalm(0, t, 0.2); show(mon[3], -3.45, 3.1, -2.9, MON(3, { mood: 'bored', pose: 'sit', hatOn: 1, hold: 'banana', look: [0.3, 0], t }));
    shoot([mon[3]], V3(-3.0, 3.6, -1.6), V3(-3.1, 3.55, -1.85), V3(-3.45, 3.55, -2.9), null, K(lt, d), { fov: 48 }); blit();
  } });
  // ═════ 9 · But monkeys are scared of ONE thing... ═════
  add({ id: 'F13', at: cut(9), note: 'slow push on three monkeys on the bench, smug - then a cold drop', draw(lt, d, t, blit) {
    inA(); A.lunch.visible = false; [[0, 1.6], [1, 2.15], [4, 2.7]].forEach(([i, x], j) => show(mon[i], x, 0.49, -1.25, MON(i, { mood: 'smug', pose: 'sit', look: [-0.3 + j * 0.3, 0.3], t: t + j })));
    shoot([mon[0], mon[1], mon[4]], V3(2.0, 1.3, 1.8), V3(2.1, 1.25, 1.1), V3(2.15, 0.95, -1.25), null, KI(lt, d), { fov: 50, exposure: lerp(1, 0.9, K(lt, d)) }); blit();
    pill('ONE THING', 540, 260, '#16121E', '#FFE14A', pop(lt, W('one', 9) - L(9)), 80);
  } });
  // ═════ 10 · Tigers. ═════
  add({ id: 'F14', at: cut(10), note: 'monkeys SCREAM, fur up, TIGER! burst', draw(lt, d, t, blit) {
    inA(); A.lunch.visible = false; [[0, 1.6], [1, 2.15], [4, 2.7]].forEach(([i, x], j) => show(mon[i], x, 0.49 + Math.abs(Math.sin(t * 20 + j)) * 0.05, -1.25, MON(i, { mood: 'scream', pose: 'sit', sweat: 1, t })));
    shoot([mon[0], mon[1], mon[4]], V3(2.15, 1.05, 0.95), V3(2.15, 1.0, 0.75), V3(2.15, 0.95, -1.25), null, K(lt, d), { fov: 54 }); blit();
    burst(540, 330, 'TIGER!', pop(lt, 0.05), '#FF7A12', 110, -0.05);
  } });
  cue(L(10) + 0.05, 'shriek', { gain: 0.7 });
  // ═════ 11 · So he props up a stuffed tiger, ═════
  add({ id: 'F15', at: cut(11), note: 'farmer drags a giant orange stuffed tiger into the field, beaming', draw(lt, d, t, blit) {
    inA(); const k = KI(lt, d);
    show(plush, lerp(1.6, 0.4, k), 0, -0.6, { fade: 0 });
    show(a.bald, lerp(2.6, 1.4, k), 0, -0.3, { mood: 'proud', legs: lt < d * 0.8 ? 'walk' : 'stand', phase: t * 9, armL: [95, 10], armR: [20, 20], blink: blink(t), look: [-0.8, 0] });
    shoot([plush, a.bald], V3(1.4, 1.2, 3.8), V3(1.1, 1.15, 3.3), V3(1.0, 0.9, -0.5), null, k, { fov: 52 }); blit();
  } });
  // ═════ 12 · and it WORKS. ═════
  add({ id: 'F16', at: cut(12), note: 'monkey face to face with the plush, screams', draw(lt, d, t, blit) {
    inA(); show(plush, 0.4, 0, -0.6, { fade: 0 }); show(mon[2], 1.3, 0, 0.1, MON(2, { mood: 'scream', pose: 'sit', sweat: 1, look: [-0.9, -0.2], t }));
    shoot([plush, mon[2]], V3(1.9, 0.75, 1.9), V3(1.8, 0.8, 1.6), V3(0.9, 0.75, -0.3), null, K(lt, d), { fov: 50 }); blit(); lines(700, 780, 1, INK, 150);
  } });
  // ═════ 13 · The monkeys bolt. ═════
  add({ id: 'F17', at: cut(13), note: 'monkeys sprint past camera, dust', draw(lt, d, t, blit) {
    inA(); A.dust(t, [1.5, 0.6, -0.3], 0.8); [0, 1, 2, 4].forEach((i, j) => show(mon[i], 2.2 - j * 0.9 - lt * 3, 0, 0.6 + (j % 2) * 0.5, MON(i, { mood: 'scream', pose: 'run', phase: t * 18 + j, t })));
    show(plush, 0.6, 0, -1.6, { fade: 0 });
    shoot([...mon], V3(-0.4, 0.9, 3.4), V3(-0.8, 0.9, 3.3), V3(0.2, 0.7, 0.4), V3(-1.2, 0.7, 0.4), K(lt, d), { fov: 54 }); blit(); speed(980, 1220, 1.4);
  } });
  // ═════ 14 · Then the sun fades it, ═════
  add({ id: 'F18', at: cut(14), note: 'time-lapse: sun beats down, the tiger fades from orange to pale pink', draw(lt, d, t, blit) {
    inA(); const k = clamp(lt / d); show(plush, 0.4, 0, -0.6, { fade: k }); A.rays.visible = true; A.rays.position.set(0.4, 3.4, -2.6); A.rays.rotation.z = t * 0.6;
    shoot([plush], V3(0.4, 1.4, 2.4), V3(0.45, 1.25, 2.0), V3(0.4, 1.0, -0.6), null, K(lt, d), { fov: 50, exposure: 1.05 + 0.15 * k, bloom: 0.08 }); blit();
    pill('WEEKS LATER', 540, 240, '#FFE14A', INK, pop(lt), 64);
  } });
  // ═════ 15 · and they're right back. ═════
  add({ id: 'F19', at: cut(15), note: 'monkey lounging ON the faded tiger, eating a banana, others behind', draw(lt, d, t, blit) {
    inA(); show(plush, 0.4, 0, -0.6, { fade: 1 }); show(mon[3], 0.45, 1.05, -0.55, MON(3, { mood: 'chew', pose: 'sit', hold: 'banana', hatOn: 1, phase: t * 2, t })); show(mon[0], -0.6, 0, -0.2, MON(0, { mood: 'grin', pose: 'sit', t })); show(mon[4], 1.3, 0, -0.9, MON(4, { mood: 'chew', pose: 'sit', hold: 'cherry', phase: t * 3, t }));
    shoot([plush, mon[3], mon[0], mon[4]], V3(0.2, 1.5, 3.0), V3(0.35, 1.45, 2.6), V3(0.4, 1.3, -0.6), null, K(lt, d), { fov: 50 }); blit();
  } });
  // ═════ 16 · So he looks at his dog. ═════
  add({ id: 'F20', at: cut(16), note: 'bald farmer slowly turns, sly idea face', draw(lt, d, t, blit) {
    inA(); show(a.bald, 0.6, 0, -0.5, { mood: 'sly', armL: [10, 10], armR: [40, 110], look: [lerp(0, -1, K(lt, 0.8)), 0.2], blink: 0 });
    shoot([a.bald], V3(0.55, 1.6, 1.3), V3(0.58, 1.6, 0.85), V3(0.6, 1.55, -0.5), null, KI(lt, d), { fov: 48 }); blit();
  } });
  add({ id: 'F21', at: W('dog', 16), note: 'the plain golden dog, nervous, sweat drop', draw(lt, d, t, blit) {
    inA(); show(dog, -0.2, 0, -0.3, { pose: 'sit', stripes: 0, mood: 'worried', look: [0.9, -0.2], sweat: 1, wag: 0 });
    shoot([dog], V3(-0.1, 1.0, 1.35), V3(-0.12, 0.98, 1.15), V3(-0.1, 0.8, -0.3), null, K(lt, d), { fov: 50 }); blit();
  } });
  // ═════ 17 · Bulbul. ═════
  add({ id: 'F22', at: cut(17), note: 'Bulbul close-up: tongue out, happy, heart, name pill', draw(lt, d, t, blit) {
    inA(); show(dog, -0.2, 0, -0.3, { pose: 'sit', stripes: 0, mood: 'happy', tongue: 1, look: [0, 0], blush: 1, wag: Math.sin(t * 16) * 0.9 });
    shoot([dog], V3(0.05, 0.95, 1.1), V3(0.0, 0.95, 0.95), V3(-0.1, 0.85, -0.3), null, K(lt, d), { fov: 48 }); blit();
    pill('BULBUL', 540, 300, '#E8243C', '#FFFFFF', pop(lt), 90, -0.04); heart(870, 520, pop(lt, 0.2) * (1 + 0.08 * Math.sin(t * 10)));
  } });
  // ═════ 18 · Big, sweet... extremely not a tiger. ═════
  add({ id: 'F23', at: cut(18), note: 'Bulbul wagging, a monkey sits right next to him unbothered', draw(lt, d, t, blit) {
    inA(); show(dog, -0.2, 0, -0.3, { pose: 'sit', stripes: 0, mood: 'happy', tongue: 1, look: [0.5, -0.6], wag: Math.sin(t * 18) * 0.9 });
    show(mon[1], 0.62, 0, 0.0, MON(1, { mood: 'smug', pose: 'sit', look: [-0.8, 0], hold: 'banana', t }));
    shoot([dog, mon[1]], V3(0.3, 1.0, 2.6), V3(0.25, 1.0, 2.3), V3(0.1, 0.75, -0.2), null, K(lt, d), { fov: 50 }); blit();
  } });
  add({ id: 'F24', at: W('extremely', 18), note: 'the monkey sits on the plain dogs head, totally unafraid', draw(lt, d, t, blit) {
    inA(); show(dog, -0.2, 0, -0.3, { pose: 'sit', stripes: 0, mood: 'happy', look: [0.4, -1], wag: 0.3 + Math.sin(t * 10) * 0.3 });
    show(mon[1], -0.12, 0.62 + Math.abs(Math.sin(t * 9)) * 0.06, -0.15, MON(1, { mood: 'grin', pose: 'sit', look: [-0.6, 0.6], t }));
    shoot([dog, mon[1]], V3(0.1, 1.25, 1.9), V3(0.05, 1.2, 1.6), V3(0.0, 0.95, -0.2), null, K(lt, d), { fov: 50 }); blit();
    pill('NOT A TIGER', 540, 260, '#FFFFFF', INK, pop(lt, 0.1), 70, 0.04);
  } });
  // ═════ 19 · A little hair dye later... ═════
  add({ id: 'F25', at: cut(19), note: 'speed-paint: farmer brushes like crazy, stripes appear, splats fly', draw(lt, d, t, blit) {
    inA(); A.bucket.position.set(-0.75, 0, 0.55); const k = clamp(lt / d);
    show(dog, -0.2, 0, 0, { pose: 'sit', stripes: k, mood: 'worried', look: [0.7, -0.4], blink: (t % 0.6) < 0.1 ? 1 : 0 });
    show(a.bald, 0.6, 0, -0.35, FARM(t, { armL: [55 + Math.sin(t * 30) * 30, 30], mood: 'laugh', lean: -8 + Math.sin(t * 15) * 6, look: [-0.8, 0.5] }));
    shoot([dog, a.bald], V3(0.3, 1.1, 2.2), V3(0.25, 1.05, 1.9), V3(0.1, 0.9, -0.1), null, K(lt, d), { fov: 52 }); blit();
    [0, 1, 2, 3, 4].forEach((i) => splat(200 + rnd(i) * 680, 650 + rnd(i * 3) * 600, (lt * 4 - i * 0.5) > 0 ? Math.min(1, lt * 4 - i * 0.5) * 0.8 : 0, i));
  } });
cue(L(19) + 0.45, 'squish', { gain: 0.5 });
  // ═════ 20 · TIGER. ═════
  add({ id: 'F26', at: cut(20), note: 'REVEAL: full tiger-striped Bulbul ROARS, low angle, sun rays', draw(lt, d, t, blit) {
    inA(); A.rays.visible = true; A.rays.position.set(-0.2, 1.1, -1.4); A.rays.rotation.z = t * 0.5;
    show(dog, -0.2, 0, -0.3, { pose: 'sit', stripes: 1, mood: 'roar', open: 1, look: [0, 0], wag: 0.2 });
    shoot([dog], V3(-0.1, 0.35, 1.7), V3(-0.15, 0.4, 1.5), V3(-0.2, 0.85, -0.3), null, K(lt, d), { fov: 54, bloom: 0.05 }); blit();
    lines(540, 760, pop(lt), INK, 330);
  } });
  cue(L(20), 'roar', { gain: 0.8 });
  // ═════ 21 · Every morning and evening, ═════
  add({ id: 'F27', at: cut(21), note: 'tiger dog + farmer walk the rows', draw(lt, d, t, blit) {
    inA(); const k = KI(lt, d);
    show(dog, lerp(-0.6, 0.6, k), 0, -2.6, { pose: 'walk', phase: t * 9, stripes: 1, mood: 'proud', look: [0.6, 0] });
    show(a.bald, lerp(-1.6, -0.4, k), 0, -2.75, { mood: 'proud', legs: 'walk', phase: t * 9, armL: [20, 20], armR: [20, 20], blink: blink(t), look: [0.6, 0] });
    shoot([dog, a.bald], V3(-1.0, 1.0, 0.3), V3(0.1, 1.0, 0.2), V3(-0.8, 0.8, -2.7), V3(0.4, 0.8, -2.7), k, { fov: 52, warm: 0.12, exposure: 1.02 }); blit();
    pill(lt < d * 0.5 ? '6 AM' : '6 PM', 540, 240, lt < d * 0.5 ? '#FFE14A' : '#FF7A12', INK, 1, 70);
  } });
  // ═════ 22 · they walk the fields. ═════
  add({ id: 'F28', at: cut(22), note: 'tiger dog struts toward camera between the bushes, proud', draw(lt, d, t, blit) {
    inA(); show(dog, 3.4, 0, lerp(-1.6, -0.4, K(lt, d)), { pose: 'walk', phase: t * 9, stripes: 1, mood: 'proud', look: [0, 0] });
    shoot([dog], V3(2.8, 0.55, 2.6), V3(2.9, 0.6, 2.3), V3(3.75, 0.8, -1.0), null, K(lt, d), { fov: 50 }); blit();
  } });
  // ═════ 23 · The monkeys see stripes... ═════
  add({ id: 'F29', at: cut(23), note: 'monkeys frozen up the palm, eyes huge, sweating', draw(lt, d, t, blit) {
    inA(); [[3, -3.45, 3.1, -2.9, 1], [0, -3.8, 2.4, -3.0, 0], [2, -3.2, 1.9, -2.7, 0]].forEach(([i, x, y, z, h]) => show(mon[i], x, y, z, MON(i, { mood: 'shock', pose: 'sit', sweat: 1, hatOn: h, look: [0.5, 0.8], t })));
    shoot([mon[3], mon[0], mon[2]], V3(-2.6, 2.4, 0.4), V3(-2.8, 2.5, -0.2), V3(-3.5, 2.6, -2.9), null, KI(lt, d), { fov: 52 }); blit();
  } });
  // ═════ 24 · and they're GONE. ═════
  add({ id: 'F30', at: cut(24), note: 'empty palm, leaves falling - the straw hat drops back onto the farmer', draw(lt, d, t, blit) {
    inA(); A.shakePalm(0, t, 1 - clamp(lt)); A.fall(t, V3(-3.3, 3.5, -2.4)); const k = clamp((lt - 0.1) / 0.45), landed = k >= 1;
    show(landed ? a.farmer : a.bald, -2.9, 0, -2.2, { mood: landed ? 'laugh' : 'shock', armL: [140, 20], armR: [140, 20], look: [-0.2, -0.8], blink: 0 });
    shoot([landed ? a.farmer : a.bald], V3(-1.9, 1.2, 1.4), V3(-2.1, 1.35, 1.1), V3(-3.0, 2.2, -2.3), null, K(lt, d), { fov: 56 }); blit();
    if (!landed) { const p = toScreen(V3(-2.95, lerp(4.0, 1.95, k * k), -2.2)); ctx.save(); strawHat(ctx, p[0], p[1], 0.9, Math.sin(lt * 14) * 0.5); ctx.restore(); }
    else burst(540, 330, 'GONE!', pop(lt, 0.55), '#FFE14A', 110, -0.05, INK);
  } });
  // ═════ 25 · Now the whole village is painting their dogs. ═════
  add({ id: 'F31', at: cut(25), note: 'village: a lineup of tiger-striped dogs big in frame, proud owners behind', draw(lt, d, t, blit) {
    inB(); const k = KI(lt, d);
    show(dog2, -0.5, 0, -1.4, { pose: 'sit', stripes: 1, mood: 'proud', fur: '#F2BF5E' });
    show(vdogs[0], 0.45, 0, -1.3, { pose: 'sit', stripes: 1, mood: 'happy', tongue: 1, fur: '#FFFFFF', scale: 0.75 });
    show(vdogs[1], -1.35, 0, -1.8, { pose: 'sit', stripes: 1, mood: 'smug', fur: '#8A5A3A' });
    show(vdogs[2], 1.3, 0, -1.8, { pose: 'sit', stripes: 1, mood: 'happy', tongue: 1, fur: '#E8E0D0', scale: 0.9, wag: Math.sin(t * 12) });
    show(b.nb1, 0.9, 0, -2.8, { mood: 'happy', armL: [40, 30], armR: [130, 20], blink: blink(t) }); show(b.nb2, -1.0, 0, -2.9, { mood: 'proud', armL: [20, 20], armR: [20, 20], blink: blink(t, 1) });
    show(b.farmer, 0.0, 0, -3.0, { mood: 'laugh', armL: [140, 20], armR: [140, 20], blink: blink(t) });
    shoot([dog2, vdogs[0], vdogs[1], vdogs[2], b.nb1, b.nb2, b.farmer], V3(0.3, 1.25, 2.9), V3(0.0, 1.15, 2.4), V3(0, 0.85, -2), null, k, { fov: 54 }); blit();
  } });
  add({ id: 'F32', at: W('painting', 25), note: 'a kid paints stripes on a tiny white puppy, both grinning', draw(lt, d, t, blit) {
    inB(); show(vdogs[2], -0.25, 0, -1.5, { pose: 'sit', stripes: 0.5 + 0.5 * clamp(lt / d), mood: 'happy', tongue: 1, fur: '#FFF6E8', scale: 0.7, look: [0.5, -0.3] });
    show(b.kid, 0.4, 0, -1.7, { mood: 'laugh', armL: [60 + Math.sin(t * 20) * 14, 30], holdL: PROPS.brush, armR: [20, 20], blink: 0, look: [-0.8, 0.5], v: 'k' });
    shoot([vdogs[2], b.kid], V3(0.2, 0.9, 0.6), V3(0.1, 0.88, 0.4), V3(0.05, 0.65, -1.6), null, K(lt, d), { fov: 50 }); blit();
  } });
  cue(W('painting', 25) + 0.2, 'squish', { gain: 0.4 });
  // ═════ 26 · So be honest... ═════
  add({ id: 'F33', at: cut(26), note: 'tiger Bulbul close to camera, smug', draw(lt, d, t, blit) {
    inA(); show(dog, -0.2, 0, -0.3, { pose: 'sit', stripes: 1, mood: 'smug', look: [0, 0], wag: Math.sin(t * 6) * 0.4 });
    shoot([dog], V3(0.0, 0.95, 1.15), V3(-0.05, 0.92, 0.95), V3(-0.1, 0.86, -0.3), null, K(lt, d), { fov: 48 }); blit();
  } });
  // ═════ 27 · could YOUR dog pull off tiger? ═════
  add({ id: 'F34', at: cut(27), note: 'Bulbul and farmer side by side, YES / NO WAY pills', draw(lt, d, t, blit) {
    inA(); const s = W('pull', 27) - L(27);
    show(dog, -0.35, 0, -0.2, { pose: 'sit', stripes: 1, mood: lt > s ? 'roar' : 'proud', open: 1, look: [0, 0] });
    show(a.farmer, 0.55, 0, -0.5, { mood: 'laugh', armL: [100, 20], armR: [150, 20], holdL: PROPS.brush, blink: 0, look: [-0.3, 0], v: 'end' });
    shoot([dog, a.farmer], V3(0.2, 1.05, 2.4), V3(0.15, 1.05, 2.1), V3(0.05, 0.95, -0.3), null, K(lt, d), { fov: 52 }); blit();
    pill('YES', 290, 300, '#2FA34E', '#FFFFFF', pop(lt, 0.1), 80, -0.06); pill('NO WAY', 790, 300, '#E8243C', '#FFFFFF', pop(lt, s), 80, 0.06);
  } });
  return { shots: S, cues: CUES };
}
