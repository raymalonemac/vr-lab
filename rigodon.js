/* ---------------------------------------------------------------------------
   RIGODON: the sugar shack's own music, played here and not from a radio
   (Dec 2026: "a sugar shack you can visit featuring trad québécois rigodon tunes").
   A fiddle on the tune, a piano doing the boom-chick, an accordion under the
   fiddle in some tunes, and the feet: podorythmie, heel and toe on every beat.
   The tunes are new ones in the old style: reels and a gigue, AABB, each part
   eight bars, each tune twice through, then the next.
   rigodon(audio) -> { start(), quiet() }; audio() gives { ac, out }.
   --------------------------------------------------------------------------- */
const N = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
const midi = s => { const m = /^([A-G]#?)(\d)$/.exec(s); return m ? 12 * (+m[2] + 1) + N[m[1]] : null; };
const hz = m => 440 * Math.pow(2, (m - 69) / 12);
const CH = { D: [50, 54, 57], G: [55, 59, 62], A: [57, 61, 64], E: [52, 56, 59], C: [48, 52, 55], Bm: [47, 50, 54] };
/* each tune: name, its chords bar by bar (A then B), the melody bar by bar in eighth notes ('-' holds, 'r' rests) */
const TUNES = [
  { name: 'Le reel de Ti-Paul', acc: false,
    A: ['D5 F#5 A5 F#5 D5 F#5 A5 F#5', 'G5 B5 A5 G5 F#5 E5 D5 E5', 'F#5 A5 D6 A5 F#5 A5 D6 A5', 'B5 A5 G5 F#5 E5 F#5 G5 E5', 'D5 F#5 A5 F#5 D5 F#5 A5 F#5', 'G5 B5 A5 G5 F#5 E5 D5 F#5', 'E5 D5 E5 F#5 G5 F#5 E5 C#5', 'D5 - A4 - D5 - r r'], cA: 'D G D A D G A D',
    B: ['A5 B5 A5 F#5 D5 E5 F#5 D5', 'G5 A5 G5 E5 C#5 D5 E5 C#5', 'A5 B5 A5 F#5 D5 E5 F#5 A5', 'B5 G5 E5 C#5 D5 - - -', 'A5 B5 A5 F#5 D5 E5 F#5 D5', 'G5 A5 G5 E5 C#5 D5 E5 C#5', 'D5 F#5 A5 F#5 G5 E5 C#5 E5', 'D5 - A4 - D5 - r r'], cB: 'D A D D D A A D' },
  { name: 'Le reel du lac', acc: true,
    A: ['G4 B4 D5 B4 G4 B4 D5 G5', 'E5 D5 C5 B4 A4 B4 C5 A4', 'G4 B4 D5 B4 G4 B4 D5 G5', 'F#5 D5 E5 F#5 G5 - G4 -', 'G4 B4 D5 B4 G4 B4 D5 G5', 'E5 D5 C5 B4 A4 B4 C5 E5', 'D5 B4 G4 B4 A4 F#4 D4 F#4', 'G4 - B4 - G4 - r r'], cA: 'G C G D G C D G',
    B: ['B5 G5 A5 F#5 G5 D5 E5 C5', 'D5 B4 C5 A4 B4 G4 A4 F#4', 'G4 A4 B4 C5 D5 E5 F#5 G5', 'A5 F#5 D5 F#5 G5 - - -', 'B5 G5 A5 F#5 G5 D5 E5 C5', 'D5 B4 C5 A4 B4 G4 A4 F#4', 'G4 A4 B4 G4 A4 F#4 D4 F#4', 'G4 - D5 - G4 - r r'], cB: 'G D G G G D D G' },
  { name: 'La gigue de la cabane', acc: false,
    A: ['A4 C#5 E5 C#5 A4 C#5 E5 A5', 'G#5 E5 F#5 D5 E5 C#5 B4 G#4', 'A4 C#5 E5 C#5 D5 F#5 A5 F#5', 'E5 C#5 B4 G#4 A4 - - -', 'A4 C#5 E5 C#5 A4 C#5 E5 A5', 'G#5 E5 F#5 D5 E5 C#5 B4 G#4', 'A4 B4 C#5 D5 E5 F#5 G#5 E5', 'A5 - E5 - A4 - r r'], cA: 'A E D A A E E A',
    B: ['E5 A5 C#6 A5 E5 A5 C#6 A5', 'D5 F#5 B5 F#5 D5 F#5 B5 F#5', 'C#5 E5 A5 E5 B4 E5 G#5 E5', 'A5 E5 C#5 E5 A4 - - -', 'E5 A5 C#6 A5 E5 A5 C#6 A5', 'D5 F#5 B5 F#5 D5 F#5 B5 F#5', 'C#5 E5 A5 E5 B4 G#4 E4 G#4', 'A4 - E5 - A4 - r r'], cB: 'A D A A A D E A' },
];
/* the whole tune as a list of [melody note or null, length in eighths, chord name] events, AABB, twice */
const lay = T => { const out = []; const part = (bars, chords) => { const cs = chords.split(' '); bars.forEach((b, i) => { const t = b.split(' '); let k = 0; while (k < 8) { let n = 1; while (k + n < 8 && t[k + n] === '-') n++; out.push({ m: t[k] === 'r' ? null : midi(t[k]), len: n, ch: cs[i], at8: k, bar: out.barN }); k += n; } out.push({ bar: true }); }); };
  for (let round = 0; round < 2; round++) { part(T.A, T.cA); part(T.A, T.cA); part(T.B, T.cB); part(T.B, T.cB); } return out; };

export function rigodon(audio) {
  let bus = null, timer = 0, ti = 0, ev = [], ei = 0, at = 0, bar0 = 0, barCh = 'D';
  const E8 = .148;   /* one eighth note: a reel at a good dancing pace */
  const noise = ac => { const b = ac.createBuffer(1, ac.sampleRate * .3, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; };
  const START = () => { const c = audio(); if (!c) return; if (bus) { bus.main.gain.setTargetAtTime(.9, c.ac.currentTime, .3); return; } const { ac, out } = c, main = ac.createGain(), room = ac.createDelay(.2), rg = ac.createGain(), lp = ac.createBiquadFilter();
    main.gain.value = 0; main.gain.setTargetAtTime(.9, ac.currentTime, .4); room.delayTime.value = .045; rg.gain.value = .22; lp.type = 'lowpass'; lp.frequency.value = 3200; main.connect(out); main.connect(room); room.connect(lp); lp.connect(rg); rg.connect(out);
    bus = { ac, main, nz: noise(ac) }; at = ac.currentTime + .25; ti = Math.floor(Math.random() * TUNES.length); ev = lay(TUNES[ti]); ei = 0; bar0 = at; clearInterval(timer); timer = setInterval(run, 90); run(); };
  /* the fiddle: two saws a hair apart, a bow that swells into each note, a little vibrato on the long ones */
  const fiddle = (m, t, d, accent) => { const { ac, main } = bus, f = hz(m), o1 = ac.createOscillator(), o2 = ac.createOscillator(), g = ac.createGain(), bp = ac.createBiquadFilter(), hp = ac.createBiquadFilter(); o1.type = o2.type = 'sawtooth'; o1.frequency.value = f; o2.frequency.value = f * 1.004;
    if (d > E8 * 1.5) { const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = 5.6; lg.gain.value = f * .006; l.connect(lg); lg.connect(o1.frequency); lg.connect(o2.frequency); l.start(t + .08); l.stop(t + d + .05); }
    bp.type = 'lowpass'; bp.frequency.value = 2600; bp.Q.value = 2.2; hp.type = 'highpass'; hp.frequency.value = 220; const v = (accent ? .085 : .062); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .018); g.gain.setTargetAtTime(v * .72, t + .03, .05); g.gain.setTargetAtTime(0, t + d * .92, .025);
    o1.connect(bp); o2.connect(bp); bp.connect(hp); hp.connect(g); g.connect(main); o1.start(t); o2.start(t); o1.stop(t + d + .15); o2.stop(t + d + .15); };
  const reed = (m, t, d) => { const { ac, main } = bus, o = ac.createOscillator(), o2 = ac.createOscillator(), g = ac.createGain(), lp = ac.createBiquadFilter(); o.type = o2.type = 'square'; o.frequency.value = hz(m - 12); o2.frequency.value = hz(m - 12) * 1.007; lp.type = 'lowpass'; lp.frequency.value = 1500; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.022, t + .03); g.gain.setTargetAtTime(0, t + d * .9, .03); o.connect(lp); o2.connect(lp); lp.connect(g); g.connect(main); o.start(t); o2.start(t); o.stop(t + d + .2); o2.stop(t + d + .2); };
  /* the piano: the bass note on one and three, the chord on two and four */
  const piano = (ms, t, v) => { const { ac, main } = bus; for (const m of ms) { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = hz(m); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .006); g.gain.setTargetAtTime(0, t + .01, .12); o.connect(g); g.connect(main); o.start(t); o.stop(t + .6); } };
  /* the feet on the board: the heel a deep knock, the toe a dry tap */
  const foot = (t, heel) => { const { ac, main, nz } = bus; if (heel) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(48, t + .09); g.gain.setValueAtTime(.32, t); g.gain.exponentialRampToValueAtTime(.001, t + .16); o.connect(g); g.connect(main); o.start(t); o.stop(t + .2); }
    const s = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter(); s.buffer = nz; f.type = 'bandpass'; f.frequency.value = heel ? 900 : 2400; f.Q.value = 1.4; g.gain.setValueAtTime(heel ? .07 : .09, t); g.gain.exponentialRampToValueAtTime(.001, t + .05); s.connect(f); f.connect(g); g.connect(main); s.start(t, Math.random() * .2, .06); };
  const run = () => { if (!bus || bus.leaving) return; const { ac } = bus; if (at < ac.currentTime - .5) { at = ac.currentTime + .1; bar0 = at; }
    while (at < ac.currentTime + .45) { if (ei >= ev.length) { ti = (ti + 1) % TUNES.length; ev = lay(TUNES[ti]); ei = 0; at += E8 * 4; bar0 = at; continue; }   /* a breath between tunes */
      const e = ev[ei++]; if (e.bar) { bar0 = at; continue; }
      if (e.at8 === 0 || e.ch !== barCh) { barCh = e.ch; const c = CH[e.ch] || CH.D;   /* a new bar: lay out its accompaniment and feet */
        if (e.at8 === 0) for (let q = 0; q < 4; q++) { const t = at + q * 2 * E8; if (q % 2 === 0) piano([c[0] - 12], t, .09); else piano(c, t, .05); foot(t, q % 2 === 0); foot(t + E8, false); } }
      const d = e.len * E8; if (e.m != null) { fiddle(e.m, at, d, e.at8 % 4 === 0); if (TUNES[ti].acc) reed(e.m, at, d); } at += d; } };
  const quiet = () => { if (!bus || bus.leaving) return; const b = bus; b.leaving = true; clearInterval(timer); timer = 0; b.main.gain.setTargetAtTime(0, b.ac.currentTime, .25); setTimeout(() => { try { b.main.disconnect(); } catch (_) {} }, 1500); bus = null; };
  return { start: START, quiet, get tune() { return TUNES[ti].name; } };
}
