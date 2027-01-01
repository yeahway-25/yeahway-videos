// Under-the-bed kit: mon() fluffy purple monster rig, bun() dust bunny, ZOE + kid(), lunchbox(), bedroom set, house, vacuum, sock. Flat 2D, needs world.js.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line, fillAll } from './core/lib.js';
import * as K from './world.js';
const { at, poly, word } = K;
export const INK = '#1D1240', M = '#8A45F0', MD = '#6527C4', ML = '#B583FF', DU = '#C9C3DC', DUD = '#A39BC0', DUL = '#EBE7F7';
/** fuzzy blob path: n spikes round an ellipse */
export function fuzz(cx, cy, rx, ry, n, len, col, t = 0, out = 12, seed = 0) {
  const path = (g) => { ctx.beginPath(); for (let i = 0; i <= n; i++) { const a = i / n * TAU, a2 = a + TAU / n * 0.5, w = Math.sin(t * 4 + i * 1.7 + seed) * 0.03, L = len * (0.7 + 0.6 * rnd(i % n + seed)); const ix = cx + Math.cos(a) * (rx + g), iy = cy + Math.sin(a) * (ry + g); i ? ctx.quadraticCurveTo(cx + Math.cos(a - 0.3 / n) * (rx + g + 6), cy + Math.sin(a - 0.3 / n) * (ry + g + 6), ix, iy) : ctx.moveTo(ix, iy); if (i < n) ctx.quadraticCurveTo(cx + Math.cos(a + TAU / n * 0.2) * (rx + g + L * 0.4), cy + Math.sin(a + TAU / n * 0.2) * (ry + g + L * 0.4), cx + Math.cos(a2 + w + 0.1) * (rx + g + L), cy + Math.sin(a2 + w + 0.1) * (ry + g + L)); } ctx.closePath(); };
  if (out) { path(out); ctx.fillStyle = INK; ctx.fill(); } path(0); ctx.fillStyle = col; ctx.fill();
}
export const limb = (a, b, bend, w, c) => { const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, k = d * 0.25 * bend; for (const [ww, cc] of [[w + 22, INK], [w, c]]) { ctx.beginPath(); ctx.moveTo(...a); ctx.quadraticCurveTo(mx - dy / d * k, my + dx / d * k, ...b); ctx.strokeStyle = cc; ctx.lineWidth = ww; ctx.lineCap = 'round'; ctx.stroke(); } };
export const claw = (x, y, r, s = 1) => at(x, y, s, () => { for (let i = -1; i < 2; i++) { ctx.save(); ctx.rotate(i * 0.5); poly([[-21, -40], [0, -100], [21, -40]], INK); poly([[-12, -42], [0, -82], [12, -42]], '#FFFFFF'); ctx.restore(); } circle(0, 0, 62, INK); circle(0, 0, 51, M); ell(-14, -14, 18, 14, ML); }, r);
export const foot = (x, y, r, s = 1) => at(x, y, s, () => { ell(0, 0, 112, 68, INK); ell(0, 0, 100, 56, MD); for (let i = -1; i < 2; i++) { ell(-72 + Math.abs(i) * 8, i * 32, 30, 20, INK); ell(-76 + Math.abs(i) * 8, i * 32, 20, 12, '#FFFFFF'); } }, r);
/** monster: origin = face centre. eyes n wide happy sad half squeeze; mouth smile yell wobble o flat grin slurp; hL hR fL fR = limb targets; rL rR aR aL = rotations */
export function mon(o) {
  const { x, y, s = 1, rot = 0, t = 0, eyes = 'n', mouth = 'smile', m = 1, look = [0, 0], hL = [-300, 380], hR = [300, 380], bL = 1, bR = -1, fL = [-120, 600], fR = [120, 600], rL = 3.14, rR = 3.14, aL = 0, aR = 0, fat = 0, noLegs, noBody, noArms, front, held, hat, tears = 0, crumbs = 0 } = o;
  at(x, y, s, () => {
    if (!noBody) { if (!noLegs) { limb([-110, 430], fL, 0.3, 92, MD); limb([110, 430], fR, -0.3, 92, MD); foot(fL[0], fL[1], aL); foot(fR[0], fR[1], aR, 1); } }
    for (const e of [-1, 1]) { ctx.save(); ctx.translate(e * 120, -165); ctx.rotate(e * 0.35); poly([[-52, 40], [e * 26, -150], [52, 40]], INK); poly([[-34, 34], [e * 20, -112], [34, 34]], '#FFD43B'); poly([[-22, -8], [-30, 18], [30, 18], [24, -8]], '#F29A1F'); ctx.restore(); }
    fuzz(0, noBody ? 20 : 150, 232 + fat * 130, (noBody ? 220 : 350) + fat * 60, 30, 46, M, t);
    if (!noBody) { fuzz(0, 300, 148 + fat * 110, 180 + fat * 50, 20, 22, ML, t, 0, 4); }
    ell(-120, -100, 40, 20, ML, -0.7);
    front && front();
    const [lx, ly] = look;
    for (const e of [-1, 1]) { const ex = e * 82, ey = -30;
      if (eyes === 'happy' || eyes === 'squeeze') { if (eyes === 'happy') { ctx.beginPath(); ctx.arc(ex, ey + 20, 46, Math.PI + 0.15, -0.15); ctx.strokeStyle = INK; ctx.lineWidth = 20; ctx.lineCap = 'round'; ctx.stroke(); } else line([[ex + e * 42, ey - 36], [ex - e * 30, ey], [ex + e * 42, ey + 36]], INK, 20); }
      else { const r = eyes === 'wide' ? 84 : 72; circle(ex, ey, r + 9, INK); circle(ex, ey, r, '#FFFFFF'); const p = eyes === 'wide' ? 22 : eyes === 'sad' ? 42 : 34; circle(ex + lx, ey + ly, p, INK); circle(ex + lx - p * 0.3, ey + ly - p * 0.35, p * 0.36, '#FFF'); if (eyes === 'sad') circle(ex + lx + p * 0.3, ey + ly + p * 0.35, p * 0.2, '#FFF');
        if (eyes === 'half') { ctx.save(); ctx.beginPath(); ctx.arc(ex, ey, r + 2, 0, TAU); ctx.clip(); ctx.fillStyle = MD; ctx.fillRect(ex - 100, ey - 100, 200, 84); ctx.fillStyle = INK; ctx.fillRect(ex - 100, ey - 20, 200, 11); ctx.restore(); }
        if (eyes === 'sad' || eyes === 'wide') line([[ex + e * 56, ey - r - 14], [ex - e * 36, ey - r - 40]], INK, 20); }
      if (tears) for (let i = 0; i < 3; i++) { const k = (t * 1.6 + i / 3 + e * 0.2) % 1; ell(ex + e * (66 + k * 80), ey + 74 + k * 210, 17, 26, INK); ell(ex + e * (66 + k * 80), ey + 74 + k * 210, 11, 19, '#6FE0FF'); } }
    const my = 110 + ly * 0.3, mx = lx * 0.5;
    if (mouth === 'yell') { const w = 70 + 34 * m, h = 26 + 62 * m; ctx.save(); ell(mx, my + h * 0.5, w + 11, h + 11, INK); ctx.beginPath(); ctx.ellipse(mx, my + h * 0.5, w, h, 0, 0, TAU); ctx.fillStyle = '#4A0F36'; ctx.fill(); ctx.clip(); ell(mx, my + h * 1.3, w * 0.7, h * 0.6, '#FF5C8A'); for (const e of [-1, 1]) poly([[mx + e * 62, my - h], [mx + e * 42, my + 16], [mx + e * 18, my - h]], '#FFF'); ctx.restore(); }
    else if (mouth === 'grin') { ctx.beginPath(); ctx.moveTo(mx - 110, my - 24); ctx.quadraticCurveTo(mx, my + 10, mx + 110, my - 24); ctx.quadraticCurveTo(mx + 70, my + 74, mx, my + 74); ctx.quadraticCurveTo(mx - 70, my + 74, mx - 110, my - 24); ctx.fillStyle = '#4A0F36'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 14; ctx.lineJoin = 'round'; ctx.stroke(); for (const e of [-1, 1]) poly([[mx + e * 72, my - 6], [mx + e * 52, my + 32], [mx + e * 32, my + 1]], '#FFF'); }
    else if (mouth === 'smile') { ctx.beginPath(); ctx.arc(mx, my - 40, 66, 0.4, Math.PI - 0.4); ctx.strokeStyle = INK; ctx.lineWidth = 18; ctx.lineCap = 'round'; ctx.stroke(); poly([[mx + 20, my + 22], [mx + 34, my + 52], [mx + 48, my + 8]], '#FFF'); }
    else if (mouth === 'wobble') { ctx.beginPath(); for (let i = 0; i <= 14; i++) { const px = mx - 70 + i * 10, py = my + 14 + Math.sin(i * 1.5 + t * 20) * 11; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.strokeStyle = INK; ctx.lineWidth = 18; ctx.lineCap = 'round'; ctx.stroke(); }
    else if (mouth === 'o' || mouth === 'slurp') { const r = mouth === 'o' ? 34 : 50; circle(mx, my + 14, r + 12, INK); circle(mx, my + 14, r, '#4A0F36'); }
    else if (mouth === 'chew') { ell(mx, my + 10 + Math.sin(t * 30) * 10, 70, 20 + Math.sin(t * 30) * 8, INK); for (const e of [-1, 1]) ell(mx + e * 104, my - 2, 40, 34 + Math.sin(t * 30) * 8, ML); }
    else line([[mx - 50, my + 10], [mx + 50, my + 10]], INK, 18);
    if (crumbs) for (let i = 0; i < 14; i++) { const a = rnd(i + 3) * TAU, r = 90 + rnd(i) * 60; fuzz(mx + Math.cos(a) * r, my + 20 + Math.sin(a) * r * 0.6, 10, 9, 7, 9, DUL, t, 5, i); }
    hat && hat();
    if (!noArms && !noBody) { limb([-225, 130], hL, bL, 82, M); limb([225, 130], hR, bR, 82, M); claw(hL[0], hL[1], rL); claw(hR[0], hR[1], rR); }
    held && held();
  }, rot);
}
export const bib = () => { ctx.beginPath(); ctx.moveTo(-120, 200); ctx.quadraticCurveTo(0, 270, 120, 200); ctx.quadraticCurveTo(190, 440, 0, 480); ctx.quadraticCurveTo(-190, 440, -120, 200); ctx.closePath(); ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 24; ctx.stroke(); ctx.fillStyle = '#FFFFFF'; ctx.fill(); at(0, 365, 0.62, () => bunIcon('#FF3D6E')); };
export const bunIcon = (c) => { ell(-36, -84, 24, 66, c, -0.16); ell(36, -84, 24, 66, c, 0.16); circle(0, 10, 76, c); circle(-28, 0, 10, '#FFF'); circle(28, 0, 10, '#FFF'); rr(-14, 30, 28, 30, 5); ctx.fillStyle = '#FFF'; ctx.fill(); };
/** dust bunny r 100. mood cute wide evil happy chew */
export function bun(x, y, s, t, { mood = 'cute', look = [0, 0], rot = 0, sx = 1, seed = 0, n = 22, hop = 0, ears = 1 } = {}) {
  ctx.save(); ctx.translate(x, y - Math.abs(Math.sin(t * 7 + seed)) * 40 * hop * s); ctx.rotate(rot); ctx.scale(s * sx, s / sx);
  for (const e of [-1, 1]) { const a = e * (0.2 + 0.05 * Math.sin(t * 6 + seed)), ey = -138 * ears; ctx.save(); ctx.translate(e * 42, -50); ctx.rotate(a); fuzz(0, ey + 50, 24, 74, 13, 15, DU, t, 10, seed + e); ell(0, ey + 52, 11, 50, '#FF9CBB'); ctx.restore(); }
  for (const e of [-1, 1]) { ell(e * 50, 96, 46, 24, INK); ell(e * 50, 95, 37, 16, DUL); }
  fuzz(0, 0, 100, 92, n, 30, DU, t, 10, seed); ell(-34, -46, 34, 16, DUL, -0.5);
  for (let i = 0; i < 3; i++) line([[-60 + i * 60, 62 - i * 8], [-44 + i * 60, 74 - i * 10]], DUD, 6);
  const [lx, ly] = look;
  for (const e of [-1, 1]) { const ex = e * 40, ey = -8;
    if (mood === 'happy') { ctx.beginPath(); ctx.arc(ex, ey + 8, 17, Math.PI + 0.1, -0.1); ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.stroke(); }
    else if (mood === 'evil') { ell(ex, ey, 27, 25, INK); ell(ex, ey, 21, 19, '#FFE14A'); ell(ex + lx, ey + ly, 6, 13, INK); poly([[ex - 34, ey - 30 - (e > 0 ? -18 : 0) * 1], [ex + 34, ey - 30 + (e < 0 ? 18 : 0)], [ex + 34, ey - 14 + (e < 0 ? 12 : -6)], [ex - 34, ey - 20 + (e > 0 ? 18 : 0)]], INK); }
    else { const r = mood === 'wide' ? 24 : 20; circle(ex, ey, r + 4, INK); circle(ex + lx * 0.3 - 6, ey - 8 + ly * 0.3, 8, '#FFF'); circle(ex + 7, ey + 8, 4, '#FFF'); } }
  ell(0, 22, 12, 9, '#FF6B9A'); if (mood === 'chew') { rr(-17, 36 + Math.sin(t * 34) * 6, 34, 26, 5); ctx.fillStyle = INK; ctx.fill(); rr(-12, 38 + Math.sin(t * 34) * 6, 24, 19, 3); ctx.fillStyle = '#FFF'; ctx.fill(); } else { if (mood === 'evil') { ctx.beginPath(); ctx.moveTo(-46, 34); ctx.quadraticCurveTo(0, 60, 46, 34); ctx.quadraticCurveTo(0, 84, -46, 34); ctx.fillStyle = INK; ctx.fill(); } rr(-15, 36, 30, 27, 5); ctx.fillStyle = INK; ctx.fill(); rr(-11, 38, 10, 20, 3); ctx.fillStyle = '#FFF'; ctx.fill(); rr(1, 38, 10, 20, 3); ctx.fill(); }
  for (const e of [-1, 1]) ell(e * 66, 24, 14, 9, '#FFB0C8');
  ctx.restore();
}
/** the girl: black pigtails, yellow star pajamas, bare feet */
export const ZOE = { hair: 'short', hc: '#2A1838', hd: '#170B22', hl: '#5A3A78', skin: '#C07F55', skinD: '#A1653F', top: '#FFD02B', topD: '#E8AC10', legs: '#FFD02B', hood: false };
export const tails = (t = 0) => () => { for (const e of [-1, 1]) at(e * 122, -84, 1, () => { ell(e * 48, 22, 44, 76, ZOE.hc, e * -0.5); ell(e * 50, 4, 10, 30, ZOE.hl, e * -0.5); circle(e * 4, 0, 24, '#FF3D6E'); }, Math.sin(t * 9) * 0.08 * e); };
export function kid(o) {
  const { x, y, s = 1, t = 0, walk = 0, lean = 0, noLegs, sitting } = o;
  if (!noLegs && !sitting) at(x, y, s, () => { const st = Math.sin(walk) * 40; for (const e of [-1, 1]) { line([[e * 46, 400], [e * 54 + st * e, 540]], ZOE.topD, 84); line([[e * 54 + st * e, 540], [e * 54 + st * e, 590]], ZOE.skinD, 46); ell(e * 66 + st * e, 604, 54, 26, ZOE.skin); } }, lean);
  K.person({ ...ZOE, ...o, noLegs: true, hat: o.hat || tails(t), front: () => { for (const [a, b] of [[-60, 270], [30, 330], [-50, 400], [62, 240]]) star(a, b, 17, '#FFFFFF'); o.front && o.front(); } });
}
export const star = (x, y, r, c, rot = 0) => { ctx.beginPath(); for (let i = 0; i < 10; i++) { const R = i % 2 ? r * 0.45 : r, a = i * TAU / 10 - Math.PI / 2 + rot; ctx.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R); } ctx.closePath(); ctx.fillStyle = c; ctx.fill(); };
/** giant bare foot sole-up; origin = heel, toes up */
export function toes(x, y, s, t, rot = 0, wig = 1) { at(x, y, s, () => { const p = (g, c) => { ctx.beginPath(); ctx.moveTo(-92 - g, 420); ctx.bezierCurveTo(-110 - g, 180, -170 - g, 60, -150 - g, -90); ctx.bezierCurveTo(-130, -170 - g, 130, -190 - g, 150 + g, -90); ctx.bezierCurveTo(160 + g, 60, 96 + g, 200, 92 + g, 420); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); }; const T = [[-112, -182, 62], [-22, -214, 46], [46, -208, 41], [102, -186, 37], [148, -148, 32]].map(([a, b, r], i) => [a, b + Math.sin(t * 12 + i * 0.9) * 14 * wig, r]); p(12, INK); T.forEach(([a, b, r]) => circle(a, b, r + 12, INK)); p(0, ZOE.skin); T.forEach(([a, b, r]) => { circle(a, b, r, ZOE.skin); ell(a, b + r * 0.15, r * 0.62, r * 0.55, '#E3A37C'); }); ell(0, -50, 112, 62, '#E3A37C'); ell(4, 300, 62, 74, '#E3A37C'); }, rot); }
/** red lunchbox. open 0..1 lifts the lid; inside = draws content in the lid-less box */
export function lunchbox(x, y, s, rot = 0, tag = 1) { at(x, y, s, () => { ctx.beginPath(); ctx.arc(0, -130, 62, Math.PI, 0); ctx.strokeStyle = INK; ctx.lineWidth = 44; ctx.stroke(); ctx.strokeStyle = '#FFD43B'; ctx.lineWidth = 22; ctx.stroke(); rr(-182, -136, 364, 272, 50); ctx.fillStyle = INK; ctx.fill(); rr(-168, -122, 336, 244, 38); ctx.fillStyle = '#FF3D4E'; ctx.fill(); ctx.save(); ctx.clip(); ctx.fillStyle = '#D11F38'; ctx.fillRect(-180, 66, 360, 80); ctx.restore(); rr(-34, -150, 68, 40, 10); ctx.fillStyle = '#FFD43B'; ctx.fill(); if (tag) at(0, 24, 0.95, () => bunIcon('#FFFFFF')); }, rot); }
export function wallp(c, d, f, fd, y = 1180, k = 'star') { fillAll(c); for (let r = 0; r < 13; r++) for (let q = -1; q < 8; q++) { const X = q * 170 + (r % 2) * 85, Y = r * 130 - 60; if (Y < y) (k === 'star' ? star(X, Y, 24, d, r + q) : circle(X, Y, 18, d)); } ctx.fillStyle = f; ctx.fillRect(-300, y, W + 600, 1600); ctx.fillStyle = fd; ctx.fillRect(-300, y, W + 600, 20); for (let i = 0; i < 6; i++) ctx.fillRect(-300, y + 90 + i * (70 + i * 26), W + 600, 7); }
/** window with night or day sky */
export function wind(x, y, w, h, day = 0) { rr(x - 24, y - 24, w + 48, h + 48, 16); ctx.fillStyle = '#FFFFFF'; ctx.fill(); rr(x, y, w, h, 6); ctx.save(); ctx.fillStyle = day ? '#8BE0FF' : '#2B2280'; ctx.fill(); ctx.clip(); if (day) { circle(x + w * 0.7, y + h * 0.3, w * 0.2, '#FFE14A'); } else { K.moon(x + w * 0.65, y + h * 0.35, w * 0.18); for (let i = 0; i < 9; i++) circle(x + rnd(i) * w, y + rnd(i + 5) * h, 4, '#FFF'); } ctx.restore(); ctx.fillStyle = '#FFF'; ctx.fillRect(x + w / 2 - 7, y, 14, h); ctx.fillRect(x, y + h / 2 - 7, w, 14); }
/** bed seen from the side; the dark gap is under it. (x,y) = top-left of the mattress, w wide, gap g high */
export function sideBed(x, y, w, g, t, { post = 1, quilt = '#FF5C9A', qd = '#E23C7E', dark = '#150B33', drop = 130 } = {}) {
  ctx.fillStyle = dark; ctx.fillRect(x + 20, y + 150, w - 40, g); rr(x, y, w, 190, 50); ctx.fillStyle = '#FFFFFF'; ctx.fill(); rr(x - 10, y + 150, w + 20, 54, 10); ctx.fillStyle = '#B5562D'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(x - 20, y + 30); ctx.quadraticCurveTo(x + w / 2, y - 50, x + w + 20, y + 30); ctx.lineTo(x + w + 20, y + 190 + drop * 0.2); for (let i = 10; i >= 0; i--) ctx.quadraticCurveTo(x + w * (i + 0.5) / 10, y + 200 + drop, x + w * i / 10 - (i ? 0 : 20), y + 150 + drop * 0.4); ctx.closePath(); ctx.fillStyle = quilt; ctx.fill(); ctx.save(); ctx.clip(); for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) star(x + i * 140 + (j % 2) * 70, y + 10 + j * 80, 24, 'rgba(255,255,255,0.35)', i); ctx.fillStyle = qd; ctx.fillRect(x - 30, y + 170, w + 60, 14); ctx.restore();
  if (post) for (const X of [x + 20, x + w - 70]) { rr(X - 8, y + 180, 66, g - 22, 10); ctx.fillStyle = INK; ctx.fill(); rr(X, y + 186, 50, g - 38, 6); ctx.fillStyle = '#C9683A'; ctx.fill(); }
}
export function sock(x, y, s, rot, c = '#19C2B2') { at(x, y, s, () => { const p = () => { ctx.beginPath(); ctx.moveTo(-50, -150); ctx.lineTo(50, -150); ctx.lineTo(50, 30); ctx.quadraticCurveTo(150, 50, 150, 100); ctx.quadraticCurveTo(140, 150, 40, 140); ctx.quadraticCurveTo(-60, 130, -50, 20); ctx.closePath(); }; p(); ctx.strokeStyle = INK; ctx.lineWidth = 24; ctx.stroke(); ctx.fillStyle = c; ctx.fill(); ctx.save(); p(); ctx.clip(); ctx.fillStyle = '#FFF'; for (let i = 0; i < 4; i++) ctx.fillRect(-60, -150 + i * 60, 130, 26); ctx.restore(); }, rot); }
/** scared vacuum cleaner */
export function vac(x, y, s, t, rot = 0) { at(x, y, s, () => { line([[60, -60], [180, -460]], INK, 54); line([[60, -60], [180, -460]], '#3B3F72', 30); rr(150, -560, 130, 110, 40); ctx.fillStyle = INK; ctx.fill(); rr(-190, -170, 340, 280, 90); ctx.fillStyle = INK; ctx.fill(); rr(-174, -154, 308, 248, 76); ctx.fillStyle = '#2FD07A'; ctx.fill(); rr(-240, 90, 440, 90, 30); ctx.fillStyle = INK; ctx.fill(); rr(-224, 104, 408, 62, 20); ctx.fillStyle = '#FF8A1F'; ctx.fill(); for (const e of [-1, 1]) { circle(-20 + e * 62, -50, 50, INK); circle(-20 + e * 62, -50, 41, '#FFF'); circle(-20 + e * 62 + Math.sin(t * 20) * 8, -40, 12, INK); } ell(-20, 44, 40, 28 + Math.sin(t * 30) * 5, INK); }, rot); }
/** little house; s=1 is about 560 wide; origin bottom centre */
export function house(x, y, s, { lit = 1, c = '#FF8A5C', roof = '#3C4FD0' } = {}) { at(x, y, s, () => { rr(-262, -402, 524, 402, 12); ctx.fillStyle = INK; ctx.fill(); rr(-250, -390, 500, 390, 6); ctx.fillStyle = c; ctx.fill(); poly([[-340, -370], [0, -660], [340, -370]], INK); poly([[-300, -384], [0, -638], [300, -384]], roof); rr(-58, -180, 116, 180, 10); ctx.fillStyle = INK; ctx.fill(); rr(-46, -168, 92, 168, 6); ctx.fillStyle = '#FFD43B'; ctx.fill(); circle(26, -84, 8, INK); for (const e of [-1, 1]) { rr(e * 155 - 58, -326, 116, 112, 8); ctx.fillStyle = INK; ctx.fill(); rr(e * 155 - 46, -314, 92, 88, 4); ctx.fillStyle = lit ? '#FFF3A8' : '#33207A'; ctx.fill(); ctx.fillStyle = INK; ctx.fillRect(e * 155 - 5, -314, 10, 88); } }); }
export const spark = (x, y, R, t, n = 7, c = '#FFF') => { for (let i = 0; i < n; i++) { const a = i / n * TAU + t, k = 0.7 + 0.3 * Math.sin(t * 9 + i * 2); star(x + Math.cos(a) * R, y + Math.sin(a) * R * 0.9, 26 * k, c, t * 3 + i); } };
