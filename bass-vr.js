/* BASSLINER303 as a place.

   The line is a road. It lies out ahead of you in the dark and travels
   toward you as it plays: the step at the near line is the one sounding
   now, distance is time until it sounds, height is pitch. Stopped, you
   push the road past you with your hand — which is the only pointer
   gesture the 2D roll has, because this instrument has no step editing
   at all. You do not place notes here. You pull on qualities and watch
   the line change shape, and that is the app, not a simplification of
   it: GENERATE rolls the dice once and every fader re-reads those same
   dice.

   The console is the app's own acid skin painted on two canvases, the
   way SYNAPSE's console is the app's own organelles painted on two
   canvases. Same method, each app's own look. */

import { tr } from './lang.js';
import * as Bass from './bass-engine.js';
import * as UI from './bass-ui.js';
import { icon, ICON_OF, setHalo as setGlyphHalo } from './bass-glyphs.js';
import { makeSky } from './bass-sky.js';
import { makeRave } from './bass-lights.js';
import { movable } from './panel-move.js';
import * as Slots from './bass-slots.js';
import { makeLasers } from './bass-lasers.js';
import * as Midi from './bass-midi.js';
import * as Shelf from './bass-shelf.js';
import { makeTransport } from './bass-transport.js';
import { bassWorld } from './bass-world.js';
import { makeShow, CH, CH_NAME, MODES as SHOW_MODES, COLOURS as SHOW_COLS } from './bass-show.js';
import { make303, PX as MPX, PY as MPY, KNOBS as MKNOBS } from './bass-303.js';
import {
  BAR, MAX_BARS, SCALES, NSC, ROOTS, DEFAULTS, makeSeed, resolve,
  learnedStyle, styleScale, describe, GROOVES
} from './bass-pattern.js';

/* ---- the faders, the app's own ranges ------------------------------ */
const pct = v => Math.round(v * 100) + '%';
export const FADERS = {
  notes:     { label: 'NOTES',     min: 0,  max: 1,    def: .75, fmt: pct },
  accents:   { label: 'ACCENTS',   min: 0,  max: 1,    def: .45, fmt: pct },
  slides:    { label: 'GLISSÉS',    min: 0,  max: 1,    def: .31, fmt: pct },
  octave:    { label: 'OCTAVE',    min: 0,  max: 1,    def: .05, fmt: pct },
  bars:      { label: 'MESURES',      vals: [1, 4, 8, 16], def: 4, fmt: v => String(Math.round(v)) },
  variation: { label: 'VARIATION', min: .01, max: .4,  def: .05, fmt: pct },
  cutoff:    { label: 'CUTOFF',    min: 40, max: 8000, def: 1396, exp: true, fmt: v => Math.round(v) + 'Hz' },
  reso:      { label: 'RESO',      min: 0,  max: 1,    def: .92, fmt: pct },
  envmod:    { label: 'ENV MOD',   min: 0,  max: 1,    def: .64, fmt: pct },
  decay:     { label: 'DÉCLIN',     min: .05, max: 1.5, def: 1.32, fmt: v => v.toFixed(2) + 's' },
  volume:    { label: 'BASSE',      min: 0,  max: 1,    def: 1,   fmt: pct },
  kickvol:   { label: 'KICK',      min: 0,  max: 1,    def: .71, fmt: pct },
  hatvol:    { label: 'HATS',      min: 0,  max: 1,    def: 1,   fmt: pct },
  delsend:   { label: 'DÉLAI',     min: 0,  max: 1,    def: .25, fmt: pct },
  revsend:   { label: 'RÉVERB',    min: 0,  max: 1,    def: .25, fmt: pct },
  deltime:   { label: 'TEMPS DÉL.',  min: 0,  max: 5, step: 1, def: 2, fmt: v => Bass.DLY[Math.round(v)][0] },
  revamt:    { label: 'DOSE RÉV.',   min: 0,  max: 1,    def: .5,  fmt: pct },
  distlevel: { label: 'DIST',      min: 0,  max: 1,    def: .25, fmt: pct },
  distdrive: { label: 'D.SEND',    min: 0,  max: 1,    def: .5,  fmt: pct },
  distcolor: { label: 'COULEUR',     min: 0,  max: 1,    def: .5,  fmt: v => v < .34 ? 'dark' : v < .67 ? 'warm' : 'bright' },
  tempo:     { label: 'BPM',       min: 60, max: 200,  def: 130, step: 1, fmt: v => String(Math.round(v)) },
  /* the DRUMS page */
  kpitch:    { label: 'NOTE DÉBUT', min: 60,  max: 600,  def: 180, exp: true, fmt: v => Math.round(v) + 'Hz' },
  kend:      { label: 'NOTE FIN',   min: 25,  max: 150,  def: 48,  exp: true, fmt: v => Math.round(v) + 'Hz' },
  ksweep:    { label: 'BALAYAGE',       min: .005, max: .4,  def: .07, exp: true, fmt: v => Math.round(v * 1000) + 'ms' },
  kdecay:    { label: 'DÉCLIN',       min: .05, max: 1.5,  def: .30, exp: true, fmt: v => Math.round(v * 1000) + 'ms' },
  kclick:    { label: 'CLICK',       min: 0,   max: 1,    def: .25, fmt: pct },
  kdrive:    { label: 'DRIVE',       min: 0,   max: 1,    def: 0,   fmt: pct },
  ktone:     { label: 'TIMBRE',        min: 150, max: 12000, def: 12000, exp: true, fmt: v => v >= 11900 ? 'OUVRIR' : Math.round(v) + 'Hz' },
  hpitch:    { label: 'HAUTEUR',       min: .4,  max: 2.5,  def: 1,   exp: true, fmt: v => v.toFixed(2) + 'x' },
  hdecay:    { label: 'DÉCLIN',       min: .01, max: .8,   def: .06, exp: true, fmt: v => Math.round(v * 1000) + 'ms' },
  htone:     { label: 'TIMBRE',        min: 1500, max: 15000, def: 7000, exp: true, fmt: v => Math.round(v) + 'Hz' },
  hreso:     { label: 'RESO',        min: .3,  max: 14,   def: .8,  exp: true, fmt: v => v.toFixed(1) },
  hnoise:    { label: 'BRUIT',       min: 0,   max: 1,    def: .25, fmt: pct },
  hmetal:    { label: 'METAL',       min: 0,   max: 2,    def: 1,   fmt: pct }
};
const KICK_IDS = ['kpitch', 'kend', 'ksweep', 'kdecay', 'kclick', 'kdrive', 'ktone'];
const HAT_IDS  = ['hpitch', 'hdecay', 'htone', 'hreso', 'hnoise', 'hmetal'];
const DRUM_IDS = [...KICK_IDS, ...HAT_IDS];
Object.assign(ICON_OF, {
  kpitch: 'pitch', kend: 'pitch', ksweep: 'slides', kdecay: 'decay', kclick: 'kick', kdrive: 'dist', ktone: 'cutoff',
  hpitch: 'pitch', hdecay: 'decay', htone: 'cutoff', hreso: 'reso', hnoise: 'hat', hmetal: 'timbre'
});
const nearIdx = (f, v) => { let b = 0; for (let i = 1; i < f.vals.length; i++) if (Math.abs(v - f.vals[i]) < Math.abs(v - f.vals[b])) b = i; return b; };
const toVal  = (f, n) => f.vals ? f.vals[Math.max(0, Math.min(f.vals.length - 1, Math.round(n * (f.vals.length - 1))))]
                               : f.exp ? f.min * Math.pow(f.max / f.min, n) : f.min + (f.max - f.min) * n;
const toNorm = (f, v) => f.vals ? nearIdx(f, v) / (f.vals.length - 1)
                               : f.exp ? Math.log(v / f.min) / Math.log(f.max / f.min) : (v - f.min) / (f.max - f.min);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

const GEN_IDS = ['notes', 'accents', 'slides', 'octave', 'variation', 'bars'];

