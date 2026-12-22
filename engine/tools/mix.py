"""History shorts soundtrack: narration + sound effects + optional music bed.
Effects: the sample files in sfx/ (whip stamp burst boom paper flash tank string pen) or the soft procedural ones below.

  python3 tools/mix.py [project=.]          → data/mix.wav (48 kHz stereo)

Reads data/cues.json (node tools/capture.mjs cues), data/narration.wav if it exists (voice.py or words.py --audio),
and script.json "music": "bed" (the procedural score, default) · "none" · "audio/your-track.mp3" (your own royalty-free
track, any format ffmpeg reads). The music ducks under the voice.

Sound rules (STYLE.md): every effect is soft and rounded, nothing above ~5 kHz, no ticks / hats / glitches / beeps.
Cue types: whip stamp burst boom paper flash tank string pen (samples) · whoosh slide pop plop gulp boing bubbles sizzle sparkle thud slam tock zip alarm  (+ gain, dur)
"""
import json, os, subprocess, sys
from pathlib import Path
import numpy as np
from scipy import signal
from scipy.io import wavfile

P = Path(sys.argv[1] if len(sys.argv) > 1 else '.')
SR = 48000
rng = np.random.default_rng(11)
cj = json.loads((P / 'data/cues.json').read_text())
script = json.loads((P / 'script.json').read_text())
# Score, ambience and effects sit this many dB lower than before (voice unchanged), so a song added in the
# Instagram / YouTube app plays clearly under the narration. 0 = the original balance.
BED_DB = float(os.environ.get('MIX_BED_DB', script.get('bed_db', -7)))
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

def step(**_):
    """a footstep on earth/stone: soft low thump + a little gravel"""
    d = 0.12; t = tt(d); thump = np.sin(2 * np.pi * (90 + 60 * np.exp(-t * 60)) * t) * env(len(t), 0.002, 9)
    return lp(thump * 0.8 + bp(noise(d), 500, 2500) * env(len(t), 0.001, 14) * 0.5, 3000)
def pebble(**_):
    """two or three small stones skittering down rock"""
    x = np.zeros(int(0.7 * SR))
    for k in range(int(rng.integers(2, 4))):
        st = int(rng.uniform(0, 0.45) * SR); d = 0.04; c = bp(noise(d), 1400, 3800) * env(int(d * SR), 0.0005, 10) * (1 - k * 0.25)
        x[st:st + len(c)] += c
    return x
def riser(d=1.0, **_):
    """tension riser into a hit: noise + tone sweeping up, growing"""
    t = tt(d); k = (t / d) ** 2.2
    tone = sweep(110, 440, d) * 0.4 + sweep(165, 660, d) * 0.25
    return lp(bp(noise(d), 300, 3500) * 0.6 + tone, 4000) * k
def braam(**_):
    """the cinematic 'braam': massive low brass with an opening filter + sub, long tail"""
    d = 3.0; t = tt(d); x = np.zeros(len(t))
    for f, g in [(36.7, 1.0), (73.4, 0.8), (110.0, 0.5), (146.8, 0.3)]:
        for h in range(1, 9): x += np.sin(2 * np.pi * f * h * t * (1 + 0.002 * h)) * g / h
    e = np.minimum(1, t / 0.06) * np.exp(-t * 0.9)
    cut = 300 + 1800 * np.exp(-t * 2.5)
    y = np.zeros_like(x); b = 512
    for i in range(0, len(x), b):
        bb, aa = signal.butter(2, min(cut[i], SR / 2 - 100) / (SR / 2), 'low'); y[i:i + b] = signal.lfilter(bb, aa, x[i:i + b])
    return np.tanh(y * e * 1.4) + np.sin(2 * np.pi * 36.7 * t) * e * 0.6

FX = dict(step=step, pebble=pebble, riser=riser, braam=braam, inhale=inhale, heartbeat=heartbeat, whoosh=whoosh, slide=slide, pop=pop, plop=plop, gulp=gulp, boing=boing, bubbles=bubbles, sizzle=sizzle,
          sparkle=sparkle, thud=thud, slam=slam, tock=tock, zip=zip_, alarm=alarm)
