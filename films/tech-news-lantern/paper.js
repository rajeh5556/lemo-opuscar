// paper.js — a Canvas-2D paper-cut lightbox engine (vertical 1080×1920).
// A sheet is cut once into offscreen canvases (unlit card, lit card, cast shadow, optional blurred copy);
// each frame only composites them. Deterministic: caches depend only on their arguments, never on time.
import { clamp, lerp, seg, ss, eo, ei, eio, back, mulberry, hash, TAU } from '/core/lib.js';
export { clamp, lerp, seg, ss, eo, ei, eio, back, mulberry, hash, TAU };
export const W = 1080, H = 1920;
export const FONT = { kufi: 'ReemKufi', naskh: 'Amiri' };
export const WARM = '#ffc86e', WARM2 = '#ffe2a8', SEAL = '#c8262c';

export function rgba(hex, a) { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; }
export function mixc(h1, h2, t) {
  const a = parseInt(h1.slice(1), 16), b = parseInt(h2.slice(1), 16), c = s => Math.round(lerp(a >> s & 255, b >> s & 255, t));
  return '#' + ((1 << 24) + (c(16) << 16) + (c(8) << 8) + c(0)).toString(16).slice(1);
}
export function canvas(w, h) { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return [c, c.getContext('2d')]; }

// ── textures ──
let _grain = null, _pulp = null;
function grain() {            // paper fibre: fine noise + short fibres
  if (_grain) return _grain;
  const [c, g] = canvas(256, 256), R = mulberry(7), img = g.createImageData(256, 256);
  for (let i = 0; i < img.data.length; i += 4) { const v = 128 + (R() - 0.5) * 70; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255; }
  g.putImageData(img, 0, 0);
  g.lineWidth = 0.7; for (let k = 0; k < 160; k++) { const x = R() * 256, y = R() * 256, a = R() * TAU, l = 4 + R() * 10; g.strokeStyle = R() < 0.5 ? 'rgba(255,255,255,.25)' : 'rgba(0,0,0,.25)'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
  return (_grain = c);
}
function pulp() {             // cloudy mottle of light through pulp
  if (_pulp) return _pulp;
  const [c, g] = canvas(512, 512), R = mulberry(31);
  g.fillStyle = '#808080'; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 260; k++) { const x = R() * 512, y = R() * 512, r = 10 + R() * 60, v = R() < 0.5 ? 255 : 0; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${v},${v},${v},.10)`); gr.addColorStop(1, `rgba(${v},${v},${v},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  return (_pulp = c);
}

// ── a sheet ──
// draw(g, cut): paint the silhouette (any opaque fill); cut(fn) punches holes (fn draws paths and fills them).
// o: { color, trans (0 front … 1 far), light: [x, y, r] in sheet px, blur (px, for a soft-focus copy), shadow (true) }
const CACHE = new Map();
export function sheet(key, w, h, draw, o = {}) {
  if (CACHE.has(key)) return CACHE.get(key);
  const { color = '#222', trans = 0.3, light = [w / 2, h / 2, Math.max(w, h) * 0.7], blur = 0, rimC = WARM2 } = o;
  // silhouette
  const [S, s] = canvas(w, h);
  s.fillStyle = '#000';
  const cut = fn => { s.save(); s.globalCompositeOperation = 'destination-out'; s.fillStyle = '#000'; s.strokeStyle = '#000'; fn(s); s.restore(); };
  draw(s, cut);
  // unlit card: flat colour, darkened, with fibre
  const tint = (dst, col, dark) => {
    const [C, c] = canvas(w, h); c.drawImage(S, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = col; c.fillRect(0, 0, w, h);
    c.globalCompositeOperation = 'source-atop';
    c.globalAlpha = 0.09; c.fillStyle = c.createPattern(grain(), 'repeat'); c.fillRect(0, 0, w, h); c.globalAlpha = 1;
    if (dark) { c.fillStyle = `rgba(0,0,0,${dark})`; c.fillRect(0, 0, w, h); }
    return C;
  };
  const unlit = tint(null, mixc(color, '#000000', 0.55), 0.25);
  // lit card: colour + light transmitted through the pulp (strong near the light), rim on top edges, shade on bottom edges
  const lit = tint(null, color, 0);
  const l = lit.getContext('2d'); l.globalCompositeOperation = 'source-atop';
  const [lx, ly, lr] = light, gr = l.createRadialGradient(lx, ly, 0, lx, ly, lr);
  gr.addColorStop(0, rgba(WARM, 0.55 * trans)); gr.addColorStop(0.5, rgba(WARM, 0.22 * trans)); gr.addColorStop(1, rgba(WARM, 0));
  l.globalCompositeOperation = 'source-atop'; l.fillStyle = gr; l.fillRect(0, 0, w, h);
  { const [Q, q] = canvas(w, h); q.drawImage(S, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = q.createPattern(pulp(), 'repeat'); q.fillRect(0, 0, w, h);
    l.globalAlpha = 0.45 * trans + 0.08; l.globalCompositeOperation = 'overlay'; l.drawImage(Q, 0, 0); l.globalAlpha = 1; }
  const edge = (dy, col, a) => {
    const [E, e] = canvas(w, h); e.drawImage(S, 0, 0); e.globalCompositeOperation = 'destination-out'; e.drawImage(S, 0, dy);
    e.globalCompositeOperation = 'source-in'; e.fillStyle = rgba(col, a); e.fillRect(0, 0, w, h); return E;
  };
  l.globalCompositeOperation = 'source-over';
  l.drawImage(edge(3, rimC, 0.55), 0, 0); l.drawImage(edge(-4, '#000000', 0.45), 0, 0);
  // cast shadow (a top spot: shadows fall down and a little right)
  const [Sh, sh] = canvas(w + 60, h + 60); sh.filter = 'blur(12px)'; sh.drawImage(S, 30, 30); sh.filter = 'none';
  sh.globalCompositeOperation = 'source-in'; sh.fillStyle = 'rgba(0,0,0,.62)'; sh.fillRect(0, 0, w + 60, h + 60);
  let soft = null;
  if (blur > 0) { const [B, b] = canvas(w, h); b.filter = `blur(${blur}px)`; b.drawImage(lit, 0, 0); soft = B; }
  const out = { w, h, S, unlit, lit, shadow: Sh, soft };
  CACHE.set(key, out); return out;
}
/** draw a sheet at (x, y) with light level L (0 off … 1 on), optional softness k (0 sharp … 1 soft copy) */
export function put(g, sh, x, y, L = 1, o = {}) {
  const { soft = 0, alpha = 1 } = o;
  g.save(); g.globalAlpha = alpha;
  g.drawImage(sh.unlit, x, y);
  if (L > 0) {
    g.globalAlpha = alpha * clamp(L) * (1 - (sh.soft ? soft : 0)); g.drawImage(sh.lit, x, y);
    if (sh.soft && soft > 0) { g.globalAlpha = alpha * clamp(L) * soft; g.drawImage(sh.soft, x, y); }
  }
  g.restore();
}
/** its cast shadow, on whatever is already drawn (call before put); gap = depth gap to the layer behind */
export function shade(g, sh, x, y, gap = 1, a = 1) {
  if (a <= 0) return;
  g.save(); g.globalAlpha = clamp(a); g.drawImage(sh.shadow, x - 30 + 7 * gap, y - 30 + 16 * gap); g.restore();
}

// ── emissive light: a burning hole / window ──
export function glowRect(g, x, y, w, h, a, col = WARM, r = 2) {
  if (a <= 0.003) return;
  g.save(); g.globalAlpha = clamp(a);
  g.shadowColor = rgba(col, 0.9); g.shadowBlur = 14 + Math.max(w, h) * 0.5;
  g.fillStyle = mixc(col, '#ffffff', 0.35); g.beginPath(); g.roundRect(x, y, w, h, r); g.fill();
  g.restore();
}
export function glowPath(g, path, a, col = WARM, blur = 30) {
  if (a <= 0.003) return;
  g.save(); g.globalAlpha = clamp(a); g.shadowColor = rgba(col, 0.95); g.shadowBlur = blur;
  g.fillStyle = mixc(col, '#ffffff', 0.3); g.fill(path); g.shadowBlur = blur * 0.3; g.fill(path); g.restore();
}
export function halo(g, x, y, r, a, col = WARM) {
  if (a <= 0.003) return;
  const gr = g.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, rgba(col, 0.55 * a)); gr.addColorStop(0.35, rgba(col, 0.18 * a)); gr.addColorStop(1, rgba(col, 0));
  g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore();
}
export const flicker = t => 1 + 0.06 * Math.sin(7.3 * t) * Math.sin(3.1 * t);

// ── paper text: a dark card strip with the letters cut out, lit from behind ──
// lines: [{ s, px, fam, wt }] stacked; returns { w, h, card, plate } cached
export function strip(key, lines, o = {}) {
  const k = 'strip:' + key; if (CACHE.has(k)) return CACHE.get(k);
  const { pad = 28, gap = 10, color = '#17120e', lightCol = WARM } = o;
  const [M, m] = canvas(10, 10);
  const meas = lines.map(L => { m.font = `${L.wt || 600} ${L.px}px ${FONT[L.fam || 'kufi']}`; m.direction = 'rtl'; return m.measureText(L.s).width; });
  const w = Math.ceil(Math.max(...meas) + pad * 2), h = Math.ceil(lines.reduce((a, L) => a + L.px * 1.32, 0) + gap * (lines.length - 1) + pad * 1.2);
  const sh = sheet(k + ':card', w, h, (g, cut) => {
    g.beginPath(); g.moveTo(6, 3); g.lineTo(w - 4, 0); g.lineTo(w, h - 5); g.lineTo(3, h); g.closePath(); g.fill();   // hand-cut, not quite square
    cut(c => {
      let y = pad * 0.55;
      lines.forEach((L, i) => { c.font = `${L.wt || 600} ${L.px}px ${FONT[L.fam || 'kufi']}`; c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; y += L.px * 1.05; c.fillText(L.s, w / 2, y); y += L.px * 0.27 + gap; });
    });
  }, { color, trans: 0.05, light: [w / 2, -h, h * 2] });
  // the light plate behind the cut letters
  const [P, p] = canvas(w, h); const gr = p.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, mixc(lightCol, '#ffffff', 0.25)); gr.addColorStop(1, lightCol); p.fillStyle = gr; p.fillRect(8, 6, w - 16, h - 12);
  const out = { w, h, card: sh, plate: P, lines };
  CACHE.set(k, out); return out;
}
/** draw a strip centred at (cx, cy) (or right-anchored with o.right), growing from its right edge by p (0..1) */
export function putStrip(g, st, x, y, p, L = 1, o = {}) {
  const { align = 'center', alpha = 1, glow = 1 } = o;
  if (p <= 0) return null;
  const x0 = align === 'right' ? x - st.w : x - st.w / 2, y0 = y - st.h / 2;
  const vis = st.w * eo(p);
  g.save(); g.globalAlpha = alpha;
  g.beginPath(); g.rect(x0 + st.w - vis - 2, y0 - 40, vis + 50, st.h + 80); g.clip();
  shade(g, st.card, x0, y0, 0.8, 0.8);
  if (L > 0) { g.save(); g.globalAlpha = alpha * clamp(L); g.drawImage(st.plate, x0, y0); g.restore(); }
  put(g, st.card, x0, y0, L);
  // light spill out of the letters onto the card
  if (L > 0 && glow > 0) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.18 * clamp(L) * glow; g.filter = 'blur(6px)'; g.drawImage(st.plate, x0, y0); g.restore(); }
  g.restore();
  return [x0, y0, x0 + st.w, y0 + st.h];
}

