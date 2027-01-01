"""Inside Out soundtrack: narration + soft procedural sound effects + a quiet music bed, all made here with numpy.
No samples, no AI audio, no downloads.

  python3 tools/mix.py [project=.]          → data/mix.wav (48 kHz stereo)

Reads data/cues.json (node tools/capture.mjs cues), data/narration.wav if it exists (voice.py or words.py --audio),
and script.json "music": "bed" (the procedural score, default) · "none" · "audio/your-track.mp3" (your own royalty-free
track, any format ffmpeg reads). The music ducks under the voice.

Sound rules (STYLE.md): every effect is soft and rounded, nothing above ~5 kHz, no ticks / hats / glitches / beeps.
Cue types: whoosh slide pop plop gulp boing bubbles sizzle sparkle thud slam tock zip alarm  (+ gain, dur)
"""
import json, subprocess, sys
from pathlib import Path
import numpy as np
from scipy import signal
from scipy.io import wavfile

P = Path(sys.argv[1] if len(sys.argv) > 1 else '.')
SR = 48000
rng = np.random.default_rng(11)
cj = json.loads((P / 'data/cues.json').read_text())
script = json.loads((P / 'script.json').read_text())
DUR = float(cj['duration'])
N = int(DUR * SR) + SR // 10


def lp(x, f, o=2): b, a = signal.butter(o, min(f, SR / 2 - 100) / (SR / 2), 'low'); return signal.lfilter(b, a, x)
def hp(x, f, o=2): b, a = signal.butter(o, f / (SR / 2), 'high'); return signal.lfilter(b, a, x)
def bp(x, f0, f1, o=2): b, a = signal.butter(o, [f0 / (SR / 2), f1 / (SR / 2)], 'band'); return signal.lfilter(b, a, x)
def db(x): return 10 ** (x / 20)
def tt(d): return np.arange(int(d * SR)) / SR
def env(n, a=0.005, r=None):
    """attack a seconds then exponential release over the rest"""
    e = np.ones(n); na = max(1, int(a * SR)); e[:na] = np.linspace(0, 1, na)
    rest = n - na; e[na:] = np.exp(-np.linspace(0, r or 5, rest)) if rest > 0 else 1; return e
def sweep(f0, f1, d, shape='exp'):
    t = tt(d); f = f0 * (f1 / f0) ** (t / d) if shape == 'exp' else f0 + (f1 - f0) * t / d
    return np.sin(2 * np.pi * np.cumsum(f) / SR)
def noise(d): return rng.standard_normal(int(d * SR))


# ---------- the effects ----------
def whoosh(d=0.38, **_):
    n = noise(d); lo, hi = lp(n, 500), lp(n, 2200)
    k = np.sin(np.pi * np.linspace(0, 1, len(n))); x = (lo * (1 - k) + hi * k) * k ** 1.5
    return x / (np.abs(x).max() + 1e-9) * 0.5
def slide(d=1.0, **_):
    n = lp(noise(d), 700); e = np.sin(np.pi * np.linspace(0, 1, len(n))) ** 2
    return n / (np.abs(n).max() + 1e-9) * e * 0.35 + sweep(260, 120, d) * e * 0.08
def pop(**_): x = sweep(560, 240, 0.11) * env(int(0.11 * SR), 0.002, 6); return lp(x, 3000) * 0.7
def plop(**_): x = sweep(700, 180, 0.14) * env(int(0.14 * SR), 0.002, 5); return lp(x, 2500) * 0.6
def gulp(**_):
    a = sweep(320, 140, 0.16) * env(int(0.16 * SR), 0.01, 4); b = sweep(240, 90, 0.2) * env(int(0.2 * SR), 0.01, 4)
    x = np.concatenate([a, np.zeros(int(0.04 * SR)), b]); return lp(x, 1800) * 0.8
def boing(**_):
    d = 0.42; t = tt(d); f = 200 * (1 + 0.6 * t / d) * (1 + 0.08 * np.sin(2 * np.pi * 18 * t))
    return lp(np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.004, 4), 2000) * 0.55
