/* ---------------------------------------------------------------------------
   THE WORLDS OF THE FILM « Ce qu'on a fait ensuite », fourteen of them, from a
   fire in the year -5000 to another fire in 2226. Each is a file of shapes made
   beforehand (film/sN.bin, film/film.json) with the light of its lamps already
   laid on it; here they are given their stone, their water, their sky and their
   sun. The shaders do their own exposure: the lab's lamps and fog change nothing.

     const film = await makeFilm({ THREE, renderer, lite })
     film.group            in the film's own coordinates: put it where you like
     film.load(n)          a scene made ready (a promise); film.drop(n) lets it go
     film.update(t, eye)   the scene of that second, seen from there
     film.fade             0 dark, 1 all there
   --------------------------------------------------------------------------- */
import { MeshoptDecoder } from './essai/lib/meshopt_decoder.module.js';

export const CUTS = [27, 50, 67, 88, 104.2, 136, 161, 173.6, 194.4, 204, 217, 277, 286.6], END = 300;
export const sceneAt = t => { let k = 0; for (const c of CUTS) if (t >= c) k++; return k; };
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), sm = x => { x = cl(x); return x * x * (3 - 2 * x); }, bump = (t, a, b, c, d) => sm((t - a) / (b - a)) * (1 - sm((t - c) / (d - c)));

/* sun, its colour, the light from above and below, horizon, zenith, glow round the sun */
const BASE = { sun: [0, .3, -1], sunc: [0, 0, 0], amb: [.03, .04, .07], gnd: [.02, .015, .012], hor: [.03, .05, .1], zen: [.004, .007, .02], glow: [0, 0, 0], glowp: 30, stars: 1, milky: 1, cloud: 0, fog: .004, refl: 0, expo: 1, sat: 1.08, water: [.004, .012, .018], rough: .35, gold: 1, space: 0 };
const LOOK = [
  { sun: [-.4, .5, .3], sunc: [.035, .05, .085], amb: [.012, .018, .034], gnd: [.008, .008, .01], hor: [.014, .026, .055], zen: [.003, .006, .017], milky: 1.2, refl: .8, fog: .0035, expo: 1.1 },
  { sun: [-.62, .16, .42], sunc: [2.2, 1.05, .46], amb: [.1, .12, .22], gnd: [.1, .06, .035], hor: [.48, .29, .18], zen: [.035, .085, .21], glow: [.6, .3, .12], glowp: 16, stars: 0, milky: 0, cloud: .75, refl: 1, fog: .0028 },
  { sun: [-.78, .27, .3], sunc: [2.7, 1.45, .68], amb: [.11, .13, .19], gnd: [.12, .075, .045], hor: [.5, .31, .19], zen: [.035, .085, .21], glow: [.9, .42, .16], glowp: 22, stars: 0, milky: 0, cloud: .45, refl: 1, fog: .001 },
  { sun: [.13, .17, -1], sunc: [2.6, 1.45, .66], amb: [.17, .17, .23], gnd: [.13, .09, .06], hor: [.52, .32, .19], zen: [.06, .11, .23], glow: [1.1, .55, .2], glowp: 40, stars: 0, milky: 0, cloud: .6, fog: .0032, expo: .95 },
  { sun: [.62, .42, -.4], sunc: [.34, .44, .66], amb: [.03, .045, .085], gnd: [.012, .016, .022], hor: [.05, .085, .15], zen: [.007, .014, .045], glow: [.22, .3, .42], glowp: 300, milky: .7, cloud: .35, fog: .004, expo: 1.15 },
  { sun: [-.62, .13, -.55], sunc: [1.7, .8, .42], amb: [.06, .066, .125], gnd: [.045, .035, .045], hor: [.34, .165, .115], zen: [.016, .03, .095], glow: [.7, .32, .14], glowp: 20, stars: .1, milky: .2, cloud: .6, refl: 1, fog: .0014, rough: .2, water: [.008, .01, .02] },
  { sun: [.2, .15, -1], sunc: [1.35, .8, .45], amb: [.055, .075, .1], gnd: [.02, .035, .045], hor: [.19, .175, .17], zen: [.022, .036, .062], glow: [.62, .33, .15], glowp: 34, stars: 0, milky: 0, cloud: .95, fog: .0021 },
  { sun: [.4, .5, .75], amb: [.07, .055, .055], gnd: [.13, .045, .015], hor: [.16, .055, .022], zen: [.03, .014, .012], stars: 0, milky: 0, fog: .0042, expo: 1.05 },
  { sun: [-.5, .6, .4], sunc: [.03, .045, .09], amb: [.026, .034, .066], gnd: [.05, .035, .022], hor: [.055, .055, .085], zen: [.006, .011, .032], stars: .2, milky: 0, cloud: .45, fog: .003, expo: 1.1 },
  { sun: [-.3, .35, -.8], sunc: [.42, .34, .27], amb: [.13, .118, .108], gnd: [.06, .05, .045], hor: [.23, .185, .15], zen: [.07, .062, .056], glow: [.1, .06, .03], glowp: 8, stars: 0, milky: 0, cloud: 1, fog: .0024, sat: .72 },
  { sun: [.3, .6, .7], sunc: [1, .95, .95], amb: [.1, .1, .17], gnd: [.05, .04, .09], hor: [.016, .014, .05], zen: [.006, .007, .026], stars: 0, milky: 0, fog: .0062, expo: 1.05 },
  { sun: [.8, .24, -.5], sunc: [1.5, 1.43, 1.35], amb: [.01, .013, .022], gnd: [.05, .05, .05], hor: [0, 0, 0], zen: [0, 0, 0], glow: [1.3, 1.15, .95], stars: .8, milky: .8, fog: 0, space: 1 },
  { sun: [-.6, .24, .5], sunc: [2, 1.15, .66], amb: [.085, .12, .17], gnd: [.05, .05, .045], hor: [.34, .27, .22], zen: [.025, .065, .15], glow: [.5, .3, .16], glowp: 12, stars: 0, milky: 0, cloud: .55, fog: .0026, gold: 0 },
  { sun: [-.4, .5, .3], sunc: [.035, .05, .085], amb: [.012, .019, .034], gnd: [.008, .008, .01], hor: [.012, .034, .05], zen: [.003, .006, .017], milky: 1.2, refl: .8, fog: .003, expo: 1.1 }].map(l => ({ ...BASE, ...l }));
const NOSHADE = [6, 7, 10, 11], HEARTH = [0, 13], MIRROR = [5], GLOBE = [20, 72, -420];

