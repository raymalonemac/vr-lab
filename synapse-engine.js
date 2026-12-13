/* ---------------------------------------------------------------------------
   SYNAPSE — the engine, lifted from raymalonemac/chords

   Harmony, the colour language and Synth are taken VERBATIM from the web
   app (index.html, lines 367-713). They were already headless: Harmony is
   pure, and Synth only ever talks to Web Audio and MIDI. Nothing in here
   knows about a screen, which is why the VR version can drive the same
   sound rather than imitate it.

   Two changes only, both marked VR:
     - the module exports what the room needs
     - Synth.init no longer reads the web app's `arp` object for its
       starting tempo; the room passes one in
   --------------------------------------------------------------------------- */

/* ===================== HARMONY (pure; never shown as text) ===================== */
const Harmony = (() => {
  const SCALES = { major:[0,2,4,5,7,9,11], minor:[0,2,3,5,7,8,10] };
  const QUAL = { '4,7':'maj', '3,7':'min', '3,6':'dim', '4,8':'aug' };
  // twelve bends around each neuron, clockwise from 12 o'clock (keys 1–9, 0, -, =)
  const MODS = ['7','maj7','9','add9','69','6','sus2','sus4','7sus4','flip','flip7','dimaug'];

  function chord(key, mode, deg){
    const sc = SCALES[mode];
    const off = [0,2,4].map(k => { const i = deg + k; return sc[i % 7] + 12 * Math.floor(i / 7); });
    const intervals = off.map(o => o - off[0]);
    return { deg, rootPc: (key + sc[deg]) % 12, intervals, quality: QUAL[intervals.slice(1).join(',')] };
  }
  function blend(c, m){
    if (m == null) return c;
    let [, third, fifth] = c.intervals; const add = [];
    const flip = () => { if (fifth === 7) third = 7 - third; else { third = fifth === 6 ? 4 : 3; fifth = 7; } };
    switch (MODS[m]){
      case '7':     add.push(10); break;
      case 'maj7':  add.push(11); break;
      case '9':     add.push(10, 14); break;
      case 'add9':  add.push(14); break;
      case '69':    add.push(9, 14); break;
      case '6':     add.push(9); break;
      case 'sus2':  third = 2; fifth = 7; break;
      case 'sus4':  third = 5; fifth = 7; break;
      case '7sus4': third = 5; fifth = 7; add.push(10); break;
      case 'flip':  flip(); break;
      case 'flip7': flip(); add.push(10); break;
      case 'dimaug': if (third === 4 && fifth === 7) fifth = 8; else { third = 3; fifth = 6; } break;
    }
    return { ...c, intervals: [0, third, fifth, ...add].sort((a, b) => a - b) };
  }
  // the pitch class a blend brings in (for colouring its bead)
  function blendPc(c, m){
    const b = blend(c, m), extra = b.intervals.find(i => !c.intervals.includes(i));
    return (c.rootPc + (extra ?? b.intervals[1])) % 12;
  }
  function voice(c, oct, inv){
    const root = 48 + c.rootPc + 12 * oct;
    const notes = c.intervals.map(i => root + i);
    for (let k = 0; k < inv; k++){ notes.sort((a, b) => a - b); notes[0] += 12; }
    notes.sort((a, b) => a - b);
    return { bass: 36 + c.rootPc + 12 * oct, notes };
  }
  return { MODS, chord, blend, blendPc, voice };
})();

/* colour language: fifth-related pitches sit next to each other on the hue wheel */
const hueOf = pc => (((pc * 7) % 12) * 30 + 165) % 360;
function hsl(h, s, l){
  s /= 100; l /= 100;
  const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
  const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [f(0), f(8), f(4)].map(x => Math.round(x * 255));
}
const LOOK = { maj:[90,70], min:[72,60], dim:[40,58], aug:[96,78] };
const rgbOfPc = (pc, q = 'maj') => hsl(hueOf(pc), LOOK[q][0], LOOK[q][1]);

