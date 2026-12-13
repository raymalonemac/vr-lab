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

import * as Bass from './bass-engine.js';
import * as UI from './bass-ui.js';
import { icon, ICON_OF } from './bass-glyphs.js';
import { makeSky } from './bass-sky.js';
import { makeTransport } from './bass-transport.js';
import {
  BAR, MAX_BARS, SCALES, NSC, ROOTS, DEFAULTS, makeSeed, resolve,
  learnedStyle, styleScale, describe
} from './bass-pattern.js';

/* ---- the faders, the app's own ranges ------------------------------ */
const pct = v => Math.round(v * 100) + '%';
export const FADERS = {
  notes:     { label: 'NOTES',     min: 0,  max: 1,    def: .75, fmt: pct },
  accents:   { label: 'ACCENTS',   min: 0,  max: 1,    def: .45, fmt: pct },
  slides:    { label: 'SLIDES',    min: 0,  max: 1,    def: .31, fmt: pct },
  octave:    { label: 'OCTAVE',    min: 0,  max: 1,    def: .05, fmt: pct },
  bars:      { label: 'BARS',      vals: [1, 4, 8, 16], def: 4, fmt: v => String(Math.round(v)) },
  variation: { label: 'VARIATION', min: .01, max: .4,  def: .05, fmt: pct },
  cutoff:    { label: 'CUTOFF',    min: 40, max: 8000, def: 1396, exp: true, fmt: v => Math.round(v) + 'Hz' },
  reso:      { label: 'RESO',      min: 0,  max: 1,    def: .92, fmt: pct },
  envmod:    { label: 'ENV MOD',   min: 0,  max: 1,    def: .64, fmt: pct },
  decay:     { label: 'DECAY',     min: .05, max: 1.5, def: 1.32, fmt: v => v.toFixed(2) + 's' },
  volume:    { label: 'BASS',      min: 0,  max: 1,    def: 1,   fmt: pct },
  kickvol:   { label: 'KICK',      min: 0,  max: 1,    def: .71, fmt: pct },
  hatvol:    { label: 'HATS',      min: 0,  max: 1,    def: 1,   fmt: pct },
  delsend:   { label: 'DELAY',     min: 0,  max: 1,    def: .25, fmt: pct },
  revsend:   { label: 'REVERB',    min: 0,  max: 1,    def: .25, fmt: pct },
  deltime:   { label: 'DLY TIME',  min: 0,  max: 5, step: 1, def: 2, fmt: v => Bass.DLY[Math.round(v)][0] },
  revamt:    { label: 'REV AMT',   min: 0,  max: 1,    def: .5,  fmt: pct },
  distlevel: { label: 'DIST',      min: 0,  max: 1,    def: .25, fmt: pct },
  distdrive: { label: 'D.SEND',    min: 0,  max: 1,    def: .5,  fmt: pct },
  distcolor: { label: 'COLOR',     min: 0,  max: 1,    def: .5,  fmt: v => v < .34 ? 'dark' : v < .67 ? 'warm' : 'bright' },
  tempo:     { label: 'BPM',       min: 60, max: 200,  def: 130, step: 1, fmt: v => String(Math.round(v)) }
};
const nearIdx = (f, v) => { let b = 0; for (let i = 1; i < f.vals.length; i++) if (Math.abs(v - f.vals[i]) < Math.abs(v - f.vals[b])) b = i; return b; };
const toVal  = (f, n) => f.vals ? f.vals[Math.max(0, Math.min(f.vals.length - 1, Math.round(n * (f.vals.length - 1))))]
                               : f.exp ? f.min * Math.pow(f.max / f.min, n) : f.min + (f.max - f.min) * n;
const toNorm = (f, v) => f.vals ? nearIdx(f, v) / (f.vals.length - 1)
                               : f.exp ? Math.log(v / f.min) / Math.log(f.max / f.min) : (v - f.min) / (f.max - f.min);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

const GEN_IDS = ['notes', 'accents', 'slides', 'octave', 'variation', 'bars'];

