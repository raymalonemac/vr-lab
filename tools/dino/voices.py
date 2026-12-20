"""The voices, made from nothing: a rough throat (pulses that tremble), breath through it, a chest and a mouth that open."""
import numpy as np, subprocess, sys, os
from scipy.signal import butter, sosfilt, fftconvolve
SR = 32000; R = np.random.RandomState(3)
bp = lambda x, a, b: sosfilt(butter(2, [a / SR * 2, min(.98, b / SR * 2)], 'band', output='sos'), x)
lp = lambda x, a: sosfilt(butter(2, a / SR * 2, output='sos'), x)
def curve(T, pts): t = np.arange(int(T * SR)) / SR; p = np.array(pts, float); return np.interp(t / T, p[:, 0], p[:, 1])
def slow(n, f): x = lp(R.randn(n + SR), f)[SR:]; return x / (np.abs(x).max() + 1e-9)
def voice(T, pitch, loud, mouth, rough=.3, breath=.6, growl=28, gdepth=.5, formants=((420, 1), (900, .8), (1700, .45), (3100, .22)), sub=.5, drive=3.):
    n = int(T * SR); f = curve(T, pitch) * (1 + .03 * slow(n, 7) + rough * .16 * slow(n, 60)); ph = np.cumsum(f) / SR; sh = lambda p: (np.mod(p, 1) ** 1.6 - .38); g = sh(ph) + sub * sh(ph * .5 + .2) + .35 * sh(ph * 1.013 + .1) + .4 * sub * sh(ph * .333)
    am = 1 - gdepth * (.5 + .5 * np.sin(2 * np.pi * np.cumsum(growl * (1 + .25 * slow(n, 4))) / SR)) ** 2; nz = R.randn(n); src = g * am * (1 + rough * slow(n, 90)) + breath * nz * (.35 + .65 * am) * .55; m = curve(T, mouth); out = np.zeros(n)
    for q, a in formants:   # the mouth opening moves every resonance up
        for k, w in ((.8, 1 - m), (1.25, m)): out += bp(src, q * k * .8, q * k * 1.28) * a * w
    out += lp(src, 160) * .9; out = np.tanh(out / (np.abs(out).std() * 3.2) * drive) * curve(T, loud) ** 1.3; return out
