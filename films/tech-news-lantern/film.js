// film.js — «أبرز الأخبار التقنية | 12 ديسمبر 2026» as a paper-cut lightbox, vertical 1080×1920, Arabic.
import * as P from './paper.js';
import { T, DUR, SHOTS } from './timeline.js';
const { W, H, clamp, lerp, seg, ss, eo, ei, eio, back, mulberry, hash, TAU, sheet, put, shade, strip, putStrip, glowRect, glowPath, halo, flicker, star8, ridge, arch, rgba, mixc, WARM, SEAL } = P;
export { DUR };
const PX = 140, SW = W + 2 * PX;                 // sheets are wider than the frame for parallax
const CX = 515;                                  // optical centre of the TikTok safe zone (x 100–930)

// ── readcheck registry ──
let REG = null, READABLE = true;
function reg(id, text, box, g, pass = false) {
  if (!REG || !READABLE || !box) return;
  const m = g.getTransform(), Q = (a, b) => [m.a * a + m.c * b + m.e, m.b * a + m.d * b + m.f];
  const c = [Q(box[0], box[1]), Q(box[2], box[1]), Q(box[0], box[3]), Q(box[2], box[3])], xs = c.map(p => p[0]), ys = c.map(p => p[1]);
  REG.push({ id, text, x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys), ...(pass ? { pass: true } : {}) });
}
// a strip that grows in at t0 (0.45 s) and reports itself once whole and lit
function text(g, t, id, lines, x, y, t0, L, o = {}) {
  const { align = 'center', t1 = 1e9, pass = false, pad } = o;
  if (t < t0) return;
  const st = strip(id, lines, pad ? { pad } : {});
  const p = seg(t, t0, t0 + 0.45) * (1 - seg(t, t1, t1 + 0.35));
  const box = putStrip(g, st, x, y, p, L, { align });
  if (p >= 1 && L > 0.85) reg(id, lines.map(l => l.s).join(' / '), box, g, pass);
}
const K = (s, px = 84, wt = 700) => ({ s, px, fam: 'kufi', wt });
const N = (s, px = 44, wt = 400) => ({ s, px, fam: 'naskh', wt });

// ── camera: parallax by depth (0 = the lamp's front … 1 = the sky) ──
function layerT(g, cam, d, t) {
  const k = 1 - 0.82 * d, z = 1 + (cam.z - 1) * (1 - 0.6 * d);
  const dx = 1.4 * Math.sin(t * 0.71) * k, dy = 1.1 * Math.sin(t * 0.53 + 1) * k;          // hand-held micro drift
  g.setTransform(1, 0, 0, 1, 0, 0); g.translate(W / 2, H / 2); g.scale(z, z); g.translate(-W / 2 - cam.x * k + dx, -H / 2 - cam.y * k + dy);
}
// lamp level: off during the lamp-off and the breath
const lamp = t => (t >= T.off[0] && t < T.off[1]) || (t >= T.breath[0] && t < T.breath[1]) ? 0 : 1;

// ── a city skyline, generated once by rule; windows returned for the light cues ──
function cityPlan(seed, w, base, hMin, hMax, kind = 'modern') {
  const R = mulberry(seed), B = []; let x = -20;
  while (x < w + 20) {
    const bw = 60 + R() * 90, bh = hMin + R() * (hMax - hMin), type = kind === 'najdi' ? (R() < 0.35 ? 'tower' : 'najdi') : (R() < 0.18 ? 'dome' : R() < 0.3 ? 'slim' : 'tower');
    const b = { x, w: type === 'slim' ? 34 : bw, h: type === 'slim' ? bh * 1.35 : type === 'najdi' ? bh * 0.45 : bh, type, win: [] };
    const cols = Math.max(1, Math.floor((b.w - 16) / 18)), rows = Math.floor((b.h - 30) / 26);
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) if (R() < 0.5) b.win.push({ x: x + 10 + i * 18, y: base - b.h + 22 + j * 26, k: R() });
    B.push(b); x += b.w + 6 + R() * 18;
  }
  return B;
}
function drawCity(g, B, base) {
  for (const b of B) {
    const top = base - b.h;
    g.fillRect(b.x, top, b.w, b.h + 400);
    if (b.type === 'dome') { g.beginPath(); g.arc(b.x + b.w / 2, top, b.w * 0.42, Math.PI, 0); g.fill(); g.fillRect(b.x + b.w / 2 - 2, top - b.w * 0.42 - 26, 4, 26); }
    else if (b.type === 'slim') { g.fillRect(b.x - 8, top + 40, b.w + 16, 10); g.beginPath(); g.moveTo(b.x, top); g.lineTo(b.x + b.w / 2, top - 40); g.lineTo(b.x + b.w, top); g.fill(); }
    else if (b.type === 'najdi') { for (let i = 0; i < b.w / 14; i++) { g.beginPath(); g.moveTo(b.x + i * 14, top); g.lineTo(b.x + i * 14 + 7, top - 12); g.lineTo(b.x + i * 14 + 14, top); g.fill(); } }
    else { if (b.h > 260) { g.fillRect(b.x + b.w * 0.2, top - 24, b.w * 0.6, 26); g.fillRect(b.x + b.w / 2 - 2, top - 70, 4, 50); } }
  }
}
function windows(g, B, on, col = WARM, f = 1) {   // on(k) → 0..1 per window
  for (const b of B) for (const w of b.win) { const a = on(w.k) * f; if (a > 0.01) glowRect(g, w.x, w.y, 7, 11, a * (0.75 + 0.25 * w.k), col, 1); }
}

