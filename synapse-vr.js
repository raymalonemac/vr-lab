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
const S = 150;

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
export function seatOf(slot) {
  const a = slot * Math.PI * 2 / 7;
  return {
    x: Math.sin(a) * RING.rx,
    y: RING.y + Math.cos(a) * RING.ry,
    z: RING.z - RING.wob * Math.sin(a * 2 + 0.6),
    a
  };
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

export function mount({ THREE, scene, camera, key = 7, mode = 'major', T = k => k }) {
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
        side: THREE.BackSide, depthWrite: false, fog: false,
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
  const FAR_N = 4200, NEAR_N = 180;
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
      dustPos[i * 3] = x;                        /* app axes to ours */
      dustPos[i * 3 + 1] = RING.y - y;
      dustPos[i * 3 + 2] = RING.z - z;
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
    const out = norm([Math.sin(seat.a), -Math.cos(seat.a) * (RING.ry / RING.rx), 0]);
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
    const c = [(pa[0] + pb[0]) * 0.3,
               RING.y + (pa[1] - RING.y + pb[1] - RING.y) * 0.3,
               RING.z + (pa[2] - RING.z + pb[2] - RING.z) * 0.5 + 0.35];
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
  kickRing.position.set(0, RING.y, RING.z);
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
    onChord: (step, i) => { playStep(step); paintPanel(); },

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

    onBeat: pos => { head.visible = true; head.position.x = (padX(pos) + GRID.w / 2) / PW * PANEL.w - PANEL.w / 2; }
  });

  /* ---- the console ----------------------------------------------------
     One desk, laid back in front of you, carrying everything the 2D app's
     chrome carries: the weave along the top, the sound in the middle, the
     beat grid and the filter pad along the bottom.

     It is one canvas on one plane. A hundred separate little meshes would
     be a hundred draw calls and a hundred things to keep in step; a panel
     painted once and repainted only when something changes is one call,
     and it can be drawn with the app's own type, spacing and palette
     rather than with whatever a 3D button looks like. What you press is a
     second, invisible plane over it: the hit's own uv says which control
     you are on, so the room's interactive list gains one object. */
  const PANEL = { w: 2.80, h: 1.04, x: 0, y: 0.82, z: -1.92 };
  const PW = 2048, PH = 760;

  const panel = new THREE.Group();
  panel.position.set(PANEL.x, PANEL.y, PANEL.z);
  group.add(panel);
  /* Laid back like a desk rather than stood up like a sign: at about
     forty degrees it takes half the height on screen, which is what keeps
     it clear of the two low neurons behind it, and it still faces you
     squarely enough to read. */
  panel.lookAt(PANEL.x, 2.10, PANEL.z + 1.00);

  const pcv = document.createElement('canvas');
  pcv.width = PW; pcv.height = PH;
  const pg = pcv.getContext('2d');
  const ptex = new THREE.CanvasTexture(pcv);
  ptex.colorSpace = THREE.SRGBColorSpace;
  ptex.anisotropy = 8;

  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(PANEL.w, PANEL.h),
    new THREE.MeshBasicMaterial({ map: ptex, transparent: true, depthWrite: false })
  );
  face.renderOrder = 20;
  panel.add(face);

  const pick = new THREE.Mesh(
    new THREE.PlaneGeometry(PANEL.w, PANEL.h),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  panel.add(pick);

  /* ---- where everything is, in canvas pixels ---- */
  const WROW = 14;                                 /* the weave's own buttons */
  const TRACK = { x: 24, y: 90, w: PW - 48, h: 92 };
  const ROWS = [196, 274, 352];                    /* three rows of seven */
  const GRID = { x0: 150, step: 100, w: 90, y: 442, h: 76, gap: 6 };
  const FILT = { x: 1790, y: 442, s: 240 };
  const padX = c => GRID.x0 + c * GRID.step;
  const padY = r => GRID.y + r * (GRID.h + GRID.gap);

  const cellX = (i, n) => i * (PW / n);

  /* every hot rect on the panel, in canvas pixels, with what it does */
  const HOT = [];
  const hot = (id, x, y, w, h, act) => HOT.push({ id, x, y, w, h, act });

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const wrap = (v, n) => ((v % n) + n) % n;
  const arp = transport.arp, beat = transport.beat, prog = transport.prog;

  /* a stepper: a label, a value, and an arrow at either end */
  function stepper(i, n, row, id, dec, inc) {
    const w = PW / n, x = cellX(i, n), y = row;
    hot(id + '-', x + 14, y + 7, 54, 54, dec);
    hot(id + '+', x + w - 68, y + 7, 54, 54, inc);
    return { id, x, y, w };
  }
  function toggle(i, n, row, id, act) {
    const w = PW / n, x = cellX(i, n), y = row;
    hot(id, x + 14, y + 7, w - 28, 54, act);
    return { id, x, y, w };
  }

  /* ---- the weave ------------------------------------------------------
     The app draws its progression as a knotted string round the
     constellation and edits it by dragging the knots along it. That is a
     fine thing to do with a mouse on glass and a poor one with a laser
     five metres away: a thin ribbon is a precision target, and hand
     tremor, a phone's thumb and a controller's jitter all miss it.

     So the loop keeps its picture and loses its handles. It still hangs
     round the neurons, still shows every chord as an arc of its own
     colour with a knot at each join and a bead running round it — but
     what you work is the track below, where every edit is a button and
     lands exactly, with a cursor, a thumb or a trigger alike. Nothing of
     the app's is lost in the move: append, re-order, re-length, replace,
     remove, play, undo. */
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

  const wButtons = [
    toggle(0, 6, WROW, 'weave', () => { weaving = !weaving; }),
    toggle(1, 6, WROW, 'play', () => { transport.setPlaying(!prog.playing); }),
    stepper(2, 6, WROW, 'step',
      () => moveSel(-1), () => moveSel(1)),
    stepper(3, 6, WROW, 'bars',
      () => resize(-0.25), () => resize(0.25)),
    toggle(4, 6, WROW, 'remove', () => removeSel()),
    toggle(5, 6, WROW, 'undo', () => undoStep())
  ];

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
    const room = MAX_BARS - transport.totalBars();
    if (d > 0 && room < d) return;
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

  /* the track is one hot rect: which step you pressed comes from where
     along it you were, so it needs no rect per step and stays right as
     the loop grows */
  hot('track', TRACK.x, TRACK.y, TRACK.w, TRACK.h, (u) => {
    const tot = transport.totalBars();
    if (!tot) return;
    let acc = 0;
    const at = u * tot;
    for (let i = 0; i < prog.steps.length; i++) {
      acc += prog.steps[i].bars;
      if (at < acc) { sel = (sel === i ? null : i); return; }
    }
    sel = prog.steps.length - 1;
  });

  /* ---- the sound ---- */
  const C = 7;
  const steppers = [
    stepper(0, C, ROWS[0], 'key',    () => shiftKey(-1), () => shiftKey(1)),
    stepper(2, C, ROWS[0], 'voice',  () => { Synth.voice = wrap(Synth.voice - 1, VOICE_NAMES.length); },
                                     () => { Synth.voice = wrap(Synth.voice + 1, VOICE_NAMES.length); }),
    stepper(3, C, ROWS[0], 'oct',    () => { oct = clamp(oct - 1, -2, 2); reVoice(); },
                                     () => { oct = clamp(oct + 1, -2, 2); reVoice(); }),
    stepper(4, C, ROWS[0], 'inv',    () => { inv = clamp(inv - 1, 0, 2); reVoice(); },
                                     () => { inv = clamp(inv + 1, 0, 2); reVoice(); }),

    stepper(5, C, ROWS[0], 'pulse',  () => { arp.mode = wrap(arp.mode - 1, PULSES.length); afterPulse(); },
                                     () => { arp.mode = wrap(arp.mode + 1, PULSES.length); afterPulse(); }),
    stepper(6, C, ROWS[0], 'rate',   () => { arp.rate = clamp(arp.rate - 1, 0, RATES.length - 1); transport.lock(); },
                                     () => { arp.rate = clamp(arp.rate + 1, 0, RATES.length - 1); transport.lock(); }),
    stepper(0, C, ROWS[1], 'bpm',    () => transport.setBpm(arp.bpm - 2),
                                     () => transport.setBpm(arp.bpm + 2)),
    stepper(1, C, ROWS[1], 'octs',   () => { arp.octs = clamp(arp.octs - 1, 1, 4); },
                                     () => { arp.octs = clamp(arp.octs + 1, 1, 4); }),
    stepper(2, C, ROWS[1], 'gate',   () => { arp.gate = clamp(+(arp.gate - 0.05).toFixed(2), 0.05, 1); },
                                     () => { arp.gate = clamp(+(arp.gate + 0.05).toFixed(2), 0.05, 1); }),

    stepper(3, C, ROWS[1], 'chance', () => { arp.chance = clamp(+(arp.chance - 0.05).toFixed(2), 0, 1); },
                                     () => { arp.chance = clamp(+(arp.chance + 0.05).toFixed(2), 0, 1); }),
    stepper(4, C, ROWS[1], 'swing',  () => { beat.swing = clamp(+(beat.swing - 0.1).toFixed(2), 0, 1); },
                                     () => { beat.swing = clamp(+(beat.swing + 0.1).toFixed(2), 0, 1); }),
    stepper(6, C, ROWS[1], 'synth',  () => Synth.setMix('synth', Synth.mix.synth - 0.05),
                                     () => Synth.setMix('synth', Synth.mix.synth + 0.05)),
    stepper(0, C, ROWS[2], 'level',  () => Synth.setMix('drums', Synth.mix.drums - 0.05),
                                     () => Synth.setMix('drums', Synth.mix.drums + 0.05)),

    stepper(1, C, ROWS[2], 'reverb', () => Synth.setMix('reverb', Synth.mix.reverb - 0.05),
                                     () => Synth.setMix('reverb', Synth.mix.reverb + 0.05)),
    stepper(2, C, ROWS[2], 'delay',  () => Synth.setMix('delay', Synth.mix.delay - 0.05),
                                     () => Synth.setMix('delay', Synth.mix.delay + 0.05)),
    stepper(3, C, ROWS[2], 'kick',   () => { Synth.drumLv.kick = clamp(+(Synth.drumLv.kick - 0.1).toFixed(2), 0, 1); },
                                     () => { Synth.drumLv.kick = clamp(+(Synth.drumLv.kick + 0.1).toFixed(2), 0, 1); }),
    stepper(4, C, ROWS[2], 'snare',  () => { Synth.drumLv.snare = clamp(+(Synth.drumLv.snare - 0.1).toFixed(2), 0, 1); },
                                     () => { Synth.drumLv.snare = clamp(+(Synth.drumLv.snare + 0.1).toFixed(2), 0, 1); }),
    stepper(5, C, ROWS[2], 'hat',    () => { Synth.drumLv.hat = clamp(+(Synth.drumLv.hat - 0.1).toFixed(2), 0, 1); },
                                     () => { Synth.drumLv.hat = clamp(+(Synth.drumLv.hat + 0.1).toFixed(2), 0, 1); })
  ];

  const modeToggle = toggle(1, C, ROWS[0], 'mode', () => flipMode());
  const beatToggle = toggle(5, C, ROWS[1], 'solo', () => { beat.solo = !beat.solo; });

  /* Changing key, mode, octave or spread re-voices every chord, so
     anything ringing is wrong the moment it lands: it is stopped first
     rather than left to clash. The whole ring takes its colours from a
     new key too, because the hue follows the root pitch class. */
  function shiftKey(d) {
    const i = FIFTHS.indexOf(key);
    silence(); stopSeq();
    retune(FIFTHS[wrap((i < 0 ? 0 : i) + d, 12)], mode);
  }
  function flipMode() {
    silence(); stopSeq();
    retune(key, mode === 'major' ? 'minor' : 'major');
  }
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

  /* ---- the filter ------------------------------------------------------
     The app's one continuous control: an XY pad, cutoff across and
     resonance up. Every other control on this desk is a button because a
     button cannot be missed, but a filter wants a slide, so this one is
     dragged — and it is dragged with the machinery the bend clock already
     uses, the press taken on the way down and the ray read every frame
     until it lets go, which is why it behaves the same under a mouse, a
     thumb and a trigger. */
  hot('filter', FILT.x, FILT.y, FILT.s, FILT.s, () => {});

  /* the grid: three rows of sixteen */
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 16; c++) {
      hot('pad:' + r + ':' + c, padX(c), padY(r), GRID.w, GRID.h,
          () => { beat.grid[r][c] = beat.grid[r][c] ? 0 : 1; });
    }
  }

  /* the beat's playhead: a bar over the grid, moved on the beat rather
     than painted into the canvas, so a sixteenth at 180bpm does not
     repaint two million pixels twelve times a second */
  const head = new THREE.Mesh(
    new THREE.PlaneGeometry(GRID.w / PW * PANEL.w, (padY(2) + GRID.h - GRID.y) / PH * PANEL.h),
    new THREE.MeshBasicMaterial(additive({ color: 0x62e6d6, opacity: 0.17 }))
  );
  head.position.set(0, PANEL.h / 2 - (GRID.y + (padY(2) + GRID.h - GRID.y) / 2) / PH * PANEL.h, 0.002);
  head.visible = false;
  head.renderOrder = 21;
  panel.add(head);

  /* and the weave's: it crosses the track once a loop, so it moves every
     frame and cannot be painted either */
  const wHead = new THREE.Mesh(
    new THREE.PlaneGeometry(0.006, TRACK.h / PH * PANEL.h),
    new THREE.MeshBasicMaterial(additive({ color: 0xffffff, opacity: 0.85 }))
  );
  wHead.position.z = 0.002;
  wHead.visible = false;
  wHead.renderOrder = 21;
  panel.add(wHead);

  /* ---- painting it ---- */
  const INK = '#e8ebff', DIM = 'rgba(200,208,255,.55)', FAINT = 'rgba(200,208,255,.28)';
  const LINE = 'rgba(150,165,255,.16)', TEAL = '#62e6d6';

  function roundRect(x, y, w, h, r) {
    pg.beginPath();
    pg.moveTo(x + r, y);
    pg.arcTo(x + w, y, x + w, y + h, r);
    pg.arcTo(x + w, y + h, x, y + h, r);
    pg.arcTo(x, y + h, x, y, r);
    pg.arcTo(x, y, x + w, y, r);
    pg.closePath();
  }

  let hotId = null;                                  /* what the ray is on */

  function drawStepper(sp, label, value, live = true) {
    const { x, y, w } = sp;
    pg.font = '500 17px ui-monospace, Menlo, Consolas, monospace, Roboto';
    pg.fillStyle = FAINT;
    pg.textAlign = 'center'; pg.textBaseline = 'alphabetic';
    pg.letterSpacing = '3px';
    pg.fillText(label.toUpperCase(), x + w / 2, y + 22);
    pg.letterSpacing = '0px';
    pg.font = '500 22px ui-monospace, Menlo, Consolas, monospace, Roboto';
    pg.fillStyle = live ? INK : FAINT;
    pg.textBaseline = 'middle';
    pg.fillText(value, x + w / 2, y + 46);
    [['-', x + 14], ['+', x + w - 68]].forEach(([sign, bx]) => {
      const on = hotId === sp.id + sign;
      pg.fillStyle = on ? 'rgba(98,230,214,.18)' : 'rgba(150,165,255,.07)';
      roundRect(bx, y + 7, 54, 54, 14); pg.fill();
      pg.strokeStyle = on ? TEAL : LINE; pg.lineWidth = 1.5; pg.stroke();
      pg.fillStyle = on ? TEAL : (live ? DIM : FAINT);
      pg.font = '400 26px ui-monospace, Menlo, Consolas, monospace, Roboto';
      pg.textBaseline = 'middle';
      pg.fillText(sign === '-' ? '‹' : '›', bx + 27, y + 34);
    });
  }

  function drawToggle(tg, label, value, on, live = true) {
    const { x, y, w, id } = tg;
    const bx = x + 14, by = y + 7, bw = w - 28;
    const lit = hotId === id;
    pg.fillStyle = on ? 'rgba(98,230,214,.20)' : (lit ? 'rgba(150,165,255,.12)' : 'rgba(150,165,255,.06)');
    roundRect(bx, by, bw, 54, 16); pg.fill();
    pg.strokeStyle = on ? TEAL : (lit ? 'rgba(200,208,255,.5)' : LINE);
    pg.lineWidth = 1.5; pg.stroke();
    pg.textAlign = 'center'; pg.textBaseline = 'middle';
    pg.font = '500 19px ui-monospace, Menlo, Consolas, monospace, Roboto';
    pg.letterSpacing = '3px';
    pg.fillStyle = on ? TEAL : (live ? DIM : FAINT);
    pg.fillText((value ? label + '  ' + value : label).toUpperCase(), bx + bw / 2, by + 28);
    pg.letterSpacing = '0px';
  }

  const pct = v => Math.round(v * 100) + '%';
  const barsText = b => (b === 0.25 ? '¼' : b === 0.5 ? '½' : b === 0.75 ? '¾'
                        : Number.isInteger(b) ? String(b) : b.toFixed(2).replace(/0$/, ''));

  function stepRgb(st) {
    const n = byDeg.get(st.deg);
    if (!n) return [200, 200, 255];
    if (st.bead == null) return n.rgb;
    return rgbOfPc(Harmony.blendPc(n.chord, st.bead),
                   Harmony.blend(n.chord, st.bead).intervals[1] === 3 ? 'min' : 'maj');
  }

  function drawTrack() {
    const tot = transport.totalBars();
    pg.fillStyle = 'rgba(150,165,255,.05)';
    roundRect(TRACK.x, TRACK.y, TRACK.w, TRACK.h, 14); pg.fill();
    pg.strokeStyle = hotId === 'track' ? 'rgba(200,208,255,.35)' : LINE;
    pg.lineWidth = 1.5; pg.stroke();

    if (!tot) {
      pg.textAlign = 'center'; pg.textBaseline = 'middle';
      pg.font = '400 20px ui-monospace, Menlo, Consolas, monospace, Roboto';
      pg.letterSpacing = '3px';
      pg.fillStyle = FAINT;
      pg.fillText(T(weaving ? 'synWeaveNow' : 'synWeaveEmpty').toUpperCase(), PW / 2, TRACK.y + TRACK.h / 2);
      pg.letterSpacing = '0px';
      return;
    }

    let acc = 0;
    prog.steps.forEach((st, i) => {
      const x = TRACK.x + acc / tot * TRACK.w;
      const w = st.bars / tot * TRACK.w;
      acc += st.bars;
      const [r, g, b] = stepRgb(st);
      const now = prog.playing && prog.idx === i;
      const picked = sel === i;
      pg.fillStyle = `rgba(${r},${g},${b},${now ? 0.55 : picked ? 0.4 : 0.22})`;
      roundRect(x + 3, TRACK.y + 5, Math.max(8, w - 6), TRACK.h - 10, 11); pg.fill();
      pg.strokeStyle = picked ? INK : (now ? `rgb(${r},${g},${b})` : 'rgba(150,165,255,.22)');
      pg.lineWidth = picked ? 3 : 1.5; pg.stroke();
      if (w > 56) {
        pg.textAlign = 'center'; pg.textBaseline = 'middle';
        pg.font = '500 20px ui-monospace, Menlo, Consolas, monospace, Roboto';
        pg.fillStyle = INK;
        pg.fillText(DEGREES[st.deg] + (st.bead == null ? '' : ' ' + Harmony.MODS[st.bead]),
                    x + w / 2, TRACK.y + TRACK.h / 2 - 9);
        pg.font = '400 15px ui-monospace, Menlo, Consolas, monospace, Roboto';
        pg.fillStyle = FAINT;
        pg.fillText(barsText(st.bars), x + w / 2, TRACK.y + TRACK.h / 2 + 16);
      }
    });
  }

  function drawFilter() {
    const { x, y, s: sz } = FILT;
    pg.fillStyle = 'rgba(150,165,255,.05)';
    roundRect(x, y, sz, sz, 18); pg.fill();
    pg.strokeStyle = hotId === 'filter' ? 'rgba(200,208,255,.45)' : LINE;
    pg.lineWidth = 1.5; pg.stroke();
    pg.strokeStyle = 'rgba(150,165,255,.10)';
    pg.lineWidth = 1;
    for (let i = 1; i < 4; i++) {
      pg.beginPath(); pg.moveTo(x + sz * i / 4, y); pg.lineTo(x + sz * i / 4, y + sz); pg.stroke();
      pg.beginPath(); pg.moveTo(x, y + sz * i / 4); pg.lineTo(x + sz, y + sz * i / 4); pg.stroke();
    }
    const f = Synth.filt;
    const dx = x + f.x * sz, dy = y + (1 - f.y) * sz;
    pg.strokeStyle = 'rgba(98,230,214,.35)'; pg.lineWidth = 1.5;
    pg.beginPath(); pg.moveTo(x, dy); pg.lineTo(x + sz, dy); pg.stroke();
    pg.beginPath(); pg.moveTo(dx, y); pg.lineTo(dx, y + sz); pg.stroke();
    pg.fillStyle = TEAL;
    pg.beginPath(); pg.arc(dx, dy, 12, 0, 6.283); pg.fill();
    pg.textAlign = 'center'; pg.textBaseline = 'alphabetic';
    pg.font = '500 17px ui-monospace, Menlo, Consolas, monospace, Roboto';
    pg.letterSpacing = '3px';
    pg.fillStyle = FAINT;
    pg.fillText(T('synFilter').toUpperCase(), x + sz / 2, y - 12);
    pg.textBaseline = 'top';
    pg.font = '400 15px ui-monospace, Menlo, Consolas, monospace, Roboto';
    pg.fillText(T('synCutoff').toUpperCase() + ' →   ↑ ' + T('synRes').toUpperCase(), x + sz / 2, y + sz + 12);
    pg.letterSpacing = '0px';
  }

  function paintPanel() {
    pg.clearRect(0, 0, PW, PH);

    /* the glass */
    pg.fillStyle = 'rgba(7,9,22,.93)';
    roundRect(2, 2, PW - 4, PH - 4, 28); pg.fill();
    pg.strokeStyle = LINE; pg.lineWidth = 2; pg.stroke();

    /* the weave */
    const live = sel != null;
    drawToggle(wButtons[0], T('synWeave'), weaving ? T('synOn') : T('synOff'), weaving);
    drawToggle(wButtons[1], T('synPlay'), prog.playing ? T('synOn') : T('synOff'), prog.playing);
    drawStepper(wButtons[2], T('synStep'), live ? (sel + 1) + '/' + prog.steps.length : '–', live);
    drawStepper(wButtons[3], T('synBars'), live ? barsText(prog.steps[sel].bars) : '–', live);
    drawToggle(wButtons[4], T('synRemove'), '', false, live);
    drawToggle(wButtons[5], T('synUndo'), '', false, undo.back.length > 0);
    drawTrack();

    /* the sound */
    const V = [
      [T('synKey'), KEY_NAMES[mode][key]],
      [T('synVoice'), VOICE_NAMES[Synth.voice] || VOICE_NAMES[0]],
      [T('synOct'), (oct > 0 ? '+' : '') + oct],
      [T('synInv'), SPREADS[inv]],
      [T('synPulse'), PULSES[arp.mode]],
      [T('synRate'), RATE_NAMES[arp.rate]],
      [T('synTempo'), String(arp.bpm)],
      [T('synOcts'), String(arp.octs)],
      [T('synGate'), pct(arp.gate)],
      [T('synChance'), pct(arp.chance)],
      [T('synSwing'), pct(beat.swing)],
      [T('synSynth'), pct(Synth.mix.synth)],
      [T('synDrums'), pct(Synth.mix.drums)],
      [T('synReverb'), pct(Synth.mix.reverb)],
      [T('synDelay'), pct(Synth.mix.delay)],
      [T('synKick'), pct(Synth.drumLv.kick)],
      [T('synSnare'), pct(Synth.drumLv.snare)],
      [T('synHat'), pct(Synth.drumLv.hat)]
    ];
    steppers.forEach((sp, i) => drawStepper(sp, V[i][0], V[i][1]));
    drawToggle(modeToggle, T('synMode'), T(mode === 'major' ? 'synMajor' : 'synMinor'), mode === 'minor');
    drawToggle(beatToggle, T('synBeat'), beat.solo ? T('synOn') : T('synOff'), beat.solo);

    /* the beat grid */
    pg.textAlign = 'right'; pg.textBaseline = 'middle';
    pg.font = '500 17px ui-monospace, Menlo, Consolas, monospace, Roboto';
    pg.letterSpacing = '2px';
    [T('synKick'), T('synSnare'), T('synHat')].forEach((label, r) => {
      pg.fillStyle = FAINT;
      pg.fillText(label.toUpperCase(), GRID.x0 - 18, padY(r) + GRID.h / 2);
    });
    pg.letterSpacing = '0px';
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 16; c++) {
        const on = !!beat.grid[r][c], lit = hotId === 'pad:' + r + ':' + c;
        const downbeat = c % 4 === 0;
        pg.fillStyle = on ? 'rgba(98,230,214,.34)'
                          : (lit ? 'rgba(150,165,255,.17)'
                                 : (downbeat ? 'rgba(150,165,255,.09)' : 'rgba(150,165,255,.045)'));
        roundRect(padX(c), padY(r), GRID.w, GRID.h, 12); pg.fill();
        if (on || lit || downbeat) {
          pg.strokeStyle = on ? TEAL : (lit ? 'rgba(200,208,255,.45)' : LINE);
          pg.lineWidth = 1.5; pg.stroke();
        }
      }
    }

    drawFilter();

    /* the line at the foot */
    pg.textAlign = 'center'; pg.textBaseline = 'middle';
    pg.font = '400 18px ui-monospace, Menlo, Consolas, monospace, Roboto';
    pg.letterSpacing = '3px';
    pg.fillStyle = FAINT;
    pg.fillText(sel != null ? T('synFootEdit') : weaving ? T('synFootWeave') : T('synFoot'),
                PW / 2, PH - 26);
    pg.letterSpacing = '0px';

    ptex.needsUpdate = true;
  }

  /* ---- reading the ray --------------------------------------------- */
  let rayRef = null;
  const _uv = { u: 0, v: 0 };
  function panelAim(raycaster) {
    if (!raycaster) return null;
    const h = raycaster.intersectObject(pick, false)[0];
    if (!h || !h.uv) return null;
    const px = h.uv.x * PW, py = (1 - h.uv.y) * PH;
    for (const r of HOT) {
      if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) {
        _uv.u = (px - r.x) / r.w; _uv.v = (py - r.y) / r.h;
        return r;
      }
    }
    return null;
  }

  /* A press anywhere on the desk does whatever is under the ray at that
     instant — worked out from the live raycaster rather than from the
     last frame, so a tap that lands between two frames still hits what
     the finger was on. */
  pick.userData.onSelect = () => {
    const r = panelAim(rayRef);
    if (!r) return;
    r.act(_uv.u, _uv.v);
    hotId = r.id;
    paintPanel();
  };

  /* The filter is the one control that is dragged rather than pressed.
     grabConsole is offered the press on the way down; if the ray is on
     the pad it takes it, and aim() then follows the ray every frame until
     the press ends — the same three lines the bend clock lives on. */
  let dragging = null;
  function grabConsole(obj) {
    if (obj !== pick) return false;
    const r = panelAim(rayRef);
    if (!r || r.id !== 'filter') return false;
    dragging = r;
    Synth.setFilter(_uv.u, 1 - _uv.v);
    paintPanel();
    return true;
  }
  function dragConsole(raycaster) {
    if (!dragging) return;
    const h = raycaster.intersectObject(pick, false)[0];
    if (!h || !h.uv) return;
    const px = h.uv.x * PW, py = (1 - h.uv.y) * PH;
    Synth.setFilter((px - FILT.x) / FILT.s, 1 - (py - FILT.y) / FILT.s);
    paintPanel();
  }
  function releaseConsole() {
    if (!dragging) return false;
    dragging = null;
    return true;
  }

  paintPanel();

  /* ---- the loop in the world ------------------------------------------
     The app's knotted string, kept as a picture. It hangs outside the
     seven on the same ellipse, each chord an arc of its own colour, a
     knot where two meet, and a bead running round it while it plays. The
     bar you are hearing brightens, so you can see where in the loop you
     are without looking down at the desk.

     Nothing here is a handle. The desk does the editing; this does the
     showing — see the note on the weave above for why that way round. */
  const RIB = { rx: RING.rx * 1.10, ry: RING.ry * 1.16, seg: 240, r: 0.026 };
  const ribbon = new THREE.Group();
  ribbon.position.set(0, RING.y, RING.z);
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
        [Math.sin(a0) * (RIB.rx - RIB.r), Math.cos(a0) * (RIB.ry - RIB.r)],
        [Math.sin(a0) * (RIB.rx + RIB.r), Math.cos(a0) * (RIB.ry + RIB.r)],
        [Math.sin(a1) * (RIB.rx + RIB.r), Math.cos(a1) * (RIB.ry + RIB.r)],
        [Math.sin(a0) * (RIB.rx - RIB.r), Math.cos(a0) * (RIB.ry - RIB.r)],
        [Math.sin(a1) * (RIB.rx + RIB.r), Math.cos(a1) * (RIB.ry + RIB.r)],
        [Math.sin(a1) * (RIB.rx - RIB.r), Math.cos(a1) * (RIB.ry - RIB.r)]
      ];
      for (const [x, y] of quad) {
        ribPos[v * 3] = x; ribPos[v * 3 + 1] = y; ribPos[v * 3 + 2] = 0;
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
  function update(t, dt = 0.016, hovered = null, raycaster = null) {
    if (clock.visible) clock.quaternion.copy(camera.quaternion);

    /* The console is read from the room's own ray — the same one that
       found whatever is hovered, whether that came from a cursor, a
       finger or a controller — so the panel needs no input code of its
       own. It repaints only when the control under the ray changes. */
    if (raycaster) rayRef = raycaster;
    if (hovered === pick) {
      const r = panelAim(raycaster);
      const id = r ? r.id : null;
      if (id !== hotId) { hotId = id; paintPanel(); }
    } else if (hotId !== null) { hotId = null; paintPanel(); }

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
      kickRing.quaternion.copy(camera.quaternion);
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

    if (transport.playhead < 0 && head.visible) head.visible = false;

    /* the weave's playhead crosses the track once a loop, so it moves
       every frame; the ribbon in the world follows the same number */
    const tot = transport.totalBars();
    if (prog.playing && tot) {
      const u = transport.progPos() / tot;
      wHead.visible = true;
      wHead.position.x = (TRACK.x + u * TRACK.w) / PW * PANEL.w - PANEL.w / 2;
      wHead.position.y = PANEL.h / 2 - (TRACK.y + TRACK.h / 2) / PH * PANEL.h;
      ribbonStep(u, prog.idx);
    } else {
      if (wHead.visible) wHead.visible = false;
      ribbonStep(-1, -1);
    }
    ribbonWatch();
    if (ribbonDirty) { buildRibbon(); ribbonDirty = false; }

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

  function playStep(step) {
    stopSeq();
    if (!step) return;
    const n = byDeg.get(step.deg);
    if (!n) return;
    const c = step.bead == null ? n.chord : Harmony.blend(n.chord, step.bead);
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
    const v = Harmony.voice(n.chord, oct, inv);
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
    const want = Harmony.voice(c, oct, inv).notes;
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
    if (ringing && weaveRelease(ringing.n.deg, bend)) paintPanel();
    silence();
    clock.visible = false;
    bend = null;
  }

  neurons.forEach(n => { n.mesh.userData.onSelect = () => { hold(n); }; });

  return {
    group, neurons, links, stars, starsNear, dust, pulseDots, sparkDots, update, retune,
    arm, hold, aim, letGo, allOff, silence, setBend, clock, pulse, burst,
    R0, S, CORE_R, RING,
    transport, panel, console: pick, paintPanel, grabConsole, releaseConsole,
    panelSize: PANEL,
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
    /* where a control sits on the panel, as a fraction of its face: what a
       test needs to aim a real pointer at a real button */
    panelPx: (id, fu = 0.5, fv = 0.5) => {
      const r = HOT.find(x => x.id === id);
      return r ? { u: (r.x + r.w * fu) / PW, v: (r.y + r.h * fv) / PH } : null;
    },
    get hot() { return hotId; },
    get ringingVoices() { return ringing ? ringing.voices.size : 0; },
    hotIds: () => HOT.map(r => r.id),
    press: (id, u = 0.5, v = 0.5) => { const r = HOT.find(x => x.id === id); if (!r) return false; r.act(u, v); paintPanel(); return true; },
    get pulses() { return pulses.length; },
    get bend() { return bend; },
    neuronOf: o => neurons.find(n => n.mesh === o) || null,
    engine: { Harmony, Synth },          /* so a test can check the real thing */
    get ringing() { return ringing ? { deg: ringing.n.deg, notes: ringing.notes.slice(), bend } : null; },
    get key() { return key; },
    get mode() { return mode; },
    meshes: neurons.map(n => n.mesh)
  };
}
