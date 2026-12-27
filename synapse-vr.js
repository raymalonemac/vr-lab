/* ---------------------------------------------------------------------------
   SYNAPSE in the room — the instrument you are teleported into.

   The engine (synapse-engine.js) knows harmony and sound and nothing about
   a screen. This module knows the expanse and nothing about harmony beyond
   what it asks the engine for. Nothing in index.html learns either: it
   calls mount() with a place to put it.

   SYNAPSE is not a room: it is a black expanse with the neurons floating
   in it, dust riding the ring they sit on and a nebula far behind.

   Everything here is the 2D app's own drawing, read off its source and
   rebuilt in three dimensions rather than re-imagined. The app is already
   a 3D scene: it holds its neurons in x, y and z and projects them to a
   canvas by hand. So each number below is the app's number, converted
   once through S — the pixels-per-metre the app's own stage works in —
   and the shapes are the shapes its draw loop makes: eight recursive
   dendrites per neuron, three tilted electron orbits, a halo, a ring of
   twelve beads where the bends live, curved threads between neighbours.

   The app's axes are a canvas's: y runs down the screen and z runs away
   from you. Three.js has y up and z coming towards you, so a point of the
   app's is read here as (x, -y, -z). seatOf and the dendrites are already
   converted; the comments keep the app's own signs.
   --------------------------------------------------------------------------- */

import { Harmony, Synth, rgbOfPc } from './synapse-engine.js';
import { makeTransport, PULSES, RATES, RATE_NAMES, BPM_MIN, BPM_MAX, MAX_BARS } from './synapse-transport.js';
import * as UI from './synapse-ui.js';
import { movable } from './panel-move.js';
import { synapseWorld } from './synapse-world.js';
import { synapseBodies } from './synapse-body.js';
import {
  NEBULA, VOICE_ART, VOICE_GLYPHS, PULSE_ART, PULSE_GLYPHS,
  rateArt, octsArt, heightArt, heightGlyph, spreadArt, spreadGlyph,
  MIX_ROWS, DIVS, divArt, DRUM_ART, beatGlyph, mixGlyph, WEAVE_ART, ARROW_L, ARROW_R
} from './synapse-glyphs.js';

export const ORDER = [0, 4, 1, 5, 2, 6, 3];

/* the ring, then the four extra threads the 2D app strings across it */
export const LINKS = (() => {
  const out = [];
  for (let i = 0; i < 7; i++) out.push([ORDER[i], ORDER[(i + 1) % 7]]);
  return out.concat([[6, 0], [3, 4], [5, 0], [1, 3]]);
})();

/* The app's stage: S = min(W,H) * .36 pixels to one of its world units.
   On the landscape stage it is built for — 1440 by 900 — that is 324, and
   every size the app draws in pixels divides by it to become metres here.
   Keeping S explicit is what lets the rest of this file quote the app's
   own numbers (a 15px core, a 70px halo, a 40px clock) unchanged.

   It is also the one number that sizes the instrument. S is how many of
   the app's pixels go into a metre, so a smaller S makes everything —
   ring, cores, dendrites, halos, bend clock — bigger together and in the
   app's own proportions. 324 was life size on a laptop and far too small
   in a headset: the constellation sat in the middle of the sky like a
   trinket. 150 makes it nearly six metres across, and it is pushed back
   to match, so you stand off from it and it fills the view. */
const S = 118;   /* Dec 24, 2026: a little larger again, now that the seven stand round you rather than in front of you */

/* The app lays the seven out on an ellipse, not a circle: a landscape
   stage, wide and shallow, with a small wobble in z. Its own numbers are
   (W * .3) / S across and (H * .28) / S high. */
export const RING = {
  rx: (1440 * 0.30) / S,   /* 1.33 m: half the width of the constellation */
  ry: (900 * 0.28) / S,    /* 0.78 m: half its height */
  wob: 0.30,               /* the app's z wobble, .3 of a world unit */
  y: 2.10,                 /* its middle: the ring is 3.4m tall, so its
                              middle sits well above eye height and you
                              look up at the tonic, down at the fifth */
  z: -5.20,                /* how far out it floats — far enough to stand
                              off from and see all seven at once */
  pick: 0.34               /* the invisible ball you press — the visible
                              core is 5cm, far too small to point at */
};

/* where a neuron sits. The app: p = [sin a * rx, -cos a * ry, .3 sin(2a+.6)],
   and with y running down its screen that puts the tonic at the top. */
/* Dec 24, 2026 — SYNAPSE as a place you stand inside. The app's stage is a
   flat ellipse hung in front of you; WRAP bends that stage round the player:
   what was across the ellipse goes round you in a wide horseshoe four metres
   out, what was its top (the tonic) stands ahead and high, its bottom comes
   round behind your shoulders and low, the app's small wobble in depth
   becomes height, and the middle of the stage is lifted into a dome over
   your head, so the threads between neurons arc above you. Every number of
   the app's still goes through here, so its proportions are kept. */
export const AROUND = { r: 4.2, cz: -2.0, y: 1.85, tilt: 0.75, dome: 1.55, turn: 0.85 };
export function wrap3(x, y, z, out = {}) {
  const u = x / RING.rx, v = (y - RING.y) / RING.ry, d = z - RING.z, rho = Math.hypot(u, v), th = Math.atan2(u, v) * AROUND.turn;
  out.x = Math.sin(th) * rho * AROUND.r;
  out.z = AROUND.cz - Math.cos(th) * rho * AROUND.r;
  out.y = AROUND.y + Math.cos(th) * rho * AROUND.tilt + d * 1.2 + Math.max(0, 1 - rho * rho) * AROUND.dome;
  return out;
}
export const APEX = [0, AROUND.y + AROUND.dome, AROUND.cz];
export function seatOf(slot) {
  const a = slot * Math.PI * 2 / 7;
  const p = wrap3(Math.sin(a) * RING.rx, RING.y + Math.cos(a) * RING.ry, RING.z - RING.wob * Math.sin(a * 2 + 0.6));
  return { x: p.x, y: p.y, z: p.z, a };
}

/* What the 2D app plays when you wake a neuron: the bass quietly under the
   three notes above it. Taken from its own start(), not invented here. */
const BASS_VEL = 0.30, NOTE_VEL = 0.72;

/* The bend clock, in multiples of R0, read straight off the 2D app: its
   heart is R0, the ring of slices runs from 0.85 R0 to 3 R0, and the slice
   you are on pops out to 3.25 R0. Twelve slices of 30 degrees with a small
   gap each side, the first at twelve o'clock and the rest clockwise, which
   is also the order of the keys 1-9, 0, -, =. Inside R0 there is no bend:
   that is the plain chord. R0 itself is the app's clamp(min(W,H)*.07,26,40)
   — 40 pixels on its stage, so 40/S here. It is the neuron's halo, not its
   core: in the app the core is a speck and the clock is drawn around it. */
/* the app's key ring runs round the circle of fifths, not up the
   chromatic scale, so stepping the key moves the way its ring does */
const FIFTHS = [0, 7, 2, 9, 4, 11, 6, 1, 8, 3, 10, 5];
const KEY_NAMES = {
  major: ['C', 'D\u266d', 'D', 'E\u266d', 'E', 'F', 'F\u266f', 'G', 'A\u266d', 'A', 'B\u266d', 'B'],
  minor: ['C', 'C\u266f', 'D', 'E\u266d', 'E', 'F', 'F\u266f', 'G', 'G\u266f', 'A', 'B\u266d', 'B']
};
/* the seven degrees, as the app names them on its sheet */
const DEGREES = ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii\u00b0'];
/* the app's three spreads, its state.inv */
const SPREADS = ['close', 'open', 'wide'];
const VOICE_NAMES = ['nebula', 'glass', 'pluck', 'prism', 'choir', 'organ', 'strings', 'keys',
                     'marimba', 'brass', 'poly', 'flute', 'harp', 'music box', 'chip', 'drone',
                     'shimmer', 'air'];

const CLOCK = { rin: 0.85, rout: 3.0, pop: 3.25, inner: 0.78, step: Math.PI / 6, gap: 0.035 };

/* ---- the app's own dendrite grower ---------------------------------
   Verbatim from its grow(): a filament that wanders, with a one-in-four
   chance at each interior step of throwing a shorter branch of its own,
   two deep. The randomness is the point — no two neurons are alike. */
const rnd = (a, b) => a + Math.random() * (b - a);
const norm = v => { const m = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / m, v[1] / m, v[2] / m]; };

function grow(p, dir, len, depth, out) {
  const n = Math.max(4, Math.round(len * S / 7)), step = len / n;
  let d = dir, c = p.slice();
  const pts = [c.slice()];
  for (let i = 1; i <= n; i++) {
    d = norm([d[0] + rnd(-0.5, 0.5), d[1] + rnd(-0.5, 0.5), d[2] + rnd(-0.5, 0.5)]);
    c = [c[0] + d[0] * step, c[1] + d[1] * step, c[2] + d[2] * step];
    pts.push(c.slice());
    if (depth < 2 && i > 1 && i < n - 1 && Math.random() < 0.24)
      grow(c, norm([d[0] + rnd(-1, 1), d[1] + rnd(-1, 1), d[2] + rnd(-1, 1)]),
           len * rnd(0.35, 0.6), depth + 1, out);
  }
  out.push({ pts, depth, ph: Math.random() * 6.28 });
}

