"""mix.py — original score + paper/light foley + ambience + (optional) ElevenLabs voice → out/mix.wav and cues.json.

Score in D Hijaz (D Eb F# G A Bb C), 120 BPM, synthesised in numpy: music box, felt piano, celesta, harp and a
plucked oud-like solo (Karplus–Strong through scipy lfilter), single soft strokes (woodblock, hand drum, small gong).
The lamp going off is silence (room tone only). Voice files voice/v1…v5 (.mp3/.wav) are placed at script.json's t0.
"""
import os, sys, json, subprocess, tempfile, numpy as np, soundfile as sf
from scipy.signal import lfilter
D = os.path.dirname(os.path.abspath(__file__))
LIB = os.environ.get('LIB') or os.path.abspath(os.path.join(D, '../..'))
sys.path.insert(0, LIB)
from core.audio.sfx import SR, t_, env_exp, bp, lp, hp, noise, norm, add, compress, limit

TL = json.load(open(os.path.join(D, 'timeline.json'))); T = TL['T']; DUR = TL['DUR']
EV = json.load(open(os.path.join(D, 'events.json')))['ev']
SCRIPT = json.load(open(os.path.join(D, 'script.json')))['lines']
rng = np.random.default_rng(2026)
N = int(DUR * SR) + SR
mus = np.zeros((N, 2)); fol = np.zeros((N, 2)); amb = np.zeros((N, 2)); vox = np.zeros((N, 2))
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
BEAT = 0.5
def put(buf, x, at, gain=1.0, pan=0.0):
    if 0 <= at < DUR: add(buf, x, at, gain, pan)

# ─────────── instruments ───────────
def sine(f, d, tau): return np.sin(2 * np.pi * f * t_(d)) * env_exp(d, tau)
def musicbox(m, v=1.0, d=1.6):
    f = hz(m); return norm(sine(f, d, .45) + sine(f * 3.0, d, .12) * .3 + sine(f * 5.1, d, .05) * .18 + hp(noise(d), 6000) * env_exp(d, .002) * .2) * v
def celesta(m, v=1.0, d=1.8):
    f = hz(m); return norm(sine(f, d, .7) + sine(f * 2, d, .3) * .25 + sine(f * 4.2, d, .08) * .1) * v
def piano(m, v=1.0, d=3.0):      # felt: soft attack, few partials, low-passed
    f = hz(m); tt = t_(d); a = np.minimum(1, tt / .012)
    x = sum(np.sin(2 * np.pi * f * k * tt) * env_exp(d, 1.1 / k) / k ** 1.6 for k in range(1, 6)) * a
    return norm(lp(x, 2400) + lp(noise(d), 600) * env_exp(d, .01) * .08) * v
def pluck(m, v=1.0, d=1.6, damp=.996, bright=.5):   # Karplus–Strong through a feedback comb
    f = hz(m); L = int(SR / f); n = int(d * SR)
    exc = np.zeros(n); burst = rng.uniform(-1, 1, L); burst = lp(burst, 1200 + 5000 * bright) if L > 20 else burst; exc[:L] = burst
    b = [1.0]; a = np.zeros(L + 2); a[0] = 1; a[L] = -damp * .5; a[L + 1] = -damp * .5
    y = lfilter(b, a, exc)
    return norm(y * np.minimum(1, (d - t_(d)) / .05)) * v
def harp(m, v=1.0): return pluck(m, v, 2.2, .997, .45)
def oud(m, v=1.0, d=0.9):
    a = lp(pluck(m, 1, d, .993, .8), 3500); b = pluck(m + 12, 1, d * .6, .99, .9); a[:len(b)] += b * .15
    return norm(a) * v
def woodblock(v=1.0):
    d = .08; return norm(bp(noise(d), 1500, 3000) * env_exp(d, .006) + sine(1100, d, .02) * .8) * v
def handdrum(v=1.0):
    d = .5; tt = t_(d); return norm(np.sin(2 * np.pi * (90 + 40 * np.exp(-tt / .03)) * tt) * env_exp(d, .14) + bp(noise(d), 300, 2000) * env_exp(d, .015) * .5) * v
def gong(v=1.0, d=4.0):
    f = 98; return norm(sum(sine(f * r, d, d * k) * w for r, k, w in ((1, .5, 1), (2.27, .3, .5), (3.6, .2, .35), (5.1, .12, .2))) + lp(noise(d), 400) * env_exp(d, .02) * .3) * v
# foley
def click(v=1.0):
    d = .03; return norm(bp(noise(d), 2000, 6000) * env_exp(d, .002) + sine(3200, d, .003) * .3) * v