def room(x, T=1.5, wet=.22): n = int(T * SR); t = np.arange(n) / SR; ir = R.randn(n) * np.exp(-t * 4.2); ir[:int(.018 * SR)] = 0; ir = lp(ir, 2600); y = fftconvolve(x, ir / np.sqrt((ir ** 2).sum())); x = np.r_[x, np.zeros(len(y) - len(x))]; return x + wet * y
def put(name, x, out, fade=.02): k = int(fade * SR); x[:k] *= np.linspace(0, 1, k); x[-k * 4:] *= np.linspace(1, 0, k * 4); x = x / np.abs(x).max() * .92; (x * 32767).astype('<i2').tofile('/tmp/v.raw'); subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '/tmp/v.raw', '-b:a', '80k', f'{out}/{name}.mp3'], check=True)
def mix(*l): n = max(len(a) + int(o * SR) for a, o, _ in l); x = np.zeros(n); [x.__setitem__(slice(int(o * SR), int(o * SR) + len(a)), x[int(o * SR):int(o * SR) + len(a)] + a * g) for a, o, g in l]; return x
o = sys.argv[1]
roar = mix((voice(2.7, [(0, 62), (.12, 98), (.4, 112), (.75, 78), (1, 44)], [(0, 0), (.1, .75), (.22, 1), (.62, .95), (.85, .4), (1, 0)], [(0, .1), (.2, 1), (.6, .95), (1, 0)], .8, .8, 27, .6), 0, 1.), (voice(2.2, [(0, 240), (.18, 420), (.45, 390), (.8, 230), (1, 150)], [(0, 0), (.12, .5), (.3, 1), (.6, .7), (1, 0)], [(0, .2), (.3, 1), (1, .2)], .9, .5, 41, .55, ((800, 1), (1700, .9), (2900, .5)), .3), .1, .42), (voice(3., [(0, 30), (.3, 41), (1, 24)], [(0, 0), (.15, 1), (.7, .8), (1, 0)], [(0, 0), (1, .3)], .6, .4, 13, .5, ((90, 1), (210, .8)), .7), 0, .7)); put('rex', room(roar, 1.8, .26), o)
put('trike', room(mix((voice(1.9, [(0, 70), (.2, 118), (.6, 104), (1, 58)], [(0, 0), (.14, 1), (.6, .85), (1, 0)], [(0, 0), (.3, .8), (1, .1)], .6, .6, 22, .55, ((300, 1), (720, .8), (1500, .35))), 0, 1), (voice(.5, [(0, 60), (1, 40)], [(0, 0), (.2, .7), (1, 0)], [(0, .2), (1, .3)], .6, 1.4, 30, .3), 1.95, .5)), 1.2), o)
put('raptor', room(mix((voice(1.0, [(0, 480), (.15, 980), (.5, 860), (1, 420)], [(0, 0), (.1, 1), (.6, .9), (1, 0)], [(0, .3), (.3, 1), (1, .4)], 1., .7, 52, .7, ((1100, 1), (2300, .9), (4200, .5)), .4), 0, 1), (voice(.55, [(0, 130), (1, 90)], [(0, 0), (.2, .8), (1, 0)], [(0, .2), (1, .4)], .9, 1.1, 34, .85), 1.02, .6)), .9), o)
put('brachio', room(mix((voice(3.2, [(0, 48), (.3, 74), (.65, 66), (1, 40)], [(0, 0), (.2, .9), (.65, 1), (1, 0)], [(0, 0), (.5, .6), (1, 0)], .25, .25, 9, .25, ((150, 1), (330, .8), (640, .4)), .6, 1.6), 0, 1), (voice(2.2, [(0, 150), (.5, 205), (1, 130)], [(0, 0), (.4, .8), (1, 0)], [(0, .2), (.5, .6), (1, .1)], .15, .2, 6, .2, ((260, 1), (560, .5)), .2, 1.4), .5, .4)), 2.4, .4), o)
put('para', room(mix((voice(2.1, [(0, 118), (.18, 176), (.5, 168), (.8, 220), (1, 150)], [(0, 0), (.12, .9), (.7, 1), (1, 0)], [(0, .2), (.5, .5), (1, .2)], .1, .12, 5, .12, ((180, 1), (360, .7), (540, .55), (900, .3)), .25, 1.5), 0, 1),), 2.2, .42), o)
put('stego', room(mix((voice(1.5, [(0, 80), (.25, 92), (1, 50)], [(0, 0), (.15, 1), (.5, .8), (1, 0)], [(0, 0), (.3, .6), (1, 0)], .7, .9, 24, .7, ((260, 1), (620, .8), (1300, .3))), 0, 1),), 1.1), o)
put('huff', mix((bp(R.randn(int(.75 * SR)), 180, 1500) * curve(.75, [(0, 0), (.18, 1), (.4, .5), (1, 0)]) ** 1.5, 0, 1), (voice(.7, [(0, 46), (1, 34)], [(0, 0), (.2, .8), (1, 0)], [(0, 0), (1, .1)], .6, .5, 19, .8, ((110, 1), (260, .6))), 0, .35)), o)
t = np.arange(int(.6 * SR)) / SR; put('step', np.sin(2 * np.pi * (38 * t + 16 * (1 - np.exp(-t * 22)) / 22 * 4)) * np.exp(-t * 9) + lp(R.randn(len(t)), 340) * np.exp(-t * 26) * 5 + bp(R.randn(len(t)), 500, 3000) * np.exp(-t * 34) * .25, o, .004)
# a foot coming down in long grass: the blades give way first, then the weight, soft, on earth; three of them, so that no two steps are the same
def stepgrass(seed, T=.95, t0=.11):
    R = np.random.RandomState(seed); n = int(T * SR); t = np.arange(n) / SR; u = t - t0; rise = np.clip(t / t0, 0, 1) ** 2; after = np.where(u > 0, np.exp(-np.maximum(u, 0) * 8.5), rise)
    f = 46 + 26 * np.exp(-np.maximum(u, 0) * 16); thud = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.where(u > 0, (1 - np.exp(-np.maximum(u, 0) * 95)) * np.exp(-np.maximum(u, 0) * 10), 0)
    earth = lp(lp(R.randn(n), 210), 260); earth /= earth.std(); earth *= np.where(u > 0, (1 - np.exp(-np.maximum(u, 0) * 70)) * np.exp(-np.maximum(u, 0) * 15), 0)
    hiss = bp(R.randn(n), 1400, 5200); hiss /= hiss.std(); hiss *= after * (.5 + .5 * np.abs(slow(n, 24))) ; cr = np.zeros(n)
    for i in range(90): k = int(np.clip(t0 + R.randn() * .07 + (R.rand() ** 2) * .3 - .03, 0, T - .02) * SR); m = int(R.uniform(.002, .009) * SR); g = R.randn(m) * np.exp(-np.arange(m) / m * 4) * R.rand() ** 2; cr[k:k + m] += g
    cr = bp(cr, 900, 6500); cr /= np.abs(cr).max(); return np.tanh(thud * .62 + earth * .13 + hiss * .030 + cr * .20)
for i in (1, 2, 3): put(f'herbe{i}', stepgrass(40 + i), o, .004)
