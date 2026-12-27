// Weekday office workers: tear-off calendar pages with faces, limbs and ties, plus office, exits and props (flat 2D).
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import * as K from './world.js';
const { at, poly, word } = K;
export const INK = '#1B1B3A';
export const D = {
  MON: { c: '#1F5FE0', d: '#1545AD', p: '#DCEBFF', q: '#B9D3F7', lab: 'MON' }, TUE: { c: '#F25C2A', d: '#C24118', p: '#FFF0DF', q: '#F5D3B4', lab: 'TUE' },
  WED: { c: '#17A673', d: '#0D7D55', p: '#E6FAEC', q: '#BEE8CC', lab: 'WED' }, THU: { c: '#8E44D6', d: '#6A2BA8', p: '#F4E9FF', q: '#DBC3F2', lab: 'THU' },
  FRI: { c: '#FF3D8B', d: '#CC2067', p: '#FFEAF3', q: '#FBC4DA', lab: 'FRI' }, SAT: { c: '#FFB300', d: '#D98C00', p: '#FFF8DC', q: '#F6E2A0', lab: 'SAT' },
  SUN: { c: '#FF8A1F', d: '#D9660B', p: '#FFF3DE', q: '#F7D9A8', lab: 'SUN' },
};
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const mix = (a, b, k) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], clamp(k))).toString(16).padStart(2, '0')).join(''); };
/** origin = page centre, page 360x430. hL/hR/fL/fR = hand and foot targets in local units */
export function day(name, o) {
  const { x, y, s = 1, rot = 0, sq = 0, t = 0, eyes = 'n', mouth = 'smile', brow = 0, look = [0, 0], hL = [-250, 150], hR = [250, 150], fL = [-80, 390], fR = [80, 390], bL = 1, bR = -1, tie, shades = 0, tears = 0, label, labels, blue = 0, held, behind, sweat = 0, robe, cheeks = true, tan = 0, noLegs, curl = 1, hat } = o;
  let q = D[name]; if (blue) { const m = D.MON; const f = (k) => mix(q[k], m[k], blue); q = { c: f('c'), d: f('d'), p: f('p'), q: f('q'), lab: q.lab }; }
  if (tan) q = { ...q, p: mix(q.p, '#FF9E4A', tan), q: mix(q.q, '#E07A2A', tan) };
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * (1 + sq), s * (1 - sq));
  if (behind) behind();
  const limb = (a, b, bend, w, col) => { const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, k = 60 * bend; ctx.beginPath(); ctx.moveTo(...a); ctx.quadraticCurveTo(mx - dy / d * k, my + dx / d * k, ...b); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.stroke(); };
  if (!noLegs) for (const [sx, f, b] of [[-1, fL, 0.4], [1, fR, -0.4]]) { limb([sx * 80, 200], f, b, 34, q.d); ctx.save(); ctx.translate(f[0], f[1]); const fw = sx; ell(fw * 18, 8, 50, 26, INK); ell(fw * 8, 0, 20, 9, '#4A4A78'); ctx.restore(); }
  // page stack
  for (let i = 3; i > 0; i--) { rr(-180 + i * 7, -215 + i * 8, 360, 430, 30); ctx.fillStyle = i % 2 ? q.q : '#FFFFFF'; ctx.fill(); }
  rr(-180, -215, 360, 430, 30); ctx.fillStyle = q.p; ctx.fill();
  ctx.save(); ctx.clip(); ctx.fillStyle = q.c; ctx.fillRect(-180, -215, 360, 150); ctx.fillStyle = q.d; ctx.fillRect(-180, -72, 360, 12); ctx.fillStyle = 'rgba(255,255,255,0.16)'; poly([[-180, -215], [-60, -215], [-150, -72], [-180, -72]], 'rgba(255,255,255,0.16)');
  ctx.fillStyle = q.q; ctx.beginPath(); ctx.moveTo(150, -60); ctx.quadraticCurveTo(168, 100, 140, 220); ctx.lineTo(190, 220); ctx.lineTo(190, -60); ctx.fill(); ctx.restore();
  if (curl) { ctx.beginPath(); ctx.moveTo(180, 130); ctx.quadraticCurveTo(140, 140, 100, 215); ctx.lineTo(160, 215); ctx.quadraticCurveTo(180, 210, 180, 185); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.beginPath(); ctx.moveTo(180, 130); ctx.quadraticCurveTo(140, 140, 100, 215); ctx.quadraticCurveTo(128, 160, 180, 130); ctx.fillStyle = q.q; ctx.fill(); }
  const L = labels || [...(label || q.lab)].map((c) => ({ c })); ctx.font = '900 128px Inter'; const ws = L.map((l) => ctx.measureText(l.c).width), tw = ws.reduce((a, b) => a + b, 0); let lx = -tw / 2;
  L.forEach((l, i) => { word(l.c, lx + ws[i] / 2, -134, 128, '#FFFFFF', 0, 1, null); if (l.sy != null) { /* flip handled by caller */ } lx += ws[i]; });
  for (const r of [-95, 95]) { circle(r, -205, 17, INK); rr(r - 9, -258, 18, 62, 9); ctx.fillStyle = '#C9CEE6'; ctx.fill(); rr(r + 2, -258, 7, 62, 4); ctx.fillStyle = '#8A90B5'; ctx.fill(); }
  if (robe) robe();
  // face
  const [gx, gy] = look; ctx.save(); ctx.translate(gx * 0.6, gy * 0.6);
  if (cheeks) { ell(-118, 72, 26, 16, mix(q.p, '#FF5B6E', 0.5)); ell(118, 72, 26, 16, mix(q.p, '#FF5B6E', 0.5)); }
  for (const e of [-1, 1]) { const ex = e * 66, ey = 14;
    if (eyes === 'n') { ell(ex, ey, 20, 27, INK); circle(ex - 6, ey - 10, 8, '#FFF'); }
    else if (eyes === 'wide') { ell(ex, ey, 46, 52, '#FFFFFF'); ctx.strokeStyle = q.q; ctx.lineWidth = 5; ctx.stroke(); circle(ex + gx * 0.7, ey + gy * 0.7, 15, INK); circle(ex - 5 + gx * 0.7, ey - 5 + gy * 0.7, 5, '#FFF'); }
    else if (eyes === 'half') { ell(ex, ey, 42, 42, '#FFFFFF'); circle(ex + gx * 0.7, ey + 8, 15, INK); ctx.save(); ctx.beginPath(); ctx.ellipse(ex, ey, 45, 45, 0, 0, TAU); ctx.clip(); ctx.fillStyle = q.q; ctx.fillRect(ex - 50, ey - 50, 100, 48); ctx.restore(); line([[ex - 43, ey - 2], [ex + 43, ey - 2]], INK, 8); }
    else if (eyes === 'evil') { ell(ex, ey, 44, 40, '#FFFFFF'); circle(ex + gx * 0.7, ey + 4, 15, INK); ctx.save(); ctx.translate(ex, ey - 26); ctx.rotate(e * -0.38); ctx.fillStyle = q.p; ctx.fillRect(-60, -40, 120, 44); ctx.restore(); line([[ex + e * 52, ey - 42], [ex - e * 42, ey - 8]], INK, 14); }
    else if (eyes === 'happy') { ctx.beginPath(); ctx.arc(ex, ey + 14, 28, Math.PI + 0.15, -0.15); ctx.strokeStyle = INK; ctx.lineWidth = 13; ctx.lineCap = 'round'; ctx.stroke(); }
    else if (eyes === 'calm') { ctx.beginPath(); ctx.arc(ex, ey - 6, 26, 0.2, Math.PI - 0.2); ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.stroke(); }
    else if (eyes === 'squeeze') line([[ex + e * 30, ey - 28], [ex - e * 22, ey], [ex + e * 30, ey + 28]], INK, 14);
    if (eyes !== 'evil' && !shades) { const by = ey - 66 - Math.max(0, brow) * 16; line([[ex + e * 34, by + brow * 10], [ex - e * 30, by - brow * 14]], INK, 12); } }
  if (shades) { const k = 1 - shades, dy = k * 70; ctx.save(); ctx.translate(0, dy); ctx.rotate(k * 0.16); for (const e of [-1, 1]) { rr(e * 68 - 60, -34, 120, 84, [12, 12, 44, 44]); ctx.fillStyle = INK; ctx.fill(); poly([[e * 68 - 34, -26], [e * 68 - 8, -26], [e * 68 - 36, 26], [e * 68 - 50, 8]], 'rgba(255,255,255,0.35)'); } line([[-178, -22], [178, -22]], INK, 16); ctx.restore(); }
  const my = 118, mk = '#5A1430';
  if (mouth === 'smile') { ctx.beginPath(); ctx.arc(0, my - 30, 42, 0.3, Math.PI - 0.3); ctx.strokeStyle = mk; ctx.lineWidth = 13; ctx.lineCap = 'round'; ctx.stroke(); }
  else if (mouth === 'smirk') { ctx.beginPath(); ctx.moveTo(-40, my + 4); ctx.quadraticCurveTo(20, my + 26, 56, my - 24); ctx.strokeStyle = mk; ctx.lineWidth = 13; ctx.lineCap = 'round'; ctx.stroke(); }
  else if (mouth === 'flat') line([[-34, my], [34, my]], mk, 13);
  else if (mouth === 'sad') { ctx.beginPath(); ctx.arc(0, my + 38, 40, Math.PI + 0.4, -0.4); ctx.strokeStyle = mk; ctx.lineWidth = 13; ctx.lineCap = 'round'; ctx.stroke(); }
  else if (mouth === 'wobble') { ctx.beginPath(); for (let i = 0; i <= 12; i++) { const px = -54 + i * 9, py = my + Math.sin(i * 1.6 + t * 20) * 9; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.strokeStyle = mk; ctx.lineWidth = 13; ctx.stroke(); }
  else if (mouth === 'o') { ell(0, my + 4, 24, 30, mk); ell(0, my + 18, 14, 10, '#F0466A'); }
  else if (mouth === 'yell') { const j = Math.sin(t * 40) * 4; rr(-66, my - 48, 132, 112 + j, [30, 30, 60, 60]); ctx.fillStyle = mk; ctx.fill(); ctx.save(); ctx.clip(); ell(0, my + 62, 52, 34, '#F0466A'); ctx.fillStyle = '#FFF'; ctx.fillRect(-52, my - 52, 104, 24); ctx.restore(); }
  else if (mouth === 'grin' || mouth === 'talk') { const h = mouth === 'talk' ? 30 + 30 * Math.abs(Math.sin(t * 15)) : 52; ctx.beginPath(); ctx.moveTo(-74, my - 28); ctx.quadraticCurveTo(0, my - 12, 74, my - 28); ctx.quadraticCurveTo(56, my - 20 + h, 0, my - 16 + h); ctx.quadraticCurveTo(-56, my - 20 + h, -74, my - 28); ctx.fillStyle = mouth === 'talk' ? mk : '#FFFFFF'; ctx.fill(); ctx.strokeStyle = mk; ctx.lineWidth = 9; ctx.lineJoin = 'round'; ctx.stroke(); if (mouth === 'grin') for (let i = -2; i <= 2; i++) line([[i * 24, my - 18], [i * 22, my + 20 - Math.abs(i) * 6]], '#C9B4C4', 4); }
  if (tears) for (const e of [-1, 1]) for (let i = 0; i < 4; i++) { const k = (t * 1.8 + i / 4 + (e > 0 ? 0.12 : 0)) % 1; ell(e * (80 + k * 60), 40 + k * k * 220, 12 * tears, 17 * tears, '#38B6FF', e * -0.4); }
  if (sweat) for (let i = 0; i < 3; i++) { const k = (t * 1.1 + i / 3) % 1; ell(-150 + i * 150, -40 + k * 90, 9, 14, '#38B6FF'); }
  ctx.restore();
  if (tie) { const w = Math.sin(t * 5) * 6 + (tie.sw || 0); poly([[-24, 196], [24, 196], [14, 232], [-14, 232]], tie.d); poly([[-14, 230], [14, 230], [34 + w, 330], [w, 366], [-34 + w, 330]], tie.c); poly([[2, 230], [14, 230], [34 + w, 330], [w, 366]], tie.d); }
  if (hat) hat();
  for (const [sx, h, b] of [[-1, hL, bL], [1, hR, bR]]) { limb([sx * 176, 60], h, b, 32, q.d); circle(h[0], h[1], 32, q.c); circle(h[0] - 8, h[1] - 9, 11, 'rgba(255,255,255,0.35)'); }
  if (held) held();
  ctx.restore();
}
export const TIE = { c: '#E3263F', d: '#A81428' };
// ── people ── three office workers
export const ANA = { hair: 'curly', hc: '#241712', hd: '#150D0A', skin: '#A86B45', skinD: '#8A5434', top: '#FFC928', topD: '#DBA20C', legs: '#3B3F72', hood: false };
export const BOB = { hair: 'bald', hc: '#B9572E', hd: '#8E3D1C', skin: '#F4C19C', skinD: '#DB9F78', top: '#FF6B57', topD: '#D94A38', legs: '#26455C', stache: true, hood: false };
export const LIZ = { hair: 'bun', hc: '#E05A2B', hd: '#AD3F19', hl: '#FF8A5C', skin: '#F7D0B2', skinD: '#DEAE8C', top: '#19B5A5', topD: '#0E8A7D', legs: '#5A3B66', glasses: true, hood: false };
export const cheer = (o, t, ph = 0) => K.person({ t, eyes: 'happy', mouth: 'yell', hL: [-170 + Math.sin(t * 9 + ph) * 26, -120], hR: [170 + Math.sin(t * 9 + ph + 1) * 26, -120], bendL: 1, bendR: -1, ...o, y: o.y - Math.abs(Math.sin(t * 8 + ph)) * 34 });
export function confetti(n, t, y0 = -100, y1 = 1500, seed = 0) { for (let i = 0; i < n; i++) { const k = (t * (0.35 + rnd(i + seed) * 0.4) + rnd(i + 3 + seed)) % 1; at(rnd(i + 9 + seed) * 1200 - 60 + Math.sin(t * 3 + i) * 30, lerp(y0, y1, k), 1, () => { ctx.fillStyle = ['#FF3D8B', '#FFD43B', '#1FB6FF', '#2BD576', '#FFFFFF'][i % 5]; ctx.fillRect(-14, -9 * Math.cos(t * 6 + i), 28, 18 * Math.cos(t * 6 + i)); }, t * 3 + i); } }
export function papers(n, t, cx, cy, spread, seed = 0) { for (let i = 0; i < n; i++) { const a = rnd(i + seed) * TAU, r = spread * (0.3 + rnd(i + 2 + seed) * 0.8); at(cx + Math.cos(a) * r, cy + Math.sin(a) * r + Math.sin(t * 3 + i) * 14, 0.8 + rnd(i + 5) * 0.6, () => { ctx.transform(1, 0, Math.sin(t * 5 + i) * 0.4, 1, 0, 0); rr(-34, -44, 68, 88, 4); ctx.fillStyle = '#FFFFFF'; ctx.fill(); for (let j = 0; j < 4; j++) { ctx.fillStyle = '#B9C6E4'; ctx.fillRect(-24, -30 + j * 17, j === 3 ? 26 : 48, 7); } }, a + t * 1.6 * (i % 2 ? 1 : -1)); } }
/** big red work boot, toe pointing along -x (left); origin = toe */
export function boot(x, y, s, rot = 0) { at(x, y, s, () => { rr(230, -640, 240, 560, 30); ctx.fillStyle = '#2C3E9E'; ctx.fill(); ctx.fillStyle = '#1F2D78'; ctx.fillRect(380, -640, 90, 540); rr(205, -190, 290, 70, 24); ctx.fillStyle = '#F7E3C0'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(220, -140); ctx.lineTo(480, -140); ctx.lineTo(486, 110); ctx.lineTo(10, 110); ctx.bezierCurveTo(-40, 100, -36, 10, 30, -14); ctx.bezierCurveTo(130, -36, 200, -60, 220, -140); ctx.fillStyle = '#E3263F'; ctx.fill(); ctx.save(); ctx.clip(); ctx.fillStyle = '#A81428'; ctx.fillRect(400, -160, 120, 300); ell(30, 60, 90, 80, 'rgba(255,255,255,0.18)'); ctx.restore();
  for (let i = 0; i < 4; i++) line([[190 - i * 34 + 40, -96 + i * 26], [290 - i * 24, -76 + i * 24]], '#FFE9B8', 15);
  rr(-40, 96, 540, 62, 16); ctx.fillStyle = INK; ctx.fill(); for (let i = 0; i < 6; i++) { ctx.fillRect(-24 + i * 90, 140, 56, 42); } }, rot); }
