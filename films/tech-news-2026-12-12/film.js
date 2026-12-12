// film.js — «أبرز الأخبار التقنية | 12 ديسمبر 2026», vertical 1080×1920, Arabic RTL.
// Scenes: intro (date + title + rundown) → three stories, each a rundown tile expanding to full frame → outro (put-away → follow).
import * as E from './engine.js';
import { T, DUR, STORIES } from './timeline.js';
const { PAL, W, H, clamp, lerp, seg, ss, eo, ei, eio, back, hash, TAU, rr, rgba, mix } = E;

E.setAccent('#8B7CFF');                  // the one accent: electric violet
PAL.red = '#FF4D5E';                     // the problem colour (story 3 only, until the patch lands)
export { DUR };

// ── Safe zone (TikTok / Reels / Shorts overlays) ──
export const SAFE = { x0: 100, x1: 930, y0: 230, y1: 1480 };
const CX = (SAFE.x0 + SAFE.x1) / 2, RX = 920;           // optical centre, right edge for RTL text
const FULL = { x: 70, y: 200, w: 940, h: 1330 };         // an expanded story card
const TILE = i => ({ x: 120, y: [830, 1010, 1190][i], w: 790, h: 150 });
const TILES = [
  { tag: 'ذكاء اصطناعي', label: 'GPT-6.3 Astra' },
  { tag: 'مساعدات ذكية', label: 'Muse في السعودية' },
  { tag: 'أمن رقمي', label: 'تحذير أمني عاجل' },
];

// ── Text: every string goes through here (RTL shaping by the browser + readcheck registry) ──
let REG = null;                          // when not null, visible texts are recorded for window.TEXTS
function txt(g, s, x, y, o = {}) {
  const { px = 40, wt = 500, fam = 'ar', color = PAL.text, align = 'right', alpha = 1, id = null, pass = false, glowC = null, glowR = 0 } = o;
  if (alpha <= 0.002) return 0;
  g.save(); g.globalAlpha *= alpha;
  g.font = E.font(px, wt, fam); g.direction = fam === 'ar' ? 'rtl' : 'ltr'; g.textAlign = align; g.textBaseline = 'alphabetic';
  if (glowC) { g.shadowColor = rgba(glowC, 0.8); g.shadowBlur = glowR; }
  g.fillStyle = color; g.fillText(s, x, y);
  const w = g.measureText(s).width;
  if (REG && id && g.globalAlpha > 0.85) {
    const x0 = align === 'right' ? x - w : align === 'center' ? x - w / 2 : x;
    const m = g.getTransform(), P = (a, b) => [m.a * a + m.c * b + m.e, m.b * a + m.d * b + m.f];
    const c = [P(x0, y - px * 0.95), P(x0 + w, y - px * 0.95), P(x0, y + px * 0.4), P(x0 + w, y + px * 0.4)];
    const xs = c.map(p => p[0]), ys = c.map(p => p[1]);
    REG.push({ id, text: s, x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys), ...(pass ? { pass: true } : {}) });
  }
  g.restore(); return w;
}
// rise + fade entry used by every headline / body line (0.25 s, fast-out with a small overshoot)
const enter = (t, t0, d = 0.25) => { const p = seg(t, t0, t0 + d); return { a: eo(p), dy: (1 - back(p, 1.3)) * 26 }; };

// ── Small original icons, drawn in code ──
function icon(g, kind, cx, cy, s, color = PAL.text, lw = 4) {
  g.save(); g.strokeStyle = color; g.fillStyle = color; g.lineWidth = lw; g.lineCap = 'round'; g.lineJoin = 'round';
  const u = s / 2; g.beginPath();
  if (kind === 'cal') { rr(g, cx - u, cy - u * 0.8, s, u * 1.8, 8); g.stroke(); g.beginPath(); g.moveTo(cx - u, cy - u * 0.25); g.lineTo(cx + u, cy - u * 0.25); g.moveTo(cx - u * 0.45, cy - u * 1.05); g.lineTo(cx - u * 0.45, cy - u * 0.6); g.moveTo(cx + u * 0.45, cy - u * 1.05); g.lineTo(cx + u * 0.45, cy - u * 0.6); g.stroke(); g.beginPath(); g.arc(cx + u * 0.35, cy + u * 0.4, lw * 1.2, 0, TAU); g.fill(); }
  else if (kind === 'clock') { g.arc(cx, cy, u, 0, TAU); g.stroke(); g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx, cy - u * 0.6); g.moveTo(cx, cy); g.lineTo(cx + u * 0.45, cy + u * 0.2); g.stroke(); }
  else if (kind === 'bag') { rr(g, cx - u * 0.85, cy - u * 0.35, u * 1.7, u * 1.35, 8); g.stroke(); g.beginPath(); g.arc(cx, cy - u * 0.35, u * 0.42, Math.PI, 0); g.stroke(); }
  else if (kind === 'warn') { g.moveTo(cx, cy - u); g.lineTo(cx + u * 1.1, cy + u * 0.85); g.lineTo(cx - u * 1.1, cy + u * 0.85); g.closePath(); g.stroke(); g.beginPath(); g.moveTo(cx, cy - u * 0.35); g.lineTo(cx, cy + u * 0.25); g.stroke(); g.beginPath(); g.arc(cx, cy + u * 0.55, lw * 0.8, 0, TAU); g.fill(); }
  else if (kind === 'check') { g.moveTo(cx - u * 0.55, cy + u * 0.02); g.lineTo(cx - u * 0.12, cy + u * 0.45); g.lineTo(cx + u * 0.6, cy - u * 0.4); g.stroke(); }
  g.restore();
}
// A QR-like module pattern (generated, not a real code): finder squares + seeded modules
function qr(g, x, y, s, seed, color = PAL.text, alpha = 1) {
  const n = 21, m = s / n; g.save(); g.globalAlpha *= alpha;
  g.fillStyle = '#E9ECF3'; rr(g, x - m, y - m, s + 2 * m, s + 2 * m, m * 1.4); g.fill();
  g.fillStyle = '#0D0F14';
  const finder = (fx, fy) => { g.fillRect(x + fx * m, y + fy * m, 7 * m, 7 * m); g.fillStyle = '#E9ECF3'; g.fillRect(x + (fx + 1) * m, y + (fy + 1) * m, 5 * m, 5 * m); g.fillStyle = '#0D0F14'; g.fillRect(x + (fx + 2) * m, y + (fy + 2) * m, 3 * m, 3 * m); };
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    if ((i < 8 && j < 8) || (i > 12 && j < 8) || (i < 8 && j > 12)) continue;
    if (hash(seed * 31.7 + i * 7.13 + j * 3.71) < 0.48) g.fillRect(x + i * m, y + j * m, m + 0.4, m + 0.4);
  }
  finder(0, 0); finder(14, 0); finder(0, 14);
  g.restore();
}

