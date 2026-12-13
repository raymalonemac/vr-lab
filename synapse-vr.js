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
   own numbers (a 15px core, a 70px halo, a 40px clock) unchanged. */
const S = 324;

/* The app lays the seven out on an ellipse, not a circle: a landscape
   stage, wide and shallow, with a small wobble in z. Its own numbers are
   (W * .3) / S across and (H * .28) / S high. */
export const RING = {
  rx: (1440 * 0.30) / S,   /* 1.33 m: half the width of the constellation */
  ry: (900 * 0.28) / S,    /* 0.78 m: half its height */
  wob: 0.30,               /* the app's z wobble, .3 of a world unit */
  y: 1.70,                 /* its middle, a little above eye height */
  z: -3.00,                /* how far out it floats */
  pick: 0.20               /* the invisible ball you press — the visible
                              core is 2cm, far too small to point at */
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

export function mount({ THREE, scene, camera, key = 7, mode = 'major' }) {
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
  const far = shell(FAR_N, 22, 46, 0.10, 0.70);
  const near = shell(NEAR_N, 16, 30, 0.20, 0.55);
  const stars = new THREE.Points(far.geo, new THREE.PointsMaterial(additive({
    size: 0.115, sizeAttenuation: true, vertexColors: true, map: dot, opacity: 0.95
  })));
  const starsNear = new THREE.Points(near.geo, new THREE.PointsMaterial(additive({
    size: 0.2, sizeAttenuation: true, vertexColors: true, map: dot, opacity: 0.95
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
    size: 0.05, sizeAttenuation: true, vertexColors: true, map: dot, opacity: 0.9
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
      size: 4.5 / S, sizeAttenuation: true, map: dot, color: 0xffffff, opacity: 0.9
    })));
    nest.add(eGlow); nest.add(eCore);

    /* The halo rings and the beads are drawn flat on the glass in the app,
       so here they live on a little billboard that turns to face you. */
    const bb = new THREE.Group();
    nest.add(bb);
    const haloRing = new THREE.LineLoop(ringGeo, new THREE.LineBasicMaterial(additive({ opacity: 0.2 })));
    bb.add(haloRing);
    const beads = new THREE.Points(beadGeo, new THREE.PointsMaterial(additive({
      size: 3.4 / S, sizeAttenuation: true, map: dot, opacity: 0.2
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
      lit: 0, on: false, act: 0, fire: 0, emit: 0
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

  /* ---- the frame -----------------------------------------------------
     The app's own activity model, which is what makes a neuron look like
     it is thinking: a slow breath whose rate depends on the chord's
     character — bright ones breathe evenly, minor ones dimmer, diminished
     ones flicker — plus whatever it was last hit by, plus a strong glow
     while it is held. Everything else above reads that one number. */
  const _cw = new THREE.Vector3();
  function update(t, dt = 0.016, hovered = null) {
    if (clock.visible) clock.quaternion.copy(camera.quaternion);

    /* The sky is 52 metres out, inside the room's 60-metre far plane, and
       it rides with you: a fixed shell would slide past as you walk and
       read as a painted wall rather than as distance. */
    camera.getWorldPosition(_cw);
    sky.position.copy(_cw).sub(group.position);

    const ease = 1 - Math.pow(0.0008, dt);
    neurons.forEach(n => {
      const want = (n.on ? 1 : 0) + (hovered === n.mesh ? 0.45 : 0);
      n.lit += (Math.min(want, 1) - n.lit) * ease;
      n.fire *= Math.exp(-dt * 2.1);
      const flick = n.quality === 'dim' ? 0.08 * Math.sin(t * 23 + n.slot) * Math.sin(t * 7.1) : 0;
      const base = (n.quality === 'min' ? 0.07 : 0.12) + 0.05 * Math.sin(t * 1.3 + n.slot) + flick;
      const held = n.lit * (0.55 + 0.18 * Math.sin(t * 7 + n.slot));
      const act = n.act = Math.min(1.5, base + n.fire + held);
      const a1 = Math.min(1, act);

      if (n.on && (n.emit -= dt) < 0) {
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
    stepDust(t, dt);
    paintLinks();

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
    group, neurons, links, stars, starsNear, dust, pulseDots, update, retune,
    arm, hold, aim, letGo, silence, setBend, clock, pulse,
    R0, S, CORE_R, RING,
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
