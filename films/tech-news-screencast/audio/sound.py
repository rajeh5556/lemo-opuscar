"""Sound for «موجز» — أبرز الأخبار التقنية | 15 ديسمبر 2026 (Mascot Screencast, vertical): score + foley + voice → out/mix.wav (about −16 LUFS; mux.sh masters to −14).
Two resolutions, as the style asks: a hi-fi band (upright piano, plucked bass, brushed kit, glockenspiel) is the app's world;
a chiptune pulse voice is «بِت», the mascot — its steps, jumps and landings are 8-bit, and it plays its little motif in the gaps between lines.
100 BPM, F major, a bar = 2.4 s. Chapter 3 (the airport breach) drops to D minor without drums until the "no card data" line brings the band back.
Usage (from the library root):  LIB=$PWD .venv/bin/python -I films/tech-news-screencast/audio/sound.py out/events.json"""
import sys, os, json, subprocess, re, tempfile, wave
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..')); LIB = os.environ.get('LIB') or os.path.abspath(os.path.join(ROOT, '../..'))
sys.path.insert(0, LIB)
import numpy as np, soundfile as sf
from core.audio import sampler as S
from core.audio.sfx import SR, add, limit, t_, env_exp, bp, lp, hp, noise, norm, whoosh, thump, click

EV = json.load(open(sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'out/events.json')))
DUR = float(EV['dur']); EV = EV['ev']; N = int(DUR * SR)
first = lambda ty, n=0: [e['t'] for e in EV if e['type'] == ty][n]
VO = {e['id']: e['t'] for e in EV if e['type'] == 'vo'}
W1, W2, W3 = [first('wipe', i) for i in range(3)]; SAFE = first('safe'); BACK = first('whoosh'); FOL = first('follow'); SLEEP = first('sleep')
BEAT = .6; BAR = 2.4
hz = lambda m: 440 * 2 ** ((m - 69) / 12)

# ── the voice: decode voice/v*.mp3, place at the film's clock
def dec(p):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, '<f4').astype(np.float64)
vo = np.zeros(N); act = np.zeros(N); GAPS = []; prev = 0.
for k in sorted(VO, key=VO.get):
    x = dec(os.path.join(ROOT, 'voice', k + '.mp3')); s = int(VO[k] * SR); n = min(len(x), N - s)
    vo[s:s + n] += x[:n]; act[s:s + n] = 1; GAPS.append((prev, VO[k])); prev = VO[k] + len(x) / SR
GAPS.append((prev, DUR)); VEND = {k: VO[k] + len(dec(os.path.join(ROOT, 'voice', k + '.mp3'))) / SR for k in VO}

# ── chords: F major world; D minor in the breach chapter, back to F at «safe»
PAD = {'F': ['F3', 'A3', 'C4'], 'Dm': ['D3', 'F3', 'A3'], 'Bb': ['D3', 'F3', 'Bb3'], 'C': ['E3', 'G3', 'C4'], 'Gm': ['D3', 'G3', 'Bb3'], 'A': ['E3', 'A3', 'C#4'], 'Am': ['E3', 'A3', 'C4']}
BASS = {'F': 'F2', 'Dm': 'D2', 'Bb': 'Bb1', 'C': 'C2', 'Gm': 'G1', 'A': 'A1', 'Am': 'A1'}
LOOP = ['F', 'Am', 'Bb', 'C']; DARK = ['Dm', 'Bb', 'Gm', 'A']
nb = int(np.ceil(DUR / BAR)); CH = []
for b in range(nb):
    t = b * BAR
    CH.append(DARK[b % 4] if W3 + .6 <= t < SAFE - .3 else LOOP[b % 4])
