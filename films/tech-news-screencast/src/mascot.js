// «بِت» (Bit): the Mojaz app's editor, an original 16×14 square-pixel character. Props share its pixel grid.
export const BODY = '#FF7A1A', SHADE = '#D65F08', EYE = '#1B1D24', BULB = '#FFD23F';

// pose → [[col, row, colour]]
export function grid({ eyes = 'n', arms = 'down', legs = 'stand', mouth = 'n' } = {}) {
  const P = new Map(), put = (c, r, v = BODY) => P.set(c + ',' + r, v);
  // body: 12×9, corners cut
  for (let r = 3; r <= 11; r++) for (let c = 2; c <= 13; c++) {
    if ((r === 3 || r === 11) && (c === 2 || c === 13)) continue;
    put(c, r, r === 11 ? SHADE : BODY);
  }
  // antenna + bulb
  put(7, 2, SHADE); put(7, 1, SHADE); put(7, 0, BULB); put(8, 0, BULB); put(8, 1, BULB);
  // arms
  if (arms === 'up') for (const r of [3, 4, 5]) { put(0, r); put(1, r); put(14, r); put(15, r); }
  else if (arms === 'wave') { for (const r of [7, 8]) { put(0, r); put(1, r); } for (const r of [3, 4, 5]) { put(14, r); put(15, r); } }
  else if (arms === 'shrug') { put(0, 5); put(1, 6); put(0, 4); put(15, 5); put(14, 6); put(15, 4); }
  else if (arms !== 'tuck') for (const r of [7, 8]) { put(0, r); put(1, r); put(14, r); put(15, r); }
  // legs
  const L = { stand: [[4, 2], [5, 2], [10, 2], [11, 2]], walkA: [[4, 2], [5, 2], [10, 1], [11, 1]], walkB: [[4, 1], [5, 1], [10, 2], [11, 2]],
    tuck: [[4, 1], [5, 1], [10, 1], [11, 1]], none: [] }[legs];
  for (const [c, h] of L) for (let r = 12; r < 12 + h; r++) put(c, r, SHADE);
  // eyes (2 px tall), looking direction shifts them
  const E = { n: [[5, 5], [5, 6], [10, 5], [10, 6]], l: [[4, 5], [4, 6], [9, 5], [9, 6]], r: [[6, 5], [6, 6], [11, 5], [11, 6]],
    u: [[5, 4], [5, 5], [10, 4], [10, 5]], d: [[5, 6], [5, 7], [10, 6], [10, 7]], blink: [[5, 6], [10, 6]],
    happy: [[4, 6], [5, 5], [6, 6], [9, 6], [10, 5], [11, 6]], wide: [[5, 4], [5, 5], [5, 6], [6, 4], [6, 5], [6, 6], [9, 4], [9, 5], [9, 6], [10, 4], [10, 5], [10, 6]],
    shut: [[4, 6], [5, 6], [6, 6], [9, 6], [10, 6], [11, 6]] }[eyes];
  for (const [c, r] of E) put(c, r, EYE);
  if (eyes === 'wide') { put(5, 4, '#fff'); put(9, 4, '#fff'); }
  // mouth
  if (mouth === 'smile') { put(6, 9, EYE); put(7, 9, EYE); put(8, 9, EYE); put(9, 9, EYE); put(5, 8, EYE); put(10, 8, EYE); }
  else if (mouth === 'o') { put(7, 8, EYE); put(8, 8, EYE); put(7, 9, EYE); put(8, 9, EYE); }
  else if (mouth === 'flat') { put(7, 9, EYE); put(8, 9, EYE); }
  else { put(7, 9, EYE); put(8, 9, EYE); put(6, 8, EYE); put(9, 8, EYE); }
  return [...P].map(([k, v]) => { const [c, r] = k.split(',').map(Number); return [c, r, v]; });
}