// ── motifs (paths in sheet px) ──
export function star8(cx, cy, r, rot = 0) {      // eight-point star: two squares
  const p = new Path2D();
  for (let i = 0; i < 16; i++) { const a = rot + i * TAU / 16 - Math.PI / 2, rr = i % 2 ? r * 0.72 : r; i ? p.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr) : p.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); }
  p.closePath(); return p;
}
export function crescent(cx, cy, r, k = 0.62) {
  const p = new Path2D(); p.arc(cx, cy, r, 0, TAU); const q = new Path2D(); q.arc(cx + r * 0.42, cy - r * 0.18, r * k + r * 0.2, 0, TAU);
  return [p, q];
}
export function ridge(g, w, base, amp, seed, step = 40, peaky = 0.5) {   // a hill/dune silhouette filled to the bottom
  const R = mulberry(seed); g.beginPath(); g.moveTo(-10, 4000); let x = -10, y = base;
  g.lineTo(-10, base);
  while (x < w + 40) { const nx = x + step * (0.6 + R()); const ny = base - amp * (0.3 + R() * 0.7) * (R() < peaky ? 1 : 0.5); g.quadraticCurveTo((x + nx) / 2, ny - amp * 0.2, nx, ny); x = nx; }
  g.lineTo(w + 40, 4000); g.closePath(); g.fill();
}
export function arch(g, x, y, w, h) {   // a pointed arch, base at y+h
  const r = w / 2; g.moveTo(x, y + h); g.lineTo(x, y + r * 0.9); g.quadraticCurveTo(x, y, x + r, y - r * 0.15); g.quadraticCurveTo(x + w, y, x + w, y + r * 0.9); g.lineTo(x + w, y + h); g.closePath();
}
// the lamp's front frame: dark bands top and bottom, a row of cut eight-point stars, scalloped inner edge
export function frameSheet() {
  return sheet('frame', W, H, (g, cut) => {
    g.fillRect(0, 0, W, 205); g.fillRect(0, 1545, W, H - 1545);
    for (let i = -1; i <= 13; i++) { g.beginPath(); g.arc(i * 90 + 45, 205, 46, 0, Math.PI); g.fill(); g.beginPath(); g.arc(i * 90, 1545, 46, Math.PI, TAU); g.fill(); }
    g.fillRect(0, 0, 26, H); g.fillRect(W - 26, 0, 26, H);
    cut(c => {
      for (let i = 0; i < 12; i++) { c.fill(star8(i * 90 + 45, 110, 26, Math.PI / 8)); c.fill(star8(i * 90 + 45, 1660, 26, Math.PI / 8)); }
      for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(i * 180 + 90, 1790, 10, 0, TAU); c.fill(); }
    });
  }, { color: '#0b0806', trans: 0.04, light: [W / 2, H / 2, 600] });
}
