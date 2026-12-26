// NIGHT SEA kit (flat 2D Night File): a skyscraper-size kid in the sea, his mom, a lighthouse, a yellow-raincoat keeper.
import { ctx, W, H, TAU, clamp, lerp, rnd, rr, circle, ell, line, eio } from './core/lib.js';
const hx = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const mix = (a, b, k) => { const A = hx(a), B = hx(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], clamp(k))).toString(16).padStart(2, '0')).join(''); };
export const RED = '#FF3B2E', AMB = '#FFD27A', DARK = '#0B1C29';
const poly = (pts, c) => { ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p))); ctx.closePath(); if (c) { ctx.fillStyle = c; ctx.fill(); } };
export function glow(x, y, r, col, a = 1) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= a; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); ctx.restore(); }

// ───────── sky, sea, weather ─────────
export function sky(t, o = {}) {
  const l = o.light ?? 1, g = ctx.createLinearGradient(0, 0, 0, o.y || 1200);
  g.addColorStop(0, mix('#050D16', o.top || '#0D2A40', l)); g.addColorStop(0.6, mix('#081823', o.mid || '#1E5266', l)); g.addColorStop(1, mix('#0A202C', o.low || '#4C8C92', l));
  ctx.fillStyle = g; ctx.fillRect(-400, -400, W + 800, H + 800);
  if (o.stars) for (let i = 0; i < 70; i++) circle(rnd(i) * W, rnd(i + 50) * 900, 2 + rnd(i + 9) * 3, `rgba(255,240,205,${0.35 + 0.5 * Math.abs(Math.sin(t * 1.5 + i))})`);
  for (let k = 0; k < 3; k++) for (let i = 0; i < 9; i++) { const x = ((rnd(i + k * 20) * 1700 + t * (14 + k * 12)) % 1700) - 300, y = 90 + k * 170 + rnd(i * 3 + k) * 150; ell(x, y, 230 + rnd(i) * 150, 52 + rnd(i + 4) * 46, `rgba(${k ? '20,52,68' : '10,30,44'},${0.3 * (0.4 + 0.6 * l)})`); }
}
export function sea(y0, t, o = {}) {
  const l = o.light ?? 1, amp = o.amp ?? 1, n = 11;
  for (let i = 0; i < n; i++) {
    const y = y0 + Math.pow(i / n, 1.6) * (H + 160 - y0), a = (5 + i * 4.2) * amp, w = 90 + i * 34;
    ctx.beginPath(); ctx.moveTo(-100, H + 200);
    for (let x = -100; x <= W + 100; x += 18) ctx.lineTo(x, y + Math.sin(x / w + t * (1.6 + i * 0.1) + i * 2.1) * a - Math.abs(Math.sin(x / w * 0.7 - t * 1.1 + i)) * a * 0.8);
    ctx.lineTo(W + 100, H + 200); ctx.closePath();
    ctx.fillStyle = mix('#06131C', mix('#2B7480', '#0B2A3A', i / n), l * 0.95); ctx.fill();
    ctx.strokeStyle = `rgba(${o.warm ? '255,216,140' : '150,215,215'},${(0.12 + 0.3 * l) * (0.35 + 0.5 * i / n)})`; ctx.lineWidth = 2.5 + i * 0.5; ctx.stroke();
  }
  if (o.gx != null) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 26; i++) { const k = i / 26, y = y0 + 12 + k * k * (H - y0); ell(o.gx + Math.sin(t * 3 + i * 1.7) * (14 + k * 50), y, (40 + 130 * k) * (0.6 + 0.4 * Math.sin(t * 4 + i)), 4 + 7 * k, `rgba(255,205,110,${0.3 * (o.ga ?? 1)})`); } ctx.restore(); }
}
export function rain(t, a = 0.3, n = 90) { ctx.strokeStyle = `rgba(200,235,240,${a})`; ctx.lineWidth = 3; ctx.beginPath(); for (let i = 0; i < n; i++) { const x = rnd(i) * (W + 300) - 50, y = ((rnd(i + 7) * H + t * (1900 + rnd(i) * 700)) % (H + 200)) - 100; ctx.moveTo(x, y); ctx.lineTo(x - 14, y + 62); } ctx.stroke(); }
export function mist(y, t, a = 0.3) { for (let i = 0; i < 7; i++) { const x = ((rnd(i) * 1600 + t * 40) % 1600) - 260, g = ctx.createRadialGradient(x, y, 0, x, y, 330); g.addColorStop(0, `rgba(170,215,215,${a})`); g.addColorStop(1, 'rgba(170,215,215,0)'); ctx.save(); ctx.translate(0, y * 0.7); ctx.scale(1, 0.3); ctx.fillStyle = g; ctx.fillRect(x - 330, y - 330, 660, 660); ctx.restore(); } }
export function beam(x, y, ang, len, half, a = 0.6) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, y, 0, x, y, len); g.addColorStop(0, `rgba(255,226,150,${a})`); g.addColorStop(0.5, `rgba(255,214,130,${a * 0.5})`); g.addColorStop(1, 'rgba(255,205,120,0)'); ctx.fillStyle = g;
  ctx.globalAlpha *= 0.42; for (const h of [half * 1.08, half * 0.95, half * 0.82, half * 0.66, half * 0.48]) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(ang - h) * len, y + Math.sin(ang - h) * len); ctx.lineTo(x + Math.cos(ang + h) * len, y + Math.sin(ang + h) * len); ctx.closePath(); ctx.fill(); }
  ctx.restore(); glow(x, y, 190, 'rgba(255,225,150,0.95)', Math.min(1, a * 1.6));
}
export function splash(x, y, k, s = 1) { if (k <= 0 || k >= 1) return; for (let i = 0; i < 16; i++) { const a = -Math.PI * (0.15 + 0.7 * rnd(i)), v = (150 + 170 * rnd(i + 3)) * s; circle(x + Math.cos(a) * v * k, y + Math.sin(a) * v * k * 1.8 + 420 * k * k * s, (15 - 11 * k) * s, 'rgba(205,240,245,0.9)'); } ctx.strokeStyle = `rgba(205,240,245,${1 - k})`; ctx.lineWidth = 8 * s; ctx.beginPath(); ctx.ellipse(x, y + 10, 200 * k * s, 40 * k * s, 0, 0, TAU); ctx.stroke(); }

