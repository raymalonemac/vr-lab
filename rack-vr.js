/* ---------------------------------------------------------------------------
   THE RACK — a modular synthesizer you patch by hand (Dec 25, 2026).

   A room behind the pub, for grown-ups: its only door is in Malone's. A black
   case on a desk, one low row over two tall ones, three times life size so a
   jack is easy to aim at. The panels, their names and their drawings are ours.

     a knob      hold it and move up or down (or right, left)
     a jack      hold it and pull: a cable comes out; let go over another jack.
                 An input holds one cable: pull there to take it out again.
                 Or press one jack, then another.
     the sound   made here, in the page, by the browser's own oscillators and
                 filters: every cable is a real connection, sound or control.

   A module is a line in MODULES: its width, what stands on its panel (in real
   millimetres, from the panel's top left corner), and make(), which builds its
   sound and says which node each jack is. Nothing else needs to be touched to
   add one. One volt is .2 (so +-5 V is +-1); pitch is one volt an octave.
   What you patched is kept for the visit, not after the page is closed.
   --------------------------------------------------------------------------- */
import { kit } from './town-rooms.js';
import { block } from './soft.js';
import { roomRadio } from './room-radio.js';
const P = Math.PI, MM = .003, HP = 5.08, U3 = 128.5, U1 = 39.65, SANS = '"Avenir Next", "Helvetica Neue", Arial, sans-serif';
const CABLES = ['#19b7a6', '#8a5cf6', '#f0508c', '#f2ae00', '#3a86ff', '#ff7a3a'];
const KEEP = { k: {}, c: [] };   /* the knobs and the cables, from one visit of the room to the next */
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* the four waves, drawn small over their jacks */
const wave = (g, kind, x, y, s) => { g.beginPath(); if (kind === 'sin') for (let i = 0; i <= 24; i++) g.lineTo(x - s + i / 12 * s, y - Math.sin(i / 24 * P * 2) * s * .55); else for (const [a, b] of { tri: [[-1, 0], [-.5, -.55], [.5, .55], [1, 0]], saw: [[-1, .5], [1, -.5], [1, .5]], sqr: [[-1, .5], [-1, -.5], [0, -.5], [0, .5], [1, .5], [1, -.5]] }[kind]) g.lineTo(x + a * s, y + b * s); g.stroke(); };

/* what the browser has no part for, worked out sample by sample in the sound's own thread: an envelope opened by a gate, and the sequencer's clock */
const PARTS = `
const rise = (v, was) => v > .2 && !(was > .2);
registerProcessor('rack-env', class extends AudioWorkletProcessor { constructor() { super(); this.p = { a: .01, d: .2, s: .5, r: .2, btn: 0 }; this.v = 0; this.up = false; this.hi = false; this.n = 0; this.port.onmessage = e => Object.assign(this.p, e.data); }
  process(I, O) { const p = this.p, g = I[0][0], o = O[0][0], c = t => 1 - Math.exp(-1 / (Math.max(.0005, t) * sampleRate)), ca = c(p.a / 1.6), cd = c(p.d / 4), cr = c(p.r / 4);
    for (let i = 0; i < o.length; i++) { const hi = p.btn || (g ? g[i] > .2 : false); if (hi && !this.hi) this.up = true; if (!hi) this.up = false; this.hi = hi; if (this.up) { this.v += (1.25 - this.v) * ca; if (this.v >= 1) { this.v = 1; this.up = false; } } else this.v += ((hi ? p.s : 0) - this.v) * (hi ? cd : cr); o[i] = this.v; }
    if (++this.n % 10 === 0) this.port.postMessage(this.v); return !p.end; } });
registerProcessor('rack-seq', class extends AudioWorkletProcessor { constructor() { super(); this.p = { run: 1, bpm: 120, len: .5, ext: 0, s: [0, 0, 0, 0, 0, 0, 0, 0], g: [1, 1, 1, 1, 1, 1, 1, 1] }; this.k = -1; this.t = 1e9; this.per = 6000; this.c = 0; this.r = 0; this.cv = 0; this.port.onmessage = e => { if (e.data.run && !this.p.run) this.t = 1e9; Object.assign(this.p, e.data); }; }
  step() { this.k = (this.k + 1) % 8; this.t = 0; this.cv = this.p.s[this.k] / 60; this.port.postMessage(this.k); }
  process(I, O) { const p = this.p, ck = I[0][0], rs = I[1][0], [a, b, c] = O.map(o => o[0]); if (!p.ext) this.per = sampleRate * 15 / p.bpm;
    for (let i = 0; i < a.length; i++) { const r = rs ? rs[i] : 0; if (rise(r, this.r)) { this.k = -1; if (!p.ext) this.t = 1e9; } this.r = r; this.t++;
      if (p.ext) { const q = ck ? ck[i] : 0; if (rise(q, this.c) && p.run) { if (this.t < sampleRate * 4) this.per = this.t; this.step(); } this.c = q; } else if (p.run && this.t >= this.per) this.step();
      a[i] = this.cv; b[i] = p.run && this.k >= 0 && p.g[this.k] && this.t < this.per * p.len ? 1 : 0; c[i] = p.run && this.t < this.per * .5 ? 1 : 0; }
    return !p.end; } });`;
let partsIn = null;
const parts = ac => partsIn && partsIn.ac === ac ? partsIn.p : (partsIn = { ac, p: (() => { const u = URL.createObjectURL(new Blob([PARTS], { type: 'text/javascript' })); return ac.audioWorklet.addModule(u).finally(() => URL.revokeObjectURL(u)); })() }).p;
const pct = v => Math.round(v * 100) + ' %', span = v => .002 * Math.pow(2500, v), secs = t => t < 1 ? Math.round(t * 1000) + ' ms' : t.toFixed(1) + ' s', NOTE = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
const curve = f => { const c = new Float32Array(1025); for (let i = 0; i < 1025; i++) c[i] = f(i / 512 - 1); return c; };
/* four waves at once from one set of oscillators, in step with one another */
const waves = (ac, levels, mods) => { const O = {}, t = ac.currentTime + .02; for (const [id, type, v] of [['sin', 'sine', levels[0]], ['tri', 'triangle', levels[1]], ['saw', 'sawtooth', levels[2]], ['sqr', 'square', levels[3]]]) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; g.gain.value = v; o.connect(g); for (const m of mods) m.connect(o.detune); o.start(t); O[id] = { o, g }; }
  return { out: Object.fromEntries(Object.entries(O).map(([i, q]) => [i, q.g])), hz(f, now) { for (const id in O) now ? (O[id].o.frequency.value = f) : O[id].o.frequency.setTargetAtTime(f, ac.currentTime, .012); }, stop() { for (const id in O) { O[id].o.stop(); O[id].g.disconnect(); } } }; };
const gainOf = (ac, v) => { const g = ac.createGain(); g.gain.value = v; return g; }, ease = (ac, q, v) => q.setTargetAtTime(v, ac.currentTime, .015);

