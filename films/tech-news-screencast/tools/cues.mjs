// LIB=<library> node tools/cues.mjs [out.json] → the subtitle cues the page shows (window.SUBS), for srt.py
import fs from 'fs';
const LIB = process.env.LIB || decodeURIComponent(new URL("../../..", import.meta.url).pathname).replace(/\/$/, "");
const { openDemo, closeServer } = await import(LIB + '/core/render/page.mjs');
const dir = decodeURIComponent(new URL('..', import.meta.url).pathname).replace(/\/$/, '');
const { browser, page } = await openDemo(dir, { w: 1080, h: 1920, gl: false });
const cues = await page.evaluate(() => window.SUBS.map(s => ({ t0: s.t0, t1: s.t1, text: s.text })));
fs.writeFileSync(process.argv[2] || dir + '/out/cues.json', JSON.stringify(cues, null, 1));
console.log('cues', cues.length);
await browser.close(); closeServer();