// ───────── lighthouse ─────────
/** base centre at (x, y); 620 px tall at s = 1. o = { on } */
export function lighthouse(x, y, s, o = {}) {
  const l = o.light ?? 0.8, on = o.on ?? 1; ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  poly([[-260, 60], [-215, -20], [-130, -48], [-60, -30], [40, -56], [140, -30], [225, -8], [280, 60]], mix('#081019', '#2C3E46', l)); poly([[-130, -48], [-60, -30], [40, -56], [60, 0], [-90, 10]], mix('#0A141D', '#486068', l));
  const tw = (y) => lerp(92, 58, -y / 470);
  const body = () => poly([[-92, -30], [92, -30], [58, -500], [-58, -500]]); body(); ctx.fillStyle = mix('#13222C', '#EAE6D6', l); ctx.fill();
  ctx.save(); body(); ctx.clip(); for (const yy of [-120, -290, -450]) { ctx.fillStyle = mix('#0A1820', '#1E7C86', l); ctx.fillRect(-120, yy, 240, 82); } const g = ctx.createLinearGradient(-92, 0, 92, 0); g.addColorStop(0, 'rgba(0,10,20,0.55)'); g.addColorStop(0.55, 'rgba(0,10,20,0)'); g.addColorStop(1, 'rgba(0,10,20,0.25)'); ctx.fillStyle = g; ctx.fillRect(-120, -520, 240, 500); ctx.restore();
  rr(-24, -100, 48, 72, 22); ctx.fillStyle = '#0A151E'; ctx.fill(); for (const yy of [-250, -390]) { rr(-13, yy, 26, 40, 12); ctx.fillStyle = on ? '#FFD27A' : '#0A151E'; ctx.fill(); }
  rr(-88, -518, 176, 22, 6); ctx.fillStyle = mix('#0A151E', '#24434E', l); ctx.fill(); for (let i = -4; i <= 4; i++) line([[i * 20, -518], [i * 20, -548]], mix('#0A151E', '#3E626D', l), 5); line([[-84, -550], [84, -550]], mix('#0A151E', '#3E626D', l), 7);
  rr(-46, -598, 92, 82, 6); ctx.fillStyle = on ? mix('#1A2A33', '#FFE9AE', on) : '#101D27'; ctx.fill(); for (const xx of [-46, 0, 46]) line([[xx, -598], [xx, -518]], '#0D1C26', 6);
  poly([[-64, -596], [64, -596], [0, -662]], mix('#0A151E', '#1E7C86', l)); circle(0, -668, 10, mix('#0A151E', '#EAE6D6', l));
  ctx.restore(); if (on) glow(x, y - 556 * s, 300 * s, 'rgba(255,220,140,0.9)', on);
}
export function boat(x, y, s, r = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.scale(s, s); poly([[-70, 0], [70, 0], [46, 34], [-50, 34]], '#C9803C'); rr(-26, -34, 48, 34, 4); ctx.fillStyle = '#EAE6D6'; ctx.fill(); line([[30, 0], [30, -66]], '#EAE6D6', 5); circle(30, -70, 7, AMB); glow(30, -70, 50, 'rgba(255,220,140,0.9)'); ctx.restore(); }