LEVEL = dict(step=-20, pebble=-24, riser=-14, braam=-7, inhale=-15, heartbeat=-8, whoosh=-17, slide=-19, pop=-14, plop=-15, gulp=-11, boing=-15, bubbles=-21, sizzle=-18, sparkle=-17,
             thud=-11, slam=-9, tock=-18, zip=-14, alarm=-17)


# ---------- the music bed: soft pad + plucked arpeggio, 100 BPM, I–vi–IV–V ----------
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

# ---------- cinematic score + ambience, driven by the per-shot 'bed' cues ----------
def reverb(x, sec=2.2, seed=3):
    r = np.random.default_rng(seed); n = int(sec * SR); ir = r.standard_normal(n) * np.exp(-np.linspace(0, 7, n)); ir = lp(ir, 4000); ir /= np.sqrt((ir ** 2).sum())
    return signal.fftconvolve(x, ir)[:len(x)]
def smooth(w, sec=0.6):
    k = max(1, int(sec * SR / 64)); w2 = w[::64]; w2 = np.convolve(w2, np.ones(k) / k, mode='same'); return np.interp(np.arange(len(w)), np.arange(len(w2)) * 64, w2)
def pluck(f, d, bright=1.0):
    t = tt(d); x = sum(np.sin(2 * np.pi * f * h * t) * np.exp(-t * (1.2 + h * 0.9 / bright)) / h for h in range(1, 11))
    return np.tanh(x * 1.3) * np.minimum(1, t / 0.003)
def strings(freqs, d, att=0.8):
    t = tt(d); x = sum(sum(np.sin(2 * np.pi * f * dt * h * t + h) / h for h in range(1, 6)) for f in freqs for dt in (0.997, 1.0, 1.004))
    e = np.minimum(1, t / att) * np.minimum(1, (d - t) / 0.8); return lp(x * e, 1400)
def place(x, seg, st):
    n = min(len(seg), len(x) - st)
    if n > 0: x[st:st + n] += seg[:n]

def stem_tanpura():   # Pa Sa Sa Sa, the drone of Indian music
    x = np.zeros(N); seq = [110.0, 146.83, 146.83, 73.42]; k = 0
    for st in np.arange(0, DUR, 0.95): place(x, pluck(seq[k % 4], 3.2, 1.6) * 0.5, int(st * SR)); k += 1
    return lp(x, 2600)
def stem_calm():      # D minor strings: Dm  Bb  F  C, 4 s each
    x = np.zeros(N); ch = [[73.42, 146.83, 174.61, 220.0], [58.27, 116.54, 146.83, 174.61], [87.31, 174.61, 220.0, 261.63], [65.41, 130.81, 164.81, 196.0]]
    for b, st in enumerate(np.arange(0, DUR, 4.0)): place(x, strings(ch[b % 4], 4.6, 1.2) * 0.25, int(st * SR))
    return x
def stem_tension():   # low drone with beating + staccato ostinato on D at 100 bpm
    t = np.arange(N) / SR; x = (np.sin(2 * np.pi * 36.71 * t) + 0.7 * np.sin(2 * np.pi * 73.42 * t) + 0.5 * np.sin(2 * np.pi * 73.9 * t) + 0.3 * np.sin(2 * np.pi * 110.4 * t)) * 0.35
    x = lp(x, 400); e8 = 60 / 100 / 2; pat = [73.42, 73.42, 87.31, 73.42, 77.78, 73.42, 87.31, 98.0]
    for k, st in enumerate(np.arange(0, DUR, e8)): place(x, lp(pluck(pat[k % 8], 0.3, 0.7), 900) * 0.45, int(st * SR))
    return x
def drum(f0=58):
    d = 0.7; t = tt(d); x = np.sin(2 * np.pi * (f0 + 70 * np.exp(-t * 35)) * t) * np.exp(-t * 6) + lp(noise(d), 900) * np.exp(-t * 30) * 0.5
    return np.tanh(x * 1.5)
def stem_climax():    # dhol / taiko pattern at 100 bpm
    x = np.zeros(N); beat = 0.6; pat = [(0, 1.0, 55), (1.5, 0.6, 70), (2, 0.9, 55), (3, 0.7, 62), (3.5, 0.5, 80)]
    for bar in np.arange(0, DUR, beat * 4):
        for off, g, f in pat: place(x, drum(f) * g, int((bar + off * beat) * SR))
    return x