// ── curtain between chapters: two halves of the lamp's front paper meet exactly at the centre ──
function curtain(g, t) {
  let p = 0;
  for (const tc of [T.cur1, T.cur2, T.cur3]) if (t > tc - 0.4 && t < tc + 0.45) p = t < tc ? eio(seg(t, tc - 0.4, tc)) : 1 - eio(seg(t, tc, tc + 0.45));
  if (p <= 0) return false;
  const half = sheet('curtain', W / 2 + 70, H, (c, cut) => {
    c.fillRect(0, 0, W / 2 + 70, H);
    cut(k => { for (let j = 0; j < 22; j++) { k.beginPath(); k.arc(W / 2 + 70, j * 90 + 45, 38, 0, TAU); k.fill(); } for (let j = 0; j < 9; j++) k.fill(star8(170 + (j % 2) * 160, 220 + j * 190, 30, Math.PI / 8)); });
  }, { color: '#1a110b', trans: 0.08, light: [W / 2, H / 2, 900] });
  g.setTransform(1, 0, 0, 1, 0, 0);
  const xl = -W / 2 - 70 + (W / 2) * p + 70 * p, xr = W - (W / 2) * p - 70 * p + 0;   // inner straight edges meet at W/2 when p = 1
  // left half (its straight edge on the right is cut at W/2+70 by scallops; overlap the halves so no slit shows)
  shade(g, half, xl, 0, 1.2, p); put(g, half, xl, 0, 1);
  g.save(); g.translate(xr + W / 2 + 70, 0); g.scale(-1, 1); shade(g, half, 0, 0, 1.2, p); put(g, half, 0, 0, 1); g.restore();
  return p > 0.98;
}

// ══════════════════════ INTRO / OUTRO: the night city ══════════════════════
const CITY_MID = cityPlan(11, SW, 1300, 150, 330), CITY_NEAR = cityPlan(23, SW, 1420, 70, 170);
const LAN = [{ x: 255, tag: 'ذكاء اصطناعي' }, { x: 515, tag: 'مساعدات ذكية' }, { x: 775, tag: 'أمن رقمي' }];
function lanternSheet() {
  return sheet('lantern', 120, 190, (g, cut) => {
    g.fillRect(44, 0, 32, 14); g.beginPath(); g.moveTo(26, 14); g.lineTo(94, 14); g.lineTo(108, 34); g.lineTo(12, 34); g.fill();
    g.beginPath(); g.moveTo(14, 34); g.bezierCurveTo(-6, 80, -6, 120, 14, 160); g.lineTo(106, 160); g.bezierCurveTo(126, 120, 126, 80, 106, 34); g.fill();
    g.beginPath(); g.moveTo(12, 160); g.lineTo(108, 160); g.lineTo(90, 178); g.lineTo(30, 178); g.fill(); g.fillRect(56, 178, 8, 12);
    cut(c => { c.fill(star8(60, 97, 30, Math.PI / 8)); for (const x of [22, 98]) { c.beginPath(); c.roundRect(x - 4, 56, 8, 82, 4); c.fill(); } });
  }, { color: '#2a1a12', trans: 0.1, light: [60, 97, 120] });
}
function city(g, t, o) {
  const { cam, Ls, win, lanternY, ticks = 0, mode } = o;
  const G = lamp(t);
  // sky + moon
  const sky = sheet('i-sky', SW, H, c => c.fillRect(0, 0, SW, H), { color: '#141a3a', trans: 0.9, light: [760 + PX, 380, 1100] });
  layerT(g, cam, 1, t); put(g, sky, -PX, 0, Ls[0] * G);
  // stars as pinholes
  const R = mulberry(5);
  for (let i = 0; i < 46; i++) { const x = R() * SW - PX, y = 230 + R() * 820, a = Ls[0] * G * (0.4 + 0.6 * R()) * (0.8 + 0.2 * Math.sin(t * 2 + i)); glowRect(g, x, y, 2.5, 2.5, a * 0.8, '#fff1cf', 1); }
  // the moon: a pinhole that widens into a crescent
  const mr = lerp(2, 92, eio(seg(t, T.moon[0], T.moon[1]))), mx = 760, my = 380;
  if (t >= T.hole) {
    const [disc, bite] = P.crescent(mx, my, mr), cr = new Path2D(); cr.addPath(disc);
    g.save(); const [MC, mc] = P.canvas(240, 240); mc.translate(120 - mx, 120 - my); mc.fillStyle = '#fff'; mc.fill(disc); mc.globalCompositeOperation = 'destination-out'; if (mr > 20) mc.fill(bite);
    halo(g, mx, my, mr * 3.2 + 30, 0.9 * G * flicker(t), WARM);
    g.shadowColor = rgba(WARM, 0.95); g.shadowBlur = 40; g.globalAlpha = G * clamp(seg(t, T.hole, T.hole + 0.15)); g.drawImage(MC, mx - 120, my - 120); g.restore();
  }
  // far ridge, mid city, near city, ground
  const far = sheet('i-far', SW, H, c => ridge(c, SW, 1180, 120, 3, 60, 0.6), { color: '#5d6fa8', trans: 0.75, light: [760 + PX, 900, 900] });
  const mid = sheet('i-mid', SW, H, c => drawCity(c, CITY_MID, 1300), { color: '#34457a', trans: 0.45, light: [760 + PX, 1000, 900] });
  const near = sheet('i-near', SW, H, c => drawCity(c, CITY_NEAR, 1420), { color: '#1a2348', trans: 0.2, light: [CX + PX, 1300, 800] });
  const gnd = sheet('i-gnd', SW, H, c => ridge(c, SW, 1500, 30, 9, 50, 0.3), { color: '#0e1126', trans: 0.06 });
  layerT(g, cam, 0.8, t); shade(g, far, -PX, 0, 1, Ls[1]); put(g, far, -PX, 0, Ls[1] * G);
  layerT(g, cam, 0.55, t); shade(g, mid, -PX, 0, 1, 1); put(g, mid, -PX, 0, Ls[2] * G);
  g.translate(-PX, 0); windows(g, CITY_MID, k => win(k) * G, WARM, flicker(t)); g.translate(PX, 0);
  layerT(g, cam, 0.35, t); shade(g, near, -PX, 0, 1, 1); put(g, near, -PX, 0, Ls[3] * G);
  g.translate(-PX, 0); windows(g, CITY_NEAR, k => win(k * 0.8 + 0.2) * G, WARM, flicker(t + 1)); g.translate(PX, 0);
  layerT(g, cam, 0.2, t); shade(g, gnd, -PX, 0, 1, 1); put(g, gnd, -PX, 0, Ls[3] * G);
  // lanterns on threads: the rundown
  const ls = lanternSheet();
  layerT(g, cam, 0.12, t);
  LAN.forEach((L, i) => {
    const y = lanternY(i); if (y == null) return;
    const lit = G * clamp(seg(t, T.lanterns[i] + 0.2, T.lanterns[i] + 0.5));
    g.strokeStyle = 'rgba(20,14,10,.95)'; g.lineWidth = 2; g.beginPath(); g.moveTo(L.x, 0); g.lineTo(L.x, y - 95); g.stroke();
    halo(g, L.x, y, 170, 0.5 * lit * flicker(t + i), WARM);
    g.save(); g.globalAlpha = lit; g.fillStyle = P.mixc(WARM, '#ffffff', 0.3); g.beginPath(); g.ellipse(L.x, y + 2, 50, 60, 0, 0, TAU); g.fill(); g.restore();
    shade(g, ls, L.x - 60, y - 97, 0.7, 1); put(g, ls, L.x - 60, y - 97, G);
    const tk = typeof ticks === 'function' ? ticks(i) : 0;
    if (tk > 0) { const ck = new Path2D(); ck.moveTo(L.x - 22, y + 2); ck.lineTo(L.x - 6, y + 20); ck.lineTo(L.x + 24, y - 18); g.save(); g.lineWidth = 9; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = rgba('#fff6dc', tk * G); g.shadowColor = rgba(WARM, 1); g.shadowBlur = 20; g.stroke(ck); g.restore(); }
    text(g, t, 'lan' + i, [K(L.tag, 29, 600)], L.x, y + 150, T.lanterns[i] + 0.25, G, { pad: 16, pass: mode === 'outro', t1: mode === 'intro' ? T.cur1 - 0.4 : 1e9 });
  });
}

