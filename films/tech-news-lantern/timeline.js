// timeline.js — the one source of truth (120 BPM grid; section times match the first film so one set of voice files fits both).
export const BPM = 120, BEAT = 0.5, FPS = 30;
export const DUR = 43.25;
export const T = {
  // intro: darkness → pinhole → moon → the lamp turns on
  hole: 0.15, moon: [0.35, 1.25], layersOn: [1.3, 1.7, 2.1, 2.5], winOn: [2.0, 3.6],
  title: 2.6, date: 3.1, lanterns: [3.4, 3.6, 3.8],
  cur1: 7.0,                                 // curtain closed at this instant (closes 0.4 s before, opens 0.45 s after)
  // story 1 — the star and the metronome
  star: [7.6, 8.6], s1Head: 9.0, s1Body: 10.0, metro: 11.4, slow: [13.5, 15.0],
  cur2: 16.5,
  // story 2 — desert dusk, three arched windows, a city lighting up
  s2Head: 17.1, arches: [19.0, 19.5, 20.0], s2Body: 21.0, city: [21.0, 25.0],
  cur3: 26.0,
  // story 3 — QR wall, lamp off, red seal, travel to the server towers
  s3Head: 26.6, qr: [26.5, 30.2], s3Body: 26.9, off: [30.2, 30.6], seal: 30.6,
  travel: [32.8, 33.6], s3Fix: 31.65, towers: [33.7, 34.0, 34.3, 34.6], clear: 34.9,
  // breath + outro
  breath: [36.3, 36.7], out: 36.7, ticks: [36.9, 37.15, 37.4], swap: 37.6, cta: 38.4, stamp: 40.75, pull: [41.4, 43.25],
};
export const SHOTS = [
  { id: 'intro', t0: 0, t1: T.cur1 },
  { id: 's1', t0: T.cur1, t1: T.cur2 },
  { id: 's2', t0: T.cur2, t1: T.cur3 },
  { id: 's3', t0: T.cur3, t1: T.breath[1] },
  { id: 'outro', t0: T.breath[1], t1: DUR },
];
