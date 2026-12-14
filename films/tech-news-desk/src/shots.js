// The one take: [t, target (Vector3 | subject), dist, az, el, fov, target offset?, {ease}?] and impact shakes [t, amp, decay].
// Film seconds. az 0 = camera on the +z side looking toward −z (cards read upright); el in radians. Vertical frame: fov is the vertical angle.
import { T } from './film.js';
import { DUR } from './vo.js';
const R = { ease: 1 };
export const KEYS = [
  // the fall onto the desk, landing on beat 1; the tent and the feed phone
  [0.0, 'open', 1.9, .2, 1.2, 50],
  [1.0, 'open', 1.0, .12, .66, 50],
  [2.0, 'open', .98, .08, .72, 50, null, R],
  // rise to read the feed's three rows
  [3.3, 'feed', 1.08, .04, .9, 50],
  [7.1, 'feed', 1.04, -.04, .93, 50, null, R],
  // the courier's leap to the console: the whip rides it and arcs up
  [7.55, 'bot', .9, .1, .9, 50],
  [8.2, 'console', .92, .08, .85, 50],
  [9.4, 'console', .86, .02, .98, 50],
  [17.4, 'console', .82, -.06, 1.0, 50, null, R],
  // close on the knob as it slides back
  [18.2, 'knob', .52, .05, .78, 50],
  [20.5, 'knob', .5, -.02, .8, 50, null, R],
  // the long leap to Saudi Arabia: arc up over the desk
  [21.05, 'mid13', 1.5, .0, 1.05, 50],
  [21.7, 'map', .7, -.04, .9, 50],
  [24.2, 'map', .66, -.06, .95, 50, null, R],
  // the Muse phone, read from above, slow orbit
  [25.0, 'muse', .98, -.04, .98, 50],
  [31.5, 'muse', .94, .06, 1.02, 50, null, R],
  // to the scanner and the poster; the warning slams
  [32.05, 'mid35', 1.3, .02, 1.0, 50],
  [32.7, 'scan', 1.22, .08, .86, 50],
  [33.5, 'scan', 1.2, .06, .86, 50],
  [36.0, 'scan', 1.18, .0, .9, 50],
  [39.2, 'scan', 1.16, -.04, .92, 50, null, R],
  // ride along to the update card and the tower
  [39.9, 'bot', .78, .2, .62, 50],
  [41.3, 'tower', 1.36, -.34, .72, 50],
  [43.9, 'tower', 1.32, -.42, .76, 50],
  [45.0, 'tower', 1.32, -.46, .78, 50, null, R],
  // the pull-back over the whole desk; the curtain call; the closing card
  [46.7, 'final', 3.2, .04, 1.2, 50],
  [DUR, 'final', 3.26, .07, 1.22, 50],
];
export const SHAKES = [[T.slam, .006, 8], [T.titleDrop + .25, .003, 10]];