const COMMON = /* glsl */`
precision highp float; precision highp int; precision highp sampler3D;
uniform vec3 sun, sunc, amb, gnd, hor, zen, glow, waterC; uniform float glowp, fog, expo, sat, flash, fade, t, space, war, fires, flick, gold, teal, warm, you, gspin, refl, rough, cloud, milky;
uniform sampler3D nz;
#ifdef LITE
#define OCT(a, b) b
#else
#define OCT(a, b) a
#endif
vec4 n4(vec3 p) { return (texture(nz, p / 64.) - .5) * 2.; }
float n1(vec3 p) { return (texture(nz, p / 64.).r - .5) * 2.; }
float fbm(vec3 p, int o) { float s = 0., a = .5; for (int i = 0; i < o; i++) { s += a * n1(p); p = p * 2.03 + vec3(17.3, 5.1, 9.7); a *= .5; } return s; }
float sst(float a, float b, float x) { x = clamp((x - a) / (b - a), 0., 1.); return x * x * (3. - 2. * x); }
float h2(float a, float b) { uvec2 q = uvec2(ivec2(int(floor(a)), int(floor(b)))) * uvec2(73856093u, 19349663u); uint i = q.x ^ q.y; i ^= i >> 16; i *= 0x7feb352du; i ^= i >> 15; i *= 0x846ca68bu; i ^= i >> 16; return float(i >> 8) / 16777216.; }
vec3 sky0(vec3 d) { float s = max(0., dot(d, sun)); if (space > .5) return glow * (pow(s, 200.) * .25 + pow(s, 24.) * .035);
  float h = exp(-max(0., d.y) * 5.), gl = pow(s, glowp) + .16 * pow(s, max(2., glowp * .16)); return mix(zen, hor, h) + glow * (gl * (.5 + .5 * h)); }
vec3 fogged(vec3 o, vec3 d, float dist) { if (fog <= 0.) return o; float T = exp(-dist * fog), s = max(0., dot(d, sun)); vec3 f = mix(hor, zen, .12) * .9 + glow * (.1 * pow(s, 6.) + .12 * pow(s, max(8., glowp * .4))); return o * T + f * (1. - T); }
/* the film's own curve; what leaves here is linear, and the renderer writes it as the screen wants it */
vec3 film(vec3 v) { v = max(v, 0.) * expo * 1.06; float l = dot(v, vec3(.3, .59, .11)); v = max(vec3(0.), l + (v - l) * sat); v = v * (v + .035) / (v + .075); v = clamp(v * (2.51 * v + .03) / (v * (2.43 * v + .59) + .14), 0., 1.);
  v = mix(v, vec3(1., .955, .88), flash); return v * fade * fade; }
`;
const OUT = /* glsl */`
#include <colorspace_fragment>
gl_FragColor.rgb += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 255.;
`;
const WAVE = /* glsl */`
float wv(vec2 d, float a, float w, vec2 p, inout vec2 g) { float q = dot(d, p) + w * t, s = sin(q), c = cos(q); g += a * (c + .5 * cos(2. * q + .6)) * d; return a * (s + .25 * sin(2. * q + .6)); }
float wave(vec2 p, out vec3 n) { vec2 g = vec2(0.); float h = wv(vec2(.06, .02), 2., .9, p, g) + wv(vec2(.03, .085), 1.3, 1.15, p, g) + wv(vec2(-.14, .12), .62, 1.6, p, g) + wv(vec2(.27, .21), .3, 2.2, p, g) + wv(vec2(.5, -.4), .15, 3.1, p, g);
#ifndef LITE
  h += wv(vec2(-1.1, .7), .06, 4.3, p, g);
#endif
  n = normalize(vec3(-g.x, 1., -g.y)); return h; }
`;
const EYE = 'vec3 eyeHere() { return transpose(mat3(modelMatrix)) * (cameraPosition - modelMatrix[3].xyz); }\n';
const VERT = COMMON + WAVE + EYE + /* glsl */`
attribute vec4 col, light;
#ifdef PAR
attribute vec4 par; flat varying vec4 vPar;
#endif
uniform vec3 pc; uniform vec4 q; uniform float ps, ls, cs; varying vec3 vO, vP, vN, vC, vE, vL; varying float vA, vF;
void main() { vec3 p = pc + ps * position, n = normal; vO = p;
#if KIND == 1
  p.y += wave(p.xz, n);
#elif KIND == 5
  { float a = q.w * t, c = cos(a), s = sin(a); vec2 l = p.xy - q.xy; p.xy = q.xy + vec2(l.x * c - l.y * s, l.x * s + l.y * c); n = vec3(n.x * c - n.y * s, n.x * s + n.y * c, n.z); }
#elif KIND == 6
  { vec3 nn; vec2 c = vec2(q.x + q.z * t, q.y); float h = wave(c, nn); vec3 u = normalize(vec3(nn.x * .7, 1., nn.z * .7)), f = normalize(cross(u, vec3(0., 0., 1.))), s = cross(f, u); p = vec3(c.x, h * .8, c.y) + f * p.x + u * p.y + s * p.z; n = f * n.x + u * n.y + s * n.z; }
#endif
#ifdef PAR
  vPar = par;
#endif
  vP = p; vN = n; vC = col.rgb * col.rgb * cs; vA = col.a; vL = light.rgb * light.rgb * ls; vF = light.a * light.a * ls; vE = eyeHere();
#ifdef MIRROR
  vE.y = -vE.y; p.y = -p.y;
#endif
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`;
const FRAG = COMMON + /* glsl */`
varying vec3 vO, vP, vN, vC, vE, vL; varying float vA, vF;
#ifdef PAR
flat varying vec4 vPar;
#endif
#ifdef SHADOW
uniform highp sampler2DShadow shm; uniform vec3 sr, su, sc; uniform float sR, sOn;
float shadow(vec3 p, vec3 n) { if (sOn < .5) return 1.; vec3 a = p + n * (sR * .0012 + .02) - sc; vec3 u = vec3(dot(a, sr), dot(a, su), -dot(a, sun) / 2.5) / sR * .5 + .5; if (u.x < .002 || u.y < .002 || u.x > .998 || u.y > .998) return 1.; u.z -= (.05 + sR * .0006) / (sR * 5.);
#ifdef LITE
  return texture(shm, u);
#else
  const float e = .9 / 4096.; return (texture(shm, u + vec3(-e, -e * .4, 0.)) + texture(shm, u + vec3(e * .5, -e, 0.)) + texture(shm, u + vec3(e, e * .5, 0.)) + texture(shm, u + vec3(-e * .4, e, 0.))) * .25;
#endif
}
#endif
#if MAT == 5
uniform sampler2D tLand, tGold, tCloud;
#endif
uniform float pix;
void main() {
#ifdef MIRROR
  if (vP.y < 0.) discard;
#endif
  vec3 p = vO, wp = vP, N = normalize(vN), n = N, V = vE - wp; float dist = length(V); vec3 v = V / dist; vec3 al = vC, em = vec3(0.); float px = dist * pix, ao = vA, spec = 0., gloss = 20., metal = 0., trans = 0., wrap = 0.;
#ifdef LITE
#define BUMP(s, a)
#else
#define BUMP(s, a) { float f_ = clamp(1.4 - px * (s) * 1.6, 0., 1.); if (f_ > .02) { vec3 g_ = n4(p * (s)).gba; n = normalize(n - (g_ - n * dot(n, g_)) * ((a) * f_)); } }
#endif
#if MAT == 5
  /* the Earth: the day side in the sun, the cities at night */
  { float ca = cos(gspin), sa = sin(gspin); vec3 e = vec3(N.x * ca - N.z * sa, N.y, N.x * sa + N.z * ca); float lo = atan(e.x, e.z), la = asin(clamp(e.y, -1., 1.)); float u0 = lo * .15915494 + .5, u1 = fract(u0 + .5) - .5; vec2 uv = vec2(fwidth(u0) <= fwidth(u1) + 1e-6 ? u0 : u1, .5 + la * .31830989);
    vec3 A = texture2D(tLand, uv).rgb; A *= A; bool oc = A.z > A.x * 1.6 && A.z > A.y * 1.25; float cd = texture2D(tCloud, uv + vec2(t * .0004, 0.)).r, lit = texture2D(tGold, uv).r; cd *= cd * 1.35; lit *= lit * 1.35; float nl = dot(N, sun), night = max(1. - sst(-.22, .12, nl), .1), nv = max(0., dot(N, v)), fr = pow(1. - nv, 3.2);
    vec3 c = A * max(0., nl) * sunc + A * amb; if (oc) { vec3 hh = normalize(v + sun); c += sunc * (pow(max(0., dot(N, hh)), 60.) * .35 * step(0., nl)); }
    c = mix(c, vec3(.86, .89, .95) * (sunc * max(0., nl * .95 + .05) + amb * 1.4), cd * .92);
    float cd0 = sin(la) * .7112 + cos(la) * .7030 * cos(lo + 1.2566), an = acos(clamp(cd0, -1., 1.)), sw = teal > 0. ? sst(-.25, 0., an - (2.6 - teal * 3.1)) : 0., li = pow(lit, 1.35); vec3 G = vec3(1., .62, .24) * (li * 1.55 * gold * (1. - sw)) * (1. - .88 * you), B = vec3(.32, .82, 1.) * (li * 1.3 * sw);
    c += (G + B) * (night * (1. - .6 * cd)); { float r = an * 55.; c += vec3(1., .68, .34) * (you * (9. * exp(-r * r * 9.) + .9 * exp(-r * 1.6))); }
    if (teal > 0.) { float k = 7.6394, a1 = abs(fract(la * k) - .5) / k, a2 = abs(fract(lo * k) - .5) / k * cos(la), lw = px / 55. * 1.1 + .0004; c += vec3(.12, .6, .8) * (max(exp(-a1 * a1 / (lw * lw)), exp(-a2 * a2 / (lw * lw))) * .2 * sw * (.5 + .5 * sin(lo * 9. - t * 1.4 + la * 5.))); }
    c += mix(vec3(.18, .42, 1.), vec3(1., .32, .12), warm * .75) * (fr * (.06 + 1.15 * sst(-.35, .5, nl))); gl_FragColor = vec4(film(c), 1.); }
#elif MAT == 13
  /* the ocean */
  { p = wp; 
#ifdef LITE
    n = normalize(n + vec3(1., 0., 1.) * n4(vec3(p.x * .8 + t * .5, t * .35, p.z * .8 - t * .3)).gba * .4 * clamp(1.3 - px, 0., 1.));
#else
    for (int k = 0; k < 2; k++) { float s = k == 0 ? .8 : 2.6; n = normalize(n + vec3(1., 0., 1.) * n4(vec3(p.x * s + t * (.5 + float(k) * .4), t * .35, p.z * s - t * .3)).gba * (.34 * clamp(1.3 - px * s, 0., 1.))); }
#endif
    float nv = max(.02, dot(n, v)), fr = .02 + .98 * pow(1. - nv, 5.); vec3 r = reflect(-v, n); r.y = abs(r.y); vec3 S = sky0(normalize(r)); float ht = clamp((p.y + 1.5) * .16, 0., 1.); vec3 deep = vec3(.006, .035, .05) + amb * .15 + vec3(.02, .13, .13) * (ht * (.35 + sunc.x * .45)); vec3 hh = normalize(v + sun);
    vec3 o = deep * (1. - fr) + S * fr + sunc * (pow(max(0., dot(n, hh)), 220.) * 5.); float fo = sst(.1, .34, fbm(vec3(p.x * .5, t * .1, p.z * .5), OCT(4, 2)) + clamp((p.y - 2.) * .17, 0., 1.) - .12) * sst(1.6, 3.6, p.y); o = mix(o, vec3(.6, .66, .68) * (sunc.x * .5 + .15), fo * .75); gl_FragColor = vec4(film(fogged(o, -v, dist)), 1.); }
#elif MAT == 9
  gl_FragColor = vec4(film(fogged(al, -v, dist)), 1.);
#else
#if MAT == 1
  { float ku = vPar.x, kv = vPar.y; bool top = abs(N.y) > .75; float u = (top ? p.x : abs(N.x) > abs(N.z) ? p.z : p.x) * ku, w = (top ? p.z : p.y) * kv, r = floor(w); u += .5 * mod(r, 2.) + .17 * h2(r, 3.); float fu = fract(u), fw = fract(w), e = min(min(fu, 1. - fu) / ku, min(fw, 1. - fw) / kv), lw = .04; float vis = clamp(1.6 - px / lw * .35, 0., 1.), ln = (1. - sst(lw * .3, lw * 1.3 + px * .9, e)) * vis;
    float tint = (h2(u, r) - .5) * clamp(2. - px * ku * 4., 0., 1.), big = fbm(p * .13, OCT(3, 2));
#ifndef LITE
    big += .82 * fbm(p * 1.7, 2);
#endif
    al *= (1. + .32 * tint + .55 * big) * (1. - .55 * ln); BUMP(3.1, .35) BUMP(11., .2) }
#elif MAT == 2
  { float a = fbm(p * .045, OCT(4, 2)), b = fbm(p * .6, OCT(3, 2)); al *= 1. + .9 * a + .55 * b; BUMP(.35, .35) BUMP(1.9, .4) BUMP(9., .25) }
#elif MAT == 3
  al *= 1. + .25 * n1(p * 4.) * .6; BUMP(6., .12)
#elif MAT == 4
  { vec4 c = n4(vec3(p.x * 8., p.y * 2., p.z * 8.)); al *= 1. + .22 * c.r + .15 * n1(p * 3.); wrap = .15;
#ifndef LITE
    n = normalize(n - vec3(c.g, c.b * .3, c.a) * .5);
#endif
  }
#elif MAT == 6
  { al *= 1. + .3 * fbm(p * .4, OCT(3, 1)); if (abs(N.y) < .6) { float u = (abs(N.x) > abs(N.z) ? p.z : p.x) / vPar.x, w = p.y / vPar.y, a = floor(u), b = floor(w), fu = fract(u), fw = fract(w), aa = px / vPar.x * .8 + .02, ab = px / vPar.y * .8 + .02; float I = sst(.22 - aa, .22 + aa, fu) * sst(.22 - aa, .22 + aa, 1. - fu) * sst(.2 - ab, .2 + ab, fw) * sst(.24 - ab, .24 + ab, 1. - fw);
      float sd = floor(vPar.w * 9973.), r = h2(a * 7. + sd, b * 13. + floor(N.x * 3. + N.z * 5. + 20.5)), r2 = h2(b * 31. + sd, a * 17. + 5.), lod = clamp(2.2 - px * 1.6, 0., 1.), tw = vPar.z, on = 0., mean = 0.;
      if (t < 200.) { float T0 = 175.2 + abs(p.z) / 85. * 1.3 + abs(p.x) / 160. + r2 * 2., T1 = 187.2 + (550. - abs(p.z)) / 550. * 3. + r2 * 1.2; on = step(r, tw) * sst(T0, T0 + .5, t) * (1. - sst(T1, T1 + .35, t)); mean = tw * sst(174.6, 180., t) * (1. - sst(187.3, 191., t)); } else { on = step(r, tw * gold); mean = tw * gold; }
      if (tw <= 0.) on = mean = 0.; on = mix(mean, on, lod); I = mix(.33, I, clamp(2. - px * 1.4, 0., 1.)); em = mix(vec3(1., .66, .32), vec3(.95, .9, .8), r2 * r2) * (I * on * (.55 + 1.1 * r2) * 1.5); vec3 rr = reflect(-v, N); rr.y = abs(rr.y); em += sky0(rr) * (I * (1. - on) * .35); al *= 1. - .75 * I; } }
#elif MAT == 7
  { al *= 1. + .15 * fbm(p * .3, OCT(2, 1)); spec = .5; gloss = 60.; metal = .25; if (abs(N.y) < .6) { float u = abs(N.x) > abs(N.z) ? p.z - vPar.y : p.x - vPar.x, d = abs(abs(u) - vPar.z * .24), lw = .05 + px * .8, ln = exp(-d * d / (lw * lw)) * (.05 / lw * .7 + .3), pl = .35 + 1.6 * exp(-fract(p.y * .018 - t * .11 + vPar.w) * 5.); em = vec3(.16, .72, .95) * (ln * pl * 1.3); } }
#elif MAT == 8
  { float r = length(p.xy - vPar.xy); al *= 1. + .05 * sin(r * 7.) * clamp(1.4 - px * 8., 0., 1.) + .4 * fbm(p * .5, OCT(3, 2)); float ru = sst(.02, .2, fbm(p * .9 + vec3(3., 1., 7.), OCT(4, 2))); al = mix(al, vec3(.22, .1, .05), ru * .55); spec = 1. - .6 * ru; gloss = 26.; metal = .55 - .3 * ru; BUMP(4., .18) }
#elif MAT == 10
  al *= 1. + .5 * fbm(p * .2, OCT(3, 2)) + .3 * n1(p * 2.) * .7; BUMP(.8, .35) BUMP(3.3, .4) BUMP(12., .3)
#elif MAT == 11
  al *= 1. + .3 * n1(p * 2.); trans = .5;
#elif MAT == 12
  spec = .9; gloss = 90.; metal = .12;
#elif MAT == 14
  trans = .45; al *= 1. - .25 * step(abs(fract(p.y * 1.1) - .5), .03 + px * .5) * clamp(1.5 - px * 4., 0., 1.);
#elif MAT == 15
  al *= 1.06 + .35 * fbm(p * .35, OCT(3, 2)); spec = .15; gloss = 40.; BUMP(5., .1)
#elif MAT == 16
  { float u = fract(p.x * .5), w = fract(p.z * .5), e = min(min(u, 1. - u), min(w, 1. - w)) * 2., ln = (1. - sst(.01, .03 + px, e)) * clamp(1.5 - px * 8., 0., 1.); al *= (1. + .3 * (h2(p.x * .5, p.z * .5) - .5) + .4 * fbm(p * .9, OCT(3, 1))) * (1. - .5 * ln); spec = .35; gloss = 30.; BUMP(3., .07) }
#endif
  { float k = dot(n, v); if (k < 0.) { if (trans > 0.) n = -n; else n = normalize(n - v * (1.05 * k)); } }
  float nl = dot(n, sun), sh = 1., d0 = wrap > 0. ? clamp((nl + wrap) / (1. + wrap), 0., 1.) : max(0., nl);
#ifdef SHADOW
  sh = shadow(wp, N);
#endif
  vec3 L = mix(gnd, amb, .5 + .5 * n.y) * ao + sunc * (d0 * sh); if (trans > 0.) L += sunc * (trans * max(0., -nl) * sh + trans * .12);
  vec3 lamp = (vL * (flick * war) + vec3(1., .32, .07) * (vF * fires)) * (.35 + .65 * ao); L += lamp; vec3 o = al * L * (1. - metal * .6);
  if (spec > 0.) { vec3 hh = normalize(v + sun); float nv = clamp(dot(n, v), 0., 1.); vec3 sp = sunc * (pow(max(0., dot(n, hh)), gloss) * spec * 2.5 * sh * step(0., nl)) + lamp * (pow(nv, gloss * .35) * spec * .55), r = reflect(-v, n), e = space > .5 ? amb * (1.2 + 2. * sst(-.2, .9, r.y)) : sky0(normalize(vec3(r.x, abs(r.y), r.z))); float fr = .04 + .96 * pow(1. - nv, 5.); e += lamp * .22;
    o += metal > .3 ? (sp * 1.5 + e * ao * metal) * al : sp + e * (ao * fr * spec); }
  o += em; gl_FragColor = vec4(film(space > .5 ? o : fogged(o, -v, dist)), 1.);
#endif
${OUT} }`;

