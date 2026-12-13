/* ---------------------------------------------------------------------------
   SYNAPSE in the room — the instrument that stands in the studio.

   The engine (synapse-engine.js) knows harmony and sound and nothing about
   a screen. This module knows the room and nothing about harmony beyond
   what it asks the engine for. Nothing in index.html learns either: it
   calls mount() with a place to put it.

   SYNAPSE is not a room: it is a black expanse you are teleported into,
   with the neurons floating in it and stars behind them.

   The layout follows the 2D app: seven neurons in a ring, in the order
   [0,4,1,5,2,6,3], so each neighbour is a fifth away and the colours flow
   round the ring rather than jumping about. The same links are drawn
   between them, the scale's neighbours plus the four the app adds by hand.
   --------------------------------------------------------------------------- */

import { Harmony, Synth, rgbOfPc } from './synapse-engine.js';

export const ORDER = [0, 4, 1, 5, 2, 6, 3];

/* the ring, then the four extra threads the 2D app strings across it */
export const LINKS = (() => {
  const out = [];
  for (let i = 0; i < 7; i++) out.push([ORDER[i], ORDER[(i + 1) % 7]]);
  return out.concat([[6, 0], [3, 4], [5, 0], [1, 3]]);
})();

/* The 2D app lays the seven out on a circle in x and y with a small wobble
   in z, and you look AT it. Standing in the middle of that circle instead
   was the obvious first try in three dimensions and it was wrong: you can
   see one neuron at a time, and the threads between the others sweep past
   your face. So the constellation keeps its own shape and floats in front
   of you, near enough to point at and far enough to hold all seven at
   once. */
export const RING = {
  r: 1.22,         /* radius of the circle the seven sit on */
  y: 1.74,         /* its middle, above eye height: the lowest neuron has
                      to clear the hint bar at the bottom of a phone */
  z: -3.00,        /* how far out it floats */
  wob: 0.34,       /* the 2D app's z wobble, in metres */
  orb: 0.17
};

/* where a neuron sits, in the instrument's own space */
export function seatOf(slot) {
  const a = slot * Math.PI * 2 / 7;
  return {
    x: Math.sin(a) * RING.r,
    y: RING.y - Math.cos(a) * RING.r,
    z: RING.z + RING.wob * Math.sin(a * 2 + 0.6),
    a
  };
}

/* What the 2D app plays when you wake a neuron: the bass quietly under the
   three notes above it. Taken from its own start(), not invented here. */
const BASS_VEL = 0.30, NOTE_VEL = 0.72;

/* The bend clock, in multiples of the neuron's own radius, read straight
   off the 2D app: its heart is R0, the ring of slices runs from 0.85 R0
   to 3 R0, and the slice you are on pops out to 3.25 R0. Twelve slices of
   30 degrees with a small gap each side, the first at twelve o'clock and
   the rest clockwise, which is also the order of the keys 1-9, 0, -, =.
   Inside R0 there is no bend: that is the plain chord. */
const CLOCK = { rin: 0.85, rout: 3.0, pop: 3.25, inner: 0.78, step: Math.PI / 6, gap: 0.035 };

