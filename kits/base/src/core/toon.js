// Toon people: flat 2D cartoon characters (thick ink outlines, big round heads, bean bodies, stick limbs) that live
// inside the 3D world as camera-facing cut-outs with real shadows.
//
//   drawToon(g, look, st)   draws one character into any 2D context, in a 512 x 1024 box (feet at y 1000)
//   new Toon(look, { height })  a 3D cut-out:  .set(st) every frame, .face(camera), .group (position it), .tint(col)
//
// look = { body: '#E8734A', shade?, pattern: 'plain'|'check'|'stripes'|'overalls'|'vest'|'apron', patCol,
//          hat: 'none'|'cap'|'bowler'|'boater'|'beanie'|'visor'|'tophat'|'bun'|'flower', hatCol, band,
//          neck: 'none'|'bowtie'|'tie'|'scarf'|'collar', neckCol, dots,
//          extra: ['mustache','glasses','freckles','blush','pencil','monocle'], head: '#F7F7FA' }
// st   = { mood: 'neutral'|'smug'|'happy'|'laugh'|'shock'|'worried'|'angry'|'sad'|'sly'|'proud'|'tired'|'dizzy',
//          look: [dx, dy] (-1..1 pupils), blink 0..1, talk 0..1 (mouth open), sweat, tears,
//          armL / armR: [shoulder°, elbow°]  (0 = hanging down, + = outward/up, elbow + = bends up),
//          legs: 'stand'|'walk'|'run'|'sit'|'jump', phase (walk cycle, radians), lean°, bob (px), squash,
//          holdL / holdR: (g, x, y, angle) => draws a prop in that hand,  flip (mirror left/right) }
import * as THREE from 'three';

export const INK = '#1F1C33';
const LW = 9;
const R2D = Math.PI / 180;

export function shadeOf(hex, k = 0.78) {
  const n = parseInt(hex.slice(1), 16), r = (n >> 16) & 255, gg = (n >> 8) & 255, b = n & 255;
  const f = (v) => Math.max(0, Math.min(255, Math.round(v * k)));
  return '#' + ((1 << 24) + (f(r) << 16) + (f(gg) << 8) + f(b)).toString(16).slice(1);
}