export function mount({ THREE, scene, camera, key = 7, mode = 'major', T = k => k, watching = () => false, low = false }) {
  const group = new THREE.Group();
  group.visible = false;                 /* nobody is in here until they are */
  scene.add(group);

  /* One soft round dot, drawn once, shared by every point sprite in the
     place: stars, dust, dendrite glow, electrons, beads. A point sprite
     with no map is a square, and squares read as broken pixels. */
  const dot = (() => {
    const N = 256;
    const c = document.createElement('canvas');
    c.width = c.height = N;
    const g = c.getContext('2d');
    const rg = g.createRadialGradient(N / 2, N / 2, 0, N / 2, N / 2, N / 2);
    rg.addColorStop(0.00, 'rgba(255,255,255,1)');
    rg.addColorStop(0.30, 'rgba(255,255,255,0.95)');
    rg.addColorStop(0.55, 'rgba(255,255,255,0.35)');
    rg.addColorStop(1.00, 'rgba(255,255,255,0)');
    g.fillStyle = rg; g.fillRect(0, 0, N, N);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  })();

  /* a wider, softer dot for the halo: the app's glow(), a gradient that
     falls away slowly so a big one reads as light rather than as a disc */
  const glowTex = (() => {
    const N = 512;
    const c = document.createElement('canvas');
    c.width = c.height = N;
    const g = c.getContext('2d');
    const rg = g.createRadialGradient(N / 2, N / 2, 0, N / 2, N / 2, N / 2);
    rg.addColorStop(0.00, 'rgba(255,255,255,0.95)');
    rg.addColorStop(0.18, 'rgba(255,255,255,0.48)');
    rg.addColorStop(0.45, 'rgba(255,255,255,0.14)');
    rg.addColorStop(1.00, 'rgba(255,255,255,0)');
    g.fillStyle = rg; g.fillRect(0, 0, N, N);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  })();

  /* The stars and the dust are points of light, not blobs. The shared
     soft dot is right for a glow and wrong for them: at a few pixels
     across its gradient has no core left and they read as something out
     of focus drifting past the lens. This one is a disc with just enough
     edge on it to stop the aliasing. */
  const pin = (() => {
    const N = 128;
    const c = document.createElement('canvas');
    c.width = c.height = N;
    const g = c.getContext('2d');
    const rg = g.createRadialGradient(N / 2, N / 2, 0, N / 2, N / 2, N / 2);
    rg.addColorStop(0.00, 'rgba(255,255,255,1)');
    rg.addColorStop(0.42, 'rgba(255,255,255,1)');
    rg.addColorStop(0.60, 'rgba(255,255,255,0.55)');
    rg.addColorStop(0.80, 'rgba(255,255,255,0.08)');
    rg.addColorStop(1.00, 'rgba(255,255,255,0)');
    g.fillStyle = rg; g.fillRect(0, 0, N, N);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  })();

  const additive = o => Object.assign({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
  }, o);

  /* ---- the nebula ----------------------------------------------------
     The app paints five coloured clouds behind its stars, with a canvas
     gradient. A canvas will not do here: it has to cover the whole sky,
     and any texture big enough to look sharp on a headset at arm's reach
     from your eye would be tens of megabytes and still soften when you
     turn your head. So the clouds are worked out per pixel instead — the
     app's own five blobs, their positions and colours and weights
     unchanged, as a few lines of arithmetic with no resolution at all.
     A little hashed grain on top, because a pure gradient this large
     bands into visible steps on an 8-bit display. */
  const sky = (() => {
    const sky = new THREE.Mesh(
      new THREE.SphereGeometry(52, 48, 32),
      new THREE.ShaderMaterial({
        side: THREE.BackSide, depthWrite: false, fog: false, defines: low ? { LOW: 1 } : {},
        uniforms: {},
        vertexShader: `
          varying vec3 vDir;
          void main() {
            vDir = normalize(position);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }`,
        fragmentShader: `
          precision highp float;
          varying vec3 vDir;

          /* the app's blobs: x, y, radius, then colour and weight */
          const int N = 5;

          float hash(vec2 p) {
            return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
          }

          void main() {
            vec3 d = normalize(vDir);
            /* the sky as the app's stage: across is the way you are facing,
               up is up, and the whole stage is a little over a turn wide */
            vec2 uv = vec2(atan(d.z, d.x) / 6.2831853 + 0.5, asin(clamp(d.y, -1.0, 1.0)) / 3.1415927 + 0.5);

            vec3 col = vec3(0.016, 0.020, 0.039);     /* the app's near-black */

            vec4 P[N];
            vec4 C[N];
            P[0] = vec4(0.20, 0.24, 0.70, 0.20); C[0] = vec4(80.0,  56.0, 190.0, 0.0);
            P[1] = vec4(0.84, 0.74, 0.58, 0.12); C[1] = vec4(20.0, 130.0, 140.0, 0.0);
            P[2] = vec4(0.50, 0.55, 0.90, 0.30); C[2] = vec4(14.0,  18.0,  70.0, 0.0);
            P[3] = vec4(0.70, 0.16, 0.34, 0.06); C[3] = vec4(150.0, 60.0, 180.0, 0.0);
            P[4] = vec4(0.30, 0.88, 0.45, 0.09); C[4] = vec4(40.0,  80.0, 190.0, 0.0);

            for (int i = 0; i < N; i++) {
              vec2 q = uv - P[i].xy;
              q.x -= floor(q.x + 0.5);              /* the sky wraps */
              q.y *= 1.9;                           /* the app's stage is landscape */
              float r = length(q) / (P[i].z * 0.62);
              float f = 1.0 - smoothstep(0.0, 1.0, r);
              col += C[i].rgb / 255.0 * P[i].w * f * f;
            }

            #ifndef LOW
            /* wisps of glowing gas drawn out across the sky, tinted by the clouds behind them */
            { vec2 q = uv * vec2(7.0, 4.0); float f = 0.0, amp = 0.5; for (int o = 0; o < 4; o++) { vec2 i = floor(q), w = fract(q); w = w * w * (3.0 - 2.0 * w); float a = hash(i), b = hash(i + vec2(1.0, 0.0)), c = hash(i + vec2(0.0, 1.0)), e = hash(i + vec2(1.0, 1.0)); f += amp * mix(mix(a, b, w.x), mix(c, e, w.x), w.y); q = q * 2.03 + vec2(1.7, 9.2); amp *= 0.5; }
              float wisp = smoothstep(0.52, 0.85, f) * (1.0 - abs(d.y) * 0.6); col += wisp * (vec3(0.20, 0.10, 0.34) + col * 4.0); }
            #endif
            /* grain: a gradient this wide bands without it */
            float n = hash(gl_FragCoord.xy) - 0.5;
            col += n * 0.012;

            /* everything above is in the app's own sRGB numbers, as a
               canvas would mix them. The renderer works in linear light
               and encodes on the way out, so decode once here or a
               near-black sky comes out a washed grey-blue. */
            gl_FragColor = vec4(pow(max(col, 0.0), vec3(2.2)), 1.0);
            #include <colorspace_fragment>
          }`
      })
    );
    sky.renderOrder = -1;
    sky.frustumCulled = false;
    group.add(sky);
    return sky;
  })();

  /* ---- the starfield -------------------------------------------------
     The app scatters 1100 faint stars across its stage and 60 brighter
     ones close to the glass. Its stage is one screen; here the sky is the
     whole sphere around you, perhaps four times the area, so the counts
     go up to keep the app's density rather than its numbers. They sit far
     enough out to have no parallax worth speaking of, so they read as
     distance rather than as a wall of dots, and each is a couple of
     pixels across — big soft blobs are what makes a starfield look
     cheap. Two draw calls for the lot. */
  function shell(count, rMin, rMax, bMin, bMax) {
    const pos = new Float32Array(count * 3), col = new Float32Array(count * 3);
    const base = new Float32Array(count);
    const ph = new Float32Array(count), fr = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2;
      const r = rnd(rMin, rMax), w = Math.sqrt(1 - u * u);
      pos[i * 3]     = r * w * Math.cos(th);
      pos[i * 3 + 1] = r * u * 0.6 + 2;
      pos[i * 3 + 2] = r * w * Math.sin(th);
      const b = rnd(bMin, bMax);
      base[i] = b; ph[i] = rnd(0, 6.3); fr[i] = rnd(0.3, 2.5);
      col[i * 3] = b * 0.82; col[i * 3 + 1] = b * 0.88; col[i * 3 + 2] = b;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    return { geo, base, ph, fr, col };
  }
  const FAR_N = 2100, NEAR_N = 90;
  const far = shell(FAR_N, 24, 46, 0.10, 0.70);
  const near = shell(NEAR_N, 18, 32, 0.20, 0.55);
  const stars = new THREE.Points(far.geo, new THREE.PointsMaterial(additive({
    size: 0.10, sizeAttenuation: true, vertexColors: true, map: pin, opacity: 0.95
  })));
  const starsNear = new THREE.Points(near.geo, new THREE.PointsMaterial(additive({
    size: 0.14, sizeAttenuation: true, vertexColors: true, map: pin, opacity: 0.95
  })));
  group.add(stars); group.add(starsNear);

  /* ---- the dust ------------------------------------------------------
     The app's accretion disc: 420 motes riding the ring itself, each on
     its own orbit at its own speed, plus 120 drifting loose. It is what
     makes the constellation read as something turning rather than seven
     lamps hung in a void. */
  const DISC = 420, LOOSE = 120, DUST = DISC + LOOSE;
  const dustPos = new Float32Array(DUST * 3);
  const dustCol = new Float32Array(DUST * 3);
  const motes = [];
  for (let i = 0; i < DISC; i++) {
    const a = rnd(0, 6.283);
    motes.push({ disc: true, a, rr: 1 + rnd(-0.32, 0.32) * (Math.random() < 0.7 ? 0.5 : 1.4),
                 z: rnd(-0.12, 0.12) + 0.3 * Math.sin(a * 2 + 0.6),
                 w: rnd(0.01, 0.035), b: rnd(0.08, 0.45), ph: rnd(0, 6.3) });
  }
  for (let i = 0; i < LOOSE; i++) {
    motes.push({ disc: false,
                 p: [rnd(-1.6, 1.6) * RING.rx, rnd(-1.5, 1.5) * RING.ry, rnd(-1, 1)],
                 v: [rnd(-0.02, 0.02), rnd(-0.02, 0.02), rnd(-0.01, 0.01)],
                 b: rnd(0.08, 0.35), ph: rnd(0, 6.3) });
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  dustGeo.setAttribute('color', new THREE.BufferAttribute(dustCol, 3));
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial(additive({
    size: 0.035, sizeAttenuation: true, vertexColors: true, map: pin, opacity: 0.9
  })));
  group.add(dust);

  const _w3 = {};
  function stepDust(t, dt) {
    for (let i = 0; i < DUST; i++) {
      const d = motes[i];
      let x, y, z;
      if (d.disc) {
        d.a += d.w * dt;
        x = Math.sin(d.a) * RING.rx * d.rr; y = -Math.cos(d.a) * RING.ry * d.rr; z = d.z;
      } else {
        d.p[0] += d.v[0] * dt; d.p[1] += d.v[1] * dt; d.p[2] += d.v[2] * dt;
        x = d.p[0]; y = d.p[1]; z = d.p[2];
      }
      wrap3(x, RING.y - y, RING.z - z, _w3);     /* app axes to ours, then round the player */
      dustPos[i * 3] = _w3.x;
      dustPos[i * 3 + 1] = _w3.y;
      dustPos[i * 3 + 2] = _w3.z;
      const b = d.b * (0.5 + 0.5 * Math.sin(t * 1.7 + d.ph));
      dustCol[i * 3] = b * 0.78; dustCol[i * 3 + 1] = b * 0.84; dustCol[i * 3 + 2] = b;
    }
    dustGeo.attributes.position.needsUpdate = true;
    dustGeo.attributes.color.needsUpdate = true;
  }

  /* Nothing lights an expanse, and a sphere lit only by its own emissive
     colour is a flat disc. One dim lamp beside the viewer is enough to put
     a highlight on each core and bring the roundness back, without making
     the place look like a room. */
  const lamp = new THREE.PointLight(0xdfe8ff, 2.6, 14, 1.6);
  lamp.position.set(0.9, 2.3, 0.8);
  group.add(lamp);
  group.add(new THREE.AmbientLight(0x404a60, 0.5));

  /* ---- a neuron ------------------------------------------------------
     The app's draw order, from the inside out: a 15px sphere for the core
     with a white speck of specular on it, a 70px halo behind, eight
     dendrites stroked twice (wide and faint, then thin and bright) with a
     glow at every tip, three tilted orbits each with an electron on it, a
     breathing halo ring, and the twelve beads that say where the bends
     are. The tonic gets a second ring, because in the app home is marked.

     Every size below is that pixel number over S. */
  const CORE_R = 7.5 / S;                /* the app's 15px core, halved */
  const R0 = 40 / S;                     /* its clock radius, and the beads' */
  const pickGeo = new THREE.SphereGeometry(RING.pick, 12, 8);
  const coreGeo = new THREE.SphereGeometry(CORE_R, 24, 16);

  /* a unit circle, scaled per frame: the app's halo rings breathe */
  const ringGeo = (() => {
    const N = 48, pts = [];
    for (let k = 0; k < N; k++) { const a = k / N * Math.PI * 2; pts.push(Math.cos(a), Math.sin(a), 0); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pts), 3));
    return g;
  })();

  /* the twelve beads, on a circle of R0, the first at twelve o'clock and
     the rest clockwise — the same twelve places the bend clock opens on */
  const beadGeo = (() => {
    const pts = [];
    for (let i = 0; i < 12; i++) {
      const q = i * Math.PI / 6;
      pts.push(Math.sin(q) * R0, Math.cos(q) * R0, 0);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pts), 3));
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(36), 3));
    return g;
  })();

  function dendrites(seat) {
    /* the app's layout(): eight branches off the core, fanned round it and
       leaning away from the centre of the ring, each 38-80px long */
    const out = norm([seat.x, (seat.y - AROUND.y) * 0.6, seat.z - AROUND.cz]);   /* away from the middle of the ring you stand in */
    const grown = [];
    for (let b = 0; b < 8; b++) {
      const spin = (b / 8) * Math.PI * 2;
      grow([0, 0, 0],
           norm([Math.cos(spin) + out[0] * 0.4, Math.sin(spin) + out[1] * 0.4, rnd(-0.8, 0.8)]),
           rnd(38, 80) / S, 0, grown);
    }

    /* flattened into line segments once. Each vertex remembers its branch
       phase and its distance along the branch, which is all the app's
       wobble needs: w = sin(t*.9 + ph + j*.55) * .0045 * j, out on x and
       a little on y, so the filaments drift like weed in water. */
    const segs = [];
    const tipIdx = [];
    for (const br of grown) {
      for (let j = 0; j < br.pts.length - 1; j++) {
        segs.push([br.pts[j], j, br.ph], [br.pts[j + 1], j + 1, br.ph]);
      }
      if (br.depth < 2) tipIdx.push(segs.length - 1);
    }
    const V = segs.length;
    const pos = new Float32Array(V * 3);
    const bx = new Float32Array(V), by = new Float32Array(V), bz = new Float32Array(V);
    const ph = new Float32Array(V), jj = new Float32Array(V);
    segs.forEach(([p, j, h], i) => {
      bx[i] = p[0]; by[i] = -p[1]; bz[i] = -p[2];     /* app axes to ours */
      ph[i] = h; jj[i] = j;
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return { geo, pos, bx, by, bz, ph, jj, V, tipIdx, count: grown.length };
  }

  const neurons = ORDER.map((deg, slot) => {
    const seat = seatOf(slot);
    const nest = new THREE.Group();
    nest.position.set(seat.x, seat.y, seat.z);
    group.add(nest);

    /* the ball you press. Two centimetres of core is nothing to point at
       in a headset, so the pick target is a hand's width and never drawn:
       material.visible = false keeps it out of the render and still lets
       the raycaster find it. */
    const mesh = new THREE.Mesh(pickGeo, new THREE.MeshBasicMaterial({ visible: false }));
    nest.add(mesh);

    const mat = new THREE.MeshStandardMaterial({ roughness: 0.34, metalness: 0.08 });
    const core = new THREE.Mesh(coreGeo, mat);
    nest.add(core);

    const halo = new THREE.Sprite(new THREE.SpriteMaterial(additive({ map: glowTex, opacity: 0.5 })));
    nest.add(halo);

    const den = dendrites(seat);
    const filMat = new THREE.LineBasicMaterial(additive({ opacity: 0.3 }));
    const fil = new THREE.LineSegments(den.geo, filMat);
    nest.add(fil);
    /* the app strokes each dendrite twice: 3.4px wide and nearly invisible,
       then 0.9px and bright. A line in WebGL is one pixel whatever you ask,
       so the wide pass is a string of soft dots along the same vertices —
       the same geometry, no extra work per frame. */
    const filGlow = new THREE.Points(den.geo, new THREE.PointsMaterial(additive({
      size: 0.016, sizeAttenuation: true, map: dot, opacity: 0.08
    })));
    nest.add(filGlow);

    const tipPos = new Float32Array(den.tipIdx.length * 3);
    const tipGeo = new THREE.BufferGeometry();
    tipGeo.setAttribute('position', new THREE.BufferAttribute(tipPos, 3));
    const tips = new THREE.Points(tipGeo, new THREE.PointsMaterial(additive({
      size: 9 / S, sizeAttenuation: true, map: glowTex, opacity: 0.3
    })));
    nest.add(tips);

    /* three orbits, each a circle in its own tilted plane, and an electron
       running round each one. The app's own numbers, and the reason a
       neuron there has volume at all. */
    const orbits = [0, 1, 2].map(i => ({
      r: rnd(0.07, 0.13), tilt: rnd(-1.2, 1.2), rot: rnd(0, 6.3),
      sp: rnd(0.5, 1.3) * (i % 2 ? -1 : 1), ph: rnd(0, 6.3)
    }));
    const at = (o, q) => {
      const ct = Math.cos(o.tilt), st = Math.sin(o.tilt);
      const cr = Math.cos(o.rot), sr = Math.sin(o.rot);
      const lx = Math.cos(q) * o.r, ly = Math.sin(q) * o.r * ct, lz = Math.sin(q) * o.r * st;
      return [lx * cr - ly * sr, -(lx * sr + ly * cr), -lz];   /* app axes to ours */
    };
    const oPts = [];
    orbits.forEach(o => {
      for (let j = 0; j < 36; j++) {
        oPts.push(...at(o, j / 36 * 6.283), ...at(o, (j + 1) / 36 * 6.283));
      }
    });
    const oGeo = new THREE.BufferGeometry();
    oGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(oPts), 3));
    const orbitLines = new THREE.LineSegments(oGeo, new THREE.LineBasicMaterial(additive({ opacity: 0.08 })));
    nest.add(orbitLines);

    const ePos = new Float32Array(9);
    const eGeo = new THREE.BufferGeometry();
    eGeo.setAttribute('position', new THREE.BufferAttribute(ePos, 3));
    const eGlow = new THREE.Points(eGeo, new THREE.PointsMaterial(additive({
      size: 12 / S, sizeAttenuation: true, map: glowTex, opacity: 0.7
    })));
    const eCore = new THREE.Points(eGeo, new THREE.PointsMaterial(additive({
      size: 4.5 / S, sizeAttenuation: true, map: pin, color: 0xffffff, opacity: 0.9
    })));
    nest.add(eGlow); nest.add(eCore);

    /* The halo rings and the beads are drawn flat on the glass in the app,
       so here they live on a little billboard that turns to face you. */
    const bb = new THREE.Group();
    nest.add(bb);
    const haloRing = new THREE.LineLoop(ringGeo, new THREE.LineBasicMaterial(additive({ opacity: 0.2 })));
    bb.add(haloRing);
    const beads = new THREE.Points(beadGeo, new THREE.PointsMaterial(additive({
      size: 3.4 / S, sizeAttenuation: true, map: pin, opacity: 0.2
    })));
    bb.add(beads);
    const tonicRing = deg === 0
      ? new THREE.LineLoop(ringGeo, new THREE.LineBasicMaterial(additive({ opacity: 0.12 })))
      : null;
    if (tonicRing) bb.add(tonicRing);

    return {
      deg, slot, seat, nest, mesh, core, mat, halo, fil, filGlow, tips, tipGeo, tipPos,
      den, orbits, at, orbitLines, eGeo, ePos, eGlow, eCore, bb, haloRing, beads, tonicRing,
      chord: null, rgb: [200, 200, 255], quality: 'maj',
      lit: 0, on: false, seq: false, act: 0, fire: 0, emit: 0
    };
  });

  const byDeg = new Map(neurons.map(n => [n.deg, n]));

  /* ---- the threads ---------------------------------------------------
     Not straight lines: the app bends each one out towards you on a
     quadratic through a control point a third of the way along and lifted
     — which is what keeps the constellation from reading as a flat wire
     diagram. One geometry for all eleven, their brightness in the vertex
     colours, because additive blending makes colour and brightness the
     same thing and saves eleven materials. */
  const SEG = 22;
  const quad = (a, c, b, u) => {
    const v = 1 - u;
    return [v * v * a[0] + 2 * v * u * c[0] + u * u * b[0],
            v * v * a[1] + 2 * v * u * c[1] + u * u * b[1],
            v * v * a[2] + 2 * v * u * c[2] + u * u * b[2]];
  };
  const links = LINKS.map(([a, b]) => {
    const A = byDeg.get(a), B = byDeg.get(b);
    const pa = [A.seat.x, A.seat.y, A.seat.z], pb = [B.seat.x, B.seat.y, B.seat.z];
    /* the app's control point, in its axes: (A+B)*.3 across, and .5 of the
       way in z plus .35 towards the viewer */
    /* round the player, each thread is drawn up towards the top of the dome: neighbours a little, the long ones across the ring nearly all the way, so they pass overhead */
    const far = Math.hypot(pa[0] - pb[0], pa[2] - pb[2]) / (AROUND.r * 2), k = 0.18 + 0.62 * Math.min(1, far);
    const c = [0, 1, 2].map(i => (pa[i] + pb[i]) / 2 * (1 - k) + APEX[i] * k);
    const pts = [];
    for (let i = 0; i <= SEG; i++) pts.push(quad(pa, c, pb, i / SEG));
    return { a, b, A, B, c, pts };
  });
  const linkPos = new Float32Array(links.length * SEG * 2 * 3);
  const linkCol = new Float32Array(links.length * SEG * 2 * 3);
  links.forEach((L, k) => {
    for (let i = 0; i < SEG; i++) {
      const o = (k * SEG + i) * 6;
      linkPos.set(L.pts[i], o); linkPos.set(L.pts[i + 1], o + 3);
    }
  });
  const linkGeo = new THREE.BufferGeometry();
  linkGeo.setAttribute('position', new THREE.BufferAttribute(linkPos, 3));
  linkGeo.setAttribute('color', new THREE.BufferAttribute(linkCol, 3));
  const linkLines = new THREE.LineSegments(linkGeo, new THREE.LineBasicMaterial(additive({
    vertexColors: true, opacity: 1
  })));
  group.add(linkLines);

  const neighbours = deg => links.filter(L => L.a === deg || L.b === deg)
                                 .map(L => (L.a === deg ? L.b : L.a));

  /* ---- the pulses ----------------------------------------------------
     Sparks that run along a thread from one neuron to the next: one every
     .38s out of a neuron you are holding, and an idle one somewhere on the
     ring every half second or so, so the place is never still. Each is a
     head and a four-mote tail, all of them in one Points. */
  const PMAX = 24, PTAIL = 5;
  const pulsePos = new Float32Array(PMAX * PTAIL * 3);
  const pulseCol = new Float32Array(PMAX * PTAIL * 3);
  const pulseGeo = new THREE.BufferGeometry();
  pulseGeo.setAttribute('position', new THREE.BufferAttribute(pulsePos, 3));
  pulseGeo.setAttribute('color', new THREE.BufferAttribute(pulseCol, 3));
  const pulseDots = new THREE.Points(pulseGeo, new THREE.PointsMaterial(additive({
    size: 0.09, sizeAttenuation: true, map: glowTex, opacity: 0.95
  })));
  group.add(pulseDots);
  const pulses = [];
  let ambientT = 0.8;
  function pulse(from, to, s) {
    if (pulses.length >= PMAX) return;
    const L = links.find(l => (l.a === from && l.b === to) || (l.b === from && l.a === to));
    if (!L) return;
    pulses.push({ L, from, to, u: 0, sp: rnd(0.8, 1.15), s });
  }
  function stepPulses(dt) {
    for (let i = pulses.length - 1; i >= 0; i--) {
      const p = pulses[i];
      p.u += dt * p.sp;
      if (p.u >= 1) {
        const n = byDeg.get(p.to);
        n.fire = Math.max(n.fire, 0.22 * p.s);
        pulses.splice(i, 1);
      }
    }
    pulsePos.fill(0); pulseCol.fill(0);
    pulses.forEach((p, i) => {
      const fwd = p.L.a === p.from;
      const pa = [p.L.A.seat.x, p.L.A.seat.y, p.L.A.seat.z];
      const pb = [p.L.B.seat.x, p.L.B.seat.y, p.L.B.seat.z];
      const rgb = byDeg.get(p.from).rgb;
      for (let k = 0; k < PTAIL; k++) {
        const u = p.u - k * 0.018;
        if (u < 0) continue;
        const q = quad(pa, p.L.c, pb, fwd ? u : 1 - u);
        const o = (i * PTAIL + k) * 3;
        pulsePos[o] = q[0]; pulsePos[o + 1] = q[1]; pulsePos[o + 2] = q[2];
        const b = (k ? 0.35 * (1 - k / PTAIL) : 0.95) * p.s;
        pulseCol[o] = rgb[0] / 255 * b; pulseCol[o + 1] = rgb[1] / 255 * b; pulseCol[o + 2] = rgb[2] / 255 * b;
      }
    });
    pulseGeo.attributes.position.needsUpdate = true;
    pulseGeo.attributes.color.needsUpdate = true;
  }

  /* ---- sparks ---------------------------------------------------------
     The app throws loose sparks at three moments: when a neuron is first
     struck (44 of them, fast and wide), when a step of the pulse lands on
     it (six, flung out along one of its own dendrites), and when a pulse
     arrives from a neighbour. They are its burst() and its step(), with
     the app's counts, speeds and lifetimes over S, and its drag of .955
     per frame rewritten as a rate so a slow frame does not stop them dead.
     One pool, one Points, one draw call for every spark in the place. */
  const SPARKS = 320;
  const sparkPos = new Float32Array(SPARKS * 3);
  const sparkCol = new Float32Array(SPARKS * 3);
  const spark = Array.from({ length: SPARKS }, () => ({ life: 0 }));
  let sparkHead = 0;
  const sparkGeo = new THREE.BufferGeometry();
  sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
  sparkGeo.setAttribute('color', new THREE.BufferAttribute(sparkCol, 3));
  const sparkDots = new THREE.Points(sparkGeo, new THREE.PointsMaterial(additive({
    size: 12 / S, sizeAttenuation: true, map: glowTex, opacity: 1
  })));
  group.add(sparkDots);

  function emit(at, vx, vy, vz, life, rgb) {
    const sp = spark[sparkHead = (sparkHead + 1) % SPARKS];
    sp.x = at.x; sp.y = at.y; sp.z = at.z;
    sp.vx = vx; sp.vy = vy; sp.vz = vz;
    sp.life = life; sp.max = life; sp.rgb = rgb;
  }

  /* the app's burst(): count sparks in a random direction, somewhere
     between vmin and vmax, each with up to `life` left in it */
  function burst(n, count, vmin, vmax, life, rgb) {
    for (let i = 0; i < count; i++) {
      const u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2, w = Math.sqrt(1 - u * u);
      const v = rnd(vmin, vmax) / S;
      emit(n.nest.position, Math.cos(th) * w * v, Math.sin(th) * w * v, u * v,
           rnd(life * 0.4, life), rgb || n.rgb);
    }
  }

  function stepSparks(dt) {
    const drag = Math.pow(0.955, dt * 60);       /* the app's per-frame drag, on a clock */
    for (let i = 0; i < SPARKS; i++) {
      const sp = spark[i];
      const o = i * 3;
      if (sp.life <= 0) { sparkCol[o] = sparkCol[o + 1] = sparkCol[o + 2] = 0; continue; }
      sp.life -= dt;
      if (sp.life <= 0) { sparkCol[o] = sparkCol[o + 1] = sparkCol[o + 2] = 0; continue; }
      sp.x += sp.vx * dt; sp.y += sp.vy * dt; sp.z += sp.vz * dt;
      sp.vx *= drag; sp.vy *= drag; sp.vz *= drag;
      const f = sp.life / sp.max;
      sparkPos[o] = sp.x; sparkPos[o + 1] = sp.y; sparkPos[o + 2] = sp.z;
      sparkCol[o] = sp.rgb[0] / 255 * f; sparkCol[o + 1] = sp.rgb[1] / 255 * f; sparkCol[o + 2] = sp.rgb[2] / 255 * f;
    }
    sparkGeo.attributes.position.needsUpdate = true;
    sparkGeo.attributes.color.needsUpdate = true;
  }

  /* ---- the kick's ring and the hat's flash ----------------------------
     The app answers a kick by flooding the middle with dust and drawing a
     ring that opens out of it, and a hat by brightening every star. The
     one thing of the app's not carried over is its camera shake: a canvas
     can lurch and it reads as impact, but moving someone's head for them
     in a headset is how you make them ill. */
  let kickV = 0, hatV = 0;
  const kickRing = new THREE.LineLoop(ringGeo, new THREE.LineBasicMaterial(additive({
    color: 0xc8d7ff, opacity: 0
  })));
  kickRing.position.set(APEX[0], APEX[1], APEX[2]); kickRing.rotation.x = -Math.PI / 2;
  group.add(kickRing);

  /* Ask the engine what each neuron is, and take its colour from the same
     hue wheel the 2D app uses, so a chord looks the same in both. */
  function retune(k = key, md = mode) {
    key = k; mode = md;
    neurons.forEach(n => {
      n.chord = Harmony.chord(key, mode, n.deg);
      n.quality = n.chord.quality;
      n.rgb = rgbOfPc(n.chord.rootPc, n.chord.quality);
      const [r, g, b] = n.rgb.map(v => v / 255);
      n.mat.color.setRGB(r * 0.22, g * 0.22, b * 0.22);
      n.mat.emissive.setRGB(r, g, b);
      n.mat.emissiveIntensity = 0.46;
      [n.halo.material, n.fil.material, n.filGlow.material, n.tips.material,
       n.orbitLines.material, n.eGlow.material, n.haloRing.material,
       n.beads.material].forEach(m => m.color.setRGB(r, g, b));
      if (n.tonicRing) n.tonicRing.material.color.setRGB(r, g, b);
    });
    paintLinks();
  }

  function paintLinks() {
    links.forEach((L, k) => {
      const act = Math.max(L.A.act, L.B.act);
      const b = 0.05 + 0.16 * Math.min(1, act);
      for (let i = 0; i < SEG * 2; i++) {
        const o = (k * SEG * 2 + i) * 3;
        linkCol[o] = 150 / 255 * b; linkCol[o + 1] = 165 / 255 * b; linkCol[o + 2] = 1 * b;
      }
    });
    linkGeo.attributes.color.needsUpdate = true;
  }

  retune(key, mode);

  /* How the chords are voiced: the app's state.oct (two octaves either
     way) and state.inv (three spreads). Both feed Harmony.voice, which is
     the only place a chord becomes pitches. */
  let oct = 0, inv = 0;

  /* The app's state.keyMod: a bend held down over everything at once.
     On a keyboard it is a number key you hold while the other hand
     plays; here there is no keyboard, so it latches — touch a bead in
     the key chamber to put the room in that blend, touch it again to
     come out. While it is on it REPLACES the bead of whatever sounds,
     the hand's and the loop's alike (`keyMod ?? bead`, the app's own
     expression), and the clock shows the slice you are actually
     hearing rather than the one you are pointing at. It is not written
     into the loop: the app writes the pointer's bead, not this. */
  let keyMod = null;

  /* The weave sounds chords of its own, alongside anything your hand is
     holding — the app keeps both in one `held` map under different ids,
     and this keeps them in two names for the same reason: the bend clock
     belongs to your hand and must not follow the loop around. */
  let seqRing = null;

  /* ---- the transport --------------------------------------------------
     The arp and the drums live in synapse-transport.js, which is the 2D
     app's own scheduler. It knows nothing about the expanse: it asks what
     is sounding and calls back when a step or a drum lands, and the three
     answers below are the app's Scene.step, Scene.kick and Scene.hat
     rebuilt in three dimensions. */
  const transport = makeTransport({
    sounding: () => {
      const out = [];
      if (ringing) out.push({ deg: ringing.n.deg, pitches: ringing.notes });
      if (seqRing) out.push({ deg: seqRing.deg, pitches: seqRing.notes });
      return out;
    },

    /* the weave moving on to its next chord */
    onChord: (step, i) => { playStep(step); },

    /* a step of the pulse: the neuron flares and flings six sparks out
       along one of its own dendrites, which is the app's step() exactly */
    onStep: (deg, midi, rgb) => {
      const n = byDeg.get(deg);
      if (!n) return;
      n.fire = Math.max(n.fire, 0.6);
      const tips = n.tipPos.length / 3;
      if (!tips) return;
      const i = ((Math.random() * tips) | 0) * 3;
      const dx = n.tipPos[i], dy = n.tipPos[i + 1], dz = n.tipPos[i + 2];
      for (let j = 0; j < 6; j++) {
        const k = rnd(2.2, 3.4);
        emit(n.nest.position, dx * k, dy * k, dz * k, 0.35, rgb);
      }
    },

    onDrum: (what, level) => {
      if (what === 'kick') kickV = Math.max(kickV, level);
      else if (what === 'snare') { hatV = 1; kickV = Math.max(kickV, 0.3); }
      else hatV = 1;
    },

    /* the beat's position is read where it is drawn — the beat
       chamber's own orbits — rather than pushed into a mesh */
    onBeat: () => {}
  });

  /* ---- the console ----------------------------------------------------
     The 2D app has no buttons, no panels and no boxes. It has a thread
     of organelles along the bottom of the screen — dark glass spheres
     with a tilted orbit and an electron running it — and touching one
     opens a chamber, a quiet field where that one thing is tuned with
     big cells, beams of light and pillars of light. That is the whole
     of its chrome, and it is the thing people remember about it.

     So the room has the same two pieces rather than a desk of
     switches. A chain hangs below the constellation with the app's own
     eleven organelles on it in the app's own order, and a chamber
     opens on the surface beneath it, carrying the app's own layout for
     whichever one you touched. Nothing is drawn with a border, a
     rectangle or a fill; everything is drawn with synapse-ui.js, which
     is the app's CSS transcribed for a canvas, and the glyphs are the
     app's own markup, parsed and drawn rather than redrawn by hand.

     Two surfaces, two draw calls. What you press is an invisible plane
     over each: the hit's uv says which organelle you are on, and an
     organelle is a disc to the ray, not the box around it. */
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const wrap = (v, n) => ((v % n) + n) % n;
  const arp = transport.arp, beat = transport.beat, prog = transport.prog;

  /* The chain hangs low and near, where the app's HUD sits and clear of
     the two neurons at the bottom of the ring; the chamber opens in
     front of the constellation and covers it, which is what the app's
     full-screen sheet does and why its close bead is never far. */
  const BAR  = { name: 'chain', w: 2.10, h: 0.234, x: 0, y: 0.86, z: -1.70 };
  const ROOM = { name: 'chamber', w: 2.70, h: 1.028, x: 0, y: 1.76, z: -2.60 };
  const BW = 1792, BH = 200;
  const RW = 1792, RH = 682;

  function surface(S, w, h, aimY, aimZ) {
    const grp = new THREE.Group();
    grp.position.set(S.x, S.y, S.z);
    group.add(grp);
    grp.lookAt(S.x, aimY, S.z + aimZ);
    const cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    const g = cv.getContext('2d');
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    const face = new THREE.Mesh(
      new THREE.PlaneGeometry(S.w, S.h),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
    face.renderOrder = 20;
    grp.add(face);
    const pick = new THREE.Mesh(
      new THREE.PlaneGeometry(S.w, S.h),
      new THREE.MeshBasicMaterial({ visible: false }));
    grp.add(pick);
    /* the white bar every panel in the room wears */
    const mv = movable({ THREE, camera, grp, width: S.w, below: S.h / 2 + 0.05, name: S.name });
    return { S, w, h, grp, cv, g, tex, face, pick, mv };
  }

  const bar  = surface(BAR,  BW, BH, 1.60, 1.70);
  const room = surface(ROOM, RW, RH, 1.62, 1.90);
  room.grp.visible = false;

  const bg = bar.g, rg = room.g;

  /* ---- what the ray can be on ----------------------------------------
     A region is a disc or a box in canvas pixels, with what a press
     does and, where the app drags rather than taps, what a drag does.
     The chamber's list is thrown away and rebuilt whenever a different
     chamber opens, so a control only exists while it is on screen. */
  const BHOT = [], CHOT = [];
  let hotId = null, chamberId = null, chamberPaint = null, chamberFps = 10;

  /* Every console control is one of these, so wrapping them here is
     what makes the save complete: there is no mutator left to forget,
     and nothing has to remember to mark the state dirty. */
  const kept = fn => (...a) => { const r = fn(...a); saveSoon(); return r; };
  const disc = (list, id, x, y, r, act, o = {}) =>
    list.push({ id, disc: true, x, y, r, act: kept(act), ...o,
                ...(o.drag ? { drag: kept(o.drag) } : {}) });
  const box = (list, id, x, y, w, h, act, o = {}) =>
    list.push({ id, x, y, w, h, act: kept(act), ...o,
                ...(o.drag ? { drag: kept(o.drag) } : {}) });

  function regionAt(list, px, py) {
    for (const r of list) {
      if (r.disc) {
        if (Math.hypot(px - r.x, py - r.y) <= r.r) {
          _uv.u = (px - r.x + r.r) / (r.r * 2); _uv.v = (py - r.y + r.r) / (r.r * 2);
          return r;
        }
      } else if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) {
        _uv.u = (px - r.x) / r.w; _uv.v = (py - r.y) / r.h;
        return r;
      }
    }
    return null;
  }
  const _uv = { u: 0, v: 0 };

  /* ---- the weave ------------------------------------------------------
     The app draws its progression as a knotted string round the
     constellation and edits it by dragging the knots along it. That is a
     fine thing to do with a mouse on glass and a poor one with a laser
     five metres away: a thin ribbon is a precision target, and hand
     tremor, a phone's thumb and a controller's jitter all miss it.

     So the loop keeps its picture and loses its handles. It still hangs
     round the neurons, still shows every chord as an arc of its own
     colour with a knot at each join and a bead running round it — but
     what you work is its chamber, where every chord is a cell of its own
     colour you can touch. Nothing of the app's is lost in the move:
     append, re-order, re-length, replace, remove, play, undo. */
  let weaving = false, sel = null;
  const undo = { back: [] };
  const snap = () => prog.steps.map(st => ({ ...st }));
  function remember() {
    undo.back.push(snap());
    if (undo.back.length > 80) undo.back.shift();
  }
  function undoStep() {
    if (!undo.back.length) return;
    prog.steps = undo.back.pop();
    if (sel != null && sel >= prog.steps.length) sel = null;
    prog.idx = -1;
    if (!prog.steps.length) transport.setPlaying(false);
  }

  /* letting go of a neuron while weaving adds it to the loop — exactly
     the app's rule, in its release(). With a step picked out instead, the
     release replaces that step, which is the app's edit mode. */
  function weaveRelease(deg, bead) {
    if (sel != null && prog.steps[sel]) {
      remember();
      Object.assign(prog.steps[sel], { deg, bead });
      prog.idx = -1;
      return true;
    }
    if (!weaving) return false;
    const room = MAX_BARS - transport.totalBars();
    if (room < 0.25) return false;
    remember();
    prog.steps.push({ deg, bead, bars: Math.min(1, room) });
    prog.idx = -1;
    return true;
  }
  function moveSel(d) {
    if (sel == null || prog.steps.length < 2) return;
    const to = wrap(sel + d, prog.steps.length);
    remember();
    const [st] = prog.steps.splice(sel, 1);
    prog.steps.splice(to, 0, st);
    sel = to;
    prog.idx = -1;
  }
  function resize(d) {
    if (sel == null || !prog.steps[sel]) return;
    const left = MAX_BARS - transport.totalBars();
    if (d > 0 && left < d) return;
    remember();
    prog.steps[sel].bars = clamp(+(prog.steps[sel].bars + d).toFixed(2), 0.25, MAX_BARS);
    prog.idx = -1;
  }
  function removeSel() {
    if (sel == null || !prog.steps[sel]) return;
    remember();
    prog.steps.splice(sel, 1);
    sel = prog.steps.length ? Math.min(sel, prog.steps.length - 1) : null;
    prog.idx = -1;
    if (!prog.steps.length) transport.setPlaying(false);
  }

  /* ---- what the controls do -------------------------------------------
     Changing key, mode, octave or spread re-voices every chord, so
     anything ringing is wrong the moment it lands: it is stopped first
     rather than left to clash. The whole ring takes its colours from a
     new key too, because the hue follows the root pitch class. */
  function setKey(k) { silence(); stopSeq(); retune(k, mode); }
  function setMode(m) { if (m === mode) return; silence(); stopSeq(); retune(key, m); }
  function reVoice() { silence(); stopSeq(); prog.idx = -1; }

  /* changing the pulse while a chord is sounding has to change what that
     chord is doing: the app's start() decides between sustained voices and
     a pulse at the moment of the press, so the decision is remade here */
  function afterPulse() {
    transport.lock();
    if (!ringing) return;
    if (transport.arpOn()) stopVoices();
    else if (!ringing.voices.size) startVoices(ringing.notes);
  }

  const stepRgbOf = st => {
    const n = byDeg.get(st.deg);
    if (!n) return [200, 200, 255];
    if (st.bead == null) return n.rgb;
    return rgbOfPc(Harmony.blendPc(n.chord, st.bead),
                   Harmony.blend(n.chord, st.bead).intervals[1] === 3 ? 'min' : 'maj');
  };
  const stepRgb = stepRgbOf;
  const barsText = b => (b === 0.25 ? '1/4' : b === 0.5 ? '1/2' : b === 0.75 ? '3/4'
                        : Number.isInteger(b) ? String(b) : String(+b.toFixed(2)));

  /* ---- the chain ------------------------------------------------------
     The app's #hud, in the app's order: colour, height, spread, voice,
     a bead, pulse, filter, a bead, beat, mix — and then its weavebar,
     which on a page lives in the top right corner and here rides the
     same thread, because in a room there is no corner.

     The tempo is not on it. On a page the beam sits in the hud because
     there is room for it; here it belongs with the beat, which is the
     thing a tempo is for, and the beat chamber already draws it the
     size it deserves. One chain of organelles reads as one kind of
     thing; a beam lying among them did not. */
  const ORB_R = 42, GAP = 22, MID = BH * 0.52;
  const CHAIN = [];
  (function layoutChain() {
    const items = [
      { id: 'key',    w: ORB_R * 2 },
      { id: 'height', w: ORB_R * 2 },
      { id: 'spread', w: ORB_R * 2 },
      { id: 'voice',  w: ORB_R * 2 },
      { id: 'sep',    w: 14 },
      { id: 'pulse',  w: ORB_R * 2 },
      { id: 'filter', w: ORB_R * 2 },
      { id: 'sep',    w: 14 },
      { id: 'beat',   w: ORB_R * 2 },
      { id: 'mix',    w: ORB_R * 2 },
      { id: 'gap',    w: 34 },
      { id: 'loop',   w: ORB_R * 2 },
      { id: 'play',   w: ORB_R * 2 },
      { id: 'weave',  w: ORB_R * 2 }
    ];
    const total = items.reduce((a, it) => a + it.w, 0) + GAP * (items.length - 1);
    let x = (BW - total) / 2;
    items.forEach((it, i) => {
      CHAIN.push({ ...it, x: x + it.w / 2, i });
      x += it.w + GAP;
    });
  })();
  const chainAt = id => CHAIN.find(c => c.id === id);

  /* every organelle on the chain opens its chamber; the weave's four do
     their work where they stand, as the app's weavebar does */
  const CHAIN_ACTS = {
    key: () => toggleChamber('key'),
    height: () => toggleChamber('height'),
    spread: () => toggleChamber('spread'),
    voice: () => toggleChamber('voice'),
    pulse: () => toggleChamber('pulse'),
    filter: () => toggleChamber('filter'),
    beat: () => toggleChamber('beat'),
    mix: () => toggleChamber('mix'),
    loop: () => toggleChamber('weave'),
    play: () => transport.setPlaying(!prog.playing),
    weave: () => { weaving = !weaving; }
  };
  CHAIN.forEach(c => {
    if (c.id === 'sep' || c.id === 'gap') return;
    /* The little pad on the chain is a picture of where the filter is,
       and a way into the chamber where you set it. It is not itself a
       control: four centimetres of disc is the wrong place to put a
       cutoff and a resonance, and dragging it would mean you never saw
       the big one. Touching it opens the big one. */
    disc(BHOT, c.id, c.x, MID, ORB_R + 10, CHAIN_ACTS[c.id]);
  });

  const chainGlyph = {
    height: () => heightGlyph(oct),
    spread: () => spreadGlyph(inv),
    voice:  () => VOICE_GLYPHS[Synth.voice] || VOICE_GLYPHS[0],
    pulse:  () => PULSE_GLYPHS[arp.mode],
    beat:   () => beatGlyph(beat.grid),
    mix:    () => mixGlyph(Synth.mix),
    loop:   () => WEAVE_ART.loop,
    play:   () => prog.playing ? WEAVE_ART.stop : WEAVE_ART.play,
    weave:  () => WEAVE_ART.weave
  };
  const chainWord = {
    key: 'synKey', height: 'synOct', spread: 'synInv', voice: 'synVoice',
    pulse: 'synPulse', filter: 'synFilter', beat: 'synBeat',
    mix: 'synMix', loop: 'synLoop', play: 'synPlay', weave: 'synWeave'
  };
  const chainOn = {
    key: () => false, height: () => oct !== 0, spread: () => inv !== 0,
    voice: () => false, pulse: () => arp.mode !== 0, filter: () => false,
    beat: () => beat.solo, mix: () => false,
    loop: () => prog.steps.length > 0,
    play: () => prog.playing, weave: () => weaving
  };

  /* the little filter pad on the chain: the app's .xy, a disc of haze
     with the cutoff eating into it and a star where the ear is */
  function drawMiniFilter(g, x, y, r, hot) {
    const f = Synth.filt;
    /* .xy, to the letter: the haze, the shade drawn over the part of it
       the cutoff has passed, an inset blue halo and an outer bloom */
    UI.glowAt(g, x, y, r * 1.55, [100, 90, 255], hot ? 0.16 : 0.10);
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, 'rgba(120,90,230,.22)');
    gr.addColorStop(0.55, 'rgba(30,140,160,.10)');
    gr.addColorStop(0.72, 'rgba(6,8,22,.90)');
    gr.addColorStop(1, 'rgba(6,8,22,.90)');
    g.fillStyle = gr;
    g.beginPath(); g.arc(x, y, r, 0, UI.TAU); g.fill();
    g.save();
    g.beginPath(); g.arc(x, y, r, 0, UI.TAU); g.clip();
    g.fillStyle = 'rgba(1,1,6,.6)';
    g.fillRect(x - r + f.x * r * 2, y - r, r * 2, r * 2);
    /* inset 0 0 16px rgba(130,150,255,.25) */
    const ins = g.createRadialGradient(x, y, r * 0.52, x, y, r);
    ins.addColorStop(0, 'rgba(130,150,255,0)');
    ins.addColorStop(1, 'rgba(130,150,255,' + (hot ? 0.24 : 0.15) + ')');
    g.fillStyle = ins;
    g.beginPath(); g.arc(x, y, r, 0, UI.TAU); g.fill();
    g.restore();
    const sx = x - r + f.x * r * 2, sy = y + r - f.y * r * 2;
    const was = g.globalCompositeOperation;
    g.globalCompositeOperation = 'lighter';
    UI.glowAt(g, sx, sy, 6 + f.y * 22, [160, 230, 255], 0.9);
    g.fillStyle = '#ffffff';
    g.beginPath(); g.arc(sx, sy, 4.5, 0, UI.TAU); g.fill();
    g.globalCompositeOperation = was;
  }

  function paintBar(t) {
    bg.clearRect(0, 0, BW, BH);
    const first = CHAIN[0], last = CHAIN[CHAIN.length - 1];
    UI.filament(bg, first.x - ORB_R - 30, last.x + ORB_R + 30, MID);

    for (const c of CHAIN) {
      if (c.id === 'gap') continue;
      if (c.id === 'sep') { UI.sepDot(bg, c.x, MID); continue; }
      const hot = hotId === c.id;
      if (c.id === 'filter') {
        drawMiniFilter(bg, c.x, MID, ORB_R * 0.82, hot);
      } else if (c.id === 'key') {
        /* #bKey has no body of its own: it is the colour itself, with
           the orbit still round it */
        const rgb = rgbOfPc(key, mode === 'major' ? 'maj' : 'min');
        bg.strokeStyle = 'rgba(' + rgb.map(v => Math.round(v * 0.5)).join(',') + ',.45)';
        bg.lineWidth = 1.6;
        bg.beginPath(); bg.ellipse(c.x, MID, ORB_R * 1.18, ORB_R * 1.18 * 0.342, 0.35, 0, UI.TAU); bg.stroke();
        UI.swatch(bg, c.x, MID, ORB_R * 0.62, rgb, mode === 'minor', { bloom: 0.42 });
        /* the room's global blend, if one is latched: a thin ring in the
           colour that blend brings in, so the chain says so at a glance */
        if (keyMod != null) {
          const tonic = byDeg.get(0);
          const mb = tonic ? beadsFor(tonic.chord)[keyMod] : [150, 165, 255];
          bg.strokeStyle = 'rgba(' + mb.map(Math.round).join(',') + ',.85)';
          bg.lineWidth = 2;
          bg.beginPath(); bg.arc(c.x, MID, ORB_R * 0.9, 0, UI.TAU); bg.stroke();
        }
      } else {
        UI.orb(bg, c.x, MID, ORB_R, {
          on: chainOn[c.id](), hot, t, tilt: (c.i * 37) % 80 - 40,
          phase: c.i * 1.3, spin: 0.7 + (c.i % 3) * 0.12
        });
        UI.icon(bg, chainGlyph[c.id](), c.x, MID, ORB_R * 0.86,
                { t, alpha: c.id === 'loop' && !prog.steps.length ? 0.35 : 1 });
      }
      if (hot) UI.word(bg, T(chainWord[c.id]), c.x, 26,
                       { size: 17, track: 0.3, colour: 'rgba(200,215,255,.7)' });
    }
    bar.tex.needsUpdate = true;
  }

  /* ---- the chambers ---------------------------------------------------
     Each builds its own regions and returns how to paint itself, which
     is the app's buildChamber in two lines. */
  const CH_TITLE = {
    key: 'synKey', height: 'synOct', spread: 'synInv', voice: 'synVoice',
    pulse: 'synPulse', filter: 'synFilter', beat: 'synBeat',
    mix: 'synMix', weave: 'synWeave'
  };

  /* a cell: the app's .cell, a big organelle with a word under it on hover */
  /* `on` may be a thunk, and for anything you can change while its own
     chamber is open it has to be: a cell built with the answer baked in
     goes on showing the choice you made when the chamber opened. */
  function cellAt(id, x, y, r, art, on, act, o = {}) {
    disc(CHOT, id, x, y, r * 1.1, act, o);
    return { id, x, y, r, art, on, tip: o.tip, alpha: o.alpha, tilt: o.tilt };
  }
  /* what the last paint actually drew lit, so a test can see the
     chamber rather than the variable behind it */
  const litNow = new Set();

  function drawCell(c, t) {
    const hot = hotId === c.id;
    const lit = typeof c.on === 'function' ? c.on() : c.on;
    if (lit) litNow.add(c.id);
    UI.orb(rg, c.x, c.y, c.r, { on: lit, hot, t, tilt: c.tilt == null ? 24 : c.tilt,
                                phase: c.x * 0.013, ring: 1.14 });
    if (c.art === NEBULA) {
      const was = rg.globalCompositeOperation;
      rg.globalCompositeOperation = 'lighter';
      const p = 0.82 + 0.26 * (0.5 + 0.5 * Math.sin(t * 1.85));
      UI.glowAt(rg, c.x, c.y, c.r * 0.62 * p, [190, 205, 255], 0.75);
      UI.glowAt(rg, c.x, c.y, c.r * 0.34 * p, [255, 255, 255], 0.8);
      rg.globalCompositeOperation = was;
    } else if (c.art) {
      UI.icon(rg, c.art, c.x, c.y, c.r * 1.16, { t, alpha: c.alpha == null ? 1 : c.alpha });
    }
    if (hot && c.tip) UI.word(rg, c.tip, c.x, c.y + c.r * 1.5,
                              { size: 16, track: 0.4, colour: 'rgba(200,215,255,.6)' });
  }

  const CHAMBERS = {
    /* the key ring: twelve colours round a circle, and the two moods in
       the middle — the app's #keyRing and .moods */
    key() {
      const cx = RW / 2, cy = RH * 0.54, R = Math.min(RW, RH) * 0.36;
      const dots = [];
      for (let i = 0; i < 12; i++) {
        const pc = FIFTHS[i], a = i / 12 * UI.TAU - Math.PI / 2;
        const x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R;
        disc(CHOT, 'key:' + pc, x, y, 34, () => setKey(pc));
        dots.push({ pc, x, y });
      }
      ['major', 'minor'].forEach((m, i) => {
        const x = cx + (i ? 62 : -62), y = cy;
        disc(CHOT, 'mood:' + m, x, y, 46, () => setMode(m));
      });
      /* the app's key modulation, inside the key ring: the same twelve
         blends the bend clock opens on, latched over the whole room
         instead of held on a number key */
      const MR = R * 0.68, mods = [];
      Harmony.MODS.forEach((name, m) => {
        const a = m / 12 * UI.TAU - Math.PI / 2;
        const x = cx + Math.cos(a) * MR, y = cy + Math.sin(a) * MR;
        disc(CHOT, 'mod:' + m, x, y, 30, () => setKeyMod(m), { tip: name });
        mods.push({ m, name, x, y });
      });
      return t => {
        for (const d of dots) {
          const on = d.pc === key, hot = hotId === 'key:' + d.pc;
          UI.swatch(rg, d.x, d.y, on ? 24 : (hot ? 20 : 17),
                    rgbOfPc(d.pc, mode === 'major' ? 'maj' : 'min'), false, { ring: on });
        }
        rg.strokeStyle = UI.LINE; rg.lineWidth = 1;
        rg.beginPath(); rg.arc(cx, cy, R, 0, UI.TAU); rg.stroke();
        const rgb = rgbOfPc(key, mode === 'major' ? 'maj' : 'min');
        ['major', 'minor'].forEach((m, i) => {
          const on = mode === m, hot = hotId === 'mood:' + m;
          rg.globalAlpha = on ? 1 : 0.4;
          UI.swatch(rg, cx + (i ? 62 : -62), cy, on ? 44 : 38, rgb, m === 'minor');
          rg.globalAlpha = 1;
          if (hot) UI.word(rg, T(m === 'major' ? 'synMajor' : 'synMinor'),
                           cx + (i ? 62 : -62), cy + 74, { size: 15, track: 0.4 });
        });
        const tonic = byDeg.get(0);
        const mb = tonic ? beadsFor(tonic.chord) : null;
        rg.strokeStyle = 'rgba(150,165,255,.08)'; rg.lineWidth = 1;
        rg.beginPath(); rg.arc(cx, cy, MR, 0, UI.TAU); rg.stroke();
        for (const d of mods) {
          const on = keyMod === d.m, hot = hotId === 'mod:' + d.m;
          const c = mb ? mb[d.m] : [150, 165, 255];
          UI.swatch(rg, d.x, d.y, on ? 15 : (hot ? 12 : 8), c, false,
                    { ring: on, bloom: on ? 0.7 : 0.25 });
          if (hot || on) UI.word(rg, d.name, d.x, d.y + 32,
                                 { size: 13, track: 0.3,
                                   colour: on ? UI.DIM : UI.FAINT });
        }
        UI.word(rg, KEY_NAMES[mode][key] + ' ' + T(mode === 'major' ? 'synMajor' : 'synMinor')
                    + (keyMod == null ? '' : '  \u00b7  ' + Harmony.MODS[keyMod]),
                cx, RH - 42, { size: 20, track: 0.5, colour: UI.DIM });
      };
    },

    /* height: the app's five octaves, biggest at the bottom. A column on
       a page; here a row that climbs, because a row is what a laser
       sweeps and the climb keeps the app's meaning. */
    height() {
      const cells = [];
      [-2, -1, 0, 1, 2].forEach((o, i) => {
        const x = RW / 2 + (i - 2) * 206, y = RH * 0.52 - o * 42;
        const r = (56 + (2 - o) * 14) * 0.95;
        cells.push(cellAt('oct:' + o, x, y, r, heightArt(o), () => o === oct,
          () => { oct = o; reVoice(); }, { tip: (o > 0 ? '+' : '') + o, tilt: o * 16 }));
      });
      return t => cells.forEach(c => drawCell(c, t));
    },

    /* spread: the app's three voicings, its lifted dots and all */
    spread() {
      const cells = [0, 1, 2].map(i => cellAt('inv:' + i, RW / 2 + (i - 1) * 300, RH * 0.52, 104,
        spreadArt(i), () => i === inv, () => { inv = i; reVoice(); },
        { tip: SPREADS[i], tilt: i * 30 - 30 }));
      return t => cells.forEach(c => drawCell(c, t));
    },

    /* voice: eighteen creatures, the app's own, six to a row */
    voice() {
      const cells = VOICE_ART.map((art, i) => {
        const col = i % 6, rowI = (i / 6) | 0;
        return cellAt('voice:' + i, RW / 2 + (col - 2.5) * 192, RH * 0.30 + rowI * 176, 62,
          art, () => i === Synth.voice, () => { Synth.voice = i; },
          { tip: VOICE_NAMES[i], tilt: (i * 37) % 80 - 40 });
      });
      return t => cells.forEach(c => drawCell(c, t));
    },

    /* pulse: fourteen shapes that draw themselves playing, and under
       them the four things that shape one — the app's pulseCtl */
    pulse() {
      const cells = PULSE_ART.map((art, i) => {
        const col = i % 7, rowI = (i / 7) | 0;
        return cellAt('pulse:' + i, RW / 2 + (col - 3) * 196, RH * 0.24 + rowI * 170, 62,
          art, () => i === arp.mode,
          () => { silence(); arp.mode = i; afterPulse(); },
          { tip: PULSES[i], tilt: (i * 29) % 80 - 40 });
      });
      /* rate, octaves, gate and chance, as one row the width of the
         pulses above it — the app's pulseCtl */
      const ctlY = RH * 0.80, bW = 268, SPC = 74;
      const grpW = [6 * SPC, 4 * SPC, bW, bW];
      const GGAP = 74;
      let gx = (RW - (grpW.reduce((a, b) => a + b, 0) + GGAP * 3)) / 2;
      const rX = gx; gx += grpW[0] + GGAP;
      const oX = gx; gx += grpW[1] + GGAP;
      const gX = gx; gx += grpW[2] + GGAP;
      const cX = gx;
      const rates = RATES.map((_, i) => cellAt('rate:' + i, rX + (i + 0.5) * SPC, ctlY, 28,
        rateArt(i), () => i === arp.rate, () => { arp.rate = i; transport.lock(); },
        { tip: RATE_NAMES[i], tilt: i * 24 }));
      const octs = [1, 2, 3, 4].map((o, i) => cellAt('octs:' + o, oX + (i + 0.5) * SPC, ctlY, 28,
        octsArt(o), () => o === arp.octs, () => { arp.octs = o; },
        { tip: String(o), tilt: i * 30 }));
      box(CHOT, 'gate', gX, ctlY - 34, bW, 68, () => {},
          { drag: u => { arp.gate = clamp(0.08 + ((u * bW) / bW - 0.06) / 0.94 * 0.92, 0.08, 1); } });
      box(CHOT, 'chance', cX, ctlY - 34, bW, 68, () => {},
          { drag: u => { arp.chance = clamp(0.1 + ((u * bW) / bW - 0.06) / 0.94 * 0.9, 0.1, 1); } });
      return t => {
        cells.forEach(c => drawCell(c, t));
        rates.forEach(c => drawCell(c, t));
        octs.forEach(c => drawCell(c, t));
        UI.beam(rg, gX, ctlY, bW, (arp.gate - 0.08) / 0.92, [120, 235, 220], { h: 2.5, head: 9 });
        UI.beam(rg, cX, ctlY, bW, (arp.chance - 0.1) / 0.9, [165, 140, 255], { h: 2.5, head: 9 });
        const wy = ctlY + 60;
        UI.word(rg, T('synRate'), rX + 3 * SPC, wy, { size: 15, track: 0.45 });
        UI.word(rg, T('synOcts'), oX + 2 * SPC, wy, { size: 15, track: 0.45 });
        UI.word(rg, T('synGate'), gX + bW / 2, wy, { size: 15, track: 0.45 });
        UI.word(rg, T('synChance'), cX + bW / 2, wy, { size: 15, track: 0.45 });
      };
    },

    /* filter: the app's bigXY, a round pad with a star in it */
    filter() {
      const cx = RW / 2, cy = RH * 0.52, R = RH * 0.37;
      box(CHOT, 'pad', cx - R, cy - R, R * 2, R * 2, () => {},
          { drag: (u, v) => Synth.setFilter(clamp((u - 0.14) / 0.72, 0, 1),
                                            clamp(1 - (v - 0.14) / 0.72, 0, 1)) });
      return t => {
        const f = Synth.filt;
        const gr = rg.createRadialGradient(cx, cy, 0, cx, cy, R);
        gr.addColorStop(0, 'rgba(120,90,230,.28)');
        gr.addColorStop(0.5, 'rgba(30,140,160,.12)');
        gr.addColorStop(0.71, 'rgba(4,5,16,.96)');
        gr.addColorStop(1, 'rgba(4,5,16,.98)');
        rg.fillStyle = gr;
        rg.beginPath(); rg.arc(cx, cy, R, 0, UI.TAU); rg.fill();
        rg.save();
        rg.beginPath(); rg.arc(cx, cy, R, 0, UI.TAU); rg.clip();
        rg.fillStyle = 'rgba(1,1,6,.72)';
        rg.fillRect(cx - R + (0.14 + f.x * 0.72) * R * 2 + 10, cy - R, R * 2, R * 2);
        rg.restore();
        rg.strokeStyle = 'rgba(150,170,255,.10)'; rg.lineWidth = 1;
        rg.setLineDash([3, 7]);
        rg.beginPath(); rg.arc(cx, cy, R * 0.72, 0, UI.TAU); rg.stroke();
        rg.setLineDash([]);
        const sx = cx - R + (0.14 + f.x * 0.72) * R * 2, sy = cy - R + (0.14 + (1 - f.y) * 0.72) * R * 2;
        const was = rg.globalCompositeOperation;
        rg.globalCompositeOperation = 'lighter';
        UI.glowAt(rg, sx, sy, 10 + f.y * 46, [160, 230, 255], 0.95);
        const ring = 14 + ((t * 0.62) % 1) * (30 + f.y * 120);
        rg.strokeStyle = 'rgba(160,230,255,' + (0.5 * (1 - (t * 0.62) % 1)) + ')';
        rg.lineWidth = 1.4;
        rg.beginPath(); rg.arc(sx, sy, ring, 0, UI.TAU); rg.stroke();
        rg.fillStyle = '#ffffff';
        rg.beginPath(); rg.arc(sx, sy, 7, 0, UI.TAU); rg.fill();
        rg.globalCompositeOperation = was;
        UI.word(rg, T('synCutoff') + '  →', cx, RH - 46, { size: 15, track: 0.45 });
        UI.word(rg, '↑  ' + T('synRes'), cx - R - 40, cy, { size: 15, track: 0.45 });
      };
    },

    /* mix: five pillars of light, each standing on its creature */
    mix() {
      const n = MIX_ROWS.length, x0 = RW / 2 - (n - 1) * 150 / 2;
      const top = RH * 0.14, hgt = RH * 0.46;
      MIX_ROWS.forEach((row, i) => {
        const x = x0 + i * 150;
        box(CHOT, 'mix:' + row.k, x - 34, top - 10, 68, hgt + 20, () => {},
            { drag: (u, v) => Synth.setMix(row.k, clamp(1 - (v * (hgt + 20) - 10) / hgt, 0, 1)) });
        disc(CHOT, 'mute:' + row.k, x, top + hgt + 76, 46, () => {
          const was = Synth.mix[row.k];
          Synth.setMix(row.k, was > 0.02 ? 0 : (muted[row.k] || 0.6));
          if (was > 0.02) muted[row.k] = was;
        }, { tip: row.name });
      });
      DIVS.forEach((d, i) => {
        const x = x0 + 3 * 150 + (i - 1) * 74;
        disc(CHOT, 'div:' + d, x, top + hgt + 166, 26, () => Synth.setMix('div', d));
      });
      return t => {
        MIX_ROWS.forEach((row, i) => {
          const x = x0 + i * 150, v = Synth.mix[row.k] || 0;
          UI.pillar(rg, x, top, 34, hgt, v, row.c, { hot: hotId === 'mix:' + row.k });
          drawCell({ id: 'mute:' + row.k, x, y: top + hgt + 76, r: 42, art: row.art,
                     on: false, tip: row.name, alpha: v < 0.02 ? 0.3 : 1, tilt: i * 26 - 40 }, t);
        });
        DIVS.forEach((d, i) => {
          const x = x0 + 3 * 150 + (i - 1) * 74;
          drawCell({ id: 'div:' + d, x, y: top + hgt + 166, r: 24, art: divArt(d),
                     on: Synth.mix.div === d, tilt: i * 40 }, t);
        });
      };
    },

    /* beat: the app's three orbits round a core, lifted from its beat
       canvas — kick inside, snare in the middle, hat outside, sixteen
       stations each, a violet arc of swing along the front, and the
       three drum levels standing beside it */
    beat() {
      const cx = RW * 0.33, cy = RH * 0.46, R = Math.min(RW * 0.26, RH * 0.40 / 0.5);
      const SQ = 0.5, SW0 = 145 / 180 * Math.PI, SW1 = 35 / 180 * Math.PI, SWR = 1.13;
      const ROWS = [
        { fr: 0.38, c: DRUM_ART[0].c, s: 11, k: 'kick' },
        { fr: 0.64, c: DRUM_ART[1].c, s: 9,  k: 'snare' },
        { fr: 0.90, c: DRUM_ART[2].c, s: 7,  k: 'hat' }
      ];
      const stepAngle = i => -Math.PI / 2 + i / 16 * UI.TAU + (i % 2 ? beat.swing * 0.5 * UI.TAU / 16 : 0);
      const pos = (r, i) => {
        const a = stepAngle(i), k = ROWS[r].fr * R;
        return { x: cx + Math.cos(a) * k, y: cy + Math.sin(a) * k * SQ, d: Math.sin(a) };
      };
      const arcP = a => [cx + Math.cos(a) * R * SWR, cy + Math.sin(a) * R * SWR * SQ];
      const nearest = (px, py) => {
        let best = null, bd = 34;
        ROWS.forEach((_, r) => { for (let i = 0; i < 16; i++) {
          const q = pos(r, i), d = Math.hypot(px - q.x, py - q.y);
          if (d < bd) { bd = d; best = { r, i }; }
        } });
        return best;
      };
      /* The whole plate is one region, and what a press means is worked
         out the app's own way, in the app's own order: the core first,
         then the swing arc, then the nearest step. A drag after that
         goes on painting steps with the value the press set, which is
         its paintVal. */
      let paintVal = null, swinging = false;
      const onSwing = (px, py) => {
        const nx = (px - cx) / R, ny = (py - cy) / (R * SQ);
        const rr = Math.hypot(nx, ny), a = Math.atan2(ny, nx);
        return Math.abs(rr - SWR) < 0.12 && a > SW1 - 0.14 && a < SW0 + 0.14 ? a : null;
      };
      const setSwing = a => { beat.swing = clamp((SW0 - clamp(a, SW1, SW0)) / (SW0 - SW1), 0, 1); };
      const X0 = cx - R * 1.34, Y0 = cy - R * 0.80, PW2 = R * 2.68, PH2 = R * 1.72;
      box(CHOT, 'plate', X0, Y0, PW2, PH2, (u, v) => {
        const px = X0 + u * PW2, py = Y0 + v * PH2;
        if (Math.hypot(px - cx, py - cy) < 40) { beat.solo = !beat.solo; return; }
        if (onSwing(px, py) != null) return;
        const st = nearest(px, py);
        if (st) beat.grid[st.r][st.i] = beat.grid[st.r][st.i] ? 0 : 1;
      }, { drag: (u, v, first) => {
        const px = X0 + u * PW2, py = Y0 + v * PH2;
        if (first) {
          paintVal = null; swinging = false;
          if (Math.hypot(px - cx, py - cy) < 40) return;
          const a = onSwing(px, py);
          if (a != null) { swinging = true; setSwing(a); return; }
          const st = nearest(px, py);
          if (!st) return;
          paintVal = beat.grid[st.r][st.i] ? 0 : 1;
          beat.grid[st.r][st.i] = paintVal;
          return;
        }
        if (swinging) {
          setSwing(Math.atan2(Math.max(0.05, (py - cy) / (R * SQ)), (px - cx) / R));
          return;
        }
        if (paintVal == null) return;
        const st = nearest(px, py);
        if (st) beat.grid[st.r][st.i] = paintVal;
      } });
      const TBX = RW * 0.10, TBW = RW * 0.44, TBY = RH * 0.895;
      box(CHOT, 'bpm', TBX - 20, TBY - 34, TBW + 40, 68, () => {},
          { drag: u => transport.setBpm(BPM_MIN + clamp(((u * (TBW + 40) - 20) / TBW - 0.06) / 0.94, 0, 1) * (BPM_MAX - BPM_MIN)) });
      const top = RH * 0.10, hgt = RH * 0.46, x0 = RW * 0.72;
      DRUM_ART.forEach((d, i) => {
        const x = x0 + i * 140;
        box(CHOT, 'drum:' + d.k, x - 34, top - 10, 68, hgt + 20, () => {},
            { drag: (u, v) => { Synth.drumLv[d.k] = clamp(1 - (v * (hgt + 20) - 10) / hgt, 0, 1); } });
        disc(CHOT, 'dmute:' + d.k, x, top + hgt + 72, 42, () => {
          const was = Synth.drumLv[d.k];
          Synth.drumLv[d.k] = was > 0.02 ? 0 : (muted[d.k] || 0.8);
          if (was > 0.02) muted[d.k] = was;
        }, { tip: d.k });
      });
      return t => {
        const playing = !!transport.drum.src, now = transport.drum.now;
        const was = rg.globalCompositeOperation;
        rg.globalCompositeOperation = 'lighter';
        rg.save(); rg.translate(cx, cy); rg.scale(1, SQ);
        let gr = rg.createRadialGradient(0, 0, 0, 0, 0, R * 1.05);
        gr.addColorStop(0, 'rgba(70,80,180,.18)'); gr.addColorStop(1, 'rgba(70,80,180,0)');
        rg.fillStyle = gr; rg.beginPath(); rg.arc(0, 0, R * 1.05, 0, UI.TAU); rg.fill();
        ROWS.forEach(row => {
          rg.strokeStyle = UI.rgba(row.c, 0.2); rg.lineWidth = 1.2 / SQ * 0.6;
          rg.beginPath(); rg.arc(0, 0, row.fr * R, 0, UI.TAU); rg.stroke();
        });
        for (let q = 0; q < 4; q++) {
          const a = -Math.PI / 2 + q * Math.PI / 2;
          rg.strokeStyle = 'rgba(160,175,255,.08)';
          rg.beginPath();
          rg.moveTo(Math.cos(a) * R * 0.2, Math.sin(a) * R * 0.2);
          rg.lineTo(Math.cos(a) * R * 0.96, Math.sin(a) * R * 0.96);
          rg.stroke();
        }
        if (playing && now >= 0) {
          const a = stepAngle(now);
          for (let k = 0; k < 14; k++) {
            rg.fillStyle = 'rgba(160,220,255,' + (0.12 * (1 - k / 14)) + ')';
            rg.beginPath(); rg.moveTo(0, 0);
            rg.arc(0, 0, R * 0.97, a - (k + 1) * 0.045, a - k * 0.045);
            rg.closePath(); rg.fill();
          }
          rg.strokeStyle = 'rgba(220,240,255,.75)'; rg.lineWidth = 1.5;
          rg.beginPath(); rg.moveTo(0, 0);
          rg.lineTo(Math.cos(a) * R * 0.97, Math.sin(a) * R * 0.97); rg.stroke();
        }
        rg.restore();

        const dots = [];
        ROWS.forEach((row, r) => { for (let i = 0; i < 16; i++) dots.push({ r, i, ...pos(r, i) }); });
        dots.sort((a, b) => a.d - b.d);
        for (const dd of dots) {
          const row = ROWS[dd.r], on = !!beat.grid[dd.r][dd.i];
          const sc = 0.82 + 0.22 * (dd.d + 1) / 2;
          const fl = (playing && now === dd.i && on) ? 1 : 0;
          if (on) {
            UI.glowAt(rg, dd.x, dd.y, (row.s * 3.2 + fl * 18) * sc, row.c, 0.55 + 0.45 * fl);
            rg.globalCompositeOperation = 'source-over';
            gr = rg.createRadialGradient(dd.x - row.s * 0.3 * sc, dd.y - row.s * 0.35 * sc, 0,
                                         dd.x, dd.y, row.s * sc * (1 + fl * 0.5));
            gr.addColorStop(0, '#ffffff');
            gr.addColorStop(0.45, UI.rgba(row.c, 1));
            gr.addColorStop(1, UI.rgba(row.c.map(v => v * 0.35 | 0), 1));
            rg.fillStyle = gr;
            rg.beginPath(); rg.arc(dd.x, dd.y, row.s * sc * (1 + fl * 0.5), 0, UI.TAU); rg.fill();
            rg.globalCompositeOperation = 'lighter';
          } else {
            rg.strokeStyle = UI.rgba(row.c, dd.i % 4 === 0 ? 0.42 : 0.22);
            rg.lineWidth = 1;
            rg.beginPath(); rg.arc(dd.x, dd.y, row.s * 0.75 * sc, 0, UI.TAU); rg.stroke();
            if (dd.i % 4 === 0) {
              rg.fillStyle = UI.rgba(row.c, 0.35);
              rg.beginPath(); rg.arc(dd.x, dd.y, 1.6, 0, UI.TAU); rg.fill();
            }
          }
        }
        /* the core: touch it to hear the beat on its own */
        const cOn = beat.solo, br = 0.35 + (cOn ? 0.3 + 0.1 * Math.sin(t * 4) : 0);
        UI.glowAt(rg, cx, cy, 70, cOn ? UI.TEAL_RGB : [150, 165, 255], 0.35 * br);
        rg.globalCompositeOperation = 'source-over';
        gr = rg.createRadialGradient(cx - 5, cy - 6, 0, cx, cy, 18);
        gr.addColorStop(0, '#ffffff');
        gr.addColorStop(0.5, cOn ? '#7ff0e2' : '#a9b4ff');
        gr.addColorStop(1, cOn ? '#0f4a44' : '#1b1f4a');
        rg.fillStyle = gr;
        rg.beginPath(); rg.arc(cx, cy, 16, 0, UI.TAU); rg.fill();
        rg.globalCompositeOperation = 'lighter';
        rg.strokeStyle = cOn ? 'rgba(98,230,214,.5)' : 'rgba(170,185,255,.25)';
        rg.lineWidth = 1;
        rg.beginPath(); rg.ellipse(cx, cy, 30, 30 * 0.45, t * 0.5, 0, UI.TAU); rg.stroke();

        /* swing, along the front */
        const sa = SW0 - beat.swing * (SW0 - SW1);
        rg.strokeStyle = 'rgba(175,140,255,.30)'; rg.lineWidth = 1.4; rg.setLineDash([2, 6]);
        rg.beginPath();
        for (let k = 0; k <= 40; k++) { const [x, y] = arcP(SW0 - k / 40 * (SW0 - SW1)); k ? rg.lineTo(x, y) : rg.moveTo(x, y); }
        rg.stroke(); rg.setLineDash([]);
        rg.strokeStyle = 'rgba(185,150,255,.85)'; rg.lineWidth = 2;
        rg.beginPath();
        for (let k = 0; k <= 30; k++) { const [x, y] = arcP(SW0 - k / 30 * (SW0 - sa)); k ? rg.lineTo(x, y) : rg.moveTo(x, y); }
        rg.stroke();
        const [bx, by] = arcP(sa);
        UI.glowAt(rg, bx, by, 26, [165, 120, 255], 0.7);
        rg.globalCompositeOperation = 'source-over';
        rg.fillStyle = '#f1e9ff';
        rg.beginPath(); rg.arc(bx, by, 7, 0, UI.TAU); rg.fill();
        rg.globalCompositeOperation = was;
        UI.word(rg, T('synSwing'), bx, by + 34, { size: 14, track: 0.4,
                colour: beat.swing > 0.01 ? UI.DIM : UI.FAINT });

        const bf = (arp.bpm - BPM_MIN) / (BPM_MAX - BPM_MIN);
        UI.beam(rg, TBX, TBY, TBW, bf, UI.TEAL_RGB, { h: 3, head: 11 });
        rg.fillStyle = 'rgba(190,210,255,.22)';
        for (let i = 0; i <= 16; i++) { rg.beginPath(); rg.arc(TBX + i / 16 * TBW, TBY + 22, 1.8, 0, UI.TAU); rg.fill(); }
        UI.word(rg, T('synTempo'), TBX + TBW + 58, TBY - 34, { size: 14, track: 0.45 });
        UI.word(rg, String(arp.bpm), TBX + TBW + 58, TBY,
                { size: 22, track: 0.4, weight: 200, colour: 'rgba(200,215,255,.4)' });

        DRUM_ART.forEach((d, i) => {
          const x = x0 + i * 140, v = Synth.drumLv[d.k];
          UI.pillar(rg, x, top, 30, hgt, v, d.c, { hot: hotId === 'drum:' + d.k });
          drawCell({ id: 'dmute:' + d.k, x, y: top + hgt + 72, r: 38, art: d.art,
                     on: false, tip: T('syn' + d.k[0].toUpperCase() + d.k.slice(1)),
                     alpha: v < 0.02 ? 0.3 : 1, tilt: i * 30 - 30 }, t);
        });
      };
    },

    /* the weave: the loop as the app would show it, a chord to a cell
       in the colour it sounds, the one you picked haloed, and its
       length as a beam you slide */
    weave() {
      const n = prog.steps.length;
      const perRow = 10, cells = [];
      prog.steps.forEach((st, i) => {
        const col = i % perRow, rowI = (i / perRow) | 0;
        const x = RW / 2 + (col - (Math.min(n, perRow) - 1) / 2) * 148;
        const y = RH * 0.30 + rowI * 170;
        disc(CHOT, 'step:' + i, x, y, 56, () => { sel = (sel === i ? null : i); });
        cells.push({ i, st, x, y });
      });
      /* the app's weavebar, laid along the foot of the chamber where the
         chords are: move the picked chord, stretch it, take it out, take
         that back. The whole row is centred under the chords. */
      const bY = RH * 0.76, bW = RW * 0.26, PAIR = 112;
      const ROW = 2 * PAIR + 240 + bW;    /* move it, stretch it, undo it */
      const aX = (RW - ROW) / 2 + 30;
      const bX = aX + PAIR + 90;
      const rX = bX + bW + 90;
      box(CHOT, 'bars', bX - 16, bY - 40, bW + 32, 80, () => {}, {
        drag: u => {
          if (sel == null || !prog.steps[sel]) return;
          const want = clamp(0.25 + ((u * (bW + 32) - 16) / bW) * 7.75, 0.25, 8);
          const q = Math.max(0.25, Math.round(want * 4) / 4);
          const left = MAX_BARS - transport.totalBars() + prog.steps[sel].bars;
          prog.steps[sel].bars = Math.min(q, left);
          prog.idx = -1;
        }
      });
      const arrows = [
        cellAt('back', aX, bY, 30, ARROW_L, false, () => moveSel(-1), { tilt: 18 }),
        cellAt('fwd',  aX + PAIR, bY, 30, ARROW_R, false, () => moveSel(1), { tilt: -18 })
      ];
      const edits = [
        cellAt('remove', rX, bY, 30, WEAVE_ART.remove, false, () => removeSel(), { tilt: -22 }),
        cellAt('undo',   rX + PAIR, bY, 30, WEAVE_ART.undo, false, () => undoStep(), { tilt: 22 })
      ];
      return t => {
        if (!n) {
          UI.word(rg, T(weaving ? 'synWeaveNow' : 'synWeaveEmpty'), RW / 2, RH * 0.46,
                  { size: 20, track: 0.4, colour: UI.FAINT });
          return;
        }
        for (const c of cells) {
          const rgb = stepRgbOf(c.st);
          const now = prog.playing && prog.idx === c.i;
          const picked = sel === c.i;
          UI.orb(rg, c.x, c.y, 54, { on: picked, hot: hotId === 'step:' + c.i, t,
                                     tilt: (c.i * 31) % 80 - 40, glow: rgb, ring: 1.14 });
          UI.swatch(rg, c.x, c.y, now ? 26 : 21, rgb, false, { ring: picked });
          UI.word(rg, DEGREES[c.st.deg], c.x, c.y + 72, { size: 17, track: 0.3,
                  colour: picked ? UI.INK : UI.DIM });
          UI.word(rg, barsText(c.st.bars), c.x, c.y + 96, { size: 13, track: 0.3 });
        }
        const live = sel != null && prog.steps[sel];
        arrows.forEach(c => drawCell({ ...c, alpha: live ? 1 : 0.25 }, t));
        drawCell({ ...edits[0], alpha: live ? 1 : 0.25 }, t);
        drawCell({ ...edits[1], alpha: undo.back.length ? 1 : 0.25 }, t);
        UI.beam(rg, bX, bY, bW, live ? (prog.steps[sel].bars - 0.25) / 7.75 : 0,
                live ? [120, 235, 220] : [90, 100, 140], { h: 2.5, head: 9 });
        UI.word(rg, T('synBars') + (live ? '  ' + barsText(prog.steps[sel].bars) : ''),
                bX + bW / 2, bY + 50, { size: 15, track: 0.45 });
        UI.word(rg, T('synStep') + '  ' + (live ? (sel + 1) + '/' + n : '–'),
                aX + PAIR / 2, bY + 50, { size: 15, track: 0.45 });
        UI.word(rg, T('synRemove'), rX, bY + 50, { size: 13, track: 0.32 });
        UI.word(rg, T('synUndo'), rX + PAIR, bY + 50, { size: 13, track: 0.32 });
      };
    }
  };

  const muted = {};

  /* A chamber whose contents can change while it is open — the loop's,
     where a chord can be added, taken out or moved along — is rebuilt
     when its own signature changes, rather than every mutator having to
     remember to rebuild it. The rest are fixed lists and need none. */
  const CHAMBER_SIG = {
    weave: () => prog.steps.length + '|' +
                 prog.steps.map(st => st.deg + '.' + st.bead).join(',')
  };
  let chamberSig = null;

  function buildChamber(id) {
    CHOT.length = 0;
    chamberPaint = CHAMBERS[id]();
    chamberSig = CHAMBER_SIG[id] ? CHAMBER_SIG[id]() : null;
    /* the close bead, in the app's own corner */
    disc(CHOT, 'close', RW - 54, 52, 32, () => closeChamber());
  }
  function openChamber(id) {
    if (!CHAMBERS[id]) return;
    chamberId = id;
    buildChamber(id);
    chamberFps = id === 'beat' ? 20 : 10;
    room.grp.visible = true;
    paintRoom(_t);
  }
  function closeChamber() {
    chamberId = null; chamberPaint = null; chamberSig = null; CHOT.length = 0;
    room.grp.visible = false;
  }
  const toggleChamber = id => (chamberId === id ? closeChamber() : openChamber(id));

  function paintRoom(t) {
    if (!chamberPaint) return;
    const sig = CHAMBER_SIG[chamberId];
    if (sig && sig() !== chamberSig) buildChamber(chamberId);
    rg.clearRect(0, 0, RW, RH);
    UI.chamberWash(rg, RW, RH);
    UI.word(rg, (T(CH_TITLE[chamberId] || chamberId) || '').toLowerCase(), RW / 2, 46,
            { size: 19, track: 0.62, colour: 'rgba(200,215,255,.32)' });
    litNow.clear();
    chamberPaint(t);
    UI.closeOrb(rg, RW - 54, 52, 22, hotId === 'close');
    room.tex.needsUpdate = true;
  }

  let _t = 0;
  function paintPanel() { paintBar(_t); paintRoom(_t); }

  /* ---- reading the ray --------------------------------------------- */
  let rayRef = null;
  function aim2(raycaster, surf, list) {
    if (!raycaster) return null;
    const h = raycaster.intersectObject(surf.pick, false)[0];
    if (!h || !h.uv) return null;
    return regionAt(list, h.uv.x * surf.w, (1 - h.uv.y) * surf.h);
  }
  function hitFor(obj, raycaster) {
    if (obj === bar.pick) return { surf: bar, r: aim2(raycaster, bar, BHOT) };
    if (obj === room.pick && room.grp.visible) return { surf: room, r: aim2(raycaster, room, CHOT) };
    return null;
  }

  /* A press does whatever is under the ray at that instant — worked out
     from the live raycaster rather than from the last frame, so a tap
     that lands between two frames still hits what the finger was on. */
  const pressOn = surf => () => {
    const h = hitFor(surf.pick, rayRef);
    if (!h || !h.r) return;
    h.r.act(_uv.u, _uv.v);
    hotId = h.r.id;
    paintPanel();
  };
  bar.pick.userData.onSelect = pressOn(bar);
  room.pick.userData.onSelect = pressOn(room);

  /* Everything the app drags — the filter pad, the tempo, gate, chance, the
     mixer's pillars, the swing arc, painting the beat — is dragged here
     too, with the machinery the bend clock already uses: the press is
     taken on the way down and the ray is read every frame until it
     lets go, which is why it behaves the same under a mouse, a thumb
     and a trigger. */
  let dragging = null;
  let held = null;                      /* a panel on the end of the ray */
  function grabConsole(obj, ray) {
    if (ray) rayRef = ray;
    for (const mv of [bar.mv, room.mv]) if (mv.grab(obj, rayRef)) { held = mv; return true; }
    const h = hitFor(obj, rayRef);
    if (!h || !h.r || !h.r.drag) return false;
    dragging = { surf: h.surf, r: h.r };
    h.r.drag(_uv.u, _uv.v, true);
    paintPanel();
    return true;
  }
  function dragConsole(raycaster) {
    if (!dragging) return;
    const hit = raycaster.intersectObject(dragging.surf.pick, false)[0];
    if (!hit || !hit.uv) return;
    const px = hit.uv.x * dragging.surf.w, py = (1 - hit.uv.y) * dragging.surf.h;
    const r = dragging.r;
    const u = r.disc ? (px - r.x + r.r) / (r.r * 2) : (px - r.x) / r.w;
    const v = r.disc ? (py - r.y + r.r) / (r.r * 2) : (py - r.y) / r.h;
    r.drag(u, v, false);
    paintPanel();
  }
  function releaseConsole() {
    if (held) { held.release(); held = null; }
    if (!dragging) return false;
    dragging = null;
    return true;
  }
  /* the left stick, while a panel is in your hand: away and back */
  function push(amount, dt) {
    if (!held) return false;
    held.push(amount, dt, rayRef);
    return true;
  }
  /* the right stick, while a panel is in your hand: tip it up and down */
  function tiltBy(amount, dt) {
    if (!held) return false;
    held.tiltBy(amount, dt, rayRef);
    return true;
  }

  /* ---- what the app remembers -----------------------------------------
     The 2D app writes its whole state to localStorage on every change
     and reads it back at startup. The room is served from the same
     origin as the app — paths do not divide localStorage — so that is
     not a copy of the app's store, it IS the app's store, under the
     same key and in the same shape. Weave a progression in here, open
     chords, and it is waiting; change the key there, step in here, and
     the room is in it. Two half-states fighting over one instrument
     would have been the wrong answer.

     Every field the app writes is written here, and nothing else, so
     the app can always read it back. `rot` is the app's ring rotation,
     which the room has no notion of: it is carried through untouched
     rather than zeroed.

     The one difference is WHEN. The app saves on every change; a filter
     pad or a mixer pillar in here changes at frame rate, so the write
     is held until four tenths of a second after you stop moving, and
     flushed on the way out of the room. */
  const STORE = 'synapse';
  let saveT = 0, keptRot = 0;

  const snapshot = () => ({
    rot: keptRot,
    steps: prog.steps.map(({ deg, bead, bars }) => ({ deg, bead, bars })),
    key, mode, bpm: arp.bpm,
    filter: { x: Synth.filt.x, y: Synth.filt.y },
    mix: { ...Synth.mix },
    beat: { grid: beat.grid.map(r => r.slice()), swing: beat.swing,
            lv: { ...Synth.drumLv } },
    oct, inv,
    pulse: arp.mode,
    arpx: { rate: arp.rate, octs: arp.octs, gate: arp.gate, chance: arp.chance },
    voice: Synth.voice
  });

  function saveNow() {
    saveT = 0;
    try { localStorage.setItem(STORE, JSON.stringify(snapshot())); } catch (_) {}
  }
  function saveSoon() {
    if (saveT) clearTimeout(saveT);
    saveT = setTimeout(saveNow, 400);
  }
  function flushSave() { if (saveT) { clearTimeout(saveT); saveNow(); } }

  /* Reading it back. Everything is clamped on the way in: the store is
     shared with another program and a field that has drifted, or that a
     later version of the app writes differently, must not be able to
     put the room in a state it cannot leave. */
  const num = (v, lo, hi, dflt) =>
    (typeof v === 'number' && isFinite(v)) ? Math.min(hi, Math.max(lo, v)) : dflt;
  const int = (v, lo, hi, dflt) =>
    (typeof v === 'number' && isFinite(v)) ? Math.min(hi, Math.max(lo, Math.round(v))) : dflt;

  /* The same reading, whether it came off this machine's disk or off
     somebody else's headset. Everything is clamped either way: a store
     shared with another program and a packet off the network both want
     checking, and for exactly the same reason. */
  function readState(d) {
    if (!d || typeof d !== 'object') return false;
    try {
      keptRot = num(d.rot, -1e4, 1e4, 0);
      if (Array.isArray(d.steps)) {
        let tot = 0;
        prog.steps = [];
        for (const st of d.steps) {
          if (!st || typeof st !== 'object') continue;
          /* a degree is rejected, not clamped: a step the room cannot
             read should disappear, not quietly become the seventh */
          if (typeof st.deg !== 'number' || !isFinite(st.deg)) continue;
          const deg = Math.round(st.deg);
          if (deg < 0 || deg > 6) continue;
          const bars = Math.max(0.25, Math.round(num(st.bars, 0.25, 8, 1) * 4) / 4);
          if (tot + bars > MAX_BARS) break;
          tot += bars;
          prog.steps.push({ deg, bars,
                            bead: st.bead == null ? null : int(st.bead, 0, 11, null) });
        }
        prog.idx = -1;
      }
      oct = int(d.oct, -2, 2, oct);
      inv = int(d.inv, 0, 2, inv);
      Synth.voice = int(d.voice, 0, Synth.COUNT - 1, Synth.voice);
      arp.mode = int(d.pulse, 0, PULSES.length - 1, arp.mode);
      if (d.arpx && typeof d.arpx === 'object') {
        arp.rate = int(d.arpx.rate, 0, RATES.length - 1, arp.rate);
        arp.octs = int(d.arpx.octs, 1, 4, arp.octs);
        arp.gate = num(d.arpx.gate, 0.08, 1, arp.gate);
        arp.chance = num(d.arpx.chance, 0.1, 1, arp.chance);
      }
      transport.setBpm(num(d.bpm, BPM_MIN, BPM_MAX, arp.bpm));
      if (d.filter) Synth.setFilter(num(d.filter.x, 0, 1, Synth.filt.x),
                                    num(d.filter.y, 0, 1, Synth.filt.y));
      if (d.mix && typeof d.mix === 'object') {
        for (const k of Object.keys(Synth.mix)) {
          if (d.mix[k] == null) continue;
          Synth.setMix(k, k === 'div' ? num(d.mix[k], 0.25, 2, Synth.mix[k])
                                      : num(d.mix[k], 0, 1, Synth.mix[k]));
        }
      }
      if (d.beat && typeof d.beat === 'object') {
        if (Array.isArray(d.beat.grid) && d.beat.grid.length === 3) {
          d.beat.grid.forEach((row, r) => {
            if (!Array.isArray(row)) return;
            for (let i = 0; i < 16; i++) beat.grid[r][i] = row[i] ? 1 : 0;
          });
        }
        beat.swing = num(d.beat.swing, 0, 1, beat.swing);
        if (d.beat.lv) for (const k of Object.keys(Synth.drumLv))
          Synth.drumLv[k] = num(d.beat.lv[k], 0, 1, Synth.drumLv[k]);
      }
      /* last, because it re-tunes and re-colours every neuron */
      retune(int(d.key, 0, 11, key), d.mode === 'minor' ? 'minor' : 'major');
    } catch (_) { return false; }
    return true;
  }

  function loadSaved() {
    let d = null;
    try { d = JSON.parse(localStorage.getItem(STORE) || 'null'); } catch (_) { d = null; }
    return readState(d);
  }

  /* ---- standing in the same chord as somebody else -------------------
     The app's own store is already the whole of what it is doing, in the
     shape it reads back at startup, so there was nothing to invent: the
     thing that is written to disk is the thing that goes over the wire.

     What is NOT shared: which chamber you have open, where your panels
     are, and what your own hand is holding. Two people are in the same
     progression, not in the same menu, and a chord you sound with your
     hand is yours — it is the loop they hear with you.                    */
  const shareOf = () => JSON.stringify([
    key, mode, arp.bpm, oct, inv, Synth.voice, arp.mode, weaving ? 1 : 0,
    prog.steps.map(st => st.deg + ':' + st.bead + ':' + st.bars).join(','),
    Synth.filt.x.toFixed(3), Synth.filt.y.toFixed(3),
    Object.keys(Synth.mix).map(k => Synth.mix[k].toFixed(3)).join(','),
    beat.grid.map(r => r.join('')).join('/'), beat.swing.toFixed(3),
    Object.keys(Synth.drumLv).map(k => Synth.drumLv[k].toFixed(3)).join(','),
    prog.playing ? 1 : 0,
  ]);
  let shareSig = '';

  function netSnapshot() { return { ...snapshot(), playing: !!prog.playing, weaving: !!weaving }; }

  function netApply(st) {
    if (!readState(st)) return;
    if (typeof st.weaving === 'boolean') weaving = st.weaving;
    if (typeof st.playing === 'boolean' && st.playing !== !!prog.playing) {
      transport.setPlaying(st.playing && prog.steps.length > 0);
    }
    paintPanel();
    shareSig = shareOf();           /* taking a change is not making one */
  }

  loadSaved();
  addEventListener('pagehide', flushSave);

  paintPanel();

  /* ---- the loop in the world ------------------------------------------
     The app's knotted string, kept as a picture. It hangs outside the
     seven on the same ellipse, each chord an arc of its own colour, a
     knot where two meet, and a bead running round it while it plays. The
     bar you are hearing brightens, so you can see where in the loop you
     are without looking down at the desk.

     Nothing here is a handle. The desk does the editing; this does the
     showing — see the note on the weave above for why that way round. */
  const RIB = { rx: AROUND.r * 1.10, ry: AROUND.r * 1.10, seg: 240, r: 0.03 };   /* round you now: a band standing on edge, a little outside the seven */
  const ribbon = new THREE.Group();
  ribbon.position.set(0, AROUND.y - 0.25, AROUND.cz); ribbon.rotation.x = -Math.PI / 2 + Math.atan2(AROUND.tilt, AROUND.r);
  group.add(ribbon);

  /* the empty loop: a faint dashed hint that there is a string to weave */
  const ghost = (() => {
    const pts = [];
    for (let i = 0; i < RIB.seg; i += 2) {
      for (const k of [i, i + 1]) {
        const a = k / RIB.seg * Math.PI * 2;
        pts.push(Math.sin(a) * RIB.rx, Math.cos(a) * RIB.ry, 0);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pts), 3));
    return new THREE.LineSegments(g, new THREE.LineBasicMaterial(additive({
      color: 0xaab9ff, opacity: 0.07
    })));
  })();
  ribbon.add(ghost);

  /* the string itself: one strip of coloured quads, rebuilt only when the
     loop changes, and one Points for the knots */
  const RIBV = RIB.seg * 6;
  const ribPos = new Float32Array(RIBV * 3);
  const ribCol = new Float32Array(RIBV * 3);
  const ribGeo = new THREE.BufferGeometry();
  ribGeo.setAttribute('position', new THREE.BufferAttribute(ribPos, 3));
  ribGeo.setAttribute('color', new THREE.BufferAttribute(ribCol, 3));
  const strip = new THREE.Mesh(ribGeo, new THREE.MeshBasicMaterial(additive({
    vertexColors: true, side: THREE.DoubleSide
  })));
  strip.frustumCulled = false;
  strip.visible = false;
  ribbon.add(strip);

  const KNOTS = 64;
  const knotPos = new Float32Array(KNOTS * 3);
  const knotCol = new Float32Array(KNOTS * 3);
  const knotGeo = new THREE.BufferGeometry();
  knotGeo.setAttribute('position', new THREE.BufferAttribute(knotPos, 3));
  knotGeo.setAttribute('color', new THREE.BufferAttribute(knotCol, 3));
  const knots = new THREE.Points(knotGeo, new THREE.PointsMaterial(additive({
    size: 0.11, sizeAttenuation: true, map: glowTex, opacity: 1
  })));
  knots.frustumCulled = false;
  knots.visible = false;
  ribbon.add(knots);

  const bead = new THREE.Sprite(new THREE.SpriteMaterial(additive({ map: glowTex, opacity: 0.9 })));
  bead.scale.setScalar(0.34);
  bead.visible = false;
  ribbon.add(bead);

  let ribbonDirty = true;
  const ribAt = (u, out) => {
    const a = u * Math.PI * 2;
    out[0] = Math.sin(a) * RIB.rx;
    out[1] = Math.cos(a) * RIB.ry;
    out[2] = 0;
  };

  /* a flat strip of width RIB.r, laid round the ellipse: for each segment
     the inner and outer edge of the loop at that angle */
  function buildRibbon() {
    const tot = transport.totalBars();
    const steps = prog.steps;
    strip.visible = knots.visible = steps.length > 0;
    ghost.material.opacity = steps.length ? 0.03 : (weaving ? 0.16 : 0.07);
    if (!steps.length) return;

    /* which step each segment belongs to */
    const edges = [];
    let acc = 0;
    steps.forEach(st => { edges.push(acc / tot); acc += st.bars; });
    const rgbs = steps.map(stepRgb);

    let v = 0;
    for (let i = 0; i < RIB.seg; i++) {
      const u0 = i / RIB.seg, u1 = (i + 1) / RIB.seg;
      let k = 0;
      for (let j = steps.length - 1; j >= 0; j--) if (u0 >= edges[j]) { k = j; break; }
      const [r, g, b] = rgbs[k];
      const lit = (prog.playing && prog.idx === k) ? 1.0 : (sel === k ? 0.72 : 0.42);
      const cr = r / 255 * lit, cg = g / 255 * lit, cb = b / 255 * lit;
      const a0 = u0 * Math.PI * 2, a1 = u1 * Math.PI * 2;
      const quad = [
        [Math.sin(a0) * RIB.rx, Math.cos(a0) * RIB.ry, -RIB.r],
        [Math.sin(a0) * RIB.rx, Math.cos(a0) * RIB.ry, RIB.r],
        [Math.sin(a1) * RIB.rx, Math.cos(a1) * RIB.ry, RIB.r],
        [Math.sin(a0) * RIB.rx, Math.cos(a0) * RIB.ry, -RIB.r],
        [Math.sin(a1) * RIB.rx, Math.cos(a1) * RIB.ry, RIB.r],
        [Math.sin(a1) * RIB.rx, Math.cos(a1) * RIB.ry, -RIB.r]
      ];
      for (const [x, y, z] of quad) {
        ribPos[v * 3] = x; ribPos[v * 3 + 1] = y; ribPos[v * 3 + 2] = z;
        ribCol[v * 3] = cr; ribCol[v * 3 + 1] = cg; ribCol[v * 3 + 2] = cb;
        v++;
      }
    }
    ribGeo.attributes.position.needsUpdate = true;
    ribGeo.attributes.color.needsUpdate = true;
    ribGeo.setDrawRange(0, v);

    knotPos.fill(0); knotCol.fill(0);
    const n = Math.min(steps.length, KNOTS);
    const p = [0, 0, 0];
    for (let i = 0; i < n; i++) {
      ribAt(edges[i], p);
      knotPos[i * 3] = p[0]; knotPos[i * 3 + 1] = p[1]; knotPos[i * 3 + 2] = 0.004;
      const [r, g, b] = rgbs[i];
      const lit = sel === i ? 1 : 0.6;
      knotCol[i * 3] = r / 255 * lit; knotCol[i * 3 + 1] = g / 255 * lit; knotCol[i * 3 + 2] = b / 255 * lit;
    }
    knotGeo.attributes.position.needsUpdate = true;
    knotGeo.attributes.color.needsUpdate = true;
    knotGeo.setDrawRange(0, n);
  }

  const _bp = [0, 0, 0];
  function ribbonStep(u, idx) {
    if (u < 0) { if (bead.visible) bead.visible = false; }
    else {
      bead.visible = true;
      ribAt(u, _bp);
      bead.position.set(_bp[0], _bp[1], 0.01);
      const st = prog.steps[idx];
      if (st) {
        const [r, g, b] = stepRgb(st);
        bead.material.color.setRGB(r / 255, g / 255, b / 255);
      }
    }
  }

  /* The loop can be changed from a dozen places — a release while
     weaving, six buttons, undo, a key change that recolours it. Rather
     than ask every one of them to remember, the picture watches a short
     signature of what it is drawing and rebuilds when that moves. */
  /* The same watching, for the other headsets. A pad being dragged settles
     into one message a frame; nothing has to remember to speak up. */
  function shareWatch() {
    if (!watching()) return;        /* on your own, none of this is computed */
    const sh = shareOf();
    if (sh === shareSig) return;
    shareSig = sh;
    if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('vrlab:state'));
  }

  let ribSig = '';
  function ribbonWatch() {
    const sig = prog.steps.map(st => st.deg + ':' + st.bead + ':' + st.bars).join('|')
              + '#' + sel + '#' + (prog.playing ? prog.idx : -1) + '#' + weaving + '#' + key + mode;
    if (sig !== ribSig) { ribSig = sig; ribbonDirty = true; }
  }

  /* ---- the frame -----------------------------------------------------
     The app's own activity model, which is what makes a neuron look like
     it is thinking: a slow breath whose rate depends on the chord's
     character — bright ones breathe evenly, minor ones dimmer, diminished
     ones flicker — plus whatever it was last hit by, plus a strong glow
     while it is held. Everything else above reads that one number. */
  const _cw = new THREE.Vector3();
  let _lastPaint = -1;
  function update(t, dt = 0.016, hovered = null, raycaster = null) {
    if (world) world(t, dt);
    bodies.update(t, dt);
    if (clock.visible) clock.quaternion.copy(camera.quaternion);

    /* The console is read from the room's own ray — the same one that
       found whatever is hovered, whether that came from a cursor, a
       finger or a controller — so neither surface needs input code of
       its own. */
    _t = t;
    if (raycaster) rayRef = raycaster;
    const onSurface = hovered === bar.pick || (hovered === room.pick && room.grp.visible);
    const under = onSurface ? hitFor(hovered, raycaster) : null;
    const nowHot = under && under.r ? under.r.id : null;
    let repaint = nowHot !== hotId;
    hotId = nowHot;
    /* The organelles are alive: an electron goes round each one and the
       app's blips breathe inside the glyphs. That is a repaint, so it
       runs on its own slow clock rather than on the frame — ten times a
       second for the chain and whatever chamber is open, twenty while
       the beat chamber is watching the drums go round. */
    /* and twenty only while the arm is actually going round: a stopped
       beat has nothing moving on it, and the chamber is a 1792x682
       texture to re-upload every time. */
    const fps = chamberId
      ? (chamberFps > 10 && !transport.drum.src ? 10 : chamberFps)
      : 12;
    if (t - _lastPaint > 1 / fps) { repaint = true; _lastPaint = t; }
    if (repaint) paintPanel();

    /* The sky is 52 metres out, inside the room's 60-metre far plane, and
       it rides with you: a fixed shell would slide past as you walk and
       read as a painted wall rather than as distance. */
    camera.getWorldPosition(_cw);
    sky.position.copy(_cw).sub(group.position);

    const ease = 1 - Math.pow(0.0008, dt);
    neurons.forEach(n => {
      const want = (n.on || n.seq ? 1 : 0) + (hovered === n.mesh ? 0.45 : 0);
      n.lit += (Math.min(want, 1) - n.lit) * ease;
      n.fire *= Math.exp(-dt * 2.1);
      const flick = n.quality === 'dim' ? 0.08 * Math.sin(t * 23 + n.slot) * Math.sin(t * 7.1) : 0;
      const base = (n.quality === 'min' ? 0.07 : 0.12) + 0.05 * Math.sin(t * 1.3 + n.slot) + flick;
      const held = n.lit * (0.55 + 0.18 * Math.sin(t * 7 + n.slot));
      const act = n.act = Math.min(1.5, base + n.fire + held);
      const a1 = Math.min(1, act);

      if ((n.on || n.seq) && (n.emit -= dt) < 0) {
        n.emit = 0.38;
        const nb = neighbours(n.deg);
        pulse(n.deg, nb[(Math.random() * nb.length) | 0], 0.6);
      }

      /* core: the app's sphere grows 15px to 22px and the white speck on
         it brightens, which here is the emissive coming up */
      n.core.scale.setScalar((15 + 7 * a1) / 15);
      n.mat.emissiveIntensity = 0.55 + 1.0 * act;

      /* halo: 70px to 180px across, a half to all of its brightness */
      n.halo.scale.setScalar((70 + 110 * act) / S);
      n.halo.material.opacity = Math.min(1, 0.5 + 0.55 * act);

      /* dendrites, wobbling. One pass bright, one wide and faint. */
      const d = n.den;
      for (let i = 0; i < d.V; i++) {
        const j = d.jj[i];
        const w = Math.sin(t * 0.9 + d.ph[i] + j * 0.55) * 0.0045 * j;
        d.pos[i * 3] = d.bx[i] + w;
        d.pos[i * 3 + 1] = d.by[i] + w * 0.7;
        d.pos[i * 3 + 2] = d.bz[i];
      }
      d.geo.attributes.position.needsUpdate = true;
      n.fil.material.opacity = 0.26 + 0.6 * act;
      n.filGlow.material.opacity = 0.05 + 0.13 * act;
      d.tipIdx.forEach((vi, k) => {
        n.tipPos[k * 3] = d.pos[vi * 3];
        n.tipPos[k * 3 + 1] = d.pos[vi * 3 + 1];
        n.tipPos[k * 3 + 2] = d.pos[vi * 3 + 2];
      });
      n.tipGeo.attributes.position.needsUpdate = true;
      n.tips.material.opacity = 0.25 + 0.7 * act;
      n.tips.material.size = 9 / S * (1 + act);

      /* the electrons go round */
      n.orbits.forEach((o, k) => {
        const p = n.at(o, o.ph + t * o.sp);
        n.ePos[k * 3] = p[0]; n.ePos[k * 3 + 1] = p[1]; n.ePos[k * 3 + 2] = p[2];
      });
      n.eGeo.attributes.position.needsUpdate = true;
      n.orbitLines.material.opacity = 0.07 + 0.1 * a1;

      /* the rings and beads, facing you */
      n.bb.quaternion.copy(camera.quaternion);
      const hr = (19 + 5 * Math.sin(t * 2 + n.slot)) / S;
      n.haloRing.scale.setScalar(hr);
      n.haloRing.material.opacity = 0.18 + 0.35 * a1;
      n.beads.material.opacity = 0.12 + 0.2 * a1;
      if (n.tonicRing) {
        n.tonicRing.scale.setScalar((29 + 4 * Math.sin(t * 1.4)) / S);
        n.tonicRing.material.opacity = (0.18 + 0.35 * a1) * 0.6;
      }
    });

    /* an idle spark somewhere on the ring, so the place is never still */
    if ((ambientT -= dt) < 0) {
      ambientT = rnd(0.5, 1.4);
      const L = links[(Math.random() * links.length) | 0];
      Math.random() < 0.5 ? pulse(L.a, L.b, 0.3) : pulse(L.b, L.a, 0.3);
    }

    stepPulses(dt);
    stepSparks(dt);
    stepDust(t, dt);
    paintLinks();

    /* the kick and the hat, on the app's own decays */
    kickV *= Math.exp(-dt * 7);
    hatV *= Math.exp(-dt * 12);
    if (kickV > 0.01) {
      /* the app's ring, opening out of the middle as the kick dies */
      kickRing.visible = true;
      /* a halo lying flat over your head now, not a ring turned to face you */
      kickRing.scale.setScalar(RING.rx * (0.3 + 1.5 * (1 - kickV)));
      kickRing.material.opacity = kickV * kickV * 0.5;
    } else if (kickRing.visible) {
      kickRing.visible = false;
    }
    /* a hat brightens every star, which is the app's (1 + hatV * 1.8) */
    const lift = 1 + hatV * 1.8;
    stars.material.opacity = Math.min(1, 0.95 * lift);
    starsNear.material.opacity = Math.min(1, 0.95 * lift);
    dust.material.opacity = Math.min(1, 0.9 * (1 + kickV * 1.2));

    /* the loop's bead goes round once a loop, so it moves every frame */
    const tot = transport.totalBars();
    if (prog.playing && tot) ribbonStep(transport.progPos() / tot, prog.idx);
    else ribbonStep(-1, -1);
    ribbonWatch();
    if (ribbonDirty) { buildRibbon(); ribbonDirty = false; }
    shareWatch();

    /* the near stars twinkle; the far ones are too small to bother */
    for (let i = 0; i < NEAR_N; i++) {
      const b = near.base[i] * (0.45 + 0.55 * Math.abs(Math.sin(t * near.fr[i] + near.ph[i])));
      near.col[i * 3] = b * 0.82; near.col[i * 3 + 1] = b * 0.88; near.col[i * 3 + 2] = b;
    }
    near.geo.attributes.color.needsUpdate = true;
  }
  /* ---- the bend clock ----------------------------------------------
     One clock, moved to whichever neuron is being held. It is drawn over
     everything and turned to face you, because in the app it is painted
     flat on the glass in front of the neuron and that is what it has to
     look like. */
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
    if (!beads) return;
    const lit = keyMod == null ? bend : keyMod;
    slices.forEach((sl, i) => {
      const on = i === lit;
      const [r, g, b] = beads[i].map(v => v / 255);
      sl.fill.geometry = on ? geoPop[i] : geoFlat[i];
      sl.edge.geometry = on ? edgePop[i] : edgeFlat[i];
      sl.fill.material.color.setRGB(r, g, b);
      sl.edge.material.color.setRGB(r, g, b);
      sl.fill.material.opacity = on ? 0.5 : 0.1;
      sl.edge.material.opacity = on ? 0.95 : 0.32;
    });
    heartRing.material.opacity = lit == null ? 0.7 : 0.2;
    if (lit == null) { tip.material.opacity = 0; }
    else {
      const a = Math.PI / 2 - lit * CLOCK.step;
      tip.position.set(Math.cos(a) * CLOCK.pop * R0, Math.sin(a) * CLOCK.pop * R0, 0.001);
      const [r, g, b] = beads[lit].map(v => v / 255);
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
    if (!audio) audio = Synth.init(transport.arp.bpm).catch(e => { audio = null; throw e; });
    transport.run();          /* the scheduler is idle until something sounds */
    return audio;
  }

  /* leaving the expanse: the chord, the pulse and the beat all stop. A
     drum track left running behind you in an empty room is a bug, not a
     feature. */
  function allOff() {
    transport.setPlaying(false);
    stopSeq();
    letGo();
    transport.beat.solo = false;
    transport.halt();          /* and no scheduler ticking away in the lab */
    paintPanel();
    flushSave();               /* and nothing half-written on the way out */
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
  /* Sustaining the chord, or not. With no pulse the three notes are held
     down under your finger; with one they are not sounded at all, because
     the scheduler plays them a note at a time instead — the app's own
     `if (!arpOn())`. 'strum' is the in-between: sounded, but spread by
     50 milliseconds a note. */
  function startVoices(notes) {
    if (!ringing) return;
    notes.forEach((m, i) => ringing.voices.set(
      m, Synth.note(m, NOTE_VEL, transport.strum() ? Synth.now + 0.05 * (i + 1) : 0)));
  }
  function stopVoices() {
    if (!ringing) return;
    ringing.voices.forEach(v => v.stop());
    ringing.voices.clear();
  }

  /* The weave's own voice. Same sound as a hand on a neuron — the app
     runs the sequencer through the very same start() — but it carries no
     bend clock, because the clock follows your hand. */
  function stopSeq() {
    if (!seqRing) return;
    const r = seqRing;
    seqRing = null;
    const n = byDeg.get(r.deg);
    if (n) n.seq = false;
    r.bass.stop();
    r.voices.forEach(v => v.stop());
    r.voices.clear();
  }

  /* what a neuron sounds as, once the room's global blend has had its
     say: the app's chordOf(), `blend(chord, keyMod ?? bead)` */
  const chordOf = (n, bead) => {
    const m = keyMod == null ? bead : keyMod;
    return m == null ? n.chord : Harmony.blend(n.chord, m);
  };

  function playStep(step) {
    stopSeq();
    if (!step) return;
    const n = byDeg.get(step.deg);
    if (!n) return;
    const c = chordOf(n, step.bead);
    const v = Harmony.voice(c, oct, inv);
    seqRing = { deg: step.deg, notes: v.notes, voices: new Map(),
                bass: Synth.note(v.bass, transport.arpOn() ? 0.26 : BASS_VEL) };
    if (!transport.arpOn()) {
      v.notes.forEach((m, k) => seqRing.voices.set(
        m, Synth.note(m, NOTE_VEL, transport.strum() ? Synth.now + 0.05 * (k + 1) : 0)));
    }
    n.seq = true;
    n.fire = 1;
    burst(n, 44, 40, 220, 1.1);
    neighbours(step.deg).forEach(b => pulse(step.deg, b, 1));
  }

  function hold(n) {
    arm();
    silence();
    bend = null;
    beads = beadsFor(n.chord);
    const v = Harmony.voice(chordOf(n, null), oct, inv);
    /* the app locks the pulse grid on the first sound, so the arp and the
       beat share one origin and cannot drift against each other */
    transport.lock();
    ringing = { n, bass: Synth.note(v.bass, transport.arpOn() ? 0.26 : BASS_VEL),
                voices: new Map(), notes: v.notes };
    if (!transport.arpOn()) startVoices(v.notes);
    n.on = true;
    n.fire = 1;
    burst(n, 44, 40, 220, 1.1);                      /* the app's fire() */
    neighbours(n.deg).forEach(b => pulse(n.deg, b, 1));
    clock.position.copy(n.nest.position).add(group.position);
    clock.visible = true;
    paintClock(); said('syn:on', neurons.indexOf(n));
  }
  /* a chord held by the master is heard by the others too (index.html sends it, and only from him) */
  const said = (a, v) => dispatchEvent(new CustomEvent('vrlab:act', { detail: [a, v] }));
  function follow(a, v) { if (a === 'syn:on') { const n = neurons[v | 0]; if (n) hold(n); } else if (a === 'syn:bend') { if (ringing && (v === null || (v >= 0 && v < 12))) setBend(v === null ? null : v | 0); } else if (a === 'syn:off') { silence(); clock.visible = false; bend = null; } }

  /* Drifting between bends: stop what the new chord does not want, start
     what it does, leave the rest sounding. The app's retune(), note for
     note, so a bend slides rather than restarting the chord. */
  function setBend(m) {
    if (m === bend) return;
    bend = m;
    paintClock();
    retuneRinging(); said('syn:bend', m);
  }

  /* The latch. Touching the bead that is already on takes it off, which
     is the only way back out when there is no key to let go of. */
  function setKeyMod(m) {
    keyMod = (keyMod === m) ? null : m;
    paintClock();
    retuneRinging();
    prog.idx = -1;            /* the loop re-sounds its chord in the new blend */
  }

  function retuneRinging() {
    if (!ringing) return;
    const want = Harmony.voice(chordOf(ringing.n, bend), oct, inv).notes;
    ringing.notes = want;
    /* with a pulse running there are no sustained voices to re-tune: the
       scheduler reads ringing.notes on its next step and bends with it */
    if (transport.arpOn()) return;
    const set = new Set(want);
    for (const [note, v] of ringing.voices) {
      if (!set.has(note)) { v.stop(); ringing.voices.delete(note); }
    }
    want.forEach(note => {
      if (!ringing.voices.has(note)) ringing.voices.set(note, Synth.note(note, 0.7));
    });
  }

  /* Which slice the pointer is on. The clock faces you, so the ray is met
     with the plane it lies in and the hit read in the clock's own x and y
     — the app's own atan2, with y up instead of down. */
  const _plane = new THREE.Plane();
  const _hit = new THREE.Vector3();
  const _n = new THREE.Vector3(), _r = new THREE.Vector3(), _u = new THREE.Vector3();
  function aim(raycaster) {
    if (raycaster) rayRef = raycaster;
    if (held) { held.drag(raycaster); return; }
    if (dragging) { dragConsole(raycaster); return; }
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
    /* the app adds to the string on release, not on press, so that what
       lands in the loop is the chord you ended on, bend and all */
    if (ringing && weaveRelease(ringing.n.deg, bend)) { paintPanel(); saveSoon(); }
    silence(); said('syn:off', 1);
    clock.visible = false;
    bend = null;
  }

  neurons.forEach(n => { n.mesh.userData.onSelect = () => { hold(n); }; });
  const world = synapseWorld(THREE, { group, neurons, low });
  const bodies = synapseBodies(THREE, { group, neurons, links, apex: APEX, low });   /* Dec 24, 2026: somas, great dendrites, axons: a body for each neuron (synapse-body.js) */   /* the place around it: membrane, far forest, bubbles */

  return {
    group, neurons, links, stars, starsNear, dust, pulseDots, sparkDots, update, retune,
    arm, hold, aim, letGo, allOff, silence, setBend, clock, pulse, burst,
    R0, S, CORE_R, RING,
    transport, synth: Synth, paintPanel, grabConsole, releaseConsole,
    /* the shared store, for a test and for the room to flush on exit */
    save: saveNow, flushSave, loadSaved, snapshot,
    /* the two surfaces the room has to put in its interactive list */
    console: [bar.pick, room.pick, bar.mv.pick, room.mv.pick],
    push, tiltBy,
    get carrying() { return !!held; },
    chain: bar.pick, chamberFace: room.pick,
    get chamber() { return chamberId; },
    openChamber, closeChamber,
    get keyMod() { return keyMod; },
    setKeyMod,
    get weaving() { return weaving; },
    set weaving(v) { weaving = !!v; paintPanel(); },
    get selected() { return sel; },
    get oct() { return oct; }, get inv() { return inv; },
    get steps() { return transport.prog.steps.map(st => ({ ...st })); },
    get seq() { return seqRing ? { deg: seqRing.deg, notes: seqRing.notes.slice() } : null; },
    undoDepth: () => undo.back.length,
    /* the loop in the world, as numbers: what a test can see of the picture */
    ribbon: () => ({
      visible: strip.visible,
      knots: strip.visible ? Math.min(prog.steps.length, KNOTS) : 0,
      bead: bead.visible,
      lit: (() => {                      /* brightest arc colour, as a string */
        const n = strip.visible ? Math.min(ribGeo.drawRange.count * 3, ribCol.length) : 0;
        let best = -1, at = 0;
        for (let i = 0; i < n; i += 3) {
          const m = ribCol[i] + ribCol[i + 1] + ribCol[i + 2];
          if (m > best) { best = m; at = i; }
        }
        return [ribCol[at], ribCol[at + 1], ribCol[at + 2]].map(v => v.toFixed(3)).join(',');
      })()
    }),
    /* Where a control sits, and on which surface: what a test needs to
       aim a real pointer at a real organelle. A disc is reported by its
       bounding box, so the middle of it is the middle of the box. */
    panelPx: (id, fu = 0.5, fv = 0.5) => {
      for (const [surf, list] of [[bar, BHOT], [room, CHOT]]) {
        const r = list.find(x => x.id === id);
        if (!r) continue;
        const x = r.disc ? r.x - r.r : r.x, y = r.disc ? r.y - r.r : r.y;
        const w = r.disc ? r.r * 2 : r.w, h = r.disc ? r.r * 2 : r.h;
        return { u: (x + w * fu) / surf.w, v: (y + h * fv) / surf.h,
                 on: surf === bar ? 'chain' : 'chamber',
                 obj: surf.pick, size: surf.S };
      }
      return null;
    },
    get hot() { return hotId; },
    lit: () => [...litNow],
    get ringingVoices() { return ringing ? ringing.voices.size : 0; },
    hotIds: () => BHOT.concat(CHOT).map(r => r.id),
    press: (id, u = 0.5, v = 0.5) => {
      const r = BHOT.concat(CHOT).find(x => x.id === id);
      if (!r) return false;
      r.act(u, v); hotId = r.id; paintPanel(); return true;
    },
    /* and a drag, for the controls the app slides rather than taps */
    slide: (id, u, v) => {
      const r = BHOT.concat(CHOT).find(x => x.id === id);
      if (!r || !r.drag) return false;
      r.drag(u, v, true); paintPanel(); return true;
    },
    get pulses() { return pulses.length; },
    get bend() { return bend; },
    neuronOf: o => neurons.find(n => n.mesh === o) || null,
    engine: { Harmony, Synth },          /* so a test can check the real thing */
    get ringing() { return ringing ? { deg: ringing.n.deg, notes: ringing.notes.slice(), bend } : null; },
    get key() { return key; },
    get mode() { return mode; },
    snapshot: netSnapshot, apply: netApply, follow, plays: () => true,
    meshes: neurons.map(n => n.mesh)
  };
}