def stem_resolve():   # warm D major + a bansuri-like phrase
    x = np.zeros(N)
    for b, st in enumerate(np.arange(0, DUR, 4.0)): place(x, strings([73.42, 146.83, 185.0, 220.0] if b % 2 == 0 else [98.0, 196.0, 246.94, 293.66], 4.6, 1.5) * 0.22, int(st * SR))
    mel = [(440.0, 1.0), (369.99, 0.5), (329.63, 0.5), (293.66, 2.0)]
    for st in np.arange(0, DUR, 8.0):
        o = st
        for f, d in mel:
            t = tt(d + 0.3); v = np.sin(2 * np.pi * f * t + 0.004 * f * np.sin(2 * np.pi * 5 * t)) * np.minimum(1, t / 0.08) * np.exp(-t * 0.8) * 0.18
            place(x, lp(v + bp(noise(d + 0.3), f, min(f * 3, 4000)) * 0.02, 3000), int(o * SR)); o += d
    return x
def stem_shepard():   # endless rising tone (Nolan's Shepard tone) under climbs
    t = np.arange(N) / SR; x = np.zeros(N); P = 8.0
    for k in range(6):
        ph = ((t / P) + k / 6) % 1; f = 55 * 2 ** (ph * 6); a = np.exp(-((ph - 0.5) ** 2) / 0.05)
        x += np.sin(2 * np.pi * np.cumsum(f) / SR) * a
    return lp(x, 2500) * 0.3
def amb_layer(kind):
    t = np.arange(N) / SR; base = lp(noise(DUR + 0.2)[:N], 380) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.13 * t) ** 2)
    if kind == 'wind': return base * 1.2
    if kind == 'snow': return bp(noise(DUR + 0.2)[:N], 500, 1400) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.2 * t) ** 2) + base
    if kind == 'void': return np.sin(2 * np.pi * 41 * t) * 0.15
    if kind == 'sea': return lp(noise(DUR + 0.2)[:N], 700) * (0.3 + 0.7 * np.sin(2 * np.pi * 0.1 * t) ** 4) * 1.4
    if kind == 'rain': return bp(noise(DUR + 0.2)[:N], 700, 4000) * 0.9 + base * 0.4
    x = base * 0.5
    if kind in ('night', 'hut'):
        for st in np.arange(0.3, DUR, 0.7):   # crickets: short pulsed chirps
            if rng.random() < 0.7:
                d = 0.18; tc = tt(d); c = np.sin(2 * np.pi * 3900 * tc) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 45 * tc))) * env(len(tc), 0.01, 3) * 0.12
                place(x, c, int((st + rng.uniform(0, 0.3)) * SR))
        if kind == 'hut':
            for st in np.arange(0, DUR, 0.05):
                if rng.random() < 0.12: place(x, lp(noise(0.01), 2500) * 0.4, int(st * SR))
            x += lp(noise(DUR + 0.2)[:N], 150) * 0.6
    if kind in ('village', 'hall'):
        for st in np.arange(0.5, DUR, 1.3):   # birds
            if rng.random() < (0.6 if kind == 'village' else 0.25):
                f0 = rng.uniform(2200, 3400); b = sweep(f0, f0 * rng.uniform(1.1, 1.4), 0.08) * env(int(0.08 * SR), 0.005, 4) * 0.25
                for r in range(int(rng.integers(1, 4))): place(x, b, int((st + r * 0.12) * SR))
    if kind == 'fire':
        x += lp(noise(DUR + 0.2)[:N], 300) * 0.8
        for st in np.arange(0, DUR, 0.03):
            if rng.random() < 0.2: place(x, bp(noise(0.015), 800, 3500) * 0.6, int(st * SR))
    if kind == 'army':   # distant host: murmur + metal + horses' shuffle
        m = sum(bp(noise(DUR + 0.2)[:N], f, f * 1.8) * (0.5 + 0.5 * np.sin(2 * np.pi * r * t + f)) for f, r in [(220, 0.31), (330, 0.47), (500, 0.23)])
        x += m * 0.8
        for st in np.arange(0, DUR, 0.4):
            if rng.random() < 0.25: place(x, bp(noise(0.05), 1800, 4000) * env(int(0.05 * SR), 0.001, 8) * 0.3, int(st * SR))
    return x

