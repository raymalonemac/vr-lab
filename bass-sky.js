/* BASSLINER303 — the acid sky.

   Three skies, and Generate moves to the next one: new dice, new weather.

   Worked out per pixel on a back-side sphere, which is SYNAPSE's method
   exactly. There is no texture anywhere in here, so there is no
   resolution either: it is as sharp as whatever the headset asks for and
   it weighs nothing. A sky big enough to look sharp at arm's length from
   your eye would otherwise be tens of megabytes and still soften when
   you turned your head.

   The acid skin is a screenprint, not an airbrush. Flat fields, hard
   edges, and lime that only reads as lime with ink beside it — blend it
   into white and it turns to pale yellow mush. So every field here is
   posterised rather than graded, and the floor is ink: it gives the
   lime something to burn against, and it keeps the whole sphere from
   being a white blast an arm's length from your eye. */

export const SKIES = ['print', 'smiley', 'squelch'];

/* The face's own wheel, the same four inks the roll turns through. */
export const MARKS = [0xc6f400, 0xff2f7d, 0x00a7c7, 0x7a4dff];

const VERT = `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }`;

const FRAG = `
precision highp float;
varying vec3 vDir;
uniform float uT;         /* seconds */
uniform float uA;         /* the sky we are moving to   (index) */
uniform float uB;         /* the sky we are moving from (index) */
uniform float uMix;       /* 1 = settled on uA */
uniform float uCut;       /* the filter, 0..1 — the squelch sky breathes on it */
uniform float uFlash;     /* 0..1, a kick */
uniform float uRoad;      /* metres the floor has run, so it keeps pace with the road */
uniform float uEye;       /* eye height above the floor */
uniform vec3  uMark;      /* the smiley's colour — two taps on it turns the wheel */
uniform float uHue;       /* where the neon wheel is: drifts, and steps on every kick */
uniform float uBeat;      /* kicks so far — the dance floor reshuffles on each */
uniform float uBass;      /* how loud the 303 is, smoothed, 0..1 */
uniform float uBright;    /* how open its filter sounds, 0..1 */
uniform float uSynT;      /* time that only runs while the synth sounds, faster when it is loud */

const vec3 PAPER = vec3(0.969, 0.980, 0.945);
const vec3 PALE  = vec3(0.925, 0.984, 0.745);
const vec3 LIME  = vec3(0.776, 0.957, 0.000);
const vec3 INK   = vec3(0.063, 0.067, 0.075);

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453123); }
float vnoise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  vec2 u = f*f*(3.0-2.0*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), u.x),
             mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), u.x), u.y);
}
float fbm(vec2 p){
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++){ v += a*vnoise(p); p *= 2.02; a *= 0.5; }
  return v;
}
vec2 dirUV(vec3 d){
  return vec2(atan(d.z, d.x)/6.2831853 + 0.5, asin(clamp(d.y,-1.0,1.0))/3.1415927 + 0.5);
}
/* Straight ahead is -z, and dirUV puts that at x = 0.25, not 0.5 — so a
   shape centred on 0.5 sits ninety degrees off to your right. Anything
   meant to face you is projected onto the forward plane instead: flat,
   undistorted, centred where you are actually looking. z <= 0 is behind. */
vec3 ahead(vec3 d, float lift){
  float z = -d.z;
  if (z <= 0.05) return vec3(0.0, 0.0, -1.0);
  return vec3(d.x / z, (d.y - lift) / z, 1.0);
}
/* a hard edge that still antialiases: one pixel of softness, no more */
float edge(float v, float at){
  float w = fwidth(v) * 0.9 + 1e-5;
  return smoothstep(at - w, at + w, v);
}

/* ---- the rave ------------------------------------------------------
   It used to be a screenprint: two inks, flat and polite. This is a
   rave, so the inks are gone and the whole sphere runs through a neon
   wheel that drifts on its own and jumps a notch on every kick. Edges
   are still hard — rainbow BANDS rather than a smooth gradient — because
   a hard edge stays sharp in a headset and a soft one turns to soup.

   Flashing is kept under three a second (one per kick at any sane
   tempo) and never takes the whole field to white: a full-field strobe
   in a headset is a seizure risk and a guaranteed headache. */

/* a neon wheel: hue in, saturated colour out */
vec3 neon(float h){
  vec3 c = 0.5 + 0.5 * cos(6.2831853 * (h + vec3(0.0, 0.33, 0.67)));
  return clamp(pow(c, vec3(1.5)) * 1.35, 0.0, 1.0);
}
/* posterise into n hard bands that still antialias at the step */
float bands(float v, float n){
  float x = v * n, f = fract(x), w = fwidth(x) * 0.9 + 1e-5;
  return (floor(x) + smoothstep(1.0 - w, 1.0, f)) / n;
}
/* a thin ink line wherever v crosses a band edge */
float seams(float v, float n, float width){
  float x = v * n;
  return 1.0 - edge(abs(fract(x + 0.5) - 0.5), width);
}
/* polar about straight ahead: angle around, and how far off-axis (0..pi) */
vec2 aroundAhead(vec3 d){ return vec2(atan(d.y, d.x), acos(clamp(-d.z, -1.0, 1.0))); }

/* ---- the face -------------------------------------------------------
   One acid smiley, in coordinates where the face is 0.40 across: the
   yellow disc (alpha in x) and its ink — rim, eyes, grin (alpha in y). */
vec2 smiley(vec2 s){
  float rad  = length(s);
  float face = 1.0 - edge(rad, 0.40);
  float ring = 1.0 - edge(abs(rad - 0.40), 0.024);
  float eyeL = 1.0 - edge(length((s - vec2(-0.135, 0.115)) * vec2(1.0, 0.60)), 0.045);
  float eyeR = 1.0 - edge(length((s - vec2( 0.135, 0.115)) * vec2(1.0, 0.60)), 0.045);
  float marc = abs(length(s - vec2(0.0, 0.075)) - 0.238);
  float grin = (1.0 - edge(marc, 0.034)) * (1.0 - edge(s.y, 0.020));
  return vec2(face, clamp(ring + eyeL + eyeR + grin, 0.0, 1.0));
}

/* Small faces all over the sky, in every sky: four bands of them from the
   horizon up, drifting round you, alternate bands the other way. Each
   wobbles, takes its own colour off the neon wheel and swells a little on
   the kick. About one cell in four is left empty so it never reads as
   wallpaper. */
vec3 smileys(vec3 col, vec3 d){
  float lat = asin(clamp(d.y, -1.0, 1.0));
  const float BH = 0.36;
  float bi = floor((lat - 0.05) / BH);
  if (bi < 0.0 || bi > 3.0) return col;
  float latC = (bi + 0.5) * BH + 0.05;
  float k = max(3.0, floor(6.2831853 * cos(latC) / BH));
  float cw = 6.2831853 / k;
  float dirn = mod(bi, 2.0) * 2.0 - 1.0;
  float lo = mod(atan(d.z, d.x) + uT * 0.04 * dirn + bi * 0.7, 6.2831853);
  float ci = floor(lo / cw);
  float h = hash(vec2(ci, bi * 7.0 + 1.0));
  if (h < 0.25) return col;
  vec2 p = vec2((lo - (ci + 0.5) * cw) * cos(lat), lat - latC);
  p -= (vec2(hash(vec2(bi, ci + 3.0)), hash(vec2(ci + 7.0, bi))) - 0.5) * vec2(cw * cos(latC), BH) * 0.18;
  float R = 0.09 * (0.85 + 0.3 * h) * (1.0 + 0.18 * uFlash + 0.1 * uBass);
  float wob = sin(uT * 1.2 + h * 40.0) * 0.35;
  p = mat2(cos(wob), -sin(wob), sin(wob), cos(wob)) * p;
  vec2 m = smiley(p / R * 0.40);
  col = mix(col, neon(h * 3.0 + uHue), m.x);
  return mix(col, INK, m.y);
}

/* ---- the three skies ------------------------------------------------ */

/* PRINT, now LIQUID — the oil-wheel light show turned up to full: a
   triple domain warp, much faster, through the neon wheel in seven hard
   bands, with ink seams riding the edges. */
vec3 skyPrint(vec3 d, vec2 uv){
  vec2 p = vec2(uv.x * 6.0, (uv.y - 0.5) * 5.0);
  float tt = uT * 0.11 + uSynT;                   /* the synth pushes the churn along */
  float warp = 4.0 + 2.5 * uBass;                 /* and folds it harder as it gets loud */
  vec2 q = vec2(fbm(p + vec2(0.0, tt)), fbm(p + vec2(5.2, 1.3) - tt));
  vec2 r = vec2(fbm(p + warp*q + vec2(1.7, 9.2) + tt*1.3),
                fbm(p + warp*q + vec2(8.3, 2.8) - tt*0.9));
  float f = fbm(p + 4.0*r + uFlash * 0.5);
  float v = f * 1.7 + length(r) * 0.9 + uHue + uBright * 0.8;
  vec3 col = neon(bands(v, 7.0));
  col = mix(col, INK, seams(v, 7.0, 0.07) * 0.9);
  /* the deepest folds go dark, so it has depth and not just colour */
  col *= 0.55 + 0.6 * smoothstep(0.25, 0.65, f) + 0.35 * uBass;
  return col;
}

/* SMILEY — a spinning ten-way kaleidoscope behind the app's own face,
   which now wobbles, wears a rainbow aura and swells on the kick. */
vec3 skySmiley(vec3 d, vec2 uv, float mark){
  vec2 pr = aroundAhead(d);
  float n = 10.0, seg = 6.2831853 / n;
  float a = mod(pr.x + uT * 0.18 + uSynT * 0.6, seg);
  a = abs(a - seg * 0.5);
  vec2 k = vec2(cos(a), sin(a)) * pr.y;
  float f = fbm(k * 3.0 + vec2(uT * 0.25, -uT * 0.1));
  float rings = pr.y * (9.0 + 8.0 * uBright) - uT * 1.6 - uSynT * 3.0 + f * 4.0;
  float v = f + pr.y * 0.35 - uT * 0.05 + uHue;
  vec3 col = neon(bands(v, 6.0));
  col = mix(col, INK, seams(rings * 0.25, 1.0, 0.09) * 0.85);
  col = mix(col, INK, seams(v, 6.0, 0.06) * 0.6);

  vec3 A = ahead(d, 0.78);
  if (A.z > 0.5 && mark > 0.5) {
    float sc = 3.0 / (1.0 + uFlash * 0.16 + uBass * 0.12);   /* a quarter of the size it was */
    vec2 s = A.xy * sc;
    float wob = sin(uT * 0.9) * 0.18;
    s = mat2(cos(wob), -sin(wob), sin(wob), cos(wob)) * s;
    float rad = length(s);
    /* the aura: rays turning one way, a ring breathing the other */
    float ang = atan(s.y, s.x);
    float rays = step(0.0, sin(ang * 18.0 - uT * 2.5)) * (1.0 - edge(rad, 0.62)) * edge(rad, 0.40);
    col = mix(col, neon(ang / 6.2831853 + uT * 0.4 + uHue), rays * 0.85);
    float halo = 1.0 - edge(abs(rad - 0.44 - 0.02 * sin(uT * 5.0)), 0.022);
    col = mix(col, neon(ang / 6.2831853 - uT * 0.6), halo);
    vec2 sm = smiley(s);
    col = mix(col, uMark, sm.x);
    col = mix(col, INK,   sm.y);
  }
  return col;
}

/* SQUELCH — a tunnel of light pulling you toward the point the road runs
   to: thin neon streaks twisting down its length and rings of light
   rushing past, no checkerboard. The filter sets how hard it twists and
   the synth drives you down it, so the sky is still part of the
   instrument. */
vec3 skySquelch(vec3 d, vec2 uv){
  vec2 pr = aroundAhead(d);
  float z = 0.55 / (pr.y + 0.04);                 /* depth down the tunnel */
  float v = z + uT * 0.8 + uSynT * 6.0;
  float a = pr.x / 6.2831853;
  float tw = a * 14.0 + z * (0.25 + 0.6 * uCut) + uT * 0.12;
  /* thin lines, faded to their own average where a pixel cannot hold them */
  float ls = abs(fract(tw) - 0.5) * 2.0;
  float streak = smoothstep(1.0 - (0.12 + fwidth(tw) * 2.0), 1.0, ls);
  float rs = abs(fract(v * 0.5) - 0.5) * 2.0;
  float ring = smoothstep(0.82 - fwidth(v) * 2.0, 1.0, rs);
  float far = smoothstep(0.35, 1.2, fwidth(v));
  streak = mix(streak, 0.18, smoothstep(0.3, 1.0, fwidth(tw)));
  ring = mix(ring, 0.15, far);
  vec3 col = INK * 0.5 + neon(v * 0.05 + a + uHue) * 0.10;
  col += neon(tw * 0.07 + uHue) * streak * (0.75 + 0.6 * uBass);
  col += neon(v * 0.04 + uHue + 0.5) * ring * (0.55 + 0.5 * uFlash);
  col = mix(col, neon(uHue + 0.5) * 0.8, far * 0.6);
  col += vec3(1.0, 0.95, 1.0) * exp(-pr.y * (7.0 - 3.0 * uBright)) * (0.45 + 0.5 * uFlash + 0.4 * uBass);
  return col;
}

vec3 skyOf(float which, vec3 d, vec2 uv, float mark){
  if (which < 0.5) return skyPrint(d, uv);
  if (which < 1.5) return skySmiley(d, uv, mark);
  return skySquelch(d, uv);
}

/* ---- the floor: liquid light --------------------------------------
   A real plane with true perspective, scrolling with the road. No tiles
   and no grid any more: a black glass floor with the sky lying in it,
   and threads of neon light running over it like light through water,
   folding harder as the 303 gets loud. Far off, where a thread would be
   thinner than a pixel and sparkle, it settles into its own glow. */
vec3 floorAt(vec3 d, vec2 uv, vec3 ref){
  float t = uEye / -d.y;
  vec2 here = vec2(d.x, d.z) * t;
  vec2 w = here; w.y += uRoad;
  float fade = 1.0 / (1.0 + t * t * 0.0022);
  float dist = length(here);

#ifdef LOW
  /* a Quest 2: a plain dark floor, nothing lit, nothing reflected */
  return mix(INK, INK * 1.6, fade * 0.5);
#endif
  vec2 qv = w * 0.32;
  float n1 = fbm(qv * 0.8 + vec2(uT * 0.07, -uT * 0.05));
  float f1 = sin((qv.x + n1 * (3.0 + 2.0 * uBass)) * 2.7 + uT * 0.8);
  float f2 = sin((qv.y * 1.2 - n1 * 2.6) * 2.4 - uT * 0.6 + uSynT * 4.0);
  float c = abs(f1 + f2 * 0.9);
  float cw = fwidth(c);
  float thread = 1.0 - smoothstep(0.0, 0.10 + cw * 1.5 + 0.06 * uBass, c);
  thread = mix(thread, 0.10, smoothstep(0.25, 1.0, cw));
  vec3 col = INK * 0.55;
  col += neon(n1 * 1.4 + dist * 0.02 + uHue) * thread * (0.40 + 0.55 * uBass + 0.45 * uFlash) * fade;

  /* the sky, as light on black glass */
  float wet = clamp(1.0 + d.y * 1.9, 0.0, 1.0);
  col += ref * wet * 0.42;

  /* one soft ring rolling out from your feet on each beat */
  float rp = fract(dist * 0.18 - uT * 0.55);
  float ripple = (1.0 - edge(abs(rp - 0.5), 0.02 + 0.04 * uBass)) * fade;
  col = mix(col, neon(dist * 0.04 - uT * 0.2 + uHue + 0.5), ripple * 0.45);
  return col;
}

void main(){
  vec3 d = normalize(vDir);
  vec2 uv = dirUV(d);
  vec3 col;

  if (d.y < -0.0015) {
#ifdef LOW
    col = floorAt(d, uv, vec3(0.0));
#else
    vec3 m = vec3(d.x, -d.y, d.z);
    vec2 muv = dirUV(m);
    vec3 ref = skyOf(uA, m, muv, 0.0);
    if (uMix < 0.999) ref = mix(skyOf(uB, m, muv, 0.0), ref, uMix);
    col = floorAt(d, uv, ref);
#endif
  } else {
    col = skyOf(uA, d, uv, 1.0);
    if (uMix < 0.999) col = mix(skyOf(uB, d, uv, 1.0), col, uMix);
    col = smileys(col, d);
  }

  /* the horizon, a rainbow running round you */
  float line = 1.0 - edge(abs(uv.y - 0.5), 0.0045 + 0.006 * uBass);
  col = mix(col, neon(uv.x * 3.0 + uT * 0.3), line);

  /* the kick: a coloured lift, not a white strobe */
#ifndef LOW
  col += neon(uHue + 0.5) * uFlash * 0.12;
#endif
  col += (hash(gl_FragCoord.xy) - 0.5) * 0.008;

  gl_FragColor = vec4(pow(max(col, 0.0), vec3(2.2)), 1.0);
  #include <colorspace_fragment>
}`;