export function box(x, y, s, rot = 0) { at(x, y, s, () => { ell(-50, -86, 40, 56, '#2BB673', -0.5); ell(-10, -100, 34, 60, '#1C8F56', 0.2); rr(30, -120, 74, 90, 6); ctx.fillStyle = '#FFD43B'; ctx.fill(); circle(67, -84, 22, '#8A5A2B'); poly([[-120, -50], [120, -50], [106, 90], [-106, 90]], '#D9964F'); poly([[50, -50], [120, -50], [106, 90], [46, 90]], '#B87432'); rr(-132, -62, 264, 34, 6); ctx.fillStyle = '#EDB06C'; ctx.fill(); }, rot); }
/** alarm clock with a mean ring */
export function alarm(x, y, s, t, ring = 1, txt) { at(x + Math.sin(t * 70) * 7 * ring, y, s, () => { for (const e of [-1, 1]) { line([[e * 90, 120], [e * 130, 180]], INK, 26); ctx.save(); ctx.translate(e * 90, -140); ctx.rotate(e * 0.6); ctx.beginPath(); ctx.arc(0, 0, 66, Math.PI, 0); ctx.closePath(); ctx.fillStyle = '#FFD43B'; ctx.fill(); ctx.restore(); } line([[0, -150], [Math.sin(t * 60) * 46 * ring, -210]], INK, 18); circle(0, 0, 170, '#E3263F'); circle(0, 0, 134, '#FFF6E0'); if (txt) word(txt, 0, 6, 92, INK, 0, 1, null); else { line([[0, 0], [0, 78]], INK, 18); line([[0, 0], [0, -98]], INK, 13); circle(0, 0, 15, '#E3263F'); } }, Math.sin(t * 55) * 0.09 * ring);
  if (ring) for (const e of [-1, 1]) for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(x, y - 60 * s, (230 + i * 60 + (t * 200 % 60)) * s, e > 0 ? -0.75 : Math.PI + 0.05, e > 0 ? -0.05 : Math.PI + 0.75); ctx.strokeStyle = '#FFFFFF'; ctx.globalAlpha = 0.8 - i * 0.22; ctx.lineWidth = 16 * s; ctx.stroke(); ctx.globalAlpha = 1; } }