HORROR = script.get('genre') == 'horror' or script.get('music') == 'horror'
def stem_hdrone():    # horror: sub drone on D with a tritone, slowly beating, breathing in and out
    t = tt(N / SR); lfo = 0.55 + 0.45 * np.sin(2 * np.pi * 0.07 * t)
    x = (np.sin(2 * np.pi * 36.7 * t) + 0.7 * np.sin(2 * np.pi * 37.3 * t) + 0.45 * np.sin(2 * np.pi * 51.9 * t) + 0.3 * np.sin(2 * np.pi * 73.4 * t + np.sin(2 * np.pi * 0.2 * t)))
    return lp(x * lfo, 300) + lp(noise(N / SR), 180) * 0.25
def stem_hcluster():  # horror: high string cluster, tremolo, slowly swelling (tension)
    t = tt(N / SR); x = np.zeros(N)
    for f in (587.3, 622.3, 659.3, 698.5, 880.0, 932.3): x += np.sin(2 * np.pi * f * t + 3 * np.sin(2 * np.pi * 0.3 * t + f)) * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * t + f))
    return bp(x, 400, 4000) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.05 * t) ** 2)
def stem_hbox():      # horror: a broken music-box lullaby, sparse, detuned, in D minor
    x = np.zeros(N); notes = [587, 698, 880, 784, 698, 659, 587, 554]; st = 0.0; i = 0
    while st < N / SR - 1:
        f = notes[i % len(notes)] * (1 + 0.006 * np.sin(i)); d = 1.6
        p = pluck(f, d, 1.4) * 0.6 + pluck(f * 2.003, d, 2) * 0.15; place(x, p, st); st += 1.1 if i % 4 != 3 else 2.6; i += 1
    return x
def stem_hpulse():    # horror: slow low drum pulse, like a heartbeat under the music (climax)
    x = np.zeros(N); st = 0.0
    while st < N / SR - 1: place(x, drum(48) * 1.2, st); place(x, drum(44) * 0.8, st + 0.32); st += 1.25
    return x
def stem_hwhisper():  # horror: breathy whisper-like noise swells (band-passed, panned by the caller)
    t = tt(N / SR); e = np.clip(np.sin(2 * np.pi * 0.11 * t) * np.sin(2 * np.pi * 0.023 * t + 1), 0, 1) ** 2
    return bp(noise(N / SR), 1800, 5200) * e * 0.6

def build_score():
    beds = [c for c in cj['cues'] if c['type'] == 'bed']
    if not beds: return None, None
    lv = np.zeros(N); cl_ = np.zeros(N); amb_w = {}
    for c in beds:
        a, b = int(c['t'] * SR), min(N, int((c['t'] + c['dur']) * SR)); lv[a:b] = c['level']; cl_[a:b] = c.get('climb', 0)
        amb_w.setdefault(c['amb'], np.zeros(N))[a:b] = 1
    W = {k: smooth((lv == k).astype(float), 0.9) for k in range(5)}
    if HORROR:
        music = (stem_hdrone() * (0.7 + W[0] * 0.6 + W[1] * 0.4) + stem_hbox() * (W[1] * 0.9 + W[4] * 0.6) + stem_hcluster() * (W[2] * 0.7 + W[3] * 1.0)
                 + stem_hpulse() * (W[2] * 0.5 + W[3] * 1.0) + stem_hwhisper() * (W[0] + W[2]) * 0.8 + stem_shepard() * smooth(cl_, 1.2) * 0.8)
        music = music + reverb(music, 3.6) * 0.55
        amb = sum(amb_layer(k) * smooth(w, 0.5) for k, w in amb_w.items())
        fade = np.ones(N); fo = int(1.6 * SR); fade[-fo:] = np.linspace(1, 0, fo); fi = int(0.5 * SR); fade[:fi] *= np.linspace(0, 1, fi)
        return music * fade, amb * fade
    music = (stem_tanpura() * (W[1] * 0.8 + W[2] * 0.35 + W[4] * 0.5) + stem_calm() * W[1] * 0.9 + stem_tension() * (W[2] + W[3]) * 0.9
             + stem_climax() * W[3] * 0.8 + stem_resolve() * W[4] + stem_shepard() * smooth(cl_, 1.2) * 0.8 + amb_layer('void') * W[0] * 2)
    music = music + reverb(music, 2.4) * 0.35
    amb = sum(amb_layer(k) * smooth(w, 0.5) for k, w in amb_w.items())
    fade = np.ones(N); fo = int(1.6 * SR); fade[-fo:] = np.linspace(1, 0, fo); fi = int(0.5 * SR); fade[:fi] *= np.linspace(0, 1, fi)
    return music * fade, amb * fade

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
# music
mus = script.get('music', 'score')
duck = None
if voice is not None:
    lev = np.abs(voice.mean(1)); lev = signal.lfilter([1 - 0.9995], [1, -0.9995], lev); lev /= lev.max() + 1e-9; duck = np.clip(lev * 3, 0, 1)