// x,y = point under the feet (world coords); px = pixel side; sq>0 squash, <0 stretch; flip faces left
export function sprite({ x, y, px = 8, flip = false, sq = 0, rot = 0, op = 1, shadow = 0, ...pose }) {
  let s = '';
  for (let [c, r, v] of grid(pose)) { if (flip) c = 15 - c; s += `<rect x="${c}" y="${r}" width="1.04" height="1.04" fill="${v}"/>`; }
  const sy = 1 - sq, sx = 1 + sq * .7, w = 16 * px * sx, h = 14 * px * sy;
  const sh = shadow > 0 ? `<div style="position:absolute;left:${x - 6 * px}px;top:${y - px * .35}px;width:${12 * px}px;height:${px * .7}px;border-radius:50%;background:rgba(0,0,0,${.14 * shadow})"></div>` : '';
  return sh + `<svg class="px" viewBox="0 0 16 14" width="${w}" height="${h}" style="left:${x - w / 2}px;top:${y - h}px;opacity:${op};transform:rotate(${rot}rad);transform-origin:50% 70%" shape-rendering="crispEdges">${s}</svg>`;
}

export function pixart(rows, { x, y, px = 6, pal, op = 1 }) {
  let s = ''; rows.forEach((row, r) => [...row].forEach((ch, c) => { if (pal[ch]) s += `<rect x="${c}" y="${r}" width="1.04" height="1.04" fill="${pal[ch]}"/>`; }));
  const W = rows[0].length, H = rows.length;
  return `<svg class="px" viewBox="0 0 ${W} ${H}" width="${W * px}" height="${H * px}" style="left:${x}px;top:${y}px;opacity:${op}" shape-rendering="crispEdges">${s}</svg>`;
}
export const BANG = (x, y, px = 6, op = 1) => pixart(['.kkk.', 'krrrk', 'krwrk', 'krwrk', 'krwrk', 'krrrk', 'krwrk', 'krrrk', '.kkk.'], { x, y, px, op, pal: { w: '#fff', k: EYE, r: '#E5484D' } });
export const CHECK = (x, y, px = 6, op = 1) => pixart(['.....g', '....gg', 'g..gg.', 'gggg..', '.gg...'], { x, y, px, op, pal: { g: '#22A06B' } });
export const SPARK = (x, y, px = 6, col = BULB, op = 1) => pixart(['..y..', '..y..', 'yy.yy', '..y..', '..y..'], { x: x - 2.5 * px, y: y - 2.5 * px, px, op, pal: { y: col } });
export const FLAG = (x, y, px = 6, op = 1) => pixart(['krrrr.', 'krrrrr', 'krrrr.', 'k.....', 'k.....', 'k.....', 'k.....'], { x, y, px, op, pal: { k: EYE, r: '#E5484D' } });
export const DOTS = (x, y, px = 6, n = 3, op = 1) => n < 1 ? '' : pixart(['kk.kk.kk'.slice(0, n * 3 - 1), 'kk.kk.kk'.slice(0, n * 3 - 1)], { x, y, px, op, pal: { k: EYE } });
export const PHONE = (x, y, px = 6, op = 1) => pixart(['.kkk..', 'kkkk..', 'kk....', 'kk....', 'kk....', 'kkk.kk', '.kkkkk', '..kkk.'], { x, y, px, op, pal: { k: '#1F8A7A' } });
export const ZZZ = (x, y, px = 5, op = 1) => pixart(['kkkk', '..k.', '.k..', 'kkkk'], { x, y, px, op, pal: { k: '#6B7280' } });
export const HEART = (x, y, px = 5, op = 1) => pixart(['.rr.rr.', 'rrrrrrr', 'rrrrrrr', '.rrrrr.', '..rrr..', '...r...'], { x: x - 3.5 * px, y: y - 3 * px, px, op, pal: { r: '#E5484D' } });
export function dust(x, y, t, px = 5, n = 6, seed = 1) {
  if (t <= 0 || t >= 1) return ''; let s = '';
  for (let i = 0; i < n; i++) {
    const side = i % 2 ? 1 : -1, k = (i >> 1) + 1, e = 1 - Math.pow(1 - t, 2);
    const dx = side * (16 + k * 15 + ((seed * 7 + i * 13) % 9)) * e, dy = -(8 + k * 5) * Math.sin(Math.PI * t * .9), sz = px * (1 - t * .7);
    s += `<div style="position:absolute;left:${x + dx - sz / 2}px;top:${y + dy - sz}px;width:${sz}px;height:${sz}px;background:#D9D3C4;opacity:${1 - t}"></div>`;
  }
  return s;
}
