"""mix.py — original score + foley + (optional) ElevenLabs voice → out/mix.wav, and the subtitle cues.

Score: A minor, 120 BPM, tuned mallets (synthesised), a low sine pulse, a pad. Two sound families:
disorder (story 3 before the patch) is detuned and scattered in pan; everything else is one in-key, centred family.
Voice: if voice/v1.mp3 … v5.mp3 (or .wav) exist, each is placed at its t0 from script.json (sped up gently with
ffmpeg atempo if it is longer than its slot), compressed, and music/foley duck under it. No voice files → no voice.
Run from anywhere:  LIB=<library> python mix.py
"""
import os, sys, json, subprocess, tempfile, numpy as np, soundfile as sf
D = os.path.dirname(os.path.abspath(__file__))
LIB = os.environ.get('LIB') or os.path.abspath(os.path.join(D, '../..'))
sys.path.insert(0, LIB)
from core.audio.sfx import SR, t_, env_exp, bp, lp, hp, noise, norm, add, compress, limit

TL = json.load(open(os.path.join(D, 'timeline.json'))); T = TL['T']; DUR = TL['DUR']
EV = json.load(open(os.path.join(D, 'events.json')))['ev']
SCRIPT = json.load(open(os.path.join(D, 'script.json')))['lines']
rng = np.random.default_rng(1212)
N = int(DUR * SR) + SR
mus = np.zeros((N, 2)); fol = np.zeros((N, 2)); amb = np.zeros((N, 2)); vox = np.zeros((N, 2))
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
BEAT = 0.5; S16 = BEAT / 4

# ─────────── timbres ───────────
def sine(f, d, tau, ph=0): return np.sin(2 * np.pi * f * t_(d) + ph) * env_exp(d, tau)
def marimba(m, v=1.0, cents=0.0, d=0.9):
    f = hz(m) * 2 ** (cents / 1200)
    x = sine(f, d, .22) + sine(f * 3.93, d, .05) * .28 + sine(f * 9.2, d, .012) * .12 + lp(noise(d), 3000) * env_exp(d, .003) * .25
    return norm(x) * v
def vibes(m, v=1.0, d=2.2):
    f = hz(m); tt = t_(d); trem = 1 + .25 * np.sin(2 * np.pi * 5.5 * tt)
    return norm((sine(f, d, .9) + sine(f * 4, d, .25) * .2) * trem) * v
def glock(m, v=1.0, d=1.4):
    f = hz(m); return norm(sine(f, d, .5) + sine(f * 2.76, d, .15) * .4 + sine(f * 5.4, d, .05) * .2) * v
def glass(f, v=1.0, d=.5):
    return norm(sine(f, d, d * .35) + sine(2 * f, d, d * .18) * .35 + sine(2.76 * f, d, d * .1) * .22 + hp(noise(d), 5000) * env_exp(d, .002) * .3) * v
def felt(v=1.0, f=320):
    d = .09; return norm(sine(f, d, .018) + lp(noise(d), 1400) * env_exp(d, .006) * .7 + sine(f * 2.01, d, .01) * .3) * v
def tick(v=1.0):
    d = .03; return norm(bp(noise(d), 1500, 3200) * env_exp(d, .0025) + sine(2100, d, .004) * .6) * v
def keyclick(v=1.0):
    d = .06; p = 1 + rng.uniform(-.08, .08); return norm(bp(noise(d), 1400 * p, 5200 * p) * env_exp(d, .004) + sine(180 * p, d, .012) * .45) * v
def whoosh(d=.3, lo=500, hi=4000, v=1.0, up=True):
    n = noise(d); out = np.zeros_like(n); L = len(n); step = 480
    for i in range(0, L, step):
        u = i / L; u = u if up else 1 - u; f = lo * (hi / lo) ** u; w = min(step, L - i)
        out[i:i + w] = bp(n[max(0, i - 1500):i + w], f * .75, min(f * 1.3, SR / 2 - 100))[-w:]
    return norm(out * np.sin(np.pi * t_(d) / d) ** 1.5) * v
def thump(v=1.0, f=60, d=.4):
    tt = t_(d); return norm(np.sin(2 * np.pi * f * tt * (1 - .25 * tt)) * env_exp(d, .09) + lp(noise(d), 260) * env_exp(d, .02) * .6) * v