// ── Rundown tile ──
function tile(g, t, i, r, o = {}) {
  const { alpha = 1, ticked = 0, pass = false, squash = null, hide = false } = o;
  const saveReg = REG; if (hide) REG = null;
  if (alpha <= 0) return;
  g.save(); g.globalAlpha *= alpha;
  let { x, y, w, h } = r;
  if (squash) {      // CRT-off put-away: collapse to a line, then to a point
    const a = seg(squash, 0, 0.55), b = seg(squash, 0.55, 1);
    const cy = y + h / 2, cx = x + w / 2; h = Math.max(2, h * (1 - eio(a))); y = cy - h / 2; w = w * (1 - ei(b)); x = cx - w / 2;
    if (w < 2) { g.restore(); REG = saveReg; return; }
    E.panel(g, x, y, w, h, { r: Math.min(22, h / 2), fill: PAL.surf2 });
    if (a > 0.6) { g.globalAlpha *= 1; g.fillStyle = rgba('#ffffff', 0.5 * (1 - b)); g.fillRect(x, y + h / 2 - 1, w, 2); }
    g.restore(); REG = saveReg; return;
  }
  E.panel(g, x, y, w, h, { r: 22, fill: PAL.surf2 });
  // number block on the right (RTL start)
  const nb = 100; E.panel(g, x + w - nb - 24, y + (h - nb) / 2, nb, nb, { r: 18, fill: PAL.surf3, shadow: 0.4 });
  txt(g, String(i + 1).padStart(2, '0'), x + w - 24 - nb / 2, y + h / 2 + 15, { px: 42, wt: 600, fam: 'mono', align: 'center', color: PAL.dim, id: pass ? null : `tilen${i}` });
  txt(g, TILES[i].tag, x + w - nb - 52, y + 58, { px: 28, wt: 500, color: PAL.dim, id: `tilet${i}`, pass });
  txt(g, TILES[i].label, x + w - nb - 52, y + 112, { px: 46, wt: 600, id: `tilel${i}`, pass });
  // tick circle on the left
  const cx = x + 72, cy = y + h / 2;
  g.strokeStyle = 'rgba(255,255,255,.14)'; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, 30, 0, TAU); g.stroke();
  if (ticked > 0) {
    const k = back(clamp(ticked * 1.6), 1.6);
    E.glow(g, cx, cy, 80, PAL.accent, 0.25 * clamp(ticked));
    g.save(); g.translate(cx, cy); g.scale(k, k);
    g.fillStyle = PAL.accent; g.shadowColor = rgba(PAL.accent, 0.8); g.shadowBlur = 20; g.beginPath(); g.arc(0, 0, 30, 0, TAU); g.fill(); g.shadowColor = 'transparent';
    icon(g, 'check', 0, 0, 34, '#0B0C12', 5); g.restore();
  }
  g.restore(); REG = saveReg;
}

// ── Intro header: date "12", title, dateline ──
function header(g, t, o = {}) {
  const { pass = false, alpha = 1, away = 0 } = o;
  if (away >= 1) return;
  g.save(); g.globalAlpha *= alpha;
  if (away > 0) { const k = 1 - eio(away); g.translate(CX, 600); g.scale(1, Math.max(0.01, k)); g.translate(-CX, -600); g.globalAlpha *= 1 - seg(away, 0.6, 1); }
  // "12": giant scramble in the centre, then a pull-back into the dateline position
  const pb = eio(seg(t, T.pull, T.pull + 0.75));
  const px = lerp(560, 150, pb), y = lerp(1150, 420, pb);
  E.glow(g, CX, y - px * 0.35, px * 1.1, PAL.accent, 0.12 * (1 - pb * 0.5));
  E.scramble(g, '12', CX, y, t, [T.lock1, T.lock2], { px, wt: 700, align: 'center', color: PAL.accent, tracking: -0.045 });
  if (REG && t > T.lock2 + 0.3 && pb >= 1) REG.push({ id: 'd12', text: '12', x0: CX - 90, y0: y - 120, x1: CX + 90, y1: y + 10, ...(pass ? { pass: true } : {}) });
  // title: light reveal
  if (t >= T.title) {
    const [c, b] = E.buf('title', 880, 260); b.clearRect(0, 0, b.canvas.width, b.canvas.height); b.shadowColor = 'transparent'; b.shadowBlur = 0;
    b.font = E.font(104, 700, 'ar'); b.direction = 'rtl'; b.textAlign = 'center'; b.fillStyle = PAL.text;
    b.fillText('أبرز الأخبار', 440, 110); b.fillText('التقنية', 440, 230);
    const p = seg(t, T.title, T.title + 1.0);
    E.lightReveal(g, c, CX - 440, 470, 880, 260, p, { base: 0.0, soft: 180, glint: 0.18, angle: 0.5 });
    if (p >= 1) { // register (drawn by the reveal)
      const saved = REG; if (REG) { REG.push({ id: 'title1', text: 'أبرز الأخبار', x0: CX - 300, y0: 480, x1: CX + 300, y1: 600, ...(pass ? { pass: true } : {}) }); REG.push({ id: 'title2', text: 'التقنية', x0: CX - 200, y0: 600, x1: CX + 200, y1: 720, ...(pass ? { pass: true } : {}) }); } void saved;
    }
  }
  // dateline: right-to-left wipe
  if (t >= T.sub) {
    const p = eo(seg(t, T.sub, T.sub + 0.45));
    g.save(); g.beginPath(); g.rect(CX + 420 - 840 * p, 730, 840 * p, 70); g.clip();
    txt(g, 'ملخص سريع  |  12 ديسمبر 2026', CX, 780, { px: 40, wt: 500, color: PAL.dim, align: 'center', id: p >= 1 ? 'dateline' : null, pass });
    g.restore();
    // hairline under the dateline
    g.fillStyle = rgba(PAL.accent, 0.0); g.fillRect(0, 0, 0, 0);
  }
  g.restore();
}

