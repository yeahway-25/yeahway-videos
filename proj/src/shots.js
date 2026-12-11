// THIS FLIGHT HAS ONE WEIRD RULE: NEVER CLAP — shot list. One airplane cabin set; every shot poses everyone it
// needs (frames render out of order), sets the cabin's light mood, moves the camera.
import * as THREE from 'three';
import { ctx, clamp, lerp, seg, eo, eio, eob } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import { Toon, PROPS } from './core/toon.js';
import { cabin, puffs, rowZ, SEATX, FRONT, V3, clapIcon } from './sets.js';

const mix = (a, b, k) => a.clone().lerp(b, k);
const talk = (t, on = 1) => (on ? 0.25 + 0.75 * Math.abs(Math.sin(t * 13)) * (0.6 + 0.4 * Math.sin(t * 5.3)) : 0);
const blink = (t, off = 0) => (((t + off) % 3.3) < 0.12 ? 1 : 0);
const R = (n) => rowZ(n);

const LOOK = {
  clap: { body: '#E8734A', hat: 'cap', hatCol: '#2F5BB8', extra: ['blush'] },
  lady: { body: '#8C6FC9', hat: 'bun', hatCol: '#5A3A2A', neck: 'scarf', neckCol: '#F2C230', extra: ['glasses'] },
  att: { body: '#2E4E8A', pattern: 'uniform', hat: 'bun', hatCol: '#3A2418', neck: 'scarf', neckCol: '#D8343F' },
  gary: { body: '#E6B850', pattern: 'sequin', patCol: '#FFF6C8', hat: 'mailcap', hatCol: '#1F2A44', neck: 'bowtie', neckCol: '#1F2A44', extra: ['mustache'] },
  gary2: { body: '#D8343F', pattern: 'sequin', patCol: '#FFC2C8', hat: 'tophat', hatCol: '#F2F2F2', band: '#D8343F', neck: 'bowtie', neckCol: '#FFE14A', extra: ['mustache'] },
  kid: { body: '#F2C230', hat: 'beanie', hatCol: '#D8343F', extra: ['freckles'], kid: true },
  gramps: { body: '#4FB3A9', hat: 'none', extra: ['mustache', 'glasses'], neck: 'collar' },
};
const PAXLOOK = [
  { body: '#5C8FD6', hat: 'beanie', hatCol: '#F2C230' }, { body: '#E8734A', hat: 'bun', hatCol: '#3A2418', extra: ['glasses'] }, { body: '#9BC46A', hat: 'cap', hatCol: '#D8343F' },
  { body: '#F2B8C6', hat: 'flower', hatCol: '#F29BB5' }, { body: '#3F8F8B', hat: 'none', extra: ['glasses'], neck: 'tie', neckCol: '#F2C230' }, { body: '#D8584A', hat: 'beanie', hatCol: '#2E4E8A', pattern: 'stripes' },
  { body: '#B98ACF', hat: 'bow', hatCol: '#D8343F' }, { body: '#F2C230', hat: 'cap', hatCol: '#3B3346' }, { body: '#4FB3A9', hat: 'bun', hatCol: '#7A4A2E' }, { body: '#7A8CA8', hat: 'none', extra: ['mustache'], neck: 'tie' },
];
// who sits where (row, seat, look index); heroes are separate
const SEATING = [[2, 'A', 0], [2, 'B', 1], [2, 'E', 2], [2, 'F', 3], [3, 'A', 4], [3, 'C', 5], [3, 'E', 6], [4, 'A', 7], [4, 'B', 8], [4, 'D', 9], [4, 'E', 0], [4, 'F', 1],
  [5, 'A', 2], [5, 'D', 3], [5, 'E', 4], [6, 'A', 5], [6, 'B', 6], [6, 'D', 7], [6, 'F', 8], [7, 'B', 9], [7, 'C', 0], [7, 'D', 1], [7, 'E', 2], [8, 'A', 3], [8, 'C', 4], [8, 'D', 5],
  [8, 'F', 6], [9, 'B', 7], [9, 'C', 8], [9, 'E', 9], [10, 'A', 0], [10, 'C', 1], [10, 'D', 2], [10, 'F', 3], [11, 'B', 4], [11, 'D', 5], [11, 'E', 6], [12, 'C', 7], [12, 'D', 8]];

