// HE PRETENDED NOT TO KNOW HIS OWN FAMILY - sets: P plaza and gate, S station, R the drop
import { ctx, clamp, lerp, eo, eio, eob } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import { Toon, PROPS, INK, drawToon } from './core/toon.js';
import { park, ride, SEAT, V3, rnd } from './parkset.js';
const mix = (a, b, k) => a.clone().lerp(b, k), blink = (t, off = 0) => (((t + off) % 3.3) < 0.12 ? 1 : 0);
const hold = (f) => (g, x, y) => { g.save(); g.translate(x, y); g.strokeStyle = INK; g.lineWidth = 7; g.lineJoin = g.lineCap = 'round'; f(g); g.restore(); };
Object.assign(PROPS, {
  palm: hold((g) => { g.fillStyle = '#F7F7FA'; g.lineWidth = 8; [[-34, -70, -0.35], [-12, -86, -0.1], [12, -86, 0.1], [34, -72, 0.32]].forEach(([x, y, r]) => { g.save(); g.translate(x, -30); g.rotate(r); g.beginPath(); g.roundRect(-12, y + 14, 24, 70, 12); g.fill(); g.stroke(); g.restore(); }); g.save(); g.translate(40, -4); g.rotate(1.0); g.beginPath(); g.roundRect(-12, -52, 24, 60, 12); g.fill(); g.stroke(); g.restore(); g.beginPath(); g.roundRect(-46, -48, 92, 74, 28); g.fill(); g.stroke(); }),
  ropeEnd: hold((g) => { g.strokeStyle = INK; g.lineWidth = 26; const p = () => { g.beginPath(); g.moveTo(0, -20); g.bezierCurveTo(10, 40, -30, 90, 6, 160); g.stroke(); }; p(); g.strokeStyle = '#F2D08A'; g.lineWidth = 14; p(); }),
  whistle2: hold((g) => { g.fillStyle = '#FFC21A'; g.beginPath(); g.arc(0, -26, 26, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.roundRect(-58, -52, 56, 24, 5); g.fill(); g.stroke(); }),
});
PROPS.palm.noDot = true;
const team = { pattern: 'team', body: '#FF7414' }, purp = { pattern: 'team', body: '#7B3FE4', print: ['REAL', 'FAMILY'] };
const LOOK = {
  dad: { ...team, hat: 'quiff', hatCol: '#5A2F1A', extra: ['glasses'] }, mom: { ...team, hat: 'bob', hatCol: '#C2371F', extra: ['blush'] },
  girl: { ...team, hat: 'pigtails', hatCol: '#5A2F1A', band: '#12BFC4', kid: true, extra: ['blush'] }, son: { ...team, hat: 'beanie', hatCol: '#12BFC4', kid: true, extra: ['freckles'] },
  greg: { ...purp, hat: 'visor', hatCol: '#12B565', extra: [] }, gwife: { ...purp, hat: 'bun', hatCol: '#E8B84A', extra: [] }, gkid: { ...purp, hat: 'cap', hatCol: '#FFC21A', kid: true, extra: ['freckles'] }, gold: { ...purp, hat: 'cap', hatCol: '#FFC21A', kid: true, extra: ['beard'], beardCol: '#D9DCE6' },
  lady: { body: '#E8243C', pattern: 'vest', patCol: '#22336E', hat: 'mailcap', hatCol: '#22336E', neck: 'bowtie', neckCol: '#FFC21A', extra: [] },
  s1: { body: '#48B96A', hat: 'cap', hatCol: '#1E7BFF', extra: [] }, s2: { body: '#F26CA7', hat: 'flower', hatCol: '#FFC21A', extra: ['glasses'] }, s3: { body: '#FFFFFF', pattern: 'stripes', patCol: '#1E7BFF', hat: 'boater', hatCol: '#F7D774', extra: [] }, s4: { body: '#FFC21A', hat: 'none', extra: ['mustache'] }, s5: { body: '#1FB5B0', hat: 'bun', hatCol: '#8A8FA6', extra: ['glasses', 'blush'] }, s6: { body: '#A06CE0', hat: 'quiff', hatCol: '#1F1C33', extra: [] },
};
[['#FF8A1E','cap','#1E7BFF'],['#5C8FD6','bob','#1F1C33'],['#F2F2F6','beanie','#E8243C'],['#48B96A','quiff','#C8702F'],['#E8553A','bun','#5A2F1A'],['#FFC21A','boater','#F7D774'],['#A06CE0','bob','#E8B84A'],['#1FB5B0','cap','#F26CA7']].forEach(([b, h, c], i) => { LOOK['f' + i] = { body: b, hat: h, hatCol: c, extra: i % 3 === 1 ? ['glasses'] : [] }; });
const F = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => 'f' + i);
LOOK.fake = { ...LOOK.dad, extra: ['glasses', 'mustache'], mustacheCol: '#14131F', hat: 'bowler', hatCol: '#2A2438', band: '#E8243C' };
export function buildShots(E) {
  const S = [], CUES = []; let pending = null, scene = null;
  const flush = () => { if (pending) { E.render(scene, cam, pending); pending = null; } };
  const add = (id, at, note, fn) => S.push({ id, at, note, draw(lt, d, t, blit) { pending = null; fn(lt, d, t, () => { flush(); blit(); }); flush(); } });
  const cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06), W = (w, l) => Wd(w, l) - 0.05, nth = (l, k) => T.words.filter((w) => w.line === l)[k].s - 0.05;
  const cam = camera(50), Pk = park(E), St = ride(E, 'station'), Dr = ride(E, 'drop');
  const shoot = (ps, from, to, a1, a2, k, o = {}) => { const f = o.fov || 50; if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); } cam.position.copy(to ? mix(from, to, k) : from); const tg = (a2 ? mix(a1, a2, k) : a1).clone(); if (scene === Pk.scene) Pk.ropes.rotation.y = o.turn || 0; if (o.turn) { const ax = V3(0, 1, 0); cam.position.applyAxisAngle(ax, o.turn); tg.applyAxisAngle(ax, o.turn); ps.forEach((q) => q.group.position.applyAxisAngle(ax, o.turn)); } cam.up.set(0, 1, 0); cam.lookAt(tg); if (o.roll) cam.rotateZ(o.roll); ps.forEach((p) => p.face(cam)); if (scene === Pk.scene) Pk.faceCrowd(cam); pending = { exposure: 1.2, sat: 1.18, warm: 0.02, bloom: 0.05, aperture: 0.0004, maxblur: 0.004, ...o, focus: o.focus ?? cam.position.distanceTo(tg) }; };
  const pool = {}; const mk = (X, names) => { const o = {}; names.forEach((k) => { o[k] = new Toon({ ...LOOK[k], extra: [...LOOK[k].extra] }, { height: 1.75, res: (k[0] === 's' || k[0] === 'f') && k.length === 2 ? 1 : 2 }); X.scene.add(o[k].group); }); return o; };
  const p = mk(Pk, ['dad', 'fake', 'mom', 'girl', 'son', 'greg', 'gwife', 'gkid', 'gold', 'lady']), s = mk(St, ['dad', 'fake', 'mom', 'girl', 'son', 'lady', 's1', 's2', 's3', 's4', 's5', 's6', ...F]), r = mk(Dr, ['dad', 'fake', 'mom', 'girl', 'son', 's1', 's2', 's3', 's4', 's5', 's6', ...F]);
  const go = (X, ps, t) => { scene = X.scene; X.reset(t); Object.values(ps).forEach((q) => { q.group.visible = false; q.group.scale.setScalar(1); q.blob.visible = true; q.group.rotation.set(0, 0, 0); }); };
  const show = (q, x, y, z, st, sc = 1, blob = true) => { q.group.visible = true; q.group.scale.setScalar(sc); q.at(x, y, z); q.blob.visible = blob; q.set(st); return q; };
  const vis = (o) => Object.values(o).filter((q) => q.group.visible);
  const K = (lt, d) => eo(clamp(lt / d)), KI = (lt, d) => eio(clamp(lt / d)), lin = (lt, d) => clamp(lt / d), pop = (lt, dd = 0) => eob(clamp((lt - dd) / 0.18));
  const pill = (text, x, y, bg = '#FFE14A', fg = INK, sc = 1, size = 64, rot = 0) => { if (sc <= 0.01) return; ctx.save(); ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(text).width + size * 1.1; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 6, -size * 0.72, w, size * 1.5, size * 0.75); ctx.fill(); ctx.fillStyle = bg; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(-w / 2, -size * 0.8, w, size * 1.5, size * 0.75); ctx.fill(); ctx.stroke(); ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, -size * 0.05); ctx.restore(); };
  const bubble = (lines, x, y, tx, ty, sc = 1, size = 84) => { if (sc <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.font = `900 ${size}px Inter`; const w = Math.max(...lines.map((l) => ctx.measureText(l).width)) + 90, h = lines.length * size * 1.12 + 60; ctx.lineJoin = 'round'; ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.fillStyle = '#FFFFFF'; const pth = () => { ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 60); }; const tl = () => { ctx.beginPath(); ctx.moveTo(tx - x - 34 + (x - tx) * 0.3, h / 2 - 8); ctx.lineTo(tx - x, ty - y); ctx.lineTo(tx - x + 40 + (x - tx) * 0.3, h / 2 - 8); }; pth(); ctx.stroke(); tl(); ctx.stroke(); pth(); ctx.fill(); tl(); ctx.fill(); ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; lines.forEach((l, i) => ctx.fillText(l, 0, (i - (lines.length - 1) / 2) * size * 1.12)); ctx.restore(); };
  const speed = (t, k = 1) => { ctx.save(); ctx.strokeStyle = `rgba(255,255,255,${0.75 * k})`; ctx.lineCap = 'round'; for (let i = 0; i < 26; i++) { const a = rnd(i) * 6.283, u = (rnd(i * 3) + t * 2.6) % 1, q0 = 620 + u * 700, q1 = q0 + 90 + rnd(i * 7) * 130; ctx.lineWidth = 5 + rnd(i * 5) * 7; ctx.beginPath(); ctx.moveTo(540 + Math.cos(a) * q0 * 0.7, 900 + Math.sin(a) * q0); ctx.lineTo(540 + Math.cos(a) * q1 * 0.7, 900 + Math.sin(a) * q1); ctx.stroke(); } ctx.restore(); };
  const up = (t, i = 0, o = {}) => ({ mood: 'laugh', armL: [160 + Math.sin(t * 19 + i) * 12, 10], armR: [160 - Math.sin(t * 17 + i) * 12, 10], bob: Math.sin(t * 30 + i * 2) * 5, lean: Math.sin(t * 9 + i) * 4, ...o });
  const calm = (t, i = 0, o = {}) => ({ mood: 'neutral', armL: [20, 60], armR: [20, 60], blink: blink(t, i), ...o });
  const seat = (o, k, row, i, st) => { const q = SEAT(row, i, LOOK[k].kid); return show(o[k], q.x, q.y, q.z, st, 1, false); };

  /** fill every seat of rows 1 and 2 that is not in skip ('row,seat') with extras holding one pose */
  const fill = (o, st, skip = [], t = 0, amp = 0) => { let n = 0; [1, 2].forEach((ro) => [0, 1, 2, 3].forEach((i) => { if (skip.includes(ro + ',' + i)) return; const q = seat(o, F[n], ro, i, st); q.group.position.y += amp * Math.sin(t * 28 + n * 2); n++; })); };
  const SIT = { mood: 'neutral', armL: [20, 60], armR: [20, 60] }, UP = { mood: 'laugh', armL: [160, 10], armR: [160, 10] };
  // 0 · This dad swears he's NEVER met his own family.
  const fam0 = (t, o = {}) => {
    show(p.dad, 0.42, 0, 0, { mood: 'angry', armL: [66, 34], holdL: PROPS.palm, armR: [30, 90], look: [0.9, -0.5], lean: 5 + Math.sin(t * 10) * 1.5, talk: 0.4 + 0.4 * Math.sin(t * 20), ...o }, 1.3);
    show(p.girl, -0.02, 0, 0.34, { mood: 'sad', armR: [70, 40], armL: [30, 20], look: [0.7, -1], lean: 8 + Math.sin(t * 9) * 3 }, 0.97);
    show(p.mom, -0.8, 0, -0.75, { mood: 'shock', armL: [30, 120], armR: [72, 8], look: [0.9, 0], lean: 3 }, 1.2); show(p.son, -0.78, 0, 0.05, { mood: 'worried', armL: [15, 10], armR: [74, 20], look: [1, -0.7] }, 1.0);
  };
  add('F00', 0, 'FRAME 0: dad blocks his own identical-shirted family, girl clings to his leg', (lt, d, t, blit) => {
    go(Pk, p, t); fam0(t); shoot(vis(p), V3(-0.1, 1.6, 4.7), V3(-0.05, 1.55, 4.25), V3(-0.05, 1.42, 0), null, lin(lt, d), { fov: 50 }); blit(); bubble(["I DON'T", 'KNOW THEM!'], 325, 330, 690, 600, 1 + 0.02 * Math.sin(t * 16), 72);
  }); cue(0.05, 'gasp', { dur: 0.5, gain: 0.5 });
  add('F01', W('never', 0) - 0.02, 'close: girl looks up, he looks away whistling', (lt, d, t, blit) => {
    go(Pk, p, t); fam0(t, { mood: 'smug', talk: 0, armL: [12, 10], holdL: null, look: [0.9, -0.9] }); p.son.group.visible = p.mom.group.visible = false; shoot(vis(p), V3(0.1, 1.55, 3.6), V3(0.12, 1.5, 3.0), V3(0.24, 1.35, 0), null, K(lt, d), { fov: 50 }); blit();
  });
  add('F02', W('own', 0), 'mom and kids, three identical shirts, betrayed', (lt, d, t, blit) => {
    go(Pk, p, t); show(p.mom, 0, 0, -0.3, { mood: 'shock', armL: [30, 125], armR: [30, 125], talk: 0.6 }, 1.2); show(p.girl, -0.48, 0, 0.2, { mood: 'sad', look: [0.4, -0.6], lean: -3 }, 1.1); show(p.son, 0.5, 0, 0.2, { mood: 'worried', look: [-0.4, -0.6], armL: [60, 100], armR: [60, 100] }, 1.1); shoot(vis(p), V3(0, 1.3, 4.0), V3(0, 1.35, 3.4), V3(0, 1.28, 0), null, K(lt, d), { turn: 0.62 }); blit();
  }); cue(W('own', 0) + 0.1, 'boing', { gain: 0.6 });
  // 1 · Same shirts.
  add('F03', cut(1), 'four shirts in a row, camera slides', (lt, d, t, blit) => {
    go(Pk, p, t); [['dad', -0.85, 1.12], ['mom', -0.3, 1.12], ['girl', 0.28, 1.42], ['son', 0.86, 1.42]].forEach(([k, x, sc], i) => show(p[k], x, LOOK[k].kid ? 0 : 0, 0, { mood: ['smug', 'smug', 'happy', 'happy'][i], look: [i ? -0.9 : 0.9, 0], armL: [10, 8], armR: [10, 8], bob: -Math.abs(Math.sin(t * 9 + i)) * 8 }, sc)); const x = lerp(-0.62, 0.6, KI(lt, d)); shoot(vis(p), V3(x * 0.8, 1.35, 3.7), null, V3(x * 0.8, 1.3, 0), null, 0, { fov: 46 }); blit(); for (let i = 0; i < 1; i++) pill('SAME. SAME.', 540, 230, '#FFFFFF', INK, pop(lt, 0.08), 96, -0.03);
  }); [0.05, 0.24, 0.43, 0.6].forEach((x) => cue(cut(1) + x, 'pop', { gain: 0.6 }));
  // 2 · "Total coincidence."
  add('F04', cut(2), 'dad shrugs, sweating', (lt, d, t, blit) => {
    go(Pk, p, t); show(p.dad, -0.2, 0, 0, { mood: 'worried', armL: [50, 85], armR: [25, 125], bob: Math.sin(lt * 9) * 8, look: [Math.sin(t * 6) > 0 ? 0.9 : -0.9, 0], talk: 0.4 + 0.4 * Math.sin(t * 20) }, 1.25); show(p.girl, 0.8, 0, -0.35, { mood: 'sly', look: [-1, -0.6], armR: [10, 8] }, 1.15); shoot(vis(p), V3(0.35, 1.8, 3.4), V3(0.25, 1.85, 2.8), V3(0.18, 1.62, 0), null, K(lt, d), { turn: -0.62 }); blit();
  });
  // 3 · His own wife?
  add('F05', cut(3), 'handshake: he offers a hand to his wife', (lt, d, t, blit) => {
    go(Pk, p, t); const a = Math.sin(t * 20) * 7; show(p.dad, -0.55, 0, 0, { mood: 'neutral', armR: [58 + a, 22], armL: [10, 8], look: [0.9, 0] }, 1.2); show(p.mom, 0.55, 0, 0, { mood: 'smug', armL: [58 + a, 22], armR: [40, 105], look: [-0.9, 0] }, 1.2); shoot(vis(p), V3(-0.5, 1.7, 4.6), V3(-0.2, 1.65, 4.1), V3(0, 1.4, 0), null, K(lt, d)); blit();
  });
  add('F06', cut(4), 'mom: And YOU are?', (lt, d, t, blit) => {
    go(Pk, p, t); show(p.dad, -0.78, 0, -0.05, { mood: 'neutral', armR: [58 + Math.sin(t * 20) * 6, 22], armL: [10, 8], look: [0.9, 0] }, 1.2); show(p.mom, 0.3, 0, 0, { mood: 'sly', armL: [58 + Math.sin(t * 20) * 6, 22], armR: [40, 105], look: [-0.9, 0], talk: 0.3 + 0.4 * Math.abs(Math.sin(t * 16)) }, 1.25); shoot(vis(p), V3(-0.35, 1.75, 4.6), V3(-0.15, 1.8, 4.0), V3(-0.18, 1.5, 0), V3(-0.12, 1.53, 0), K(lt, d), { turn: 0.6 }); blit();
  }); cue(cut(4) + 0.05, 'pop', { gain: 0.5 });
  // 5 · Because the line for this coaster...
  add('F07', cut(5), 'the coaster: train screams round the loop', (lt, d, t, blit) => {
    go(Pk, p, t); Pk.ride(lt * 1.1 + 3.6); shoot([], V3(3.4, 5.6, -10.5), V3(4.6, 5.8, -12.5), V3(7.6, 7.2, -24), V3(8.6, 7.0, -24), K(lt, d), { fov: 56, aperture: 0 }); blit();
  }); cue(cut(5) + 0.05, 'rumble', { dur: 1.5, gain: 0.7 }); cue(cut(5) + 0.35, 'shriek', { gain: 0.5 });
  // 6 · is two HOURS.
  add('F08', cut(6), 'crane up over a queue that never ends, sign 2 HOURS', (lt, d, t, blit) => {
    go(Pk, p, t); shoot([], V3(-1.0, 2.6, 0.4), V3(-1.0, 3.5, 1.6), V3(-1.05, 2.6, -5), V3(-1.0, 2.25, -5), K(lt, d), { fov: 58, aperture: 0 }); blit();
  }); cue(W('two', 6), 'slam', { gain: 0.7 });
  // 7 · So Greg ropes HIS family together.
  const gang = (t, o = {}) => {
    show(p.greg, -0.02, 0, 0, { mood: 'proud', armL: [40, 100], armR: [92, 20], holdR: PROPS.ropeEnd, ...o.greg }, 1.22); show(p.gwife, -0.8, 0, -0.3, { mood: 'tired', armL: [6, 4], armR: [6, 4], look: [0.6, 0], ...o.w }, 1.15); show(o.old ? p.gold : p.gkid, 0.76, 0, 0.1, { mood: 'tired', armL: [6, 4], armR: [6, 4], look: [-0.5, -0.4], ...o.k }, 1.12);
    if (o.rope !== false) [0.78, 0.92, 1.06].forEach((y, i) => { const j = Math.sin(t * 18 + i) * 0.012 * (o.pull || 0); Pk.rope([V3(-1.1, y + 0.05, -0.35), V3(-0.95, y, 0.02), V3(-0.5, y - 0.03 + j, 0.14), V3(0, y + 0.03, 0.26), V3(0.45, y - 0.12 + j, 0.34), V3(0.95, y - 0.2, 0.36), V3(1.15, y - 0.18, -0.05)], 0.045); });
  };
  add('F09', cut(7), 'Greg winds the rope round his miserable family', (lt, d, t, blit) => {
    go(Pk, p, t); gang(t, { pull: 1, greg: { lean: Math.sin(t * 14) * 4 } }); shoot(vis(p), V3(0.7, 1.7, 5.1), V3(0.3, 1.6, 4.5), V3(0, 1.3, 0), null, K(lt, d)); blit();
  }); cue(cut(7) + 0.3, 'rustle', { dur: 0.7, gain: 0.8 });
  add('F10', W('family', 7), 'YANK: the knot goes tight, everyone squeaks', (lt, d, t, blit) => {
    go(Pk, p, t); const q = Math.sin(clamp(lt / 0.3) * 3.14) * 0.06; gang(t, { pull: 3, greg: { armR: [120, 10], lean: -9 }, w: { mood: 'shock', squash: -q }, k: { mood: 'shock', squash: -q } }); shoot(vis(p), V3(-0.4, 1.3, 3.5), V3(-0.2, 1.3, 3.1), V3(0, 1.25, 0), null, K(lt, d), { turn: -0.6 }); blit();
  }); cue(W('family', 7) + 0.03, 'squeak', { gain: 0.9 });
  // 8 · "REAL families WAIT together!"
  add('F11', cut(8), 'Greg preaches into the lens, finger up', (lt, d, t, blit) => {
    go(Pk, p, t); show(p.greg, 0, 0, 0, { mood: 'angry', talk: 0.5 + 0.5 * Math.sin(t * 21), armR: [150 + Math.sin(t * 12) * 10, 10], armL: [40, 100], lean: Math.sin(t * 7) * 4 }, 1.25); show(p.gwife, -0.85, 0, -0.6, { mood: 'tired', look: [0.7, 0] }, 1.15); show(p.gkid, 0.72, 0, -0.35, { mood: 'tired', look: [-0.6, -0.5] }, 1.1); shoot(vis(p), V3(0.25, 1.15, 3.6), V3(0.1, 1.2, 2.9), V3(0, 1.62, 0), null, K(lt, d), { turn: -0.6 }); blit();
  });
  add('F12', W('together', 8), 'behind him dad tiptoes the other way', (lt, d, t, blit) => {
    go(Pk, p, t); const x = lerp(0.1, 1.15, lin(lt, d)); show(p.greg, -0.62, 0, 0, { mood: 'proud', armL: [40, 105], armR: [40, 105], blink: 1 }, 1.2); show(p.dad, x, 0, -1.7, { mood: 'sly', legs: 'walk', phase: t * 12, armL: [40, 100], armR: [40, 100], look: [-0.9, 0], bob: -Math.abs(Math.sin(t * 12)) * 12 }, 1.15); shoot(vis(p), V3(0.1, 2.0, 4.3), V3(0.15, 2.0, 3.9), V3(0.05, 1.7, -1), null, K(lt, d), { fov: 54 }); blit();
  }); [0.05, 0.25, 0.45].forEach((x) => cue(W('together', 8) + x, 'tock', { gain: 0.6 }));
  // 9 · But every row has four seats. Three people...
  add('F13', cut(9), 'station: the monster train rolls in, four seats per row', (lt, d, t, blit) => {
    go(St, s, t); ['s2', 's4', 's5'].forEach((k, i) => seat(s, k, 0, [0, 1, 3][i], calm(t, i))); fill(s, SIT); shoot(vis(s), V3(0.2, 1.6, 6.4), V3(0.1, 1.65, 5.2), V3(0, 1.0, -0.5), null, K(lt, d), { fov: 52 }); blit(); const n = Math.min(4, Math.floor(clamp((t - W('four', 9)) / 0.45) * 4) + (t > W('four', 9) ? 1 : 0)); if (n > 0) pill(n + (n > 1 ? ' SEATS' : ' SEAT'), 540, 260, '#FFFFFF', INK, 1, 104, -0.02);
  }); cue(cut(9), 'chug', { dur: 0.8, gain: 0.7 }); [0, 0.13, 0.26, 0.39].forEach((x) => cue(W('four', 9) + x, 'tock', { gain: 0.8 }));
  add('F14', W('three', 9), 'count heads: 1, 2, 3', (lt, d, t, blit) => {
    go(St, s, t); fill(s, SIT); ['s2', 's4', 's5'].forEach((k, i) => seat(s, k, 0, [0, 1, 3][i], calm(t, i, { look: [i === 2 ? -0.8 : 0.8, 0.2] }))); shoot(vis(s), V3(-0.3, 1.5, 4.9), V3(-0.1, 1.5, 4.7), V3(0, 1.15, -0.4), null, K(lt, d), { fov: 48 }); blit(); [0, 1, 3].forEach((i, k) => { const v = SEAT(0, i).add(V3(0, 2.05, 0)).project(cam); pill(String(k + 1), (v.x * 0.5 + 0.5) * 1080, (0.5 - v.y * 0.5) * 1920 - 40, '#FFFFFF', INK, pop(lt, 0.05 + k * 0.17), 84); });
  }); [0.05, 0.22, 0.39].forEach((x) => cue(W('three', 9) + x, 'pop', { gain: 0.7 }));
  // 10 · one goes up EMPTY.
  add('F15', cut(10), 'the empty seat glows', (lt, d, t, blit) => {
    go(St, s, t); fill(s, SIT); ['s2', 's4', 's5'].forEach((k, i) => seat(s, k, 0, [0, 1, 3][i], { mood: 'worried', armL: [20, 60], armR: [20, 60], look: [i === 2 ? -1 : 1, 0.3] })); const q = SEAT(0, 2); St.hole.visible = true; St.hole.position.set(q.x, 1.05, -0.62); St.hole.material.opacity = 0.75 + 0.25 * Math.sin(t * 12); shoot(vis(s), V3(0.3, 1.45, 3.9), V3(0.34, 1.4, 3.1), V3(0.2, 1.1, -0.4), V3(0.34, 1.05, -0.4), K(lt, d), { fov: 48 }); blit(); pill('EMPTY!', 560, 330, '#E8243C', '#FFFFFF', pop(lt, 0.3), 130, -0.05);
  }); cue(W('empty', 10), 'ding', { gain: 0.9 });
  // 11 · So there's a second line, for people riding ALONE,
  add('F16', cut(11), 'mom strolls through the green gate, no queue at all', (lt, d, t, blit) => {
    go(Pk, p, t); show(p.mom, 1.05, 0, lerp(-0.7, -3.6, lin(lt, d)), { mood: 'smug', legs: 'walk', phase: t * 12, armL: [20, 10], armR: [20, 10], look: [-0.8, 0], bob: -Math.abs(Math.sin(t * 12)) * 10 }, 1.1); shoot(vis(p), V3(-0.7, 2.0, 2.4), V3(0.75, 2.1, 1.6), V3(-0.2, 2.5, -4), V3(0.9, 2.55, -4), KI(lt, d), { fov: 58, aperture: 0 }); blit();
  }); cue(cut(11) + 0.3, 'sparkle', { dur: 0.7, gain: 0.6 });
  add('F17', W('people', 11), 'one stranger strolls through past the stuck crowd', (lt, d, t, blit) => {
    go(Pk, p, t); show(p.mom, 1.05, 0, lerp(-3.6, -5.8, lin(lt, d)), { mood: 'smug', legs: 'walk', phase: t * 12, armL: [20, 10], armR: [115, 20 + Math.sin(t * 16) * 20], look: [-0.8, 0], bob: -Math.abs(Math.sin(t * 12)) * 10 }, 1.1); shoot(vis(p), V3(1.2, 1.9, 0.6), V3(1.1, 1.8, -0.8), V3(0.35, 1.5, -5.5), null, lin(lt, d), { fov: 54 }); blit();
  });
  // 12 · to plug the holes.
  add('F18', cut(12), 'mom drops into the hole: PLOP', (lt, d, t, blit) => {
    go(St, s, t); fill(s, SIT); ['s2', 's4', 's5'].forEach((k, i) => seat(s, k, 0, [0, 1, 3][i], { mood: lt > 0.35 ? 'shock' : 'neutral', armL: [20, 60], armR: [20, 60], look: [i === 2 ? -1 : 1, -0.4] })); const u = clamp((lt - 0.05) / 0.32), q = SEAT(0, 2); St.hole.visible = u < 1; St.hole.position.set(q.x, 1.05, -0.62); show(s.mom, q.x, q.y + (1 - eob(u)) * 1.9, q.z, u < 1 ? { mood: 'happy', armL: [150, 10], armR: [150, 10] } : { mood: 'smug', armL: [30, 60], armR: [120, 30 + Math.sin(t * 16) * 20], squash: -0.08 * Math.exp(-(lt - 0.37) * 9) }, 1, false); shoot(vis(s), V3(0.1, 1.5, 4.8), V3(0.15, 1.45, 4.3), V3(0.1, 1.2, -0.4), null, K(lt, d), { fov: 48 }); blit();
  }); cue(W('plug', 12) + 0.1, 'plop', { gain: 1 });
  // 13 · And suddenly? This dad's VERY alone.
  add('F19', cut(13), 'the whole family strolls to the green lane pretending not to notice each other', (lt, d, t, blit) => {
    go(Pk, p, t); [['dad', 0.55, -0.4, 1.15], ['mom', 1.35, -1.3, 1.15], ['girl', 0.05, 0.5, 1.1], ['son', 1.15, 0.35, 1.1]].forEach(([k, x, z, sc], i) => show(p[k], x, 0, z - lin(lt, d) * 0.7, { mood: ['smug', 'sly', 'smug', 'sly'][i], legs: 'walk', phase: t * 11 + i, armL: [22, 20], armR: [22, 20], look: [[-0.9, -0.6], [0.9, -0.6], [-1, 0], [1, 0]][i], bob: -Math.abs(Math.sin(t * 11 + i)) * 10 }, sc)); shoot(vis(p), V3(0.4, 2.3, 5.4), V3(0.55, 2.2, 4.6), V3(0.65, 1.75, -1.5), null, K(lt, d), { fov: 54 }); blit();
  });
  add('F20', W('this', 13), 'dad alone, wiping one fake tear', (lt, d, t, blit) => {
    go(Pk, p, t); show(p.dad, 0, 0, 0, { mood: 'sad', armR: [70, 110], armL: [10, 8], look: [0, -0.8], tears: 1, bob: Math.sin(t * 8) * 4 }, 1.25); show(p.girl, -0.6, 0, -1.3, { mood: 'laugh', armL: [20, 10], armR: [120, 60] }, 1.1); shoot(vis(p), V3(-0.25, 1.75, 3.5), V3(-0.1, 1.8, 2.6), V3(-0.02, 1.65, 0), null, K(lt, d), { turn: 0.62 }); blit();
  });
  // 14 · Ride one. Ride two. Ride FIVE!
  const drop = (t, who, strangers, n, o = {}) => { go(Dr, r, t); const a = [0, 1, 2, 3].filter((i) => i !== who[1]); seat(r, who[0], 0, who[1], { ...up(t, 9), ...(who[2] || {}) }); strangers.forEach((k, i) => seat(r, k, 0, a[i], up(t, i, i === 1 ? { mood: 'shock', scream: 1 } : {}))); fill(r, UP, o.skip || [], t, 0.02); };
  const rideShot = (id, at, note, who, str, n, pose, roll) => add(id, at, note, (lt, d, t, blit) => {
    drop(t, who, str, n); shoot(vis(r), pose[0], pose[1], pose[2], null, lin(lt, d), { fov: 54, roll: roll + Math.sin(t * 17) * 0.02 }); blit(); speed(t); pill('RIDE ' + n, 540, 230, '#FFE14A', INK, pop(lt, 0), 130, -0.04);
  });
  rideShot('F21', cut(14), 'the drop, dad screaming with joy among strangers', ['dad', 1], ['s2', 's4', 's3'], 1, [V3(0.6, 0.9, 4.6), V3(0.4, 0.8, 3.9), V3(0, 1.3, -0.4)], 0.05);
  rideShot('F22', nth(14, 2), 'girl between two strangers', ['girl', 2], ['s4', 's1', 's5'], 2, [V3(-0.6, 1.3, 4.0), V3(-0.4, 1.2, 3.5), V3(0.2, 1.25, -0.4)], -0.08);
  rideShot('F23', nth(14, 4), 'son and mom in different rows', ['son', 0], ['s5', 's2', 's6'], 5, [V3(0.7, 1.8, 4.4), V3(0.5, 1.5, 3.7), V3(-0.15, 1.3, -0.4)], 0.09);
  cue(cut(14), 'rumble', { dur: 1.6, gain: 0.8 }); [cut(14) + 0.02, nth(14, 2), nth(14, 4)].forEach((x) => cue(x, 'shriek', { gain: 0.6 })); [cut(14), nth(14, 2), nth(14, 4)].forEach((x) => cue(x, 'ding', { gain: 0.6 }));
  // 15 · Greg's moved... nine feet.
  add('F24', cut(15), 'Greg shuffles one step; his kid has grown a grey beard', (lt, d, t, blit) => {
    go(Pk, p, t); const st = lt > 0.35 && lt < 0.6; gang(t, { old: true, greg: { mood: 'worried', sweat: 1, legs: st ? 'walk' : 'stand', phase: t * 12, armR: [10, 8], armL: [10, 8], holdR: null }, k: { mood: 'sad' } }); shoot(vis(p), V3(0.9, 1.5, 4.4), V3(0.6, 1.45, 4.0), V3(0.12, 1.25, 0), null, K(lt, d), { turn: -0.5 }); blit();
  }); cue(cut(15), 'crickets', { dur: 1.4, gain: 1 });
  add('F25', W('nine', 15), 'tape measure on the floor: 9 FT', (lt, d, t, blit) => {
    go(Pk, p, t); gang(t, { old: true, greg: { mood: 'tired', armR: [10, 8], armL: [10, 8], holdR: null, look: [0, 0.9] } }); const k = eo(clamp(lt / 0.3)); Pk.tape.visible = true; Pk.tape.rotation.y = Math.PI / 2; Pk.tape.scale.set(2.75 * k + 0.01, 1, 1.6); Pk.tape.position.set(0.1, 0.03, 0.55 + 1.37 * k); shoot(vis(p), V3(1.0, 3.3, 5.4), V3(0.8, 3.1, 5.0), V3(0.05, 0.95, 0.9), null, K(lt, d), { fov: 50 }); blit(); pill('9 FT', 600, 260, '#FFD21F', INK, pop(lt, 0.12), 140, 0.04);
  }); cue(W('nine', 15), 'zip', { gain: 0.9 });
  // 16 · By ride six, he's got a fake moustache.
  add('F26', cut(16), 'dad rides again, very serious', (lt, d, t, blit) => {
    drop(t, ['dad', 2, { mood: 'proud', armL: [20, 60], armR: [20, 60] }], ['s1', 's5', 's6'], 6); shoot(vis(r), V3(-0.4, 1.3, 4.0), V3(0, 1.3, 3.3), V3(0.3, 1.3, -0.4), null, lin(lt, d), { fov: 52, roll: -0.05 + Math.sin(t * 17) * 0.02 }); blit(); speed(t); pill('RIDE 6', 540, 230, '#FFE14A', INK, pop(lt, 0), 130, -0.04);
  }); cue(cut(16), 'ding', { gain: 0.6 }); cue(cut(16), 'rumble', { dur: 0.8, gain: 0.6 });
  add('F27', W("he's", 16), 'turns to us: bowler hat and huge moustache', (lt, d, t, blit) => {
    go(Pk, p, t); show(p.fake, 0, 0, 0, { mood: 'smug', armR: [70, 118], armL: [20, 20], look: [Math.sin(t * 4) * 0.7, 0], lean: Math.sin(t * 5) * 3 }, 1.25); show(p.girl, 0.78, 0, -0.6, { mood: 'laugh', armL: [100, 70], armR: [15, 10] }, 1.15); shoot(vis(p), V3(0.3, 1.8, 3.8), V3(0.1, 1.85, 2.5), V3(0.08, 1.7, 0), null, eo(clamp(lt / 0.5)), { fov: 48, turn: -0.62 }); blit();
  }); cue(W('fake', 16), 'boing', { gain: 0.8 });
  // 17 · "Sir. It's the same SHIRT."
  add('F28', cut(17), 'ride lady, dead eyes, leans in', (lt, d, t, blit) => {
    go(St, s, t); show(s.fake, -0.62, -0.3, 1.2, { mood: 'worried', armL: [10, 8], armR: [10, 8], look: [0.9, 0] }, 1.15, false); show(s.lady, 0.42, -0.3, 1.0, { mood: 'tired', armL: [20, 30], armR: [40, 105], look: [-0.9, 0], lean: -4 - 6 * K(lt, 0.4), talk: 0.25 + 0.35 * Math.abs(Math.sin(t * 15)) }, 1.2, false); shoot(vis(s), V3(0.4, 1.45, 5.0), V3(0.2, 1.4, 4.4), V3(-0.05, 1.2, 1), null, K(lt, d), { fov: 48 }); blit();
  }); cue(cut(17), 'crickets', { dur: 0.6, gain: 0.8 });
  add('F29', W('same', 17), 'her finger on BEST FAMILY EVER', (lt, d, t, blit) => {
    go(St, s, t); show(s.fake, 0, -0.3, 1.2, { mood: 'shock', armL: [12, 10], armR: [12, 10], look: [0.3, 1], sweat: 1 }, 1.25, false); show(s.girl, -0.8, -0.3, 0.5, { mood: 'shock', look: [0.9, 0] }, 1.15, false); show(s.son, 0.82, -0.3, 0.5, { mood: 'shock', look: [-0.9, 0] }, 1.15, false); shoot(vis(s), V3(0.2, 1.4, 4.1), V3(0.05, 1.2, 3.4), V3(0, 1.2, 1.2), null, K(lt, d), { fov: 48 }); blit(); const v = V3(0.12, 0.98, 1.25).project(cam), jx = Math.sin(t * 22) * 14, x = (v.x * 0.5 + 0.5) * 1080 + 70 + jx, y = (0.5 - v.y * 0.5) * 1920; ctx.save(); ctx.translate(x, y); ctx.rotate(0.25); ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 64; ctx.beginPath(); ctx.moveTo(60, 0); ctx.lineTo(700, 0); ctx.stroke(); ctx.strokeStyle = '#E8243C'; ctx.lineWidth = 44; ctx.beginPath(); ctx.moveTo(190, 0); ctx.lineTo(700, 0); ctx.stroke(); ctx.fillStyle = '#F7F7FA'; ctx.strokeStyle = INK; ctx.lineWidth = 11; ctx.beginPath(); ctx.roundRect(-20, -22, 130, 44, 22); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.roundRect(70, -52, 120, 104, 34); ctx.fill(); ctx.stroke(); ctx.restore();
  }); [0.02, 0.25, 0.48].forEach((x) => cue(W('same', 17) + x, 'tock', { gain: 0.9 }));
  // 18 · "We don't CARE. You just can't sit together."
  add('F30', cut(18), 'ride lady shrugs', (lt, d, t, blit) => {
    go(St, s, t); show(s.lady, 0, -0.3, 1.2, { mood: 'tired', armL: [58, 80], armR: [58, 80], talk: 0.3 + 0.4 * Math.abs(Math.sin(t * 15)), bob: -8 * Math.sin(clamp(lt / 0.4) * 3.1) }, 1.25, false); shoot(vis(s), V3(-0.3, 1.5, 4.0), V3(-0.1, 1.55, 3.3), V3(0, 1.35, 1.2), null, K(lt, d), { fov: 48 }); blit();
  });
  add('F31', W('you', 18), 'she points each of them to a different row', (lt, d, t, blit) => {
    go(St, s, t); const n = Math.floor(lt / 0.3); [['fake', 0, 1], ['girl', 1, 2], ['son', 2, 0], ['mom', 2, 3]].forEach(([k, ro, i], j) => { if (n >= j) seat(s, k, ro, i, { mood: 'happy', armL: [20, 60], armR: [150, 10 + Math.sin(t * 14 + j) * 20] }); }); [['s4', 0, 0], ['s2', 0, 2], ['s5', 0, 3]].forEach(([k, ro, i], j) => seat(s, k, ro, i, calm(t, j))); fill(s, SIT, ['1,2', '2,0', '2,3']); shoot(vis(s), V3(0.2, 2.3, 5.4), V3(0.1, 2.2, 4.7), V3(0, 1.4, -1), null, K(lt, d), { fov: 50 }); blit();
  }); [0, 0.3, 0.6, 0.9].forEach((x) => cue(W('you', 18) + x + 0.02, 'pop', { gain: 0.8 }));
  // 19 · So that whole act... was for NOTHING.
  add('F32', cut(19), 'dad peels the moustache, stares', (lt, d, t, blit) => {
    go(Pk, p, t); const off = lt > 0.75; show(off ? p.dad : p.fake, 0, 0, 0, { mood: off ? 'shock' : 'tired', armR: off ? [40, 60] : [70, 118], armL: [10, 8], look: [0, 0] }, 1.25); shoot(vis(p), V3(0.2, 1.8, 3.3), V3(0.05, 1.85, 2.5), V3(0, 1.75, 0), null, K(lt, d), { fov: 48, turn: 0.62 }); blit();
  }); cue(cut(19) + 0.72, 'squish', { gain: 1 });
  add('F33', W('nothing', 19) - 0.15, 'the family falls about laughing at him', (lt, d, t, blit) => {
    go(Pk, p, t); show(p.dad, 0.35, 0, -0.3, { mood: 'sad', armL: [6, 4], armR: [6, 4] }, 1.2); show(p.mom, -0.62, 0, -0.2, { mood: 'laugh', armL: [35, 70], armR: [92, 10], bob: Math.sin(t * 22) * 8 }, 1.15); show(p.girl, -0.2, 0, 0.5, { mood: 'laugh', armL: [40, 80], armR: [40, 80], bob: Math.sin(t * 24) * 9 }, 1.05); show(p.son, 0.85, 0, 0.3, { mood: 'laugh', armL: [95, 10], armR: [40, 80], bob: Math.sin(t * 20 + 1) * 9 }, 1.05); shoot(vis(p), V3(-0.2, 1.6, 4.7), V3(0, 1.55, 4.2), V3(0.08, 1.35, 0), null, K(lt, d), { turn: 0.62 }); blit();
  });
  // 20 · Nine rides each. ONE family photo.
  const photo = (x, y, w, h, who, slot, str, rot, sc, t) => { if (sc <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(-w / 2 + 12, -h / 2 + 16, w, h); ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.rect(-w / 2, -h / 2, w, h); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.rect(-w / 2 + 16, -h / 2 + 16, w - 32, h - 32); ctx.clip(); const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, '#2E8FF0'); g.addColorStop(1, '#BFEBFF'); ctx.fillStyle = g; ctx.fillRect(-w, -h, w * 2, h * 2); ctx.strokeStyle = '#F0283C'; ctx.lineWidth = 16; [-70, 70].forEach((k) => { ctx.beginPath(); ctx.moveTo(k * 2.4, h / 2); ctx.quadraticCurveTo(k, 0, k * 0.5 + 60, -h / 2); ctx.stroke(); });
    const a = [0, 1, 2, 3], o = a.filter((i) => i !== slot), order = [...o.map((i, j) => [i, str[j]]), [slot, who]]; order.forEach(([i, k], j) => { const me = k === who, f = 0.44 * w / 480 * (me ? 1.12 : 0.94); ctx.save(); ctx.translate((i - 1.5) * w * 0.235, h * 0.02 - (LOOK[k].kid ? 190 * f : 0)); ctx.scale(f, f); ctx.translate(-256, -330); drawToon(ctx, LOOK[k], me ? { mood: 'laugh', armL: [150, 10], armR: [150, 10] } : { mood: ['shock', 'worried', 'dizzy'][j % 3], scream: j % 3 === 0 ? 1 : 0, armL: [30, 60], armR: [30, 60] }); ctx.restore(); }); ctx.fillStyle = '#12BFC4'; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(-w, h * 0.27, w * 2, h, 0); ctx.fill(); ctx.stroke(); ctx.restore(); };
  const tapeS = (x, y, r0, k) => { if (k <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.rotate(r0); ctx.scale(k, k); ctx.fillStyle = 'rgba(255,240,170,.92)'; ctx.strokeStyle = 'rgba(120,90,30,.6)'; ctx.lineWidth = 4; ctx.fillRect(-80, -26, 160, 52); ctx.strokeRect(-80, -26, 160, 52); ctx.restore(); };
  const PH = [[285, 540, 'dad', 1, ['s2', 's4', 's6'], -0.04], [795, 550, 'mom', 2, ['s1', 's3', 's5'], 0.035], [290, 1035, 'girl', 2, ['s4', 's5', 's1'], 0.03], [790, 1040, 'son', 1, ['s6', 's2', 's3'], -0.035]];
  const wall = (z) => { ctx.translate(540, 960); ctx.scale(z, z); ctx.translate(-540, -960); ctx.fillStyle = '#FFC93A'; ctx.fillRect(-200, -200, 1500, 2400); ctx.fillStyle = '#FFB81F'; for (let i = 0; i < 12; i++) ctx.fillRect(-200 + i * 140, -200, 66, 2400); };
  add('F34', cut(20), 'ride counters tick to nine on the coaster', (lt, d, t, blit) => {
    drop(t, ['mom', 1], ['s6', 's3', 's4'], 9, { skip: ['1,2'] }); seat(r, 'girl', 1, 2, up(t, 3)); shoot(vis(r), V3(0.4, 1.4, 4.4), V3(0.2, 1.3, 3.8), V3(0, 1.4, -0.4), null, lin(lt, d), { fov: 54, roll: 0.06 + Math.sin(t * 17) * 0.02 }); blit(); speed(t); pill('RIDE ' + Math.min(9, 7 + Math.floor(lt / 0.24)), 540, 230, '#FFE14A', INK, 1 + 0.08 * Math.sin(t * 24), 140, -0.04);
  }); cue(cut(20), 'rumble', { dur: 0.9, gain: 0.7 }); [0, 0.24, 0.48].forEach((x) => cue(cut(20) + x, 'ding', { gain: 0.6 }));
  add('F35', W('one', 20), 'four ride photos slap onto the wall, one family member in each', (lt, d, t) => {
    ctx.save(); wall(1 + 0.05 * lin(lt, d)); PH.forEach(([x, y, w, sl, st, ro], i) => { const k = eob(clamp((lt - i * 0.13) / 0.14)); photo(x, y, 510, 480, w, sl, st, ro, lt > i * 0.13 ? 1 + (1 - k) * 0.6 : 0, t); }); const k2 = pop(lt, 0.62); tapeS(540, 540, 0.1, k2); tapeS(540, 1035, -0.08, k2); tapeS(290, 789, 1.5, k2); tapeS(795, 795, 1.62, k2); ctx.restore(); pill('FAMILY PHOTO (SORT OF)', 540, 180, '#FFFFFF', INK, pop(lt, 0.7), 66, -0.02);
  }); [0, 0.13, 0.26, 0.39].forEach((x) => cue(W('one', 20) + x + 0.05, 'stamp', { gain: 0.8 }));
  // 21 · So ask for the single rider line,
  add('F36', cut(21), 'dad points up at the green sign', (lt, d, t, blit) => {
    go(Pk, p, t); show(p.dad, 0.6, 0, -1.7, { mood: 'happy', armR: [35, 100], armL: [150, 12 + Math.sin(t * 12) * 10], look: [0, 0], talk: 0.3 + 0.3 * Math.sin(t * 18) }, 1.2); shoot(vis(p), V3(0.3, 1.9, 3.0), V3(0.6, 2.1, 2.1), V3(0.72, 2.2, -2.5), V3(0.85, 2.35, -2.5), K(lt, d), { fov: 54 }); blit();
  }); cue(W('single', 21), 'ding', { gain: 0.8 });
  // 22 · if your kids can ride alone.
  add('F37', cut(22), 'both kids clear the height ruler', (lt, d, t, blit) => {
    go(Pk, p, t); show(p.girl, -0.34, 0, 0, { mood: 'happy', armR: [12, 8], armL: [160, 10], bob: -Math.abs(Math.sin(t * 10)) * 14 }, 1.25); show(p.son, 0.42, 0, 0, { mood: 'happy', armL: [12, 8], armR: [40, 105], bob: -Math.abs(Math.sin(t * 10 + 1)) * 10 }, 1.25); shoot(vis(p), V3(0.2, 1.3, 4.3), V3(0.1, 1.25, 3.7), V3(0.04, 1.15, 0), null, K(lt, d), { turn: -0.62 }); blit(); pill('✓ OLD ENOUGH', 540, 260, '#12B565', '#FFFFFF', pop(lt, 0.08), 100, -0.02);
  }); cue(cut(22) + 0.1, 'pop', { gain: 0.7 });
  // 23 · And Greg?
  add('F38', cut(23), 'Greg, exhausted, still roped, stares at the green lane', (lt, d, t, blit) => {
    go(Pk, p, t); gang(t, { old: true, greg: { mood: 'tired', armL: [8, 6], armR: [60, 40], look: [1, -0.4] } }); shoot(vis(p), V3(-0.4, 1.7, 4.2), V3(-0.2, 1.65, 3.6), V3(0, 1.42, 0), null, K(lt, d)); blit(); pill('90 MINUTES LATER', 540, 230, '#FFFFFF', INK, pop(lt, 0), 80, -0.02);
  }); cue(cut(23), 'crickets', { dur: 0.7, gain: 0.8 });
  // 24 · He DROPS the rope.
  add('F39', cut(24), 'the rope falls to the ground', (lt, d, t, blit) => {
    go(Pk, p, t); gang(t, { old: true, rope: false, greg: { mood: 'sly', armL: [40, 60], armR: [80, 20], holdR: lt < 0.42 ? PROPS.ropeEnd : null, look: [1, 0] }, w: { mood: 'shock', look: [0.9, 0] }, k: { mood: 'shock', look: [-0.9, -0.3] } }); const y0 = Math.max(0.05, 0.95 - 4.5 * Math.max(0, lt - 0.4) ** 2 * 2); [0, 0.13, 0.25].forEach((dy, i) => { const y = Math.max(0.05 + i * 0.03, y0 + dy - 0.1); Pk.rope([V3(-1.05, y, -0.1), V3(-0.5, y - 0.02, 0.2), V3(0, y, 0.34), V3(0.5, y - 0.02, 0.4), V3(1.1, y, 0.15)], 0.045); }); shoot(vis(p), V3(0.4, 1.4, 4.7), V3(0.3, 1.25, 4.4), V3(0, 1.15, 0), null, K(lt, d)); blit();
  }); cue(W('rope', 24) + 0.05, 'thud', { gain: 0.8 });
  // 25 · "Never seen these people in my LIFE."
  add('F40', cut(25), 'Greg gives the palm to his own family, same pose as frame 0', (lt, d, t, blit) => {
    go(Pk, p, t); show(p.greg, 0.42, 0, 0, { mood: 'angry', armL: [66, 34], holdL: PROPS.palm, armR: [30, 90], look: [0.9, -0.5], lean: 5, talk: 0.4 + 0.4 * Math.sin(t * 20) }, 1.3); show(p.gold, -0.15, 0, 0.34, { mood: 'shock', armR: [70, 26], look: [0.7, -1] }, 1.05); show(p.gwife, -0.72, 0, -0.6, { mood: 'angry', armL: [40, 105], armR: [40, 105], look: [0.9, 0] }, 1.2); shoot(vis(p), V3(-0.15, 1.75, 4.9), V3(-0.08, 1.65, 4.4), V3(-0.05, 1.45, 0), null, K(lt, d)); blit();
  });
  add('F41', W('people', 25), 'he sprints into SINGLE RIDERS, arms up', (lt, d, t, blit) => {
    go(Pk, p, t); show(p.greg, 0.85, 0, lerp(-0.4, -3.4, lin(lt, d)), { mood: 'laugh', legs: 'run', phase: t * 18, armL: [155, 10 + Math.sin(t * 20) * 20], armR: [155, 10 - Math.sin(t * 20) * 20], bob: -Math.abs(Math.sin(t * 18)) * 16 }, 1.2); show(p.gwife, -0.2, 0, -0.2, { mood: 'shock', armL: [30, 125], armR: [92, 10], look: [0.8, 0] }, 1.1); show(p.gold, -0.75, 0, 0.3, { mood: 'shock', armR: [90, 10], look: [0.9, 0] }, 1.1); shoot(vis(p), V3(0.3, 2.0, 4.9), V3(0.45, 2.0, 4.3), V3(0.3, 1.75, -2), null, K(lt, d), { fov: 54 }); blit();
  }); cue(W('people', 25), 'skid', { dur: 0.5, gain: 0.5 }); cue(W('life', 25) + 0.1, 'slam', { gain: 0.5 });
  return { shots: S, cues: CUES };
}