def chord_at(t): return CH[max(0, min(nb - 1, int(t // BAR)))]
def tone(t, deg, octv=2):
    ns = sorted(S.midi(p) % 12 + 60 for p in PAD[chord_at(t)]); return ns[deg % 3] + 12 * (octv - 1 + deg // 3)

ev = []
def E(t, inst, p, d, v, pan=0., **kw): ev.append(dict(t=t, inst=inst, pitch=p, dur=d, vel=v, pan=pan, **kw))
dark = lambda t: W3 + .6 <= t < SAFE - .3
outro = lambda t: t >= BACK
for b in range(nb):
    t0 = b * BAR; ch = CH[b]
    if t0 >= DUR - .5: break
    if t0 < 1.2: continue                                         # the cold open: notification + «بِت» alone
    end = t0 >= SLEEP - .2
    # upright piano: soft offbeat comping (beats 1&, 3), block chord on 1 in the outro
    for bt, v in ((0, .34), (1.5, .26), (2.5, .22)) if not dark(t0) else ((0, .3),):
        for i, p in enumerate(PAD[ch]): E(t0 + bt * BEAT, 'upright', S.name(S.midi(p) + 12), BEAT * (2 if dark(t0) else .9), v * (.8 if end else 1), -.15 + .15 * i)
    rt = BASS[ch]
    if dark(t0): E(t0, 'contrabass_pizz', rt, .8, .7); E(t0 + 2 * BEAT, 'contrabass_pizz', rt, .6, .5)
    elif not end:
        for bt, v, p in ((0, .74, rt), (1.5, .5, rt), (2, .62, S.name(S.midi(rt) + 7)), (3.5, .45, rt)): E(t0 + bt * BEAT, 'contrabass_pizz', p, .4, v)
    # kit: brushed — hats on eighths, snare on 2 and 4 (none in the dark chapter, half-time under the outro voice)
    if not dark(t0) and not end:
        for k in range(8): E(t0 + k * BEAT / 2, 'hihat', 'closed' if k % 4 != 3 else 'pedal', None, .16 + (.06 if k % 2 == 0 else 0), .3)
        for k in (1, 3): E(t0 + k * BEAT, 'snare', 'off', None, .2, -.1)
        for k in range(8): E(t0 + k * BEAT / 2 + .02, 'shaker', 'down' if k % 2 == 0 else 'up', None, .12, .4)
    if dark(t0) and b % 2 == 0: E(t0, 'sus_cymbal', None, None, .08, .3)   # a low shimmer instead of the kit
# seams: a tom fill into each pixel wipe, crash on the cover
for w in (W1, W2, W3):
    for k, (v, p) in enumerate([('high', .34), ('high', .3), ('low', .36), ('low', .4)]): E(w + .62 - .6 + k * .15, 'toms', v, None, p, -.2 + .13 * k)
    E(w + .62, 'crash', None, None, .3 if w != W3 else .2)
E(SAFE, 'glockenspiel', 'A6', 1.0, .34, .2); E(SAFE, 'sus_cymbal', None, None, .16)
E(FOL, 'glockenspiel', 'F6', 1.2, .4); E(FOL + .15, 'glockenspiel', 'C7', 1.2, .36)
for p in ['F3', 'C4', 'A4', 'F5']: E(SLEEP - .1, 'upright', p, DUR - SLEEP, .34)
E(SLEEP - .1, 'contrabass_pizz', 'F1', 1.0, .7); E(SLEEP - .1, 'vibraphone', 'A5', DUR - SLEEP - .3, .25)
band = S.render(ev, dur=DUR)
def kick(v):
    d = .22; tt = t_(d); f = 58 + 70 * np.exp(-tt / .03); return (np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(d, .07) * v).astype(np.float32)
for b in range(nb):
    t0 = b * BAR
    if t0 < 1.2 or t0 >= SLEEP - .2 or dark(t0): continue
    for k, v in ((0, .38), (2, .28), (2.5, .16)): add(band, kick(v), t0 + k * BEAT, 1, 0)
for t in (W1 + .62, W2 + .62, W3 + .62, SAFE): add(band, kick(.5), t, 1, 0)
band = S.room(band, size=.3, mix=.12)

# ── «بِت»'s voice: a 25 % pulse with a short vibrato, 8-bit steps and hops
def pulse(f, d, v=1., duty=.25, vib=0.):
    tt = t_(d); ph = np.cumsum(f * (1 + vib * np.sin(2 * np.pi * 6 * tt) * np.clip((tt - .08) / .1, 0, 1))) / SR
    x = np.where((ph % 1) < duty, 1., -1.) - (2 * duty - 1)
    e = np.clip(tt / .004, 0, 1) * np.clip((d - tt) / .02, 0, 1); return x * e * v * .5
def chip_seq(notes, t, v=.22, pan=.15, out=None):   # notes = [(beat offset, midi, beats)]
    for bo, m, d in notes: add(out, pulse(hz(m), d * BEAT * .9, v, vib=.004 if d >= 1 else 0), t + bo * BEAT, 1, pan)
chip = np.zeros((N, 2))
def slide(f0, f1, d, v):   # pitch-sweep pulse: jumps (up) and falls
    tt = t_(d); f = f0 * (f1 / f0) ** (tt / d); ph = np.cumsum(f) / SR
    return (np.where((ph % 1) < .5, 1., -1.) * np.clip((d - tt) / .02, 0, 1) * v * .5)
# the motif: in the cold open and in the gaps between lines (never on a word)
MOT = lambda t: [(0, tone(t, 2, 2), .5), (.5, tone(t, 3, 2), .5), (1, tone(t, 4, 2), 1), (2, tone(t, 3, 2), .5), (2.5, tone(t, 5, 2), 1.5)]
for a, b in GAPS:
    if b - a > 1.1 and a < SLEEP: chip_seq(MOT(a + .15)[:max(2, min(5, int((b - a - .2) / BEAT)))], a + .12, .2, out=chip)
# its notes on words it lands on: the chips (country names) climb the scale
for e in EV:
    t, ty = e['t'], e['type']
    if ty == 'step': add(chip, pulse(hz(84 + (int(t * 9) % 2) * 3), .035, .05, duty=.5), t, 1, -.1)
    elif ty == 'jump': add(chip, slide(300, 900, min(.18, e['d'] * .4), .09), t, 1, .1)
    elif ty == 'land': add(chip, pulse(hz(48), .05, .12 * e['v'], duty=.5), t, 1, 0); add(chip, lp(noise(.06), 900) * env_exp(.06, .012) * .2 * e['v'], t, 1, 0)
    elif ty == 'chip': add(chip, pulse(hz(tone(t, e['i'] + 2, 2)), .22, .16), t, 1, -.3 + .2 * e['i'])
    elif ty == 'flag': chip_seq([(0, 72, .25), (.25, 76, .25), (.5, 79, .25), (.75, 84, .75)], t, .14, out=chip)
    elif ty == 'alarm':
        for k in range(6): add(chip, pulse(hz(81 if k % 2 == 0 else 75), .14, .12), t + k * .16, 1, -.2)
    elif ty == 'safe': chip_seq([(0, tone(t, 3, 2), .5), (.5, tone(t, 4, 2), .5), (1, tone(t, 5, 2), 1)], t + .1, .15, out=chip)
    elif ty == 'follow': chip_seq([(0, 72, .5), (.5, 77, .5), (1, 81, .5), (1.5, 84, 1.5)], t + .05, .16, out=chip)
    elif ty == 'sleep': chip_seq([(0, 77, 1), (1, 72, 1), (2, 65, 2)], t, .1, out=chip)
chip = np.stack([lp(chip[:, 0], 6500), lp(chip[:, 1], 6500)], 1)   # round off the square's top

# ── foley (hi-fi): clicks, pops, chimes, the phone, the stamp, wipes
fol = np.zeros((N, 2))
def bell(f, d=1.2, v=1.):
    tt = t_(d); return norm(sum(a * np.sin(2 * np.pi * f * r * tt) * env_exp(d, tau) for r, a, tau in [(1, 1, .5), (2.01, .45, .3), (3., .25, .18), (4.2, .15, .1)])) * v
def poppy(f0, f1, d, v):
    tt = t_(d); f = f0 + (f1 - f0) * tt / d; return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(d, .045)) * v
def swish(d, v): return norm(bp(noise(d), 1500, 7000) * np.sin(np.pi * t_(d) / d) ** 2) * v
def wrong(v):
    o = np.zeros(int(.6 * SR))
    for k, (f, s0, d) in enumerate([(174.6, 0, .16), (164.8, .14, .42)]):
        tt = t_(d); x = sum(a * np.sin(2 * np.pi * f * h * tt) for h, a in [(1, 1), (2, .5), (3, .32), (4, .18)])
        x = lp(x * env_exp(d, .16 if k else .07) * (1 - np.exp(-tt / .006)), 1400); i = int(s0 * SR); o[i:i + len(x)] += x[:len(o) - i]
    return norm(o) * v
def buzz(d, v):
    tt = t_(d); return norm(lp(np.sign(np.sin(2 * np.pi * 150 * tt)) * .5 + noise(d) * .3, 600) * (np.sin(2 * np.pi * 9 * tt) > 0)) * v
for e in EV:
    t, ty = e['t'], e['type']
    if ty == 'toast': add(fol, bell(hz(tone(t + 1.2, 2, 3)), 1.2, .16), t, 1, .3); add(fol, bell(hz(tone(t + 1.2, 0, 3)), 1.2, .12), t + .1, 1, .3); add(fol, swish(.25, .05), t - .1, 1, .3)
    elif ty == 'pop': add(fol, poppy(500, 1300, .1, .08), t, 1, .2)
    elif ty == 'click': add(fol, click(1.1, .26), t, 1, .2); add(fol, click(.8, .14), t + .07, 1, .2)
    elif ty == 'winopen': add(fol, swish(.35, .09), t, 1, 0)
    elif ty == 'wipe': add(fol, whoosh(1.0, .3), t + .1, 1, -.2); add(fol, whoosh(.8, .2), t + .62, 1, .2)
    elif ty == 'row': add(fol, poppy(450, 1000, .08, .05 if e.get('dim') else .07), t, 1, .15)
    elif ty == 'ring':
        for k in range(2): add(fol, bell(1320, .35, .09), t + k * .12, 1, .35); add(fol, bell(1100, .35, .07), t + k * .12 + .06, 1, .35)
    elif ty == 'ding': add(fol, bell(hz(tone(t, 2, 3)), 1.0, .1 if e.get('soft') else .16), t, 1, .3)
    elif ty == 'tick': add(fol, click(1.4, .07), t, 1, -.1)
    elif ty == 'bad': add(fol, wrong(.13), t, 1, -.1)
    elif ty == 'count':
        for k in range(int(e['d'] / .1)): add(fol, click(1. + .5 * k / (e['d'] / .1), .05), t + k * .1 * (1 - .25 * k / (e['d'] / .1)), 1, .1)
    elif ty == 'safe': add(fol, bell(hz(tone(t, 0, 3)), 1.4, .12), t, 1, .2)
    elif ty == 'sms': add(fol, buzz(.45, .08), t, 1, -.2)
    elif ty == 'stamp': d = .5; tt = t_(d); add(fol, norm(lp(noise(d), 900) * env_exp(d, .03) + np.sin(2 * np.pi * 90 * tt) * env_exp(d, .07) + hp(noise(d), 3000) * env_exp(d, .006) * .6) * .3, t, 1, 0)
    elif ty == 'whoosh': add(fol, whoosh(.9, .32), t, 1, .2)
    elif ty == 'follow': add(fol, thump(.18, 110), t, 1); add(fol, bell(hz(tone(t, 0, 3)), 1.2, .12), t + .04, 1); add(fol, bell(hz(tone(t, 2, 3)), 1.2, .1), t + .12, 1)

# ── mix: the voice leads; band and chip duck 14 dB under it; foley sits under the voice
from scipy.ndimage import maximum_filter1d, uniform_filter1d
a = maximum_filter1d(act, size=int(.5 * SR)); a = uniform_filter1d(a, size=int(.3 * SR)); duck = 1 - a * (1 - 10 ** (-14 / 20))
band = band[:N] if len(band) >= N else np.vstack([band, np.zeros((N - len(band), 2))])
band = band.astype(np.float64) * (.5 / max(1e-9, np.abs(band).max()))
vo *= 10 ** (-20.5 / 20) / max(1e-9, np.sqrt(np.mean(vo[act > 0] ** 2)))
mix = band * duck[:, None] * 1.55 + chip * (1 - .45 * a)[:, None] * 1.0 + fol * (1 - .35 * a)[:, None] * 1.1 + vo[:, None]
fade = int(.6 * SR); mix[-fade:] *= np.linspace(1, 0, fade)[:, None] ** 2
def lufs(x):
    with tempfile.NamedTemporaryFile(suffix='.wav') as tf:
        sf.write(tf.name, np.clip(x, -1, 1), SR, subtype='PCM_16')
        err = subprocess.run(['ffmpeg', '-nostats', '-i', tf.name, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', err)[-1])
for _ in range(2):
    mix *= 10 ** ((-16.0 - lufs(mix)) / 20)
    for c in range(2): mix[:, c] = limit(limit(mix[:, c], .7, .004), .72, .0015)
out = os.path.join(ROOT, 'out/mix.wav'); os.makedirs(os.path.dirname(out), exist_ok=True)
sf.write(out, np.clip(mix, -1, 1), SR, subtype='PCM_16')
print('mix', round(lufs(mix), 2), 'LUFS, peak', round(float(np.abs(mix).max()), 3), '→', out)
print(S.credits(sorted({e['inst'] for e in ev})))
