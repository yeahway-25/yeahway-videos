// The last fart: green cloud guy with a hard hat, a dog with a halo, balloon-bellied people, rocket, moon, belly door (flat 2D).
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line, fillAll } from './core/lib.js';
import * as K from './world.js';
const { at, poly, word } = K;
export const INK = '#22163F', G = '#8FE03A', GD = '#5FB51E', GL = '#C4F77A';
const limb = (a, b, bend, w, col) => { const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, k = 55 * bend; ctx.beginPath(); ctx.moveTo(...a); ctx.quadraticCurveTo(mx - dy / d * k, my + dx / d * k, ...b); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.stroke(); };
export const oline = (a, b, bend, w, col) => { limb(a, b, bend, w + 16, INK); limb(a, b, bend, w, col); };
/** the little guy. origin = centre of the cloud, about 400 wide. eyes n wide half calm happy wink · mouth smile flat smirk talk yell o · hat: hard hat, shades, vest */
export function gas(o) {
  const { x, y, s = 1, rot = 0, sq = 0, t = 0, eyes = 'n', mouth = 'smile', look = [0, 0], hL = [-250, 130], hR = [250, 130], fL = [-70, 300], fR = [70, 300], bL = 1, bR = -1, hat = 1, shades = 0, vest = 1, noLegs, noArms, held, brow = 0 } = o;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * (1 + sq), s * (1 - sq));
  if (!noLegs) for (const [e, f] of [[-1, fL], [1, fR]]) { oline([e * 60, 120], f, e * -0.3, 30, GD); ell(f[0] + e * 16, f[1] + 8, 56, 34, INK); ell(f[0] + e * 16, f[1] + 6, 46, 24, '#FF8A1F'); }
  // tail wisp
  const P = [[0, 20, 150], [-120, 50, 92], [122, 46, 96], [-84, -60, 100], [88, -66, 98], [0, -96, 104], [-60, 110, 80], [66, 112, 82]].map(([a, b, r], i) => [a + Math.sin(t * 5 + i * 2) * 5, b + Math.cos(t * 6 + i) * 5, r + Math.sin(t * 7 + i * 1.7) * 4]);
  for (const [a, b, r] of P) circle(a, b, r + 10, INK); for (const [a, b, r] of P) circle(a, b, r, G);
  ctx.save(); ctx.beginPath(); for (const [a, b, r] of P) { ctx.moveTo(a + r, b); ctx.arc(a, b, r, 0, TAU); } ctx.clip(); ell(40, 210, 260, 80, GD); ell(-110, -80, 40, 60, GL, 0.5);
  if (vest) { poly([[-260, 96], [260, 96], [260, 142], [-260, 142]], '#FF7A1A'); poly([[-260, 110], [260, 110], [260, 126], [-260, 126]], '#FFF3B0'); } ctx.restore();
  const [gx, gy] = look;
  for (const e of [-1, 1]) { const ex = e * 62, ey = -26; ell(e * 116, 36, 30, 18, 'rgba(255,90,120,0.6)');
    if (shades) continue;
    if (eyes === 'happy' || (eyes === 'wink' && e < 0)) { ctx.beginPath(); ctx.arc(ex, ey + 14, 32, Math.PI + 0.1, -0.1); ctx.strokeStyle = INK; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.stroke(); }
    else if (eyes === 'calm') { ctx.beginPath(); ctx.arc(ex, ey - 8, 32, 0.15, Math.PI - 0.15); ctx.strokeStyle = INK; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.stroke(); }
    else { ell(ex, ey, 54, 60, INK); ell(ex, ey, 46, 52, '#FFFFFF'); const r = eyes === 'wide' ? 14 : 22; circle(ex + gx, ey + gy, r, INK); circle(ex + gx - r * 0.35, ey + gy - r * 0.4, r * 0.36, '#FFF');
      if (eyes === 'half') { ctx.save(); ctx.beginPath(); ctx.ellipse(ex, ey, 50, 56, 0, 0, TAU); ctx.clip(); ctx.fillStyle = GD; ctx.fillRect(ex - 60, ey - 74, 120, 66); ctx.restore(); line([[ex - 50, ey - 8], [ex + 50, ey - 8]], INK, 9); } } }
  if (shades) { for (const e of [-1, 1]) { rr(e * 66 - 62, -70, 124, 88, [14, 14, 44, 44]); ctx.fillStyle = INK; ctx.fill(); poly([[e * 66 - 34, -60], [e * 66 - 8, -60], [e * 66 - 36, 0], [e * 66 - 50, -20]], 'rgba(255,255,255,0.4)'); } line([[-160, -58], [160, -58]], INK, 16); }
  const my = 66;
  if (mouth === 'flat') line([[-30, my], [30, my]], INK, 14);
  else if (mouth === 'smile') { ctx.beginPath(); ctx.arc(0, my - 30, 40, 0.3, Math.PI - 0.3); ctx.strokeStyle = INK; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.stroke(); }
  else if (mouth === 'smirk') { ctx.beginPath(); ctx.moveTo(-36, my + 4); ctx.quadraticCurveTo(16, my + 20, 46, my - 22); ctx.strokeStyle = INK; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.stroke(); }
  else if (mouth === 'o') ell(0, my, 20, 24, INK);
  else { const h = mouth === 'yell' ? 42 : 10 + 24 * Math.abs(Math.sin(t * 13)); ell(0, my, 44, h, INK); if (h > 18) ell(0, my + h * 0.5, 24, h * 0.35, '#FF5A6E'); }
  if (hat) { ctx.beginPath(); ctx.arc(0, -126, 118, Math.PI, 0); ctx.closePath(); ctx.fillStyle = '#FFC81F'; ctx.strokeStyle = INK; ctx.lineWidth = 18; ctx.lineJoin = 'round'; ctx.stroke(); ctx.fill(); rr(-160, -142, 320, 40, 20); ctx.stroke(); ctx.fillStyle = '#FFDD57'; ctx.fill(); word('FART', 0, -182, 60, INK, 0, 1, null); }
  if (!noArms) for (const [e, h, b] of [[-1, hL, bL], [1, hR, bR]]) { const a = [e * 176, 60]; oline(a, h, b, 30, GD); circle(h[0], h[1], 40, INK); circle(h[0], h[1], 32, '#FFFFFF'); }
  if (held) held();
  ctx.restore();
}
/** puff of gas */
export function puff(x, y, r, a = 1, col = G) { ctx.save(); ctx.globalAlpha *= a; for (const [dx, dy, k] of [[0, 0, 1], [-0.8, 0.25, 0.62], [0.8, 0.2, 0.66], [-0.3, -0.6, 0.6], [0.4, -0.55, 0.55]]) circle(x + dx * r, y + dy * r, r * k, col); ctx.restore(); }
export const peg = () => { ctx.save(); ctx.translate(0, -12); ctx.scale(0.72, 0.62); rr(-24, -2, 48, 92, 10); ctx.fillStyle = INK; ctx.fill(); rr(-17, 4, 15, 80, 6); ctx.fillStyle = '#FFB52E'; ctx.fill(); rr(2, 4, 15, 80, 6); ctx.fillStyle = '#E89210'; ctx.fill(); line([[-20, 50], [20, 50]], '#C9CEE6', 9); ctx.restore(); };
/** person with a balloon belly, k 0..1.6 */
export function bloat(o, k = 1) {
  const c = o.top, d = o.topD, rx = lerp(122, 262, k), ry = lerp(140, 235, k), cy = 310;
  K.person({ hL: [-lerp(180, 350, k), lerp(330, 170, k)], hR: [lerp(180, 350, k), lerp(330, 170, k)], bendL: 1, bendR: -1, ...o, front: () => { if (k < 0.05) return; if (k > 0.4) { ell(0, cy + 34, rx * 0.9, ry, o.skin); ell(0, cy + 34 + ry * 0.86, 13, 9, o.skinD); }
    ell(0, cy, rx, ry, c); ctx.save(); ctx.beginPath(); ctx.ellipse(0, cy, rx, ry, 0, 0, TAU); ctx.clip(); ctx.beginPath(); ctx.ellipse(0, cy, rx, ry, 0, 0, TAU); ctx.ellipse(-rx * 0.2, -ry * 0.16 + cy, rx * 1.02, ry * 1.02, 0, 0, TAU, true); ctx.fillStyle = d; ctx.fill(); ctx.restore(); ell(-rx * 0.45, cy - ry * 0.42, rx * 0.16, ry * 0.1, 'rgba(255,255,255,0.5)', -0.6); for (let i = 0; i < 3; i++) circle(0, cy - 60 + i * 74, 12, 'rgba(255,255,255,0.85)'); o.front2 && o.front2(); } });
}
/** dog bust+body, origin = head centre. mood sad proud wide */
export function dog(x, y, s, t, { mood = 'proud', halo = 0, medal = 0, body = 1, look = [0, 0], tilt = 0 } = {}) { at(x, y, s, () => {
  const c = '#C98146', d = '#A5622E', l = '#F7E3C0';
  if (body) { line([[150, 480], [250, 380 + Math.sin(t * 16) * 60 * (mood === 'proud')]], d, 44); ell(0, 380, 176, 220, INK); ell(0, 380, 164, 208, c); ell(0, 410, 96, 150, l); for (const e of [-1, 1]) { ell(e * 90, 580, 84, 46, INK); ell(e * 90, 578, 74, 38, l); } }
  ctx.save(); ctx.rotate(tilt); ell(0, 0, 178, 166, INK); ell(0, 0, 166, 154, c); ell(-72, -18, 66, 76, l, 0.2); ell(0, 62, 92, 66, l);
  for (const e of [-1, 1]) { const f = mood === 'wide' ? -0.9 : 0.25; ell(e * 172, mood === 'wide' ? -40 : 40, 64, 122, INK, e * -f); ell(e * 172, mood === 'wide' ? -40 : 40, 54, 110, d, e * -f);
    const ex = e * 64 + look[0] * 0.3, ey = -22; if (mood === 'proud') { ctx.beginPath(); ctx.arc(ex, ey + 12, 28, Math.PI + 0.1, -0.1); ctx.strokeStyle = INK; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.stroke(); } else { const r = mood === 'wide' ? 52 : 38; circle(ex, ey, r + 7, INK); circle(ex, ey, r, '#FFF'); circle(ex + look[0], ey + look[1], mood === 'wide' ? 13 : 24, INK); circle(ex + look[0] - 6, ey + look[1] - 8, mood === 'wide' ? 4 : 9, '#FFF'); if (mood === 'sad') line([[ex + e * 40, ey - 48], [ex - e * 28, ey - 72]], INK, 13); } }
  ell(0, 34, 42, 30, INK); ell(-12, 24, 12, 8, 'rgba(255,255,255,0.6)'); if (mood === 'proud') { ell(0, 92, 40, 30, '#5A1E2A'); ell(0, 112, 26, 26, '#FF6B7E'); } else if (mood === 'wide') line([[-26, 98], [26, 98]], INK, 12); else { ctx.beginPath(); ctx.arc(0, 118, 30, Math.PI + 0.4, -0.4); ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.stroke(); }
  ctx.restore();
  if (halo) { ctx.beginPath(); ctx.ellipse(0, -230 + Math.sin(t * 4) * 8, 120, 34, 0, 0, TAU); ctx.strokeStyle = INK; ctx.lineWidth = 40; ctx.stroke(); ctx.strokeStyle = '#FFE14A'; ctx.lineWidth = 24; ctx.stroke(); }
  if (medal) { line([[-110, 190], [0, 300], [110, 190]], '#E3263F', 26); rr(-176, 280, 352, 104, 20); ctx.fillStyle = '#FFD43B'; ctx.strokeStyle = INK; ctx.lineWidth = 14; ctx.stroke(); ctx.fill(); word('INNOCENT', 0, 334, 60, INK, 0, 1, null); }
}); }
/** firework rocket, origin = centre, 300 x 900 */
export function rocket(x, y, s, t, flame = 1, rot = 0) { at(x, y, s, () => {
  if (flame > 0) { for (let i = 0; i < 3; i++) { const w = [150, 104, 56][i], h = ([560, 400, 230][i] + Math.sin(t * 50 + i) * 50) * flame; ctx.beginPath(); ctx.moveTo(-w, 440); ctx.quadraticCurveTo(-w * 1.1, 440 + h * 0.5, Math.sin(t * 40) * 20, 440 + h); ctx.quadraticCurveTo(w * 1.1, 440 + h * 0.5, w, 440); ctx.closePath(); ctx.fillStyle = ['#FF5A1F', '#FFB52E', '#FFF6C9'][i]; ctx.fill(); } }
  ctx.strokeStyle = INK; ctx.lineWidth = 18; ctx.lineJoin = 'round';
  for (const e of [-1, 1]) { ctx.beginPath(); ctx.moveTo(e * 140, 190); ctx.quadraticCurveTo(e * 320, 280, e * 310, 500); ctx.lineTo(e * 140, 430); ctx.closePath(); ctx.stroke(); ctx.fillStyle = e < 0 ? '#2456D6' : '#173C9C'; ctx.fill(); }
  rr(-160, -420, 320, 870, 40); ctx.stroke(); ctx.fillStyle = '#F2263F'; ctx.fill(); ctx.save(); ctx.clip(); for (let i = 0; i < 6; i++) poly([[-200, -330 + i * 210], [200, -470 + i * 210], [200, -390 + i * 210], [-200, -250 + i * 210]], '#FFFFFF'); ctx.fillStyle = 'rgba(60,0,60,0.2)'; ctx.fillRect(80, -430, 90, 900); ctx.restore();
  ctx.beginPath(); ctx.moveTo(-190, -410); ctx.quadraticCurveTo(-120, -640, 0, -740); ctx.quadraticCurveTo(120, -640, 190, -410); ctx.closePath(); ctx.stroke(); ctx.fillStyle = '#FFD43B'; ctx.fill(); poly([[60, -418], [180, -418], [60, -660], [10, -720]], '#E8A90F');
}, rot); }
export const strap = (x, y, s, rot = 0) => at(x, y, s, () => { for (const k of [150, 205]) { line([[-190, k], [190, k]], INK, 40); line([[-190, k], [190, k]], '#E9C68A', 24); for (let i = -5; i < 6; i++) line([[i * 34 - 8, k - 8], [i * 34 + 8, k + 8]], '#B98F4C', 6); } }, rot);
export function sky(t, a = '#1FA8F2', b = '#BFEFFF', n = 5) { K.grad(-100, 1500, [[0, a], [1, b]]); for (let i = 0; i < n; i++) cloud(((rnd(i) * 1500 + t * 40) % 1500) - 200, 160 + rnd(i + 4) * 900, 0.8 + rnd(i + 8) * 0.8); }
export function cloud(x, y, s, c = 'rgba(255,255,255,0.85)') { ell(x, y, 150 * s, 44 * s, c); circle(x - 50 * s, y - 34 * s, 54 * s, c); circle(x + 34 * s, y - 50 * s, 66 * s, c); }
export function town(y, t, seed = 0) { const C = ['#FF7A5C', '#FFC928', '#7B5BE8', '#19C2B2', '#FF5C9A', '#4B8BFF']; for (let i = 0; i < 7; i++) { const x = -90 + i * 180, h = 180 + rnd(i + seed) * 170; rr(x, y - h, 172, h + 40, 6); ctx.fillStyle = C[(i + seed) % 6]; ctx.fill(); poly([[x - 16, y - h], [x + 86, y - h - 100], [x + 188, y - h]], C[(i + seed + 2) % 6]); for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) { rr(x + 28 + c * 70, y - h + 34 + r * 86, 44, 54, 6); ctx.fillStyle = '#FFF3C4'; ctx.fill(); } } }
export function moonland(t, y = 1120) { K.SPACE(); K.stars(60, t, 1500); K.earth(850, 270, 120, { t, eyes: 'wide', mouth: 'o' }); ell(540, y + 760, 1100, 800, '#F5EFD8'); for (const [a, b, r] of [[160, 190, 90], [800, 330, 120], [430, 520, 100], [960, 130, 60]]) { ell(a, y + b, r, r * 0.4, '#D9CDA6'); ell(a + 6, y + b + 8, r * 0.84, r * 0.3, '#C6B88C'); } }
export function smell(x, y, s, t, i = 0, mood = 0) { const j = Math.sin(t * 14 + i) * 5; at(x + j, y, s, () => { circle(0, 0, 82, INK); circle(0, 0, 70, ['#A8D832', '#86C22A', '#C9E24A'][i % 3]); ell(-26, -34, 16, 10, 'rgba(255,255,255,0.5)', -0.5); for (const e of [-1, 1]) { circle(e * 26, -6, 19, '#FFF'); circle(e * 26 + (mood ? 0 : 6), -4, 8, INK); } if (mood) { ctx.beginPath(); ctx.arc(0, 20, 20, 0.2, Math.PI - 0.2); ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.stroke(); } else ell(0, 34, 15, 12, INK); }); }
export function pot(x, y, s, t) { at(x, y, s, () => { ell(0, 0, 330, 90, INK); ell(0, 0, 312, 78, '#8E1B12'); for (let i = 0; i < 26; i++) { const a = rnd(i) * TAU, r = Math.sqrt(rnd(i + 9)) * 0.86; ell(Math.cos(a) * 290 * r, Math.sin(a) * 62 * r + Math.sin(t * 6 + i) * 5, 30, 19, i % 3 ? '#D4371F' : '#F2A03D', rnd(i + 2) * 3); } ctx.beginPath(); ctx.moveTo(-330, 0); ctx.quadraticCurveTo(-330, 330, -200, 360); ctx.lineTo(200, 360); ctx.quadraticCurveTo(330, 330, 330, 0); ctx.ellipse(0, 0, 330, 90, 0, 0, Math.PI); ctx.closePath(); ctx.fillStyle = '#3D4A7A'; ctx.fill(); for (let i = 0; i < 5; i++) { const k = (t * 0.7 + i / 5) % 1; puff(-200 + i * 100 + Math.sin(t * 3 + i) * 20, -60 - k * 330, 34 + k * 40, 0.5 * (1 - k), '#FFFFFF'); } }); }
export function sign(txt, x, y, w, h, bg, fg, size, rot = 0, sc = 1) { at(x, y, sc, () => { rr(-w / 2 - 10, -h / 2 - 10, w + 20, h + 20, 26); ctx.fillStyle = INK; ctx.fill(); rr(-w / 2, -h / 2, w, h, 20); ctx.fillStyle = bg; ctx.fill(); word(txt, 0, 6, size, fg, 0, 1, null); }, rot); }
