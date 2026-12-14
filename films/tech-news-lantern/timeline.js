// timeline.js — the one source of truth (120 BPM grid).
// The beats below were laid out on a 43.25 s draft; WARP stretches each story to fit the recorded ElevenLabs voice (voice/v1…v5).
export const BPM = 120, BEAT = 0.5, FPS = 30;
const DRAFT = 43.25;
// [draft time, final time] knots: the curtains and the breath move to where each voice line ends
const KN = [[0, 0], [7.0, 7.0], [16.5, 19.5], [26.0, 29.8], [36.7, 42.2], [DRAFT, 48.75]];
const WARP = t => { for (let i = 1; i < KN.length; i++) { const [a0, b0] = KN[i - 1], [a1, b1] = KN[i]; if (t <= a1) return +(b0 + (t - a0) * (b1 - b0) / (a1 - a0)).toFixed(3); } return KN.at(-1)[1]; };
export const DUR = WARP(DRAFT);
const T0 = {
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
export const T = Object.fromEntries(Object.entries(T0).map(([k, v]) => [k, Array.isArray(v) ? v.map(WARP) : WARP(v)]));
export const SHOTS = [
  { id: 'intro', t0: 0, t1: T.cur1 },
  { id: 's1', t0: T.cur1, t1: T.cur2 },
  { id: 's2', t0: T.cur2, t1: T.cur3 },
  { id: 's3', t0: T.cur3, t1: T.breath[1] },
  { id: 'outro', t0: T.breath[1], t1: DUR },
];
