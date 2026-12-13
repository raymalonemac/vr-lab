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

/* ---- the three skies ------------------------------------------------ */

/* PRINT — domain-warped churn posterised into flat inks. An oil-wheel
   light show run through a screenprinting screen. */
vec3 skyPrint(vec3 d, vec2 uv){
  vec2 p = vec2(uv.x * 5.0, (uv.y - 0.5) * 4.2);
  vec2 q = vec2(fbm(p + vec2(0.0, uT*0.026)), fbm(p + vec2(5.2,1.3) - uT*0.019));
  vec2 r = vec2(fbm(p + 3.0*q + vec2(1.7,9.2) + uT*0.014),
                fbm(p + 3.0*q + vec2(8.3,2.8) - uT*0.011));
  float f = fbm(p + 3.4*r);
  vec3 col = PAPER;
  col = mix(col, PALE, edge(f, 0.47));
  col = mix(col, LIME, edge(f, 0.66));
  col = mix(col, INK,  edge(f, 0.82));
  return col;
}

/* SMILEY — the app's own mark at the size of weather, hung ahead of you.
   It swells on the kick, because the smiley is the app's own switch. */
vec3 skySmiley(vec3 d, vec2 uv, float mark){
  vec2 p = vec2(uv.x * 5.0, (uv.y - 0.5) * 4.2);
  float f = fbm(p + vec2(fbm(p + uT*0.02), fbm(p + 4.0)) * 2.4);
  vec3 col = PAPER;
  col = mix(col, PALE, edge(f, 0.52));

  /* It hangs high and it is big: fifty-six degrees across, its foot five
     degrees above the horizon. Four times across what it was. The one thing in
     the sky that the floor does not take a copy of — a reflected face
     reads as a second face, and there is only one of it. */
  vec3 A = ahead(d, 0.78);
  if (A.z > 0.5 && mark > 0.5) {
    float sc = 0.75 / (1.0 + uFlash * 0.10);
    vec2 s = A.xy * sc;
    float rad = length(s);
    float face  = 1.0 - edge(rad, 0.40);
    float ring  = 1.0 - edge(abs(rad - 0.40), 0.018);
    float eyeL  = 1.0 - edge(length((s - vec2(-0.135, 0.115)) * vec2(1.0, 0.60)), 0.041);
    float eyeR  = 1.0 - edge(length((s - vec2( 0.135, 0.115)) * vec2(1.0, 0.60)), 0.041);
    float marc  = abs(length(s - vec2(0.0, 0.075)) - 0.238);
    float grin  = (1.0 - edge(marc, 0.030)) * (1.0 - edge(s.y, 0.020));
    col = mix(col, uMark, face);
    col = mix(col, INK,   clamp(ring + eyeL + eyeR + grin, 0.0, 1.0));
  }
  return col;
}

/* SQUELCH — hard rings out of the point the road runs to, opening and
   closing with the filter. The sky as part of the instrument. */
vec3 skySquelch(vec3 d, vec2 uv){
  vec3 col = PAPER;
  vec3 A = ahead(d, 0.0);
  if (A.z > 0.5) {
    float rr = length(A.xy);
    float warp = fbm(A.xy * 2.2 + uT * 0.018);
    float sweep = 0.55 + 0.55 * uCut;
    float g = sin(pow(rr, 0.55) * 26.0 * sweep - uT * 1.1 + warp * 0.9);
    float out_ = 1.0 - edge(rr, 1.9);
    col = mix(col, LIME, edge(g, 0.20) * 0.92 * out_);
    col = mix(col, INK,  edge(g, 0.95) * out_ * 0.75);
  }
  return col;
}

vec3 skyOf(float which, vec3 d, vec2 uv, float mark){
  if (which < 0.5) return skyPrint(d, uv);
  if (which < 1.5) return skySmiley(d, uv, mark);
  return skySquelch(d, uv);
}

/* ---- the floor ------------------------------------------------------
   A real plane, not a gradient: the view ray is intersected with it, so
   its grid has true perspective and runs to the same horizon the road
   does. Scrolling it is what gives the road its speed.

   The sky lies in it. Not a gloss and not a blur — the same per-pixel
   sky, worked out for the mirrored ray, laid into wet ink. It is
   strongest where you look along the floor and gone by your feet, which
   is how a flooded car park behaves and also what keeps the grid
   readable: the part of the floor you stand on stays ink. */