/* the sky, right behind everything */
const SKYV = COMMON + 'varying vec3 vD; void main() { vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_Position.z = gl_Position.w * .999999; }';
const SKYF = COMMON + /* glsl */`
varying vec3 vD; void main() { vec3 d = normalize(vD); if (refl > 0. && space < .5) d.y = abs(d.y); vec3 o = sky0(d); float s = max(0., dot(d, sun)); const vec3 ax = vec3(.8648, .4742, .1674); float g = dot(d, ax);
  if (space > .5) { o += glow * (sst(.9994, .9998, s) * 14. + pow(s, 2500.) * 6.); if (milky > 0.) o += vec3(.55, .6, .8) * (.035 * exp(-g * g * 18.) * (.6 + 1.4 * fbm(d * 7., OCT(4, 2)))) * milky; }
  else { float el = max(0., d.y), h = exp(-el * 5.), cv = 0.; if (milky > 0.) o += (vec3(.6, .65, .85) * (.045 * exp(-g * g * 16.) * (.6 + 1.5 * fbm(d * 7., OCT(4, 2)))) + vec3(.8, .55, .4) * (.015 * exp(-g * g * 70.))) * (milky * (1. - h));
    float gl = pow(s, glowp) + .16 * pow(s, max(2., glowp * .16));
    if (cloud > 0. && el > .004) { float k = 1. / (el + .09); vec3 p = vec3(d.x * k * .9 + t * .012, 3.7, d.z * k * .9 + t * .004); float n = fbm(p, OCT(4, 3)) + .5 * n1(p * .37 + vec3(4., 8., 1.)) * .6; cv = sst(.1 - .3 * cloud, .42 - .18 * cloud, n) * sst(.004, .1, el);
#ifdef LITE
      float lit = clamp(.5 + n, 0., 1.);
#else
      float lit = clamp(.5 - (fbm(p + vec3(sun.x, 0., sun.z) * .25, 2) - fbm(p, 2)) * 2.5, 0., 1.);
#endif
      o = mix(o, hor * 1.1 + zen * .8 + sunc * (.13 + .22 * lit) + glow * gl * .9, cv * .82); }
    o += glow * (sst(.99945, .99978, s) * 10. * (1. - cv)); }
  gl_FragColor = vec4(film(o), 1.); ${OUT} }`;
