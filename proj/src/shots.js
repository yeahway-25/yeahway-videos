// MILO TRIES BUILDING A SNOWMAN — shot list. One snowy hill set; every shot poses everyone it needs (frames render
// out of order), places the runaway snowball, moves the camera.
import * as THREE from 'three';
import { ctx, clamp, lerp, seg, eo, eio, eob, rnd } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import * as WD from './core/world.js';
import { Toon, PROPS } from './core/toon.js';
import { snowHill, snowball, mailbox, gnome, hotTub, inflatable, parcel3d, puffs, hy, pitch, BALL_R, rollAt, V3, sph, cyl } from './sets.js';

const mix = (a, b, k) => a.clone().lerp(b, k);
const talk = (t, on = 1) => (on ? 0.25 + 0.75 * Math.abs(Math.sin(t * 13)) * (0.6 + 0.4 * Math.sin(t * 5.3)) : 0);
const blink = (t, off = 0) => (((t + off) % 3.3) < 0.12 ? 1 : 0);

const LOOK = {
  milo: { body: '#3F8F6B', hat: 'beanie', hatCol: '#F2B632', extra: ['glasses'], neck: 'none', pattern: 'plain' },
  brad: { body: '#2F5BB8', hat: 'quiff', hatCol: '#3A2418', neck: 'tie', neckCol: '#D8343F', pattern: 'vest', patCol: '#24478F' },
  bradC: { body: '#2F5BB8', hat: 'quiff', hatCol: '#3A2418', neck: 'tie', neckCol: '#D8343F', pattern: 'vest', patCol: '#24478F', extra: ['carrot'] },
  tub: { body: '#F2B8A0', hat: 'none', extra: ['mustache'], mustacheCol: '#7A4A2E' },
  courier: { body: '#7A5232', hat: 'cap', hatCol: '#5A3A22', pattern: 'plain' },
  judge: { body: '#B98ACF', hat: 'bun', hatCol: '#6B4A3A', neck: 'scarf', neckCol: '#F2C230', extra: ['glasses'] },
  judge2: { body: '#4FB3A9', hat: 'beanie', hatCol: '#D8343F', neck: 'scarf', neckCol: '#FFFFFF', extra: ['mustache'] },
  kid: { body: '#E8734A', hat: 'beanie', hatCol: '#3C6FB6', kid: true, extra: ['freckles'] },
};
const person = (k, opts) => new Toon({ ...LOOK[k], extra: [...(LOOK[k].extra || [])] }, opts);

