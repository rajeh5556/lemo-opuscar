// أبرز الأخبار التقنية | 12 ديسمبر 2026 — Tabletop App Flythrough, vertical. One take over a lilac dotted mat on a light oak desk.
// A small pixel courier carries the day's three stories from card to card: the feed → the model console (OpenAI) → the map and the Muse chat (Meta)
// → the QR scanner (Google's warning) → the update card and the server tower (Microsoft) → the closing card, where it presses «تابِع».
// The voice clock is in vo.js (ElevenLabs, natural speed); every action below is cued to its words.
import * as THREE from 'three';
import { card, pill, rbox } from './world.js';
import { makeMonster } from './voxel.js';
import * as K from './cards.js';
import { clamp, lerp, seg, ss, eo, ei, eio, back, hash, V, arc, pop, beatBounce, squash, hops } from './anim.js';
import { VO, CUES, DUR as VDUR } from './vo.js';

export const DUR = VDUR;
export { VO, CUES };
export const END = { credit: VDUR + 1 };   // a user's film: no sign-off
const C = K.COL, TOP = .005, YAX = V(0, 1, 0);
const L0 = i => VO[i].t0;   // line starts

// ── timeline (film seconds; cued to the words) ──
export const T = {
  botPop: 1.0, rows: [2.25, 2.5, 2.75], hop1: [7.35, 7.95], badge1: 8.6, type: [12.9, 13.65], star: 14.9, bubbles: [15.85, 16.2, 16.55],
  hop2: [17.8, 18.2], knobUp: 17.55, slide: [18.45, 19.65], hop3: [20.8, 21.5], pin: 22.0, badge2: 21.7, hop4: [24.3, 24.7],
  rollout: [23.6, 25.0], hello: 25.6, chips: [27.9, 28.5, 29.1], icons: [29.15, 29.98, 30.86],
  hop5: [31.75, 32.45], scan: 32.6, slam: 33.55, banner: 33.85, badge3: 36.0, verdict: 36.2,
  hop6: [39.35, 39.75], hop7: [39.85, 40.3], run: [40.55, 42.75], hop8: [41.0, 41.5], fixes: [41.75, 42.25, 42.75, 43.25], ding: 43.6,
  finale: 46.2, titleDrop: 46.55, hop9: [48.3, 48.9],
};
// every Arabic glyph the page draws (font preloading)
export const GLYPHS = 'أبرز الأخبار التقنية ملخص سريع ديسمبر اليوم نموذج إطلاق تحذير من غوغل في السعودية مساعد الذكي ميتا وتيرة التطوير أسرع أبطأ نقاشات كيف أساعدك الحجوزات المواعيد التسوق اكتب رسالة امسح الرمز رابط مشبوه لا تفتحه عاجل أمني تحديث طارئ مايكروسوفت الخوادم تابع الحساب ليصلك جديد يومياً تابِع تتابع ✓ ·';

// ── the desk (x across, z toward the camera; the route zigzags away from the camera, so later stops sit higher in the vertical frame) ──
export const MAT = [2.4, 3.66], MAT_Z = -.66;
export const CARDS = {
  feed: { c: V(0, 0, .55), w: .30, h: .56, yaw: 0, thick: .009 },
  console: { c: V(-.44, 0, -.1), w: .46, h: .40, yaw: .05 },
  muse: { c: V(.42, 0, -.40), w: .30, h: .56, yaw: -.05, thick: .009 },
  map: { c: V(.42, 0, -.97), w: .30, h: .26, yaw: -.04 },
  poster: { c: V(-.47, 0, -.57), w: .24, h: .24, yaw: .08 },
  qr: { c: V(-.44, 0, -1.13), w: .30, h: .56, yaw: .04, thick: .009 },
  patch: { c: V(-.02, 0, -1.56), w: .26, h: .18, yaw: -.06 },
  title: { c: V(0, 0, -2.07), w: .74, h: .32, yaw: .0, thick: .007 },
};
const top = n => CARDS[n].thick || TOP;
export const at = (n, u, v, y = top(n)) => { const d = CARDS[n]; return V(u / 1000 - d.w / 2, y, v / 1000 - d.h / 2).applyAxisAngle(YAX, d.yaw).add(d.c); };
const TOWER = { c: V(.42, 0, -1.47), yaw: -.08, w: .30, d: .22, slab: .05, step: .056 };
const TW_TOP = 4 * TOWER.step - .006;
const twAt = (x, y, z) => V(x, y, z).applyAxisAngle(YAX, TOWER.yaw).add(TOWER.c);

// ── pixel art ──
const toArt = (rows, pal) => { const cells = []; rows.forEach((r, j) => [...r].forEach((ch, i) => { if (ch !== '.') cells.push([i, j, pal[ch]]); })); return { w: rows[0].length, h: rows.length, cells }; };
const BOT = ['.......L......', '.......m......', '...OOOOOOOO...', '..OOOOOOOOOO..', '..OWWWWWWWWO..', '..OWKKWWKKWO..', '..OWKKWWKKWO..', '..OWWWVVWWWO..', '..OOOOOOOOOO..', '....OOOOOO....',
  '..OOVOOOOOOO..', '.OOOOVOOOSSOO.', '.O.OOOVOSSSSO.', '...OOOOOSSSS..', '...OO..OO.....', '...OO..OO.....'];
const BOTPAL = { O: C.apricot, W: '#fffaf3', K: '#0d0d0d', V: C.accent, L: C.lemon, m: '#9a94ad', S: C.sky };
const STAR = ['.....L.....', '.....L.....', '..L..L..L..', '...LLLLL...', '...LLYLL...', 'LLLLYYYLLLL', '...LLYLL...', '...LLLLL...', '..L..L..L..', '.....L.....', '.....L.....'];
const WARN = ['.....R.....', '....RRR....', '....RWR....', '...RRWRR...', '...RRWRR...', '..RRRWRRR..', '..RRRRRRR..', '.RRRRWRRRR.', 'RRRRRRRRRRR'];
const BUBBLE = ['.WWWWWWW.', 'WWWWWWWWW', 'WVWWVWWVW', 'WWWWWWWWW', '.WWWWWWW.', '..WW.....', '.W.......'];
const CAL = ['.V...V.', 'VVVVVVV', 'WWWWWWW', 'WVWVWVW', 'WWWWWWW', 'WVWVWWW', 'WWWWWWW'];
const CLOCK = ['..SSS..', '.SWWWS.', 'SWWHWWS', 'SWWHHWS', 'SWWWWWS', '.SWWWS.', '..SSS..'];
const BAG = ['..AAA..', '.A...A.', 'LLLLLLL', 'LLLLLLL', 'LLLLLLL', 'LLLLLLL', '.LLLLL.'];
const PIN = ['.VVV.', 'VVWVV', 'VVVVV', '.VVV.', '..V..'];
const IPAL = { V: C.accent, W: '#fffaf3', S: C.sky, H: '#3a3550', A: C.apricot, L: C.lemon, R: C.red, Y: '#fffbe6' };
function pix(c, rows, pal, x, y, s) { rows.forEach((r, j) => [...r].forEach((ch, i) => { if (ch === '.') return; c.fillStyle = pal[ch]; c.fillRect(x + i * s, y + j * s, s + .6, s + .6); })); }

