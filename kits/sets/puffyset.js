// Puffy set: puffyDraw(look) = 2D person who wears n sweaters at once (Card); case3() cabin suitcase (.fat(k), .open(k)); gate(E) sunny airport gate with
// scale (.show(kg)), desk, glass wall and parked plane; apron(E) plane door at the top of yellow stairs; proof(E) two scales side by side on teal.
import * as THREE from 'three';
import * as WD from './core/world.js';
import { drawToon, INK, shadeOf } from './core/toon.js';
export const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const M = (o) => WD.mat(o), cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k;
export const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const box = (w, h, d, m, x = 0, y = 0, z = 0, p) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; if (p) p.add(b); return b; };
export const cyl = (a, b, h, m, x, y, z, p, s = 24) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(a, b, h, s), m); c.position.set(x, y, z); c.castShadow = c.receiveShadow = true; if (p) p.add(c); return c; };
const rbox = (w, h, d, r, m, x, y, z, p) => { const s = new THREE.Shape(); s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r); s.lineTo(w / 2, h / 2 - r); s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); s.lineTo(-w / 2 + r, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: r * .25, bevelThickness: r * .25, bevelSegments: 3, curveSegments: 8 }); g.translate(0, 0, -d / 2); const b = new THREE.Mesh(g, m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; if (p) p.add(b); return b; };
export const SW = [['#FF6B4A', 0], ['#FFD02E', 1], ['#2F7BFF', 2], ['#F24C9B', 3], ['#23C28A', 1], ['#8B4DFF', 2], ['#FF8E1F', 3], ['#18BFD6', 1], ['#E8243C', 2], ['#B4E03A', 3], ['#FF7FBF', 1], ['#3550D8', 2], ['#FFB703', 3], ['#12A594', 1], ['#F0344F', 4]];
/** knit pattern inside the current clip */
function knit(g, i, x0, y0, x1, y1) {
  const [c, p] = SW[i % SW.length]; g.fillStyle = c; g.fillRect(x0, y0, x1 - x0, y1 - y0);
  const hi = '#FFF6E0', dk = shadeOf(c, .8);
  if (p === 1) { g.fillStyle = hi; for (let y = y1 - 46; y > y0; y -= 92) g.fillRect(x0, y, x1 - x0, 26); }
  if (p === 2) { g.strokeStyle = hi; g.lineWidth = 16; for (let y = y1 - 60; y > y0; y -= 110) { g.beginPath(); for (let x = x0, k = 0; x <= x1 + 40; x += 34, k++) g.lineTo(x, y + (k % 2 ? 26 : -26)); g.stroke(); } }
  if (p === 3) { g.fillStyle = hi; for (let y = y1 - 60, r = 0; y > y0; y -= 80, r++) for (let x = x0 + (r % 2) * 45; x < x1; x += 90) { g.beginPath(); g.arc(x, y, 15, 0, 7); g.fill(); } }
  if (p === 4) { // big nordic: hearts row + zigzags
    g.strokeStyle = hi; g.lineWidth = 15; [.24, .72].forEach((f) => { const y = mix(y0, y1, f); g.beginPath(); for (let x = x0, k = 0; x <= x1 + 40; x += 36, k++) g.lineTo(x, y + (k % 2 ? 24 : -24)); g.stroke(); });
    g.fillStyle = hi; const y = mix(y0, y1, .47); for (let x = (x0 + x1) / 2 - 480; x < x1 + 80; x += 120) { g.save(); g.translate(x, y); g.scale(1.9, 1.9); g.beginPath(); g.moveTo(0, 22); g.bezierCurveTo(-38, -4, -20, -30, 0, -12); g.bezierCurveTo(20, -30, 38, -4, 0, 22); g.fill(); g.restore(); } }
  g.strokeStyle = dk; g.globalAlpha = .28; g.lineWidth = 4; for (let x = x0; x < x1; x += 17) { g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y1); g.stroke(); } g.globalAlpha = 1;
}
/** canvas 1500 x 1500, feet at y 1440, body centre x 750. st: n sweaters (0..15, fractions ok), mood, look, talk, blink, aL/aR arm degrees, walk phase, ears, pull (0..1 = sweater n+1 sliding down over the head), sq squash, lean, cols:'shirt' */
export const puffyDraw = (look) => (g, st) => {
  const S = { n: 15, aL: 74, aR: 74, mood: 'happy', ...st }, n = S.n, f = Math.ceil(n), sq = S.sq || 0;
  g.save(); g.lineJoin = g.lineCap = 'round'; g.translate(750, 1440); g.rotate((S.lean || 0) * Math.PI / 180); g.scale(1 + sq, 1 - sq); g.translate(-750, -1440);
  const B = 1036 + n * 18.5, topY = 770, R = (i) => 96 + i * 23.5, dy = S.bob || 0;
  // legs
  g.strokeStyle = INK; g.lineWidth = 17; [-1, 1].forEach((s) => { const a = S.walk != null ? Math.sin(S.walk + (s > 0 ? 3.14 : 0)) : 0, li = S.walk != null ? Math.max(0, -Math.cos(S.walk + (s > 0 ? 3.14 : 0))) * 34 : 0, x = 750 + s * (44 + n * 3); g.beginPath(); g.moveTo(x, B - 30 + dy); g.lineTo(x + a * 40, 1440 - li); g.stroke(); g.fillStyle = INK; g.beginPath(); g.ellipse(x + a * 40 + s * 12, 1434 - li, 27, 13, 0, 0, 7); g.fill(); });
  g.translate(0, dy);
  const N = f + 1, amt = (i) => (i < f ? 1 : 0);
  const blob = (i) => { const r = R(n) - (Math.max(n, i) - i) * Math.min(9, 40 / Math.max(1, n) + 6), b = B - i * 11, t = topY + 36; const p = new Path2D(); p.moveTo(750 - r * .5, t); p.bezierCurveTo(750 - r * 1.02, t + 10, 750 - r * 1.12, mix(t, b, .45), 750 - r * .98, b - 60); p.bezierCurveTo(750 - r * .86, b + 26, 750 + r * .86, b + 26, 750 + r * .98, b - 60); p.bezierCurveTo(750 + r * 1.12, mix(t, b, .45), 750 + r * 1.02, t + 10, 750 + r * .5, t); p.closePath(); return [p, r, t, b]; };
  const fillK = (i, p, a, b, c, d) => { g.save(); g.clip(p); if (i < 0) { g.fillStyle = look.body; g.fillRect(a, b, c - a, d - b); } else if (S.shirt) { g.fillStyle = ['#FFFFFF', '#5C8FD6', '#E8553A', '#FFC21A', '#48B96A'][i % 5]; g.fillRect(a, b, c - a, d - b); if (i % 5 === 0) { g.fillStyle = '#1E4FA8'; for (let y = b; y < d; y += 60) g.fillRect(a, y, c - a, 24); } } else knit(g, i, a, b, c, d); g.restore(); };
  // body, inner sweaters first: their hems stay visible below the outer ones
  for (let i = -1; i < f; i++) { const [p, r, t, b] = blob(i + 1); fillK(i, p, 750 - r * 1.2, t - 20, 750 + r * 1.2, b + 30); g.strokeStyle = INK; g.lineWidth = i === f - 1 ? 13 : i < 0 ? 12 : 3.5; g.stroke(p); }
  { const [p, r, t, b] = blob(f); g.save(); g.clip(p); g.fillStyle = 'rgba(30,10,50,.20)'; g.beginPath(); g.rect(0, 0, 1500, 1500); g.ellipse(750 - r * .22, mix(t, b, .4), r * 1.08, (b - t) * .66, 0, 0, 7, true); g.fill('evenodd'); g.fillStyle = 'rgba(255,255,255,.22)'; g.beginPath(); g.ellipse(750 - r * .55, mix(t, b, .3), r * .13, (b - t) * .16, .4, 0, 7); g.fill(); g.restore(); }
  // sleeves: stepped cuffs
  [-1, 1].forEach((s) => { const a = (s < 0 ? S.aL : S.aR) * Math.PI / 180, r = R(n), sx = 750 + s * Math.min(r * .62, 270), sy = topY + 60 + n * 5; g.save(); g.translate(sx, sy); g.rotate(-s * a); 
    const LEN = 250 + n * 11; g.strokeStyle = INK; g.lineWidth = 16; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, LEN + 44); g.stroke(); const hold = s < 0 ? S.holdL : S.holdR; if (hold) { g.save(); g.translate(0, LEN + 50); g.rotate(s * a); hold(g); g.restore(); } g.fillStyle = INK; g.beginPath(); g.arc(0, LEN + 50, 19, 0, 7); g.fill();
    for (let i = 0; i < f; i++) { const w = 34 + i * 6.4, l = LEN - i * 14, p = new Path2D(); p.moveTo(-w * 1.25, -30); p.lineTo(-w * .92, l - 14); p.quadraticCurveTo(0, l + 14, w * .92, l - 14); p.lineTo(w * 1.25, -30); p.quadraticCurveTo(0, -w, -w * 1.25, -30); fillK(i, p, -w * 1.4, -130, w * 1.4, l + 20); g.lineWidth = i === f - 1 ? 12 : i === 0 ? 9 : 3.5; g.strokeStyle = INK; g.stroke(p); }
    g.restore(); });
  // stacked turtlenecks
  const hy = 640 - n * 6, cN = Math.min(f, 9);
  for (let k = cN - 1; k >= 0; k--) { const i = f - 1 - (cN - 1 - k), w = 84 + k * 11, y = hy + 116 + k * 15; g.beginPath(); g.roundRect(750 - w, y, w * 2, 40, 20); g.fillStyle = S.shirt ? ['#FFFFFF', '#5C8FD6', '#E8553A', '#FFC21A', '#48B96A'][i % 5] : SW[i % SW.length][0]; g.fill(); g.strokeStyle = INK; g.lineWidth = 8; g.stroke(); }
  // head
  if (!S.noHead) { g.save(); g.translate(750 - 256 * 1.06, hy - 178 * 1.06); g.scale(1.06, 1.06); g.beginPath(); g.rect(-300, -400, 1100, 400 + 324); g.clip(); drawToon(g, look, { mood: S.mood, look: S.look || [0, 0], blink: S.blink || 0, talk: S.talk || 0, sweat: S.sweat, armL: [0, 0], armR: [0, 0] }); g.restore(); }
  if (S.ears) [-1, 1].forEach((s) => { g.save(); g.translate(750 + s * 146, hy - 40); g.rotate(-s * (.16 + (S.flap || 0))); g.scale(s, 1); const p = new Path2D('M-34,-46 L34,-46 L38,92 Q42,118 72,124 Q104,132 98,166 Q92,194 50,192 L-4,186 Q-36,178 -36,142 Z'); g.fillStyle = '#FFFFFF'; g.fill(p); g.save(); g.clip(p); g.fillStyle = '#FF3D7F'; for (let y = -50; y < 210; y += 48) g.fillRect(-60, y, 200, 24); g.restore(); g.strokeStyle = INK; g.lineWidth = 10; g.stroke(p); g.restore(); });
  // the next sweater sliding down over the head
  if (S.pull > 0 && S.pull < 1) { const k = S.pull, w = mix(190, R(n + 1), k), y = mix(-40, topY, k), h = mix(330, 420, k), p = new Path2D(); p.moveTo(750 - w * .45, y); p.lineTo(750 - w * 1.5, y + 60); p.lineTo(750 - w * 1.62, y + 190); p.lineTo(750 - w, y + 190); p.lineTo(750 - w * 1.02, y + h); p.quadraticCurveTo(750, y + h + 40, 750 + w * 1.02, y + h); p.lineTo(750 + w, y + 190); p.lineTo(750 + w * 1.62, y + 190); p.lineTo(750 + w * 1.5, y + 60); p.lineTo(750 + w * .45, y); p.closePath(); fillK(f, p, 750 - w * 1.7, y - 10, 750 + w * 1.7, y + h + 40); g.strokeStyle = INK; g.lineWidth = 13; g.stroke(p); }
  g.restore();
};
/** folded sweater drawn in 2D, w px wide */
export function fold2(g, i, x, y, w = 200, h = 54, rot = 0) { g.save(); g.translate(x, y); g.rotate(rot); const p = new Path2D(); p.roundRect(-w / 2, -h / 2, w, h, h * .4); g.save(); g.clip(p); knit(g, i, -w / 2, -h / 2, w / 2, h / 2); g.restore(); g.strokeStyle = INK; g.lineWidth = 8; g.stroke(p); g.restore(); }
/** flat T-shaped sweater in 2D */
export function shirt2(g, i, x, y, s = 1, rot = 0) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); const p = new Path2D('M-50,-120 L-110,-100 L-210,60 L-140,100 L-104,40 L-104,150 Q0,172 104,150 L104,40 L140,100 L210,60 L110,-100 L50,-120 Q0,-86 -50,-120 Z'); g.lineJoin = 'round'; g.save(); g.clip(p); knit(g, i, -220, -130, 220, 170); g.restore(); g.strokeStyle = INK; g.lineWidth = 11; g.stroke(p); g.restore(); }
/** cabin suitcase, 0.56 x 0.8 m standing up. .fat(0..1), .open(0..1), .hue */
export function case3(col = '#FFC61A', trim = '#1F1C33') {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body); const m = M({ color: col, roughness: .38 }), t = M({ color: trim, roughness: .5 });
  const back = rbox(.54, .72, .13, .08, m, 0, .46, -.075, body), lid = new THREE.Group(); lid.position.set(-.27, .46, .0); body.add(lid); const front = rbox(.54, .72, .13, .08, m, .27, 0, .075, lid);
  [-.17, 0, .17].forEach((x) => { const r = rbox(.05, .6, .02, .02, M({ color: shadeOf(col, .84), roughness: .4 }), .27 + x, 0, .16, lid); r.castShadow = false; });
  const zip = rbox(.575, .755, .03, .09, t, 0, .46, 0, body); [-.2, .2].forEach((x) => [-.1, .1].forEach((z) => { const w = cyl(.045, .045, .04, t, x, .045, z, g); w.rotation.z = Math.PI / 2; }));
  [-.12, .12].forEach((x) => cyl(.013, .013, .4, M({ color: '#C9D0DA', metalness: .6, roughness: .3 }), x, 1.0, -.07, body)); rbox(.3, .05, .04, .02, t, 0, 1.2, -.07, body);
  const stuff = []; for (let i = 0; i < 15; i++) { const s = rbox(.42, .04, .16, .018, M({ color: SW[i][0], roughness: .9 }), (rnd(i) - .5) * .03, .15 + i * .042, .03, body); stuff.push(s); }
  const shoes = new THREE.Group(); body.add(shoes); ['#E8243C', '#1F8BFF', '#FFC61A', '#23C28A'].forEach((c, i) => [-1, 1].forEach((q) => { const m2 = M({ color: c, roughness: .5 }), G2 = new THREE.Group(); G2.position.set(q * .1, .17 + i * .15, .06); shoes.add(G2); rbox(.17, .035, .12, .015, M({ color: '#FFFFFF' }), 0, -.035, 0, G2); rbox(.08, .1, .11, .025, m2, -q * .04, .03, 0, G2); rbox(.1, .055, .11, .025, m2, q * .035, .01, 0, G2); }));
  g.fat = (k) => { body.scale.set(1 + k * .10, 1 + k * .03, 1 + k * .95); return g; }; g.open = (k) => { lid.rotation.y = -k * 2.0; return g; }; g.fill = (n) => { stuff.forEach((s, i) => (s.visible = i < n)); shoes.visible = n < 1; return g; }; g.fat(1).open(0).fill(15); return g;
}
/** luggage scale with a big display */
export function scale3() {
  const g = new THREE.Group(), y = M({ color: '#2B2F45', roughness: .5 }); rbox(.86, .16, .7, .05, y, 0, .09, 0, g); const top = rbox(.78, .04, .62, .02, M({ color: '#C9D3DE', metalness: .5, roughness: .35 }), 0, .19, 0, g); top.position.y = .19;
  box(.1, 1.4, .08, y, 0, .85, -.42, g); const c = document.createElement('canvas'); c.width = 640; c.height = 330; const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; const hd = new THREE.Group(); hd.position.set(0, 1.76, -.4); g.add(hd); rbox(1.02, .56, .1, .06, y, 0, 0, 0, hd); const scr = new THREE.Mesh(new THREE.PlaneGeometry(.94, .485), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false })); scr.position.z = .075; hd.add(scr);
  let key = ''; g.hd = hd; g.show = (v) => { const s = v.toFixed(1), k = s; if (k === key) return g; key = k; const q = c.getContext('2d'), ok = v <= 7.001; q.fillStyle = ok ? '#0E8F4E' : '#C8142B'; q.fillRect(0, 0, 640, 330); q.fillStyle = '#FFFFFF'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.font = '900 190px Inter'; q.fillText(s, 320, 128); q.font = '900 74px Inter'; q.fillStyle = '#FFE14A'; q.fillText(ok ? 'KG · $0' : 'KG · $90', 320, 270); tx.needsUpdate = true; return g; }; g.show(15); return g;
}
const sign = (lines, w, h, bg, fg = '#FFFFFF', cw = 1024) => { const ch = Math.round(cw * h / w); const t = WD.canvasTex('sg' + lines.join('') + w, cw, ch, (g) => { g.fillStyle = bg; g.fillRect(0, 0, cw, ch); g.textAlign = 'center'; g.textBaseline = 'middle'; lines.forEach((l, i) => { const [tx, c] = Array.isArray(l) ? l : [l, fg]; let s = ch / lines.length * .8; g.font = `900 ${s}px Inter`; while (g.measureText(tx).width > cw * .9) { s -= 4; g.font = `900 ${s}px Inter`; } g.fillStyle = c; g.fillText(tx, cw / 2, ch * (i + .53) / lines.length); }); }); const G = new THREE.Group(); box(w + .1, h + .1, .08, M({ color: '#FFFFFF' }), 0, 0, 0, G); const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); p.position.z = .045; G.add(p); return G; };
/** plane body along x; door at x 0, front surface near z 0 */
function fuselage(name = 'CHEAPO AIR') {
  const G = new THREE.Group(), R = 2.6, cy = 1.35, white = M({ color: '#FFFFFF', roughness: .35 });
  const map = WD.canvasTex('fus' + name, 4096, 1024, (g, w, h) => { g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, w, h); g.fillStyle = '#FF7A1A'; g.fillRect(0, h * .60, w, h * .055); g.fillStyle = '#FFC61A'; g.fillRect(0, h * .655, w, h * .03); g.strokeStyle = 'rgba(80,100,130,.25)'; g.lineWidth = 4; for (let x = 0; x < w; x += 256) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } });
  const b = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 26, 64, 1, false), M({ map, roughness: .35 })); b.geometry.rotateY(Math.PI); b.rotation.z = Math.PI / 2; b.position.set(5, cy, -R); b.receiveShadow = true; G.add(b);
  const onS = (y) => { const d = y - cy; return -R + Math.sqrt(R * R - d * d); };
  for (let i = -5; i < 13; i++) { if (i > -3 && i < 1) continue; const w = new THREE.Group(); w.position.set(i * .8 + .42, 1.75, onS(1.75) + .01); w.rotation.x = -.15; const a = new THREE.Mesh(new THREE.CircleGeometry(.23, 28), M({ color: '#C4CEDB' })); a.scale.y = 1.35; const c = new THREE.Mesh(new THREE.CircleGeometry(.17, 28), new THREE.MeshBasicMaterial({ color: '#2B4A7E' })); c.scale.y = 1.35; c.position.z = .01; w.add(a, c); G.add(w); }
  const s = new THREE.Mesh(new THREE.PlaneGeometry(3.4, .62), new THREE.MeshBasicMaterial({ map: WD.canvasTex('nm' + name, 1024, 187, (g) => { g.clearRect(0, 0, 1024, 187); g.fillStyle = '#FF4F12'; g.font = '900 150px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(name, 512, 98); }), transparent: true, toneMapped: false })); s.scale.setScalar(.78); s.position.set(.12, 2.68, onS(2.68) + .1); s.rotation.x = -.42; G.add(s);
  // doorway
  const D = new THREE.Group(); D.position.set(0, 1.02, .02); G.add(D); rbox(1.24, 2.24, .1, .2, M({ color: '#FF7A1A', roughness: .5 }), 0, 0, -.02, D); const inn = rbox(1.04, 2.04, .02, .16, new THREE.MeshBasicMaterial({ color: '#4A2A6E' }), 0, 0, .06, D); inn.castShadow = false;
  const leaf = rbox(1.02, 2.0, .1, .16, white, -1.24, 0, .2, D); leaf.rotation.y = .12; const lw = new THREE.Mesh(new THREE.CircleGeometry(.15, 24), new THREE.MeshBasicMaterial({ color: '#2B4A7E' })); lw.position.set(-1.24, .5, .29); D.add(lw);
  G.D = D; return G;
}
function outside(scene) { WD.sky(scene, { top: '#1E86F0', horizon: '#C9EEFF', ground: '#8FD06A' }); WD.clouds(scene, [[-22, 16, -70, 13], [16, 22, -80, 17], [34, 13, -70, 12], [-46, 24, -80, 18], [2, 11, -75, 9]]); WD.hills(scene, { z: -80 }); }
export function apron(E) {
  const scene = new THREE.Scene(); outside(scene); WD.sunlight(scene, E, { i: 2.7, pos: [-4, 9, 8], box: 7, sky: '#DDEEFF', ground: '#C9B08A', hemi: 1.35 });
  const F = fuselage(); scene.add(F); const Y = M({ color: '#FFC61A', roughness: .5 }), S = M({ color: '#5D6A80', roughness: .7 });
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(200, 120), M({ color: '#9AA3AE' })); gr.rotation.x = -Math.PI / 2; gr.position.set(0, -3.2, -20); gr.receiveShadow = true; scene.add(gr);
  box(3.6, .12, 2.6, S, 0, -.06, 1.35, scene); box(3.6, .14, .08, Y, 0, -.05, 2.7, scene); for (let i = 0; i < 9; i++) box(3.6, 1.2, .34, i % 2 ? S : M({ color: '#6B7890', roughness: .7 }), 0, -.84 - i * .2, 2.9 + i * .33, scene);
  [-1, 1].forEach((s) => { box(.09, .09, 2.5, Y, s * 1.78, 1.05, 1.4, scene); box(.07, .07, 2.5, Y, s * 1.78, .55, 1.4, scene); [.2, 1.4, 2.6].forEach((z) => box(.09, 1.1, .09, Y, s * 1.78, .53, z, scene)); });
  const puff = []; for (let i = 0; i < 14; i++) { const q = new THREE.Mesh(new THREE.SphereGeometry(.2, 14, 10), new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true })); scene.add(q); puff.push(q); }
  const burst = (k, x = 0, y = 1, z = .5) => puff.forEach((q, i) => { q.visible = k > 0 && k < 1; const a = i / 14 * 6.283; q.position.set(x + Math.cos(a) * (.3 + k * 1.3), y + Math.sin(a) * (.3 + k * 1.4), z + rnd(i) * .4); q.scale.setScalar(.6 + k * 1.1); q.material.opacity = 1 - k; });
  return { scene, F, burst, reset() { burst(0); } };
}
export function gate(E) {
  const scene = new THREE.Scene(); outside(scene); WD.sunlight(scene, E, { i: 2.5, pos: [5, 9, 7], box: 7, sky: '#EAF4FF', ground: '#E0B98A', hemi: 1.45 });
  const tiles = WD.canvasTex('gatefloor', 512, 512, (g) => { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? '#39B7B0' : '#43C9C1'; g.fillRect(i * 256, j * 256, 256, 256); } g.fillStyle = 'rgba(255,255,255,.10)'; for (let k = 0; k < 500; k++) g.fillRect(rnd(k) * 512, rnd(k * 3) * 512, 5, 3); }, [9, 6]);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(18, 12), M({ map: tiles, roughness: .45 })); fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0, 1); fl.receiveShadow = true; scene.add(fl);
  const P = M({ color: '#FFFFFF', roughness: .6 }), or = M({ color: '#FF7A1A', roughness: .55 }), pur = M({ color: '#6B3FD6', roughness: .55 });
  for (let x = -8; x <= 8; x += 2.6) box(.14, 5, .14, P, x, 2.5, -4, scene); box(18, .14, .14, P, 0, 2.9, -4, scene); box(18, .6, .3, or, 0, .3, -4, scene); box(18, .9, .5, or, 0, 4.7, -4, scene); box(.3, 5, 12, pur, -7, 2.5, 1, scene); box(.3, 5, 12, pur, 7, 2.5, 1, scene);
  const F = fuselage(); F.position.set(-5, -.6, -11); scene.add(F); const tail = box(3, 4.4, .3, M({ color: '#FF7A1A' }), 11.5, 5.4, -13.6, scene); tail.rotation.z = -.35;
  const desk = new THREE.Group(); desk.position.set(1.75, 0, -1.5); scene.add(desk); rbox(1.7, 1.08, .6, .08, pur, 0, .55, 0, desk); box(1.86, .08, .76, P, 0, 1.12, 0, desk);
  const s = sign([['BAGS: MAX 7 KG', '#FFFFFF'], ['OVER = $90', '#FFE14A']], 2.6, .95, '#C8142B'); s.position.set(1.1, 3.35, -2.4); scene.add(s); [-.9, .9].forEach((x) => cyl(.02, .02, 2, P, 1.1 + x, 4.9, -2.4, scene, 8));
  for (let i = 0; i < 4; i++) { const x = -4.4 + i * .72; rbox(.62, .1, .55, .04, M({ color: '#FFC61A' }), x, .5, -2.7, scene); rbox(.62, .62, .1, .05, M({ color: '#FFC61A' }), x, .86, -3.0, scene); } box(3, .08, .1, M({ color: '#4A5568' }), -3.3, .38, -2.8, scene);
  const sc = scale3(); scene.add(sc); const bag = case3(), bag2 = case3('#1FA7E8'); scene.add(bag, bag2);
  return { scene, sc, bag, bag2, desk, sign: s, reset() { sc.position.set(0, 0, 0); sc.visible = true; sc.show(15); bag.visible = bag2.visible = false; [bag, bag2].forEach((b) => { b.fat(1).open(0).fill(15); b.rotation.set(0, 0, 0); b.scale.setScalar(1); }); } };
}
export function proof(E) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#7FE0D6'); WD.sunlight(scene, E, { i: 2.6, pos: [3, 8, 7], box: 5, hemi: 1.5, ground: '#FFE1B0' });
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), M({ color: '#FFB54A' })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; scene.add(fl); const w = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), M({ color: '#4FCDC2' })); w.position.set(0, 10, -5); scene.add(w);
  const a = scale3(), b = scale3(); a.position.x = -.47; b.position.x = .47; a.scale.setScalar(.95); b.scale.setScalar(.95); scene.add(a, b); const A = case3(), B = case3('#1FA7E8'); A.position.set(-.47, .2, .05); B.position.set(.47, .2, .05); scene.add(A, B); [a, b].forEach((q) => { q.hd.visible = false; q.children[2].visible = false; });
  return { scene, A, B, reset() { } };
}
