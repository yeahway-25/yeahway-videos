// AUSTRALIA ON THE RUN: cut-paper characters and places (Paper Atlas look, brighter palette)
import { ctx, setCtx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import * as K from './core/kit.js';
import G from './geo.js';
const { P, cut, P_rr, P_poly, P_circ } = K;
export const Q = { sea: '#2FA7A6', sea2: '#248E92', deep: '#1B6F7C', land: '#F3DFA6', land2: '#C9CF8B', aus: '#F47A22', aus2: '#DB5F12', ausHi: '#FF9A45', mag: '#C42B6E', mag2: '#9A1C55', navy: '#1F2A55', skin: '#F0BE97', hair: '#5B3A8C', wood: '#A9683C', wood2: '#84502C', night: '#28305C', gold: '#F5B82E', ink: '#2A1C14', white: '#FFF9EA' };
export const poly = (pts) => { ctx.beginPath(); for (let i = 0; i < pts.length; i++) i ? ctx.lineTo(pts[i][0], pts[i][1]) : ctx.moveTo(pts[i][0], pts[i][1]); ctx.closePath(); };
export const at = (x, y, s, rot, f) => { ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); if (Array.isArray(s)) ctx.scale(s[0], s[1]); else ctx.scale(s, s); f(); ctx.restore(); };
// static pages are drawn once
const cache = {};
export function page(key, f) {
  if (!cache[key]) { const c = document.createElement('canvas'); c.width = W + 400; c.height = H + 400; const old = ctx, g = c.getContext('2d'); g.translate(200, 200); setCtx(g); f(); setCtx(old); cache[key] = c; }
  ctx.drawImage(cache[key], -200, -200);
}
/** paper limb through points (quadratic), with edge + shadow */
export function limb(p, w, col) {
  const path = () => { ctx.beginPath(); ctx.moveTo(...p[0]); if (p.length === 3) ctx.quadraticCurveTo(...p[1], ...p[2]); else for (let i = 1; i < p.length; i++) ctx.lineTo(...p[i]); };
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.shadowColor = 'rgba(40,25,20,0.35)'; ctx.shadowBlur = 10; ctx.shadowOffsetX = 5; ctx.shadowOffsetY = 7; path(); ctx.strokeStyle = P.edge; ctx.lineWidth = w + 10; ctx.stroke(); ctx.shadowColor = 'transparent'; path(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke(); ctx.restore();
}
export function grain(n, seed, x0, y0, w, h, col, r = 3) { ctx.fillStyle = col; for (let i = 0; i < n; i++) { ctx.beginPath(); ctx.arc(x0 + rnd(i * 2 + seed) * w, y0 + rnd(i * 3 + seed + 9) * h, r * (0.5 + rnd(i + seed)), 0, TAU); ctx.fill(); } }

// ── maps ──
/** sea map with the real neighbours; Australia's true spot is (x, y) at scale s */
export function sea(x, y, s, o = {}) {
  page(['sea', x, y, s, o.k || ''].join(), () => {
    ctx.fillStyle = Q.sea; ctx.fillRect(-300, -300, 1700, 2600);
    for (let i = 0; i < 26; i++) { const yy = -200 + i * 95; ctx.beginPath(); ctx.moveTo(-250, yy); for (let xx = -250; xx < 1350; xx += 30) ctx.lineTo(xx, yy + Math.sin(xx * 0.013 + i * 1.7) * 16); ctx.strokeStyle = i % 2 ? 'rgba(255,255,255,0.10)' : 'rgba(10,60,80,0.16)'; ctx.lineWidth = 7; ctx.stroke(); }
    ctx.strokeStyle = 'rgba(255,249,234,0.25)'; ctx.lineWidth = 3; for (let k = -2; k < 14; k++) { line([[k * 150 - 60, -250], [k * 150 - 60, 2250]], 'rgba(255,249,234,0.22)', 3); line([[-250, k * 170], [1350, k * 170]], 'rgba(255,249,234,0.22)', 3); }
    at(x, y, s, 0, () => { G.WORLD.forEach((p, i) => { if (p.some(([a, b]) => Math.abs(a * s + x - 540) < 1000 && Math.abs(b * s + y - 960) < 1500)) cut(() => poly(p), i % 3 ? Q.land : Q.land2, { shadow: 1, edge: 8 }); }); });
  });
}
export const ausPath = () => poly(G.AUS);
/** Australia-shaped picture frame / empty outline. o = { fill, dash, col, w } */
export function outline(x, y, s, rot = 0, o = {}) {
  at(x, y, s, rot, () => {
    if (o.fill) { ausPath(); ctx.fillStyle = o.fill; ctx.fill(); }
    ctx.lineJoin = 'round'; ausPath(); ctx.save(); if (o.w !== 0) { ctx.shadowColor = 'rgba(20,20,40,0.4)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 8; ctx.strokeStyle = P.edge; ctx.lineWidth = (o.w || 34) + 14; if (!o.dash) ctx.stroke(); } ctx.restore();
    ausPath(); if (o.dash) ctx.setLineDash([34, 24]); ctx.strokeStyle = o.col || Q.gold; ctx.lineWidth = o.w || 34; ctx.stroke(); ctx.setLineDash([]);
    if (!o.dash) { ausPath(); ctx.strokeStyle = 'rgba(120,70,10,0.45)'; ctx.lineWidth = 6; ctx.stroke(); }
  });
}
// ── faces ──
/** one big paper eye */
function eye(x, y, r, lx, ly, lid = 0, wide = 1) { ell(x, y, r, r * wide, Q.ink); ell(x, y, r - 7, r * wide - 7, '#FFFFFF'); ctx.save(); ctx.beginPath(); ctx.ellipse(x, y, r - 7, r * wide - 7, 0, 0, TAU); ctx.clip(); circle(x + lx * r * 0.42, y + ly * r * 0.42, r * 0.46, Q.ink); circle(x + lx * r * 0.42 - r * 0.14, y + ly * r * 0.42 - r * 0.16, r * 0.15, '#fff'); if (lid) { ctx.fillStyle = lid.col; ctx.fillRect(x - r, y - r * wide, r * 2, r * wide * 2 * lid.k); line([[x - r, y - r * wide + r * wide * 2 * lid.k], [x + r, y - r * wide + r * wide * 2 * lid.k]], Q.ink, 8); } ctx.restore(); }
function mouth(kind, x, y, s, t = 0) {
  at(x, y, s, 0, () => {
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; const st = () => { ctx.strokeStyle = Q.ink; ctx.lineWidth = 11; ctx.stroke(); };
    const open = (w, h) => { ctx.beginPath(); ctx.moveTo(-w, -h * 0.3); ctx.quadraticCurveTo(0, -h * 0.5, w, -h * 0.3); ctx.quadraticCurveTo(w * 0.9, h, 0, h); ctx.quadraticCurveTo(-w * 0.9, h, -w, -h * 0.3); ctx.closePath(); ctx.fillStyle = '#6B1220'; ctx.fill(); ctx.save(); ctx.clip(); ell(0, h * 0.9, w * 0.6, h * 0.45, '#E8586A'); ctx.fillStyle = '#fff'; ctx.fillRect(-w, -h * 0.55, w * 2, h * 0.36); ctx.restore(); st(); };
    if (kind === 'grin') open(92, 74);
    else if (kind === 'pant') { open(64, 58 + 16 * Math.sin(t * 22)); }
    else if (kind === 'scream') { ell(0, 14, 62, 86 + 8 * Math.sin(t * 40), Q.ink); ell(0, 16, 52, 75, '#6B1220'); ell(0, 58, 34, 30, '#E8586A'); }
    else if (kind === 'smile') { ctx.beginPath(); ctx.moveTo(-70, -8); ctx.quadraticCurveTo(0, 56, 70, -8); st(); }
    else if (kind === 'smirk') { ctx.beginPath(); ctx.moveTo(-58, 12); ctx.quadraticCurveTo(20, 34, 72, -26); st(); }
    else if (kind === 'flat') { ctx.beginPath(); ctx.moveTo(-52, 4); ctx.lineTo(52, 4); st(); }
    else if (kind === 'frown') { ctx.beginPath(); ctx.moveTo(-54, 26); ctx.quadraticCurveTo(0, -26, 54, 26); st(); }
    else if (kind === 'wob') { ctx.beginPath(); for (let i = 0; i <= 12; i++) ctx.lineTo(-66 + i * 11, 6 + Math.sin(i * 1.3 + t * 12) * 9); st(); }
    else if (kind === 'o') { ell(0, 6, 28, 34, Q.ink); ell(0, 8, 18, 23, '#6B1220'); }
  });
}
const brow = (x, y, w, a, col, th = 17) => at(x, y, 1, a, () => { rr(-w / 2, -th / 2, w, th, th / 2); ctx.fillStyle = col; ctx.fill(); });
function shoe(x, y, a, dir, col) { at(x, y, 1, a, () => { cut(() => { ctx.beginPath(); ctx.moveTo(-36, -46); ctx.lineTo(20 , -46); ctx.quadraticCurveTo(30, -14, 88, -8); ctx.quadraticCurveTo(100, 24, 84, 26); ctx.lineTo(-40, 26); ctx.closePath(); }, col, { edge: 6, shadow: 0.7 }); rr(-42, 18, 134, 18, 8); ctx.fillStyle = '#fff'; ctx.fill(); line([[8, -32], [30, -20]], '#fff', 8); line([[-6, -26], [22, -8]], '#fff', 8); }); }
const LOOK = { col: Q.aus };
/** a country with a face and running legs. o = { x, y, s, rot, t, run 0..1 (stride), sp, mood, look:[x,y], legs, arms:'run'|'up'|'behind'|null, dir, sweat, shape, col, hipL, hipR, faceY, faceS, extras } */
export function country(o) {
  const t = o.t || 0, run = o.run ?? 1, ph = t * (o.sp || 16), dir = o.dir || 1, col = o.col || Q.aus, pts = o.shape || G.AUS, hop = run * Math.abs(Math.sin(ph)) * 26;
  const hips = o.hips || [[-190, 175], [215, 285]], arms = o.armAt || [[-352, 60], [372, 40]], LW = o.limb || 44, LL = o.legLen || 175;
  at(o.x, o.y, [(o.s || 1) * (o.flip ? -1 : 1), o.s || 1], (o.rot || 0) + run * Math.sin(ph) * 0.035, () => {
    ctx.translate(0, -hop);
    // legs behind the paper
    if (o.legs !== false) hips.forEach(([hx, hy], i) => { const a = ph + i * Math.PI, fx = hx + dir * (Math.sin(a) * 135 * run + 10), fy = hy + LL - Math.max(0, Math.cos(a)) * 105 * run + hop * (Math.cos(a) < 0 ? 1 : 0.2); limb([[hx, hy - 50], [hx + dir * (45 + 50 * run * Math.max(0, Math.cos(a))), hy + LL * 0.42], [fx, fy - 30]], LW, o.dark || Q.aus2); if (o.feet) o.feet.push(ctx.getTransform().transformPoint(new DOMPoint(fx, fy))); shoe(fx, fy, run * dir * (-0.5 * Math.max(0, Math.cos(a)) + 0.45 * Math.max(0, -Math.sin(a))), dir, o.shoe || '#E32F4B'); });
    if (o.arms) arms.forEach(([ax, ay], i) => { const sd = i ? 1 : -1, a = ph + i * Math.PI; let e, h; if (o.arms === 'run') { e = [ax + sd * 90, ay + 70]; h = [ax + sd * 70 + Math.sin(a) * 60, ay - 50 - Math.sin(a) * 50]; } else if (o.arms === 'up') { e = [ax + sd * 110, ay - 40]; h = [ax + sd * 100 + Math.sin(t * 14 + i) * 18, ay - 200]; } else if (o.arms === 'tip') { e = [ax + sd * 100, ay - 20]; h = [ax + sd * 90, ay - 110 + Math.sin(t * 9 + i * 3) * 14]; } else { e = [ax + sd * 90, ay + 60]; h = [ax + sd * 10, ay + 130]; } limb([[ax, ay], e, h], LW * 0.82, o.dark || Q.aus2); cut(P_circ(h[0], h[1], LW * 0.75), Q.white, { edge: 5, shadow: 0.6 }); });
    cut(() => poly(pts), col, { shadow: 1.6, edge: 14 });
    ctx.save(); poly(pts); ctx.clip();
    if (!o.shape) { ctx.fillStyle = Q.ausHi; ctx.beginPath(); ctx.ellipse(-120, -190, 330, 120, 0.2, 0, TAU); ctx.fill(); ctx.fillStyle = Q.aus2; ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.ellipse(330, 180, 130, 230, 0.4, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(-330, 230, 170, 90, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; grain(150, 4, -400, -310, 800, 620, 'rgba(120,40,0,0.20)', 5); grain(70, 8, -400, -310, 800, 620, 'rgba(255,230,170,0.35)', 5);
    } else { grain(60, 5, -300, -240, 600, 480, 'rgba(0,0,0,0.12)', 5); ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.beginPath(); ctx.ellipse(-60, -120, 200, 80, 0.2, 0, TAU); ctx.fill(); }
    ctx.restore();
    const f = o.face || [0, -40, 1], m = o.mood || 'run', [lx, ly] = o.look || [0.6, -0.2], blink = ((t + 1.3) % 2.7) < 0.09;
    at(f[0], f[1], f[2], f[3] || 0, () => {
      const big = m === 'shock' || m === 'caught' ? 1.22 : 1, lid = blink ? { col, k: 0.95 } : m === 'smug' ? { col, k: 0.42 } : m === 'sly' ? { col, k: 0.36 } : 0;
      if (m === 'bliss') for (const x of [-92, 92]) { ctx.beginPath(); ctx.arc(x, 0, 52, Math.PI * 1.1, Math.PI * 1.9); ctx.strokeStyle = Q.ink; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.stroke(); }
      else { eye(-92, 0, 74 * big, lx, ly, lid); eye(92, 0, 74 * big, lx, ly, lid); }
      ell(-182, 62, 38, 24, 'rgba(226,40,60,0.45)'); ell(182, 62, 38, 24, 'rgba(226,40,60,0.45)');
      const B = { run: [-0.15, 0.15, -98], guilty: [-0.38, 0.38, -104], smug: [0.12, -0.34, -98], sly: [0.3, -0.3, -80], shock: [-0.2, 0.2, -128], caught: [-0.4, 0.4, -128], bliss: [-0.1, 0.1, -88], grin: [-0.12, 0.12, -106] }[m] || [0, 0, -100];
      brow(-92, B[2], 104, B[0], o.dark ? Q.ink : '#7A2A06'); brow(92, B[2], 104, B[1], o.dark ? Q.ink : '#7A2A06');
      mouth({ run: 'pant', guilty: 'wob', smug: 'smirk', sly: 'smirk', shock: 'o', caught: 'wob', bliss: 'smile', grin: 'grin' }[m], 0, 112, 0.95, t);
      if (o.sweat) for (let i = 0; i < 4; i++) { const k = (t * 2 + i * 0.27) % 1, sx = i % 2 ? 1 : -1; ell(sx * (190 + k * 150), -110 - Math.sin(k * 3) * 70 + k * 60, 13, 20, 'rgba(214,244,255,' + (1 - k) + ')', sx * 0.6); }
    });
  });
}
/** little Tasmania hurrying behind */
export function tas(x, y, s, t, o = {}) { country({ x, y, s, t, sp: o.sp || 24, run: o.run ?? 1, shape: G.TAS.map(([a, b]) => [a * 3.4, b * 3.4]), hips: [[-55, 90], [55, 90]], legLen: 110, limb: 34, face: [0, -10, 0.62], mood: o.mood || 'grin', look: o.look || [0.5, -0.3], arms: null, shoe: '#2B6CD4', rot: o.rot, col: Q.ausHi }); }

// ── the mapmaker ──
/** o = { x, y (feet), s, rot, mood, look, L:[x,y], R:[x,y] hand targets (local, y up is negative), fly (legs flail), hold(fn at right hand), hair, web, flip, t } */
export function lady(o) {
  const t = o.t || 0, m = o.mood || 'happy', L = o.L || [-150, -150], R = o.R || [150, -150];
  at(o.x, o.y, [(o.s || 1) * (o.flip ? -1 : 1), o.s || 1], o.rot || 0, () => {
    const br = Math.sin(t * 5) * 4;
    if (o.legs !== false) for (const k of [-1, 1]) { const a = t * 20 + k * 1.5, fx = o.fly ? k * 40 + Math.sin(a) * 50 : o.walk ? k * 40 + Math.sin(t * 12 + k * 1.57) * 55 : k * 46, fy = o.fly ? 20 + Math.cos(a) * 26 : 0; limb([[k * 36, -110], [fx * 0.8, -50], [fx, fy - 10]], 26, Q.navy); ell(fx + 14, fy + 2, 40, 18, P.edge); ell(fx + 14, fy + 2, 35, 14, Q.ink); }
    // hair back
    cut(() => { ctx.beginPath(); ctx.ellipse(0, -372 + br, 162, 168, 0, 0, TAU); if (o.hair) { ctx.roundRect(-160, -380, 320, 190 + o.hair, 50); } }, Q.hair, { edge: 6, shadow: 0.8 });
    // coat
    cut(() => { ctx.beginPath(); ctx.moveTo(-78, -262 + br); ctx.quadraticCurveTo(0, -290, 78, -262 + br); ctx.lineTo(128, -72); ctx.quadraticCurveTo(0, -46, -128, -72); ctx.closePath(); }, Q.mag); line([[0, -262], [0, -66]], Q.mag2, 6); for (const y of [-210, -160, -110]) circle(16, y, 9, Q.gold);
    cut(P_poly([[-60, -268 + br], [0, -226 + br], [60, -268 + br], [34, -290 + br], [-34, -290 + br]]), Q.gold, { edge: 4, shadow: 0.4 });
    // head
    cut(P_circ(0, -390 + br, 134), Q.skin, { edge: 6 });
    at(0, -390 + br, 1, 0, () => {
      cut(() => { ctx.beginPath(); ctx.moveTo(-136, -30); ctx.quadraticCurveTo(-130, -128, 0, -134); ctx.quadraticCurveTo(130, -128, 136, -30); ctx.quadraticCurveTo(92, -84, 40, -70); ctx.quadraticCurveTo(-30, -90, -136, -30); ctx.closePath(); }, Q.hair, { edge: 0, shadow: 0 });
      cut(() => { ctx.beginPath(); ctx.ellipse(12, -128, 150, 52, -0.12, 0, TAU); }, Q.navy, { edge: 6, shadow: 0.6 }); circle(20, -186, 15, P.edge); circle(20, -186, 11, Q.gold);
      at(142, -40, 1, 0.5, () => { cut(P_rr(-9, -78, 18, 110, 3), Q.gold, { edge: 4, shadow: 0.4 }); cut(P_poly([[-9, 32], [9, 32], [0, 56]]), '#F4DDB8', { edge: 0, shadow: 0 }); });
      const [lx, ly] = o.look || [0, 0], wide = m === 'scream' || m === 'shock' ? 1.18 : 1, lid = ((t + 1) % 3.1) < 0.09 && !o.stare ? { col: Q.skin, k: 0.95 } : m === 'sly' ? { col: Q.skin, k: 0.4 } : m === 'dead' ? { col: Q.skin, k: 0.46 } : 0;
      if (m === 'sleep') for (const x of [-56, 56]) { ctx.beginPath(); ctx.arc(x, -8, 32, Math.PI * 0.1, Math.PI * 0.9); ctx.strokeStyle = Q.ink; ctx.lineWidth = 11; ctx.lineCap = 'round'; ctx.stroke(); }
      else if (m === 'joy') for (const x of [-56, 56]) { ctx.beginPath(); ctx.arc(x, 12, 34, Math.PI * 1.1, Math.PI * 1.9); ctx.strokeStyle = Q.ink; ctx.lineWidth = 11; ctx.lineCap = 'round'; ctx.stroke(); }
      else { eye(-56, 0, 46 * wide, lx, ly, lid); eye(56, 0, 46 * wide, lx, ly, lid); }
      for (const x of [-56, 56]) { ctx.beginPath(); ctx.arc(x, 0, 60, 0, TAU); ctx.strokeStyle = Q.gold; ctx.lineWidth = 9; ctx.stroke(); } line([[-6, -4], [6, -4]], Q.gold, 9);
      const B = { scream: [-0.35, 0.35, -78], shock: [-0.25, 0.25, -82], happy: [-0.1, 0.1, -74], joy: [-0.2, 0.2, -72], sly: [0.36, -0.36, -62], dead: [0, 0, -66], sad: [-0.4, 0.4, -72], mad: [0.42, -0.42, -62] }[m] || [0, 0, -72]; brow(-56, B[2], 66, B[0], Q.ink, 13); brow(56, B[2], 66, B[1], Q.ink, 13);
      ell(-100, 46, 24, 15, 'rgba(226,60,80,0.4)'); ell(100, 46, 24, 15, 'rgba(226,60,80,0.4)');
      mouth({ scream: 'scream', shock: 'o', happy: 'smile', joy: 'grin', sly: 'smirk', dead: 'flat', sleep: 'o', sad: 'frown', mad: 'frown' }[m], 0, 78, m === 'scream' ? 0.72 : 0.62, t);
      if (m === 'joy') for (const k of [0, 1]) { const q = (t * 1.6 + k * 0.5) % 1; ell(-104 - q * 20, 20 + q * 90, 11, 17, '#7FD6F2'); ell(104 + q * 20, 20 + ((q + 0.3) % 1) * 90, 11, 17, '#7FD6F2'); }
    });
    // arms in front
    for (const [sd, h] of [[-1, L], [1, R]]) { const sx = sd * 82, sy = -236 + br; limb([[sx, sy], o.elbow ? [sx + sd * o.elbow, (sy + h[1]) / 2 + 30] : [(sx + h[0]) / 2 + sd * 34, (sy + h[1]) / 2 + 34], h], 40, Q.mag); cut(P_circ(h[0], h[1], 27), Q.skin, { edge: 5, shadow: 0.5 }); if (o.nails) for (let i = -1.5; i <= 1.5; i++) { const n = o.nails, bx = h[0] + i * 19, by = h[1] - 16, tx = bx + i * 9, ty = by - 40; limb([[bx, by], [tx, ty]], 17, Q.skin); const ex = tx + i * 26 + sd * n * 0.16, ey = ty - n; cut(() => { ctx.beginPath(); ctx.moveTo(tx - 10, ty + 6); ctx.quadraticCurveTo(tx - 16 + i * 10, ty - n * 0.6, ex, ey); ctx.quadraticCurveTo(tx + 20 + i * 14, ty - n * 0.55, tx + 10, ty + 6); ctx.closePath(); }, '#FF7FA6', { edge: 5, shadow: 0.4 }); } }
    if (o.hold) o.hold(R, L);
    if (o.web) { ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 4; for (const [cx, cy, a0] of [[-150, -540, 0.2], [130, -250, 2.4]]) for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a0 + i * 0.35) * 130, cy + Math.sin(a0 + i * 0.35) * 130); ctx.stroke(); if (i < 4) for (const r of [50, 90, 125]) { ctx.beginPath(); ctx.moveTo(cx + Math.cos(a0 + i * 0.35) * r, cy + Math.sin(a0 + i * 0.35) * r); ctx.quadraticCurveTo(cx + Math.cos(a0 + i * 0.35 + 0.17) * r * 0.86, cy + Math.sin(a0 + i * 0.35 + 0.17) * r * 0.86, cx + Math.cos(a0 + (i + 1) * 0.35) * r, cy + Math.sin(a0 + (i + 1) * 0.35) * r); ctx.stroke(); } } }
  });
}
// ── places and props ──
export function studio(key = 'a') { page('studio' + key, () => { ctx.fillStyle = '#E9A84C'; ctx.fillRect(-300, -300, 1700, 2600); for (let x = -200; x < 1300; x += 120) { ctx.fillStyle = 'rgba(190,90,30,0.16)'; ctx.fillRect(x, -300, 60, 1900); } cut(P_rr(-300, 1330, 1700, 900, 0), Q.wood, { edge: 6 }); for (let i = 0; i < 6; i++) line([[-250, 1420 + i * 105], [1350, 1420 + i * 105]], 'rgba(70,30,10,0.35)', 6);
  for (const [x, y, c] of [[60, 180, Q.sea], [1010, 240, Q.mag]]) { cut(P_rr(x - 130, y - 100, 260, 200, 6), Q.white); at(x, y, 0.24, 0, () => { poly(c === Q.sea ? G.USA : G.BRA); ctx.fillStyle = c; ctx.fill(); }); }
  for (let i = 0; i < 5; i++) at(930 + i * 44, 1250 + (i % 2) * 30, 1, -0.08 + i * 0.05, () => { cut(P_rr(-24, -330, 48, 420, 24), [Q.white, Q.land, '#F2C9B0', Q.white, Q.land2][i]); ell(0, -308, 14, 9, 'rgba(90,50,20,0.5)'); }); cut(P_poly([[880, 1180], [1160, 1180], [1130, 1440], [910, 1440]]), Q.wood2); }); }
export function sky(key, a, b) { page('sky' + key, () => { const g = ctx.createLinearGradient(0, 0, 0, 1500); g.addColorStop(0, a); g.addColorStop(1, b); ctx.fillStyle = g; ctx.fillRect(-300, -300, 1700, 2600); grain(260, 2, -200, -200, 1480, 2300, 'rgba(255,255,255,0.12)', 4); }); }
export function rope(a, b, sag = 40, w = 16) { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + sag]; const p = () => { ctx.beginPath(); ctx.moveTo(...a); ctx.quadraticCurveTo(...m, ...b); }; ctx.lineCap = 'round'; p(); ctx.strokeStyle = Q.ink; ctx.lineWidth = w + 8; ctx.stroke(); p(); ctx.strokeStyle = '#F2D48C'; ctx.lineWidth = w; ctx.stroke(); ctx.setLineDash([10, 14]); p(); ctx.strokeStyle = '#A8712E'; ctx.lineWidth = w * 0.7; ctx.stroke(); ctx.setLineDash([]); }
export function puff(x, y, r, a = 1) { ctx.save(); ctx.globalAlpha *= clamp(a); cut(() => { ctx.beginPath(); for (const [dx, dy, k] of [[-0.7, 0.1, 0.6], [0, -0.3, 0.8], [0.7, 0.1, 0.6], [0, 0.3, 0.7]]) { ctx.moveTo(x + dx * r + k * r, y + dy * r); ctx.arc(x + dx * r, y + dy * r, k * r, 0, TAU); } }, '#FFF6E0', { shadow: 0.5, edge: 0 }); ctx.restore(); }
export function splash(x, y, s, t, n = 9) { for (let i = 0; i < n; i++) { const k = (t * 2.2 + rnd(i) ) % 1, a = -Math.PI * (0.15 + 0.7 * rnd(i + 7)), r = k * 150 * s; const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r + k * k * 150 * s; ell(px, py, 20 * s * (1 - k * 0.6), 26 * s * (1 - k * 0.6), P.edge); ell(px, py, 15 * s * (1 - k * 0.6), 20 * s * (1 - k * 0.6), '#7FE0E0'); } }
export function speed(t, a = 0.7, dir = [0.35, -1], n = 12, col = '#FFF9EA') { ctx.save(); ctx.globalAlpha = a; const l = Math.hypot(...dir), ux = dir[0] / l, uy = dir[1] / l; for (let i = 0; i < n; i++) { const k = (t * 1.9 + rnd(i * 5)) % 1, x = -100 + rnd(i * 3) * 1280 - ux * k * 900 + ux * 450, y = -100 + rnd(i * 7) * 2000 - uy * k * 900 + uy * 450, q = 120 + rnd(i) * 160; line([[x, y], [x - ux * q, y - uy * q]], col, 8 + rnd(i) * 6); } ctx.restore(); }
export function confetti(t, n = 60) { for (let i = 0; i < n; i++) { const x = rnd(i) * 1080 + Math.sin(t * 4 + i) * 30, y = ((rnd(i + 50) * 1900 + t * 620 * (0.6 + rnd(i + 9))) % 2000) - 60; at(x, y, 1, t * 6 + i, () => { ctx.fillStyle = [Q.gold, Q.mag, '#fff', '#2B6CD4', '#E32F4B'][i % 5]; ctx.fillRect(-13, -8 * Math.cos(t * 9 + i), 26, 16 * Math.cos(t * 9 + i)); }); } }
export function tag(text, x, y, sc, o = {}) { if (sc <= 0) return; at(x, y, sc, o.rot || 0, () => { ctx.font = `700 ${o.size || 120}px Caladea`; const w = ctx.measureText(text).width + 80, h = (o.size || 120) * 1.35; cut(P_rr(-w / 2, -h / 2, w, h, 10), o.bg || Q.gold); ctx.fillStyle = o.fg || Q.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 8); }); }
export { G, K, eye, mouth, shoe, brow };
