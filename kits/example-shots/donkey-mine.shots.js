import * as THREE from 'three';
import { ctx, clamp, lerp, seg, eo, eio, eob, rnd } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import { camera } from './core/engine.js';
import * as WD from './core/world.js';
import * as F from './core/frontier.js';
import * as PR from './core/props.js';
import { Toon, PROPS, INK } from './core/toon.js';
import { Critter, drawCritter } from './core/critters.js';
import { valley, backdrop, crag, nuggets, boulder, pines, spots, welcome, box } from './idaho.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z), mix = (a, b, k) => a.clone().lerp(b, k);
const talk = (t, on = 1) => (on ? 0.25 + 0.75 * Math.abs(Math.sin(t * 13)) * (0.6 + 0.4 * Math.sin(t * 5.3)) : 0);
const blink = (t, off = 0) => (((t + off) % 2.9) < 0.12 ? 1 : 0);
const LOOK = {
  noah: { body: '#D8453B', pattern: 'overalls', patCol: '#3E5FA8', hat: 'cowboy', hatCol: '#8A5A3A', extra: ['mustache'], mustacheCol: '#C9702E' },
  shop1: { body: '#3FA77A', pattern: 'apron', hat: 'bowler', hatCol: '#3B3346', neck: 'bowtie', neckCol: '#F2C230', extra: ['glasses'] },
  shop2: { body: '#8C5BC0', pattern: 'apron', hat: 'none', neck: 'bowtie', neckCol: '#E8734A', extra: ['beard'], mustacheCol: '#4A2E22' },
  buddy: { body: '#4E8FD0', pattern: 'check', hat: 'beanie', hatCol: '#E8A13A', extra: ['freckles'] },
  judge: { body: '#2C2740', hat: 'none', neck: 'collar', extra: ['beard', 'mustache', 'glasses'], mustacheCol: '#B7AFA6' },
  t1: { body: '#F29BB5', hat: 'bun', hatCol: '#7A4A2E' }, t2: { body: '#4FB3A9', hat: 'cap', hatCol: '#D8343F' }, t3: { body: '#F2C230', hat: 'none', pattern: 'stripes', patCol: '#E8734A' }, t4: { body: '#5C8FD6', hat: 'none', extra: ['glasses'] },
};
const person = (k, o) => new Toon({ ...LOOK[k], extra: [...(LOOK[k].extra || [])] }, o);
const DONK = { body: '#A9744A', mane: '#3A2620', muzzle: '#F3E3CB', bandana: '#E23B3B' };
const donkey = (length = 2.5) => new Critter('mule', { ...DONK }, { length });
const sued = (g, x, y) => { g.save(); g.translate(x, y - 60); g.rotate(-0.1); g.fillStyle = '#FFF6DE'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.rect(-95, -120, 190, 230); g.fill(); g.stroke(); g.fillStyle = '#D22B2B'; g.font = '900 66px Inter'; g.textAlign = 'center'; g.fillText('SUED', 0, -40); g.fillStyle = '#9B958A'; for (let i = 0; i < 4; i++) g.fillRect(-70, -10 + i * 26, i === 3 ? 80 : 140, 9); g.restore(); };
const gavel = (g, x, y) => { g.save(); g.translate(x, y); g.rotate(0.5); g.fillStyle = '#9A5A34'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.rect(-8, -130, 16, 130); g.fill(); g.stroke(); g.beginPath(); g.roundRect(-58, -180, 116, 58, 10); g.fill(); g.stroke(); g.restore(); };
const nugget = (g, x, y) => { g.fillStyle = '#E8F1FB'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); [[-46, -20], [-26, -70], [20, -82], [50, -44], [38, -4], [-22, 6]].forEach(([a, b]) => g.lineTo(x + a, y + b)); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = '#9DB4CF'; g.lineWidth = 4; g.beginPath(); g.moveTo(x - 26, y - 70); g.lineTo(x + 4, y - 36); g.lineTo(x + 50, y - 44); g.moveTo(x + 4, y - 36); g.lineTo(x - 22, y + 6); g.stroke(); };