// ── Story card frame (expanded tile) ──
function storyRect(t, s) {
  const tr = TILE(s.i);
  const open = back(seg(t, s.t0, s.t0 + 0.5), 1.15), close = eio(seg(t, s.t1 - 0.4, s.t1));
  const p = open * (1 - close);
  return { x: lerp(tr.x, FULL.x, p), y: lerp(tr.y, FULL.y, p), w: lerp(tr.w, FULL.w, p), h: lerp(tr.h, FULL.h, p), p, open, close };
}
function storyHead(g, t, s, label) {
  const e = enter(t, s.t0 + 0.35);
  txt(g, label, RX, 300 + e.dy, { px: 32, wt: 500, color: PAL.dim, alpha: e.a, id: `sh${s.i}` });
  txt(g, `0${s.i + 1} / 03`, SAFE.x0 + 20, 300 + e.dy, { px: 28, wt: 500, fam: 'mono', align: 'left', color: PAL.mute, alpha: e.a, id: `sn${s.i}` });
  g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(SAFE.x0 + 20, 330, (RX - SAFE.x0 - 20) * eo(seg(t, s.t0 + 0.35, s.t0 + 0.8)), 1);
}

// ── Story 1: GPT-6.3 Astra ──
function story1(g, t) {
  const s = STORIES[0];
  storyHead(g, t, s, 'ذكاء اصطناعي');
  // the name, lit by a sweeping band
  if (t >= T.s1Name) {
    const [c, b] = E.buf('astra', 900, 420); b.clearRect(0, 0, b.canvas.width, b.canvas.height); b.shadowColor = 'transparent'; b.shadowBlur = 0;
    b.font = E.font(168, 700, 'disp'); b.textAlign = 'center'; b.direction = 'ltr';
    if (b.letterSpacing !== undefined) b.letterSpacing = '-6px';
    b.fillStyle = PAL.text; b.fillText('GPT-6.3', 450, 175);
    b.shadowColor = rgba(PAL.accent, 0.7); b.shadowBlur = 22; b.fillStyle = PAL.accent; b.fillText('Astra', 450, 360);
    const p = seg(t, T.s1Name, T.s1Name + 1.2);
    const turn = (1 - eo(seg(t, T.s1Name, T.s1Name + 2.4))) * 0.32;       // the name turns to face us while the light sweeps
    const [c2, b2] = E.buf('astra2', 900, 420); b2.clearRect(0, 0, b2.canvas.width, b2.canvas.height); b2.shadowColor = 'transparent'; b2.shadowBlur = 0; E.lightReveal(b2, c, 0, 0, 900, 420, p, { base: 0.05, soft: 220, glint: 0.2 });
    E.perspective(g, c2, CX, 640, 900, 420, turn, { slices: 90 });
    if (p >= 1 && turn < 0.02) { if (REG) { REG.push({ id: 'gpt', text: 'GPT-6.3', x0: CX - 330, y0: 470, x1: CX + 330, y1: 610 }); REG.push({ id: 'astra', text: 'Astra', x0: CX - 230, y0: 660, x1: CX + 230, y1: 800 }); } }
  }
  let e = enter(t, T.s1Head);
  txt(g, 'إطلاق نموذج GPT-6.3 Astra', RX, 950 + e.dy, { px: 60, wt: 700, alpha: e.a, id: 's1h' });
  e = enter(t, T.s1Body);
  txt(g, 'كشفت OpenAI رسمياً عن النموذج الجديد', RX, 1040 + e.dy, { px: 40, wt: 400, color: PAL.dim, alpha: e.a, id: 's1b' });
  // the pace slider: the debate, shown as a control being pulled back
  if (t >= T.s1Slider) {
    const pp = back(seg(t, T.s1Slider, T.s1Slider + 0.3), 1.3), a = eo(seg(t, T.s1Slider, T.s1Slider + 0.2));
    const cy = 1290, ch = 290;
    g.save(); g.globalAlpha *= a; g.translate(CX, cy); g.scale(0.92 + 0.08 * pp, 0.92 + 0.08 * pp); g.translate(-CX, -cy);
    E.panel(g, 120, cy - ch / 2, 790, ch, { r: 26, fill: PAL.surf2 });
    txt(g, 'وتيرة تطوير النماذج المتقدمة', 870, cy - 70, { px: 36, wt: 600, id: a > 0.95 ? 'sl1' : null });
    const x0 = 170, x1 = 860, ty = cy + 2;     // RTL slider: right = slower, left = faster
    const dp = eio(seg(t, T.s1Drag[0] + 0.25, T.s1Drag[1]));
    const v = lerp(0.86, 0.52, dp), kx = x1 - v * (x1 - x0);
    g.fillStyle = 'rgba(255,255,255,.08)'; rr(g, x0, ty - 6, x1 - x0, 12, 6); g.fill();
    const gr = g.createLinearGradient(x1, 0, kx, 0); gr.addColorStop(0, 'rgba(232,234,240,.25)'); gr.addColorStop(1, 'rgba(232,234,240,.85)');
    g.fillStyle = gr; rr(g, kx, ty - 6, x1 - kx, 12, 6); g.fill();
    for (let k = 0; k <= 10; k++) { const xx = x0 + k * (x1 - x0) / 10; g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(xx - 0.5, ty + 18, 1, 10); }
    const press = seg(t, T.s1Drag[0], T.s1Drag[0] + 0.25) * (1 - seg(t, T.s1Drag[1], T.s1Drag[1] + 0.2));
    E.glow(g, kx, ty, 70, '#E8EAF0', 0.12 + 0.12 * press);
    g.fillStyle = '#F2F4F8'; g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 16; g.beginPath(); g.arc(kx, ty, 22 - 3 * press, 0, TAU); g.fill(); g.shadowColor = 'transparent';
    txt(g, 'أبطأ', x1, cy + 72, { px: 28, wt: 500, color: PAL.mute, align: 'right', id: a > 0.95 ? 'sl2' : null });
    txt(g, 'أسرع', x0, cy + 72, { px: 28, wt: 500, color: PAL.mute, align: 'left', id: a > 0.95 ? 'sl3' : null });
    txt(g, 'نقاشات متزايدة لضبط الوتيرة', CX, cy + 128, { px: 32, wt: 500, color: PAL.dim, align: 'center', id: a > 0.95 ? 'sl4' : null });
    g.restore();
    // the living caret: enters, grabs the knob, pulls it back, leaves
    const ca = seg(t, T.s1Drag[0] - 0.6, T.s1Drag[0] - 0.1) * (1 - seg(t, T.s1Drag[1] + 0.4, T.s1Drag[1] + 0.8));
    if (ca > 0) {
      const ap = eo(seg(t, T.s1Drag[0] - 0.6, T.s1Drag[0]));
      const cxp = lerp(980, kx + 6, ap), cyp = lerp(1460, ty + 40, ap) + (1 - seg(t, T.s1Drag[1], T.s1Drag[1] + 0.6)) * 0 + seg(t, T.s1Drag[1] + 0.2, T.s1Drag[1] + 0.8) * 60;
      const sq = 1 - 0.25 * press;
      E.caret(g, cxp, cyp, 64, { color: '#F2F4F8', sy: sq, sx: 1 + 0.3 * press, alpha: ca, glow: 0.5 });
    }
  }
}

