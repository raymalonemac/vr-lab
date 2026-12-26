/* ---------------------------------------------------------------------------
   THE RACK'S OWN SOUND PARTS (Dec 25, 2026): what the browser has no part for,
   worked out sample by sample in the sound's own thread. It travels as text
   and is handed to the thread by rack-vr.js, so it is always the very version
   the page was published with.

   One volt is .2; a gate is 1, and counts as open above .2; pitch is one volt
   an octave from middle C. A clock is one pulse for each sixteenth.
   Every machine that keeps time does it with the same Clk: its own tempo, or
   the pulses that come in at CLOCK once a cable is there; RESET puts it back
   to its first step; it sends its clock out, and a reset at its start and then
   every sixty-four steps, so that whatever follows it falls in with it.
   --------------------------------------------------------------------------- */
export const PARTS = `
const SR = sampleRate, rise = (v, was) => v > .2 && !(was > .2), lim = (v, a, b) => v < a ? a : v > b ? b : v, sm = t => 1 - Math.exp(-1 / (Math.max(.0004, t) * SR)), at = (I, n) => (I[n] && I[n][0]) || null, first = (I, n) => I[n] && I[n][0] ? I[n][0][0] : 0;
class Clk { constructor() { this.k = this.n = -1; this.t = 1e9; this.per = 6000; this.c = this.r = 0; this.was = 1; }
  block(p) { if (!p.ext) this.per = SR * 15 / (p.bpm || 120); if (p.run && !this.was) { this.k = this.n = -1; this.t = 1e9; } this.was = p.run; }
  go(p, c, r, len) { if (rise(r, this.r)) { this.k = this.n = -1; if (!p.ext) this.t = 1e9; } this.r = r; this.t++; let hit = false;
    if (p.ext) { hit = rise(c, this.c) && !!p.run; if (hit && this.t < SR * 4) this.per = this.t; this.c = c; } else hit = p.run && this.t >= this.per;
    if (hit) { this.k = (this.k + 1) % len; this.n++; this.t = 0; } return hit; }
  out(p) { return p.run && this.n >= 0 && this.t < this.per * .5 ? 1 : 0; }
  rst(p) { return p.run && this.n >= 0 && this.n % 64 === 0 && this.t < SR * .005 ? 1 : 0; } }
class Part extends AudioWorkletProcessor { constructor(p) { super(); this.p = p; this.b = 0; this.port.onmessage = e => { Object.assign(this.p, e.data); if (this.told) this.told(e.data); }; } say(v, every) { if (++this.b % (every || 8) === 0) this.port.postMessage(v); } }

registerProcessor('rack-env', class extends Part { constructor() { super({ a: .01, d: .2, s: .5, r: .2, btn: 0 }); this.v = 0; this.up = this.hi = false; }
  process(I, O) { const p = this.p, g = at(I, 0), o = O[0][0], ca = sm(p.a / 1.6), cd = sm(p.d / 4), cr = sm(p.r / 4);
    for (let i = 0; i < o.length; i++) { const hi = p.btn || (g ? g[i] > .2 : false); if (hi && !this.hi) this.up = true; if (!hi) this.up = false; this.hi = hi; if (this.up) { this.v += (1.25 - this.v) * ca; if (this.v >= 1) { this.v = 1; this.up = false; } } else this.v += ((hi ? p.s : 0) - this.v) * (hi ? cd : cr); o[i] = this.v; }
    this.say([this.v, this.up ? 0 : this.hi ? 1 : 2], 6); return !p.end; } });

registerProcessor('rack-lfo', class extends Part { constructor() { super({ hz: 1, cv: 0 }); this.f = 0; this.r = 0; }
  process(I, O) { const p = this.p, c = at(I, 0), r = at(I, 1), [a, b, s, q] = O.map(o => o[0]), hz = Math.min(200, p.hz * Math.pow(2, (c ? c[0] : 0) * p.cv * 5)), d = hz / SR;
    for (let i = 0; i < a.length; i++) { const v = r ? r[i] : 0; if (rise(v, this.r)) this.f = 0; this.r = v; const f = this.f; a[i] = Math.sin(f * 6.2831853); b[i] = f < .25 ? f * 4 : f < .75 ? 2 - f * 4 : f * 4 - 4; s[i] = f * 2 - 1; q[i] = f < .5 ? 1 : -1; this.f = f + d; if (this.f >= 1) this.f -= 1; }
    this.say(this.f, 6); return !p.end; } });

/* noise, and a value caught at each pulse and held */
registerProcessor('rack-noise', class extends Part { constructor() { super({ hz: 4, col: .5, slew: 0, ext: 0, sig: 0 }); this.f = 0; this.c = 0; this.h = 0; this.s = 0; this.l = 0; }
  process(I, O) { const p = this.p, x = at(I, 0), t = at(I, 1), [n, a, g] = O.map(o => o[0]), k = Math.pow(p.col, 2.2) * .98 + .02, cs = sm(p.slew * p.slew * .8);
    for (let i = 0; i < n.length; i++) { const w = Math.random() * 2 - 1; this.l += (w - this.l) * k; n[i] = this.l * (1 + (1 - p.col) * 3.2) * .5; const c = t ? t[i] : 0; let hit = false; if (p.ext) { hit = rise(c, this.c); this.c = c; } else { this.f += p.hz / SR; if (this.f >= 1) { this.f -= 1; hit = true; } } if (hit) { this.h = p.sig ? (x ? x[i] : 0) : Math.random() * 2 - 1; this.g = 0; } this.s += (this.h - this.s) * (p.slew < .01 ? 1 : cs); a[i] = this.s; g[i] = (this.g = (this.g || 0) + 1) < SR * .02 ? 1 : 0; }
    this.say(this.s, 6); return !p.end; } });

registerProcessor('rack-seq', class extends Part { constructor() { super({ run: 1, bpm: 120, len: .5, ext: 0, s: [0, 0, 0, 0, 0, 0, 0, 0], g: [1, 1, 1, 1, 1, 1, 1, 1] }); this.q = new Clk(); this.cv = 0; }
  process(I, O) { const p = this.p, q = this.q, c = at(I, 0), r = at(I, 1), [a, b, co, ro] = O.map(o => o[0]); q.block(p);
    for (let i = 0; i < a.length; i++) { if (q.go(p, c ? c[i] : 0, r ? r[i] : 0, 8)) { this.cv = p.s[q.k] / 60; this.port.postMessage(q.k); } a[i] = this.cv; b[i] = p.run && q.k >= 0 && p.g[q.k] && q.t < q.per * p.len ? 1 : 0; co[i] = q.out(p); ro[i] = q.rst(p); }
    return !p.end; } });

/* BILLES: three random gates and three random voltages that remember, more or less, what they did (the ways of the web app Billes: coin, independent, three-way, dividers, drums; deja vu; spread, bias, steps) */
const W = { 0: 1, 7: .9, 3: .8, 4: .8, 10: .62, 11: .58, 2: .5, 5: .45, 9: .4, 8: .35, 6: .22, 1: .2 }, MINOR = [0, 2, 3, 5, 7, 8, 10], RAT = [[1, 2], [2, 3], [2, 4], [3, 4], [3, 5], [4, 6], [4, 8], [5, 7], [8, 12]], DRUM = [['x...x...x...x...', '....x.......x...'], ['x.....x...x.....', '....x.......x...'], ['x..x..x...x..x..', '....x.......x..x'], ['x.......x.x.....', '..x...x...x...x.'], ['x..x...x..x.....', '....x..x....x.x.'], ['x.x...x.x..x....', '...x...x.x.x...x'], ['xx..x.x..xx.x...', '..x.x..x..x.x.xx']];
registerProcessor('rack-billes', class extends Part { constructor() { super({ run: 1, bpm: 120, ext: 0, dv: .5, len: 8, mode: 0, tb: .5, sp: .5, xb: .5, st: .6, dt: 1, dx: 1 }); this.q = new Clk(); const f = () => ({ a: Math.random(), b: Math.random() }); this.f = f; this.T = Array.from({ length: 16 }, f); this.X = [0, 1, 2].map(() => Array.from({ length: 16 }, Math.random)); this.tp = -1; this.xp = [-1, -1, -1]; this.g = [0, 0, 0]; this.x = [0, 0, 0]; }
  next(buf, pos, on, fresh) { const p = this.p; let np = (pos + 1) % p.len; const dv = on ? p.dv : 0; if (dv > .5) { if (Math.random() < (dv - .5) * 2) np = Math.floor(Math.random() * p.len); } else if (Math.random() < 1 - dv * 2) buf[np] = fresh(); return np; }
  shape(u) { const p = this.p, s = p.sp, b = p.xb, bell = v => { v = lim(v, .001, .999); return Math.log(v / (1 - v)) * .6; }, c = v => lim(v, 0, 1); if (s <= .5) return c(b + bell(u) * s * 2 * .18); const t = (s - .5) * 2, bv = c(b + bell(u) * .18), un = Math.pow(u, Math.pow(2, (.5 - b) * 3)); let v = bv + (un - bv) * Math.min(1, t * 1.6); if (t > .62) { const k = 1 + (t - .62) / .38 * 2.2; v = v < .5 ? .5 * Math.pow(2 * v, k) : 1 - .5 * Math.pow(2 * (1 - v), k); } return v; }
  note(v) { const p = this.p, raw = -12 + v * 24; if (p.st < .08) return Math.round(raw); const th = (p.st - .08) / .92 * .95, ok = new Set(MINOR.filter(i => W[i] >= th)); ok.add(0); let best = Math.round(raw), bd = 1e9; for (let n = Math.floor(raw) - 12; n <= Math.ceil(raw) + 12; n++) if (ok.has(((n % 12) + 12) % 12)) { const d = Math.abs(n - raw); if (d < bd) { bd = d; best = n; } } return best; }
  step(k) { const p = this.p, e = this.T[this.tp = this.next(this.T, this.tp, p.dt, this.f)], b = p.tb, g = [0, 1, 0]; if (p.mode === 0) g[e.a < b ? 2 : 0] = 1; else if (p.mode === 1) { g[0] = e.a < 1 - b ? 1 : 0; g[2] = e.b < b ? 1 : 0; } else if (p.mode === 2) { if (e.a < (1 - b) * .66) g[0] = 1; else if (e.a > 1 - b * .66) g[2] = 1; } else if (p.mode === 3) { const r = RAT[Math.min(8, Math.floor(b * 9))]; g[0] = k % r[0] ? 0 : 1; g[2] = k % r[1] ? 0 : 1; } else { const d = DRUM[Math.min(6, Math.floor(b * 7))]; g[0] = d[0][k % 16] === 'x' ? 1 : 0; g[2] = d[1][k % 16] === 'x' ? 1 : 0; }
    this.g = g; for (let i = 0; i < 3; i++) if (g[i]) { this.xp[i] = this.next(this.X[i], this.xp[i], p.dx, Math.random); this.x[i] = this.note(this.shape(this.X[i][this.xp[i]])) / 60; } this.port.postMessage({ g, x: this.x.slice(), p: this.tp }); }
  process(I, O) { const p = this.p, q = this.q, c = at(I, 0), r = at(I, 1), o = O.map(v => v[0]); q.block(p); for (let i = 0; i < o[0].length; i++) { if (q.go(p, c ? c[i] : 0, r ? r[i] : 0, 16)) { if (q.n === 0) { this.tp = -1; this.xp = [-1, -1, -1]; } this.step(q.n); } const on = p.run && q.n >= 0 && q.t < q.per * .5; for (let j = 0; j < 3; j++) { o[j][i] = on && this.g[j] ? 1 : 0; o[3 + j][i] = this.x[j]; } o[6][i] = q.out(p); o[7][i] = q.rst(p); } return !p.end; } });

/* BASSLINER: one oscillator, a four-stage filter pushed until it sings, an envelope with a will of its own, accents, slides */
registerProcessor('rack-bass', class extends Part { constructor() { super({ run: 1, bpm: 128, ext: 0, cut: .35, res: .7, env: .5, dec: .4, acc: .6, sqr: 0, vol: .7, pat: [], on: [] }); this.q = new Clk(); this.f = 0; this.hz = 65; this.to = 65; this.y = [0, 0, 0, 0]; this.e = 0; this.a = 0; this.x = 0; this.gate = 0; this.tie = 0; this.ac = 0; this.h = 0; this.cv = 0; this.pk = 0; }
  process(I, O) { const p = this.p, q = this.q, c = at(I, 0), r = at(I, 1), v = at(I, 2), cc = at(I, 3), [o, ocv, og, oa, co, ro] = O.map(z => z[0]); q.block(p); const glide = sm(.022), rel = sm(.006), att = sm(.0012), slow = sm(1.4); let pk = 0;
    for (let i = 0; i < o.length; i++) { if (q.go(p, c ? c[i] : 0, r ? r[i] : 0, 16)) { const s = p.pat[q.k], live = s && s.a && p.on[q.k] !== 0; if (live) { this.to = 440 * Math.pow(2, (s.p - 69) / 12); this.cv = (s.p - 60) / 60; if (!this.tie) { this.hz = this.to; this.e = 1; this.ac = s.x ? 1 : 0; this.a = Math.max(this.a, .001); } this.gate = 1; this.tie = s.s ? 1 : 0; } else { this.gate = 0; this.tie = 0; } this.port.postMessage(q.k); }
      if (this.gate && !this.tie && q.t > q.per * .55) this.gate = 0; if (!p.run) { this.gate = 0; this.tie = 0; }
      this.hz += (this.to - this.hz) * glide; const inc = this.hz * (v ? Math.pow(2, v[i] * 5) : 1) / SR; let f = this.f; const bl = t => t < inc ? (t /= inc, t + t - t * t - 1) : t > 1 - inc ? (t = (t - 1) / inc, t * t + t + t + 1) : 0; let w = p.sqr ? (f < .5 ? 1 : -1) + bl(f) - bl((f + .5) % 1) : 1 - 2 * f + bl(f); this.f = f + inc; if (this.f >= 1) this.f -= 1;
      this.e *= 1 - 1 / (SR * (this.ac ? .06 : .03 + p.dec * p.dec * .9)); const hz = Math.min(SR * .36, 70 * Math.pow(2, p.cut * 5.4 + this.e * p.env * 3.6 + this.ac * p.acc * this.e * 1.6 + (cc ? cc[i] * 4 : 0))), g = 1 - Math.exp(-6.2831853 * hz / SR), y = this.y, k = p.res * 4.05 * (1 - g * .22);
      let s = Math.tanh(w * .9 - k * (y[3] - w * .28)); for (let j = 0; j < 4; j++) { y[j] += g * (s - y[j]); s = y[j]; }
      this.a += ((this.gate ? 1 : 0) - this.a) * (this.gate ? att : rel); if (this.gate) this.a -= this.a * slow * .4; const z = Math.tanh(y[3] * (1.5 + p.res) * (1 + this.ac * p.acc * .9)) * this.a; this.h += (z - this.h) * .0016; const out = (z - this.h) * p.vol; pk = Math.max(pk, Math.abs(out)); o[i] = out; ocv[i] = this.cv; og[i] = this.gate; oa[i] = this.gate && this.ac ? 1 : 0; co[i] = q.out(p); ro[i] = q.rst(p); }
    return !p.end; } });

/* BEATLINER: kick, snare, clap, rim, two hats, made here */
registerProcessor('rack-beat', class extends Part { constructor() { super({ run: 1, bpm: 128, ext: 0, swing: 0, vol: .8, tune: .5, pat: [] }); this.q = new Clk(); this.v = Array.from({ length: 6 }, () => ({ t: 1e9, a: 0, f: 0 })); this.wait = -1; this.n = [0, 0, 0, 0]; this.tr = [0, 0, 0]; }
  fire(k) { const h = []; for (let d = 0; d < 6; d++) { const a = (this.p.pat[d] || [])[k]; h.push(a || 0); if (a) { this.v[d] = { t: 0, a: a > 1 ? 1 : .72, f: 0 }; if (d === 4) this.v[5].t = Math.max(this.v[5].t, SR * 3); } } if (h[0]) this.tr[0] = SR * .02; if (h[1] || h[2]) this.tr[1] = SR * .02; if (h[4] || h[5]) this.tr[2] = SR * .02; this.port.postMessage({ k, h }); }
  process(I, O) { const p = this.p, q = this.q, c = at(I, 0), r = at(I, 1), o = O.map(z => z[0]), V = this.v, N = this.n; q.block(p);
    for (let i = 0; i < o[0].length; i++) { if (q.go(p, c ? c[i] : 0, r ? r[i] : 0, 16)) { const d = q.k % 2 ? Math.floor(q.per * p.swing * .32) : 0; if (d) this.wait = d; else this.fire(q.k); } if (this.wait >= 0 && --this.wait < 0) this.fire(q.k);
      const w = Math.random() * 2 - 1; N[0] += (w - N[0]) * .55; const hp = w - N[0]; N[1] += (hp - N[1]) * .6; const hh = hp - N[1]; N[2] += .22 * (w - N[2] - .55 * N[3]); N[3] += .22 * N[2]; const bp = N[2] * 1.6;
      let K = 0, S = 0, H = 0; let u = V[0]; if (u.t < SR * .7) { const t = u.t / SR; u.f += (36 + p.tune * 28 + 190 * Math.exp(-t / .021) + 40 * Math.exp(-t / .09)) / SR; K = Math.tanh(Math.sin(u.f * 6.2831853) * 1.7) * Math.exp(-t / .19) * u.a + (t < .003 ? w * .22 * u.a : 0); u.t++; }
      u = V[1]; if (u.t < SR * .4) { const t = u.t / SR; S += ((Math.sin(6.2831853 * 188 * t) * .5 + Math.sin(6.2831853 * 331 * t) * .3) * Math.exp(-t / .055) + hp * .75 * Math.exp(-t / .085)) * u.a; u.t++; }
      u = V[2]; if (u.t < SR * .5) { const t = u.t / SR; S += bp * (t < .011 ? Math.exp(-t / .004) : t < .022 ? Math.exp(-(t - .011) / .004) : Math.exp(-(t - .022) / .075)) * u.a * 1.1; u.t++; }
      u = V[3]; if (u.t < SR * .1) { const t = u.t / SR; S += (Math.sin(6.2831853 * 1720 * t) + Math.sin(6.2831853 * 620 * t) * .6) * Math.exp(-t / .013) * .4 * u.a; u.t++; }
      u = V[4]; if (u.t < SR * .2) { H += hh * Math.exp(-u.t / SR / .026) * 1.7 * u.a; u.t++; } u = V[5]; if (u.t < SR) { H += hh * Math.exp(-u.t / SR / .17) * 1.5 * u.a; u.t++; }
      const g = p.vol; o[0][i] = Math.tanh((K * .95 + S * .7 + H * .6) * 1.05) * g; o[1][i] = K * g; o[2][i] = S * g; o[3][i] = H * g; for (let j = 0; j < 3; j++) o[4 + j][i] = this.tr[j] > 0 ? (this.tr[j]--, 1) : 0; o[7][i] = q.out(p); o[8][i] = q.rst(p); }
    return !p.end; } });

/* the mixer's sense of time: it measures the clock, and gives back the gain that pumps on the beat and chops on the sixteenths */
const CHOP = [1, 0, 1, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1];
registerProcessor('rack-pump', class extends Part { constructor() { super({ run: 1, bpm: 120, ext: 0, pump: 0, chop: 0 }); this.q = new Clk(); this.g = 1; }
  process(I, O) { const p = this.p, q = this.q, c = at(I, 0), o = O[0][0]; q.block(p); const s = sm(.0022); for (let i = 0; i < o.length; i++) { if (q.go(p, c ? c[i] : 0, 0, 16)) this.port.postMessage({ bpm: SR * 15 / q.per, k: q.k }); const live = q.n >= 0 && q.t < q.per * 3, u = live ? ((q.k % 4) + Math.min(1, q.t / q.per)) / 4 : 1, a = 1 - p.pump * Math.pow(1 - Math.min(1, u / .72), 1.6), b = live && !CHOP[q.k] ? 1 - p.chop : 1; this.g += (a * b - this.g) * s; o[i] = this.g; } return !p.end; } });

/* Ray's own instruments, the very engines of Tresses, Shimmers and Leeloo, compiled; asleep until a cable leaves them */
const ENG = {
  tresses: { init(e) { e.tr_init(SR); }, run(e, p, I, n, s) { const v = first(I, 0), g = first(I, 1), on = p.btn || g > .2; e.tr_set(0, lim(p.pitch * 2 - 1, -1, 1)); e.tr_set(1, lim(p.harm + first(I, 2) * .6, 0, 1)); e.tr_set(2, lim(p.timb + first(I, 3) * .6, 0, 1)); e.tr_set(3, lim(p.morph + first(I, 4) * .6, 0, 1)); e.tr_set(7, p.eng); e.tr_set(8, p.dec); e.tr_set(9, p.col); e.tr_set(10, p.trig || p.btn ? 1 : 0); e.tr_set(11, v * 60); if (on && !s.on) e.tr_note_on(60, 1); if (!on && s.on) e.tr_note_off(); s.on = on; e.tr_process(n); return [e.tr_out_l(), e.tr_out_r()]; } },
  shimmers: { init(e) { e.shimmers_init(); e.shimmers_set(7, 2); }, run(e, p, I, n, s) { const v = first(I, 0), on = p.btn || first(I, 1) > .2, x = at(I, 2), m = new Float32Array(e.memory.buffer, e.shimmers_in_ptr(), n); for (let i = 0; i < n; i++) m[i] = x ? x[i] * .8 : 0; e.shimmers_set(0, lim(p.struct + first(I, 3) * .6, 0, 1)); e.shimmers_set(1, lim(p.bright + first(I, 4) * .6, 0, 1)); e.shimmers_set(2, p.damp); e.shimmers_set(3, p.pos); e.shimmers_set(4, p.pitch); e.shimmers_set(6, p.model); e.shimmers_set(10, p.sig ? 1 : 0); if (on && !s.on) e.shimmers_note_on(60 + v * 60 + 12 * Math.log2(48000 / SR)); s.on = on; e.shimmers_process(n); return [e.shimmers_out_l_ptr(), e.shimmers_out_r_ptr()]; } },
  leeloo: { init(e) { e.ll_init(SR); }, run(e, p, I, n, s) { const v = first(I, 0), on = p.btn || first(I, 1) > .2; for (const [q, to] of [[2, e.ll_in_a()], [3, e.ll_in_b()]]) { const x = at(I, q), m = new Float32Array(e.memory.buffer, to, n); for (let i = 0; i < n; i++) m[i] = x ? x[i] * .8 : 0; } const k = p.k; if (k) for (let i = 0; i < 17; i++) e.ll_set(i, k[i]); if (k) { e.ll_set(13, lim(k[13] + first(I, 5) * .6, 0, 1)); e.ll_set(12, lim(k[12] + first(I, 6) * .6, 0, 1)); e.ll_set(16, lim(k[16] + first(I, 7) * .6, 0, 1)); } e.ll_set(19, first(I, 4) * 12); if (on && !s.on) e.ll_note_on(60 + v * 60, .85); if (!on && s.on) e.ll_gate(0); s.on = on; e.ll_process(n); return [e.ll_out_l(), e.ll_out_r()]; } } };
registerProcessor('rack-engine', class extends Part { constructor(o) { super(Object.assign({ awake: 0 }, o.processorOptions.p)); const q = o.processorOptions, m = new WebAssembly.Module(q.wasm); this.e = new WebAssembly.Instance(m, { wasi_snapshot_preview1: new Proxy({}, { get: () => () => 0 }) }).exports; if (this.e._initialize) this.e._initialize(); this.x = ENG[q.kind]; this.x.init(this.e); this.s = { on: false }; }
  process(I, O) { const p = this.p; if (p.end) return false; if (!p.awake) return true; const n = O[0][0].length, [a, b] = this.x.run(this.e, p, I, n, this.s), M = this.e.memory.buffer; O[0][0].set(new Float32Array(M, a, n)); O[1][0].set(new Float32Array(M, b, n)); if (++this.b % 8 === 0) this.port.postMessage(this.s.on ? 1 : 0); return true; } });
`;