// a deterministic QR-like pattern (finder squares + hashed modules); n modules a side
function qrDraw(c, x, y, s, n = 21, seed = 3) {
  c.fillStyle = '#fff'; c.fillRect(x - s, y - s, (n + 2) * s, (n + 2) * s); c.fillStyle = C.ink;
  const finder = (fx, fy) => { c.fillRect(x + fx * s, y + fy * s, 7 * s, 7 * s); c.fillStyle = '#fff'; c.fillRect(x + (fx + 1) * s, y + (fy + 1) * s, 5 * s, 5 * s); c.fillStyle = C.ink; c.fillRect(x + (fx + 2) * s, y + (fy + 2) * s, 3 * s, 3 * s); };
  finder(0, 0); finder(n - 7, 0); finder(0, n - 7);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    if ((i < 8 && j < 8) || (i > n - 9 && j < 8) || (i < 8 && j > n - 9)) continue;
    if (hash(i * 31.7 + j * 7.3 + seed) > .52) c.fillRect(x + i * s, y + j * s, s + .4, s + .4);
  }
}

// ── phones (300 × 560 canvas px; the top of the screen points away from the camera) ──
function phoneFrame(c) {
  const w = 300, h = 560;
  c.clearRect(0, 0, w, h);
  c.fillStyle = C.ink; K.rr(c, 0, 0, w, h, 36); c.fill();
  c.fillStyle = '#f7f6fc'; K.rr(c, 11, 11, w - 22, h - 22, 27); c.fill();
  c.fillStyle = C.ink; K.rr(c, w / 2 - 36, 20, 72, 14, 7); c.fill();
  K.txt(c, '08:30', w - 30, 30, { size: 17, wt: 700, align: 'right' });
  for (let i = 0; i < 4; i++) { c.fillStyle = C.ink; c.fillRect(30 + i * 7, 36 - (i + 1) * 4, 5, (i + 1) * 4); }
  c.strokeStyle = C.ink; c.lineWidth = 2; K.rr(c, 62, 24, 26, 13, 3); c.stroke(); c.fillStyle = C.ink; c.fillRect(65, 27, 18, 7);
}
function drawFeed(c, st) {
  phoneFrame(c); const w = 300;
  K.txt(c, 'أبرز الأخبار', w - 28, 80, { size: 30, wt: 700, font: K.AR, align: 'right' });
  K.txt(c, 'TODAY · TECH', 28, 82, { size: 13, wt: 700, col: C.accent, ls: 2 });
  K.txt(c, '12 ديسمبر 2026', w - 28, 114, { size: 17, wt: 600, font: K.AR, col: C.mute, align: 'right' });
  c.fillStyle = C.line; c.fillRect(22, 134, w - 44, 2);
  const ROWS = [['نموذج GPT-6.3 Astra', 'AI MODEL', C.accent], ['Muse في السعودية', 'ASSISTANT', C.sky], ['تحذير QR من غوغل', 'SECURITY', C.red]];
  ROWS.forEach(([s, en, col], i) => {
    const p = st.rows[i]; if (p <= 0) return;
    const y = 152 + i * 98, dx = (1 - p) * 60;
    c.save(); c.globalAlpha = Math.min(1, p * 1.5); c.translate(dx, 0);
    c.fillStyle = C.card; K.rr(c, 22, y, w - 44, 84, 16); c.fill(); c.strokeStyle = C.line; c.lineWidth = 2; K.rr(c, 22, y, w - 44, 84, 16); c.stroke();
    c.fillStyle = col; c.beginPath(); c.arc(w - 52, y + 42, 18, 0, 7); c.fill();
    K.txt(c, String(i + 1), w - 52, y + 43, { size: 20, wt: 800, font: K.SANS, col: '#fff', align: 'center' });
    K.txt(c, s, w - 82, y + 32, { size: 19, wt: 700, font: K.SANS, align: 'right' });
    K.txt(c, en, w - 82, y + 62, { size: 11, wt: 700, col: C.mute, ls: 2, align: 'right' });
    c.restore();
  });
  c.fillStyle = C.faint; K.rr(c, 22, 474, w - 44, 58, 22); c.fill();
  for (let i = 0; i < 4; i++) { c.fillStyle = i === 3 ? C.accent : '#c9c4dc'; c.beginPath(); c.arc(62 + i * 58, 503, 9, 0, 7); c.fill(); }
}
function drawMuse(c, st) {
  phoneFrame(c); const w = 300;
  c.fillStyle = C.accent; c.beginPath(); c.arc(w - 52, 82, 22, 0, 7); c.fill();
  K.txt(c, '✦', w - 52, 83, { size: 22, wt: 700, font: K.SANS, col: '#fff', align: 'center' });
  K.txt(c, 'Muse', w - 88, 72, { size: 30, wt: 800, font: K.SANS, align: 'right' });
  K.txt(c, 'مساعد Meta الذكي', w - 88, 102, { size: 16, wt: 600, font: K.SANS, col: C.mute, align: 'right' });
  c.fillStyle = C.line; c.fillRect(22, 126, w - 44, 2);
  // the gradual rollout: a segmented bar that fills step by step
  K.txt(c, 'إطلاق تدريجي', w - 28, 152, { size: 17, wt: 700, font: K.AR, col: C.accent, align: 'right' });
  K.txt(c, 'ROLLOUT', 28, 153, { size: 11, wt: 700, col: C.mute, ls: 2 });
  for (let i = 0; i < 8; i++) { c.fillStyle = i < st.roll ? C.accent : '#dcd7ec'; K.rr(c, w - 28 - (i + 1) * 30 + 4, 170, 24, 12, 4); c.fill(); }
  if (st.hello) { c.fillStyle = '#ebe8f5'; K.rr(c, 22, 202, 196, 44, 16); c.fill(); K.txt(c, 'كيف أساعدك اليوم؟', 204, 224, { size: 18, wt: 600, font: K.AR, align: 'right' }); }
  const CH = [['الحجوزات', CAL], ['المواعيد', CLOCK], ['التسوق', BAG]];
  CH.forEach(([s, ic], i) => {
    const p = st.chips[i]; if (p <= 0) return;
    const y = 262 + i * 66;
    c.save(); c.globalAlpha = Math.min(1, p * 1.5); c.translate((1 - p) * -40, 0);
    c.fillStyle = C.accent; K.rr(c, 70, y, w - 92, 54, 18); c.fill();
    K.txt(c, s, w - 44, y + 28, { size: 22, wt: 700, font: K.AR, col: '#fff', align: 'right' });
    c.fillStyle = 'rgba(255,255,255,.22)'; K.rr(c, 80, y + 8, 38, 38, 10); c.fill();
    if (!st.out[i]) pix(c, ic, IPAL, 85, y + 13, 4);
    c.restore();
  });
  c.fillStyle = '#ebe8f5'; K.rr(c, 22, 476, w - 44, 50, 25); c.fill();
  K.txt(c, 'اكتب رسالة…', w - 44, 502, { size: 17, wt: 600, font: K.AR, col: '#9b95b0', align: 'right' });
}
function drawScan(c, st) {
  phoneFrame(c); const w = 300;
  c.fillStyle = '#2a2640'; K.rr(c, 11, 48, w - 22, 501, 4); c.fill();   // the camera view
  K.txt(c, 'امسح الرمز', w / 2, 76, { size: 18, wt: 700, font: K.AR, col: '#fff', align: 'center' });
  qrDraw(c, 87, 150, 6, 21, 3);
  c.strokeStyle = st.bad ? C.red : '#fff'; c.lineWidth = 6; c.lineCap = 'round';
  for (const [x, y, sx, sy] of [[60, 120, 1, 1], [240, 120, -1, 1], [60, 300, 1, -1], [240, 300, -1, -1]]) { c.beginPath(); c.moveTo(x, y + 30 * sy); c.lineTo(x, y); c.lineTo(x + 30 * sx, y); c.stroke(); }
  if (st.line >= 0 && !st.bad) { c.fillStyle = 'rgba(120,230,170,.9)'; c.fillRect(66, 128 + st.line * 164, 168, 4); }
  if (st.bad) {   // the verdict sheet
    c.fillStyle = C.card; K.rr(c, 22, 352, w - 44, 166, 22); c.fill();
    c.fillStyle = C.red; c.beginPath(); c.arc(w - 60, 400, 22, 0, 7); c.fill(); K.cross(c, w - 60, 400, 18, '#fff', 5);
    K.txt(c, 'رابط مشبوه', w - 94, 392, { size: 24, wt: 700, font: K.AR, col: C.red, align: 'right' });
    K.txt(c, 'لا تفتحه', w - 94, 424, { size: 18, wt: 600, font: K.AR, col: C.mute, align: 'right' });
    c.fillStyle = C.ink; K.rr(c, 40, 462, w - 80, 40, 20); c.fill(); K.txt(c, 'إغلاق', w / 2, 482, { size: 18, wt: 700, font: K.AR, col: '#fff', align: 'center' });
  }
  if (st.banner > 0) {   // Google's warning drops over the top of the screen
    const y = -84 + 128 * st.banner;
    c.fillStyle = 'rgba(29,26,46,.95)'; K.rr(c, 18, y, w - 36, 96, 18); c.fill();
    c.fillStyle = C.red; K.rr(c, w - 78, y + 22, 50, 50, 12); c.fill(); K.txt(c, '!', w - 53, y + 48, { size: 30, wt: 800, font: K.SANS, col: '#fff', align: 'center' });
    K.txt(c, 'تحذير أمني عاجل', w - 92, y + 34, { size: 20, wt: 700, font: K.AR, col: '#fff', align: 'right' });
    K.txt(c, 'غوغل', w - 92, y + 66, { size: 18, wt: 600, font: K.AR, col: '#cfc9e6', align: 'right' });
  }
}
function drawConsole(c, st) {
  const w = 460, h = 400;
  K.cardBase(c, w, h, 'model release', 'إطلاق نموذج · OpenAI', { headH: 96 });
  if (!st.starOut) pix(c, STAR, { L: C.lemon, Y: '#fffbe6' }, 36, 20, 6);
  const s = 'GPT-6.3 Astra'.slice(0, st.typed);
  K.txt(c, s, 40, 158, { size: 50, wt: 800, font: K.SANS });
  if (st.typed < 13 && st.typed > 0 && st.caret) { c.font = `800 50px ${K.SANS}`; c.fillStyle = C.accent; c.fillRect(44 + c.measureText(s).width, 134, 5, 48); }
  K.txt(c, 'NEW MODEL · OPENAI', 42, 206, { size: 14, wt: 700, col: C.mute, ls: 2 });
  c.fillStyle = C.line; c.fillRect(22, 232, w - 44, 2);
  K.txt(c, 'وتيرة التطوير', w - 36, 266, { size: 24, wt: 700, font: K.AR, align: 'right' });
  K.txt(c, 'PACE', 40, 268, { size: 14, wt: 700, col: C.mute, ls: 3 });
  c.fillStyle = '#dcd7ec'; K.rr(c, 50, 312, 360, 10, 5); c.fill();
  c.fillStyle = C.accent; K.rr(c, 50, 312, Math.max(10, st.knob - 50), 10, 5); c.fill();
  K.txt(c, 'أبطأ', 50, 356, { size: 20, wt: 700, font: K.AR, col: C.mute });
  K.txt(c, 'أسرع', 410, 356, { size: 20, wt: 700, font: K.AR, col: C.mute, align: 'right' });
}
function drawMap(c) {
  const w = 300, h = 260;
  K.cardBase(c, w, h, 'rollout', 'السعودية', { headH: 92, cnSize: 24 });
  const P = [[34.6, 28.1], [36.0, 29.2], [37.0, 31.5], [39.2, 32.2], [42.0, 31.1], [44.7, 29.2], [46.5, 29.1], [48.4, 28.5], [48.8, 27.6], [50.1, 26.7], [50.8, 25.0], [51.6, 24.2], [52.6, 22.9], [55.6, 22.0], [55.2, 20.0], [52.0, 19.0], [49.1, 18.6], [46.7, 17.3], [43.4, 17.5], [42.8, 16.4], [41.2, 19.0], [39.1, 21.5], [38.0, 24.0], [36.6, 25.8], [35.2, 27.7]];
  const pt = ([lo, la]) => [44 + (lo - 34) * 8.2, 104 + (33 - la) * 8.2];
  c.beginPath(); P.forEach((q, i) => { const [x, y] = pt(q); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.closePath();
  c.fillStyle = '#ded6fa'; c.fill(); c.strokeStyle = C.accent; c.lineWidth = 3; c.lineJoin = 'round'; c.stroke();
  for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { c.fillStyle = '#cbc5e2'; c.beginPath(); c.arc(220 + i * 12, 200 + j * 12, 2, 0, 7); c.fill(); }   // the gulf, in dots
}
function drawPoster(c) {
  const w = 240, h = 240;
  K.cardBase(c, w, h, 'scan me', 'امسح الرمز', { headH: 90, cnSize: 22 });
  qrDraw(c, 70, 108, 5, 21, 7);
}
function drawPatch(c) {
  const w = 260, h = 180;
  K.cardBase(c, w, h, 'patch', 'تحديث طارئ', { headH: 90, tagCol: C.green, cnSize: 24 });
  K.txt(c, 'مايكروسوفت', w - 28, 126, { size: 28, wt: 700, font: K.AR, align: 'right' });
  K.txt(c, 'SERVER FIX', 28, 158, { size: 13, wt: 700, col: C.green, ls: 2 });
}
function drawTitle(c, st) {
  const w = 740, h = 320;
  c.clearRect(0, 0, w, h); c.fillStyle = C.card; K.rr(c, 0, 0, w, h, 22); c.fill(); K.grain(c, w, h, 13, 6000);
  c.fillStyle = C.accent; c.fillRect(w - 20, 0, 20, h);
  K.txt(c, 'تابع الحساب', w - 64, 104, { size: 92, wt: 700, font: K.AR, align: 'right' });
  K.txt(c, 'جديد التقنية يومياً', w - 66, 206, { size: 52, wt: 700, font: K.AR, col: C.accent, align: 'right' });
  K.txt(c, 'DAILY TECH · 12.12.2026', w - 66, 278, { size: 18, wt: 700, col: C.mute, ls: 3, align: 'right' });
  const on = st.pressed;
  c.fillStyle = on ? C.green : C.accent; K.rr(c, 40, 220, 220, 70, 35); c.fill();
  K.txt(c, on ? 'تتابع ✓' : '+ تابِع', 150, 256, { size: 34, wt: 700, font: K.AR, col: '#fff', align: 'center' });
}

export function build(ctx) {
  const { world, ev } = ctx, scene = world.scene;
  ctx.fx = { flash: 0 };
  const mat = (col, r = .5, extra = {}) => new THREE.MeshStandardMaterial({ color: col, roughness: r, ...extra });

  // cards (canvases at 3.2× so print stays crisp in full-frame close-ups; redrawn only when their state changes)
  const cv = {}, cd = {}, state = {};
  const mk = (n, draw, init, s = 3.2) => { const d = CARDS[n], [c, x] = K.canvas(d.w * 1000, d.h * 1000, s); cv[n] = x; draw(x, init); state[n] = JSON.stringify(init); const g = card(world, c, d.w, d.h, d.thick || TOP); g.position.copy(d.c); g.rotation.y = d.yaw; scene.add(g); cd[n] = g; };
  const re = (n, draw, st) => { const k = JSON.stringify(st); if (k === state[n]) return; state[n] = k; draw(cv[n], st); cd[n].userData.redraw(); };
  mk('feed', drawFeed, { rows: [0, 0, 0] }); mk('console', drawConsole, { typed: 0, knob: 380 }); mk('muse', drawMuse, { roll: 0, chips: [0, 0, 0], out: [0, 0, 0] });
  mk('map', drawMap, {}); mk('poster', drawPoster, {}); mk('qr', drawScan, { line: 0 }); mk('patch', drawPatch, {}); mk('title', drawTitle, { pressed: 0 }, 3);
  cd.title.visible = false;

  // title tent behind the feed phone (stands up, so it reads above the phone in the opening shot)
  const tent = new THREE.Group(); scene.add(tent);
  const TENT = { w: .32, h: .1, lean: .2 };
  { const [c, x] = K.canvas(960, 300, 1); x.fillStyle = C.card; x.fillRect(0, 0, 960, 300); K.grain(x, 960, 300, 9, 4000); x.fillStyle = C.accent; x.fillRect(944, 0, 16, 300);
    K.txt(x, 'أبرز الأخبار التقنية', 900, 112, { size: 108, wt: 700, font: K.AR, align: 'right' }); K.txt(x, 'ملخص سريع | 12 ديسمبر 2026', 900, 226, { size: 58, wt: 700, font: K.AR, col: C.accent, align: 'right' });
    const face = new THREE.MeshStandardMaterial({ map: world.tex(c), roughness: .8 }), plain = new THREE.MeshStandardMaterial({ color: C.card, roughness: .85 });
    const f = new THREE.Mesh(new THREE.BoxGeometry(TENT.w, TENT.h, .0012), [plain, plain, plain, plain, face, plain]), b = new THREE.Mesh(new THREE.BoxGeometry(TENT.w, TENT.h, .0012), plain);
    const dz = Math.sin(TENT.lean) * TENT.h / 2, hy = Math.cos(TENT.lean) * TENT.h / 2;
    f.position.set(0, hy, dz); f.rotation.x = -TENT.lean; b.position.set(0, hy, -dz); b.rotation.x = TENT.lean; f.castShadow = b.castShadow = f.receiveShadow = true; tent.add(f, b);
    tent.position.set(0, 0, .12); }

  // the server tower: four slabs with windows, a printed top; windows red while vulnerable, green once patched
  const tw = new THREE.Group(); tw.position.copy(TOWER.c); tw.rotation.y = TOWER.yaw; scene.add(tw);
  const win = [];
  for (let k = 0; k < 4; k++) {
    const y = TOWER.slab / 2 + k * TOWER.step;
    const slab = new THREE.Mesh(rbox(TOWER.w, TOWER.slab, TOWER.d, .008), mat(C.card, .7)); slab.position.y = y; slab.castShadow = slab.receiveShadow = true; tw.add(slab);
    const [c, x] = K.canvas(300, 50, 2), tex = world.tex(c);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(TOWER.w, TOWER.slab), new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: .6, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: .3 })); face.position.set(0, y, TOWER.d / 2 + .0006); tw.add(face);
    win.push({ x, tex, face, state: '' });
  }
  { const [c, x] = K.canvas(300, 220, 3.2); K.cardBase(x, 300, 220, 'servers', 'الخوادم', { headH: 92, tagSize: 20, cnSize: 30 }); K.txt(x, 'SERVER · 01–04', 28, 160, { size: 18, wt: 700, col: C.mute, ls: 2 });
    const tp = new THREE.Mesh(new THREE.PlaneGeometry(TOWER.w, TOWER.d), new THREE.MeshStandardMaterial({ map: world.tex(c), transparent: true, roughness: .8 })); tp.rotation.x = -Math.PI / 2; tp.position.y = 4 * TOWER.step - .0055; tw.add(tp); }
  const drawWin = (k, fixed, phase) => { const w = win[k], key = fixed + ':' + phase; if (w.state === key) return; w.state = key; w.x.clearRect(0, 0, 300, 50);
    for (let i = 0; i < 7; i++) { const on = fixed ? 1 : (i * 3 + k * 5 + phase) % 5 < 3; w.x.fillStyle = fixed ? C.green : on ? C.red : '#e9c9c6'; K.rr(w.x, 24 + i * 38, 15, 26, 20, 4); w.x.fill(); }
    w.tex.needsUpdate = true; };

  // desk props (foreground / background layers): a pen, a sticky-note pad, a mug, earbuds
  {
    const pen = new THREE.Group(); const body = new THREE.Mesh(new THREE.CylinderGeometry(.0065, .0065, .15, 20), mat('#2a2640', .35)); body.rotation.z = Math.PI / 2; pen.add(body);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(.0065, .02, 20), mat('#c9ccd4', .3, { metalness: .6 })); tip.rotation.z = -Math.PI / 2; tip.position.x = .085; pen.add(tip);
    pen.position.set(-.62, .0065, .78); pen.rotation.y = .9; pen.traverse(o => o.castShadow = true); scene.add(pen);
    for (let i = 0; i < 4; i++) { const n = new THREE.Mesh(rbox(.11, .0016, .11, .002), mat(i === 3 ? '#f6d77e' : C.lemon, .85)); n.position.set(-.86, .0008 + i * .0016, -1.62); n.rotation.y = .25 + i * .03; n.castShadow = n.receiveShadow = true; scene.add(n); }
    const mug = new THREE.Group(); const cup = new THREE.Mesh(new THREE.CylinderGeometry(.052, .048, .1, 40, 1, true), mat('#f3efe7', .45, { side: THREE.DoubleSide })); cup.position.y = .05; mug.add(cup);
    const bottom = new THREE.Mesh(new THREE.CircleGeometry(.048, 40), mat('#f3efe7', .45)); bottom.rotation.x = -Math.PI / 2; bottom.position.y = .002; mug.add(bottom);
    const coffee = new THREE.Mesh(new THREE.CircleGeometry(.049, 40), mat('#6b4a32', .25)); coffee.rotation.x = -Math.PI / 2; coffee.position.y = .085; mug.add(coffee);
    const handle = new THREE.Mesh(new THREE.TorusGeometry(.026, .007, 12, 24, Math.PI), mat('#f3efe7', .45)); handle.rotation.z = -Math.PI / 2; handle.position.set(.052, .05, 0); mug.add(handle);
    mug.position.set(.86, 0, .12); mug.rotation.y = 2.4; mug.traverse(o => o.castShadow = o.receiveShadow = true); scene.add(mug);
    const bud = x => { const g = new THREE.Group(); const head = new THREE.Mesh(new THREE.SphereGeometry(.012, 20, 14), mat('#fbfbfb', .3)); head.scale.set(1, .8, 1); head.position.y = .01; g.add(head);
      const stem = new THREE.Mesh(new THREE.CapsuleGeometry(.0045, .03, 6, 12), mat('#fbfbfb', .3)); stem.rotation.z = Math.PI / 2; stem.position.set(.022, .006, 0); g.add(stem); g.position.copy(x); g.traverse(o => o.castShadow = true); scene.add(g); return g; };
    const b1 = bud(V(-.9, 0, -.62)), b2 = bud(V(-.84, 0, -.7)); b1.rotation.y = .6; b2.rotation.y = 2.2;
  }
  // soft window light on the desk (warm, additive, under the cards)
  { const [c, x] = K.canvas(512, 512, 1); x.filter = 'blur(26px)'; x.fillStyle = 'rgba(255,236,205,1)';
    for (const [a, b] of [[60, 60], [270, 60], [60, 270], [270, 270]]) x.fillRect(a, b, 180, 180); x.filter = 'none';
    const lm = new THREE.MeshBasicMaterial({ map: world.tex(c), transparent: true, opacity: .2, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
    for (const [px, pz, s, r] of [[-.1, .35, 1.1, .5], [.25, -1.25, .9, .4]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s * .8), lm); m.rotation.set(-Math.PI / 2, 0, r); m.position.set(px, .0003, pz); m.renderOrder = 1; scene.add(m); } }

  // ── places for the courier ──
  const KNOB_V = 317, knobU = t => lerp(380, 110, eio(seg(t, ...T.slide)));
  const PL = {
    start: V(.205, 0, .5), con: V(-.6, 0, .2), map: at('map', 335, 175, 0), muse: V(.19, 0, -.27), poster: V(-.22, 0, -.62), recoil: V(-.16, 0, -.68),
    mid: V(.0, 0, -1.12), patch: at('patch', 60, 120), roof: twAt(-.08, TW_TOP, .0), button: at('title', 150, 255),
  };
  const knobPos = t => at('console', knobU(t), KNOB_V, TOP + .016);
  // the route: accent dots laid on the paper as the courier goes (each leg drawn during its hop)
  const LEGS = [[PL.start, V(-.32, 0, .3), PL.con, T.hop1], [PL.con, V(-.05, 0, -.5), PL.map, T.hop3], [PL.map, V(.3, 0, -.62), PL.muse, T.hop4], [PL.muse, V(-.02, 0, -.5), PL.poster, T.hop5],
    [PL.poster, V(-.1, 0, -.9), PL.mid, T.hop6], [PL.mid, V(-.02, 0, -1.3), PL.patch, T.hop7], [PL.patch, V(.2, 0, -1.45), PL.roof, T.hop8], [PL.roof, V(.2, 0, -1.85), PL.button, T.hop9]];
  const under = (x, z, pad = .014) => Object.values(CARDS).some(d => { const q = V(x - d.c.x, 0, z - d.c.z).applyAxisAngle(YAX, -d.yaw); return Math.abs(q.x) < d.w / 2 + pad && Math.abs(q.z) < d.h / 2 + pad; })
    || (() => { const q = V(x - TOWER.c.x, 0, z - TOWER.c.z).applyAxisAngle(YAX, -TOWER.yaw); return Math.abs(q.x) < TOWER.w / 2 + .012 && Math.abs(q.z) < TOWER.d / 2 + .012; })();
  const dots = [];
  LEGS.forEach(([a, m, b, [t0, t1]]) => { const crv = new THREE.QuadraticBezierCurve3(V(a.x, .0016, a.z), V(m.x, .0016, m.z), V(b.x, .0016, b.z)), n = Math.round(crv.getLength() / .028);
    for (let k = 0; k < n; k++) { const p = crv.getPointAt((k + .5) / n); if (!under(p.x, p.z)) dots.push({ p, t: lerp(t0, t1 + .2, k / n) }); } });
  const routeMesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(.0062, .0062, .0026, 16), new THREE.MeshStandardMaterial({ color: C.accent, roughness: .45, emissive: C.accent, emissiveIntensity: 0 }), dots.length); routeMesh.castShadow = true; scene.add(routeMesh);

  // ── cast and props ──
  const bot = makeMonster(toArt(BOT, BOTPAL), .0068, 'bot', .9);
  const star = makeMonster(toArt(STAR, { L: C.lemon, Y: '#fffbe6' }), .0062, 'star', .8);
  const warn = makeMonster(toArt(WARN, IPAL), .012, 'warn', .6);
  const bubbles = [0, 1, 2].map(k => makeMonster(toArt(BUBBLE, { W: '#fffaf3', V: C.accent }), .0052, 'bub' + k, .7));
  const icons = [CAL, CLOCK, BAG].map((a, k) => makeMonster(toArt(a, IPAL), .0068, 'ic' + k, .8));
  const pin = makeMonster(toArt(PIN, IPAL), .0072, 'pin', .9);
  for (const m of [bot, star, warn, pin, ...bubbles, ...icons]) scene.add(m.root);
  const knob = new THREE.Mesh(rbox(.03, .018, .03, .006), mat(C.accent, .4)); knob.castShadow = true; scene.add(knob);
  // the patch cubes (green: the fix) and the QR debris
  const PK = 16, packets = new THREE.InstancedMesh(rbox(.016, .016, .016, .003), new THREE.MeshStandardMaterial({ color: C.green, roughness: .4, emissive: C.green, emissiveIntensity: .25 }), PK); packets.castShadow = true; scene.add(packets);
  const DEB = [...Array(26)].map((_, k) => { const a = k / 26 * Math.PI * 2 + hash(k) * .4; return { dir: V(Math.cos(a), 0, Math.sin(a) * .8), sp: .14 + hash(k * 3.1) * .18, up: .3 + hash(k * 7.7) * .4, col: k % 3 ? C.ink : '#ffffff' }; });
  const debris = new THREE.InstancedMesh(rbox(.007, .007, .007, .0012), new THREE.MeshStandardMaterial({ roughness: .5 }), DEB.length); debris.castShadow = true; scene.add(debris);
  DEB.forEach((d, k) => debris.setColorAt(k, new THREE.Color(d.col)));
  // impact rings: red on the warning, green on the fix, accent on the pin and the follow button
  const RINGS = [[T.slam, CARDS.poster.c, C.red], [T.pin, PL.map, C.accent], [T.ding, TOWER.c, C.green], [T.hop9[1], PL.button, C.accent]];
  const rings = RINGS.map(([t, p, col]) => { const m = new THREE.Mesh(new THREE.RingGeometry(.97, 1, 96), new THREE.MeshBasicMaterial({ color: col, transparent: true, depthWrite: false, fog: false })); m.rotation.x = -Math.PI / 2; m.position.set(p.x, .0006, p.z); m.renderOrder = 2; scene.add(m); return { m, t }; });

  // step badges (camera-facing pills; they cast no shadow across the print)
  const badges = [['01 · نموذج جديد', at('console', 230, -40, .1), T.badge1], ['02 · السعودية', at('map', 150, -30, .1), T.badge2], ['03 · احتيال QR', at('poster', 120, -60, .12), T.badge3]]
    .map(([s, p, t0]) => { const m = pill(world, s, { h: .04, size: 44, font: K.SANS, wt: 800 }); m.castShadow = false; m.renderOrder = 3; return { m, p, t0 }; });

  // ── text in the world meant to be read: [id, text, t0, t1, corners()] ──
  const uv = (n, u0, v0, u1, v1, y = top(n)) => () => [at(n, u0, v0, y), at(n, u1, v0, y), at(n, u0, v1, y), at(n, u1, v1, y)];
  const tentBox = (y0, y1) => () => { const f = tent.children[0]; f.updateMatrixWorld(); return [[-.5, y0], [.5, y0], [-.5, y1], [.5, y1]].map(([x, y]) => V(x * TENT.w, (.5 - y) * TENT.h, .0007).applyMatrix4(f.matrixWorld)); };
  const pillBox = m => () => { m.updateMatrixWorld(); const hw = m.w / 2, hh = m.geometry.parameters.height / 2; return [[-hw, -hh], [hw, -hh], [-hw, hh], [hw, hh]].map(([x, y]) => V(x, y, 0).applyMatrix4(m.matrixWorld)); };
  ctx.read = [
    ['title', 'أبرز الأخبار التقنية', .9, T.hop1[0], tentBox(.18, .56)],
    ['date', 'ملخص سريع | 12 ديسمبر 2026', .9, T.hop1[0], tentBox(.6, .9)],
    ['model', 'GPT-6.3 Astra', T.type[1], T.hop3[0], uv('console', 36, 128, 400, 188)],
    ['map', 'السعودية', T.pin, T.hop4[1], uv('map', 160, 54, 272, 84)],
    ['muse', 'Muse مساعد Meta الذكي', T.hop4[1], T.hop5[0], uv('muse', 140, 52, 216, 116)],
    ...[0, 1, 2].map(i => ['chip' + i, ['الحجوزات', 'المواعيد', 'التسوق'][i], T.chips[i] + .3, T.hop5[0], uv('muse', 150, 262 + i * 66, 262, 316 + i * 66)]),
    ['warn', 'تحذير أمني عاجل غوغل', T.banner + .3, T.hop6[0], uv('qr', 110, 52, 214, 120)],
    ['verdict', 'رابط مشبوه', T.verdict + .3, T.hop6[0], uv('qr', 120, 376, 214, 410)],
    ['patch', 'تحديث طارئ مايكروسوفت', T.hop7[1], T.finale, uv('patch', 90, 50, 236, 142)],
    ['cta', 'تابع الحساب', T.titleDrop + .4, VDUR + 1, uv('title', 330, 54, 680, 154)],
    ['cta2', 'جديد التقنية يومياً', T.titleDrop + .4, VDUR + 1, uv('title', 290, 180, 680, 232)],
    ...badges.map((b, i) => ['badge' + i, ['01 نموذج جديد', '02 السعودية', '03 احتيال QR'][i], b.t0 + .3, b.t0 + 3.1, pillBox(b.m)]),
  ];

  // ── sound events ──
  const hopsAll = [T.hop1, T.hop2, T.hop3, T.hop4, T.hop5, T.hop6, T.hop7, T.hop8, T.hop9];
  ev.push({ t: T.botPop, type: 'pop', k: 0, big: 1 }, ...T.rows.map((t, k) => ({ t, type: 'row', k })),
    ...hopsAll.flatMap(([a, b]) => [{ t: a, type: b - a > .55 ? 'jump' : 'hop' }, { t: b, type: 'land', v: b - a > .55 ? .7 : .4 }]),
    ...[T.badge1, T.badge2, T.badge3].map((t, k) => ({ t, type: 'badge', k })),
    ...[...Array(13)].map((_, i) => ({ t: T.type[0] + i * (T.type[1] - T.type[0]) / 13, type: 'key' })), { t: T.star, type: 'pop', k: 4, big: 1 }, { t: T.star + .05, type: 'sparkle' },
    ...T.bubbles.map((t, k) => ({ t, type: 'pop', k: k + 1 })), { t: T.knobUp, type: 'pop', k: 2 }, { t: T.slide[0], type: 'slide' }, { t: T.slide[1], type: 'stop' },
    { t: T.pin, type: 'pop', k: 0, big: 1 }, ...[...Array(8)].map((_, i) => ({ t: T.rollout[0] + i * (T.rollout[1] - T.rollout[0]) / 8, type: 'dot', k: i })),
    { t: T.hello, type: 'banner' }, ...T.chips.map((t, k) => ({ t, type: 'row', k })), ...T.icons.map((t, k) => ({ t, type: 'pop', k: k + 2 })),
    { t: T.scan, type: 'scan' }, { t: T.slam - .25, type: 'drop' }, { t: T.slam, type: 'slam' }, { t: T.banner, type: 'banner' }, { t: T.verdict, type: 'wrong' },
    ...[...Array(PK)].map((_, k) => ({ t: T.run[0] + k * .125, type: 'dot', k })), ...T.fixes.map((t, k) => ({ t, type: 'fix', k })), { t: T.ding, type: 'ding' },
    ...[...Array(8)].map((_, k) => ({ t: T.finale + k * .14 + .3, type: 'land', v: .3 })), { t: T.titleDrop, type: 'drop' }, { t: T.titleDrop + .25, type: 'titleLand' }, { t: T.hop9[1] + .02, type: 'button' });

  // subjects for the camera
  Object.assign(ctx.subj, {
    open: () => V(0, .03, .34), feed: () => at('feed', 150, 170, .02), bot: () => bot.root.position.clone().add(V(0, .04, 0)),
    console: () => at('console', 230, 200, .02), knob: t => knobPos(t).add(V(.02, .01, -.03)), mid13: () => V(-.05, .05, -.55),
    map: () => at('map', 150, 150, .02), muse: () => at('muse', 150, 250, .02).lerp(at('map', 150, 150), .12), mid35: () => V(-.1, .05, -.6),
    scan: () => V(-.44, .02, -.84), tower: () => twAt(-.04, .14, .02).lerp(at('patch', 130, 90), .62), final: () => V(0, 0, -1.22),
  });

  // ── per frame ──
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
  const knobAt = t => knobPos(t);
  return t => {
    ctx.tNow = t;
    // feed rows slide in on 16ths
    re('feed', drawFeed, { rows: T.rows.map(r => Math.round(back(seg(t, r, r + .3), 1.6) * 8) / 8) });
    // the console: the name types in, the star leaves its print, the pace knob slides back toward «أبطأ»
    const typed = Math.round(seg(t, ...T.type) * 13);
    re('console', drawConsole, { typed, caret: Math.floor(t * 4) % 2, starOut: t >= T.star ? 1 : 0, knob: Math.round(knobU(t) / 6) * 6 });
    // the Muse phone: rollout bar fills step by step, a greeting, three task chips; their icons hop out on the words
    re('muse', drawMuse, { roll: Math.floor(seg(t, ...T.rollout) * 8), hello: t >= T.hello ? 1 : 0, chips: T.chips.map(r => Math.round(back(seg(t, r, r + .3), 1.6) * 8) / 8), out: T.icons.map(r => t >= r ? 1 : 0) });
    // the scanner: the scan line sweeps, Google's warning drops, the verdict
    const banner = Math.round(Math.min(1, eo(seg(t, T.banner, T.banner + .3))) * 10) / 10;
    re('qr', drawScan, { line: t < T.slam ? Math.round((.5 + .5 * Math.sin(t * 5)) * 12) / 12 : -1, bad: t >= T.verdict ? 1 : 0, banner });
    re('title', drawTitle, { pressed: t >= T.hop9[1] + .02 ? 1 : 0 });

    // the courier: pops up on the paper, hops the route, rides the knob, recoils at the slam, waits on the tower, presses «تابِع»
    {
      const P0 = pop(t, T.botPop, .45, .05);
      const list = [
        { t0: T.hop1[0], t1: T.hop1[1], from: PL.start, to: PL.con, h: .3 },
        { t0: T.hop2[0], t1: T.hop2[1], from: PL.con, to: knobAt(T.hop2[1]), h: .09 },
        { t0: T.hop3[0], t1: T.hop3[1], from: knobAt(T.hop3[0]), to: PL.map, h: .32 },
        { t0: T.hop4[0], t1: T.hop4[1], from: PL.map, to: PL.muse, h: .1 },
        { t0: T.hop5[0], t1: T.hop5[1], from: PL.muse, to: PL.poster, h: .22 },
        { t0: T.slam + .03, t1: T.slam + .33, from: PL.poster, to: PL.recoil, h: .05 },
        { t0: T.hop6[0], t1: T.hop6[1], from: PL.recoil, to: PL.mid, h: .12 },
        { t0: T.hop7[0], t1: T.hop7[1], from: PL.mid, to: PL.patch, h: .1 },
        { t0: T.hop8[0], t1: T.hop8[1], from: PL.patch, to: PL.roof, h: .16 },
        { t0: T.hop9[0], t1: T.hop9[1], from: PL.roof, to: PL.button, h: .28 },
      ];
      const h = hops(t, list, PL.start);
      let pos = h.pos.clone();
      if (t >= T.hop2[1] && t < T.hop3[0]) pos = knobAt(t);   // riding the knob
      const waits = [[T.botPop + .5, T.hop1[0]], [T.hop1[1] + .2, T.hop2[0]], [T.slide[1] + .2, T.hop3[0]], [T.hop4[1] + .2, T.hop5[0]], [T.slam + .6, T.hop6[0]], [T.hop8[1] + .2, T.hop9[0]], [T.hop9[1] + .4, DUR]];
      const w = waits.find(([a, b]) => t > a && t < b - .1); const wb = w ? beatBounce(t, w[0], w[1] - .1, .011) : { y: 0, sq: 1 };
      pos.y += P0.y + wb.y;
      const look = h.dir && h.air !== null ? clamp(Math.atan2(h.dir.x, h.dir.z) * .35, -.6, .6) : 0;
      const scared = t > T.slam && t < T.slam + .5 ? .7 : 1;
      bot.set({ pos, e: P0.e, hinge: P0.hinge, sq: Math.max(.3, squash(t, h.lands, h.takeoffs, h.air) * P0.sq * wb.sq * scared), yaw: look, tiltZ: t > T.slam && t < T.slam + .4 ? .25 * Math.sin((t - T.slam) * 30) * (1 - seg(t, T.slam, T.slam + .4)) : 0 });
      bot.blink((t % 2.3) < .12 || (t > T.slam - .05 && t < T.slam + .45));
    }
    // the knob rises out of the slider's print, then slides
    { const up = back(seg(t, T.knobUp, T.knobUp + .3), 2); knob.visible = t >= T.knobUp; knob.scale.set(1, Math.max(.01, up), 1); knob.position.copy(knobAt(t)).setY(TOP + .009 * up); knob.rotation.y = CARDS.console.yaw; }
    // the star: pops out of its print on «Astra», rises and glows, turning slowly
    { const P = pop(t, T.star, .4, .05), rise = eo(seg(t, T.star + .2, T.star + 1.2)), base = at('console', 60, 70);
      star.set({ pos: base.clone().add(V(0, P.y + .05 * rise + .006 * Math.sin(t * 3) * rise, 0)), e: P.e, hinge: P.hinge, sq: P.sq, yaw: .4 * Math.sin(t * 1.2) * rise, vis: t >= T.star });
      star.mesh.material.emissive?.set(C.lemon); star.mesh.material.emissiveIntensity = .35 * rise; ctx.fx.flash = .08 * Math.max(0, 1 - Math.abs(t - T.star - .1) / .25); }
    // the debate: three speech bubbles pop up around the console and bob
    bubbles.forEach((b, k) => { const t0 = T.bubbles[k], P = pop(t, t0, .35, .04), base = at('console', [400, 300, 440][k], [-20, -50, 60][k], TOP);
      const gone = ss(seg(t, T.hop3[0] - .4, T.hop3[0]));
      b.set({ pos: base.add(V(0, P.y + .006 * Math.sin(t * 4 + k * 2), 0)), e: P.e, hinge: P.hinge, sq: P.sq, yaw: -.3 + k * .3, scale: 1 - gone, vis: t >= t0 && gone < 1 }); });
    // the pin on Riyadh; the task icons hop out of their chips and settle beside the phone
    { const P = pop(t, T.pin, .4, .06); pin.set({ pos: at('map', 166, 168).add(V(0, P.y, 0)), e: P.e, hinge: P.hinge, sq: P.sq * beatBounce(t, T.pin + .6, T.hop4[0], .006).sq, vis: t >= T.pin }); }
    icons.forEach((m, k) => { const t0 = T.icons[k], from = at('muse', 100, 285 + k * 66), to = at('muse', 330, 150 + k * 110, 0).setY(0);
      const hh = hops(t, [{ t0: t0, t1: t0 + .4, from, to, h: .08 }], from), P = pop(t, t0, .3, 0), gone = ss(seg(t, T.hop5[0] + .3, T.hop5[0] + .6));
      m.set({ pos: hh.pos, e: P.e, hinge: P.hinge, sq: squash(t, hh.lands, hh.takeoffs, hh.air) * P.sq, yaw: -.3, scale: 1 - gone, vis: t >= t0 && gone < 1 }); });
    // the warning: drops onto the poster on «تحذير», bursts its QR into pixels, then stands guard, swaying
    { const d = seg(t, T.slam - .25, T.slam), y = (1 - ei(d)) * .45, dl = t - T.slam; const sq = dl > 0 && dl < .22 ? 1 - .3 * Math.sin(Math.PI * dl / .22) * (1 - dl / .22) : 1;
      const gone = ss(seg(t, T.finale - .6, T.finale - .2));
      warn.set({ pos: at('poster', 120, 150).add(V(0, y, 0)), e: 1, hinge: 1, sq, yaw: 0, tiltX: -1.0, tiltZ: dl > .3 ? .05 * Math.sin(t * 3) : 0, scale: 1 - gone, vis: t >= T.slam - .25 && gone < 1 });
      DEB.forEach((dd, k) => { const dt = t - T.slam; if (dt < 0 || dt > 2.0) { m4.compose(V(0, -1, 0), q.identity(), V(1e-4, 1e-4, 1e-4)); debris.setMatrixAt(k, m4); return; }
        const fl = Math.min(dt, .5), p = at('poster', 120, 150).addScaledVector(dd.dir, dd.sp * fl + .04 * Math.max(0, dt - .5) * dd.sp); p.y += .02 + dd.up * fl - 1.6 * fl * fl; p.y = Math.max(TOP + .004, p.y);
        q.setFromEuler(new THREE.Euler(dt * 6 * hash(k), dt * 4, 0)); const sc = 1 - ss(seg(dt, 1.4, 2.0)); m4.compose(p, q, V(sc, sc, sc).addScalar(1e-4)); debris.setMatrixAt(k, m4); });
      debris.instanceMatrix.needsUpdate = true; }
    // the patch: green cubes run from the update card into the tower's windows, slab by slab; the windows turn green
    { const src = at('patch', 130, 90, TOP + .01);
      for (let k = 0; k < PK; k++) { const a0 = T.run[0] + k * .125, slabK = Math.floor(k / 4), dst = twAt(-.1 + (k % 4) * .06, TOWER.slab / 2 + slabK * TOWER.step, TOWER.d / 2 + .01);
        let p = null, s = 0; if (t > a0 && t < a0 + .6) { const u = seg(t, a0, a0 + .5); p = src.clone().lerp(dst, eio(u)); p.y += .1 * arc(u); s = 1 - ss(seg(t, a0 + .45, a0 + .6)); }
        m4.compose(p || V(0, -1, 0), q.identity(), V(1, 1, 1).multiplyScalar(Math.max(1e-4, p ? s : 0))); packets.setMatrixAt(k, m4); }
      packets.instanceMatrix.needsUpdate = true;
      for (let k = 0; k < 4; k++) drawWin(k, t >= T.fixes[k] ? 1 : 0, Math.floor(t * 4) % 5);
      win.forEach((w, k) => w.face.material.emissiveIntensity = t >= T.fixes[k] ? .35 + .5 * Math.max(0, 1 - (t - T.fixes[k]) / .5) : .3 + .15 * (Math.floor(t * 4) % 2)); }
    // the route dots grow in as each leg is walked, and glow in a wave at the curtain call
    dots.forEach((d, j) => { const s = back(seg(t, d.t, d.t + .15), 2); m4.compose(d.p, q.identity(), V(1, 1, 1).multiplyScalar(Math.max(1e-4, s))); routeMesh.setMatrixAt(j, m4); });
    routeMesh.instanceMatrix.needsUpdate = true; routeMesh.material.emissiveIntensity = .45 * Math.max(0, 1 - Math.abs(t - T.finale - .6) / 1.0);
    // badges
    for (const b of badges) { const p = back(seg(t, b.t0, b.t0 + .25), 2.2); b.m.visible = t >= b.t0 && t < b.t0 + 3.4; b.m.scale.setScalar(Math.max(.001, p * (1 - ss(seg(t, b.t0 + 3.1, b.t0 + 3.4))))); b.m.position.copy(b.p); b.m.face(ctx.camera); }
    // the curtain call: every stop hops once, back to front; the closing card drops into the open desk at the back; the tent folds away
    { const ST = [cd.title, tw, cd.patch, cd.qr, cd.poster, cd.map, cd.muse, cd.console, cd.feed].slice(1);
      ST.forEach((g, k) => { const d = t - (T.finale + .3 + k * .14); g.position.y = d > 0 && d < .45 ? .03 * arc(d / .45) : 0; });
      const td = T.titleDrop, land = td + .25, p = seg(t, td, land), d = t - land;
      cd.title.visible = t >= td; cd.title.position.y = (1 - ei(p)) * .6 + (d > 0 && d < .35 ? .012 * Math.sin(Math.PI * d / .35) * (1 - d / .35) : 0);
      const sq = d > 0 && d < .2 ? 1 - .25 * Math.sin(Math.PI * d / .2) : 1; cd.title.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
      tent.scale.setScalar(Math.max(.001, 1 - ss(seg(t, land, land + .3)))); tent.visible = t < land + .3;
      const pr = t - T.hop9[1]; if (pr > 0 && pr < .25) cd.title.position.y -= .004 * Math.sin(Math.PI * pr / .25); }
    rings.forEach(({ m, t: r }) => { const d = t - r, on = d > 0 && d < 1.1; m.visible = on; if (on) { m.scale.setScalar(.15 + d * .5); m.material.opacity = .55 * (1 - d / 1.1); } });
  };
}
