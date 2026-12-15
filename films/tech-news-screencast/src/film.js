// «أبرز الأخبار التقنية | 15 ديسمبر 2026» — the timeline. VO lines sit at fixed times; every visual beat hangs off a spoken
// word (W(id, word) from vo/words.json, ElevenLabs Scribe timings). Camera, scroll, the mascot «بِت», the cursor, UI state, sound events.
import { clamp, lerp, seg, ss, eio, eo, hash } from '../../../core/lib.js';
import * as M from './mascot.js';

export const VO = { v1: 1.2, v2: 8.9, v3: 26.3, v4: 40.6, v5: 59.4 };
export const DUR = 66.0;
export const B = .6;                                   // 100 BPM
let WORDS = {}, OFF = {};
export const setOff = o => { OFF = o; };
const nrm = s => s.replace(/[^ء-ي0-9a-zA-Z]/g, '');
export const W = (id, word, n = 0) => { let k = 0; for (const [w, a] of WORDS[id]) if (nrm(w) === nrm(word) && k++ === n) return +(VO[id] + a).toFixed(3); throw new Error(`no ${word} in ${id}`); };
export const WE = (id, word, n = 0) => { let k = 0; for (const [w, , b] of WORDS[id]) if (nrm(w) === nrm(word) && k++ === n) return +(VO[id] + b).toFixed(3); throw new Error(`no ${word} in ${id}`); };
export const VEND = id => VO[id] + WORDS[id][WORDS[id].length - 1][2];

export const EV = [];
const ev = (t, type, o = {}) => EV.push({ t: +t.toFixed(3), type, ...o });

// ───────── camera: [x, y] world point placed at screen (540, sy), zoom z ≥ 1; moves chain continuously
const EASE = { eio, ss, eo, whip: x => { x = clamp(x); return x < .5 ? 16 * x ** 5 : 1 - (-2 * x + 2) ** 5 / 2; } };
const CAM0 = { x: 540, y: 640, z: 1.25, sy: 800 }, MOVES = [], SMOVES = [];
const cam = (t0, d, to, e = 'eio') => MOVES.push({ t0, d, to: { sy: 800, ...to }, e });
const clampCam = ([cx, cy, z]) => [clamp(cx, 540 / z, 1080 - 540 / z), clamp(cy, 800 / z, 1920 - 1120 / z), z];
export function camAt(t) {
  let x = CAM0.x, y = CAM0.y - (CAM0.sy - 800) / CAM0.z, lz = Math.log(CAM0.z);
  for (const m of MOVES) { if (t <= m.t0) break; const p = EASE[m.e]((t - m.t0) / m.d), z = m.to.z;
    x = lerp(x, m.to.x, p); y = lerp(y, m.to.y - (m.to.sy - 800) / z, p); lz = lerp(lz, Math.log(z), p); }
  return clampCam([x + Math.sin(t * .7) * 1.1, y + Math.sin(t * .53 + 1) * .9, Math.exp(lz)]);
}
// ───────── feed scroll: bring element `key` to viewport y `vy` (px from the feed's top edge)
const scrollTo = (t0, d, key, vy, e = 'eio') => SMOVES.push({ t0, d, key, vy, e });
export function scrollAt(t) {
  let v = 0;
  for (const m of SMOVES) { if (t <= m.t0) break; const p = EASE[m.e]((t - m.t0) / m.d); v = lerp(v, (OFF[m.key] || 0) - m.vy, p); }
  return Math.max(0, v);
}