// ── Story 2: Muse in Saudi Arabia ──
const CHIPS = [{ k: 'cal', l: 'الحجوزات' }, { k: 'clock', l: 'المواعيد' }, { k: 'bag', l: 'التسوق' }];
function story2(g, t) {
  const s = STORIES[1];
  storyHead(g, t, s, 'مساعدات ذكية');
  let e = enter(t, s.t0 + 0.6);
  txt(g, 'مساعد Meta الذكي', RX, 440 + e.dy, { px: 74, wt: 700, alpha: e.a, id: 's2h1' });
  e = enter(t, s.t0 + 0.75);
  txt(g, 'يصل السعودية', RX, 535 + e.dy, { px: 74, wt: 700, alpha: e.a, id: 's2h2' });
  // the assistant window
  if (t >= T.s2Win) {
    const p = back(seg(t, T.s2Win, T.s2Win + 0.3), 1.3), a = eo(seg(t, T.s2Win, T.s2Win + 0.15));
    const wx = 120, wy = 600, ww = 790, wh = 410, cy = wy + wh / 2;
    g.save(); g.globalAlpha *= a; g.translate(CX, cy + (1 - p) * 40); g.scale(0.9 + 0.1 * p, 0.9 + 0.1 * p); g.translate(-CX, -cy);
    E.panel(g, wx, wy, ww, wh, { r: 26, fill: PAL.surf });
    g.fillStyle = 'rgba(255,255,255,.025)'; rr(g, wx + 1, wy + 1, ww - 2, 70, 26); g.fill(); g.fillStyle = PAL.line; g.fillRect(wx, wy + 70, ww, 1);
    // Muse mark: a lit four-point spark (the protagonist, in the accent)
    const sp = 0.5 + 0.5 * Math.sin((t - T.s2Win) * 2.2);
    E.litShape(g, E.sparklePath(wx + ww - 48, wy + 36, 20 + sp * 2, 0.22), { accent: true, glowR: 22, bbox: [wx + ww - 70, wy + 14, 44, 44] });
    txt(g, 'Muse', wx + ww - 82, wy + 48, { px: 32, wt: 600, fam: 'ui', align: 'right', id: 'muse' });
    // three slots
    for (let i = 0; i < 3; i++) { const sx = wx + ww - 35 - (i + 1) * 230 - i * 20; g.strokeStyle = 'rgba(255,255,255,.07)'; g.setLineDash([6, 8]); rr(g, sx, wy + 100, 230, 270, 20); g.stroke(); g.setLineDash([]); }
    g.restore();
  }
  // chips fly in along curved paths and snap into their slots (one motion, one direction for all three)
  for (let i = 0; i < 3; i++) {
    const tl = T.s2Chips[i], t0 = tl - 0.45; if (t < t0) continue;
    const sx = 120 + 790 - 35 - (i + 1) * 230 - i * 20, sy = 700;
    const to = { x: sx + 115, y: sy + 135, rot: 0, s: 1 }, from = { x: 1250, y: 1650 - i * 60, rot: 0.5, s: 0.6 };
    const p = seg(t, t0, tl + 0.2);
    const q = E.flyPose(from, to, clamp(p / (0.45 / 0.65)) , { over: 1.3 });
    // curved: bend the path upward (same for all chips)
    const bend = Math.sin(Math.PI * clamp(p * 1.4)) * -160;
    const x = q.x, y = q.y + bend * (1 - clamp(p * 1.4));
    const land = seg(t, tl, tl + 0.12) * (1 - seg(t, tl + 0.12, tl + 0.3));
    g.save(); g.translate(x, y); g.rotate(q.rot); g.scale(q.s * (1 + 0.04 * land), q.s * (1 - 0.06 * land));
    E.panel(g, -115, -135, 230, 270, { r: 20, fill: PAL.surf3, shadow: 0.8 });
    if (t >= tl) E.glow(g, 0, 0, 160, PAL.accent, 0.12 * (1 - seg(t, tl, tl + 0.6)));
    icon(g, CHIPS[i].k, 0, -40, 72, PAL.text, 5);
    txt(g, CHIPS[i].l, 0, 85, { px: 38, wt: 600, align: 'center', id: t >= tl ? `chip${i}` : null });
    g.restore();
  }
  e = enter(t, T.s2Body);
  txt(g, 'إطلاق تدريجي لمساعد «Muse»', RX, 1100 + e.dy, { px: 44, wt: 600, alpha: e.a, id: 's2b1' });
  e = enter(t, T.s2Body + 0.15);
  txt(g, 'لتنفيذ الحجوزات والمواعيد والتسوق', RX, 1165 + e.dy, { px: 38, wt: 400, color: PAL.dim, alpha: e.a, id: 's2b2' });
  // gradual roll-out ring
  if (t >= T.s2Ring) {
    const a = eo(seg(t, T.s2Ring, T.s2Ring + 0.25)), p = back(seg(t, T.s2Ring, T.s2Ring + 0.3), 1.3);
    const cy = 1330;
    g.save(); g.globalAlpha *= a; g.translate(0, (1 - p) * 30);
    E.panel(g, 120, cy - 95, 790, 190, { r: 26, fill: PAL.surf2 });
    const rx = 830, f = 0.36 * eo(seg(t, T.s2Ring + 0.2, T.s2Ring + 1.4)) + 0.02 * Math.sin((t - T.s2Ring) * 3) * seg(t, T.s2Ring + 1.4, T.s2Ring + 2);
    g.lineWidth = 12; g.lineCap = 'round'; g.strokeStyle = 'rgba(255,255,255,.08)'; g.beginPath(); g.arc(rx, cy, 50, 0, TAU); g.stroke();
    g.strokeStyle = '#E8EAF0'; g.beginPath(); g.arc(rx, cy, 50, -Math.PI / 2, -Math.PI / 2 - f * TAU, true); g.stroke();
    // segments "still to come" — dotted
    g.lineWidth = 3; g.setLineDash([2, 12]); g.strokeStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.arc(rx, cy, 72, 0, TAU); g.stroke(); g.setLineDash([]);
    txt(g, 'إطلاق تدريجي', 735, cy - 8, { px: 42, wt: 600, id: a > 0.95 ? 'ring1' : null });
    txt(g, 'السوق السعودي · على مراحل', 735, cy + 48, { px: 30, wt: 500, color: PAL.dim, id: a > 0.95 ? 'ring2' : null });
    g.restore();
  }
}