function foot(g, L, fx, fy, side) {
  if (L.legCol) { g.save(); g.lineCap = 'round'; for (const [c, w] of [[INK, 30], [L.legCol, 16]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); [-30, 4, 36].forEach((d) => { g.moveTo(fx, fy - 14); g.lineTo(fx + d + side * 4, fy - 4); }); g.stroke(); } g.restore(); return; }
  if (L.shoe) { g.save(); g.translate(fx + side * 8, fy); g.scale(side * (L.shoeK || 1), L.shoeK || 1); g.lineWidth = 6; g.strokeStyle = INK; g.lineJoin = 'round'; g.fillStyle = L.shoe; g.beginPath(); g.moveTo(-24, -8); g.lineTo(-24, -48); g.lineTo(12, -48); g.quadraticCurveTo(22, -28, 50, -24); g.quadraticCurveTo(62, -18, 60, -8); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = L.shoeSole || '#FFFFFF'; g.beginPath(); g.roundRect(-28, -14, 92, 14, 6); g.fill(); g.stroke(); g.strokeStyle = L.shoeSole || '#FFFFFF'; g.lineWidth = 5; g.beginPath(); g.moveTo(8, -36); g.lineTo(20, -42); g.moveTo(18, -28); g.lineTo(30, -36); g.stroke(); if (L.studs) { g.fillStyle = '#8A93A6'; g.strokeStyle = INK; g.lineWidth = 3; [-18, 2, 22, 42].forEach((d) => { g.beginPath(); g.rect(d, -1, 10, 8); g.fill(); g.stroke(); }); } g.restore(); return; }
  if (!L.skates) { g.fillStyle = INK; g.beginPath(); g.ellipse(fx + side * 10, fy - 4, 20, 10, 0, 0, Math.PI * 2); g.fill(); return; }
  g.save(); g.lineWidth = 6; g.strokeStyle = INK; g.fillStyle = L.skateCol || '#1E2230';
  g.beginPath(); g.roundRect(fx - 18 + side * 4, fy - 46, 40, 40, [10, 10, 4, 4]); g.fill(); g.stroke();
  g.beginPath(); g.roundRect(fx - 22 + side * 8, fy - 14, 48, 14, 6); g.fill(); g.stroke();
  g.strokeStyle = '#C9D2DC'; g.lineWidth = 6; g.beginPath(); g.moveTo(fx - 24 + side * 8, fy + 6); g.lineTo(fx + 30 + side * 8, fy + 6); g.stroke();
  g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(fx - 26 + side * 8, fy + 10); g.lineTo(fx + 32 + side * 8, fy + 10); g.stroke(); g.restore();
}
// ---------- the drawing ----------
export function drawToon(g, look = {}, st = {}) {
  const L = { body: '#E8734A', head: '#F7F7FA', hat: 'none', neck: 'none', pattern: 'plain', extra: [], ...look };
  const S = { mood: 'neutral', look: [0, 0], blink: 0, talk: 0, armL: [8, 6], armR: [8, 6], legs: 'stand', phase: 0, lean: 0, bob: 0, squash: 0, ...st };
  g.save();
  g.lineCap = 'round'; g.lineJoin = 'round';
  if (S.flip) { g.translate(512, 0); g.scale(-1, 1); }
  // whole-body lean pivots at the feet
  if (S.headOnly) { chickHead(g, 256, 178, 150, L.head2 || '#FFD21F', S); g.restore(); return {}; }
  g.translate(256, 1000); g.rotate((S.lean || 0) * R2D); g.translate(-256, -1000);
  const sit = S.legs === 'sit', jump = S.legs === 'jump';
  const by = (sit ? 210 : 0) + (L.kid ? 190 : 0) + (S.bob || 0) + (jump ? -60 : 0);       // how far the upper body drops (kids: short legs)
  const sq = 1 + (S.squash || 0);
  // body box
  const bx = 256, top = 330 + by, bot = 600 + by * 0.98, bw = 92;     // half width at the hips
  const hipY = bot - 26;

  // ---- things worn on the back: bridal veil, vampire cape ----
  const under = (p, c, a = 1) => { g.save(); g.globalAlpha = a; g.fillStyle = c; g.fill(p); g.restore(); g.strokeStyle = INK; g.lineWidth = 7; g.stroke(p); };
  if (L.veil) { const p = new Path2D(), w = S.wind || 0, y0 = 60 + by; p.moveTo(160, y0); p.bezierCurveTo(40, y0 + 60, 60 - w * 40, 420 + by, 20 - w * 70, 700 + by * .6); p.quadraticCurveTo(130, 740 + by * .6, 256, 700 + by * .6); p.quadraticCurveTo(380, 740 + by * .6, 492 - w * 70, 700 + by * .6); p.bezierCurveTo(452 - w * 40, 420 + by, 472, y0 + 60, 352, y0); p.closePath(); under(p, '#DDEBFF', .92); }
  if (L.cape) { const p = new Path2D(), k = S.capeUp || 0; p.moveTo(190, 330 + by); p.lineTo(90, 210 + by); p.lineTo(120, 400 + by); p.bezierCurveTo(60 - k * 90, 560 + by, 40 - k * 110, 760, 30 - k * 60, 930 - k * 120); [0, 1, 2, 3].forEach((i) => p.quadraticCurveTo(30 + i * 113 + 56, 880 - k * 120, 30 + (i + 1) * 113, 930 - (i === 3 ? k * 120 : 0))); p.bezierCurveTo(472 + k * 110, 760, 452 + k * 90, 560 + by, 392, 400 + by); p.lineTo(422, 210 + by); p.lineTo(322, 330 + by); p.closePath(); under(p, L.cape); }
  // ---- legs (behind the body) ----
  g.strokeStyle = L.legCol ? shadeOf(L.legCol, 0.92) : INK; g.lineWidth = L.legCol ? 22 : 15;
  const leg = (sx, side) => {
    let kx, ky, fx, fy;
    if (sit) {                                           // thighs come toward us (short), shins hang down
      const kx2 = sx + side * 30, ky2 = hipY + 44; fx = sx + side * 34; fy = 1000;
      g.beginPath(); g.moveTo(sx, hipY); g.lineTo(kx2, ky2); g.lineTo(fx, fy); g.stroke();
      foot(g, L, fx, fy, side); return;
    }
    else if (S.legs === 'walk' || S.legs === 'run') {
      const amp = S.legs === 'run' ? 1.0 : 0.55, a = Math.sin(S.phase + (side > 0 ? Math.PI : 0)) * amp;
      const lift = Math.max(0, -Math.cos(S.phase + (side > 0 ? Math.PI : 0))) * (S.legs === 'run' ? 70 : 34);
      kx = sx + a * 22 + side * 6; ky = hipY + 200 - lift * 0.6; fx = sx + a * 34 + side * 8; fy = 1000 - lift;
    } else if (jump) { kx = sx + side * 40; ky = hipY + 170; fx = sx + side * 18; fy = 940; }
    else { kx = sx + side * 4; ky = hipY + 210; fx = sx + side * 10; fy = 1000; }
    g.beginPath(); g.moveTo(sx, hipY); g.quadraticCurveTo(kx, ky, fx, fy); g.stroke();
    foot(g, L, fx, fy, side);
  };
  leg(bx - 42, -1); leg(bx + 42, 1);

  if (L.gown) { const p = new Path2D(), sw = (S.sway || 0) * 14; p.moveTo(bx - 84, bot - 110); if (sit) { p.bezierCurveTo(bx - 150, bot - 40, bx - 150, 960, bx - 140, 990); p.lineTo(bx + 140, 990); p.bezierCurveTo(bx + 150, 960, bx + 150, bot - 40, bx + 84, bot - 110); } else { p.bezierCurveTo(bx - 110, bot + 40, bx - 170 + sw, 900, bx - 196 + sw, 986); for (let i = 0; i < 4; i++) p.quadraticCurveTo(bx - 196 + sw + i * 98 + 49, 1012, bx - 196 + sw + (i + 1) * 98, 986); p.bezierCurveTo(bx + 170 + sw, 900, bx + 110, bot + 40, bx + 84, bot - 110); } p.closePath(); g.fillStyle = L.gown; g.fill(p); g.save(); g.clip(p); g.fillStyle = shadeOf(L.gown, .84); g.beginPath(); g.moveTo(bx + 60, bot - 60); g.lineTo(bx + 110, 1010); g.lineTo(bx + 240, 1010); g.lineTo(bx + 150, bot - 60); g.fill(); g.strokeStyle = shadeOf(L.gown, .78); g.lineWidth = 6; [-90, -20, 50].forEach((d) => { g.beginPath(); g.moveTo(bx + d * .4, bot); g.quadraticCurveTo(bx + d * .8, 850, bx + d * 1.4 + sw, 990); g.stroke(); }); g.restore(); g.strokeStyle = INK; g.lineWidth = LW; g.stroke(p); }
  // ---- body (a bean) ----
  const body = new Path2D();
  body.moveTo(bx - 58, top + 10);
  body.bezierCurveTo(bx - 80, top + 40, bx - bw - 6, bot - 120, bx - bw, bot - 50);
  body.bezierCurveTo(bx - bw + 4, bot + 6, bx + bw - 4, bot + 6, bx + bw, bot - 50);
  body.bezierCurveTo(bx + bw + 6, bot - 120, bx + 80, top + 40, bx + 58, top + 10);
  body.bezierCurveTo(bx + 30, top - 8, bx - 30, top - 8, bx - 58, top + 10);
  body.closePath();
  g.fillStyle = L.body; g.fill(body);
  g.save(); g.clip(body);
  drawPattern(g, L, bx, top, bot, bw);
  g.fillStyle = L.shade || shadeOf(L.body, 0.8); g.globalAlpha = 0.85;
  g.beginPath(); g.ellipse(bx + bw + 40, (top + bot) / 2 + 20, 70, 260, 0, 0, Math.PI * 2); g.fill();
  g.globalAlpha = 0.25; g.fillStyle = '#FFFFFF'; g.beginPath(); g.ellipse(bx - 50, top + 90, 16, 60, 0.2, 0, Math.PI * 2); g.fill();
  g.globalAlpha = 1; g.restore();
  g.strokeStyle = INK; g.lineWidth = LW; g.stroke(body);
  drawNeckwear(g, L, bx, top);

  // ---- arms (in front of the body) ----
  const hands = {};
  const arm = (side, [a, e], hold) => {
    const sx = bx + side * 66, sy = top + 46;
    const u = 118, lo = 112;
    const a1 = a * R2D, a2 = (a + e) * R2D;
    const ex = sx + side * Math.sin(a1) * u, ey = sy + Math.cos(a1) * u;
    const hx = ex + side * Math.sin(a2) * lo, hy = ey + Math.cos(a2) * lo;
    if (L.wing) { for (const [c, w] of [[INK, 58], [L.wing, 42]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo(ex, ey, hx, hy); g.stroke(); }
      if (side > 0 || side < 0) { g.strokeStyle = shadeOf(L.wing, 0.8); g.lineWidth = 5; [0.35, 0.6, 0.85].forEach((k) => { const x = sx + (hx - sx) * k, y = sy + (hy - sy) * k; g.beginPath(); g.arc(x, y, 12, 0.2, 2.6); g.stroke(); }); } }
    else { g.strokeStyle = INK; g.lineWidth = 14; g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo(ex, ey, hx, hy); g.stroke(); }
    if (hold) { g.save(); hold(g, hx, hy, side * (a + e) * R2D, side); g.restore(); }
    if (!L.wing && !(hold && hold.noDot)) { g.fillStyle = INK; g.beginPath(); g.ellipse(hx, hy, 15, 17, 0, 0, Math.PI * 2); g.fill(); }
    hands[side < 0 ? 'L' : 'R'] = [hx, hy];
  };
  if (!S.noL) arm(-1, S.armL, S.holdL); if (!S.topR && !S.noR) arm(1, S.armR, S.holdR);
  if (S.clapFx && hands.L && hands.R) { const mx = (hands.L[0] + hands.R[0]) / 2, my = (hands.L[1] + hands.R[1]) / 2; g.strokeStyle = INK; g.lineWidth = 7; g.lineCap = 'round';
    [[-1, -0.6], [-1.15, 0.1], [-0.9, 0.75], [1, -0.6], [1.15, 0.1], [0.9, 0.75]].forEach(([dx, dy]) => { const ux = dx, uy = dy, l = Math.hypot(ux, uy); g.beginPath(); g.moveTo(mx + ux / l * 48, my + uy / l * 48); g.lineTo(mx + ux / l * 84, my + uy / l * 84); g.stroke(); }); }

  // ---- head ----
  const hx = 256, hy = 178 + by * 0.99, r = 138;
  g.save(); g.translate(hx, hy); g.scale(1 + (S.squash || 0) * -0.3, sq); g.translate(-hx, -hy);
  if (L.mask === 'chicken') { chickHead(g, hx, hy, 150, L.head2 || '#FFD21F', S); g.restore(); g.restore(); return hands; }
  if (L.hat === 'bun') { g.fillStyle = L.hatCol || '#6B4A3A'; g.beginPath(); g.arc(hx + 10, hy - r - 8, 46, 0, Math.PI * 2); g.fill(); g.strokeStyle = INK; g.lineWidth = LW; g.stroke(); }
  const head = new Path2D(); head.ellipse(hx, hy, r, r * 0.97, 0, 0, Math.PI * 2);
  g.fillStyle = L.head; g.fill(head);
  g.save(); g.clip(head);
  g.fillStyle = shadeOf(L.head, 0.9); g.beginPath(); g.arc(hx + 52, hy + 44, r, 0, Math.PI * 2); g.rect(hx - 400, hy - 400, 800, 800); g.fill('evenodd');
  g.restore();
  g.strokeStyle = INK; g.lineWidth = LW + 1; g.stroke(head);
  drawFace(g, L, S, hx, hy);
  drawHat(g, L, hx, hy, r);
  if (L.veil) { const top = hy - r * .97 - 14; g.fillStyle = '#FFD02E'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(hx - 80, top + 6); g.lineTo(hx - 88, top - 50); g.lineTo(hx - 46, top - 28); g.lineTo(hx, top - 74); g.lineTo(hx + 46, top - 28); g.lineTo(hx + 88, top - 50); g.lineTo(hx + 80, top + 6); g.quadraticCurveTo(hx, top - 24, hx - 80, top + 6); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#FF3D7F'; g.beginPath(); g.arc(hx, top - 36, 9, 0, 7); g.fill(); }
  if (L.fangs) { g.fillStyle = '#FFFFFF'; g.strokeStyle = INK; g.lineWidth = 4; const y = hy + 74; [-1, 1].forEach((s) => { g.beginPath(); g.moveTo(hx + s * 20 - 9, y); g.lineTo(hx + s * 20 + 9, y); g.lineTo(hx + s * 20, y + 26); g.closePath(); g.fill(); g.stroke(); }); }
  if (S.icing) { const k = S.icing; g.fillStyle = S.icingCol || '#2F6BFF'; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.moveTo(hx - r * 1.08, hy - r * .35); g.bezierCurveTo(hx - r * 1.1, hy - r * 1.5, hx + r * 1.1, hy - r * 1.5, hx + r * 1.08, hy - r * .35); [[.8, .5], [.45, .05], [.1, .3], [-.3, .02], [-.7, .42]].forEach(([a, d]) => { g.quadraticCurveTo(hx + r * (a + .13), hy - r * .5 + r * d * k * 2, hx + r * a, hy - r * .5 + r * d * k * 1.4); g.quadraticCurveTo(hx + r * (a - .1), hy - r * .8, hx + r * (a - .2), hy - r * .55); }); g.closePath(); g.fill(); g.stroke(); }
  g.restore();
  if (S.topR) arm(1, S.armR, S.holdR);
  g.restore();
  return hands;
}

function drawPattern(g, L, bx, top, bot, bw) {
  const pc = L.patCol || shadeOf(L.body, 0.7);
  if (L.pattern === 'check') {
    g.strokeStyle = pc; g.globalAlpha = 0.55; g.lineWidth = 6;
    for (let x = bx - 120; x < bx + 120; x += 34) { g.beginPath(); g.moveTo(x, top - 20); g.lineTo(x, bot + 20); g.stroke(); }
    for (let y = top; y < bot + 20; y += 34) { g.beginPath(); g.moveTo(bx - 130, y); g.lineTo(bx + 130, y); g.stroke(); }
    g.lineWidth = 2; g.globalAlpha = 0.5; g.strokeStyle = L.patCol2 || '#B5372E';
    for (let x = bx - 103; x < bx + 120; x += 68) { g.beginPath(); g.moveTo(x, top - 20); g.lineTo(x, bot + 20); g.stroke(); }
    g.globalAlpha = 1;
  } else if (L.pattern === 'stripes') {
    g.fillStyle = pc; for (let x = bx - 130; x < bx + 130; x += 36) g.fillRect(x, top - 20, 14, bot - top + 40);
  } else if (L.pattern === 'overalls') {
    g.fillStyle = L.patCol || '#3E5FA8';
    g.beginPath(); g.roundRect(bx - 62, top + 110, 124, 110, 14); g.fill(); g.fillRect(bx - 130, top + 190, 260, 200);
    g.strokeStyle = shadeOf(g.fillStyle, 0.75); g.lineWidth = 4; g.setLineDash([8, 7]); g.strokeRect(bx - 48, top + 124, 96, 80); g.setLineDash([]);
    g.fillStyle = L.patCol || '#3E5FA8'; g.fillRect(bx - 58, top, 16, 120); g.fillRect(bx + 42, top, 16, 120);
    g.fillStyle = '#F1C24B'; [[-50, 118], [50, 118]].forEach(([dx, dy]) => { g.beginPath(); g.arc(bx + dx, top + dy, 8, 0, 7); g.fill(); });
  } else if (L.pattern === 'doc') {                          // white coat over a pink top, badge and pocket
    g.fillStyle = '#FF4F8B'; g.beginPath(); g.moveTo(bx - 44, top - 14); g.lineTo(bx, top + 130); g.lineTo(bx + 44, top - 14); g.fill(); g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(bx - 44, top - 14); g.lineTo(bx, top + 130); g.lineTo(bx + 44, top - 14); g.moveTo(bx, top + 130); g.lineTo(bx, bot + 20); g.stroke(); g.fillStyle = '#E8152F'; g.fillRect(bx + 38, top + 118, 14, 42); g.fillRect(bx + 24, top + 132, 42, 14);
  } else if (L.pattern === 'vest') {
    g.fillStyle = L.patCol || '#3B3346';
    g.beginPath(); g.moveTo(bx - 140, top - 10); g.lineTo(bx - 8, top + 120); g.lineTo(bx - 8, bot + 20); g.lineTo(bx - 140, bot + 20); g.fill();
    g.beginPath(); g.moveTo(bx + 140, top - 10); g.lineTo(bx + 8, top + 120); g.lineTo(bx + 8, bot + 20); g.lineTo(bx + 140, bot + 20); g.fill();
    g.fillStyle = '#E9C46A'; [150, 195, 240].forEach((dy) => { g.beginPath(); g.arc(bx + 26, top + dy, 6, 0, 7); g.fill(); });
  } else if (L.pattern === 'stamps' || L.stamps) {
    const n = L.stamps ?? 6; const spots = [[-50, 70, -0.2], [30, 60, 0.15], [-10, 140, 0.05], [50, 150, -0.12], [-60, 180, 0.18], [10, 215, -0.1], [-30, 100, 0.3], [60, 105, 0.08], [20, 175, 0.25], [-45, 240, -0.05]];
    spots.slice(0, n).forEach(([dx, dy, r], i) => { g.save(); g.translate(bx + dx, top + dy); g.rotate(r); const cols = ['#D8343F', '#3C6FB6', '#2E8A5A', '#E2B33C', '#8C6FC9']; g.fillStyle = '#FFFDF4'; g.strokeStyle = INK; g.lineWidth = 3;
      g.beginPath(); g.rect(-22, -27, 44, 54); g.fill(); g.stroke(); g.fillStyle = cols[i % 5]; g.fillRect(-15, -20, 30, 32); g.fillStyle = '#FFFDF4'; g.font = '900 13px Inter'; g.textAlign = 'center'; g.fillText(i % 2 ? '5¢' : '2¢', 0, 22);
      g.beginPath(); g.arc(0, -6, 8, 0, 7); g.fill(); g.restore(); });
  } else if (L.pattern === 'sequin') {                       // sparkly stage jacket: sequin dots + open lapels
    const c1 = L.patCol || '#FFF3B0';
    for (let y = top - 10, r0 = 0; y < bot + 20; y += 15, r0++) for (let x = bx - 130 + (r0 % 2) * 8; x < bx + 130; x += 16) {
      const k = Math.sin(x * 0.37 + y * 0.53 + (L.sparkle || 0)); g.fillStyle = k > 0.55 ? c1 : k < -0.6 ? shadeOf(L.body, 0.7) : shadeOf(L.body, 1.08); g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); }
    g.fillStyle = '#FFFFFF'; for (let i = 0; i < 7; i++) { const x = bx - 70 + ((i * 53) % 140), y = top + 40 + ((i * 71) % (bot - top - 60)); g.beginPath(); g.moveTo(x, y - 14); g.lineTo(x + 4, y - 4); g.lineTo(x + 14, y); g.lineTo(x + 4, y + 4); g.lineTo(x, y + 14); g.lineTo(x - 4, y + 4); g.lineTo(x - 14, y); g.lineTo(x - 4, y - 4); g.closePath(); g.fill(); }
    g.fillStyle = L.shirt || '#FFFFFF'; g.beginPath(); g.moveTo(bx - 34, top - 5); g.lineTo(bx, top + 120); g.lineTo(bx + 34, top - 5); g.closePath(); g.fill();
    g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(bx - 34, top - 5); g.lineTo(bx, top + 120); g.lineTo(bx + 34, top - 5); g.stroke();
  } else if (L.pattern === 'uniform') {                       // pilot / crew uniform: gold buttons + wings badge
    g.fillStyle = '#E2B33C'; [150, 200, 250].forEach((dy) => { g.beginPath(); g.arc(bx, top + dy, 7, 0, 7); g.fill(); });
    g.fillStyle = '#E2B33C'; g.beginPath(); g.ellipse(bx - 45, top + 75, 26, 7, 0, 0, 7); g.fill();
  } else if (L.pattern === 'feathers') {                      // chicken suit: scallop feathers, zipper, number bib
    g.strokeStyle = shadeOf(L.body, 0.78); g.lineWidth = 5; for (let y = top + 20, r0 = 0; y < bot + 20; y += 34, r0++) for (let x = bx - 130 + (r0 % 2) * 22; x < bx + 130; x += 44) { g.beginPath(); g.arc(x, y, 20, 0.15, Math.PI - 0.15); g.stroke(); }
    g.fillStyle = '#FFF6D0'; g.beginPath(); g.ellipse(bx, bot - 70, 66, 110, 0, 0, 7); g.fill();
    const br = L.zip || 0;
    if (br > 0) { g.fillStyle = '#7B3FE4'; g.strokeStyle = INK; g.lineWidth = 6; const p2 = new Path2D(); p2.moveTo(bx, top + 10); p2.quadraticCurveTo(bx - 46 * br, top + 90, bx - 8, top + 210); p2.quadraticCurveTo(bx + 46 * br, top + 100, bx, top + 10); g.fill(p2); g.save(); g.clip(p2); if (L.zipStripes) { g.fillStyle = '#FFFFFF'; for (let x = bx - 70; x < bx + 80; x += 30) g.fillRect(x, top, 11, 240); } g.restore(); g.stroke(p2); }
    if (!L.num) { g.strokeStyle = '#8A8FA0'; g.lineWidth = 7; g.setLineDash([5, 6]); g.beginPath(); g.moveTo(bx, top + (br ? 200 : 6)); g.lineTo(bx, bot); g.stroke(); g.setLineDash([]); }
    if (L.num) { g.fillStyle = '#FFFFFF'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.roundRect(bx - 62, top + 62, 124, 112, 12); g.fill(); g.stroke(); g.fillStyle = L.num === 4 ? '#E8243C' : INK; g.font = '900 96px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(L.num), bx, top + 124); }
  } else if (L.pattern === 'boxers') {                      // bare chest + heart boxer shorts
    g.strokeStyle = shadeOf(L.body, 0.7); g.lineWidth = 6; g.beginPath(); g.arc(bx + 4, top + 150, 7, 0, 7); g.stroke();
    g.fillStyle = L.patCol || '#FF5C8D'; g.fillRect(bx - 140, top + 176, 280, 200); g.fillStyle = '#FFFFFF'; g.fillRect(bx - 140, top + 168, 280, 20);
    g.strokeStyle = INK; g.lineWidth = 6; [168, 188].forEach((d) => { g.beginPath(); g.moveTo(bx - 140, top + d); g.lineTo(bx + 140, top + d); g.stroke(); });
    g.fillStyle = '#FFFFFF'; [[-56, 212], [0, 206], [56, 212], [-28, 244], [30, 246]].forEach(([dx, dy]) => { g.save(); g.translate(bx + dx, top + dy); g.beginPath(); g.moveTo(0, 14); g.bezierCurveTo(-26, -6, -14, -20, 0, -8); g.bezierCurveTo(14, -20, 26, -6, 0, 14); g.fill(); g.restore(); });
  } else if (L.pattern === 'team') {                         // matching family T-shirt: big white print
    g.fillStyle = L.patCol || '#FFFFFF'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    (L.print || ['BEST', 'FAMILY', 'EVER']).forEach((w, i) => { let f = 62; g.font = `900 ${f}px Inter`; while (g.measureText(w).width > 142) { f -= 1; g.font = `900 ${f}px Inter`; } g.fillText(w, bx - 2, top + 92 + i * 55); });
  } else if (L.pattern === 'apron') {
    g.fillStyle = L.patCol || '#F4EFE4'; g.beginPath(); g.roundRect(bx - 70, top + 90, 140, bot - top, 18); g.fill();
    g.strokeStyle = shadeOf(L.patCol || '#F4EFE4', 0.8); g.lineWidth = 4; g.beginPath(); g.roundRect(bx - 40, top + 190, 80, 60, 8); g.stroke();
  }
}

function drawNeckwear(g, L, bx, top) {
  const c = L.neckCol || '#D8343F';
  g.strokeStyle = INK; g.lineWidth = 6;
  if (L.neck === 'bowtie') {
    const y = top + 24, bt = new Path2D();
    bt.moveTo(bx, y); bt.bezierCurveTo(bx - 30, y - 30, bx - 64, y - 26, bx - 62, y); bt.bezierCurveTo(bx - 64, y + 26, bx - 30, y + 30, bx, y);
    bt.bezierCurveTo(bx + 30, y - 30, bx + 64, y - 26, bx + 62, y); bt.bezierCurveTo(bx + 64, y + 26, bx + 30, y + 30, bx, y);
    g.fillStyle = c; g.fill(bt);
    if (L.dots) { g.save(); g.clip(bt); g.fillStyle = '#FFFFFF'; for (let i = -3; i <= 3; i++) for (let j = -1; j <= 1; j++) { g.beginPath(); g.arc(bx + i * 18 + (j & 1) * 9, y + j * 15, 4.5, 0, 7); g.fill(); } g.restore(); }
    g.stroke(bt); g.fillStyle = shadeOf(c, 0.75); g.beginPath(); g.roundRect(bx - 13, y - 13, 26, 26, 6); g.fill(); g.stroke();
  } else if (L.neck === 'tie') {
    g.fillStyle = c; g.beginPath(); g.moveTo(bx - 14, top + 10); g.lineTo(bx + 14, top + 10); g.lineTo(bx + 20, top + 140); g.lineTo(bx, top + 170); g.lineTo(bx - 20, top + 140); g.closePath(); g.fill(); g.stroke();
  } else if (L.neck === 'scarf') {
    g.fillStyle = c; g.beginPath(); g.moveTo(bx + 20, top + 20); g.lineTo(bx + 58, top + 130); g.lineTo(bx + 24, top + 138); g.lineTo(bx + 6, top + 26); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(bx - 70, top + 4); g.quadraticCurveTo(bx, top + 44, bx + 70, top + 4); g.lineTo(bx + 66, top + 34); g.quadraticCurveTo(bx, top + 76, bx - 66, top + 34); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = shadeOf(c, 0.75); g.lineWidth = 4; g.beginPath(); g.moveTo(bx - 50, top + 26); g.quadraticCurveTo(bx, top + 56, bx + 50, top + 26); g.stroke();
  } else if (L.neck === 'collar') {
    g.fillStyle = '#FFFFFF';
    [-1, 1].forEach((s) => { g.beginPath(); g.moveTo(bx, top + 18); g.lineTo(bx + s * 56, top + 2); g.lineTo(bx + s * 40, top + 46); g.closePath(); g.fill(); g.stroke(); });
  }
}

function eye(g, x, y, S, side, L) {
  const [lx, ly] = S.look; const m = S.mood; const bl = S.blink || 0;
  g.fillStyle = INK; g.strokeStyle = INK;
  if (m === 'happy' || m === 'laugh' || (m === 'proud' && side > 0 && false)) {
    g.lineWidth = 10; g.beginPath(); g.arc(x, y + 10, 20, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); return;
  }
  if (m === 'dizzy') { g.lineWidth = 6; g.beginPath(); for (let a = 0; a < 12; a += 0.3) { const rr = a * 1.6; g.lineTo(x + Math.cos(a * side) * rr, y + Math.sin(a * side) * rr); } g.stroke(); return; }
  if (m === 'angry' && false) return;
  if (m === 'shock') {
    g.fillStyle = '#FFFFFF'; g.lineWidth = 6; g.beginPath(); g.ellipse(x, y, 26, 30, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = INK; g.beginPath(); g.arc(x + lx * 8, y + ly * 8, 7, 0, 7); g.fill(); return;
  }
  if (bl > 0.6) { g.lineWidth = 8; g.beginPath(); g.moveTo(x - 14, y + 4); g.quadraticCurveTo(x, y + 10, x + 14, y + 4); g.stroke(); return; }
  // pupil
  const px = x + lx * 9, py = y + ly * 8;
  g.beginPath(); g.ellipse(px, py, 13, 17 * (1 - bl * 0.6), 0, 0, 7); g.fill();
  if (m === 'smug' || m === 'tired' || m === 'sly' || m === 'proud') {           // heavy lid over the top half
    g.fillStyle = L.head; g.fillRect(x - 24, y - 28, 48, 26 + (m === 'tired' ? 6 : 0));
    g.lineWidth = 7; g.beginPath(); g.moveTo(x - 20, y - 2 + (m === 'tired' ? 6 : 0)); g.lineTo(x + 20, y - 2 + (m === 'tired' ? 6 : 0)); g.stroke();
  }
  if (m === 'sad' || m === 'worried') { g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(px - 3, py - 5, 3.5, 0, 7); g.fill(); }
}

function drawFace(g, L, S, hx, hy) {
  const m = S.mood, ex = 46, ey = hy + 4;
  // eyebrows
  const brow = { neutral: [4, 0], smug: [-8, 10], happy: [8, 0], laugh: [10, 0], shock: [24, 0], worried: [10, -16], angry: [-10, 22],
    sad: [8, -18], sly: [-6, 12], proud: [6, 4], tired: [-2, 0], dizzy: [14, 0] }[m] || [4, 0];
  g.strokeStyle = INK; g.lineWidth = 12;
  [-1, 1].forEach((s) => {
    let lift = brow[0], tilt = brow[1] * s;           // tilt > 0: inner end lower (angry)
    if ((m === 'smug' || m === 'sly') && s > 0) { lift = 16; tilt = -4; }
    const y = ey - 44 - lift;
    g.beginPath(); g.moveTo(hx + s * (ex - 26), y + tilt * 0.5); g.quadraticCurveTo(hx + s * ex, y - 7, hx + s * (ex + 26), y - tilt * 0.5);
    g.stroke();
  });
  if (L.extra.includes('mask')) { g.save(); g.fillStyle = INK; g.beginPath(); g.moveTo(hx - 134, ey - 30); g.quadraticCurveTo(hx, ey - 52, hx + 134, ey - 30); g.lineTo(hx + 134, ey + 24); g.quadraticCurveTo(hx + 60, ey + 52, hx, ey + 26); g.quadraticCurveTo(hx - 60, ey + 52, hx - 134, ey + 24); g.closePath(); g.fill(); g.fillStyle = '#FFFFFF'; [-1, 1].forEach((s) => { g.beginPath(); g.ellipse(hx + s * ex, ey, 31, 30, 0, 0, 7); g.fill(); }); g.restore(); }
  eye(g, hx - ex, ey, S, -1, L); eye(g, hx + ex, ey, S, 1, L);
  if (L.extra.includes('glasses')) { g.strokeStyle = INK; g.lineWidth = 5; [-1, 1].forEach((s) => { g.beginPath(); g.arc(hx + s * ex, ey, 30, 0, 7); g.stroke(); }); g.beginPath(); g.moveTo(hx - 16, ey - 4); g.lineTo(hx + 16, ey - 4); g.stroke(); }
  if (L.extra.includes('goggles')) { g.save(); g.strokeStyle = L.gogCol || '#FF4F8B'; g.lineWidth = 20; g.beginPath(); g.moveTo(hx - 136, ey - 10); g.lineTo(hx - 84, ey); g.moveTo(hx + 84, ey); g.lineTo(hx + 136, ey - 10); g.stroke(); [-1, 1].forEach((s) => { g.fillStyle = 'rgba(120,235,255,.38)'; g.strokeStyle = INK; g.lineWidth = 22; g.beginPath(); g.arc(hx + s * 47, ey, 42, 0, 7); g.fill(); g.stroke(); g.strokeStyle = L.gogCol || '#FF4F8B'; g.lineWidth = 11; g.stroke(); g.strokeStyle = '#FFFFFF'; g.lineWidth = 6; g.beginPath(); g.arc(hx + s * 47, ey, 30, 3.5, 4.4); g.stroke(); }); g.restore(); }
  if (L.extra.includes('monocle')) { g.strokeStyle = '#C9A13B'; g.lineWidth = 5; g.beginPath(); g.arc(hx + ex, ey, 30, 0, 7); g.stroke(); g.beginPath(); g.moveTo(hx + ex + 22, ey + 22); g.quadraticCurveTo(hx + ex + 40, ey + 90, hx + ex + 10, ey + 140); g.stroke(); }
  if (L.extra.includes('blush') || m === 'laugh' || m === 'proud') { g.fillStyle = 'rgba(240,120,130,0.35)'; [-1, 1].forEach((s) => { g.beginPath(); g.ellipse(hx + s * 78, ey + 40, 22, 12, 0, 0, 7); g.fill(); }); }
  if (L.extra.includes('freckles')) { g.fillStyle = '#C98A64'; [-1, 1].forEach((s) => [[0, 0], [12, 8], [-10, 10]].forEach(([dx, dy]) => { g.beginPath(); g.arc(hx + s * (74 + dx), ey + 36 + dy, 3.5, 0, 7); g.fill(); })); }
  if (L.extra.includes('beard')) { g.fillStyle = L.beardCol || '#F0812A'; g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.moveTo(hx - 132, hy - 6); g.bezierCurveTo(hx - 150, hy + 120, hx - 96, hy + 196, hx - 60, hy + 176); g.quadraticCurveTo(hx - 34, hy + 226, hx, hy + 190); g.quadraticCurveTo(hx + 34, hy + 226, hx + 60, hy + 176); g.bezierCurveTo(hx + 96, hy + 196, hx + 150, hy + 120, hx + 132, hy - 6);
    g.quadraticCurveTo(hx + 96, hy + 46, hx + 50, hy + 36); g.quadraticCurveTo(hx, hy + 22, hx - 50, hy + 36); g.quadraticCurveTo(hx - 96, hy + 46, hx - 132, hy - 6); g.closePath(); g.fill(); g.stroke(); }
  // mouth
  const my = ey + 62, t = S.talk || 0;
  g.strokeStyle = INK; g.fillStyle = INK; g.lineWidth = 8;
  const openMouth = (w, h, tongue = true) => {
    g.beginPath(); g.ellipse(hx, my + h * 0.3, w, Math.max(4, h), 0, 0, 7); g.fillStyle = '#3A1A2A'; g.fill(); g.stroke();
    if (tongue && h > 12) { g.save(); g.clip(); g.fillStyle = '#E2697A'; g.beginPath(); g.ellipse(hx, my + h * 1.1, w * 0.7, h * 0.6, 0, 0, 7); g.fill(); g.restore(); }
  };
  if (S.scream) { g.save(); g.fillStyle = '#3A1A2A'; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.ellipse(hx, my + 22, 30, 44, 0, 0, 7); g.fill(); g.stroke(); g.clip(); g.fillStyle = '#E2697A'; g.beginPath(); g.ellipse(hx, my + 60, 22, 16, 0, 0, 7); g.fill(); g.fillStyle = '#FFFFFF'; g.fillRect(hx - 30, my - 24, 60, 10); g.restore(); }
  else if (m === 'shock') openMouth(16, 20 + t * 6);
  else if (m === 'laugh') { g.beginPath(); g.moveTo(hx - 40, my - 6); g.quadraticCurveTo(hx, my - 2, hx + 40, my - 6); g.quadraticCurveTo(hx + 34, my + 52, hx, my + 52); g.quadraticCurveTo(hx - 34, my + 52, hx - 40, my - 6); g.closePath(); g.fillStyle = '#3A1A2A'; g.fill(); g.save(); g.clip(); g.fillStyle = '#E2697A'; g.beginPath(); g.ellipse(hx, my + 50, 24, 18, 0, 0, 7); g.fill(); g.fillStyle = '#FFFFFF'; g.fillRect(hx - 40, my - 10, 80, 12); g.restore(); g.beginPath(); g.moveTo(hx - 40, my - 6); g.quadraticCurveTo(hx, my - 2, hx + 40, my - 6); g.quadraticCurveTo(hx + 34, my + 52, hx, my + 52); g.quadraticCurveTo(hx - 34, my + 52, hx - 40, my - 6); g.closePath(); g.stroke(); }
  else if (t > 0.05) openMouth(14 + t * 10, 6 + t * 18);
  else if (m === 'happy' || m === 'proud') { g.beginPath(); g.moveTo(hx - 28, my); g.quadraticCurveTo(hx, my + 26, hx + 28, my); g.stroke(); }
  else if (m === 'smug' || m === 'sly') { g.beginPath(); g.moveTo(hx - 22, my + 6); g.quadraticCurveTo(hx + 4, my + 16, hx + 24, my - 4); g.stroke(); }
  else if (m === 'worried') { g.beginPath(); g.moveTo(hx - 26, my + 8); g.bezierCurveTo(hx - 12, my - 4, hx + 8, my + 14, hx + 26, my + 2); g.stroke(); }
  else if (m === 'angry') { g.beginPath(); g.moveTo(hx - 30, my + 12); g.quadraticCurveTo(hx, my - 8, hx + 30, my + 12); g.stroke(); g.lineWidth = 5; g.fillStyle = '#FFFFFF'; g.beginPath(); g.roundRect(hx - 24, my - 2, 48, 14, 6); g.fill(); g.stroke(); }
  else if (m === 'sad') { g.beginPath(); g.moveTo(hx - 24, my + 12); g.quadraticCurveTo(hx, my - 4, hx + 24, my + 12); g.stroke(); }
  else if (m === 'tired' || m === 'dizzy') { g.beginPath(); g.moveTo(hx - 18, my + 6); g.lineTo(hx + 18, my + 6); g.stroke(); }
  else { g.beginPath(); g.moveTo(hx - 20, my + 2); g.quadraticCurveTo(hx, my + 14, hx + 20, my + 2); g.stroke(); }
  if (S.rednose) { g.fillStyle = '#F0182D'; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.arc(hx, ey + 26, 32, 0, 7); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.ellipse(hx - 10, ey + 14, 9, 6, -0.6, 0, 7); g.fill(); g.fillStyle = 'rgba(31,139,255,.75)'; g.beginPath(); g.ellipse(hx - 88, ey + 34, 24, 15, 0.3, 0, 7); g.fill(); g.fillStyle = 'rgba(34,197,94,.75)'; g.beginPath(); g.ellipse(hx + 84, ey + 50, 22, 14, -0.3, 0, 7); g.fill(); }
  if (L.extra.includes('mustache')) {
    g.fillStyle = L.mustacheCol || '#3A2A22'; g.strokeStyle = INK; g.lineWidth = 4;
    g.beginPath(); g.moveTo(hx, my - 18); g.bezierCurveTo(hx - 20, my - 32, hx - 60, my - 22, hx - 64, my - 2); g.bezierCurveTo(hx - 44, my - 8, hx - 20, my - 4, hx, my - 10);
    g.bezierCurveTo(hx + 20, my - 4, hx + 44, my - 8, hx + 64, my - 2); g.bezierCurveTo(hx + 60, my - 22, hx + 20, my - 32, hx, my - 18); g.fill(); g.stroke();
  }
  if (L.extra.includes('carrot')) { g.save(); g.fillStyle = '#F28C2E'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(hx - 6, ey + 22); g.lineTo(hx + 150, ey + 52); g.lineTo(hx - 6, ey + 66); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = '#C8641E'; g.lineWidth = 4; [40, 80, 112].forEach((x) => { g.beginPath(); g.moveTo(hx + x, ey + 30 + x * 0.17); g.lineTo(hx + x - 6, ey + 46 + x * 0.06); g.stroke(); }); g.restore(); }
  if (L.extra.includes('pencil')) { g.save(); g.translate(hx + 132, hy - 50); g.rotate(-0.5); g.fillStyle = '#F2C230'; g.fillRect(-8, -60, 16, 120); g.fillStyle = '#E58A9A'; g.fillRect(-8, -70, 16, 14); g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(-8, -70, 16, 130); g.restore(); }
  if (S.sweat || m === 'worried') { const k = S.sweat ?? 1; g.globalAlpha = Math.min(1, k); g.fillStyle = '#8FD3F4'; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); const sx = hx + 104, sy = hy - 70; g.moveTo(sx, sy - 26); g.quadraticCurveTo(sx + 18, sy, sx, sy + 12); g.quadraticCurveTo(sx - 18, sy, sx, sy - 26); g.fill(); g.stroke(); g.globalAlpha = 1; }
  if (S.tears || m === 'sad') { g.fillStyle = '#8FD3F4'; [-1, 1].forEach((s) => { g.beginPath(); g.ellipse(hx + s * (ex + 6), ey + 40, 7, 14, 0, 0, 7); g.fill(); }); }
}

function drawHat(g, L, hx, hy, r) {
  const c = L.hatCol || '#7A5236', top = hy - r * 0.97;
  g.strokeStyle = INK; g.lineWidth = LW; g.fillStyle = c;
  const band = (y, w, col) => { g.fillStyle = col; g.fillRect(hx - w, y - 12, w * 2, 24); g.strokeRect(hx - w, y - 12, w * 2, 24); };
  if (L.veil) { g.save(); g.fillStyle = '#FFD02E'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(hx - 80, top + 6); g.lineTo(hx - 88, top - 60); g.lineTo(hx - 46, top - 34); g.lineTo(hx, top - 88); g.lineTo(hx + 46, top - 34); g.lineTo(hx + 88, top - 60); g.lineTo(hx + 80, top + 6); g.quadraticCurveTo(hx, top - 24, hx - 80, top + 6); g.closePath(); g.restore(); }
  if (L.hat === 'wrap') {   // big curls tied up in a dotted headscarf
    g.fillStyle = c; [[-0.62, -30, 40], [-0.28, -62, 46], [0.12, -72, 48], [0.5, -46, 44], [0.78, -6, 34], [-0.86, 4, 32]].forEach(([a, b, q]) => { g.beginPath(); g.arc(hx + r * a, top + b + 20, q, 0, 7); g.fill(); g.stroke(); }); g.beginPath(); g.ellipse(hx, top + 20, r * 0.72, 60, 0, 0, 7); g.fill();
    g.fillStyle = L.band || '#E8152F'; g.beginPath(); g.moveTo(hx - r * 0.99, hy - r * 0.2); g.quadraticCurveTo(hx, top - 34, hx + r * 0.99, hy - r * 0.2); g.quadraticCurveTo(hx + r * 0.86, hy - r * 0.62, hx + r * 0.7, hy - r * 0.62); g.quadraticCurveTo(hx, hy - r * 0.98, hx - r * 0.7, hy - r * 0.62); g.quadraticCurveTo(hx - r * 0.86, hy - r * 0.62, hx - r * 0.99, hy - r * 0.2); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#FFFFFF'; [[-0.76, -0.62], [-0.44, -0.86], [-0.05, -0.98], [0.36, -0.9], [0.74, -0.64]].forEach(([a, b]) => { g.beginPath(); g.arc(hx + r * a, hy + r * b, 8, 0, 7); g.fill(); });
    g.fillStyle = L.band || '#E8152F'; [-1, 1].forEach((q) => { g.beginPath(); g.moveTo(hx + 34, top - 6); g.quadraticCurveTo(hx + 34 + q * 46, top - 74, hx + 34 + q * 74, top - 22); g.quadraticCurveTo(hx + 34 + q * 50, top + 14, hx + 34, top - 6); g.closePath(); g.fill(); g.stroke(); }); g.beginPath(); g.arc(hx + 34, top - 6, 17, 0, 7); g.fill(); g.stroke();
  } else if (L.hat === 'sweat') {   // spiky hair and a sports sweatband
    g.fillStyle = c; g.beginPath(); g.moveTo(hx - r * 0.93, hy - r * 0.42); [[-1.12, -0.86, -0.72, -0.86], [-0.72, -1.42, -0.32, -1.02], [-0.16, -1.62, 0.1, -1.06], [0.36, -1.58, 0.46, -0.98], [0.9, -1.3, 0.8, -0.74], [1.16, -0.8, 0.93, -0.42]].forEach(([a, b, d, e]) => { g.lineTo(hx + r * a, hy + r * b); g.lineTo(hx + r * d, hy + r * e); }); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = L.band || '#FFFFFF'; g.beginPath(); g.moveTo(hx - r * 0.98, hy - r * 0.32); g.quadraticCurveTo(hx, hy - r * 0.86, hx + r * 0.98, hy - r * 0.32); g.lineTo(hx + r * 0.86, hy - r * 0.6); g.quadraticCurveTo(hx, hy - r * 1.12, hx - r * 0.86, hy - r * 0.6); g.closePath(); g.fill(); g.stroke();
  }
  if (L.hat === 'widow') { g.beginPath(); g.moveTo(hx - r * 1.03, hy - r * .1); g.bezierCurveTo(hx - r * 1.1, top - 34, hx + r * 1.1, top - 34, hx + r * 1.03, hy - r * .1); g.quadraticCurveTo(hx + r * .8, hy - r * .74, hx + r * .3, hy - r * .74); g.lineTo(hx, hy - r * .34); g.lineTo(hx - r * .3, hy - r * .74); g.quadraticCurveTo(hx - r * .8, hy - r * .74, hx - r * 1.03, hy - r * .1); g.closePath(); g.fill(); g.stroke(); return; }
  if (L.hat === 'toque') { g.beginPath(); g.moveTo(hx - r * 0.72, top + 34); g.lineTo(hx - r * 0.76, top - 40); g.bezierCurveTo(hx - r * 1.35, top - 60, hx - r * 1.05, top - 150, hx - r * 0.5, top - 118); g.bezierCurveTo(hx - r * 0.3, top - 175, hx + r * 0.3, top - 175, hx + r * 0.5, top - 118); g.bezierCurveTo(hx + r * 1.05, top - 150, hx + r * 1.35, top - 60, hx + r * 0.76, top - 40); g.lineTo(hx + r * 0.72, top + 34); g.quadraticCurveTo(hx, top + 4, hx - r * 0.72, top + 34); g.closePath(); g.fill(); g.stroke(); g.lineWidth = 6; [-30, 30].forEach((d) => { g.beginPath(); g.moveTo(hx + d, top - 30); g.lineTo(hx + d * 1.1, top - 80); g.stroke(); });
  } else if (L.hat === 'bob') {                                          // modern bob haircut (fringe + side locks to the chin)
    g.beginPath(); g.moveTo(hx - r * 1.12, hy + r * 0.62); g.bezierCurveTo(hx - r * 1.34, hy - r * 0.5, hx - r * 0.95, top - 44, hx, top - 40); g.bezierCurveTo(hx + r * 0.95, top - 44, hx + r * 1.34, hy - r * 0.5, hx + r * 1.12, hy + r * 0.62);
    g.quadraticCurveTo(hx + r * 0.92, hy + r * 0.74, hx + r * 0.8, hy + r * 0.56); g.bezierCurveTo(hx + r * 0.98, hy + r * 0.1, hx + r * 0.9, hy - r * 0.3, hx + r * 0.62, hy - r * 0.52);
    g.bezierCurveTo(hx + r * 0.1, hy - r * 0.42, hx - r * 0.3, hy - r * 0.5, hx - r * 0.42, hy - r * 0.7); g.bezierCurveTo(hx - r * 0.6, hy - r * 0.45, hx - r * 0.98, hy - r * 0.2, hx - r * 0.8, hy + r * 0.56);
    g.quadraticCurveTo(hx - r * 0.92, hy + r * 0.74, hx - r * 1.12, hy + r * 0.62); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.28)'; g.beginPath(); g.ellipse(hx - r * 0.35, top - 2, 46, 11, -0.3, 0, 7); g.fill();
  } else if (L.hat === 'helmet') {
    g.beginPath(); g.ellipse(hx, top + 70, r * 1.04, 118, 0, Math.PI, 0); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = shadeOf(c, 0.7); g.beginPath(); g.roundRect(hx - r * 1.06, top + 52, r * 2.12, 30, 12); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.45)'; g.beginPath(); g.ellipse(hx - r * 0.35, top - 10, 34, 12, -0.4, 0, 7); g.fill();
    g.strokeStyle = INK; g.lineWidth = 4; [-1, 1].forEach((s2) => { g.beginPath(); g.moveTo(hx + s2 * r * 0.98, top + 80); g.quadraticCurveTo(hx + s2 * r * 0.9, hy + r * 0.8, hx + s2 * r * 0.3, hy + r * 0.95); g.stroke(); });
  } else if (L.hat === 'beret') {                                // artist's beret, tilted, with white side hair
    g.fillStyle = L.hairCol || '#FFFFFF'; [-1, 1].forEach((s2) => { g.beginPath(); [[0.98, -0.3, 30], [1.1, 0.0, 34], [1.0, 0.3, 28]].forEach(([a, b, q]) => { g.moveTo(hx + s2 * r * a + q, hy + r * b); g.arc(hx + s2 * r * a, hy + r * b, q, 0, 7); }); g.fill(); g.stroke(); });
    g.fillStyle = c; g.save(); g.translate(hx + 14, top + 26); g.rotate(-0.12); g.beginPath(); g.moveTo(-r * 0.86, 26); g.bezierCurveTo(-r * 1.5, -10, -r * 0.9, -96, r * 0.1, -92); g.bezierCurveTo(r * 1.0, -90, r * 1.25, -20, r * 0.78, 30); g.quadraticCurveTo(0, -6, -r * 0.86, 26); g.closePath(); g.fill(); g.stroke();
    g.lineWidth = 12; g.beginPath(); g.moveTo(r * 0.1, -92); g.lineTo(r * 0.16, -116); g.stroke(); g.fillStyle = 'rgba(255,255,255,0.3)'; g.beginPath(); g.ellipse(-r * 0.45, -56, 40, 13, -0.4, 0, 7); g.fill(); g.restore();
  } else if (L.hat === 'quiff') {                                // slick gelled hair swoop (modern)
    g.beginPath(); g.moveTo(hx - r * 0.95, top + 70); g.bezierCurveTo(hx - r * 1.0, top - 30, hx - r * 0.2, top - 70, hx + r * 0.7, top - 58);
    g.bezierCurveTo(hx + r * 1.15, top - 50, hx + r * 1.05, top + 10, hx + r * 0.95, top + 70);
    g.bezierCurveTo(hx + r * 0.5, top + 20, hx - r * 0.5, top + 26, hx - r * 0.95, top + 70); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.ellipse(hx + r * 0.2, top - 30, 40, 9, -0.15, 0, 7); g.fill();
  } else if (L.hat === 'shower') {                              // puffy dotted shower cap with a frill
    g.fillStyle = c; g.beginPath(); g.moveTo(hx - r * .98, hy - r * .34); g.bezierCurveTo(hx - r * 1.5, hy - r * 1.6, hx + r * 1.5, hy - r * 1.6, hx + r * .98, hy - r * .34); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#FFFFFF'; [[-70, -100], [0, -140], [70, -100], [-30, -90], [36, -86], [-95, -62], [98, -60]].forEach(([a, b]) => { g.beginPath(); g.arc(hx + a, hy + b, 12, 0, 7); g.fill(); });
    g.fillStyle = L.band || '#FFFFFF'; g.lineWidth = 7; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(hx - r * .92 + i * r * .23, hy - r * .42 - Math.sin(i / 8 * 3.14) * 16, 22, 0, 7); g.fill(); g.stroke(); }
  } else if (L.hat === 'cap') {
    g.beginPath(); g.ellipse(hx + 6, top + 34, r * 0.98, 62, -0.05, Math.PI, 0); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = shadeOf(c, 0.75); g.beginPath(); g.ellipse(hx - 24, top + 40, r * 0.78, 22, 0.05, 0, Math.PI); g.fill(); g.stroke();
    g.fillStyle = shadeOf(c, 1.15); g.beginPath(); g.arc(hx + 6, top - 26, 12, 0, 7); g.fill(); g.stroke();
  } else if (L.hat === 'bowler') {
    g.beginPath(); g.ellipse(hx, top + 26, r * 1.02, 22, 0, 0, 7); g.fill(); g.stroke();
    g.beginPath(); g.ellipse(hx, top + 14, r * 0.66, 80, 0, Math.PI, 0); g.closePath(); g.fill(); g.stroke();
    band(top + 4, r * 0.64, L.band || shadeOf(c, 0.6));
  } else if (L.hat === 'boater') {
    g.fillStyle = c; g.beginPath(); g.ellipse(hx, top + 30, r * 1.3, 26, 0, 0, 7); g.fill(); g.stroke();
    g.beginPath(); g.roundRect(hx - r * 0.66, top - 46, r * 1.32, 76, [16, 16, 4, 4]); g.fill(); g.stroke();
    band(top + 8, r * 0.66, L.band || '#3C6FB6');
    g.strokeStyle = shadeOf(c, 0.82); g.lineWidth = 3; for (let x = -r * 0.6; x < r * 0.6; x += 16) { g.beginPath(); g.moveTo(hx + x, top - 40); g.lineTo(hx + x + 6, top - 6); g.stroke(); }
  } else if (L.hat === 'beanie') {
    g.beginPath(); g.ellipse(hx, top + 50, r * 0.95, 96, 0, Math.PI, 0); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = shadeOf(c, 0.8); g.beginPath(); g.roundRect(hx - r * 0.98, top + 30, r * 1.96, 40, 18); g.fill(); g.stroke();
    g.fillStyle = L.band || '#F4EFE4'; g.beginPath(); g.arc(hx, top - 52, 22, 0, 7); g.fill(); g.stroke();
  } else if (L.hat === 'visor') {
    g.fillStyle = 'rgba(70,190,120,0.85)'; g.beginPath(); g.moveTo(hx - r * 1.0, top + 70); g.quadraticCurveTo(hx, top + 10, hx + r * 1.0, top + 70); g.lineTo(hx + r * 1.15, top + 98); g.quadraticCurveTo(hx, top + 54, hx - r * 1.15, top + 98); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = c; g.beginPath(); g.moveTo(hx - r * 0.96, top + 64); g.quadraticCurveTo(hx, top + 4, hx + r * 0.96, top + 64); g.lineTo(hx + r * 0.9, top + 80); g.quadraticCurveTo(hx, top + 24, hx - r * 0.9, top + 80); g.closePath(); g.fill(); g.stroke();
  } else if (L.hat === 'tophat') {
    g.beginPath(); g.ellipse(hx, top + 24, r * 1.0, 20, 0, 0, 7); g.fill(); g.stroke();
    g.beginPath(); g.roundRect(hx - r * 0.6, top - 140, r * 1.2, 164, 8); g.fill(); g.stroke();
    band(top - 4, r * 0.6, L.band || '#B5372E');
  } else if (L.hat === 'nightcap') {                            // long floppy sleeping cap with a pompom
    const c = L.hatCol || '#7A3FF2'; g.fillStyle = c; g.strokeStyle = INK; g.lineWidth = LW; g.beginPath(); g.moveTo(hx - r * .92, hy - r * .42); g.bezierCurveTo(hx - r * .8, hy - r * 1.5, hx + r * .3, hy - r * 1.75, hx + r * 1.0, hy - r * 1.05); g.bezierCurveTo(hx + r * 1.5, hy - r * .6, hx + r * 1.42, hy - r * .1, hx + r * 1.38, hy + r * .02); g.bezierCurveTo(hx + r * 1.25, hy - r * .25, hx + r * 1.15, hy - r * .5, hx + r * .92, hy - r * .42); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = L.band || '#FFFFFF'; g.beginPath(); g.roundRect(hx - r * 1.0, hy - r * .62, r * 2.0, r * .3, 20); g.fill(); g.stroke(); g.beginPath(); g.arc(hx + r * 1.38, hy + r * .1, r * .17, 0, 7); g.fill(); g.stroke();
  } else if (L.hat === 'captain') {                              // yacht captain cap: puffy white top, dark band, gold anchor badge, black peak
    g.fillStyle = '#FFFFFF'; g.beginPath(); g.moveTo(hx - r * 0.86, top + 36); g.bezierCurveTo(hx - r * 1.35, top - 40, hx - r * 0.7, top - 84, hx, top - 80); g.bezierCurveTo(hx + r * 0.7, top - 84, hx + r * 1.35, top - 40, hx + r * 0.86, top + 36); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = c; g.beginPath(); g.moveTo(hx - r * 0.88, top + 14); g.quadraticCurveTo(hx, top - 16, hx + r * 0.88, top + 14); g.lineTo(hx + r * 0.9, top + 56); g.quadraticCurveTo(hx, top + 26, hx - r * 0.9, top + 56); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#14131F'; g.beginPath(); g.moveTo(hx - r * 0.74, top + 48); g.quadraticCurveTo(hx, top + 22, hx + r * 0.74, top + 48); g.quadraticCurveTo(hx, top + 96, hx - r * 0.74, top + 48); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#FFC21A'; g.lineWidth = 5; g.beginPath(); g.arc(hx, top - 18, 24, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(hx, top - 32); g.lineTo(hx, top - 6); g.moveTo(hx - 11, top - 14); g.quadraticCurveTo(hx, top + 2, hx + 11, top - 14); g.stroke();
  } else if (L.hat === 'pigtails') {                             // fringe + two bunches with bobbles (modern girl)
    g.fillStyle = L.hatCol || '#5A2A18'; [-1, 1].forEach((s2) => { g.beginPath(); g.moveTo(hx + s2 * r * 0.86, hy - r * 0.42); g.bezierCurveTo(hx + s2 * r * 1.6, hy - r * 0.95, hx + s2 * r * 1.75, hy + r * 0.2, hx + s2 * r * 1.3, hy + r * 0.62); g.bezierCurveTo(hx + s2 * r * 1.2, hy + r * 0.2, hx + s2 * r * 1.05, hy, hx + s2 * r * 0.86, hy - r * 0.42); g.closePath(); g.fill(); g.stroke(); });
    g.beginPath(); g.moveTo(hx - r * 1.0, hy - r * 0.12); g.bezierCurveTo(hx - r * 1.08, top - 26, hx - r * 0.4, top - 30, hx, top - 28); g.bezierCurveTo(hx + r * 0.4, top - 30, hx + r * 1.08, top - 26, hx + r * 1.0, hy - r * 0.12); g.bezierCurveTo(hx + r * 0.75, hy - r * 0.62, hx + r * 0.3, hy - r * 0.6, hx + r * 0.1, hy - r * 0.68); g.bezierCurveTo(hx - r * 0.3, hy - r * 0.5, hx - r * 0.8, hy - r * 0.55, hx - r * 1.0, hy - r * 0.12); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = L.band || '#1FC7D8'; g.lineWidth = 6; [-1, 1].forEach((s2) => { g.beginPath(); g.arc(hx + s2 * r * 0.98, hy - r * 0.4, 21, 0, 7); g.fill(); g.stroke(); });
    g.fillStyle = 'rgba(255,255,255,0.3)'; g.beginPath(); g.ellipse(hx - r * 0.35, top + 2, 40, 10, -0.3, 0, 7); g.fill();
  } else if (L.hat === 'bow') {
    const fx = hx + r * 0.5, fy = top + 26, c2 = L.hatCol || '#D8343F'; g.fillStyle = c2; g.lineWidth = 6;
    [-1, 1].forEach((s2) => { g.beginPath(); g.moveTo(fx, fy); g.bezierCurveTo(fx + s2 * 30, fy - 46, fx + s2 * 66, fy - 30, fx + s2 * 60, fy); g.bezierCurveTo(fx + s2 * 66, fy + 30, fx + s2 * 30, fy + 40, fx, fy); g.fill(); g.stroke(); });
    g.beginPath(); g.arc(fx, fy, 15, 0, 7); g.fill(); g.stroke();
    g.fillStyle = L.hairCol || '#6B4A3A'; [-1, 1].forEach((s2) => { g.beginPath(); g.ellipse(hx + s2 * (r + 4), hy + 10, 22, 50, s2 * -0.2, 0, 7); g.fill(); g.stroke(); });
  } else if (L.hat === 'mailcap') {
    g.fillStyle = c; g.beginPath(); g.roundRect(hx - r * 0.72, top - 40, r * 1.44, 70, [20, 20, 4, 4]); g.fill(); g.stroke();
    g.fillStyle = INK; g.beginPath(); g.ellipse(hx - 10, top + 34, r * 0.82, 18, 0.04, 0, Math.PI); g.fill();
    g.fillStyle = '#E2B33C'; g.beginPath(); g.arc(hx, top - 6, 13, 0, 7); g.fill(); g.lineWidth = 4; g.stroke();
  } else if (L.hat === 'flower') {
    const fx = hx + r * 0.62, fy = top + 40;
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; g.fillStyle = L.hatCol || '#F29BB5'; g.beginPath(); g.arc(fx + Math.cos(a) * 18, fy + Math.sin(a) * 18, 14, 0, 7); g.fill(); g.lineWidth = 4; g.stroke(); }
    g.fillStyle = '#F6C945'; g.beginPath(); g.arc(fx, fy, 11, 0, 7); g.fill(); g.stroke();
  }
}