def blip(f, v=1.0):
    d = .07; tt = t_(d); sq = np.sign(np.sin(2 * np.pi * f * tt)); return norm(lp(sq, 4000) * env_exp(d, .02)) * v
def press(v=1.0):           # felt mallet + 55→40 Hz sine drop
    d = 2.4; tt = t_(d); f = 40 + 15 * np.exp(-tt / .35)
    return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(d, .5) + lp(noise(d), 700) * env_exp(d, .012) * .9 + sine(140, d, .05) * .5) * v
def shimmer(d=1.2, v=1.0):
    return norm(whoosh(d, 3000, 9500, 1, True) * .6 + sum(sine(hz(m), d, d * .5) * .15 for m in (81, 88, 93))) * v
def pad_note(m, d, v=1.0):
    tt = t_(d); f = hz(m); x = sum(np.sin(2 * np.pi * f * (1 + dc) * tt) for dc in (-.003, 0, .003)) / 3
    x = x + .25 * np.sin(2 * np.pi * 2 * f * tt); a = np.minimum(1, tt / .8) * np.minimum(1, (d - tt) / .8)
    return lp(x, 2200) * a * v
def addm(buf, x, at, gain=1.0, pan=0.0):
    if at < 0 or at >= DUR: return
    add(buf, x, at, gain, pan)

# ─────────── score ───────────
PAT = [69, 76, 72, 79, 69, 74, 76, 71]          # A4 E5 C5 G5 A4 D5 E5 B4
def pattern(t0, t1, v=.32, phase_drift=0.0, cents_spread=0.0, scatter=False, drop_from=None):
    k = 0; t = t0
    while t < t1 - 1e-6:
        m = PAT[k % len(PAT)]
        keep = True
        if drop_from is not None and t >= drop_from:     # subtractive: one note fewer per beat until one is left
            nb = int((t - drop_from) / BEAT) + 1; keep = (k % len(PAT)) >= min(7, nb)
        if keep:
            c = rng.uniform(-cents_spread, cents_spread)
            pan = rng.uniform(-.8, .8) if scatter else -.18
            addm(mus, marimba(m, 1, c), t, v, pan)
            if phase_drift:                              # the second voice, drifting against the first
                td = t + phase_drift * (t - t0) / max(1e-3, t1 - t0)
                if td < t1: addm(mus, marimba(m + 12 if k % 4 == 0 else m, 1, c), td, v * .6, .22)
        k += 1; t += BEAT / 2
def pulse(t0, t1, v=.5):
    t = t0
    while t < t1 - 1e-6:
        d = .32; x = sine(55, d, .12) + sine(110, d, .06) * .45 + sine(165, d, .03) * .2
        addm(mus, norm(x), t, v); t += BEAT
def pad(t0, t1, notes=(57, 60, 64, 71), v=.06):
    for m in notes: addm(mus, pad_note(m, t1 - t0), t0, v, 0)

# intro: pulse + an additive build, one note per tile
pulse(0.0, T['s1'], .45)
for i, m in enumerate([69, 72, 76]): addm(mus, marimba(m, 1), T['tiles'][i], .45, 0)
addm(mus, vibes(81, 1, 2.5), T['title'], .16, 0)
# story 1: pad + phasing marimba
pad(T['s1'], T['s3'] + .2)
pattern(T['s1'] + BEAT, T['s2'], .26, phase_drift=S16 * 3)
pulse(T['s1'], T['s2'], .32)
# story 2: + vibes on each chip, same pattern
pattern(T['s2'], T['s3'], .26, phase_drift=S16 * 2)
pulse(T['s2'], T['s3'], .32)
for i, m in enumerate([69, 72, 76]): addm(mus, vibes(m + 12, 1), T['s2Chips'][i], .22, 0)
addm(mus, vibes(83, 1, 3), T['s2Ring'], .14, 0)
# story 3a: disorder family — detuned, scattered, shaker; stops dead at the freeze
pattern(T['s3'], T['freeze'], .22, cents_spread=35, scatter=True)
pulse(T['s3'], T['freeze'], .38)
t = T['storm'][0]
while t < T['freeze']:
    addm(mus, norm(hp(noise(.05), 6000) * env_exp(.05, .012)), t, .05 + .05 * (t - T['s3']) / 4, rng.uniform(-.6, .6)); t += S16