// ── Story 3: QR scams → emergency server patches ──
function story3(g, t) {
  const s = STORIES[2];
  const clear = seg(t, T.clear, T.clear + 0.5);
  storyHead(g, t, s, 'أمن رقمي');
  let e = enter(t, T.s3Head);
  txt(g, 'تحذير أمني عاجل', RX, 440 + e.dy, { px: 76, wt: 700, alpha: e.a, id: 's3h1' });
  e = enter(t, T.s3Head + 0.12);
  txt(g, 'من غوغل', RX, 535 + e.dy, { px: 76, wt: 700, alpha: e.a, id: 's3h2' });
  // the warning sign: red while the problem lasts, then it greys out for good
  if (t >= T.s3Head) {
    const k = back(seg(t, T.s3Head, T.s3Head + 0.3), 1.6), col = clear > 0 ? mix(PAL.red, '#5C6272', clear) : PAL.red;
    g.save(); g.translate(200, 480); g.scale(k, k);
    if (clear < 1) E.glow(g, 0, 0, 120, PAL.red, 0.25 * (1 - clear));
    icon(g, 'warn', 0, 0, 100, col, 7); g.restore();
  }
  e = enter(t, T.s3Head + 1.0);
  txt(g, 'أساليب احتيال جديدة عبر رموز QR', RX, 615 + e.dy, { px: 40, wt: 500, color: PAL.dim, alpha: e.a, id: 's3b0' });
  // QR storm (generated by rule, accelerating), then freeze, stamp, whip out
  const ts = Math.min(t, T.freeze);                         // time stops at the freeze
  const wp = eio(seg(t, T.whip, T.whip + 0.35));             // whip: field leaves to the left, rack enters from the right
  if (t >= T.storm[0] && wp < 1) {
    g.save(); g.translate(-1150 * wp, 0);
    const tile = 176, gap = 28, ox = CX - (4 * tile + 3 * gap) / 2, oy = 680;
    for (let k = 0; k < 12; k++) {
      const tk = T.storm[0] + 3.3 * Math.sqrt(k / 12); if (ts < tk) continue;
      const i = 3 - (k % 4), j = Math.floor(k / 4), x = ox + i * (tile + gap), y = oy + j * (tile + gap);
      const p = back(seg(ts, tk, tk + 0.2), 1.4), tr = (hash(k + Math.floor(ts * 24) * 0.37) - 0.5) * 5 * seg(ts, 28.5, 30);
      const reseed = Math.floor(Math.max(0, ts - tk) * (2 + seg(ts, 28, 30) * 10));     // codes swap faster and faster
      g.save(); g.translate(x + tile / 2 + tr, y + tile / 2 - tr); g.scale(p, p);
      qr(g, -tile / 2 + 8, -tile / 2 + 8, tile - 16, k * 13 + reseed, PAL.text, 0.92);
      g.restore();
    }
    // red scan line
    if (t < T.freeze + 2) {
      const sp = ((ts - T.storm[0]) * (0.9 + seg(ts, 27, 30) * 1.3)) % 1, sy = oy - 20 + sp * (3 * tile + 2 * gap + 40);
      g.fillStyle = rgba(PAL.red, 0.85); g.shadowColor = rgba(PAL.red, 0.9); g.shadowBlur = 24; g.fillRect(ox - 20, sy, 4 * tile + 3 * gap + 40, 3); g.shadowColor = 'transparent';
      const gr = g.createLinearGradient(0, sy - 80, 0, sy); gr.addColorStop(0, rgba(PAL.red, 0)); gr.addColorStop(1, rgba(PAL.red, 0.14));
      g.fillStyle = gr; g.fillRect(ox - 20, sy - 80, 4 * tile + 3 * gap + 40, 80);
    }
    // freeze: the frame dims a touch, a red frame tightens
    if (t >= T.freeze) {
      const f = seg(t, T.freeze, T.freeze + 0.1);
      g.strokeStyle = rgba(PAL.red, 0.6 * f); g.lineWidth = 3; rr(g, ox - 24, oy - 24, 4 * tile + 3 * gap + 48, 3 * tile + 2 * gap + 48, 24); g.stroke();
    }
    // stamp
    if (t >= T.stamp) {
      const p = seg(t, T.stamp, T.stamp + 0.16), sc = lerp(1.9, 1, eo(p)), a = eo(p);
      const cy = oy + (3 * tile + 2 * gap) / 2;
      g.save(); g.translate(CX, cy); g.rotate(-0.12); g.scale(sc, sc); g.globalAlpha *= a;
      g.fillStyle = 'rgba(10,11,15,.88)'; rr(g, -230, -80, 460, 160, 28); g.fill();
      g.strokeStyle = PAL.red; g.lineWidth = 6; rr(g, -230, -80, 460, 160, 28); g.stroke();
      g.lineWidth = 2; rr(g, -216, -66, 432, 132, 20); g.stroke();
      txt(g, 'احتيال', 0, 30, { px: 92, wt: 700, color: PAL.red, align: 'center', id: p >= 1 ? 'stamp' : null, glowC: PAL.red, glowR: 18 });
      g.restore();
      if (p < 1) { g.strokeStyle = rgba(PAL.red, 0.5 * (1 - p)); g.lineWidth = 4; g.beginPath(); g.ellipse(CX, cy, 260 + 200 * p, 110 + 80 * p, -0.12, 0, TAU); g.stroke(); }
    }
    g.restore();
  }
  // the server rack: rows flip from red to the accent, one per beat
  if (wp > 0) {
    g.save(); g.translate(1150 * (1 - wp), 0);
    const oy = 680, rh = 100, gp = 18;
    for (let r = 0; r < 4; r++) {
      const y = oy + r * (rh + gp), tr = T.rows[r];
      E.panel(g, 120, y, 790, rh, { r: 18, fill: PAL.surf2 });
      // LEDs and label on the right
      for (let k = 0; k < 3; k++) { g.fillStyle = k === 0 ? (t >= tr ? PAL.accent : PAL.red) : 'rgba(255,255,255,.18)'; g.beginPath(); g.arc(870 - k * 22, y + rh / 2, 5, 0, TAU); g.fill(); }
      txt(g, `SRV-0${r + 1}`, 790, y + rh / 2 + 11, { px: 30, wt: 600, fam: 'mono', align: 'right', color: PAL.dim, id: `srv${r}` });
      for (let k = 0; k < 9; k++) { g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(470 + k * 16, y + 30, 8, rh - 60); }
      // status pill flips vertically at the patch
      const fp = seg(t, tr - 0.12, tr + 0.12), old = fp < 0.5, sy = Math.abs(Math.cos(fp * Math.PI));
      const pw = 210, px0 = 150, cy = y + rh / 2;
      g.save(); g.translate(px0 + pw / 2, cy); g.scale(1, Math.max(0.02, sy));
      g.fillStyle = old ? rgba(PAL.red, 0.16) : PAL.accent; rr(g, -pw / 2, -27, pw, 54, 27); g.fill();
      if (old) { g.strokeStyle = rgba(PAL.red, 0.7); g.lineWidth = 2; rr(g, -pw / 2, -27, pw, 54, 27); g.stroke(); }
      else { g.shadowColor = rgba(PAL.accent, 0.7); g.shadowBlur = 18 * (1 - seg(t, tr, tr + 0.8)) + 6; rr(g, -pw / 2, -27, pw, 54, 27); g.fill(); g.shadowColor = 'transparent'; }
      txt(g, old ? 'ثغرة' : 'محدّث', 0, 11, { px: 30, wt: 600, align: 'center', color: old ? PAL.red : '#0B0C12', id: fp <= 0 ? `pill${r}a` : fp >= 1 ? `pill${r}b` : null, pass: old });
      g.restore();
    }
    g.restore();
  }
  e = enter(t, T.whip + 0.15);
  txt(g, 'تحديثات طارئة من مايكروسوفت', RX, 1200 + e.dy, { px: 46, wt: 600, alpha: e.a * (wp > 0 ? 1 : 0), id: 's3c1' });
  e = enter(t, T.whip + 0.3);
  txt(g, 'لمعالجة ثغرات الخوادم', RX, 1268 + e.dy, { px: 40, wt: 400, color: PAL.dim, alpha: e.a * (wp > 0 ? 1 : 0), id: 's3c2' });
}

