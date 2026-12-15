import { clamp, seg, eo, hash } from '../../../core/lib.js';
import * as UI from './ui.js';
import * as M from './mascot.js';
import * as FM from './film.js';

const Q = new URLSearchParams(location.search), NOSUBS = Q.has('nosubs');
const world = document.getElementById('world'), spr = document.getElementById('spr'), hudEl = document.getElementById('hud');
const mbw = document.getElementById('mbw'), mbg = document.getElementById('mbg');
const SX = 540, SY = 800;

const words = await (await fetch('vo/words.json')).json();
await document.fonts.load('700 40px AR'); await document.fonts.load('400 40px AR'); await document.fonts.load('500 40px AR'); await document.fonts.load('800 40px AR');
await document.fonts.load('700 40px IN'); await document.fonts.load('600 40px JB');
FM.build(words, {});

// measure every anchor's offset inside the feed once (layout never changes with state)
{
  const S = FM.state(FM.DUR - 1); S.scroll = 0; S.win = 1; S.dim = 0;
  world.style.transform = 'none'; world.innerHTML = UI.app(S);
  const fin = world.querySelector('.fin'), f0 = fin.getBoundingClientRect().top, off = {};
  for (const el of fin.querySelectorAll('[data-a]')) off[el.dataset.a] = el.getBoundingClientRect().top - f0;
  FM.setOff(off); window.OFF = off;
}
window.DUR = FM.DUR;
window.EV = FM.EV.slice().sort((a, b) => a.t - b.t);
window.SUBS = FM.SUBS;
window.T = FM.T;

let CAM = [SX, SY, 1];
const tf = ([cx, cy, z]) => `translate(${SX}px,${SY}px) scale(${z}) translate(${-cx}px,${-cy}px)`;
function render(t) {
  const S = FM.state(t), cam = FM.camAt(t), [cx, cy, z] = cam; CAM = cam;
  world.innerHTML = UI.desk(S) + UI.toast(S) + UI.app(S);
  world.style.transform = spr.style.transform = tf(cam);
  const cache = {};
  const A = (key, fx = .5, fy = 0) => { const el = key in cache ? cache[key] : (cache[key] = world.querySelector(`[data-a="${key}"]`));
    if (!el) return null; const r = el.getBoundingClientRect();
    return { x: (r.left + r.width * fx - SX) / z + cx, y: (r.top + r.height * fy - SY) / z + cy, w: r.width / z, h: r.height / z }; };
  // motion blur from camera + scroll speed, on the untransformed wrapper, only on whips
  const dt = 1 / 24, [px, py, pz] = FM.camAt(t - dt), ds = (S.scroll - FM.scrollAt(t - dt)) * z;
  const vx = (cx - px) * z, vy = (cy - py) * z + ds;
  const bx = Math.min(30, Math.max(0, Math.abs(vx) - 30) * .25), by = Math.min(40, Math.max(0, Math.abs(vy) - 30) * .25);
  mbg.setAttribute('stdDeviation', `${bx.toFixed(2)} ${by.toFixed(2)}`); mbw.style.filter = bx > .6 || by > .6 ? 'url(#mb)' : '';
  // the mascot, its props, landing dust, the cursor
  let h = '';
  const c = FM.ACT.eval(t, A);
  if (c) {
    h += M.sprite(c) + FM.props(t, c);
    for (const j of FM.ACT.jumps) if (t >= j.t1 && t < j.t1 + .4) { const L = FM.ACT.eval(j.t1 + .001, A); if (L) h += M.dust(L.x, L.y, seg(t, j.t1, j.t1 + .4), 5, 6, j.t1 * 10); }
  }
  const cu = FM.CUR.eval(t, A);
  if (cu) {
    if (cu.ring > 0) h += `<div class="ring" style="left:${cu.x - 26 * cu.ring - 4}px;top:${cu.y - 26 * cu.ring - 4}px;width:${52 * cu.ring + 8}px;height:${52 * cu.ring + 8}px;opacity:${(1 - cu.ring) * .8};border-width:${3 / z}px"></div>`;
    h += cursorSvg(cu.x, cu.y, cu.sc, cu.op, z);
  }
  spr.innerHTML = h;
  hud(FM.hud(t), t, A, z, cx, cy);
}
const cursorSvg = (x, y, sc, op, z) => { const s = 2.2 * sc / z;
  return `<svg style="position:absolute;left:${x - 2 * s}px;top:${y - 2 * s}px;opacity:${op};filter:drop-shadow(0 ${2 / z}px ${3 / z}px rgba(0,0,0,.3))" width="${22 * s}" height="${30 * s}" viewBox="0 0 22 30"><path d="M2 2 L2 24 L7.5 18.5 L11 27 L15 25.2 L11.6 17 L19 17 Z" fill="#000" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>`; };