# story 3b: low pulse, then in-key glock on each patch, pad returns brighter
pulse(T['stamp'], T['breath'], .4)
for r, m in enumerate([76, 79, 81, 84]): addm(mus, glock(m + 12, 1), T['rows'][r], .2, 0)
pad(T['clear'], T['breath'], (60, 64, 69, 71), .07)
pattern(T['clear'], T['breath'], .2)
# outro: pattern loses a note per beat until one is left; one chord on the press
pattern(T['out'], T['press'], .25, drop_from=T['away'][0])
pulse(T['out'], T['press'], .3)
for m in (57, 64, 69, 72, 76): addm(mus, vibes(m, 1, 3.0), T['press'], .14, 0)

# ─────────── foley from the page's events ───────────
A_PENT = [69, 72, 74, 76, 79, 81, 84]
for e in EV:
    t, ty = e['t'], e['type']
    if ty == 'glyph': addm(fol, norm(bp(noise(.04), 2500, 8000) * env_exp(.04, .008)), t, .08, rng.uniform(-.3, .3))
    elif ty == 'lock': addm(fol, glass(hz(81 if e.get('hi') else 76), 1, .6), t, .35)
    elif ty == 'pull': addm(fol, whoosh(.5, 3000, 500, 1, False), t, .2)
    elif ty == 'sweep': addm(fol, shimmer(e.get('d', 1.2)), t, .12)
    elif ty == 'wipe': [addm(fol, keyclick(1), t + k * .05, .12, -.1 + k * .02) for k in range(8)]
    elif ty == 'tile': addm(fol, thump(1, 90, .25), t + .2, .3); addm(fol, felt(1, 300), t + .2, .25)
    elif ty == 'expand': addm(fol, whoosh(.45, 400, 3500), t - .05, .28)
    elif ty == 'collapse': addm(fol, whoosh(.35, 3500, 500, 1, False), t, .2)
    elif ty == 'tick': addm(fol, glass(hz(A_PENT[4 + e['i']]), 1, .7), t, .3)
    elif ty == 'retick': addm(fol, glass(hz(A_PENT[3 + e['i']] + 12), 1, .5), t, .18)
    elif ty == 'line': addm(fol, tick(1), t, .12)
    elif ty == 'card' or ty == 'window': addm(fol, whoosh(.25, 800, 4000), t - .05, .18); addm(fol, felt(1, 260), t + .2, .25)
    elif ty == 'caret_in': addm(fol, tick(1), t, .15)
    elif ty == 'grab': addm(fol, felt(1, 420), t, .3)
    elif ty == 'drag':
        d = e['d']; x = bp(noise(d), 600, 2400) * np.sin(np.pi * t_(d) / d) ** .5
        addm(fol, norm(x), t, .06)
    elif ty == 'release': addm(fol, felt(1, 360), t, .25)
    elif ty == 'fly': addm(fol, whoosh(.4, 600, 5000), t, .15, .3)
    elif ty == 'chip': addm(fol, felt(1, 320), t, .3); addm(fol, glass(hz(A_PENT[e['i'] * 2]), 1, .5), t, .15)
    elif ty == 'ring': addm(fol, shimmer(e['d']), t, .06)
    elif ty == 'warn': addm(fol, blip(880, 1), t, .12, 0); addm(fol, blip(932, 1), t + .12, .12, 0)
    elif ty == 'qr': addm(fol, blip(rng.uniform(700, 1900), 1), t, .1, rng.uniform(-.8, .8))
    elif ty == 'stamp': addm(fol, thump(1, 52, .6), t, .55); addm(fol, norm(lp(noise(.25), 900) * env_exp(.25, .04)), t, .3)
    elif ty == 'whip': addm(fol, whoosh(.3, 5000, 400, 1, False), t, .3)
    elif ty == 'patch': addm(fol, felt(1, 340), t, .2); addm(fol, tick(1), t + .02, .12)
    elif ty == 'clear': addm(fol, shimmer(1.0), t, .1)
    elif ty == 'away': addm(fol, norm(whoosh(.18, 4000, 800, 1, False)), t, .12); addm(fol, tick(1), t + .2, .1)
    elif ty == 'button': addm(fol, thump(1, 80, .3), t + .1, .3); addm(fol, glass(hz(81), 1, .9), t + .1, .2)
    elif ty == 'press': addm(fol, press(1), t, .7)