// ───────── the mascot
class Actor {
  constructor(px = 7) { this.px = px; this.segs = []; this.jumps = []; }
  add(s) { this.segs.push(s); return this; }
  stand(t0, t1, at, o = {}) { return this.add({ k: 'stand', t0, t1, at, ...o }); }
  walk(t0, t1, from, to, o = {}) { for (let t = t0 + .05; t < t1; t += .11) ev(t, 'step'); return this.add({ k: 'walk', t0, t1, from, to, ...o }); }
  jump(t0, t1, from, to, h = 110, o = {}) { this.jumps.push({ t0, t1, big: o.big }); ev(t0 - .02, 'jump', { d: t1 - t0 }); ev(t1, 'land', { v: o.big ? 1 : .6 }); return this.add({ k: 'jump', t0, t1, from, to, h, ...o }); }
  ride(t0, t1, at, o = {}) { return this.add({ k: 'stand', t0, t1, at, still: true, ...o }); }
  hide(t0, t1) { return this.add({ k: 'hide', t0, t1 }); }
  seg(t) { let s = null; for (const x of this.segs) { if (x.t0 <= t && t < x.t1) return x; if (x.t0 <= t) s = x; } return s; }
  eval(t, A) {
    const s = this.seg(t); if (!s || s.k === 'hide') return null;
    const px = this.px, P = f => typeof f === 'function' ? f(A, t) : f;
    let pos, legs = 'stand', flip = s.flip || false, sq = 0, rot = 0, arms = 'down', eyes = 'n', mouth = 'n';
    if (s.k === 'stand') pos = P(s.at);
    if (s.k === 'walk') { const a = P(s.from), b = P(s.to); const p = ss(seg(t, s.t0, s.t1)); pos = { x: lerp(a.x, b.x, p), y: lerp(a.y, b.y, p) }; legs = Math.floor(t * 9) % 2 ? 'walkA' : 'walkB'; flip = b.x < a.x; }
    if (s.k === 'jump') { const a = P(s.from), b = P(s.to), p = seg(t, s.t0, s.t1), ap = Math.min(a.y, b.y) - s.h, cy = 2 * ap - (a.y + b.y) / 2;
      pos = { x: lerp(a.x, b.x, p), y: (1 - p) ** 2 * a.y + 2 * (1 - p) * p * cy + p * p * b.y }; legs = 'tuck'; arms = 'up';
      flip = b.x < a.x - 2 ? true : b.x > a.x + 2 ? false : flip; sq = p < .5 ? -.22 * (1 - p * 2) : -.1 * (p * 2 - 1); }
    if (!pos) return null;
    for (const j of this.jumps) {
      if (t >= j.t0 - .14 && t < j.t0) sq = Math.max(sq, .28 * ss(seg(t, j.t0 - .14, j.t0)));
      if (t >= j.t1 && t < j.t1 + .24) { const k = seg(t, j.t1, j.t1 + .24); sq = (j.big ? .4 : .32) * (1 - k) * Math.cos(k * 7); }
    }
    if (s.k === 'stand' && !s.still) { const bp = ((t % B) + B) % B; if (bp < .12) sq += .06 * Math.sin(bp / .12 * Math.PI); }
    const bl = Math.floor(t / 2.7), bt = t - bl * 2.7 - hash(bl * 3.7) * 1.8; if (bt > 0 && bt < .1) eyes = 'blink';
    const V = (f, d) => f === undefined ? d : typeof f === 'function' ? f(t) : f;
    if (s.eyes) { const e = V(s.eyes); if (e && !(eyes === 'blink' && 'nlr'.includes(e))) eyes = e; }
    arms = V(s.arms, arms); mouth = V(s.mouth, mouth); if (s.legs) legs = s.legs; if (s.flipTo !== undefined) flip = V(s.flipTo);
    if (s.sq) sq += s.sq(t);
    const x = Math.round(pos.x / (px / 2)) * (px / 2);
    return { x, y: pos.y, px, flip, sq, rot, legs, arms, eyes, mouth, op: 1, shadow: s.k === 'jump' ? 0 : 1, seg: s };
  }
}