export function buildShots(E) {
  const S = [], CUES = [], add = (id, at, note, draw) => S.push({ id, at, note, draw }), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06), W_ = (w, i) => Wd(w, i) - 0.06;
  const cam = camera(36);
  const DAY = { bloom: 0.16, bloomThreshold: 0.92, aperture: 0.0008, maxblur: 0.006 }, DUSK = { bloom: 0.2, bloomThreshold: 0.92, aperture: 0.0008, maxblur: 0.006, warm: 0.05 }, NIGHT = { bloom: 0.22, bloomThreshold: 0.95, aperture: 0.001, maxblur: 0.006, exposure: 1.35 }, ROOM = { bloom: 0.2, bloomThreshold: 0.93, aperture: 0.0008, maxblur: 0.006, exposure: 1.1 };
  const shoot = (scene, actors, from, to, at, at2, k, look) => {
    const f = look.fov || 36; if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); }
    cam.position.copy(mix(from, to, k)); const tgt = at2 ? mix(at, at2, k) : at; cam.lookAt(tgt); cam.updateMatrixWorld();
    actors.forEach((p) => p.group.visible && p.face(cam)); E.render(scene, cam, { ...look, focus: look.focus ?? cam.position.distanceTo(tgt), t: k });
  };
  const scr = (v) => { const p = v.clone().project(cam); return [(p.x + 1) / 2 * 1080, (1 - p.y) / 2 * 1920]; };
  const right = () => V3(1, 0, 0).applyQuaternion(cam.quaternion);
  const handAt = (p, s = 'R') => { let [hx, hy] = p.hands[s]; const an = (p.st.lean || 0) * Math.PI / 180, dx = hx - 256, dy = hy - 1000; hx = 256 + dx * Math.cos(an) - dy * Math.sin(an); hy = 1000 + dx * Math.sin(an) + dy * Math.cos(an); return p.group.position.clone().add(right().multiplyScalar((hx - 256) / 1024 * p.H)).add(V3(0, (1000 - hy) / 1024 * p.H, 0)); };
  const neckAt = (d, len) => d.group.position.clone().add(right().multiplyScalar((d.st.flip ? -1 : 1) * (660 - 512) / 1024 * len)).add(V3(0, (740 - 380) / 1024 * len, 0));
  const rope = (a, b, sag = 30) => { const [x0, y0] = scr(a), [x1, y1] = scr(b); [['#1F1C33', 17], ['#D9B777', 9]].forEach(([c, w]) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + x1) / 2 + 10, (y0 + y1) / 2 + sag, x1, y1); ctx.stroke(); }); };
  const glint = (x, y, s) => { if (s <= 0.02) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 12 : 72; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.shadowColor = 'rgba(120,190,255,0.9)'; ctx.shadowBlur = 24; ctx.fill(); ctx.restore(); };
  const glints = (pts, t) => pts.forEach((p, i) => { const [x, y] = scr(V3(...p)); glint(x, y, Math.max(0, Math.sin(t * 5 + i * 1.9)) * (0.6 + (i % 3) * 0.3)); });
  const plank = (text, x, y, sc = 1, rot = -0.04, size = 96) => {
    if (sc <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.font = `700 ${size}px Caladea, Georgia, serif`; const w = ctx.measureText(text).width + 100, h = size * 1.45;
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 6, -h / 2 + 10, w, h, 14); ctx.fill(); ctx.fillStyle = '#7A4A2A'; ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 14); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#F2D37A'; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(-w / 2 + 12, -h / 2 + 12, w - 24, h - 24, 8); ctx.stroke(); ctx.fillStyle = '#F2D37A'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 4); ctx.restore(); };
  const only = (list, on) => list.forEach((p) => (p.group.visible = on.includes(p)));

  // ── sets ──
  // (1) the silver mountain
  const MT = valley(E, { gap: 6 }); MT.sun.key.target.position.set(0, 1, 0);
  const TOP = 3.3, cr = crag(E, TOP); MT.scene.add(cr);
  const mtN = person('noah'), mtD = donkey(2.7), mtAll = [mtN, mtD]; mtAll.forEach((p) => MT.scene.add(p.group));
  const fly = nuggets(E, 60), heap = nuggets(E, 170), bars = nuggets(E, 46, 'bar'); MT.scene.add(fly, heap); heap.add(bars); fly.visible = heap.visible = false;
  const bo = boulder(0.78); bo.visible = false; MT.scene.add(bo);
  const pile = (m, n, o, s0, s1) => { for (let i = 0; i < n; i++) { const a = rnd(i + o) * 6.28, q = Math.sqrt(rnd(i * 3.7 + o)) * 2.0, z = 4.3 + Math.sin(a) * q * 0.45; m.put(i, 0.3 + Math.cos(a) * q, 1.12 + Math.max(0, 2.0 - q) * 0.42 * rnd(i * 5.1 + o) - Math.max(0, z - 4.3) * 0.35, z, s0 + rnd(i * 9) * s1, 0.9 + rnd(i * 2.2) * 0.9); } m.done(); };
  pile(heap, 170, 0, 0.13, 0.06); pile(bars, 46, 50, 0.11, 0.05);
  const GL = [[-1.3, 2.5, 1.9], [1.2, 1.7, 2.4], [-0.9, 1.2, 2.7], [-0.2, 0.6, 3.4], [-1.9, 0.9, 2.4], [1.7, 2.7, 1.2]];
  // (2) the town street
  const ST = F.fort(E, { names: ['GENERAL STORE', 'COURT HOUSE', 'HOTEL', 'ASSAY OFFICE', 'BANK'], corral: false, seed: 2 });
  ST.scene.add(pines(spots(40, 8, -30, -9, -50, 14)));
  const greener = (sc) => { sc.traverse((o) => { if (o.isMesh && o.parent === sc && o.geometry.type === 'PlaneGeometry' && o.material.flatShading) o.visible = false; }); sc.children.filter((o) => o.isGroup && Math.hypot(o.position.x, o.position.z) > 60).forEach((o) => (o.visible = false)); backdrop(sc); };
  greener(ST.scene);
  const zS = ST.fronts[0].z, zC = ST.fronts[1].z;
  const stN = person('noah'), st1 = person('shop1'), st2 = person('shop2', { height: 1.55 }), stB = person('buddy'), stD = donkey(2.3), stAll = [stN, st1, st2, stB, stD]; stAll.forEach((p) => ST.scene.add(p.group));
  // (3) camp at night
  const NT = F.canyon(E, { mode: 'night', seed: 3, cacti: false, far: false }); NT.sun.key.target.position.set(0, 0, -4); NT.scene.add(pines(spots(46, 2, -26, 7, -60, -9, 1.5), 0.55));
  const fire = F.campfire(1.1); fire.position.set(1.25, 0, -4.9); NT.scene.add(fire);
  NT.wall.visible = false; greener(NT.scene);
  const ntN = person('noah'), ntD = donkey(2.4), ntAll = [ntN, ntD]; ntN.tint('#F0CDB4'); ntD.tint('#D8BFC8'); ntAll.forEach((p) => NT.scene.add(p.group));
  // (4) the courtroom
  const view = (() => { const c = new THREE.PerspectiveCamera(42, 4 / 3, 0.1, 800); c.position.set(0, 4, 26); c.lookAt(0, 7, -60); const hid = [cr, mtN.group, mtD.group]; hid.forEach((o) => (o.visible = false)); const v = WD.snapshot(E, MT.scene, c); hid.forEach((o) => (o.visible = true)); return v; })();
  const CT = WD.interior(E, { w: 7.5, depth: 6.5, wall: '#2F7A78', motif: '#3A8A86', floor: '#8A5230', ceiling: '#3A2A20', signText: '', counterOn: false, litter: false, picture: false, view });
  const wd = WD.mat({ map: WD.T.planks('#8A4E2C', [1.4, 0.8]) }); box(3.0, 1.55, 0.8, wd, 0, 0.77, -3.7, CT.scene); box(3.3, 0.14, 1.0, WD.mat({ color: '#5E3320' }), 0, 1.6, -3.7, CT.scene);
  const cs = WD.signBoard('DISTRICT COURT', { w: 3.0, h: 0.5, bg: '#3A2420', fg: '#F2D37A' }); cs.position.set(0, 3.55, -6.3); CT.scene.add(cs);
  const ctJ = person('judge'), ctD = donkey(2.3), ctN = person('noah'), ctB = person('buddy'), ct1 = person('shop1'), ct2 = person('shop2', { height: 1.55 }), ctAll = [ctJ, ctD, ctN, ctB, ct1, ct2]; ctAll.forEach((p) => CT.scene.add(p.group));
  // (5) the town today
  const TN = valley(E, { gap: 9 }); TN.sun.key.target.position.set(0, 1, 0);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 90), WD.mat({ color: '#4C4F5C' })); road.rotation.x = -Math.PI / 2; road.position.set(-4.4, 0.02, -30); road.receiveShadow = true; TN.scene.add(road);
  for (let z = 10; z > -70; z -= 4) { const d = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 2), WD.mat({ color: '#FFD84A' })); d.rotation.x = -Math.PI / 2; d.position.set(-4.4, 0.03, z); TN.scene.add(d); }
  [['#F2E6CF', '#B5553C'], ['#BFD9E8', '#4A5A7A'], ['#F2C9A0', '#6E4A3A'], ['#CFE3C0', '#8A3E3E'], ['#F4EFE4', '#3C6FB6'], ['#E8B8A8', '#5A4A4A']].forEach(([wall, roof], i) => { const h = PR.house({ wall, roof }); h.position.set(i % 2 ? 5.5 + i * 0.5 : -10 - i * 0.4, 0, -9 - i * 4.2); h.rotation.y = i % 2 ? -0.5 : 0.5; TN.scene.add(h); });
  const sg = welcome(); sg.position.set(0, 0, -1.2); TN.scene.add(sg);
  const tnP = ['t1', 't2', 't3', 't4'].map((k, i) => person(k, { height: [1.6, 1.75, 1.4, 1.7][i] })), tnD = donkey(2.3), tnAll = [...tnP, tnD]; tnAll.forEach((p) => TN.scene.add(p.group));

  // ── shots ──
  // 1 hook
  add('S01', 0, 'the donkey kicks the mountain open: silver explodes out, Noah up to his chest in it', (lt, d, t, blit) => { const k = eio(clamp(lt / d)); only(mtAll, mtAll); fly.visible = heap.visible = bo.visible = true; cr.lumps.visible = false; MT.scene.userData.mt[1].visible = false; mtD.group.scale.setScalar(0.95);
    const ph = ((t + 0.12) % 0.62) / 0.62, K = ph < 0.55 ? 1 - Math.pow(ph / 0.55, 3) * 0.35 : 0.65 - 0.65 * Math.sin((ph - 0.55) / 0.45 * Math.PI) + 0.35 * Math.max(0, (ph - 0.8) / 0.2);
    bo.position.set(-1.0 - 0.04 * K, TOP + 0.82, 1.35); bo.rotation.z = 0.1 * K; mtD.at(0.4, TOP + 0.02, 1.6); mtD.set({ mood: 'smug', look: [0.3, 0], hat: 'straw', kick: K, lean: 15 * K, bob: -10 * K });
    for (let i = 0; i < 60; i++) { const life = (t * 1.15 + 0.2 + rnd(i * 3.3)) % 1, dir = (rnd(i * 7) - 0.42) * 1.5, up = 1.0 + rnd(i * 2) * 2.2; fly.put(i, -1.02 + dir * life * 1.3, TOP + 1.0 + up * life - 5.2 * life * life, 2.1 + rnd(i * 11) * 2.4 * life, (0.09 + rnd(i * 5) * 0.06) * (0.6 + life), t * 9 + i); } fly.done();
    mtN.at(0.4, 0.92 + Math.abs(Math.sin(t * 9)) * 0.06, 4.35); mtN.set({ mood: 'shock', look: [-0.4, -0.9], armL: [138 + Math.sin(t * 17) * 16, 14], armR: [138 + Math.cos(t * 17) * 16, 14], lean: Math.sin(t * 9) * 4 });
    shoot(MT.scene, mtAll, V3(-0.3, 2.5, 10.7), V3(0.1, 2.55, 10.0), V3(0.05, 2.75, 1.6), V3(0.1, 2.8, 1.6), k, DAY); fly.visible = heap.visible = bo.visible = false; cr.lumps.visible = true; MT.scene.userData.mt[1].visible = true; mtD.group.scale.setScalar(1); blit(); const [cx, cy] = scr(V3(-1.0, TOP + 1.05, 1.9)); crack(cx, cy); const [bx, by] = scr(V3(-0.5, TOP + 1.12, 1.7)); burst(bx, by, K > 0.6 ? 0.62 + 0.25 * Math.sin(t * 40) : 0); });
  cue(0.02, 'neigh', { gain: 0.5, dur: 0.6 }); cue(0.0, 'slam', { gain: 0.6 }); cue(0.62, 'slam', { gain: 0.5 }); cue(0.1, 'sparkle', { gain: 0.8 });
  // 2 FORTUNE
  const tF = W_('fortune', 0); add('S02', tF, 'donkey face close, silver glitter', (lt, d, t, blit) => { const k = eo(clamp(lt / d)); only(mtAll, [mtD]);
    mtD.at(0, TOP, 1.0); mtD.set({ mood: 'smug', look: [0.2, 0], hat: 'straw', talk: 0.6 * Math.abs(Math.sin(t * 9)) }); shoot(MT.scene, mtAll, V3(1.4, 4.4, 5.2), V3(1.2, 4.5, 4.3), V3(0.35, 4.35, 1), null, k, DAY); blit(); [[160, 1300], [900, 1220], [240, 420], [860, 520], [520, 1330]].forEach(([x, y], i) => glint(x, y, Math.max(0, Math.sin(t * 6 + i * 1.4)) * 1.5)); });
  cue(tF, 'ding', { gain: 0.7 }); cue(tF, 'sparkle', { gain: 0.8 });
  // 3 this guy
  const tSu = W_('sued', 1);
  add('S03', cut(1), 'Noah kissing the silver', (lt, d, t, blit) => { const k = clamp(lt / d); only(mtAll, [mtN]);
    mtN.at(-0.2, 0.55, 3.5); mtN.set({ mood: 'laugh', armL: [150, -20], armR: [110 + Math.sin(t * 16) * 20, 40], holdR: nugget, v: 'n', bob: -Math.abs(Math.sin(t * 9)) * 30, lean: Math.sin(t * 9) * 5 });
    shoot(MT.scene, mtAll, V3(1.2, 1.7, 7.4), V3(0.3, 1.8, 6.5), V3(-0.2, 1.6, 3.4), null, k, DAY); blit(); glints(GL, t); });
  add('S04', tSu, 'SUED papers in his face', (lt, d, t, blit) => { const k = eo(clamp(lt / d)); only(mtAll, [mtN]);
    mtN.at(-0.2, 0.55, 3.5); mtN.set({ mood: 'shock', look: [0.9, 0.2], armR: [70, 60], armL: [30, 30], holdR: sued, v: 's', lean: -6 });
    shoot(MT.scene, mtAll, V3(0.1, 1.75, 7.0), V3(0.05, 1.75, 6.6), V3(0.05, 1.6, 3.4), null, k, DAY); blit(); });
  cue(tSu, 'stamp'); cue(tSu + 0.05, 'twang', { gain: 0.6 });
  // 4 1885, broke
  const tB = W_("noah's", 2);
  add('S05', cut(2), 'the old mining street, 1885', (lt, d, t, blit) => { const k = eio(clamp(lt / d)); ST.update(t); only(stAll, [stN]); stN.at(0.6, 0, lerp(-0.5, 1.2, clamp(lt / d))); stN.set({ mood: 'sad', legs: 'walk', phase: t * 7, armL: [6, 4], armR: [6, 4], lean: 5 });
    shoot(ST.scene, stAll, V3(-2.6, 3.6, 8.4), V3(-1.0, 2.0, 5.8), V3(2, 3, -12), V3(1.2, 1.9, -8), k, { ...DAY, fov: 46 }); blit(); plank('1885', 540, 330, eob(seg(lt, 0.05, 0.3)), -0.05, 120); });
  add('S06', tB, 'Noah turns out his pockets, a moth flies out', (lt, d, t, blit) => { const k = eio(clamp(lt / d)); only(stAll, [stN]); stN.at(1.0, 0, -1.6); stN.set({ mood: 'sad', armL: [34, -10], armR: [34, -10], holdL: pocket, holdR: pocket, v: 'p', look: [0, 0.7] });
    shoot(ST.scene, stAll, V3(0.7, 1.5, 2.0), V3(0.8, 1.45, 1.6), V3(1.0, 1.05, -1.6), null, k, DAY); blit(); const m = lt / d; for (let i = 0; i < 2; i++) moth(330 + i * 420 + Math.sin(t * 9 + i) * 40, 1000 - m * 330 + Math.cos(t * 7) * 30, t + i); });
  cue(cut(2) + 0.1, 'stamp', { gain: 0.6 }); cue(tB + 0.3, 'pop', { gain: 0.6 });
  // 5 shopkeepers + food
  add('S07', cut(3), 'two shopkeepers on the porch pile food on Noah', (lt, d, t, blit) => { const k = eio(clamp(lt / d)); only(stAll, [stN, st1, st2]); const f = seg(lt, d * 0.35, d * 0.75);
    st1.at(4.7, 0.2, zS - 0.75); st1.set({ mood: 'happy', armR: [70, 20], armL: [30, 40], blink: blink(t) }); st2.at(4.9, 0.2, zS + 0.15); st2.set({ mood: 'smug', talk: talk(t), armL: [70, 20], blink: blink(t, 1) });
    stN.at(3.2, 0, zS + 0.75); stN.set({ mood: f > 0.5 ? 'laugh' : 'worried', sweat: 0, armL: [60, 60], armR: [60, 60], holdR: f > 0.2 ? PROPS.parcels : null, v: f > 0.2 ? 'x' : 'o', flip: true, squash: f > 0.2 && f < 0.6 ? 0.06 : 0 });
    shoot(ST.scene, stAll, V3(-1.6, 2.0, zS + 0.5), V3(-1.0, 1.8, zS + 0.4), V3(4.4, 1.5, zS + 0.12), null, k, DAY); blit(); });
  cue(cut(3) + 0.8, 'thud', { gain: 0.6 });
  // 6 and a donkey
  add('S08', cut(4), 'the donkey pokes in, deadpan', (lt, d, t, blit) => { const k = eo(clamp(lt / 0.35)); only(stAll, [stD, st1]); const z = zS + 0.2; stD.at(3.0, 0, z + lerp(-1.6, -0.25, k)); stD.set({ mood: 'tired', legs: lt < 0.3 ? 'walk' : 'stand', phase: t * 14, look: [0.2, 0], blink: blink(t, 2) });
    st1.at(4.8, 0.2, z + 0.55); st1.set({ mood: 'laugh', armL: [100, 20] }); shoot(ST.scene, stAll, V3(-0.4, 1.7, z + 0.3), V3(0.0, 1.65, z + 0.3), V3(3.4, 1.45, z + 0.2), null, eio(clamp(lt / d)), DAY); blit(); });
  cue(cut(4) + 0.1, 'clop', { gain: 0.7 }); cue(cut(4) + 0.3, 'boing', { gain: 0.5 });
  // 7 the deal
  const tH = W_('half', 5);
  add('S09', cut(5), 'the shopkeepers lean in with the contract', (lt, d, t, blit) => { const k = eio(clamp(lt / d)); only(stAll, [st1, st2]); st1.at(4.6, 0.2, zS - 0.45); st1.set({ mood: 'sly', talk: talk(t), armR: [60, 40], holdR: PROPS.paper('DEAL'), v: 'd' }); st2.at(4.7, 0.2, zS + 0.5); st2.set({ mood: 'smug', look: [-0.6, 0], armL: [20, 20] });
    shoot(ST.scene, stAll, V3(0.0, 1.7, zS + 0.8), V3(0.5, 1.65, zS + 0.5), V3(4.6, 1.5, zS + 0.08), null, k, DAY); blit(); });
  add('S10', tH, 'HALF', (lt, d, t, blit) => { const k = eio(clamp(lt / d)); only(stAll, [stN, st1]); stN.at(2.6, 0, zS + 0.5); stN.set({ mood: 'happy', armL: [80, 0], flip: false, blink: blink(t) }); st1.at(3.0, 0, zS - 0.45); st1.set({ mood: 'proud', armR: [80 + Math.sin(t * 18) * 8, 0], flip: false });
    shoot(ST.scene, stAll, V3(-1.6, 1.6, zS - 0.6), V3(-1.1, 1.6, zS), V3(2.8, 1.35, zS), null, k, DAY); blit(); plank('50 / 50', 540, 330, eob(seg(lt, 0, 0.22)), 0.04, 130); });
  cue(tH, 'stamp'); 
  // 8 runs off
  const tR = W_('runs', 6);
  add('S11', cut(6), 'night: Noah asleep, the donkey tiptoes away', (lt, d, t, blit) => { const k = eio(clamp(lt / d)); fire.update(t); only(ntAll, [ntN, ntD]); ntN.mesh.rotation.z = Math.PI / 2; ntN.at(0.85, 0.4, -3.3); ntN.set({ mood: 'happy', blink: 1, talk: 0.3 + 0.3 * Math.sin(t * 6), armL: [10, 10], armR: [10, 10] });
    ntD.at(lerp(-0.6, 0.5, k), 0, -5.6); ntD.set({ mood: 'smug', legs: 'walk', phase: t * 8, look: [-1, 0.6] }); shoot(NT.scene, ntAll, V3(-0.6, 2.0, 2.4), V3(0.0, 1.9, 1.8), V3(0.1, 1.1, -4.2), null, k, NIGHT); blit(); ctx.fillStyle = '#FFFFFF'; ctx.font = '900 90px Inter'; const [zx, zy] = scr(V3(-0.55, 1.05, -3.3)); ['z', 'Z'].forEach((z, i) => { ctx.globalAlpha = 0.9; ctx.fillText(z, zx + i * 60, zy - i * 80 - lt * 60); }); ctx.globalAlpha = 1; });
  add('S12', tR, 'the donkey gallops off, Noah wakes with an empty rope', (lt, d, t, blit) => { const k = eio(clamp(lt / d)); fire.update(t); only(ntAll, [ntN, ntD]); ntN.mesh.rotation.z = 0; ntN.at(-0.5, 0, -3.2); ntN.set({ mood: 'shock', look: [0.9, 0], armL: [130, 20], armR: [80, 30], holdR: cutRope, v: 'r' });
    ntD.at(lerp(0.75, 2.3, clamp(lt / 0.6)), 0, lerp(-6.4, -8.6, clamp(lt / 0.6))); ntD.set({ mood: 'happy', legs: 'run', phase: t * 20, bob: Math.sin(t * 20) * 10, lean: -4 }); shoot(NT.scene, ntAll, V3(-0.3, 1.8, 2.6), V3(-0.2, 1.8, 2.1), V3(0.1, 1.4, -3.6), null, k, { ...NIGHT, fov: 40 }); blit(); });
  cue(cut(6) + 0.05, 'clop', { gain: 0.4 }); cue(cut(6) + 0.35, 'clop', { gain: 0.4 }); for (let i = 0; i < 4; i++) cue(tR + i * 0.13, 'clop', { gain: 0.7 }); cue(tR, 'neigh', { gain: 0.5, dur: 0.5 });
  // 9 finds him on a mountain of silver
  const tM = W_('mountain', 7);
  add('S13', cut(7), 'Noah pushes out of the pines, calling', (lt, d, t, blit) => { const k = eio(clamp(lt / d)); only(mtAll, [mtN]); mtN.at(-5.8, 0, lerp(-4.4, -2.9, clamp(lt / d))); mtN.set({ mood: lt > d * 0.6 ? 'shock' : 'worried', sweat: 1, legs: 'walk', phase: t * 9, armL: [120, 60], armR: [30, 20], look: [0.8, -0.5] });
    shoot(MT.scene, mtAll, V3(-4.6, 1.9, 2.2), V3(-5.0, 1.8, 0.9), V3(-5.8, 1.4, -4), null, k, DAY); blit(); });
  add('S14', tM, 'crane up: the donkey on top of a glittering silver crag', (lt, d, t, blit) => { const k = eio(clamp(lt / d)); only(mtAll, mtAll); mtD.at(0, TOP, 0.6); mtD.set({ mood: 'proud', look: [-0.3, 0], hat: 'straw', blink: blink(t) }); mtN.at(0.35, 0, 5.3); mtN.set({ mood: 'shock', armL: [140, 10], armR: [140, 10], legs: 'stand', bob: -Math.abs(Math.sin(t * 10)) * 16 });
    shoot(MT.scene, mtAll, V3(-1.6, 1.4, 13.5), V3(0.5, 2.8, 12.4), V3(0, 1.8, 0), V3(0, 2.75, 0), k, { ...DAY, fov: 40 }); blit(); glints([...GL, [-2.6, 0.6, 2], [2.6, 0.9, 1.8], [2.0, 0.4, 2.9]], t); });
  cue(tM, 'sparkle', { gain: 0.9, dur: 1.4 }); cue(tM + 0.1, 'ding', { gain: 0.5 });
  // 10 Noah lies
  const tL = W_('lies', 8);
  add('S15', cut(8), 'Noah hides the silver behind his back', (lt, d, t, blit) => { const k = eio(clamp(lt / d)); only(mtAll, [mtN, mtD]); mtN.at(-0.4, 0, 5.2); mtN.set({ mood: lt > 0.6 ? 'sly' : 'proud', armR: [70, 60], holdR: nugget, v: 'n', look: [lt > 0.6 ? Math.sign(Math.sin(t * 7)) : 0.4, 0], armL: [12, 8] }); mtD.at(1.4, 0, 2.6 + 1.6); mtD.set({ mood: 'neutral', flip: true, hat: 'straw', look: [0.6, 0] });
    shoot(MT.scene, mtAll, V3(-0.6, 1.6, 9.6), V3(-0.3, 1.65, 8.9), V3(0.1, 1.4, 5), null, k, DAY); blit(); });
  add('S16', tL, 'extreme close: guilty grin', (lt, d, t, blit) => { const k = eo(clamp(lt / d)); only(mtAll, [mtN]); mtN.at(-0.4, 0, 5.2); mtN.set({ mood: 'sly', look: [0.9, 0], sweat: 1, armR: [8, 4], armL: [8, 4] }); shoot(MT.scene, mtAll, V3(-0.3, 1.6, 7.6), V3(-0.35, 1.58, 7.25), V3(-0.4, 1.42, 5.2), null, k, DAY); blit(); });
  cue(tL, 'twang');
  // 11 the lie, told to the shopkeepers
  const tD = W_('definitely', 9), tY = W_('your', 9);
  add('S17', cut(9), 'Noah shoves his confused buddy forward', (lt, d, t, blit) => { const k = eio(clamp(lt / d)); only(stAll, [stN, stB]); stN.at(2.0, 0, zS - 0.45); stN.set({ mood: 'happy', talk: talk(t), sweat: 1, armR: [86, 10], armL: [120, 40] }); stB.at(1.9, 0, zS + 0.45); stB.set({ mood: 'shock', look: [-0.9, 0], armL: [20, 20], armR: [120, -30], bob: lt < 0.2 ? -20 : 0 });
    shoot(ST.scene, stAll, V3(-2.6, 1.75, zS + 0.5), V3(-2.1, 1.7, zS + 0.1), V3(2, 1.35, zS + 0.02), null, k, DAY); blit(); });
  add('S18', tD, 'the shopkeepers glare', (lt, d, t, blit) => { const k = eio(clamp(lt / d)); only(stAll, [st1, st2]); st1.at(4.6, 0.2, zS - 0.45); st1.set({ mood: 'angry', armL: [40, -80], armR: [40, -80] }); st2.at(4.7, 0.2, zS + 0.45); st2.set({ mood: 'angry', armL: [40, -80], armR: [40, -80], bob: Math.abs(Math.sin(t * 16)) * 8 });
    shoot(ST.scene, stAll, V3(0.4, 1.8, zS - 0.4), V3(0.9, 1.75, zS), V3(4.65, 1.5, zS + 0.03), null, k, DAY); blit(); });
  add('S19', tY, 'the donkey stands right behind him, covered in silver', (lt, d, t, blit) => { const k = eio(clamp(lt / d)); only(stAll, [stN, stD]); stD.at(3.3, 0, zS + 0.15); stD.set({ mood: 'smug', look: [0.3, 0], bob: 0 }); stN.at(1.7, 0, zS - 0.55); stN.set({ mood: 'happy', talk: talk(t), sweat: 1, armR: [100, 30], armL: [60, 60], look: [-0.5, 0] });
    shoot(ST.scene, stAll, V3(-2.9, 1.7, zS + 0.5), V3(-2.4, 1.7, zS + 0.2), V3(2.6, 1.3, zS), null, k, DAY); blit(); for (let i = 0; i < 7; i++) { const [x, y] = scr(V3(3.3, 0.72 + (i % 3) * 0.12, zS - 0.4 + i * 0.12)); ctx.save(); ctx.translate(x, y); ctx.scale(0.55, 0.55); nugget(ctx, 0, 40); ctx.restore(); glint(x + 20, y - 20, Math.max(0, Math.sin(t * 9 + i * 1.7)) * 0.7); } });
  cue(tD, 'thud', { gain: 0.5 }); cue(tY, 'boing', { gain: 0.6 });
  // 12 to court
  add('S20', cut(10), 'the shopkeepers drag Noah by the overalls to the COURT HOUSE, donkey trots along', (lt, d, t, blit) => { const k = clamp(lt / d); only(stAll, [stN, st1, stD]); const z = lerp(zC + 2.4, zC + 0.5, k); st1.at(2.6, 0, z - 0.55); st1.set({ mood: 'angry', legs: 'walk', phase: t * 11, armR: [80, 10], armL: [20, 30], lean: -8 }); stN.at(2.7, 0.05, z + 0.42); stN.set({ mood: 'shock', legs: 'run', phase: t * 16, armL: [100, 0], armR: [150, 20], lean: 16 }); stD.at(4.2, 0, z + 0.9); stD.set({ mood: 'happy', flip: true, legs: 'walk', phase: t * 10 });
    shoot(ST.scene, stAll, V3(-4.7, 1.7, zC + 2.7), V3(-4.1, 2.0, zC + 1.0), V3(3.4, 1.7, zC + 2.6), V3(4.0, 2.2, zC + 0.75), eio(k), { ...DAY, fov: 44 }); blit(); });
  [0, 0.25, 0.5, 0.75, 1.0].forEach((o) => cue(cut(10) + o, 'clop', { gain: 0.5 }));
  // 13 the judge
  const tFo = W_('found', 11);
  const court = (t, moodD = 'neutral') => { ctJ.at(0, 0.75, -4.25); ctD.at(-0.75, 0, -1.9); ctD.set({ mood: moodD, look: [0.3, -0.5], blink: blink(t, 1) }); };
  add('S21', cut(11), 'the courtroom: judge on the bench, the donkey before him', (lt, d, t, blit) => { const k = eio(clamp(lt / d)); court(t); only(ctAll, [ctJ, ctD, ctN]); ctN.at(1.15, 0, -2.0); ctN.set({ mood: 'worried', look: [-0.6, -0.4], armL: [20, -20], armR: [20, -20] }); ctJ.set({ mood: 'angry', armR: [130 + (lt < 0.3 ? -60 * Math.sin(lt * 10) : 0), 20], holdR: gavel, v: 'g', talk: talk(t) });
    shoot(CT.scene, ctAll, V3(1.6, 2.3, 3.0), V3(0.4, 2.0, 2.2), V3(0.05, 1.7, -3.4), null, k, { ...ROOM, fov: 44 }); blit(); });
  add('S22', tFo, 'the judge adjusts his glasses and reads', (lt, d, t, blit) => { const k = eio(clamp(lt / d)); court(t); only(ctAll, [ctJ]); ctJ.set({ mood: 'neutral', look: [0.3, 0.8], armR: [60, 70], armL: [30, 40], holdR: PROPS.paper('LIST'), v: 'l', blink: blink(t, 1.5) });
    shoot(CT.scene, ctAll, V3(-0.5, 2.2, -0.9), V3(-0.2, 2.2, -1.3), V3(0.05, 2.1, -4.2), null, k, ROOM); blit(); });
  cue(cut(11) + 0.12, 'slam', { gain: 0.6 });
  // 14 number one: the jackass
  const tJ = W_('jackass', 12);
  add('S23', cut(12), 'the judge points, camera pushes', (lt, d, t, blit) => { const k = clamp(lt / d); court(t); only(ctAll, [ctJ]); ctJ.set({ mood: 'proud', talk: talk(t), armL: [92, 6], look: [-0.4, 0], armR: [20, 40] }); shoot(CT.scene, ctAll, V3(0.6, 2.1, -0.7), V3(0.3, 2.15, -1.7), V3(0, 2.15, -4.2), null, k, ROOM); blit(); });
  add('S24', tJ, 'SMASH: the donkey, stunned then proud', (lt, d, t, blit) => { const k = eo(clamp(lt / 0.5)); court(t); only(ctAll, [ctD]); ctD.set({ mood: lt < 0.45 ? 'shock' : 'proud', hat: null, look: [0.3, 0] }); shoot(CT.scene, ctAll, V3(0.6, 1.7, 1.6), V3(0.35, 1.6, 0.6), V3(-0.12, 1.3, -1.9), null, k, ROOM); blit(); if (lt > 0.4) [[200, 420], [880, 380], [170, 900], [930, 860]].forEach(([x, y], i) => glint(x, y, Math.max(0, Math.sin(t * 7 + i * 1.5)) * 1.2)); });
  cue(tJ, 'ding'); cue(tJ + 0.45, 'neigh', { gain: 0.6, dur: 0.6 });
  // 15 the list
  const tT = W_('then', 13);
  const parch = (rot, sc) => { ctx.fillStyle = '#7A3E2A'; ctx.fillRect(0, 0, 1080, 1920); ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 8; for (let y = 120; y < 1920; y += 190) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1080, y + 14); ctx.stroke(); } ctx.translate(540, 780); ctx.rotate(rot); ctx.scale(sc, sc); ctx.translate(-540, -780);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(108, 180, 900, 1180); ctx.fillStyle = '#FBEFCF'; ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.rect(90, 160, 900, 1180); ctx.fill(); ctx.stroke(); ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '700 74px Caladea'; ctx.fillText('WHO FOUND THE MINE', 540, 260); ctx.fillRect(150, 320, 780, 7); };
  add('S25', cut(13), 'the list: 1. the jackass, 2 and 3 the men', (lt, d, t, blit) => { const k = lt / d; parch(-0.03 + k * 0.03, 1.0 + k * 0.05); const row = (n, y, txt, a) => { if (a <= 0) return; ctx.save(); ctx.translate(540, y); ctx.scale(lerp(1.4, 1, a), lerp(1.4, 1, a)); ctx.globalAlpha = clamp(a * 2); ctx.textAlign = 'left'; ctx.fillStyle = n === 1 ? '#C22B2B' : INK; ctx.font = `900 ${n === 1 ? 110 : 80}px Inter`; ctx.fillText(n + '.', -400, 0); ctx.font = `700 ${n === 1 ? 104 : 74}px Caladea`; ctx.fillText(txt, -290, 0); ctx.restore(); };
    row(1, 860, 'The jackass', 1); ctx.save(); ctx.translate(190, 300); ctx.scale(0.68, 0.68); drawCritter(ctx, 'mule', DONK, { mood: 'proud', bob: Math.abs(Math.sin(t * 8)) * 14, talk: 0 }); ctx.restore(); const a = seg(t, tT, tT + 0.2), b = seg(t, tT + 0.3, tT + 0.5); row(2, 1040, 'Phil (the buddy)', a); row(3, 1190, 'Noah', b); });
  cue(cut(13) + 0.05, 'pop', { gain: 0.5 }); cue(tT, 'thud', { gain: 0.5 }); cue(tT + 0.3, 'thud', { gain: 0.5 });
  add('S26', tT + 0.62, 'the two guys, insulted', (lt, d, t, blit) => { const k = eio(clamp(lt / d)); court(t); only(ctAll, [ctN, ctB]); ctN.at(-0.42, 0, -2.2); ctN.set({ mood: 'angry', look: [0.6, 0], armL: [40, -80], armR: [40, -80] }); ctB.at(0.45, 0, -2.3); ctB.set({ mood: 'tired', armL: [10, 6], armR: [10, 6] }); shoot(CT.scene, ctAll, V3(0.4, 1.7, 1.9), V3(0.1, 1.65, 1.5), V3(0, 1.4, -2.2), null, k, ROOM); blit(); });
  // 16 the owners get paid
  const tPd = W_('they', 14);
  add('S27', cut(14), 'the owners hug their donkey', (lt, d, t, blit) => { const k = eio(clamp(lt / d)); court(t); only(ctAll, [ctD, ct1, ct2]); ctD.at(0, 0, -2.0); ctD.set({ mood: 'smug', look: [0.4, 0] }); ct1.at(-0.62, 0, -2.6); ct1.set({ mood: 'laugh', armR: [100, 20], armL: [30, 30], bob: -Math.abs(Math.sin(t * 10)) * 16 }); ct2.at(0.35, 0, -2.7); ct2.set({ mood: 'laugh', armL: [100, 20], armR: [140, 20], bob: -Math.abs(Math.cos(t * 10)) * 16 });
    shoot(CT.scene, ctAll, V3(-0.6, 1.8, 2.4), V3(-0.1, 1.8, 1.9), V3(0.05, 1.25, -2.2), null, k, ROOM); blit(); });
  add('S28', tPd, 'money rains on the donkey wearing the hat', (lt, d, t, blit) => { const k = eio(clamp(lt / d)); court(t); only(ctAll, [ctD, ct1, ct2]); ct1.at(-0.62, 0, -2.6); ct1.set({ mood: 'laugh', armR: [150, 20], armL: [150, 20], bob: -Math.abs(Math.sin(t * 10)) * 20 }); ct2.at(0.45, 0, -2.7); ct2.set({ mood: 'laugh', armL: [150, 20], armR: [150, 20], bob: -Math.abs(Math.cos(t * 10)) * 20 }); ctD.at(0, 0, -2.0); ctD.set({ mood: lt > 0.25 ? 'happy' : 'proud', hat: 'straw', bob: Math.abs(Math.sin(t * 9)) * 10 }); shoot(CT.scene, ctAll, V3(0.3, 1.8, 2.6), V3(0.2, 1.75, 2.2), V3(0.05, 1.25, -2.2), null, k, ROOM); blit();
    for (let i = 0; i < 26; i++) { const x = (i * 397) % 1080, y = ((i * 263) % 1700) + lt * (900 + (i % 5) * 180) - 700; ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 5 + i) * 0.7); ctx.fillStyle = '#9ED39A'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(-62, -30, 124, 60, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#3F7F45'; ctx.font = '900 40px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('$', 0, 3); ctx.restore(); } });
  cue(tPd + 0.1, 'ding'); cue(tPd + 0.3, 'ding', { gain: 0.7 });
  // 17 subscribe
  const tHs = W_('half', 15);
  add('S29', cut(15), 'the donkey stares into the lens', (lt, d, t, blit) => { const k = eo(clamp(lt / d)); only(tnAll, [tnD]); sg.visible = false; tnD.at(0, 0, 2.5); tnD.set({ mood: 'angry', talk: 0.4 * Math.abs(Math.sin(t * 8)), look: [0.4, 0] }); shoot(TN.scene, tnAll, V3(0.9, 1.7, 5.9), V3(0.6, 1.6, 5.0), V3(0.35, 1.35, 2.5), null, k, DAY); blit(); });
  add('S30', tHs, 'the donkey trots off with half of your stuff', (lt, d, t, blit) => { const k = clamp(lt / d); only(tnAll, [tnD]); sg.visible = false; tnD.at(lerp(-0.7, 0.35, k), 0, 1.5); tnD.set({ mood: 'happy', legs: 'walk', phase: t * 11, bob: Math.sin(t * 22) * 6 }); shoot(TN.scene, tnAll, V3(-0.3, 1.8, 7.6), V3(0.1, 1.8, 7.0), V3(-0.05, 1.45, 1.5), null, eio(k), DAY); blit(); const [x, y] = scr(tnD.group.position.clone().add(V3(-0.2, 1.02, 0))); loot(x, y + 62 + Math.sin(t * 22) * 6, 1.15); });
  cue(tHs, 'pop'); [0, 0.2, 0.4, 0.6].forEach((o) => cue(tHs + o, 'clop', { gain: 0.6 }));
  // 18 the town today
  const tSg = W_('sign', 16);
  add('S31', cut(16), 'today: road, houses, mountains, the sign', (lt, d, t, blit) => { const k = eio(clamp(lt / d)); sg.visible = true; sg.stage(0); only(tnAll, [tnP[1]]); tnP[1].at(2.0, 0, 1.0); tnP[1].set({ mood: 'happy', armR: [150 + Math.sin(t * 12) * 20, 10] }); shoot(TN.scene, tnAll, V3(-6, 7.5, 15), V3(-2.4, 3.4, 11), V3(-1, 2, -8), V3(0, 2.4, -3), k, { ...DAY, fov: 44 }); blit(); });
  add('S32', tSg, 'push to the sign', (lt, d, t, blit) => { const k = eio(clamp(lt / d)); only(tnAll, [tnP[1], tnP[0]]); sg.visible = true; sg.stage(0); tnP[0].at(-0.9, 0, 0.9); tnP[0].set({ mood: 'proud', armL: [120, 20] }); tnP[1].at(0.9, 0, 0.9); tnP[1].set({ mood: 'proud', armR: [120, 20] }); shoot(TN.scene, tnAll, V3(-1.0, 2.3, 12.6), V3(-0.5, 2.4, 11.6), V3(0, 2.4, -1.2), null, k, DAY); blit(); });
  cue(cut(16) + 0.1, 'ding', { gain: 0.4 });
  add('S33', cut(17), 'FOUNDED BY A JACKASS', (lt, d, t, blit) => { const k = eio(clamp(lt / d)); only(tnAll, [tnD]); sg.visible = true; sg.position.y = 0; sg.stage(1); tnD.at(0.1, 0, 0.6); tnD.set({ mood: 'proud', hat: 'straw', look: [0.2, 0], blink: blink(t) }); shoot(TN.scene, tnAll, V3(0.5, 2.3, 11.6), V3(0.2, 2.5, 10.2), V3(0, 2.35, -1.2), null, k, DAY); blit(); });
  cue(cut(17) + 0.05, 'stamp');
  const tDe = W_('descendants', 18);
  add('S34', cut(18), 'AND INHABITED BY HIS DESCENDANTS: the townsfolk', (lt, d, t, blit) => { const k = eio(clamp(lt / d)); sg.visible = true; sg.position.y = 0.62; sg.stage(2); only(tnAll, tnP); tnP.forEach((p, i) => { p.at([-1.45, -0.5, 0.45, 1.4][i], 0, 0.9 + (i % 2) * 0.3); p.set({ mood: 'happy', armR: [150 + Math.sin(t * 12 + i) * 20, 10], blink: blink(t, i) }); }); shoot(TN.scene, tnAll, V3(0, 2.7, 12.4), V3(0, 2.7, 11.8), V3(0, 2.6, -1.2), null, k, DAY); blit(); });
  add('S35', tDe, 'pop: they all have donkey ears', (lt, d, t, blit) => { const k = eio(clamp(lt / d)); sg.visible = true; sg.position.y = 0.62; sg.stage(2); only(tnAll, tnAll); tnD.at(0.1, 0, -0.4); tnD.set({ mood: 'laugh', hat: 'straw' }); tnP.forEach((p, i) => { p.at([-1.0, -0.32, 0.36, 1.05][i], 0, 1.5 + (i % 2) * 0.35); const e = eob(seg(lt, 0.08 + i * 0.07, 0.3 + i * 0.07)); p.set({ mood: lt < 0.55 ? 'shock' : 'laugh', look: [0, -0.8], ears: e, armL: [30, 20], armR: [30, 20], bob: -Math.sin(clamp(lt / 0.4) * Math.PI) * 40 }); }); shoot(TN.scene, tnAll, V3(0.2, 2.7, 12.4), V3(0, 2.7, 11.8), V3(0, 2.6, 0), null, k, DAY); blit(); });
  [0, 0.07, 0.14, 0.21].forEach((o) => cue(tDe + 0.08 + o, 'pop', { gain: 0.8 })); cue(tDe + 0.5, 'neigh', { gain: 0.6, dur: 0.7 });
  return { shots: S, cues: CUES };
}
function pocket(g, x, y) { g.fillStyle = '#F4EFE4'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(x - 26, y - 14); g.lineTo(x + 26, y - 14); g.lineTo(x + 34, y + 58); g.quadraticCurveTo(x, y + 84, x - 34, y + 58); g.closePath(); g.fill(); g.stroke(); }
function cutRope(g, x, y) { [[INK, 20], ['#D9B777', 11]].forEach(([c, w]) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x, y - 40); g.quadraticCurveTo(x + 14, y + 60, x - 10, y + 170); g.stroke(); }); }
function moth(x, y, t) { ctx.save(); ctx.translate(x, y); const f = Math.abs(Math.sin(t * 22)); ctx.fillStyle = '#E9DCC0'; ctx.strokeStyle = INK; ctx.lineWidth = 6; [-1, 1].forEach((s) => { ctx.beginPath(); ctx.ellipse(s * 30 * f, -6, 34 * f + 4, 40, s * 0.5, 0, 7); ctx.fill(); ctx.stroke(); }); ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(0, 0, 9, 30, 0, 0, 7); ctx.fill(); ctx.restore(); }
/** half a TV, half a couch, half a pizza, sliced clean down the middle */
function loot(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.lineJoin = 'round';
  ctx.fillStyle = '#E2503F'; ctx.beginPath(); ctx.moveTo(130, 0); ctx.lineTo(-170, 0); ctx.lineTo(-190, -110); ctx.quadraticCurveTo(-150, -150, -120, -100); ctx.lineTo(-120, -190); ctx.lineTo(130, -190); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#C23B2E'; ctx.fillRect(-116, -84, 240, 40); ctx.fillStyle = '#F6E3B5'; ctx.fillRect(112, -186, 18, 182); ctx.strokeRect(112, -186, 18, 182);
  ctx.fillStyle = '#2A2638'; ctx.beginPath(); ctx.rect(-90, -400, 180, 205); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#58B7E8'; ctx.fillRect(-68, -378, 146, 150); ctx.fillStyle = '#9BE07A'; ctx.fillRect(74, -396, 14, 196);
  ctx.fillStyle = '#F2B84B'; ctx.beginPath(); ctx.arc(-10, -404, 100, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#D8343F'; [[-60, -430], [-10, -465], [40, -432], [-15, -425]].forEach(([a, b]) => { ctx.beginPath(); ctx.arc(a, b, 14, 0, 7); ctx.fill(); }); ctx.restore(); }

function burst(x, y, s) { if (s <= 0.02) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); [['#FF8A2A', 120, 58], ['#FFE14A', 88, 40], ['#FFFFFF', 46, 24]].forEach(([c, R, r], k) => { ctx.beginPath(); for (let i = 0; i < 20; i++) { const a = i * Math.PI / 10 + k * 0.1, q = i % 2 ? r : R * (0.8 + (i % 3) * 0.14); ctx.lineTo(Math.cos(a) * q, Math.sin(a) * q); } ctx.closePath(); ctx.fillStyle = c; ctx.fill(); if (!k) { ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.lineJoin = 'round'; ctx.stroke(); } }); ctx.restore(); }

function crack(x, y) { ctx.save(); ctx.translate(x, y); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; [[[130, -6], [70, -30], [52, 20], [4, -22], [-22, 34], [-70, 0], [-104, 44]], [[52, 20], [40, 90], [66, 130], [30, 190]], [[4, -22], [-10, -84], [22, -120]]].forEach((P) => { [[INK, 22]].forEach(([s, w]) => { ctx.strokeStyle = s; ctx.lineWidth = w; ctx.beginPath(); P.forEach(([a, b]) => ctx.lineTo(a, b)); ctx.stroke(); }); }); ctx.restore(); }