def shimmer(d=1.0, v=1.0):
    tt = t_(d); x = sum(np.sin(2 * np.pi * hz(m) * tt) * .2 for m in (86, 90, 93, 98)) * np.minimum(1, tt / d * 1.6) * np.exp(-np.maximum(0, tt - d * .6) / .2)
    return norm(x + hp(noise(d), 7000) * .03 * np.sin(np.pi * tt / d)) * v
def paper(d=.35, v=1.0, lo=1500, hi=7000):   # a sheet sliding
    tt = t_(d); return norm(bp(noise(d), lo, hi) * np.sin(np.pi * tt / d) ** 1.2 * (1 + .5 * np.sin(2 * np.pi * 23 * tt))) * v
def tap(v=1.0):
    d = .06; return norm(bp(noise(d), 500, 2500) * env_exp(d, .008) + sine(260, d, .015) * .6) * v
def whoosh(d=.4, v=1.0):
    tt = t_(d); return norm(lp(noise(d), 1800) * np.sin(np.pi * tt / d) ** 2) * v
def thump(v=1.0, f=70, d=.45):
    tt = t_(d); return norm(np.sin(2 * np.pi * f * tt * (1 - .2 * tt)) * env_exp(d, .1) + lp(noise(d), 300) * env_exp(d, .02) * .7) * v
def chime(m, v=1.0): return norm(celesta(m, 1, 2.0) + musicbox(m + 12, 1, 2.0) * .4) * v

# ─────────── score (D Hijaz) ───────────
HIJ = [62, 63, 66, 67, 69, 70, 72, 74, 75, 78, 79, 81]          # D Eb F# G A Bb C D Eb F# G A
THEME = [74, 75, 78, 79, 78, 75, 74, 72, 70, 69]                 # a falling Hijaz phrase
def theme(t0, step=BEAT / 2, v=.35, inst=musicbox, oct=0):
    for i, m in enumerate(THEME): put(mus, inst(m + oct, 1), t0 + i * step * (2 if i in (3, 9) else 1), v, .15)
def chord(t0, notes, v=.22, inst=piano, spread=.03):
    for i, m in enumerate(notes): put(mus, inst(m, 1), t0 + i * spread, v, -.2 + .1 * i)