// ── places ──
export function office(t, { wall = '#FFCF6B', dot = '#FFC04A', floor = '#3E8E9C', fd = '#2F7480', y = 1240 } = {}) { ctx.fillStyle = wall; ctx.fillRect(-300, -300, W + 600, H + 600); for (let i = 0; i < 9; i++) { ctx.fillStyle = dot; ctx.fillRect(-120 + i * 170, -300, 70, 1800); } ctx.fillStyle = floor; ctx.fillRect(-300, y, W + 600, 1400); ctx.fillStyle = fd; ctx.fillRect(-300, y, W + 600, 22); for (let i = -2; i < 9; i++) line([[i * 190, y + 22], [(i * 190 - 540) * 2 + 540, y + 760]], fd, 7); }
export function win(x, y, w, h, sky = '#7FD3FF') { rr(x - 16, y - 16, w + 32, h + 32, 12); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.save(); rr(x, y, w, h, 4); ctx.fillStyle = sky; ctx.fill(); ctx.clip(); for (let i = 0; i < 5; i++) { ctx.fillStyle = i % 2 ? '#5B8DD9' : '#6FA3EA'; ctx.fillRect(x + i * w / 4.4, y + h * (0.45 + rnd(i) * 0.3), w / 4, h); } poly([[x, y + h * 0.5], [x + w * 0.6, y], [x + w * 0.8, y], [x, y + h * 0.7]], 'rgba(255,255,255,0.25)'); ctx.restore(); ctx.fillStyle = '#FFFFFF'; ctx.fillRect(x + w / 2 - 7, y, 14, h); }
export function desk(x, y, w) { rr(x - w / 2, y, w, 44, 10); ctx.fillStyle = '#F7F3EA'; ctx.fill(); ctx.fillStyle = '#C96B3A'; ctx.fillRect(x - w / 2 + 20, y + 44, w - 40, 420); ctx.fillStyle = '#A85328'; ctx.fillRect(x - w / 2 + 20, y + 44, w - 40, 26); }
export function rays(cx, cy, col, t, n = 16) { for (let i = 0; i < n; i++) { const a = i / n * TAU + t * 0.25; poly([[cx, cy], [cx + Math.cos(a) * 2200, cy + Math.sin(a) * 2200], [cx + Math.cos(a + Math.PI / n) * 2200, cy + Math.sin(a + Math.PI / n) * 2200]], col); } }
export function beach(t, { sky = ['#36B9F2', '#B8F0FF'], y = 900 } = {}) { K.grad(-100, y, [[0, sky[0]], [1, sky[1]]]); circle(850, 260, 120, '#FFE14A'); ctx.fillStyle = '#12A5B8'; ctx.fillRect(-300, y - 150, W + 600, 400); for (let j = 0; j < 3; j++) { ctx.beginPath(); ctx.moveTo(-300, y + 300); for (let x = -300; x <= 1400; x += 30) ctx.lineTo(x, y - 90 + j * 46 + Math.sin(x * 0.016 + t * (2 + j) + j) * 13); ctx.lineTo(1400, y + 300); ctx.fillStyle = ['#23BDC9', '#5BD8DB', '#E9FFFB'][j]; ctx.fill(); } ctx.beginPath(); ctx.moveTo(-300, 2300); for (let x = -300; x <= 1400; x += 30) ctx.lineTo(x, y + 22 + Math.sin(x * 0.01 + t * 1.6) * 16); ctx.lineTo(1400, 2300); ctx.fillStyle = '#FFDD91'; ctx.fill(); for (let i = 0; i < 40; i++) circle(rnd(i) * 1200 - 60, y + 80 + rnd(i + 60) * 900, 5, '#EBC06C'); }
export function palm(x, y, s, t) { at(x, y, s, () => { ctx.beginPath(); ctx.moveTo(-30, 0); ctx.quadraticCurveTo(20, -300, 90, -560); ctx.lineTo(130, -550); ctx.quadraticCurveTo(70, -280, 40, 0); ctx.fillStyle = '#A8683A'; ctx.fill(); for (let i = 0; i < 7; i++) { const a = -Math.PI + i * 0.52 + Math.sin(t * 1.5 + i) * 0.05; ctx.save(); ctx.translate(110, -560); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(170, -90, 330, 40); ctx.quadraticCurveTo(160, 0, 0, 0); ctx.fillStyle = i % 2 ? '#1FA35B' : '#178048'; ctx.fill(); ctx.restore(); } circle(90, -535, 32, '#7A4522'); circle(140, -528, 30, '#643616'); }); }
export function coconut(x, y, s) { at(x, y, s, () => { line([[20, -60], [60, -150]], '#FF3D8B', 14); circle(0, 0, 74, '#7A4522'); ctx.beginPath(); ctx.ellipse(0, -46, 58, 20, 0, 0, TAU); ctx.fillStyle = '#FFFFFF'; ctx.fill(); circle(-22, 6, 8, '#4A2812'); circle(6, 14, 8, '#4A2812'); at(-44, -70, 1, () => { poly([[-46, 0], [46, 0], [0, -50]], '#FFD43B'); poly([[0, 0], [46, 0], [0, -50]], '#FF6B57'); }, -0.4); }); }
