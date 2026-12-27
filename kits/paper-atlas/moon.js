// WHO STOLE THE MOON: moon with a face, giant scissors, tea table with four guests, glass cups with leaning tea
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import * as X from './world.js';
const { K, page, at, limb, eye, mouth, brow, grain, poly } = X;
const { P, cut, P_rr, P_poly, P_circ } = K;
export const M = { sky: '#3A2F8F', sky2: '#6A4BC4', sky3: '#E27BA8', hole: '#120D2E', moon: '#FFE58A', moonS: '#F2C04E', red: '#E8364F', ink: '#241733', tea: '#E8892B', teaHi: '#FFC16B', wall: '#0F8C86', wall2: '#0B7470', cloth: '#F7EBD3', wolf: '#7F92BD', wolfD: '#5D6E99', plum: '#8E3FA8', silver: '#E9E6F5', silverD: '#B9B4D6', mint: '#59C98B', cream: '#FFF6E2', blue: '#2B6CD4', sea: '#1FA6B8', seaD: '#14788F', gold: '#F5B82E' };
const star = (x, y, r, col = '#FFF1B8') => { ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - Math.PI / 2, q = i % 2 ? r * 0.42 : r; ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } ctx.closePath(); ctx.fillStyle = col; ctx.fill(); };
export { star };
/** night sky; dark = after the theft */
export function night(key = 'a', o = {}) {
  page('night' + key, () => { const g = ctx.createLinearGradient(0, -100, 0, 1500); const c = o.dark ? ['#1D1850', '#3A2C80', '#7A4A92'] : [M.sky, M.sky2, M.sky3]; c.forEach((q, i) => g.addColorStop(i / 2, q)); ctx.fillStyle = g; ctx.fillRect(-300, -300, 1700, 2600); grain(260, 3, -200, -200, 1480, 1800, 'rgba(255,255,255,0.10)', 4); for (let i = 0; i < 46; i++) star(rnd(i) * 1240 - 80, rnd(i + 60) * 1150 - 60, 7 + rnd(i + 9) * 15); });
}
/** rooftops with lit windows */
export function town(y, seed = 1, o = {}) {
  page('town' + [y, seed].join(), () => { for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++) { const x = -160 + i * 160 + r * 70, h = 170 + rnd(i + seed + r * 20) * 170 - r * 60, w = 170, yy = y + r * 120, c = [['#4B3A8E', '#5A3F96', '#3F3380'], ['#2F2766', '#38286E', '#2A2260']][r][i % 3]; cut(P_rr(x, yy - h, w, 1600, 4), c, { edge: 5 }); cut(P_poly([[x - 20, yy - h + 6], [x + w / 2, yy - h - 110], [x + w + 20, yy - h + 6]]), [['#C2476B', '#D9693F', '#B03A72'], ['#8E2F62', '#A34A3E', '#7F2C66']][r][(i + 1) % 3], { edge: 5 }); for (const k of [0, 1]) { rr(x + 34 + k * 62, yy - h + 50, 40, 56, 5); ctx.fillStyle = rnd(i * 3 + k + r) > 0.3 ? '#FFCF5A' : '#1E1A48'; ctx.fill(); } } });
}
/** moon with a face. mood: scream | grin | happy | shy | worry; stitch, fold */
export function moon(x, y, r, o = {}) {
  const t = o.t || 0, m = o.mood || 'happy', s = r / 300;
  if (o.glow !== 0) { const g = ctx.createRadialGradient(x, y, r * 0.8, x, y, r * 1.9); g.addColorStop(0, `rgba(255,232,150,${0.55 * (o.glow ?? 1)})`); g.addColorStop(1, 'rgba(255,232,150,0)'); ctx.fillStyle = g; ctx.fillRect(x - r * 2, y - r * 2, r * 4, r * 4); }
  at(x, y, Array.isArray(o.sq) ? [s * o.sq[0], s * o.sq[1]] : s, o.rot || 0, () => {
    const shape = o.crescent ? () => { ctx.beginPath(); ctx.arc(0, 0, 300, -Math.PI * 0.64, Math.PI * 0.64); ctx.quadraticCurveTo(-262, 0, Math.cos(Math.PI * 0.64) * 300, -Math.sin(Math.PI * 0.64) * 300); ctx.closePath(); } : P_circ(0, 0, 300);
    cut(shape, M.moon, { shadow: 1.6, edge: 14 }); ctx.save(); shape(); ctx.clip();
    ctx.fillStyle = 'rgba(242,176,60,0.55)'; ctx.beginPath(); ctx.arc(0, 0, 320, 0, TAU); ctx.arc(-46, -50, 300, 0, TAU, true); ctx.fill('evenodd');
    for (const [a, b, c] of [[-190, -150, 40], [170, -190, 52], [215, 80, 34], [-215, 110, 30], [60, -245, 24], [-60, 250, 40], [150, 215, 24]]) { circle(a, b, c, 'rgba(226,160,50,0.55)'); circle(a + 5, b + 6, c * 0.78, 'rgba(255,222,130,0.8)'); }
    grain(80, 4, -300, -300, 600, 600, 'rgba(180,110,20,0.18)', 5);
    if (o.fold) for (const [a, b] of [[[-300, -100], [300, -100]], [[-300, 100], [300, 100]], [[-100, -300], [-100, 300]], [[100, -300], [100, 300]]]) { line([a, b], 'rgba(170,100,20,0.55)', 7); line([[a[0] + 5, a[1] + 5], [b[0] + 5, b[1] + 5]], 'rgba(255,255,255,0.6)', 5); }
    ctx.restore();
    const [lx, ly] = o.look || [0, 0], big = m === 'scream' ? 1.2 : 1, blink = ((t + 0.7) % 2.6) < 0.09 && m !== 'scream';
    if (m === 'grin') for (const q of [-1, 1]) { ctx.beginPath(); ctx.arc(q * 100, -20, 54, Math.PI * 1.1, Math.PI * 1.9); ctx.strokeStyle = M.ink; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.stroke(); }
    else for (const q of [-1, 1]) eye(q * 104, -40, 78 * big, lx, ly, blink ? { col: M.moon, k: 0.95 } : m === 'shy' ? { col: M.moon, k: 0.3 } : 0);
    const B = { scream: [-0.4, -168], worry: [-0.4, -150], grin: [-0.1, -130], happy: [-0.15, -146], shy: [-0.25, -140] }[m]; brow(-104, B[1], 110, B[0], '#8A5410', 20); brow(104, B[1], 110, -B[0], '#8A5410', 20);
    if (!o.crescent) ell(-200, 60, 42, 26, 'rgba(232,80,60,0.42)'); ell(200, 60, 42, 26, 'rgba(232,80,60,0.42)');
    mouth({ scream: 'scream', worry: 'wob', grin: 'grin', happy: 'smile', shy: 'smile' }[m], 0, m === 'scream' ? 128 : 100, m === 'scream' ? 1.12 : 1.15, t);
    if (o.stitch) { const n = 34, k = o.stitch; for (let i = 0; i < n * k; i++) { const a = -Math.PI / 2 + i / n * TAU; if (o.crescent && Math.cos(a) < -0.36) continue; line([[Math.cos(a) * 278, Math.sin(a) * 278], [Math.cos(a + 0.05) * 330, Math.sin(a + 0.05) * 330]], M.red, 12); } }
  });
}
/** torn moon-shaped hole in the sky */
export function hole(x, y, r) { const p = (q) => () => { ctx.beginPath(); for (let i = 0; i < 70; i++) { const a = i / 70 * TAU, k = r * q + (i % 2 ? 9 : -5) + (rnd(i) - 0.5) * 12; ctx.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k); } ctx.closePath(); }; p(1.05)(); ctx.fillStyle = P.edge; ctx.fill(); p(1)(); ctx.fillStyle = M.hole; ctx.fill(); ctx.save(); p(1)(); ctx.clip(); ctx.strokeStyle = 'rgba(0,0,0,0.55)'; ctx.lineWidth = 60; ctx.beginPath(); ctx.arc(x + 16, y + 22, r * 1.05, 0, TAU); ctx.stroke(); ctx.restore(); }
/** giant scissors, pivot at (0,0), blades pointing up; open = half angle */
export function scissors(x, y, s, rot, open, o = {}) {
  at(x, y, s, rot, () => { for (const k of [-1, 1]) at(0, 0, [k, 1], 0, () => { ctx.rotate(open); cut(() => { ctx.beginPath(); ctx.moveTo(-34, 60); ctx.lineTo(-30, -60); ctx.lineTo(-6, -560); ctx.quadraticCurveTo(54, -330, 48, -40); ctx.lineTo(34, 70); ctx.closePath(); }, k < 0 ? '#C9D3E6' : '#E8EEF8', { shadow: 1.4, edge: 8 }); line([[-12, -480], [-16, -60]], 'rgba(255,255,255,0.9)', 10); limb([[0, 50], [-34, 150]], 44, M.red); ctx.save(); ctx.shadowColor = 'rgba(30,10,40,0.4)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 9; ctx.beginPath(); ctx.ellipse(-96, 262, 88, 126, 0.32, 0, TAU); ctx.strokeStyle = P.edge; ctx.lineWidth = 60; ctx.stroke(); ctx.restore(); ctx.beginPath(); ctx.ellipse(-96, 262, 88, 126, 0.32, 0, TAU); ctx.strokeStyle = M.red; ctx.lineWidth = 48; ctx.stroke(); }); circle(0, 0, 30, M.ink); circle(0, 0, 18, M.gold); if (o.glove) for (const k of [-1, 1]) glove(k * 150 * 1 + k * Math.sin(open) * 180 * -0.2, 300, 1.25, k * 0.35, k); });
}
export function glove(x, y, s, rot, dir = 1) { at(x, y, [s * dir, s], rot * dir, () => { limb([[30, 40], [120, 260], [160, 760]], 108, '#15101F'); cut(P_rr(-20, 88, 136, 44, 20), '#3A3050', { edge: 5 }); cut(P_circ(26, 10, 78), '#1E1830', { edge: 7 }); for (let i = 0; i < 4; i++) limb([[8 - i * 4, -48 + i * 34], [-62, -44 + i * 36]], 34, '#1E1830'); }); }
/** glass cup of tea, base centre (x, y). lean -1..1 = surface piles up on that side, dome = straight up */
export function cup(x, y, s, o = {}) {
  const t = o.t || 0, wob = Math.sin(t * 5 + x) * 6, lean = (o.lean || 0) * 88, dome = (o.dome || 0) * 165;
  at(x, y, s, 0, () => {
    ell(0, 6, 190, 30, 'rgba(60,30,50,0.28)'); cut(() => { ctx.beginPath(); ctx.ellipse(0, -8, 176, 28, 0, 0, TAU); }, o.col || M.red, { edge: 6, shadow: 0.6 });
    const g = () => { ctx.beginPath(); ctx.moveTo(-132, -260); ctx.lineTo(132, -260); ctx.quadraticCurveTo(136, -40, 70, -20); ctx.lineTo(-70, -20); ctx.quadraticCurveTo(-136, -40, -132, -260); ctx.closePath(); };
    const hs = o.handle || 1; ctx.beginPath(); ctx.ellipse(hs * 142, -150, 52, 62, 0, 0, TAU); ctx.strokeStyle = P.edge; ctx.lineWidth = 34; ctx.stroke(); ctx.strokeStyle = o.col || M.red; ctx.lineWidth = 22; ctx.stroke();
    g(); ctx.fillStyle = '#DDF3F2'; ctx.save(); ctx.shadowColor = 'rgba(40,20,40,0.35)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 9; ctx.fill(); ctx.restore();
    const top = () => { ctx.moveTo(-160, -150 + lean + wob * 0.4); ctx.bezierCurveTo(-60, -150 + lean * 0.9 - dome * 0.2, -56, -150 - dome * 1.1 - wob, 0, -150 - dome * 1.05 - wob * 0.6); ctx.bezierCurveTo(56, -150 - dome * 1.1 + wob, 60, -150 - lean * 0.9 - dome * 0.2, 160, -150 - lean * 1.15 - wob * 0.4); };
    ctx.save(); g(); if (dome > 60 || Math.abs(lean) > 80) { ctx.moveTo(-132, -260); ctx.rect(-132, -420, 264, 170); } ctx.clip(); ctx.beginPath(); top(); ctx.lineTo(160, 0); ctx.lineTo(-160, 0); ctx.closePath(); ctx.fillStyle = M.tea; ctx.fill(); ctx.beginPath(); top(); ctx.strokeStyle = M.teaHi; ctx.lineWidth = 20; ctx.stroke(); ell(-60, -70, 16, 10, 'rgba(255,220,160,0.6)'); ctx.restore();
    g(); ctx.strokeStyle = P.edge; ctx.lineWidth = 12; ctx.lineJoin = 'round'; ctx.stroke(); g(); ctx.strokeStyle = o.col || M.red; ctx.lineWidth = 7; ctx.stroke(); line([[-96, -226], [-92, -90]], 'rgba(255,255,255,0.75)', 14);
  });
}
/** dining room: window with the hole in the sky, wallpaper, lamps */
export function room(key = 'r', o = {}) {
  page('room' + key, () => { ctx.fillStyle = M.wall; ctx.fillRect(-300, -300, 1700, 2600); for (let x = -200; x < 1300; x += 130) { ctx.fillStyle = M.wall2; ctx.fillRect(x, -300, 62, 2000); } for (let i = 0; i < 90; i++) star(-150 + (i % 10) * 130 + 95, -120 + Math.floor(i / 10) * 180 + (i % 2) * 60, 13, 'rgba(255,220,130,0.5)');
    if (o.win !== false) { const wx = o.wx ?? 540, wy = o.wy ?? 300; cut(P_rr(wx - 230, wy - 230, 460, 430, 230), '#A8542F', { edge: 8, shadow: 1.4 }); ctx.save(); P_rr(wx - 200, wy - 200, 400, 372, 200)(); ctx.clip(); const g = ctx.createLinearGradient(0, wy - 200, 0, wy + 180); g.addColorStop(0, '#2B2370'); g.addColorStop(1, '#8A55A8'); ctx.fillStyle = g; ctx.fillRect(wx - 220, wy - 220, 440, 420); for (let i = 0; i < 16; i++) star(wx - 190 + rnd(i) * 380, wy - 180 + rnd(i + 8) * 320, 8); hole(wx + 20, wy - 20, 96); ctx.restore(); line([[wx, wy - 226], [wx, wy + 190]], '#A8542F', 16); }
  });
}
export function table(y, col = M.cloth) { cut(P_rr(-300, y, 1700, 1500, 30), col, { edge: 8, shadow: 1.6 }); for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.arc(-120 + i * 120, y + 96, 60, 0, Math.PI); ctx.strokeStyle = 'rgba(232,54,79,0.75)'; ctx.lineWidth = 12; ctx.stroke(); circle(-60 + i * 120, y + 60, 12, M.red); } ctx.fillStyle = 'rgba(200,120,90,0.14)'; for (let i = 0; i < 8; i++) ctx.fillRect(-200 + i * 190, y + 190, 60, 1300); }
/** wolf | tailor | baker | plum. (x, y) = where the body meets the table. o = { s, t, mood, look, L, R (hand targets), bunK (0 = bun closed .. 1 = burst), hold } */
export function guest(who, x, y, o = {}) {
  const t = o.t || 0, m = o.mood || 'calm', s = o.s || 1, br = Math.sin(t * 4 + x) * 4;
  const C = { wolf: { sk: M.wolf, body: '#3FAE6E', w: 118, hy: -330, r: 122 }, tailor: { sk: '#A8683E', body: '#F2A93B', w: 92, hy: -420, r: 104 }, baker: { sk: '#F6C9A4', body: '#F4F0FF', w: 142, hy: -300, r: 128 }, plum: { sk: '#F3C7A8', body: M.plum, w: 86, hy: -218, r: 100 } }[who];
  at(x, y, [(o.flip ? -1 : 1) * s, s], o.rot || 0, () => {
    const hy = C.hy + br, r = C.r;
    if (who === 'plum') { // the bun
      const k = o.bunK || 0, by = hy - r - 118, bs = 1 + 0.03 * Math.sin(t * 6); if (o.glow) { const g = ctx.createRadialGradient(0, by, 60, 0, by, 330); g.addColorStop(0, `rgba(255,232,140,${0.9 * o.glow})`); g.addColorStop(1, 'rgba(255,232,140,0)'); ctx.fillStyle = g; ctx.fillRect(-340, by - 340, 680, 680); }
      if (k < 0.5) at(0, by, bs, 0, () => { cut(P_circ(0, 0, 172), M.silver, { edge: 7, shadow: 1.2 }); ctx.lineCap = 'round'; for (const [q, a] of [[140, 0.3], [108, 1.4], [74, 2.6], [38, 3.8]]) { ctx.beginPath(); ctx.arc(4, 4, q, a, a + 4.4); ctx.strokeStyle = M.silverD; ctx.lineWidth = 9; ctx.stroke(); } if (o.glow) { ctx.globalAlpha = 0.55 * o.glow; circle(0, 0, 165, '#FFE27A'); ctx.globalAlpha = 1; } if (!o.nopin) for (const q of [-1, 1]) { line([[q * 70, 30], [q * 215, -96]], M.ink, 16); line([[q * 70, 30], [q * 215, -96]], M.red, 10); circle(q * 215, -96, 17, M.gold); } });
      else for (let i = 0; i < 13; i++) { const a = -Math.PI + i / 12 * Math.PI, q = 210 + 40 * Math.sin(i * 2.4 + t * 8); limb([[Math.cos(a) * 80, hy - 40 + Math.sin(a) * 60], [Math.cos(a + 0.2) * q * 0.7, hy - 30 + Math.sin(a + 0.2) * q * 0.7], [Math.cos(a) * q, hy - 40 + Math.sin(a) * q]], 26, i % 2 ? M.silver : M.silverD); }
      cut(() => { ctx.beginPath(); ctx.ellipse(0, hy - 10, r + 20, r + 12, 0, 0, TAU); }, M.silver, { edge: 6 });
    }
    if (who === 'wolf') for (const q of [-1, 1]) { cut(P_poly([[q * 40, hy - 90], [q * 128, hy - 236], [q * 122, hy - 40]]), M.wolfD, { edge: 6 }); cut(P_poly([[q * 66, hy - 96], [q * 114, hy - 190], [q * 108, hy - 60]]), '#F2A5B5', { edge: 0, shadow: 0 }); }
    // body
    cut(() => { ctx.beginPath(); ctx.moveTo(-C.w, 60); ctx.lineTo(-C.w * 0.92, hy + r + 60); ctx.quadraticCurveTo(-C.w * 0.8, hy + r - 10, 0, hy + r - 24); ctx.quadraticCurveTo(C.w * 0.8, hy + r - 10, C.w * 0.92, hy + r + 60); ctx.lineTo(C.w, 60); ctx.closePath(); }, C.body, { edge: 7 });
    if (who === 'wolf') { for (let i = 0; i < 4; i++) line([[-C.w + 8, hy + r + 70 + i * 44], [C.w - 8, hy + r + 70 + i * 44]], '#CFF3D6', 12); }
    if (who === 'tailor') { cut(P_poly([[-46, hy + r - 10], [0, hy + r + 90], [46, hy + r - 10]]), '#fff', { edge: 0, shadow: 0 }); line([[-70, hy + r], [-54, 40]], '#FFE25A', 24); line([[70, hy + r], [54, 40]], '#FFE25A', 24); for (let i = 0; i < 9; i++) for (const q of [-1, 1]) line([[q * (68 - i * 1.6) - 8, hy + r + 24 + i * 32], [q * (68 - i * 1.6) + 8, hy + r + 24 + i * 32]], M.ink, 4); }
    if (who === 'baker') { cut(P_poly([[-80, hy + r - 6], [80, hy + r - 6], [0, hy + r + 74]]), M.red, { edge: 4, shadow: 0.4 }); for (const q of [-1, 1]) for (let i = 0; i < 3; i++) circle(q * 46, hy + r + 96 + i * 44, 11, M.blue); }
    if (who === 'plum') { line([[0, hy + r + 10], [0, 50]], '#6A2A82', 6); for (let i = 0; i < 9; i++) circle(-56 + i * 14, hy + r + 4 + Math.sin(i / 8 * Math.PI) * 32, 9, '#fff'); }
    // head
    if (who === 'baker') for (const q of [-1, 1]) for (let i = 0; i < 4; i++) cut(P_circ(q * (r - 4), hy - 60 + i * 46, 40), '#D9572B', { edge: 4, shadow: 0.4 });
    cut(P_circ(0, hy, r), C.sk, { edge: 7 });
    const E = who === 'wolf' ? [50, -22, 40] : [r * 0.42, -4, r * 0.34], [lx, ly] = o.look || [0, 0.1], wide = m === 'shock' ? 1.22 : 1, blink = ((t + x * 0.01) % 2.9) < 0.09;
    if (who === 'wolf') { for (const q of [-1, 1]) ell(q * 52, hy + 14, 46, 34, '#4B4F86'); cut(() => { ctx.beginPath(); ctx.ellipse(0, hy + 58, 74, 56, 0, 0, TAU); }, '#C9D3EE', { edge: 0, shadow: 0.3 }); ell(0, hy + 24, 30, 21, M.ink); ell(-8, hy + 18, 9, 5, '#fff'); }
    at(0, hy, 1, 0, () => {
      if (m === 'joy') for (const q of [-1, 1]) { ctx.beginPath(); ctx.arc(q * E[0], E[1] + 10, E[2] * 0.8, Math.PI * 1.1, Math.PI * 1.9); ctx.strokeStyle = M.ink; ctx.lineWidth = 11; ctx.lineCap = 'round'; ctx.stroke(); }
      else for (const q of [-1, 1]) eye(q * E[0], E[1], E[2] * wide, lx, ly, blink ? { col: C.sk, k: 0.95 } : m === 'tired' ? { col: C.sk, k: 0.52 } : m === 'sly' ? { col: C.sk, k: 0.42 } : 0);
      if (who === 'plum') { for (const q of [-1, 1]) { ctx.beginPath(); ctx.arc(q * E[0], E[1] + 4, E[2] + 9, 0, TAU); ctx.strokeStyle = M.gold; ctx.lineWidth = 8; ctx.stroke(); } }
      const bc = { wolf: '#39426B', tailor: M.ink, baker: '#A83A14', plum: '#A9A3CC' }[who], B = { calm: [0, 0], tired: [-0.3, 8], sly: [0.35, 4], shock: [-0.35, -22], mad: [0.4, 6], sad: [-0.4, -4], joy: [-0.15, -10], sweet: [-0.2, -8] }[m] || [0, 0];
      for (const q of [-1, 1]) brow(q * E[0], E[1] - E[2] * 1.45 + B[1], E[2] * 1.7, q * -B[0], bc, 14);
      if (who !== 'wolf') for (const q of [-1, 1]) ell(q * r * 0.68, r * 0.36, 20, 13, 'rgba(228,60,80,0.42)');
      const my = who === 'wolf' ? 84 : r * 0.55; mouth({ calm: 'flat', tired: 'frown', sly: 'smirk', shock: 'o', mad: 'frown', sad: 'wob', joy: 'grin', sweet: 'smile' }[m], 0, my, r / 210 * (who === 'plum' ? 1 : 1.05), t);
      if (who === 'tailor') for (const q of [-1, 1]) { ctx.beginPath(); ctx.moveTo(q * 4, 36); ctx.quadraticCurveTo(q * 40, 26, q * 76, 14); ctx.quadraticCurveTo(q * 92, 6, q * 84, -8); ctx.strokeStyle = M.ink; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.stroke(); }
      if (o.sweat) for (let i = 0; i < 4; i++) { const k = (t * 1.6 + i * 0.27) % 1, sx = i % 2 ? 1 : -1; ell(sx * (r + 10 + k * 50), -40 - Math.sin(k * 3) * 50 + k * 70, 11, 17, `rgba(190,240,255,${1 - k})`, sx * 0.5); }
    });
    if (who === 'wolf') { cut(() => { ctx.beginPath(); ctx.moveTo(-104, hy - 74); ctx.quadraticCurveTo(-60, hy - 210, 40, hy - 214); ctx.quadraticCurveTo(170, hy - 220, 196, hy - 90 + br * 3); ctx.quadraticCurveTo(140, hy - 160, 104, hy - 74); ctx.closePath(); }, M.red, { edge: 6, shadow: 0.6 }); cut(P_rr(-114, hy - 96, 228, 36, 18), '#fff', { edge: 0, shadow: 0.4 }); cut(P_circ(196, hy - 80 + br * 3, 26), '#fff', { edge: 0, shadow: 0.4 }); }
    if (who === 'tailor') { cut(() => { ctx.beginPath(); ctx.moveTo(-100, hy - 30); ctx.quadraticCurveTo(-96, hy - 118, 0, hy - 112); ctx.quadraticCurveTo(96, hy - 118, 100, hy - 30); ctx.quadraticCurveTo(60, hy - 78, 0, hy - 72); ctx.quadraticCurveTo(-60, hy - 78, -100, hy - 30); ctx.closePath(); }, M.ink, { edge: 0, shadow: 0 }); cut(() => { ctx.beginPath(); ctx.ellipse(0, hy - 122, 84, 50, 0, 0, TAU); }, M.red, { edge: 6 }); for (let i = 0; i < 6; i++) { const a = -2.6 + i * 0.42; line([[Math.cos(a) * 50, hy - 126 + Math.sin(a) * 26], [Math.cos(a) * 120, hy - 126 + Math.sin(a) * 84]], '#E8EEF8', 6); circle(Math.cos(a) * 120, hy - 126 + Math.sin(a) * 84, 11, [M.gold, M.mint, '#7FD6F2'][i % 3]); } }
    if (who === 'baker') { cut(() => { ctx.beginPath(); for (const [a, b, c] of [[-74, -196, 64], [0, -226, 78], [74, -196, 64]]) { ctx.moveTo(a + c, hy + b); ctx.arc(a, hy + b, c, 0, TAU); } ctx.roundRect(-98, hy - 190, 196, 104, 10); }, '#fff', { edge: 0 }); for (const q of [-50, 0, 50]) line([[q, hy - 180], [q, hy - 104]], '#D8D2EE', 7); }
    if (who === 'plum' && (o.bunK || 0) < 0.5) cut(() => { ctx.beginPath(); ctx.moveTo(-r - 6, hy - 6); ctx.quadraticCurveTo(-r + 4, hy - r - 14, 0, hy - r - 8); ctx.quadraticCurveTo(r - 4, hy - r - 14, r + 6, hy - 6); ctx.quadraticCurveTo(r * 0.6, hy - 66, 0, hy - 70); ctx.quadraticCurveTo(-r * 0.6, hy - 66, -r - 6, hy - 6); ctx.closePath(); }, M.silver, { edge: 0, shadow: 0.3 });
    // arms
    for (const [q, h] of [[-1, o.L], [1, o.R]]) if (h) { const sx = q * C.w * 0.82, sy = hy + r + 66; limb([[sx, sy], [(sx + h[0]) / 2 + q * 46, (sy + h[1]) / 2 + 40], h], 44, C.body); if (o.gloves) glovelet(h); else cut(P_circ(h[0], h[1], 31), C.sk, { edge: 6, shadow: 0.5 }); }
    if (o.hold) o.hold(o.R, o.L);
  });
}
const glovelet = (h) => { cut(P_circ(h[0], h[1], 40), '#1E1830', { edge: 6, shadow: 0.5 }); };
export function rays(x, y, t, col = 'rgba(255,236,150,0.55)', n = 14, r = 1700) { ctx.save(); ctx.translate(x, y); ctx.rotate(t * 0.5); for (let i = 0; i < n; i++) { const a = i / n * TAU; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); ctx.lineTo(Math.cos(a + 0.2) * r, Math.sin(a + 0.2) * r); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); } ctx.restore(); }
/** sea whose surface piles up at px by h */
export function tide(y, px, h, t, cols = [M.sea, M.seaD]) { for (let r = 0; r < 4; r++) cut(() => { ctx.beginPath(); ctx.moveTo(-300, 2300); for (let x = -300; x <= 1400; x += 24) { const g = Math.exp(-(((x - px) / 270) ** 2)); ctx.lineTo(x, y + r * 130 - h * g * (1 - r * 0.22) + Math.sin(x * 0.016 + t * 4 + r * 1.8) * 16); } ctx.lineTo(1400, 2300); ctx.closePath(); }, cols[r % 2], { edge: 7, shadow: 0.8 }); }
export const tideY = (y, px, h, x) => y - h * Math.exp(-(((x - px) / 270) ** 2));
export function boat(x, y, s, rot, t) { at(x, y, s, rot, () => { cut(P_rr(-8, -300, 18, 260, 5), '#7A4424', { edge: 4 }); cut(P_poly([[14, -300], [180, -90], [14, -90]]), '#fff'); cut(P_poly([[-12, -270], [-120, -90], [-12, -90]]), M.red); cut(P_poly([[-190, -70], [190, -70], [130, 40], [-130, 40]]), '#A8542F'); eye(-60, -20, 34, 0.5, -0.9, 0); eye(40, -20, 34, 0.5, -0.9, 0); }); }
export function cheese(x, y, s, o = {}) { at(x, y, s, 0, () => { cut(P_circ(0, 0, 150), '#FFC83D', { edge: 10 }); for (const [a, b, c] of [[-60, -50, 26], [50, -70, 20], [70, 40, 30], [-40, 60, 22], [0, -5, 14]]) { circle(a, b, c, '#D98E1E'); } }); }
export function book(x, y, s, rot = 0, o = {}) { at(x, y, s, rot, () => { cut(P_rr(-190, -130, 380, 270, 14), M.red); for (const q of [-1, 1]) { cut(() => { ctx.beginPath(); ctx.moveTo(0, -110); ctx.quadraticCurveTo(q * 90, -150, q * 174, -116); ctx.lineTo(q * 174, 116); ctx.quadraticCurveTo(q * 90, 86, 0, 122); ctx.closePath(); }, M.cream, { edge: 0, shadow: 0.3 }); for (let i = 0; i < 6; i++) line([[q * 30, -76 + i * 30], [q * (i === 5 ? 90 : 146), -84 + i * 30]], 'rgba(60,40,70,0.55)', 7); } }); }
export { X, K, limb, eye, mouth, brow, page, at };