export function mount({
  THREE, scene, camera, T = k => k, watching = () => false,
  /* Writing a file and picking one are the two things a page cannot do
     from inside an immersive session: there is no DOM in front of your
     eyes to put a save dialog or a file picker in. The room supplies both,
     and decides for itself whether that means now or on the way out. */
  saveFile = null, pickFile = null, filesNow = () => true,
  /* a Quest 2: no reflections in the floor, no lighting effects */
  low = false, lite = low, leave = null,
  /* put you somewhere in the room, facing some way: {x, z, yaw} */
  standAt = null,
  /* the others in the space: who plays, who watches */
  net = null,
} = {}) {
  const group = new THREE.Group();
  group.visible = false;
  scene.add(group);

  /* ---- the sky and the floor --------------------------------------- */
  const sky = makeSky({ THREE, eye: 1.6, low });
  group.add(sky.mesh);
  /* the light rig: beams that ride the music and light up the panels */
  const rave = low ? { group: new THREE.Group(), wire() {}, update() {} } : makeRave({ THREE });
  group.add(rave.group);
  /* the lasers: forty-eight beams riding the music (none on a Quest 2) */
  const lasers = low ? { group: new THREE.Group(), update() {} } : makeLasers({ THREE });
  group.add(lasers.group);
  /* the light desk drives both of those, and the spots, wash, floor and sparkles (bass-show.js) */
  const show = makeShow({ THREE, group, rave, lasers, sky, low: lite, people: () => (net && net.people ? net.people() : []), camera });

  /* The face is worked out per pixel on the sphere, so there is nothing
     there for a ray to hit. This disc is where it is: a 28-degree cone
     lifted 0.60 ahead of you, exactly the numbers the shader uses, on a
     plane thirty metres out. It is invisible, it is a child of the sky
     so it walks with you, and two taps on it turn the face's colour. */
  const MARK_Z = 30, MARK_LIFT = 0.60, MARK_R = 0.40 / 3.0;   /* a quarter of the size it was */
  const markPick = new THREE.Mesh(
    new THREE.CircleGeometry(MARK_R * MARK_Z, 40),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  markPick.position.set(0, MARK_LIFT * MARK_Z, -MARK_Z);
  markPick.renderOrder = -1;
  sky.mesh.add(markPick);

  let markTap = 0;
  markPick.userData.onSelect = () => {
    const now = performance.now();
    if (now - markTap < 500) { sky.nextMark(); markTap = 0; }
    else markTap = now;
  };

  /* ---- the generator ----------------------------------------------- */
  const P = {};
  for (const id in FADERS) P[id] = FADERS[id].def;
  for (const id in P) if (id in Bass.P) Bass.P[id] = P[id];

  let STYLE = learnedStyle();          /* what the 2D app learned from your downloads */
  let styleOn = false;
  try { styleOn = !!STYLE && localStorage.getItem('b303libon') === '1'; } catch (_) {}

  /* A light card behind every panel, so the ink reads over a sky that
     is now doing a great deal. How solid it is lives on the SETUP page
     and is kept in the browser: 0 is the bare print, 1 is solid paper. */
  let backing = 0.6;
  try { const b = parseFloat(localStorage.getItem('b303vrbacking')); if (isFinite(b)) backing = clamp(b, 0, 1); } catch (_) {}
  function backPlate(g, w, h) {
    if (backing <= 0.005) return;
    g.save();
    g.globalAlpha = backing;
    g.fillStyle = UI.PAPER;
    UI.rr(g, 4, 4, w - 8, h - 8, Math.min(36, h * 0.2));
    g.fill();
    g.restore();
  }

  let seed = makeSeed(), root = 36 + 9, scaleIdx = 0;   /* A, minor pentatonic */
  let pattern = [];
  let chainOn = false;

  /* ---- one player at a time -----------------------------------------
     The first to press GENERATE (or play) is the player. Everybody else
     in the 303 watches and hears the same line but cannot change it,
     until the player presses stop: then it is open to anyone again.
     Watchers can still open and move their own panels, keep lines in
     their own slots and build their own chain; they just cannot play. */
  let owner = null, claimedAt = 0;
  /* your own 303: while somebody else plays, GENERATE gives you a line of your own, heard only by you; touch the screen to rejoin the room */
  let solo = false, localApply = false;
  const me = () => (net && net.me()) || null;
  const together = () => !!(net && net.live());
  const locked = () => !solo && !!(owner && together() && owner !== me() && net.sees(owner));
  const FREE = /^(lcd$|ls:|lock:|close:|page:|backing$|laysave$|layload$|save:|open:|clear:|shelf|link:|linkx|chainclear$)/;
  /* Dec 27, 2026: the first one in the room is the master (index.html), whoever presses what */
  const first = () => (together() && net.master && net.master()) || null;
  function claim() {
    if (solo) return true;
    if (locked()) return false;
    if (owner === me() && owner) return true;
    owner = me(); claimedAt = performance.now();
    if (together()) net.act('b303:own', 1);
    return true;
  }
  function release() {
    if (solo) return;
    if (!owner || owner !== me()) { if (!together()) owner = null; return; }
    owner = null;
    if (together()) net.act('b303:free', 1);
  }
  function follow(what, v, from) {
    if (what === 'b303:own') {
      /* two pressed at once: the lower id keeps it, on both headsets */
      if (owner && owner === me() && performance.now() - claimedAt < 1500 && String(me()) < String(from)) return;
      owner = from;
    } else if (what === 'b303:free') {
      if (owner === from) owner = null;
    } else if (what === 'b303:show') {
      try { show.set(JSON.parse(v)); showBy = (net && net.name && net.name(from)) || ''; } catch (_) {}
    } else return;
    paint();
  }                 /* the chain is what is playing */
  const history = []; let hpos = -1;

  const Q = () => ({
    notes: P.notes, accents: P.accents, slides: P.slides,
    octave: P.octave, variation: P.variation, bars: P.bars
  });
  UI.setHalo(true); setGlyphHalo(true);   /* these pages have no paper behind them */
  const sci = () => SCALES[Math.min(scaleIdx, SCALES.length - 1)].i;
  let groove = -1;                     /* a kick-and-bass line (GROOVES), or -1: the dice alone */
  const grooveOf = s => (s && s.on ? GROOVES.findIndex(q => q.g === s.g) : -1);
  const style = () => groove >= 0 ? GROOVES[groove] : (styleOn && STYLE) ? STYLE : null;
  /* the same dice poured into another rhythm; a line from a file, or a chain, gets fresh dice */
  function pickGroove(i) {
    if (!claim()) return;
    groove = i;
    if (chainOn || seed.__steps) { generate(); return; }
    if (style()) seed.sty = style(); else delete seed.sty;
    reshape();
    if (!transport.playing) transport.play();
    paint();
  }

  function reshape() {                 /* same dice, new fader values */
    if (chainOn) return;               /* the chain is playing: leave it be */
    pattern = resolve(seed, root, sci(), Q(), style());
    transport.retweak(pattern);
    rollDirty = true;
    const h = history[hpos];
    if (h) { h.gen = { ...Q() }; h.root = root; h.scale = scaleIdx; h.pat = pattern; }
  }

  function generate(quiet) {
    chainOn = false;
    seed = makeSeed();                 /* rolled dice, not a file any more */
    if (groove >= 0) seed.sty = GROOVES[groove];
    else if (styleOn && STYLE) { seed.sty = STYLE; scaleIdx = styleScale(STYLE); }
    pattern = resolve(seed, root, sci(), Q(), style());
    history.length = Math.min(history.length, hpos + 1);
    history.push({ seed, pat: pattern, root, scale: scaleIdx, gen: { ...Q() } });
    if (history.length > 64) history.shift();
    hpos = history.length - 1;
    transport.setPattern(pattern, true);
    rollDirty = true;
    laps = 0; lapsOf = 0;              /* a new take starts on lime again */
    sky.next();                        /* new dice, new weather */
    if (!quiet && !transport.playing) transport.play();   /* Generate starts it, as the app does */
    paint();
  }

  function goHistory(i) {
    if (i < 0 || i >= history.length) return;
    hpos = i;
    chainOn = false;
    const h = history[i];
    seed = h.seed; root = h.root; scaleIdx = h.scale; groove = grooveOf(seed.sty);
    for (const k in h.gen) P[k] = h.gen[k];
    pattern = h.pat;
    transport.setPattern(pattern, true);
    rollDirty = true;
    paint();
  }

  const transport = makeTransport({});
  /* How many four-bar phrases have gone by since this take started. The
     colour follows the music, not the loop: a four-bar line played round
     and round goes lime, pink, cyan, violet and back, rather than sitting
     on lime for ever. */
  let laps = 0, lastRollPos = 0, lapsOf = 0;
  const PHRASE = BAR * 4;

  let rollDirty = false;               /* read by nothing yet; the roll repaints every frame */
  let idlePos = 0;                     /* where the roll sits when stopped */
  const _p = new THREE.Vector3();      /* scratch, so the frame allocates nothing */

  /* ---- the line, as the app draws it -------------------------------
     A piano roll: time across, pitch up, the playhead a quarter in and
     the line scrolling through it. The same reading as the app's own
     canvas, because it is the reading he already has in his hands —
     forty-eight steps on screen, so the whole of the next bar is always
     visible before it arrives.

     It is painted on a surface with no panel behind it, so the notes
     hang in the air. That means every mark needs its own contrast: the
     pills carry an ink outline and the grid is ink at low alpha, which
     reads on the pale sky it mostly sits against and still reads where
     it crosses the dark floor. */
  const RVIS = 48, RLEAD = 12;
  const ROLLW = 2048, ROLLH = 480;
  const PAD_T = 46, PAD_B = 26;        /* room for the bar labels on top */

  let measured = null, pLo = 36, pHi = 48;
  function measure() {
    measured = pattern; pLo = 127; pHi = 0;
    for (const st of pattern) if (st.a) { if (st.p < pLo) pLo = st.p; if (st.p > pHi) pHi = st.p; }
    if (pHi < pLo) { pLo = 36; pHi = 48; }
    if (pHi - pLo < 7) { const c = (pLo + pHi) / 2; pLo = c - 3.5; pHi = c + 3.5; }
  }
  const rowY = p => ROLLH - PAD_B - (p - pLo) / Math.max(1, pHi - pLo) * (ROLLH - PAD_T - PAD_B);

  const INKA = a => 'rgba(16,17,19,' + a + ')', LITA = a => 'rgba(255,255,255,' + a + ')';

  function paintRoll() {
    const g = roll.g;
    g.clearRect(0, 0, ROLLW, ROLLH);
    backPlate(g, ROLLW, ROLLH);
    /* dark glass behind the notes, so they glow */
    { const bg = g.createLinearGradient(0, 0, 0, ROLLH); bg.addColorStop(0, 'rgba(14,10,30,.82)'); bg.addColorStop(1, 'rgba(6,6,14,.9)'); g.fillStyle = bg; UI.rr(g, 0, 0, ROLLW, ROLLH, 26); g.fill(); }
    const L = pattern.length;
    if (!L) {
      UI.word(g, 'APPUIE SUR GÉNÉRER', ROLLW / 2, ROLLH / 2, { size: 34, track: 0.3, colour: UI.MUT });
      roll.tex.needsUpdate = true;
      return;
    }
    if (measured !== pattern) measure();

    const v = transport.view;
    const pos = v.playing ? v.pos : idlePos;
    if (lapsOf !== L) { lapsOf = L; laps = 0; lastRollPos = pos; }
    else if (pos + 0.001 < lastRollPos) laps++;      /* the line came round again */
    lastRollPos = pos;
    const abs = laps * L;                            /* steps since the take began */
    const phraseOf = k => (abs + k) / PHRASE;
    const nowCol = (a) => UI.wheelAt(phraseOf(pos), a);
    const cur = Math.floor(pos);
    const s0 = pos - RLEAD, sw = ROLLW / RVIS;
    const at = k => pattern[((k % L) + L) % L];
    const k0 = Math.floor(s0) - 1, k1 = Math.ceil(s0 + RVIS) + 1;

    /* step, beat and bar lines */
    for (let k = k0; k <= k1; k++) {
      const x = Math.round((k - s0) * sw);
      if (((k % L) + L) % L % BAR === 0) {
        const barNo = (((k % L) + L) % L) / BAR + 1;
        g.fillStyle = LITA(barNo === 1 ? 0.6 : 0.25);
        g.fillRect(x, 0, barNo === 1 ? 5 : 2, ROLLH);
        UI.word(g, 'MES. ' + barNo, x + 14, 26, { size: 22, track: 0.2, align: 'left',
                                                 colour: barNo === 1 ? '#ffffff' : '#9a9fc0', halo: false });
      } else if (k % 4 === 0) { g.fillStyle = LITA(0.12); g.fillRect(x, PAD_T, 1, ROLLH - PAD_T); }
      else                    { g.fillStyle = LITA(0.05); g.fillRect(x, PAD_T, 1, ROLLH - PAD_T); }
    }

    /* one faint rule per semitone, the root's picked out */
    const span = pHi - pLo, every = span > 26 ? 12 : 1;
    for (let p = Math.ceil(pLo); p <= pHi; p++) {
      if (every > 1 && ((p - root) % 12 + 12) % 12 !== 0) continue;
      const isRoot = ((p - root) % 12 + 12) % 12 === 0;
      g.fillStyle = isRoot ? nowCol(0.42) : LITA(0.07);
      g.fillRect(0, Math.round(rowY(p)) + 0.5, ROLLW, isRoot ? 2 : 1);
    }

    /* the notes, made to shine: each pitch its own colour, a soft glow behind, a bright top edge; slides are glowing ribbons;
       accents wear a little star; the note at the playhead swells and throws a ring of light as it sounds */
    const rowH = (ROLLH - PAD_T - PAD_B) / Math.max(1, span);
    const ph = Math.max(26, Math.min(48, rowH * 0.95));
    const frac = pos - cur, now = performance.now() / 1000;
    const hueP = p => (((p - pLo) / Math.max(1, span)) * 290 + 330) % 360;
    for (let k = k0; k <= k1; k++) {
      const st = at(k), nx = at(k + 1);
      if (!st || !st.a || !st.s || !nx || !nx.a) continue;
      const x = (k - s0) * sw, y = rowY(st.p), w = sw * 0.8, x2 = (k + 1 - s0) * sw, y2 = rowY(nx.p), sag = Math.min(34, 8 + Math.abs(y2 - y) * 0.16), past = v.playing && k < cur;
      g.lineCap = 'round';
      for (const [lw, al] of [[16, .18], [7, .55], [3, 1]]) { g.strokeStyle = `hsla(${hueP(st.p)},100%,${lw === 3 ? 88 : 62}%,${al * (past ? .4 : 1)})`; g.lineWidth = lw; g.beginPath(); g.moveTo(x + w, y); g.quadraticCurveTo((x + w + x2) / 2, (y + y2) / 2 + sag, x2, y2); g.stroke(); }
    }
    for (let k = k0; k <= k1; k++) {
      const st = at(k);
      if (!st || !st.a) continue;
      const here = v.playing && k === cur, past = v.playing && k < cur, hue = hueP(st.p);
      const sw2 = here ? 1 + 0.35 * Math.max(0, 1 - frac * 2.2) : 1;
      const w = sw * 0.8 * sw2, hgt = ph * sw2, x = (k - s0) * sw - (w - sw * 0.8) / 2, y = rowY(st.p);
      g.globalAlpha = past ? 0.38 : 1;
      /* the glow */
      g.fillStyle = `hsla(${hue},100%,60%,${here ? .45 : st.x ? .32 : .2})`; UI.rr(g, x - 9, y - hgt / 2 - 9, w + 18, hgt + 18, Math.min(16, hgt / 2 + 9)); g.fill();
      /* the body: light on top, deep below */
      const gr = g.createLinearGradient(0, y - hgt / 2, 0, y + hgt / 2); gr.addColorStop(0, `hsl(${hue},100%,${here ? 92 : 78}%)`); gr.addColorStop(.55, `hsl(${hue},95%,${here ? 70 : 56}%)`); gr.addColorStop(1, `hsl(${hue},90%,${here ? 52 : 38}%)`);
      UI.rr(g, x, y - hgt / 2, w, hgt, Math.min(9, hgt / 2)); g.fillStyle = gr; g.fill();
      g.strokeStyle = `hsla(${hue},100%,20%,.9)`; g.lineWidth = 2.2; g.stroke();
      g.fillStyle = 'rgba(255,255,255,.55)'; UI.rr(g, x + 4, y - hgt / 2 + 3, w - 8, Math.max(2, hgt * .18), 3); g.fill();
      /* an accent: a four-point star that twinkles */
      if (st.x) { const cx = x + w - 4, cy = y - hgt / 2 - 4, r = (here ? 14 : 9) * (.8 + .2 * Math.sin(now * 6 + k)); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(cx, cy - r); g.quadraticCurveTo(cx, cy, cx + r, cy); g.quadraticCurveTo(cx, cy, cx, cy + r); g.quadraticCurveTo(cx, cy, cx - r, cy); g.quadraticCurveTo(cx, cy, cx, cy - r); g.fill(); }
      /* sounding now: a ring of light going out */
      if (here) { const rr = 10 + frac * 90, al = Math.max(0, 1 - frac * 1.4); g.strokeStyle = `hsla(${hue},100%,75%,${al})`; g.lineWidth = 5 * al + 1; g.beginPath(); g.ellipse(x + w / 2, y, rr * 1.4, rr * .9, 0, 0, 7); g.stroke(); }
      g.globalAlpha = 1;
    }

    /* the playhead: a beam of light where the line meets now */
    const px = RLEAD * sw;
    g.globalAlpha = v.playing ? 1 : 0.4;
    const bm = g.createLinearGradient(px - 40, 0, px + 40, 0); bm.addColorStop(0, 'rgba(255,255,255,0)'); bm.addColorStop(.5, nowCol(0.55)); bm.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = bm; g.fillRect(px - 40, 0, 80, ROLLH);
    g.fillStyle = 'rgba(255,255,255,.95)'; g.fillRect(px - 2, 0, 4, ROLLH);
    g.fillStyle = UI.INK; g.beginPath(); g.moveTo(px - 13, 0); g.lineTo(px + 15, 0); g.lineTo(px + 1, 18); g.closePath(); g.fill();
    g.globalAlpha = 1;
    roll.tex.needsUpdate = true;
  }

  /* ---- the console: two printed surfaces --------------------------- */
  const BARW = 1792, BARH = 230;
  const SHW = 1792, SHH = 860;

  /* which surface a pick mesh belongs to, so a press does not have to
     ask four times which panel it landed on */
  const FACE_OF = new Map();

  /* A surface is a GROUP standing at the panel's centre with everything
     inside it local, so moving the panel is one position and one
     quaternion and the white bar underneath is at a fixed offset. */
  function surface(name, w, h, px, py, { x, y, z, aimX = null, aimY, aimZ }) {
    const cv = document.createElement('canvas');
    cv.width = px; cv.height = py;
    const g = cv.getContext('2d');
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const grp = new THREE.Group();
    grp.position.set(x, y, z);
    grp.lookAt(aimX === null ? x : aimX, aimY, aimZ);
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
    rave.wire(mesh.material);
    const pick = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ visible: false }));
    grp.add(mesh); grp.add(pick);
    group.add(grp);
    const mv = movable({ THREE, camera, grp, width: w, below: h / 2 + 0.05, name, sizeable: true });
    const face = { cv, g, tex, mesh, pick, grp, px, py, mv, name, hot: [] };
    FACE_OF.set(pick, face);
    return face;
  }

  /* The roll is the view: straight ahead, the widest thing in the room.
     The bar sits below it and a page opens in front of it. All three
     carry a white bar, so none of that is more than a suggestion. */
  const roll  = surface('roll', 2.40, 0.562, ROLLW, ROLLH, { x: 0, y: 1.80, z: -2.15, aimY: 1.60, aimZ: 0.1 });
  /* Below the page, not across it. A 0.89 m page at 1.45 m fills from
     three degrees up to thirty down, so the only clear place left for a
     bar that is always there is under it, at desk height. In a headset
     that is where you glance anyway, and it is movable now. */
  const bar   = surface('bar', 1.42, 0.182, BARW, BARH, { x: 0, y: 0.88, z: -1.14, aimY: 1.60, aimZ: 0.1 });

  /* Four slots, on a shelf to your right. A line you like gets dragged off
     the roll into one and stays there — across a session, across the
     headset coming off, across the browser being shut. Tap one to pull it
     back up.

     It started as a row of four under the transport bar, and that was
     wrong: a panel a metre below your eyes and a metre in front sits
     forty-five degrees down, outside the headset's view, and you spend the
     whole time with your chin on your chest. Two by two on the right, at
     the height of the page, is a glance. It wears a white bar like
     everything else, so if that is still wrong for you, move it. */
  /* Eight now, two rows of four, with the chain under them. Wider than
     the old two-by-two, so it stands a little further out to the right. */
  const RACKW = 1304, RACKH = 800;
  const rack = surface('rack', 1.209, 0.742, RACKW, RACKH,
                       { x: 1.62, y: 1.30, z: -1.02, aimX: 0, aimY: 1.60, aimZ: 0.1 });

  /* regions: a flat list per surface, hit by uv */
  const BHOT = bar.hot, RHOT = rack.hot;
  /* the pane being built or painted right now — see the panes below */
  let SHOT = null;
  const box = (list, id, x, y, w, h, act, o = {}) => list.push({ id, x, y, w, h, act, ...o });

  let hotId = null, hotFace = null, page = null, pageSig = '';
  let grabbed = null, rayRef = null;

  /* ---- the machine: the main way to play (bass-303.js) ------------------
     A real bass line box on a stand at desk height, where the transport bar
     used to be. Its knobs, keys and buttons do what the bar and the
     GENERATOR and SYNTH pages did, and the eight PATTERN keys keep your
     presets. The old bar is kept, hidden, so nothing that pressed it breaks. */
  const MW = 1.42, MH = MW * MPY / MPX;
  const machine = surface('machine', MW, MH, MPX, MPY, { x: 0, y: 0.98, z: -0.92, aimY: 1.75, aimZ: 0.25 });
  machine.mesh.material.transparent = false;
  const m303 = make303({ THREE, face: machine, W: MW, H: MH, lite });
  bar.grp.visible = false;
  const MHOT = machine.hot;
  let presetSay = '', presetSayT = 0, machineStep = -1, presets = new Array(8).fill(null);
  let writing = false, grabKnob = null, lastPreset = -1;
  const KN = Object.fromEntries(MKNOBS.map(k => [k.id, k]));
  const knobN = k => k.p === 'root' ? (root - 36) / 11 : toNorm(FADERS[k.p], P[k.p]);
  const LKEY = 'b303locks'; let locks = { tune: true, tempo: true };   /* locked to start with (asked) */ try { Object.assign(locks, JSON.parse(localStorage.getItem(LKEY) || '{}')); } catch (_) {}
  const setKnob = (k, n) => { if ((k.id === 'tune' && locks.tune) || (k.id === 'tempo' && locks.tempo)) return; if (k.p === 'root') { const r = 36 + Math.round(clamp(n, 0, 1) * 11); if (r !== root) { root = r; reshape(); paint(); } } else setParam(k.p, n); };
  const playKey = () => { Bass.init(); if (!transport.playing && !claim()) return; transport.toggle(); if (!transport.playing) release(); };
  m303.hits((id, x, y, w, h, o = {}) => {
    if (o.knob) {
      const k = o.knob; let u0 = 0, v0 = 0, n0 = 0;
      box(MHOT, id, x, y, w, h, () => {}, { drag: (u, v, first) => { if (first) { u0 = u; v0 = v; n0 = knobN(k); grabKnob = id; } setKnob(k, n0 + ((u - u0) - (v - v0)) / 320); } });
      return;
    }
    let act = () => {};
    if (id.startsWith('pat:')) { const i = +id.slice(4); act = () => { if (writing) { writing = false; savePreset(i); } else recallPreset(i); paint(); }; }
    else if (id === 'write') act = () => { writing = !writing; paint(); };
    else if (id.startsWith('page:')) act = () => togglePage(id.slice(5));
    else if (id.startsWith('bars:')) act = () => setParam('bars', toNorm(FADERS.bars, +id.slice(5)));
    else if (id === 'wave') act = () => { Bass.setWave(Bass.waveType === 'square' ? 'sawtooth' : 'square'); paint(); };
    else if (id === 'scale:dn') act = () => { scaleIdx = (scaleIdx + NSC - 1) % NSC; reshape(); paint(); };
    else if (id === 'scale:up') act = () => { scaleIdx = (scaleIdx + 1) % NSC; reshape(); paint(); };
    else if (id.startsWith('key:')) act = () => { if (locks.tune) { say303('TUNING LOCKED'); return; } root = 36 + +id.slice(4); reshape(); paint(); };
    else if (id.startsWith('lock:')) act = () => { const k = id.slice(5); locks[k] = !locks[k]; try { localStorage.setItem(LKEY, JSON.stringify(locks)); } catch (_) {} say303((k === 'tune' ? 'TUNING ' : 'TEMPO ') + (locks[k] ? 'LOCKED' : 'UNLOCKED')); };
    else if (id === 'back') act = () => goHistory(hpos - 1);
    else if (id === 'next') act = () => goHistory(hpos + 1);
    else if (id === 'run') act = playKey;
    else if (id === 'gen') act = () => { if (claim()) generate(); };
    box(MHOT, id, x, y, w, h, act);
  });
  function goSolo() { solo = true; say303('YOUR OWN 303 · TOUCH HERE TO REJOIN'); generate(); }
  function rejoin() { solo = false; transport.stop(); say303('BACK WITH THE ROOM'); window.dispatchEvent(new CustomEvent('vrlab:state')); }
  box(MHOT, 'lcd', 1480, 100, 510, 210, () => { if (solo) rejoin(); });
  function paintMachine() {
    const lk = locked();
    const who = lk ? String((net && net.name && net.name(owner)) || 'QUELQU’UN').toUpperCase().slice(0, 14) + ' JOUE' : '';
    m303.paint(machine.g, {
      locks,
      bpm: P.tempo, key: ROOTS[(root % 12 + 12) % 12], scale: SCALES[Math.min(scaleIdx, SCALES.length - 1)].n,
      bars: P.bars, take: (hpos + 1) + '/' + history.length, playing: transport.playing, step: transport.view.cur | 0,
      line2: writing ? 'WRITE: PRESS 1-8 TO SAVE' : presetSay ? presetSay : solo ? 'MY OWN 303 · TAP TO REJOIN' : lk ? who + ' · GENERATE = YOURS' : chainOn ? 'CHAIN PLAYING' : transport.playing ? 'RUNNING' : 'READY',
    });
    machine.tex.needsUpdate = true;
  }
  const say303 = t => { presetSay = t; presetSayT = 2.4; paint(); };
  function machineFrame(dt) {
    if (presetSayT > 0 && (presetSayT -= dt) <= 0) { presetSay = ''; paint(); }
    const knob = {}; for (const k of MKNOBS) knob[k.id] = clamp(knobN(k), 0, 1);
    const blink = (performance.now() / 260 | 0) % 2 === 0;
    m303.update(dt, {
      knob, hot: hotFace === machine ? hotId : null, grab: grabbed ? grabKnob : null, down: downFace === machine ? downId : null, wave: Bass.waveType,
      led: id => id === 'power' ? true : id === 'run' ? transport.playing : id === 'write' ? writing && blink
        : id.startsWith('pat:') ? (+id.slice(4) === lastPreset ? true : writing ? blink : !!presets[+id.slice(4)])
        : id.startsWith('page:') ? open.has(id.slice(5)) : id.startsWith('bars:') ? P.bars === +id.slice(5)
        : id.startsWith('key:') ? (+id.slice(4) % 12) === ((root - 36) % 12 + 12) % 12 && (+id.slice(4) !== 12 || root === 48) : false,
    });
    if (transport.playing) { const c = transport.view.cur | 0; if (c !== machineStep) { machineStep = c; paintMachine(); } }
  }

  /* ---- presets: eight per person, kept with your account if you have one ---- */
  const PKEY = 'b303presets';
  try { const l = JSON.parse(localStorage.getItem(PKEY) || 'null'); if (Array.isArray(l)) presets = l.slice(0, 8).concat(new Array(8).fill(null)).slice(0, 8); } catch (_) {}
  const keepPresets = () => { const txt = JSON.stringify(presets); try { localStorage.setItem(PKEY, txt); } catch (_) {} if (net && net.keep) net.keep('b303', txt); };
  if (net && net.kept) net.kept('b303').then(txt => { if (!txt) return; try { const l = JSON.parse(txt); if (Array.isArray(l)) { presets = l.slice(0, 8).concat(new Array(8).fill(null)).slice(0, 8); try { localStorage.setItem(PKEY, txt); } catch (_) {} paint(); } } catch (_) {} }).catch(() => {});
  function presetOf() {
    return { p: { ...P }, root, scale: scaleIdx, wave: Bass.waveType, quirks: !!Bass.QUIRKS, key: seed.key, sty: style(), sky: sky.mode,
             ...(seed.__steps ? { steps: seed.__steps } : {}), show: showState ? showState() : null, at: Date.now() };
  }
  function savePreset(i) { presets[i] = presetOf(); lastPreset = i; keepPresets(); say303('SAVED IN ' + (i + 1)); }
  function recallPreset(i) {
    const pr = presets[i]; if (!pr) { say303('PATTERN ' + (i + 1) + ' IS EMPTY'); return; }
    if (locked()) { watchNudge(); return; }
    localApply = true; try { apply({ ...pr, ...(locks.tune ? { root } : {}), p: { ...pr.p, ...(locks.tempo ? { tempo: P.tempo } : {}) }, playing: transport.playing, pos: Math.round(transport.view.pos) }); } finally { localApply = false; }
    if (pr.show) showApply(pr.show);
    lastPreset = i; say303('PATTERN ' + (i + 1));
  }
  const showState = () => show.get(), showApply = st => { show.set(st); showSend(); };

  function hitFor(face, ray) {
    if (!ray) return null;
    const hit = ray.intersectObject(face.pick, false)[0];
    if (!hit || !hit.uv) return null;
    const u = hit.uv.x * face.px, v = (1 - hit.uv.y) * face.py;
    const list = face.hot;
    for (let i = list.length - 1; i >= 0; i--) {
      const r = list[i];
      if (u >= r.x && u <= r.x + r.w && v >= r.y && v <= r.y + r.h) return { r, u, v, face };
    }
    return { r: null, u, v, face };
  }

  /* ---- the bar: transport, then the four pages --------------------- */
  const PAGES = ['GENERATOR', 'SYNTH', 'MIXER', 'DRUMS', 'SETUP', 'LIGHTS'];
  const PAGE_FR = { GENERATOR: 'GÉNÉRATEUR', SYNTH: 'SYNTHÉ', MIXER: 'MIXEUR', DRUMS: 'BATTERIE', SETUP: 'RÉGLAGES', LIGHTS: 'LUMIÈRES' };   /* what the visitor reads; the keys stay as they are saved */
  const PAGE_IC = { GENERATOR: 'roll', SYNTH: 'synth', MIXER: 'mix', DRUMS: 'kick', SETUP: 'gear', LIGHTS: 'color' };

  /* ---- four panes, not one sheet ------------------------------------
     It used to be one surface that swapped its contents, so looking at
     the mixer meant losing sight of the generator — and those two are
     the pair you most want side by side. Each page is now its own pane:
     open as many as you like, move each one on its own bar, and pull
     its bottom-right corner to make it the size you want.

     They open where they do not cover each other, the piano roll, the
     transport bar or the slots: a two-by-two grid in the clear space
     ahead, at about seven tenths of the size one of them used to be. A
     pane at full size is sixty-five degrees across, so four at full size
     is four walls; at seven tenths they all fit and the smallest type is
     still over half a degree, which a Quest resolves.

     That is only where they START. Every one of them wears a bar and a
     size grip, so the pane you are actually working in gets dragged
     forward and pulled bigger and the other three stay where they are. */
  const PANE_SCALE = 0.70;
  const PANE_HOME = {
    GENERATOR: { x: -0.70, y: 1.30, z: -1.52 },
    SYNTH:     { x:  0.70, y: 1.30, z: -1.52 },
    MIXER:     { x: -0.70, y: 0.66, z: -1.52 },
    SETUP:     { x:  0.70, y: 0.66, z: -1.52 },
    /* off to your left, turned toward you, mirroring the slots on the right */
    DRUMS:     { x: -1.55, y: 1.05, z: -0.95, aimX: 0 },
    /* the light desk: up on your left, above the drums */
    LIGHTS:    { x: -1.50, y: 1.78, z: -1.05, aimX: 0 },
  };
  const panes = {};
  for (const n of PAGES) {
    const pn = surface('pane:' + n, 1.86, 0.892, SHW, SHH,
                       { ...PANE_HOME[n], aimY: 1.60, aimZ: 0.0 });
    pn.grp.visible = false;
    pn.grp.scale.setScalar(PANE_SCALE);
    pn.draw = null;
    pn.pick.userData.onSelect = () => press(pn, rayRef);
    panes[n] = pn;
  }
  /* whichever pane is being built or painted at this instant */
  let sheet = panes[PAGES[0]];
  const open = new Set();

  function openPage(name) {
    const pn = panes[name];
    if (!pn) return;
    sheet = pn; SHOT = pn.hot; SHOT.length = 0;
    pn.draw = BUILD[name]();
    box(SHOT, 'close:' + name, SHW - 110, 24, 70, 70, () => closePage(name));
    pn.grp.visible = true;
    open.add(name); page = name;
    pageSig = sigOf();
    paint();
  }
  function closePage(name) {
    if (name === undefined) { for (const n of [...open]) closePage(n); return; }
    const pn = panes[name];
    if (!pn || !open.has(name)) return;
    pn.hot.length = 0; pn.draw = null; pn.grp.visible = false;
    open.delete(name);
    const left = [...open];
    page = left.length ? left[left.length - 1] : null;
    paint();
  }
  const togglePage = n => (open.has(n) ? closePage(n) : openPage(n));

  /* ---- your layout, kept ---------------------------------------------
     Where every panel stands, which way it faces, how big you made it and
     which pages are open. SAVE on the SETUP page writes it to the
     browser's own storage — that happens right away, headset on — and
     LOAD puts everything back where it was. The SETUP pane stays open
     either way, since that is where your hand is. */
  const LAYOUT_KEY = 'b303vrlayout';
  let layoutMsg = '', layoutTimer = 0;
  const layoutSays = m => {
    layoutMsg = m; paint();
    clearTimeout(layoutTimer);
    layoutTimer = setTimeout(() => { layoutMsg = ''; paint(); }, 2600);
  };
  const LAYOUT_FACES = () => ({ machine, bar, roll, rack, ...Object.fromEntries(PAGES.map(n => ['pane:' + n, panes[n]])) });
  const savedMe = d => (d && d.me && [d.me.x, d.me.z, d.me.yaw].every(v => typeof v === 'number' && isFinite(v))) ? { x: d.me.x, z: d.me.z, yaw: d.me.yaw } : null;
  const hasLayout = () => { try { return !!localStorage.getItem(LAYOUT_KEY); } catch (_) { return false; } };

  function saveLayout() {
    const faces = {};
    for (const [k, f] of Object.entries(LAYOUT_FACES())) {
      const g = f.grp;
      faces[k] = { p: g.position.toArray(), q: g.quaternion.toArray(), s: g.scale.x };
    }
    try {
      /* and where you stood, facing which way, so LOAD puts you back there too */
      const cp = camera.getWorldPosition(new THREE.Vector3()), cd = camera.getWorldDirection(new THREE.Vector3());
      const me = { x: +cp.x.toFixed(3), z: +cp.z.toFixed(3), yaw: +Math.atan2(-cd.x, -cd.z).toFixed(4) };
      localStorage.setItem(LAYOUT_KEY, JSON.stringify({ v: 1, faces, open: [...open], backing, me, drums: Object.fromEntries(DRUM_IDS.map(k => [k, P[k]])), when: Date.now() }));
      layoutSays('SAUVÉ');
    } catch (_) { layoutSays('PLUS DE PLACE'); }
  }

  /* auto: on the way in, quietly — the pages you saved open, SETUP only
     if it was one of them */
  function loadLayout(auto = false) {
    let d = null;
    try { d = JSON.parse(localStorage.getItem(LAYOUT_KEY) || 'null'); } catch (_) { d = null; }
    if (!d || !d.faces) { if (!auto) layoutSays('RIEN DE SAUVÉ'); return false; }
    const ok = a => Array.isArray(a) && a.every(v => typeof v === 'number' && isFinite(v));
    for (const [k, f] of Object.entries(LAYOUT_FACES())) {
      const L = d.faces[k];
      if (!L || !ok(L.p) || L.p.length !== 3 || !ok(L.q) || L.q.length !== 4) continue;
      f.grp.position.fromArray(L.p);
      f.grp.quaternion.fromArray(L.q).normalize();
      if (typeof L.s === 'number' && isFinite(L.s)) f.mv.setScale(L.s);
      /* the handle keeps its own tilt; give it the saved one so the next
         grab does not snap the panel back to the old angle */
      f.mv.setTilt(new THREE.Euler().setFromQuaternion(f.grp.quaternion, 'YXZ').x);
    }
    /* the drum sound comes back with the placement */
    if (d.drums && typeof d.drums === 'object' && !locked()) {
      for (const k of DRUM_IDS) {
        const v = d.drums[k], f = FADERS[k];
        if (typeof v === 'number' && isFinite(v)) { P[k] = clamp(v, f.min, f.max); Bass.P[k] = P[k]; }
      }
    }
    /* the panel backing comes back with the placement */
    if (typeof d.backing === 'number' && isFinite(d.backing)) {
      backing = clamp(d.backing, 0, 1);
      try { localStorage.setItem('b303vrbacking', backing.toFixed(3)); } catch (_) {}
      paintRoll();
    }
    const want = new Set((Array.isArray(d.open) ? d.open : []).filter(n => panes[n]));
    /* back where you stood when you saved (on the way in, the room does it) */
    if (!auto && standAt && savedMe(d)) standAt(savedMe(d));
    if (!auto) want.add('SETUP');
    for (const n of PAGES) if (!want.has(n) && open.has(n)) closePage(n);
    for (const n of PAGES) if (want.has(n) && !open.has(n)) openPage(n);
    if (!auto) layoutSays('CHARGÉ');
    return true;
  }
  /* ---- standing in the same line as somebody else -------------------
     The generator is pure, so the whole of what this app is doing fits in
     a handful of numbers: the key the dice came off, the root, the scale,
     every fader, and whether it is running. A few dozen bytes rebuild the
     same notes on another headset, and because they are rebuilt rather
     than streamed nobody's line can drift from anybody else's.

     What is NOT shared: which page you have open, where you have pushed
     your panels, and what is under your pointer. Those are yours. Two
     people in here are in the same line, not in the same menu.             */
  const shareOf = () => [
    seed.key, seed.__steps ? seed.__steps.length : 0,
    root, scaleIdx, styleOn ? 1 : 0, groove, Bass.waveType,
    Bass.CHANNELS.map(c => (Bass.MUTE[c] ? 'm' : '') + (Bass.SOLO[c] ? 's' : '')).join(''),
    Object.keys(FADERS).map(k => P[k]).join(','),
    transport.playing ? 1 : 0,
  ].join('|');
  let shareSig = '';

  function snapshot() {
    return {
      own: owner,                   /* who is playing, so a late arrival watches */
      key: seed.key,
      root, scale: scaleIdx,
      p: { ...P },
      wave: Bass.waveType,
      quirks: !!Bass.QUIRKS,
      mute: { ...Bass.MUTE },
      solo: { ...Bass.SOLO },
      sty: style(),                 /* a learned style must travel, or the
                                       same key gives two different lines */
      sky: sky.mode,                /* the weather is part of the take */
      show: show.get(),             /* and so is the light show */
      /* An imported line has no key to rebuild it from, so it is the one
         thing that has to travel as notes. Four bars is about 2 KB. */
      ...(seed.__steps ? { steps: seed.__steps } : {}),
      playing: transport.playing,
      pos: Math.round(transport.view.pos),
    };
  }

  function apply(st) {
    if (!st || typeof st !== 'object') return;
    if (solo && !localApply) { if ('own' in st) owner = st.own || null; if (st.show) show.set(st.show); paint(); return; }   /* playing my own: the room's line does not change mine */
    if ('own' in st) owner = st.own || null;

    if (st.sty !== undefined) { groove = grooveOf(st.sty); if (groove < 0) { STYLE = st.sty || STYLE; styleOn = !!st.sty; } }
    if (typeof st.root === 'number') root = st.root;
    if (typeof st.scale === 'number') scaleIdx = Math.max(0, Math.min(SCALES.length - 1, st.scale));
    /* The faders are WRITTEN, not pressed. Bass.set is the gesture of
       moving a fader, and moving the delay or reverb send switches that
       effect on — which is right under your hand and wrong here: a slot
       brings back a whole state, its own mute switches included, and
       recalling one was turning the delay and the reverb on whatever the
       take had them at. So the values go straight in, the switches go in
       after them, and the graph is told once at the end. */
    if (st.p) for (const k in FADERS) if (typeof st.p[k] === 'number') { P[k] = st.p[k]; if (k in Bass.P) Bass.P[k] = P[k]; }
    if (typeof st.wave === 'string' && st.wave !== Bass.waveType) Bass.setWave(st.wave);
    if (typeof st.quirks === 'boolean' && st.quirks !== Bass.QUIRKS) Bass.setQuirks(st.quirks);
    for (const c of Bass.CHANNELS) {
      if (st.mute && c in st.mute) Bass.MUTE[c] = !!st.mute[c];
      if (st.solo && c in st.solo) Bass.SOLO[c] = !!st.solo[c];
    }
    Bass.apply();

    if (st.steps && st.steps.length) {
      /* A line that came in from a file. It is turned into dice with the
         pitches pinned, so the faders still work on it — see bass-midi. */
      seed = Midi.seedFrom(st.steps, Q(), root);
      seed.__steps = st.steps;
    } else if (typeof st.key === 'number' && st.key !== seed.key) {
      seed = makeSeed(st.key);
      delete seed.__steps;
    }
    if (!seed.__steps) { if (style()) seed.sty = style(); else delete seed.sty; }   /* the same dice may come back in another rhythm */
    if (typeof st.sky === 'number' && st.sky !== sky.mode) sky.set(st.sky);
    if (st.show) show.set(st.show);
    chainOn = false;
    pattern = resolve(seed, root, sci(), Q(), style());
    transport.setPattern(pattern, true);
    rollDirty = true;

    /* Nobody hears anybody else's speakers, so the two transports do not
       have to agree to the sample — only to the step, so that a playhead
       somebody points at is the one you are looking at. It is nudged when
       it starts, and otherwise left alone unless it has drifted off. */
    if (st.playing && !transport.playing) {
      transport.stepIndex = st.pos | 0;
      Bass.init(); transport.play();
    } else if (!st.playing && transport.playing) {
      transport.stop();
    } else if (st.playing && pattern.length) {
      const here = transport.view.pos, want = st.pos | 0;
      const off = Math.abs(((here - want + pattern.length * 1.5) % pattern.length) - pattern.length * 0.5);
      if (off > 2) transport.stepIndex = want;
    }

    paint();
    pageSig = sigOf();
    shareSig = shareOf();            /* taking a change is not making one:
                                        this must not bounce back out */
  }

  const sigOf = () => [
    [...open].join('+'), pattern.length, transport.playing ? 1 : 0, hpos, history.length,
    root, scaleIdx, Bass.waveType, Bass.QUIRKS ? 1 : 0, styleOn ? 1 : 0,
    Bass.CHANNELS.map(c => (Bass.MUTE[c] ? 'm' : '') + (Bass.SOLO[c] ? 's' : '')).join(''),
    locked() ? owner : '', watchT > 0 ? 1 : 0
  ].join('|');
  /* a press a watcher cannot make: the GENERATE key says who is playing */
  let watchT = 0;
  const watchNudge = () => { watchT = 1.6; paint(); };

  (function layBar() {
    const H = BARH - 44, Y = 22;
    const wide = 296, kw = 132, pw = 164, gap = 18;
    let x = 30;
    box(BHOT, 'generate', x, Y, wide, H, () => { if (claim()) generate(); }); x += wide + gap;
    box(BHOT, 'prev', x, Y, kw, H, () => goHistory(hpos - 1)); x += kw + gap;
    box(BHOT, 'next', x, Y, kw, H, () => goHistory(hpos + 1)); x += kw + gap;
    box(BHOT, 'play', x, Y, kw, H, () => {
      Bass.init();
      if (!transport.playing && !claim()) return;
      transport.toggle();
      if (!transport.playing) release();          /* the player stopped: open to anyone */
    });
    /* the four pages sit against the right edge, so the transport and the
       pages read as two groups rather than one long row */
    x = BARW - 30 - PAGES.length * pw - (PAGES.length - 1) * gap;
    PAGES.forEach(n => { box(BHOT, 'page:' + n, x, Y, pw, H, () => togglePage(n)); x += pw + gap; });
  })();

  /* ---- buttons that go in -------------------------------------------
     Every key stands on a deep ink side. When you press one, its top —
     label and all — drops into that side for a moment, so you see it go
     in under your finger. Done after the surface is painted, by lifting
     the key's pixels and putting them back lower, so it works the same
     for every key on every panel without each one knowing about it. */
  const SINK = 8, SINK_MS = 170;
  let downId = null, downFace = null, downAt = 0;
  const sinkCv = document.createElement('canvas');
  function sinkPressed(face) {
    if (!downId || downFace !== face) return;
    const r = face.hot.find(q => q.id === downId);
    if (!r || r.drag) return;
    const g = face.g, pad = 3;
    const x = Math.max(0, r.x - pad), y = Math.max(0, r.y - pad);
    const w = Math.min(face.px - x, r.w + pad * 2), h = Math.min(face.py - y, r.h + pad * 2);
    if (w <= 0 || h <= 0) return;
    sinkCv.width = w; sinkCv.height = h;
    const sg = sinkCv.getContext('2d');
    sg.clearRect(0, 0, w, h);
    sg.drawImage(face.cv, x, y, w, h, 0, 0, w, h);
    g.save();
    g.beginPath(); g.rect(x, y, w, h + SINK + 4); g.clip();
    g.clearRect(x, y, w, h + SINK + 4);
    backPlate(g, face.px, face.py);
    g.fillStyle = UI.INK;
    UI.rr(g, r.x, r.y + SINK + 2, r.w, r.h, 14); g.fill();      /* the side it sinks into */
    g.drawImage(sinkCv, x, y + SINK);
    g.restore();
  }

  function paintBar() {
    const g = bar.g;
    UI.clear(g, BARW, BARH);
    backPlate(g, BARW, BARH);
    for (const r of BHOT) {
      const hot = hotId === r.id;
      const id = r.id;
      let on = false, col = UI.LIME, dis = false;
      const lk = locked();
      if (id === 'play') { on = transport.playing; dis = lk; }
      else if (id === 'generate') { on = !lk; dis = lk && watchT <= 0; }
      else if (id === 'prev') dis = hpos <= 0;
      else if (id === 'next') dis = hpos >= history.length - 1;
      else if (id.startsWith('page:')) { on = page === id.slice(5); col = UI.LIME; }
      UI.key(g, r.x, r.y, r.w, r.h, { on, hot, col, disabled: dis });
      const cy = r.y + r.h / 2 + (hot && !dis ? -1 : 0);
      if (id === 'generate' && lk) {
        /* somebody else has it: say who, until they stop */
        const who = String((net.name && net.name(owner)) || 'QUELQU’UN').toUpperCase().slice(0, 14);
        UI.word(g, 'SPECTATEUR', r.x + r.w / 2, cy - 18, { size: 22, track: 0.2, colour: watchT > 0 ? UI.HOT : UI.MUT });
        UI.word(g, who + ' PLAYS', r.x + r.w / 2, cy + 18, { size: 20, track: 0.12, colour: UI.INK, max: r.w - 20 });
      } else if (id === 'generate') {
        icon(g, 'generate', r.x + 56, cy, 42, { colour: UI.INK, width: 2.2 });
        UI.word(g, 'GÉNÉRER', r.x + r.w / 2 + 32, cy, { size: 27, track: 0.18 });
      } else if (id.startsWith('page:')) {
        const n = id.slice(5);
        icon(g, PAGE_IC[n], r.x + r.w / 2, cy - 18, 40, { colour: UI.INK, width: 2.2, alpha: dis ? .4 : 1 });
        UI.word(g, PAGE_FR[n] || n, r.x + r.w / 2, cy + 40, { size: 19, track: 0.1 });
      } else {
        const ic = id === 'play' ? (transport.playing ? 'stop' : 'play') : id;
        icon(g, ic, r.x + r.w / 2, cy, 46, { colour: UI.INK, width: 2.2, alpha: dis ? .4 : 1 });
      }
    }
    sinkPressed(bar);
    bar.tex.needsUpdate = true;
  }

  /* ---- the pages --------------------------------------------------- */
  function faderCol(id) {
    if (/accent|kick|dist/.test(id)) return UI.HOT;
    if (/slide|hat|del|deltime/.test(id)) return UI.CY;
    if (/variation|rev/.test(id)) return UI.VIO;
    return UI.LIME;
  }

  function vfader(list, id, x, y, w, h) {
    const f = FADERS[id];
    box(list, id, x, y, w, h, () => {}, {
      drag: (u, v) => {
        const n = clamp(1 - (v - y - 12) / (h - 24), 0, 1);
        setParam(id, n);
      }
    });
  }
  function hfaderR(list, id, x, y, w, h) {
    box(list, id, x, y, w, h, () => {}, {
      drag: u => setParam(id, clamp((u - x - 12) / (w - 24), 0, 1))
    });
  }
  function padR(list, id, xid, yid, x, y, w, h) {
    box(list, id, x, y, w, h, () => {}, {
      drag: (u, v) => {
        setParam(xid, clamp((u - x) / w, 0, 1));
        setParam(yid, clamp(1 - (v - y) / h, 0, 1));
      }
    });
  }

  function setParam(id, n) {
    const f = FADERS[id];
    let v = toVal(f, clamp(n, 0, 1));
    if (f.step) v = Math.round(v / f.step) * f.step;
    P[id] = v;
    if (id in Bass.P) Bass.set(id, v);
    if (GEN_IDS.includes(id)) reshape();
    paint();
  }

  /* the mixer asks for big knobs and no numbers: o = { knob, bare } */
  function drawV(g, id, x, y, w, h, o = {}) {
    const f = FADERS[id];
    UI.fader(g, x, y, w, h, toNorm(f, P[id]), { hot: hotId === id, col: faderCol(id), knob: o.knob || 1 });
    UI.word(g, f.label, x + w / 2, o.labelY !== undefined ? o.labelY : y - 30, { size: 22, track: 0.18 });
    if (!o.bare) UI.word(g, f.fmt(P[id]), x + w / 2, y + h + 32, { size: 24, track: 0.1, colour: UI.MUT });
  }
  function drawH(g, id, x, y, w, h, o = {}) {
    const f = FADERS[id];
    icon(g, ICON_OF[id] || 'lfo', x - 48, y + h / 2, 40, { colour: UI.INK, width: 2.4 });
    UI.hfader(g, x, y, w, h, toNorm(f, P[id]), { hot: hotId === id, col: faderCol(id), knob: o.knob || 1 });
    UI.word(g, f.label, x + 6, y - 18, { size: 22, track: 0.18, align: 'left' });
    if (!o.bare) UI.word(g, f.fmt(P[id]), x + w - 6, y - 18, { size: 24, track: 0.1, colour: UI.MUT, align: 'right' });
  }
  const MIXK = { knob: 2.3, bare: true };
  const DRMK = { knob: 1.7 };

  /* the mute, solo and clear keys, shared by the mixer and the drums */
  function clearSolos() { for (const c of Bass.CHANNELS) Bass.SOLO[c] = false; Bass.apply(); paint(); }
  function muteKey(g, ch, x, y, w, h, pre = 'm:') {
    const pwr = ch === 'del' || ch === 'rev' || ch === 'dist';
    UI.key(g, x, y, w, h, { on: pwr ? !Bass.MUTE[ch] : Bass.MUTE[ch], hot: hotId === pre + ch,
                            r: 13, col: pwr ? UI.LIME : UI.HOT });
    UI.word(g, pwr ? 'ON' : 'M', x + w / 2, y + h / 2, pwr ? { size: 19, track: 0.14 } : { size: 30, track: 0, halo: false });
  }
  function soloKey(g, ch, x, y, w, h, pre = 's:') {
    UI.key(g, x, y, w, h, { on: Bass.SOLO[ch], hot: hotId === pre + ch, r: 13, col: UI.CY });
    UI.word(g, 'S', x + w / 2, y + h / 2, { size: 30, track: 0, halo: false });
  }
  function clearKey(g, id, x, y, w, h) {
    const anyS = Bass.CHANNELS.some(c => Bass.SOLO[c]);
    UI.key(g, x, y, w, h, { hot: hotId === id, col: UI.CY, r: 16, disabled: !anyS });
    UI.word(g, 'EFFACER', x + w / 2, y + h / 2 + (hotId === id && anyS ? -1 : 0),
            { size: 26, track: 0.22, colour: anyS ? UI.INK : UI.MUT });
  }

  /* What the line is, in the app's own words, on its own card. It is the
     only thing on these pages that is not a control, so it gets the
     right-hand third rather than being tucked into a margin. */
  function readout(g, x, y, w, h) {
    const d = describe(pattern, P.tempo);
    const cx = x + w / 2;
    UI.word(g, ROOTS[(root - 36) % 12], cx, y + 78, { size: 64, track: 0.06 });
    UI.word(g, SCALES[scaleIdx].n.toUpperCase(), cx, y + 134, { size: 22, track: 0.18, colour: UI.MUT });

    g.strokeStyle = UI.INK; g.lineWidth = 3;
    g.beginPath(); g.moveTo(x + 40, y + 170); g.lineTo(x + w - 40, y + 170); g.stroke();

    const cells = [[d.bars, 'MESURES'], [d.notes, 'NOTES'], [d.accents, 'ACCENTS'],
                   [d.slides, 'GLISSÉS'], [d.bpm, 'BPM'], [(hpos + 1) + '/' + history.length, 'PRISE']];
    cells.forEach(([v, k], i) => {
      const px = x + w * (0.27 + 0.46 * (i % 2));
      const py = y + 240 + Math.floor(i / 2) * 112;
      UI.word(g, String(v), px, py, { size: 40, track: 0.04 });
      UI.word(g, k, px, py + 36, { size: 19, track: 0.2, colour: UI.MUT });
    });
  }

  /* The sheet is 1792 x 860 and is seen from about a metre and a half,
     so it is laid out in three bands: controls on the left, more on the
     middle, and the readout card on the right. Nothing is smaller than
     about a degree of arc, which is what a Quest 2 can actually resolve. */
  const RX = 1215, RW = 520, RY = 112, RH = 596;

  /* the light desk's changes go to everybody in the room; while a level is being dragged, at most a few times a second */
  let showBy = '', showSentAt = 0, showLater = null;
  function showSend(soft) { showBy = 'YOU'; paint(); if (!together()) return; clearTimeout(showLater); const go = () => { showSentAt = performance.now(); net.act('b303:show', JSON.stringify(show.get())); }; if (soft && performance.now() - showSentAt < 150) showLater = setTimeout(go, 160); else go(); }
  const BUILD = {
    GENERATOR() {
      padR(SHOT, 'pad:groove', 'slides', 'accents', 64, 124, 392, 392);
      hfaderR(SHOT, 'notes',  110, 596, 346, 78);
      hfaderR(SHOT, 'octave', 110, 700, 346, 78);
      vfader(SHOT, 'bars',      600, 306, 150, 366);
      vfader(SHOT, 'variation', 820, 306, 150, 366);
      const GR = [-1, ...GROOVES.keys()], gx = i => 560 + ((i + 1) % 6) * 196, gy = i => 96 + Math.floor((i + 1) / 6) * 72;
      for (const i of GR) box(SHOT, 'groove:' + i, gx(i), gy(i), 186, 62, () => pickGroove(i));
      return () => {
        const g = sheet.g;
        UI.word(g, (T('b3Groove') || 'GROOVE').toUpperCase(), 260, 96, { size: 26, track: 0.24 });
        UI.pad(g, 64, 124, 392, 392, toNorm(FADERS.slides, P.slides), toNorm(FADERS.accents, P.accents),
               { hot: hotId === 'pad:groove' });
        UI.word(g, 'GLISSÉS ' + FADERS.slides.fmt(P.slides), 160, 544, { size: 21, track: 0.14, colour: UI.MUT });
        UI.word(g, 'ACCENTS ' + FADERS.accents.fmt(P.accents), 364, 544, { size: 21, track: 0.14, colour: UI.MUT });
        drawH(g, 'notes',  110, 596, 346, 78);
        drawH(g, 'octave', 110, 700, 346, 78);
        drawV(g, 'bars',      600, 306, 150, 366);
        drawV(g, 'variation', 820, 306, 150, 366);
        readout(g, RX, RY + 128, RW, RH);
        UI.word(g, tr('LIGNES DE BASSE'), 568, 72, { size: 22, track: 0.2, align: 'left', colour: UI.MUT });
        for (const i of GR) { UI.key(g, gx(i), gy(i), 186, 62, { on: groove === i, hot: hotId === 'groove:' + i, r: 15 }); UI.word(g, tr(i < 0 ? 'LIBRE' : GROOVES[i].n), gx(i) + 93, gy(i) + 31, { size: 21, track: 0.04, max: 172 }); }
      };
    },

    SYNTH() {
      padR(SHOT, 'pad:filter', 'cutoff', 'reso', 64, 136, 410, 410);
      padR(SHOT, 'pad:env', 'envmod', 'decay', 580, 136, 410, 410);
      box(SHOT, 'wave', 300, 666, 420, 108, u => Bass.setWave(u < 510 ? 'sawtooth' : 'square'));
      return () => {
        const g = sheet.g;
        UI.word(g, 'FILTRE', 269, 104, { size: 26, track: 0.24 });
        UI.pad(g, 64, 136, 410, 410, toNorm(FADERS.cutoff, P.cutoff), toNorm(FADERS.reso, P.reso),
               { hot: hotId === 'pad:filter' });
        UI.word(g, FADERS.cutoff.fmt(P.cutoff) + '   RESO ' + FADERS.reso.fmt(P.reso), 269, 582,
                { size: 21, track: 0.14, colour: UI.MUT });

        UI.word(g, 'ENVELOPPE', 785, 104, { size: 26, track: 0.24 });
        UI.pad(g, 580, 136, 410, 410, toNorm(FADERS.envmod, P.envmod), toNorm(FADERS.decay, P.decay),
               { hot: hotId === 'pad:env', col: UI.VIO });
        UI.word(g, 'ENV ' + FADERS.envmod.fmt(P.envmod) + '   DECAY ' + FADERS.decay.fmt(P.decay), 785, 582,
                { size: 21, track: 0.14, colour: UI.MUT });

        icon(g, 'cognote', 240, 720, 46, { colour: UI.INK, width: 2.4 });
        UI.seg(g, 300, 666, 420, 108, ['SCIE', 'CARRÉ'], Bass.waveType === 'square' ? 1 : 0);
        readout(g, RX, RY, RW, RH);
      };
    },

    MIXER() {
      const strips = [
        ['volume', 'bass'], ['kickvol', 'kick'], ['hatvol', 'hat'],
        ['delsend', 'del'], ['revsend', 'rev'], ['distlevel', 'dist']
      ];
      const sx = i => 72 + i * 158;
      /* M on top of each fader, S under it, CLEAR in the corner */
      strips.forEach(([id, ch], i) => {
        box(SHOT, 's:' + ch, sx(i) + 35, 634, 56, 58, () => { Bass.SOLO[ch] = !Bass.SOLO[ch]; Bass.apply(); paint(); });
        vfader(SHOT, id, sx(i), 200, 126, 400);
        box(SHOT, 'm:' + ch, sx(i) + 35, 122, 56, 56, () => { Bass.MUTE[ch] = !Bass.MUTE[ch]; Bass.apply(); paint(); });
      });
      box(SHOT, 'soloclear', 1450, 752, 270, 80, clearSolos);
      hfaderR(SHOT, 'deltime',   1120, 150, 600, 84);
      hfaderR(SHOT, 'revamt',    1120, 300, 600, 84);
      hfaderR(SHOT, 'distdrive', 1120, 450, 600, 84);
      hfaderR(SHOT, 'distcolor', 1120, 600, 600, 84);
      return () => {
        const g = sheet.g;
        strips.forEach(([id, ch], i) => {
          const x = sx(i), quiet = !Bass.aud(ch);
          muteKey(g, ch, x + 35, 122, 56, 56);
          if (Bass.SAFE[ch]) UI.word(g, 'PROTÉGÉ', x + 63, 196, { size: 15, track: 0.18, colour: UI.MUT });
          g.save(); g.globalAlpha = quiet ? 0.42 : 1;
          drawV(g, id, x, 200, 126, 400, { ...MIXK, labelY: 98 });
          g.restore();
          soloKey(g, ch, x + 35, 634, 56, 58);
        });
        clearKey(g, 'soloclear', 1450, 752, 270, 80);
        drawH(g, 'deltime',   1120, 150, 600, 84, MIXK);
        drawH(g, 'revamt',    1120, 300, 600, 84, MIXK);
        drawH(g, 'distdrive', 1120, 450, 600, 84, MIXK);
        drawH(g, 'distcolor', 1120, 600, 600, 84, MIXK);
      };
    },

    DRUMS() {
      const ROW0 = 168, STEP = 82, FH = 56;
      const col = (ids, x) => ids.forEach((id, i) => hfaderR(SHOT, id, x, ROW0 + i * STEP, 690, FH));
      col(KICK_IDS, 150); col(HAT_IDS, 1000);
      /* tap a heading to hear that drum once, playing or not */
      const hit = fn => () => { Bass.init(); Bass.resume(); fn(Bass.now() + .02); };
      box(SHOT, 'aud:kick', 560, 24, 280, 64, hit(Bass.kick));
      box(SHOT, 'aud:hat', 1300, 24, 280, 64, hit(Bass.hat));
      /* along the bottom: mute and solo for each drum, CLEAR in the corner */
      const MY = 760, MH = 72;
      for (const [ch, x] of [['kick', 150], ['hat', 1000]]) {
        box(SHOT, 'dm:' + ch, x, MY, 72, MH, () => { Bass.MUTE[ch] = !Bass.MUTE[ch]; Bass.apply(); paint(); });
        box(SHOT, 'ds:' + ch, x + 88, MY, 72, MH, () => { Bass.SOLO[ch] = !Bass.SOLO[ch]; Bass.apply(); paint(); });
      }
      box(SHOT, 'dsoloclear', 1450, MY, 270, MH, clearSolos);
      return () => {
        const g = sheet.g;
        const head = (id, label, x) => {
          UI.key(g, x, 24, 280, 64, { hot: hotId === id, r: 14 });
          UI.word(g, label, x + 140, 56, { size: 24, track: 0.2 });
        };
        head('aud:kick', '▶ KICK', 560);
        head('aud:hat', '▶ HATS', 1300);
        KICK_IDS.forEach((id, i) => drawH(g, id, 150, ROW0 + i * STEP, 690, FH, DRMK));
        HAT_IDS.forEach((id, i) => drawH(g, id, 1000, ROW0 + i * STEP, 690, FH, DRMK));
        for (const [ch, x, name] of [['kick', 150, 'KICK'], ['hat', 1000, 'HATS']]) {
          muteKey(g, ch, x, MY, 72, MH, 'dm:');
          soloKey(g, ch, x + 88, MY, 72, MH, 'ds:');
          UI.word(g, name, x + 180, MY + MH / 2, { size: 20, track: 0.2, colour: UI.MUT, align: 'left' });
        }
        clearKey(g, 'dsoloclear', 1450, MY, 270, MH);
      };
    },

    SETUP() {
      box(SHOT, 'rootdn', 70, 140, 96, 96, () => { root = 36 + ((root - 36 + 11) % 12); reshape(); paint(); });
      box(SHOT, 'rootup', 560, 140, 96, 96, () => { root = 36 + ((root - 36 + 1) % 12); reshape(); paint(); });
      box(SHOT, 'scaledn', 70, 286, 96, 96, () => { scaleIdx = (scaleIdx + NSC - 1) % NSC; reshape(); paint(); });
      box(SHOT, 'scaleup', 560, 286, 96, 96, () => { scaleIdx = (scaleIdx + 1) % NSC; reshape(); paint(); });
      hfaderR(SHOT, 'tempo', 110, 480, 900, 90);
      box(SHOT, 'quirks', 110, 660, 380, 96, u => Bass.setQuirks(u < 300));
      box(SHOT, 'style',  620, 660, 400, 96, () => {
        if (!STYLE) return;
        styleOn = !styleOn;
        try { localStorage.setItem('b303libon', styleOn ? '1' : '0'); } catch (_) {}
        reshape(); paint();
      });
      box(SHOT, 'backing', 110, 790, 900, 60, () => {}, {
        drag: u => {
          backing = clamp((u - 110 - 12) / (900 - 24), 0, 1);
          try { localStorage.setItem('b303vrbacking', backing.toFixed(3)); } catch (_) {}
          paintRoll(); paint();
        }
      });
      box(SHOT, 'laysave', RX, 752, 250, 84, () => saveLayout());
      box(SHOT, 'layload', RX + RW - 250, 752, 250, 84, () => loadLayout());
      return () => {
        const g = sheet.g;
        icon(g, 'root', 34, 188, 40, { colour: UI.INK, width: 2.4 });
        UI.key(g, 70, 140, 96, 96, { hot: hotId === 'rootdn', r: 14 });
        UI.word(g, '\u2039', 118, 188, { size: 44, track: 0 });
        UI.word(g, ROOTS[(root - 36) % 12], 363, 188, { size: 54, track: 0.1 });
        UI.key(g, 560, 140, 96, 96, { hot: hotId === 'rootup', r: 14 });
        UI.word(g, '\u203a', 608, 188, { size: 44, track: 0 });

        icon(g, 'scale', 34, 334, 40, { colour: UI.INK, width: 2.4 });
        UI.key(g, 70, 286, 96, 96, { hot: hotId === 'scaledn', r: 14 });
        UI.word(g, '\u2039', 118, 334, { size: 44, track: 0 });
        UI.word(g, SCALES[scaleIdx].n.toUpperCase(), 363, 334, { size: 24, track: 0.14 });
        UI.key(g, 560, 286, 96, 96, { hot: hotId === 'scaleup', r: 14 });
        UI.word(g, '\u203a', 608, 334, { size: 44, track: 0 });

        drawH(g, 'tempo', 110, 480, 900, 90);

        UI.word(g, '303 QUIRKS', 300, 634, { size: 20, track: 0.2, colour: UI.MUT });
        UI.seg(g, 110, 660, 380, 96, ['ON', 'ARRÊT'], Bass.QUIRKS ? 0 : 1);
        UI.word(g, 'STYLE', 820, 634, { size: 20, track: 0.2, colour: UI.MUT });
        UI.key(g, 620, 660, 400, 96, { on: styleOn, hot: hotId === 'style', r: 14, disabled: !STYLE });
        UI.word(g, STYLE ? (styleOn ? 'MES TÉLÉCHARGEMENTS' : 'ARRÊT') : 'RIEN D’APPRIS', 820, 708,
                { size: 21, track: 0.16, colour: STYLE ? UI.INK : UI.MUT });
        readout(g, RX, RY, RW, RH);

        UI.word(g, 'FOND DES PANNEAUX', 116, 778, { size: 18, track: 0.2, colour: UI.MUT, align: 'left' });
        UI.word(g, Math.round(backing * 100) + '%', 1004, 778, { size: 20, track: 0.1, colour: UI.MUT, align: 'right' });
        UI.hfader(g, 110, 790, 900, 60, backing, { hot: hotId === 'backing', col: UI.LIME });

        UI.word(g, layoutMsg ? 'LAYOUT \u00b7 ' + layoutMsg : 'MA DISPOSITION', RX + RW / 2, 732,
                { size: 20, track: 0.2, colour: layoutMsg ? UI.INK : UI.MUT });
        UI.key(g, RX, 752, 250, 84, { hot: hotId === 'laysave', r: 14 });
        UI.word(g, 'SAUVER', RX + 125, 794, { size: 26, track: 0.2 });
        UI.key(g, RX + RW - 250, 752, 250, 84, { hot: hotId === 'layload', r: 14, disabled: !hasLayout() });
        UI.word(g, 'CHARGER', RX + RW - 125, 794, { size: 26, track: 0.2, colour: hasLayout() ? UI.INK : UI.MUT });
      };
    },
    /* THE LIGHT DESK: one strip per kind of light, on/off, its colour, its mode, its level; along the foot: always on, blackout,
       all on, surprise, and a line saying what is on and who last touched it. Anybody may play it; everybody sees the same. */
    LIGHTS() {
      const X0 = 50, CW = 211, Y0 = 108;
      CH.forEach((k, i) => {
        const x = X0 + i * CW, w = CW - 14;
        box(SHOT, 'ls:' + k + ':on', x, Y0 + 44, w, 78, () => { const q = show.state[k]; q.on = q.on ? 0 : 1; showSend(); });
        SHOW_COLS.forEach((c, j) => box(SHOT, 'ls:' + k + ':c:' + j, x + (j % 3) * (w / 3) + 3, Y0 + 136 + Math.floor(j / 3) * 52, w / 3 - 6, 46, () => { const q = show.state[k]; q.c = c; q.on = 1; showSend(); }));
        box(SHOT, 'ls:' + k + ':m', x, Y0 + 300, w, 70, () => { const q = show.state[k]; q.m = (q.m + 1) % SHOW_MODES[k].length; q.on = 1; showSend(); });
        box(SHOT, 'ls:' + k + ':v', x + w / 2 - 44, Y0 + 386, 88, 250, () => {}, { drag: (u, v) => { show.state[k].v = clamp(1 - (v - Y0 - 396) / 230, 0, 1); showSend(true); } });
      });
      const FY = 770;
      box(SHOT, 'ls:always', 50, FY, 280, 72, () => { show.state.always = show.state.always ? 0 : 1; showSend(); });
      box(SHOT, 'ls:black', 350, FY, 230, 72, () => { for (const k of CH) show.state[k].on = 0; showSend(); });
      box(SHOT, 'ls:all', 600, FY, 200, 72, () => { for (const k of CH) if (k !== 'theme') show.state[k].on = 1; showSend(); });
      box(SHOT, 'ls:rand', 820, FY, 230, 72, () => { for (const k of CH) { const q = show.state[k]; q.on = k === 'theme' ? q.on : Math.random() < .6 ? 1 : 0; q.c = SHOW_COLS[Math.floor(Math.random() * SHOW_COLS.length)]; q.m = Math.floor(Math.random() * SHOW_MODES[k].length); q.v = .45 + Math.random() * .5; } showSend(); });
      return () => {
        const g = sheet.g, S = show.state, hueRGB = h => { const f = q => { const c = .5 + .5 * Math.cos(Math.PI * 2 * (h + q)); return Math.round(255 * Math.min(1, Math.pow(c, 1.5) * 1.35)); }; return `rgb(${f(0)},${f(.33)},${f(.67)})`; };
        /* a dark desk under the strips */
        g.fillStyle = '#0d0e14'; UI.rr(g, 30, 92, SHW - 60, SHH - 110, 28); g.fill();
        const glow = (x, y, w, h, c, a = 1) => { g.save(); g.shadowColor = c; g.shadowBlur = 26 * a; g.fillStyle = c; UI.rr(g, x, y, w, h, 16); g.fill(); g.restore(); };
        CH.forEach((k, i) => {
          const x = X0 + i * CW, w = CW - 14, q = S[k], cc = q.c < 0 ? null : hueRGB(q.c), on = !!q.on, hot = id => hotId === 'ls:' + k + id;
          UI.word(g, CH_NAME[k], x + w / 2, Y0 + 22, { size: 22, track: .18, colour: on ? '#ffffff' : '#7d8190', halo: false });
          /* the big on pad */
          if (on) { if (cc) glow(x, Y0 + 44, w, 78, cc); else { const lg = g.createLinearGradient(x, 0, x + w, 0); ['#ff3b5c', '#ffb21a', '#37d67a', '#22b8ff', '#a64dff'].forEach((c, j) => lg.addColorStop(j / 4, c)); g.save(); g.shadowColor = '#ffffff'; g.shadowBlur = 18; g.fillStyle = lg; UI.rr(g, x, Y0 + 44, w, 78, 16); g.fill(); g.restore(); } }
          else { g.fillStyle = hot(':on') ? '#2a2d3a' : '#1c1e28'; UI.rr(g, x, Y0 + 44, w, 78, 16); g.fill(); }
          UI.word(g, on ? 'ON' : 'OFF', x + w / 2, Y0 + 84, { size: 30, track: .2, colour: on ? '#0d0e14' : '#9aa0b4', halo: false });
          /* the colours: rainbow first */
          SHOW_COLS.forEach((c, j) => { const bx = x + (j % 3) * (w / 3) + 3, by = Y0 + 136 + Math.floor(j / 3) * 52, bw = w / 3 - 6, sel = q.c === c;
            if (c < 0) { const lg = g.createLinearGradient(bx, 0, bx + bw, 0); ['#ff3b5c', '#ffe14a', '#37d67a', '#22b8ff', '#a64dff'].forEach((cl, n) => lg.addColorStop(n / 4, cl)); g.fillStyle = lg; } else g.fillStyle = hueRGB(c);
            g.globalAlpha = k === 'theme' ? .25 : sel ? 1 : .55; UI.rr(g, bx, by, bw, 46, 10); g.fill(); g.globalAlpha = 1;
            if (sel && k !== 'theme') { g.strokeStyle = '#ffffff'; g.lineWidth = 4; UI.rr(g, bx - 2, by - 2, bw + 4, 50, 12); g.stroke(); } });
          /* the mode */
          g.fillStyle = hot(':m') ? '#2e3242' : '#1f2230'; UI.rr(g, x, Y0 + 300, w, 70, 14); g.fill();
          UI.word(g, SHOW_MODES[k][q.m] || '', x + w / 2, Y0 + 336, { size: 22, track: .12, colour: '#e8ecff', halo: false, max: w - 16 });
          UI.word(g, '◂ MODE ▸', x + w / 2, Y0 + 360, { size: 12, track: .3, colour: '#6d7287', halo: false });
          /* the level: a glowing column */
          const fx = x + w / 2 - 22, fy = Y0 + 396, fh = 230; g.fillStyle = '#1a1c26'; UI.rr(g, fx, fy, 44, fh, 22); g.fill();
          const lv = fh * q.v; if (lv > 2) { const lg = g.createLinearGradient(0, fy + fh, 0, fy + fh - lv); lg.addColorStop(0, cc || '#ff3b5c'); lg.addColorStop(1, cc ? '#ffffff' : '#22b8ff'); g.save(); if (on) { g.shadowColor = cc || '#22b8ff'; g.shadowBlur = 18; } g.globalAlpha = on ? 1 : .35; g.fillStyle = lg; UI.rr(g, fx, fy + fh - lv, 44, lv, 22); g.fill(); g.restore(); }
          g.fillStyle = '#ffffff'; g.beginPath(); g.arc(fx + 22, fy + fh - lv, hot(':v') ? 26 : 22, 0, 7); g.fill();
          UI.word(g, Math.round(q.v * 100) + '%', x + w / 2, fy + fh + 28, { size: 18, track: .1, colour: '#9aa0b4', halo: false });
        });
        const FY = 770, foot = (id, x, w, label, on, col) => { if (on) glow(x, FY, w, 72, col, .8); else { g.fillStyle = hotId === id ? '#2e3242' : '#1f2230'; UI.rr(g, x, FY, w, 72, 16); g.fill(); } UI.word(g, label, x + w / 2, FY + 37, { size: 22, track: .18, colour: on ? '#0d0e14' : '#e8ecff', halo: false }); };
        foot('ls:always', 50, 280, S.always ? 'ALWAYS ON' : 'WITH THE MUSIC', !!S.always, '#ffe14a');
        foot('ls:black', 350, 230, 'BLACKOUT', false); foot('ls:all', 600, 200, 'ALL ON', false); foot('ls:rand', 820, 230, 'SURPRISE ✦', false);
        const onl = show.onNames(); UI.word(g, onl.length ? 'ON: ' + onl.join(' · ') : 'ALL LIGHTS OFF', 1700, FY + 26, { size: 18, track: .1, colour: '#e8ecff', halo: false, align: 'right', max: 600 });
        UI.word(g, showBy ? 'LAST CHANGED BY ' + String(showBy).toUpperCase() : 'ANYBODY CAN PLAY THE LIGHTS', 1700, FY + 54, { size: 15, track: .16, colour: '#7d8190', halo: false, align: 'right', max: 600 });
      };
    },
  };

  function paintPane(name) {
    const pn = panes[name];
    if (!pn || !pn.draw) return;
    sheet = pn; SHOT = pn.hot;          /* BUILD's closures read these */
    const g = pn.g;
    const shut = hotFace === pn && hotId === 'close:' + name;
    UI.clear(g, SHW, SHH);
    backPlate(g, SHW, SHH);
    UI.word(g, PAGE_FR[name] || name, 56, 52, { size: 28, track: 0.42, colour: UI.MUT, align: 'left' });
    UI.key(g, SHW - 110, 24, 70, 70, { hot: shut, col: UI.HOT, r: 18 });
    const cx = SHW - 75, cy = 59 + (shut ? -1 : 0);
    g.strokeStyle = UI.INK; g.lineWidth = 4; g.lineCap = 'round';
    g.beginPath(); g.moveTo(cx - 13, cy - 13); g.lineTo(cx + 13, cy + 13);
    g.moveTo(cx + 13, cy - 13); g.lineTo(cx - 13, cy + 13); g.stroke();
    pn.draw();
    sinkPressed(pn);
    pn.tex.needsUpdate = true;
  }
  function paintSheet() { for (const n of open) paintPane(n); }
  function paint() { paintBar(); paintMachine(); paintSheet(); paintRack(); }

  /* ---- the four slots ----------------------------------------------- */

  let slots = Slots.load();
  let slotMsg = new Array(Slots.N).fill('');   /* a word under a slot, briefly */
  let msgT = new Array(Slots.N).fill(0);
  const says = (i, m) => { slotMsg[i] = m; msgT[i] = 2.6; paintRack(); };

  const SCALE_SHORT = ['PENT', 'PHRY', 'MIN', 'PH.D', 'H.MIN'];
  const noteName = n => ROOTS[((n % 12) + 12) % 12] + (Math.floor(n / 12) - 1);

  /* What is in the instrument right now, as a thing a slot can hold. */
  function takeNow() {
    const st = snapshot();
    delete st.playing; delete st.pos;
    st.bars = Math.max(1, Math.round(pattern.length / BAR));
    st.bpm = P.tempo;
    st.when = Date.now();
    if (seed.imported && seed.__steps) st.steps = seed.__steps;
    return Slots.clean(st);
  }

  /* The picture a slot shows is worked out once, when it is filled, and
     kept on the slot. Rebuilding four takes every time the rack repaints
     would be four calls to resolve for nothing. */
  function drawnFor(sl) {
    if (!sl) return [];
    if (!sl.__sk) {
      try { sl.__sk = Slots.sketch(sl.steps ? sl : null, patternOf(sl)); }
      catch (_) { sl.__sk = []; }
    }
    return sl.__sk;
  }

  function dropInto(i, take) {
    if (i < 0 || i >= Slots.N) return false;
    take = Slots.clean(take);        /* whatever came in, checked once here */
    if (!take) return false;
    slots[i] = take;
    drawnFor(take);
    Slots.save(slots);
    says(i, 'GARDÉ');
    return true;
  }

  function recall(i) {
    const sl = slots[i];
    if (!sl) return false;
    apply({ ...sl, playing: transport.playing, pos: Math.round(transport.view.pos) });
    says(i, 'UP');
    return true;
  }

  function clearSlot(i) {
    if (!slots[i]) return false;
    slots[i] = null;
    Slots.save(slots);
    paintRack();
    return true;
  }

  /* ---- the chain ----------------------------------------------------
     Up to four lines, dragged in from a slot or straight off the roll,
     played one after another as a single loop. PLAY CHAIN puts it on the
     transport at the top of the next bar; Generate, a slot or the history
     takes you back to one line. */
  let chain = Slots.loadChain();
  let litLink = -1;
  const chainPattern = () => {
    const out = [];
    for (const c of chain) if (c) { try { out.push(...patternOf(c)); } catch (_) {} }
    return out;
  };
  function playChain(on = !chainOn) {
    if (on && !claim()) return chainOn;
    const pat = on ? chainPattern() : [];
    chainOn = !!(on && pat.length);
    pattern = chainOn ? pat : resolve(seed, root, sci(), Q(), style());
    transport.setPattern(pattern, true);
    if (chainOn && !transport.playing) { Bass.init(); transport.play(); }
    rollDirty = true;
    paint();
    return chainOn;
  }
  function chainPut(c, take) {
    if (c < 0 || c >= Slots.CHAIN_N) return false;
    take = Slots.clean(take);
    if (!take) return false;
    chain[c] = take; drawnFor(take);
    Slots.saveChain(chain);
    if (chainOn) playChain(true);
    paintRack();
    return true;
  }
  function chainClear(c) {
    if (c === undefined) chain = new Array(Slots.CHAIN_N).fill(null);
    else chain[c] = null;
    Slots.saveChain(chain);
    if (chainOn) playChain(chain.some(Boolean));
    paintRack();
  }

  /* The notes a slot holds, built back out of what it kept. */
  function patternOf(sl) {
    if (!sl) return [];
    if (sl.steps) return sl.steps;
    const sd = makeSeed(sl.key);
    if (sl.sty) sd.sty = sl.sty;
    const Qs = {};
    for (const k of GEN_IDS) Qs[k] = sl.p && typeof sl.p[k] === 'number' ? sl.p[k] : FADERS[k].def;
    return resolve(sd, sl.root, SCALES[Math.min(sl.scale, SCALES.length - 1)].i, Qs, sl.sty || null);
  }

  /* ---- out to a file, and back in ------------------------------------ */

  function saveSlot(i) {
    const sl = slots[i];
    if (!sl || !saveFile) return;
    let pat;
    try { pat = patternOf(sl); } catch (_) { pat = []; }
    if (!pat.length) { says(i, 'VIDE'); return; }
    const bytes = Midi.write(pat, { bpm: sl.bpm, name: 'BASSLINER303 ' + (i + 1) });
    const name = Midi.filename(sl.bpm, sl.bars);
    /* onto the shelf now, headset or not: that is the save you can use
       straight away, OPEN in the headset picks from it */
    const kept = Shelf.put(name, bytes);
    says(i, kept ? 'SAUVÉ' : 'PLUS DE PLACE');
    /* and the copy on disk, which the browser writes now outside the
       headset and on the way out inside it */
    Promise.resolve(saveFile(name, bytes)).then(ok => {
      if (!kept) says(i, ok === false ? 'NO' : filesNow() ? 'SAUVÉ' : 'EN SORTANT');
    }).catch(() => { if (!kept) says(i, 'NO'); });
  }

  /* A file, once it has been chosen, into a slot. Split out from the
     picking so a test can hand it a file without a picker, and so the
     reading and the clamping happen in one place either way. */
  function openFileInto(i, file) {
    if (!file || !file.bytes) { says(i, ''); return false; }
    let got;
    try { got = Midi.read(file.bytes); }
    catch (e) { says(i, 'PAS DU MIDI'); return false; }
    const take = Slots.clean({
      steps: got.steps,
      name: String(file.name || '').replace(/\.midi?$/i, '').slice(0, 20),
      root, scale: scaleIdx,
      bpm: got.bpm,
      p: { ...P, tempo: got.bpm, bars: got.bars },
      wave: Bass.waveType, quirks: Bass.QUIRKS,
      mute: { ...Bass.MUTE }, solo: { ...Bass.SOLO },
      sky: sky.mode,
      when: Date.now(),
    });
    if (!take) { says(i, 'VIDE'); return false; }
    /* a file brought in from disk goes on the shelf too, so it is there
       to open next time you are in the headset */
    if (file.fromDisk) Shelf.put(file.name, file.bytes);
    slots[i] = take;
    Slots.save(slots);
    says(i, 'IN');
    return true;
  }

  /* OPEN: outside the headset, the normal picker. Inside, the shelf, as a
     list on the rack itself — no waiting for the way out. */
  let picking = -1, shelfPage = 0;
  const SHELF_ROWS = 7;

  function openInto(i) {
    if (!filesNow()) { picking = i; shelfPage = 0; setRackMode(); paintRack(); return; }
    if (!pickFile) return;
    says(i, 'PICK…');
    Promise.resolve(pickFile())
      .then(file => openFileInto(i, file ? { ...file, fromDisk: true } : file))
      .catch(() => says(i, 'NO'));
  }
  function shelfPick(k) {
    const i = picking;
    picking = -1; setRackMode();
    const f = Shelf.get(k);
    if (f) openFileInto(i, f); else says(i, 'DISPARU');
    paintRack();
  }
  function shelfCancel() { picking = -1; setRackMode(); paintRack(); }

  /* ---- the rack, drawn ------------------------------------------------ */

  const SLOT_W = 300, SLOT_H = 236, SLOT_GX = 20, SLOT_GY = 20, SLOT_X0 = 22, SLOT_Y0 = 62;
  const slotBox = i => ({
    x: SLOT_X0 + (i % 4) * (SLOT_W + SLOT_GX),
    y: SLOT_Y0 + ((i / 4) | 0) * (SLOT_H + SLOT_GY),
    w: SLOT_W, h: SLOT_H,
  });
  /* the chain, under the slots: four links in a row */
  const CHAIN_Y = SLOT_Y0 + 2 * SLOT_H + SLOT_GY + 66, CHAIN_H = 150;
  const chainBox = c => ({ x: SLOT_X0 + c * (SLOT_W + SLOT_GX), y: CHAIN_Y, w: SLOT_W, h: CHAIN_H });

  let overSlot = -1;              /* the slot a dragged take is hovering */
  let overChain = -1;             /* or the link of the chain */
  let fromSlot = -1;              /* where the card in your hand came from */

  /* The rack's hit list is either the four slots or the shelf list. */
  function setRackMode() {
    RHOT.length = 0;
    if (picking < 0) for (let i = 0; i < Slots.N; i++) {
      const b = slotBox(i);
      box(RHOT, 'slot:' + i, b.x, b.y, b.w, b.h, () => recall(i));
    }
    if (picking < 0) for (let c = 0; c < Slots.CHAIN_N; c++) {
      const b = chainBox(c);
      box(RHOT, 'link:' + c, b.x, b.y, b.w, b.h, () => {});
    }
  }

  function paintShelf(g) {
    const files = Shelf.list();
    const pages = Math.max(1, Math.ceil(files.length / SHELF_ROWS));
    shelfPage = Math.min(shelfPage, pages - 1);
    UI.word(g, 'OUVRIR DANS ' + (picking + 1), SLOT_X0, 32, { size: 26, track: 0.3, align: 'left', colour: UI.INK });
    UI.word(g, 'SAUVÉ DANS CE NAVIGATEUR', RACKW - SLOT_X0, 32,
            { size: 21, track: 0.16, align: 'right', colour: UI.MUT });
    if (!files.length) {
      UI.word(g, 'RIEN SUR L’ÉTAGÈRE', RACKW / 2, 250, { size: 26, track: 0.2, colour: UI.MUT });
      UI.word(g, 'SAUVE UNE CASE, OU OUVRE UN FICHIER', RACKW / 2, 300, { size: 21, track: 0.16, colour: UI.MUT });
      UI.word(g, 'UNE FOIS HORS DU CASQUE', RACKW / 2, 336, { size: 21, track: 0.16, colour: UI.MUT });
    }
    const rh = 70, y0 = 66;
    for (let r = 0; r < SHELF_ROWS; r++) {
      const k = shelfPage * SHELF_ROWS + r, f = files[k];
      if (!f) break;
      const y = y0 + r * (rh + 8);
      key(g, 'shelf:' + k, SLOT_X0, y, RACKW - 2 * SLOT_X0, rh,
          f.name.replace(/\.midi?$/i, '').toUpperCase().slice(0, 34), () => shelfPick(k));
    }
    const by = RACKH - 86;
    key(g, 'shelfcancel', SLOT_X0, by, 220, 64, 'ANNULER', shelfCancel);
    if (pages > 1) {
      key(g, 'shelfprev', RACKW - SLOT_X0 - 300, by, 120, 64, '\u2039',
          () => { shelfPage = (shelfPage + pages - 1) % pages; setRackMode(); paintRack(); });
      UI.word(g, (shelfPage + 1) + '/' + pages, RACKW - SLOT_X0 - 150, by + 32,
              { size: 22, track: 0.1, colour: UI.MUT });
      key(g, 'shelfnext', RACKW - SLOT_X0 - 120, by, 120, 64, '\u203a',
          () => { shelfPage = (shelfPage + 1) % pages; setRackMode(); paintRack(); });
    }
  }

  function paintRack() {
    const g = rack.g;
    UI.clear(g, RACKW, RACKH);
    backPlate(g, RACKW, RACKH);
    if (picking >= 0) { paintShelf(g); rack.tex.needsUpdate = true; return; }

    UI.word(g, 'GARDER', SLOT_X0, 32, { size: 26, track: 0.34, align: 'left', colour: UI.MUT });
    UI.word(g, 'GLISSE UNE LIGNE DU ROULEAU, OU UNE CASE DANS LA CHAÎNE', RACKW - SLOT_X0, 32,
            { size: 21, track: 0.16, align: 'right', colour: UI.MUT });

    for (let i = 0; i < Slots.N; i++) {
      const b = slotBox(i), sl = slots[i];
      const live = overSlot === i;
      const hot = hotId === 'slot:' + i;

      /* the slot itself: a card when it holds something, a dashed hole
         when it does not */
      UI.rr(g, b.x, b.y, b.w, b.h, 22);
      if (sl) {
        g.fillStyle = UI.INK; g.globalAlpha = 1;
        g.save(); g.translate(0, 7); UI.rr(g, b.x, b.y, b.w, b.h, 22); g.fill(); g.restore();
        UI.rr(g, b.x, b.y, b.w, b.h, 22);
        g.fillStyle = UI.WHITE; g.fill();
        g.strokeStyle = UI.INK; g.lineWidth = live ? 7 : 3; g.stroke();
      } else {
        g.setLineDash([13, 11]);
        g.strokeStyle = live ? UI.INK : UI.LINE;
        g.lineWidth = live ? 7 : 4;
        g.stroke();
        g.setLineDash([]);
      }

      const n = String(i + 1);
      UI.word(g, n, b.x + 18, b.y + 28, { size: 26, track: 0.2, align: 'left',
                                          colour: sl ? UI.INK : UI.LINE, halo: !sl });

      if (!sl) {
        UI.word(g, live ? 'LÂCHE ICI' : 'VIDE', b.x + b.w / 2, b.y + b.h / 2,
                { size: 26, track: 0.3, colour: live ? UI.INK : UI.LINE });
        /* an empty slot can still be filled from a file */
        key(g, 'open:' + i, b.x + b.w / 2 - 70, b.y + b.h - 64, 140, 50, 'OUVRIR', () => openInto(i));
        continue;
      }

      /* the line itself, in miniature */
      const sk = drawnFor(sl);
      const gx = b.x + 16, gy = b.y + 46, gw = b.w - 32, gh = 72;
      g.fillStyle = INKA(0.05); UI.rr(g, gx, gy, gw, gh, 10); g.fill();
      const step = gw / Math.max(1, sk.length);
      for (let k = 0; k < sk.length; k++) {
        const st = sk[k];
        if (!st) continue;
        const y = gy + gh - 14 - st.y * (gh - 28);
        UI.rr(g, gx + k * step + 1, y - 6, Math.max(4, step - 2.5), 12, 5);
        g.fillStyle = st.x ? UI.wheelAt(k / BAR / 4) : UI.MUT;
        g.fill();
      }

      /* key, length and tempo, shrunk to fit rather than run off the card */
      const line = (sl.steps ? (sl.name || 'FICHIER').toUpperCase()
                             : noteName(sl.root) + ' ' + (SCALE_SHORT[sl.scale] || '')) +
                   '  ' + sl.bars + 'BAR  ' + Math.round(sl.bpm);
      UI.word(g, line, b.x + b.w / 2, gy + gh + 24,
              { size: 21, track: 0.1, colour: UI.MUT, halo: false, max: b.w - 36 });

      const kw = 84, kh = 50, ky = b.y + b.h - 64;
      key(g, 'save:' + i, b.x + 16, ky, kw, kh, 'SAUVER', () => saveSlot(i));
      key(g, 'open:' + i, b.x + 16 + kw + 8, ky, kw, kh, 'OUVRIR', () => openInto(i));
      key(g, 'clear:' + i, b.x + b.w - 16 - 54, ky, 54, kh, '×', () => clearSlot(i));

      /* What just happened, in the corner — not across the picture, which
         is the one thing in the slot worth looking at. */
      if (slotMsg[i]) {
        const tw = Math.max(74, slotMsg[i].length * 17 + 24);
        g.globalAlpha = Math.min(1, msgT[i]);
        UI.rr(g, b.x + b.w - 14 - tw, b.y + 12, tw, 40, 12);
        g.fillStyle = UI.INK; g.fill();
        UI.word(g, slotMsg[i], b.x + b.w - 14 - tw / 2, b.y + 33,
                { size: 22, track: 0.16, colour: UI.WHITE, halo: false });
        g.globalAlpha = 1;
      }
      if (hot) { UI.rr(g, b.x, b.y, b.w, b.h, 22); g.strokeStyle = UI.INK; g.lineWidth = 7; g.stroke(); }
    }

    paintChain(g);
    sinkPressed(rack);
    rack.tex.needsUpdate = true;
  }

  function paintChain(g) {
    const hy = CHAIN_Y - 34;
    UI.word(g, 'CHAÎNE', SLOT_X0, hy, { size: 26, track: 0.34, align: 'left', colour: chainOn ? UI.INK : UI.MUT });
    const filled = chain.filter(Boolean).length;
    key(g, 'chainplay', RACKW - SLOT_X0 - 220 - 12 - 150, hy - 28, 220, 54,
        chainOn ? '■ ARRÊTER LA CHAÎNE' : '▶ JOUER LA CHAÎNE', () => playChain());
    key(g, 'chainclear', RACKW - SLOT_X0 - 150, hy - 28, 150, 54, 'EFFACER', () => chainClear());
    UI.word(g, filled ? filled + ' OF 4' : 'VIDE', SLOT_X0 + 150, hy, { size: 21, track: 0.16, align: 'left', colour: UI.MUT });
    /* which link is sounding: the playhead's place in the whole loop */
    let nowLink = -1;
    if (chainOn && transport.playing && pattern.length) {
      let at = Math.round(transport.view.pos) % pattern.length, acc = 0;
      for (let c = 0; c < chain.length; c++) {
        if (!chain[c]) continue;
        const n = (chain[c].__len = chain[c].__len || patternOf(chain[c]).length);
        if (at < acc + n) { nowLink = c; break; }
        acc += n;
      }
    }
    for (let c = 0; c < Slots.CHAIN_N; c++) {
      const b = chainBox(c), sl = chain[c], live = overChain === c;
      UI.rr(g, b.x, b.y, b.w, b.h, 20);
      if (sl) {
        g.fillStyle = UI.INK;
        g.save(); g.translate(0, 6); UI.rr(g, b.x, b.y, b.w, b.h, 20); g.fill(); g.restore();
        UI.rr(g, b.x, b.y, b.w, b.h, 20);
        g.fillStyle = nowLink === c ? UI.LIME : UI.WHITE; g.fill();
        g.strokeStyle = UI.INK; g.lineWidth = live ? 7 : 3; g.stroke();
        const sk = drawnFor(sl);
        const gx = b.x + 14, gy = b.y + 44, gw = b.w - 28 - 60, gh = 64;
        const step = gw / Math.max(1, sk.length);
        for (let k = 0; k < sk.length; k++) {
          const st = sk[k]; if (!st) continue;
          const y = gy + gh - 8 - st.y * (gh - 16);
          UI.rr(g, gx + k * step + 1, y - 4, Math.max(3, step - 2), 8, 3);
          g.fillStyle = st.x ? UI.wheelAt(k / BAR / 4) : UI.MUT; g.fill();
        }
        UI.word(g, sl.bars + ' BAR', b.x + 14 + gw / 2, b.y + b.h - 22, { size: 19, track: 0.12, colour: UI.MUT, halo: false });
        key(g, 'linkx:' + c, b.x + b.w - 14 - 54, b.y + b.h / 2 - 25, 54, 50, '×', () => chainClear(c));
      } else {
        g.setLineDash([12, 10]);
        g.strokeStyle = live ? UI.INK : UI.LINE; g.lineWidth = live ? 7 : 4; g.stroke();
        g.setLineDash([]);
        UI.word(g, live ? 'LÂCHE ICI' : 'GLISSE ICI', b.x + b.w / 2, b.y + b.h / 2 + 10,
                { size: 22, track: 0.26, colour: live ? UI.INK : UI.LINE });
      }
      UI.word(g, String(c + 1), b.x + 16, b.y + 24, { size: 24, track: 0.2, align: 'left', colour: sl ? UI.INK : UI.LINE, halo: !sl });
      /* an arrow to the next link */
      if (c < Slots.CHAIN_N - 1) UI.word(g, '›', b.x + b.w + SLOT_GX / 2, b.y + b.h / 2, { size: 30, colour: UI.MUT, halo: false });
    }
  }

  /* a small printed key on the rack, registered as it is drawn */
  function key(g, id, x, y, w, h, label, act) {
    const on = hotId === id;
    g.save(); g.translate(0, 10); UI.rr(g, x, y, w, h, 14); g.fillStyle = UI.INK; g.fill(); g.restore();
    UI.rr(g, x, y, w, h, 14);
    g.fillStyle = on ? UI.LIME : UI.WHITE; g.fill();
    g.strokeStyle = UI.INK; g.lineWidth = 2; g.stroke();
    UI.word(g, label, x + w / 2, y + h / 2, { size: 24, track: 0.2, colour: UI.INK, halo: false });
    if (!RHOT.some(r => r.id === id)) box(RHOT, id, x, y, w, h, act);
  }

  /* The slot bodies, registered once. The keys drawn on top of them
     register themselves as they are drawn, and sit later in the list, so
     a press on SAVE finds SAVE and not the slot underneath. */
  setRackMode();

  rack.pick.userData.onSelect = () => press(rack, rayRef);

  /* ---- input ------------------------------------------------------- */
  function press(face, ray) {
    const h = hitFor(face, ray);
    if (!h || !h.r) return false;
    if (locked() && !FREE.test(h.r.id)) { if (h.r.id === 'gen' || h.r.id === 'generate') { if (!first()) { goSolo(); return true; } } watchNudge(); return true; }   /* somebody else is playing: GENERATE gives you your own, where there is no master */
    hotId = h.r.id; hotFace = face;
    if (h.r.drag) { grabbed = h.r; h.r.drag(h.u, h.v, true); }
    else { downId = h.r.id; downFace = face; downAt = performance.now(); h.r.act(h.u, h.v); }
    paint();
    return true;
  }
  bar.pick.userData.onSelect = () => press(bar, rayRef);

  const FACES = () => [machine, bar, roll, rack, ...PAGES.map(n => panes[n])];
  machine.pick.userData.onSelect = () => press(machine, rayRef);
  const MOVERS = () => FACES().map(f => f.mv);
  let held = null;                      /* the panel being carried, if any */

  /* ---- carrying a line ------------------------------------------------
     Press the roll and the line comes away in your hand as a card. Let go
     over a slot and it is kept; let go anywhere else and it goes back.

     The roll is not editable — there is no step editing anywhere in this
     app — so a press on it had nothing to do. Now it has the one thing it
     should have: picking up what it is showing you.                        */
  const CARDW = 384, CARDH = 232;
  const card = (() => {
    const cv = document.createElement('canvas');
    cv.width = CARDW; cv.height = CARDH;
    const g = cv.getContext('2d');
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.30, 0.181),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false })
    );
    mesh.renderOrder = 12;
    mesh.visible = false;
    group.add(mesh);
    return { cv, g, tex, mesh };
  })();

  let inHand = null;                  /* the take in your hand */
  let cardDist = 0.9, cardFade = 0;

  function paintCard() {
    const g = card.g;
    UI.clear(g, CARDW, CARDH);
    g.save(); g.translate(0, 8); UI.rr(g, 10, 10, CARDW - 20, CARDH - 20, 22);
    g.fillStyle = UI.INK; g.fill(); g.restore();
    UI.rr(g, 10, 10, CARDW - 20, CARDH - 20, 22);
    g.fillStyle = UI.WHITE; g.fill();
    g.strokeStyle = UI.INK; g.lineWidth = 4; g.stroke();

    let sk = [];
    try { sk = Slots.sketch(inHand && inHand.steps ? inHand : null, patternOf(inHand)); } catch (_) { sk = Slots.sketch(inHand, pattern); }
    const gx = 34, gy = 46, gw = CARDW - 68, gh = 104;
    const step = gw / Math.max(1, sk.length);
    for (let k = 0; k < sk.length; k++) {
      const st = sk[k];
      if (!st) continue;
      const y = gy + gh - 10 - st.y * (gh - 20);
      UI.rr(g, gx + k * step + 1.5, y - 5, Math.max(3, step - 3), 10, 4);
      g.fillStyle = st.x ? UI.wheelAt(k / BAR / 4) : UI.MUT;
      g.fill();
    }
    const c = inHand || {};
    UI.word(g, (c.bars || 1) + ' BAR  ·  ' + Math.round(c.bpm || P.tempo), CARDW / 2, CARDH - 44,
            { size: 24, track: 0.16, colour: UI.MUT });
    card.tex.needsUpdate = true;
  }

  function liftTake(ray, from = -1) {
    if (from < 0 && !pattern.length) return false;
    inHand = from >= 0 ? Slots.clean(slots[from]) : takeNow();
    fromSlot = from;
    if (!inHand) return false;
    const hit = ray && ray.intersectObject(from >= 0 ? rack.pick : roll.pick, false)[0];
    cardDist = hit ? Math.max(0.4, hit.distance) : 0.9;
    cardFade = 0;
    card.mesh.visible = true;
    paintCard();
    moveCard(ray);
    return true;
  }

  const _cp = new THREE.Vector3();
  function moveCard(ray) {
    if (!inHand || !ray) return;
    _cp.copy(ray.ray.origin).addScaledVector(ray.ray.direction, cardDist);
    card.mesh.position.copy(group.worldToLocal(_cp.clone()));
    card.mesh.quaternion.copy(camera.quaternion);

    /* which slot it is over, if any */
    const h = hitFor(rack, ray);
    let over = -1, link = -1;
    const inside = (b, h) => h.u >= b.x && h.u <= b.x + b.w && h.v >= b.y && h.v <= b.y + b.h;
    if (h && picking < 0) {
      for (let i = 0; i < Slots.N; i++) if (inside(slotBox(i), h)) { over = i; break; }
      for (let c = 0; c < Slots.CHAIN_N; c++) if (inside(chainBox(c), h)) { link = c; break; }
    }
    if (over !== overSlot || link !== overChain) { overSlot = over; overChain = link; paintRack(); }
  }

  function dropTake() {
    if (!inHand) return false;
    let took = false;
    if (overChain >= 0) took = chainPut(overChain, inHand);
    else if (overSlot >= 0 && overSlot === fromSlot) took = locked() ? (watchNudge(), false) : recall(fromSlot);   /* picked up and put back: a tap */
    else if (overSlot >= 0) took = dropInto(overSlot, inHand);
    inHand = null;
    overSlot = -1; overChain = -1; fromSlot = -1;
    card.mesh.visible = false;
    paintRack();
    return took;
  }

  function grabConsole(obj, ray) {
    rayRef = ray || rayRef;
    for (const mv of MOVERS()) { if (mv.size(obj, rayRef)) { held = mv; return true; }
                                 if (mv.grab(obj, rayRef)) { held = mv; return true; } }
    if (obj === roll.pick) return liftTake(rayRef);
    /* a full slot comes away in your hand too, for the chain or another slot */
    if (obj === rack.pick && picking < 0) {
      const h = hitFor(rack, rayRef);
      const m = h && h.r && /^slot:(\d+)$/.exec(h.r.id);
      if (m && slots[+m[1]]) return liftTake(rayRef, +m[1]);
    }
    const face = FACE_OF.get(obj);
    if (!face || face === roll) return false;
    const h = hitFor(face, rayRef);
    if (h && h.r && h.r.drag && locked() && !FREE.test(h.r.id)) { watchNudge(); return true; }
    if (h && h.r && h.r.drag) { grabbed = h.r; grabbed.face = face; h.r.drag(h.u, h.v, true); paint(); return true; }
    return false;
  }
  function releaseConsole() {
    grabbed = null;
    if (inHand) dropTake();
    if (held) { held.release(); held = null; }
  }
  function aim(ray) {
    rayRef = ray || rayRef;
    if (held) { held.drag(rayRef); return; }
    if (inHand) { moveCard(rayRef); return; }
    if (!grabbed) return;
    const h = hitFor(grabbed.face || bar, rayRef);
    if (h) { grabbed.drag(h.u, h.v, false); paint(); }
  }
  /* the left stick, while a panel is in your hand: away and back */
  function push(amount, dt) {
    if (!held) return false;
    held.push(amount, dt, rayRef);
    return true;
  }
  /* the right stick, while a panel is in your hand: tip it */
  function tiltBy(amount, dt) {
    if (!held) return false;
    held.tiltBy(amount, dt, rayRef);
    return true;
  }

  /* ---- the frame --------------------------------------------------- */
  let road = 0, flash = 0, lastCur = -1;
  function update(t, dt = 0.016, hovered = null, raycaster = null) {
    if (raycaster) rayRef = raycaster;

    const onFace = FACE_OF.get(hovered);
    const under = (onFace && onFace !== roll && onFace.grp.visible)
      ? hitFor(onFace, raycaster) : null;
    const nowHot = under && under.r ? under.r.id : null;
    const nowFace = nowHot ? onFace : null;
    if (nowHot !== hotId || nowFace !== hotFace) { hotId = nowHot; hotFace = nowFace; paint(); }

    /* Anything the surfaces show that can change without a press —
       the transport running, a take moving, a channel going quiet —
       is caught here rather than by remembering to repaint at each
       of the places that could change it. */
    /* a pressed key comes back up a moment later */
    if (downId && performance.now() - downAt > SINK_MS) { downId = null; downFace = null; paint(); }

    /* the link of the chain that is sounding lights up as the loop runs on */
    if (chainOn && transport.playing && pattern.length) {
      const at = Math.round(transport.view.pos) % pattern.length;
      let acc = 0, ln = -1;
      for (let c = 0; c < chain.length; c++) { if (!chain[c]) continue; const n = (chain[c].__len = chain[c].__len || patternOf(chain[c]).length); if (at < acc + n) { ln = c; break; } acc += n; }
      if (ln !== litLink) { litLink = ln; paintRack(); }
    } else if (litLink !== -1) { litLink = -1; paintRack(); }
    /* the word a slot says after you do something to it, fading out */
    for (let i = 0; i < Slots.N; i++) {
      if (!msgT[i]) continue;
      msgT[i] = Math.max(0, msgT[i] - dt);
      if (!msgT[i]) { slotMsg[i] = ''; paintRack(); }
      else if (msgT[i] < 1) paintRack();
    }

    if (watchT > 0) watchT = Math.max(0, watchT - dt);
    /* the player walked off or hung up: open to anyone */
    if (owner && owner !== me() && net && !net.sees(owner)) owner = null;
    { const f = first(); if (f) { if (owner !== f) { owner = f; paint(); } if (f !== me()) solo = false; } }
    const sig = sigOf();
    if (sig !== pageSig) { pageSig = sig; paint(); }

    /* Same trick for the other headsets: watch what matters rather than
       remember to tell them at each of the twenty places that can change
       it. A fader being dragged settles into one message per frame, which
       at twenty-odd bytes is nothing. */
    if (watching() && !solo) {
      const sh = shareOf();
      if (sh !== shareSig) {
        shareSig = sh;
        window.dispatchEvent(new CustomEvent('vrlab:state'));
      }
    }

    const v = transport.view;
    paintRoll();                       /* it scrolls, so it repaints every frame */
    machineFrame(dt);

    /* the kick, read off the line rather than off a callback: a
       scheduler fires a quarter second early and the flash would
       land before the sound */
    if (v.playing && v.cur !== lastCur) {
      lastCur = v.cur;
      if (v.cur % 4 === 0) flash = 1;
    }
    flash = Math.max(0, flash - dt * 4);
    /* the floor still scrolls at the rate the sixteenths go by: it is
       the only thing left that says how fast the line is running */
    road += dt * (v.playing ? 0.58 / (60 / P.tempo / 4) : 0);

    /* While it plays the sky follows what the filter ACTUALLY did,
       accent envelope and all, so the rings breathe per note; stopped,
       it follows the fader, so dragging CUTOFF still shows you
       something. */
    const lv = Bass.levels();
    sky.update(dt, { cut: v.playing ? Bass.lastCut : toNorm(FADERS.cutoff, P.cutoff), flash, road,
                     bass: lv.bass, bright: lv.bright });
    show.update(dt, lv, sky.uniforms.uHue.value, v.playing);
    world(dt, { flash, bass: lv.bass, hue: sky.uniforms.uHue.value, playing: v.playing, eye: camera.getWorldPosition(_p) });

    /* The sphere rides on the eye. If its centre is anywhere else the
       interpolated vDir stops being the view direction and the floor
       plane the shader intersects comes out at the wrong angle. With
       it on the eye, the floor is uEye below, which is the real head
       height, so it stays put when you duck. */
    const cw = camera.getWorldPosition(_p);
    sky.mesh.position.copy(cw).sub(group.position);
    sky.uniforms.uEye.value = Math.max(0.2, cw.y);
  }

  const world = bassWorld(THREE, { group, low: lite, leave });   /* the sound system and the smileys */

  /* ---- coming and going -------------------------------------------- */
  async function arm() {
    Bass.init(); Bass.resume();
    if (!pattern.length) generate(true); else paint();
  }
  function allOff() {
    transport.stop();
    Bass.silence();
  }

  /* a saved layout is where the panels stand from the start: no LOAD needed */
  if (hasLayout()) { try { loadLayout(true); } catch (e) { console.warn('saved layout', e); } }
  paint();

  return {
    group, update, arm, allOff,
    /* where you start: where you stood when you saved your layout, if you did */
    get start() { try { return savedMe(JSON.parse(localStorage.getItem(LAYOUT_KEY) || 'null')) || undefined; } catch (_) { return undefined; } }, aim, grabConsole, releaseConsole, push, tiltBy,
    surfaces: { machine, bar, roll, rack, panes, get sheet() { return sheet; } },
    /* for a test: press or turn the machine by id ('gen', 'run', 'key:5', 'pat:0', 'write', 'k:cutoff' with n) */
    _press303(id, n) { const r = MHOT.find(q => q.id === id); if (!r) return false; if (locked() && !FREE.test(id)) { watchNudge(); return false; } if (r.drag) { const k = KN[id.slice(2)]; setKnob(k, n); } else r.act(r.x + 1, r.y + 1); return true; },
    get presets() { return presets; },
    get carrying() { return !!held; },
    console: [...FACES().map(f => f.pick),
              ...FACES().map(f => f.mv.pick),
              ...FACES().map(f => f.mv.grip),
              markPick, world.door],
    touch: [],
    transport, P, Bass, sky, rave, lasers, show,
    get pattern() { return pattern; },
    get page() { return page; },
    get pages() { return [...open]; },
    openPage: n => openPage(n), closePage,
    generate, reshape, setParam,
    get root() { return root; }, get scale() { return scaleIdx; },
    get takes() { return history.length; },
    get at() { return hpos; },
    get seed() { return JSON.stringify(seed); },
    /* the four slots, and every door into them */
    get slots() { return slots; },
    dropInto, recall, clearSlot, saveSlot, openInto, openFileInto,
    get chain() { return chain; }, get chainOn() { return chainOn; }, chainPut, chainClear, playChain,
    /* for a test: carry a slot (or the roll, -1) to a link of the chain */
    _carry(from, link) { if (!liftTake(null, from)) return false; overChain = link; overSlot = -1; return dropTake(); },
    /* your layout, and the shelf the headset opens from */
    saveLayout, loadLayout,
    get backing() { return backing; },
    /* hold a key down, as a press would, for a picture or a test */
    holdKey(id, face) { downId = id; downFace = face; downAt = performance.now() + 1e9; paint(); },
    releaseKey() { downId = null; downFace = null; paint(); },
    setBacking(v) { backing = clamp(v, 0, 1); paint(); },
    openShelf(i) { picking = i; shelfPage = 0; setRackMode(); paintRack(); },
    shelfPick, shelfCancel, get picking() { return picking; },
    shelf: () => Shelf.list(),
    get holding() { return inHand; },
    patternOf,
    goHistory,
    get style() { return STYLE ? { on: styleOn, n: STYLE.n } : null; },
    scrub(d) { const L = pattern.length || 1; idlePos = ((idlePos + d) % L + L) % L; },
    hot: () => hotId,
    snapshot, apply, follow,
    get owner() { return owner; }, get locked() { return locked(); },
    /* for a test: press a key on the bar by its id, the way a hand does */
    _pressBar(id) { const r = BHOT.find(q => q.id === id); if (!r) return false; if (locked() && !FREE.test(id)) { watchNudge(); return false; } r.act(r.x + 1, r.y + 1); return true; },
  };
}