// ───────── the giant kid. Origin = head centre, head ~460 wide ─────────
const PJ = '#5FA8D8';
function moons(l, x0, x1, y0, y1) { let k = 0; for (let y = y0; y < y1; y += 86) for (let x = x0 + ((k++) % 2) * 60; x < x1; x += 120) { ctx.save(); ctx.translate(x, y); ctx.rotate(rnd(k + x) * 1.4 - 0.7); if ((k + Math.round(x / 120)) % 2) { ctx.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 10 : 23, a = i * Math.PI / 5; ctx.lineTo(Math.sin(a) * r, -Math.cos(a) * r); } ctx.closePath(); } else { ctx.beginPath(); ctx.arc(0, 0, 22, 0.6, 5.2); ctx.arc(9, -3, 16, 4.9, 0.9, true); ctx.closePath(); } ctx.fillStyle = mix('#0F2434', '#FFE07A', l < 0.4 ? 0 : l); ctx.fill(); ctx.restore(); } }
export function whale(x, y, s, rot, t, l = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.save(); ctx.translate(330, -20); ctx.rotate(Math.sin(t * 3) * 0.16); ctx.beginPath(); ctx.moveTo(-60, -30); ctx.quadraticCurveTo(40, -30, 80, -110); ctx.quadraticCurveTo(130, -150, 190, -120); ctx.quadraticCurveTo(150, -40, 110, -20); ctx.quadraticCurveTo(170, 10, 170, 70); ctx.quadraticCurveTo(100, 70, 60, 20); ctx.quadraticCurveTo(0, 60, -60, 50); ctx.closePath(); ctx.fillStyle = mix(DARK, '#2F5F9E', l); ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = '#0A1A2A'; ctx.stroke(); ctx.restore();
  const b = () => { ctx.beginPath(); ctx.moveTo(-330, 20); ctx.bezierCurveTo(-340, -170, -100, -190, 60, -150); ctx.bezierCurveTo(200, -120, 290, -70, 330, -40); ctx.lineTo(330, 10); ctx.bezierCurveTo(200, 120, -10, 160, -160, 150); ctx.bezierCurveTo(-280, 140, -330, 100, -330, 20); ctx.closePath(); };
  b(); ctx.fillStyle = mix(DARK, '#3F7CC4', l); ctx.fill(); ctx.save(); b(); ctx.clip(); ell(-150, 150, 300, 100, mix(DARK, '#E4EEF2', l)); for (let i = 0; i < 6; i++) line([[-330 + i * 50, 92 + i * 3], [-260 + i * 50, 170]], mix(DARK, '#A9C3D2', l), 6); ell(-60, -160, 260, 40, 'rgba(255,255,255,0.14)'); ctx.restore(); b(); ctx.lineWidth = 10; ctx.strokeStyle = '#0A1A2A'; ctx.stroke();
  circle(-190, -8, 30, '#FFFFFF'); circle(-184, 0, 15, '#0A1A2A'); ctx.beginPath(); ctx.arc(-190, -8, 33, Math.PI, TAU); ctx.fillStyle = mix(DARK, '#2F5F9E', l); ctx.fill(); line([[-224, -8], [-156, -8]], '#0A1A2A', 8); line([[-322, 60], [-250, 62], [-216, 52]], '#0A1A2A', 9);
  ctx.restore();
}
function eyeRed(x, y, r, o) { glow(x, y, r * 4.2, 'rgba(255,50,35,0.85)', o.a ?? 1); const h = o.h ?? 1; ctx.save(); ctx.translate(x, y); ctx.scale(1, h); circle(0, 0, r, RED); circle(0, 0, r * 0.62, '#FFB199'); circle((o.lx || 0) * r * 0.3, (o.ly || 0) * r * 0.3, r * 0.26, '#3A0503'); ctx.restore(); }
/** o = { lit 0..1 (0 = silhouette, red eyes), rim: 'amb'|'red', eyes, mouth, lx, ly, blink, whale, tears, arms:'down'|'hug'|'rub', bottom (y where the body ends) } */
export function kid(x, y, s, o, t) {
  const l = o.lit ?? 0, C = (c) => mix(o.dark || DARK, c, l), rim = o.rim === 'none' ? null : o.rim === 'red' ? RED : AMB, bot = o.bottom ?? 1100, ink = l > 0.5 ? '#0A1622' : '#050D14';
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s, s);
  if (o.eyesOnly) { for (const sd of [-1, 1]) eyeRed(sd * 92, 30, o.er || 40, { h: Math.max(0.05, o.blink ?? 1), lx: o.lx || 0, ly: o.ly || 0 }); ctx.restore(); return; }
  const bodyP = () => { ctx.beginPath(); ctx.moveTo(-90, 180); ctx.bezierCurveTo(-250, 200, -330, 270, -345, 420); ctx.lineTo(-330, bot); ctx.lineTo(330, bot); ctx.lineTo(345, 420); ctx.bezierCurveTo(330, 270, 250, 200, 90, 180); ctx.closePath(); };
  const arm = (sd, pts, w = 150) => { line(pts, ink, w + 18); line(pts, C(PJ), w); if (l > 0.3) { ctx.save(); ctx.globalAlpha *= 0.25; line(pts.map(([a, b]) => [a + 30, b + 14]), '#0A2A4A', w * 0.4); ctx.restore(); } const e = pts[pts.length - 1]; circle(e[0], e[1], 74, ink); circle(e[0], e[1], 65, C('#F0B893')); for (let i = -1; i < 2; i++) line([[e[0] + i * 28, e[1] + 14], [e[0] + i * 30, e[1] + 50]], C('#D08F6C'), 6); };
  if (o.arms !== 'hug' && o.arms !== 'none' && o.arms !== 'rub') { for (const sd of o.arms === 'boat' ? [-1] : [-1, 1]) arm(sd, [[sd * 320, 390], [sd * 400, 640], [sd * 392, 900 + Math.sin(t * 2 + sd) * 14]]); }
  bodyP(); ctx.lineWidth = 18; ctx.strokeStyle = ink; ctx.stroke(); ctx.fillStyle = C(PJ); ctx.fill(); ctx.save(); bodyP(); ctx.clip(); if (l > 0.3) moons(l, -340, 360, 330, bot);
  if (l < 0.6) for (let i = 0; i < 16; i++) line([[-330 + i * 44, 200 + rnd(i) * 120], [-335 + i * 44 + rnd(i) * 20, 500 + rnd(i + 2) * 500]], `rgba(120,180,190,${0.14 * (1 - l)})`, 7);
  const sh = ctx.createLinearGradient(-340, 0, 340, 0); sh.addColorStop(0, 'rgba(0,14,30,0.05)'); sh.addColorStop(1, 'rgba(0,14,30,0.5)'); ctx.fillStyle = sh; ctx.fillRect(-400, 150, 800, bot); ctx.restore();
  if (l > 0.3) { poly([[-120, 190], [0, 300], [-60, 350], [-170, 230]], C('#EAF3F5')); poly([[120, 190], [0, 300], [60, 350], [170, 230]], C('#EAF3F5')); line([[0, 300], [0, bot]], C('#3B7FB0'), 6); for (let yy = 400; yy < bot; yy += 130) circle(18, yy, 17, C('#FFE07A')); }
  // whale + hugging arms
  if (o.whale) { whale(10, 560 + Math.sin(t * 2) * 8, 1.05, -0.08, t, l); }
  if (o.arms === 'hug') { arm(-1, [[-325, 400], [-390, 640], [40, 715]]); arm(1, [[325, 400], [385, 590], [150, 560]]); }
  if (o.arms === 'boat') { const hy = 330 + Math.sin(t * 2.6) * 18, hx = 250; arm(1, [[325, 400], [470, 590], [hx, hy]]); ctx.save(); ctx.translate(hx, hy + 20); ctx.rotate(Math.sin(t * 5) * 0.2 + 0.08); line([[0, 0], [0, 190]], '#EAE6D6', 12); boat(-54, 190, 1.8, 0); for (let i = 0; i < 5; i++) { const k = (t * 1.6 + i / 5) % 1; circle(-130 + i * 30, 265 + k * k * 300, 9 * (1 - k * 0.5), 'rgba(190,235,245,0.85)'); } ctx.restore(); circle(hx, hy, 76, ink); circle(hx, hy, 65, l < 0.4 ? '#4A7384' : '#F0B893'); for (let i = -1; i < 2; i++) line([[hx + i * 28, hy + 8], [hx + i * 24, hy + 50]], '#1A3544', 8); }
  // head
  const hd = () => { ctx.beginPath(); ctx.moveTo(-228, 0); ctx.bezierCurveTo(-240, -250, 240, -250, 228, 0); ctx.bezierCurveTo(236, 120, 130, 222, 0, 222); ctx.bezierCurveTo(-130, 222, -236, 120, -228, 0); ctx.closePath(); };
  for (const sd of [-1, 1]) { ell(sd * 232, 40, 46, 58, ink); ell(sd * 230, 40, 37, 49, C('#E5A681')); }
  hd(); ctx.lineWidth = 18; ctx.strokeStyle = ink; ctx.stroke(); ctx.fillStyle = C('#F6C6A2'); ctx.fill();
  ctx.save(); hd(); ctx.clip(); const hg = ctx.createLinearGradient(-230, 0, 230, 0); hg.addColorStop(0.3, 'rgba(60,20,40,0)'); hg.addColorStop(1, 'rgba(30,20,60,0.38)'); ctx.fillStyle = hg; ctx.fillRect(-260, -260, 520, 520); ctx.restore();
  // hair mop
  ctx.beginPath(); ctx.moveTo(-246, 26); ctx.bezierCurveTo(-300, -150, -210, -262, -110, -262); ctx.quadraticCurveTo(-120, -320, -60, -330); ctx.quadraticCurveTo(-46, -290, -10, -286); ctx.quadraticCurveTo(10, -350, 84, -330); ctx.quadraticCurveTo(60, -290, 96, -270); ctx.bezierCurveTo(230, -250, 300, -140, 246, 26);
  ctx.lineTo(206, -56); ctx.lineTo(170, -30); ctx.lineTo(128, -92); ctx.lineTo(80, -46); ctx.lineTo(30, -104); ctx.lineTo(-22, -50); ctx.lineTo(-76, -104); ctx.lineTo(-124, -42); ctx.lineTo(-172, -86); ctx.lineTo(-206, -36); ctx.closePath(); ctx.lineJoin = 'round'; ctx.lineWidth = 16; ctx.strokeStyle = ink; ctx.stroke(); ctx.fillStyle = C('#8A4B2A'); ctx.fill();
  if (l > 0.3) for (let i = 0; i < 6; i++) line([[-150 + i * 62, -250 + Math.abs(i - 2.5) * 22], [-170 + i * 70, -150 + Math.abs(i - 2.5) * 12]], C('#B56A3C'), 8);
  // rim light on the lamp side
  if (rim) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= (o.rimA ?? 0.9); ctx.shadowColor = rim; ctx.shadowBlur = 30; const sd = o.rimSide || -1; ctx.scale(-sd, 1);
    ctx.beginPath(); ctx.moveTo(-110, -262); ctx.bezierCurveTo(-210, -262, -300, -150, -246, 26); ctx.quadraticCurveTo(-240, 130, -150, 192); ctx.strokeStyle = rim; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-150, 196); ctx.bezierCurveTo(-250, 210, -330, 270, -350, 420); if (o.arms !== 'hug' && o.arms !== 'none') { ctx.lineTo(-470, 660); ctx.lineTo(-466, 880); } ctx.stroke(); ctx.restore(); }
  // face
  const bl = o.blink ?? 1, lx = o.lx || 0, ly = o.ly || 0;
  if (l < 0.5) for (const sd of [-1, 1]) eyeRed(sd * 92, 30, o.er || 40, { h: Math.max(0.05, bl), lx, ly });
  else {
    for (const sd of [-1, 1]) {
      const ex = sd * 92, ey = 34;
      if (o.eyes === 'closed' || o.eyes === 'happy') { ctx.beginPath(); o.eyes === 'closed' ? ctx.arc(ex, ey - 14, 46, 0.35, Math.PI - 0.35) : ctx.arc(ex, ey + 22, 46, Math.PI + 0.3, TAU - 0.3); ctx.strokeStyle = '#2A140C'; ctx.lineWidth = 13; ctx.lineCap = 'round'; ctx.stroke(); }
      else { ell(ex, ey, 60, 66 * Math.max(0.08, bl), '#0A1622'); ell(ex, ey, 52, 58 * Math.max(0.05, bl), '#FFFFFF'); if (bl > 0.3) { circle(ex + lx * 16, ey + ly * 18 + 6, 33, '#3A2116'); circle(ex + lx * 16 - 11, ey + ly * 18 - 8, 12, '#fff'); circle(ex + lx * 16 + 12, ey + ly * 18 + 18, 6, '#fff'); if (o.tears) ell(ex, ey + 44, 46, 14, '#A8E4F5'); } }
      line([[ex - 46, ey - (o.eyes === 'sad' ? (sd < 0 ? 72 : 104) : 92)], [ex + 46, ey - (o.eyes === 'sad' ? (sd < 0 ? 104 : 72) : 92)]], '#6B361C', 15);
      ell(sd * 152, 104, 40, 25, 'rgba(240,90,80,0.42)');
    }
    ell(0, 82, 21, 15, '#E39A76');
    const m = o.mouth || 'o';
    if (m === 'cry') { const w = Math.sin(t * 26) * 5; ctx.beginPath(); ctx.moveTo(-80, 166 + w); ctx.quadraticCurveTo(0, 92, 80, 166 - w); ctx.quadraticCurveTo(0, 218, -80, 166 + w); ctx.fillStyle = '#5A1420'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = '#2A0A10'; ctx.stroke(); rr(-34, 128, 28, 24, 5); ctx.fillStyle = '#fff'; ctx.fill(); }
    if (m === 'grin') { ctx.beginPath(); ctx.moveTo(-92, 118); ctx.quadraticCurveTo(0, 136, 92, 118); ctx.quadraticCurveTo(70, 206, 0, 206); ctx.quadraticCurveTo(-70, 206, -92, 118); ctx.closePath(); ctx.fillStyle = '#5A1420'; ctx.fill(); ctx.save(); ctx.clip(); for (let i = -3; i < 3; i++) if (i !== 0) { rr(i * 30 + 1, 112, 28, 40, 6); ctx.fillStyle = '#fff'; ctx.fill(); } ell(0, 208, 44, 24, '#E5677A'); ctx.restore(); ctx.lineWidth = 10; ctx.strokeStyle = '#2A0A10'; ctx.stroke(); }
    if (m === 'sleep') { ell(8, 148, 20, 15 + Math.sin(t * 2.6) * 5, '#5A1420'); }
    if (m === 'wob') { ctx.beginPath(); for (let i = 0; i <= 12; i++) ctx.lineTo(-54 + i * 9, 152 + Math.sin(i * 1.3 + t * 18) * 7 - Math.sin(i / 12 * Math.PI) * 16); ctx.strokeStyle = '#2A0A10'; ctx.lineWidth = 12; ctx.stroke(); }
    if (m === 'smile') { ctx.beginPath(); ctx.arc(0, 104, 56, 0.45, Math.PI - 0.45); ctx.strokeStyle = '#2A0A10'; ctx.lineWidth = 12; ctx.stroke(); }
  }
  if (o.tears) for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) { const k = (t * 1.1 + i / 3 + (sd > 0 ? 0.16 : 0)) % 1, ty = 82 + k * k * 640, tx = sd * (128 + k * 26), r = 21 * o.tears; ctx.save(); ctx.globalAlpha *= clamp((1 - k) * 4); ctx.beginPath(); ctx.moveTo(tx, ty - r * 2); ctx.quadraticCurveTo(tx + r * 1.3, ty, tx, ty + r); ctx.quadraticCurveTo(tx - r * 1.3, ty, tx, ty - r * 2); ctx.fillStyle = '#9FE3F7'; ctx.fill(); circle(tx - 5, ty - 4, 5, '#fff'); ctx.restore(); }
  if (o.arms === 'rub') { arm(-1, [[-325, 400], [-410, 330], [-150, 120]]); arm(1, [[325, 400], [385, 620], [380, 900]]); }
  ctx.restore();
}
/** kid asleep, curled round a lighthouse. (x, y) = the island's base centre */
export function asleep(x, y, s, t, o = {}) {
  const br = Math.sin(t * 2.2) * 10; ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const hump = () => { ctx.beginPath(); ctx.moveTo(-330, 80); ctx.bezierCurveTo(-240, -300 - br, 60, -420 - br, 290, -330 - br); ctx.bezierCurveTo(520, -250, 620, -60, 600, 90); ctx.closePath(); };
  hump(); ctx.lineWidth = 18; ctx.strokeStyle = '#0A1622'; ctx.stroke(); ctx.fillStyle = PJ; ctx.fill(); ctx.save(); hump(); ctx.clip(); ctx.translate(0, -br * 0.8); moons(1, -330, 640, -390, 120); const g = ctx.createLinearGradient(-300, 0, 600, 0); g.addColorStop(0, 'rgba(0,14,40,0)'); g.addColorStop(1, 'rgba(0,14,40,0.62)'); ctx.fillStyle = g; ctx.fillRect(-400, -500, 1100, 700); ctx.restore();
  whale(420, 10, 0.5, 0.05, t * 0.5, 0.9);
  kid(-330, -70 - br * 0.3, 0.9, { lit: 1, eyes: 'closed', mouth: 'sleep', arms: 'none', bottom: 300, rot: -0.42, rimA: 0.35, rimSide: 1 }, t);
  ctx.restore();
}
export function asleepArm(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const p = [[-440, 150], [-250, 205], [40, 200], [270, 130]]; line(p, '#0A1622', 146); line(p, PJ, 128); const e = p[3]; circle(e[0], e[1], 74, '#0A1622'); circle(e[0], e[1], 65, '#F0B893'); for (let i = -1; i < 2; i++) line([[e[0] + 20, e[1] + i * 24], [e[0] + 58, e[1] + i * 26]], '#D08F6C', 6); ctx.restore(); }