const STARV = COMMON + 'attribute float b; varying float vB; uniform float stars, big; void main() { vec4 q = projectionMatrix * modelViewMatrix * vec4(position, 1.); float hz = space > .5 ? 1. : sst(.02, .3, position.y / length(position)); vB = (.16 + 1.5 * b) * stars * hz * (.92 + .08 * sin(t * 1.3 + position.x)); gl_PointSize = big * (1.3 + 1.7 * b); gl_Position = q; gl_Position.z = q.w * .99999; if (vB < .01) gl_Position = vec4(2., 2., 2., 1.); }';
const STARF = COMMON + 'varying float vB; void main() { vec2 q = gl_PointCoord * 2. - 1.; float r = dot(q, q); if (r > 1.) discard; gl_FragColor = vec4(vec3(.95, .97, 1.) * min(1.4, vB) * (1. - r) * fade * fade * (1. - flash), 1.); #include <colorspace_fragment>\n }'.replace('#include', '\n#include');
/* water lying at y = 0: with a mirror below it, it only lays its dark over; without, it holds the sky */
const WATV = COMMON + EYE + 'varying vec3 vP, vE; void main() { vP = position; vE = eyeHere(); vP.xz += vec2(vE.x, vE.z); gl_Position = projectionMatrix * modelViewMatrix * vec4(vP, 1.); }';
const WATF = COMMON + /* glsl */`
varying vec3 vP, vE; void main() { vec3 V = vP - vE; float dist = length(V); vec3 d = V / dist; float f = clamp(1.2 - dist * .006, 0., 1.); vec3 g1 = n4(vec3(vP.x * .55 + t * .22, t * .16, vP.z * .9 - t * .1)).gba;
#ifndef LITE
  g1 += .4 * f * n4(vec3(vP.x * 1.9 - t * .3, t * .3, vP.z * 2.6)).gba;
#endif
  vec3 n = normalize(vec3(g1.x * rough * f, 1., g1.z * rough * f)); float nv = max(.01, -dot(n, d)), fr = clamp((.03 + .97 * pow(1. - nv, 4.2)) * 1.25 + .1 * refl, 0., 1.); vec3 hh = normalize(sun - d), sp = sunc * (pow(max(0., dot(n, hh)), 400.) * 1.2);
#ifdef MIRROR
  float T = exp(-dist * fog), a = 1. - fr * refl * T; vec3 o = fogged(waterC * (1. - fr) + sp, d, dist) / max(a, .02); gl_FragColor = vec4(film(o), a);
#else
  vec3 r = reflect(d, n); r.y = abs(r.y); gl_FragColor = vec4(film(fogged(waterC * (1. - fr) + sky0(normalize(r)) * (fr * refl) + sp, d, dist)), 1.);
#endif
  ${OUT} }`;