if mus == 'score':
    m, a = build_score()
    if m is not None:
        m = m / (np.sqrt(np.mean(m ** 2)) + 1e-9) * db(-27 if voice is not None else -21)
        a = a / (np.sqrt(np.mean(a ** 2)) + 1e-9) * db(-33)
        if duck is not None: m *= 1 - 0.5 * duck; a *= 1 - 0.3 * duck
        if not HORROR: m = m * db(BED_DB); a = a * db(BED_DB)
        else: m = m * db(2.5); a = a * db(1.5)   # horror lives on its sound: a fuller bed
        mR = np.roll(m, int(0.011 * SR)); aR = np.roll(a, int(0.37 * SR))   # gentle stereo width (Haas) for score and air
        mix[:, 0] += m * 0.6 + a * 0.6; mix[:, 1] += mR * 0.6 + aR * 0.6
    mus = 'score (cinematic, by shot)'
elif mus and mus != 'none':
    m = music_bed() if mus == 'bed' else music_tension() if mus == 'tension' else None
    if m is None:
        a = load_audio(P / mus)[:N]; m = np.zeros(N); m[:len(a)] = a.mean(1); m /= np.abs(m).max() + 1e-9
    m = np.stack([m, m], 1) * db((-24 if voice is not None else -20) + BED_DB)
    if voice is not None:                                                        # duck under the voice
        lev = np.abs(voice.mean(1)); lev = signal.lfilter([1 - 0.9995], [1, -0.9995], lev); lev /= lev.max() + 1e-9
        m *= (1 - 0.55 * np.clip(lev * 3, 0, 1))[:, None]
    mix += m
# effects
SFX_DIR = P / 'sfx'
_cache = {}
def sample(name):
    if name not in _cache:
        f = SFX_DIR / f'{name}.wav'
        _cache[name] = load_audio(f).mean(1) if f.exists() else None
    return _cache[name]
for c in cj['cues']:
    if c['type'] == 'bed': continue
    smp = sample(c['type'])
    if smp is not None:                       # recorded-style effect from sfx/ (same levels as the Pratapgad reel)
        x = smp / (np.abs(smp).max() + 1e-9) * db(-10) * c.get('gain', 0.5) * 1.6
    else:
        fn = FX.get(c['type'])
        if not fn: print('unknown cue type, skipped:', c['type']); continue
        x = fn(**({'d': c['dur']} if c.get('dur') else {}))
        x = lp(x, 5000) * db(LEVEL[c['type']]) * c.get('gain', 1.0) / (np.abs(x).max() + 1e-9) * 0.9
    x = x * db(BED_DB)
    i = int(c['t'] * SR); n = min(len(x), N - i)
    if n > 0 and i >= 0: pan = c.get('pan', 0.0); mix[i:i + n, 0] += x[:n] * (1 - max(0, pan)); mix[i:i + n, 1] += x[:n] * (1 + min(0, pan))
# master: gentle soft-clip, peak -1 dBFS
mix = np.tanh(mix * 1.2) / 1.2
mix *= db(-1) / (np.abs(mix).max() + 1e-9)
wavfile.write(P / 'data/mix.wav', SR, (mix * 32767).astype(np.int16))
print(f"data/mix.wav: {DUR:.2f} s · voice: {'yes' if voice is not None else 'NO (captions-only)'} · music: {mus} · {len(cj['cues'])} cues")
