/* ---------------------------------------------------------------------------
   THE PLANETARIUM'S SKY — what is left when you sit down.

   Standing, it is a room: a projector, armchairs, the planets circling under
   the ceiling. The moment you are in a seat all of that goes, walls, floor,
   chairs and names included, and you are out there: a whole sphere of stars,
   the Milky Way across it, and the Sun and its planets grown large, going
   round ahead of you, the far ones passing overhead and behind. From there
   you can walk: wherever you look is the way you go, between the planets and
   round behind them. When you stop, a button offers the way back.

   As near to photographs as can be made on the spot: the graphics chip paints
   each world once, in fine detail, into a picture of its own (bake), and a
   small shader lights it the way the real ones are lit: one hard sun, black
   nights, air glowing at the edge, Saturn and its rings shading each other.
   The Earth's coasts are the true ones (earth-land.js).
   --------------------------------------------------------------------------- */
import { LAND } from './earth-land.js';

const NOISE = /* glsl */`
  precision highp float; precision highp int;
  uint pcg(uvec3 v) { v = v * 1664525u + 1013904223u; v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y; v ^= v >> 16u; v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y; return v.x ^ v.z; }
  float h3(ivec3 p) { return float(pcg(uvec3(p + 32768)) >> 8) / 16777216.; }
  vec3 h33(ivec3 p) { uint n = pcg(uvec3(p + 32768)); return vec3(float(n & 1023u), float((n >> 10) & 1023u), float((n >> 20) & 1023u)) / 1023.; }
  float ns(vec3 p) { vec3 i = floor(p), f = p - i; ivec3 q = ivec3(i); f = f * f * f * (f * (f * 6. - 15.) + 10.); const ivec2 e = ivec2(0, 1);
    return mix(mix(mix(h3(q), h3(q + e.yxx), f.x), mix(h3(q + e.xyx), h3(q + e.yyx), f.x), f.y), mix(mix(h3(q + e.xxy), h3(q + e.yxy), f.x), mix(h3(q + e.xyy), h3(q + e.yyy), f.x), f.y), f.z); }
  const mat3 M3 = mat3(0., .8, .6, -.8, .36, -.48, -.6, -.48, .64);
  float fb(vec3 p, int n) { float a = .5, s = 0., t = 0.; for (int i = 0; i < n; i++) { s += a * ns(p); t += a; a *= .5; p = M3 * p * 2.03 + 11.7; } return s / t; }
  float rdg(vec3 p, int n) { float a = .5, s = 0., t = 0.; for (int i = 0; i < n; i++) { float v = 1. - abs(ns(p) * 2. - 1.); s += a * v * v; t += a; a *= .5; p = M3 * p * 2.07 + 5.3; } return s / t; }
  /* craters: bowls with raised rims, at one size; r.x height, r.y fresh bright rays */
  vec2 crat(vec3 p, float keep) { vec3 i = floor(p), f = p - i; vec2 o = vec2(0.); for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) { vec3 g = vec3(x, y, z), r = h33(ivec3(i + g)); if (r.z > keep) continue; float R = .16 + .3 * r.y * r.y, d = length(g + .2 + .6 * r - f) / R; if (d > 2.2) continue;
      float b = d < 1. ? (d * d - 1.) * .9 : 0., rim = exp(-pow((d - 1.) * 5., 2.)) * .45; o.x += (b + rim) * R * 2.; if (r.x > .82) o.y += smoothstep(2.2, .2, d) * .6; } return o; }
`;
const PAINT = NOISE + /* glsl */`
  varying vec2 vUv; uniform int kind; uniform sampler2D land; out vec4 col;
  vec3 ramp(vec3 a, vec3 b, vec3 c, float t) { t = clamp(t, 0., 1.) * 2.; return t < 1. ? mix(a, b, t) : mix(b, c, t - 1.); }
  void main() {
    float lon = vUv.x * 6.2831853, lat = (vUv.y - .5) * 3.14159265, cl = cos(lat); vec3 p = vec3(-cos(lon) * cl, sin(lat), sin(lon) * cl), c = vec3(0.); float h = .5, al = abs(p.y);
    if (kind == 0 || kind == 8) {   /* Mercury, and our Moon with its seas */
      vec2 k = crat(p * 3., .5) * 1.2 + crat(p * 7.3 + 4., .6) * .6 + crat(p * 17. + 9., .7) * .3 + crat(p * 39. + 2., .8) * .15; float n = fb(p * 4., 7), m = fb(p * 1.4 + 3.1, 5), f = fb(p * 60., 3); h = .5 + k.x * .55 + (n - .5) * .25 + (f - .5) * .05;
      c = kind == 0 ? ramp(vec3(.20, .18, .165), vec3(.40, .365, .33), vec3(.60, .56, .51), n * 1.1 - .05) : mix(vec3(.50, .49, .475), vec3(.21, .21, .22), smoothstep(.5, .6, m) * .8) * (.75 + n * .5); c *= .86 + f * .28; c += k.y * vec3(.22, .215, .205); c *= 1. + k.x * .35; }
    else if (kind == 1) {   /* Venus: nothing but cloud, drawn out by the wind into a lying Y */
      vec3 q = p; q.x += .35 * al; float w = fb(q * vec3(1.6, 3., 1.6) + 2., 5); float n = fb(vec3(q.x * 2., q.y * 6. + w * 2.6 - abs(q.y) * 2., q.z * 2.), 7), g = fb(q * vec3(5., 16., 5.) + w * 3., 5); c = ramp(vec3(.60, .43, .24), vec3(.84, .70, .46), vec3(.95, .88, .70), .5 + (n - .5) * 1.7 + (g - .5) * .5); }
    else if (kind == 2) {   /* the Earth's ground and sea; alpha is height */
      vec2 lu = vec2(vUv.x, vUv.y), j = (vec2(fb(p * 90., 3), fb(p * 90. + 7., 3)) - .5) * .004; float L = smoothstep(.35, .65, texture2D(land, lu + j).r), near = textureLod(land, lu, 4.5).r; float n = fb(p * 7., 8), d = fb(p * 26., 5), mt = rdg(p * 5. + 1.3, 7) * smoothstep(.4, .9, near), la = degrees(lat) + (n - .5) * 16., aL = abs(la);
      vec3 forest = vec3(.045, .105, .035), grass = vec3(.15, .19, .07), sand = vec3(.50, .385, .235), tundra = vec3(.20, .195, .14), snow = vec3(.86, .89, .92), rock = vec3(.27, .22, .165);
      float arid = smoothstep(9., 17., aL) * (1. - smoothstep(31., 40., aL)), lg = (vUv.x - .5) * 360.; float dry = 0.; dry = max(dry, smoothstep(16., 18., la) * (1. - smoothstep(31., 36., la)) * smoothstep(-18., -14., lg) * (1. - smoothstep(58., 72., lg)));   /* Sahara, Arabia */ dry = max(dry, (1. - smoothstep(10., 24., length(vec2((lg - 88.) * .55, la - 41.)))));   /* Gobi, Taklamakan */ dry = max(dry, 1. - smoothstep(10., 19., length(vec2((lg - 130.) * .8, la + 24.))));   /* Australia */ dry = max(dry, 1. - smoothstep(4., 11., length(vec2(lg - 19., (la + 24.) * .8)))); dry = max(dry, 1. - smoothstep(5., 13., length(vec2(lg + 111., la - 33.)))); dry = max(dry, (1. - smoothstep(2., 6., abs(lg + 69.))) * smoothstep(-50., -44., la) * (1. - smoothstep(-20., -12., la)));
      vec3 g = mix(forest, grass, smoothstep(.35, .65, n + arid * .25)); g = mix(g, sand * (.75 + d * .5), clamp(dry * 1.15 + (n - .5) * .8, 0., 1.)); g = mix(g, tundra, smoothstep(54., 66., aL)); g = mix(g, rock, smoothstep(.45, .8, mt) * .75); g *= .75 + d * .5; float ice = smoothstep(67., 75., aL + (la > 0. && lg > -62. && lg < -15. ? 9. : 0.) + (la < 0. ? 7. : 0.)); g = mix(g, snow, max(ice, smoothstep(.62, .85, mt) * smoothstep(20., 45., aL)));
      vec3 sea = mix(vec3(.006, .022, .062), vec3(.012, .05, .105), n); sea = mix(sea, vec3(.03, .16, .20), smoothstep(.08, .5, near) * .75 * (1. - smoothstep(45., 65., aL))); sea = mix(sea, vec3(.80, .85, .90), smoothstep(73., 80., (la > 0. ? la : -la - 6.) + (d - .5) * 8.));
      c = mix(sea, g, L); h = L > .5 ? .35 + mt * .5 + d * .1 : .3; }
    else if (kind == 9) {   /* the Earth's other picture: r sea that shines, g cloud, b city lights */
      float L = smoothstep(.4, .6, texture2D(land, vUv).r), la = degrees(lat), aL = abs(la); vec3 q = p; float sw = fb(p * 2.2 + 5., 5) - .5; float an = sw * 2.6 * smoothstep(.1, .6, al); q.xz = mat2(cos(an), -sin(an), sin(an), cos(an)) * q.xz; vec3 w = q * vec3(2.4, 4.6, 2.4) + (fb(q * 5., 5) - .5) * 1.7; float n = fb(w, 9), f = fb(p * 34. + n * 4., 5);
      float belt = .06 * exp(-pow((la - 5.) / 7., 2.)) + .07 * smoothstep(35., 55., aL) - .07 * exp(-pow((aL - 24.) / 9., 2.)); float cd = smoothstep(.49, .69, n + belt + (f - .5) * .17); cd = pow(cd, 1.15) * (.8 + f * .35);
      float city = smoothstep(.60, .80, fb(p * 22., 4)) * smoothstep(.45, .8, ns(p * 260.)) * L * smoothstep(64., 48., aL) * (la < -2. ? .5 : 1.), lg = (vUv.x - .5) * 360.; float busy = max(max(1. - smoothstep(10., 26., length(vec2(lg + 84., la - 38.))), 1. - smoothstep(10., 24., length(vec2(lg - 12., la - 49.)))), max(1. - smoothstep(6., 18., length(vec2(lg - 79., la - 22.))), 1. - smoothstep(8., 20., length(vec2(lg - 122., la - 33.))))); city += busy * L * smoothstep(.5, .85, ns(p * 210.)) * smoothstep(.4, .65, fb(p * 34., 3)) * .9;
      c = vec3(1. - L, clamp(cd, 0., 1.), clamp(city, 0., 1.)); h = 1.; }
    else if (kind == 3) {   /* Mars */
      vec2 k = crat(p * 6., .4) * .4 + crat(p * 15. + 3., .5) * .22 + crat(p * 37., .5) * .1; float n = fb(p * 2.3 + 8.2, 8), d = fb(p * 9., 7), r = rdg(p * 3.2 + 2., 6), v = smoothstep(.035, .0, abs(p.y + .12 + (fb(p * 6., 4) - .5) * .12)) * smoothstep(.2, .7, p.x) ; h = .5 + (n - .5) * .5 + k.x * .5 + (d - .5) * .22 - v * .35;
      c = ramp(vec3(.17, .085, .055), vec3(.50, .235, .115), vec3(.70, .42, .24), .56 + (n - .5) * 2.2 + (d - .5) * .7); c *= 1. + k.x * .3 - v * .45; float cap = smoothstep(.925, .955, al + (d - .5) * .09 + (p.y > 0. ? .012 : -.012)); c = mix(c, vec3(.88, .86, .84), cap); h += cap * .08; }
    else if (kind == 4) {   /* Jupiter: belts and zones sheared into curls, the Great Red Spot */
      float y = p.y; vec3 q = p; vec3 s = normalize(vec3(.62, -.37, .70)); vec2 e = vec2(dot(p - s, normalize(vec3(s.z, 0., -s.x))) / .20, (p.y - s.y) / .098); float R = length(e), spot = smoothstep(1.15, .75, R);
      float sh = sin(y * 23.) * .5 + sin(y * 41. + 1.) * .25; float a = sh * .55; q.xz = mat2(cos(a), -sin(a), sin(a), cos(a)) * q.xz; vec3 u = q * vec3(4.2, 15., 4.2); float w1 = fb(u, 5), w2 = fb(u + vec3(w1 * 3.2, w1 * 1.4, 3.), 6), w3 = fb(q * vec3(15., 46., 15.) + w2 * 4.5, 6); float dis = (w2 - .5) * .085 + (w3 - .5) * .03; if (R < 2.6) dis += (y - s.y) * .55 * smoothstep(2.6, 1., R);
      float yy = y + dis * (1. - smoothstep(.75, .95, al)); float b = .5 + .30 * sin(yy * 25. + 1.1) + .16 * sin(yy * 47. + .4) + .09 * sin(yy * 93.); b = mix(b, .12, smoothstep(.055, .03, abs(yy - .13)) * .8); b = mix(b, .18, smoothstep(.06, .03, abs(yy + .17)) * .75); b += (w3 - .5) * .45;
      c = ramp(vec3(.42, .235, .14), vec3(.71, .56, .41), vec3(.90, .845, .755), b); c = mix(c, vec3(.47, .44, .42) * (.85 + w3 * .3), smoothstep(.62, .92, al) * .8); float sp = fb(vec3(atan(e.y, e.x) * 1.2 + R * 5., R * 5., 2.), 5); c = mix(c, vec3(.86, .78, .68), smoothstep(1.5, 1.1, R) * .65); c = mix(c, mix(vec3(.62, .255, .145), vec3(.76, .42, .27), sp * 1.2 - .2), spot);
      vec2 ov = crat(p * vec3(9., 9., 9.) + 1.7, .3); c = mix(c, vec3(.93, .89, .82), clamp(-ov.x, 0., 1.) * smoothstep(.05, .0, abs(y + .52) - .03)); }
    else if (kind == 5) { float y = p.y + (fb(p * vec3(3., 12., 3.), 5) - .5) * .014, b = .5 + .22 * sin(y * 19.) + .14 * sin(y * 43. + 1.) + .08 * sin(y * 88.) + (ns(vec3(y * 160., 1., 1.)) - .5) * .16; c = ramp(vec3(.60, .47, .29), vec3(.80, .68, .465), vec3(.91, .83, .645), b); c = mix(c, vec3(.50, .48, .40), smoothstep(.8, .98, p.y) * .6); }
    else if (kind == 6) { float b = .5 + .10 * sin(p.y * 9.) + (fb(p * vec3(1.5, 7., 1.5), 4) - .5) * .12; c = mix(vec3(.42, .68, .72), vec3(.62, .83, .85), b); c = mix(c, vec3(.74, .88, .89), smoothstep(.55, 1., p.y) * .6); }
    else if (kind == 7) { float w = fb(p * vec3(2., 8., 2.), 5), b = .5 + .18 * sin(p.y * 12. + w * 3.) + (w - .5) * .7; c = ramp(vec3(.045, .12, .40), vec3(.10, .25, .66), vec3(.22, .42, .84), b); vec2 e = vec2(dot(p - normalize(vec3(.8, -.35, .5)), vec3(.53, 0., -.85)) / .19, (p.y + .35) / .08); c = mix(c, vec3(.035, .075, .27), smoothstep(1.1, .5, length(e)) * .85); float ci = smoothstep(.62, .8, fb(p * vec3(5., 40., 5.) + 3., 5)) * smoothstep(.2, .35, al) * (1. - smoothstep(.5, .65, al)); c = mix(c, vec3(.85, .91, .97), ci * .75); }
    else {   /* the deep sky: the Milky Way's haze of stars too faint to tell apart, and the dust that cuts it */
      vec3 G = normalize(vec3(.40, .80, .45)), ctr = normalize(cross(G, vec3(.2, .1, -1.))); float d = dot(p, G) + (fb(p * 2. + 4., 4) - .5) * .10, along = dot(p, ctr), core = smoothstep(-.1, 1., along); float wd = mix(.11, .20, core), band = exp(-d * d / (wd * wd)), bulge = exp(-(d * d / .045 + (1. - along) / .085)); float cl = fb(p * 7., 7), fine = fb(p * 30., 5);
      float lane = rdg(p * vec3(3.3) + (fb(p * 6., 5) - .5) * 1.3, 6), dust = smoothstep(.50, .80, lane + exp(-pow((d + .012) / .052, 2.)) * .26 + (fine - .5) * .2) * exp(-pow(d / .13, 2.)); float I = (band * (.16 + .5 * core) * smoothstep(.2, .85, cl + .12) + bulge * .62) * (.72 + fine * .56); I *= 1. - dust * .9; vec3 tint = mix(vec3(.66, .74, .95), vec3(1., .83, .62), clamp(core * .7 + bulge + dust * .4, 0., 1.)); c = tint * I * .19; c += vec3(1., .30, .38) * smoothstep(.66, .82, fb(p * 11. + 3., 5)) * band * .035; float grit = h3(ivec3(p * 900.)); c += tint * pow(grit, 26.) * band * .16 * (1. - dust); c += vec3(.0016, .002, .0034); c = pow(c, vec3(.4545)) + (h3(ivec3(p * 2100.)) - .5) / 255.; col = vec4(c, 1.); return; }
    col = vec4(kind == 9 ? c : pow(max(c, 0.), vec3(.4545)), clamp(h, 0., 1.)); }`;