/* the halo of a lamp, and, on plain water, its long glint */
const GLOWV = COMMON + EYE + /* glsl */`
attribute vec3 at; varying vec2 vU; varying float vK; void main() { vU = position.xy; vec3 e = eyeHere(), c = at; float z = distance(e, at);
#ifdef GLINT
  float k = at.y / max(.1, at.y + e.y); c = vec3(mix(at.x, e.x, k), .03, mix(at.z, e.z, k)); z = distance(e, c); vec4 m = modelViewMatrix * vec4(c, 1.); float s = max(.12, z * .006); m.xy += position.xy * vec2(s, s * 5.); vK = exp(-z * fog) * (.8 + .2 * sin(t * 2.3 + at.x * 7.)) * .55;
#else
  vec4 m = modelViewMatrix * vec4(c, 1.); float s = max(.5, z * .012); m.xyz *= 1. - min(.4 / max(z, 1.), .3); m.xy += position.xy * s; vK = exp(-z * fog) * (.9 + .1 * sin(t * 7. + at.x));
#endif
  gl_Position = projectionMatrix * m; }`;
const GLOWF = COMMON + /* glsl */`
varying vec2 vU; varying float vK; uniform vec3 tint; void main() { float r = dot(vU, vU); if (r > 1.) discard; float e = (1. - r);
#ifdef GLINT
  float a = exp(-r * 3.) * e * (.6 + .4 * sin(vU.y * 26. - t * 4.));
#else
  float a = (exp(-r * 42.) * 1.3 + exp(-r * 5.) * .2) * e;
#endif
  gl_FragColor = vec4(min(vec3(1.), tint * a * vK * war * 1.4) * fade * fade * (1. - flash), 1.);
#include <colorspace_fragment>
}`;
/* a flame: a sheet standing up, turned about its own axis toward you, the same sheet for both eyes */
const FLAMEV = COMMON + 'attribute vec4 at; uniform vec3 mid; varying vec2 vU; varying float vS, vG, vD2; void main() { float on = at.w < 0. ? sst(-at.w, -at.w + 2.5, t) : 1., sc = at.w < 0. ? 13. * on : at.w; vec3 b = at.xyz, r = normalize(vec3(mid.z - b.z, 0., b.x - mid.x)); vU = position.xy; vS = b.x * 3.1 + b.z * 1.7; vG = at.w < 0. ? .8 * on : 1.; vD2 = at.w < 0. ? .45 : 1.; vec3 p = b + r * (position.x * .62 * sc) + vec3(0., position.y * 1.25 * sc, 0.); gl_Position = on <= 0. ? vec4(2., 2., 2., 1.) : projectionMatrix * modelViewMatrix * vec4(p, 1.); }';
const FLAMEF = COMMON + /* glsl */`
varying vec2 vU; varying float vS, vG, vD2; void main() { float u = vU.x, v = vU.y, vv = clamp(v, 0., 1.), T = t * vD2; float a = fbm(vec3(u * 1.5 + vS, v * 1.5 - T * 1.55, T * .35), OCT(3, 2)) * 2., b = fbm(vec3(u * 3.6 + vS + 7., v * 3. - T * 2.5, T * .6), OCT(3, 2)) * 2.;
  float uu = u + a * .55 * vv + b * .2 * vv + .05 * sin(T * 1.7) * vv, w = .52 * pow(1. - vv, .85) * (.62 + .38 * sst(0., .16, vv)) + .02, q = 1. - uu * uu / (w * w); if (q <= 0.) discard; float lick = .5 + .5 * sin(uu * 9. + a * 5. + vS) + b * 1.1, top = 1. - sst(.3, .98, vv + .34 * (1. - lick) * sst(.12, .55, vv));
  q = pow(q, .8) * top * sst(-.06, .07, v); q *= clamp(1.02 + .75 * b - .3 * vv, 0., 1.3); if (q < .004) discard; float c = q * q * (1. - .75 * vv); vec3 o = (vec3(1., .26, .035) * (2. * q) + vec3(1., .5, .11) * (2.6 * c) + vec3(1., .8, .42) * (2.4 * c * c * (1. - vv))) * vG;
  float al = clamp(q * 1.5, 0., 1.); gl_FragColor = vec4(film(o), 1.);
#include <colorspace_fragment>
  gl_FragColor = vec4(gl_FragColor.rgb * al, al * .75); }`;
