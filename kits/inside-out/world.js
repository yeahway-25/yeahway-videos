// Screaming Sun kit: sun with a face, person rig, skies, city. Flat shapes, own lead (long violet hair, teal hoodie).
import { ctx, W, H, TAU, clamp, lerp, eo, eio, eob, rnd, rr, circle, ell, line, fillAll } from './core/lib.js';
export const P = { hair: '#7B3FE4', hairD: '#5A28B8', hairL: '#A070FF', skin: '#C98A62', skinD: '#AD6F4A', teal: '#14B8A6', tealD: '#0E8F84', jean: '#27406B', ink: '#1C1430' };
const poly = (pts, fill) => { ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p))); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); };
export { poly };
export function grad(y0, y1, stops) { const g = ctx.createLinearGradient(0, y0, 0, y1); stops.forEach(([o, c]) => g.addColorStop(o, c)); ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600); }
export const at = (x, y, s, f, r = 0) => { ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.scale(s, s); f(); ctx.restore(); };

// ── SUN ── m: mouth 0..1, dead 0..1 (turns to coal), eyes 'rage'|'wide'|'calm'|'x', look [dx,dy]
export function sun(x, y, r, { m = 1, dead = 0, eyes = 'rage', t = 0, look = [0, 0], tilt = 0, glow = 1 } = {}) {
  const mix = (a, b) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], dead))).join(',')})`; };
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); ctx.scale(r / 100, r / 100);
  if (glow * (1 - dead) > 0.02) { const g = ctx.createRadialGradient(0, 0, 90, 0, 0, 230); g.addColorStop(0, `rgba(255,214,90,${0.75 * glow * (1 - dead)})`); g.addColorStop(1, 'rgba(255,214,90,0)'); ctx.fillStyle = g; ctx.fillRect(-240, -240, 480, 480); }
  // flames
  const layers = [[1.42, '#FF5A1F', 18, 1.1], [1.27, '#FF8A1F', 22, -1.4], [1.13, '#FFB52E', 26, 1.8]];
  for (const [R, col, n, sp] of layers) {
    ctx.beginPath();
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * TAU + t * 0.12 * Math.sign(sp), a2 = a + TAU / n / 2, k = (1 - dead) * (0.72 + 0.28 * Math.sin(t * 9 * Math.abs(sp) + i * 2.4) + 0.18 * m), rr2 = 98 + (R * 100 - 98) * k;
      if (!i) ctx.moveTo(Math.cos(a) * 97, Math.sin(a) * 97); else ctx.quadraticCurveTo(Math.cos(a - 0.08) * 104, Math.sin(a - 0.08) * 104, Math.cos(a) * 97, Math.sin(a) * 97);
      ctx.quadraticCurveTo(Math.cos(a2 - 0.09) * (rr2 * 0.86), Math.sin(a2 - 0.09) * (rr2 * 0.86), Math.cos(a2 + 0.1) * rr2, Math.sin(a2 + 0.1) * rr2);
    }
    ctx.closePath(); ctx.fillStyle = mix(col, '#2A2338'); ctx.fill();
  }
  circle(0, 0, 100, mix('#FFC93C', '#3B3350'));
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 100, 0, TAU); ctx.clip();
  for (let i = 0; i < 26; i++) { const a = rnd(i) * TAU, d = 20 + rnd(i + 50) * 80; ell(Math.cos(a) * d + Math.sin(t * 2 + i) * 2, Math.sin(a) * d, 9 + rnd(i + 9) * 10, 6 + rnd(i + 3) * 7, mix(i % 2 ? '#FFD968' : '#FFBC2B', i % 2 ? '#463D5C' : '#332B45'), rnd(i) * 3); }
  ctx.beginPath(); ctx.arc(0, 0, 100, 0, TAU); ctx.arc(-16, -16, 104, 0, TAU, true); ctx.fillStyle = mix('#F28A1C', '#241D33'); ctx.fill();
  ctx.restore();
  const [lx, ly] = look; ctx.translate(lx, ly);
  ell(-62, 8, 17, 11, mix('#FF7A45', '#3B3350')); ell(62, 8, 17, 11, mix('#FF7A45', '#3B3350'));
  // eyes
  const ink = '#2B1220';
  for (const s of [-1, 1]) {
    if (eyes === 'rage') { circle(s * 36, -34, 19, '#FFFFFF'); circle(s * 33 + lx * 0.4, -28 + ly * 0.4, 7, ink); ctx.beginPath(); ctx.moveTo(s * 62, -66); ctx.lineTo(s * 10, -42); ctx.lineTo(s * 14, -58); ctx.closePath(); poly([[s * 66, -64], [s * 60, -78], [s * 10, -54], [s * 14, -40]], mix('#B8330F', '#1B1528')); }
    else if (eyes === 'wide') { circle(s * 36, -34, 21, '#FFFFFF'); circle(s * 36, -34, 5, ink); line([[s * 20, -68], [s * 52, -72]], mix('#B8330F', '#1B1528'), 9); }
    else if (eyes === 'calm') { ctx.beginPath(); ctx.arc(s * 36, -34, 14, 0.15, Math.PI - 0.15); ctx.strokeStyle = ink; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.stroke(); }
    else { line([[s * 26, -44], [s * 46, -24]], '#120C1E', 8); line([[s * 46, -44], [s * 26, -24]], '#120C1E', 8); }
  }
  // mouth
  if (m > 0.05) {
    const jit = Math.sin(t * 60) * 1.4 * m, w = lerp(20, 58, m), h = lerp(6, 76, m) + jit, top = -10;
    const mp = () => { ctx.beginPath(); ctx.moveTo(-w * 0.9, top + 6); ctx.quadraticCurveTo(0, top - 12, w * 0.9, top + 6); ctx.bezierCurveTo(w * 1.15, top + h * 0.6, w * 0.8, top + h * 1.12, 0, top + h * 1.12); ctx.bezierCurveTo(-w * 0.8, top + h * 1.12, -w * 1.15, top + h * 0.6, -w * 0.9, top + 6); ctx.closePath(); };
    mp(); ctx.fillStyle = dead > 0.5 ? '#0B0714' : '#5A0F1E'; ctx.fill(); ctx.save(); mp(); ctx.clip();
    if (dead < 0.6) {
      ell(0, top + h * 1.02, w * 0.72, h * 0.42, '#E8425A'); ell(0, top + h * 0.95, w * 0.12, h * 0.25, '#C42A44');
      ell(0, top + h * 0.34, w * 0.11, h * 0.17 + Math.sin(t * 50) * 2, '#E8425A'); }
    ctx.fillStyle = dead > 0.5 ? '#5B5470' : '#FFFFFF'; for (let i = -3; i <= 2; i++) { rr(i * w * 0.32 + 1, top - 12, w * 0.3, 12 + h * 0.13, 4); ctx.fill(); }
    ctx.restore(); mp(); ctx.strokeStyle = mix('#C4460F', '#1B1528'); ctx.lineWidth = 5; ctx.stroke();
  } else { ctx.beginPath(); ctx.arc(0, 8, 24, 0.3, Math.PI - 0.3); ctx.strokeStyle = ink; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.stroke(); }
  ctx.restore();
}
/** scream rings: thick arcs leaving (x,y) in direction ang */
export function waves(x, y, ang, t, { r0 = 120, r1 = 1100, n = 6, spread = 0.75, col = '#FFFFFF', a = 0.5, w = 26, sp = 1.4 } = {}) {
  ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = col;
  for (let i = 0; i < n; i++) { const k = ((i / n + t * sp) % 1); ctx.globalAlpha = a * Math.sin(Math.PI * Math.min(1, k * 1.15)); ctx.lineWidth = w * (0.4 + k); ctx.beginPath(); for (let j = -14; j <= 14; j++) { const q = ang + (j / 14) * spread, R = lerp(r0, r1, k) + Math.sin(j * 0.9 + t * 40) * 6; const px = x + Math.cos(q) * R, py = y + Math.sin(q) * R; j === -14 ? ctx.moveTo(px, py) : ctx.lineTo(px, py); } ctx.stroke(); }
  ctx.restore();
}
export function word(txt, x, y, size, fill, rot = 0, sc = 1, stroke = P.ink) { if (sc <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.font = `900 ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; if (stroke) { ctx.lineWidth = size * 0.2; ctx.strokeStyle = stroke; ctx.strokeText(txt, 0, 0); } ctx.fillStyle = fill; ctx.fillText(txt, 0, 0); ctx.restore(); }