// the ball's sideways path down the hill (x as a function of z)
const PATH = [[14, -8], [10, -7], [4, -4.6], [0, -1.6], [-6, -3.0], [-8, -3.5], [-10, -1.2], [-13, 4.0], [-16, 4.1], [-19, 4.9], [-21, 4.4], [-24.5, 3.2], [-27, -1.4], [-29, -4.7], [-33, -3.2], [-40, 0], [-300, 0]];
const px = (z) => { for (let i = 0; i < PATH.length - 1; i++) { const [z0, x0] = PATH[i], [z1, x1] = PATH[i + 1]; if (z <= z0 && z >= z1) { const k = (z0 - z) / (z0 - z1); return lerp(x0, x1, k * k * (3 - 2 * k)); } } return 0; };
const CAP = { mb: -8, gn: -13, tub: -19, parcel: -24.5, infl: -29 };

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.12);
  const cam = camera(46);
  const LK = { day: { bloom: 0.16, aperture: 0.0009, maxblur: 0.007 }, close: { bloom: 0.16, aperture: 0.0016, maxblur: 0.009 } };
  const shoot = (scene, people, from, to, at, at2, k, look, focus) => {
    const f = look.fov || 46; if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); }
    cam.position.copy(mix(from, to, k)); const tgt = at2 ? mix(at, at2, k) : at; cam.lookAt(tgt); if (look.roll) cam.rotateZ(look.roll);
    people.forEach((p) => p.face(cam));
    E.render(scene, cam, { ...look, focus: focus ?? cam.position.distanceTo(tgt) });
  };

  const H = snowHill(E), scene = H.scene;
  const B = snowball(scene);
  // items glued onto the ball (copies of the roadside ones)
  const sMb = B.stick(mailbox(), V3(-0.55, 0.15, 0.8), 0.35);
  const sGn = B.stick(gnome(), V3(0.5, 0.45, -0.7), 0.1);
  const sTub = hotTub(); scene.add(sTub); sTub.scale.setScalar(0.85);
  const sPar = B.stick(parcel3d(), V3(-0.25, 0.75, 0.6), 0.12);
  const sInf = B.stick(inflatable(), V3(-0.55, 0.6, -0.6), 0.25); sInf.scale.setScalar(0.62);
  const STUCK = [[sMb, CAP.mb], [sGn, CAP.gn], [sPar, CAP.parcel], [sInf, CAP.infl]];
  // a real orange for scale, a flying parcel, a flying carrot
  const orange = sph(0.045, WD.mat({ color: '#F28C1E', roughness: 0.55 }), -7.6, 0.175, 10.9, scene);
  sph(0.018, WD.mat({ color: '#4E9A3C' }), 0, 0.045, 0, orange, 1.6, 0.4, 0.8);
  const flyPar = parcel3d(); scene.add(flyPar);
  const carrot = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.32, 12), WD.mat({ color: '#F28C2E' })); carrot.castShadow = true; scene.add(carrot);
  const spray = puffs(scene, 18, '#F6FAFF'), burst = puffs(scene, 22, '#F6FAFF'), steam = puffs(scene, 10, '#FFFFFF');
  const FX = () => { spray.hide(); burst.hide(); steam.hide(); };

  // cast
  const milo = person('milo'), brad = person('brad'), bradC = person('bradC'), tubGuy = person('tub'), courier = person('courier'),
    judge = person('judge'), judge2 = person('judge2'), kid = person('kid', { height: 1.3 });
  const CAST = [milo, brad, bradC, tubGuy, courier, judge, judge2, kid];
  CAST.forEach((p) => scene.add(p.group));
  const ALL = () => [...CAST, ...H.crowd];
  const only = (...ps) => CAST.forEach((p) => (p.group.visible = ps.includes(p)));

  /** put the world in the state "the ball is at z": roadside items vs stuck copies, ball placed on its path */
  const world = (bz, { r = null, x = null, roll = null, y = 0, show = true } = {}) => {
    B.group.visible = show;
    STUCK.forEach(([o, cz]) => (o.visible = bz < cz));
    H.mb.visible = !(bz < CAP.mb); H.gn.visible = !(bz < CAP.gn); H.tub.visible = !(bz < CAP.tub); H.infl.visible = !(bz < CAP.infl); H.cord.visible = !(bz < CAP.infl);
    H.infl.body.scale.set(1, 1, 1);
    H.parcel.visible = false; flyPar.visible = false; carrot.visible = false; orange.visible = false;
    H.entries.forEach((e) => { e.visible = true; e.scale.set(1, 1, 1); });
    H.crowd.forEach((c) => (c.group.visible = true)); H.vn.visible = true;
    H.crowd.forEach((c) => c.set({ mood: 'happy', armL: [8, 6], armR: [8, 6] }));
    B.place(bz, x ?? px(bz), r, roll, y);
    sTub.visible = show && bz < CAP.tub; { const c = B.group.position; sTub.position.set(c.x + B.r * 0.78, c.y - B.r * 0.42, c.z + 0.1); sTub.position.set(c.x + B.r * 0.97, c.y - B.r * 0.55, c.z); sTub.rotation.set(0, 0, 0); }
    H.aimSun(V3(B.group.position.x, hy(bz), bz));
    return B;
  };
  const groundY = (x, z) => hy(z) + (Math.abs(x) > 4.0 ? 0.12 : 0);

  // ── 1 · HOOK: Milo sprints at us screaming, the giant junk-covered snowball (hot tub guy, Brad) right behind him ──
  // 2D speed lines + snow chunks flying past the lens
  const speedLines = (t, a = 1) => { ctx.save(); ctx.globalAlpha = a; for (let i = 0; i < 26; i++) { const ang = rnd(i) * 6.283, k = (t * 2.2 + rnd(i * 3)) % 1; const r0 = 620 + k * 500, r1 = r0 + 140 + rnd(i * 5) * 160;
      ctx.strokeStyle = 'rgba(255,255,255,' + (0.55 * (1 - k)) + ')'; ctx.lineWidth = 4 + rnd(i * 7) * 6; ctx.beginPath(); ctx.moveTo(540 + Math.cos(ang) * r0, 900 + Math.sin(ang) * r0 * 1.3); ctx.lineTo(540 + Math.cos(ang) * r1, 900 + Math.sin(ang) * r1 * 1.3); ctx.stroke(); }
    for (let i = 0; i < 9; i++) { const k = (t * 1.3 + rnd(i * 11)) % 1, ang = rnd(i * 13) * 6.283, rr = 200 + k * 900, sz = 18 + k * 70; const x = 540 + Math.cos(ang) * rr, y = 760 + Math.sin(ang) * rr * 1.1;
      ctx.fillStyle = 'rgba(246,250,255,' + (0.95 * (1 - k * 0.6)) + ')'; ctx.strokeStyle = 'rgba(31,28,51,0.85)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(x, y, sz, sz * 0.8, ang, 0, 6.283); ctx.fill(); ctx.stroke(); }
    ctx.restore(); };
  const bradSide = (t) => { const sp = B.surf(V3(-1, 0.1, 0), 1.0); brad.at(sp.x - 0.25, sp.y - 0.95, sp.z).set({ legs: 'jump', mood: 'shock', armR: [165, 0], holdR: PROPS.plug, armL: [120 + Math.sin(t * 14) * 25, 60], lean: -30 + Math.sin(t * 10) * 12, talk: 1 }); };
  add({ id: 'S01', at: 0, note: 'FRAME 0: Milo huge, mid-sprint at camera, screaming; dutch tilt; the giant junk-covered snowball right behind with the hot-tub guy + Brad stuck on it', draw(lt, d, t, blit) {
    const zm = -50 - lt * 5.5, bz = zm + 4.0; FX(); world(bz, { x: 0.35 });
    only(milo, tubGuy, brad); milo.at(0.05, hy(zm), zm).set({ legs: 'sprint', phase: 1.3 + t * 15, mood: 'scream', sweat: 1, armL: [150 + Math.sin(t * 15) * 15, -50], armR: [140 - Math.sin(t * 15) * 15, 50], lean: -5 + Math.sin(t * 15) * 2, bob: Math.abs(Math.sin(t * 15)) * 10, talk: 1, look: [0, 0] });
    { const c = B.group.position, R = B.r; const tp = c.clone().add(V3(-0.5, 0.55, -0.67).normalize().multiplyScalar(R * 0.98)); sTub.position.copy(tp); sTub.position.y -= 0.35; sTub.rotation.set(-0.55, 0.3, 0.3);
      tubGuy.at(tp.x, tp.y + 0.2, tp.z - 0.35).set({ legs: 'sit', mood: 'laugh', armR: [150 + Math.sin(t * 12) * 14, 30], armL: [60, 70], holdL: PROPS.mug });
      const bp = c.clone().add(V3(1.05, 0.55, -R * 0.84)); brad.at(bp.x, bp.y - 0.9, bp.z).set({ legs: 'jump', mood: 'scream', armR: [165, 0], holdR: PROPS.plug, armL: [120 + Math.sin(t * 14) * 25, 60], lean: -25 + Math.sin(t * 10) * 12, talk: 1 }); }
    spray.spray(V3(0.35, hy(bz) + 0.1, bz + 1.0), t, 1.6, V3(0, 0, 1));
    const k = lt / Math.max(d, 0.6), shake = Math.sin(t * 47) * 0.02;
    shoot(scene, ALL(), V3(0.3 + shake, hy(zm - 1.45) + 0.6, zm - 1.45), V3(0.28, hy(zm - 1.32) + 0.62, zm - 1.32), V3(0.15, hy(zm) + 2.1, zm + 2.5), null, k, { ...LK.close, fov: 72, roll: 0.2 + shake * 2 }, 1.5);
    blit(); speedLines(t);
  } });
  cue(0.02, 'rumble', { dur: 3.2, gain: 0.8 });
  function tubRide() { const p = sTub.position; tubGuy.at(p.x + 0.15, p.y + 0.15, p.z); return V3(p.x, p.y + 0.9, p.z); }

  add({ id: 'S02', at: 0.72, note: 'side tracking: Milo + snowball racing down the street, Brad flapping on its side', draw(lt, d, t, blit) {
    const zm = -54 - lt * 5.5, bz = zm + 2.7; FX(); world(bz, { x: 0.3 });
    only(milo, tubGuy); milo.at(-0.4, hy(zm), zm).set({ legs: 'sprint', phase: t * 15, mood: 'scream', sweat: 1, armL: [150, 50], armR: [140, -30], lean: -5, look: [0.6, -0.2], talk: 1 });
    tubRide(); tubGuy.set({ legs: 'sit', mood: 'laugh', armR: [150 + Math.sin(t * 12) * 14, 30], armL: [60, 70], holdL: PROPS.mug });
    spray.spray(V3(0.3, hy(bz) + 0.1, bz + 1.0), t, 1.4);
    shoot(scene, ALL(), V3(-1.3, hy(zm - 2.5) + 1.2, zm - 2.5), V3(-1.15, hy(zm - 2.7) + 1.25, zm - 2.7), V3(-0.25, hy(zm) + 1.8, zm + 1.6), null, lt / d, { ...LK.day, fov: 60 });
    blit();
  } });

  add({ id: 'S03', at: Wd('now', 0) - 0.15, note: 'tight on Milo: looks back over his shoulder, then at us; push-in on "chasing him"', draw(lt, d, t, blit) {
    const zm = -58 - lt * 5.5, bz = zm + 2.6; FX(); world(bz, { x: 0.2 });
    only(milo); const back = t < Wd('chasing', 0) - 0.05;
    milo.at(-0.05, hy(zm), zm).set({ legs: 'sprint', phase: t * 15, mood: 'scream', sweat: 1, armL: [150 + Math.sin(t * 15) * 15, 40], armR: [140, -30], look: back ? [0.9, -0.6] : [0, 0.1], talk: 1 });
    spray.spray(V3(0.2, hy(bz) + 0.1, bz + 1.0), t, 1.3);
    shoot(scene, ALL(), V3(-1.0, hy(zm - 1.8) + 0.4, zm - 1.8), V3(-0.9, hy(zm - 1.5) + 0.45, zm - 1.5), V3(-0.3, hy(zm) + 1.8, zm + 1.0), null, eio(clamp(lt / d)), { ...LK.close, fov: 64 }, 2.0);
    blit();
  } });

  // ── 2 · "It started the size of an orange." ──
  add({ id: 'S04', at: cut(1) - 0.05, note: 'flashback, top of the hill: Milo kneels on his lawn, rolling a teeny snowball, proud', draw(lt, d, t, blit) {
    FX(); world(10.95, { x: -7.85, r: 0.06, roll: lt * 3, y: 0.12 });
    only(milo); milo.at(-7.95, 0.13, 11.45).set({ legs: 'sit', mood: 'proud', armL: [35, 10], armR: [40, 20], blink: blink(t), look: [0.2, 0.7] });
    shoot(scene, ALL(), V3(-7.3, 0.75, 9.3), V3(-7.45, 0.68, 9.7), V3(-7.9, 0.62, 11.2), null, eio(clamp(lt / d)), { ...LK.close, fov: 50 });
    blit();
  } });
  add({ id: 'S05', at: Wd('size', 1) - 0.05, note: 'macro: the snowball next to an actual orange; push-in on "orange"', draw(lt, d, t, blit) {
    FX(); world(10.95, { x: -7.86, r: 0.06, roll: 0.6 + lt * 0.4, y: 0.12 }); orange.visible = true; orange.position.set(-7.7, 0.175, 10.92);
    only(milo); milo.at(-7.95, 0.13, 11.45).set({ legs: 'sit', mood: 'proud', armL: [35, 10], armR: [40, 20] });
    shoot(scene, ALL(), V3(-7.6, 0.3, 10.15), V3(-7.68, 0.26, 10.4), V3(-7.77, 0.19, 10.95), null, eio(clamp(lt / d)), { ...LK.close, fov: 44, aperture: 0.004, maxblur: 0.012 }, 0.5);
    blit();
  } });
  cue(Wd('orange', 1), 'pop', { gain: 0.5 });

  // ── 3 · Brad laughs, next to his giant inflatable snowman ──
  add({ id: 'S06', at: cut(2) - 0.05, note: 'Brad on his lawn with a 3 m inflatable snowman, laughing and pointing', draw(lt, d, t, blit) {
    FX(); world(14, { show: false }); H.infl.wobble(t);
    only(brad); const lg = t > Wd('laughed', 2) - 0.1;
    brad.at(-6.5, hy(-28) + 0.13, -27.7).set({ mood: lg ? 'laugh' : 'smug', armR: [125, 30], armL: [30, 50], blink: blink(t), lean: lg ? Math.sin(t * 16) * 4 : 0 });
    shoot(scene, ALL(), V3(-2.6, hy(-25) + 1.6, -24.6), V3(-3.6, hy(-25.6) + 1.55, -25.4), V3(-6.9, hy(-28) + 1.7, -28.3), null, eio(clamp(lt / d)), { ...LK.day, fov: 50 });
    blit();
  } });
  cue(Wd('laughed', 2), 'chirp', { gain: 0.35 });
  add({ id: 'S07', at: cut(3) - 0.05, note: 'close on Brad: "Cute snowball, buddy." smug', draw(lt, d, t, blit) {
    FX(); world(14, { show: false }); H.infl.wobble(t);
    only(brad); brad.at(-6.5, hy(-28) + 0.13, -27.7).set({ mood: t < Wd('eat', 3) - 0.1 ? 'smug' : 'laugh', talk: talk(t, t < Le(3)), armL: [95, 70], armR: [40, 20], holdR: PROPS.plug, blink: blink(t, 1) });
    shoot(scene, ALL(), V3(-4.6, hy(-26.4) + 1.75, -26.3), V3(-5.0, hy(-26.7) + 1.72, -26.6), V3(-6.55, hy(-28) + 1.55, -27.75), null, eio(clamp(lt / d)), { ...LK.close, fov: 46 });
    blit();
  } });

  // ── 4 · "So Milo rolled harder." ──
  add({ id: 'S08', at: cut(4) - 0.05, note: 'Milo, jaw set, shoves the snowball (now knee-high) across his lawn', draw(lt, d, t, blit) {
    const bz = 9.0 - lt * 1.4, bx = lerp(-7.2, -6.3, clamp(lt / d)); FX(); world(bz, { x: bx, y: 0.1, r: 0.32 });
    only(milo); milo.at(bx - 0.1, 0.13, bz + 0.62).set({ legs: 'walk', phase: t * 9, mood: 'angry', armL: [55, 10], armR: [55, 10], look: [0, 0.6], sweat: 1 });
    shoot(scene, ALL(), V3(bx + 0.9, 0.7, bz - 2.0), V3(bx + 0.7, 0.75, bz - 1.7), V3(bx - 0.1, 0.8, bz + 0.4), null, eio(clamp(lt / d)), { ...LK.close, fov: 52 });
    blit();
  } });
  cue(Wd('harder', 4), 'thud', { gain: 0.45 });
  add({ id: 'S09', at: Wd('harder', 4) + 0.05, note: 'side view: the snowball now waist-high, Milo pushing it onto the street crest', draw(lt, d, t, blit) {
    const bz = 5.2 - lt * 2.2; FX(); world(bz, { y: 0.05 });
    const bx = B.group.position.x;
    only(milo); milo.at(bx - 0.15, groundY(bx, bz + 1), bz + B.r + 0.45).set({ legs: 'walk', phase: t * 10, mood: 'angry', armL: [85, 10], armR: [90, 10], lean: -16 });
    shoot(scene, ALL(), V3(bx + 3.2, 1.0, bz + 0.6), V3(bx + 3.0, 1.05, bz - 0.2), V3(bx, 0.7, bz + 0.5), null, clamp(lt / d), { ...LK.day, fov: 50 });
    blit();
  } });

  // ── 5 · "And the hill said, thanks, I'll take it from here." ──
  add({ id: 'S10', at: cut(5) - 0.05, note: 'behind Milo at the crest: the snowball tips over and rolls off down the hill; he reaches after it', draw(lt, d, t, blit) {
    const k = clamp(lt / d), bz = 0.4 - eo(k) * 0.4 - k * k * 6.5; FX(); world(bz);
    only(milo); milo.at(-1.0, 0, 1.3).set({ mood: k > 0.25 ? 'shock' : 'angry', armL: [95, 0], armR: [100, 0], legs: k > 0.25 ? 'stand' : 'walk', phase: t * 9, look: [0.3, 0.6] });
    shoot(scene, ALL(), V3(-2.2, hy(-8) + 1.0, -8.0), V3(-2.1, hy(-7.4) + 1.0, -7.4), V3(-1.2, 0.9, 0.5), null, eio(k), { ...LK.day, fov: 54 });
    blit();
  } });
  add({ id: 'S11', at: Wd('take', 5) - 0.25, note: 'crane: the snowball barrels down the hill, growing; Milo tiny, running after it', draw(lt, d, t, blit) {
    const bz = -4.2 - lt * 3.2; FX(); world(bz);
    const mz = -1.2 - lt * 3; only(milo); milo.at(-0.6, hy(mz), mz).set({ legs: 'sprint', phase: t * 14, mood: 'scream', armL: [150, 20], armR: [110, -20], look: [0.7, -0.4], talk: 1 });
    spray.spray(V3(B.group.position.x, hy(bz) + 0.05, bz + 0.5), t, 0.6);
    { const c = B.group.position; shoot(scene, ALL(), V3(0.4, hy(mz + 2.6) + 1.3, mz + 2.6), V3(0.2, hy(mz + 2.2) + 1.25, mz + 2.2), V3(lerp(-0.6, c.x, 0.4), hy(mz - 2) + 1.0, mz - 3), null, eio(clamp(lt / d)), { ...LK.day, fov: 58 }); }
    blit();
  } });
  cue(Wd('take', 5), 'rumble', { dur: 2.0, gain: 0.6 });

  // ── 6 · the mailbox ──
  { const st = cut(6) - 0.2, hit = Wd('mailbox', 6) + 0.05;
    add({ id: 'S12', at: st, note: 'low by the mailbox: the snowball rolls in and swallows it on "mailbox"', draw(lt, d, t, blit) {
      const bz = lerp(-5.0, -10.0, clamp(lt / (d + 0.1))); const z = t < hit ? Math.max(bz, -7.6) : Math.min(bz, -8.2); FX(); world(z);
      if (t > hit) burst.burst(V3(-4.4, hy(-8) + 0.8, -8), clamp((t - hit) / 0.6), 0.9, 1.0);
      only(); shoot(scene, ALL(), V3(-2.5, hy(-11) + 0.9, -11.4), V3(-2.7, hy(-11) + 0.95, -11.0), V3(-3.8, hy(-8) + 0.9, -7.2), null, clamp(lt / d), { ...LK.day, fov: 52 });
      blit();
    } });
    cue(hit, 'thud', { gain: 0.8 }); }
  // ── 7 · the gnome ──
  { const st = cut(7) - 0.06, hit = Wd('gnome', 7) + 0.05;
    add({ id: 'S13', at: st, note: 'gnome close-up; the snowball scoops him up', draw(lt, d, t, blit) {
      const bz = lerp(-9.0, -14.6, clamp(lt / d)); FX(); world(t < hit ? Math.max(bz, -12.4) : Math.min(bz, -13.3));
      if (t > hit) burst.burst(V3(4.6, hy(-13) + 0.4, -13), clamp((t - hit) / 0.5), 0.6, 0.8);
      only(); shoot(scene, ALL(), V3(6.5, hy(-15.6) + 0.95, -15.6), V3(6.3, hy(-15.2) + 0.9, -15.2), V3(5.0, hy(-13) + 0.7, -12.8), null, eio(clamp(lt / d)), { ...LK.close, fov: 44 });
      blit();
    } });
    cue(hit, 'pop', { gain: 0.8 }); }
  // ── 8 · the hot tub ──
  { const st = cut(8) - 0.06, hit = Le(8) - 0.15;
    add({ id: 'S14', at: st, note: 'a guy relaxing in his steaming hot tub with a mug; looks up — the snowball hits on "hot tub"', draw(lt, d, t, blit) {
      const bz = lerp(-15.5, -19.4, clamp(lt / d)); FX(); world(t < hit ? Math.max(bz, -18.3) : bz);
      const tp = H.tub.position;
      only(tubGuy);
      if (t < hit) { tubGuy.at(tp.x, tp.y + 0.1, tp.z).set({ legs: 'sit', mood: t > hit - 0.6 ? 'shock' : 'happy', armR: [70, 80], holdR: PROPS.mug, armL: [40, 30], blink: blink(t) }); steam.steam(V3(tp.x, tp.y + 0.7, tp.z), t); }
      else { tubRide(); tubGuy.set({ legs: 'sit', mood: 'shock', armR: [150, 20], holdR: PROPS.mug, armL: [140, 20] }); burst.burst(V3(tp.x, tp.y + 0.6, tp.z), clamp((t - hit) / 0.5), 1.0, 1.0); }
      shoot(scene, ALL(), V3(1.4, hy(-24.6) + 2.6, -24.6), V3(1.8, hy(-24.1) + 2.5, -24.1), V3(6.2, hy(-19) + 1.1, -18.8), null, eio(clamp(lt / d)), { ...LK.day, fov: 52 });
      blit();
    } });
    cue(hit, 'plop', { gain: 0.9 }); cue(hit + 0.05, 'gulp', { gain: 0.5 }); }
  add({ id: 'S15', at: cut(9) - 0.1, note: 'tracking alongside: the hot tub is stuck on the snowball, the guy still sitting in it, shocked', draw(lt, d, t, blit) {
    const bz = -20.0 - lt * 2.4; FX(); world(bz); H.vn.visible = false;
    only(tubGuy); const sp = tubRide(); tubGuy.set({ legs: 'sit', mood: 'shock', armR: [130, 40], holdR: PROPS.mug, armL: [120, 40], blink: 0 });
    spray.spray(V3(B.group.position.x, hy(bz), bz + 1), t, 1.0);
    shoot(scene, ALL(), V3(sp.x + 1.5, sp.y + 0.8, sp.z - 4.4), V3(sp.x + 1.3, sp.y + 0.7, sp.z - 3.6), V3(sp.x - 0.4, sp.y - 0.1, sp.z + 0.3), null, clamp(lt / d), { ...LK.day, fov: 56 });
    blit();
  } });
  // ── 9 · "He's fine. He's waving." ──
  add({ id: 'S16', at: cut(10) - 0.1, note: 'push-in: the hot-tub guy, perfectly happy now, waving at us with his mug', draw(lt, d, t, blit) {
    const bz = -21.4 - lt * 1.6; FX(); world(bz); H.vn.visible = false;
    only(tubGuy); const sp = tubRide(); tubGuy.set({ legs: 'sit', mood: t > Wd('waving', 10) - 0.2 ? 'laugh' : 'happy', armR: [150 + Math.sin(t * 12) * 14, 30], armL: [60, 70], holdL: PROPS.mug, blink: blink(t) });
    steam.steam(V3(sp.x, sp.y - 0.1, sp.z), t, 0.4);
    shoot(scene, ALL(), V3(sp.x + 3.0, sp.y + 0.3, sp.z - 1.6), V3(sp.x + 2.2, sp.y + 0.2, sp.z - 1.1), V3(sp.x + 0.1, sp.y - 0.1, sp.z), null, eio(clamp(lt / d)), { ...LK.close, fov: 48 });
    blit();
  } });
  cue(Wd('waving', 10), 'ding', { gain: 0.4 });

  // ── 10 · the delivery guy ──
  const cz = -23.2, cxx = 4.9;
  { const st = cut(11) - 0.12, jump = Wd('dodged', 11);
    add({ id: 'S17', at: st, note: 'delivery guy walking with a parcel, turns: the snowball is right behind him', draw(lt, d, t, blit) {
      const bz = lerp(-18.6, -21.2, clamp(lt / d)); FX(); world(bz);
      only(courier, tubGuy); tubRide(); tubGuy.set({ legs: 'sit', mood: 'happy', armR: [150, 30], armL: [60, 70], holdL: PROPS.mug });
      const zc = cz + 1.2 - lt * 0.8, sc = t > jump - 0.3;
      courier.at(cxx, hy(zc) + 0.12, zc).set({ legs: t < jump - 0.15 ? 'walk' : 'stand', phase: t * 8, mood: sc ? 'shock' : 'neutral', armL: [70, 80], armR: [70, 80], holdR: PROPS.box, look: sc ? [0.7, -0.4] : [0, 0], sweat: sc ? 1 : 0 });
      shoot(scene, ALL(), V3(cxx - 0.8, hy(zc - 2.6) + 1.5, zc - 2.6), V3(cxx - 0.7, hy(zc - 2.4) + 1.6, zc - 2.3), V3(cxx - 0.4, hy(zc) + 1.5, zc + 1.2), null, eio(clamp(lt / d)), { ...LK.day, fov: 52 });
      blit();
    } }); }
  { const st = Wd('it', 11) - 0.1, toss = st + 0.1;
    add({ id: 'S18', at: st, note: 'he dives into the snowbank; the parcel flies up out of his hands', draw(lt, d, t, blit) {
      const bz = lerp(-21.6, -24.0, clamp(lt / (d + 0.6))); FX(); world(bz);
      only(courier, tubGuy); tubRide(); tubGuy.set({ legs: 'sit', mood: 'happy', armR: [150, 30], armL: [60, 70], holdL: PROPS.mug });
      const k = clamp(lt / 0.5); courier.at(cxx + 0.3 + eo(k) * 1.4, hy(cz) + 0.12 + Math.sin(k * Math.PI) * 0.7, cz).set({ legs: 'jump', mood: 'shock', armL: [160, 10], armR: [160, 10], lean: 35 * eo(k) });
      const pk = clamp((t - toss) / 0.9); flyPar.visible = true; flyPar.position.set(cxx - 0.2 - pk * 0.6, hy(cz) + 1.2 + Math.sin(pk * Math.PI) * 1.6, cz - pk * 0.2); flyPar.rotation.set(pk * 4, pk * 3, 0);
      burst.burst(V3(cxx + 1.4, hy(cz) + 0.3, cz), clamp((lt - 0.3) / 0.6), 0.9, 0.7);
      shoot(scene, ALL(), V3(cxx - 1.0, hy(cz - 6.5) + 2.0, cz - 6.5), V3(cxx - 1.2, hy(cz - 6.9) + 2.1, cz - 6.9), V3(cxx + 0.2, hy(cz) + 1.3, cz + 0.4), null, clamp(lt / d), { ...LK.day, fov: 54 });
      blit();
    } });
    cue(st + 0.12, 'boing', { gain: 0.5 }); }
  add({ id: 'S19', at: cut(12) - 0.08, note: 'courier sits in the snowbank, empty hands; behind him the snowball rolls away with his parcel stuck on it', draw(lt, d, t, blit) {
    const bz = -25.2 - lt * 2.2; FX(); world(bz, { roll: 2.4 + lt * 0.5 }); H.vn.visible = false;
    only(courier, tubGuy); tubRide(); tubGuy.set({ legs: 'sit', mood: 'happy', armR: [150, 30], armL: [60, 70], holdL: PROPS.mug });
    const dn = t > Wd('didn', 12) - 0.1;
    courier.at(cxx + 1.6, hy(cz) + 0.12, cz).set({ legs: 'sit', mood: dn ? 'sad' : 'shock', armL: [70, -40], armR: [70, 40], look: dn ? [0, 0.3] : [-0.6, -0.2], blink: blink(t) });
    shoot(scene, ALL(), V3(cxx + 0.3, hy(cz + 2.6) + 1.25, cz + 2.6), V3(cxx + 0.35, hy(cz + 2.0) + 1.1, cz + 2.0), V3(cxx + 1.75, hy(cz) + 0.75, cz - 0.8), null, eio(clamp(lt / d)), { ...LK.close, fov: 52 });
    blit();
  } });
  cue(Wd('didn', 12), 'tock', { gain: 0.6 });

  // ── 11 · Brad's inflatable snowman, then Brad ──
  const bzB = -28.4;
  add({ id: 'S20', at: cut(13) - 0.08, note: 'Brad hugging his inflatable snowman, plug in hand — turns and sees it coming', draw(lt, d, t, blit) {
    const bz = lerp(-22.5, -25.0, clamp(lt / d)); FX(); world(bz); H.infl.wobble(t);
    only(brad); const turn = lt > d * 0.45;
    brad.at(-6.4, hy(bzB) + 0.13, bzB).set({ mood: turn ? 'shock' : 'proud', armR: [60, 40], holdR: PROPS.plug, armL: turn ? [140, 30] : [20, 20], look: turn ? [0.8, -0.3] : [-0.5, -0.4], sweat: turn ? 1 : 0, blink: blink(t) });
    shoot(scene, ALL(), V3(-3.4, hy(-31) + 1.7, -31.2), V3(-3.7, hy(-31) + 1.6, -30.8), V3(-6.6, hy(bzB) + 1.6, bzB + 0.4), null, eio(clamp(lt / d)), { ...LK.day, fov: 52 });
    blit();
  } });
  { const st = Wd('inflatable', 13) - 0.25, hit = Wd('snowman', 13);
    add({ id: 'S21', at: st, note: 'the snowball flattens the inflatable snowman and it ends up stuck on the ball', draw(lt, d, t, blit) {
      const bz = lerp(-26.2, -29.4, clamp(lt / d)); FX(); world(t < hit ? Math.max(bz, -28.6) : Math.min(bz, -29.1)); H.infl.wobble(t);
      if (t < hit && t > hit - 0.35) H.infl.body.scale.set(1 + (t - hit + 0.35) * 0.8, 1 - (t - hit + 0.35) * 1.4, 1);
      if (t > hit) burst.burst(V3(-6.8, hy(-29) + 1.4, -29), clamp((t - hit) / 0.6), 1.4, 1.2);
      only(brad); brad.at(-7.4, hy(-30.8) + 0.13, -30.8).set({ mood: 'shock', armR: [60, 40], holdR: PROPS.plug, armL: [150, 20], sweat: 1, lean: 8 });
      shoot(scene, ALL(), V3(-6.9, hy(-35.6) + 1.6, -35.6), V3(-6.9, hy(-35.1) + 1.6, -35.1), V3(-6.6, hy(-29.5) + 1.5, -29.5), null, eio(clamp(lt / d)), { ...LK.day, fov: 54 });
      blit();
    } });
    cue(hit, 'gulp', { gain: 0.9 }); cue(hit + 0.02, 'thud', { gain: 0.6 }); }
  { const st = cut(14) - 0.1, yank = Wd('holding', 14);
    add({ id: 'S22', at: st, note: 'close: Brad, plug in hand, gets yanked off his feet by the cord', draw(lt, d, t, blit) {
      const bz = -29.6 - lt * 2.0; FX(); world(bz); H.cord.visible = false; H.infl.visible = false;
      only(brad); const k = clamp((t - yank + 0.25) / 0.5);
      brad.at(-7.7 + k * 1.6, hy(bzB - 1.2) + 0.13 + Math.sin(k * Math.PI) * 0.5, bzB - 1.2 - k * 1.2).set({ legs: k > 0 ? 'jump' : 'stand', mood: 'shock', armR: [lerp(60, 120, k), 10], holdR: PROPS.plug, armL: [150, 20], lean: -40 * k, sweat: 1 });
      shoot(scene, ALL(), V3(-6.7, hy(-26.6) + 1.7, -26.6), V3(-6.65, hy(-27.0) + 1.65, -27.0), V3(-7.3, hy(-29.8) + 1.2, -30.1), null, eio(clamp(lt / d)), { ...LK.close, fov: 50 });
      blit();
    } }); }
  add({ id: 'S23', at: Wd('plug', 14) - 0.2, note: 'from behind: the snowball rolls away downhill with Brad flapping on its side', draw(lt, d, t, blit) {
    const bz = -32 - lt * 4.0; FX(); world(bz);
    only(brad, tubGuy); tubRide(); tubGuy.set({ legs: 'sit', mood: 'happy', armR: [150, 30], armL: [60, 70], holdL: PROPS.mug });
    const sp = B.surf(V3(-1, 0, 0), 1.0); brad.at(sp.x - 0.3, sp.y - 0.9, sp.z).set({ legs: 'jump', mood: 'shock', armR: [165, 0], holdR: PROPS.plug, armL: [120, 60], lean: -30 + Math.sin(t * 10) * 10 });
    spray.spray(V3(B.group.position.x, hy(bz), bz + 1.3), t, 1.5);
    shoot(scene, ALL(), V3(B.group.position.x - 4.2, hy(bz + 4) + 2.4, bz + 4), V3(B.group.position.x - 3.8, hy(bz + 3.4) + 2.2, bz + 3.4), V3(B.group.position.x - 2.3, hy(bz) + 1.4, bz), null, clamp(lt / d), { ...LK.day, fov: 54 });
    blit();
  } });

  // ── 12 · the snowman contest at the bottom ──
  const CZ = H.CZ, CY = H.CY + 0.12, TZ = CZ - 2.2;
  const seatJudges = (mood1 = 'neutral', mood2 = 'tired', st1 = {}, st2 = {}) => {
    judge.at(-0.6, CY, TZ - 0.75).set({ mood: mood1, armL: [30, 50], armR: [50, 70], ...st1 });
    judge2.at(0.7, CY, TZ - 0.75).set({ mood: mood2, armL: [30, 50], armR: [60, 80], holdR: PROPS.card('6'), v: '6', ...st2 });
  };
  add({ id: 'S24', at: cut(15) - 0.12, note: 'the bottom of the hill: SNOWMAN CONTEST banner, sad little entries, two judges at their table', draw(lt, d, t, blit) {
    FX(); world(-40, { show: false });
    only(judge, judge2); seatJudges('neutral', 'tired', { armR: [60, 80], holdR: PROPS.ribbon, blink: blink(t) }, { blink: blink(t, 1) });
    shoot(scene, ALL(), V3(0.6, CY + 2.2, CZ + 9.0), V3(0.3, CY + 1.9, CZ + 7.2), V3(0, CY + 1.9, TZ - 1.0), null, eio(clamp(lt / d)), { ...LK.day, fov: 52 });
    blit();
  } });
  { const st = Wd('picking', 15) - 0.15, look = Le(15) - 0.05;
    add({ id: 'S25', at: st, note: 'judges, bored, holding up low scores — then a rumble: they look up, shocked', draw(lt, d, t, blit) {
      FX(); world(-40, { show: false });
      only(judge, judge2); const up = t > look;
      seatJudges(up ? 'shock' : 'tired', up ? 'shock' : 'tired', { armR: [60, 80], holdR: PROPS.ribbon, look: up ? [0, -0.9] : [0, 0.3] }, { look: up ? [0, -0.9] : [0, 0.3] });
      shoot(scene, ALL(), V3(0.2, CY + 1.9, TZ + 3.2), V3(0.1, CY + 1.8, TZ + 2.6), V3(0.05, CY + 1.45, TZ - 0.75), null, eio(clamp(lt / d)), { ...LK.close, fov: 50 });
      blit();
    } });
    cue(look, 'rumble', { dur: 3.0, gain: 0.9 }); }
  const STOPZ = TZ + 0.4 + 2.25;   // the ball's centre z when it stops (front 0.4 m from the table)
  { const st = cut(16) - 0.12;
    add({ id: 'S26', at: st, note: 'from behind the judges: the giant snowball rolls straight at the table, flattening the entries', draw(lt, d, t, blit) {
      const k = clamp(lt / (d + 0.4)), bz = lerp(CZ + 14, STOPZ + 2.2, eo(k)); FX(); world(bz);
      H.entries.forEach((e) => { if (bz - 2.2 < e.position.z + 0.4) e.scale.set(1.3, 0.12, 1.3); });
      only(judge, judge2, tubGuy, brad); seatJudges('shock', 'shock', { armL: [150, 20], armR: [150, 20] }, { armL: [150, 20], armR: [150, 20] });
      tubRide(); tubGuy.set({ legs: 'sit', mood: 'happy', armR: [150, 30], armL: [60, 70], holdL: PROPS.mug });
      const sp = B.surf(V3(-1, 0, 0), 1.0); brad.at(sp.x - 0.3, sp.y - 0.9, sp.z).set({ legs: 'jump', mood: 'dizzy', armR: [160, 0], holdR: PROPS.plug, armL: [100, 60], lean: -20 });
      spray.spray(V3(0, CY, bz + 1.6), t, 1.4);
      shoot(scene, ALL(), V3(-0.2, CY + 1.2, TZ - 4.0), V3(-0.1, CY + 1.15, TZ - 3.6), V3(0, CY + 2.2, CZ + 3), null, eio(clamp(lt / d)), { ...LK.day, fov: 56 });
      blit();
    } });
    cue(st + 0.35, 'thud', { gain: 0.5 }); cue(st + 0.6, 'thud', { gain: 0.5 }); }
  const stopT = Wd('table', 16);
  const finalBall = (t) => { const k = clamp((t - stopT + 0.5) / 0.5); const bz = lerp(STOPZ + 0.6, STOPZ, eo(k)); world(bz, { roll: rollAt(-60) + 0.25 - (1 - eo(k)) * 0.3 }); H.entries.forEach((e) => e.scale.set(1.3, 0.12, 1.3)); return bz; };
  add({ id: 'S27', at: Wd('right', 16) - 0.15, note: 'side view: the snowball stops an inch from the judges\' table; snow puffs over them', draw(lt, d, t, blit) {
    FX(); finalBall(t); H.crowd.forEach((c) => (c.group.visible = false));
    if (t > stopT) burst.burst(V3(0, CY + 1.0, TZ + 0.3), clamp((t - stopT) / 0.7), 1.6, 1.0);
    only(judge, judge2, tubGuy); seatJudges('shock', 'shock', { armL: [150, 20], armR: [150, 20], sweat: 1 }, { armL: [150, 20], armR: [150, 20], sweat: 1 });
    tubRide(); tubGuy.set({ legs: 'sit', mood: 'happy', armR: [150, 30], armL: [60, 70], holdL: PROPS.mug });
    shoot(scene, ALL(), V3(6.4, CY + 1.6, TZ + 0.8), V3(5.2, CY + 1.5, TZ + 0.6), V3(0.3, CY + 1.4, TZ + 0.6), null, eio(clamp(lt / d)), { ...LK.day, fov: 52 });
    blit();
  } });
  cue(stopT, 'slam', { gain: 0.7 });

  // Brad pops out of the top
  const popT = Wd('popped', 17);
  const bradTop = (p, rise = 1) => { const c = B.group.position; p.at(c.x, c.y + B.r * 0.86 - 1.5 + 0.5 * rise, c.z - B.r * 0.5); };
  add({ id: 'S28', at: cut(17) - 0.12, note: 'looking up the front of the giant snowball: Brad\'s head pops out the top, furious', draw(lt, d, t, blit) {
    FX(); finalBall(t + 5);
    only(brad, judge, judge2); seatJudges('shock', 'shock', { look: [0, -0.9] }, { look: [0, -0.9] });
    const rise = eob(clamp((t - popT + 0.1) / 0.3)); brad.group.visible = rise > 0; bradTop(brad, rise); brad.set({ mood: 'angry', blink: 0, armL: [0, 0], armR: [0, 0] });
    if (rise > 0 && rise < 1) burst.burst(V3(0, B.group.position.y + B.r, B.group.position.z), clamp((t - popT) / 0.5), 0.5, 0.6);
    { bradTop(brad, 1); const p = brad.group.position.clone(); bradTop(brad, rise); const hd = V3(p.x, p.y + 1.35, p.z); shoot(scene, ALL(), V3(hd.x + 0.6, hd.y - 0.9, hd.z - 3.6), V3(hd.x + 0.35, hd.y - 0.6, hd.z - 2.6), V3(hd.x, hd.y - 0.35, hd.z), null, eio(clamp(lt / d)), { ...LK.day, fov: 48 }); }
    blit();
  } });
  cue(popT + 0.05, 'pop', { gain: 0.9 });
  const carT = Wd('carrot', 18);
  add({ id: 'S29', at: cut(18) - 0.12, note: 'a kid winds up and throws a carrot; it sticks in Brad\'s face like a snowman nose', draw(lt, d, t, blit) {
    FX(); finalBall(t + 5);
    const hit = carT + 0.05, thr = carT - 0.45, stuck = t > hit;
    only(kid, stuck ? bradC : brad, judge, judge2); seatJudges('shock', 'laugh');
    const bp = stuck ? bradC : brad; bradTop(bp, 1); bp.set({ mood: stuck ? 'shock' : 'angry', armL: [0, 0], armR: [0, 0] });
    const kx = 1.4, kz = TZ - 1.6; kid.at(kx, CY, kz).set({ mood: stuck ? 'laugh' : 'sly', armR: t < thr ? [60, 90] : [165, 10], holdR: t < thr ? PROPS.carrot : null, armL: [40, 20] });
    if (t >= thr && t < hit) { carrot.visible = true; const q = clamp((t - thr) / (hit - thr)); const a = V3(kx, CY + 1.4, kz), b = V3(0, B.group.position.y + B.r * 0.86 + 0.25, B.group.position.z - B.r * 0.5 - 0.2); carrot.position.copy(a.lerp(b, q)); carrot.position.y += Math.sin(q * Math.PI) * 1.2; carrot.rotation.set(-Math.PI / 2 + q * 6, 0, 0); }
    { const hp = bp.group.position; const hd = V3(hp.x, hp.y + 1.3, hp.z); shoot(scene, ALL(), V3(2.9, CY + 2.0, TZ - 4.2), V3(2.4, CY + 2.5, TZ - 3.3), V3(hd.x + 0.6, hd.y - 1.3, hd.z - 1.6), null, eio(clamp(lt / d)), { ...LK.day, fov: 56 }); }
    blit();
  } });
  cue(carT + 0.05, 'boing', { gain: 0.9 });
  add({ id: 'S30', at: cut(19) - 0.12, note: 'the judge, hands on her cheeks, thrilled: "That face! So angry!"', draw(lt, d, t, blit) {
    FX(); finalBall(t + 5);
    only(judge, judge2, bradC); bradTop(bradC, 1); bradC.set({ mood: 'angry' });
    judge.at(-0.6, CY, TZ - 0.75).set({ mood: 'laugh', talk: talk(t, t < Le(19)), armL: [150, 120], armR: [150, 120], blink: 0, bob: Math.sin(t * 9) * 6 });
    judge2.at(0.7, CY, TZ - 0.75).set({ mood: 'happy', armL: [30, 50], armR: [60, 80], holdR: PROPS.card('10'), v: '10' });
    shoot(scene, ALL(), V3(-0.4, CY + 1.55, TZ - 2.6), V3(-0.5, CY + 1.5, TZ - 2.15), V3(-0.6, CY + 1.4, TZ - 0.75), null, eio(clamp(lt / d)), { ...LK.close, fov: 46 });
    blit();
  } });
  add({ id: 'S31', at: Wd('real', 19) - 0.35, note: 'reaction close-up: Brad\'s furious face with the carrot nose, on top of the snowball', draw(lt, d, t, blit) {
    FX(); finalBall(t + 5);
    only(bradC); bradTop(bradC, 1); bradC.set({ mood: 'angry', blink: blink(t), look: [0, 0.2] });
    const p = bradC.group.position, hd = V3(p.x, p.y + 1.45, p.z);
    shoot(scene, ALL(), V3(hd.x + 0.4, hd.y - 0.2, hd.z - 2.4), V3(hd.x + 0.2, hd.y - 0.15, hd.z - 1.7), hd, null, eio(clamp(lt / d)), { ...LK.close, fov: 44 });
    blit();
  } });
  cue(Wd('real', 19) + 0.1, 'stamp', { gain: 0.4 });
  add({ id: 'S32', at: cut(20) - 0.12, note: 'Milo, out of breath, gets the blue 1ST ribbon; the crowd cheers; snowball-Brad behind', draw(lt, d, t, blit) {
    FX(); finalBall(t + 5);
    only(milo, judge2, bradC, judge); bradTop(bradC, 1); bradC.set({ mood: 'angry' });
    milo.at(1.6, CY, TZ - 1.4).set({ mood: t > Wd('milo', 20) - 0.2 ? 'smug' : 'tired', sweat: 1, armR: [95, 60], holdR: PROPS.ribbon, armL: [20, 10], blink: blink(t) });
    judge2.at(2.5, CY, TZ - 1.1).set({ mood: 'happy', armL: [120, 90], armR: [120, 90] }); judge.at(-0.6, CY, TZ - 0.75).set({ mood: 'happy', armL: [150, 60], armR: [150, 60] });
    H.crowd.forEach((c) => c.set({ mood: 'happy', armL: [150, 20], armR: [150, 20] }));
    shoot(scene, ALL(), V3(2.6, CY + 1.4, TZ - 3.6), V3(2.2, CY + 1.45, TZ - 3.0), V3(1.4, CY + 1.55, TZ - 1.0), null, eio(clamp(lt / d)), { ...LK.close, fov: 50 });
    blit();
  } });
  cue(Wd('place', 20), 'ding', { gain: 0.8 }); cue(Wd('milo', 20), 'sparkle', { gain: 0.6 });
  add({ id: 'S33', at: cut(21) - 0.12, note: 'Brad, snowman face, carrot nose, sighs: "Brad\'s still in there."', draw(lt, d, t, blit) {
    FX(); finalBall(t + 5);
    only(bradC); bradTop(bradC, 1); bradC.set({ mood: 'tired', blink: blink(t, 0.5), look: [0.3, 0.3] });
    const p = bradC.group.position, hd = V3(p.x, p.y + 1.4, p.z);
    shoot(scene, ALL(), V3(hd.x - 1.4, hd.y + 0.3, hd.z - 3.0), V3(hd.x - 1.0, hd.y + 0.2, hd.z - 2.6), hd, null, eio(clamp(lt / d)), { ...LK.close, fov: 46 });
    blit();
  } });
  add({ id: 'S34', at: Wd('he', 21) - 0.15, note: 'pull back: Milo poses with the ribbon in front of the prize-winning Brad-snowman; "out by April"', draw(lt, d, t, blit) {
    FX(); finalBall(t + 5);
    only(milo, bradC, judge, judge2); bradTop(bradC, 1); bradC.set({ mood: t > Wd('april', 21) ? 'sad' : 'angry', blink: blink(t) });
    milo.at(1.0, CY, TZ - 0.9).set({ mood: 'happy', armR: [150, 20], holdR: PROPS.ribbon, armL: [30, 10], blink: blink(t, 1) });
    judge.at(-1.2, CY, TZ - 1.3).set({ mood: 'happy', armL: [120, 60], armR: [30, 20], holdR: PROPS.card('10'), v: '10' }); judge2.at(2.2, CY, TZ - 1.2).set({ mood: 'laugh', armL: [120, 90], armR: [120, 90] });
    shoot(scene, ALL(), V3(1.0, CY + 1.7, TZ - 4.6), V3(1.3, CY + 2.2, TZ - 6.8), V3(0.4, CY + 2.0, TZ), V3(0.2, CY + 2.3, TZ + 0.5), eio(clamp(lt / d)), { ...LK.day, fov: 52 });
    blit();
  } });
  cue(Wd('april', 21) + 0.1, 'tock', { gain: 0.6 });

  return { shots: S, cues: CUES };
}