const EMBERV = COMMON + 'attribute float k; uniform vec3 base; varying vec2 vU; varying float vK; float hs(float a) { return fract(sin(a * 127.1 + 11.7) * 43758.5); } void main() { float p = fract(t * (.16 + .05 * hs(k)) + hs(k + 9.)), a = hs(k + 17.) * 6.28; vec3 c = base + vec3(cos(a + p * 2.) * (.1 + .28 * p), .35 + 1.5 * p, sin(a + p * 2.) * (.1 + .28 * p)); vU = position.xy; vK = 1.6 * (1. - p) * sst(0., .1, p); vec4 m = modelViewMatrix * vec4(c, 1.); m.xy += position.xy * max(.009, -m.z * .0016); gl_Position = projectionMatrix * m; }';
/* lines of light: the robots' eyes, the ways between the cities, the lanes in the air, the searchlights */
const LINEV = COMMON + /* glsl */`
attribute vec3 a, b, kol; attribute vec3 wpm; uniform vec3 ball; varying float vX, vY; flat varying float vM; varying vec3 vK; uniform float pix;
vec3 turn(vec3 p) { vec3 l = p - ball; float c = cos(gspin), s = sin(gspin); return ball + vec3(l.x * c + l.z * s, l.y, -l.x * s + l.z * c); }
void main() { vec3 A = a, B = b; float md = wpm.z, ph = wpm.y, g = 1.; vM = md;
  if (md == 1.) { A = turn(A); B = turn(B); g = (.1 + 1.4 * exp(-fract(ph - t * .16) * 7.)) * (1. - .85 * you); }
  else if (md == 2.) { float u = fract(ph + t * .035); vec3 d = B - A, p = A + d * u; B = A + d * min(1., u + 1.6 / length(d)); A = p; g = clamp(u * 12., 0., 1.) * clamp((1. - u) * 12., 0., 1.); }
  else if (md == 3.) { g = sst(186.3 + ph, 188. + ph, t) * (1. - sst(192.6, 193.2, t)); float w = sin(t * .35 + ph * 7.) * .13; vec3 d = B - A; B = A + vec3(d.x * cos(w) - d.y * sin(w), d.x * sin(w) + d.y * cos(w), d.z); }
  vec3 va = (modelViewMatrix * vec4(A, 1.)).xyz, vb = (modelViewMatrix * vec4(B, 1.)).xyz; if (va.z > -.2 && vb.z > -.2) { gl_Position = vec4(2., 2., 2., 1.); return; } if (va.z > -.2) va = mix(va, vb, (va.z + .2) / (va.z - vb.z)); if (vb.z > -.2) vb = mix(vb, va, (vb.z + .2) / (vb.z - va.z));
  vec3 p = position.x < .5 ? va : vb, s = normalize(cross(vb - va, p)); float w = md == 3. ? mix(1.2, 7.2, position.x) : wpm.x, m = -p.z * pix * 1.1, W = max(w, m); vX = position.x; vY = position.y; p += s * (position.y * W * 2.1); if (md != 3.) p += normalize(vb - va) * ((position.x * 2. - 1.) * W); vK = kol * (g * min(1., w / m) * (space > .5 ? 1. : exp(p.z * fog))); gl_Position = projectionMatrix * vec4(p, 1.); }`;
const LINEF = COMMON + 'varying float vX, vY; flat varying float vM; varying vec3 vK; void main() { float k = exp(-vY * vY * 4.4) * (1. - vY * vY); if (vM > 2.5) k *= .6 * (1. - vX) * (1. - vX); gl_FragColor = vec4(min(vec3(1.), vK * k * expo) * fade * fade * (1. - flash), 1.);\n#include <colorspace_fragment>\n }';
const DEPTHV = 'precision highp float; uniform vec3 pc, sr, su, ss, sc; uniform float ps, sR; void main() { vec3 a = pc + ps * position - sc; gl_Position = vec4(dot(a, sr) / sR, dot(a, su) / sR, -dot(a, ss) / (sR * 2.5), 1.); }';