// ── PERSON ── origin = centre of the head (r 120). hands are targets in local units.
export function person(o) {
  const { x, y, s = 1, tilt = 0, lean = 0, skin = P.skin, skinD = P.skinD, hair = 'long', hc = P.hair, hd = P.hairD, hl = P.hairL, top = P.teal, topD = P.tealD, legs = P.jean, hl2, hL = [-150, 420], hR = [150, 420], eyes = 'n', mouth = 'smile', brow = 0, wind = [0, 0], t = 0, look = [0, 0], front, behind, noLegs = false, sleeve = true, bendL = -1, bendR = 1, muffs, hood = true, walk = 0 } = o;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(lean);
  const [wx, wy] = wind, W0 = clamp(Math.hypot(wx, wy)), blow = (i, k) => Math.sin(t * 26 + i * 1.7) * 26 * W0 * k + Math.sin(t * 2.2 + i) * 5 * k;
  if (hair === 'long') for (let i = 0; i < 9; i++) { // back strands: hang down, or stream with the wind
    const u = (i - 4) / 4, rx = u * 105, ry = -40 - (1 - Math.abs(u)) * 60, ex = lerp(u * 165, wx * (520 + rnd(i) * 190) + (Math.abs(wx) < 0.5 ? u * 330 : 0), W0) + blow(i, 1), ey = lerp(290 + rnd(i) * 40, wy * (420 + rnd(i + 4) * 120) + u * (Math.abs(wx) > 0.5 ? 230 : 0), W0) + blow(i + 3, 0.7);
    const mx = lerp(u * 175, ex * 0.45 + u * 90, W0), my = lerp(60, ey * 0.35 - 40, W0);
    const dd = Math.hypot(ex - rx, ey - ry) || 1, nx = -(ey - ry) / dd, ny = (ex - rx) / dd, w1 = 40, w2 = 50; ctx.beginPath(); ctx.moveTo(rx + nx * w1, ry + ny * w1); ctx.quadraticCurveTo(mx + nx * w2, my + ny * w2, ex, ey); ctx.quadraticCurveTo(mx - nx * w2, my - ny * w2, rx - nx * w1, ry - ny * w1); ctx.closePath(); ctx.fillStyle = [hd, hc, hl][i % 3 === 0 ? 0 : i % 3 === 1 ? 1 : (i % 2 ? 1 : 2)]; ctx.fill(); }
  if (behind) behind();
  if (!noLegs) { const st = Math.sin(walk) * 46; line([[-48, 410], [-52 - st, 590], [-54 - st * 1.4, 760]], legs, 74); line([[48, 410], [52 + st, 590], [54 + st * 1.4, 760]], legs, 74); rr(-112 - st * 1.4, 745, 100, 48, 22); ctx.fillStyle = '#FFFFFF'; ctx.fill(); rr(12 + st * 1.4, 745, 100, 48, 22); ctx.fill(); }
  // torso
  line([[0, 90], [0, 170]], skinD, 66);
  ctx.beginPath(); ctx.moveTo(-70, 148); ctx.bezierCurveTo(-140, 160, -128, 260, -120, 430); ctx.quadraticCurveTo(0, 462, 120, 430); ctx.bezierCurveTo(128, 260, 140, 160, 70, 148); ctx.quadraticCurveTo(0, 190, -70, 148); ctx.closePath(); ctx.fillStyle = top; ctx.fill();
  ctx.save(); ctx.clip(); ctx.beginPath(); ctx.moveTo(50, 120); ctx.quadraticCurveTo(96, 300, 58, 480); ctx.lineTo(200, 480); ctx.lineTo(200, 120); ctx.fillStyle = topD; ctx.fill(); ctx.restore();
  if (hood) { ctx.beginPath(); ctx.moveTo(-82, 150); ctx.quadraticCurveTo(0, 232, 82, 150); ctx.quadraticCurveTo(0, 196, -82, 150); ctx.fillStyle = topD; ctx.fill(); line([[-26, 196], [-30, 268]], '#FFFFFF', 7); line([[26, 196], [30, 260]], '#FFFFFF', 7); }
  if (front) front();
  // head
  ctx.save(); ctx.rotate(tilt);
  ell(-116, 10, 26, 34, skin); ell(116, 10, 26, 34, skinD);
  ell(0, 0, 118, 122, skin); ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, 118, 122, 0, 0, TAU); ctx.clip(); ctx.beginPath(); ctx.ellipse(0, 0, 118, 122, 0, 0, TAU); ctx.ellipse(-24, -14, 124, 126, 0, 0, TAU, true); ctx.fillStyle = skinD; ctx.fill(); ctx.restore();
  const [lx, ly] = look;
  ell(-66, 38, 22, 14, '#E8785A'); ell(66, 38, 22, 14, '#E8785A');
  for (const q of [-1, 1]) { const ex = q * 44 + lx * 0.5, ey = 2 + ly * 0.5;
    if (eyes === 'n') { ell(ex, ey, 15, 19, '#1C1430'); circle(ex - 5, ey - 7, 6, '#FFFFFF'); }
    else if (eyes === 'wide') { ell(ex, ey, 31, 35, '#FFFFFF'); circle(ex + lx * 0.4, ey + ly * 0.4, 11, '#1C1430'); circle(ex - 4 + lx * 0.4, ey - 5 + ly * 0.4, 4, '#FFFFFF'); }
    else if (eyes === 'squeeze') { line([[ex + q * 24, ey - 22], [ex - q * 16, ey], [ex + q * 24, ey + 22]], '#1C1430', 12); }
    else if (eyes === 'calm') { ctx.beginPath(); ctx.arc(ex, ey - 4, 20, 0.2, Math.PI - 0.2); ctx.strokeStyle = '#1C1430'; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.stroke(); }
    else if (eyes === 'happy') { ctx.beginPath(); ctx.arc(ex, ey + 10, 20, Math.PI + 0.2, -0.2); ctx.strokeStyle = '#1C1430'; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.stroke(); }
    else if (eyes === 'flat') { ell(ex, ey + 4, 15, 15, '#1C1430'); line([[ex - 24, ey - 12], [ex + 24, ey - 12]], '#1C1430', 10); }
    if (eyes !== 'flat') line([[ex - 22, ey - 44 - brow * 16 + (q < 0 ? 0 : 0) - (brow < 0 ? q * -10 : 0)], [ex + 22, ey - 44 - brow * 16 - (brow < 0 ? q * 10 : 0)]], hd, 11); }
  const my = 62 + ly * 0.5, mx = lx * 0.5;
  if (mouth === 'smile') { ctx.beginPath(); ctx.arc(mx, my - 14, 28, 0.35, Math.PI - 0.35); ctx.strokeStyle = '#5A1E2A'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.stroke(); }
  else if (mouth === 'flat') line([[mx - 24, my], [mx + 24, my]], '#5A1E2A', 9);
  else if (mouth === 'wobble') { ctx.beginPath(); for (let i = 0; i <= 12; i++) { const px = mx - 36 + i * 6, py = my + Math.sin(i * 1.6 + t * 20) * 7; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.strokeStyle = '#5A1E2A'; ctx.lineWidth = 9; ctx.stroke(); }
  else if (mouth === 'o') { ell(mx, my + 2, 18, 22, '#5A1E2A'); ell(mx, my + 12, 11, 8, '#E8425A'); }
  else if (mouth === 'yell') { ell(mx, my + 6, 42, 38 + Math.sin(t * 40) * 3, '#5A1E2A'); ell(mx, my + 28, 26, 14, '#E8425A'); rr(mx - 26, my - 26, 52, 13, 5); ctx.fillStyle = '#FFFFFF'; ctx.fill(); }
  else if (mouth === 'grin') { ctx.beginPath(); ctx.moveTo(mx - 38, my - 12); ctx.quadraticCurveTo(mx, my - 4, mx + 38, my - 12); ctx.quadraticCurveTo(mx + 26, my + 32, mx, my + 32); ctx.quadraticCurveTo(mx - 26, my + 32, mx - 38, my - 12); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.strokeStyle = '#5A1E2A'; ctx.lineWidth = 7; ctx.stroke(); }
  // hair front
  ctx.fillStyle = hc;
  if (hair === 'long') { ctx.beginPath(); ctx.moveTo(-126, 6); ctx.bezierCurveTo(-140, -170, 140, -170, 126, 6); ctx.bezierCurveTo(112, -60, 74, -84, 20, -92); ctx.bezierCurveTo(-20, -60, -92, -62, -126, 6); ctx.fill(); ctx.beginPath(); ctx.ellipse(-34, -104, 46, 12, -0.3, 0, TAU); ctx.fillStyle = hl; ctx.fill(); }
  else if (hair === 'short') { ctx.beginPath(); ctx.moveTo(-124, -10); ctx.bezierCurveTo(-150, -190, 150, -190, 124, -10); ctx.quadraticCurveTo(104, -72, 40, -78); ctx.quadraticCurveTo(-60, -66, -96, -72); ctx.quadraticCurveTo(-112, -50, -124, -10); ctx.fill(); ell(-30, -118, 40, 10, hl, -0.2); }
  else if (hair === 'curly') { for (let i = 0; i < 11; i++) { const a = Math.PI + (i / 10) * Math.PI; circle(Math.cos(a) * 112 + wx * 30 * rnd(i), Math.sin(a) * 106 - 18, 44, i % 2 ? hc : hd); } ell(0, -92, 96, 36, hc); }
  else if (hair === 'bun') { circle(0, -158, 50, hd); ctx.fillStyle = hc; ctx.beginPath(); ctx.moveTo(-124, -6); ctx.bezierCurveTo(-140, -170, 140, -170, 124, -6); ctx.quadraticCurveTo(80, -80, 0, -84); ctx.quadraticCurveTo(-80, -80, -124, -6); ctx.fill(); }
  else if (hair === 'bald') { ell(-112, -20, 24, 44, hc); ell(112, -20, 24, 44, hd); ell(-40, -88, 26, 12, 'rgba(255,255,255,0.45)', -0.4); }
  else if (hair === 'baby') { ctx.beginPath(); ctx.moveTo(-8, -112); ctx.bezierCurveTo(-30, -170, 40, -176, 24, -130); ctx.strokeStyle = hc; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.stroke(); }
  if (o.stache) { ctx.beginPath(); ctx.moveTo(0, 34); ctx.bezierCurveTo(30, 18, 70, 34, 78, 60); ctx.bezierCurveTo(50, 58, 20, 62, 0, 48); ctx.bezierCurveTo(-20, 62, -50, 58, -78, 60); ctx.bezierCurveTo(-70, 34, -30, 18, 0, 34); ctx.fillStyle = hd; ctx.fill(); }
  if (o.glasses) { ctx.strokeStyle = '#1C1430'; ctx.lineWidth = 8; for (const q of [-1, 1]) { ctx.beginPath(); ctx.arc(q * 44, 2, 36, 0, TAU); ctx.stroke(); } line([[-8, 0], [8, 0]], '#1C1430', 8); }
  if (muffs) { ctx.beginPath(); ctx.arc(0, -10, 134, Math.PI + 0.1, -0.1); ctx.strokeStyle = '#1C1430'; ctx.lineWidth = 16; ctx.stroke(); for (const q of [-1, 1]) { rr(q * 128 - 30, -36, 60, 92, 28); ctx.fillStyle = muffs; ctx.fill(); rr(q * 128 - 30, -36, 24, 92, [28, 0, 0, 28]); ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fill(); } }
  if (o.hat) o.hat();
  ctx.restore();
  // arms
  const arm = (sx, [hx, hy], b, col) => { const x0 = sx * 104, y0 = 206, mx2 = (x0 + hx) / 2, my2 = (y0 + hy) / 2, dx = hx - x0, dy = hy - y0, d = Math.hypot(dx, dy) || 1, k = Math.sqrt(Math.max(0, 1 - Math.min(1, d / 330) ** 2)) * 150 * b, ex = mx2 - (dy / d) * k * -1, ey = my2 + (dx / d) * k * -1;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(ex, ey, hx, hy); ctx.lineCap = 'round'; ctx.strokeStyle = skin; ctx.lineWidth = 44; ctx.stroke();
    if (sleeve) { ctx.save(); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(ex, ey, hx, hy); ctx.setLineDash([Math.max(60, d * 0.8 + Math.abs(k) * 0.5), 2000]); ctx.strokeStyle = col; ctx.lineWidth = 60; ctx.lineCap = 'round'; ctx.stroke(); ctx.restore(); }
    circle(hx, hy, 34, skin); circle(hx - 8, hy - 8, 14, 'rgba(255,255,255,0.14)'); };
  if (!o.noL) arm(-1, hL, bendL, top); if (!o.noR) arm(1, hR, bendR, topD.startsWith('rgba') ? top : topD);
  if (o.held) o.held();
  ctx.restore();
}
export const girl = (o) => person(o);