// ───────── cursor (the user)
class Cursor {
  constructor() { this.moves = []; this.clicks = []; this.vis = []; }
  show(t0, t1) { this.vis.push([t0, t1]); return this; }
  move(t0, t1, to, arc = 40) { this.moves.push({ t0, t1, to, arc }); return this; }
  click(t) { this.clicks.push(t); ev(t, 'click'); return this; }
  eval(t, A) {
    let op = 0; for (const [a, b] of this.vis) op = Math.max(op, Math.min(seg(t, a, a + .15), 1 - seg(t, b - .2, b)));
    if (op <= 0) return null;
    let p = null, prev = null;
    for (const m of this.moves) { const to = m.to(A, t); if (t < m.t0) break;
      if (!prev) { p = to; prev = to; continue; }
      const k = seg(t, m.t0, m.t1), e = eio(k), from = prev, dx = to.x - from.x, dy = to.y - from.y, L = Math.hypot(dx, dy) || 1;
      p = { x: lerp(from.x, to.x, e) - dy / L * m.arc * Math.sin(Math.PI * e), y: lerp(from.y, to.y, e) + dx / L * m.arc * Math.sin(Math.PI * e), sp: Math.abs(Math.sin(Math.PI * k)) * L / (m.t1 - m.t0) };
      prev = k >= 1 ? to : from; if (k < 1) break; }
    if (!p) return null;
    let sc = 1, ring = 0; for (const c of this.clicks) { if (t >= c && t < c + .1) sc = .82; if (t >= c && t < c + .45) ring = seg(t, c, c + .45); }
    return { ...p, op, sc, ring };
  }
}

const at = (key, fx = .5, fy = 0, dx = 0, dy = 0) => A => { const p = A(key, fx, fy); return p ? { x: p.x + dx, y: p.y + dy } : { x: 540, y: 900 }; };
const pt = (x, y) => () => ({ x, y });