// ───────── mom: rollers, bun, angry red eyes. Origin = head centre, head ~520 wide ─────────
export function mom(x, y, s, o, t) {
  const op = clamp(o.open ?? 1); ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const D = o.col || '#0A1926';
  const all = () => {
    for (let i = 0; i < 5; i++) { const a = Math.PI * (1.1 + 0.2 * i), rx = Math.cos(a) * 262, ry = Math.sin(a) * 240 - 30; ctx.save(); ctx.translate(rx, ry); ctx.rotate(a + Math.PI / 2); rr(-74, -52, 148, 104, 46); ctx.fill(); ctx.stroke(); for (let j = -2; j <= 2; j++) line([[j * 24, -40], [j * 24, 40]], 'rgba(255,90,70,0.28)', 6); ctx.restore(); }
    ctx.beginPath(); ctx.ellipse(0, 0, 268, 262, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-130, 220); ctx.bezierCurveTo(-420, 260, -640, 380, -700, 700); ctx.lineTo(-560, 1500); ctx.lineTo(560, 1500); ctx.lineTo(700, 700); ctx.bezierCurveTo(640, 380, 420, 260, 130, 220); ctx.closePath(); ctx.fill(); ctx.stroke();
  };
  ctx.fillStyle = D; ctx.strokeStyle = RED; ctx.lineWidth = 12; ctx.shadowColor = RED; ctx.shadowBlur = 40; all(); ctx.shadowBlur = 0; ctx.strokeStyle = D; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, 0, 262, 256, 0, 0, TAU); ctx.fill(); ctx.fillRect(-120, 180, 240, 90);
  for (const sd of [-1, 1]) if (op > 0.02) { glow(sd * 108, 30, 330, 'rgba(255,50,35,0.9)', op); ctx.save(); ctx.translate(sd * 108, 30); ctx.beginPath(); ctx.moveTo(-90, sd * 36 - 16); ctx.lineTo(90, sd * -36 - 16); ctx.lineTo(90, 90); ctx.lineTo(-90, 90); ctx.closePath(); ctx.clip(); ctx.scale(1, op); circle(0, 0, 66, RED); circle(0, 0, 42, '#FFB199'); circle((o.lx || 0) * 20, 14, 18, '#3A0503'); ctx.restore(); }
  if (o.mouth) line([[-70, 160], [0, 142], [70, 160]], RED, 13);
  ctx.restore();
}