# intro
theme(0.5, BEAT / 2, .32); chord(T['layersOn'][0], [50, 57, 62, 66]); theme(3.6, BEAT / 2, .28)
chord(5.5, [48, 55, 60, 63], .18)
# story 1: harp arpeggios, celesta, the metronome's woodblock (slowing with its arm)
for k in range(int((T['cur2'] - T['cur1']) / (BEAT / 2))):
    t = T['cur1'] + .45 + k * BEAT / 2; arp = [50, 57, 62, 66, 69, 66, 62, 57] if (k // 8) % 2 == 0 else [48, 55, 60, 63, 67, 63, 60, 55]
    if t < T['cur2'] - .4: put(mus, harp(arp[k % 8], 1), t, .2, -.25)
put(mus, celesta(86, 1), T['star'][1], .35); put(mus, celesta(81, 1), T['s1Head'], .2); put(mus, celesta(78, 1), T['s1Body'], .2)
def metro_phase(t):
    f0, f1, a, b, t0 = 1.6, .5, T['slow'][0], T['slow'][1], T['metro']
    if t < a: return f0 * (t - t0)
    if t < b: u = t - a; k = (f1 - f0) / (b - a); return f0 * (a - t0) + f0 * u + .5 * k * u * u
    return f0 * (a - t0) + (f0 + f1) / 2 * (b - a) + f1 * (t - b)
prev = 0; tt = T['metro'] + .55
while tt < T['cur2'] - .45:
    ph = metro_phase(tt)
    if int(ph * 2 + .5) != int(prev * 2 + .5): put(fol, woodblock(1), tt, .22, -.4)     # a tick at each extreme of the swing
    prev = ph; tt += 1 / 240
# story 2: the oud solo over a drone, hand drum single strokes
drone_d = T['cur3'] - T['cur2'] - .5; dr = lp(sum(np.sin(2 * np.pi * hz(m) * t_(drone_d)) for m in (50, 57)), 900) * np.minimum(1, t_(drone_d) / 1.5) * np.minimum(1, (drone_d - t_(drone_d)) / .6)
put(mus, norm(dr), T['cur2'] + .45, .05)
OUD = [62, 63, 66, 67, 69, 67, 66, 63, 62, 63, 66, 69, 70, 69, 67, 66, 63, 62, 60, 62]
for i, m in enumerate(OUD * 2):
    t = T['cur2'] + .5 + i * BEAT / 2 + (BEAT / 4 if i % 4 == 3 else 0)
    if t < T['cur3'] - .5: put(mus, oud(m + 12, 1), t, .3 if i % 2 == 0 else .22, .1)
for k in range(int((T['cur3'] - T['cur2']) / (2 * BEAT))):
    t = T['cur2'] + 1.0 + k * 2 * BEAT
    if t < T['cur3'] - .5: put(mus, handdrum(1), t, .14 if k % 2 else .2, -.1)
for i, m in enumerate([74, 78, 81]): put(mus, chime(m, 1), T['arches'][i], .2)
# story 3a: harp tremolo on the Hijaz minor second, detuned music box; stops dead at the lamp-off
t = T['cur3'] + .45; k = 0
while t < T['off'][0]:
    put(mus, harp(63 if k % 2 else 62, 1), t, .1 + .06 * (t - T['cur3']) / 4, .3 * (1 if k % 2 else -1)); t += BEAT / 4 * (1 - .4 * (t - T['cur3']) / 4); k += 1
for i, m in enumerate([75, 74, 75, 70]): put(mus, musicbox(m, 1) * 1.0, T['cur3'] + 1 + i * .75, .15, rng.uniform(-.7, .7))
# story 3b: the gong on the seal, a low piano D, one celesta note per tower, the theme in harp
put(mus, gong(1), T['seal'] + .18, .32); chord(T['seal'] + .18, [38, 50], .28)
for i, m in enumerate([74, 78, 81, 86]): put(mus, celesta(m, 1), T['towers'][i], .3)
theme(T['clear'], BEAT / 2, .2, harp, -12)
# outro: music box theme returns, a piano chord on the stamp, the last note rings into the pull-out
theme(T['out'] + .2, BEAT / 2, .3); chord(T['stamp'], [50, 57, 62, 66, 69], .26)
put(mus, musicbox(86, 1, 2.5), T['pull'][0] + .3, .25); put(mus, celesta(74, 1, 2.5), T['pull'][1] - 1.4, .2)

# ─────────── foley ───────────
for e in EV:
    t, ty = e['t'], e['type']
    if ty == 'pin': put(fol, click(1), t, .25)
    elif ty == 'moon': put(fol, shimmer(1.0), t, .14)
    elif ty == 'layer': put(fol, click(.6), t, .1, -.3 + .2 * e['i']); put(fol, shimmer(.6), t, .05)
    elif ty == 'strip': put(fol, paper(.4, 1, 2500, 8000), t, .08, .1)
    elif ty == 'drop': put(fol, paper(.45, 1, 1200, 5000), t, .08, -.4 + .4 * e['i'])
    elif ty == 'land': put(fol, tap(1), t, .14, -.4 + .4 * e['i'])
    elif ty == 'lampon': put(fol, click(1), t, .1, -.4 + .4 * e['i'])
    elif ty == 'curtain': put(fol, whoosh(.45), t, .18); put(fol, paper(.4, 1, 800, 4000), t, .08)
    elif ty == 'curtainshut': put(fol, tap(1), t, .2)
    elif ty == 'rise': put(fol, paper(.6, 1, 1000, 5000), t, .08)
    elif ty == 'burst': put(fol, shimmer(1.4), t, .18)
    elif ty == 'arch': put(fol, click(1), t, .12)
    elif ty == 'warn': put(fol, tap(1), t + .3, .16)
    elif ty == 'qr': put(fol, tap(1), t, .1, rng.uniform(-.8, .8)); put(fol, click(.5), t + .02, .06, rng.uniform(-.8, .8))
    elif ty == 'off': put(fol, click(1), t, .3)
    elif ty == 'on': put(fol, click(1), t, .25); put(fol, shimmer(.5), t + .02, .08)
    elif ty == 'seal': put(fol, thump(1, 62), t, .5); put(fol, tap(1), t, .3)
    elif ty == 'travel': put(fol, paper(e['d'], 1, 700, 3500), t, .1)
    elif ty == 'patch': put(fol, click(1), t, .12)
    elif ty == 'clear': put(fol, paper(.5, 1, 1200, 5000), t, .07)
    elif ty == 'tick': put(fol, chime(86 + 3 * e['i'], 1), t, .1)
    elif ty == 'stamp': put(fol, thump(1, 70), t, .5); put(fol, tap(1), t, .3)
    elif ty == 'pull': put(fol, thump(.7, 110, .3), t + e['d'] - .2, .12)

# ─────────── ambience ───────────
def bed(t0, t1, kind, g):
    d = t1 - t0
    if d <= 0: return
    tt = t_(d); fade = np.minimum(1, tt / .4) * np.minimum(1, (d - tt) / .4)
    if kind == 'city': x = lp(noise(d), 300) * .5 + bp(noise(d), 4000, 5500) * (np.sin(2 * np.pi * 14 * tt) > .6) * (np.sin(2 * np.pi * .7 * tt) > 0) * .15
    elif kind == 'wind': x = bp(noise(d), 300, 1200) * (.6 + .4 * np.sin(2 * np.pi * .13 * tt))
    elif kind == 'desert': x = bp(noise(d), 500, 2500) * (.5 + .5 * np.sin(2 * np.pi * .09 * tt + 1)) ** 2
    elif kind == 'street': x = lp(noise(d), 220) * .7 + bp(noise(d), 600, 1500) * .2
    else: x = lp(noise(d), 200) * .3
    x = norm(x) * fade
    put(amb, x, t0, g, 0)
bed(0, T['cur1'], 'city', .035); bed(T['cur1'], T['cur2'], 'wind', .03); bed(T['cur2'], T['cur3'], 'desert', .035)
bed(T['cur3'], T['off'][0], 'street', .04); bed(T['off'][1], T['breath'][0], 'street', .035); bed(T['out'], T['pull'][0], 'city', .03)
room = lp(noise(DUR), 150); room = room / np.abs(room).max() * .004
amb[:len(room), 0] += room; amb[:len(room), 1] += np.roll(room, 997)

# the lamp off: music and foley to zero (the switch click stays), ambience to room tone
def silence(a, b, keep_click=True):
    ia, ib = int((a + .04) * SR), int(b * SR); f = int(.02 * SR)
    for buf in (mus, amb): buf[ia:ib] *= 0
    fol[ia:ib] *= 0
    for buf in (mus, amb, fol): buf[ib:ib + f] *= np.linspace(0, 1, f)[:, None]
    amb[ia:ib, 0] += room[ia:ib]; amb[ia:ib, 1] += room[ia:ib]
silence(*T['off']); silence(*T['breath'])

# ─────────── voice (optional) ───────────
def load_voice(path, slot):
    with tempfile.TemporaryDirectory() as td:
        out = os.path.join(td, 'v.wav')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', path, '-ac', '1', '-ar', str(SR), out], check=True)
        x, _ = sf.read(out); nz = np.where(np.abs(x) > .01)[0]
        if len(nz): x = x[max(0, nz[0] - 480): nz[-1] + 2400]
        d = len(x) / SR
        if d > slot:
            r = min(1.2, d / slot); print(f'  {os.path.basename(path)}: {d:.2f}s > slot {slot:.2f}s → atempo {r:.3f}' + ('  (still long: shorten the line)' if d / slot > 1.2 else ''))
            sf.write(out, x, SR); o2 = os.path.join(td, 'v2.wav'); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', out, '-filter:a', f'atempo={r}', o2], check=True); x, _ = sf.read(o2)
    return x
cues = []; have = []
for L in SCRIPT:
    path = next((os.path.join(D, 'voice', L['id'] + e) for e in ('.wav', '.mp3') if os.path.exists(os.path.join(D, 'voice', L['id'] + e))), None)
    if path:
        have.append(L['id']); x = compress(load_voice(path, L['slot']), thr=.2, ratio=3.0); x = x / (np.sqrt(np.mean(x ** 2)) + 1e-9) * .125
        put(vox, x, L['t0']); d = len(x) / SR
    else: d = L['slot'] - .4
    cues.append({'t0': round(L['t0'], 3), 't1': round(min(DUR, L['t0'] + max(1.8, d + .3)), 3), 'text': L['sub']})
json.dump(cues, open(os.path.join(D, 'cues.json'), 'w'), ensure_ascii=False, indent=1)
if have:   # music ducks ~6 dB, foley ~3 dB under the voice
    env = np.abs(vox).max(axis=1); w = int(.12 * SR); env = np.convolve(env, np.ones(w) / w, mode='same'); gk = np.clip(env / .02, 0, 1)
    mus *= (1 - gk * (1 - 10 ** (-6 / 20)))[:, None]; fol *= (1 - gk * (1 - 10 ** (-3 / 20)))[:, None]
print('voice:', ', '.join(have) if have else 'none (put ElevenLabs files in voice/ to add it)')
mixd = (mus * .9 + fol * .75 + amb + vox * 1.6)[:int(DUR * SR)]
mixd = mixd / (np.abs(mixd).max() + 1e-9) * .8
mixd = np.stack([limit(mixd[:, c], .9) for c in range(2)], axis=1)
os.makedirs(os.path.join(D, 'out'), exist_ok=True)
sf.write(os.path.join(D, 'out', 'mix.wav'), mixd.astype(np.float32), SR, subtype='FLOAT')
print('out/mix.wav', f'{len(mixd) / SR:.2f}s')