/** a big dumb chicken mascot head: comb, googly eyes, beak. S.look moves the pupils, S.cluck opens the beak, S.tilt degrees */
export function chickHead(g, hx, hy, r, col, S = {}) {
  g.save(); g.translate(hx, hy); g.rotate((S.tilt || 0) * R2D); const k = r / 150; g.scale(k, k); g.strokeStyle = INK; g.lineJoin = 'round'; g.lineWidth = 10;
  g.fillStyle = '#E8243C'; g.beginPath(); g.moveTo(-70, -118); g.bezierCurveTo(-100, -190, -40, -205, -28, -168); g.bezierCurveTo(-30, -240, 44, -240, 36, -168); g.bezierCurveTo(56, -205, 108, -180, 74, -114); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = col; g.beginPath(); g.ellipse(0, 0, 150, 146, 0, 0, 7); g.fill(); g.save(); g.clip(); g.fillStyle = shadeOf(col, 0.86); g.beginPath(); g.arc(54, 46, 150, 0, 7); g.rect(-400, -400, 800, 800); g.fill('evenodd');
  g.strokeStyle = shadeOf(col, 0.78); g.lineWidth = 5; [[-100, 70], [-60, 104], [60, 104], [100, 70], [-116, 20], [116, 20]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 18, 0.15, 3); g.stroke(); }); g.restore(); g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.ellipse(0, 0, 150, 146, 0, 0, 7); g.stroke();
  const [lx, ly] = S.look || [0, 0]; [-1, 1].forEach((s) => { g.fillStyle = '#FFFFFF'; g.lineWidth = 8; g.beginPath(); g.arc(s * 58, -34, 48, 0, 7); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(s * 58 + lx * 24 - s * 5, -34 + ly * 22, 19, 0, 7); g.fill(); g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(s * 58 + lx * 24 - s * 5 - 6, -41 + ly * 22, 6, 0, 7); g.fill(); });
  const c = S.cluck || 0; g.fillStyle = '#E8243C'; g.lineWidth = 7; g.beginPath(); g.ellipse(-14, 98 + c * 22, 17, 30, 0.15, 0, 7); g.ellipse(16, 98 + c * 22, 17, 30, -0.15, 0, 7); g.fill(); g.stroke();
  g.lineWidth = 8; if (c > 0.05) { g.fillStyle = '#D96A00'; g.beginPath(); g.moveTo(-42, 40); g.quadraticCurveTo(0, 60 + c * 70, 42, 40); g.closePath(); g.fill(); g.stroke(); }
  g.fillStyle = '#FF9A1C'; g.beginPath(); g.moveTo(-58, 38); g.quadraticCurveTo(-30, 2, 0, 0); g.quadraticCurveTo(30, 2, 58, 38); g.quadraticCurveTo(18, 58, 0, 88 - c * 20); g.quadraticCurveTo(-18, 58, -58, 38); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = INK; [-1, 1].forEach((s) => { g.beginPath(); g.ellipse(s * 14, 26, 4, 7, 0, 0, 7); g.fill(); }); g.restore();
}
// ---------- props held in a hand: (g, x, y, angle, side) ----------
export const PROPS = {
  chickenHead: (g, x, y) => chickHead(g, x, y - 20, 118, '#FFD21F', { look: [0.2, 0.3], tilt: 8 }),
  nugget: (g, x, y) => { g.save(); g.translate(x, y - 34); g.fillStyle = '#D98A2B'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(-34, 4); g.bezierCurveTo(-40, -30, -8, -36, 4, -26); g.bezierCurveTo(30, -36, 44, -6, 32, 12); g.bezierCurveTo(24, 34, -26, 34, -34, 4); g.fill(); g.stroke(); g.fillStyle = '#F2B65A'; [[-12, -8], [10, 4], [16, -14], [-6, 14]].forEach(([a, b]) => { g.beginPath(); g.arc(a, b, 5, 0, 7); g.fill(); }); g.restore(); },
  nuggetBucket: (g, x, y) => { g.save(); g.translate(x, y + 10); g.strokeStyle = INK; g.lineWidth = 6; g.fillStyle = '#D98A2B'; [[-44, -112], [-10, -126], [28, -120], [52, -106]].forEach(([a, b]) => { g.beginPath(); g.ellipse(a, b, 28, 22, 0, 0, 7); g.fill(); g.stroke(); }); g.fillStyle = '#FFFFFF'; g.beginPath(); g.moveTo(-78, -106); g.lineTo(78, -106); g.lineTo(58, 20); g.lineTo(-58, 20); g.closePath(); g.fill(); g.save(); g.clip(); g.fillStyle = '#E8243C'; for (let i = -2; i < 3; i++) g.fillRect(i * 40 - 10, -110, 20, 140); g.restore(); g.stroke(); g.restore(); },
  gavel: (g, x, y, ang = 0, side = 1) => { g.save(); g.translate(x, y); g.rotate(side * 0.35); g.strokeStyle = INK; g.lineWidth = 7; g.fillStyle = '#A8582A'; g.beginPath(); g.roundRect(-9, -130, 18, 150, 6); g.fill(); g.stroke(); g.fillStyle = '#C8702F'; g.beginPath(); g.roundRect(-66, -180, 132, 66, 12); g.fill(); g.stroke(); g.fillStyle = '#F2C230'; g.fillRect(-34, -178, 12, 62); g.fillRect(22, -178, 12, 62); g.restore(); },
  cashbag: (g, x, y) => { g.save(); g.translate(x, y + 20); g.strokeStyle = INK; g.lineWidth = 7; [[-34, -128, -0.4], [0, -146, 0], [36, -128, 0.4]].forEach(([a, b, q]) => { g.save(); g.translate(a, b); g.rotate(q); g.fillStyle = '#7FCB7A'; g.beginPath(); g.rect(-20, -34, 40, 70); g.fill(); g.stroke(); g.restore(); }); g.fillStyle = '#E9D2A0'; g.beginPath(); g.moveTo(-40, -110); g.lineTo(40, -110); g.bezierCurveTo(110, -20, 90, 40, 0, 40); g.bezierCurveTo(-90, 40, -110, -20, -40, -110); g.fill(); g.stroke(); g.fillStyle = '#2E8A4A'; g.font = '900 86px Inter'; g.textAlign = 'center'; g.fillText('$', 0, 14); g.restore(); },
  parcels: (g, x, y) => { [[0, 0, 150, 90], [10, -88, 120, 80], [-6, -160, 96, 64]].forEach(([dx, dy, w, h], i) => { g.fillStyle = ['#C8935A', '#B9844E', '#D3A26A'][i]; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.rect(x - w / 2 + dx - 40, y - h + dy, w, h); g.fill(); g.stroke(); g.fillStyle = '#E9D7A5'; g.fillRect(x + dx - 46, y - h + dy, 12, h); g.fillStyle = '#D8343F'; g.fillRect(x + dx + w / 2 - 70, y - h + dy + 10, 18, 22); }); },
  book: (title = 'RULES', open = 0) => (g, x, y) => { g.save(); g.translate(x, y - 70); g.strokeStyle = INK; g.lineWidth = 6;
    if (open > 0.5) { g.fillStyle = '#F4EFE4'; g.beginPath(); g.rect(-110, -70, 110, 140); g.rect(0, -70, 110, 140); g.fill(); g.stroke(); g.fillStyle = '#9B958A'; for (let i = 0; i < 6; i++) { g.fillRect(-96, -50 + i * 20, 82, 6); g.fillRect(14, -50 + i * 20, 82, 6); } }
    else { g.fillStyle = '#8A2E2E'; g.beginPath(); g.roundRect(-80, -100, 160, 200, 8); g.fill(); g.stroke(); g.fillStyle = '#E2B33C'; g.font = '900 30px Inter'; g.textAlign = 'center'; g.fillText(title, 0, -20); g.fillRect(-50, 10, 100, 6); }
    g.restore(); },
  ticket: (g, x, y) => { g.save(); g.translate(x + 10, y - 40); g.rotate(-0.2); g.fillStyle = '#F2D37A'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.roundRect(-70, -40, 140, 80, 6); g.fill(); g.stroke(); g.fillStyle = INK; g.font = '900 24px Inter'; g.textAlign = 'center'; g.fillText('TICKET', 0, -4); g.font = '900 30px Inter'; g.fillStyle = '#B5372E'; g.fillText('$$$', 0, 30); g.restore(); },
  purse: (g, x, y) => { g.fillStyle = '#7A5236'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.ellipse(x, y - 30, 44, 34, 0, 0, 7); g.fill(); g.stroke(); g.strokeStyle = '#C9A13B'; g.beginPath(); g.moveTo(x - 30, y - 56); g.lineTo(x + 30, y - 56); g.stroke(); g.fillStyle = '#C9C2B5'; g.beginPath(); g.arc(x + 30, y - 6, 4, 0, 7); g.fill(); },
  letters: (g, x, y) => { for (let i = 0; i < 3; i++) { g.save(); g.translate(x - 10 + i * 10, y - 40 - i * 8); g.rotate(-0.3 + i * 0.2); g.fillStyle = i === 1 ? '#F2E6CF' : '#FFFDF4'; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.rect(-50, -30, 100, 60); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-50, -30); g.lineTo(0, 6); g.lineTo(50, -30); g.stroke(); g.fillStyle = '#D8343F'; g.fillRect(28, -24, 14, 16); g.restore(); } },
  rubberStamp: (g, x, y) => { g.strokeStyle = INK; g.lineWidth = 5; g.fillStyle = '#7A5236'; g.beginPath(); g.roundRect(x - 14, y - 90, 28, 60, 8); g.fill(); g.stroke(); g.fillStyle = '#B5372E'; g.beginPath(); g.roundRect(x - 40, y - 34, 80, 28, 4); g.fill(); g.stroke(); g.fillStyle = '#7A5236'; g.beginPath(); g.arc(x, y - 100, 20, 0, 7); g.fill(); g.stroke(); },
  stamp: (g, x, y) => { g.save(); g.translate(x, y - 40); g.fillStyle = '#FFFDF4'; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.rect(-24, -30, 48, 60); g.fill(); g.stroke(); g.fillStyle = '#D8343F'; g.fillRect(-16, -22, 32, 36); g.restore(); },
  cash: (n = 1) => (g, x, y) => { for (let i = 0; i < n; i++) bill(g, x - 30, y - 34 - i * 12, 0.06 * (i % 2 ? -1 : 1)); },
  bill: (g, x, y) => bill(g, x - 10, y - 50, -0.5),
  stack: (g, x, y) => { for (let i = 0; i < 5; i++) { g.fillStyle = i % 2 ? '#7FBF7A' : '#8FD08A'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.roundRect(x - 60, y - 40 - i * 16, 120, 18, 4); g.fill(); g.stroke(); } g.fillStyle = '#E9D7A5'; g.fillRect(x - 12, y - 120, 24, 82); g.strokeRect(x - 12, y - 120, 24, 82); },
  paper: (text = 'NEWS') => (g, x, y) => { g.save(); g.translate(x, y - 70); g.rotate(-0.08); g.fillStyle = '#F2EDE0'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.rect(-70, -90, 140, 180); g.fill(); g.stroke(); g.fillStyle = INK; g.font = '900 30px Inter'; g.textAlign = 'center'; g.fillText(text, 0, -50); g.fillStyle = '#9B958A'; for (let i = 0; i < 6; i++) g.fillRect(-56, -26 + i * 18, i === 2 ? 60 : 112, 7); g.restore(); },
  mirror: (g, x, y) => { g.strokeStyle = '#B8862F'; g.lineWidth = 12; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 60); g.stroke(); g.fillStyle = '#E6B850'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.arc(x, y - 110, 54, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#BFE6F5'; g.beginPath(); g.arc(x, y - 110, 40, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,0.8)'; g.beginPath(); g.ellipse(x - 14, y - 124, 9, 18, 0.6, 0, 7); g.fill(); },
  cup: (g, x, y) => { g.fillStyle = '#F4EFE4'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.roundRect(x - 30, y - 70, 60, 70, [4, 4, 14, 14]); g.fill(); g.stroke(); g.beginPath(); g.arc(x + 34, y - 36, 16, -1.4, 1.4); g.stroke(); g.fillStyle = '#7A4A2A'; g.fillRect(x - 24, y - 64, 48, 10); },
  key: (g, x, y) => { g.strokeStyle = INK; g.lineWidth = 5; g.fillStyle = '#E6B850'; g.beginPath(); g.arc(x, y - 60, 22, 0, 7); g.fill(); g.stroke(); g.fillRect(x - 5, y - 40, 10, 50); g.strokeRect(x - 5, y - 40, 10, 50); },
  sign: (text = 'SALE', col = '#F2EDE0') => (g, x, y) => { g.strokeStyle = INK; g.lineWidth = 6; g.fillStyle = '#9A6A43'; g.fillRect(x - 6, y - 150, 12, 160); g.strokeRect(x - 6, y - 150, 12, 160); g.fillStyle = col; g.beginPath(); g.roundRect(x - 100, y - 250, 200, 110, 10); g.fill(); g.stroke(); g.fillStyle = INK; g.font = '900 44px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, x, y - 194); },
  plug: (g, x, y) => { g.strokeStyle = INK; g.lineWidth = 5; g.fillStyle = '#F4F4F6'; g.beginPath(); g.roundRect(x - 22, y - 60, 44, 54, 8); g.fill(); g.stroke(); g.fillStyle = '#B9BCC4'; g.fillRect(x - 14, y - 84, 8, 26); g.fillRect(x + 6, y - 84, 8, 26); g.strokeRect(x - 14, y - 84, 8, 26); g.strokeRect(x + 6, y - 84, 8, 26);
    g.strokeStyle = '#2F8F5B'; g.lineWidth = 10; g.beginPath(); g.moveTo(x, y - 6); g.bezierCurveTo(x + 10, y + 60, x - 60, y + 90, x - 30, y + 200); g.stroke(); },
  ribbon: (g, x, y) => { g.strokeStyle = INK; g.lineWidth = 5; g.fillStyle = '#2F6FD8'; [[-1, 0.3], [1, -0.3]].forEach(([s, r]) => { g.save(); g.translate(x + s * 16, y - 70); g.rotate(r); g.beginPath(); g.moveTo(-16, 0); g.lineTo(16, 0); g.lineTo(16, 90); g.lineTo(0, 74); g.lineTo(-16, 90); g.closePath(); g.fill(); g.stroke(); g.restore(); });
    g.fillStyle = '#2F6FD8'; g.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283, rr = i % 2 ? 58 : 70; g.lineTo(x + Math.cos(a) * rr, y - 100 + Math.sin(a) * rr); } g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#FFE14A'; g.beginPath(); g.arc(x, y - 100, 42, 0, 7); g.fill(); g.stroke(); g.fillStyle = INK; g.font = '900 34px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('1ST', x, y - 98); },
  carrot: (g, x, y) => { g.save(); g.translate(x, y - 40); g.rotate(-0.9); g.fillStyle = '#F28C2E'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(-18, 0); g.lineTo(18, 0); g.lineTo(0, 120); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#4E9A3C'; [-12, 0, 12].forEach((dx) => { g.beginPath(); g.ellipse(dx, -22, 7, 22, dx * 0.03, 0, 7); g.fill(); g.stroke(); }); g.restore(); },
  card: (txt = '10') => (g, x, y) => { g.strokeStyle = INK; g.lineWidth = 6; g.fillStyle = '#FFFFFF'; g.beginPath(); g.roundRect(x - 60, y - 160, 120, 100, 8); g.fill(); g.stroke(); g.fillStyle = '#C8283A'; g.font = '900 64px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, x, y - 108); g.fillStyle = '#9A6A43'; g.fillRect(x - 5, y - 60, 10, 60); },
  mic: (g, x, y, ang = 0, side = 1) => { g.save(); g.translate(x, y); g.rotate(side * -0.5); g.strokeStyle = INK; g.lineWidth = 5; g.fillStyle = '#2A2A30'; g.beginPath(); g.roundRect(-11, -70, 22, 80, 6); g.fill(); g.stroke();
    g.fillStyle = '#B9BCC4'; g.beginPath(); g.arc(0, -86, 26, 0, 7); g.fill(); g.stroke(); g.strokeStyle = '#7C808A'; g.lineWidth = 2; for (let k = -18; k <= 18; k += 9) { g.beginPath(); g.moveTo(k, -108); g.lineTo(k, -64); g.stroke(); g.beginPath(); g.moveTo(-24, -86 + k); g.lineTo(24, -86 + k); g.stroke(); } g.restore(); },
  seatbelt: (g, x, y, ang = 0, side = 1) => { g.save(); g.translate(x, y); g.strokeStyle = INK; g.lineWidth = 5; g.fillStyle = '#5A6E8A'; g.beginPath(); g.moveTo(-10, 0); g.bezierCurveTo(-60, 60, 40, 120, -20, 200); g.lineTo(0, 205); g.bezierCurveTo(60, 120, -40, 60, 10, 0); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#C9CDD6'; g.beginPath(); g.roundRect(-30, -40, 60, 34, 6); g.fill(); g.stroke(); g.restore(); },
  dove: (g, x, y) => { g.save(); g.translate(x, y - 70); g.strokeStyle = INK; g.lineWidth = 5; g.fillStyle = '#FFFFFF'; g.beginPath(); g.ellipse(0, 0, 44, 26, -0.2, 0, 7); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-10, -10); g.quadraticCurveTo(-40, -80, 10, -70); g.quadraticCurveTo(10, -30, 10, -10); g.fill(); g.stroke(); g.beginPath(); g.arc(36, -18, 16, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#F2B632'; g.beginPath(); g.moveTo(50, -20); g.lineTo(66, -16); g.lineTo(50, -12); g.fill(); g.fillStyle = INK; g.beginPath(); g.arc(40, -22, 3.5, 0, 7); g.fill(); g.restore(); },
  bag: (g, x, y) => { g.fillStyle = '#3C6FB6'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.roundRect(x - 60, y - 20, 120, 90, 12); g.fill(); g.stroke(); g.beginPath(); g.moveTo(x - 24, y - 20); g.lineTo(x - 24, y - 44); g.lineTo(x + 24, y - 44); g.lineTo(x + 24, y - 20); g.stroke(); },
  mug: (g, x, y) => { g.fillStyle = '#D8343F'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.roundRect(x - 30, y - 70, 60, 70, [4, 4, 14, 14]); g.fill(); g.stroke(); g.beginPath(); g.arc(x + 34, y - 36, 16, -1.4, 1.4); g.stroke(); g.fillStyle = 'rgba(255,255,255,0.7)'; [0, 1].forEach((k) => { g.beginPath(); g.ellipse(x - 8 + k * 16, y - 100 - k * 14, 8, 16, 0.3, 0, 7); g.fill(); }); },
  box: (g, x, y) => { g.fillStyle = '#C8935A'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.rect(x - 70, y - 110, 140, 110); g.fill(); g.stroke(); g.fillStyle = '#E9D7A5'; g.fillRect(x - 8, y - 110, 16, 110); g.fillStyle = '#FFFFFF'; g.fillRect(x + 20, y - 90, 40, 26); g.strokeRect(x + 20, y - 90, 40, 26); },
};
function bill(g, x, y, rot) {
  g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = '#9ED39A'; g.strokeStyle = INK; g.lineWidth = 5;
  g.beginPath(); g.roundRect(-10, -26, 100, 52, 6); g.fill(); g.stroke();
  g.strokeStyle = '#4F8F55'; g.lineWidth = 3; g.beginPath(); g.roundRect(-2, -18, 84, 36, 4); g.stroke();
  g.fillStyle = '#4F8F55'; g.beginPath(); g.arc(40, 0, 11, 0, 7); g.fill(); g.restore();
}

// ---------- the 3D cut-out ----------
let shadowTex = null;
function blobTex() {
  if (shadowTex) return shadowTex;
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(30,20,40,0.75)'); gr.addColorStop(0.6, 'rgba(30,20,40,0.25)'); gr.addColorStop(1, 'rgba(30,20,40,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); shadowTex = new THREE.CanvasTexture(c); return shadowTex;
}

export class Toon {
  /** height = metres from feet to the top of the head (≈1.75); res = canvas scale (2 = 1024x2048) */
  constructor(look = {}, { height = 1.75, res = 2, castShadow = true } = {}) {
    this.look = look; this.res = res;
    this.canvas = document.createElement('canvas'); this.canvas.width = 896 * res; this.canvas.height = 1152 * res;
    this.g = this.canvas.getContext('2d');
    this.tex = new THREE.CanvasTexture(this.canvas); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 4;
    const H = height / 0.96, Wd = H / 2;                       // the head top sits ~4% below the canvas top
    const geo = new THREE.PlaneGeometry(H * 0.875, H * 1.125); geo.translate(0, H * 0.5625 - H * (24 / 1024), 0);
    this.mat = new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, alphaTest: 0.04, side: THREE.DoubleSide, toneMapped: false });
    this.mesh = new THREE.Mesh(geo, this.mat);
    this.mesh.castShadow = castShadow;
    this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.tex, alphaTest: 0.5 });
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(Wd * 0.9, Wd * 0.34), new THREE.MeshBasicMaterial({ map: blobTex(), transparent: true, depthWrite: false, opacity: 0.55 }));
    this.blob.rotation.x = -Math.PI / 2; this.blob.position.y = 0.01;
    this.group = new THREE.Group(); this.pivot = new THREE.Group(); this.pivot.add(this.mesh); this.group.add(this.pivot, this.blob);
    this.key = ''; this.H = H; this.set({});
  }
  /** redraws only when the state changed */
  set(st = {}) {
    const key = JSON.stringify(st, (k, v) => (typeof v === 'function' ? (v.name || String(v).length) : typeof v === 'number' ? Math.round(v * 100) / 100 : v));
    if (key === this.key) return this;
    this.key = key; this.st = st;
    const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.canvas.width, this.canvas.height);
    g.scale(this.res, this.res); g.translate(192, 128); this.hands = drawToon(g, this.look, st);
    this.tex.needsUpdate = true; return this;
  }
  /** turn the cut-out to face the camera (around the vertical axis only) */
  face(cam) { const p = new THREE.Vector3(); this.group.getWorldPosition(p); this.pivot.rotation.y = Math.atan2(cam.position.x - p.x, cam.position.z - p.z) - this.group.rotation.y; return this; }
  tint(col) { this.mat.color.set(col); return this; }
  /** change the look (e.g. more stamps) and force a redraw */
  restyle(patch) { Object.assign(this.look, patch); this.key = ''; return this; }
  at(x, y, z) { this.group.position.set(x, y, z); return this; }
}