// ───────── the keeper: yellow raincoat, dark hood, two white eyes. Origin = hood centre ─────────
export function keeper(x, y, s, o = {}, t = 0) {
  const l = o.lit ?? 1, C = (c) => mix('#0C1620', c, l), Y = C('#FFC21F'), YD = C('#D18E0E'), ink = '#07101A';
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale((o.flip ? -1 : 1) * s, s);
  const limb = (p) => { line(p, ink, 82); line(p, Y, 66); const e = p[p.length - 1]; circle(e[0], e[1], 42, ink); circle(e[0], e[1], 34, C('#2A6C78')); };
  if (o.legs !== false) for (const sd of [-1, 1]) { line([[sd * 60, 560], [sd * 62, 700]], ink, 84); line([[sd * 60, 560], [sd * 62, 700]], C('#2A6C78'), 66); ell(sd * 74, 722, 66, 34, ink); ell(sd * 74, 720, 58, 27, C('#2A6C78')); }
  const A = o.arms || [[[-130, 240], [-190, 380], [-150, 500]], [[130, 240], [190, 380], [150, 500]]]; if (!o.front) A.forEach(limb);
  ctx.beginPath(); ctx.moveTo(-110, 130); ctx.bezierCurveTo(-190, 190, -190, 420, -200, 600); ctx.quadraticCurveTo(0, 640, 200, 600); ctx.bezierCurveTo(190, 420, 190, 190, 110, 130); ctx.closePath(); ctx.lineWidth = 16; ctx.strokeStyle = ink; ctx.stroke(); ctx.fillStyle = Y; ctx.fill();
  ctx.beginPath(); ctx.moveTo(60, 150); ctx.bezierCurveTo(185, 200, 186, 420, 196, 598); ctx.quadraticCurveTo(140, 618, 90, 620); ctx.quadraticCurveTo(130, 400, 60, 150); ctx.fillStyle = YD; ctx.fill(); line([[0, 160], [0, 620]], YD, 8); if (!o.back) for (const yy of [260, 370, 480]) circle(-26, yy, 15, C('#2A6C78'));
  ctx.beginPath(); ctx.moveTo(0, -240); ctx.bezierCurveTo(160, -236, 226, -110, 214, 30); ctx.bezierCurveTo(206, 150, 110, 190, 0, 190); ctx.bezierCurveTo(-110, 190, -206, 150, -214, 30); ctx.bezierCurveTo(-226, -110, -160, -236, 0, -240); ctx.closePath(); ctx.lineWidth = 16; ctx.strokeStyle = ink; ctx.stroke(); ctx.fillStyle = Y; ctx.fill();
  if (o.back) { ctx.beginPath(); ctx.moveTo(60, -226); ctx.bezierCurveTo(180, -200, 224, -90, 208, 40); ctx.bezierCurveTo(196, 140, 120, 180, 60, 186); ctx.quadraticCurveTo(140, -20, 60, -226); ctx.fillStyle = YD; ctx.fill(); line([[0, -236], [0, 186]], YD, 8); }
  else {
    ell(0, 4, 158, 158, YD); ell(0, 12, 142, 144, '#07111A');
    const lx = (o.lx || 0) * 22, ly = (o.ly || 0) * 18, e = o.eyes || 'dot', b = (t % 2.6) > 2.5 ? 0.1 : 1;
    for (const sd of [-1, 1]) { const ex = sd * 58 + lx, ey = ly; if (e === 'wide') { circle(ex, ey, 45, '#fff'); circle(ex + lx * 0.7, ey + ly * 0.7, 13, '#07111A'); } else if (e === 'dot') ell(ex, ey, 27, 36 * b, '#fff'); else if (e === 'squint') { line([[ex - 28, ey - sd * -4], [ex + 28, ey + sd * -4]], '#fff', 18); } else if (e === 'soft') { circle(ex, ey, 45, '#fff'); circle(ex + lx * 0.5, ey + 4, 29, '#07111A'); circle(ex - 9, ey - 9, 12, '#fff'); circle(ex + 11, ey + 13, 6, '#fff'); } }
    const m = o.mouth; if (m === 'o') ell(lx, 92 + ly, 20, 27, '#fff'); if (m === 'smile') { ctx.beginPath(); ctx.arc(lx, 62 + ly, 36, 0.4, Math.PI - 0.4); ctx.strokeStyle = '#fff'; ctx.lineWidth = 11; ctx.lineCap = 'round'; ctx.stroke(); } if (m === 'wob') { ctx.beginPath(); for (let i = 0; i <= 10; i++) ctx.lineTo(-40 + i * 8 + lx, 86 + ly + Math.sin(i * 1.5 + t * 22) * 8); ctx.strokeStyle = '#fff'; ctx.lineWidth = 11; ctx.stroke(); }
    if (o.sweat) for (let i = 0; i < 3; i++) { const k = (t * 1.4 + i / 3) % 1; circle(178 + k * 70, -130 + i * 50 + k * 60, 13 * (1 - k), '#9FE3F7'); }
  }
  if (o.front) A.forEach(limb);
  ctx.restore();
}