function intro(g, t) {
  const L = i => clamp(seg(t, T.layersOn[i], T.layersOn[i] + 0.5));
  const cam = { x: 0, y: lerp(30, 0, ss(seg(t, 0, 6.6))), z: lerp(1.0, 1.045, ss(seg(t, 1.3, 7.0))) };
  city(g, t, {
    cam, mode: 'intro', Ls: [L(0), L(1), L(2), L(3)],
    win: k => clamp(seg(t, T.winOn[0] + k * (T.winOn[1] - T.winOn[0]), T.winOn[0] + k * (T.winOn[1] - T.winOn[0]) + 0.1)),
    lanternY: i => t < T.lanterns[i] ? null : lerp(-200, 1000, back(seg(t, T.lanterns[i], T.lanterns[i] + 0.5), 1.15)),
  });
  layerT(g, cam, 0.08, t);
  const G = lamp(t);
  text(g, t, 'title', [K('أبرز الأخبار'), K('التقنية')], CX, 600, T.title, G, { t1: T.cur1 - 0.4 });
  text(g, t, 'date', [N('ملخص سريع  |  12 ديسمبر 2026', 40, 700)], CX, 765, T.date, G, { t1: T.cur1 - 0.4 });
}

function outro(g, t) {
  const on = seg(t, T.out, T.out + 0.4);
  city(g, t, {
    cam: { x: 0, y: 0, z: 1.045 }, mode: 'outro', Ls: [on, on, on, on], win: k => on * (k < 0.85 ? 1 : 0),
    lanternY: () => 1000, ticks: i => clamp(seg(t, T.ticks[i], T.ticks[i] + 0.2)),
  });
  layerT(g, { x: 0, y: 0, z: 1.045 }, 0.08, t);
  // the title strip retracts to its right edge, the closing lines grow in its place
  text(g, t, 'title', [K('أبرز الأخبار'), K('التقنية')], CX, 600, T.out - 1, on, { t1: T.swap, pass: true });
  text(g, t, 'date', [N('ملخص سريع  |  12 ديسمبر 2026', 40, 700)], CX, 765, T.out - 1, on, { pass: true });
  text(g, t, 'cta', [K('تابع الحساب ليصلك', 66), K('جديد التقنية يومياً', 66)], CX, 590, T.cta, 1);
  // the red seal stamps on the word
  if (t >= T.stamp - 0.2) {
    const p = seg(t, T.stamp - 0.2, T.stamp), st = strip('seal2', [K('تابِع', 64)], { color: SEAL, pad: 34 });
    const yy = lerp(-200, 862, ei(p)), bounce = t > T.stamp ? Math.exp(-(t - T.stamp) * 18) * Math.sin((t - T.stamp) * 60) * 6 : 0;
    g.save(); g.translate(CX, yy + bounce); g.rotate(-0.07);
    const box = putStrip(g, st, 0, 0, 1, 1, { glow: 1.3 }); g.restore();
    if (p >= 1) { g.save(); g.translate(CX, 862); g.rotate(-0.07); reg('seal2', 'تابِع', box, g); g.restore(); }
    if (t > T.stamp) halo(g, CX, 862, 420, 0.5 * Math.exp(-(t - T.stamp) * 3), SEAL);
  }
}