const STORY_DRAW = [story1, story2, story3];
// camera per story (a vocabulary, not a route): push-in / lateral track / tremble-Dutch then locked
function storyCam(t, i) {
  if (i === 0) { const z = 1 + 0.035 * ss(seg(t, T.s1Name, T.s2 - 0.4)); return { z, x: 0, rot: 0 }; }
  if (i === 1) { return { z: 1, x: lerp(18, -18, ss(seg(t, T.s2, T.s3))), rot: 0 }; }
  const dis = seg(t, T.storm[0], T.storm[0] + 1) * (1 - seg(t, T.freeze - 0.02, T.freeze));
  return { z: 1, x: 0, rot: dis * (0.012 + 0.006 * Math.sin(t * 9)) };
}

// ── Outro: put-away → one accent button ──
function outro(g, t) {
  const pa = seg(t, T.btn, T.btn + 0.3);
  // the follow button
  if (t >= T.btn) {
    const p = back(pa, 1.4), press = seg(t, T.press, T.press + 0.08) * (1 - seg(t, T.press + 0.08, T.press + 0.3));
    const done = t >= T.press + 0.1;
    const bw = 400, bh = 132, cx = CX, cy = 860;
    g.save(); g.translate(cx, cy); g.scale(p * (1 + 0.05 * press), p * (1 - 0.1 * press));
    E.glow(g, 0, 0, 340, PAL.accent, 0.22 + 0.25 * seg(t, T.press, T.press + 0.1) * (1 - seg(t, T.press + 0.1, T.press + 1.2)));
    const path = new Path2D(); path.roundRect(-bw / 2, -bh / 2, bw, bh, bh / 2);
    E.litShape(g, path, { accent: true, glowR: 36, bbox: [-bw / 2, -bh / 2, bw, bh], sweep: seg(t, T.btn + 0.3, T.btn + 1.3) });
    txt(g, done ? 'تمت المتابعة' : 'تابِع', done ? 0 : 0, 20, { px: done ? 50 : 60, wt: 700, color: '#0B0C12', align: 'center', id: pa >= 1 ? (done ? 'btn2' : 'btn1') : null });
    g.restore();
    if (t >= T.press) { const r = seg(t, T.press, T.press + 0.6); g.strokeStyle = rgba(PAL.accent, 0.6 * (1 - r)); g.lineWidth = 3; g.beginPath(); g.roundRect(cx - bw / 2 - 60 * r, cy - bh / 2 - 60 * r, bw + 120 * r, bh + 120 * r, bh / 2 + 60 * r); g.stroke(); }
  }
  // closing line, revealed by light
  if (t >= T.btn - 0.1) {
    const [c, b] = E.buf('cta', 880, 200); b.clearRect(0, 0, b.canvas.width, b.canvas.height); b.shadowColor = 'transparent'; b.shadowBlur = 0;
    b.font = E.font(58, 600, 'ar'); b.direction = 'rtl'; b.textAlign = 'center'; b.fillStyle = PAL.text;
    b.fillText('تابع الحساب ليصلك', 440, 80); b.fillStyle = PAL.dim; b.fillText('جديد التقنية يومياً', 440, 168);
    const p = seg(t, T.btn - 0.1, T.btn + 0.4);
    E.lightReveal(g, c, CX - 440, 1010, 880, 200, p, { base: 0, soft: 160, glint: 0.18, angle: 0.5 });
    if (p >= 1 && REG) { REG.push({ id: 'cta1', text: 'تابع الحساب ليصلك', x0: CX - 300, y0: 1030, x1: CX + 300, y1: 1110 }); REG.push({ id: 'cta2', text: 'جديد التقنية يومياً', x0: CX - 280, y0: 1120, x1: CX + 280, y1: 1200 }); }
  }
  // the caret arrives and presses
  if (t >= T.press - 1.0) {
    const ap = eio(seg(t, T.press - 1.0, T.press - 0.1));
    const x = lerp(960, CX + 178, ap), y = lerp(1500, 880, ap);
    const sq = seg(t, T.press - 0.1, T.press) * (1 - seg(t, T.press + 0.05, T.press + 0.25));
    const blink = t > T.press + 0.6 ? (Math.floor((t - T.press) * 2) % 2 ? 0.25 : 1) : 1;
    E.caret(g, x, y + 20 * sq, 70, { color: '#F2F4F8', sy: 1 - 0.3 * sq, sx: 1 + 0.4 * sq, on: blink, glow: 0.6 });
  }
}