export const T = {}, SUBS = [], WIPES = [];
export let ACT, CUR;
export function build(words, off) {
  WORDS = words; OFF = off || {}; EV.length = 0; MOVES.length = 0; SMOVES.length = 0; SUBS.length = 0; WIPES.length = 0;
  ACT = new Actor(7); CUR = new Cursor();
  const a = ACT;
  for (const id of Object.keys(VO)) ev(VO[id], 'vo', { id });

  // subtitles (seconds from each line's start), Latin names as written
  const CUE = {
    v1: [[0.07, 2.36, 'أبرز الأخبار التقنية لهذا اليوم،'], [2.48, 6.08, 'الخامس عشر من ديسمبر 2026']],
    v2: [[0, 3.52, 'البداية من غوغل، التي أطلقت وكيلها الذكي'], [3.6, 5.36, 'Gemini Agent مجاناً'], [5.44, 9.08, 'في أمريكا وكندا وأستراليا وكوريا الجنوبية؛'],
      [9.36, 13.04, 'يلخّص يومك، وينبّهك إلى الرسائل العاجلة،'], [13.12, 16.08, 'ويتصل بالشركات ليحجز مواعيدك.']],
    v3: [[0, 3.68, 'وفي الصين، وصلت ميزات Apple Intelligence أخيراً'], [3.84, 6.92, 'مع تحديث iOS 27.3،'], [7.12, 10.16, 'بالاعتماد على نموذج Qwen من علي بابا،'], [10.24, 12.88, 'فيما تتأخر نسخة Siri الجديدة.']],
    v4: [[0.2, 2.88, 'أما في سنغافورة، فكشف مطار تشانغي'], [2.96, 5.92, 'عن اختراق طال بيانات جوازات وحجوزات'], [6.0, 8.92, 'نحو 1.7 مليون مسافر،'],
      [9.12, 12.24, 'دون بيانات بطاقات أو حسابات بنكية،'], [12.36, 15.52, 'محذّراً من رسائل احتيال تنتحل صفة المطار'], [15.84, 17.28, 'وشركات الطيران.']],
    v5: [[0.08, 3.6, 'تابع الحساب ليصلك جديد التقنية يومياً.']],
  };
  for (const [id, cs] of Object.entries(CUE)) cs.forEach(([s, e, text], i) => {
    const nx = cs[i + 1] ? VO[id] + cs[i + 1][0] - .02 : 1e9;
    SUBS.push({ t0: +(VO[id] + s - .05).toFixed(3), t1: +Math.min(nx, Math.max(VO[id] + e + .3, VO[id] + s + 1.8)).toFixed(3), text });
  });

  // ═════ 0. the notification → the app opens → «بِت» lands on the title (0–7.4)
  T.toastIn = .35; ev(T.toastIn, 'toast');
  T.pop = .95; ev(T.pop, 'pop', { k: 0 });
  T.click0 = W('v1', 'اليوم') + .02; T.open = T.click0 + .12; ev(T.open, 'winopen');
  T.title = W('v1', 'ديسمبر'); T.date = W('v1', 'وعشرين');
  a.hide(0, T.pop)
    .stand(T.pop, T.open + .15, at('toast', .78, 0), { eyes: t => t < T.click0 - .6 ? 'n' : 'd', arms: t => t < T.pop + .6 ? 'wave' : 'down', mouth: 'smile' })
    .jump(T.open + .15, T.title, at('toast', .78, 0), at('h1w2', .5, 0, 0, 6), 160, { big: 1 })
    .stand(T.title, W('v1', 'ألفين') - .05, at('h1w2', .5, 0, 0, 6), { eyes: 'happy', mouth: 'smile', arms: t => t < T.title + .5 ? 'up' : 'down' })
    .jump(W('v1', 'ألفين') - .05, T.date, at('h1w2', .5, 0, 0, 6), at('date', .5, 0, 0, 2), 90)
    .stand(T.date, 7.55, at('date', .5, 0, 0, 2), { eyes: t => t < 6.8 ? 'n' : 'r' });
  CUR.show(1.7, T.open + .55).move(1.7, 1.71, pt(760, 900)).move(2.0, T.click0 - .05, at('toast', .3, .62), 60).click(T.click0);
  cam(T.open - .1, 1.2, { x: 540, y: 820, z: 1.0 }, 'eio');

  // ═════ 01 Google (7.45–25.1)
  T.w1 = 7.45; WIPES.push({ t0: T.w1, d: 1.25, no: '01', nm: 'غوغل' }); ev(T.w1, 'wipe');
  const cov1 = T.w1 + .62;
  scrollTo(cov1, .02, 'card1', 16); cam(cov1, .02, { x: 540, y: 820, z: 1.0 });
  T.google = W('v2', 'غوغل'); T.agent = W('v2', 'جيميناي'); T.free = W('v2', 'مجاناً');
  T.chips = ['أمريكا', 'وكندا', 'وأستراليا', 'وكوريا'].map(w => W('v2', w));
  T.rA = W('v2', 'يلخّص'); T.rB = W('v2', 'وينبّهك'); T.flag = W('v2', 'العاجلة'); T.rC = W('v2', 'ويتصل'); T.booked = W('v2', 'مواعيدك');
  a.hide(7.55, cov1 + .05)
    .stand(cov1 + .05, T.google - .3, at('tag1', .5, 0), { eyes: 'l' })
    .jump(T.google - .3, T.google + .05, at('tag1', .5, 0), at('h2a', .45, 0, 0, 4), 90)
    .stand(T.google + .05, T.free - .38, at('h2a', .45, 0, 0, 4), { eyes: t => t < T.agent ? 'n' : 'l' })
    .jump(T.free - .38, T.free, at('h2a', .45, 0, 0, 4), at('free', .5, 0), 80)
    .stand(T.free, T.chips[0] - .34, at('free', .5, 0), { arms: t => t < T.free + .5 ? 'up' : 'down', eyes: 'happy', mouth: 'smile' });
  let prev = at('free', .5, 0);
  T.chips.forEach((tc, i) => { const to = at('chip' + i, .5, 0); a.jump(tc - .32, tc, prev, to, 70); a.stand(tc, (T.chips[i + 1] || T.rA) - .32, to, { eyes: 'd' }); prev = to; ev(tc, 'chip', { i }); });
  a.jump(T.rA - .32, T.rA + .02, prev, at('r1a', .3, 0), 90)
    .stand(T.rA + .02, T.rB + .5, at('r1a', .3, 0), { eyes: 'd' })
    .jump(T.rB + .5, T.flag - .02, at('r1a', .3, 0), at('r1b', .32, 0), 70)
    .stand(T.flag - .02, T.rC + .05, at('r1b', .32, 0), { arms: t => t < T.flag + 1.1 ? 'up' : 'down', eyes: t => t < T.flag + 1.1 ? 'wide' : 'n', mouth: t => t < T.flag + 1.1 ? 'o' : 'n' })
    .jump(T.rC + .05, T.rC + .42, at('r1b', .32, 0), at('r1c', .32, 0), 70)
    .stand(T.rC + .42, T.booked, at('r1c', .32, 0), { eyes: 'r' })
    .stand(T.booked, 25.6, at('r1c', .32, 0), { arms: t => t < T.booked + .9 ? 'up' : 'down', eyes: 'happy', mouth: 'smile' });
  ev(T.free, 'pop', { k: 2 }); ev(T.rA, 'row'); ev(T.rB, 'row'); ev(T.flag, 'flag'); ev(T.rC, 'row');
  for (let t = T.rC + .3; t < T.booked - .3; t += 1.0) ev(t, 'ring');
  ev(T.booked, 'ding');
  cam(T.agent - .2, 1.6, { x: 560, y: 500, z: 1.12, sy: 640 });                          // on the headline and the badge
  cam(T.chips[0] - .5, 1.2, { x: 560, y: 650, z: 1.18, sy: 700 });                      // the chips
  scrollTo(T.rA - .7, 1.0, 'panel1', 120); cam(T.rA - .7, 1.0, { x: 540, y: 620, z: 1.12, sy: 760 });   // the panel

  // ═════ 02 Apple (25.15–39.2)
  T.w2 = 25.15; WIPES.push({ t0: T.w2, d: 1.25, no: '02', nm: 'آبل' }); ev(T.w2, 'wipe');
  const cov2 = T.w2 + .62;
  scrollTo(cov2, .02, 'card2', 16); cam(cov2, .02, { x: 540, y: 820, z: 1.0 });
  T.apple = W('v3', 'آبل'); T.upd = W('v3', 'تحديث'); T.p1 = WE('v3', 'ثلاثة'); T.qwen = W('v3', 'كوين'); T.siri = W('v3', 'تتأخر'); T.siri2 = W('v3', 'سيري');
  T.feat = [T.p1 + .12, T.p1 + .4, T.p1 + .68];
  a.hide(25.6, cov2 + .05)
    .stand(cov2 + .05, T.apple - .3, at('tag2', .5, 0), { eyes: 'l' })
    .jump(T.apple - .3, T.apple + .05, at('tag2', .5, 0), at('h2b', .3, 0, 0, 4), 90)
    .stand(T.apple + .05, T.upd - .35, at('h2b', .3, 0, 0, 4), { eyes: 'd' })
    .jump(T.upd - .35, T.upd + .1, at('h2b', .3, 0, 0, 4), at('bar', .97, 0, 0, 2), 90)
    .ride(T.upd + .1, T.p1, at('fill', 0, 0, 0, 2), { legs: 'walkA', eyes: 'l', flipTo: true, sq: t => .05 * Math.sin(t * 30) })
    .stand(T.p1, T.qwen - .4, at('fill', 0, 0, 0, 2), { arms: t => t < T.p1 + .7 ? 'up' : 'down', eyes: 'happy', mouth: 'smile' })
    .stand(T.qwen - .4, T.siri - .34, at('fill', 0, 0, 0, 2), { eyes: 'd', arms: t => t > T.qwen && t < T.qwen + .6 ? 'up' : 'down' })
    .jump(T.siri - .34, T.siri + .08, at('fill', 0, 0, 0, 2), at('siri', .2, 0), 70)
    .stand(T.siri + .08, 39.6, at('siri', .2, 0), { eyes: t => t < T.siri2 ? 'd' : 'u', arms: t => t > T.siri2 - .1 && t < T.siri2 + 1.4 ? 'shrug' : 'down', mouth: 'flat' });
  for (let t = T.upd + .2; t < T.p1; t += .22) ev(t, 'tick');
  ev(T.p1, 'ding', { soft: 1 }); T.feat.forEach((t, i) => ev(t, 'chip', { i: i + 1 })); ev(T.qwen, 'pop', { k: 3 }); ev(T.siri, 'row', { dim: 1 });
  cam(T.apple - .2, 1.4, { x: 540, y: 480, z: 1.12, sy: 560 });
  cam(T.upd - .3, 1.2, { x: 560, y: 640, z: 1.2, sy: 620 });
  scrollTo(T.p1 - .2, 1.0, 'upd', 40); cam(T.p1 - .2, 1.2, { x: 540, y: 700, z: 1.08, sy: 760 });

  // ═════ 03 Changi (39.3–58)
  T.w3 = 39.3; WIPES.push({ t0: T.w3, d: 1.25, no: '03', nm: 'مطار تشانغي' }); ev(T.w3, 'wipe');
  const cov3 = T.w3 + .62;
  scrollTo(cov3, .02, 'card3', 16); cam(cov3, .02, { x: 540, y: 820, z: 1.0 });
  T.breach = W('v4', 'اختراق'); T.l1 = W('v4', 'جوازات'); T.l2 = W('v4', 'وحجوزات'); T.mil = W('v4', 'مليون'); T.cnt1 = WE('v4', 'مسافر');
  T.safe = W('v4', 'دون'); T.safe1 = WE('v4', 'بنكية'); T.sms = W('v4', 'رسائل'); T.stamp = W('v4', 'احتيال'); T.tip = W('v4', 'المطار');
  a.hide(39.6, cov3 + .05)
    .stand(cov3 + .05, T.breach, at('tag3', .5, 0), { eyes: 'l' })
    .stand(T.breach, T.mil - .4, at('tag3', .5, 0), { eyes: t => t < T.l1 ? 'wide' : 'd', mouth: 'o', arms: t => t < T.l1 ? 'up' : 'down' })
    .jump(T.mil - .4, T.mil, at('tag3', .5, 0), at('counter', .45, 0), 90)
    .stand(T.mil, T.sms - .1, at('counter', .45, 0), { eyes: t => t < T.safe ? 'wide' : 'happy', mouth: t => t < T.safe ? 'o' : 'smile' })
    .jump(T.sms - .1, T.stamp, at('counter', .45, 0), at('sms', .22, 0), 120, { big: 1 })
    .stand(T.stamp, T.tip, at('sms', .22, 0), { eyes: 'n', mouth: 'flat', arms: t => t < T.stamp + .5 ? 'up' : 'down', sq: t => t > T.stamp && t < T.stamp + .3 ? .1 * Math.sin((t - T.stamp) * 30) : 0 })
    .stand(T.tip, 58.2, at('sms', .22, 0), { eyes: 'd' });
  ev(T.breach, 'alarm'); ev(T.l1, 'bad'); ev(T.l2, 'bad'); ev(T.mil, 'count', { d: T.cnt1 - T.mil }); ev(T.safe, 'safe');
  ev(T.sms, 'sms'); ev(T.stamp, 'stamp'); ev(T.tip, 'row');
  cam(T.breach - .3, 1.2, { x: 540, y: 470, z: 1.1, sy: 520 });
  cam(T.mil - .4, 1.0, { x: 540, y: 820, z: 1.1, sy: 760 });
  T.spot0 = T.safe + .2; T.spot1 = T.safe1 + .1;
  cam(T.spot0, 1.1, { x: 540, y: 1000, z: 1.12, sy: 720 }, 'eo');                         // push-in + vignette on the promise
  scrollTo(T.spot1 + .1, 1.0, 'sms', 120); cam(T.spot1 + .1, 1.0, { x: 540, y: 700, z: 1.08, sy: 740 });

  // ═════ outro: the feed's end card, the cursor follows, «بِت» sleeps on the button (58–66)
  T.back = 57.95; scrollTo(T.back, 1.0, 'cta', 330); ev(T.back, 'whoosh');
  cam(T.back, 1.0, { x: 540, y: 820, z: 1.12, sy: 780 });
  T.fclick = W('v5', 'تابع') + .1; T.sleep = WE('v5', 'يومياً') + .25;
  a.jump(58.2, 59.0, at('sms', .22, 0), at('cta', .14, 0), 180, { big: 1 })
    .stand(59.0, T.fclick, at('cta', .14, 0), { eyes: 'd' })
    .stand(T.fclick, T.sleep, at('cta', .14, 0), { eyes: t => t < T.fclick + 1.6 ? 'happy' : 'n', arms: t => t < T.fclick + 1.2 ? 'up' : 'down', mouth: 'smile',
      sq: t => t < T.fclick + .5 ? .14 * Math.sin((t - T.fclick) * 24) * (1 - (t - T.fclick) / .5) : 0 })
    .stand(T.sleep, DUR + 1, at('cta', .14, 0), { eyes: 'shut', mouth: 'flat', legs: 'tuck', still: true, sq: t => .04 + .03 * Math.sin(t * 3) });
  CUR.show(58.8, T.sleep - .2).move(58.8, 58.81, pt(860, 1150)).move(58.95, T.fclick - .06, at('ctab', .82, .65), 50).click(T.fclick)
    .move(T.fclick + .5, T.fclick + 1.3, at('ctab', 1.15, 1.4), 30);
  ev(T.fclick, 'follow'); ev(T.sleep, 'sleep');
}