// ---------- frozen-oranges props ----------
Object.assign(PROPS, {
  nozzle: (g, x, y, ang = 0, side = 1) => { g.save(); g.translate(x, y); g.rotate(side * -1.2); g.strokeStyle = INK; g.lineWidth = 5;
    g.fillStyle = '#2FA34E'; g.beginPath(); g.moveTo(-8, 10); g.bezierCurveTo(-30, 90, 20, 160, -10, 260); g.lineTo(8, 262); g.bezierCurveTo(38, 160, -12, 90, 10, 10); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#F2C230'; g.beginPath(); g.roundRect(-16, -78, 32, 92, 8); g.fill(); g.stroke(); g.fillStyle = '#D8343F'; g.beginPath(); g.roundRect(-20, -96, 40, 24, 6); g.fill(); g.stroke(); g.restore(); },
  phone: (txt = '') => (g, x, y, ang = 0, side = 1) => { g.save(); g.translate(x, y - 60); g.rotate(side * -0.15); g.strokeStyle = INK; g.lineWidth = 6; g.fillStyle = '#1E2230'; g.beginPath(); g.roundRect(-38, -70, 76, 140, 12); g.fill(); g.stroke();
    g.fillStyle = txt === 'LIVE' ? '#2B3A5A' : '#7FC4F0'; g.fillRect(-30, -60, 60, 118); if (txt) { g.fillStyle = '#E8243C'; g.beginPath(); g.roundRect(-26, -56, 44, 20, 4); g.fill(); g.fillStyle = '#FFFFFF'; g.font = '900 15px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, -4, -45); } g.restore(); },
  frozen: (g, x, y) => { g.save(); g.translate(x, y - 30); g.strokeStyle = INK; g.lineWidth = 6; g.fillStyle = '#8C6A52'; g.beginPath(); g.arc(0, 0, 44, 0, 7); g.fill(); g.stroke();
    g.fillStyle = 'rgba(225,240,255,0.85)'; [[-18, -20, 12], [14, -8, 9], [-4, 18, 10], [22, 18, 7], [-26, 8, 6]].forEach(([a, b, r]) => { g.beginPath(); g.arc(a, b, r, 0, 7); g.fill(); }); g.fillStyle = '#4E3A2A'; g.fillRect(-4, -50, 8, 12); g.restore(); },
  half: (g, x, y) => { g.save(); g.translate(x, y - 34); g.strokeStyle = INK; g.lineWidth = 6; g.fillStyle = '#FF8A1C'; g.beginPath(); g.arc(0, 0, 50, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#FFC24A'; g.beginPath(); g.arc(0, 0, 40, 0, 7); g.fill(); g.strokeStyle = '#FFE9A8'; g.lineWidth = 4; for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * 38, Math.sin(a) * 38); g.stroke(); }
    g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(0, 0, 6, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,0.8)'; g.beginPath(); g.ellipse(-16, -20, 8, 4, -0.6, 0, 7); g.fill(); g.restore(); },
  orange: (g, x, y) => { g.save(); g.translate(x, y - 34); g.strokeStyle = INK; g.lineWidth = 6; g.fillStyle = '#FF8A1C'; g.beginPath(); g.arc(0, 0, 44, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#3A9A45'; g.beginPath(); g.ellipse(10, -46, 16, 7, -0.4, 0, 7); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.ellipse(-16, -16, 9, 5, -0.6, 0, 7); g.fill(); g.restore(); },
});

// ---------- hockey props ----------
Object.assign(PROPS, {
  bucket: (tip = 0, pourOn = false, ph = 0, free = false) => (g, x, y, ang = 0, side = 1) => { const bx = free ? x : pourOn ? Math.min(270, x) : Math.max(110, Math.min(400, x)), by = y - 20;
    if (pourOn) { const ca = Math.cos(-tip), sa = Math.sin(-tip), lx = 66 * 1.5, ly = -96 * 1.5; const mx = bx + lx * ca - ly * sa, my = by + lx * sa + ly * ca; PROPS._mouth = [mx + 12, 1000];
      g.save(); g.lineCap = 'round'; const path = (w) => { g.beginPath(); g.moveTo(mx, my); g.bezierCurveTo(mx + 22, my + 10, mx + 16, my + 120, mx + 12 + Math.sin(ph) * 3, 1000); }; 
      g.strokeStyle = INK; g.lineWidth = 46; path(); g.stroke(); g.strokeStyle = '#7CC4FF'; g.lineWidth = 34; path(); g.stroke(); g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 8; g.beginPath(); g.moveTo(mx - 4, my + 8); g.bezierCurveTo(mx + 14, my + 20, mx + 8, my + 120, mx + 4, 1000); g.stroke();
      g.fillStyle = '#7CC4FF'; g.strokeStyle = INK; g.lineWidth = 4; for (let i = 0; i < 7; i++) { const k = ((ph * 0.15 + i / 7) % 1), dx = mx + 12 + Math.sin(i * 2.3) * 40 * k, dy = 1000 - Math.sin(k * Math.PI) * 70; g.beginPath(); g.ellipse(dx, dy, 9, 13, 0, 0, 7); g.fill(); g.stroke(); }
      g.restore(); }
    g.save(); g.translate(bx, by); g.rotate(-tip); g.scale(1.5, 1.5); g.strokeStyle = INK; g.lineWidth = 7; g.lineJoin = 'round';
    g.fillStyle = '#E8243C'; g.beginPath(); g.moveTo(-72, -96); g.lineTo(72, -96); g.lineTo(56, 40); g.lineTo(-56, 40); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#B5122A'; g.beginPath(); g.ellipse(0, -96, 72, 18, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(-52, -80, 14, 104);
    g.strokeStyle = '#B9C0C8'; g.lineWidth = 6; g.beginPath(); g.arc(0, -96, 74, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
    g.fillStyle = '#FFFFFF'; g.strokeStyle = INK; g.lineWidth = 4; g.font = '900 34px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.strokeText('HOT', 0, -26); g.fillText('HOT', 0, -26); g.restore(); },
  stick: (g, x, y, ang = 0, side = 1) => { g.save(); g.translate(x, y); g.rotate(side * -0.35); g.strokeStyle = INK; g.lineWidth = 5;
    g.fillStyle = '#E8C27A'; g.beginPath(); g.roundRect(-9, -90, 18, 330, 6); g.fill(); g.stroke(); g.fillStyle = '#1E2230'; g.fillRect(-9, -90, 18, 50);
    g.fillStyle = '#E8C27A'; g.beginPath(); g.moveTo(-9, 228); g.lineTo(9, 228); g.lineTo(90 * side, 250); g.lineTo(90 * side, 276); g.lineTo(-9, 262); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#FFFFFF'; g.fillRect(side > 0 ? 20 : -70, 244, 50, 14); g.restore(); },
  clipboard: (g, x, y) => { g.save(); g.translate(x, y - 70); g.rotate(-0.15); g.strokeStyle = INK; g.lineWidth = 5; g.fillStyle = '#9A6A43'; g.beginPath(); g.roundRect(-56, -76, 112, 150, 8); g.fill(); g.stroke();
    g.fillStyle = '#FFFFFF'; g.fillRect(-46, -60, 92, 124); g.strokeStyle = '#2F6FD8'; g.lineWidth = 4; [[-30, -30], [20, 10], [-10, 40]].forEach(([a, b]) => { g.beginPath(); g.arc(a, b, 10, 0, 7); g.stroke(); });
    g.strokeStyle = '#E8243C'; g.beginPath(); g.moveTo(-30, -30); g.quadraticCurveTo(20, -40, 20, 10); g.stroke(); g.fillStyle = '#B9C0C8'; g.fillRect(-20, -84, 40, 16); g.restore(); },
  hose: (g, x, y, ang = 0, side = 1) => { g.save(); g.translate(x, y); g.rotate(side * -1.3); g.strokeStyle = INK; g.lineWidth = 5;
    g.fillStyle = '#2FA34E'; g.beginPath(); g.moveTo(-8, 10); g.bezierCurveTo(-30, 90, 20, 160, -10, 260); g.lineTo(8, 262); g.bezierCurveTo(38, 160, -12, 90, 10, 10); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#2F6FD8'; g.beginPath(); g.roundRect(-16, -78, 32, 92, 8); g.fill(); g.stroke(); g.fillStyle = '#9FD8FF'; g.beginPath(); g.roundRect(-20, -96, 40, 24, 6); g.fill(); g.stroke(); g.restore(); },
  whistle: (g, x, y) => { g.save(); g.translate(x, y - 30); g.strokeStyle = INK; g.lineWidth = 5; g.fillStyle = '#C9D2DC'; g.beginPath(); g.roundRect(-30, -16, 60, 32, 14); g.fill(); g.stroke(); g.restore(); },
});