/* ===================== SYNTH ===================== */
/* ===================== MIDI OUT ===================== */
const Midi = { access: null, out: null, outId: null, ch: 0, drums: true, inside: true, clock: false, supported: !!navigator.requestMIDIAccess };
let audioNow = () => 0;
const mts = t => performance.now() + Math.max(0, t - audioNow()) * 1000;
function mSend(bytes, t){ if (!Midi.out) return; try { Midi.out.send(bytes, t != null ? mts(t) : undefined); } catch (_) {} }
function midiHit(note, vel, t){
  if (!Midi.drums) return;
  mSend([0x99, note, Math.round(30 + vel * 97)], t); mSend([0x89, note, 0], t + .08);
}
function midiPanic(){ if (!Midi.out) return; mSend([0xB0 | Midi.ch, 123, 0]); mSend([0xB0 | Midi.ch, 120, 0]); mSend([0xB9, 123, 0]); }

const Synth = (() => {
  let ctx, bus, dry, kit, shaper, drumComp, master, duck, noise, lpf, lpfNode, tap, limiterOut, current = 0;
  const filt = { x: 1, y: .12 };
  // mixer levels 0..1 (what the light pillars show)
  const mix = { synth: .8, drums: .8, reverb: .5, delay: .25, fb: .4, div: .75 };
  let send, dlSend, dl, dlFb, bpmNow = 108;
  function applyMix(){
    if (!ctx) return;
    const t = ctx.currentTime, set = (p, v) => p.setTargetAtTime(v, t, .04);
    set(bus.gain, mix.synth * 1.05); set(dry.gain, mix.drums * .62); set(send.gain, mix.reverb * .84);
    set(dlSend.gain, mix.delay * .8); set(dlFb.gain, mix.fb * .85);
    set(dl.delayTime, Math.min(1.9, 60 / bpmNow * mix.div));
  }
  function setMix(k, v){ mix[k] = k === 'div' ? v : Math.max(0, Math.min(1, v)); applyMix(); }
  function syncTempo(bpm){ bpmNow = bpm; applyMix(); }
  const cutoffHz = x => 70 * Math.pow(18000 / 70, x);          // exponential sweep, 70 Hz .. 18 kHz
  const resQ = y => .7 + y * y * 19;                            // .7 .. ~20
  // the filter is created after the buses, so they connect through a junction node made first
  const lpfIn = () => { if (!lpfNode){ lpfNode = ctx.createGain(); } return lpfNode; };
  function setFilter(x, y){
    filt.x = Math.max(0, Math.min(1, x)); filt.y = Math.max(0, Math.min(1, y));
    if (!lpf) return;
    const t = ctx.currentTime;
    lpf.frequency.setTargetAtTime(cutoffHz(filt.x), t, .03);
    lpf.Q.setTargetAtTime(resQ(filt.y), t, .03);
  }
  const COUNT = 18;

  function impulse(sec, decay){
    const len = Math.floor(ctx.sampleRate * sec), b = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++){ const d = b.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay); }
    return b;
  }
  async function init(startBpm = 108){            /* VR: tempo passed in */
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {} // iOS: play with silent switch on
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 4;
    bus = ctx.createGain(); bus.gain.value = .5;
    send = ctx.createGain(); send.gain.value = .42;
    const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 220;
    const verb = ctx.createConvolver(); verb.buffer = impulse(3.4, 2.8);
    bus.connect(lpfIn()); bus.connect(send); send.connect(hp); hp.connect(verb); verb.connect(lpfIn());
    // drums: their own bus and their own gentle compressor, so they neither pump the chords nor get squashed by them
    dry = ctx.createGain(); dry.gain.value = .8;
    drumComp = ctx.createDynamicsCompressor(); drumComp.threshold.value = -6; drumComp.ratio.value = 3; drumComp.attack.value = .004; drumComp.release.value = .12;
    master = ctx.createGain(); master.gain.value = .9;
    dry.connect(drumComp); drumComp.connect(master);
    kit = ctx.createGain(); kit.connect(dry);                                   // snare + hats (the kick stays dry)
    const hatSend = ctx.createGain(); hatSend.gain.value = .12; kit.connect(hatSend); hatSend.connect(hp);
    shaper = ctx.createWaveShaper(); const curve = new Float32Array(1024);       // soft saturation for the kick's punch
    for (let i = 0; i < 1024; i++){ const x = i / 511.5 - 1; curve[i] = Math.tanh(x * 1.8) / Math.tanh(1.8); }
    shaper.curve = curve; shaper.connect(dry);
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const nd = noise.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    lpf = ctx.createBiquadFilter(); lpf.type = 'lowpass';
    lpf.frequency.value = cutoffHz(filt.x); lpf.Q.value = resQ(filt.y);
    const trim = ctx.createGain(); trim.gain.value = 1;
    lpfIn().connect(lpf); lpf.connect(trim); trim.connect(comp);
    // echo: tempo-synced feedback delay, darkened a little on every repeat
    dlSend = ctx.createGain(); dl = ctx.createDelay(2); dlFb = ctx.createGain();
    const dlTone = ctx.createBiquadFilter(); dlTone.type = 'lowpass'; dlTone.frequency.value = 3800;
    bus.connect(dlSend); dlSend.connect(dl); dl.connect(dlTone); dlTone.connect(dlFb); dlFb.connect(dl);
    dlTone.connect(lpfIn()); dlTone.connect(send);
    applyMix();
    // synth bus gets its own low cut so chords and bass don't pile up under the kick
    const synthLow = ctx.createBiquadFilter(); synthLow.type = 'highpass'; synthLow.frequency.value = 70; synthLow.Q.value = .6;
    duck = ctx.createGain(); duck.gain.value = 1;                                     // kick gently ducks the synths
    comp.connect(synthLow); synthLow.connect(duck); duck.connect(master);
    const rumble = ctx.createBiquadFilter(); rumble.type = 'highpass'; rumble.frequency.value = 30; rumble.Q.value = .7;
    const air = ctx.createBiquadFilter(); air.type = 'highshelf'; air.frequency.value = 3500; air.gain.value = 2.5;
    const limiter = ctx.createDynamicsCompressor(); limiter.threshold.value = -4; limiter.knee.value = 0; limiter.ratio.value = 20; limiter.attack.value = .001; limiter.release.value = .08;
    master.connect(rumble); rumble.connect(air); air.connect(limiter); limiter.connect(ctx.destination);
    limiterOut = limiter;          // the recorder taps this, if anyone ever asks
    audioNow = () => ctx.currentTime; bpmNow = startBpm;   /* VR: was arp.bpm */
    const r = ctx.resume(); if (r && r.catch) r.catch(() => {});   // never block on resume (Safari can stall it during a full-screen change)
  }
  const osc = (type, f, det, dest, t) => { const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; o.detune.value = det; o.connect(dest); o.start(t); return o; };
  const bandpass = (f, q) => { const b = ctx.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; return b; };
  const vib = (o, t, rate = 5, cents = 8, delay = .3) => { const l = ctx.createOscillator(), g = ctx.createGain(); l.frequency.value = rate; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(cents, t + delay + .4); l.connect(g); g.connect(o.detune); l.start(t); return l; };
  const noiseSrc = (t, dest) => { const n = ctx.createBufferSource(); n.buffer = noise; n.loop = true; n.connect(dest); n.start(t); return n; };
  const env = (amp, t, vel, att, sus, tc = .5) => { amp.gain.linearRampToValueAtTime(vel, t + att); amp.gain.setTargetAtTime(vel * sus, t + att, tc); };
  const lowpass = (q = .6) => { const l = ctx.createBiquadFilter(); l.type = 'lowpass'; l.Q.value = q; return l; };

  const VOICES = [
    (f, vel, t, amp) => { // soft pad
      const lp = lowpass(.8); lp.frequency.setValueAtTime(Math.min(14000, 2200 + f * 6), t); lp.frequency.setTargetAtTime(Math.min(9000, 1400 + f * 4), t, .9);
      const mix = ctx.createGain(); mix.gain.value = .13; mix.connect(lp); lp.connect(amp);
      amp.gain.linearRampToValueAtTime(vel, t + .1); amp.gain.setTargetAtTime(vel * .75, t + .1, .5);
      return { oscs: [osc('sawtooth', f, -7, mix, t), osc('triangle', f, 7, mix, t), osc('sine', f, 0, mix, t)], rel: .5 };
    },
    (f, vel, t, amp) => { // glass bell (FM)
      const car = ctx.createOscillator(); car.frequency.value = f;
      const mod = ctx.createOscillator(); mod.frequency.value = f * 2;
      const idx = ctx.createGain(); idx.gain.setValueAtTime(f * 2.4, t); idx.gain.setTargetAtTime(f * .35, t, .35);
      mod.connect(idx); idx.connect(car.frequency);
      const mix = ctx.createGain(); mix.gain.value = .16; car.connect(mix); mix.connect(amp);
      car.start(t); mod.start(t);
      amp.gain.linearRampToValueAtTime(vel, t + .006); amp.gain.setTargetAtTime(vel * .3, t + .006, .7);
      return { oscs: [car, mod], rel: .7 };
    },
    (f, vel, t, amp) => { // pluck
      const lp = lowpass(2); lp.frequency.setValueAtTime(Math.min(12000, 500 + f * 7), t); lp.frequency.setTargetAtTime(240 + f, t, .12);
      const mix = ctx.createGain(); mix.gain.value = .12; mix.connect(lp); lp.connect(amp);
      amp.gain.linearRampToValueAtTime(vel, t + .004); amp.gain.setTargetAtTime(vel * .12, t + .004, .28);
      return { oscs: [osc('sawtooth', f, 0, mix, t), osc('square', f, 5, mix, t)], rel: .28 };
    },
    (f, vel, t, amp) => { // bright saw stack
      const lp = lowpass(.9); lp.frequency.setValueAtTime(3400, t);
      const mix = ctx.createGain(); mix.gain.value = .075; mix.connect(lp); lp.connect(amp);
      amp.gain.linearRampToValueAtTime(vel, t + .02); amp.gain.setTargetAtTime(vel * .8, t + .02, .4);
      return { oscs: [-13, -4, 4, 13].map(d => osc('sawtooth', f, d, mix, t)), rel: .35 };
    },
    (f, vel, t, amp) => { // choir: two saws through 'ah' formants
      const mix = ctx.createGain(); mix.gain.value = .5; mix.connect(amp);
      const src = ctx.createGain(); src.gain.value = .12;
      const os = [osc('sawtooth', f, -6, src, t), osc('sawtooth', f, 6, src, t)];
      [[730, 8, .9], [1090, 9, .55], [2440, 10, .28]].forEach(([fr, q, gn]) => { const b = bandpass(fr, q), g2 = ctx.createGain(); g2.gain.value = gn; src.connect(b); b.connect(g2); g2.connect(mix); });
      const v1 = vib(os[0], t, 5.2, 9), v2 = vib(os[1], t, 4.7, 9);
      env(amp, t, vel, .35, .8, .6); return { oscs: [...os, v1, v2], rel: .6 };
    },
    (f, vel, t, amp) => { // organ: drawbars with a little rotary wobble
      const mix = ctx.createGain(); mix.gain.value = .1; mix.connect(amp);
      const os = [[1, .5], [2, .35], [3, .2], [4, .15], [8, .07]].map(([h, gn]) => { const g2 = ctx.createGain(); g2.gain.value = gn; g2.connect(mix); return osc('sine', f * h, 0, g2, t); });
      const trem = ctx.createOscillator(), tg = ctx.createGain(); trem.frequency.value = 6.2; tg.gain.value = .02; trem.connect(tg); tg.connect(mix.gain); trem.start(t);
      env(amp, t, vel, .008, 1, .08); return { oscs: [...os, trem], rel: .08 };
    },
    (f, vel, t, amp) => { // strings: slow ensemble
      const lp = lowpass(.5); lp.frequency.value = 2300; lp.connect(amp);
      const mix = ctx.createGain(); mix.gain.value = .065; mix.connect(lp);
      const os = [-11, 0, 11].map(d => osc('sawtooth', f, d, mix, t));
      const vs = os.map((o, i) => vib(o, t, 4.6 + i * .4, 7, .5));
      env(amp, t, vel, .45, .85, .7); return { oscs: [...os, ...vs], rel: .7 };
    },
    (f, vel, t, amp) => { // electric piano: FM tine
      const car = ctx.createOscillator(); car.frequency.value = f;
      const mod = ctx.createOscillator(); mod.frequency.value = f;
      const idx = ctx.createGain(); idx.gain.setValueAtTime(f * 1.3, t); idx.gain.setTargetAtTime(f * .12, t, .35);
      mod.connect(idx); idx.connect(car.frequency);
      const tine = ctx.createOscillator(); tine.frequency.value = f * 14; const tg = ctx.createGain(); tg.gain.setValueAtTime(.05, t); tg.gain.setTargetAtTime(0, t, .04);
      const mix = ctx.createGain(); mix.gain.value = .18; car.connect(mix); tine.connect(tg); tg.connect(mix); mix.connect(amp);
      car.start(t); mod.start(t); tine.start(t);
      amp.gain.linearRampToValueAtTime(vel, t + .003); amp.gain.setTargetAtTime(vel * .3, t + .003, 1.1);
      return { oscs: [car, mod, tine], rel: .4 };
    },
    (f, vel, t, amp) => { // marimba
      const mix = ctx.createGain(); mix.gain.value = .22; mix.connect(amp);
      const hi = ctx.createGain(); hi.gain.setValueAtTime(.35, t); hi.gain.setTargetAtTime(0, t, .04); hi.connect(mix);
      const os = [osc('sine', f, 0, mix, t), osc('sine', f * 4, 0, hi, t)];
      amp.gain.linearRampToValueAtTime(vel, t + .002); amp.gain.setTargetAtTime(.0001, t + .002, .32);
      return { oscs: os, rel: .2 };
    },
    (f, vel, t, amp) => { // brass: filter swell
      const lp = lowpass(2.2); lp.frequency.setValueAtTime(300, t); lp.frequency.linearRampToValueAtTime(f * 4 + 800, t + .12); lp.frequency.setTargetAtTime(f * 2 + 500, t + .12, .3); lp.connect(amp);
      const mix = ctx.createGain(); mix.gain.value = .1; mix.connect(lp);
      const os = [osc('sawtooth', f, -4, mix, t), osc('sawtooth', f, 4, mix, t)];
      env(amp, t, vel, .06, .8, .2); return { oscs: os, rel: .2 };
    },
    (f, vel, t, amp) => { // polysynth: resonant sweep
      const lp = lowpass(4); lp.frequency.setValueAtTime(4200, t); lp.frequency.setTargetAtTime(f * 1.5 + 400, t, .25); lp.connect(amp);
      const mix = ctx.createGain(); mix.gain.value = .09; mix.connect(lp);
      const os = [osc('sawtooth', f, 0, mix, t), osc('square', f / 2, 3, mix, t)];
      env(amp, t, vel, .01, .7, .3); return { oscs: os, rel: .3 };
    },
    (f, vel, t, amp) => { // flute: breathy sine
      const mix = ctx.createGain(); mix.gain.value = .2; mix.connect(amp);
      const o = osc('sine', f, 0, mix, t), h = ctx.createGain(); h.gain.value = .12; h.connect(mix); const o2 = osc('triangle', f * 2, 0, h, t);
      const b = bandpass(f, 9), bg = ctx.createGain(); bg.gain.value = .9; b.connect(bg); bg.connect(mix); const n = noiseSrc(t, b);
      const v = vib(o, t, 5, 10, .25);
      env(amp, t, vel, .08, .8, .2); return { oscs: [o, o2, n, v], rel: .2 };
    },
    (f, vel, t, amp) => { // harp
      const lp = lowpass(.7); lp.frequency.value = Math.min(12000, f * 6); lp.connect(amp);
      const mix = ctx.createGain(); mix.gain.value = .22; mix.connect(lp);
      const h = ctx.createGain(); h.gain.value = .2; h.connect(mix);
      const os = [osc('triangle', f, 0, mix, t), osc('sine', f * 2, 2, h, t)];
      amp.gain.linearRampToValueAtTime(vel, t + .002); amp.gain.setTargetAtTime(.0001, t + .002, .7);
      return { oscs: os, rel: .5 };
    },
    (f, vel, t, amp) => { // music box
      const mix = ctx.createGain(); mix.gain.value = .13; mix.connect(amp);
      const os = [[2, 1], [4.02, .25], [5.4, .08]].map(([r, gn]) => { const g2 = ctx.createGain(); g2.gain.value = gn; g2.connect(mix); return osc('sine', f * r, 0, g2, t); });
      amp.gain.linearRampToValueAtTime(vel, t + .002); amp.gain.setTargetAtTime(.0001, t + .002, .9);
      return { oscs: os, rel: 1 };
    },
    (f, vel, t, amp) => { // chip: two squares, a touch apart
      const mix = ctx.createGain(); mix.gain.value = .055; mix.connect(amp);
      const os = [osc('square', f, 0, mix, t), osc('square', f, 9, mix, t)];
      env(amp, t, vel, .002, .55, .05); return { oscs: os, rel: .05 };
    },
    (f, vel, t, amp) => { // drone: dark, slowly breathing filter
      const lp = lowpass(3); lp.frequency.value = 520; lp.connect(amp);
      const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = .18; lg.gain.value = 320; l.connect(lg); lg.connect(lp.frequency); l.start(t);
      const mix = ctx.createGain(); mix.gain.value = .1; mix.connect(lp);
      const os = [osc('sawtooth', f, 0, mix, t), osc('sawtooth', f, 8, mix, t), osc('sine', f / 2, 0, mix, t)];
      env(amp, t, vel, .8, .9, 1.2); return { oscs: [...os, l], rel: 1.2 };
    },
    (f, vel, t, amp) => { // shimmer: soft harmonics with tremolo
      const mix = ctx.createGain(); mix.gain.value = .13; mix.connect(amp);
      const os = [[1, 1], [2, .4], [3, .15]].map(([r, gn]) => { const g2 = ctx.createGain(); g2.gain.value = gn; g2.connect(mix); return osc('sine', f * r, r * 3, g2, t); });
      const tr = ctx.createOscillator(), tg = ctx.createGain(); tr.frequency.value = 4.2; tg.gain.value = .05; tr.connect(tg); tg.connect(mix.gain); tr.start(t);
      env(amp, t, vel, .5, .8, 1.2); return { oscs: [...os, tr], rel: 1.2 };
    },
    (f, vel, t, amp) => { // air: tuned wind
      const mix = ctx.createGain(); mix.gain.value = 1; mix.connect(amp);
      const b = bandpass(f, 28), bg = ctx.createGain(); bg.gain.value = 2.6; b.connect(bg); bg.connect(mix);
      const n = noiseSrc(t, b), sg = ctx.createGain(); sg.gain.value = .05; sg.connect(mix); const o = osc('sine', f, 0, sg, t);
      env(amp, t, vel, .4, .8, .8); return { oscs: [n, o], rel: .8 };
    },
  ];

  function note(midi, vel, when){
    const t = Math.max(ctx.currentTime, when || 0), f = 440 * 2 ** ((midi - 69) / 12);
    const ch = Midi.ch;
    mSend([0x90 | ch, midi, Math.max(1, Math.min(127, Math.round(vel * 150)))], t);
    const inside = Midi.inside || !Midi.out;
    let amp = null, v = null;
    if (inside){ amp = ctx.createGain(); amp.gain.setValueAtTime(0, t); amp.connect(bus); v = VOICES[current](f, vel, t, amp); }
    return { stop(at, quick){
      const n = Math.max(ctx.currentTime, at || 0);
      mSend([0x80 | ch, midi, 0], n);
      if (!v) return;
      if (n > ctx.currentTime + .005){ amp.gain.cancelScheduledValues(n); }
      else if (amp.gain.cancelAndHoldAtTime) amp.gain.cancelAndHoldAtTime(n);
      else { amp.gain.cancelScheduledValues(n); amp.gain.setValueAtTime(amp.gain.value, n); }
      const rel = quick ? Math.min(v.rel, quick) : v.rel;
      amp.gain.setTargetAtTime(0, n, rel);
      /* The release is exponential, so the oscillators have to be told
         when to stop. Seven time constants is -61dB, which nobody has
         ever heard: at a 1/32 arp it left about 170 oscillators running
         for three notes' worth of sound, and that is what makes a
         standalone headset stutter. Four and a half is -39dB, still
         below anything you can hear under a limiter. */
      v.oscs.forEach(o => o.stop(n + rel * 4.5));
    }};
  }
  /* An arp blip's tail is capped at three times its own length. The app's
     voices release over about half a second, which at 1/4 is a bloom and
     at 1/32 is forty notes smeared into a pad — and forty notes is a
     hundred and twenty oscillators. Three times the step leaves a slow arp
     exactly as the app has it (1/4 at 80bpm caps at 1.1s, past any voice's
     release) and only tightens 1/16 and faster, where the smear was never
     audible as anything but mud. */
  const blip = (midi, vel, when, dur) => note(midi, vel, when).stop(when + dur, dur * 3);
  const drumLv = { kick: .8, snare: .8, hat: .8 };
  const lv = k => drumLv[k] * 1.25;
  function kick(t, acc = 1){
    acc *= lv('kick'); if (acc <= .001) return;
    midiHit(36, Math.min(1, acc), t);
    if (!Midi.inside && Midi.out) return;
    // body: a sine that drops fast from a punchy start to a deep tail
    const o = ctx.createOscillator(), a = ctx.createGain();
    o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(56, t + .06); o.frequency.exponentialRampToValueAtTime(47, t + .32);
    a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(acc * .55, t + .002);
    a.gain.setValueAtTime(acc * .55, t + .03); a.gain.setTargetAtTime(0, t + .03, .085);
    duck.gain.setTargetAtTime(.72, t, .004); duck.gain.setTargetAtTime(1, t + .05, .07);
    o.connect(a); a.connect(shaper); o.start(t); o.stop(t + .7);
    // attack: a tiny tonal tick, low and short, instead of hiss
    const c = ctx.createOscillator(), ca = ctx.createGain();
    c.type = 'triangle'; c.frequency.setValueAtTime(1800, t); c.frequency.exponentialRampToValueAtTime(600, t + .006);
    ca.gain.setValueAtTime(.09 * acc, t); ca.gain.exponentialRampToValueAtTime(.0005, t + .008);
    c.connect(ca); ca.connect(dry); c.start(t); c.stop(t + .012);
  }
  function snare(t, v = 1){
    v *= lv('snare'); if (v <= .001) return;
    midiHit(38, Math.min(1, v), t);
    if (!Midi.inside && Midi.out) return;
    const n = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), a = ctx.createGain();
    n.buffer = noise; bp.type = 'bandpass'; bp.frequency.value = 1900; bp.Q.value = .7;
    a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(.55 * v, t + .002); a.gain.exponentialRampToValueAtTime(.001, t + .19);
    n.connect(bp); bp.connect(a); a.connect(kit); n.start(t); n.stop(t + .22);
    const o = ctx.createOscillator(), oa = ctx.createGain();           // body
    o.frequency.setValueAtTime(220, t); o.frequency.exponentialRampToValueAtTime(150, t + .08);
    oa.gain.setValueAtTime(.45 * v, t); oa.gain.exponentialRampToValueAtTime(.001, t + .11);
    o.connect(oa); oa.connect(kit); o.start(t); o.stop(t + .13);
  }
  function hat(t){
    const hv = lv('hat'); if (hv <= .001) return;
    midiHit(42, Math.min(1, .95 * hv), t);
    if (!Midi.inside && Midi.out) return;
    const n = ctx.createBufferSource(), hp = ctx.createBiquadFilter(), bp = ctx.createBiquadFilter(), a = ctx.createGain();
    n.buffer = noise; hp.type = 'highpass'; hp.frequency.value = 7000; bp.type = 'bandpass'; bp.frequency.value = 10000; bp.Q.value = .8;
    a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(.64 * hv, t + .002); a.gain.exponentialRampToValueAtTime(.001, t + .07);
    const hs = ctx.createBiquadFilter(); hs.type = 'lowpass'; hs.frequency.value = 13000;
    n.connect(hp); hp.connect(bp); bp.connect(hs); hs.connect(a); a.connect(kit); n.start(t); n.stop(t + .09);
  }
  return { init, note, blip, kick, snare, hat, drumLv, stream: () => {
      /* built on demand: a MediaStreamDestination resamples every block
         whether or not anything is listening, and in here nothing is */
      if (!tap && limiterOut) { tap = ctx.createMediaStreamDestination(); limiterOut.connect(tap); }
      return tap && tap.stream;
    }, decode: ab => ctx.decodeAudioData(ab), setFilter, filt, mix, setMix, syncTempo, COUNT,
    get now(){ return ctx ? ctx.currentTime : 0; },
    get ready(){ return !!ctx; },
    get voice(){ return current; }, set voice(i){ current = i; } };
})();

/* VR: what the room drives. */
export { Harmony, Synth, Midi, hueOf, hsl, rgbOfPc, LOOK, midiPanic };