// ───────── UI state at time t
export function state(t) {
  const S = { scroll: scrollAt(t) };
  S.toastIn = eo(seg(t, T.toastIn, T.toastIn + .4)); S.toast = Math.min(seg(t, T.toastIn, T.toastIn + .2), 1 - seg(t, T.open, T.open + .3)); S.toastPress = t > T.click0 && t < T.click0 + .12;
  S.win = eo(seg(t, T.open, T.open + .5));
  S.ix = t < T.w1 + .62 || t >= T.back + .5 ? -1 : t < T.w2 + .62 ? 0 : t < T.w3 + .62 ? 1 : 2;
  S.c1 = { free: eo(seg(t, T.free, T.free + .25)), chips: T.chips.reduce((n, tc) => n + eo(seg(t, tc - .05, tc + .2)), 0),
    rows: [seg(t, T.rA, T.rA + .3), seg(t, T.rB, T.rB + .3), seg(t, T.rC, T.rC + .3)], flag: eo(seg(t, T.flag, T.flag + .2)), call: t >= T.booked ? 2 : t >= T.rC + .25 ? 1 : 0 };
  S.c2 = { prog: ss(seg(t, T.upd + .15, T.p1)), feats: T.feat.reduce((n, tf) => n + eo(seg(t, tf, tf + .22)), 0), qwen: eo(seg(t, T.qwen, T.qwen + .25)), siri: seg(t, T.siri, T.siri + .3) };
  S.c3 = { show: seg(t, T.mil - .3, T.mil), rows: [t >= T.l1, t >= T.l2], count: eo(seg(t, T.mil, T.cnt1)), safe: seg(t, T.safe, T.safe + .3), sms: eo(seg(t, T.sms, T.sms + .3)),
    stamp: seg(t, T.stamp, T.stamp + .15), tip: seg(t, T.tip, T.tip + .3) };
  S.follow = t >= T.fclick; S.hover = t > T.fclick - .5 && t < T.fclick;
  S.dim = .5 * ss(seg(t, T.sleep + .3, T.sleep + 1.8));
  return S;
}

