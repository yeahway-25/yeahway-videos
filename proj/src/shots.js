// WHY DID GRANDPA TURN HIS ORANGE TREES INTO ICE? — shot list. One backyard orchard set (morning / dusk / night);
// every shot poses everyone it needs (frames render out of order), sets the time of day, moves the camera.
import * as THREE from 'three';
import { ctx, clamp, lerp, seg, eo, eio, eob, rnd } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import { Toon, PROPS } from './core/toon.js';
import { orchard, handWorld, V3, GT, KT, SPIGOT } from './sets.js';

const mix = (a, b, k) => a.clone().lerp(b, k);
const talk = (t, on = 1) => (on ? 0.25 + 0.75 * Math.abs(Math.sin(t * 13)) * (0.6 + 0.4 * Math.sin(t * 5.3)) : 0);
const blink = (t, off = 0) => (((t + off) % 3.3) < 0.12 ? 1 : 0);
const Q = new URLSearchParams(location.search);

const LOOK = {
  gramps: { body: '#D8343F', pattern: 'check', patCol: '#A8242F', hat: 'cap', hatCol: '#F28C2E', extra: ['mustache', 'glasses'], neck: 'none' },
  kyle: { body: '#8C6FC9', pattern: 'plain', hat: 'quiff', hatCol: '#4A2E1E', neck: 'none', extra: [] },
};

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => { const dr = o.draw; o.draw = (lt, d, t, blit) => { pending = null; dr(lt, d, t, () => { flush(); blit(); }); flush(); }; S.push(o); return o; }, cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const cam = camera(50);
  const LK = { wide: { bloom: 0.25, aperture: 0.0007, maxblur: 0.006 }, close: { bloom: 0.3, aperture: 0.0022, maxblur: 0.01 }, macro: { bloom: 0.3, bloomThreshold: 0.85, aperture: 0.0006, maxblur: 0.005 } };
  const O = orchard(E), scene = O.scene;
  let pending = null;
  const R0 = E.render.bind(E); E.render = (sc, c, look) => { pending = null; R0(sc, c, look); };
  const shoot = (people, from, to, at, at2, k, look, focus) => {
    const f = look.fov || 50; if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); }
    cam.position.copy(mix(from, to, k)); const tgt = at2 ? mix(at, at2, k) : at; cam.up.set(0, 1, 0); cam.lookAt(tgt); if (look.roll) cam.rotateZ(look.roll);
    people.forEach((p) => p.face(cam));
    pending = { exposure: look.exposure ?? 1.0, ...look, focus: focus ?? cam.position.distanceTo(tgt) };
  };
  const flush = () => { if (pending) E.render(scene, cam, pending); };
  const P = (k, o = {}) => new Toon({ ...LOOK[k], extra: [...(LOOK[k].extra || [])] }, o);
  const gramps = P('gramps', { height: 1.66 }), kyle = P('kyle', { height: 1.8 });
  const ALL = [gramps, kyle]; ALL.forEach((p) => scene.add(p.group));
  const G0 = O.G[0], K0 = O.K[0];
  const canopy = (i = 0) => V3(GT[i][0], 1.75 * GT[i][2], GT[i][1]);
  const kcanopy = (i = 0) => V3(KT[i][0], 1.75 * KT[i][2], KT[i][1]);
  const SPRAY_SPOT = V3(-0.2, 0, 0.55);
  const frontOr = (tree, k = 0) => { const L2 = tree.oranges.map((o) => o.getWorldPosition(V3(0, 0, 0))).filter((p) => p.y > 1.2 && p.y < 2.0).sort((a, b) => b.z - a.z); return L2[Math.min(k, L2.length - 1)]; };
  // base state for every shot
  const base = (mode, o = {}) => {
    O.reset(); O.time(mode, o.frost || 0); O.chair.visible = !!o.chair;
    O.G.forEach((t) => t.setIce(o.ice ?? 0, o.t || 0));
    O.K.forEach((t) => { t.setBlanket(o.blanket ?? 0); t.setFairy(o.fairy ?? 0, o.t || 0); t.setRocks(!!o.rocks); });
    O.heater.set(o.heater || 0);
    ALL.forEach((p) => { p.group.visible = false; p.group.rotation.set(0, 0, 0); p.mesh.rotation.z = 0; p.tint('#FFFFFF'); });
    if (mode === 'night') ALL.forEach((p) => p.tint('#C9D6FF'));
    if (mode === 'dusk') ALL.forEach((p) => p.tint('#FFE6D6'));
  };
  const show = (p, x, z, st) => { p.group.visible = true; p.at(x, 0, z); p.set(st); return p; };
  // gramps spraying from his hand at the tree
  const sprayFrom = (t, to = canopy(0).add(V3(0.62, -0.15, 0.5)), k = 1) => { gramps.face(cam); const h = handWorld(gramps, 'L'); O.spray(true, h.add(V3(0, 0.05, 0)), to, t, k); };
  const SPRAY_ST = (t, o = {}) => ({ mood: 'smug', armL: [95, -10], holdL: PROPS.nozzle, armR: [30, 40], blink: blink(t), look: [-0.5, -0.1], ...o });

  // 2D overlays
  const pill = (text, x, y, bg = '#FFE14A', fg = '#1F1C33', sc = 1, size = 64) => { ctx.save(); ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(text).width + size * 1.1; ctx.translate(x, y); ctx.scale(sc, sc);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 6, -size * 0.72, w, size * 1.5, size * 0.75); ctx.fill(); ctx.fillStyle = bg; ctx.strokeStyle = '#1F1C33'; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(-w / 2, -size * 0.8, w, size * 1.5, size * 0.75); ctx.fill(); ctx.stroke();
    ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, -size * 0.05); ctx.restore(); };
  const sparkle2D = (x, y, s, t, i = 0) => { const k = 0.5 + 0.5 * Math.sin(t * 6 + i * 2); ctx.save(); ctx.translate(x, y); ctx.rotate(t + i); ctx.scale(s * k, s * k); ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); for (let j = 0; j < 8; j++) { const a = j * Math.PI / 4, r = j % 2 ? 10 : 46; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fill(); ctx.restore(); };
  const phoneUI = (x, y, sc, draw) => { ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(-262, -492, 540, 1000, 70); ctx.fill();
    ctx.fillStyle = '#16192A'; ctx.strokeStyle = '#1F1C33'; ctx.lineWidth = 10; ctx.beginPath(); ctx.roundRect(-270, -500, 540, 1000, 70); ctx.fill(); ctx.stroke();
    ctx.save(); ctx.beginPath(); ctx.roundRect(-245, -475, 490, 950, 52); ctx.clip(); draw(); ctx.restore();
    ctx.fillStyle = '#16192A'; ctx.beginPath(); ctx.roundRect(-70, -470, 140, 30, 15); ctx.fill(); ctx.restore(); };
  const thermo = (x, y, h, val, marks, sc = 1) => {   // val in °F, scale 20..40
    const yv = (v) => h / 2 - ((v - 20) / 20) * h;
    ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.lineJoin = 'round';
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.roundRect(-46, -h / 2 - 54, 104, h + 70, 52); ctx.fill();
    ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#1F1C33'; ctx.lineWidth = 10; ctx.beginPath(); ctx.roundRect(-52, -h / 2 - 60, 104, h + 70, 52); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, h / 2 + 50, 74, 0, 7); ctx.fill(); ctx.stroke();
    const col = val >= 32 ? '#2FA3E8' : val >= 28 ? '#F2A23A' : '#E8243C';
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0, h / 2 + 50, 58, 0, 7); ctx.fill(); ctx.fillRect(-22, yv(val), 44, h / 2 + 50 - yv(val));
    marks.forEach(([v, txt, c]) => { ctx.strokeStyle = c; ctx.lineWidth = 8; ctx.setLineDash([18, 10]); ctx.beginPath(); ctx.moveTo(x < 540 ? -70 : -120, yv(v)); ctx.lineTo(x < 540 ? 120 : 70, yv(v)); ctx.stroke(); ctx.setLineDash([]);
      const R = x < 540, tx = R ? 136 : -136; ctx.font = '900 54px Inter'; ctx.textAlign = R ? 'left' : 'right'; ctx.textBaseline = 'middle'; ctx.lineWidth = 12; ctx.strokeStyle = '#1F1C33'; ctx.strokeText(txt, tx, yv(v)); ctx.fillStyle = c; ctx.fillText(txt, tx, yv(v)); });
    ctx.restore(); };
  const heatWaves = (cx, cy, t, k = 1) => { ctx.save(); ctx.lineCap = 'round'; for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.3, r0 = 110 + ((t * 120 + i * 40) % 130); ctx.globalAlpha = k * (1 - ((t * 120 + i * 40) % 130) / 130);
    ctx.strokeStyle = '#FF8A1C'; ctx.lineWidth = 16; ctx.beginPath(); for (let j = 0; j <= 10; j++) { const rr = r0 + j * 9, w = Math.sin(j * 1.2 + t * 8) * 10; ctx.lineTo(cx + Math.cos(a) * rr - Math.sin(a) * w, cy + Math.sin(a) * rr + Math.cos(a) * w); } ctx.stroke(); }
    ctx.restore(); };
  const coldAura = (t, k) => { ctx.save(); const gr = ctx.createRadialGradient(540, 760, 100, 540, 760, 900); gr.addColorStop(0, 'rgba(120,180,255,0)'); gr.addColorStop(1, `rgba(60,110,220,${0.45 * k})`); ctx.fillStyle = gr; ctx.fillRect(0, 0, 1080, 1920); ctx.restore(); };
  const zzz = (x, y, t) => { ctx.save(); ctx.font = '900 70px Inter'; ctx.textAlign = 'center'; ctx.lineWidth = 10; ctx.strokeStyle = '#1F1C33'; ctx.fillStyle = '#FFFFFF'; for (let i = 0; i < 3; i++) { const k = (t * 0.7 + i / 3) % 1; ctx.globalAlpha = 1 - k; ctx.strokeText('Z', x + k * 90 + i * 10, y - k * 200); ctx.fillText('Z', x + k * 90 + i * 10, y - k * 200); } ctx.restore(); };
  const speedLines = (t, k = 1) => { ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineCap = 'round'; ctx.lineWidth = 10; for (let i = 0; i < 8; i++) { const y = 300 + i * 120 + rnd(i) * 60, x = ((t * 1800 + rnd(i * 3) * 1080) % 1400) - 200; ctx.globalAlpha = k * 0.8; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 220, y); ctx.stroke(); } ctx.restore(); };

  // ═════ 0 · FRAME 0: grandpa blasting the hose at his orange tree, already a glittering ice sculpture ═════
  const f0 = { cx: +(Q.get('cx') || 0.05), cy: +(Q.get('cy') || 1.0), cz: +(Q.get('cz') || 2.45), gx: +(Q.get('gx') || -0.12), tx: +(Q.get('tx') || -0.78), ty: +(Q.get('ty') || 1.55), fov: +(Q.get('fov') || 56) };
  add({ id: 'A00', at: 0, note: 'FRAME 0: grandpa (big, smug) spraying the hose at his orange tree, which is already a glittering ice sculpture; bright morning', draw(lt, d, t, blit) {
    base('morning', { ice: 1, t, blanket: 0, frost: 0.55 });
    show(gramps, f0.gx, 0.75, SPRAY_ST(t, { mood: 'laugh', look: [-0.6, -0.2], bob: Math.sin(t * 9) * 6 }));
    const k = eo(clamp(lt / 0.8));
    shoot(ALL, V3(f0.cx, f0.cy, f0.cz), V3(f0.cx - 0.12, f0.cy + 0.05, f0.cz - 0.25), V3(f0.tx, f0.ty, -0.6), null, k, { ...LK.close, fov: f0.fov });
    sprayFrom(t); E.render(scene, cam, { ...LK.close, fov: f0.fov, focus: 1.9 });
    blit(); [[220, 420], [380, 260], [160, 760], [470, 610], [300, 940]].forEach(([x, y], i) => sparkle2D(x, y, 1.1, t, i));
    pill('❄ 25°F', 250, 170, '#FFFFFF', '#1F6FD8', 1, 62);
  } });
  cue(0.0, 'spray', { dur: 2.2, gain: 0.6 }); cue(0.3, 'sparkle', { gain: 0.5 });
  add({ id: 'A01', at: 0.75, note: 'macro glide across iced oranges + icicles, water still splashing', draw(lt, d, t, blit) {
    base('morning', { ice: 1, t, frost: 0.55 });
    const c = canopy(0);
    shoot(ALL, V3(c.x + 1.55, 0.55, c.z + 2.3), V3(c.x + 1.25, 0.6, c.z + 2.0), V3(c.x + 0.55, 1.75, c.z), V3(c.x + 0.75, 1.8, c.z), eo(clamp(lt / d)), { ...LK.wide, fov: 60 });
    O.spray(true, V3(c.x + 1.5, 1.0, c.z + 1.95), c.clone().add(V3(0.6, -0.2, 0.45)), t); E.render(scene, cam, { ...LK.wide, fov: 60, focus: 2.4 });
    blit(); [[300, 500], [760, 380], [620, 900]].forEach(([x, y], i) => sparkle2D(x, y, 1.3, t, i + 3));
  } });
  // ═════ 1-2 · On purpose... but why? ═════
  add({ id: 'A02', at: cut(1), note: '"On purpose..." grandpa close-up, sly wink, keeps spraying', draw(lt, d, t, blit) {
    base('morning', { ice: 1, t });
    show(gramps, -0.15, 0.75, SPRAY_ST(t, { mood: 'sly', blink: lt > 0.35 && lt < 0.55 ? 1 : 0, look: [0.3, 0] }));
    const h = V3(-0.15, 1.45, 0.75);
    shoot(ALL, V3(h.x + 0.7, h.y + 0.05, h.z + 1.6), V3(h.x + 0.55, h.y + 0.02, h.z + 1.35), V3(h.x - 0.15, h.y - 0.05, h.z), null, eo(clamp(lt / d)), { ...LK.close, fov: 46 });
    sprayFrom(t); E.render(scene, cam, { ...LK.close, fov: 46, focus: cam.position.distanceTo(h) });
    blit();
  } });
  add({ id: 'A03', at: cut(2), note: '"but why?" Kyle over the fence, jaw dropped, phone in hand', draw(lt, d, t, blit) {
    base('morning', { ice: 1, t, blanket: 1 });
    show(kyle, 1.0, 0.6, { mood: 'shock', look: [-0.7, 0], holdR: PROPS.phone(''), armR: [40, 60], armL: [150, 20], blink: 0, talk: 0.6 });
    const h = V3(1.0, 1.55, 0.6);
    shoot(ALL, V3(h.x - 0.4, h.y + 0.1, h.z + 1.7), V3(h.x - 0.3, h.y + 0.05, h.z + 1.4), V3(h.x - 0.05, h.y - 0.15, h.z), null, eo(clamp(lt / d)), { ...LK.close, fov: 48 });
    blit(); pill('BUT WHY?', 540, 300, '#FFFFFF', '#1F1C33', eob(clamp(lt / 0.2)), 70);
  } });
  // ═════ 3-4 · the forecast (dusk) ═════
  add({ id: 'A04', at: cut(3), note: '"Last night\'s forecast?" dusk, grandpa on the lawn staring at his phone, worried', draw(lt, d, t, blit) {
    base('dusk', { t });
    show(gramps, -0.6, 0.2, { mood: 'worried', holdR: PROPS.phone(''), armR: [60, 70], armL: [20, 10], look: [0.2, 0.5], blink: blink(t), sweat: 1 });
    const h = V3(-0.6, 1.35, 0.2);
    shoot(ALL, V3(h.x + 0.9, h.y + 0.25, h.z + 2.3), V3(h.x + 0.55, h.y + 0.15, h.z + 1.8), V3(h.x - 0.1, h.y - 0.25, h.z), null, eio(clamp(lt / d)), { ...LK.close, fov: 50 });
    blit();
  } });
  add({ id: 'A05', at: cut(4), note: '"twenty-five degrees." phone screen punch-in: FREEZE WARNING 25F', draw(lt, d, t, blit) {
    base('dusk', { t }); const h = V3(-0.6, 1.35, 0.2);
    show(gramps, -0.6, 0.2, { mood: 'shock', holdR: PROPS.phone(''), armR: [60, 70], look: [0.2, 0.5], blink: 0 });
    shoot(ALL, V3(h.x + 0.5, h.y + 0.1, h.z + 1.4), V3(h.x + 0.45, h.y + 0.1, h.z + 1.25), V3(h.x, h.y - 0.2, h.z), null, eo(clamp(lt / d)), { ...LK.close, fov: 50 });
    blit(); const s = lerp(0.82, 0.9, eo(clamp(lt / d))) * eob(clamp(lt / 0.22));
    phoneUI(540, 760, s, () => { const gr = ctx.createLinearGradient(0, -475, 0, 475); gr.addColorStop(0, '#2B3C8C'); gr.addColorStop(1, '#7A5AC8'); ctx.fillStyle = gr; ctx.fillRect(-245, -475, 490, 950);
      ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'center'; ctx.font = '800 40px Inter'; ctx.fillText('TONIGHT', 0, -330); ctx.font = '900 190px Inter'; ctx.fillText('25°', 10, -120);
      ctx.fillStyle = '#E8243C'; ctx.beginPath(); ctx.roundRect(-200, 0, 400, 110, 24); ctx.fill(); ctx.fillStyle = '#FFFFFF'; ctx.font = '900 54px Inter'; ctx.fillText('FREEZE', 0, 50); ctx.font = '800 32px Inter'; ctx.fillText('WARNING', 0, 90);
      ctx.font = '900 120px Inter'; ctx.fillText('❄', 0, 300); });
  } });
  
  // ═════ 5-6 · Kyle: blankets, heater, fairy lights ═════
  add({ id: 'A06', at: cut(5), note: '"Kyle next door? Blankets." Kyle yanks a giant plaid blanket down over his tree', draw(lt, d, t, blit) {
    const k = eo(clamp((lt - 0.15) / 0.7));
    base('dusk', { t, blanket: 1 }); K0.setBlanket(k);
    show(kyle, 1.05, -0.35, { mood: k < 1 ? 'happy' : 'smug', armL: [165, 10], armR: [160, 15], look: [0.5, -0.6], blink: blink(t), lean: -6 * (1 - k) });
    const c = kcanopy(0);
    shoot(ALL, V3(c.x - 1.3, 1.3, c.z + 3.6), V3(c.x - 1.0, 1.35, c.z + 3.2), V3(c.x - 0.35, 1.45, c.z + 0.3), null, eio(clamp(lt / d)), { ...LK.wide, fov: 52 });
    blit();
  } });
  cue(L(5) + 0.25, 'pop', { gain: 0.5 });
  add({ id: 'A07', at: cut(6), note: '"Heater. Fairy lights." heater glows on, lights blink on, Kyle thumbs up', draw(lt, d, t, blit) {
    const on = clamp((t - Wd('Heater.', 6)) / 0.15), fl = clamp((t - Wd('Fairy', 6)) / 0.15);
    base('dusk', { t, blanket: 1, fairy: fl, heater: on });
    show(kyle, 2.35, 0.55, { mood: 'proud', armR: [150, -40], armL: [20, 10], look: [-0.3, 0], blink: blink(t) });
    shoot(ALL, V3(0.9, 1.4, 3.6), V3(1.25, 1.5, 3.3), V3(2.5, 1.45, -0.4), null, eio(clamp(lt / d)), { ...LK.wide, fov: 54 });
    blit();
  } });
  cue(Wd('Heater.', 6), 'pop', { gain: 0.45 }); cue(Wd('Fairy', 6), 'sparkle', { gain: 0.55 });
  // ═════ 7-8 · Grandpa grabs the hose and sprays all night ═════
  add({ id: 'A08', at: cut(7), note: '"Grandpa? Grabbed a hose..." grandpa marches in with the nozzle, determined, low angle', draw(lt, d, t, blit) {
    base('dusk', { t, blanket: 1, fairy: 1, heater: 1 });
    const x = lerp(-0.9, -0.25, eo(clamp(lt / d)));
    show(gramps, x, 0.6, { mood: 'angry', holdR: PROPS.nozzle, armR: [70, 20], armL: [20, 20], legs: lt < d * 0.8 ? 'walk' : 'stand', phase: t * 9, look: [-0.4, 0], blink: blink(t) });
    shoot(ALL, V3(0.05, 0.6, 2.5), V3(0.0, 0.65, 2.3), V3(-0.55, 1.3, 0.3), null, eio(clamp(lt / d)), { ...LK.close, fov: 52 });
    blit();
  } });
  add({ id: 'A09', at: cut(8), note: '"and sprayed his trees all night." spray starts, dusk turns to night (time-lapse), ice builds up', draw(lt, d, t, blit) {
    const k = clamp(lt / d); const night = k > 0.45;
    base(night ? 'night' : 'dusk', { t, blanket: 1, fairy: 1, heater: 1, ice: lerp(0.0, 0.75, eio(k)) });
    show(gramps, -0.2, 0.55, SPRAY_ST(t, { mood: 'smug' }));
    shoot(ALL, V3(0.9, 1.6, 3.2), V3(0.55, 1.7, 2.9), V3(-0.8, 1.45, -0.5), null, eio(k), { ...LK.wide, fov: 54, exposure: night ? 1.2 : 1.0 });
    sprayFrom(t); E.render(scene, cam, { ...LK.wide, fov: 54, exposure: night ? 1.2 : 1.0, focus: 3.3 });
    blit(); pill(night ? '2:00 AM' : '9:00 PM', 540, 260, '#1F1C33', '#FFE14A', 1, 56);
  } });
  cue(L(8), 'spray', { dur: 1.6, gain: 0.5 });
  // ═════ 9-10 · Kyle's livestream ═════
  add({ id: 'A10', at: cut(9), note: '"Kyle\'s livestreaming:" night, Kyle selfie-cam laughing, fairy-light tree + heater behind him', draw(lt, d, t, blit) {
    base('night', { t, blanket: 1, fairy: 1, heater: 1, ice: 0.8 });
    show(kyle, 1.55, 0.35, { mood: 'laugh', holdR: PROPS.phone('LIVE'), armR: [120, 40], armL: [40, 40], talk: talk(t), blink: 0, bob: Math.sin(t * 10) * 5 });
    const h = V3(1.55, 1.55, 0.35);
    shoot(ALL, V3(h.x - 0.2, h.y + 0.05, h.z + 1.5), V3(h.x - 0.35, h.y, h.z + 1.3), V3(h.x + 0.05, h.y - 0.2, h.z), null, eo(clamp(lt / d)), { ...LK.close, fov: 50, exposure: 1.2 });
    blit(); pill('● LIVE', 540, 250, '#E8243C', '#FFFFFF', 1, 54);
  } });
  add({ id: 'A11', at: cut(10), note: '"Grandpa\'s making orange popsicles!" phone livestream: grandpa + iced tree, laughing emojis flying up', draw(lt, d, t, blit) {
    base('night', { t, blanket: 1, fairy: 1, heater: 1, ice: 0.85 });
    show(gramps, -0.2, 0.55, SPRAY_ST(t, { mood: 'neutral', look: [-0.6, 0] }));
    const k = eio(clamp(lt / d));
    shoot(ALL, V3(0.9, 1.55, 2.0), V3(0.7, 1.6, 1.8), V3(-0.85, 1.5, -0.5), null, k, { ...LK.wide, fov: 50, exposure: 1.25 });
    sprayFrom(t); E.render(scene, cam, { ...LK.wide, fov: 50, exposure: 1.25, focus: 2.6 });
    // render the 3D frame INSIDE a phone frame
    phoneUI(540, 800, 1.42, () => { ctx.drawImage(E.renderer.domElement, -245 - 30, -475 - 40, 550, 1030);
      ctx.fillStyle = '#E8243C'; ctx.beginPath(); ctx.roundRect(-225, -450, 110, 44, 10); ctx.fill(); ctx.fillStyle = '#FFFFFF'; ctx.font = '900 30px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('LIVE', -170, -428);
      ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.beginPath(); ctx.roundRect(-100, -450, 150, 44, 10); ctx.fill(); ctx.fillStyle = '#FFFFFF'; ctx.fillText('👁 ' + Math.round(lerp(212, 1890, k)), -25, -428);
      ctx.font = '64px Inter'; for (let i = 0; i < 9; i++) { const u = (lt * 0.9 + i / 9) % 1; ctx.globalAlpha = 1 - u; ctx.fillText(i % 3 ? '😂' : '🍊', 150 + Math.sin(i * 2 + lt * 3) * 50, 400 - u * 700); } ctx.globalAlpha = 1; });
    ctx.fillStyle = '#000'; ctx.globalAlpha = 0; // (no blit: the phone covers the frame)
    ctx.globalAlpha = 1;
  }, cover: true });
  // ═════ 11-13 · 3 a.m.: Kyle shuts the hose off ═════
  add({ id: 'A12', at: cut(11), note: '"At three a.m., Kyle sneaks over..." night, grandpa asleep in the lawn chair (hose running), Kyle tiptoeing past the fence', draw(lt, d, t, blit) {
    base('night', { t, blanket: 1, fairy: 1, heater: 1, ice: 0.9 });
    O.chair.visible = true; gramps.group.visible = true; gramps.at(-0.72, 0.18, 1.0); gramps.set({ mood: 'tired', legs: 'sit', blink: 1, holdR: PROPS.nozzle, armR: [60, 30], armL: [10, 10], lean: -8 });
    const kx = lerp(0.9, -0.1, eio(clamp(lt / d)));
    show(kyle, kx, -0.3, { mood: 'sly', legs: 'walk', phase: t * 5, armL: [120, 60], armR: [100, 70], look: [-0.6, 0], blink: 0, lean: -10 });
    shoot(ALL, V3(0.6, 1.2, 3.6), V3(0.35, 1.25, 3.3), V3(-0.2, 1.1, 0.2), null, eio(clamp(lt / d)), { ...LK.wide, fov: 54, exposure: 1.25 });
    O.spray(true, handWorld(gramps, 'R'), canopy(0).add(V3(0.1, -0.3, 0.7)), t, 0.95); E.render(scene, cam, { ...LK.wide, fov: 54, exposure: 1.25, focus: 3.4 });
    blit(); zzz(250, 900, t); pill('3:00 AM', 540, 260, '#1F1C33', '#FFE14A', 1, 60);
  } });
  cue(L(11), 'spray', { dur: 1.9, gain: 0.35 });
  add({ id: 'A13', at: cut(12), note: '"and shuts grandpa\'s hose OFF." spigot close-up on the house wall: Kyle cranks the red handle', draw(lt, d, t, blit) {
    base('night', { t, blanket: 1, fairy: 1, heater: 1, ice: 0.9 });
    const k = eio(clamp((t - Wd('hose', 12)) / 0.5)); O.handle.rotation.z = -k * 4;
    show(kyle, SPIGOT.x + 0.55, SPIGOT.z + 0.55, { mood: 'sly', armL: [120, 40], armR: [20, 10], look: [-0.7, 0.4], blink: 0, legs: 'stand', bob: 40 });
    const s = SPIGOT;
    shoot(ALL, V3(s.x + 0.85, 1.15, s.z + 2.3), V3(s.x + 0.75, 1.1, s.z + 2.0), V3(s.x + 0.35, 0.85, s.z + 0.2), null, eo(clamp(lt / d)), { ...LK.close, fov: 48, exposure: 1.35 });
    blit(); if (t > Wd('OFF.', 12)) pill('OFF', 540, 300, '#E8243C', '#FFFFFF', eob(clamp((t - Wd('OFF.', 12)) / 0.2)), 80);
  } });
  cue(Wd('shuts', 12), 'squeak', { gain: 0.7 });
  add({ id: 'A14', at: cut(13), note: '"You\'re welcome." Kyle whispers to sleeping grandpa, wink; the spray has stopped', draw(lt, d, t, blit) {
    base('night', { t, blanket: 1, fairy: 1, heater: 1, ice: 0.9 });
    O.chair.visible = true; gramps.group.visible = true; gramps.at(-0.72, 0.18, 1.0); gramps.set({ mood: 'tired', legs: 'sit', blink: 1, holdR: PROPS.nozzle, armR: [20, 10], armL: [10, 10], lean: -8 });
    show(kyle, -0.05, 1.25, { mood: 'smug', armR: [150, -30], armL: [20, 10], look: [-0.5, 0.2], blink: lt > 0.3 && lt < 0.5 ? 1 : 0, talk: talk(t, t < Le(13)) });
    shoot(ALL, V3(0.65, 1.35, 3.0), V3(0.5, 1.35, 2.8), V3(-0.35, 1.15, 1.05), null, eo(clamp(lt / d)), { ...LK.close, fov: 50, exposure: 1.25 });
    blit(); zzz(300, 860, t);
  } });
  // ═════ 14-16 · grandpa wakes, sprints, water back on ═════
  add({ id: 'A15', at: cut(14), note: '"Grandpa wakes up..." extreme close-up: eyes snap open', draw(lt, d, t, blit) {
    base('night', { t, blanket: 1, fairy: 1, heater: 1, ice: 0.9 });
    const awake = t > Wd('wakes', 14) + 0.05;
    O.chair.visible = true; gramps.group.visible = true; gramps.at(-0.72, 0.18, 1.0); gramps.set({ mood: awake ? 'shock' : 'tired', legs: 'sit', blink: awake ? 0 : 1, holdR: PROPS.nozzle, armR: [20, 10], armL: [10, 10], lean: awake ? 0 : -8, sweat: awake ? 1 : 0 });
    const h = V3(-0.72, 1.28, 1.0);
    shoot(ALL, V3(h.x + 0.35, h.y + 0.1, h.z + 1.0), V3(h.x + 0.3, h.y + 0.08, h.z + 0.82), V3(h.x, h.y + 0.05, h.z), null, eo(clamp(lt / d)), { ...LK.close, fov: 44, exposure: 1.25 });
    blit();
  } });
  
  add({ id: 'A16', at: Wd('like', 14) - 0.05, note: '"...like someone stole his truck." grandpa leaps out of the chair, furious, looking at the dripping tree', draw(lt, d, t, blit) {
    base('night', { t, blanket: 1, fairy: 1, heater: 1, ice: 0.9 });
    const j = Math.sin(clamp(lt / 0.6) * Math.PI);
    O.chair.visible = true; show(gramps, -0.6, 1.1, { mood: 'angry', legs: j > 0.2 ? 'jump' : 'stand', armL: [160, 20], armR: [155, 20], holdR: PROPS.nozzle, look: [-0.6, -0.2], blink: 0, talk: 1 });
    gramps.group.position.y = j * 0.35;
    shoot(ALL, V3(0.2, 0.9, 2.9), V3(0.1, 0.95, 2.6), V3(-0.65, 1.2, 0.9), null, eo(clamp(lt / d)), { ...LK.close, fov: 52, exposure: 1.25, roll: 0.06 });
    blit();
  } });
  add({ id: 'A17', at: cut(15), note: '"Slippers. Full sprint." grandpa sprints across the lawn toward the house (tracking shot, speed lines)', draw(lt, d, t, blit) {
    base('night', { t, blanket: 1, fairy: 1, heater: 1, ice: 0.9 });
    const z = lerp(-0.6, -3.6, clamp(lt / d)), x = lerp(-0.45, -0.7, clamp(lt / d));
    show(gramps, x, z, { mood: 'angry', legs: 'run', phase: t * 22, armL: [60, 80], armR: [60, 80], look: [0, 0.1], blink: 0, lean: 4, sweat: 1 });
    shoot(ALL, V3(x + 0.1, 1.05, z - 2.3), V3(x + 0.1, 1.05, z - 2.3), V3(x, 0.95, z), null, 0, { ...LK.close, fov: 50, exposure: 1.25 });
    blit(); speedLines(t);
  } });
  
  add({ id: 'A18', at: cut(16), note: '"Water back on." spigot cranked hard, spray erupts back onto the tree', draw(lt, d, t, blit) {
    base('night', { t, blanket: 1, fairy: 1, heater: 1, ice: 0.95 });
    const k = eo(clamp(lt / 0.35)); O.handle.rotation.z = -4 + k * 4;
    show(gramps, SPIGOT.x + 0.45, SPIGOT.z + 0.5, { mood: 'angry', armL: [100, 40], armR: [30, 20], look: [-0.6, 0.3], blink: 0, sweat: 1 });
    const s = SPIGOT;
    shoot(ALL, V3(s.x + 0.85, 1.1, s.z + 2.2), V3(s.x + 0.75, 1.1, s.z + 1.95), V3(s.x + 0.35, 0.9, s.z + 0.25), null, eo(clamp(lt / d)), { ...LK.close, fov: 50, exposure: 1.3 });
    blit(); pill('ON!', 540, 320, '#2FA34E', '#FFFFFF', eob(k), 90);
  } });
  cue(L(16), 'squeak', { gain: 0.6 }); cue(L(16) + 0.25, 'spray', { dur: 1.0, gain: 0.6 });
  // ═════ 17-18 · morning: Kyle's blankets come off: frozen rocks ═════
  add({ id: 'A19', at: cut(17), note: '"Morning. Kyle pulls off the blankets..." bright frosty morning, Kyle yanks the blanket up off his tree', draw(lt, d, t, blit) {
    const k = eio(clamp((lt - 0.5) / 0.8));
    base('morning', { t, blanket: 1, ice: 1, frost: 0.6, rocks: true }); K0.setBlanket(1 - k);
    show(kyle, 1.15, -0.3, { mood: k < 1 ? 'happy' : 'shock', armL: [160, 10], armR: [165, 10], look: [0.5, -0.6], blink: blink(t) });
    const c = kcanopy(0);
    shoot(ALL, V3(c.x - 1.2, 1.4, c.z + 3.7), V3(c.x - 0.9, 1.45, c.z + 3.3), V3(c.x - 0.3, 1.5, c.z + 0.3), null, eio(clamp(lt / d)), { ...LK.wide, fov: 52 });
    blit();
  } });
  add({ id: 'A20', at: cut(18), note: '"his oranges?" macro: brown, frost-covered oranges', draw(lt, d, t, blit) {
    base('morning', { t, ice: 1, frost: 0.6, rocks: true }); O.K[0].setIce(0.25, t);
    show(kyle, 1.3, -0.35, { mood: 'sad', tears: 1, armL: [120, 30], armR: [130, 30], look: [0.4, -0.5], blink: 0 });
    shoot(ALL, V3(0.75, 1.55, 1.15), V3(0.85, 1.55, 0.95), V3(1.55, 1.5, -0.8), null, eo(clamp(lt / d)), { ...LK.close, fov: 48 });
    blit();
  } });
  add({ id: 'A21', at: Wd('Frozen', 18) - 0.08, note: '"Frozen rocks." Kyle knocks two frozen oranges together: CLUNK', draw(lt, d, t, blit) {
    base('morning', { t, ice: 1, frost: 0.6, rocks: true });
    const hit = Math.abs(Math.sin(lt * 9)) < 0.3;
    show(kyle, 1.3, 0.4, { mood: 'shock', holdL: PROPS.frozen, holdR: PROPS.frozen, armL: [100, hit ? 70 : 40], armR: [100, hit ? 70 : 40], look: [0, 0.2], blink: 0, sweat: 1 });
    const h = V3(1.3, 1.45, 0.4);
    shoot(ALL, V3(h.x - 0.3, h.y + 0.05, h.z + 1.6), V3(h.x - 0.25, h.y, h.z + 1.35), V3(h.x, h.y - 0.2, h.z), null, eo(clamp(lt / d)), { ...LK.close, fov: 48 });
    blit(); if (lt > 0.12) pill('CLUNK', 540, 300, '#FFFFFF', '#1F1C33', eob(clamp((lt - 0.12) / 0.2)), 72);
  } });
  cue(Wd('Frozen', 18) + 0.1, 'clunk', { gain: 0.8 }); cue(Wd('rocks.', 18) + 0.1, 'clunk', { gain: 0.6 });
  // ═════ 19-20 · Grandpa cracks his ice: perfect ═════
  add({ id: 'A22', at: cut(19), note: '"Grandpa cracks the ice..." grandpa taps the ice shell, shards fly, sunlight sparkles', draw(lt, d, t, blit) {
    base('morning', { t, ice: 1, frost: 0.6, rocks: true });
    const k = clamp((lt - 0.4) / 0.9);
    show(gramps, -0.65, -0.1, { mood: 'smug', armR: [lt < 0.4 ? 150 : 100, lt < 0.4 ? 20 : 60], armL: [20, 10], look: [-0.5, -0.4], blink: blink(t) });
    const c = canopy(0);
    shoot(ALL, V3(c.x + 1.3, 1.45, c.z + 2.6), V3(c.x + 1.05, 1.5, c.z + 2.3), V3(c.x + 0.45, 1.45, c.z + 0.6), null, eio(clamp(lt / d)), { ...LK.close, fov: 50 });
    O.crack(true, c.clone().add(V3(0.35, -0.3, 0.75)), k); E.render(scene, cam, { ...LK.close, fov: 50, focus: 2.4 });
    blit(); [[380, 640], [560, 520], [700, 760]].forEach(([x, y], i) => sparkle2D(x, y, 1.2, t, i));
  } });
  cue(L(19) + 0.4, 'crack', { gain: 0.8 });
  add({ id: 'A23', at: cut(20), note: '"perfect." grandpa holds up a juicy cut orange, happy; Kyle gaping over the fence behind', draw(lt, d, t, blit) {
    base('morning', { t, ice: 1, frost: 0.6, rocks: true });
    show(gramps, -0.05, 0.6, { mood: 'happy', holdR: PROPS.half, armR: [140, 30], armL: [20, 10], look: [0.2, 0], blink: blink(t) });
    show(kyle, 0.8, -0.6, { mood: 'shock', holdR: PROPS.frozen, armR: [30, 40], armL: [10, 10], look: [-0.7, 0], blink: 0, tears: 0 });
    shoot(ALL, V3(0.2, 1.45, 3.1), V3(0.15, 1.5, 2.85), V3(0.25, 1.35, -0.1), null, eo(clamp(lt / d)), { ...LK.close, fov: 56 });
    blit(); [[330, 420], [250, 560]].forEach(([x, y], i) => sparkle2D(x, y, 1.0, t, i + 2));
  } });
  cue(L(20), 'sparkle', { gain: 0.6 });
  // ═════ 21-22 · the reason: freezing water gives off heat ═════
  add({ id: 'A24', at: cut(21), note: '"See, when water freezes," macro: water drops hitting one orange and glazing into ice', draw(lt, d, t, blit) {
    base('morning', { t, ice: lerp(0.2, 0.55, clamp(lt / d)) });
    const o = frontOr(G0, 2), n = V3(0, 0, 1);
    const cp = o.clone().add(V3(0.1, 0.05, 0.75));
    shoot(ALL, cp, cp.clone().add(V3(0, 0, -0.15)), o, null, eo(clamp(lt / d)), { ...LK.macro, fov: 40 });
    O.spray(true, o.clone().add(V3(0.9, 0.5, 0.9)), o, t * 0.8); E.render(scene, cam, { ...LK.macro, fov: 40, focus: cam.position.distanceTo(o) });
    blit();
  } });
  add({ id: 'A25', at: cut(22), note: '"it gives off heat." same macro, warm orange heat waves pulse out of the ice around the orange', draw(lt, d, t, blit) {
    base('morning', { t, ice: 0.55 });
    const o = frontOr(G0, 2), n = V3(0, 0, 1);
    const cp = o.clone().add(V3(0.08, 0.04, 0.6));
    shoot(ALL, cp, cp.clone().add(V3(0, 0, -0.08)), o, null, eo(clamp(lt / d)), { ...LK.macro, fov: 40, warm: 0.08 });
    O.spray(true, o.clone().add(V3(0.9, 0.5, 0.9)), o, t * 0.8); E.render(scene, cam, { ...LK.macro, fov: 40, warm: 0.08, focus: cam.position.distanceTo(o) });
    blit(); const p = o.clone().project(cam); heatWaves((p.x + 1) * 540, (1 - p.y) * 960, t, clamp(lt / 0.2));
    pill('+ HEAT', 540, 300, '#FF8A1C', '#FFFFFF', eob(clamp(lt / 0.2)), 76);
  } });
  
  // ═════ 23-24 · stays at 32 / hurt at 28 ═════
  add({ id: 'A26', at: cut(23), note: '"Keep spraying, and the fruit stays at thirty-two..." grandpa sprays (morning), big thermometer holds at 32', draw(lt, d, t, blit) {
    base('morning', { t, ice: 1, frost: 0.6 });
    show(gramps, -0.15, 0.75, SPRAY_ST(t, { mood: 'proud' }));
    shoot(ALL, V3(0.15, 1.3, 3.1), V3(0.0, 1.4, 2.8), V3(-0.75, 1.45, -0.4), null, eio(clamp(lt / d)), { ...LK.wide, fov: 54 });
    sprayFrom(t); E.render(scene, cam, { ...LK.wide, fov: 54, focus: 3.3 });
    blit(); const v = lerp(38, 32, eo(clamp(lt / 0.8)));
    thermo(250, 640, 620, v, [[32, '32°F', '#2FA3E8']], eob(clamp(lt / 0.25)));
  } });
  add({ id: 'A26b', at: Wd('stays', 23) - 0.08, note: '"...stays at thirty-two" close on grandpa spraying, proud, thermometer pinned at 32', draw(lt, d, t, blit) {
    base('morning', { t, ice: 1, frost: 0.6 });
    show(gramps, -0.15, 0.75, SPRAY_ST(t, { mood: 'proud', look: [-0.5, -0.2] }));
    const h = V3(-0.15, 1.42, 0.75);
    shoot(ALL, V3(h.x + 0.35, h.y - 0.05, h.z + 1.6), V3(h.x + 0.25, h.y, h.z + 1.35), V3(h.x - 0.35, h.y + 0.05, h.z - 0.3), null, eo(clamp(lt / d)), { ...LK.close, fov: 50 });
    sprayFrom(t); E.render(scene, cam, { ...LK.close, fov: 50, focus: 1.6 });
    blit(); thermo(250, 560, 560, 32, [[32, '32°F', '#2FA3E8']], 0.95);
  } });
  add({ id: 'A27', at: cut(24), note: '"and oranges only get hurt around twenty-eight." thermometer close: red danger line at 28, mercury safe above it', draw(lt, d, t, blit) {
    base('morning', { t, ice: 1, frost: 0.6 });
    const c = canopy(0);
    shoot(ALL, V3(c.x + 1.0, c.y - 0.6, c.z + 3.0), V3(c.x + 0.8, c.y - 0.5, c.z + 2.7), V3(c.x - 0.2, c.y - 0.1, c.z), null, eio(clamp(lt / d)), { ...LK.wide, fov: 50 });
    blit(); thermo(800, 700, 700, 32, [[32, '32°F', '#2FA3E8'], [28, 'HURT 28°F', '#E8243C']], 1.05);
  } });
  add({ id: 'A27b', at: Wd('twenty-eight.', 24) - 0.1, note: '"twenty-eight." cut to Kyle\'s brown frozen tree: his thermometer sank to 25, under the red line', draw(lt, d, t, blit) {
    base('morning', { t, ice: 1, frost: 0.6, rocks: true }); O.K[0].setIce(0.25, t);
    show(kyle, 1.45, 0.3, { mood: 'sad', holdR: PROPS.frozen, armR: [50, 40], armL: [10, 10], look: [0.3, -0.3], blink: blink(t), tears: 1 });
    const c = kcanopy(0);
    shoot(ALL, V3(c.x - 0.6, 1.45, c.z + 3.4), V3(c.x - 0.5, 1.5, c.z + 3.1), V3(c.x - 0.45, 1.4, c.z + 0.6), null, eo(clamp(lt / d)), { ...LK.close, fov: 52 });
    blit(); thermo(260, 640, 640, 25, [[28, 'HURT 28°F', '#E8243C']], 0.9);
  } });
  // ═════ 25-26 · stop spraying: colder than the air ═════
  add({ id: 'A28', at: cut(25), note: '"But stop spraying?" night flashback: the hose cuts off, last drops fall, the iced tree turns deep blue', draw(lt, d, t, blit) {
    base('night', { t, blanket: 1, fairy: 1, heater: 1, ice: 0.9 });
    O.chair.visible = true; gramps.group.visible = true; gramps.at(-0.72, 0.18, 1.0); gramps.set({ mood: 'tired', legs: 'sit', blink: 1, holdR: PROPS.nozzle, armR: [20, 10], armL: [10, 10], lean: -8 });
    shoot(ALL, V3(0.8, 1.5, 2.9), V3(0.6, 1.55, 2.6), V3(-0.9, 1.5, -0.6), null, eio(clamp(lt / d)), { ...LK.wide, fov: 52, exposure: 1.2, sat: 0.9 });
    const k = 1 - clamp(lt / 0.5); if (k > 0) { O.spray(true, handWorld(gramps, 'R'), canopy(0).add(V3(0.1, -0.3, 0.7)), t, k); E.render(scene, cam, { ...LK.wide, fov: 52, exposure: 1.2, sat: 0.9, focus: 3.2 }); }
    blit(); coldAura(t, clamp(lt / d));
  } });
  add({ id: 'A29', at: cut(26), note: '"The wet tree gets colder than the air." blue tree, two thermometers: AIR 25, TREE drops to 21', draw(lt, d, t, blit) {
    base('night', { t, blanket: 1, fairy: 1, heater: 1, ice: 0.9 });
    const c = canopy(0);
    shoot(ALL, V3(c.x + 0.9, c.y - 0.1, c.z + 2.4), V3(c.x + 0.7, c.y - 0.05, c.z + 2.1), V3(c.x, c.y - 0.15, c.z + 0.4), null, eio(clamp(lt / d)), { ...LK.close, fov: 50, exposure: 1.2, sat: 0.85 });
    blit(); coldAura(t, 1);
    const v = lerp(25, 21, eo(clamp((lt - 0.3) / 1.0)));
    thermo(300, 700, 600, 25, [], 0.8); thermo(800, 700, 600, v, [], 0.8);
    pill('AIR 25°', 300, 1130, '#FFFFFF', '#1F1C33', 1, 48); pill('TREE ' + Math.round(v) + '°', 800, 1130, '#E8243C', '#FFFFFF', 1, 48);
  } });
  cue(L(26) + 0.3, 'crack', { gain: 0.35 });
  // ═════ 27-28 · He froze them... so they wouldn't freeze ═════
  add({ id: 'A30', at: cut(27), note: '"He froze them..." morning, grandpa close-up, sly, biting a juicy orange slice', draw(lt, d, t, blit) {
    base('morning', { t, ice: 1, frost: 0.6, rocks: true });
    show(gramps, -0.45, 0.6, { mood: 'sly', holdR: PROPS.half, armR: [120, 40], armL: [20, 10], look: [0.4, 0], blink: blink(t) });
    const h = V3(-0.45, 1.4, 0.6);
    shoot(ALL, V3(h.x + 0.45, h.y + 0.05, h.z + 1.35), V3(h.x + 0.38, h.y + 0.02, h.z + 1.15), V3(h.x + 0.05, h.y - 0.05, h.z), null, eo(clamp(lt / d)), { ...LK.close, fov: 46 });
    blit();
  } });
  add({ id: 'A31', at: cut(28), note: '"so they wouldn\'t freeze." grandpa hands Kyle an orange over the fence; Kyle sheepish with his frozen one', draw(lt, d, t, blit) {
    base('morning', { t, ice: 1, frost: 0.6, rocks: true });
    show(gramps, -0.3, 0.7, { mood: 'happy', holdR: PROPS.orange, armR: [95, 0], armL: [20, 10], look: [0.6, 0], blink: blink(t) });
    show(kyle, 0.75, 0.7, { mood: 'sad', holdL: PROPS.frozen, armL: [60, 30], armR: [20, 10], look: [-0.6, 0], blink: blink(t, 1) });
    shoot(ALL, V3(0.25, 1.3, 3.0), V3(0.2, 1.35, 2.75), V3(0.22, 1.25, 0.7), null, eio(clamp(lt / d)), { ...LK.close, fov: 50 });
    blit();
  } });
  // ═════ 29 · question + tag: grandpa turns the hose on Kyle's tree (and Kyle) ═════
  add({ id: 'A32', at: cut(29), note: 'question line: grandpa grins and turns the hose over the fence onto Kyle, who freezes in place, dripping', draw(lt, d, t, blit) {
    base('morning', { t, ice: 1, frost: 0.6, rocks: true });
    show(gramps, -0.35, 0.9, { mood: 'laugh', look: [0.6, -0.1], armR: [100, -20], holdR: PROPS.nozzle, armL: [30, 40], blink: blink(t) });
    show(kyle, 1.0, 0.1, { mood: 'shock', armL: [150, 20], armR: [150, 20], look: [-0.5, 0.2], blink: 0, sweat: 1, bob: Math.sin(t * 30) * 3 });
    shoot(ALL, V3(0.3, 1.35, 3.4), V3(0.35, 1.4, 3.1), V3(0.3, 1.3, 0.4), null, eio(clamp(lt / d)), { ...LK.close, fov: 52 });
    gramps.face(cam); O.spray(true, handWorld(gramps, 'R'), V3(1.0, 1.55, 0.15), t); E.render(scene, cam, { ...LK.close, fov: 52, focus: 3.1 });
    blit();
  } });
  add({ id: 'A33', at: Wd('YOUR', 29) - 0.05, note: 'tag: Kyle close-up getting hosed, shocked, dripping, still holding his frozen orange', draw(lt, d, t, blit) {
    base('morning', { t, ice: 1, frost: 0.6, rocks: true });
    show(kyle, 1.0, 0.1, { mood: 'shock', holdR: PROPS.frozen, armR: [40, 50], armL: [150, 30], look: [-0.6, 0.1], blink: 0, sweat: 1, tears: 1, bob: Math.sin(t * 30) * 3 });
    const h = V3(1.0, 1.55, 0.1);
    shoot(ALL, V3(h.x - 0.25, h.y + 0.05, h.z + 1.55), V3(h.x - 0.2, h.y + 0.02, h.z + 1.35), V3(h.x - 0.05, h.y - 0.15, h.z), null, eo(clamp(lt / d)), { ...LK.close, fov: 50 });
    O.spray(true, V3(h.x - 1.4, h.y + 0.2, h.z + 0.9), V3(h.x, h.y + 0.15, h.z + 0.05), t); E.render(scene, cam, { ...LK.close, fov: 50, focus: 1.5 });
    blit();
  } });
  cue(L(29), 'spray', { dur: 3.0, gain: 0.5 });

  return { shots: S, cues: CUES };
}