// ══════════════════════ STORY 1: a star rises, a metronome slows ══════════════════════
function metroAngle(t) {   // frequency falls from 1.6 Hz to 0.5 Hz across the slow-down; phase integrated exactly
  const f0 = 1.6, f1 = 0.5, [a, b] = T.slow, t0 = T.metro;
  let ph;
  if (t < a) ph = f0 * (t - t0);
  else if (t < b) { const u = t - a, k = (f1 - f0) / (b - a); ph = f0 * (a - t0) + f0 * u + 0.5 * k * u * u; }
  else ph = f0 * (a - t0) + (f0 + f1) / 2 * (b - a) + f1 * (t - b);
  const amp = lerp(0.42, 0.28, seg(t, a, b));
  return amp * Math.sin(TAU * ph);
}
function story1(g, t) {
  const G = lamp(t);
  const rack = ss(seg(t, T.metro + 0.3, T.metro + 1.1));               // focus moves from the hills to the metronome
  const cam = { x: 0, y: lerp(-60, 0, eio(seg(t, T.cur1, T.star[1] + 0.4))), z: lerp(1.0, 1.05, ss(seg(t, T.cur1, T.cur2))) };   // tilt up with the star, slow dolly in
  const sky = sheet('a-sky', SW, H, c => c.fillRect(0, 0, SW, H), { color: '#16112f', trans: 0.9, light: [CX + PX, 640, 1000] });
  layerT(g, cam, 1, t); put(g, sky, -PX, 0, G);
  // the star (Astra): rises from behind the hills and bursts
  const sy = lerp(1000, 560, eo(seg(t, T.star[0], T.star[1]))), sp = star8(CX, sy, 140, Math.PI / 8);
  const burst = t > T.star[1] ? Math.exp(-(t - T.star[1]) * 1.6) : 0;
  halo(g, CX, sy, 520 + 300 * burst, G * (0.65 + 0.9 * burst) * flicker(t), WARM);
  glowPath(g, sp, G, WARM, 50);
  const inner = star8(CX, sy, 62, 0); g.save(); g.globalAlpha = 0.25 * G; g.fillStyle = '#7a4a10'; g.fill(inner); g.restore();
  const far = sheet('a-far', SW, H, c => ridge(c, SW, 840, 120, 41, 70, 0.7), { color: '#7d74c0', trans: 0.8, light: [CX + PX, 700, 700], blur: 4 });
  const mid = sheet('a-mid', SW, H, c => ridge(c, SW, 950, 90, 42, 60, 0.6), { color: '#4b4590', trans: 0.5, light: [CX + PX, 800, 700], blur: 5 });
  const near = sheet('a-near', SW, H, c => ridge(c, SW, 1090, 70, 43, 55, 0.5), { color: '#241f52', trans: 0.2, light: [CX + PX, 900, 700], blur: 6 });
  const gnd = sheet('a-gnd', SW, H, c => ridge(c, SW, 1440, 30, 44, 60, 0.3), { color: '#0d0b20', trans: 0.05 });
  layerT(g, cam, 0.8, t); shade(g, far, -PX, 0); put(g, far, -PX, 0, G, { soft: rack * 0.9 });
  layerT(g, cam, 0.6, t); shade(g, mid, -PX, 0); put(g, mid, -PX, 0, G, { soft: rack * 0.9 });
  layerT(g, cam, 0.4, t); shade(g, near, -PX, 0); put(g, near, -PX, 0, G, { soft: rack });
  layerT(g, cam, 0.2, t); shade(g, gnd, -PX, 0); put(g, gnd, -PX, 0, G);
  // the metronome rises from below on its stick
  if (t >= T.metro) {
    const up = back(seg(t, T.metro, T.metro + 0.55), 1.2), oy = lerp(520, 0, up);
    const body = sheet('metro', 240, 340, (c, cut) => { c.beginPath(); c.moveTo(70, 0); c.lineTo(170, 0); c.lineTo(240, 340); c.lineTo(0, 340); c.closePath(); c.fill(); cut(k => { k.beginPath(); k.moveTo(100, 40); k.lineTo(140, 40); k.lineTo(150, 250); k.lineTo(90, 250); k.closePath(); k.fill(); k.fill(star8(120, 295, 18, Math.PI / 8)); }); }, { color: '#2a1d14', trans: 0.08, light: [120, 150, 200] });
    const arm = sheet('arm', 60, 300, c => { c.fillRect(26, 0, 8, 300); c.fillRect(8, 70, 44, 34); c.beginPath(); c.arc(30, 300, 12, 0, TAU); c.fill(); }, { color: '#120c08', trans: 0.04 });
    layerT(g, cam, 0.1, t); g.translate(0, oy);
    const bx = 150, by = 1120;
    g.save(); g.globalAlpha = G; g.fillStyle = P.mixc(WARM, '#ffffff', 0.2); g.beginPath(); g.moveTo(bx + 100, by + 40); g.lineTo(bx + 140, by + 40); g.lineTo(bx + 150, by + 250); g.lineTo(bx + 90, by + 250); g.closePath(); g.fill(); g.restore();
    halo(g, bx + 120, by + 150, 220, 0.4 * G, WARM);
    shade(g, body, bx, by, 0.6); put(g, body, bx, by, G);
    const th = metroAngle(t);
    g.save(); g.translate(bx + 120, by + 285); g.rotate(th); shade(g, arm, -30, -300, 0.4); put(g, arm, -30, -300, G); g.restore();
  }
  // paper text
  layerT(g, cam, 0.06, t);
  text(g, t, 's1tag', [N('01  ·  ذكاء اصطناعي', 34, 700)], 920, 300, T.cur1 + 0.5, G, { align: 'right' });
  text(g, t, 's1h', [K('إطلاق نموذج', 80), K('GPT-6.3 Astra', 80)], CX, 880, T.s1Head, G);
  text(g, t, 's1b', [N('كشفت OpenAI رسمياً عن النموذج الجديد', 42, 700)], CX, 1050, T.s1Body, G);
  text(g, t, 's1d', [K('نقاشات متزايدة', 46, 600), N('حول ضبط وتيرة تطوير النماذج', 34, 700)], 925, 1270, T.metro + 0.2, G, { align: 'right' });
}