/* knobs: [id, x, y, radius, name, at first, clicks]   jacks: [id, in or out, x, y, name]   keys: [id, x, y, radius, name, 'hold' or 'flip', at first, colour]   leds: [x, y, colour] */
const STEPS = [0, 0, 12, 3, 0, 7, 10, 3];
const MODULES = {
  vco: { hp: 16, tone: 'black', title: 'OSCILLATEUR',
    knobs: [['pitch', 40.6, 33, 11, 'HAUTEUR', .5], ['fine', 16, 64, 6.4, 'ACCORD FIN', .5], ['oct', 40.6, 64, 6.4, 'OCTAVE', 1 / 3, 6], ['fm', 65.2, 64, 6.4, 'FM', 0]],
    jacks: [['voct', 'in', 26, 88.5, '1V/OCT'], ['fmin', 'in', 55, 88.5, 'FM'], ['sin', 'out', 13, 111, ''], ['tri', 'out', 31.4, 111, ''], ['saw', 'out', 49.8, 111, ''], ['sqr', 'out', 68.2, 111, '']],
    hz: k => 261.63 * Math.pow(2, (k.pitch - .5) * 2 + (k.fine - .5) / 6 + Math.round((k.oct - .5) * 6)),
    say(id, k) { const o = Math.round((k.oct - .5) * 6); return id === 'fm' ? pct(k.fm) : id === 'oct' ? (o > 0 ? '+' : '') + o : Math.round(this.hz(k)) + ' Hz'; },
    make(ac, k) { const volt = gainOf(ac, 6000), fm = gainOf(ac, 0), w = waves(ac, [1, 1, .8, .7], [volt, fm]);   /* 1 is five volts, five octaves, in cents */
      const set = (q, now) => { w.hz(MODULES.vco.hz(q), now); ease(ac, fm.gain, q.fm * q.fm * 4800); }; set(k, true); return { in: { voct: volt, fmin: fm }, out: w.out, set, stop: w.stop }; } },
  vcf: { hp: 14, tone: 'black', title: 'FILTRE',
    knobs: [['cut', 35.5, 33, 11, 'FRÉQUENCE', .42], ['res', 19, 64, 6.4, 'RÉSONANCE', .35], ['cv', 52, 64, 6.4, 'CV', .55]],
    jacks: [['in', 'in', 14, 88.5, 'IN'], ['cvin', 'in', 35.5, 88.5, 'CV'], ['voct', 'in', 57, 88.5, '1V/OCT'], ['out', 'out', 35.5, 111, 'OUT']],
    hz: k => 25 * Math.pow(640, k.cut), say(id, k) { return id === 'cut' ? Math.round(this.hz(k)) + ' Hz' : pct(k[id]); },
    make(ac, k) { const inp = ac.createWaveShaper(), a = ac.createBiquadFilter(), b = ac.createBiquadFilter(), out = gainOf(ac, 1), cv = gainOf(ac, 0), volt = gainOf(ac, 6000); inp.curve = curve(x => Math.tanh(x * 1.2) * .85); a.type = b.type = 'lowpass'; b.Q.value = 0; inp.connect(a).connect(b).connect(out); for (const q of [cv, volt]) { q.connect(a.detune); q.connect(b.detune); }
      const set = q => { const f = MODULES.vcf.hz(q); ease(ac, a.frequency, f); ease(ac, b.frequency, f); ease(ac, a.Q, q.res * q.res * 26); ease(ac, out.gain, 1 - q.res * .45); ease(ac, cv.gain, q.cv * 7000); }; set(k); return { in: { in: inp, cvin: cv, voct: volt }, out: { out }, set, stop() { inp.disconnect(); out.disconnect(); } }; } },
  vca: { hp: 10, tone: 'silver', title: 'VCA',
    knobs: [['lvl', 25.4, 33, 9, 'NIVEAU', 0], ['cv', 25.4, 64, 6.4, 'CV', 1]], jacks: [['in', 'in', 13, 88.5, 'IN'], ['cvin', 'in', 37.8, 88.5, 'CV'], ['out', 'out', 25.4, 111, 'OUT']], leds: [[25.4, 14.6, '#ff5a4a']],
    say: (id, k) => pct(k[id]),
    make(ac, k) { const v = gainOf(ac, 0), only = ac.createWaveShaper(), amt = gainOf(ac, 0), eye = ac.createAnalyser(), bin = new Float32Array(32); only.curve = curve(x => Math.max(0, x));   /* a control below nought shuts it, and never turns the sound upside down */ amt.connect(only).connect(v.gain); only.connect(eye); eye.fftSize = 32; let base = 0;
      const set = q => { base = q.lvl * q.lvl; ease(ac, v.gain, base); ease(ac, amt.gain, q.cv); }; set(k); return { in: { in: v, cvin: amt }, out: { out: v }, set, lights: () => { eye.getFloatTimeDomainData(bin); return [Math.min(1, base + bin[31])]; }, stop() { v.disconnect(); only.disconnect(); } }; } },
  env: { hp: 12, tone: 'black', title: 'ENVELOPPE',
    knobs: [['a', 16.5, 30, 7, 'ATTAQUE', .12], ['d', 44.5, 30, 7, 'DÉCLIN', .58], ['s', 16.5, 58, 7, 'MAINTIEN', .25], ['r', 44.5, 58, 7, 'RELÂCHE', .55]], keys: [['btn', 44.5, 88.5, 4.6, '', 'hold', 0, '#efe6d3']], leds: [[30.5, 77, '#ffb23a']],
    jacks: [['gate', 'in', 16.5, 88.5, 'GATE'], ['out', 'out', 30.5, 111, 'OUT']], say: (id, k) => id === 's' ? pct(k.s) : secs(span(k[id])),
    make(ac, k) { const n = new AudioWorkletNode(ac, 'rack-env', { numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [1] }); let v = 0; n.port.onmessage = e => { v = e.data; }; const set = q => n.port.postMessage({ a: span(q.a), d: span(q.d), s: q.s, r: span(q.r), btn: q.btn }); set(k); return { in: { gate: n }, out: { out: n }, set, lights: () => [v], stop() { n.port.postMessage({ end: 1 }); n.disconnect(); } }; } },
  lfo: { hp: 12, tone: 'blue', title: 'LFO',
    knobs: [['rate', 30.5, 33, 11, 'VITESSE', .5], ['cv', 30.5, 64, 6.4, 'CV', .5]], jacks: [['cvin', 'in', 30.5, 88.5, 'CV'], ['sin', 'out', 9.9, 111, ''], ['tri', 'out', 23.6, 111, ''], ['saw', 'out', 37.3, 111, ''], ['sqr', 'out', 51, 111, '']], leds: [[52, 17, '#7dffe6']],
    hz: k => .05 * Math.pow(600, k.rate), say(id, k) { const f = this.hz(k); return id === 'cv' ? pct(k.cv) : f < 10 ? f.toFixed(2) + ' Hz' : Math.round(f) + ' Hz'; },
    make(ac, k) { const cv = gainOf(ac, 0), w = waves(ac, [1, 1, 1, 1], [cv]), eye = ac.createAnalyser(), bin = new Float32Array(32); eye.fftSize = 32; w.out.sin.connect(eye); const set = (q, now) => { w.hz(MODULES.lfo.hz(q), now); ease(ac, cv.gain, q.cv * 6000); }; set(k, true); return { in: { cvin: cv }, out: w.out, set, lights: () => { eye.getFloatTimeDomainData(bin); return [.5 + bin[31] * .5]; }, stop: w.stop }; } },
  out: { hp: 20, tone: 'silver', title: 'SORTIE AUDIO',
    knobs: [['vol', 50.8, 82, 11, 'VOLUME', .45]], jacks: [['in', 'in', 24, 111, 'ENTRÉE AUDIO']], scope: [11, 17, 79.6, 43],
    say: (id, k) => pct(k.vol),
    make(ac, k, dest) { const inp = ac.createGain(), hp = ac.createBiquadFilter(), eye = ac.createAnalyser(), vol = ac.createGain(), sh = ac.createWaveShaper(); hp.type = 'highpass'; hp.frequency.value = 18; eye.fftSize = 2048; eye.smoothingTimeConstant = 0; sh.curve = curve(x => Math.tanh(x * 1.4) * .8);   /* however much is patched in, it never comes out louder than this */
      inp.connect(eye); inp.connect(hp).connect(vol).connect(sh).connect(dest); const lvl = q => q.vol * q.vol * .75; vol.gain.value = lvl(k);
      return { in: { in: inp }, out: {}, eye, set: q => ease(ac, vol.gain, roomRadio.muted ? 0 : lvl(q)), stop() { sh.disconnect(); inp.disconnect(); } }; } },
  seq: { hp: 64, tone: 'black', title: 'SÉQUENCEUR',
    knobs: [...STEPS.map((n, i) => ['s' + i, 24 + i * 27, 37, 8.4, String(i + 1), (n + 12) / 24, 24]), ['bpm', 254, 37, 11, 'TEMPO', .5], ['len', 296, 37, 7, 'DURÉE', .5]],
    keys: [...STEPS.map((n, i) => ['g' + i, 24 + i * 27, 68, 5, '', 'flip', i === 3 ? 0 : 1, '#19b7a6']), ['run', 254, 68, 5, 'MARCHE', 'flip', 1, '#f0508c']], leds: STEPS.map((n, i) => [24 + i * 27, 19, '#ff4a3a']),
    jacks: [['clk', 'in', 30, 104, 'CLOCK'], ['rst', 'in', 54, 104, 'RESET'], ['cv', 'out', 240, 104, '1V/OCT'], ['gate', 'out', 264, 104, 'GATE'], ['clko', 'out', 288, 104, 'CLOCK']],
    say(id, k) { if (id === 'bpm') return Math.round(40 * Math.pow(6, k.bpm)) + ' BPM'; if (id === 'len') return pct(k.len); const n = Math.round(k[id] * 24) - 12; return NOTE[(n + 24) % 12] + (4 + Math.floor(n / 12)); },
    make(ac, k) { const n = new AudioWorkletNode(ac, 'rack-seq', { numberOfInputs: 2, numberOfOutputs: 3, outputChannelCount: [1, 1, 1] }), L = [0, 0, 0, 0, 0, 0, 0, 0]; let at = -1; n.port.onmessage = e => { at = e.data; };
      const o = [0, 1, 2].map(i => { const g = gainOf(ac, 1); n.connect(g, i); return g; }), i = [0, 1].map(q => { const g = gainOf(ac, 1); g.connect(n, 0, q); return g; });
      const set = q => n.port.postMessage({ run: q.run, bpm: 40 * Math.pow(6, q.bpm), len: .05 + q.len * .9, s: STEPS.map((_, j) => Math.round(q['s' + j] * 24) - 12), g: STEPS.map((_, j) => q['g' + j]) }); set(k);
      return { in: { clk: i[0], rst: i[1] }, out: { cv: o[0], gate: o[1], clko: o[2] }, set, wired: (id, on) => { if (id === 'clk') n.port.postMessage({ ext: on ? 1 : 0 }); }, lights: () => L.map((_, j) => j === at ? 1 : .06), stop() { n.port.postMessage({ end: 1 }); n.disconnect(); } }; } },
};
/* what stands in the case: module, row (0 the upper tall row, 1 the lower), first hole */
const RACK = [['vco', 0, 0], ['vcf', 0, 16], ['vca', 0, 30], ['env', 0, 40], ['lfo', 0, 52], ['out', 0, 64], ['seq', 1, 10]];
/* a voice that plays by itself, patched at one press */
const DEMO = [['seq', 'cv', 'vco', 'voct'], ['seq', 'gate', 'env', 'gate'], ['vco', 'saw', 'vcf', 'in'], ['vcf', 'out', 'vca', 'in'], ['env', 'out', 'vca', 'cvin'], ['env', 'out', 'vcf', 'cvin'], ['vca', 'out', 'out', 'in']];
const TONE = { black: { a: '#1d1f23', b: '#141518', ink: '#f2f3f5', edge: '#17181b', dark: true, cream: true }, silver: { a: '#e4e6ea', b: '#c9ccd2', ink: '#1b1d22', edge: '#d3d6db', dark: false }, blue: { a: '#2a7196', b: '#174a68', ink: '#f4f8fa', edge: '#1d5877', dark: true } };

