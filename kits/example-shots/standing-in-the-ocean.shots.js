// THERE'S SOMETHING STANDING IN THE OCEAN: Night File, flat 2D. Red eyes = the giant. Amber = the light.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { sky, sea, rain, mist, beam, glow, splash, lighthouse, boat, whale, kid, asleep, asleepArm, mom, keeper, room, lamp, lever, sign, RED } from './world.js';
import { dateStamp } from './core/kit.js';

export function buildShots() {
  const S = [], CUES = [], cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const add = (id, at, note, draw, o = {}) => S.push({ id, at, note, draw, punch: 0.03, zoom: 0.07, ...o });
  const c = (i) => (i ? L(i) - 0.08 : 0), DK = '#10283A';
  const shade = (a) => { ctx.fillStyle = `rgba(2,8,14,${a})`; ctx.fillRect(-300, -300, W + 600, H + 600); };
  const redKid = (x, y, s, G, t, mid) => { kid(x, y, s, G, t); mid && mid(); kid(x, y, s, { ...G, eyesOnly: true }, t); };

  // 0 · frame 0
  add('S00', 0, 'the giant lifts a boat out of the sea in the beam', (lt, d, t) => {
    sky(t, { low: '#6FB0AC', mid: '#2A6C7C' }); glow(560, 700, 900, 'rgba(110,190,190,0.5)');
    redKid(585, 490 + Math.sin(t * 2) * 6, 1.12, { lit: 0.12, rimSide: -1, er: 52, lx: 0.5, ly: 0.9, dark: DK, arms: 'boat' }, t, () => beam(225, 980, lerp(-0.95, -0.82, eio(lt / d)), 1450, 0.2, 0.55));
    sea(1240, t, { amp: 1.5, gx: 300, ga: 0.8 }); mist(1250, t, 0.35); splash(870, 1275, (t * 0.8 + 0.25) % 1, 0.8); lighthouse(225, 1480, 0.9, { light: 0.95 }); rain(t, 0.3);
  }, { zoom: 0.1, cam: [560, 640] });
  cue(0.02, 'slam', { gain: 0.5 }); cue(0.25, 'spray', { dur: 1.0, gain: 0.8 });
  add('S01', Wd('standing', 0) + 0.12, 'red eyes, close', (lt, d, t) => {
    sky(t, { low: '#4E8F92' }); redKid(540, 800, 2.0, { lit: 0.12, er: 46, lx: lerp(-0.8, 0.1, eio(lt / d)), ly: 0.7, blink: lt > 0.5 && lt < 0.62 ? 0.1 : 1, dark: DK }, t, () => beam(-150, 1700, -0.95, 2300, 0.2, 0.45)); rain(t, 0.35);
  }, { cam: [540, 850], zoom: 0.12 });
  // 1 · taller than my lighthouse
  add('S02', c(1), 'keeper on the balcony looks up', (lt, d, t) => {
    sky(t, { low: '#5FA3A3' }); redKid(640, 420, 1.35, { lit: 0.12, er: 46, lx: -0.6, ly: 1, dark: DK }, t);
    sea(1330, t, { amp: 1.3 }); rain(t, 0.3); lighthouse(300, 2330, 2.2, { light: 0.9 });
    keeper(745, 1230, 0.62, { eyes: 'wide', mouth: 'o', lx: -0.3, ly: -1, sweat: 1, front: 1, arms: [[[-130, 240], [-230, 150], [-190, -20]], [[130, 240], [230, 150], [190, -20]]] }, t);
    ctx.fillStyle = '#07121A'; ctx.fillRect(480, 1560, 700, 500); ctx.fillStyle = '#24434E'; ctx.fillRect(480, 1572, 700, 500); for (let i = 0; i < 8; i++) line([[500 + i * 84, 1570], [500 + i * 84, 1420]], '#3E626D', 11); line([[480, 1416], [1200, 1416]], '#5B8C97', 17);
  }, { cam: [600, 700], zoom: -0.06 });
  add('S03', Wd('lighthouse', 1) - 0.1, 'tiny lighthouse, two giant legs of a man', (lt, d, t) => {
    sky(t, { low: '#6FB0AC', y: 1500 }); redKid(540, 640, 0.98, { lit: 0.12, er: 48, lx: 0, ly: 1, dark: DK, bottom: 1300 }, t); sea(1390, t, { amp: 1, gx: 540 }); lighthouse(540, 1420, 0.42, { light: 0.95 }); beam(540, 1186, -1.57 + Math.sin(t * 2) * 0.2, 640, 0.24, 0.6); rain(t, 0.25, 60);
  }, { cam: [540, 1100], zoom: 0.14 });
  // 2 · first night on the job
  add('S04', c(2), 'keeper with a mug and a badge', (lt, d, t) => {
    sky(t, { light: 0.6, y: 1300 }); rain(t, 0.25); room(t, { sill: 980 }); lamp(870, 720, 1.05, 1, t);
    keeper(390, 760, 1.15, { eyes: 'dot', mouth: 'smile', lx: 0.3, front: 1, arms: [[[-130, 240], [-200, 380], [-150, 500]], [[130, 240], [230, 330], [190, 170 + Math.sin(t * 9) * 12]]] }, t);
    ctx.save(); ctx.translate(390 + 1.15 * 218, 760 + 1.15 * (130 + Math.sin(t * 9) * 12)); rr(-52, -80, 104, 118, 14); ctx.fillStyle = '#07101A'; ctx.fill(); rr(-44, -72, 88, 102, 10); ctx.fillStyle = '#EAE6D6'; ctx.fill(); for (let i = 0; i < 3; i++) line([[-22 + i * 22, -96], [-14 + i * 22 + Math.sin(t * 5 + i) * 9, -140]], 'rgba(255,255,255,0.6)', 8); ctx.restore();
    ctx.save(); ctx.translate(330, 1160); ctx.rotate(-0.07); rr(-112, -58, 224, 116, 12); ctx.fillStyle = '#07101A'; ctx.fill(); rr(-104, -50, 208, 100, 8); ctx.fillStyle = '#fff'; ctx.fill(); ctx.fillStyle = '#2A6C78'; ctx.fillRect(-104, -50, 208, 34); ctx.font = '900 46px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#0A1622'; ctx.fillText('DAY 1', 0, 18); ctx.restore(); dateStamp('EARLIER', 'THAT NIGHT', clamp(0.45 + lt * 1.6), 110, 330);
  }, { cam: [420, 850] });
  // 3 · the rule
  add('S05', c(3), 'the sign, front', (lt, d, t) => {
    sky(t, { light: 0 }); ctx.fillStyle = '#2A5560'; ctx.fillRect(-300, -300, 1700, 2600); for (let i = 0; i < 9; i++) line([[i * 145 - 30, -300], [i * 145 - 30, 2200]], '#17353F', 8); glow(540, 700, 900, 'rgba(255,205,110,0.55)');
    line([[540, 200], [250, 470]], '#07121A', 12); line([[540, 200], [830, 470]], '#07121A', 12); circle(540, 200, 20, '#C98F2E');
    const p = (w) => { const at = Wd(w, 3) - c(3); return lt < at ? 0 : eob(seg(lt, at, at + 0.16)); };
    sign(540, 760, 1.16, [['NEVER', 172, '#D42A1E', -170, p('never')], ['LET THE LIGHT', 92, '#1A2A33', -8, p('let')], ['GO OUT', 172, '#D42A1E', 146, p('go')]], { rot: Math.sin(t * 2) * 0.02 }); keeper(540, 1420, 0.8, { back: 1, legs: false, rot: Math.sin(t * 5) * 0.05 }, t);
  }, { cam: [540, 760], zoom: 0.1 });
  cue(Wd('never', 3), 'stamp', { gain: 0.7 }); cue(Wd('go', 3), 'stamp', { gain: 0.7 });
  // 4-6 · each sweep: closer
  const sweep = (id, at, x, y, s, ph, o = {}) => add(id, at, 'sweep, closer', (lt, d, t) => {
    const k = clamp(lt / d), sw = lerp(-0.15, 1.15, k), lit = Math.exp(-(((sw - 0.55) / 0.3) ** 2));
    sky(t, { light: 0.45 + 0.55 * lit, y: 1100, low: '#6FB0AC' }); redKid(x, y, s, { lit: 0.12, rimA: 0.25 + lit * 0.75, rimSide: -1, er: 42, lx: 0, ly: 0.4, dark: DK }, t); sea(o.sea || 800, t, { amp: 0.8, light: 0.35 + 0.65 * lit }); rain(t, 0.25);
    beam(540, 1500, -Math.PI + 0.25 + sw * (Math.PI - 0.5), 1900, 0.3, 0.42); room(t, { sill: 1150, light: 0.65 + 0.35 * lit });
    if (o.k) keeper(o.k, 1200, 0.95, { back: 1, lit: 0.6 + 0.4 * lit, arms: [[[-130, 240], [-200, 380], [-150, 500]], [[130, 240], [200, 380], [150, 500]]], rot: Math.sin(t * 30) * (o.sh || 0) }, t);
  }, { cam: [540, 700], zoom: o.zoom ?? 0.08 });
  sweep('S06', c(4), 640, 620, 0.5, 0, { sea: 860, k: 250 }); sweep('S07', c(5), 580, 560, 0.86, 0, { sea: 930, k: 210, sh: 0.012 }); sweep('S08', c(6), 540, 560, 1.35, 0, { sea: 1050, k: 190, sh: 0.022, zoom: 0.12 });
  cue(c(5) + 0.05, 'thud', { gain: 1 }); cue(c(6) + 0.02, 'slam', { gain: 0.8 });
  // 7 · looking right at me
  add('S09', c(7), 'one giant eye at the window', (lt, d, t) => {
    ctx.fillStyle = '#1B3A4A'; ctx.fillRect(-300, -300, 1700, 2600); for (let i = 0; i < 12; i++) line([[i * 110 - 60, -100], [i * 110 - 80 + rnd(i) * 30, 1200]], 'rgba(130,190,200,0.12)', 12);
    const lx = lerp(-1, 0.1, eio(seg(lt, 0.15, 0.7))), b = lt > 0.85 && lt < 0.97 ? 0.1 : 1; glow(560, 580, 1000, 'rgba(255,50,35,0.75)'); ctx.save(); ctx.translate(560, 580); ctx.scale(1, b); circle(0, 0, 330, RED); for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; line([[Math.cos(a) * 210, Math.sin(a) * 210], [Math.cos(a) * 310, Math.sin(a) * 310]], '#C81E16', 12); } circle(0, 0, 215, '#FFB199'); circle(lx * 90, 60, 105, '#2A0305'); circle(lx * 90 - 36, 20, 32, '#fff'); ctx.restore();
    room(t, { sill: 1130, posts: [40, 1040] }); keeper(320, 1230, 0.92, { back: 1, rot: Math.sin(t * 34) * 0.02 }, t); lamp(880, 1240, 0.6, 1, t);
  }, { cam: [560, 620], zoom: 0.14 });
  add('S10', Wd('me', 7) - 0.12, 'keeper, terrified', (lt, d, t) => {
    ctx.fillStyle = '#5A1B1C'; ctx.fillRect(-300, -300, 1700, 2600); glow(540, 700, 1100, 'rgba(255,70,45,0.65)'); for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; line([[540 + Math.cos(a) * 560, 760 + Math.sin(a) * 700], [540 + Math.cos(a) * 1300, 760 + Math.sin(a) * 1600]], 'rgba(20,5,10,0.4)', 40); }
    keeper(540 + Math.sin(t * 60) * 6, 760, 1.75, { eyes: 'wide', mouth: 'wob', sweat: 1, front: 1, arms: [[[-150, 260], [-250, 210], [-170, 90]], [[150, 260], [250, 210], [170, 90]]] }, t);
  }, { cam: [540, 760], punch: 0.12 });
  cue(Wd('me', 7) - 0.1, 'gasp', { dur: 0.6, gain: 0.5 });
  // 8 · kill the light
  const pull = Wd('kill', 8) + 0.12;
  add('S11', c(8), 'panic run to the lever', (lt, d, t) => {
    sky(t, { light: 0.8 }); redKid(740, 420, 1.2, { lit: 0.12, er: 46, lx: -0.8, ly: 0.8, dark: DK }, t); rain(t, 0.25); room(t, { sill: 1010 }); lamp(900, 860, 0.72, 1, t);
    const k = lt / d; keeper(lerp(760, 380, k), 900 - Math.abs(Math.sin(t * 15)) * 46, 0.92, { flip: 1, eyes: 'wide', mouth: 'o', lx: 0.8, rot: -0.14, sweat: 1, front: 1, arms: [[[-130, 240], [-240, 160], [-200, Math.sin(t * 26) * 60]], [[130, 240], [280, 200], [380, 150 + Math.sin(t * 24) * 60]]] }, t);
  });
  add('S12', Wd('kill', 8) - 0.25, 'lever slams to OFF, dark', (lt, d, t) => {
    const k = eio(seg(t, pull, pull + 0.16)), dark = seg(t, pull + 0.12, pull + 0.2); ctx.fillStyle = '#2A5560'; ctx.fillRect(-300, -300, 1700, 2600); for (let i = 0; i < 9; i++) line([[i * 145 - 30, -300], [i * 145 - 30, 2200]], '#17353F', 8); glow(1000, 300, 1000, 'rgba(255,205,110,0.7)', 1 - dark);
    const [hx, hy] = lever(500, 720, 1.35, k); const p = [[1180, hy + 420], [hx + 210, hy + 190], [hx + 6, hy + 6]]; line(p, '#07101A', 176); line(p, '#FFC21F', 146); circle(hx, hy, 104, '#07101A'); circle(hx, hy, 90, '#2A6C78'); for (let i = -1; i < 2; i++) line([[hx - 66, hy + i * 42], [hx + 4, hy + i * 42]], '#1A4A54', 9); if (dark) shade(0.8 * dark);
  }, { cam: [560, 720], zoom: 0.12, shake: (lt, t) => (t > pull + 0.12 && t < pull + 0.4 ? 9 : 0) });
  cue(pull + 0.13, 'clunk', { gain: 1.3 }); cue(pull + 0.16, 'thud', { gain: 1 });
  add('S13', pull + 0.62, 'blackout: only eyes', (lt, d, t) => {
    ctx.fillStyle = '#071019'; ctx.fillRect(-300, -300, 1700, 2600); sky(t, { light: 0.12, y: 1100 }); redKid(600, 520, 1.15, { lit: 0.05, rim: 'red', rimA: 0.4, er: 46, lx: -0.2, ly: 0.6, dark: '#0A1722', blink: lt > 0.5 && lt < 0.62 ? 0.08 : 1 }, t); room(t, { sill: 1090, light: 0.22 });
    keeper(330, 1130, 0.95, { eyes: 'wide', lit: 0.3, lx: 0.9 * Math.sin(t * 5), ly: -0.2 }, t);
  }, { zoom: 0.09, cam: [540, 760] });
  cue(pull + 0.55, 'heartbeat', { gain: 1.3 }); cue(pull + 1.15, 'heartbeat', { gain: 1.3 });
  // 9 · the ocean shakes
  add('S14', Wd('whole', 9) - 0.1, 'waves and the lighthouse shake', (lt, d, t) => {
    sky(t, { light: 0.35, y: 1200 }); redKid(640, 380, 0.95, { lit: 0.05, rim: 'red', rimA: 0.6, er: 46, dark: '#0A1722', blink: 0.65, ly: 0.9, lx: -0.6 }, t); sea(960, t * 2.2, { light: 0.5, amp: 3.6 });
    for (let i = 0; i < 4; i++) { const k = (t * 1.3 + i / 4) % 1; ctx.strokeStyle = `rgba(190,235,240,${0.65 * (1 - k)})`; ctx.lineWidth = 12; ctx.beginPath(); ctx.ellipse(640, 1010, 200 + 780 * k, 40 + 190 * k, 0, 0, TAU); ctx.stroke(); } boat(860, 1200 + Math.sin(t * 15) * 46, 1.4, Math.sin(t * 13) * 0.5); ctx.save(); ctx.translate(250, 1480); ctx.rotate(Math.sin(t * 28) * 0.045); lighthouse(0, 0, 0.95, { on: 0, light: 0.45 }); ctx.restore();
  }, { shake: () => 15 });
  cue(Wd('whole', 9), 'rumble', { dur: 1.7, gain: 1.4 });
  add('S15', Wd('shaking', 9) - 0.1, 'inside: mug and keeper bounce', (lt, d, t) => {
    sky(t, { light: 0.3 }); room(t, { sill: 960, light: 0.45 }); lamp(880, 700, 1, 0, t); keeper(400, 780 - Math.abs(Math.sin(t * 17)) * 44, 1.2, { eyes: 'wide', mouth: 'wob', lit: 0.75, rot: Math.sin(t * 19) * 0.12, front: 1, arms: [[[-130, 240], [-270, 230], [-350, 180 + Math.sin(t * 20) * 50]], [[130, 240], [270, 230], [350, 180 - Math.sin(t * 20) * 50]]] }, t);
    ctx.save(); ctx.translate(760, 900 - Math.abs(Math.sin(t * 13)) * 170); ctx.rotate(t * 7); rr(-46, -52, 92, 104, 12); ctx.fillStyle = '#EAE6D6'; ctx.fill(); ctx.strokeStyle = '#07101A'; ctx.lineWidth = 9; ctx.stroke(); ctx.restore();
  }, { shake: () => 17 });
  // 10 · crying?
  add('S16', c(10), 'the red eyes well up', (lt, d, t) => {
    sky(t, { light: 0.4 }); redKid(540, 690, 1.75, { lit: 0.08, rim: 'red', rimA: 0.75, er: 46, dark: '#12283A', ly: 0.6, blink: 0.75 + Math.sin(t * 16) * 0.12, tears: lt > 0.45 ? 1.25 : 0 }, t); 
  }, { cam: [540, 740], zoom: 0.12 });
  add('S17', Wd('crying', 10) - 0.12, 'a tear the size of a boat', (lt, d, t) => {
    sky(t, { light: 0.75, y: 1000 }); sea(1010, t, { light: 0.8, amp: 1.8 }); redKid(540, 40, 1.35, { lit: 0.08, rim: 'red', rimA: 0.8, er: 50, dark: '#12283A', ly: 1, blink: 0.6, bottom: 720 }, t); sea(1010, t, { light: 0.8, amp: 1.8 }); const k = seg(lt, 0, 0.3), y = lerp(330, 1080, k * k); if (k < 1) { ctx.save(); ctx.translate(416, y); ctx.scale(0.55, 0.55); ctx.translate(-540, -y); glow(540, y, 420, 'rgba(120,220,250,0.7)'); ctx.beginPath(); ctx.moveTo(540, y - 330); ctx.quadraticCurveTo(790, y, 540, y + 170); ctx.quadraticCurveTo(290, y, 540, y - 330); ctx.fillStyle = '#8FDDF5'; ctx.fill(); ctx.lineWidth = 12; ctx.strokeStyle = '#0A2A3A'; ctx.stroke(); ell(490, y + 20, 26, 54, 'rgba(255,255,255,0.85)', 0.3); ctx.restore(); }
    splash(416, 1060, seg(lt, 0.3, 1.1), 2.6); boat(lerp(700, 830, eo(seg(lt, 0.3, 0.8))), 1130 - Math.sin(Math.PI * seg(lt, 0.3, 0.85)) * 420, 1.9, seg(lt, 0.3, 0.9) * 1.1);
  });
  cue(Wd('crying', 10) + 0.18, 'plop', { gain: 1.5 }); cue(Wd('crying', 10) + 0.2, 'spray', { dur: 0.8, gain: 1.2 });
  // 11 · flip it back on
  const up = Wd('flip', 11);
  add('S18', c(11), 'lever goes up', (lt, d, t) => {
    const k = 1 - eio(seg(t, up - 0.05, up + 0.1)), lit = seg(t, up + 0.08, up + 0.14); ctx.fillStyle = '#2A5560'; ctx.fillRect(-300, -300, 1700, 2600); for (let i = 0; i < 9; i++) line([[i * 145 - 30, -300], [i * 145 - 30, 2200]], '#17353F', 8);
    const [hx, hy] = lever(500, 720, 1.35, k); const p = [[1180, hy + 420], [hx + 210, hy + 190], [hx + 6, hy + 6]]; line(p, '#07101A', 176); line(p, '#FFC21F', 146); circle(hx, hy, 104, '#07101A'); circle(hx, hy, 90, '#2A6C78'); for (let i = -1; i < 2; i++) line([[hx - 66, hy + i * 42], [hx + 4, hy + i * 42]], '#1A4A54', 9); shade(0.36 * (1 - lit)); glow(900, 300, 1300, 'rgba(255,205,110,0.8)', lit);
  }, { cam: [560, 720] });
  cue(up + 0.08, 'clunk', { gain: 1.3 }); cue(up + 0.12, 'sparkle', { dur: 0.8, gain: 0.9 });
  const lite = { low: '#F0C48A', mid: '#4E9AA6', top: '#1E5570' };
  add('S19', Wd('back', 11) + 0.12, 'full light: a crying little boy', (lt, d, t) => {
    sky(t, lite); glow(540, 700, 1000, 'rgba(255,205,120,0.55)'); kid(540, 610, 1.3, { lit: 1, eyes: 'sad', mouth: 'cry', tears: 1.3, whale: 0, ly: 0.3 }, t); sea(1330, t, { warm: 1, amp: 1.2 });
  }, { flash: 1, zoom: 0.05, cam: [540, 640] });
  // 12-14
  add('S20', c(12) + 0.02, 'pajamas', (lt, d, t) => { sky(t, lite); kid(500, 60, 2.0, { lit: 1, eyes: 'open', mouth: 'wob', bottom: 1500 }, t); }, { cam: [500, 850], zoom: 0.12 });
  add('S21', c(13), 'missing tooth', (lt, d, t) => { sky(t, lite); kid(540, 560, 2.5, { lit: 1, eyes: 'open', mouth: 'grin', ly: 0.2, tears: 0, blink: lt > 0.45 && lt < 0.55 ? 0.1 : 1 }, t); }, { cam: [540, 860], zoom: 0.14 });
  cue(c(13) + 0.12, 'ding', { gain: 0.8 });
  add('S22', c(14), 'hugging a whale', (lt, d, t) => { sky(t, lite); glow(540, 700, 1000, 'rgba(255,205,120,0.45)'); kid(540, 450, 1.38, { lit: 1, eyes: 'happy', mouth: 'grin', whale: 1, arms: 'hug', rot: Math.sin(t * 6) * 0.05 }, t); sea(1500, t, { warm: 1 }); }, { cam: [540, 700], zoom: 0.05 });
  cue(Wd('whale', 14), 'squeak', { gain: 0.9 });
  add('S23', Wd('teddy', 14) - 0.1, 'whale, deadpan', (lt, d, t) => { sky(t, lite); kid(760, -40, 2.6, { lit: 1, eyes: 'happy', mouth: 'smile' }, t); whale(600, 860, 1.75, Math.sin(t * 8) * 0.05, t); const p = [[1200, 700], [900, 1120], [420, 1130]]; line(p, '#0A1622', 300); line(p, '#5FA8D8', 270); circle(400, 1130, 150, '#0A1622'); circle(400, 1130, 135, '#F0B893'); for (let i = -1; i < 2; i++) line([[290, 1130 + i * 62], [360, 1130 + i * 62]], '#D08F6C', 13); }, { cam: [420, 850], zoom: 0.13 });
  // 15 · just a kid
  add('S24', c(15), 'keeper melts', (lt, d, t) => { ctx.fillStyle = '#C98A4A'; ctx.fillRect(-300, -300, 1700, 2600); sky(t, lite); glow(540, 700, 1100, 'rgba(255,210,130,0.6)'); room(t, { sill: 1180 }); keeper(540, 760, 1.55, { eyes: 'soft', mouth: lt > 0.5 ? 'smile' : 'o', front: 1, rot: Math.sin(t * 3) * 0.04, arms: [[[-150, 260], [-210, 380], [-70, 330]], [[150, 260], [210, 380], [70, 330]]] }, t); }, { cam: [540, 740], zoom: 0.1 });
  add('S25', Wd('kid', 15) - 0.14, 'the kid waves', (lt, d, t) => { sky(t, lite); kid(600, 560, 1.2, { lit: 1, eyes: 'open', mouth: 'grin', lx: -0.6, ly: 0.7, whale: 1, arms: 'hug' }, t); sea(1290, t, { warm: 1, gx: 230 }); lighthouse(225, 1500, 0.8, { light: 1 }); keeper(330, 1010, 0.2, { eyes: 'dot', legs: false, front: 1, arms: [[[-130, 240], [-200, 380], [-150, 500]], [[130, 240], [230, 60], [230 + Math.sin(t * 14) * 70, -120]]] }, t); }, { cam: [480, 780] });
  // 16 · curls up
  add('S26', c(16), 'he lies down round the island', (lt, d, t) => {
    sky(t, { ...lite, y: 1000, stars: 1 }); const k = eio(seg(lt, 0.05, 0.75)); sea(820, t, { warm: 1, amp: 1 + 2 * (1 - k) }); ctx.save(); ctx.translate(0, (1 - k) * 420); asleep(560, 1060, 0.86, t); ctx.restore(); splash(90, 1330, seg(lt, 0.5, 1.2), 1.8); splash(1000, 1300, seg(lt, 0.45, 1.15), 1.5);
    ctx.save(); lighthouse(660, 1235, 0.72, { light: 1 }); ctx.restore(); ctx.save(); ctx.globalAlpha = k; asleepArm(560, 1110, 0.95); ctx.restore();
  }, { cam: [540, 950], zoom: 0.1 });
  cue(c(16) + 0.55, 'spray', { dur: 1.1, gain: 1.2 }); cue(c(16) + 0.5, 'thud', { gain: 0.9 });
  add('S27', Wd('and', 16) - 0.08, 'asleep, close', (lt, d, t) => { sky(t, { ...lite, stars: 1 }); kid(500, 800, 1.9, { lit: 1, eyes: 'closed', mouth: 'sleep', arms: 'none', rot: -0.3, rimA: 0.3 }, t); const r = 60 + 34 * Math.sin(t * 2.6); circle(600, 1010, r, 'rgba(190,235,250,0.55)'); circle(600 - r * 0.35, 1010 - r * 0.35, r * 0.2, '#fff'); for (let i = 0; i < 3; i++) { const k = (lt * 0.6 + i / 3) % 1; ctx.save(); ctx.globalAlpha = Math.sin(k * Math.PI); ctx.font = `900 ${80 + 70 * k}px Inter`; ctx.fillStyle = '#FFF3C4'; ctx.fillText('z', 800 + 80 * k + Math.sin(k * 6) * 20, 420 - 260 * k); ctx.restore(); } }, { cam: [500, 820], zoom: 0.08 });
  // 17-18 · never a lighthouse
  add('S28', c(17), 'the lighthouse, from below', (lt, d, t) => { sky(t, { ...lite, stars: 1 }); beam(560, 560, -0.5 + lt * 0.5, 1500, 0.25, 0.6); beam(560, 560, 2.64 + lt * 0.5, 1500, 0.25, 0.6); sea(1440, t, { warm: 1, gx: 560 }); lighthouse(560, 1560, 1.8, { light: 1 }); }, { cam: [560, 640], zoom: 0.14 });
  add('S28b', Wd('never', 17) - 0.08, 'the lamp beside his sleeping face', (lt, d, t) => { sky(t, { ...lite, stars: 1 }); kid(430, 640, 1.55, { lit: 1, eyes: 'closed', mouth: 'sleep', arms: 'none', rot: -0.22, rimA: 0.2, bottom: 1500 }, t); sea(1180, t, { warm: 1, gx: 850 }); lighthouse(850, 1430, 1.0, { light: 1 }); }, { cam: [600, 800], zoom: 0.1 });
  add('S29', c(18), 'the whole bay is a bedroom: night-light', (lt, d, t) => {
    sky(t, { stars: 1, low: '#C98F6A', mid: '#2F6A80', top: '#0E2C48', y: 1000 }); circle(230, 300, 92, '#FFF1C9'); circle(270, 280, 82, '#174458'); sea(860, t, { amp: 0.7, light: 0.8, warm: 1 }); glow(690, 900, 760, 'rgba(255,205,110,0.75)', 0.8 + 0.2 * Math.sin(t * 3)); asleep(560, 1080, 0.86, t); lighthouse(660, 1255, 0.72, { light: 1 }); asleepArm(560, 1130, 0.95); 
  }, { cam: [600, 960], zoom: -0.08 });
  cue(c(18) + 0.1, 'sparkle', { dur: 1.2, gain: 0.8 });
  // 19 · the back of the sign
  const wall = (g) => { ctx.fillStyle = '#2A5560'; ctx.fillRect(-300, -300, 1700, 2600); for (let i = 0; i < 9; i++) line([[i * 145 - 30, -300], [i * 145 - 30, 2200]], '#17353F', 8); glow(540, 700, 900, 'rgba(255,205,110,0.5)', g); };
  add('S30', c(19), 'keeper bumps the sign, it swings', (lt, d, t) => { wall(1); const a = Math.sin(lt * 9) * 0.32 * (1 - lt / d * 0.4); ctx.save(); ctx.translate(700, 180); ctx.rotate(a); line([[0, 0], [-170, 270]], '#07121A', 12); line([[0, 0], [170, 270]], '#07121A', 12); sign(60, 330, 0.62, [['NEVER', 172, '#D42A1E', -170], ['LET THE LIGHT', 92, '#1A2A33', -8], ['GO OUT', 172, '#D42A1E', 146]]); ctx.restore(); keeper(300, 960, 1.1, { eyes: lt > 0.35 ? 'dot' : 'soft', lx: 0.9, ly: -0.6, mouth: lt < 0.4 ? 'smile' : 'o', front: 1, arms: [[[-130, 240], [-200, 380], [-150, 500]], [[130, 240], [260, 200], [330, 20]]] }, t); }, { cam: [500, 700] });
  cue(c(19) + 0.1, 'squeak', { gain: 0.8 });
  const orT = L(20) - 0.05;
  add('S31', Wd('back', 19) - 0.1, 'the sign turns over', (lt, d, t) => { wall(1); const f = eio(seg(lt, 0.05, 0.4)), a = f * Math.PI, q = (at) => (t < at ? 0 : eob(seg(t, at, at + 0.16))); if (f < 0.5) sign(540, 740, 1.16, [['NEVER', 172, '#D42A1E', -170], ['LET THE LIGHT', 92, '#1A2A33', -8], ['GO OUT', 172, '#D42A1E', 146]], { sx: Math.cos(a) }); else sign(540, 740, 1.16, [['IF HE CRIES', 112, '#FFE9C0', -130, q(orT + 0.1)], ['MOM', 210, '#FF5A4A', 30, q(Wd('mom', 20))], ['COMES', 130, '#FFE9C0', 190, q(Wd('mom', 20))]], { sx: -Math.cos(a), back: 1 });
    if (f >= 1) for (const [x, sd] of [[70, -1], [1010, 1]]) { line([[x + sd * 260, 1500], [x + sd * 40, 1020]], '#07101A', 170); line([[x + sd * 260, 1500], [x + sd * 40, 1020]], '#FFC21F', 142); circle(x + sd * 10, 950, 88, '#07101A'); circle(x + sd * 10, 950, 74, '#2A6C78'); } }, { cam: [540, 740], zoom: 0.1 });
  cue(Wd('back', 19) + 0.1, 'clunk', { gain: 0.8 }); cue(orT, 'stamp', { gain: 0.6 }); cue(Wd('mom', 20), 'stamp', { gain: 0.6 });
  // 20 · mom
  const mm = Wd('comes', 20) + 0.1;
  add('S32', mm, 'red eyes open behind the keeper', (lt, d, t) => { sky(t, { light: 0.5 }); mom(560, 420, 1.2, { open: eo(seg(lt, 0.12, 0.3)), lx: -0.4 }, t); room(t, { sill: 1090, light: 0.8 }); keeper(480, 1010, 1.05, { eyes: 'wide', mouth: lt > 0.25 ? 'wob' : 'o', lx: 0.9, ly: -0.9, sweat: 1, front: 1, arms: [[[-150, 260], [-250, 210], [-170, 90]], [[150, 260], [250, 210], [170, 90]]] }, t); }, { cam: [540, 700], zoom: 0.08 });
  add('S33', Le(20) + 0.42, 'MOM over the whole bay', (lt, d, t) => {
    sky(t, { light: 0.8, low: '#B0584A', mid: '#3A3F55', top: '#0D2036', y: 1100 }); glow(540, 420, 900, 'rgba(255,60,40,0.35)'); mom(540, lerp(470, 430, eo(lt / d)), 1.18, { open: 1 - 0.25 * eio(seg(lt, 0.45, 0.7)), mouth: 1, lx: 0 }, t); for (let i = 0; i < 6; i++) ell(((i * 260 + t * 40) % 1500) - 200, 900 + (i % 2) * 60, 270, 52, 'rgba(60,70,90,0.5)');
    sea(1060, t, { light: 0.7, amp: 1.6 }); asleep(560, 1235, 0.5, t); lighthouse(620, 1337, 0.42, { light: 1 }); asleepArm(560, 1267, 0.55); beam(620, 1103, -1.95 + lt * 0.12, 700, 0.15, 0.3);
  }, { cam: [540, 700], zoom: 0.1, shake: (lt) => (lt < 0.5 ? 13 * (1 - lt / 0.5) : 0) });
  cue(mm + 0.12, 'thud', { gain: 1 }); cue(Le(20) + 0.42, 'slam', { gain: 1.2 }); cue(Le(20) + 0.44, 'roar', { dur: 1.1, gain: 0.8 });
  return { shots: S, cues: CUES };
}