// ══════════════════════ STORY 2: desert dusk, three arched windows ══════════════════════
const DES_CITY = cityPlan(77, SW, 990, 80, 230, 'najdi');
const ARCH = i => ({ x: 690 - i * 290, y: 1110, w: 250, h: 330 });         // right to left: the reading order
const ICON = ['cal', 'clock', 'bag'], ALAB = ['الحجوزات', 'المواعيد', 'التسوق'];
function icon(c, kind, cx, cy, s) {     // a dark paper silhouette
  c.lineWidth = s * 0.11; c.lineCap = 'round'; c.lineJoin = 'round'; const u = s / 2; c.beginPath();
  if (kind === 'cal') { c.roundRect(cx - u, cy - u * 0.75, s, u * 1.75, 8); c.fill(); c.globalCompositeOperation = 'destination-out'; for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) { c.beginPath(); c.roundRect(cx - u * 0.72 + i * u * 0.52, cy - u * 0.05 + j * u * 0.45, u * 0.36, u * 0.3, 3); c.fill(); } c.globalCompositeOperation = 'source-over'; c.fillRect(cx - u * 0.5, cy - u * 1.05, s * 0.1, u * 0.5); c.fillRect(cx + u * 0.4, cy - u * 1.05, s * 0.1, u * 0.5); }
  else if (kind === 'clock') { c.arc(cx, cy, u, 0, TAU); c.fill(); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.arc(cx, cy, u * 0.78, 0, TAU); c.fill(); c.globalCompositeOperation = 'source-over'; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx, cy - u * 0.55); c.moveTo(cx, cy); c.lineTo(cx + u * 0.4, cy + u * 0.15); c.stroke(); }
  else { c.roundRect(cx - u * 0.85, cy - u * 0.35, u * 1.7, u * 1.3, 8); c.fill(); c.beginPath(); c.arc(cx, cy - u * 0.35, u * 0.42, Math.PI, 0); c.stroke(); }
}
function story2(g, t) {
  const G = lamp(t);
  const cam = { x: lerp(70, -70, ss(seg(t, T.cur2, T.cur3))), y: 0, z: 1.02 };   // lateral travel with depth parallax
  const sky = sheet('d-sky', SW, H, c => c.fillRect(0, 0, SW, H), { color: '#d9a066', trans: 0.95, light: [300 + PX, 800, 1000] });
  layerT(g, cam, 1, t); put(g, sky, -PX, 0, G);
  halo(g, 300, 800, 700, 0.8 * G, '#ffcf80'); glowPath(g, (() => { const p = new Path2D(); p.arc(300, 800, 105, 0, TAU); return p; })(), G, '#ffd890', 60);
  const far = sheet('d-far', SW, H, c => ridge(c, SW, 880, 55, 51, 150, 0.8), { color: '#c9875a', trans: 0.85, light: [300 + PX, 820, 900] });
  const mid = sheet('d-mid', SW, H, c => drawCity(c, DES_CITY, 990), { color: '#7a3a22', trans: 0.5, light: [300 + PX, 900, 900] });
  const near = sheet('d-near', SW, H, c => ridge(c, SW, 1070, 45, 53, 170, 0.7), { color: '#3c1b10', trans: 0.2, light: [300 + PX, 950, 800] });
  layerT(g, cam, 0.8, t); shade(g, far, -PX, 0); put(g, far, -PX, 0, G);
  layerT(g, cam, 0.6, t); shade(g, mid, -PX, 0); put(g, mid, -PX, 0, G);
  // the roll-out: the city's windows light one by one (gradual)
  g.translate(-PX, 0); windows(g, DES_CITY, k => clamp(seg(t, T.city[0] + k * 4.0, T.city[0] + k * 4.0 + 0.15)) * G, '#ffe0a0', flicker(t)); g.translate(PX, 0);
  layerT(g, cam, 0.4, t); shade(g, near, -PX, 0); put(g, near, -PX, 0, G);
  // the arched wall in front: three windows light with their icons, right to left
  const wall = sheet('d-wall', W + 120, 520, (c, cut) => { c.fillRect(0, 0, W + 120, 520); cut(k => { for (let i = 0; i < 3; i++) { const a = ARCH(i); k.beginPath(); arch(k, a.x + 60, a.y - 1050, a.w, a.h); k.fill(); } }); }, { color: '#22110a', trans: 0.06, light: [W / 2, 0, 600] });
  layerT(g, cam, 0.15, t);
  for (let i = 0; i < 3; i++) {
    const a = ARCH(i), on = G * clamp(seg(t, T.arches[i], T.arches[i] + 0.3)) * flicker(t + i);
    g.save(); g.globalAlpha = 0.12 + 0.88 * on; const gr = g.createLinearGradient(0, a.y, 0, a.y + a.h); gr.addColorStop(0, '#fff0c8'); gr.addColorStop(1, '#ffb555'); g.fillStyle = gr; g.fillRect(a.x - 10, a.y - 60, a.w + 20, a.h + 70); g.restore();
    const ic = sheet('icon' + i, 140, 140, c => icon(c, ICON[i], 70, 70, 96), { color: '#2a160c', trans: 0.05 });
    const drop = back(seg(t, T.arches[i] - 0.1, T.arches[i] + 0.35), 1.3);
    if (t >= T.arches[i] - 0.1) { shade(g, ic, a.x + a.w / 2 - 70, a.y + 40 - (1 - drop) * 60, 0.5, on); put(g, ic, a.x + a.w / 2 - 70, a.y + 40 - (1 - drop) * 60, 1, { alpha: clamp(drop * 3) }); }
  }
  shade(g, wall, -60, 1050, 1); put(g, wall, -60, 1050, G);
  halo(g, CX, 1280, 500, 0.12 * G, WARM);
  for (let i = 0; i < 3; i++) { const a = ARCH(i); text(g, t, 'arch' + i, [K(ALAB[i], 36, 600)], a.x + a.w / 2, a.y + a.h - 50, T.arches[i] + 0.15, G); }
  layerT(g, cam, 0.06, t);
  text(g, t, 's2tag', [N('02  ·  مساعدات ذكية', 34, 700)], 920, 300, T.cur2 + 0.5, G, { align: 'right' });
  text(g, t, 's2h', [K('مساعد Meta الذكي', 78), K('يصل السعودية', 78)], CX, 480, T.s2Head, G);
  text(g, t, 's2b', [K('إطلاق تدريجي لمساعد «Muse»', 44, 600), N('في السوق السعودي', 36, 700)], 920, 700, T.s2Body, G, { align: 'right' });
}

