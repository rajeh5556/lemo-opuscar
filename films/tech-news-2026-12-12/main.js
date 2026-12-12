// main.js — page contract: window.READY, render(t), DUR, EV, TEXTS
import { renderFilm, texts, buildEvents, DUR } from './film.js';
const cv = document.getElementById('c'), g = cv.getContext('2d');
await Promise.all([
  ...[400, 500, 600, 700].map(w => document.fonts.load(`${w} 40px PlexAr`, 'أبرز الأخبار التقنية')),
  ...[400, 500, 600, 700].map(w => document.fonts.load(`${w} 40px Inter`)),
  ...[500, 600].map(w => document.fonts.load(`${w} 40px JBMono`)),
]);
window.DUR = DUR;
window.EV = buildEvents();
window.render = t => renderFilm(g, t);
window.TEXTS = t => texts(g, t);
window.READY = true;