export function makeSky({ THREE, radius = 52, eye = 1.6, fade = 0.45, low = false }) {
  const uniforms = {
    uT:     { value: 0 },
    uA:     { value: 0 },
    uB:     { value: 0 },
    uMix:   { value: 1 },
    uCut:   { value: 0.5 },
    uFlash: { value: 0 },
    uRoad:  { value: 0 },
    uEye:   { value: eye },
    uMark:  { value: new THREE.Color(MARKS[0]) },
    uHue:   { value: 0 },
    uBeat:  { value: 0 },
    uBass:  { value: 0 },
    uBright:{ value: 0 },
    uSynT:  { value: 0 }
  };

  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 48, 32),
    new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms, vertexShader: VERT, fragmentShader: (low ? '#define LOW\n' : '') + FRAG
    })
  );
  mesh.renderOrder = -1;
  mesh.frustumCulled = false;

  let mode = 0, t = 0, mark = 0, lastFlash = 0, hue = 0, beat = 0;

  return {
    mesh,
    /* Two taps on the face turns it. One tap is how you hit it by
       accident with a controller you were waving; two is a decision. */
    get mark() { return mark; },
    setMark(i) {
      mark = ((i % MARKS.length) + MARKS.length) % MARKS.length;
      uniforms.uMark.value.setHex(MARKS[mark]);
      return mark;
    },
    nextMark() { return this.setMark(mark + 1); },
    get mode() { return mode; },
    get name() { return SKIES[mode]; },

    /* Generate moves the weather on. Crossfaded rather than cut: a hard
       switch of the whole field is fine on a page and horrible an inch
       from your eye. Half a second still reads as instant. */
    next() { return this.set((mode + 1) % SKIES.length); },
    set(i) {
      i = ((i % SKIES.length) + SKIES.length) % SKIES.length;
      if (i === mode) return mode;
      uniforms.uB.value = mode;
      uniforms.uA.value = mode = i;
      uniforms.uMix.value = 0;
      return mode;
    },

    /* cut: for a test, or for arriving in the room already settled */
    jump(i) {
      mode = ((i % SKIES.length) + SKIES.length) % SKIES.length;
      uniforms.uA.value = uniforms.uB.value = mode;
      uniforms.uMix.value = 1;
      return mode;
    },

    /* cut is the filter 0..1, flash is a kick 0..1, road is how far the
       floor has run in metres */
    update(dt, { cut, flash, road, bass, bright } = {}) {
      /* the synth: a quick rise, a slower fall, so it pumps with the line */
      if (bass !== undefined) {
        const u = uniforms.uBass;
        u.value = bass > u.value ? u.value + (bass - u.value) * Math.min(1, dt * 25) : Math.max(bass, u.value - dt * 1.8);
        uniforms.uSynT.value = (uniforms.uSynT.value + dt * u.value * 0.35) % 1000;
      }
      if (bright !== undefined) uniforms.uBright.value += (bright - uniforms.uBright.value) * Math.min(1, dt * 8);
      t += dt;
      uniforms.uT.value = t;
      if (uniforms.uMix.value < 1) {
        uniforms.uMix.value = Math.min(1, uniforms.uMix.value + dt / fade);
      }
      if (cut   !== undefined) uniforms.uCut.value   = cut;
      if (flash !== undefined) {
        uniforms.uFlash.value = flash;
        /* a kick is the flash jumping up: count it and step the wheel */
        if (flash > 0.6 && lastFlash <= 0.6) { beat++; hue += 0.07; }
        lastFlash = flash;
      }
      hue += dt * 0.035;
      uniforms.uHue.value = hue % 1000;
      uniforms.uBeat.value = beat % 4096;
      if (road  !== undefined) uniforms.uRoad.value  = road;
    },

    get fading() { return uniforms.uMix.value < 1; },
    uniforms
  };
}