// ── Frame ──
export function renderFilm(g, t, o = {}) {
  REG = o.reg || null;
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  E.bg(g, { lift: 1, cool: 1 });
  E.grid(g, { ox: CX, oy: 0, alpha: 1 });
  const active = STORIES.find(s => t >= s.t0 && t < s.t1);
  const r = active ? storyRect(t, active) : null;
  const showRundown = !active || r.p < 0.999;
  if (showRundown) {
    const intro = t < T.s1;
    const passAll = !intro;
    const out = t >= T.out;
    header(g, t, { pass: passAll, away: out ? seg(t, T.away[2], T.away[2] + 0.35) : 0 });
    for (let i = 0; i < 3; i++) {
      const td = T.tiles[i];
      if (t < td) continue;
      const p = back(seg(t, td, td + 0.25), 1.3), dy = (1 - p) * -90;
      const tr = TILE(i);
      if (active && active.i === i) continue;                     // this one is the open card
      const tickT = STORIES[i].t1 - 0.05, ticked = t >= tickT ? seg(t, tickT, tickT + 0.35) : 0;
      const sq = out ? seg(t, T.away[i], T.away[i] + 0.25) : 0;
      if (sq >= 1) continue;
      const pop = out ? 1 + 0.08 * Math.sin(Math.PI * seg(t, T.ticks[i], T.ticks[i] + 0.2)) : 1;
      g.save(); g.translate(0, dy); g.globalAlpha *= eo(seg(t, td, td + 0.12));
      if (pop !== 1) { g.translate(tr.x + 72, tr.y + tr.h / 2); g.scale(pop, pop); g.translate(-tr.x - 72, -tr.y - tr.h / 2); }
      tile(g, t, i, tr, { ticked, pass: passAll, hide: p < 1, squash: sq > 0 ? sq : null });
      g.restore();
    }
  }
  if (active) {
    // the open card: a real surface that grows out of its tile
    E.panel(g, r.x, r.y, r.w, r.h, { r: lerp(22, 44, r.p), fill: PAL.surf });
    if (r.p > 0.55) {
      const a = seg(r.p, 0.55, 0.95);
      const cam = storyCam(t, active.i);
      g.save(); rr(g, r.x, r.y, r.w, r.h, 44); g.clip(); g.globalAlpha = a;
      g.translate(CX + cam.x, 960); g.rotate(cam.rot); g.scale(cam.z, cam.z); g.translate(-CX, -960);
      E.grid(g, { ox: CX, oy: 0, alpha: 0.6, rect: [FULL.x - 40, FULL.y - 40, FULL.w + 80, FULL.h + 80] });
      E.glow(g, CX, 640, 600, active.i === 2 && t < T.clear ? PAL.red : PAL.accent, active.i === 2 && t < T.clear ? 0.05 : 0.06);
      STORY_DRAW[active.i](g, t);
      g.restore();
    }
  }
  if (t >= T.out) outro(g, t);
  // breath before the outro: the frame dims a touch
  if (t >= T.breath && t < T.out) { g.fillStyle = `rgba(4,5,7,${0.25 * Math.sin(Math.PI * seg(t, T.breath, T.out))})`; g.fillRect(0, 0, W, H); }
  E.vignette(g, 0.5);
  REG = null;
}

