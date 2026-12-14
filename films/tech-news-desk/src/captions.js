// Subtitles (DOM, always crisp): the spoken Arabic, one phrase per cue (split at the voice's own pauses), in a quiet bar above the TikTok caption zone.
// texts() reports nothing: cues are timed by the voice.
import { seg, eo } from '/core/lib.js';

export function makeSubs(CUES) {
  const host = document.getElementById('sub'), ln = host.querySelector('.ln');
  let cur = -2;
  const clean = new URLSearchParams(location.search).has('nosub');
  function render(t) {
    if (clean) { host.style.display = 'none'; return; }
    let i = -1; for (let k = 0; k < CUES.length; k++) if (t >= CUES[k].t0 - .08 && t < CUES[k].t1) i = k;
    if (i !== cur) { cur = i; if (i >= 0) ln.textContent = CUES[i].text; }
    if (i >= 0) { const c = CUES[i], gap = !CUES[i + 1] || CUES[i + 1].t0 - c.t1 > .25, a = Math.min(eo(seg(t, c.t0 - .08, c.t0 + .06)), gap ? 1 - seg(t, c.t1 - .15, c.t1) : 1); host.style.opacity = a; host.style.display = 'flex'; }
    else host.style.display = 'none';
  }
  return { render, texts: () => [] };
}
