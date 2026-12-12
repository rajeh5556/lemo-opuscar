// timeline.js — the one source of truth: tempo grid, section times, key hits.
// 120 BPM → one beat = 0.5 s. Every cut and hit below sits on a beat or a half-beat.
export const BPM = 120, BEAT = 60 / BPM;
export const DUR = 43.25;

export const T = {
  // intro
  lock1: 0.75, lock2: 0.875,          // the two digits of "12" lock (16ths)
  pull: 1.5,                          // pull-back starts
  title: 2.0,                         // title light sweep
  sub: 2.75,                          // "ملخص سريع | ..." wipes in
  tiles: [3.75, 4.0, 4.25],           // three rundown tiles drop
  // story 1
  s1: 7.0,                            // tile 1 expands
  s1Name: 7.5, s1Head: 9.0, s1Body: 10.0, s1Slider: 12.0, s1Drag: [13.5, 15.0],
  // story 2
  s2: 16.5,
  s2Win: 17.5, s2Chips: [19.0, 19.5, 20.0], s2Body: 21.0, s2Ring: 22.0,
  // story 3
  s3: 26.0,
  s3Head: 27.0, storm: [26.5, 30.0], freeze: 30.0, stamp: 30.5,
  whip: 32.5, rows: [32.9, 33.25, 33.6, 33.95], clear: 34.5,
  breath: 36.0,
  // outro
  out: 36.5, ticks: [36.75, 37.0, 37.25], away: [37.5, 37.75, 38.0], btn: 38.5, press: 40.75,
};
// story panels: the open interval of each expanded card (collapse ends at the next story's start)
export const STORIES = [
  { i: 0, t0: T.s1, t1: T.s2 },
  { i: 1, t0: T.s2, t1: T.s3 },
  { i: 2, t0: T.s3, t1: T.out },
];