def bubbles(d=2.0, **_):
    x = np.zeros(int(d * SR))
    for _ in range(int(d * 7)):
        st = rng.integers(0, max(1, len(x) - int(0.08 * SR))); f = rng.uniform(380, 900); b = sweep(f, f * 1.6, 0.06) * env(int(0.06 * SR), 0.003, 5)
        x[st:st + len(b)] += b * rng.uniform(0.2, 0.5)
    return lp(x, 2500) * 0.5
def sizzle(d=1.0, **_):
    n = bp(noise(d), 1800, 4500); crack = (rng.random(len(n)) < 0.002).astype(float); crack = lp(crack, 300) * 40
    e = np.minimum(1, np.linspace(0, 6, len(n))) * np.linspace(1, 0.2, len(n)); return n * (0.4 + crack) * e * 0.12
def sparkle(d=1.2, **_):
    notes = [784, 880, 1047, 1175, 1319, 1568]; x = np.zeros(int(d * SR) + SR // 2)
    for k, f in enumerate(notes):
        st = int(k * d / len(notes) * SR); n = int(0.4 * SR); t = tt(0.4)
        x[st:st + n] += (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)) * env(n, 0.004, 6) * 0.22
    return lp(x, 4500)
def thud(**_):
    d = 0.35; t = tt(d); x = np.sin(2 * np.pi * (70 + 40 * np.exp(-t * 30)) * t) * env(len(t), 0.002, 7)
    return x * 0.9 + lp(noise(d), 220) * env(len(t), 0.001, 12) * 0.3
def slam(**_):
    d = 0.5; t = tt(d); x = np.sin(2 * np.pi * (60 + 60 * np.exp(-t * 25)) * t) * env(len(t), 0.002, 6)
    return np.tanh(1.6 * (x + lp(noise(d), 1200) * env(len(t), 0.001, 10) * 0.6)) * 0.9
def tock(**_): d = 0.09; t = tt(d); return (np.sin(2 * np.pi * 420 * t) + 0.3 * np.sin(2 * np.pi * 840 * t)) * env(len(t), 0.001, 9) * 0.35
def zip_(**_):
    d = 0.32; n = bp(noise(d), 400, 3000); k = np.linspace(0, 1, len(n))
    return (n / (np.abs(n).max() + 1e-9) * 0.35 + sweep(300, 1100, d) * 0.12) * np.sin(np.pi * k) ** 1.2
def alarm(d=2.0, **_):
    x = np.zeros(int(d * SR)); one = np.sin(2 * np.pi * 150 * tt(0.22)) * env(int(0.22 * SR), 0.02, 5)
    for st in np.arange(0, d - 0.25, 0.5): i = int(st * SR); x[i:i + len(one)] += one
    return lp(x, 900) * 0.55

def inhale(d=1.0, **_):
    n = bp(noise(d), 300, 2600); k = np.linspace(0, 1, len(n)); e = np.sin(np.pi * np.minimum(1, k * 1.15)) ** 1.5 * (0.6 + 0.4 * k)
    return n / (np.abs(n).max() + 1e-9) * e * 0.5
def heartbeat(**_):
    one = lambda d, f: np.sin(2 * np.pi * f * tt(d)) * env(int(d * SR), 0.004, 7)
    x = np.concatenate([one(0.16, 58), np.zeros(int(0.09 * SR)), one(0.2, 52) * 0.75]); return lp(x, 300) * 1.0

def ding(**_):
    t = tt(1.4); x = sum(np.sin(2 * np.pi * f * t) * g for f, g in [(1318, 1), (2637, 0.35), (3951, 0.12)]) * env(len(t), 0.002, 4); return x * 0.5
def chirp(d=1.0, **_):
    x = np.zeros(int(d * SR))
    for k, st in enumerate(np.arange(0, d - 0.12, 0.17)):
        i = int(st * SR); c = sweep(3200 + (k % 3) * 300, 4400, 0.08) * env(int(0.08 * SR), 0.004, 6); x[i:i + len(c)] += c[:len(x) - i] * (0.6 + 0.4 * rng.random())
    return x * 0.4
def chug(d=2.0, **_):
    x = np.zeros(int(d * SR)); one = bp(noise(0.14), 200, 1600) * env(int(0.14 * SR), 0.005, 6)
    for k, st in enumerate(np.arange(0, d - 0.15, 0.22)): i = int(st * SR); x[i:i + len(one)] += one * (1 if k % 2 == 0 else 0.6)
    return x * 0.7