// ───────── lamp room ─────────
/** interior wall + window posts drawn over whatever is outside. sill = y of the window sill */
export function room(t, o = {}) {
  const l = o.light ?? 1, sill = o.sill ?? 1080, C = (c) => mix('#081019', c, l);
  ctx.fillStyle = C('#16323E'); ctx.fillRect(-300, -300, W + 600, 300 + (o.top ?? 150)); for (const x of (o.posts || [60, 1020])) { ctx.fillStyle = '#07121A'; ctx.fillRect(x - 32, -200, 64, sill + 200); ctx.fillStyle = C('#2C5965'); ctx.fillRect(x - 24, -200, 34, sill + 200); }
  line([[-100, o.top ?? 150], [W + 100, o.top ?? 150]], '#07121A', 22);
  const g = ctx.createLinearGradient(0, sill, 0, H); g.addColorStop(0, C('#3A6C74')); g.addColorStop(1, C('#122B36')); ctx.fillStyle = g; ctx.fillRect(-300, sill, W + 600, H); for (let i = 0; i < 9; i++) line([[-40 + i * 145, sill + 40], [-60 + i * 150, H + 100]], C('#17353F'), 7);
  ctx.fillStyle = '#07121A'; ctx.fillRect(-300, sill - 16, W + 600, 64); ctx.fillStyle = C('#5B939A'); ctx.fillRect(-300, sill - 8, W + 600, 40);
}
/** the big glass lamp on a brass stand */
export function lamp(x, y, s, on, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const b = mix('#1A1C1C', '#C98F2E', 0.35 + 0.65 * on);
  rr(-70, 200, 140, 700, 10); ctx.fillStyle = '#07121A'; ctx.fill(); rr(-58, 200, 116, 700, 10); ctx.fillStyle = mix('#0E1A22', '#7A5520', 0.3 + 0.7 * on); ctx.fill();
  ell(0, 0, 190, 226, '#07121A'); ell(0, 0, 176, 212, mix('#152833', '#FFD873', on)); for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.ellipse(0, i * 54, Math.sqrt(Math.max(0, 1 - (i * 54 / 212) ** 2)) * 176, 16, 0, 0, Math.PI); ctx.strokeStyle = mix('#28434F', '#FFF3C4', on); ctx.lineWidth = 9; ctx.stroke(); } ell(0, 0, 60, 80, mix('#2A444E', '#FFFDF0', on));
  rr(-150, 196, 300, 44, 12); ctx.fillStyle = b; ctx.fill(); rr(-110, -250, 220, 44, 12); ctx.fill(); ctx.restore(); if (on) glow(x, y, 760 * s, 'rgba(255,205,110,0.75)', on);
}
export function lever(x, y, s, k, l = 1) { // k 0 = ON (up), 1 = OFF (down)
  const C = (c) => mix('#0A151E', c, l); ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rr(-190, -330, 380, 660, 30); ctx.fillStyle = '#07121A'; ctx.fill(); rr(-176, -316, 352, 632, 24); ctx.fillStyle = C('#2D5A66'); ctx.fill(); rr(-46, -220, 92, 440, 30); ctx.fillStyle = '#061018'; ctx.fill();
  ctx.font = '900 74px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = C(k < 0.5 ? '#FFD873' : '#4C7A84'); ctx.fillText('ON', -112, -230); ctx.fillStyle = C(k < 0.5 ? '#4C7A84' : '#FFFFFF'); ctx.fillText('OFF', -108, 236);
  for (const [a, b] of [[-150, -290], [150, -290], [-150, 290], [150, 290]]) circle(a, b, 13, C('#87B4B8')); const hy = lerp(-190, 190, k); line([[0, 0], [70, hy]], '#07121A', 58); line([[0, 0], [70, hy]], C('#A9C6C6'), 40); circle(80, hy, 74, '#07121A'); circle(80, hy, 62, C('#FFC21F')); circle(62, hy - 20, 16, 'rgba(255,255,255,0.6)'); ctx.restore(); return [x + 80 * s, y + lerp(-190, 190, k) * s];
}
export function sign(x, y, s, lines, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s * (o.sx ?? 1), s); rr(-410, -310, 820, 620, 26); ctx.fillStyle = '#07121A'; ctx.fill(); rr(-394, -294, 788, 588, 20); ctx.fillStyle = o.back ? '#8A5A30' : '#EFE3C2'; ctx.fill();
  for (let i = 0; i < 9; i++) line([[-380, -250 + i * 62], [380, -246 + i * 62 + rnd(i) * 10]], o.back ? 'rgba(50,25,8,0.35)' : 'rgba(150,115,60,0.2)', 5); for (const [a, b] of [[-350, -250], [350, -250], [-350, 250], [350, 250]]) circle(a, b, 15, '#3A2A1A');
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; lines.forEach(([txt, size, col, yy, k = 1]) => { ctx.font = `900 ${size}px Inter`; ctx.fillStyle = col; ctx.save(); ctx.translate(0, yy); ctx.scale(k, k); ctx.fillText(txt, 0, 0); ctx.restore(); }); ctx.restore();
}