// ── CITY / GROUND ──
export function skyline(y, t, { col = ['#E8743B', '#D45B2E', '#B8431F'], win = '#FFD98A', lit = 1, wob = 0, seed = 0, h = 1 } = {}) {
  for (let L = 0; L < 2; L++) for (let i = 0; i < 8; i++) { const w = 150 + rnd(i + seed + L * 9) * 70, bx = -80 + i * 165 + L * 60, hh = (260 + rnd(i * 3 + seed + L * 7) * 330) * h * (L ? 0.72 : 1);
    ctx.save(); ctx.translate(bx + w / 2, y); ctx.transform(1, 0, Math.sin(t * 22 + i) * 0.02 * wob + wob * 0.05 * Math.sign(bx + w / 2 - 540), 1, 0, 0); rr(-w / 2, -hh, w, hh + 60, [14, 14, 0, 0]); ctx.fillStyle = col[L]; ctx.fill(); ctx.fillStyle = col[2]; ctx.globalAlpha = 0.35; ctx.fillRect(w / 2 - 26, -hh + 12, 26, hh); ctx.globalAlpha = 1;
    for (let r = 0; r < hh / 74 - 1; r++) for (let c = 0; c < 3; c++) if (rnd(i * 31 + r * 7 + c + L * 13 + seed) < 0.72) { rr(-w / 2 + 20 + c * (w - 46) / 3, -hh + 34 + r * 74, 26, 38, 5); ctx.fillStyle = win; ctx.globalAlpha = lit; ctx.fill(); ctx.globalAlpha = 1; }
    ctx.restore(); }
}
export function ground(y, c1, c2) { ctx.fillStyle = c1; ctx.fillRect(-300, y, W + 600, 1400); ctx.fillStyle = c2; ctx.fillRect(-300, y, W + 600, 26); for (let i = -1; i < 7; i++) { ctx.beginPath(); const x = i * 220; ctx.moveTo(x, y + 26); ctx.lineTo((x - 540) * 1.8 + 540, y + 700); ctx.strokeStyle = c2; ctx.lineWidth = 8; ctx.stroke(); } }
export function stars(n, t, y1 = 1300, col = '#FFFFFF') { for (let i = 0; i < n; i++) { ctx.globalAlpha = 0.45 + 0.5 * Math.sin(t * 2 + i * 2.1) ** 2; circle(rnd(i + 0.3) * 1240 - 80, rnd(i + 77) * y1 - 60, 2.5 + rnd(i + 5) * 5, col); } ctx.globalAlpha = 1; }
export const DAY = () => grad(-100, 1500, [[0, '#FF9A3D'], [0.45, '#FFC24D'], [1, '#FFE9A8']]);
export const NIGHT = () => grad(-100, 1600, [[0, '#120B3A'], [0.55, '#33207A'], [1, '#6A3FA8']]);
export const SPACE = () => grad(-100, 1900, [[0, '#140B33'], [0.6, '#1E1450'], [1, '#2B1A66']]);
export const VOID = () => grad(-100, 1900, [[0, '#07040F'], [0.6, '#0D0820'], [1, '#170E30']]);
export function moon(x, y, r) { circle(x, y, r * 1.35, 'rgba(255,255,255,0.08)'); circle(x, y, r, '#F5EFD8'); circle(x - r * 0.3, y - r * 0.2, r * 0.2, '#DDD3B4'); circle(x + r * 0.35, y + r * 0.3, r * 0.14, '#DDD3B4'); circle(x + r * 0.15, y - r * 0.45, r * 0.1, '#DDD3B4'); }
/** Earth with a face */
export function earth(x, y, r, { t = 0, eyes = 'n', mouth = 'smile', dark = 0, squash = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(r / 100 * (1 + squash), r / 100 * (1 - squash)); circle(0, 0, 112, 'rgba(120,210,255,0.22)'); circle(0, 0, 100, '#2E8BE6');
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 100, 0, TAU); ctx.clip();
  ell(-60, -50, 46, 34, '#46C06B', 0.4); ell(-40, -72, 40, 22, '#46C06B'); ell(66, 18, 34, 52, '#46C06B', 0.3); ell(-50, 74, 44, 26, '#46C06B', -0.3); ell(40, -78, 30, 16, '#46C06B');
  ctx.beginPath(); ctx.arc(0, 0, 100, 0, TAU); ctx.arc(-16, -18, 106, 0, TAU, true); ctx.fillStyle = 'rgba(16,20,90,0.35)'; ctx.fill(); if (dark) { ctx.fillStyle = `rgba(8,4,24,${dark})`; ctx.fillRect(-110, -110, 220, 220); } ctx.restore();
  for (const s of [-1, 1]) { if (eyes === 'n') { ell(s * 28, -8, 9, 12, '#0E1238'); circle(s * 28 - 3, -12, 4, '#FFF'); } else if (eyes === 'wide') { circle(s * 28, -10, 19, '#FFF'); circle(s * 28, -10, 6, '#0E1238'); } else { line([[s * 42, -20], [s * 20, -8], [s * 42, 4]], '#0E1238', 7); } }
  if (mouth === 'smile') { ctx.beginPath(); ctx.arc(0, 14, 16, 0.3, Math.PI - 0.3); ctx.strokeStyle = '#0E1238'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.stroke(); } else if (mouth === 'yell') { ell(0, 34, 22, 20, '#0E1238'); ell(0, 45, 14, 8, '#E8425A'); } else { ell(0, 28, 9, 11, '#0E1238'); }
  ctx.restore();
}
export function cup(x, y, s, rot = 0) { at(x, y, s, () => { poly([[-44, -56], [44, -56], [34, 66], [-34, 66]], '#FFFFFF'); poly([[-41, -20], [41, -20], [37, 34], [-37, 34]], '#E8425A'); poly([[16, -56], [44, -56], [34, 66], [14, 66]], 'rgba(60,20,60,0.18)'); rr(-52, -76, 104, 24, 10); ctx.fillStyle = '#4A2A1A'; ctx.fill(); }, rot); }
export function pill(txt, x, y, size, bg, fg, sc = 1, rot = 0) { if (sc <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(txt).width + size * 1.1, h = size * 1.6; rr(-w / 2 + 6, -h / 2 + 9, w, h, h * 0.3); ctx.fillStyle = 'rgba(20,8,40,0.35)'; ctx.fill(); rr(-w / 2, -h / 2, w, h, h * 0.3); ctx.fillStyle = bg; ctx.fill(); ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, 0, size * 0.05); ctx.restore(); }
export function bird(x, y, s, { t = 0, sing = 0, col = '#2F9BE8', cd = '#1D74BA', flip = 1, shrug = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * flip, s); line([[-14, 78], [-14, 112]], '#E08A1E', 9); line([[18, 78], [18, 112]], '#E08A1E', 9);
  poly([[-70, 20], [-150, -10], [-140, 40], [-70, 60]], cd); ell(0, 20, 84, 74, col); circle(34, -56, 58, col); ell(18, 40, 50, 46, '#FFE3B0');
  ell(-26, 22 - shrug * 26, 46, 26, cd, -0.5 - shrug); circle(50, -66, 13, '#FFF'); circle(54, -66, 7, '#1C1430');
  poly([[86, -64 - sing * 12], [140, -56 - sing * 30], [88, -46]], '#FFB52E'); poly([[86, -50], [130, -40 + sing * 20], [80, -34]], '#E08A1E');
  poly([[20, -108], [0, -150], [44, -112]], cd); ctx.restore(); }
export function note(x, y, s, col) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ell(0, 0, 20, 15, col, -0.4); line([[17, -4], [17, -70]], col, 8); line([[17, -70], [42, -56]], col, 12); ctx.restore(); }