export function mount(ctx) {
  const W = 8.4, D = 8, H = 3.3, T = kit(ctx, 1225, W, D, H), R = T.R, { THREE, group, ticks, put, at } = R, low = !!ctx.low, hd = D / 2, hw = W / 2, V3 = THREE.Vector3;
  Object.assign(T, { low, camera: ctx.camera, renderer: ctx.renderer, GEOS: R.GEOS, MATS: R.MATS, ticks, starts: R.starts, group });
  const std = o => new THREE.MeshStandardMaterial(Object.assign({ envMap: R.ENV, envMapIntensity: .8 }, o)), still = m => { m.raycast = () => {}; return m; };

  /* ---- the room: light walls, a wooden floor, slats of oak behind the case ---- */
  R.shell(W, D, H, { floor: T.floor('wood', '#b08a5e', '#000', 1.8), ceil: std({ color: '#f3f1ec', roughness: 1 }), wall: std({ color: '#e9e6df', roughness: .95 }) });
  T.sky(0xffffff, 0xcfc4b4, 1.9);
  put('box', 'plain', 4.6, H, .03, 0, H / 2, -hd + .02, '#2a2522'); for (let i = 0; i < 46; i++) put('box', 'wood', .058, H, .045, -2.25 + i * .1, H / 2, -hd + .055, i % 3 ? '#b98a58' : '#a97a4a');
  for (const x of [-1.5, 1.5]) T.pend(x, .3, 2.45, '#23262c', '#ffe2b8');
  T.rug(0, -.6, 3.6, 2.6, '#7f8f95');
  for (const s of [-1, 1]) { put('box', 'cloth', .06, 1.5, 2.2, s * (hw - .04), 1.65, -.9, s < 0 ? '#8c9fa3' : '#a59a8a'); put('box', 'cloth', .06, 1.5, 1.1, s * (hw - .04), 1.65, 1.1, '#cfc8bb'); }
  R.greenery(-hw + .55, -hd + .6, 1.15, '#d8d3c8'); R.greenery(hw - .55, -hd + .6, .95, '#3a3f45');
  T.sofa(-hw + .75, 2.3, P / 2, 1.7, '#5b7f86'); T.stool(1.9, -.7, '#2b2d32', .62);

  /* ---- the desk ---- */
  const DZ = -2.35, DY = .82; put('box', 'gloss', 3.1, .045, .95, 0, DY - .022, DZ, '#191a1d'); put('box', 'plain', 2.9, .09, .05, 0, DY - .09, DZ + .36, '#111214');
  for (const s of [-1, 1]) { put('box', 'metal', .05, DY - .05, .05, s * 1.42, (DY - .05) / 2, DZ + .38, '#2a2c30'); put('box', 'metal', .05, DY - .05, .05, s * 1.42, (DY - .05) / 2, DZ - .38, '#2a2c30'); put('box', 'metal', .05, .05, .8, s * 1.42, .03, DZ, '#2a2c30'); }
  /* two loudspeakers beside the case */
  for (const s of [-1, 1]) at(s * 1.16, DZ + .02, -s * .32, () => { put('box', 'plain', .30, .46, .30, 0, .25, 0, '#1d1f23'); put('box', 'plain', .28, .02, .28, 0, .01, 0, '#0c0d0f'); put('cyl', 'gloss', .215, .02, .215, 0, .165, .152, '#0e0f11', P / 2); put('cyl', 'plain', .17, .025, .17, 0, .165, .153, '#e8dcb8', P / 2); put('cyl', 'gloss', .07, .03, .07, 0, .165, .158, '#1a1a1c', P / 2); put('cyl', 'gloss', .09, .02, .09, 0, .375, .152, '#0e0f11', P / 2); put('sph', 'plain', .05, .05, .03, 0, .375, .16, '#2b2d31'); }, DY);

  /* ---- the case ---- */
  const CW = 84 * HP * MM, ROW = [U3 * MM, U3 * MM, U1 * MM], GAP = 4 * MM, CH = ROW[0] * 2 + ROW[2] + GAP * 2, rack = new THREE.Group(), TILTX = -.13;
  rack.position.set(0, DY + CH / 2 + .035, DZ + .12); rack.rotation.x = TILTX; group.add(rack);
  const yTop = r => r === 2 ? CH / 2 : CH / 2 - ROW[2] - GAP - r * (ROW[0] + GAP);   /* the top of the low row, of the upper tall one, of the lower */
  const caseM = std({ color: '#1b1c1f', roughness: .5, metalness: .55 }), railM = std({ color: '#7d828a', roughness: .35, metalness: .9 }), inM = std({ color: '#0b0c0e', roughness: .9 }), box = (w, h, d, x, y, z, m) => { const b = still(new THREE.Mesh(block(THREE, w, h, d), m)); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; rack.add(b); return b; };
  box(CW + .01, CH + .01, .02, 0, 0, -.2, inM); for (const s of [-1, 1]) { box(.028, CH + .056, .25, s * (CW / 2 + .015), 0, -.085, caseM); box(CW + .058, .028, .25, 0, s * (CH / 2 + .015), -.085, caseM); }
  for (const s of [-1, 1]) box(.03, .06, .12, s * .19, CH / 2 + .058, -.09, caseM); box(.41, .03, .12, 0, CH / 2 + .1, -.09, caseM);   /* the handle */
  for (const r of [0, 1, 2]) for (const e of [0, 1]) box(CW, 6.5 * MM, .022, 0, yTop(r) - (e ? ROW[r] - 3.4 * MM : 3.4 * MM), -.013, railM);
  /* the holes of the rails, and behind them the power bus with its connectors */
  { const n = 84 * 6, g = new THREE.CircleGeometry(.0042, low ? 6 : 10), m = still(new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ color: '#0a0a0b' }), n)), M = new THREE.Matrix4(); let i = 0; for (const r of [0, 1, 2]) for (const e of [0, 1]) for (let h = 0; h < 84; h++) m.setMatrixAt(i++, M.makeTranslation(-CW / 2 + (h + .5) * HP * MM, yTop(r) - (e ? ROW[r] - 3.4 * MM : 3.4 * MM), -.0014)); rack.add(m); }
  for (const r of [0, 1]) { box(CW - .1, .05, .008, 0, yTop(r) - ROW[r] / 2, -.182, std({ color: '#0d5a45', roughness: .5 })); for (let i = 0; i < 9; i++) box(.075, .024, .016, -CW / 2 + .14 + i * .125, yTop(r) - ROW[r] / 2, -.172, std({ color: '#16171a', roughness: .6 })); }

  /* ---- what every panel is made with ---- */
  const nutM = std({ color: '#c9ccd2', roughness: .22, metalness: 1, envMapIntensity: 1.3 }), holeM = new THREE.MeshBasicMaterial({ color: '#050506' }), screwM = std({ color: '#1c1d20', roughness: .35, metalness: .7 });
  const seg = low ? 20 : 36, knurl = (() => { const s = new THREE.Shape(), n = low ? 24 : 48; for (let i = 0; i <= n; i++) { const a = i / n * P * 2, r = i % 2 ? .93 : 1; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } const h = new THREE.Path(); h.absarc(0, 0, .56, 0, P * 2, true); s.holes.push(h); return new THREE.ExtrudeGeometry(s, { depth: .42, bevelEnabled: true, bevelSize: .06, bevelThickness: .08, bevelSegments: 2, curveSegments: 14 }); })();
  const collar = new THREE.TorusGeometry(.62, .12, 8, seg), hole = new THREE.CircleGeometry(.57, seg), screwG = new THREE.LatheGeometry([[0, .5], [.34, .5], [.4, .1], [.42, .42], [.95, .6], [1, .35], [1, 0]].map(([x, y]) => new THREE.Vector2(x, y)), low ? 12 : 20).rotateX(P / 2);
  /* the cream knob: seven flutes round a dished top; the black one: a ribbed skirt and a grey cap */
  const fluted = (() => { const s = new THREE.Shape(), n = low ? 70 : 140; for (let i = 0; i <= n; i++) { const a = i / n * P * 2 + P / 2, r = 1 - .13 * Math.pow(Math.abs(Math.cos(a * 3.5 - P * 1.75 + P / 2)), 1.6); s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } return new THREE.ExtrudeGeometry(s, { depth: .95, bevelEnabled: true, bevelSize: .09, bevelOffset: -.09, bevelThickness: .12, bevelSegments: low ? 2 : 4, curveSegments: 6 }).translate(0, 0, .2); })();
  const skirt = new THREE.LatheGeometry([[0, 0], [1.02, 0], [1.02, .14], [.98, .2], [0, .2]].map(([x, y]) => new THREE.Vector2(x, y)), seg).rotateX(P / 2);
  const ribbed = (() => { const s = new THREE.Shape(), n = low ? 48 : 96; for (let i = 0; i <= n; i++) { const a = i / n * P * 2, r = i % 4 < 2 ? .95 : .88; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } return new THREE.ExtrudeGeometry(s, { depth: 1.15, bevelEnabled: true, bevelSize: .06, bevelOffset: -.06, bevelThickness: .08, bevelSegments: 2 }).translate(0, 0, .14); })(), cap = new THREE.CylinderGeometry(.74, .78, .06, seg).rotateX(P / 2).translate(0, 0, 1.4);
  /* one shape for each kind of knob, its colours in its corners: one thing to draw, not four */
  const joined = L => { const P1 = [], N1 = [], C1 = [], c = new THREE.Color(); for (const [g0, col, m] of L) { let g = g0.index ? g0.toNonIndexed() : g0.clone(); if (m) g.applyMatrix4(m); c.set(col); const p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { P1.push(p.getX(i), p.getY(i), p.getZ(i)); N1.push(n.getX(i), n.getY(i), n.getZ(i)); C1.push(c.r, c.g, c.b); } g.dispose(); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P1, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N1, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C1, 3)); return g; };
  const bar = (w, h, y, z) => [new THREE.BoxGeometry(w, h, .02), null, new THREE.Matrix4().makeTranslation(0, y, z)], mark = (q, col) => [q[0], col, q[2]], knobM = std({ vertexColors: true, roughness: .45 });
  const creamK = joined([[skirt, '#efe6d3'], [fluted, '#efe6d3'], mark(bar(.09, .52, .5, 1.275), '#131416')]), blackK = joined([[ribbed, '#17181b'], [cap, '#9ba1a8'], mark(bar(.1, .62, .4, 1.44), '#f6f7f9')]);
  const keyG = new THREE.LatheGeometry([[0, 1.05], [.6, 1.03], [.8, .95], [.88, .78], [.9, 0], [1.12, 0], [1.2, .1], [1.2, 0]].map(([x, y]) => new THREE.Vector2(x, y)).reverse(), low ? 18 : 28).rotateX(P / 2);
  const hitM = new THREE.MeshBasicMaterial({ visible: false }), hitG = new THREE.BoxGeometry(1, 1, 1), hit = (x, y, w, z, data) => { const m = new THREE.Mesh(hitG, hitM); m.position.set(x, y, z / 2); m.scale.set(w, w, z); m.userData = Object.assign({ hover: 0, onSelect: () => {} }, data); m.name = 'rack-' + data.kind; rack.add(m); R.keys.push(m); return m; };
  const brushed = (tone, w, h, draw) => T.tex(Math.round(w * 8), Math.round(h * 8), (g, X, Y) => { const s = g.createLinearGradient(0, 0, X * .4, Y); const dark = TONE[tone].dark; s.addColorStop(0, TONE[tone].a); s.addColorStop(1, TONE[tone].b); g.fillStyle = s; g.fillRect(0, 0, X, Y); for (let i = 0; i < Y; i += 1) { g.fillStyle = `rgba(${dark ? '255,255,255' : '40,46,58'},${R.rnd() * (dark ? .018 : .05)})`; g.fillRect(0, i, X, 1); } g.scale(8, 8); draw(g); });
  const panel = (w, h, x, y, map, tone) => { const dark = TONE[tone].dark; const b = still(new THREE.Mesh(block(THREE, w - .0016, h - .001, .006), std({ color: TONE[tone].edge, roughness: .45, metalness: dark ? .2 : .6 }))); b.position.set(x, y, .003); b.receiveShadow = b.castShadow = true; rack.add(b); const f = still(new THREE.Mesh(new THREE.PlaneGeometry(w - .003, h - .0024), std({ map, roughness: dark ? .62 : .42, metalness: dark ? .1 : .45, envMapIntensity: .6 }))); f.position.set(x, y, .0072); f.receiveShadow = true; rack.add(f); };
  const screws = [], nuts = [], screwAt = (x, y, w, h) => { for (const sx of w > .09 ? [-1, 1] : [-1]) for (const sy of [-1, 1]) screws.push([x + sx * (w / 2 - .0225), y + sy * (h / 2 - .0095)]); };

  const jacks = [], knobs = [], btns = [], leds = []; let scope = null;
  /* a key to press: it stays down while held, or lights up and stays so */
  const press = (x, y, r, col, q) => { const m = still(new THREE.Mesh(keyG, std({ color: col, roughness: .4, emissive: col, emissiveIntensity: 0 }))); m.position.set(x, y, .0078); m.scale.setScalar(r * MM); m.castShadow = true; rack.add(m); Object.assign(q, { m, r, d: 0 }); q.hit = hit(x, y, Math.max(12, r * 2.8) * MM, .03, { kind: 'key', q, label: q.name }); btns.push(q); };

  /* ---- the low row: silver plates; on the outer ones, a voice patched at one press, and every cable out ---- */
  [[0, 24, 'EXEMPLE', () => demo(), '#19b7a6'], [24, 36, 'MODULAIRE'], [60, 24, 'TOUT DÉBRANCHER', () => clear(), '#f0508c']].forEach(([h0, n, s, fn, col]) => { const w = n * HP * MM, x = -CW / 2 + h0 * HP * MM + w / 2, y = yTop(2) - ROW[2] / 2; panel(w, ROW[2], x, y, brushed('silver', n * HP, U1, g => { g.fillStyle = '#1b1d22'; g.textBaseline = 'middle'; if (fn) { g.textAlign = 'left'; g.font = `800 7.4px ${SANS}`; g.fillText(s, 34, U1 / 2 + .4, 80); return; } g.textAlign = 'center'; g.font = `800 9px ${SANS}`; try { g.letterSpacing = '2px'; } catch (_) {} g.fillText(s, n * HP / 2, U1 / 2 + .4, n * HP - 40); }), 'silver'); screwAt(x, y, w, ROW[2]); if (fn) press(x - w / 2 + 21 * MM, y, 6.5, col, { fn, name: s, glow: .5 }); });

  /* ---- the modules ---- */
  const mods = {};
  RACK.forEach(([kind, row, h0], n) => { const M = MODULES[kind], id = kind + n, w = M.hp * HP * MM, x0 = -CW / 2 + h0 * HP * MM, y0 = yTop(row), k = KEEP.k[id] ??= Object.fromEntries([...M.knobs.map(q => [q[0], q[5]]), ...(M.keys || []).map(q => [q[0], q[6]])]), wm = M.hp * HP, tn = TONE[M.tone], ink = tn.ink; mods[id] = { M, k, node: null };
    panel(w, ROW[row], x0 + w / 2, y0 - ROW[row] / 2, brushed(M.tone, wm, U3, g => { g.fillStyle = g.strokeStyle = ink; g.lineCap = 'round'; g.lineJoin = 'round'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 5px ${SANS}`; g.fillText(M.title, wm / 2, 9.5, wm - 24);
      for (const [, x, y, r, name, , steps] of M.knobs) { const big = r > 8, N = steps ? steps + 1 : big ? 41 : 11; g.lineWidth = big ? .32 : .4; for (let i = 0; i < N; i++) { const a = (-135 + 270 * i / (N - 1)) * P / 180, major = steps || i % 10 === 0 || !big, q = r + 1.9, l = major ? 2.2 : 1.2; g.beginPath(); g.moveTo(x + Math.sin(a) * q, y - Math.cos(a) * q); g.lineTo(x + Math.sin(a) * (q + l), y - Math.cos(a) * (q + l)); g.stroke(); } g.font = `700 ${big ? 3.7 : 3.2}px ${SANS}`; g.fillText(name, x, y + r + (big ? 4.8 : 4.3), r * 2 + 12); }
      const outs = M.jacks.filter(j => j[1] === 'out'); if (outs.length) { const a = Math.min(...outs.map(j => j[2])) - 8, b = Math.max(...outs.map(j => j[2])) + 8, y = outs[0][3]; g.save(); g.fillStyle = tn.dark ? '#e9ebee' : '#1b1d22'; g.beginPath(); g.roundRect(a, y - 15.2, b - a, 22, 3); g.fill(); g.strokeStyle = g.fillStyle = tn.dark ? '#1b1d22' : '#f2f3f5'; g.lineWidth = .65; g.font = `800 3.6px ${SANS}`; for (const j of outs) j[4] ? g.fillText(j[4], j[2], y - 9.6, 20) : wave(g, j[0], j[2], y - 9.8, 3.9); g.restore(); }
      for (const [, x, y, rr0, name] of M.keys || []) if (name) { g.font = `700 3.2px ${SANS}`; g.fillText(name, x, y + rr0 + 5, 26); }
      for (const [, dir, x, y, name] of M.jacks) if (name && dir === 'in') { g.font = `700 3.2px ${SANS}`; g.fillText(name, x, y - 7.6, 24); }
      if (M.scope) { const [a, b, c, d] = M.scope; g.fillStyle = '#0c0d10'; g.beginPath(); g.roundRect(a - 2, b - 2, c + 4, d + 4, 3); g.fill(); } }), M.tone); screwAt(x0 + w / 2, y0 - ROW[row] / 2, w, ROW[row]);
    for (const [kid, x, y, r, name, , steps] of M.knobs) { const s = r * MM, g = still(new THREE.Mesh(tn.cream ? creamK : blackK, knobM)); g.position.set(x0 + x * MM, y0 - y * MM, .0078); g.scale.setScalar(s); g.castShadow = true; rack.add(g);
      const q = { mod: id, id: kid, name, steps, g, v: k[kid], s }; q.hit = hit(g.position.x, g.position.y, s * 2.3, s * 1.7, { kind: 'knob', q, label: name }); knobs.push(q); }
    for (const [jid, dir, x, y, name] of M.jacks) { const j = { key: id + '.' + jid, mod: id, id: jid, dir, x: x0 + x * MM, y: y0 - y * MM, name }; nuts.push(j); j.hit = hit(j.x, j.y, 13.6 * MM, .03, { kind: 'jack', j, label: name }); jacks.push(j); }
    for (const [kid, x, y, r, name, how, , col] of M.keys || []) press(x0 + x * MM, y0 - y * MM, r, col, { mod: id, id: kid, how, name: name || M.title });
    mods[id].leds = (M.leds || []).map(([x, y, col]) => leds.push([x0 + x * MM, y0 - y * MM, new THREE.Color(col)]) - 1);
    if (M.scope) { const [a, b, c, d] = M.scope, cv = document.createElement('canvas'); cv.width = 512; cv.height = Math.round(512 * d / c); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.generateMipmaps = false; tx.minFilter = THREE.LinearFilter; const m = still(new THREE.Mesh(new THREE.PlaneGeometry(c * MM, d * MM), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false }))); m.position.set(x0 + (a + c / 2) * MM, y0 - (b + d / 2) * MM, .0086); rack.add(m); scope = { cv, tx, mod: id, at: 0, live: 0 }; } });
  { const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), s = 4 * MM, S = new V3(s, s, s), p = new V3(), inst = (g, m, L, z, fn) => { const o = still(new THREE.InstancedMesh(g, m, L.length)); L.forEach((q, i) => { Q.setFromAxisAngle(new V3(0, 0, 1), i * 1.7 % 6.28); o.setMatrixAt(i, M.compose(fn(q, p), Q, S)); }); o.frustumCulled = false; o.castShadow = g === knurl; rack.add(o); };
    const J = (q, v) => v.set(q.x, q.y, .0078); inst(knurl, nutM, nuts, 0, J); inst(collar, nutM, nuts, 0, (q, v) => v.set(q.x, q.y, .0146)); inst(hole, holeM, nuts, 0, (q, v) => v.set(q.x, q.y, .0092));
    S.setScalar(2.9 * MM); inst(screwG, screwM, screws, 0, (q, v) => v.set(q[0], q[1], .0078)); }
  const ledM = still(new THREE.InstancedMesh(new THREE.SphereGeometry(1.7 * MM, 12, 8), new THREE.MeshBasicMaterial({ toneMapped: false }), leds.length)); { const M = new THREE.Matrix4(); leds.forEach(([x, y, c], i) => { ledM.setMatrixAt(i, M.makeTranslation(x, y, .009)); ledM.setColorAt(i, c); }); } ledM.frustumCulled = false; rack.add(ledM);
  /* a ring of light round a jack: the one you point at, those a cable may go to, and at first the two to begin with */
  const ringG = new THREE.RingGeometry(1.18, 1.5, seg), rings = jacks.map(j => { const m = still(new THREE.Mesh(ringG, new THREE.MeshBasicMaterial({ color: j.dir === 'out' ? '#ffb23a' : '#22d3bd', transparent: true, opacity: 0, depthWrite: false, toneMapped: false }))); m.position.set(j.x, j.y, .0096); m.scale.setScalar(4 * MM); rack.add(m); return m; });

  /* ---- the cables: a soft tube that hangs, and swings when it is moved ---- */
  const N = low ? 18 : 30, K = low ? 6 : 9, RAD = .0068, cables = []; let turn = KEEP.c.length;
  const sleeve = new THREE.LatheGeometry([[.0044, -.03], [.0044, 0], [.0125, .002], [.0135, .012], [.0135, .04], [.0115, .05], [.0088, .066], [.0074, .072], [0, .074]].map(([x, y]) => new THREE.Vector2(x, y)), low ? 14 : 22).rotateX(P / 2), OUTZ = .068;
  const cable = col => { const g = new THREE.BufferGeometry(), pos = new Float32Array((N + 1) * (K + 1) * 3), nor = new Float32Array(pos.length), ix = []; for (let i = 0; i < N; i++) for (let k = 0; k < K; k++) { const a = i * (K + 1) + k, b = a + K + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); } g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setIndex(ix);
    const m = std({ color: col, roughness: .45, emissive: col, emissiveIntensity: .25, envMapIntensity: .4 }), tube = still(new THREE.Mesh(g, m)), ends = [0, 1].map(() => { const e = still(new THREE.Mesh(sleeve, m)); e.castShadow = true; rack.add(e); return e; }); tube.frustumCulled = false; tube.castShadow = true; rack.add(tube);
    return { col, m, tube, g, pos, nor, ends, a: new V3(), b: new V3(), s: new V3(), v: new V3(), pa: new V3(1e9), from: null, to: null, live: 1, gain: null }; };
  const c1 = new V3(), c2 = new V3(), pt = new V3(), pv = new V3(), tg = new V3(), nn = new V3(), bb = new V3(), A0 = new V3(), B0 = new V3();
  const bend = c => { A0.copy(c.a).setZ(c.a.z + OUTZ); B0.copy(c.b).setZ(c.b.z + OUTZ); const d = A0.distanceTo(B0), sag = .05 + d * .34; c1.set(A0.x + (B0.x - A0.x) * .12 + c.s.x, A0.y - sag + c.s.y, A0.z + .075 + c.s.z); c2.set(B0.x - (B0.x - A0.x) * .12 + c.s.x, B0.y - sag + c.s.y, B0.z + .075 + c.s.z);
    nn.set(1, 0, 0); const P2 = (u, o) => { const w = 1 - u, q0 = w * w * w, q1 = 3 * w * w * u, q2 = 3 * w * u * u, q3 = u * u * u; return o.set(A0.x * q0 + c1.x * q1 + c2.x * q2 + B0.x * q3, A0.y * q0 + c1.y * q1 + c2.y * q2 + B0.y * q3, A0.z * q0 + c1.z * q1 + c2.z * q2 + B0.z * q3); };
    for (let i = 0, o = 0; i <= N; i++) { const u = i / N; P2(Math.min(1, u + .01), tg).sub(P2(Math.max(0, u - .01), pv)).normalize(); P2(u, pt); nn.addScaledVector(tg, -nn.dot(tg)); if (nn.lengthSq() < 1e-6) nn.set(0, 1, 0).addScaledVector(tg, -tg.y); nn.normalize(); bb.crossVectors(tg, nn); for (let k = 0; k <= K; k++, o += 3) { const a = k / K * P * 2, s = Math.sin(a), q = Math.cos(a); for (let e = 0; e < 3; e++) { const v = nn.getComponent(e) * q + bb.getComponent(e) * s; c.nor[o + e] = v; c.pos[o + e] = pt.getComponent(e) + v * RAD; } } }
    c.g.attributes.position.needsUpdate = c.g.attributes.normal.needsUpdate = true; c.ends[0].position.copy(c.a); c.ends[1].position.copy(c.b); };
  const seatOf = (j, v) => v.set(j.x, j.y, .016);
  const gone = c => { unplug(c); rack.remove(c.tube, ...c.ends); c.g.dispose(); c.m.dispose(); const i = cables.indexOf(c); if (i >= 0) cables.splice(i, 1); };
  const keep = () => { KEEP.c = cables.filter(c => c.from && c.to).map(c => [c.from.key, c.to.key, c.col]); };

  /* ---- the sound ---- */
  let ac = null, on = false, turnOn = 0;
  const plug = c => { if (!on || c.gain || !c.from || !c.to) return; const o = mods[c.from.mod].node.out[c.from.id], i = mods[c.to.mod].node.in[c.to.id]; const g = ac.createGain(), d = ac.createDelay(.05);   /* the delay is nought, and only there so that a module may be patched into itself */ g.gain.value = 0; g.gain.setTargetAtTime(1, ac.currentTime, .004); d.delayTime.value = 0; o.connect(g).connect(d).connect(i); c.gain = { o, g, d }; const w = mods[c.to.mod].node.wired; if (w) w(c.to.id, true); };
  const unplug = c => { const q = c.gain; if (!q) return; c.gain = null; if (c.to) { const n = mods[c.to.mod].node; if (n && n.wired) n.wired(c.to.id, false); } q.g.gain.setTargetAtTime(0, ac.currentTime, .004); setTimeout(() => { try { q.o.disconnect(q.g); } catch (_) {} q.g.disconnect(); q.d.disconnect(); }, 40); };
  const tick = (hi = 1) => { const a = R.audio(); if (!a || !on || roomRadio.muted) return; const o = a.ac.createOscillator(), g = a.ac.createGain(), t = a.ac.currentTime; o.type = 'triangle'; o.frequency.setValueAtTime(hi ? 1900 : 1200, t); o.frequency.exponentialRampToValueAtTime(260, t + .03); g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.0005, t + .05); o.connect(g).connect(a.out); o.start(t); o.stop(t + .06); };
  R.starts.push(() => { const a = R.audio(); if (!a || on) return; ac = a.ac; const me = ++turnOn; parts(ac).then(() => { if (me !== turnOn || on) return; on = true; for (const id in mods) mods[id].node = mods[id].M.make(ac, mods[id].k, a.out); cables.forEach(plug); }).catch(e => console.warn('rack', e)); });
  R.stops.push(() => { turnOn++; if (!on) return; drop(); keep(); cables.forEach(unplug); on = false; const L = Object.values(mods).map(m => m.node); setTimeout(() => L.forEach(n => n.stop()), 320); });

  const wire = (a, b, col) => { const f = jacks.find(j => j.key === a), t = jacks.find(j => j.key === b); if (!f || !t) return; const c = cable(col || CABLES[turn++ % CABLES.length]); c.from = f; c.to = t; seatOf(f, c.a); seatOf(t, c.b); cables.push(c); bend(c); plug(c); };
  for (const q of KEEP.c.slice()) wire(...q);
  const clear = () => { drop(); for (const c of cables.slice()) gone(c); keep(); };
  const named = k => Object.keys(mods).find(id => id.replace(/\d+$/, '') === k), demo = () => { clear(); for (const [m, a, n, b] of DEMO) wire(named(m) + '.' + a, named(n) + '.' + b); const q = mods[named('seq')]; q.k.run = 1; if (on) q.node.set(q.k); keep(); };

  /* ---- hands: a knob held, or the end of a cable ---- */
  let held = null; const inv = new THREE.Matrix4(), rr = new THREE.Ray(), hp = new V3();
  const reach = (ray, z) => { rack.updateWorldMatrix(true, false); rr.copy(ray.ray).applyMatrix4(inv.copy(rack.matrixWorld).invert()); if (rr.direction.z > -.02) return null; return hp.copy(rr.direction).multiplyScalar((z - rr.origin.z) / rr.direction.z).add(rr.origin); };
  const other = j => held && held.c && j.dir !== held.free.dir && j !== held.free;
  const near = p => { let b = null, bd = 11 * MM; for (const j of jacks) if (other(j)) { const d = Math.hypot(j.x - p.x, j.y - p.y); if (d < bd) { bd = d; b = j; } } return b; };
  const take = (j, p) => { const old = j.dir === 'in' && cables.find(c => c.to === j); if (old) { unplug(old); old.to = null; held = { c: old, free: old.from, end: 'b', was: j }; tick(0); } else { const c = cable(CABLES[turn++ % CABLES.length]); if (j.dir === 'out') c.from = j; else c.to = j; seatOf(j, c.a); seatOf(j, c.b); cables.push(c); held = { c, free: j, end: j.dir === 'out' ? 'b' : 'a', was: j }; tick(); } held.x0 = p.x; held.y0 = p.y; held.moved = false; };
  const seat = j => { const c = held.c; if (j.dir === 'in') { const o = cables.find(q => q !== c && q.to === j); if (o) gone(o); c.to = j; } else c.from = j; seatOf(j, c[held.end]); c.live = 1; plug(c); tick(); held = null; keep(); };
  const drop = () => { if (held && held.c) { gone(held.c); keep(); } held = null; };
  const grabConsole = (obj, ray) => { const u = obj && obj.userData; if (!u || (u.kind !== 'knob' && u.kind !== 'jack' && u.kind !== 'key')) { if (held && held.wait) drop(); return false; } const p = reach(ray, u.kind === 'knob' ? .04 : .03); if (!p) return false;
    if (u.kind === 'key') { if (held) drop(); const q = u.q; tick(); if (q.fn) q.fn(); else { const k = mods[q.mod].k; k[q.id] = q.how === 'hold' ? 1 : k[q.id] ? 0 : 1; if (on) mods[q.mod].node.set(k); } held = { idle: true, key: q }; return true; }
    if (u.kind === 'knob') { if (held) drop(); const q = u.q; held = { q, x0: p.x, y0: p.y, v0: mods[q.mod].k[q.id] }; tell(q); return true; }
    if (held && held.wait) { if (other(u.j)) { seat(u.j); held = { idle: true }; return true; } drop(); }   /* one press for the first jack, one for the second */
    take(u.j, p); return true; };
  const aim = ray => { if (!held || held.idle) return; const p = reach(ray, held.q ? .04 : .05); if (!p) return; if (held.q) { const q = held.q, k = mods[q.mod].k; let v = clamp(held.v0 + ((p.y - held.y0) + (p.x - held.x0) * .6) / .3, 0, 1); if (q.steps) v = Math.round(v * q.steps) / q.steps; if (v === k[q.id]) return; if (q.steps) tick(); k[q.id] = v; if (on) mods[q.mod].node.set(k); tell(q); return; }
    if (Math.hypot(p.x - held.x0, p.y - held.y0) > 7 * MM) { held.moved = true; } const e = held.c[held.end], j = held.moved ? near(p) : null; held.over = j; if (!held.moved) return; if (j) seatOf(j, e); else e.set(clamp(p.x, -1.1, 1.1), clamp(p.y, -CH / 2 - .1, CH / 2 + .3), .055); held.c.live = 1; };
  const releaseConsole = () => { if (!held) return; if (held.key && held.key.how === 'hold') { const q = held.key, k = mods[q.mod].k; k[q.id] = 0; if (on) mods[q.mod].node.set(k); } if (held.idle || held.q) { held = null; return; } if (held.over) return seat(held.over); if (held.moved) return drop(); held.wait = true; const e = held.c[held.end]; e.set(held.free.x + .05, held.free.y - .12, .06); held.c.live = 1; };

  /* what a knob is set to, over it while you turn it */
  const tagC = document.createElement('canvas'); tagC.width = 384; tagC.height = 96; const tagT = new THREE.CanvasTexture(tagC); tagT.colorSpace = THREE.SRGBColorSpace; const tag = still(new THREE.Mesh(new THREE.PlaneGeometry(.2, .05), new THREE.MeshBasicMaterial({ map: tagT, transparent: true, opacity: 0, depthWrite: false, depthTest: false, toneMapped: false }))); tag.renderOrder = 8; rack.add(tag); let tagV = 0;
  const tell = q => { const g = tagC.getContext('2d'); g.clearRect(0, 0, 384, 96); g.fillStyle = 'rgba(12,14,18,.92)'; g.beginPath(); g.roundRect(3, 3, 378, 90, 45); g.fill(); g.fillStyle = '#fff'; g.font = `800 54px ${SANS}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(mods[q.mod].M.say(q.id, mods[q.mod].k), 192, 51, 340); tagT.needsUpdate = true; tag.position.set(q.g.position.x, q.g.position.y + q.s + .05, .08); tagV = 1.6; };

  /* the screen: the wave itself, held still by starting where it climbs through nought */
  const buf = new Float32Array(2048);
  const drawScope = () => { const { cv, tx, mod } = scope, g = cv.getContext('2d'), w = cv.width, h = cv.height, n = mods[mod].node; g.fillStyle = '#081412'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(90,240,210,.13)'; g.lineWidth = 1; g.beginPath(); for (let i = 1; i < 10; i++) { g.moveTo(i * w / 10, 0); g.lineTo(i * w / 10, h); } for (let i = 1; i < 6; i++) { g.moveTo(0, i * h / 6); g.lineTo(w, i * h / 6); } g.stroke();
    const wired = cables.some(c => c.gain && c.to.mod === mod); let top = 0; if (n) { n.eye.getFloatTimeDomainData(buf); for (const v of buf) top = Math.max(top, Math.abs(v)); } scope.live = top;
    if (!wired) { g.fillStyle = '#7ff5dd'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 32px ${SANS}`; g.fillText('Tire un câble', w / 2, h / 2 - 22, w - 40); g.fillText('d’une prise à l’autre', w / 2, h / 2 + 22, w - 40); tx.needsUpdate = true; return; }
    let s = 0; for (let i = 1; i < 1024; i++) if (buf[i - 1] < 0 && buf[i] >= 0) { s = i; break; } g.strokeStyle = '#6dffe2'; g.lineWidth = 4; g.lineJoin = 'round'; g.shadowColor = '#2fe0c0'; g.shadowBlur = low ? 0 : 10; g.beginPath(); for (let i = 0; i < 512; i++) g.lineTo(i / 511 * w, h / 2 - clamp(buf[s + i * 2], -1.2, 1.2) * h * .36); g.stroke(); g.shadowBlur = 0; tx.needsUpdate = true; };

  let muted = null; const LC = new THREE.Color();
  ticks.push((t, dt, hov) => { const e = Math.min(dt, .05);
    for (const q of knobs) { const v = mods[q.mod].k[q.id]; q.v += (v - q.v) * Math.min(1, e * 22); q.g.rotation.z = -(-135 + 270 * q.v) * P / 180; const s = q.s * (hov === q.hit || (held && held.q === q) ? 1.05 : 1); q.g.scale.setScalar(s); }
    if (held && held.q) tagV = 1.2; else tagV = Math.max(0, tagV - e * 1.5); tag.material.opacity = Math.min(1, tagV);
    for (const q of btns) { const down = held && held.key === q, lit = q.fn ? (down ? 1.4 : q.glow) : q.how === 'hold' ? (down ? .5 : 0) : mods[q.mod].k[q.id] ? .9 : 0; q.d += ((down ? 1 : hov === q.hit ? -.25 : 0) - q.d) * Math.min(1, e * 24); q.m.scale.z = q.r * MM * (1 - q.d * .45); q.m.material.emissiveIntensity += (lit - q.m.material.emissiveIntensity) * Math.min(1, e * 18); if (!q.fn && q.how === 'flip') q.m.material.color.set(mods[q.mod].k[q.id] ? '#ffffff' : '#55585f').lerp(LC.set(q.m.material.emissive), mods[q.mod].k[q.id] ? .6 : .1); }
    for (const id in mods) { const m = mods[id], L = on && m.node && m.node.lights ? m.node.lights() : null; m.leds.forEach((i, n) => ledM.setColorAt(i, LC.copy(leds[i][2]).multiplyScalar(.12 + .95 * (L ? L[n] : 0)))); } ledM.instanceColor.needsUpdate = true;
    const none = !cables.length, pulse = .45 + .35 * Math.sin(t * 4); jacks.forEach((j, i) => { const m = rings[i].material, to = held && held.c ? (held.over === j ? 1 : other(j) ? pulse : j === held.free ? .9 : 0) : hov === j.hit ? .9 : none && /\.(saw|in)$/.test(j.key) ? pulse : 0; m.opacity += (to - m.opacity) * Math.min(1, e * 14); rings[i].visible = m.opacity > .01; });
    for (const c of cables) { pv.copy(c.a).add(c.b).multiplyScalar(.5); if (c.pa.x > 1e8) c.pa.copy(pv); c.v.addScaledVector(tg.copy(c.pa).sub(pv), 9).addScaledVector(c.s, -e * 120).multiplyScalar(Math.exp(-e * 3.2)); c.s.addScaledVector(c.v, e).clampLength(0, .12); c.pa.copy(pv); if (c.live || c.v.lengthSq() > 2e-6 || c.s.lengthSq() > 1e-6) { bend(c); c.live = 0; } const lit = c.gain ? .22 + .55 * Math.min(1, scope.live) : .18; c.m.emissiveIntensity += (lit - c.m.emissiveIntensity) * Math.min(1, e * 8); }
    if (muted !== roomRadio.muted) { muted = roomRadio.muted; if (on) mods[scope.mod].node.set(mods[scope.mod].k); }   /* the key by the door silences the rack */
    if (t - scope.at > (low ? .066 : .033) || t < scope.at) { scope.at = t; drawScope(); } });

  R.exitDoor(0, hd - .04, P, { color: '#1d5a34', label: 'Le pub', go: ctx.leave }); R.build();
  return R.api({ hud: 'Le rack · tire un câble d’une prise à l’autre · tiens un bouton et monte ou descends · la porte derrière toi ramène au pub', start: { x: 0, z: -1.0, yaw: 0 }, extra: { grabConsole, aim, releaseConsole, _rack: { jacks, knobs, cables, mods, rack, btns, demo, clear, get level() { return scope.live; }, get on() { return on; } } } });
}