def stampit(**_):
    t = tt(0.18); x = np.sin(2 * np.pi * 95 * t) * env(len(t), 0.001, 10) + bp(noise(0.18), 1500, 5000) * env(len(t), 0.001, 14) * 0.6; return x * 0.9

def rumble(d=2.0, **_):
    n = noise(d); x = lp(n, 120, 3) * 3.0 + lp(bp(n, 200, 700), 500) * 0.4
    e = np.minimum(1, np.minimum(tt(d) / 0.25, (d - tt(d)) / 0.6)); return x * e * 0.9
def clap(n=1, **_):
    # n soft hand claps (band-passed noise bursts), ~0.2 s apart
    d = 0.2 * n + 0.1; x = np.zeros(int(d * SR))
    for k in range(int(n)):
        one = bp(noise(0.09), 900, 3200) * env(int(0.09 * SR), 0.001, 12); i = int(k * 0.2 * SR); x[i:i + len(one)] += one * (0.8 + 0.2 * rng.random())
    return x
def gasp(d=1.0, **_):
    # a crowd gasp / shriek: many filtered breaths + a few rising tones
    t = tt(d); x = bp(noise(d), 500, 2600) * np.minimum(1, t / 0.08) * np.exp(-t * 2.2) * 1.2
    for k in range(9):
        f0 = 420 + 90 * k + rng.random() * 60; x += np.sin(2 * np.pi * np.cumsum(f0 * (1 + 0.35 * np.minimum(1, t / 0.25))) / SR) * np.minimum(1, t / 0.05) * np.exp(-t * 3) * 0.08
    return x
def chime(**_):
    # the airplane cabin 'bing-bong' (two soft tones)
    x = np.zeros(int(1.4 * SR))
    for st, f in [(0, 784.0), (0.35, 622.3)]:
        t = tt(1.0); tone = (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)) * env(len(t), 0.005, 4); i = int(st * SR); x[i:i + len(tone)] += tone
    return x * 0.6
FX = dict(clap=clap, gasp=gasp, chime=chime, rumble=rumble, ding=ding, chirp=chirp, chug=chug, stamp=stampit, inhale=inhale, heartbeat=heartbeat, whoosh=whoosh, slide=slide, pop=pop, plop=plop, gulp=gulp, boing=boing, bubbles=bubbles, sizzle=sizzle,
          sparkle=sparkle, thud=thud, slam=slam, tock=tock, zip=zip_, alarm=alarm)
LEVEL = dict(clap=-12, gasp=-12, chime=-15, rumble=-14, ding=-17, chirp=-19, chug=-20, stamp=-12, inhale=-15, heartbeat=-8, whoosh=-17, slide=-19, pop=-14, plop=-15, gulp=-11, boing=-15, bubbles=-21, sizzle=-18, sparkle=-17,
             thud=-11, slam=-9, tock=-18, zip=-14, alarm=-17)


# ---------- the music bed: soft pad + plucked arpeggio, 100 BPM, I–vi–IV–V ----------
def spray(d=1.5, **_):
    x = bp(noise(d), 1800, 7000) * (0.8 + 0.2 * np.sin(2 * np.pi * 7 * tt(d))); e = np.ones(len(x)); a = int(0.06 * SR); r = int(0.25 * SR); e[:a] = np.linspace(0, 1, a); e[-r:] = np.linspace(1, 0, r); return x * e * 0.5
def squeak(**_):
    d = 0.32; f = 900 + 500 * np.sin(np.pi * tt(d) / d); ph = np.cumsum(2 * np.pi * f / SR); return (np.sin(ph) + 0.4 * np.sin(2 * ph)) * env(len(ph), 0.01, 3) * 0.35 + bp(noise(d), 1500, 4000) * env(len(ph), 0.01, 4) * 0.2
def clunk(**_):
    d = 0.22; t = tt(d); return (np.sin(2 * np.pi * 180 * t) * 0.8 + np.sin(2 * np.pi * 410 * t) * 0.4) * env(len(t), 0.001, 22) + lp(noise(d), 2500) * env(len(t), 0.001, 40) * 0.6