// ══════════════════════ STORY 3: the QR wall, the lamp cuts out, the server towers ══════════════════════
const QRS = Array.from({ length: 12 }, (_, k) => ({ i: 3 - (k % 4), j: Math.floor(k / 4), t: T.qr[0] + 3.3 * Math.sqrt(k / 12) }));
const QS = 160, QG = 30, QX = CX - (4 * QS + 3 * QG) / 2, QY = 690;
const TOW = i => ({ x: W + 130 + i * 200, y: 700, w: 150, h: 480 });
function qrCut(k, x, y, s, seed) {
  const n = 21, m = s / n;
  const fin = (fx, fy) => { k.fillRect(x + fx * m, y + fy * m, 7 * m, 7 * m); };
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    if ((i < 8 && j < 8) || (i > 12 && j < 8) || (i < 8 && j > 12)) continue;
    if (hash(seed * 31.7 + i * 7.13 + j * 3.71) < 0.45) k.fillRect(x + i * m + 0.6, y + j * m + 0.6, m - 1.2, m - 1.2);
  }
  fin(0, 0); fin(14, 0); fin(0, 14);
}
function story3(g, t) {
  const G = lamp(t);
  const tr = eio(seg(t, T.travel[0], T.travel[1]));
  const cam = { x: 0, y: 0, z: 1.0 };
  const sky = sheet('c-sky', SW, H, c => c.fillRect(0, 0, SW, H), { color: '#0d1722', trans: 0.9, light: [CX + PX, 900, 1000] });
  layerT(g, cam, 1, t); put(g, sky, -PX, 0, G);
  const far = sheet('c-far', SW + 400, H, c => drawCity(c, cityPlan(91, SW + 400, 760, 60, 200), 760), { color: '#50677f', trans: 0.7, light: [CX + PX, 800, 900] });
  layerT(g, cam, 0.8, t); g.translate(-300 * tr, 0); shade(g, far, -PX, 0); put(g, far, -PX, 0, G);
  // the mid strip: the wall of QR codes, then the towers, travelled along
  layerT(g, cam, 0.5, t); g.translate(-W * tr, 0);
  const storm = Math.min(t, T.off[0]);
  QRS.forEach((q, k) => {     // light behind each code, switched on by rule, faster and faster, with a nervous flicker
    if (storm < q.t) return;
    const x = QX + q.i * (QS + QG), y = QY + q.j * (QS + QG), fl = 1 - 0.35 * (hash(k * 3.3 + Math.floor(storm * 15)) > 0.8 ? seg(storm, T.qr[1] - 2.2, T.qr[1]) : 0);
    g.save(); g.globalAlpha = G * clamp(seg(storm, q.t, q.t + 0.15)) * fl; g.fillStyle = '#fff3d6'; g.shadowColor = rgba(WARM, 1); g.shadowBlur = 30; g.fillRect(x - 4, y - 4, QS + 8, QS + 8); g.restore();
  });
  for (let i = 0; i < 4; i++) {    // tower windows: red while vulnerable, gold once patched
    const a = TOW(i), fixed = clamp(seg(t, T.towers[i], T.towers[i] + 0.2));
    const col = P.mixc('#ff3a3a', '#ffe7b0', fixed), pulse = fixed < 1 ? 0.75 + 0.25 * Math.sin(t * 9 + i) : 1;
    g.save(); g.globalAlpha = G * pulse; g.fillStyle = col; g.shadowColor = rgba(col, 1); g.shadowBlur = 26; g.fillRect(a.x + 18, a.y + 40, a.w - 36, a.h - 80); g.fillRect(a.x + 18, a.y + 40, a.w - 36, a.h - 80); g.restore();
  }
  const wall = sheet('c-wall', 2 * W + 200, 700, (c, cut) => {
    c.fillRect(40, 40, W - 80, 580);
    for (let i = 0; i < 4; i++) { const a = TOW(i); c.fillRect(a.x, a.y - 650, a.w, a.h + 200); c.fillRect(a.x + a.w / 2 - 3, a.y - 700, 6, 50); }
    c.fillRect(W + 60, 600, W, 100);
    cut(k => {
      QRS.forEach((q, n) => qrCut(k, QX + q.i * (QS + QG), QY - 650 + q.j * (QS + QG), QS, n * 13 + 1));
      for (let i = 0; i < 4; i++) { const a = TOW(i); for (let r = 0; r < 9; r++) for (let s = 0; s < 3; s++) k.fillRect(a.x + 26 + s * 36, a.y - 650 + 52 + r * 44, 26, 26); }
    });
  }, { color: '#2c3d50', trans: 0.35, light: [CX, 300, 700] });
  shade(g, wall, 0, 650); put(g, wall, 0, 650, G);
  const near = sheet('c-near', 2 * W + 600, 700, c => { ridge(c, 2 * W + 600, 560, 24, 95, 80, 0.2); for (let i = 0; i < 12; i++) { const x = 60 + i * 190; c.fillRect(x, 300, 10, 400); c.beginPath(); c.arc(x + 5, 300, 18, Math.PI, 0); c.fill(); } }, { color: '#141d28', trans: 0.06 });
  layerT(g, cam, 0.2, t); g.translate(-1.3 * W * tr, 0); shade(g, near, -100, 1180); put(g, near, -100, 1180, G);
  for (let i = 0; i < 12; i++) { const x = -100 + 60 + i * 190 + 5; halo(g, x, 1470, 60, 0.6 * G, WARM); glowRect(g, x - 6, 1468, 12, 8, G, WARM, 4); }
  // text (fixed to the lamp)
  layerT(g, cam, 0.06, t);
  text(g, t, 's3tag', [N('03  ·  أمن رقمي', 34, 700)], 920, 300, T.cur3 + 0.5, G, { align: 'right' });
  text(g, t, 's3h', [K('تحذير أمني عاجل', 80), K('من غوغل', 80)], 560, 470, T.s3Head, G);
  text(g, t, 's3b', [N('احتيال جديد عبر رموز QR', 44, 700)], CX, 625, T.s3Body, G);
  // the warning: a red paper triangle, lit from behind, gone once the towers are patched
  if (t >= T.s3Head) {
    const gone = eio(seg(t, T.clear, T.clear + 0.4)), p = back(seg(t, T.s3Head, T.s3Head + 0.35), 1.3);
    const tri = sheet('tri', 150, 140, (c, cut) => { c.beginPath(); c.moveTo(75, 0); c.lineTo(150, 140); c.lineTo(0, 140); c.closePath(); c.fill(); cut(k => { k.beginPath(); k.roundRect(67, 40, 16, 56, 6); k.fill(); k.beginPath(); k.arc(75, 116, 10, 0, TAU); k.fill(); }); }, { color: SEAL, trans: 0.3, light: [75, 90, 120] });
    const y = 400 + gone * 700 - (1 - p) * 300;
    halo(g, 170, y + 70, 160, 0.5 * G * (1 - gone), SEAL);
    g.save(); g.globalAlpha = G * (1 - gone); g.fillStyle = '#ffe2b0'; g.fillRect(150, y + 30, 40, 100); g.restore();
    shade(g, tri, 95, y, 0.5, 1 - gone); put(g, tri, 95, y, G, { alpha: 1 - gone });
  }
  // the seal «احتيال» lands when the light returns
  if (t >= T.seal && t < T.travel[1]) {
    const p = seg(t, T.seal, T.seal + 0.18), st = strip('seal1', [K('احتيال', 96)], { color: SEAL, pad: 40 });
    const yy = lerp(-300, 940, ei(p)), bounce = t > T.seal + 0.18 ? Math.exp(-(t - T.seal - 0.18) * 16) * Math.sin((t - T.seal) * 55) * 7 : 0;
    layerT(g, cam, 0.5, t); g.translate(-W * tr, 0);
    g.save(); g.translate(CX, yy + bounce); g.rotate(-0.12); const box = putStrip(g, st, 0, 0, 1, G, { glow: 1.4 });
    if (p >= 1 && tr === 0) reg('seal1', 'احتيال', box, g); g.restore();
    if (t > T.seal + 0.18) halo(g, CX, 940, 500, 0.45 * Math.exp(-(t - T.seal) * 2.5) * G, SEAL);
  }
  layerT(g, cam, 0.06, t);
  text(g, t, 's3c', [K('تحديثات طارئة من مايكروسوفت', 48, 600), N('لثغرات الخوادم', 40, 700)], CX, 1290, T.s3Fix, G);
}