const FX0 = +(new URLSearchParams(location.search).get('fx') || 0.7), FY0 = +(new URLSearchParams(location.search).get('fy') || 1.5), FZ0 = +(new URLSearchParams(location.search).get('fz') || 0.55), FR0 = +(new URLSearchParams(location.search).get('fr') || 1.57), CX0 = +(new URLSearchParams(location.search).get('cx') || 0.1), CZ0 = +(new URLSearchParams(location.search).get('cz') || 1.9), FOV0 = +(new URLSearchParams(location.search).get('fov') || 54), FS0 = +(new URLSearchParams(location.search).get('fs') || 0.55), CLX = +(new URLSearchParams(location.search).get('clx') || 230), CLY = +(new URLSearchParams(location.search).get('cly') || 1000), SX0 = +(new URLSearchParams(location.search).get('sx') || 700), SY0 = +(new URLSearchParams(location.search).get('sy') || 760);
export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.1);
  const cam = camera(50);
  const LK = { wide: { bloom: 0.22, aperture: 0.0008, maxblur: 0.006 }, close: { bloom: 0.22, aperture: 0.0022, maxblur: 0.01 }, show: { bloom: 0.3, bloomThreshold: 0.85, aperture: 0.0016, maxblur: 0.009, sat: 1.2 } };
  const shoot = (people, from, to, at, at2, k, look, focus) => {
    const f = look.fov || 50; if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); }
    cam.position.copy(mix(from, to, k)); const tgt = at2 ? mix(at, at2, k) : at; cam.up.set(0, 1, 0); cam.lookAt(tgt); if (look.roll) cam.rotateZ(look.roll);
    people.forEach((p) => p.face(cam));
    if (look.flat) { const f = tgt.clone().sub(cam.position); look.flat.forEach((p) => { p.pivot.rotation.y = Math.atan2(-f.x, -f.z) - p.group.rotation.y; }); }
    E.render(C.scene, cam, { ...look, focus: focus ?? cam.position.distanceTo(tgt) });
  };

  const C = cabin(E), scene = C.scene;
  const fog = puffs(scene, 18, '#E8D8FF');

  // cast
  const P = (k, o = {}) => new Toon({ ...LOOK[k], extra: [...(LOOK[k].extra || [])] }, o);
  const clapper = P('clap'), lady = P('lady'), att = P('att'), gary = P('gary'), gary2 = P('gary2'), kid = P('kid', { height: 1.3 }), gramps = P('gramps');
  const HEROES = [clapper, lady, att, gary, gary2, kid, gramps];
  HEROES.forEach((p) => scene.add(p.group));
  const pax = SEATING.map(([r, s, k], i) => { const p = new Toon({ ...PAXLOOK[k], extra: [...(PAXLOOK[k].extra || [])] }, { height: 1.72, res: 0.75 }); p.r = r; p.s = s; p.i = i; scene.add(p.group); return p; });
  const ALL = () => [...HEROES, ...pax];
  const seatAt = (p, r, s, dz = 0.2) => p.at(SEATX[s], 0.12, R(r) + dz);
  // default positions
  const home = () => {
    seatAt(clapper, 5, 'C'); seatAt(lady, 5, 'B'); seatAt(kid, 3, 'D'); seatAt(gramps, 6, 'C');
    pax.forEach((p) => seatAt(p, p.r, p.s));
    att.at(0, 0, R(8)); gary.at(0, 0, FRONT + 0.6); gary2.at(0, 0, FRONT + 0.6);
    HEROES.forEach((p) => { p.group.visible = true; p.group.scale.setScalar(1); p.mesh.rotation.z = 0; p.mesh.position.set(0, 0, 0); });
    gary.group.visible = false; gary2.group.visible = false;
    pax.forEach((p) => (p.group.visible = true));
    Object.values(C.seats).forEach((s) => (s.visible = true));
    C.door.position.x = 0; C.closeBins(); C.placeDisco(0, 0, 0, 0, 0); C.sparkleOn(0, 0); C.setMood(0); C.setGate(false); C.spot.intensity = 0; fog.hide();
    C.setSign(true, true); HEROES.concat(pax).forEach((p) => p.tint('#FFFFFF'));
  };
  const showTint = () => HEROES.concat(pax).forEach((p) => p.tint('#EADFFF'));
  const hideSeats = (...ks) => ks.forEach((k) => { C.seats[k].visible = false; pax.forEach((p) => { if (p.r + p.s === k) p.group.visible = false; }); });
  // crowd moods
  const crowd = (fn) => pax.forEach((p, i) => p.set(fn(p, i)));
  const calm = (t) => crowd((p, i) => ({ mood: 'neutral', blink: blink(t, i * 0.7), look: [0, 0] }));
  const scream = (t, k = 1) => crowd((p, i) => ({ mood: 'shock', scream: 1, armL: [140 + (i % 3) * 10, 20 + Math.sin(t * 20 + i) * 15], armR: [150 - (i % 2) * 15, 15], look: [p.s < 'D' ? 0.6 : -0.6, 0.2], talk: 1, bob: Math.sin(t * 30 + i) * 5 * k }));
  const glare = (t) => crowd((p, i) => ({ mood: 'angry', look: [SEATX[p.s] < -0.5 ? 0.5 : -0.7, -0.1], blink: blink(t, i * 0.6) }));
  const dread = (t) => crowd((p, i) => ({ mood: i % 3 === 0 ? 'worried' : 'shock', look: [0, -0.4], sweat: i % 2 ? 1 : 0, blink: blink(t, i) }));
  const tired = (t) => crowd((p, i) => ({ mood: i % 4 === 0 ? 'sad' : 'tired', look: [0, 0.4], lean: (i % 2 ? 6 : -6), blink: 0 }));
  const happy = (t) => crowd((p, i) => ({ mood: 'happy', armL: [20, 10], armR: [30, 20], blink: blink(t, i) }));
  const clapArms = (t) => { const on = Math.sin(t * 22 + 1) > 0; return on ? { armL: [10, 215], armR: [10, 215], clapFx: 1 } : { armL: [12, 188], armR: [12, 188] }; };
  const clapHead = () => V3(-0.55, 1.33, R(5) + 0.2);

  // 2D overlays
  const pill = (text, y, col = '#FFE14A', fg = '#1F1C33', sc = 1) => { ctx.save(); ctx.font = '900 64px Inter'; const w = ctx.measureText(text).width + 70; ctx.translate(540, y); ctx.scale(sc, sc);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 6, -46, w, 96, 48); ctx.fill(); ctx.fillStyle = col; ctx.strokeStyle = '#1F1C33'; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(-w / 2, -52, w, 96, 48); ctx.fill(); ctx.stroke();
    ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, -2); ctx.restore(); };

  // ══ 0 · FRAME 0: the attendant mid-dive, flying flat across the seats at the clapper's hands ══
  add({ id: 'A00', at: 0, note: 'FRAME 0: flight attendant flying horizontally, big, screaming, arms out at the clapping guy; passengers screaming', draw(lt, d, t, blit) {
    home(); hideSeats('4C', '4B', '4A', '4D', '4E', '4F', '3C', '3B', '3A', '3D', '3E', '3F', '2C', '2D', '2E', '2F', '5D', '5E', '5F', '6D', '6E', '6F'); kid.group.visible = false; scream(t);
    clapper.set({ mood: 'laugh', ...clapArms(t), blink: 0, look: [0.6, 0.1] });
    lady.set({ mood: 'shock', scream: 1, armL: [165, 20], armR: [160, 20], look: [0.8, 0], sweat: 1, bob: Math.sin(t * 30) * 5 });
    gramps.set({ mood: 'shock', scream: 1, armL: [160, 20], armR: [155, 20], sweat: 1, look: [0.3, 0.3] });
    const k = clamp(lt / 0.75); att.group.scale.setScalar(FS0);
    att.at(FX0 - k * 0.1, FY0, R(5) + FZ0).set({ mood: 'shock', scream: 1, armL: [178, 0], armR: [172, 8], legs: 'run', phase: t * 12, talk: 1, look: [-0.9, 0], sweat: 1 }); att.mesh.rotation.z = FR0;
    shoot(ALL(), V3(CX0, 1.32, R(5) + CZ0), V3(CX0 - 0.03, 1.32, R(5) + CZ0 - 0.12), V3(-0.33, 1.18, R(5) + 0.2), null, k, { ...LK.close, fov: FOV0, roll: -0.12, flat: [att] }, CZ0);
    blit();
    // 2D speed streaks trailing behind her (to the right of her head, along her body)
    const hp = att.group.position.clone(); hp.x -= 0.75; hp.y += 0.1; const sp = hp.clone().project(cam); const sx = SX0 - k * 40, sy = SY0;
    ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 12;
    [[-230, 0.9], [-170, 1.1], [190, 0.8], [250, 1.0], [310, 0.7]].forEach(([dy, l], i) => { const x0 = sx + 60 + (i % 2) * 40 + ((t * 900 + i * 70) % 90); ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.moveTo(x0, sy + dy); ctx.lineTo(x0 + 260 * l, sy + dy - 30 * l); ctx.stroke(); });
    ctx.restore();
    // comic 'CLAP!' burst by his hands
    ctx.save(); ctx.translate(CLX, CLY); ctx.rotate(-0.18); const pz = 1 + 0.12 * Math.abs(Math.sin(t * 22)); ctx.scale(pz, pz);
    ctx.font = '900 118px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 22; ctx.strokeStyle = '#1F1C33'; ctx.strokeText('CLAP!', 0, 0); ctx.fillStyle = '#FFE14A'; ctx.fillText('CLAP!', 0, 0); ctx.restore();
  } });
  cue(0.05, 'gasp', { dur: 1.0, gain: 0.8 });

  // ══ 1 · HOOK: he claps, the whole plane screams ══
  add({ id: 'A01', at: cut(2), note: 'FRAME 0: the clapper big, mid-clap and laughing; lady + grandpa + the rows behind SCREAMING; flight attendant flying in over the seats', draw(lt, d, t, blit) {
    home(); hideSeats('4C', '4B', '4A', '4D', '4E', '5D', '5E'); scream(t);
    clapper.set({ mood: 'laugh', ...clapArms(t), blink: 0, bob: Math.abs(Math.sin(t * 22)) * 6, look: [0.2, 0.1] });
    lady.set({ mood: 'shock', scream: 1, armL: [165, 20], armR: [160, 20], look: [0.8, 0], sweat: 1, bob: Math.sin(t * 30) * 5 });
    gramps.set({ mood: 'shock', scream: 1, armL: [160, 20], armR: [155, 20], sweat: 1, look: [-0.3, 0.3] });
    att.group.visible = false;
    shoot(ALL(), V3(0.12, 1.5, R(5) + 1.95), V3(0.08, 1.48, R(5) + 1.75), V3(-0.62, 1.42, R(5) - 0.3), null, lt / Math.max(d, 0.5), { ...LK.close, fov: 60, roll: -0.1 }, 1.8);
    blit();
  } });
  cue(L(2) + 0.05, 'clap', { n: 4, gain: 1.0 }); cue(Wd('screamed', 3) - 0.1, 'gasp', { dur: 1.6, gain: 0.9 });

  add({ id: 'A02', at: Wd('landed', 2) - 0.1, note: 'wide from the front, down the aisle: the whole cabin turns and screams at one clapping guy', draw(lt, d, t, blit) {
    home(); scream(t, 1); att.group.visible = false;
    clapper.set({ mood: 'laugh', ...clapArms(t), look: [0, 0.2] });
    lady.set({ mood: 'shock', armL: [150, 30], armR: [160, 20], look: [0.8, 0], talk: 1 });
    gramps.set({ mood: 'shock', armL: [150, 20], armR: [150, 20], talk: 1 }); kid.set({ mood: 'shock', armL: [150, 20], armR: [150, 20], look: [-0.6, 0.3] });
    shoot(ALL(), V3(0.1, 2.75, R(3.2)), V3(0.0, 2.7, R(3.6)), V3(-0.5, 0.9, R(5.4)), null, eio(clamp(lt / d)), { ...LK.wide, fov: 60, roll: 0.08 });
    blit();
  } });
  

  add({ id: 'A03', at: cut(3), note: 'close: the grandpa right behind him screaming, glasses flying up', draw(lt, d, t, blit) {
    home(); scream(t); hideSeats('5C', '5B'); clapper.group.visible = false; lady.group.visible = false; att.group.visible = false;
    gramps.set({ mood: 'shock', scream: 1, armL: [160, 30], armR: [165, 20], sweat: 1, bob: Math.sin(t * 30) * 6 });
    shoot(ALL(), V3(-0.2, 1.42, R(6) + 1.3), V3(-0.25, 1.4, R(6) + 1.05), V3(-0.55, 1.32, R(6)), null, eio(clamp(lt / d)), { ...LK.close, fov: 50, roll: 0.1 });
    blit();
  } });
  add({ id: 'A04', at: Wd('screamed', 3) - 0.05, note: 'close: two passengers across the aisle shrieking, hugging each other', draw(lt, d, t, blit) {
    home(); scream(t); att.group.visible = false; hideSeats('5D', '5E');
    shoot(ALL(), V3(0.85, 1.35, R(6) + 1.35), V3(0.8, 1.36, R(6) + 1.1), V3(0.75, 1.28, R(6)), null, eio(clamp(lt / d)), { ...LK.close, fov: 54, roll: -0.08 });
    blit();
  } });

  // ══ 2 · the flight attendant dives across three rows ══
  const diveA = 0.55, diveB = Wd('clap', 0);
  const attDive = (t) => { const k = clamp((t - diveA) / (diveB - diveA)); const z = lerp(R(9.2), R(5.3), eo(k)); const y = 1.3 + Math.sin(k * Math.PI) * 0.2; att.at(-0.1, y, z).set({ mood: 'angry', armL: [178, 0], armR: [178, 0], legs: 'jump', talk: 1, look: [-0.5, 0] }); return k; };
  add({ id: 'A05', at: 0.72, note: 'side view low over the seat tops: the attendant flying horizontally over three rows, arms out', draw(lt, d, t, blit) {
    home(); scream(t, 0.5); attDive(t); att.group.scale.setScalar(0.8); att.mesh.rotation.z = -1.42; clapper.group.visible = false; pax.forEach((p) => { if (p.r >= 4 && p.r <= 10) p.group.visible = false; }); lady.group.visible = false; gramps.group.visible = false;
    clapper.set({ mood: 'laugh', ...clapArms(t) }); lady.set({ mood: 'shock', look: [0.6, -0.5] }); gramps.set({ mood: 'shock', armL: [150, 20], armR: [150, 20], talk: 1 });
    const az = att.group.position.z;
    shoot(ALL(), V3(-1.45, 1.55, az + 0.75), V3(-1.45, 1.55, az + 0.85), V3(0.6, 1.4, az + 0.85), null, clamp(lt / d), { ...LK.wide, fov: 66, flat: [att] });
    blit();
  } });
  add({ id: 'A06', at: Wd('stop', 0) - 0.1, note: 'from the front: she lands across his row and grabs both his hands mid-clap', draw(lt, d, t, blit) {
    home(); dread(t); hideSeats('4C', '4B');
    const k = attDive(t); att.mesh.rotation.z = 1.5; att.at(lerp(1.6, 0.9, eo(k)), lerp(1.9, 1.4, eo(k)), R(5) + 0.6);
    if (k >= 1) { att.mesh.rotation.z = 0; const q = eob(clamp((t - diveB) / 0.25)); att.at(lerp(0.4, 0.02, q), 0, R(5) + 0.45).set({ mood: 'angry', sweat: 1, armL: [lerp(150, 92, q), -10], armR: [40, 20], lean: lerp(-25, -12, q), look: [-0.8, 0], talk: 1 }); }
    const grabbed = t > diveB + 0.1;
    clapper.set(grabbed ? { mood: 'happy', armL: [-30, 205], armR: [-30, 205], look: [0.3, 0.2] } : { mood: 'laugh', ...clapArms(t) });
    lady.set({ mood: 'shock', armL: [140, 40], armR: [30, 20], look: [0.6, -0.2] });
    shoot(ALL(), V3(0.1, 1.5, R(5) + 2.0), V3(0.05, 1.45, R(5) + 1.7), V3(-0.45, 1.2, R(5)), null, eio(clamp(lt / d)), { ...LK.close, fov: 54 });
    blit();
  } });
  cue(Wd('clap', 0) + 0.05, 'thud', { gain: 0.8 });

  add({ id: 'A07', at: cut(1), note: '"Too late." extreme close-up: his grin freezes into worry, push-in', draw(lt, d, t, blit) {
    home(); dread(t); hideSeats('4C', '4B'); att.group.visible = false;
    clapper.set({ mood: lt > 0.25 ? 'worried' : 'happy', armL: [-30, 205], armR: [-30, 205], sweat: lt > 0.3 ? 1 : 0, look: [-0.5, 0] });
    const h = clapHead(); shoot(ALL(), V3(h.x + 0.25, h.y + 0.05, h.z + 1.35), V3(h.x + 0.12, h.y + 0.03, h.z + 0.95), h, null, eo(clamp(lt / d)), { ...LK.close, fov: 44 });
    blit();
  } });

  // ══ 3 · the rule ══
  const signShot = (id, at, note, punch) => add({ id, at, note, draw(lt, d, t, blit) {
    home(); glare(t); att.group.visible = false;
    C.setSign(true, punch ? Math.sin(t * 14) > -0.2 : true);
    const s = C.sign.position; const k = punch ? eob(clamp(lt / 0.35)) : eio(clamp(lt / d));
    const from = punch ? V3(s.x + 0.3, s.y - 0.3, s.z + 1.3) : V3(s.x - 0.1, s.y - 0.3, s.z + 1.5), to = punch ? V3(s.x + 0.18, s.y - 0.1, s.z + 0.55) : V3(s.x, s.y - 0.25, s.z + 1.1);
    shoot(ALL(), from, to, V3(punch ? s.x + 0.2 : s.x, s.y, s.z), null, k, { ...LK.close, fov: 46 }, from.distanceTo(s));
    blit();
  } });
  signShot('A08', cut(4), 'the cabin sign: FLIGHT 88 + a crossed-out clapping icon', false);
  cue(L(4) + 0.05, 'chime', { gain: 0.9 });
  add({ id: 'A09', at: Wd('one', 4) - 0.1, note: 'reverse: every passenger glaring at the clapper', draw(lt, d, t, blit) {
    home(); glare(t); att.group.visible = false;
    clapper.set({ mood: 'worried', sweat: 1, look: [0.4, -0.2], armL: [10, 10], armR: [10, 10] });
    shoot(ALL(), V3(-0.15, 1.75, R(3) + 0.3), V3(-0.12, 1.65, R(3) - 0.1), V3(-0.2, 1.15, R(7)), null, eio(clamp(lt / d)), { ...LK.wide, fov: 52, roll: 0.04 });
    blit();
  } });
  signShot('A10', cut(5), '"nobody claps." punch-in on the red no-clapping icon, blinking', true);
  cue(L(5) + 0.05, 'chime', { gain: 0.7 });

  // ══ 4 · the cockpit door ══
  const doorA = L(6) + 0.15, doorB = Le(6) - 0.1;
  const doorOpen = (t) => { const k = eio(clamp((t - doorA) / (doorB - doorA))); C.door.position.x = k * 0.9; fog.fog(V3(0, 0.6, FRONT - 0.2), t, 0.9, k * 0.6); C.cpGlow.material.color.set('#9B5CFF'); return k; };
  add({ id: 'A11', at: cut(6), note: 'low from row 2: the cockpit door slides open, purple light and fog pour out', draw(lt, d, t, blit) {
    home(); dread(t); const k = doorOpen(t); showLight(t, k * 0.5, FRONT - 0.4); gary.group.visible = k > 0.15; gary.at(0, 0, FRONT - 0.1); gary.set({ mood: 'laugh', armL: [150, 30], armR: [155, 30], holdR: PROPS.mic, blink: 0 }); att.at(-0.62, 0, FRONT - 0.55).set({ mood: k > 0.3 ? 'shock' : 'worried', sweat: 1, armL: [150, 120], armR: [150, 120], look: [0.6, 0], blink: 0 });
    C.spot.intensity = 6 * k; C.spot.position.set(0, 2.85, FRONT - 3); C.spot.target.position.set(0, 1.0, FRONT - 0.1); C.setMood(k * 0.6, t, FRONT);
    shoot(ALL(), V3(0.3, 1.0, R(2.6)), V3(0.22, 1.0, R(2.1)), V3(-0.05, 1.35, FRONT), null, eio(clamp(lt / d)), { ...LK.show, fov: 60, roll: -0.06 });
    blit();
  } });
  cue(doorA, 'slide', { gain: 0.9 });
  cue(Le(6) - 0.2, 'rumble', { dur: 1.8, gain: 0.5 });

  const garyOut = (t) => { const k = eo(clamp((t - (L(7) - 0.1)) / 0.9)); gary.group.visible = true; gary.at(0, 0, lerp(FRONT + 0.5, FRONT - 0.7, k)); return k; };
  const showLight = (t, k = 1, zc = FRONT - 1) => { if (k > 0.5) showTint(); C.setMood(k, t, zc); C.spot.intensity = 6 * k; C.spot.position.set(0, 2.85, zc - 3.2); C.spot.target.position.set(0, 1.0, zc); };
  add({ id: 'A12', at: cut(7), note: 'hero shot from the floor: Captain Gary steps out of the fog, arms wide', draw(lt, d, t, blit) {
    home(); dread(t); att.group.visible = false; C.door.position.x = 0.9; fog.fog(V3(0, 0.5, FRONT - 0.3), t, 1.0, 0.25);
    const k = garyOut(t); showLight(t, 0.55, FRONT - 0.7);
    gary.set({ mood: 'smug', armL: [lerp(10, 120, k), 30], armR: [lerp(10, 130, k), 30], legs: k < 1 ? 'walk' : 'stand', phase: t * 9, blink: 0 });
    shoot(ALL(), V3(0.25, 0.45, FRONT - 2.1), V3(0.2, 0.5, FRONT - 1.8), V3(0, 1.3, FRONT - 0.5), null, eio(clamp(lt / d)), { ...LK.show, fov: 60, roll: 0.06 });
    blit();
  } });
  cue(L(7) + 0.1, 'sparkle', { gain: 0.8 });
  add({ id: 'A13', at: Wd('sequin', 8) - 0.15, note: 'close on the gold sequin jacket glittering, tilt up to his face', draw(lt, d, t, blit) {
    home(); dread(t); att.group.visible = false; C.door.position.x = 0.9; fog.fog(V3(0, 0.5, FRONT - 0.3), t, 1.0, 0.15);
    gary.group.visible = true; gary.at(0, 0, FRONT - 0.7); gary.restyle({ sparkle: Math.floor(t * 10) }); showLight(t, 0.6, FRONT - 0.7);
    gary.set({ mood: 'smug', armL: [120, 30], armR: [130, 30], blink: 0, s: Math.floor(t * 10) });
    shoot(ALL(), V3(0.05, 1.2, FRONT - 2.1), V3(0.05, 1.35, FRONT - 1.8), V3(0, 1.15, FRONT - 0.7), V3(0, 1.4, FRONT - 0.7), eio(clamp(lt / d)), { ...LK.show, fov: 46 });
    blit();
  } });
  add({ id: 'A14', at: Wd('mic', 8) - 0.35, note: 'he whips up a microphone and winks', draw(lt, d, t, blit) {
    home(); dread(t); att.group.visible = false; C.door.position.x = 0.9;
    gary.group.visible = true; gary.at(0, 0, FRONT - 0.7); showLight(t, 0.65, FRONT - 0.7);
    const up = eob(clamp(lt / 0.3)); gary.set({ mood: lt > 0.35 ? 'sly' : 'smug', armR: [lerp(30, 150, up), lerp(20, 30, up)], holdR: PROPS.mic, armL: [60, 70], blink: lt > 0.45 && lt < 0.6 ? 1 : 0 });
    shoot(ALL(), V3(-0.25, 1.5, FRONT - 1.95), V3(-0.15, 1.5, FRONT - 1.6), V3(0, 1.55, FRONT - 0.7), null, eio(clamp(lt / d)), { ...LK.show, fov: 46, roll: -0.05 });
    blit();
  } });

  // ══ 5 · "Thank you! You've been a beautiful crowd!" ══
  add({ id: 'A15', at: cut(9), note: 'Gary in the aisle, spotlight, arms wide into the mic; rows of horrified heads in the foreground', draw(lt, d, t, blit) {
    home(); dread(t); att.group.visible = false; C.door.position.x = 0.9;
    gary.group.visible = true; gary.at(0, 0, R(1) + 0.4); showLight(t, 0.7, R(1) + 0.4);
    gary.set({ mood: 'happy', talk: talk(t, t < Le(9)), armR: [150, 30], holdR: PROPS.mic, armL: [lerp(60, 140, clamp(lt / 0.6)), 20], blink: blink(t) });
    shoot(ALL(), V3(-0.3, 1.55, R(4) - 0.2), V3(-0.22, 1.5, R(3.6)), V3(0, 1.35, R(1) + 0.4), null, eio(clamp(lt / d)), { ...LK.show, fov: 50 });
    blit();
  } });
  add({ id: 'A16', at: Wd('beautiful', 9) - 0.25, note: 'reaction: the clapper sinking low in his seat, lady side-eyeing him', draw(lt, d, t, blit) {
    home(); dread(t); att.group.visible = false; hideSeats('4C', '4B', '4A'); showLight(t, 0.7, R(3));
    clapper.set({ mood: 'worried', sweat: 1, look: [0.5, -0.5], armL: [10, 10], armR: [10, 10], bob: lerp(0, 60, clamp(lt / d)) });
    lady.set({ mood: 'angry', look: [0.9, 0], blink: 0 });
    shoot(ALL(), V3(-0.55, 1.4, R(5) + 1.75), V3(-0.65, 1.35, R(5) + 1.5), V3(-0.8, 1.15, R(5)), null, eio(clamp(lt / d)), { ...LK.close, fov: 50 });
    blit();
  } });

  // ══ 6 · purple lights + the disco ball ══
  const purpleT = Wd('purple', 10);
  add({ id: 'A17', at: cut(10), note: 'wide down the aisle: on "purple" the whole cabin flips to purple show lighting', draw(lt, d, t, blit) {
    home(); dread(t); att.group.visible = false; C.door.position.x = 0.9;
    gary.group.visible = true; gary.at(0, 0, R(2)); gary.set({ mood: 'happy', armR: [150, 30], holdR: PROPS.mic, armL: [130, 20], blink: 0 });
    const k = clamp((t - purpleT + 0.05) / 0.12); C.setMood(k, t, R(4)); C.spot.intensity = 5 * k; C.spot.position.set(0, 2.85, R(4)); C.spot.target.position.set(0, 1, R(2));
    shoot(ALL(), V3(0.1, 2.3, R(9)), V3(0.1, 2.2, R(8.4)), V3(0, 1.25, R(2)), null, eio(clamp(lt / d)), { ...LK.show, fov: 56 });
    blit();
  } });
  cue(purpleT, 'sparkle', { gain: 0.6 });
  const binT = Wd('disco', 11) - 0.15, dropT = Wd('dropped', 11);
  const discoAt = (t) => { const k = eob(clamp((t - dropT + 0.1) / 0.5)); C.openBin(1, 4, clamp((t - binT) / 0.25)); C.placeDisco(0.1, 2.3, R(4) - 0.46, k * 0.75, t); C.sparkleOn(t, k, R(4)); return k; };
  add({ id: 'A18', at: cut(11), note: 'close on overhead bin 4: it pops open by itself', draw(lt, d, t, blit) {
    home(); dread(t); att.group.visible = false; C.setMood(1, t, R(4)); discoAt(t);
    shoot(ALL(), V3(-0.25, 1.35, R(4) + 1.5), V3(-0.2, 1.4, R(4) + 1.3), V3(0.75, 2.15, R(4) - 0.4), null, eio(clamp(lt / d)), { ...LK.show, fov: 58, roll: 0.06 });
    blit();
  } });
  cue(binT + 0.05, 'pop', { gain: 0.9 });
  add({ id: 'A19', at: dropT - 0.05, note: 'the disco ball drops out on its string and spins; sparkles sweep over the faces', draw(lt, d, t, blit) {
    home(); dread(t); att.group.visible = false; C.setMood(1, t, R(4)); const k = discoAt(t);
    gary.group.visible = true; gary.at(0, 0, R(2)); gary.set({ mood: 'happy', armR: [150, 30], holdR: PROPS.mic, armL: [150, 20], blink: 0 });
    shoot(ALL(), V3(-0.15, 1.25, R(6) + 0.2), V3(-0.12, 1.3, R(6) + 0.6), V3(0.05, 1.7, R(4) - 0.4), null, eio(clamp(lt / d)), { ...LK.show, fov: 54 });
    blit();
  } });
  cue(dropT + 0.1, 'boing', { gain: 0.7 }); cue(dropT + 0.35, 'sparkle', { gain: 0.8, dur: 1.5 });

  // ══ 7 · the lady: "It's not a rule. It's a hostage situation." ══
  const showOn = (t, z = R(5)) => { showTint(); C.setMood(1, t, z); C.openBin(1, 4, 1); C.placeDisco(0.1, 2.3, R(4) - 0.46, 0.75, t); C.sparkleOn(t, 1, z); };
  add({ id: 'A20', at: cut(12), note: 'two-shot in purple light: the lady leans over and whispers to him', draw(lt, d, t, blit) {
    home(); dread(t); att.group.visible = false; hideSeats('4C', '4B', '4A'); showOn(t);
    lady.set({ mood: 'tired', lean: 10, talk: 0, look: [0.8, 0], blink: 0 }); clapper.set({ mood: 'worried', sweat: 1, look: [-0.8, 0] });
    shoot(ALL(), V3(-0.4, 1.45, R(5) + 1.9), V3(-0.5, 1.42, R(5) + 1.6), V3(-0.8, 1.25, R(5)), null, eio(clamp(lt / d)), { ...LK.close, fov: 50 });
    blit();
  } });
  add({ id: 'A21', at: cut(13), note: 'close on the lady, deadpan: "It\'s not a rule."', draw(lt, d, t, blit) {
    home(); dread(t); att.group.visible = false; hideSeats('4C', '4B', '4A'); showOn(t);
    clapper.group.visible = false; lady.set({ mood: 'tired', talk: talk(t, t < Wd('hostage', 13) - 0.3), look: [0.4, 0], blink: blink(t) });
    const h = V3(-1.03, 1.33, R(5)); shoot(ALL(), V3(h.x + 0.1, h.y + 0.02, h.z + 1.25), V3(h.x + 0.05, h.y, h.z + 1.0), h, null, eio(clamp(lt / d)), { ...LK.close, fov: 44 });
    blit();
  } });
  add({ id: 'A22', at: Wd('hostage', 13) - 0.55, note: '"It\'s a hostage situation." the clapper\'s horrified close-up, push-in', draw(lt, d, t, blit) {
    home(); dread(t); att.group.visible = false; hideSeats('4C', '4B', '4A'); showOn(t);
    clapper.set({ mood: 'shock', sweat: 1, look: [-0.6, 0], armL: [130, 70], armR: [130, 70], talk: 0.3 });
    lady.group.visible = false; const h = clapHead(); shoot(ALL(), V3(h.x + 0.3, h.y + 0.05, h.z + 1.4), V3(h.x + 0.15, h.y + 0.02, h.z + 0.95), h, null, eo(clamp(lt / d)), { ...LK.close, fov: 44, roll: -0.06 });
    blit();
  } });
  cue(Wd('hostage', 13), 'heartbeat', { gain: 0.6 });

  // ══ 8 · eleven songs, a costume change, a magic trick ══
  add({ id: 'A23', at: cut(14), note: 'Gary belting into the mic in the spotlight, song counter flipping 1 to 11', draw(lt, d, t, blit) {
    home(); dread(t); att.group.visible = false; showOn(t, R(3));
    gary.group.visible = true; gary.at(0, 0, R(3) + 0.4); C.spot.intensity = 6; C.spot.position.set(0, 2.85, R(3) - 2.5); C.spot.target.position.set(0, 1, R(3) + 0.4);
    gary.set({ mood: 'laugh', talk: talk(t), armR: [150, 30], holdR: PROPS.mic, armL: [160, 10], lean: Math.sin(t * 6) * 6, blink: 0 });
    shoot(ALL(), V3(0.4, 1.3, R(3) - 1.6), V3(0.3, 1.35, R(3) - 1.3), V3(0, 1.45, R(3) + 0.4), null, eio(clamp(lt / d)), { ...LK.show, fov: 50 });
    blit();
    const n = Math.min(11, 1 + Math.floor(clamp((t - L(14)) / (Le(14) - L(14) + 0.1)) * 11)); pill(`SONG ${n} OF 11`, 300, '#FFE14A', '#1F1C33', lt < 0.12 ? eob(lt / 0.12) : 1);
  } });
  cue(L(14) + 0.05, 'ding', { gain: 0.5 });
  add({ id: 'A24', at: cut(15), note: 'costume change: Gary now in red sequins and a white top hat, striking a pose', draw(lt, d, t, blit) {
    home(); dread(t); att.group.visible = false; showOn(t, R(3)); fog.fog(V3(0, 0.5, R(3)), t, 0.8, 0.25);
    gary2.group.visible = true; gary2.at(0, 0, R(3) + 0.4); C.spot.intensity = 6; C.spot.position.set(0, 2.85, R(3) - 2.5); C.spot.target.position.set(0, 1, R(3) + 0.4);
    gary2.set({ mood: 'proud', armR: [165, 10], holdR: PROPS.mic, armL: [60, 100], lean: -6, blink: 0 });
    shoot(ALL(), V3(-0.3, 1.2, R(3) - 1.9), V3(-0.2, 1.3, R(3) - 1.5), V3(0, 1.3, R(3) + 0.4), null, eio(clamp(lt / d)), { ...LK.show, fov: 52, roll: 0.07 });
    blit();
  } });
  cue(L(15) + 0.05, 'sparkle', { gain: 0.8 });
  const doveT = Wd('seatbelt', 16);
  add({ id: 'A25', at: cut(16), note: 'magic trick: Gary yanks the clapper\'s seatbelt and a white dove pops out of the buckle', draw(lt, d, t, blit) {
    home(); dread(t); att.group.visible = false; hideSeats('4C', '4B', '4A'); showOn(t, R(5));
    C.disco.visible = false; C.sparkleOn(t, 0.6, R(5)); hideSeats('4D', '4E'); gary2.group.visible = true; gary2.at(-0.12, 0, R(5) + 0.45);
    const popped = t > doveT; gary2.set({ mood: popped ? 'laugh' : 'sly', armR: [popped ? 165 : 140, popped ? 0 : 20], holdR: popped ? PROPS.dove : PROPS.seatbelt, armL: [120, 40], holdL: PROPS.mic, v: popped ? 'dove' : 'belt', blink: 0 });
    clapper.set({ mood: popped ? 'shock' : 'worried', sweat: 1, look: [0.5, -0.5] }); lady.set({ mood: 'tired', look: [0.5, -0.3], blink: 0 });
    shoot(ALL(), V3(0.35, 1.5, R(5) + 2.5), V3(0.3, 1.45, R(5) + 2.2), V3(-0.05, 1.45, R(5) + 0.3), null, eio(clamp(lt / d)), { ...LK.show, fov: 60 });
    blit();
  } });
  cue(doveT + 0.02, 'pop', { gain: 0.9 }); cue(doveT + 0.15, 'chirp', { dur: 0.9, gain: 0.6 });

  // ══ 9 · ninety minutes at the gate ══
  add({ id: 'A26', at: cut(17), note: 'exhausted two-shot: the clapper and the lady slumped, Gary still singing behind them; clock pill 1:30:00', draw(lt, d, t, blit) {
    home(); tired(t); att.group.visible = false; C.setGate(true); showOn(t, R(5)); hideSeats('4C', '4B', '4A');
    clapper.set({ mood: 'tired', lean: -10, bob: 30, look: [0, 0.4] }); lady.set({ mood: 'tired', lean: 12, blink: 0 });
    gary2.group.visible = true; gary2.at(0.1, 0, R(8)); gary2.set({ mood: 'laugh', talk: talk(t), armR: [150, 30], holdR: PROPS.mic, armL: [160, 10], lean: Math.sin(t * 6) * 6 });
    shoot(ALL(), V3(-0.5, 1.4, R(5) + 1.7), V3(-0.55, 1.38, R(5) + 1.45), V3(-0.75, 1.22, R(5)), null, eio(clamp(lt / d)), { ...LK.close, fov: 52 });
    blit();
    const m = Math.floor(lerp(0, 90, clamp(lt / (d * 0.8)))); pill(`${String(Math.floor(m / 60))}:${String(m % 60).padStart(2, '0')}:00 AT THE GATE`, 300, '#FFFFFF', '#1F1C33', lt < 0.12 ? eob(lt / 0.12) : 1);
  } });
  add({ id: 'A27', at: Wd('parked', 17) - 0.15, note: 'wide: the whole cabin slumped and exhausted under the purple lights', draw(lt, d, t, blit) {
    home(); tired(t); att.group.visible = false; C.setGate(true); showOn(t, R(5));
    clapper.set({ mood: 'tired', lean: -8 }); lady.set({ mood: 'tired', lean: 8 }); gramps.set({ mood: 'tired', lean: 10 }); kid.set({ mood: 'tired' });
    gary2.group.visible = true; gary2.at(0, 0, R(7)); gary2.set({ mood: 'laugh', talk: talk(t), armR: [150, 30], holdR: PROPS.mic, armL: [150, 10] });
    shoot(ALL(), V3(0.2, 2.4, R(1) + 0.5), V3(0.15, 2.3, R(1) - 0.1), V3(0, 1.1, R(6)), null, eio(clamp(lt / d)), { ...LK.show, fov: 56 });
    blit();
    ctx.fillStyle = '#1F1C33'; ctx.fillRect(0, 0, 1080, 330); pill('DOORS OPEN: AFTER ENCORE', 200, '#FF5A5F', '#FFFFFF', lt < 0.12 ? eob(lt / 0.12) : 1);
  } });

  // ══ 10 · the bow, the bags… and "Encore!" ══
  const bowT = Wd('bowed', 18);
  add({ id: 'A28', at: cut(18), note: 'Gary takes a deep bow in the spotlight', draw(lt, d, t, blit) {
    home(); tired(t); att.group.visible = false; C.setGate(true); showOn(t, R(2));
    gary2.group.visible = true; gary2.at(0, 0, R(2) + 0.3); C.spot.intensity = 6; C.spot.position.set(0, 2.85, R(2) - 2.5); C.spot.target.position.set(0, 1, R(2) + 0.3);
    const b = eio(clamp((t - bowT + 0.2) / 0.5)); gary2.set({ mood: 'proud', lean: -b * 14, squash: -b * 0.12, armR: [lerp(150, 40, b), 30], holdR: PROPS.mic, armL: [lerp(120, 70, b), 40], blink: 0 });
    hideSeats('3C', '3D', '4C', '4D'); kid.group.visible = false; shoot(ALL(), V3(-0.1, 1.5, R(2) - 2.2), V3(-0.08, 1.45, R(2) - 1.9), V3(0.02, 1.15, R(2) + 0.3), null, eio(clamp(lt / d)), { ...LK.show, fov: 60 });
    blit();
  } });
  add({ id: 'A29', at: Wd('everyone', 18) - 0.12, note: 'relief: everyone jumps up, grabbing bags from the open bins', draw(lt, d, t, blit) {
    home(); C.setGate(true); showOn(t, R(5)); att.group.visible = false;
    for (let r = 2; r <= 9; r++) { C.openBin(-1, r, 1); C.openBin(1, r, 1); }
    crowd((p, i) => ({ mood: 'happy', armL: [i % 2 ? 165 : 20, 10], armR: [i % 2 ? 20 : 160, 10], holdL: i % 2 ? PROPS.bag : null, holdR: i % 2 ? null : PROPS.bag, v: 'b' + (i % 2), bob: Math.abs(Math.sin(t * 8 + i)) * 10 }));
    pax.forEach((p) => { p.group.position.y = 0.3; });
    clapper.at(-0.15, 0.0, R(5)).set({ mood: 'happy', armR: [160, 10], holdR: PROPS.bag, v: 'b', armL: [30, 10], legs: 'stand' });
    shoot(ALL(), V3(0.15, 1.95, R(2) - 0.2), V3(0.1, 1.9, R(2) - 0.6), V3(-0.1, 1.4, R(7)), null, eio(clamp(lt / d)), { ...LK.show, fov: 54 });
    blit();
  } });
  const encT = L(20);
  add({ id: 'A30', at: cut(19), note: 'a little kid in row 3 climbs up on his seat and takes a big breath; heads turn', draw(lt, d, t, blit) {
    home(); C.setGate(true); showOn(t, R(3)); att.group.visible = false;
    crowd((p, i) => ({ mood: 'shock', look: [p.s < 'D' ? 0.7 : -0.2, -0.3], armL: [20, 10], armR: [20, 10], blink: 0 })); pax.forEach((p) => { p.group.position.y = 0.3; });
    hideSeats('2D', '2E', '2F'); pax.forEach((p) => { if (p.r === 2 && p.s >= 'D') p.group.visible = false; }); kid.at(0.55, 0.62, R(3) + 0.05).set({ mood: 'happy', armL: [60, 80], armR: [60, 80], squash: -Math.min(0.06, lt * 0.05), look: [-0.3, 0.3], blink: 0 });
    shoot(ALL(), V3(0.15, 1.25, R(3) + 1.3), V3(0.2, 1.2, R(3) + 1.05), V3(0.55, 1.45, R(3)), null, eio(clamp(lt / d)), { ...LK.close, fov: 52, roll: 0.05 });
    blit();
  } });
  add({ id: 'A31', at: encT - 0.08, note: '"ENCORE!" extreme close-up: the kid yelling, arms up', draw(lt, d, t, blit) {
    home(); C.setGate(true); showOn(t, R(3)); att.group.visible = false;
    hideSeats('2D', '2E', '2F'); pax.forEach((p) => { if (p.r === 2 && p.s >= 'D') p.group.visible = false; }); kid.at(0.55, 0.62, R(3) + 0.05).set({ mood: 'laugh', armL: [165, 10], armR: [165, 10], talk: 1, blink: 0, bob: Math.sin(t * 30) * 4 });
    const h = V3(0.55, 1.62, R(3)); shoot(ALL(), V3(h.x - 0.2, h.y - 0.1, h.z + 1.4), V3(h.x - 0.1, h.y - 0.05, h.z + 1.0), h, null, eob(clamp(lt / 0.3)), { ...LK.close, fov: 46, roll: -0.1 });
    blit();
  } });
  cue(encT + 0.1, 'gasp', { dur: 1.2, gain: 0.7 });
  add({ id: 'A32', at: cut(21), note: 'Gary\'s eyes fill with tears, hand on his heart, slow push-in', draw(lt, d, t, blit) {
    home(); C.setGate(true); showOn(t, R(2)); att.group.visible = false;
    gary2.group.visible = true; gary2.at(0, 0, R(2) + 0.3); C.spot.intensity = 6; C.spot.position.set(0, 2.85, R(2) - 2.5); C.spot.target.position.set(0, 1, R(2) + 0.3);
    gary2.set({ mood: 'sad', tears: 1, armL: [40, 120], armR: [40, 60], holdR: PROPS.mic, look: [0.3, 0.2], blink: 0 });
    const h = V3(0, 1.55, R(2) + 0.3); shoot(ALL(), V3(h.x + 0.3, h.y - 0.05, h.z - 1.6), V3(h.x + 0.15, h.y, h.z - 1.15), h, null, eio(clamp(lt / d)), { ...LK.show, fov: 46 });
    blit();
  } });
  cue(L(21) + 0.1, 'sparkle', { gain: 0.5 });
  add({ id: 'A33', at: cut(22), note: 'Gary points the mic at the kid: "For you, buddy?"', draw(lt, d, t, blit) {
    home(); C.setGate(true); showOn(t, R(2)); att.group.visible = false;
    gary2.group.visible = true; gary2.at(0.05, 0, R(2) + 0.3); C.spot.intensity = 6; C.spot.position.set(0, 2.85, R(2) - 2.5); C.spot.target.position.set(0, 1, R(2) + 0.3);
    gary2.set({ mood: 'happy', tears: 1, talk: talk(t, t < Wd('the', 22) - 0.1), armR: [110, 20], holdR: PROPS.mic, armL: [100, 10], blink: 0 });
    kid.at(0.55, 0.62, R(3) + 0.05).set({ mood: 'happy', armL: [160, 10], armR: [160, 10] });
    shoot(ALL(), V3(-0.3, 1.55, R(2) - 1.7), V3(-0.2, 1.52, R(2) - 1.35), V3(0.12, 1.45, R(2.2)), null, eio(clamp(lt / d)), { ...LK.show, fov: 54 });
    blit();
  } });
  const albumT = Wd('whole', 22);
  add({ id: 'A34', at: albumT - 0.2, note: '"The whole album." pull back down the aisle: the cabin collapses in despair, the clapper slides under his seat; disco ball spins', draw(lt, d, t, blit) {
    home(); C.setGate(true); showOn(t, R(4)); att.group.visible = false;
    crowd((p, i) => ({ mood: i % 3 ? 'sad' : 'dizzy', lean: i % 2 ? 14 : -14, armL: [i % 2 ? 160 : 10, 10], armR: [i % 2 ? 10 : 160, 10], tears: i % 3 ? 1 : 0 }));
    gary2.group.visible = true; gary2.at(0, 0, R(2) + 0.3); gary2.set({ mood: 'laugh', talk: talk(t, t < Le(22)), armR: [160, 20], holdR: PROPS.mic, armL: [150, 10], blink: 0, lean: Math.sin(t * 6) * 6 });
    kid.at(0.55, 0.62, R(3) + 0.05).set({ mood: 'laugh', armL: [165, 10], armR: [165, 10] });
    clapper.set({ mood: 'sad', tears: 1, bob: lerp(20, 150, clamp(lt / 1.5)), armL: [150, 30], armR: [150, 30] });
    lady.set({ mood: 'tired', lean: 12 }); gramps.set({ mood: 'dizzy', lean: -10 });
    shoot(ALL(), V3(-0.1, 2.25, R(4.6)), V3(-0.05, 2.5, R(6.5)), V3(0.0, 1.3, R(2)), null, eio(clamp(lt / d)), { ...LK.show, fov: 56 });
    blit();
  } });
  add({ id: 'A35', at: albumT + 0.85, note: 'last beat: the clapper, crying, slowly sliding down out of sight in his seat', draw(lt, d, t, blit) {
    home(); C.setGate(true); showOn(t, R(5)); att.group.visible = false; hideSeats('4C', '4B', '4A');
    lady.set({ mood: 'tired', lean: 10, armL: [60, 90], armR: [10, 10] });
    clapper.set({ mood: 'sad', tears: 1, bob: lerp(10, 120, eio(clamp(lt / d))), armL: [10, 10], armR: [10, 10], look: [0, 0.4] });
    const h = clapHead(); shoot(ALL(), V3(h.x + 0.2, h.y + 0.1, h.z + 1.6), V3(h.x + 0.15, h.y, h.z + 1.3), V3(h.x, h.y - 0.05, h.z), V3(h.x, h.y - 0.22, h.z), eio(clamp(lt / d)), { ...LK.close, fov: 46 });
    blit();
  } });
  cue(albumT + 0.2, 'gasp', { dur: 1.5, gain: 0.6 }); cue(Le(22) + 0.2, 'sparkle', { gain: 0.6 });

  return { shots: S, cues: CUES };
}