# ambience: quiet room, a fan + coil whine rising through the storm
room = lp(noise(DUR + 1), 400) * .004
amb[:len(room), 0] += room; amb[:len(room), 1] += np.roll(room, 997)
i0, i1 = int(T['s3'] * SR), int(T['freeze'] * SR)
tt = np.arange(i1 - i0) / SR; whine = np.sin(2 * np.pi * (5200 + 300 * tt) * tt) * .002 * (tt / tt[-1]) ** 2
amb[i0:i1, 0] += whine; amb[i0:i1, 1] += whine

# silences: digital zero at the freeze (music, foley, ambience), near-silence for the breath
def zero(buf, a, b, keep=0.0, fade=.01):
    ia, ib, f = int(a * SR), int(b * SR), int(fade * SR)
    buf[ia:ib] *= keep
    ramp = np.linspace(keep, 1, f)[:, None]; buf[ib:ib + f] *= ramp
for b in (mus, fol, amb): zero(b, T['freeze'], T['stamp'])
zero(mus, T['breath'], T['out'], 0.0); zero(fol, T['breath'] + .05, T['out'] - .4, 0.0)

# ─────────── voice (optional) ───────────
def load_voice(path, slot):
    with tempfile.TemporaryDirectory() as td:
        out = os.path.join(td, 'v.wav')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', path, '-ac', '1', '-ar', str(SR), out], check=True)
        x, _ = sf.read(out)
        # trim silence at both ends
        nz = np.where(np.abs(x) > 0.01)[0]
        if len(nz): x = x[max(0, nz[0] - 480): nz[-1] + 2400]
        d = len(x) / SR
        if d > slot:
            r = min(1.2, d / slot)
            print(f'  {os.path.basename(path)}: {d:.2f}s > slot {slot:.2f}s → atempo {r:.3f}' + ('  (still long: shorten the line)' if d / slot > 1.2 else ''))
            sf.write(out, x, SR); o2 = os.path.join(td, 'v2.wav')
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', out, '-filter:a', f'atempo={r}', o2], check=True)
            x, _ = sf.read(o2)
    return x
cues = []; have_voice = False
for L in SCRIPT:
    path = next((os.path.join(D, 'voice', L['id'] + ext) for ext in ('.wav', '.mp3') if os.path.exists(os.path.join(D, 'voice', L['id'] + ext))), None)
    if path:
        have_voice = True
        x = compress(load_voice(path, L['slot']), thr=.2, ratio=3.0)
        x = x / (np.sqrt(np.mean(x ** 2)) + 1e-9) * .12
        addm(vox, x, L['t0'], 1.0, 0); d = len(x) / SR
    else:
        d = L['slot'] - .4
    cues.append({'t0': round(L['t0'], 3), 't1': round(min(DUR, L['t0'] + max(1.8, d + .3)), 3), 'text': L['sub']})
json.dump(cues, open(os.path.join(D, 'cues.json'), 'w'), ensure_ascii=False, indent=1)

# ducking: music −8 dB, foley −4 dB under the voice
if have_voice:
    env = np.abs(vox).max(axis=1); w = int(.12 * SR)
    env = np.convolve(env, np.ones(w) / w, mode='same'); g = np.clip(env / .02, 0, 1)
    mus *= (1 - g * (1 - 10 ** (-8 / 20)))[:, None]; fol *= (1 - g * (1 - 10 ** (-4 / 20)))[:, None]
print('voice:', 'yes (' + ', '.join(L['id'] for L in SCRIPT if any(os.path.exists(os.path.join(D, 'voice', L['id'] + e)) for e in ('.wav', '.mp3'))) + ')' if have_voice else 'none (put ElevenLabs files in voice/ to add it)')

mixd = mus * .9 + fol * .8 + amb + vox * 1.6
mixd = mixd[:int(DUR * SR)]
mixd = mixd / (np.abs(mixd).max() + 1e-9) * .8
mixd = np.stack([limit(mixd[:, c], .9) for c in range(2)], axis=1)
os.makedirs(os.path.join(D, 'out'), exist_ok=True)
sf.write(os.path.join(D, 'out', 'mix.wav'), mixd.astype(np.float32), SR, subtype='FLOAT')
print('out/mix.wav', f'{len(mixd) / SR:.2f}s')