// ══════════════════════ the room: the lamp on a table (the pull-out) ══════════════════════
function room(g, scene, t) {
  const p = eio(seg(t, T.pull[0], T.pull[1])), s = lerp(1, 0.52, p), cy = lerp(H / 2, 820, p);
  g.setTransform(1, 0, 0, 1, 0, 0);
  // wall and table
  const wg = g.createLinearGradient(0, 0, 0, H); wg.addColorStop(0, '#07050a'); wg.addColorStop(1, '#120c09'); g.fillStyle = wg; g.fillRect(0, 0, W, H);
  const ty = cy + H * s / 2 + 22 * s;
  const tg = g.createLinearGradient(0, ty, 0, H); tg.addColorStop(0, '#3a2416'); tg.addColorStop(1, '#120a06'); g.fillStyle = tg; g.fillRect(0, ty, W, H - ty);
  g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1.2; for (let i = 0; i < 14; i++) { g.beginPath(); g.moveTo(0, ty + 30 + i * 40); g.bezierCurveTo(W * 0.3, ty + 30 + i * 40 + 8, W * 0.7, ty + 30 + i * 40 - 8, W, ty + 30 + i * 40 + 4); g.stroke(); }
  // spill of the lamp on the wall and the table
  halo(g, W / 2, cy, H * s * 0.95, 0.5 * p, WARM);
  const sp = g.createRadialGradient(W / 2, ty, 10, W / 2, ty, W * 0.75); sp.addColorStop(0, rgba(WARM, 0.45 * p)); sp.addColorStop(1, rgba(WARM, 0));
  g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = sp; g.fillRect(0, ty, W, H - ty); g.restore();
  // the box: a wooden frame around the paper stack
  const bw = W * s, bh = H * s, bx = W / 2 - bw / 2, by = cy - bh / 2, f = 46 * s + 6;
  g.save(); g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 60; g.shadowOffsetY = 30; g.fillStyle = '#2b1a10'; g.fillRect(bx - f, by - f, bw + 2 * f, bh + 2 * f); g.restore();
  const fg = g.createLinearGradient(bx - f, 0, bx + bw + f, 0); fg.addColorStop(0, '#4a2e1b'); fg.addColorStop(0.5, '#6a4428'); fg.addColorStop(1, '#3b2414');
  g.fillStyle = fg; g.fillRect(bx - f, by - f, bw + 2 * f, bh + 2 * f);
  g.fillStyle = 'rgba(255,220,160,.18)'; g.fillRect(bx - f, by - f, bw + 2 * f, 2);
  g.drawImage(scene, bx, by, bw, bh);
  g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 3; g.strokeRect(bx, by, bw, bh);
}