// ───────── HUD state
export function hud(t) {
  const H = {};
  const cap = SUBS.find(s => t >= s.t0 && t < s.t1);
  if (cap) H.cap = { text: cap.text, op: Math.min(seg(t, cap.t0, cap.t0 + .12), 1 - seg(t, cap.t1 - .12, cap.t1)) };
  for (const w of WIPES) if (t >= w.t0 && t < w.t0 + w.d) H.wipe = { p: (t - w.t0) / w.d, no: w.no, nm: w.nm };
  const ch = [...WIPES].reverse().find(w => t >= w.t0 + w.d * .7);
  if (false && ch) H.chap = { no: ch.no, nm: ch.nm, op: seg(t, ch.t0 + w_d(ch) * .7, ch.t0 + w_d(ch) * .7 + .3) };
  if (t > T.spot0 && t < T.spot1 + .6) H.spot = { key: 'safe', op: Math.min(seg(t, T.spot0, T.spot0 + .5), 1 - seg(t, T.spot1 + .1, T.spot1 + .6)) };
  H.fade = Math.max(1 - eo(seg(t, 0, .5)), seg(t, DUR - .8, DUR));
  return H;
}
const w_d = w => w.d;

// pixel props around the mascot (world coords)
export function props(t, c) {
  if (!c) return '';
  let h = ''; const top = c.y - 14 * c.px, px = 6;
  if (t > T.pop && t < T.pop + .5) { const k = seg(t, T.pop, T.pop + .5); h += M.SPARK(c.x - 70 - k * 20, top + 10 - k * 20, px, M.BULB, 1 - k) + M.SPARK(c.x + 70 + k * 20, top - k * 20, 5, M.BULB, 1 - k); }
  if (t > T.title && t < T.title + .6) { const k = seg(t, T.title, T.title + .6); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + .4; h += M.SPARK(c.x + Math.cos(a) * (40 + k * 70), c.y - 50 + Math.sin(a) * (30 + k * 50), 5, i % 2 ? M.BULB : M.BODY, 1 - k); } }
  if (t > T.free && t < T.free + .6) { const k = seg(t, T.free, T.free + .6); h += M.SPARK(c.x - 80, top - k * 30, 6, '#22A06B', 1 - k) + M.SPARK(c.x + 80, top - 10 - k * 30, 5, '#22A06B', 1 - k); }
  if (t > T.flag && t < T.rC + .05) h += M.FLAG(c.x + 54, top - 34, 6, Math.min(1, seg(t, T.flag, T.flag + .1)));
  if (t > T.rC + .45 && t < T.booked) h += M.PHONE(c.x + 60, top - 20, 6) + M.DOTS(c.x - 100, top - 10, 6, 1 + Math.floor((t - T.rC) * 3) % 3);
  if (t > T.booked && t < T.booked + 1.0) h += M.CHECK(c.x + 56, top - 36, 7, 1 - seg(t, T.booked + .7, T.booked + 1));
  if (t > T.p1 && t < T.p1 + .7) { const k = seg(t, T.p1, T.p1 + .7); h += M.SPARK(c.x - 70 - k * 20, top - k * 25, 6, M.BULB, 1 - k) + M.SPARK(c.x + 70 + k * 20, top - 10 - k * 25, 5, M.BULB, 1 - k); }
  if (t > T.siri2 && t < T.siri2 + 1.4) h += M.DOTS(c.x + 60, top - 20, 6, 1 + Math.floor((t - T.siri2) * 3) % 3);
  if (t > T.breach && t < T.l1) h += M.BANG(c.x + 50, top - 70, 6);
  if (t > T.mil && t < T.cnt1 + .3) h += M.BANG(c.x + 58, top - 60, 5, 1 - seg(t, T.cnt1, T.cnt1 + .3));
  if (t > T.safe + .1 && t < T.safe1) { const k = ((t - T.safe) * .8) % 1; h += M.HEART(c.x + 50, top - 10 - k * 40, 5, 1 - k); }
  if (t > T.stamp && t < T.stamp + .5) { const k = seg(t, T.stamp, T.stamp + .5); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; h += M.SPARK(c.x + Math.cos(a) * (40 + k * 70), c.y - 30 + Math.sin(a) * (20 + k * 40), 4, '#E5484D', 1 - k); } }
  if (t > T.fclick && t < T.fclick + .9) { const k = seg(t, T.fclick, T.fclick + .9); h += M.HEART(c.x + 46 + k * 10, top - 10 - k * 50, 5, 1 - k * k) + M.SPARK(c.x - 70, top - k * 30, 5, M.BULB, 1 - k); }
  if (t > T.sleep) { for (let i = 0; i < 3; i++) { const k = ((t - T.sleep) * .45 + i / 3) % 1; h += M.ZZZ(c.x + 40 + k * 50, top - k * 90, 4 + i, Math.min(1, seg(t, T.sleep, T.sleep + .4)) * Math.sin(Math.PI * k)); } }
  return h;
}