function hud(H, t, A, z, cx, cy) {
  let h = '';
  const scr = p => ({ x: (p.x - cx) * z + SX, y: (p.y - cy) * z + SY });
  if (H.spot) { const p = A(H.spot.key, .5, .5); if (p) { const s = scr(p), rx = p.w * z * .62 + 60, ry = p.h * z * .9 + 70;
    h += `<div class="spot" style="opacity:${H.spot.op.toFixed(3)};background:radial-gradient(ellipse ${rx}px ${ry}px at ${s.x}px ${s.y}px, transparent 70%, rgba(14,16,22,.62) 100%)"></div>`; } }
  if (H.chap && !H.wipe) h += `<div class="chap" style="opacity:${H.chap.op.toFixed(3)}"><b>${H.chap.no}</b>${H.chap.nm}</div>`;
  if (H.cap && !NOSUBS) h += `<div class="cap" style="opacity:${H.cap.op.toFixed(3)};transform:translateX(-50%)">${H.cap.text}</div>`;
  if (H.wipe) h += wipe(H.wipe, t);
  if (H.fade > 0) h += `<div class="fade" style="opacity:${H.fade.toFixed(3)}"></div>`;
  hudEl.innerHTML = h;
}
// chapter transition: pixel blocks sweep up from the bottom-right, the chapter number holds, then they clear the same way; a small cream «بِت» runs across
function wipe(W, t) {
  const S = 60, cols = 18, rows = 32, p = W.p; let s = '<div class="wipe">';
  const pal = ['#FF7A1A', '#F26B0F', '#FF8C33'];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const d = ((cols - c) / cols) * .3 + ((rows - r) / rows) * .45 + hash(c * 13.1 + r * 7.7) * .12;
    const a = clamp((p / .42 - d) / .18), b = clamp(((p - .55) / .42 - d) / .18), k = a * (1 - b);
    if (k <= 0) continue; const sz = S * k;
    s += `<b style="left:${c * S + (S - sz) / 2}px;top:${r * S + (S - sz) / 2}px;width:${sz + .5}px;height:${sz + .5}px;background:${pal[Math.floor(hash(c * 3.7 + r * 11.3) * 3)]}"></b>`;
  }
  const lo = clamp(Math.min((p - .3) / .12, (.82 - p) / .1));
  if (lo > 0) {
    s += `<div class="wlabel" style="opacity:${lo};transform:translateY(calc(-50% - 80px + ${(1 - lo) * 16}px))"><div class="no">${W.no}</div><div class="nm">${W.nm}</div></div>`;
    const x = 980 - p * 880;
    s += M.sprite({ x, y: 1180, px: 9, flip: true, legs: Math.floor(t * 12) % 2 ? 'walkA' : 'walkB', op: lo }).replace(/#FF7A1A/g, '#FFF4E8').replace(/#D65F08/g, '#F5D9C2');
  }
  return s + '</div>';
}
// every readable text on screen and its box (for core/render/readcheck.mjs)
window.TEXTS = t => [...world.querySelectorAll('[data-r][data-on="1"]')].map(el => { const r = el.getBoundingClientRect();
  return { id: el.dataset.r, text: (el.querySelector(":scope > div") || el).textContent.trim(), x0: r.left, y0: r.top, x1: r.right, y1: r.bottom }; });
window.render = render;
render(+(Q.get('t') || 0));
window.READY = true;