const VERT = /* glsl */`varying vec2 vUv; varying vec3 vP, vO; void main() { vUv = uv; vO = normalize(position); vec4 w = modelMatrix * vec4(position, 1.); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
/* one sun, no fill: day, a soft dusk, black night */
const WORLD = /* glsl */`precision highp float; varying vec2 vUv; varying vec3 vP, vO; uniform sampler2D map, aux, ringT; uniform vec3 sun, air, mid, axis; uniform float bump, gas, fill, drift, isE, ringR, airK, time; uniform vec2 px; uniform mat4 modelMatrix;
  vec3 lin(vec3 c) { return pow(c, vec3(2.2)); }
  void main() { mat3 mw = mat3(modelMatrix); vec3 N0 = normalize(mw * vO), N = N0, V = normalize(cameraPosition - vP), L = normalize(sun - vP); vec4 t = texture2D(map, vUv); vec3 c = lin(t.rgb);
    if (bump > 0.) { vec3 E = normalize(vec3(vO.z, 0., -vO.x) + 1e-5), U = cross(vO, E); float s = max(.12, sqrt(1. - vO.y * vO.y)), hx = texture2D(map, vUv + vec2(px.x, 0.)).a - texture2D(map, vUv - vec2(px.x, 0.)).a, hy = texture2D(map, vUv + vec2(0., px.y)).a - texture2D(map, vUv - vec2(0., px.y)).a; N = normalize(mw * normalize(vO - bump * (E * hx / s + U * hy))); }
    float nl0 = dot(N0, L), nl = dot(N, L), nv = max(dot(N0, V), 0.), day = smoothstep(-.10, .22, nl0); float lit = gas > 0. ? smoothstep(-.06, 1., nl0) * (.35 + .65 * max(nl0, 0.)) * 1.12 : max(nl, 0.) * smoothstep(-.05, .1, nl0);
    vec3 o = vec3(0.);
    if (isE > .5) { vec4 a = texture2D(aux, vUv); float cd = texture2D(aux, vec2(vUv.x + drift, vUv.y)).g, sh = texture2D(aux, vec2(vUv.x + drift + .0025, vUv.y + .0015)).g; vec3 H = normalize(L + V); float gl = pow(max(dot(N0, H), 0.), 90.) * 1.1 + pow(max(dot(N0, H), 0.), 14.) * .10; vec3 g = c * 1.15 * lit * (1. - sh * .5) + a.r * gl * vec3(1., .93, .80) * day * (1. - cd); float cl = max(nl0, 0.) * .95 + .02 * day; vec3 warm = mix(vec3(1., .55, .32), vec3(1.), smoothstep(.0, .3, nl0)); o = mix(g, vec3(.93, .95, .98) * cl * warm, cd * .94); o += a.b * vec3(1., .70, .36) * 1.5 * (1. - smoothstep(-.18, .02, nl0)) * (1. - cd * .8); o += (c * .5 + cd * .5) * fill; }
    else { if (gas > 0.) c *= mix(.45, 1., pow(nv, .55)); o = c * (lit * 1.12 + fill); }
    if (ringR > 0.) { float h = dot(vP - mid, axis), dn = dot(L, axis), k = -h / dn; if (k > 0.) { float r = length(vP + L * k - mid) / ringR, u = (r - .64) / .52; if (u > 0. && u < 1.) o *= 1. - .82 * texture2D(ringT, vec2(u, .5)).a * smoothstep(0., .1, nl0); } }
    float rim = pow(1. - nv, 3.2); o += air * rim * day * airK; o = mix(o, air * day * .55, rim * .35 * min(airK, 1.));
    gl_FragColor = vec4(o, 1.); #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`.replace('gl_FragColor = vec4(o, 1.); #include', 'gl_FragColor = vec4(o, 1.);\n#include');
/* the air seen past the edge, against the black */
const HALO = /* glsl */`precision highp float; varying vec2 vUv; varying vec3 vP, vO; uniform vec3 sun, air, mid; uniform float rad, thick, airK; void main() { vec3 V = normalize(vP - cameraPosition); vec3 m = mid - cameraPosition; float d = length(m - V * dot(m, V)), a = clamp((d - rad) / (thick * rad), 0., 1.); vec3 q = normalize(cameraPosition + V * dot(m, V) - mid); float day = smoothstep(-.25, .45, dot(q, normalize(sun - mid))); gl_FragColor = vec4(air * exp(-a * 4.2) * (1. - a) * day * airK * step(rad * .985, d), 1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;
const RING = /* glsl */`precision highp float; varying vec2 vUv; varying vec3 vP, vO; uniform sampler2D ringT; uniform vec3 sun, mid, axis; uniform float rad, fill; void main() { vec4 t = texture2D(ringT, vec2(vUv.x, .5)); vec3 c = pow(t.rgb, vec3(2.2)), S = sun - vP, L = normalize(S), m = mid - vP; float al = dot(m, L), d = length(m - L * al), sh = al > 0. ? smoothstep(rad * .97, rad * 1.02, d) : 1.; vec3 V = normalize(cameraPosition - vP); float same = sign(dot(L, axis)) * sign(dot(V, axis)), k = same > 0. ? 1.25 : .35 + .5 * (1. - t.a); gl_FragColor = vec4(c * (k * sh + fill), t.a);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;
const SUN = NOISE + /* glsl */`varying vec2 vUv; varying vec3 vP, vO; uniform float time, calm; void main() { vec3 N = normalize(vO), V = normalize(cameraPosition - vP); float nv = 0.; nv = max(dot(normalize(vP - (vP - normalize(vP - MID) * 1.)), V), 0.); float T = time * .05; vec3 p = N; float w = fb(p * 4. + T, 3), g = fb(p * 26. + vec3(w * 3., T * 3., -T * 2.), 4), a = fb(p * 3.1 - T * .6, 4), s = smoothstep(.69, .77, fb(p * 5. + 12.3, 4)) * smoothstep(.62, .3, abs(p.y)); float I = .80 + (g - .5) * .95 + smoothstep(.55, .8, a) * .45; I *= mix(1., .18, s); float ld = .42 + .58 * pow(nv, .55); vec3 c = mix(vec3(1., .30, .04), mix(vec3(1., .60, .20), vec3(1., .90, .66), clamp(I, 0., 1.)), smoothstep(.0, .55, nv * (.6 + I * .4))); gl_FragColor = vec4(c * I * ld * 2.1, 1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`.replace('normalize(vP - (vP - normalize(vP - MID) * 1.))', 'normalize(vP - mid)').replace('uniform float time, calm;', 'uniform float time; uniform vec3 mid;');
const CORONA = NOISE + /* glsl */`varying vec2 vUv; uniform float time; void main() { vec2 q = (vUv - .5) * 2.; float r = length(q), R = .30, a = atan(q.y, q.x); if (r > 1.) discard; float x = max(r - R, 0.) / (1. - R); float st = fb(vec3(cos(a) * 2.6, sin(a) * 2.6, time * .02 + r * .6), 4), ry = fb(vec3(cos(a) * 9., sin(a) * 9., time * .03), 3); float I = exp(-x * 15.) * .95 + exp(-x * 5.2) * (.10 + .34 * st * ry) ; I *= smoothstep(1., .55, r); gl_FragColor = vec4(mix(vec3(1., .50, .18), vec3(1., .86, .66), exp(-x * 9.)) * I, 1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;

const NAMES = ['Mercure', 'Vénus', 'Terre', 'Mars', 'Jupiter', 'Saturne', 'Uranus', 'Neptune'];
/*          size out there, orbit out there, angle off straight-ahead when you sit, lean, air (colour, how much, how deep), bump, gas */
const OUT = [[.75, 3.4, .95, .02, null, 0, 0, 1.5, 0], [1.35, 5.1, -2.2, .05, [.95, .80, .52], .55, .05, 0, 1], [1.6, 7.3, 2.15, .41, [.30, .56, 1.], 1.25, .06, .9, 0], [1.05, 9.4, 1.25, .44, [.80, .52, .36], .28, .03, 1.8, 0],
  [3.4, 12.8, -1.55, .055, [.80, .66, .50], .16, .02, 0, 1], [2.7, 18.4, -.62, .46, [.86, .76, .54], .14, .02, 0, 1], [1.8, 22.6, .42, 1.7, [.60, .90, .95], .45, .03, 0, 1], [1.75, 26.4, -.2, .49, [.28, .48, 1.], .6, .04, 0, 1]];

export function planetSpace(T, PL) {
  const { THREE, group, rnd, R, renderer } = T, low = !!T.low, phone = matchMedia('(pointer: coarse)').matches, solar = new THREE.Group(), deep = new THREE.Group(); group.add(solar, deep); deep.visible = false;
  /* paint once, on the graphics chip */
  const landT = (() => { const w = low || phone ? 2048 : 4096, cv = document.createElement('canvas'); cv.width = w; cv.height = w / 2; const g = cv.getContext('2d'), k = w / 3600; g.fillStyle = '#000'; g.fillRect(0, 0, w, w / 2); g.fillStyle = '#fff'; g.beginPath(); for (const r of LAND) { let x = 0, y = 0; for (let i = 0; i < r.length; i += 2) { x += r[i]; y += r[i + 1]; const X = (x + 1800) * k, Y = (900 - y) * k; i ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.closePath(); } g.fill('evenodd');
    const t = new THREE.CanvasTexture(cv); t.wrapS = THREE.RepeatWrapping; t.colorSpace = THREE.NoColorSpace; return t; })();
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, uniforms: { kind: { value: 0 }, land: { value: landT } }, vertexShader: 'out vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: PAINT.replace('varying vec2 vUv;', 'in vec2 vUv;').replace(/texture2D\(/g, 'texture(') })), qs = new THREE.Scene(), qc = new THREE.Camera(); quad.frustumCulled = false; qs.add(quad);
  const kept = []; solar.userData.free = () => kept.forEach(r => r.dispose());
  const bake = (kind, w) => { if (low) w /= 2; const rt = new THREE.WebGLRenderTarget(w, w / 2, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, anisotropy: low ? 2 : 8 }); quad.material.uniforms.kind.value = kind;
    const was = renderer.getRenderTarget(), xr = renderer.xr.enabled, tm = renderer.toneMapping; renderer.xr.enabled = false; renderer.toneMapping = THREE.NoToneMapping; renderer.setRenderTarget(rt); renderer.render(qs, qc); renderer.setRenderTarget(was); renderer.xr.enabled = xr; renderer.toneMapping = tm; kept.push(rt); return rt.texture; };
  const geo = new THREE.SphereGeometry(.5, low ? 40 : 96, low ? 24 : 64), sunAt = { value: new THREE.Vector3() }, fill = { value: .1 }, time = { value: 0 };
  const ringT = (() => { const N = 1024, cv = document.createElement('canvas'); cv.width = N; cv.height = 2; const g = cv.getContext('2d'), im = g.createImageData(N, 2); let s = 7; const rr = () => (s = (s * 16807) % 2147483647) / 2147483647, v = []; const oct = [8, 24, 70, 190].map(n => Array.from({ length: n + 2 }, rr)); for (let i = 0; i < N; i++) { const u = i / N; let n = 0; [8, 24, 70, 190].forEach((c, k) => { const f = u * c, j = Math.floor(f); n += (oct[k][j] * (1 - f + j) + oct[k][j + 1] * (f - j)) * [.3, .3, .22, .18][k]; });
      /* C ring, B ring, the Cassini division, A ring with Encke's thin gap */ const a = u < .02 ? 0 : u < .22 ? .10 + n * .22 : u < .62 ? .70 + n * .34 : u < .70 ? .04 + n * .08 : u < .97 ? (Math.abs(u - .9) < .006 ? .03 : .48 + n * .3) : 0, b = .62 + n * .5; for (let y = 0; y < 2; y++) { const k = (y * N + i) * 4; im.data[k] = Math.min(255, 232 * b); im.data[k + 1] = Math.min(255, 210 * b); im.data[k + 2] = Math.min(255, 176 * b); im.data[k + 3] = Math.min(1, a) * 255; } } g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8; return t; })();
  const SZ = [1024, 512, 2048, 1024, 2048, 512, 256, 512], aux = bake(9, 2048), halos = [];
  const world = (kind, w, o) => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: WORLD.replace('uniform mat4 modelMatrix;', 'uniform mat4 mW;').replace('mat3(modelMatrix)', 'mat3(mW)'), uniforms: { map: { value: bake(kind, w) }, aux: { value: kind === 2 ? aux : null }, ringT: { value: ringT }, sun: sunAt, air: { value: new THREE.Vector3(...(o.air || [0, 0, 0])) }, airK: { value: o.k || 0 }, mid: { value: new THREE.Vector3() }, axis: { value: new THREE.Vector3(0, 1, 0) }, bump: { value: o.bump || 0 }, gas: { value: o.gas || 0 }, fill, drift: { value: 0 }, isE: { value: kind === 2 ? 1 : 0 }, ringR: { value: 0 }, time, px: { value: new THREE.Vector2(1.5 / (low ? w / 2 : w), 3 / (low ? w / 2 : w)) }, mW: { value: new THREE.Matrix4() } } });
  const follow = m => { m.onBeforeRender = () => { m.material.uniforms.mW.value.copy(m.matrixWorld); m.material.uniformsNeedUpdate = true; }; return m; };
  const balls = PL.map((_, i) => { const [, , , lean, air, k, deepAir, bump, gas] = OUT[i], m = follow(new THREE.Mesh(geo, world(i, SZ[i], { air, k, bump, gas }))); m.rotation.order = 'ZYX'; m.rotation.z = lean; if (i > 3 && i < 6) m.userData.flat = i === 4 ? .94 : .91; solar.add(m);
    if (air && (i < 4 || i > 5)) { const h = new THREE.Mesh(geo, new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: HALO, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { sun: sunAt, air: { value: new THREE.Vector3(...air) }, airK: { value: k * .8 }, mid: { value: new THREE.Vector3() }, rad: { value: 1 }, thick: { value: deepAir * 2 } } })); solar.add(h); halos[i] = h; } return m; });
  const rg = new THREE.RingGeometry(.64, 1.16, low ? 72 : 160, 1); { const p = rg.attributes.position, uv = rg.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (Math.hypot(p.getX(i), p.getY(i)) - .64) / .52, .5); }
  const ring = new THREE.Mesh(rg, new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: RING, transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { ringT: { value: ringT }, sun: sunAt, mid: { value: new THREE.Vector3() }, axis: { value: new THREE.Vector3() }, rad: { value: 1 }, fill } })); solar.add(ring); ring.renderOrder = 3;
  const moon = follow(new THREE.Mesh(geo, world(8, 1024, { bump: 1.6 }))); solar.add(moon);
  const sun = new THREE.Mesh(geo, new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: SUN, uniforms: { time, mid: sunAt } })); solar.add(sun);
  const corona = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: CORONA, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { time } })); corona.renderOrder = 2; solar.add(corona);
  const light = new THREE.PointLight(0xffe8c4, 30, 16, 1.4); solar.add(light);   /* for the room's own things; the planets light themselves */

  const sky = new THREE.Mesh(new THREE.SphereGeometry(48, 64, 32), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, toneMapped: false, depthWrite: false })); sky.renderOrder = -10; sky.frustumCulled = false; deep.add(sky);
  { const t = bake(10, phone && !low ? 2048 : 4096); landT.dispose(); landT.image.width = landT.image.height = 1; quad.material.dispose(); quad.geometry.dispose();   /* painted: the brushes can go */ t.colorSpace = THREE.NoColorSpace; sky.material.map = t; sky.material.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', 'diffuseColor.rgb *= pow(texture2D(map, vMapUv).rgb, vec3(2.2));'); }; }
  /* the stars themselves: many faint, few bright, in the colours stars have */
  const dotT = T.tex(32, 32, (g, w) => { const r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, '#fff'); r.addColorStop(.3, 'rgba(255,255,255,.85)'); r.addColorStop(.55, 'rgba(255,255,255,.22)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); });
  const TINT = [[.62, .74, 1], [.78, .86, 1], [1, 1, 1], [1, .96, .88], [1, .86, .68], [1, .72, .5]], N = low ? 2600 : 6500, dpr = renderer.getPixelRatio ? Math.min(2, renderer.getPixelRatio()) : 1;
  { const p = [], c = [], z = []; for (let i = 0; i < N; i++) { let x, y, w, q; do { x = rnd() * 2 - 1; y = rnd() * 2 - 1; w = rnd() * 2 - 1; q = Math.hypot(x, y, w); } while (q > 1 || q < .05 || rnd() > .3 + Math.exp(-Math.pow((x * .4 + y * .8 + w * .45) / q, 2) * 14) * .9); const m = Math.pow(rnd(), 5), l = .16 + m * 1.1, t = TINT[Math.floor(rnd() * 6)]; p.push(x / q * 46, y / q * 46, w / q * 46); c.push(t[0] * l, t[1] * l, t[2] * l); z.push((1.5 + m * 3.6) * dpr); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('tint', new THREE.Float32BufferAttribute(c, 3)); g.setAttribute('big', new THREE.Float32BufferAttribute(z, 1));
    const s = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { map: { value: dotT } }, vertexShader: 'attribute vec3 tint; attribute float big; varying vec3 vC; void main() { vC = tint; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_Position.z = gl_Position.w * .99999; /* behind every planet, however far */ gl_PointSize = big; }', fragmentShader: 'uniform sampler2D map; varying vec3 vC; void main() { gl_FragColor = vec4(vC * texture2D(map, gl_PointCoord).a, 1.);\n#include <colorspace_fragment>\n}' })); s.frustumCulled = false; s.renderOrder = -9; deep.add(s); }
  /* how to come back: says it once, low down, then fades like the rest */
  const hintT = T.tex(768, 96, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#cfe0ff'; g.font = '500 40px "Avenir Next", "Helvetica Neue", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Avance : promène-toi parmi les étoiles.', w / 2, h / 2, w - 12); });
  const hint = new THREE.Mesh(new THREE.PlaneGeometry(1.5, .1875), new THREE.MeshBasicMaterial({ map: hintT, transparent: true, opacity: 0, depthTest: false, depthWrite: false, toneMapped: false })); hint.renderOrder = 20; const near = new THREE.Group(); group.add(near); near.visible = false; near.add(hint);
  /* the way back, for a headset or a desk (a phone has its own button on the glass): it comes up in front of you once you stop */
  const keyT = T.tex(768, 144, (g, w, h) => { g.clearRect(0, 0, w, h); g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, 66); g.fillStyle = 'rgba(16,26,52,.94)'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#9fc0ff'; g.stroke(); g.fillStyle = '#f2f6ff'; g.font = '600 48px "Avenir Next", "Helvetica Neue", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Revenir au planétarium', w / 2, h / 2 + 2, w - 70); });
  const exitKey = new THREE.Mesh(new THREE.PlaneGeometry(.8, .15), new THREE.MeshBasicMaterial({ map: keyT, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, side: THREE.DoubleSide })); exitKey.name = 'space-exit'; exitKey.renderOrder = 21; exitKey.visible = false; near.add(exitKey); R.keys.push(exitKey);

  /* in and out */
  let out = false, e = 0, since = 0, ahead = 0, sat = null, still = 0, glass = false; const hid = [], _p = new THREE.Vector3(), _w = new THREE.Vector3(), home = new THREE.Vector3(0, 4.4, 0), far = new THREE.Vector3(), mid = new THREE.Vector3(), eye = new THREE.Vector3(), up = new THREE.Vector3();
  const go = st => { out = true; sat = st; since = 0; still = 0; hid.length = 0; for (const o of group.children) if (o !== solar && o !== deep && o !== near && !o.isLight) { hid.push([o, o.visible]); o.visible = false; }
    deep.visible = near.visible = true; near.position.set(st.x, 1.2, st.z); const fx = -Math.sin(st.yaw), fz = -Math.cos(st.yaw); ahead = Math.atan2(fz, fx); deep.position.set(st.x, 1.2, st.z); far.set(st.x + fx * 14, 5.4, st.z + fz * 14); hint.position.set(fx * 2.2, -.62, fz * 2.2); hint.rotation.set(0, st.yaw, 0); };
  const back = () => { if (!out) return; out = false; e = 0; for (const [o, v] of hid) o.visible = v; deep.visible = near.visible = exitKey.visible = false; };
  R.setAdrift(() => out);
  /* what the lab asks of it while you are out there */
  const drift = { get on() { return out; }, get still() { return still; }, moved() { still = 0; }, set glass(v) { glass = v; }, get glass() { return glass; },
    /* p: where your head is, in the world. Never inside a world or the Sun (they are round and soft to the touch), never lost in the dark. */
    keep(p) { for (let i = 0; i < balls.length + 2; i++) { const o = balls[i] || (i === balls.length ? moon : sun), r = o.scale.x / 2 + (o === sun ? .9 : .35); o.getWorldPosition(_w); _p.subVectors(p, _w); const d = _p.length(); if (d < r) { if (d < 1e-4) _p.set(0, 1, 0); p.copy(_w).addScaledVector(_p.normalize(), r); } }
      sun.getWorldPosition(_w); _p.subVectors(p, _w); if (_p.length() > 31) p.copy(_w).addScaledVector(_p.normalize(), 31); return p; },
    back: () => R.riseHere() };
  exitKey.userData = { hover: 0, onSelect: () => { if (out && T.leaveStars) T.leaveStars(drift.back); } };
  R.stops.push(back);
  return { drift, get out() { return out; }, at: i => balls[i].position, size: i => balls[i].scale.x, update(t, dt) {
    const st = R.sitting; if (st && !out) go(st); else if (!st && out) back(); else if (st && out && sat !== st) { back(); go(st); }
    if (out) { since += dt; e = Math.min(1, e + dt / 3.5); hint.material.opacity = Math.max(0, Math.min(1, since - 1.5, (8 - since) / 1.5)); still += dt;
      const want = !glass && since > 3.5 && still > 1.3; if (want && !exitKey.visible) { T.camera.getWorldPosition(_p); T.camera.getWorldDirection(_w); _w.y = 0; if (_w.lengthSq() < .01) _w.set(0, 0, -1); _w.normalize(); exitKey.position.copy(near.worldToLocal(_w.clone().multiplyScalar(1.5).add(_p).setY(_p.y - .5))); exitKey.rotation.set(-.3, Math.atan2(-_w.x, -_w.z), 0, 'YXZ'); } exitKey.visible = want; }
    const k = e * e * (3 - 2 * e), L = (a, b) => a + (b - a) * k; mid.copy(home); if (out) mid.lerp(far, k); time.value = t; fill.value = L(.16, .004); group.updateWorldMatrix(true, false);
    sun.position.copy(mid); sunAt.value.copy(mid).applyMatrix4(group.matrixWorld); corona.position.copy(mid); light.position.copy(mid); const ss = L(.9, 3.1); sun.scale.setScalar(ss); corona.scale.setScalar(ss / .30 * 1.0); T.camera.getWorldPosition(eye); corona.lookAt(eye); if (out) { deep.position.copy(eye); group.worldToLocal(deep.position); }   /* the stars are too far to ever come closer */
    PL.forEach(([, , s, r, sp], i) => { const [S, O, A] = OUT[i], a = out ? ahead + A + since * sp * .035 : t * sp * .25 + i * 1.3, m = balls[i], z = L(s, S), o = L(r * .95, O); m.position.set(mid.x + Math.cos(a) * o, mid.y, mid.z + Math.sin(a) * o); m.scale.set(z, z * (m.userData.flat || 1), z); m.rotation.y = t * (i > 3 && i < 6 ? .07 : .045) + i; const u = m.material.uniforms; u.mid.value.copy(m.position).applyMatrix4(group.matrixWorld);
      const h = halos[i]; if (h) { const hu = h.material.uniforms; h.position.copy(m.position); h.scale.setScalar(z * (1 + hu.thick.value) * 1.02); hu.mid.value.copy(u.mid.value); hu.rad.value = z / 2; } });
    balls[2].material.uniforms.drift.value = t * .0012;
    { const S = balls[5], u = S.material.uniforms, q = ring.material.uniforms; ring.position.copy(S.position); ring.scale.setScalar(S.scale.x); ring.rotation.set(0, 0, OUT[5][3]); ring.rotateX(-Math.PI / 2); up.set(-Math.sin(OUT[5][3]), Math.cos(OUT[5][3]), 0); u.axis.value.copy(up); u.ringR.value = S.scale.x; q.axis.value.copy(up); q.mid.value.copy(u.mid.value); q.rad.value = S.scale.x / 2; }
    const E = balls[2], z = E.scale.x, b = t * L(1, .12) + 2; moon.position.set(E.position.x + Math.cos(b) * z * 1.35, E.position.y + Math.sin(b) * .14 * z, E.position.z + Math.sin(b) * z * 1.35); moon.scale.setScalar(z * .27); } };
}