/* The sky's own fields, printed in the floor's inks. A straight mirror
   gives you the sky's PAPER mixed into the floor's INK, which is a grey
   wash — the one thing this room does not do. So the reflection keeps
   the sky's shapes and swaps its palette: paper goes to ink, lime stays
   lime. The floor shows you what the weather is doing, in the floor's
   own two colours, with every edge still hard. */
vec3 wetInk(vec3 c){
  float lum  = dot(c, vec3(0.299, 0.587, 0.114));
  float lime = clamp((c.g - c.b * 1.2) * 1.6, 0.0, 1.0);
  vec3 o = mix(INK, vec3(0.105, 0.125, 0.080), smoothstep(0.55, 0.96, lum));
  return mix(o, LIME, lime);
}

vec3 floorAt(vec3 d, vec2 uv, vec3 ref){
  float t = uEye / -d.y;
  vec2 w = vec2(d.x, d.z) * t;
  w.y += uRoad;
  float fade = 1.0 / (1.0 + t * t * 0.0022);
  vec2 g = abs(fract(w * 0.5) - 0.5) / fwidth(w * 0.5);
  float grid = 1.0 - min(min(g.x, g.y), 1.0);
  float wet = clamp(1.0 + d.y * 1.9, 0.0, 1.0);
  vec3 col = mix(INK, wetInk(ref), wet);
  return mix(col, LIME, grid * 0.55 * fade);
}

void main(){
  vec3 d = normalize(vDir);
  vec2 uv = dirUV(d);
  vec3 col;

  if (d.y < -0.0015) {
    vec3 m = vec3(d.x, -d.y, d.z);
    vec2 muv = dirUV(m);
    vec3 ref = skyOf(uA, m, muv, 0.0);
    if (uMix < 0.999) ref = mix(skyOf(uB, m, muv, 0.0), ref, uMix);
    col = floorAt(d, uv, ref);
  } else {
    col = skyOf(uA, d, uv, 1.0);
    if (uMix < 0.999) col = mix(skyOf(uB, d, uv, 1.0), col, uMix);
  }

  /* the horizon, where the two meet */
  float line = 1.0 - edge(abs(uv.y - 0.5), 0.0040);
  col = mix(col, LIME, line * 0.9);

  col = mix(col, PAPER, uFlash * 0.06);
  col += (hash(gl_FragCoord.xy) - 0.5) * 0.008;

  /* the numbers above are the app's own sRGB, as a canvas would mix
     them. The renderer works in linear light and encodes on the way
     out, so decode once here or everything comes out washed. */
  gl_FragColor = vec4(pow(max(col, 0.0), vec3(2.2)), 1.0);
  #include <colorspace_fragment>
}`;

export function makeSky({ THREE, radius = 52, eye = 1.6, fade = 0.45 }) {
  const uniforms = {
    uT:     { value: 0 },
    uA:     { value: 0 },
    uB:     { value: 0 },
    uMix:   { value: 1 },
    uCut:   { value: 0.5 },
    uFlash: { value: 0 },
    uRoad:  { value: 0 },
    uEye:   { value: eye },
    uMark:  { value: new THREE.Color(MARKS[0]) }
  };

  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 48, 32),
    new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms, vertexShader: VERT, fragmentShader: FRAG
    })
  );
  mesh.renderOrder = -1;
  mesh.frustumCulled = false;

  let mode = 0, t = 0, mark = 0;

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
    update(dt, { cut, flash, road } = {}) {
      t += dt;
      uniforms.uT.value = t;
      if (uniforms.uMix.value < 1) {
        uniforms.uMix.value = Math.min(1, uniforms.uMix.value + dt / fade);
      }
      if (cut   !== undefined) uniforms.uCut.value   = cut;
      if (flash !== undefined) uniforms.uFlash.value = flash;
      if (road  !== undefined) uniforms.uRoad.value  = road;
    },

    get fading() { return uniforms.uMix.value < 1; },
    uniforms
  };
}