// ══════════════════════ frame ══════════════════════
let SCENE = null;
export function renderFilm(g0, t, o = {}) {
  REG = o.reg || null; READABLE = true;
  const pulling = t >= T.pull[0];
  let g = g0;
  if (pulling) { if (!SCENE) SCENE = P.canvas(W, H); g = SCENE[1]; }
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.fillStyle = '#050306'; g.fillRect(0, 0, W, H);
  // which chapter (the curtain hides the switch at its closed instant)
  const shot = SHOTS.find(s => t >= s.t0 && t < s.t1) || SHOTS[SHOTS.length - 1];
  for (const tc of [T.cur1, T.cur2, T.cur3]) if (t > tc - 0.4 && t < tc + 0.45) READABLE = false;
  if (t >= T.off[0] && t < T.off[1]) READABLE = false;
  ({ intro, s1: story1, s2: story2, s3: story3, outro })[shot.id](g, t);
  // the lamp's front frame (always there: this is one object)
  g.setTransform(1, 0, 0, 1, 0, 0);
  const fr = P.frameSheet(); shade(g, fr, 0, 0, 1.5, 1); put(g, fr, 0, 0, lamp(t) * (t < T.layersOn[0] ? seg(t, 0, T.layersOn[0]) * 0.5 : 1));
  curtain(g, t);
  // light off: everything sinks to near black (the unlit cards stay faintly visible)
  if (!lamp(t)) { g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = 'rgba(2,1,3,.86)'; g.fillRect(0, 0, W, H); }
  if (t < T.hole + 0.05) { g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, W, H); }
  // lens: vignette + a warm grade
  g.setTransform(1, 0, 0, 1, 0, 0);
  const vg = g.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.62); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.5)');
  g.fillStyle = vg; g.fillRect(0, 0, W, H);
  if (pulling) { const keep = REG; REG = null; room(g0, SCENE[0], t); REG = keep; if (REG) { const s = lerp(1, 0.52, eio(seg(t, T.pull[0], T.pull[1]))), cy = lerp(H / 2, 820, eio(seg(t, T.pull[0], T.pull[1]))); REG.forEach(r => { const m = v => v; const tx = x => W / 2 + (x - W / 2) * s, ty = y => cy + (y - H / 2) * s; r.x0 = tx(r.x0); r.x1 = tx(r.x1); r.y0 = ty(r.y0); r.y1 = ty(r.y1); }); } }
  REG = null;
}
export function texts(g, t) { const reg = []; renderFilm(g, t, { reg }); return reg; }

// ── events for the mixer ──
export function buildEvents() {
  const ev = [], add = (t, type, x = {}) => ev.push({ t: +t.toFixed(4), type, ...x });
  add(T.hole, 'pin'); add(T.moon[0], 'moon');
  T.layersOn.forEach((t, i) => add(t, 'layer', { i }));
  add(T.title, 'strip'); add(T.date, 'strip');
  T.lanterns.forEach((t, i) => { add(t, 'drop', { i }); add(t + 0.45, 'land', { i }); add(t + 0.2, 'lampon', { i }); });
  for (const tc of [T.cur1, T.cur2, T.cur3]) { add(tc - 0.4, 'curtain'); add(tc, 'curtainshut'); add(tc + 0.02, 'curtain', { open: 1 }); }
  add(T.star[0], 'rise'); add(T.star[1], 'burst'); add(T.s1Head, 'strip'); add(T.s1Body, 'strip');
  add(T.metro, 'rise'); add(T.metro + 0.2, 'strip');
  add(T.s2Head, 'strip'); T.arches.forEach((t, i) => add(t, 'arch', { i })); add(T.s2Body, 'strip');
  add(T.s3Head, 'strip'); add(T.s3Head, 'warn'); add(T.s3Body, 'strip');
  QRS.forEach((q, k) => add(q.t, 'qr', { k }));
  add(T.off[0], 'off'); add(T.off[1], 'on'); add(T.seal + 0.18, 'seal');
  add(T.travel[0], 'travel', { d: T.travel[1] - T.travel[0] }); add(T.s3Fix, 'strip');
  T.towers.forEach((t, i) => add(t, 'patch', { i })); add(T.clear, 'clear');
  add(T.breath[0], 'off'); add(T.breath[1], 'on');
  T.ticks.forEach((t, i) => add(t, 'tick', { i })); add(T.swap, 'strip'); add(T.cta, 'strip');
  add(T.stamp, 'stamp'); add(T.pull[0], 'pull', { d: T.pull[1] - T.pull[0] });
  return ev.sort((a, b) => a.t - b.t);
}
