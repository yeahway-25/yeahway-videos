// Captions: 1-3 words, lower third (y 1345), white Inter Black with a dark outline, the word being spoken in yellow.
import { ctx, clamp, lerp, seg, eob } from './lib.js';
import { T, lineWords } from './timing.js';

export const CAP = { y: 1345, size: 76, maxW: 900 };
let caps = [];
const SHORT = /^(a|an|the|to|of|in|on|at|by|and|but|or|so|is|it|he|she|we|i|his|her|my|no|up|for|was|its|it's|he's|then)$/i;

function chunks(ws) {
  const out = []; let cur = [];
  const flush = () => { if (cur.length) out.push(cur); cur = []; };
  ws.forEach((w, i) => {
    cur.push(i);
    const txt = cur.map((k) => ws[k].w).join(' '), bare = w.w.replace(/[^A-Za-z']/g, '');
    const punct = /[,.!?;:]$/.test(w.w);
    if (punct || cur.length >= 3 || txt.length >= 13 || (!SHORT.test(bare) && cur.length >= 2)) flush();
  });
  flush(); return out;
}

export function buildCaptions(script) {
  caps = [];
  script.lines.forEach((ln, i) => {
    const ws = lineWords(i); if (!ws.length) return;
    const textWords = ln.text.split(/\s+/).filter(Boolean);
    const words = ws.map((w, k) => ({ ...w, w: ws.length === textWords.length ? textWords[k] : w.w }));
    chunks(words).forEach((idx) => caps.push({ line: i, s: words[idx[0]].s - 0.03, words: idx.map((k) => words[k]) }));
  });
  caps.forEach((c, k) => { const next = caps[k + 1], lineEnd = T.lines[c.line].end; c.e = next ? (next.s - lineEnd > 0.5 && next.line !== c.line ? lineEnd + 0.2 : next.s) : T.dur; });
  return caps;
}
export const captionList = () => caps.map((c) => ({ ...c, words: c.words.map((w) => ({ txt: w.w })) }));

export function captionText(text, x = 540, y = CAP.y, sc = 1, hi = -1) {
  const size = CAP.size, parts = Array.isArray(text) ? text : [text];
  ctx.save(); ctx.font = `900 ${size}px Inter`; ctx.letterSpacing = '0px';
  const full = parts.join(' '), wFull = ctx.measureText(full).width, fit = Math.min(1, CAP.maxW / wFull);
  ctx.translate(x, y); ctx.scale(sc * fit, sc * fit); ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.textAlign = 'left';
  let cx = -wFull / 2; const sp = ctx.measureText(' ').width;
  parts.forEach((p, i) => {
    const w = ctx.measureText(p).width;
    ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillText(p, cx + 3, 8);
    ctx.lineWidth = 16; ctx.strokeStyle = '#0B0B10'; ctx.strokeText(p, cx, 0);
    ctx.fillStyle = i === hi ? '#FFE14A' : '#FFFFFF'; ctx.fillText(p, cx, 0);
    cx += w + sp;
  });
  ctx.restore();
}
export function drawCaption(t) {
  const c = caps.find((c) => t >= c.s && t < c.e); if (!c) return;
  let hi = 0; c.words.forEach((w, i) => { if (t >= w.s - 0.03) hi = i; });
  const lt = t - c.s; captionText(c.words.map((w) => w.w), 540, (window.CAPY && window.CAPY(t)) || CAP.y, lt < 0.1 ? lerp(0.88, 1, eob(seg(lt, 0, 0.1))) : 1, hi);
}