def crack(**_):
    d = 0.6; x = np.zeros(int(d * SR))
    for k in range(9):
        i = int(rng.uniform(0, 0.35) * SR); n = int(0.03 * SR); x[i:i + n] += hp(noise(0.03), 2500) * env(n, 0.0005, 30) * rng.uniform(0.4, 1)
    tk = tt(0.25); tink = sum(np.sin(2 * np.pi * f * tk) for f in (3100, 4400, 5200)) * env(len(tk), 0.001, 12) * 0.15; j = int(0.15 * SR); x[j:j + len(tk)] += tink
    return x
FX.update(spray=spray, squeak=squeak, clunk=clunk, crack=crack)
LEVEL.update(spray=-20, squeak=-16, clunk=-11, crack=-13)

def skid(d=0.7, **_):
    x = bp(noise(d), 1800, 4200) * env(int(d * SR), 0.01, 2.2); t = tt(d); return x * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * t)) + 0.25 * np.sin(2 * np.pi * (2400 - 600 * t / d) * t) * env(int(d * SR), 0.01, 2.2)
def honk(**_):
    d = 0.55; t = tt(d); f = np.where(t < 0.22, 330 + 220 * t / 0.22, 520 - 140 * (t - 0.22) / 0.33); ph = 2 * np.pi * np.cumsum(f) / SR
    return lp(np.sign(np.sin(ph)) * 0.5 + np.sin(ph * 2) * 0.3, 2500) * env(len(t), 0.01, 1.5)
def whistle(d=1.1, **_):
    t = tt(d); v = 1 + 0.006 * np.sin(2 * np.pi * 5.5 * t); x = sum(np.sin(2 * np.pi * f * v * t) for f in (466, 554, 698)) + 0.2 * bp(noise(d), 400, 3000)
    e = np.minimum(1, t / 0.08) * np.minimum(1, (d - t) / 0.25); return x * e

def music_bed():
    bpm = 100; beat = 60 / bpm; bar = beat * 4
    chords = [[261.6, 329.6, 392.0], [220.0, 261.6, 329.6], [174.6, 220.0, 261.6], [196.0, 246.9, 293.7]]
    x = np.zeros(N)
    nb = int(np.ceil(DUR / bar)) + 1
    for b in range(nb):
        ch = chords[b % 4]; st = int(b * bar * SR); n = int(bar * SR)
        if st >= N: break
        t = tt(bar); e = np.minimum(1, t / 0.4) * np.minimum(1, (bar - t) / 0.4)
        pad = sum(np.sin(2 * np.pi * f / 2 * t) + 0.25 * np.sin(2 * np.pi * f * t) for f in ch) * e * 0.10
        x[st:st + n] += pad[:max(0, min(n, N - st))]
        for k in range(8):                                                       # eighth-note pluck arpeggio
            f = ch[[0, 1, 2, 1, 2, 0, 1, 2][k]] * (2 if k % 4 == 2 else 1); ps = st + int(k * beat / 2 * SR); pn = int(0.5 * SR)
            if ps + pn >= N: continue
            pt = tt(0.5); pl = (np.sin(2 * np.pi * f * pt) + 0.35 * np.sin(4 * np.pi * f * pt)) * env(pn, 0.003, 7) * 0.12
            x[ps:ps + pn] += pl
    x = lp(x, 3200)
    fade = np.ones(N); fo = int(1.2 * SR); fade[-fo:] = np.linspace(1, 0, fo)
    return x / (np.abs(x).max() + 1e-9) * fade