export function texts(g, t) { const reg = []; renderFilm(g, t, { reg }); return reg; }

// ── Sound / cue events (mix.py reads these through events.json) ──
export function buildEvents() {
  const ev = [];
  const add = (t, type, x = {}) => ev.push({ t: +t.toFixed(4), type, ...x });
  for (let k = 0; k < 7; k++) add(0.05 + k * 0.1, 'glyph');
  add(T.lock1, 'lock'); add(T.lock2, 'lock', { hi: 1 });
  add(T.pull, 'pull'); add(T.title, 'sweep', { d: 1.0 }); add(T.sub, 'wipe');
  T.tiles.forEach((tt, i) => add(tt, 'tile', { i }));
  STORIES.forEach(s => { add(s.t0, 'expand', { i: s.i }); if (s.i > 0) add(s.t0 - 0.4, 'collapse'); add(s.t1 - 0.05, 'tick', { i: s.i }); });
  add(T.out - 0.4, 'collapse');
  add(T.s1Name, 'sweep', { d: 1.2 }); add(T.s1Head, 'line'); add(T.s1Body, 'line'); add(T.s1Slider, 'card');
  add(T.s1Drag[0] - 0.6, 'caret_in'); add(T.s1Drag[0], 'grab'); add(T.s1Drag[0] + 0.25, 'drag', { d: T.s1Drag[1] - T.s1Drag[0] - 0.25 }); add(T.s1Drag[1], 'release');
  add(T.s2 + 0.6, 'line'); add(T.s2Win, 'window');
  T.s2Chips.forEach((tt, i) => { add(tt - 0.45, 'fly', { i }); add(tt, 'chip', { i }); });
  add(T.s2Body, 'line'); add(T.s2Ring, 'card'); add(T.s2Ring + 0.2, 'ring', { d: 1.2 });
  add(T.s3Head, 'warn'); add(T.s3Head + 1.0, 'line');
  for (let k = 0; k < 12; k++) add(T.storm[0] + 3.3 * Math.sqrt(k / 12), 'qr', { k });
  add(T.freeze, 'freeze'); add(T.stamp, 'stamp'); add(T.whip, 'whip');
  T.rows.forEach((tt, r) => add(tt, 'patch', { r }));
  add(T.clear, 'clear'); add(T.breath, 'breath');
  T.ticks.forEach((tt, i) => add(tt, 'retick', { i }));
  T.away.forEach((tt, i) => add(tt, 'away', { i })); add(T.away[2], 'away', { i: 3 });
  add(T.btn, 'button'); add(T.press - 1.0, 'caret_in'); add(T.press, 'press');
  return ev.sort((a, b) => a.t - b.t);
}