export function mount({ THREE, scene, camera, T = k => k } = {}) {
  const group = new THREE.Group();
  group.visible = false;
  scene.add(group);

  /* ---- the sky and the floor --------------------------------------- */
  const sky = makeSky({ THREE, eye: 1.6 });
  group.add(sky.mesh);

  /* ---- the generator ----------------------------------------------- */
  const P = {};
  for (const id in FADERS) P[id] = FADERS[id].def;
  for (const id in P) if (id in Bass.P) Bass.P[id] = P[id];

  let STYLE = learnedStyle();          /* what the 2D app learned from your downloads */
  let styleOn = false;
  try { styleOn = !!STYLE && localStorage.getItem('b303libon') === '1'; } catch (_) {}

  let seed = makeSeed(), root = 36 + 9, scaleIdx = 0;   /* A, minor pentatonic */
  let pattern = [];
  const history = []; let hpos = -1;

  const Q = () => ({
    notes: P.notes, accents: P.accents, slides: P.slides,
    octave: P.octave, variation: P.variation, bars: P.bars
  });
  const sci = () => SCALES[Math.min(scaleIdx, SCALES.length - 1)].i;
  const style = () => (styleOn && STYLE) ? STYLE : null;

  function reshape() {                 /* same dice, new fader values */
    pattern = resolve(seed, root, sci(), Q(), style());
    transport.retweak(pattern);
    roadDirty = true;
    const h = history[hpos];
    if (h) { h.gen = { ...Q() }; h.root = root; h.scale = scaleIdx; h.pat = pattern; }
  }

  function generate(quiet) {
    seed = makeSeed();
    if (styleOn && STYLE) { seed.sty = STYLE; scaleIdx = styleScale(STYLE); }
    pattern = resolve(seed, root, sci(), Q(), style());
    history.length = Math.min(history.length, hpos + 1);
    history.push({ seed, pat: pattern, root, scale: scaleIdx, gen: { ...Q() } });
    if (history.length > 64) history.shift();
    hpos = history.length - 1;
    transport.setPattern(pattern, true);
    roadDirty = true;
    sky.next();                        /* new dice, new weather */
    if (!quiet && !transport.playing) transport.play();   /* Generate starts it, as the app does */
    paint();
  }

  function goHistory(i) {
    if (i < 0 || i >= history.length) return;
    hpos = i;
    const h = history[i];
    seed = h.seed; root = h.root; scaleIdx = h.scale;
    for (const k in h.gen) P[k] = h.gen[k];
    pattern = h.pat;
    transport.setPattern(pattern, true);
    roadDirty = true;
    paint();
  }

  const transport = makeTransport({});

  /* ---- the road ----------------------------------------------------
     A fixed window of slots, re-filled every frame from the pattern,
     so a 1-bar line and a 16-bar line cost exactly the same and the
     loop wraps without the road ever running away from you. Four draw
     calls for the whole thing, whatever its length. */
  const AHEAD = 52, BEHIND = 3, SLOTS = AHEAD + BEHIND;
  /* A note shrinks out over this far past the now-line, which puts the
     end of the road at z -1.28: just behind the console, so a note on
     its way past never covers a key. The console is where the road
     ends. */
  const GONE = 0.72;
  const STEP_Z = 0.58, NOW_Z = -2.0;

  /* Pitch goes ACROSS the road, with a lift on top. Depth is already
     time, and a road whose notes all sit on the centre line is a wire:
     at forty metres the whole bar lands on three pixels. Spread across
     the lanes it keeps its shape all the way to the horizon, and a
     slide becomes a visible swerve. The lift is small, just enough to
     say which way is up. */
  const HALF = 0.92;                   /* half the road's width */
  const Y0 = 0.98, YK = 0.013;
  let measured = null, pLo = 36, pHi = 48;
  function measure() {
    measured = pattern; pLo = 127; pHi = 0;
    for (const st of pattern) if (st.a) { if (st.p < pLo) pLo = st.p; if (st.p > pHi) pHi = st.p; }
    if (pHi < pLo) { pLo = 36; pHi = 48; }
    if (pHi - pLo < 7) { const c = (pLo + pHi) / 2; pLo = c - 3.5; pHi = c + 3.5; }
  }
  const xOf = p => (((p - pLo) / (pHi - pLo)) * 2 - 1) * HALF;
  const yOf = p => Y0 + (p - pLo) * YK;

  const LIME = new THREE.Color('#c6f400');
  const WHITE = new THREE.Color('#ffffff');
  const DIMLIME = new THREE.Color('#5a7000');
  const DIMWHITE = new THREE.Color('#6f7466');

  const orbGeo = new THREE.SphereGeometry(0.068, 12, 8);
  const orbs = new THREE.InstancedMesh(orbGeo, new THREE.MeshBasicMaterial(), SLOTS);
  orbs.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  orbs.frustumCulled = false;
  group.add(orbs);

  const stemGeo = new THREE.BoxGeometry(0.018, 1, 0.018);
  stemGeo.translate(0, 0.5, 0);        /* grows upward from its foot */
  const stems = new THREE.InstancedMesh(stemGeo, new THREE.MeshBasicMaterial({
    transparent: true, opacity: 0.34 }), SLOTS);
  stems.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  stems.frustumCulled = false;
  group.add(stems);

  const tickGeo = new THREE.BoxGeometry(1.5, 0.012, 0.05);
  const ticks = new THREE.InstancedMesh(tickGeo, new THREE.MeshBasicMaterial({
    color: LIME, transparent: true, opacity: 0.55 }), 8);
  ticks.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  ticks.frustumCulled = false;
  group.add(ticks);

  /* the slides: the app draws a patch cable that sags between a slide
     note and the note it glides into. Here it is a catenary of light. */
  const SAG_N = 9;
  const slideGeo = new THREE.BufferGeometry();
  const slidePos = new Float32Array(SLOTS * (SAG_N - 1) * 2 * 3);
  slideGeo.setAttribute('position', new THREE.BufferAttribute(slidePos, 3));
  const slides = new THREE.LineSegments(slideGeo, new THREE.LineBasicMaterial({
    color: LIME, transparent: true, opacity: 0.85 }));
  slides.frustumCulled = false;
  group.add(slides);

  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3();
  const _p = new THREE.Vector3();
  let roadDirty = true, idlePos = 0;

  function layRoad(pos) {
    const L = pattern.length;
    if (!L) { orbs.count = stems.count = ticks.count = 0; slideGeo.setDrawRange(0, 0); return; }
    if (measured !== pattern) measure();
    const base = Math.floor(pos), frac = pos - base;
    let n = 0, sv = 0, tk = 0;

    for (let j = -BEHIND; j < AHEAD; j++) {
      const idx = ((base + j) % L + L) % L;
      const st = pattern[idx];
      const z = NOW_Z - (j - frac) * STEP_Z;

      /* a bar line every sixteen, on the floor */
      if (idx % BAR === 0 && tk < 8 && j >= -1) {
        _m.compose(_p.set(0, 0.012, z), _q.identity(), _s.set(1.5, 1, 1));
        ticks.setMatrixAt(tk++, _m);
      }
      if (!st.a) continue;

      const y = yOf(st.p), x = xOf(st.p);
      const near = Math.abs(j - frac);
      const hit = transport.playing && near < 0.5 ? 1 - near * 2 : 0;
      /* Past the now-line a note is gone: it shrinks out over GONE
         rather than carrying on into your face. A road comes at you and
         then it is behind you; you do not watch it go. */
      const past = Math.min(1, Math.max(0, (z - NOW_Z) / GONE));
      const sc = (st.x ? 1.35 : 0.88) * (1 + hit * 0.35) * (1 - past);
      if (sc < 0.02) continue;

      _m.compose(_p.set(x, y, z), _q.identity(), _s.set(sc, sc, sc));
      orbs.setMatrixAt(n, _m);
      orbs.setColorAt(n, st.x ? LIME : WHITE);

      /* the box is centred on its own middle, so it stands on the floor
         only if it is lifted half its height */
      const sh = y * (1 - past);
      _m.compose(_p.set(x, sh * 0.5, z), _q.identity(), _s.set(1 - past, sh, 1 - past));
      stems.setMatrixAt(n, _m);
      stems.setColorAt(n, st.x ? DIMLIME : DIMWHITE);
      n++;

      /* the sag to the note it slides into */
      const nx = pattern[(idx + 1) % L];
      if (st.s && nx.a) {
        const y2 = yOf(nx.p), x2 = xOf(nx.p), z2 = z - STEP_Z;
        const dip = 0.05 + Math.abs(x2 - x) * 0.10;
        for (let k = 0; k < SAG_N - 1; k++) {
          for (const kk of [k, k + 1]) {
            const u = kk / (SAG_N - 1);
            slidePos[sv++] = x + (x2 - x) * u;
            slidePos[sv++] = y + (y2 - y) * u - Math.sin(u * Math.PI) * dip;
            slidePos[sv++] = z + (z2 - z) * u;
          }
        }
      }
    }
    orbs.count = stems.count = n;
    ticks.count = tk;
    orbs.instanceMatrix.needsUpdate = true;
    stems.instanceMatrix.needsUpdate = true;
    ticks.instanceMatrix.needsUpdate = true;
    if (orbs.instanceColor) orbs.instanceColor.needsUpdate = true;
    if (stems.instanceColor) stems.instanceColor.needsUpdate = true;
    slideGeo.attributes.position.needsUpdate = true;
    slideGeo.setDrawRange(0, sv / 3);
  }

  /* ---- the console: two printed surfaces --------------------------- */
  const BARW = 1792, BARH = 230;
  const SHW = 1792, SHH = 860;

  function surface(w, h, px, py, { x, y, z, aimY, aimZ }) {
    const cv = document.createElement('canvas');
    cv.width = px; cv.height = py;
    const g = cv.getContext('2d');
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
    mesh.position.set(x, y, z);
    mesh.lookAt(x, aimY, aimZ);
    const pick = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ visible: false }));
    pick.position.copy(mesh.position); pick.quaternion.copy(mesh.quaternion);
    const grp = new THREE.Group(); grp.add(mesh); grp.add(pick);
    group.add(grp);
    return { cv, g, tex, mesh, pick, grp, px, py };
  }

  const bar   = surface(1.42, 0.182, BARW, BARH, { x: 0, y: 1.10, z: -1.22, aimY: 1.62, aimZ: 0.1 });
  /* The sheet stands up behind the bar rather than lying under it: at
     waist height it is off the bottom of the view and you read it by
     craning. Here the bar's top edge clips about three centimetres of
     its foot, which is what a desk does to a screen behind it. */
  const sheet = surface(1.86, 0.892, SHW, SHH,   { x: 0, y: 1.50, z: -1.52, aimY: 1.60, aimZ: 0.0 });
  sheet.grp.visible = false;

  /* regions: a flat list per surface, hit by uv */
  const BHOT = [], SHOT = [];
  const box = (list, id, x, y, w, h, act, o = {}) => list.push({ id, x, y, w, h, act, ...o });

  let hotId = null, page = null, pageSig = '';
  let grabbed = null, rayRef = null;

  function hitFor(face, ray) {
    if (!ray) return null;
    const hit = ray.intersectObject(face.pick, false)[0];
    if (!hit || !hit.uv) return null;
    const u = hit.uv.x * face.px, v = (1 - hit.uv.y) * face.py;
    const list = face === bar ? BHOT : SHOT;
    for (let i = list.length - 1; i >= 0; i--) {
      const r = list[i];
      if (u >= r.x && u <= r.x + r.w && v >= r.y && v <= r.y + r.h) return { r, u, v, face };
    }
    return { r: null, u, v, face };
  }

  /* ---- the bar: transport, then the four pages --------------------- */
  const PAGES = ['GENERATOR', 'SYNTH', 'MIXER', 'SETUP'];
  const PAGE_IC = { GENERATOR: 'roll', SYNTH: 'synth', MIXER: 'mix', SETUP: 'gear' };

  function openPage(name) {
    page = name;
    SHOT.length = 0;
    buildPage(name);
    pageSig = sigOf();
    sheet.grp.visible = true;
    paint();
  }
  function closePage() { page = null; SHOT.length = 0; sheet.grp.visible = false; paint(); }
  const togglePage = n => (page === n ? closePage() : openPage(n));
  const sigOf = () => [
    page, pattern.length, transport.playing ? 1 : 0, hpos, history.length,
    root, scaleIdx, Bass.waveType, Bass.QUIRKS ? 1 : 0, styleOn ? 1 : 0,
    Bass.CHANNELS.map(c => (Bass.MUTE[c] ? 'm' : '') + (Bass.SOLO[c] ? 's' : '')).join('')
  ].join('|');

  (function layBar() {
    const H = BARH - 44, Y = 22;
    const wide = 296, kw = 132, pw = 164, gap = 18;
    let x = 30;
    box(BHOT, 'generate', x, Y, wide, H, () => generate()); x += wide + gap;
    box(BHOT, 'prev', x, Y, kw, H, () => goHistory(hpos - 1)); x += kw + gap;
    box(BHOT, 'next', x, Y, kw, H, () => goHistory(hpos + 1)); x += kw + gap;
    box(BHOT, 'play', x, Y, kw, H, () => { Bass.init(); transport.toggle(); });
    /* the four pages sit against the right edge, so the transport and the
       pages read as two groups rather than one long row */
    x = BARW - 30 - PAGES.length * pw - (PAGES.length - 1) * gap;
    PAGES.forEach(n => { box(BHOT, 'page:' + n, x, Y, pw, H, () => togglePage(n)); x += pw + gap; });
  })();

  function paintBar() {
    const g = bar.g;
    UI.sheet(g, BARW, BARH);
    for (const r of BHOT) {
      const hot = hotId === r.id;
      const id = r.id;
      let on = false, col = UI.LIME, dis = false;
      if (id === 'play') { on = transport.playing; }
      else if (id === 'generate') { on = true; }
      else if (id === 'prev') dis = hpos <= 0;
      else if (id === 'next') dis = hpos >= history.length - 1;
      else if (id.startsWith('page:')) { on = page === id.slice(5); col = UI.LIME; }
      UI.key(g, r.x, r.y, r.w, r.h, { on, hot, col, disabled: dis });
      const cy = r.y + r.h / 2 + (hot && !dis ? -1 : 0);
      if (id === 'generate') {
        icon(g, 'generate', r.x + 56, cy, 42, { colour: UI.INK, width: 2.2 });
        UI.word(g, 'GENERATE', r.x + r.w / 2 + 32, cy, { size: 27, track: 0.18 });
      } else if (id.startsWith('page:')) {
        const n = id.slice(5);
        icon(g, PAGE_IC[n], r.x + r.w / 2, cy - 18, 40, { colour: UI.INK, width: 2.2, alpha: dis ? .4 : 1 });
        UI.word(g, n, r.x + r.w / 2, cy + 40, { size: 21, track: 0.16 });
      } else {
        const ic = id === 'play' ? (transport.playing ? 'stop' : 'play') : id;
        icon(g, ic, r.x + r.w / 2, cy, 46, { colour: UI.INK, width: 2.2, alpha: dis ? .4 : 1 });
      }
    }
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

  function drawV(g, id, x, y, w, h) {
    const f = FADERS[id];
    UI.fader(g, x, y, w, h, toNorm(f, P[id]), { hot: hotId === id, col: faderCol(id) });
    UI.word(g, f.label, x + w / 2, y - 30, { size: 22, track: 0.18 });
    UI.word(g, f.fmt(P[id]), x + w / 2, y + h + 32, { size: 24, track: 0.1, colour: UI.MUT });
  }
  function drawH(g, id, x, y, w, h) {
    const f = FADERS[id];
    icon(g, ICON_OF[id] || 'lfo', x - 48, y + h / 2, 40, { colour: UI.INK, width: 2.4 });
    UI.hfader(g, x, y, w, h, toNorm(f, P[id]), { hot: hotId === id, col: faderCol(id) });
    UI.word(g, f.label, x + 6, y - 18, { size: 22, track: 0.18, align: 'left' });
    UI.word(g, f.fmt(P[id]), x + w - 6, y - 18, { size: 24, track: 0.1, colour: UI.MUT, align: 'right' });
  }

  /* What the line is, in the app's own words, on its own card. It is the
     only thing on these pages that is not a control, so it gets the
     right-hand third rather than being tucked into a margin. */
  function readout(g, x, y, w, h) {
    const d = describe(pattern, P.tempo);
    UI.card(g, x, y, w, h, { r: 26, drop: 7 });
    const cx = x + w / 2;
    UI.word(g, ROOTS[(root - 36) % 12], cx, y + 78, { size: 64, track: 0.06 });
    UI.word(g, SCALES[scaleIdx].n.toUpperCase(), cx, y + 134, { size: 22, track: 0.18, colour: UI.MUT });

    g.strokeStyle = UI.LINE; g.lineWidth = 2;
    g.beginPath(); g.moveTo(x + 40, y + 170); g.lineTo(x + w - 40, y + 170); g.stroke();

    const cells = [[d.bars, 'BARS'], [d.notes, 'NOTES'], [d.accents, 'ACCENTS'],
                   [d.slides, 'SLIDES'], [d.bpm, 'BPM'], [(hpos + 1) + '/' + history.length, 'TAKE']];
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

  const BUILD = {
    GENERATOR() {
      padR(SHOT, 'pad:groove', 'slides', 'accents', 64, 124, 392, 392);
      hfaderR(SHOT, 'notes',  110, 596, 346, 78);
      hfaderR(SHOT, 'octave', 110, 700, 346, 78);
      vfader(SHOT, 'bars',      600, 140, 150, 470);
      vfader(SHOT, 'variation', 820, 140, 150, 470);
      return () => {
        const g = sheet.g;
        UI.word(g, (T('b3Groove') || 'GROOVE').toUpperCase(), 260, 96, { size: 26, track: 0.24 });
        UI.pad(g, 64, 124, 392, 392, toNorm(FADERS.slides, P.slides), toNorm(FADERS.accents, P.accents),
               { hot: hotId === 'pad:groove' });
        UI.word(g, 'SLIDES ' + FADERS.slides.fmt(P.slides), 160, 544, { size: 21, track: 0.14, colour: UI.MUT });
        UI.word(g, 'ACCENTS ' + FADERS.accents.fmt(P.accents), 364, 544, { size: 21, track: 0.14, colour: UI.MUT });
        drawH(g, 'notes',  110, 596, 346, 78);
        drawH(g, 'octave', 110, 700, 346, 78);
        drawV(g, 'bars',      600, 140, 150, 470);
        drawV(g, 'variation', 820, 140, 150, 470);
        readout(g, RX, RY, RW, RH);
      };
    },

    SYNTH() {
      padR(SHOT, 'pad:filter', 'cutoff', 'reso', 64, 136, 410, 410);
      padR(SHOT, 'pad:env', 'envmod', 'decay', 580, 136, 410, 410);
      box(SHOT, 'wave', 300, 666, 420, 108, u => Bass.setWave(u < 510 ? 'sawtooth' : 'square'));
      return () => {
        const g = sheet.g;
        UI.word(g, 'FILTER', 269, 104, { size: 26, track: 0.24 });
        UI.pad(g, 64, 136, 410, 410, toNorm(FADERS.cutoff, P.cutoff), toNorm(FADERS.reso, P.reso),
               { hot: hotId === 'pad:filter' });
        UI.word(g, FADERS.cutoff.fmt(P.cutoff) + '   RESO ' + FADERS.reso.fmt(P.reso), 269, 582,
                { size: 21, track: 0.14, colour: UI.MUT });

        UI.word(g, 'ENVELOPE', 785, 104, { size: 26, track: 0.24 });
        UI.pad(g, 580, 136, 410, 410, toNorm(FADERS.envmod, P.envmod), toNorm(FADERS.decay, P.decay),
               { hot: hotId === 'pad:env', col: UI.VIO });
        UI.word(g, 'ENV ' + FADERS.envmod.fmt(P.envmod) + '   DECAY ' + FADERS.decay.fmt(P.decay), 785, 582,
                { size: 21, track: 0.14, colour: UI.MUT });

        icon(g, 'cognote', 240, 720, 46, { colour: UI.INK, width: 2.4 });
        UI.seg(g, 300, 666, 420, 108, ['SAW', 'SQUARE'], Bass.waveType === 'square' ? 1 : 0);
        readout(g, RX, RY, RW, RH);
      };
    },

    MIXER() {
      const strips = [
        ['volume', 'bass'], ['kickvol', 'kick'], ['hatvol', 'hat'],
        ['delsend', 'del'], ['revsend', 'rev'], ['distlevel', 'dist']
      ];
      const sx = i => 72 + i * 158;
      strips.forEach(([id, ch], i) => {
        vfader(SHOT, id, sx(i), 140, 126, 440);
        box(SHOT, 'm:' + ch, sx(i) + 4, 626, 58, 58, () => { Bass.MUTE[ch] = !Bass.MUTE[ch]; Bass.apply(); paint(); });
        box(SHOT, 's:' + ch, sx(i) + 66, 626, 58, 58, () => { Bass.SOLO[ch] = !Bass.SOLO[ch]; Bass.apply(); paint(); });
      });
      hfaderR(SHOT, 'deltime',   1120, 150, 600, 84);
      hfaderR(SHOT, 'revamt',    1120, 310, 600, 84);
      hfaderR(SHOT, 'distdrive', 1120, 470, 600, 84);
      hfaderR(SHOT, 'distcolor', 1120, 630, 600, 84);
      return () => {
        const g = sheet.g;
        strips.forEach(([id, ch], i) => {
          const x = sx(i), quiet = !Bass.aud(ch);
          g.save(); g.globalAlpha = quiet ? 0.42 : 1;
          drawV(g, id, x, 140, 126, 440);
          g.restore();
          const pwr = ch === 'del' || ch === 'rev' || ch === 'dist';
          UI.key(g, x + 4, 626, 58, 58, { on: pwr ? !Bass.MUTE[ch] : Bass.MUTE[ch], hot: hotId === 'm:' + ch,
                                          r: 13, col: pwr ? UI.LIME : UI.HOT });
          if (pwr) UI.word(g, 'ON', x + 33, 655, { size: 19, track: 0.14 });
          else icon(g, Bass.MUTE[ch] ? 'muted' : 'speaker', x + 33, 655, 30, { colour: UI.INK, width: 2 });
          UI.key(g, x + 66, 626, 58, 58, { on: Bass.SOLO[ch], hot: hotId === 's:' + ch, r: 13, col: UI.CY });
          icon(g, 'solo', x + 95, 655, 30, { colour: UI.INK, width: 2 });
        });
        drawH(g, 'deltime',   1120, 150, 600, 84);
        drawH(g, 'revamt',    1120, 310, 600, 84);
        drawH(g, 'distdrive', 1120, 470, 600, 84);
        drawH(g, 'distcolor', 1120, 630, 600, 84);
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
        UI.seg(g, 110, 660, 380, 96, ['ON', 'OFF'], Bass.QUIRKS ? 0 : 1);
        UI.word(g, 'STYLE', 820, 634, { size: 20, track: 0.2, colour: UI.MUT });
        UI.key(g, 620, 660, 400, 96, { on: styleOn, hot: hotId === 'style', r: 14, disabled: !STYLE });
        UI.word(g, STYLE ? (styleOn ? 'MY DOWNLOADS' : 'OFF') : 'NOTHING LEARNED', 820, 708,
                { size: 21, track: 0.16, colour: STYLE ? UI.INK : UI.MUT });
        readout(g, RX, RY, RW, RH);
      };
    }
  };

  let pagePaint = null;
  function buildPage(name) {
    pagePaint = BUILD[name]();
    /* the way out is on every page */
    box(SHOT, 'close', SHW - 110, 24, 70, 70, () => closePage());
  }

  function paintSheet() {
    if (!page) return;
    const g = sheet.g;
    UI.sheet(g, SHW, SHH);
    UI.word(g, page, 56, 52, { size: 28, track: 0.42, colour: UI.MUT, align: 'left' });
    UI.key(g, SHW - 110, 24, 70, 70, { hot: hotId === 'close', col: UI.HOT, r: 18 });
    const cx = SHW - 75, cy = 59 + (hotId === 'close' ? -1 : 0);
    g.strokeStyle = UI.INK; g.lineWidth = 4; g.lineCap = 'round';
    g.beginPath(); g.moveTo(cx - 13, cy - 13); g.lineTo(cx + 13, cy + 13);
    g.moveTo(cx + 13, cy - 13); g.lineTo(cx - 13, cy + 13); g.stroke();
    pagePaint();
    sheet.tex.needsUpdate = true;
  }
  function paint() { paintBar(); paintSheet(); }

  /* ---- input ------------------------------------------------------- */
  function press(face, ray) {
    const h = hitFor(face, ray);
    if (!h || !h.r) return false;
    hotId = h.r.id;
    if (h.r.drag) { grabbed = h.r; h.r.drag(h.u, h.v, true); }
    else h.r.act(h.u, h.v);
    paint();
    return true;
  }
  bar.pick.userData.onSelect = () => press(bar, rayRef);
  sheet.pick.userData.onSelect = () => press(sheet, rayRef);

  function grabConsole(obj) {
    if (obj !== bar.pick && obj !== sheet.pick) return false;
    const face = obj === bar.pick ? bar : sheet;
    const h = hitFor(face, rayRef);
    if (h && h.r && h.r.drag) { grabbed = h.r; grabbed.face = face; h.r.drag(h.u, h.v, true); paint(); return true; }
    return false;
  }
  function releaseConsole() { grabbed = null; }
  function aim(ray) {
    rayRef = ray || rayRef;
    if (!grabbed) return;
    const h = hitFor(grabbed.face || sheet, rayRef);
    if (h) { grabbed.drag(h.u, h.v, false); paint(); }
  }

  /* ---- the frame --------------------------------------------------- */
  let road = 0, flash = 0, lastCur = -1;
  function update(t, dt = 0.016, hovered = null, raycaster = null) {
    if (raycaster) rayRef = raycaster;

    const onFace = hovered === bar.pick || (hovered === sheet.pick && sheet.grp.visible);
    const under = onFace ? hitFor(hovered === bar.pick ? bar : sheet, raycaster) : null;
    const nowHot = under && under.r ? under.r.id : null;
    if (nowHot !== hotId) { hotId = nowHot; paint(); }

    /* Anything the surfaces show that can change without a press —
       the transport running, a take moving, a channel going quiet —
       is caught here rather than by remembering to repaint at each
       of the places that could change it. */
    const sig = sigOf();
    if (sig !== pageSig) { pageSig = sig; paint(); }

    const v = transport.view;
    const pos = v.playing ? v.pos : idlePos;
    layRoad(pos);

    /* the kick, read off the line rather than off a callback: a
       scheduler fires a quarter second early and the flash would
       land before the sound */
    if (v.playing && v.cur !== lastCur) {
      lastCur = v.cur;
      if (v.cur % 4 === 0) flash = 1;
    }
    flash = Math.max(0, flash - dt * 4);
    road += dt * (v.playing ? STEP_Z / (60 / P.tempo / 4) : 0);

    /* While it plays the sky follows what the filter ACTUALLY did,
       accent envelope and all, so the rings breathe per note; stopped,
       it follows the fader, so dragging CUTOFF still shows you
       something. */
    sky.update(dt, { cut: v.playing ? Bass.lastCut : toNorm(FADERS.cutoff, P.cutoff), flash, road });

    /* The sphere rides on the eye. If its centre is anywhere else the
       interpolated vDir stops being the view direction and the floor
       plane the shader intersects comes out at the wrong angle. With
       it on the eye, the floor is uEye below, which is the real head
       height, so it stays put when you duck. */
    const cw = camera.getWorldPosition(_p);
    sky.mesh.position.copy(cw).sub(group.position);
    sky.uniforms.uEye.value = Math.max(0.2, cw.y);
  }

  /* ---- coming and going -------------------------------------------- */
  async function arm() {
    Bass.init(); Bass.resume();
    if (!pattern.length) generate(true); else paint();
  }
  function allOff() {
    transport.stop();
    Bass.silence();
  }

  paint();

  return {
    group, update, arm, allOff, aim, surfaces: { bar, sheet }, grabConsole, releaseConsole,
    console: [bar.pick, sheet.pick],
    touch: [],
    transport, P, Bass, sky,
    get pattern() { return pattern; },
    get page() { return page; },
    openPage: n => openPage(n), closePage,
    generate, reshape, setParam,
    get root() { return root; }, get scale() { return scaleIdx; },
    get takes() { return history.length; },
    get at() { return hpos; },
    get seed() { return JSON.stringify(seed); },
    goHistory,
    get style() { return STYLE ? { on: styleOn, n: STYLE.n } : null; },
    scrub(d) { const L = pattern.length || 1; idlePos = ((idlePos + d) % L + L) % L; },
    hot: () => hotId
  };
}