export function mount({ THREE, scene, camera, key = 7, mode = 'major' }) {
  const group = new THREE.Group();
  group.visible = false;                 /* nobody is in here until they are */
  scene.add(group);

  /* The expanse. No floor and no walls: the 2D app's starfield, far enough
     out to have no parallax worth speaking of, so it reads as distance
     rather than as a wall of dots. Points are one draw call for all of it. */
  const STARS = 1400;
  const starPos = new Float32Array(STARS * 3);
  const starCol = new Float32Array(STARS * 3);
  for (let i = 0; i < STARS; i++) {
    /* on a shell, not in a box, or the corners would be denser than ahead */
    const u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2;
    const r = 26 + Math.random() * 34, w = Math.sqrt(1 - u * u);
    starPos[i * 3]     = r * w * Math.cos(th);
    starPos[i * 3 + 1] = r * u * 0.55 + 2;
    starPos[i * 3 + 2] = r * w * Math.sin(th);
    const b = 0.25 + Math.random() * 0.75;
    starCol[i * 3] = b * 0.82; starCol[i * 3 + 1] = b * 0.88; starCol[i * 3 + 2] = b;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  starGeo.setAttribute('color', new THREE.BufferAttribute(starCol, 3));
  /* A point sprite with no map is a square, and 1400 squares read as
     pixels rather than as stars, so one small round dot is drawn once and
     every star shares it. */
  const dot = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d');
    const rg = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    rg.addColorStop(0.00, 'rgba(255,255,255,1)');
    rg.addColorStop(0.35, 'rgba(255,255,255,0.72)');
    rg.addColorStop(1.00, 'rgba(255,255,255,0)');
    g.fillStyle = rg; g.fillRect(0, 0, 64, 64);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  })();
  const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({
    size: 0.42, sizeAttenuation: true, vertexColors: true, map: dot,
    transparent: true, opacity: 0.95, depthWrite: false,
    blending: THREE.AdditiveBlending
  }));
  group.add(stars);

  const orbGeo = new THREE.SphereGeometry(RING.orb, 40, 28);
  const linkGeo = new THREE.CylinderGeometry(0.004, 0.004, 1, 6, 1, true);

  /* one pale material for every thread: the colour lives in the orbs, and
     a thread that tried to be two colours at once would only muddy them */
  const linkMat = new THREE.MeshBasicMaterial({
    color: 0x8ea4bd, transparent: true, opacity: 0.22, depthWrite: false
  });

  /* Nothing lights the expanse, and a sphere lit only by its own emissive
     colour is a flat disc. One dim lamp beside the viewer is enough to put
     a highlight on each orb and bring the roundness back, without making
     the place look like a room. */
  const lamp = new THREE.PointLight(0xdfe8ff, 2.6, 14, 1.6);
  lamp.position.set(0.9, 2.3, 0.8);
  group.add(lamp);
  group.add(new THREE.AmbientLight(0x404a60, 0.5));

  const neurons = ORDER.map((deg, slot) => {
    const seat = seatOf(slot);
    const mat = new THREE.MeshStandardMaterial({
      roughness: 0.34, metalness: 0.08, envMapIntensity: 0.4
    });
    const mesh = new THREE.Mesh(orbGeo, mat);
    mesh.position.set(seat.x, seat.y, seat.z);
    group.add(mesh);
    return { deg, slot, seat, mesh, mat, chord: null, rgb: [200, 200, 255], lit: 0, on: false };
  });

  const byDeg = new Map(neurons.map(n => [n.deg, n]));

  /* the threads, laid between the seats once: the ring does not move */
  const links = LINKS.map(([a, b]) => {
    const A = byDeg.get(a).mesh.position, B = byDeg.get(b).mesh.position;
    const m = new THREE.Mesh(linkGeo, linkMat);
    m.position.copy(A).add(B).multiplyScalar(0.5);
    m.scale.y = A.distanceTo(B);
    m.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      new THREE.Vector3().subVectors(B, A).normalize()
    );
    group.add(m);
    return m;
  });

  /* Ask the engine what each neuron is, and take its colour from the same
     hue wheel the 2D app uses, so a chord looks the same in both. */
  function retune(k = key, md = mode) {
    key = k; mode = md;
    neurons.forEach(n => {
      n.chord = Harmony.chord(key, mode, n.deg);
      n.rgb = rgbOfPc(n.chord.rootPc, n.chord.quality);
      const [r, g, b] = n.rgb.map(v => v / 255);
      n.mat.color.setRGB(r * 0.22, g * 0.22, b * 0.22);
      n.mat.emissive.setRGB(r, g, b);
      n.mat.emissiveIntensity = 0.46;
    });
  }
  retune(key, mode);

  /* Breathing, so the ring is alive before anything is touched. Each
     neuron on its own phase, or seven lamps blinking together would look
     like a fault rather than a pulse. */
  function update(t, dt = 0.016, hovered = null) {
    if (clock.visible) clock.quaternion.copy(camera.quaternion);
    const k = 1 - Math.pow(0.0008, dt);
    neurons.forEach(n => {
      const want = (n.on ? 1 : 0) + (hovered === n.mesh ? 0.45 : 0);
      n.lit += (Math.min(want, 1) - n.lit) * k;
      const breath = 0.40 + 0.09 * Math.sin(t * 0.9 + n.slot * 0.9);
      n.mat.emissiveIntensity = breath + n.lit * 1.15;
      n.mesh.scale.setScalar(1 + n.lit * 0.13);
    });
  }

  /* ---- the bend clock ----------------------------------------------
     One clock, moved to whichever neuron is being held. It is drawn over
     everything and turned to face you, because in the app it is painted
     flat on the glass in front of the neuron and that is what it has to
     look like. */
  const R0 = RING.orb;
  const clock = new THREE.Group();
  clock.visible = false;
  clock.renderOrder = 900;
  scene.add(clock);

  const sectorGeo = (rOut) => i => new THREE.RingGeometry(
    CLOCK.rin * R0, rOut * R0, 18, 1,
    Math.PI / 2 - (i + 0.5) * CLOCK.step + CLOCK.gap,
    CLOCK.step - CLOCK.gap * 2
  );
  const geoFlat = Array.from({ length: 12 }, (_, i) => sectorGeo(CLOCK.rout)(i));
  const geoPop  = Array.from({ length: 12 }, (_, i) => sectorGeo(CLOCK.pop)(i));

  /* the outline of a slice: out along the far arc, back along the near one */
  function edgeGeo(i, rOut) {
    const a0 = Math.PI / 2 - (i + 0.5) * CLOCK.step + CLOCK.gap;
    const a1 = a0 + CLOCK.step - CLOCK.gap * 2;
    const pts = [];
    const N = 10;
    for (let k = 0; k <= N; k++) { const a = a0 + (a1 - a0) * k / N; pts.push(Math.cos(a) * rOut * R0, Math.sin(a) * rOut * R0, 0); }
    for (let k = N; k >= 0; k--) { const a = a0 + (a1 - a0) * k / N; pts.push(Math.cos(a) * CLOCK.rin * R0, Math.sin(a) * CLOCK.rin * R0, 0); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pts), 3));
    return g;
  }
  const edgeFlat = Array.from({ length: 12 }, (_, i) => edgeGeo(i, CLOCK.rout));
  const edgePop  = Array.from({ length: 12 }, (_, i) => edgeGeo(i, CLOCK.pop));

  const slices = Array.from({ length: 12 }, (_, i) => {
    /* additive, because the app paints the clock with 'lighter' on: the
       slices add their colour to what is behind them rather than greying
       it, which is why they glow instead of looking like dark wedges */
    const fill = new THREE.Mesh(geoFlat[i], new THREE.MeshBasicMaterial({
      transparent: true, opacity: 0.1, side: THREE.DoubleSide,
      depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending
    }));
    const edge = new THREE.LineLoop(edgeFlat[i], new THREE.LineBasicMaterial({
      transparent: true, opacity: 0.32, depthTest: false,
      blending: THREE.AdditiveBlending
    }));
    fill.renderOrder = 900; edge.renderOrder = 901;
    clock.add(fill); clock.add(edge);
    return { fill, edge };
  });

  /* the heart's own outline, bright while no bend is chosen */
  const heartRing = new THREE.LineLoop(
    (() => {
      const pts = []; const N = 48;
      for (let k = 0; k < N; k++) { const a = k / N * Math.PI * 2; pts.push(Math.cos(a) * CLOCK.inner * R0, Math.sin(a) * CLOCK.inner * R0, 0); }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pts), 3));
      return g;
    })(),
    new THREE.LineBasicMaterial({ transparent: true, opacity: 0.7, depthTest: false,
                                  blending: THREE.AdditiveBlending })
  );
  heartRing.renderOrder = 902;
  clock.add(heartRing);

  /* the blob of light the app blits on the slice you are on */
  const tip = new THREE.Sprite(new THREE.SpriteMaterial({
    map: dot, transparent: true, opacity: 0, depthTest: false,
    blending: THREE.AdditiveBlending
  }));
  tip.scale.setScalar(R0 * 2.4);
  tip.renderOrder = 903;
  clock.add(tip);

  /* the twelve colours around one neuron, exactly as the app works them
     out: the pitch each bend brings in, coloured minor if its third is */
  function beadsFor(c) {
    return Harmony.MODS.map((_, m) =>
      rgbOfPc(Harmony.blendPc(c, m), Harmony.blend(c, m).intervals[1] === 3 ? 'min' : 'maj'));
  }

  let bend = null, beads = null;

  function paintClock() {
    slices.forEach((sl, i) => {
      const on = i === bend;
      const [r, g, b] = beads[i].map(v => v / 255);
      sl.fill.geometry = on ? geoPop[i] : geoFlat[i];
      sl.edge.geometry = on ? edgePop[i] : edgeFlat[i];
      sl.fill.material.color.setRGB(r, g, b);
      sl.edge.material.color.setRGB(r, g, b);
      sl.fill.material.opacity = on ? 0.5 : 0.1;
      sl.edge.material.opacity = on ? 0.95 : 0.32;
    });
    heartRing.material.opacity = bend == null ? 0.7 : 0.2;
    if (bend == null) { tip.material.opacity = 0; }
    else {
      const a = Math.PI / 2 - bend * CLOCK.step;
      tip.position.set(Math.cos(a) * CLOCK.pop * R0, Math.sin(a) * CLOCK.pop * R0, 0.001);
      const [r, g, b] = beads[bend].map(v => v / 255);
      tip.material.color.setRGB(r, g, b);
      tip.material.opacity = 0.8;
    }
  }

  /* ---- sound -------------------------------------------------------
     Web Audio will not start outside a user gesture, so arm() is called
     from the press that brings you in here, not from the frame loop.
     Holding a neuron sounds it and opens its clock; letting go stops it,
     which is what the 2D app does and what the bends need. */
  let audio = null, ringing = null;

  function arm() {
    if (!audio) audio = Synth.init(108).catch(e => { audio = null; throw e; });
    return audio;
  }

  function silence() {
    if (!ringing) return;
    const r = ringing; ringing = null;
    r.n.on = false;
    r.bass.stop();
    r.voices.forEach(v => v.stop());
    r.voices.clear();
  }

  /* Hold a neuron: it sounds, and its clock opens. Exactly the app's
     start() — press and it plays, let go and it stops. */
  function hold(n) {
    arm();
    silence();
    bend = null;
    beads = beadsFor(n.chord);
    const v = Harmony.voice(n.chord, 0, 0);
    ringing = { n, bass: Synth.note(v.bass, BASS_VEL), voices: new Map(), notes: v.notes };
    v.notes.forEach(m => ringing.voices.set(m, Synth.note(m, NOTE_VEL)));
    n.on = true;
    clock.position.copy(n.mesh.position).add(group.position);
    clock.visible = true;
    paintClock();
  }

  /* Drifting between bends: stop what the new chord does not want, start
     what it does, leave the rest sounding. The app's retune(), note for
     note, so a bend slides rather than restarting the chord. */
  function setBend(m) {
    if (m === bend) return;
    bend = m;
    paintClock();
    if (!ringing) return;
    const c = m == null ? ringing.n.chord : Harmony.blend(ringing.n.chord, m);
    const want = Harmony.voice(c, 0, 0).notes;
    const set = new Set(want);
    for (const [note, v] of ringing.voices) {
      if (!set.has(note)) { v.stop(); ringing.voices.delete(note); }
    }
    want.forEach(note => {
      if (!ringing.voices.has(note)) ringing.voices.set(note, Synth.note(note, 0.7));
    });
    ringing.notes = want;
  }

  /* Which slice the pointer is on. The clock faces you, so the ray is met
     with the plane it lies in and the hit read in the clock's own x and y
     — the app's own atan2, with y up instead of down. */
  const _plane = new THREE.Plane();
  const _hit = new THREE.Vector3();
  const _n = new THREE.Vector3(), _r = new THREE.Vector3(), _u = new THREE.Vector3();
  function aim(raycaster) {
    if (!ringing || !clock.visible) return;
    camera.getWorldDirection(_n);
    _plane.setFromNormalAndCoplanarPoint(_n, clock.position);
    if (!raycaster.ray.intersectPlane(_plane, _hit)) return;
    _hit.sub(clock.position);
    _r.setFromMatrixColumn(camera.matrixWorld, 0).normalize();
    _u.setFromMatrixColumn(camera.matrixWorld, 1).normalize();
    const x = _hit.dot(_r), y = _hit.dot(_u);
    if (Math.hypot(x, y) < R0) { setBend(null); return; }
    const a = Math.atan2(x, y);                       /* 0 at twelve, clockwise */
    setBend(((Math.round(a / CLOCK.step) % 12) + 12) % 12);
  }

  function letGo() {
    silence();
    clock.visible = false;
    bend = null;
  }

  neurons.forEach(n => { n.mesh.userData.onSelect = () => { hold(n); }; });

  return {
    group, neurons, links, stars, update, retune,
    arm, hold, aim, letGo, silence, setBend, clock,
    get bend() { return bend; },
    neuronOf: o => neurons.find(n => n.mesh === o) || null,
    engine: { Harmony, Synth },          /* so a test can check the real thing */
    get ringing() { return ringing ? { deg: ringing.n.deg, notes: ringing.notes.slice(), bend } : null; },
    get key() { return key; },
    get mode() { return mode; },
    meshes: neurons.map(n => n.mesh)
  };
}
