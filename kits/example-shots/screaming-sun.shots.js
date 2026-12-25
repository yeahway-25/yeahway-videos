import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line, fillAll } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './world.js';
const CITY = ['#6A5BD0', '#8877E0', '#4A3AA8'];
const { P, word, pill, sun, waves, person, at, poly } = K;
export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o }), cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  // 1 frame 0
  add({ id: 'S01', at: 0, cam: [540, 620], zoom: 0.12, punch: 0, shake: () => 7, note: 'sun screams at her', draw(lt, d, t) {
    K.DAY();
    for (let i = 0; i < 18; i++) { const a = i / 18 * TAU + t * 0.15; poly([[540, 480], [540 + Math.cos(a) * 1900, 480 + Math.sin(a) * 1900], [540 + Math.cos(a + 0.17) * 1900, 480 + Math.sin(a + 0.17) * 1900]], 'rgba(255,255,255,0.17)'); }
    K.skyline(1330, t, { wob: 1, h: 0.8, col: CITY }); K.ground(1320, '#8A5BB5', '#6B4196');
    sun(540, 440, 400, { m: 0.94 + 0.06 * Math.sin(t * 30), t, eyes: 'rage', look: [0, 6] });
    waves(540, 640, Math.PI / 2, t, { r0: 330, r1: 1000, spread: 0.62, a: 0.95, w: 36, n: 5 });
    person({ x: 560, y: 1070, s: 1.08, lean: 0.12, t, wind: [0.8, 0.42], eyes: 'squeeze', mouth: 'yell', brow: 1, hL: [-128, 14], hR: [130, 14], bendL: 1, bendR: -1 });
    const cx = 235 - lt * 110, cy = 1120 + lt * 30;
    ctx.beginPath(); ctx.moveTo(cx - 30, cy - 50); ctx.bezierCurveTo(cx - 90, cy - 130, cx - 150, cy - 20, cx - 230, cy - 70); ctx.bezierCurveTo(cx - 180, cy + 30, cx - 120, cy + 10, cx - 60, cy + 30); ctx.fillStyle = '#5E3218'; ctx.fill();
    for (let i = 0; i < 6; i++) { const k = (t * 1.6 + i / 6) % 1; circle(cx - 100 - k * 160, cy - 90 + rnd(i) * 170 + k * 40, 9 + rnd(i + 2) * 10, '#5E3218'); }
    K.cup(cx, cy, 1.15, -1.1 - lt);
  } });

  const HAIR = { x: 540, y: 900, s: 1.25 };
  // 2 'right now': same street in dead silence; tiny muted sun
  add({ id: 'S02', at: cut(1), cam: [560, 900], zoom: 0.16, note: 'silent street, calm sip, sun muted', draw(lt, d, t) {
    K.grad(-100, 1400, [[0, '#4FB8F0'], [1, '#CDEFFB']]); for (const [x, y, s] of [[200, 620, 1], [900, 560, 1.2], [620, 720, 0.8]]) { ell(x + lt * 14, y, 110 * s, 34 * s, '#FFFFFF'); ell(x + 20 + lt * 14, y - 26 * s, 60 * s, 36 * s, '#FFFFFF'); }
    K.skyline(1330, t, { h: 0.55, col: CITY }); K.ground(1320, '#8A5BB5', '#6B4196');
    sun(790, 330, 150, { m: 0.9 + 0.1 * Math.sin(t * 30), t, look: [-6, 6] }); waves(720, 400, 2.2, t, { r0: 110, r1: 330, n: 4, spread: 0.45, w: 14, a: 0.55 });
    const sip = eio(seg(lt, 0.15, 0.5)); 
    person({ x: 480, y: 930, s: 1.18, t, eyes: 'calm', mouth: 'smile', tilt: -0.05 * sip, hR: [lerp(170, 66, sip), lerp(300, 118, sip)], hL: [-140, 420], held: () => K.cup(lerp(160, 52, sip), lerp(250, 74, sip), 0.85, -0.2 * sip) });
    pill('MUTED', 790, 560, 54, '#1C1430', '#FFFFFF', eob(seg(lt, 0.1, 0.35)), -0.05);
  } });
  // 3 space: scream dies in the gap
  const A = (x, y, sz, r, col = '#FFFFFF') => word('A', x, y, sz, col, r);
  add({ id: 'S03', at: cut(2), cam: [540, 760], zoom: 0.1, note: 'sun screams at Earth across space', draw(lt, d, t) {
    K.SPACE(); K.stars(60, t, 1900); sun(250, 420, 235, { m: 0.95, t, look: [12, 10] });
    for (let i = 0; i < 7; i++) { const k = (lt * 0.9 + i / 7) % 1, q = eo(k), x = lerp(360, 640, q), y = lerp(560, 780, q); ctx.globalAlpha = 1 - seg(k, 0.7, 1); A(x + Math.sin(i) * 26, y + seg(k, 0.6, 1) ** 2 * 260, 90, seg(k, 0.6, 1) * 2 * (i % 2 ? 1 : -1), '#FFD43B'); } ctx.globalAlpha = 1;
    K.earth(800, 1080, 165, { t, eyes: 'n', mouth: 'smile' });
  } });
  add({ id: 'S04', at: Wd('there', 3) - 0.1, cam: [540, 700], zoom: -0.08, note: 'letters drop dead where the air ends', draw(lt, d, t) {
    K.VOID(); K.stars(70, t, 1900);
    for (let i = 0; i < 9; i++) { const st = i * 0.16 - 0.5, k = lt - st; if (k < 0) continue; const x = Math.min(330 + rnd(i) * 40, -100 + k * 1300), hit = k > 0.36, f = Math.max(0, k - 0.36); A(x - f * 90, 560 + (rnd(i + 3) - 0.5) * 340 + 1500 * f * f, 130, hit ? -f * 4 : Math.sin(t * 40 + i) * 0.1, '#FFD43B'); }
    ctx.save(); ctx.setLineDash([26, 26]); line([[430, 200], [430, 1230]], '#8FA3FF', 10); ctx.restore();
    word('NO', 740, 540, 170, '#8FA3FF', 0, eob(seg(lt, 0.12, 0.36))); word('AIR', 740, 710, 170, '#8FA3FF', 0, eob(seg(lt, 0.2, 0.44)));
    K.earth(740, 1010, 120, { t, eyes: 'n', mouth: 'o' });
  } });
  // 5 pump air into space
  add({ id: 'S05', at: cut(4), cam: [540, 800], zoom: 0.08, note: 'giant pump fills space with air', draw(lt, d, t) {
    const go = seg(lt, Wd('add', 4) - cut(4), d); K.SPACE(); K.stars(50, t, 1900);
    const lvl = lerp(1750, -200, eio(go)); ctx.beginPath(); ctx.moveTo(-200, 2300); for (let x = -200; x <= 1300; x += 40) ctx.lineTo(x, lvl + Math.sin(x * 0.012 + t * 6) * 34); ctx.lineTo(1300, 2300); ctx.closePath(); ctx.fillStyle = 'rgba(120,205,255,0.55)'; ctx.fill();
    for (let i = 0; i < 18; i++) { const k = (t * 0.8 + rnd(i)) % 1; circle(rnd(i + 2) * 1080, lerp(1900, lvl, k), 8 + rnd(i + 4) * 16, 'rgba(255,255,255,0.45)'); }
    K.earth(215, 420, 130, { t, eyes: 'wide', mouth: 'o' });
    const p = Math.abs(Math.sin(lt * 7.5));
    for (let i = 0; i < 8; i++) { const q = (lt * 2.2 + i / 8) % 1; circle(250 - q * 150 + rnd(i) * 60, 1000 - q * 260 + rnd(i + 3) * 80, 20 + q * 50, `rgba(170,225,255,${0.7 * (1 - q)})`); }
    // bike pump
    line([[620, 1180], [470, 1260], [330, 1130], [250, 1000]], '#1C1430', 30); rr(560, 820, 190, 420, 26); ctx.fillStyle = '#E8425A'; ctx.fill(); rr(690, 820, 60, 420, [0, 26, 26, 0]); ctx.fillStyle = '#B82843'; ctx.fill(); rr(480, 1220, 350, 60, 20); ctx.fillStyle = '#1C1430'; ctx.fill(); word('AIR', 652, 1030, 92, '#FFFFFF', 0, 1, null);
    const hy = 560 + p * 180; line([[655, hy], [655, 830]], '#C9CEE6', 34); rr(490, hy - 34, 330, 66, 30); ctx.fillStyle = '#1C1430'; ctx.fill();
    person({ x: 655, y: hy - 330, s: 0.92, t, noLegs: true, eyes: 'happy', mouth: 'grin', hL: [-150, 350], hR: [150, 350], wind: [0, 0] });
  } });
  // 6 oh no
  add({ id: 'S06', at: Le(4) + 0.14, cam: [540, 820], zoom: 0.24, note: 'the first wave arrives', shake: (lt) => (lt > 0.42 ? 9 : 0), draw(lt, d, t) {
    const hit = eo(seg(lt, 0.36, 0.52)); K.DAY(); K.skyline(1330, t, { h: 0.7, col: CITY, wob: hit }); K.ground(1320, '#8A5BB5', '#6B4196');
    if (hit) waves(540, -200, Math.PI / 2, t, { r0: 200, r1: 1900, spread: 0.6, a: 0.75, w: 34, n: 7 });
    person({ x: 540, y: 860, s: 1.55, t, noLegs: false, eyes: hit ? 'squeeze' : 'wide', mouth: hit ? 'yell' : 'wobble', brow: hit ? 0 : 1, wind: [0, -0.9 * hit * 0 + 0.0], look: [0, hit ? 0 : -14], hL: hit ? [-128, 14] : [-150, 420], hR: hit ? [130, 14] : [150, 420], bendL: hit ? 1 : -1, bendR: hit ? -1 : 1, hair: 'long' });
  } });
  // 7 meter
  add({ id: 'S07', at: cut(6), cam: [540, 760], zoom: 0.1, note: 'needle slams to 100 dB, glass breaks', shake: () => 6, draw(lt, d, t) {
    K.grad(0, 1700, [[0, '#E8425A'], [1, '#FF8A3D']]); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + t * 0.3; poly([[540, 860], [540 + Math.cos(a) * 1800, 860 + Math.sin(a) * 1800], [540 + Math.cos(a + 0.2) * 1800, 860 + Math.sin(a + 0.2) * 1800]], 'rgba(255,255,255,0.12)'); }
    circle(540, 850, 440, '#1C1430'); circle(540, 850, 400, '#FFF6E0');
    for (let i = 0; i <= 10; i++) { const a = Math.PI + i / 10 * Math.PI; line([[540 + Math.cos(a) * 340, 900 + Math.sin(a) * 340], [540 + Math.cos(a) * 385, 900 + Math.sin(a) * 385]], i > 7 ? '#D62839' : '#1C1430', 16); }
    ctx.beginPath(); ctx.arc(540, 900, 300, Math.PI * 1.78, TAU); ctx.strokeStyle = '#E8425A'; ctx.lineWidth = 46; ctx.lineCap = 'butt'; ctx.stroke(); ctx.beginPath(); ctx.arc(540, 900, 300, Math.PI, Math.PI * 1.45); ctx.strokeStyle = '#46C06B'; ctx.stroke(); ctx.beginPath(); ctx.arc(540, 900, 300, Math.PI * 1.47, Math.PI * 1.76); ctx.strokeStyle = '#FFC93C'; ctx.stroke();
    const n = eob(seg(lt, 0.05, 0.4)), a = Math.PI * (1.02 + 0.93 * n) + Math.sin(t * 60) * 0.03; line([[540, 900], [540 + Math.cos(a) * 320, 900 + Math.sin(a) * 320]], '#D62839', 24); circle(540, 900, 42, '#1C1430');
    word(Math.round(100 * clamp(n)) + ' dB', 540, 1075, 150, '#FFD43B', 0, 1 + 0.03 * Math.sin(t * 40));
    if (lt > 0.42) { ctx.globalAlpha = 0.8; for (const [x, y] of [[760, 480], [900, 700], [980, 880], [600, 420]]) line([[730, 640], [(730 + x) / 2 + 20, (640 + y) / 2 - 22], [x, y]], '#1C1430', 8); ctx.globalAlpha = 1; }
  } });
  // 8 jackhammer in the living room
  add({ id: 'S08', at: cut(7), cam: [560, 860], zoom: 0.12, note: 'worker jackhammers beside the sofa', shake: () => 8, draw(lt, d, t) {
    fillAll('#3FB6A8'); for (let i = 0; i < 9; i++) { ctx.fillStyle = 'rgba(255,255,255,0.09)'; ctx.fillRect(-60 + i * 140, -300, 60, 1500); }
    rr(90, 250, 380, 430, 20); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.save(); rr(112, 272, 336, 386, 8); ctx.fillStyle = '#FFC24D'; ctx.fill(); ctx.clip(); sun(280, 480, 150, { m: 0.95, t, look: [10, 6] }); ctx.restore(); line([[280, 660], [280, 670]], '#FFF', 8);
    ctx.fillStyle = '#B06A3C'; ctx.fillRect(-300, 1180, 1700, 1200); ctx.fillStyle = '#8E5029'; ctx.fillRect(-300, 1180, 1700, 24);
    const j = Math.sin(t * 90) * 9;
    rr(-60, 830, 560, 330, 60); ctx.fillStyle = '#F2A33A'; ctx.fill(); 
    person({ x: 250, y: 820 + j * 0.8, s: 0.95, t, noLegs: true, eyes: 'flat', mouth: 'wobble', hL: [-128, 14], hR: [130, 14], bendL: 1, bendR: -1 });
    rr(-90, 1090, 620, 190, 50); ctx.fillStyle = '#E08A1E'; ctx.fill(); rr(470, 960, 100, 330, 46); ctx.fillStyle = '#C97412'; ctx.fill();
    // worker + jackhammer
    const hat = () => { ctx.beginPath(); ctx.arc(0, -44, 124, Math.PI, 0); ctx.closePath(); ctx.fillStyle = '#FFD43B'; ctx.fill(); rr(-150, -58, 300, 32, 16); ctx.fillStyle = '#E8B51E'; ctx.fill(); };
    person({ x: 800, y: 640 + j, s: 1.05, t, hair: 'none', hc: '#3B2A20', hd: '#3B2A20', skin: '#F0B995', skinD: '#D9976F', top: '#FF7A2E', topD: '#DB5A14', legs: '#3A3F5C', stache: true, eyes: 'happy', mouth: 'none', hood: false, hL: [-150, 330], hR: [100, 330], bendL: 1, bendR: -1, hat, front: () => { ctx.fillStyle = '#FFE14A'; ctx.fillRect(-124, 300, 246, 26); ctx.fillRect(-70, 160, 24, 280); ctx.fillRect(46, 160, 24, 280); } });
    at(770, 1000 + j * 1.6, 1, () => { rr(-120, -34, 240, 40, 18); ctx.fillStyle = '#1C1430'; ctx.fill(); rr(-46, -10, 92, 210, 20); ctx.fillStyle = '#E8425A'; ctx.fill(); rr(8, -10, 38, 210, [0, 20, 20, 0]); ctx.fillStyle = '#B82843'; ctx.fill(); poly([[-16, 200], [16, 200], [6, 320], [-6, 320]], '#C9CEE6'); });
    for (let i = 0; i < 12; i++) { const k = (t * 2.6 + rnd(i)) % 1, a = -Math.PI * (0.1 + 0.8 * rnd(i + 5)); at(770 + Math.cos(a) * 330 * k, 1310 + Math.sin(a) * 330 * k + 260 * k * k, 1, () => { ctx.fillStyle = i % 2 ? '#8E5029' : '#D98B52'; ctx.fillRect(-14, -9, 28, 18); }, k * 9 + i); }
    word('RATATATA!', 755, 330, 74, '#FFFFFF', -0.09, 1 + 0.05 * Math.sin(t * 50));
  } });
  // 9 sunrise: rooster is out-screamed
  const rooster = (x, y, s, naked, t) => at(x, y, s, () => { for (const q of [-20, 26]) line([[q, 100], [q, 180]], '#E08A1E', 14); if (!naked) for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-70, 40); ctx.quadraticCurveTo(-210 + i * 20, -60 - i * 40, -190 + i * 46, 80 - i * 60); ctx.quadraticCurveTo(-130, 20, -60, 80); ctx.fillStyle = ['#1D74BA', '#14B8A6', '#7B3FE4', '#E8425A'][i]; ctx.fill(); }
    const c = naked ? '#F5B8A0' : '#FFFFFF', c2 = naked ? '#E0937A' : '#D9DDF0'; ell(0, 40, 105, 84, c); ell(16, 64, 60, 44, c2); line([[60, 10], [84, -90]], c, 70); circle(90, -110, 52, c); for (const [a, b] of [[60, -168], [92, -182], [124, -166]]) circle(a, b, 22, '#E8425A'); circle(106, -118, 17, '#FFF'); circle(naked ? 108 : 112, -118, 6, '#1C1430'); poly([[134, -120], [190, -100], [134, -88]], '#FFB52E'); ell(126, -66, 13, 24, '#E8425A'); if (naked) { ell(-14, 10, 9, 5, '#E0937A'); ell(20, -4, 9, 5, '#E0937A'); ell(-40, 40, 9, 5, '#E0937A'); } });
  add({ id: 'S09', at: cut(8), cam: [540, 800], zoom: 0.08, note: 'sunrise blows the feathers off a rooster', shake: (lt) => 5, draw(lt, d, t) {
    K.grad(-100, 1300, [[0, '#7A4FD0'], [0.5, '#FF7E5A'], [1, '#FFD36E']]); const up = eob(seg(lt, 0, 0.35)); sun(560, lerp(1300, 640, up), 330, { m: 0.95, t, look: [0, 4] });
    waves(560, 760, Math.PI / 2, t, { r0: 160, r1: 900, a: 0.6, w: 24 });
    ctx.beginPath(); ctx.moveTo(-300, 1230); ctx.quadraticCurveTo(500, 1060, 1400, 1240); ctx.lineTo(1400, 2400); ctx.lineTo(-300, 2400); ctx.fillStyle = '#46A85E'; ctx.fill(); ctx.beginPath(); ctx.moveTo(-300, 1420); ctx.quadraticCurveTo(300, 1290, 1400, 1460); ctx.lineTo(1400, 2400); ctx.lineTo(-300, 2400); ctx.fillStyle = '#358C4D'; ctx.fill();
    for (let i = 0; i < 8; i++) { rr(i * 160 - 80, 1240, 40, 330, 10); ctx.fillStyle = '#FFF1D6'; ctx.fill(); } rr(-200, 1290, 1500, 34, 8); ctx.fill();
    const nk = lt > 0.42; rooster(230, 1080, 1.15, nk, t); if (nk) for (let i = 0; i < 16; i++) { const k = lt - 0.42, a = rnd(i) * TAU; ell(230 - k * 500 * rnd(i + 1) + Math.cos(a) * 170 * eo(clamp(k * 3)), 1060 + Math.sin(a) * 170 * eo(clamp(k * 3)) + k * 60, 26, 9, i % 3 ? '#FFFFFF' : '#14B8A6', a + k * 6); }
  } });
  // 10 school
  add({ id: 'S10', at: cut(9), cam: [540, 760], zoom: 0.12, note: 'class in ear muffs, all signing', draw(lt, d, t) {
    fillAll('#FFE3A8'); rr(60, 250, 960, 560, 20); ctx.fillStyle = '#8E5029'; ctx.fill(); rr(88, 278, 904, 504, 8); ctx.fillStyle = '#1F6B57'; ctx.fill(); ctx.fillStyle = '#C98A62'; 
    const v = Math.sin(lt * 11), signs = ['#', '1+1', '?']; word('1 + 1 = ?', 300, 380, 84, '#EAF7EE', -0.03, 1, null);
    person({ x: 640, y: 560, s: 0.95, t, hair: 'bun', hc: '#C8452E', hd: '#97301D', hl: '#EA6A50', skin: '#F0B995', skinD: '#D9976F', top: '#7B3FE4', topD: '#5A28B8', glasses: true, muffs: '#FFD43B', eyes: 'n', mouth: 'smile', brow: 1, hood: false, hL: [-190 + v * 30, 60 + Math.cos(lt * 11) * 50], hR: [190 + v * 30, 60 - Math.cos(lt * 11) * 50], bendL: 1, bendR: -1, noLegs: true, held: () => { for (const [q, n] of [[-1, 2], [1, 1]]) { const hx = q * 190 + v * 30, hy = 60 - q * Math.cos(lt * 11) * 50; for (let f = 0; f < n; f++) line([[hx + (f - n / 2 + 0.5) * 26, hy - 14], [hx + (f - n / 2 + 0.5) * 44, hy - 74]], '#F0B995', 20); } } });
    ctx.fillStyle = '#C97B3F'; ctx.fillRect(-300, 1000, 1700, 1400);
    const kid = (x, sk, sd, h, c, m, ph, hc) => { person({ x, y: 1130 - Math.max(0, Math.sin(lt * 8 + ph)) * 24, s: 0.82, t, hair: h, hc, hd: hc, hl: hc, skin: sk, skinD: sd, top: c, topD: 'rgba(0,0,0,0.25)', muffs: m, noLegs: true, hood: false, eyes: 'happy', mouth: 'grin', hL: [-150, 330], hR: [170 + Math.sin(lt * 10 + ph) * 20, -40], bendR: -1, held: () => { const hx = 170 + Math.sin(lt * 10 + ph) * 20; for (const f of [-1, 1]) line([[hx + f * 12, -54], [hx + f * 22, -108]], sk, 20); } }); };
    kid(190, '#8D5A3B', '#74462B', 'curly', '#E8425A', '#4FD1E8', 0, '#2A1A14'); kid(860, '#F6CBA8', '#DDA57E', 'short', '#2F9BE8', '#FF7A2E', 2, '#D9A02E');
    for (const x of [190, 860]) { ctx.fillStyle = '#A8622E'; ctx.fillRect(x - 205, 1400, 410, 900); rr(x - 230, 1370, 460, 60, 14); ctx.fillStyle = '#F0B26B'; ctx.fill(); }
  } });
  // 11-12 birds
  add({ id: 'S11', at: cut(10), cam: [560, 800], zoom: 0.1, note: 'bird sings, nothing gets through', draw(lt, d, t) {
    K.DAY(); sun(880, 250, 210, { m: 0.95, t, look: [-8, 8] }); waves(820, 380, 2.2, t, { r0: 150, r1: 1300, a: 0.6, w: 26, spread: 0.6 });
    for (const [x, y, r] of [[60, 1080, 240], [-60, 860, 220], [180, 1230, 170]]) circle(x, y, r, '#2F9A57'); for (const [x, y, r] of [[20, 1040, 150], [130, 1190, 100]]) circle(x, y, r, '#46C06B'); line([[-100, 1130], [900, 1080]], '#7A4522', 46);
    K.bird(500, 880, 1.9, { t, sing: Math.abs(Math.sin(lt * 14)) });
    for (let i = 0; i < 4; i++) { const k = (lt * 1.1 + i / 4) % 1; ctx.globalAlpha = 1 - k; K.note(760 + k * 90, 760 + k * k * 260 - k * 70, 1.5 - k * 0.7, '#7B3FE4'); } ctx.globalAlpha = 1;
  } });
  add({ id: 'S12', at: Wd('knows', 10) - 0.08, cam: [520, 780], zoom: 0.14, note: 'cat and bird, nobody hears', draw(lt, d, t) {
    K.DAY(); waves(1100, 0, 2.35, t, { r0: 200, r1: 1700, a: 0.6, w: 30, spread: 0.5 }); line([[-100, 1230], [1200, 1230]], '#7A4522', 50);
    K.bird(300, 1000, 1.9, { t, sing: Math.abs(Math.sin(lt * 14)), shrug: 0.6 });
    at(790, 960, 1.5, () => { ell(0, 90, 100, 100, '#5B5470'); ctx.beginPath(); ctx.moveTo(90, 150); ctx.bezierCurveTo(200, 160, 190, 20, 150 + Math.sin(t * 6) * 20, 10); ctx.strokeStyle = '#5B5470'; ctx.lineWidth = 30; ctx.lineCap = 'round'; ctx.stroke(); poly([[-84, -60], [-80, -150], [-20, -104]], '#5B5470'); poly([[84, -60], [80, -150], [20, -104]], '#5B5470'); ell(0, -44, 96, 80, '#6F6788'); for (const q of [-1, 1]) { ell(q * 38, -50, 22, 24, '#FFE14A'); ell(q * 38 - 8, -48, 7, 18, '#1C1430'); line([[q * 50, -14], [q * 120, -24]], '#FFFFFF', 5); line([[q * 50, -4], [q * 118, 4]], '#FFFFFF', 5); } poly([[-10, -22], [10, -22], [0, -8]], '#F29AA7'); rr(-128, -66, 50, 74, 22); ctx.fillStyle = '#E8425A'; ctx.fill(); rr(78, -66, 50, 74, 22); ctx.fill(); ctx.beginPath(); ctx.arc(0, -44, 110, Math.PI * 1.08, -0.08 * Math.PI); ctx.strokeStyle = '#1C1430'; ctx.lineWidth = 14; ctx.stroke(); });
    word('?', 790, 590, 170, '#FFFFFF', 0.1 * Math.sin(t * 8), eob(seg(lt, 0.1, 0.35)));
  } });
  // 13 sunset
  add({ id: 'S13', at: cut(11), cam: [540, 900], zoom: 0.12, note: 'the sun sinks, still yelling', shake: (lt) => 5 * (1 - seg(lt, 0.4, 1.4)), draw(lt, d, t) {
    const k = eio(seg(lt, 0.1, 1.45)); K.grad(-100, 1300, [[0, `rgb(${lerp(255, 30, k)},${lerp(140, 18, k)},${lerp(70, 90, k)})`], [0.6, `rgb(${lerp(255, 130, k)},${lerp(110, 50, k)},${lerp(90, 160, k)})`], [1, `rgb(${lerp(255, 255, k)},${lerp(210, 110, k)},${lerp(110, 110, k)})`]]);
    ctx.globalAlpha = k; K.stars(40, t, 800); ctx.globalAlpha = 1;
    sun(540, lerp(640, 1760, k), 340, { m: 0.95, t, eyes: 'rage', look: [0, lerp(0, -14, k)] }); if (k < 0.8) waves(540, lerp(700, 1500, k), -Math.PI / 2, t, { r0: 330, r1: 900, a: 0.45 * (1 - k), w: 22 });
    ctx.fillStyle = '#2B2E83'; ctx.fillRect(-300, 1190, 1700, 1400); for (let i = 0; i < 12; i++) { ctx.globalAlpha = 0.5; const y = 1220 + i * 44; rr(540 - 260 + Math.sin(t * 3 + i) * 40 + i * 8, y, 520 - i * 24, 12, 6); ctx.fillStyle = '#FF9A6A'; ctx.fill(); } ctx.globalAlpha = 1;
    // bubbles where it went under
    if (k > 0.75) for (let i = 0; i < 8; i++) { const q = (t * 1.5 + rnd(i)) % 1; circle(420 + rnd(i + 3) * 240, 1240 - q * 60, 10 * (1 - q) + 6, 'rgba(255,255,255,0.6)'); }
  } });
  // 14 finally
  add({ id: 'S14', at: L(12) - 0.42, cam: [540, 860], zoom: 0.1, punch: 0, note: 'silence, stars, relief', draw(lt, d, t) {
    K.NIGHT(); K.stars(90, t); K.moon(820, 330, 110); K.skyline(1330, 0, { h: 0.6, col: ['#3A2A8C', '#4A389E', '#241868'], win: '#FFD36E' }); K.ground(1320, '#2C1F66', '#3F2F85');
    const r = eio(seg(lt, 0.25, 0.75)), b = Math.sin(lt * 2.4) * 6; person({ x: 500, y: 900 + r * 14 + b, s: 1.35, t, eyes: r > 0.5 ? 'calm' : 'wide', mouth: r > 0.5 ? 'smile' : 'o', look: [0, -6 * (1 - r)], hL: [lerp(-128, -150, r), lerp(14, 420, r)], hR: [lerp(130, 150, r), lerp(14, 420, r)], bendL: 1, bendR: -1, tilt: 0.06 * r });
  } });
  const lights = (y, t) => { ctx.beginPath(); ctx.moveTo(-60, y); ctx.quadraticCurveTo(540, y + 200, 1140, y); ctx.strokeStyle = '#1C1430'; ctx.lineWidth = 7; ctx.stroke(); for (let i = 0; i < 9; i++) { const u = (i + 0.5) / 9, x = lerp(-60, 1140, u), yy = y + 400 * u * (1 - u); const c = ['#FFD43B', '#FF7A9A', '#4FD1E8', '#8BE36B'][i % 4]; ctx.globalAlpha = 0.25; circle(x, yy + 30, 46, c); ctx.globalAlpha = 1; circle(x, yy + 30, 20, c); } };
  // 15 everybody lives at night
  add({ id: 'S15', at: cut(13), cam: [540, 860], zoom: 0.12, note: 'street party', draw(lt, d, t) {
    K.NIGHT(); K.stars(70, t); K.moon(200, 280, 90); K.skyline(1180, 0, { h: 0.55, col: ['#3A2A8C', '#4A389E', '#241868'], win: '#FFD36E', seed: 5 }); lights(360, t); lights(520, t); K.ground(1180, '#3B2A80', '#5240A0');
    const dn = (x, y, s, ph, o) => person({ x, y: y - Math.abs(Math.sin(lt * 7.5 + ph)) * 46, s, t, lean: Math.sin(lt * 7.5 + ph) * 0.1, eyes: 'happy', mouth: 'grin', hL: [-190, -40 + Math.sin(lt * 7.5 + ph) * 90], hR: [190, -40 - Math.sin(lt * 7.5 + ph) * 90], bendL: 1, bendR: -1, ...o });
    dn(860, 800, 0.72, 1.4, { hair: 'curly', hc: '#2A1A14', hd: '#1A0F0B', skin: '#8D5A3B', skinD: '#74462B', top: '#FFD43B', topD: '#E0AE16', legs: '#E8425A', hood: false });
    dn(210, 810, 0.72, 2.6, { hair: 'bun', hc: '#C8452E', hd: '#97301D', hl: '#EA6A50', skin: '#F0B995', skinD: '#D9976F', top: '#FF7AB8', topD: '#DB4F94', legs: '#4FD1E8', glasses: true, hood: false });
    dn(540, 900, 1.0, 0, {});
  } });
  // 16 barbecue
  add({ id: 'S16', at: cut(14), cam: [540, 860], zoom: 0.12, note: 'dad grills in a robe, midnight', draw(lt, d, t) {
    K.NIGHT(); K.stars(60, t); K.moon(850, 300, 100); ctx.fillStyle = '#27523F'; ctx.fillRect(-300, 1150, 1700, 1400); for (let i = 0; i < 9; i++) { rr(i * 140 - 60, 900, 116, 300, [30, 30, 0, 0]); ctx.fillStyle = i % 2 ? '#5A46A8' : '#6652B8'; ctx.fill(); }
    person({ x: 330, y: 660, s: 1.1, t, hair: 'bald', hc: '#8A8FA8', hd: '#6B7088', skin: '#F0B995', skinD: '#D9976F', top: '#E8425A', topD: '#B82843', legs: '#F0B995', stache: true, eyes: 'happy', mouth: 'none', brow: 1, hood: false, hL: [-140, 380], hR: [250, 250 - Math.abs(Math.sin(lt * 6)) * 60], bendR: -1, front: () => { ctx.beginPath(); ctx.moveTo(-60, 150); ctx.lineTo(10, 330); ctx.lineTo(70, 150); ctx.fillStyle = '#F0B995'; ctx.fill(); line([[-64, 150], [12, 330], [74, 150]], '#FFFFFF', 18); rr(-122, 330, 244, 34, 8); ctx.fillStyle = '#FFFFFF'; ctx.fill(); }, held: () => { const hy = 250 - Math.abs(Math.sin(lt * 6)) * 60; line([[250, hy], [400, hy + 30]], '#C9CEE6', 14); rr(390, hy + 12, 90, 22, 8); ctx.fillStyle = '#C9CEE6'; ctx.fill(); } });
    const f = Math.abs(Math.sin(lt * 6)); at(800, 820 - f * 190, 1.5, () => { ell(0, 8, 60, 20, '#6B3418'); ell(0, 0, 60, 18, '#8E4A24'); }, f * Math.PI * 2);
    ctx.globalAlpha = 0.35; for (let i = 0; i < 6; i++) { const k = (t * 0.6 + i / 6) % 1; circle(800 + Math.sin(k * 6 + i) * 50, 900 - k * 480, 30 + k * 70, '#FFFFFF'); } ctx.globalAlpha = 1;
    for (let i = 0; i < 7; i++) { const x = 650 + i * 48, h = 90 + 60 * Math.sin(t * 13 + i * 2); poly([[x - 26, 1000], [x + 4, 1000 - h], [x + 30, 1000]], i % 2 ? '#FF8A1F' : '#FFD43B'); }
    line([[690, 1100], [640, 1330]], '#1C1430', 22); line([[910, 1100], [960, 1330]], '#1C1430', 22); ctx.beginPath(); ctx.arc(800, 985, 200, 0, Math.PI); ctx.closePath(); ctx.fillStyle = '#D62839'; ctx.fill(); rr(590, 966, 420, 30, 12); ctx.fillStyle = '#1C1430'; ctx.fill(); for (const x of [690, 900]) { ell(x, 958, 56, 18, '#8E4A24'); }
    pill('12:00 AM', 380, 270, 92, '#1C1430', '#8BE36B', eob(seg(lt, 0.3, 0.55)));
  } });
  // 17 creepy part
  add({ id: 'S17', at: cut(15), cam: [540, 640], zoom: 0.4, note: 'push into the sun in the dark of space', draw(lt, d, t) { K.VOID(); K.stars(70, t, 1900); sun(540, 700, 360, { m: 0.55 + 0.1 * Math.sin(t * 24), t, eyes: 'wide', look: [0, 4] }); } });
  // 18 the sun dies
  add({ id: 'S18', at: cut(16), cam: [540, 700], zoom: -0.12, note: 'sun coughs out like a candle', draw(lt, d, t) {
    const k = eio(seg(lt, Wd('dies', 16) - cut(16) - 0.1, Wd('dies', 16) - cut(16) + 0.3)), pre = seg(lt, 0, Wd('dies', 16) - cut(16)); K.VOID(); K.stars(70, t, 1900); const fl = 1 - k; const cough = Math.max(0, Math.sin(lt * 14)) * (1 - k);
    sun(540, 720 - cough * 26, 330 * (1 - 0.16 * k), { m: lerp(0.35 + cough * 0.5, 0.75, k), dead: k > 0 ? k : pre * 0.35 + (Math.sin(t * 40) > 0.4 ? 0.2 : 0), t, eyes: k > 0.5 ? 'x' : 'wide', glow: fl });
    if (k > 0.3) { ctx.globalAlpha = 0.5 * k; for (let i = 0; i < 9; i++) { const q = (lt * 0.7 + i / 9) % 1; circle(560 + Math.sin(q * 7 + i) * 60, 400 - q * 480, 26 + q * 70, '#5B5470'); } ctx.globalAlpha = 1; }
  } });
  // 19 eight minutes later
  add({ id: 'S19', at: cut(17), cam: [540, 840], zoom: 0.1, note: 'clock races 8 minutes, bright day', shake: () => 4, draw(lt, d, t) {
    K.DAY(); waves(540, -300, Math.PI / 2, t, { r0: 200, r1: 1900, a: 0.5, w: 28, spread: 0.6 }); K.skyline(1330, t, { h: 0.6, col: CITY, wob: 1 }); K.ground(1320, '#8A5BB5', '#6B4196');
    const s = eob(seg(lt, 0, 0.25)); at(540, 760, s, () => { circle(0, 0, 330, '#1C1430'); circle(0, 0, 288, '#FFF6E0'); const k = eio(seg(lt, 0.1, d - 0.15)), a1 = k * 8 / 60 * TAU; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 270, -Math.PI / 2, -Math.PI / 2 + a1 * 1.0); ctx.closePath(); ctx.fillStyle = '#FFD43B'; ctx.fill(); for (let i = 0; i < 12; i++) { ctx.save(); ctx.rotate(i * TAU / 12); rr(-8, -272, 16, 46, 6); ctx.fillStyle = '#1C1430'; ctx.fill(); ctx.restore(); } line([[0, 0], [Math.sin(a1) * 235, -Math.cos(a1) * 235]], '#D62839', 22); line([[0, 0], [0, -150]], '#1C1430', 26); circle(0, 0, 26, '#1C1430'); word(Math.round(k * 8) + ' MIN', 0, 130, 100, '#1C1430', 0, 1, '#FFF6E0'); });
  } });
  // 20 sky goes black
  add({ id: 'S20', at: Wd('sky', 17) - 0.14, cam: [540, 880], zoom: 0.14, note: 'light switches off, only eyes, then flashlight', shake: () => 4, draw(lt, d, t) {
    const off = Wd('goes', 17) - Wd('sky', 17) + 0.08, tor = off + 0.34; const dark = lt > off;
    if (!dark) { K.DAY(); K.skyline(1330, t, { h: 0.6, col: CITY, wob: 1 }); K.ground(1320, '#8A5BB5', '#6B4196'); } else { K.VOID(); K.stars(60, t); K.skyline(1330, t, { h: 0.6, col: ['#150E33', '#1B1240', '#0A0618'], win: '#FFD36E', lit: 0.25, wob: 1 }); K.ground(1320, '#120B2A', '#1C1240'); }
    const lit = !dark || lt > tor;
    if (lit) { person({ x: 540, y: 890, s: 1.3, t, wind: [0.7, 0.35], eyes: 'wide', mouth: dark ? 'wobble' : 'yell', look: dark ? [0, -12] : [0, 0], hL: [-128, 14], hR: dark ? [90, 330] : [130, 14], bendL: 1, bendR: -1, held: dark ? () => { rr(62, 270, 56, 110, 14); ctx.fillStyle = '#C9CEE6'; ctx.fill(); rr(52, 236, 76, 50, 10); ctx.fillStyle = '#8A8FA8'; ctx.fill(); } : null });
      if (dark) { const g = ctx.createRadialGradient(610, 1010, 60, 560, 900, 620); g.addColorStop(0, 'rgba(255,236,170,0.28)'); g.addColorStop(0.55, 'rgba(10,5,26,0.05)'); g.addColorStop(1, 'rgba(8,4,20,0.82)'); ctx.fillStyle = g; ctx.fillRect(-300, -300, 1700, 2600); } }
    else for (const q of [-1, 1]) { ell(540 + q * 57, 893, 40, 45, '#FFFFFF'); circle(540 + q * 57, 890, 14, '#1C1430'); }
  } });
  // 21 sound is slow: the race
  add({ id: 'S21', at: cut(18), cam: [540, 760], zoom: 0.08, note: 'light has gone, the scream crawls behind', draw(lt, d, t) {
    K.VOID(); K.stars(80, t, 1900); sun(190, 330, 170, { m: 0.75, dead: 1, eyes: 'x', t, glow: 0 }); K.earth(860, 1130, 150, { t, eyes: 'squeeze', mouth: 'yell', dark: 0.35 });
    ctx.save(); ctx.setLineDash([20, 26]); line([[300, 440], [745, 1010]], 'rgba(143,163,255,0.5)', 8); ctx.restore();
    for (let i = 0; i < 5; i++) { const u = 0.62 - i * 0.135 + lt * 0.05, x = lerp(300, 745, u), y = lerp(440, 1010, u) + Math.sin(t * 6 + i) * 8; A(x, y, 96 + u * 40, 0.9 + Math.sin(t * 5 + i) * 0.12, '#FFD43B'); }
    // a snail overtakes nobody
    at(lerp(330, 420, lt / d), 1090, 1.25, () => { ctx.beginPath(); ctx.moveTo(-110, 40); ctx.quadraticCurveTo(-20, 0, 90, 20); ctx.quadraticCurveTo(120, -40, 110, -70); ctx.lineTo(150, -70); ctx.quadraticCurveTo(170, 50, 90, 56); ctx.lineTo(-110, 56); ctx.closePath(); ctx.fillStyle = '#8BE36B'; ctx.fill(); circle(-10, -26, 66, '#FF7AB8'); ctx.beginPath(); for (let a = 0; a < 12; a += 0.2) { const r = 6 + a * 4.4; const px = -10 + Math.cos(a) * r, py = -26 + Math.sin(a) * r; a ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.strokeStyle = '#DB4F94'; ctx.lineWidth = 10; ctx.stroke(); line([[118, -70], [108, -112]], '#8BE36B', 9); line([[142, -70], [152, -112]], '#8BE36B', 9); circle(108, -116, 11, '#FFF'); circle(152, -116, 11, '#FFF'); circle(110, -116, 5, '#1C1430'); circle(154, -116, 5, '#1C1430'); });
    pill('SOUND', 330, 940, 58, '#FFD43B', '#1C1430', eob(seg(lt, 0.25, 0.5)), -0.05);
  } });
  add({ id: 'S22', at: cut(19), cam: [540, 760], zoom: 0.16, note: 'black street, no sun, still screaming', shake: () => 8, draw(lt, d, t) {
    K.VOID(); K.stars(70, t, 1200); ctx.beginPath(); ctx.arc(540, 420, 250, 0, TAU); ctx.fillStyle = '#05030B'; ctx.fill(); ctx.strokeStyle = '#4A3AA8'; ctx.lineWidth = 9; ctx.stroke();
    waves(540, 420, Math.PI / 2, t, { r0: 270, r1: 1300, a: 0.95, w: 26, spread: 0.85, col: '#FFD43B', n: 7 }); word('AAAAAAAH!', 540, 420, 118 + Math.sin(t * 40) * 6, '#FFD43B', Math.sin(t * 31) * 0.03);
    K.skyline(1330, t, { h: 0.45, col: ['#1E1448', '#281B5C', '#120A2C'], win: '#FFD36E', wob: 1 }); K.ground(1320, '#1C1240', '#2C1F66');
    person({ x: 540, y: 1000, s: 1.1, t, wind: [0.75, 0.4], lean: 0.1, eyes: 'squeeze', mouth: 'yell', hL: [-128, 14], hR: [130, 14], bendL: 1, bendR: -1 });
  } });
  // 23.. fourteen years: birthdays, candles blown out every time
  const y0 = Wd('keeps', 19) - 0.05, y1 = L(21) - 0.1, ages = [[1, 'baby', 0.75], [5, 'short', 0.85], [10, 'curly', 0.95], [14, 'short', 1.05]], stp = (y1 - y0) / 4.6;
  ages.forEach(([a, h, s], i) => add({ id: 'S23' + 'abcd'[i], at: y0 + i * stp, cam: [540, 860], zoom: 0.1, punch: 0.1, note: `birthday ${a}: scream blows out the candles`, shake: () => 6, draw(lt, d, t) {
    K.VOID(); K.stars(40, t, 900); const pal = ['#2A1D66', '#3B1F5E', '#1D3566', '#44205A'][i]; ctx.fillStyle = pal; ctx.fillRect(-300, -300, 1700, 2900); rr(620, 260, 360, 420, 16); ctx.fillStyle = '#FFFFFF'; ctx.fill(); rr(640, 280, 320, 380, 8); ctx.fillStyle = '#07040F'; ctx.fill(); ctx.save(); ctx.clip(); K.stars(30, t, 700); ctx.restore();
    waves(860, 400, 2.5, t, { r0: 120, r1: 1300, a: 1, w: 26, spread: 0.32, col: '#FFD43B', n: 9 });
    const lit = lt < d * 0.45;
    person({ x: 470, y: 800 - s * 60, s, t, hair: h, hc: '#D9A02E', hd: '#A87414', hl: '#F2C75C', skin: '#F6CBA8', skinD: '#DDA57E', top: ['#4FD1E8', '#8BE36B', '#FF7A2E', '#E8425A'][i], topD: 'rgba(0,0,0,0.22)', muffs: ['#FF7AB8', '#FFD43B', '#4FD1E8', '#8BE36B'][i], eyes: lit ? 'happy' : 'flat', mouth: lit ? 'grin' : 'flat', hood: false, noLegs: true, wind: [-0.6, 0.2], hat: () => poly([[-50, -128], [50, -128], [-6, -250]], '#E8425A') });
    ctx.fillStyle = '#5E3218'; ctx.fillRect(-300, 1230, 1700, 1300); rr(230, 1040, 620, 200, 34); ctx.fillStyle = '#FF7AB8'; ctx.fill(); rr(230, 1040, 620, 70, 34); ctx.fillStyle = '#FFF1F7'; ctx.fill(); for (let q = 0; q < 8; q++) circle(270 + q * 78, 1106, 30, '#FFF1F7');
    for (let q = 0; q < a; q++) { const x = a === 1 ? 540 : 280 + q * 520 / (a - 1); rr(x - 9, 950, 18, 96, 6); ctx.fillStyle = q % 2 ? '#4FD1E8' : '#8BE36B'; ctx.fill(); if (lit) { ell(x, 925, 13, 25, '#FFD43B'); ell(x, 932, 6, 13, '#FF7A2E'); } else { ctx.globalAlpha = 0.6; circle(x - (lt - d * 0.45) * 300, 925 - (lt - d * 0.45) * 160, 12, '#B9B2CF'); ctx.globalAlpha = 1; } }
    pill('YEAR ' + a, 300, 330, 88, '#FFD43B', '#1C1430', eob(seg(lt, 0, 0.14)), -0.05);
  } }));
  // 27 subscribe
  add({ id: 'S27', at: L(21) - 0.1, cam: [540, 800], zoom: 0.16, note: 'she shouts through a megaphone', shake: () => 6, draw(lt, d, t) {
    K.VOID(); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + t * 0.2; poly([[540, 900], [540 + Math.cos(a) * 1900, 900 + Math.sin(a) * 1900], [540 + Math.cos(a + 0.19) * 1900, 900 + Math.sin(a + 0.19) * 1900]], 'rgba(123,63,228,0.35)'); }
    waves(1150, 60, 2.4, t, { r0: 100, r1: 1500, a: 0.7, w: 30, spread: 0.5, col: '#FFD43B' });
    const sh = Math.abs(Math.sin(t * 16)); person({ x: 450, y: 700, s: 1.3, t, wind: [-0.7, 0.35], eyes: 'squeeze', mouth: 'yell', brow: 1, lean: -0.04, hL: [-128, 14], hR: [120, 190], bendL: 1, bendR: -1, noLegs: true, held: () => at(112, 118, 1 + sh * 0.06, () => { poly([[-60, -26], [130, -110], [130, 130], [-60, 30]], '#E8425A'); poly([[-60, 6], [130, 40], [130, 130], [-60, 30]], '#B82843'); ell(130, 10, 34, 122, '#FF8FA0'); ell(130, 10, 18, 74, '#5A0F1E'); }, 0.12) });
    const st = Wd('subscribe', 21) - L(21) + 0.05, cl = seg(lt, st + 1.12, st + 1.22) - seg(lt, st + 1.28, st + 1.38); pill('SUBSCRIBE', 540, 1130, 96, lt > st + 1.25 ? '#5B5470' : '#E8001F', '#FFFFFF', eob(seg(lt, st, st + 0.25)) * (1 - 0.08 * cl));
  } });
  // 28 enjoy the quiet
  add({ id: 'S28', at: cut(22), cam: [560, 860], zoom: 0.1, punch: 0.02, note: 'back to our silent, sunny street; the bird can be heard', draw(lt, d, t) {
    K.grad(-100, 1400, [[0, '#4FB8F0'], [1, '#CDEFFB']]); for (const [x, y, s] of [[260, 420, 1], [560, 640, 0.9]]) { ell(x + lt * 14, y, 110 * s, 34 * s, '#FFFFFF'); ell(x + 20 + lt * 14, y - 26 * s, 60 * s, 36 * s, '#FFFFFF'); }
    sun(850, 300, 140, { m: 0.9 + 0.1 * Math.sin(t * 30), t, look: [-8, 8] }); K.skyline(1330, t, { h: 0.5, col: CITY, seed: 3 }); K.ground(1320, '#8A5BB5', '#6B4196');
    person({ x: 430, y: 890, s: 1.25, t, eyes: lt > 0.75 ? 'calm' : 'n', look: [12, -4], mouth: 'smile', tilt: 0.05, hL: [-140, 420], hR: [250, 170], bendR: -1 });
    K.bird(745, 985, 0.85, { t, sing: lt > 0.7 ? Math.abs(Math.sin(lt * 12)) : 0, flip: -1, col: '#FF7A2E', cd: '#DB5A14' });
    if (lt > 0.7) for (let i = 0; i < 3; i++) { const k = ((lt - 0.7) * 0.8 + i / 3) % 1; ctx.globalAlpha = Math.sin(Math.PI * k); K.note(660 + Math.sin(k * 6 + i) * 34, 860 - k * 260, 1.1, '#7B3FE4'); } ctx.globalAlpha = 1;
  } });
  // sound cues (roar bed, music and night air are built in tools/score.py)
  cue(cut(4) + 0.45, 'squeak'); cue(cut(4) + 0.85, 'squeak'); cue(L(6) + 0.3, 'crack'); cue(cut(7), 'chug', { dur: 1.5, gain: 1.6 }); cue(cut(8) + 0.4, 'cluck', { n: 4 }); cue(cut(13) - 0.02, 'pop', { gain: 0.5 });
  cue(cut(14), 'sizzle', { dur: 1.2 }); cue(Wd('dies', 16), 'slam', { gain: 0.7 }); cue(Wd('goes', 17) - 0.06, 'clunk'); cue(Wd('subscribe', 21) + 1.25, 'pop'); cue(L(22) + 0.72, 'chirp', { dur: 1.1, gain: 1.5 });
  for (let i = 0; i < 4; i++) cue(y0 + i * stp, 'ding', { gain: 0.6 });
  return { shots: S, cues: CUES };
}