def music_bounce():
    """light comedy: oom-pah bass + staccato plucked melody, 118 BPM, major (script.json "music": "bounce")"""
    bpm = 118; beat = 60 / bpm; x = np.zeros(N)
    prog = [(130.8, [261.6, 329.6, 392.0]), (174.6, [261.6, 349.2, 440.0]), (196.0, [246.9, 293.7, 392.0]), (130.8, [261.6, 329.6, 392.0])]
    mel = [0, 2, 1, 2, 0, 1, 2, 1]
    pl = lambda f, d, g: (np.sin(2 * np.pi * f * tt(d)) + 0.4 * np.sin(4 * np.pi * f * tt(d)) + 0.15 * np.sin(6 * np.pi * f * tt(d))) * env(int(d * SR), 0.003, 9) * g
    for k in range(int(DUR / beat) + 1):
        bass, ch = prog[(k // 8) % 4]; i = int(k * beat * SR)
        b = pl(bass if k % 2 == 0 else bass * 1.5, 0.3, 0.35) if k % 2 == 0 else pl(ch[0] / 2 * 1.5, 0.22, 0.18)
        if i + len(b) < N: x[i:i + len(b)] += b
        if k % 2 == 1:
            c = sum(pl(f, 0.16, 0.07) for f in ch)
            if i + len(c) < N: x[i:i + len(c)] += c
        f = ch[mel[k % 8]] * 2; m = pl(f, 0.18, 0.09); j = i + int(beat / 2 * SR) if k % 4 == 3 else i
        if j + len(m) < N and k % 8 not in (3, 7): x[j:j + len(m)] += m
    x = lp(x, 4200); fade = np.ones(N); fo = int(1.2 * SR); fade[-fo:] = np.linspace(1, 0, fo)
    return x / (np.abs(x).max() + 1e-9) * fade

def music_disco():
    """four-on-the-floor lounge disco: soft round kick, octave bass, offbeat electric-piano stabs, 120 BPM"""
    bpm = 120; beat = 60 / bpm; x = np.zeros(N)
    prog = [(110.0, [220.0, 261.6, 329.6]), (146.8, [293.7, 349.2, 440.0]), (98.0, [246.9, 293.7, 392.0]), (130.8, [261.6, 329.6, 392.0])]
    kick = lambda: np.sin(2 * np.pi * np.cumsum(np.linspace(120, 48, int(0.22 * SR))) / SR) * env(int(0.22 * SR), 0.002, 6) * 0.8
    pl = lambda f, d, g: (np.sin(2 * np.pi * f * tt(d)) + 0.5 * np.sin(4 * np.pi * f * tt(d)) + 0.2 * np.sin(6 * np.pi * f * tt(d))) * env(int(d * SR), 0.004, 7) * g
    for k in range(int(DUR / (beat / 2)) + 1):
        i = int(k * beat / 2 * SR); bass, ch = prog[(k // 16) % 4]
        if k % 2 == 0: kk = kick(); x[i:i + len(kk)] += kk[:max(0, N - i)]
        b = pl(bass if k % 2 == 0 else bass * 2, 0.2, 0.45); x[i:i + len(b)] += b[:max(0, N - i)]
        if k % 2 == 1: c = sum(pl(f, 0.18, 0.09) for f in ch); x[i:i + len(c)] += c[:max(0, N - i)]
    x = lp(x, 4000); fade = np.ones(N); fo = int(1.2 * SR); fade[-fo:] = np.linspace(1, 0, fo)
    return x / (np.abs(x).max() + 1e-9) * fade

def music_tension():
    """low drone + slow minor pulse, for mysterious / tense explainers (script.json "music": "tension")"""
    t = np.arange(N) / SR; x = np.zeros(N)
    for f, g in [(55, 0.5), (82.4, 0.3), (110, 0.2), (130.8, 0.12)]: x += np.sin(2 * np.pi * f * t + np.sin(t * 0.3) * 0.5) * g
    x *= 0.55 + 0.45 * np.sin(2 * np.pi * t / 8) ** 2
    beat = 60 / 84; ping = lambda f: (np.sin(2 * np.pi * f * tt(1.2)) + 0.3 * np.sin(4 * np.pi * f * tt(1.2))) * env(int(1.2 * SR), 0.01, 5)
    seq = [220.0, 261.6, 196.0, 174.6]
    for k in range(int(DUR / (beat * 2))):
        i = int(k * beat * 2 * SR); pg = ping(seq[(k // 2) % 4]) * 0.35
        if i + len(pg) < N: x[i:i + len(pg)] += pg
    x = lp(x, 2200); fade = np.ones(N); fo = int(1.5 * SR); fade[-fo:] = np.linspace(1, 0, fo); fi = int(0.8 * SR); fade[:fi] *= np.linspace(0, 1, fi)
    return x / (np.abs(x).max() + 1e-9) * fade


def squish(**_):
    d = 0.28; t = tt(d); x = lp(noise(d), 900) * env(len(t), 0.01, 7) * 0.8 + sweep(260, 120, d) * env(len(t), 0.01, 8) * 0.3; return x
def rustle(d=0.8, **_):
    n = bp(noise(d), 1200, 4500); k = np.linspace(0, 1, len(n)); am = 0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 9 * tt(d)))
    return n * am * np.sin(np.pi * k) * 0.5
def shriek(d=0.9, **_):
    x = np.zeros(int(d * SR))
    for k in range(5):
        f0 = 900 + rng.random() * 500; dd = 0.12; c = sweep(f0, f0 * 1.5, dd) * env(int(dd * SR), 0.005, 4); i = int(k * 0.15 * SR)
        if i < len(x): x[i:i + len(c)] += c[:len(x) - i] * 0.6
    return lp(x, 4000)
def roar(d=1.0, **_):
    t = tt(d); f = 95 + 25 * np.sin(2 * np.pi * 6 * t); tone = np.sin(2 * np.pi * np.cumsum(f) / SR); n = lp(noise(d), 700) * (0.6 + 0.4 * np.sin(2 * np.pi * 30 * t))
    e = np.minimum(1, t / 0.06) * np.exp(-t * 1.8); return np.tanh(2.2 * (tone * 0.7 + n)) * e * 0.8
FX.update(squish=squish, rustle=rustle, shriek=shriek, roar=roar)
LEVEL.update(squish=-12, rustle=-18, shriek=-16, roar=-10)
FX.update(skid=skid, honk=honk, whistle=whistle)
LEVEL.update(skid=-17, honk=-14, whistle=-17)

def oink(**_):
    d = 0.32; t = tt(d); f = 210 - 70 * t / d + 20 * np.sin(2 * np.pi * 30 * t); ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sign(np.sin(ph)) * 0.6 + lp(noise(d), 1500) * 0.5; x = bp(x, 300, 1800)
    x2 = np.concatenate([x * env(len(t), 0.01, 3), np.zeros(int(0.05 * SR)), (x * env(len(t), 0.01, 3))[:int(0.2 * SR)] * 0.8])
    return x2
def goose(**_):
    d = 0.3; t = tt(d); f = 420 + 90 * np.sin(np.pi * t / d); ph = 2 * np.pi * np.cumsum(f) / SR
    x = bp(np.sign(np.sin(ph)) * 0.6 + np.sin(ph * 3) * 0.3, 500, 3000) * env(len(t), 0.01, 2.5)
    return np.concatenate([x, np.zeros(int(0.07 * SR)), x * 0.8])
FX.update(oink=oink, goose=goose)
LEVEL.update(oink=-14, goose=-15)

def moo(d=0.95, **_):
    t = tt(d); f = 150 + 55 * np.minimum(1, t / 0.3) - 60 * np.maximum(0, (t - 0.6) / 0.35); f = f * (1 + 0.012 * np.sin(2 * np.pi * 6 * t)); ph = 2 * np.pi * np.cumsum(f) / SR
    x = sum(np.sin(k * ph) / k for k in range(1, 9)); x = lp(x, 500 + 0) * 0.8 + bp(x, 500, 1100) * 0.6
    return x * np.minimum(1, t / 0.1) * np.minimum(1, (d - t) / 0.2)
FX.update(moo=moo)
LEVEL.update(moo=-10)

def cluck(n=3, **_):
    out = []
    for k in range(n):
        last = k == n - 1; d = 0.2 if last else 0.07; t = tt(d); f = (520 + 420 * np.sin(np.pi * t / d)) * (1.15 if last else 1.0); ph = 2 * np.pi * np.cumsum(f) / SR
        x = sum(np.sin(j * ph) / j for j in range(1, 6)) * np.sin(np.pi * t / d) ** 0.7 * (1 if last else 0.6); out += [bp(x, 500, 2600), np.zeros(int(0.045 * SR))]
    return np.concatenate(out)
def crickets(d=1.0, **_):
    t = tt(d); return np.sin(2 * np.pi * 3900 * t) * (np.sin(2 * np.pi * 22 * t) > 0) * (np.mod(t, 0.5) < 0.26) * 0.5
FX.update(cluck=cluck, crickets=crickets)
LEVEL.update(cluck=-12, crickets=-26)

def drill(d=1.0, **_):
    t = tt(d); f = 95 + 25 * np.minimum(1, t * 6) + 6 * np.sin(2 * np.pi * 7 * t); ph = 2 * np.pi * np.cumsum(f) / SR
    x = signal.sawtooth(ph) * 0.5 + signal.sawtooth(ph * 5.02) * 0.3 + bp(noise(d), 900, 3000) * 0.35; e = np.minimum(1, np.minimum(t / 0.03, (d - t) / 0.05)); return lp(x, 3200) * e * 0.5
def click(**_):
    d = 0.16; t = tt(d); return (np.sin(2 * np.pi * 2300 * t) * np.exp(-t * 70) + 0.8 * np.sin(2 * np.pi * 900 * t) * np.exp(-t * 45) + bp(noise(d), 1500, 5000) * np.exp(-t * 90) * 0.5)
def scrape(d=0.6, **_):
    t = tt(d); x = bp(noise(d), 1100, 3600) * (0.55 + 0.45 * np.sign(np.sin(2 * np.pi * (26 + 14 * t) * t))); return (x + 0.35 * np.sin(2 * np.pi * (1500 + 260 * np.sin(2 * np.pi * 5 * t)) * t)) * np.minimum(1, np.minimum(t / 0.02, (d - t) / 0.06))
FX.update(drill=drill, click=click, scrape=scrape)
LEVEL.update(drill=-20, click=-11, scrape=-12)

def _sour(f, d, g=1.0):
    t = tt(d); x = sum(np.sin(2 * np.pi * f * k * m * t) / k ** 1.3 for k in range(1, 6) for m in (1.0, 1.017)); return (x + 0.25 * bp(noise(d), 800, 2500) * np.exp(-t * 60)) * np.exp(-t * 4.2) * np.minimum(1, t / 0.004) * g
def _seq(notes, d):
    x = np.zeros(int(d * SR))
    for at, f, l in notes:
        i = int(at * SR); s = _sour(f, l)[:max(0, len(x) - i)]; x[i:i + len(s)] += s
    return x
def plonk(d=0.8, **_): return _seq([(0, f * k, d) for f, k in ((196, 1), (208, 1.01), (277, .985), (370, 1.02))], d)
def jangle(d=1.2, **_):   # a piano being carried: loose notes on every step
    fs = [262, 175, 330, 233, 415, 156, 294, 370]; return _seq([(i * 0.17, fs[i % 8] * (1 + .02 * (i % 3 - 1)), .5) for i in range(int(d / 0.17))], d)
def badelise(d=2.4, **_): # the first bars of Fuer Elise (1810) on an untuned piano
    fs = [659, 622, 659, 610, 659, 494, 600, 523, 432]; return _seq([(i * 0.19, f, .55) for i, f in enumerate(fs)] + [(8 * .19, 110, .8), (9.5 * .19, 233, .8), (9.5 * .19, 247, .8)], d)
FX.update(plonk=plonk, jangle=jangle, badelise=badelise)
LEVEL.update(plonk=-9, jangle=-12, badelise=-6)

def load_audio(f):
    out = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(f), '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    a = np.frombuffer(out, dtype=np.float32).reshape(-1, 2).astype(np.float64); return a


mix = np.zeros((N, 2))
# voice
vf = P / 'data/narration.wav'
voice = None
if vf.exists():
    v = load_audio(vf)[:N]; voice = np.zeros((N, 2)); voice[:len(v)] = v
    rms = np.sqrt(np.mean(voice ** 2) + 1e-12); voice *= db(-19) / rms
    mix += voice
def toot(**_):
    d=0.42; t=tt(d); f=330+260*(t/d)**1.5+18*np.sin(2*np.pi*31*t); ph=2*np.pi*np.cumsum(f)/SR
    x=np.tanh(3*np.sin(ph))*(0.55+0.45*np.sign(np.sin(2*np.pi*46*t))); return lp(x,2600)*env(len(t),0.01,2.2)*0.8
def crunch(**_):
    d=0.85; x=np.zeros(int(d*SR))
    for a,g in ((0,1),(.3,.7),(.55,.5)):
        for k in range(16):
            j=int((a+rng.uniform(0,.13))*SR); n=int(rng.uniform(.012,.035)*SR); x[j:j+n]+=bp(rng.standard_normal(n),500,5200)*env(n,0.0005,9)*rng.uniform(.5,1)*g
        j=int(a*SR); b=sweep(180,70,.12)*env(int(.12*SR),.002,7); x[j:j+len(b)]+=b*g
    return x
FX.update(crunch=crunch); LEVEL.update(crunch=-4)
FX.update(toot=toot); LEVEL.update(toot=-9)
def snore(d=1.0, **_):
    t=tt(d); x=signal.sawtooth(2*np.pi*(62+14*np.sin(np.pi*t/d))*t)*(0.6+0.4*np.sign(np.sin(2*np.pi*23*t))); return (bp(x,120,900)+0.4*bp(noise(d),300,1400))*np.sin(np.pi*t/d)**0.8
def creak(d=0.8, **_):
    t=tt(d); f=170+90*np.sin(np.pi*t/d)+40*t/d; ph=2*np.pi*np.cumsum(f)/SR; return bp(signal.sawtooth(ph)*(0.5+0.5*np.sign(np.sin(2*np.pi*(17+10*t)*t))),250,2400)*np.minimum(1,np.minimum(t/0.03,(d-t)/0.1))
def splash(d=1.2, **_):
    t=tt(d); return (lp(noise(d),3800)*np.exp(-t*3.2)+0.6*lp(noise(d),500)*np.exp(-t*5))*np.minimum(1,t/0.01)
FX.update(snore=snore, creak=creak, splash=splash); LEVEL.update(snore=-12, creak=-12, splash=-7)
# music
mus = script.get('music', 'bed')
if mus and mus != 'none':
    if mus == 'bounce+disco':
        sw = int(float(script.get('music_switch', 10)) * SR); a = music_bounce(); b = music_disco(); m = np.zeros(N)
        xf = int(0.25 * SR); fo = np.ones(N); fo[sw:] = 0; fo[sw - xf:sw] = np.linspace(1, 0, xf); m = a * fo * 0.9 + b * (1 - fo)
        if script.get('music_stop'): st = int(float(script['music_stop']) * SR); m[st:] *= 0.0
    else:
      m = music_bed() if mus == 'bed' else music_tension() if mus == 'tension' else music_bounce() if mus == 'bounce' else None
    if m is None:
        a = load_audio(P / mus)[:N]; m = np.zeros(N); m[:len(a)] = a.mean(1); m /= np.abs(m).max() + 1e-9
    m = np.stack([m, m], 1) * db(-15 if voice is not None else -20)
    if voice is not None:                                                        # duck under the voice
        lev = np.abs(voice.mean(1)); lev = signal.lfilter([1 - 0.9995], [1, -0.9995], lev); lev /= lev.max() + 1e-9
        m *= (1 - 0.55 * np.clip(lev * 3, 0, 1))[:, None]
    mix += m
# effects
for c in cj['cues']:
    fn = FX.get(c['type'])
    if not fn: print('unknown cue type, skipped:', c['type']); continue
    x = fn(**({'d': c['dur']} if c.get('dur') else {}), **({'n': c['n']} if c.get('n') else {}))
    x = lp(x, 5000) * db(LEVEL[c['type']]) * c.get('gain', 1.0) / (np.abs(x).max() + 1e-9) * 0.9
    i = int(c['t'] * SR); n = min(len(x), N - i)
    if n > 0 and i >= 0: pan = c.get('pan', 0.0); mix[i:i + n, 0] += x[:n] * (1 - max(0, pan)); mix[i:i + n, 1] += x[:n] * (1 + min(0, pan))
# master: gentle soft-clip, peak -1 dBFS
mix = np.tanh(mix * 1.2) / 1.2
mix *= db(-1) / (np.abs(mix).max() + 1e-9)
wavfile.write(P / 'data/mix.wav', SR, (mix * 32767).astype(np.int16))
print(f"data/mix.wav: {DUR:.2f} s · voice: {'yes' if voice is not None else 'NO (captions-only)'} · music: {mus} · {len(cj['cues'])} cues")