export async function makeFilm({ THREE, renderer, lite = false, base = './film/' }) {
  const root = new URL(base, import.meta.url), J = await (await fetch(new URL('film.json', root))).json(); await MeshoptDecoder.ready;
  const group = new THREE.Group(); group.name = 'film'; const v3 = (a = [0, 0, 0]) => new THREE.Vector3(...a), kept = [], keep = x => (kept.push(x), x);
  /* soft noise in a small cube, with its slopes beside it: read once by the chip instead of worked out for every point */
  const noise = (() => { const S = 64, a = new Float32Array(S * S * S), b = new Float32Array(S * S * S), M = S - 1, at = (x, y, z) => ((z & M) * S + (y & M)) * S + (x & M); const hs = i => { i = Math.imul(i ^ i >>> 16, 0x7feb352d); i = Math.imul(i ^ i >>> 15, 0x846ca68b); return ((i ^ i >>> 16) >>> 0) / 4294967296; };
    for (let i = 0; i < a.length; i++) a[i] = hs(i * 7 + 1); const pass = (s, d, X, Y, Z) => { for (let z = 0; z < S; z++) for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) d[at(x, y, z)] = (s[at(x - X, y - Y, z - Z)] + 2 * s[at(x, y, z)] + s[at(x + X, y + Y, z + Z)]) / 4; }; pass(a, b, 1, 0, 0); pass(b, a, 0, 1, 0); pass(a, b, 0, 0, 1);
    const D = new Uint8Array(S * S * S * 4), e = v => Math.round(cl(v * .5 + .5) * 255), f = i => (b[i] - .5) * 2.2; for (let z = 0; z < S; z++) for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const i = at(x, y, z) * 4; D[i] = e(f(i / 4)); D[i + 1] = e((f(at(x + 1, y, z)) - f(at(x - 1, y, z))) / 2); D[i + 2] = e((f(at(x, y + 1, z)) - f(at(x, y - 1, z))) / 2); D[i + 3] = e((f(at(x, y, z + 1)) - f(at(x, y, z - 1))) / 2); }
    const T = new THREE.Data3DTexture(D, S, S, S); T.format = THREE.RGBAFormat; T.type = THREE.UnsignedByteType; T.wrapS = T.wrapT = T.wrapR = THREE.RepeatWrapping; T.magFilter = THREE.LinearFilter; T.minFilter = THREE.LinearMipmapLinearFilter; T.generateMipmaps = true; T.needsUpdate = true; return keep(T); })();
  const U = { nz: { value: noise }, pix: { value: lite ? .0013 : .0009 }, big: { value: lite ? 1.2 : 1.5 }, ball: { value: v3(GLOBE) }, mid: { value: v3() } };
  for (const k of ['sun', 'sunc', 'amb', 'gnd', 'hor', 'zen', 'glow', 'waterC']) U[k] = { value: v3() };
  for (const k of ['glowp', 'fog', 'expo', 'sat', 'flash', 'fade', 't', 'space', 'war', 'fires', 'flick', 'gold', 'teal', 'warm', 'you', 'gspin', 'refl', 'rough', 'cloud', 'milky', 'stars']) U[k] = { value: 0 };
  for (const k of ['shm', 'tLand', 'tGold', 'tCloud']) U[k] = { value: null }; for (const k of ['sr', 'su', 'sc']) U[k] = { value: v3() }; U.sR = { value: 1 }; U.sOn = { value: 0 };
  const L = lite ? { LITE: 1 } : {}, make = (vs, fs, o = {}, d = {}, u = {}) => { const m = new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, defines: { ...L, ...d }, uniforms: { ...U, ...u }, fog: false, lights: false, ...o }); m.toneMapped = false; return keep(m); };
  const add = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending };
  /* one material for each kind of matter; where each piece lies is told to it just before it is drawn */
  const MATS = new Map(), PARS = [1, 6, 7, 8], matter = (mat, kind, mirror) => { const k = mat + '/' + kind + (mirror ? 'm' : ''); if (!MATS.has(k)) { const d = { MAT: mat, KIND: kind }; if (PARS.includes(mat)) d.PAR = 1; if (mirror) d.MIRROR = 1; else if (kind === 0 && ![5, 9, 13].includes(mat)) d.SHADOW = 1; MATS.set(k, make(VERT, FRAG, { side: THREE.DoubleSide }, d, { pc: { value: v3() }, q: { value: new THREE.Vector4() }, ps: { value: 1 }, ls: { value: 1 }, cs: { value: 1 } })); } return MATS.get(k); };
  const place = (o, M, m) => { o.onBeforeRender = () => { const u = m.uniforms; u.pc.value.set(...M.pc); u.ps.value = M.ps; if (u.q) { u.q.value.set(...(M.q || [0, 0, 0, 0])); u.ls.value = M.ls || 1; u.cs.value = M.cs || 1; } m.uniformsNeedUpdate = true; }; o.frustumCulled = false; o.matrixAutoUpdate = false; return o; };
  const depthM = keep(new THREE.ShaderMaterial({ vertexShader: DEPTHV, fragmentShader: 'void main() { gl_FragColor = vec4(1.); }', side: THREE.DoubleSide, uniforms: { pc: { value: v3() }, ps: { value: 1 }, sr: { value: v3() }, su: { value: v3() }, ss: { value: v3() }, sc: { value: v3() }, sR: { value: 1 } } }));
  /* the sky and the stars, carried along with the eye */
  const air = new THREE.Group(); group.add(air); const dome = new THREE.Mesh(keep(new THREE.SphereGeometry(400, 48, 32)), make(SKYV, SKYF, { side: THREE.BackSide, depthWrite: false })); dome.renderOrder = 5; dome.frustumCulled = false; air.add(dome);
  { const n = lite ? 1500 : 4200, P = new Float32Array(n * 3), B = new Float32Array(n); let s = 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < n; i++) { const z = r() * 2 - 1, a = r() * 6.2832, k = Math.sqrt(1 - z * z); P.set([k * Math.cos(a) * 390, z * 390, k * Math.sin(a) * 390], i * 3); B[i] = Math.pow(r(), 9); }
    const g = keep(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('b', new THREE.BufferAttribute(B, 1)); const p = new THREE.Points(g, make(STARV, STARF, add)); p.renderOrder = 6; p.frustumCulled = false; air.add(p); air.userData.stars = p; }
  const quad = (x0, y0, x1, y1) => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([x0, y0, 0, x1, y0, 0, x1, y1, 0, x0, y1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; }, inst = (g, k, a, n) => g.setAttribute(k, new THREE.InstancedBufferAttribute(new Float32Array(a.flat()), n));
  const M_ = { water: make(WATV, WATF), waterM: make(WATV, WATF, { transparent: true, depthWrite: false }, { MIRROR: 1 }), glow: make(GLOWV, GLOWF, add, {}, { tint: { value: v3([1, .55, .2]) } }), glint: make(GLOWV, GLOWF, { ...add, depthTest: true }, { GLINT: 1 }, { tint: { value: v3([1, .55, .2]) } }),
    flame: make(FLAMEV, FLAMEF, { transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }), ember: make(EMBERV, COMMON + 'varying vec2 vU; varying float vK; void main() { float r = dot(vU, vU); if (r > 1.) discard; gl_FragColor = vec4(vec3(1., .45, .12) * vK * (1. - r) * fade * fade, 1.);\n#include <colorspace_fragment>\n }', add, {}, { base: { value: v3([0, .08, 0]) } }), line: make(LINEV, LINEF, { ...add, side: THREE.DoubleSide }) };

  /* the Earth's pictures, for the scene that has it */
  let earth = null; const pictures = () => earth ??= Promise.all([['tLand', 'land.webp'], ['tGold', 'gold.webp'], ['tCloud', 'cloud.webp']].map(async ([k, f]) => { const T = await new THREE.TextureLoader().loadAsync(new URL(f, root).href); T.wrapS = THREE.RepeatWrapping; T.colorSpace = THREE.NoColorSpace; T.anisotropy = lite ? 2 : 8; U[k].value = T; }));
  const all = new Map(), cam0 = new THREE.PerspectiveCamera();
  async function build(n) {
    const S = J.scenes[n], F = (lite && S.lite) || S.hi, look = LOOK[n], sub = new THREE.Group(); sub.position.set(...S.off); sub.visible = false; const o = { n, sub, geo: [], rt: null, sh: null, dead: false };
    const [buf] = await Promise.all([fetch(new URL(F.file, root)).then(r => { if (!r.ok) throw new Error('film ' + F.file); return r.arrayBuffer(); }), n === 11 ? pictures() : null]); if (o.dead) return o; const bytes = new Uint8Array(buf); let last = performance.now();
    const open = async (r, count, size, mode) => { const out = new Uint8Array(count * size); MeshoptDecoder.decodeGltfBuffer(out, count, size, bytes.subarray(r[0], r[0] + r[1]), mode, 'NONE'); if (performance.now() - last > 6) { await new Promise(k => setTimeout(k, 0)); last = performance.now(); } return out; };
    const free = a => a.onUpload(function () { this.array = null; }); const mirror = !lite && MIRROR.includes(n), solid = [];
    for (const M of F.meshes) { const g = new THREE.BufferGeometry(), at = (k, A, sz, norm = true) => { const b = new THREE.BufferAttribute(A, sz, norm); free(b); g.setAttribute(k, b); }; at('position', new Int16Array((await open(M.s.pos, M.v, 8, 'ATTRIBUTES')).buffer), 4); at('normal', new Int8Array((await open(M.s.nrm, M.v, 4, 'ATTRIBUTES')).buffer), 4); at('col', await open(M.s.col, M.v, 4, 'ATTRIBUTES'), 4); at('light', await open(M.s.light, M.v, 4, 'ATTRIBUTES'), 4);
      if (M.s.par && PARS.includes(M.mat)) at('par', new Float32Array((await open(M.s.par, M.v, 16, 'ATTRIBUTES')).buffer), 4, false); const ix = new THREE.BufferAttribute(new Uint32Array((await open(M.s.idx, M.i, 4, 'TRIANGLES')).buffer), 1); free(ix); g.setIndex(ix); g.setDrawRange(0, M.i); g.boundingSphere = new THREE.Sphere(v3(M.pc), 1e5); o.geo.push(g);
      const m = matter(M.mat, M.kind, false), mesh = place(new THREE.Mesh(g, m), M, m); sub.add(mesh); if (M.kind === 0 && ![5, 9, 13].includes(M.mat)) solid.push([g, M]); if (mirror) { const k = matter(M.mat, M.kind, true); const w = place(new THREE.Mesh(g, k), M, k); w.renderOrder = -1; sub.add(w); } }
    if (o.dead) { for (const g of o.geo) g.dispose(); return o; }
    /* where the sun does not reach, looked at once from the sun */
    if (!NOSHADE.includes(n) && Math.max(...look.sunc) > (lite ? .06 : .01) && solid.length) { const s = v3(look.sun).normalize(), r = s.clone().cross(v3([0, 1, 0])).normalize(), u = r.clone().cross(s), Z = lite ? 2048 : 4096; o.sh = { r, u, c: v3(S.shadow.c), R: S.shadow.r };
      const rt = o.rt = new THREE.WebGLRenderTarget(Z, Z, { depthBuffer: true, generateMipmaps: false, format: THREE.RedFormat }); const D = new THREE.DepthTexture(Z, Z, THREE.UnsignedIntType); D.format = THREE.DepthFormat; D.compareFunction = THREE.LessEqualCompare; D.minFilter = D.magFilter = THREE.LinearFilter; rt.depthTexture = D;
      const d = depthM.uniforms; d.sr.value.copy(r); d.su.value.copy(u); d.ss.value.copy(s); d.sc.value.copy(o.sh.c); d.sR.value = o.sh.R; const sc = new THREE.Scene(); for (const [g, M] of solid) sc.add(place(new THREE.Mesh(g, depthM), M, depthM));
      const was = renderer.getRenderTarget(), xr = renderer.xr.enabled, au = renderer.autoClear, sa = renderer.shadowMap.autoUpdate, face = renderer.getActiveCubeFace(), mip = renderer.getActiveMipmapLevel(); renderer.xr.enabled = false; renderer.autoClear = true; renderer.shadowMap.autoUpdate = false; renderer.setRenderTarget(rt); renderer.clear(); renderer.render(sc, cam0); renderer.setRenderTarget(was, face, mip); renderer.xr.enabled = xr; renderer.autoClear = au; renderer.shadowMap.autoUpdate = sa; }
    if (look.refl > 0) { const g = new THREE.CircleGeometry(1600, 48).rotateX(-Math.PI / 2); o.geo.push(g); const w = new THREE.Mesh(g, mirror ? M_.waterM : M_.water); w.frustumCulled = false; w.renderOrder = mirror ? 7 : 1; sub.add(w); }
    const lay = (g, m, order) => { o.geo.push(g); const x = new THREE.Mesh(g, m); x.frustumCulled = false; x.renderOrder = order; sub.add(x); return x; }, lamps = S.lamps || [], shine = lamps.filter(l => l[6] > 0 && l[6] < 2);
    if (shine.length) { const g = quad(-1, -1, 1, 1); inst(g, 'at', shine.map(l => l.slice(0, 3)), 3); g.instanceCount = shine.length; lay(g, M_.glow, 10); if (look.refl > 0) { const h = quad(-1, -1, 1, 1); inst(h, 'at', shine.map(l => l.slice(0, 3)), 3); h.instanceCount = shine.length; lay(h, M_.glint, 9); } }
    const fires = HEARTH.includes(n) ? [[0, .08, 0, .74]] : lamps.filter(l => l[6] < 0).map(l => [l[0], l[1] - 5, l[2], l[6]]); if (fires.length) { const g = quad(-1, -.08, 1, 1); inst(g, 'at', fires, 4); g.instanceCount = fires.length; lay(g, M_.flame, 11); }
    if (HEARTH.includes(n)) { const g = quad(-1, -1, 1, 1); inst(g, 'k', [1, 2, 3, 4, 5, 6, 7], 1); g.instanceCount = 7; lay(g, M_.ember, 12); }
    if (S.lines && S.lines.length) { const g = quad(0, -1, 1, 1); inst(g, 'a', S.lines.map(l => l.slice(0, 3)), 3); inst(g, 'b', S.lines.map(l => l.slice(3, 6)), 3); inst(g, 'kol', S.lines.map(l => l.slice(6, 9)), 3); inst(g, 'wpm', S.lines.map(l => l.slice(9, 12)), 3); g.instanceCount = S.lines.length; lay(g, M_.line, 8); }
    group.add(sub); return o; }

  const film = { group, fade: 1, scene: -1, scenes: J.scenes.length, cuts: CUTS, end: END, sceneAt,
    load: n => { if (n < 0 || n >= J.scenes.length) return Promise.resolve(); if (!all.has(n)) { const e = { o: null, gone: false }; e.p = build(n).then(o => { if (e.gone) wipe(o); else e.o = o; }, err => { all.delete(n); throw err; }); all.set(n, e); } return all.get(n).p; },
    drop: n => { const e = all.get(n); if (!e) return; e.gone = true; all.delete(n); if (e.o) wipe(e.o); if (n === 11 && earth) { const was = earth; earth = null; was.then(() => { for (const k of ['tLand', 'tGold', 'tCloud']) { if (U[k].value) U[k].value.dispose(); U[k].value = null; } }); } },
    ready: n => !!(all.get(n) && all.get(n).o),
    update(t, eye) { const n = sceneAt(t), l = LOOK[n], S = J.scenes[n]; for (const [k, e] of all) if (e.o) e.o.sub.visible = k === n; film.scene = n; air.position.copy(eye); air.userData.stars.visible = l.stars > .01; U.mid.value.set(eye.x - S.off[0], eye.y - S.off[1], eye.z - S.off[2]);
      for (const k of ['sunc', 'amb', 'gnd', 'hor', 'zen', 'glow']) U[k].value.set(...l[k]); U.sun.value.set(...l.sun).normalize(); U.waterC.value.set(...l.water); for (const k of ['glowp', 'stars', 'milky', 'cloud', 'fog', 'refl', 'expo', 'sat', 'rough', 'gold', 'space']) U[k].value = l[k]; U.t.value = t; U.fade.value = cl(film.fade); U.war.value = 1; U.teal.value = U.warm.value = U.fires.value = 0; U.flick.value = 1;
      if (HEARTH.includes(n)) U.flick.value = .9 + .1 * Math.sin(t * 7.3) * Math.sin(t * 4.1 + .7);
      if (n === 5) { const p = bump(t, 118.8, 124, 133, 137), k = 1 - .62 * p; for (const c of ['hor', 'sunc', 'glow', 'amb', 'zen', 'gnd']) U[c].value.multiplyScalar(k); U.sat.value *= 1 - .4 * p; U.war.value = 1 - .72 * p; }   /* the plague */
      if (n === 8) { const w = bump(t, 187, 190.5, 193, 194.5), v = U.hor.value; v.multiplyScalar(1 - .4 * w); v.x += .4 * w; v.y += .105 * w; v.z += .022 * w; const z = U.zen.value; z.x += .07 * w; z.y += .02 * w; z.z += .008 * w; const a = U.amb.value; a.x += .05 * w; a.y += .017 * w; a.z += .008 * w; const g = U.gnd.value; g.x += .08 * w; g.y += .02 * w; g.z += .005 * w; U.cloud.value = .45 + .35 * w; U.fires.value = sm((t - 188) / 3); }
      U.flash.value = t > 193.4 && t < 199 ? .85 * sm((t - 193.4) / .6) * (1 - sm((t - 194.9) / 2.6)) : 0;   /* the bomb: a warm white that rises softly, never a blink */
      U.gspin.value = 78 * Math.PI / 180 + .1 * (Math.min(t, 262.5) - 257); U.you.value = .92 * bump(t, 253.4, 256, 259.6, 262) + .9 * bump(t, 268, 273, 275.6, 277.2); if (n === 11) { U.warm.value = bump(t, 243.5, 247, 251, 254.5); U.teal.value = sm((t - 263.5) / 10); U.gold.value = 1 - .55 * sm((t - 266) / 9); }
      const o = all.get(n) && all.get(n).o; if (o && o.sh) { U.sOn.value = 1; U.shm.value = o.rt.depthTexture; U.sr.value.copy(o.sh.r); U.su.value.copy(o.sh.u); U.sc.value.copy(o.sh.c); U.sR.value = o.sh.R; } else { U.sOn.value = 0; U.shm.value = blank(); } },
    dispose() { for (const n of [...all.keys()]) film.drop(n); for (const x of kept) x.dispose(); if (dark) dark.dispose(); group.removeFromParent(); } };
  /* a shadow picture has to be there even when nothing casts one */
  let dark = null; const blank = () => { if (!dark) { dark = new THREE.WebGLRenderTarget(1, 1); const D = new THREE.DepthTexture(1, 1, THREE.UnsignedIntType); D.format = THREE.DepthFormat; D.compareFunction = THREE.LessEqualCompare; D.minFilter = D.magFilter = THREE.LinearFilter; dark.depthTexture = D; const was = renderer.getRenderTarget(), xr = renderer.xr.enabled; renderer.xr.enabled = false; renderer.setRenderTarget(dark); renderer.clear(); renderer.setRenderTarget(was); renderer.xr.enabled = xr; } return dark.depthTexture; };
  function wipe(o) { o.dead = true; o.sub.removeFromParent(); for (const g of o.geo) g.dispose(); if (o.rt) { if (U.shm.value === o.rt.depthTexture) U.shm.value = blank(); o.rt.depthTexture.dispose(); o.rt.dispose(); o.rt = null; } }
  return film;
}
