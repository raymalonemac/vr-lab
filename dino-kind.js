/* ---------------------------------------------------------------------------
   ONE KIND OF DINOSAUR, DRAWN. The bodies are sculpted and painted beforehand
   (tools/dino) and wait in dino/: one file of points for three distances, and a
   sheet of colour and one of relief. Here: reading them, and the skin.

   All the animals of a kind are drawn together. Each has its line in a little
   table of bones (a texture), worked out by dino-rig.js; the points follow
   their bones on the graphics chip.

   The skin is dry: no shine on it, whatever the light. Only what is wet shines:
   the eyes, the inside of the mouth, the teeth, the strings of spittle.
   --------------------------------------------------------------------------- */
const T = { uint16: Uint16Array, int8: Int8Array, uint8: Uint8Array, uint32: Uint32Array };
export async function readKind(THREE, name, base) {
  const buf = await (await fetch(new URL(name + '.bin', base))).arrayBuffer(), n = new DataView(buf).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), at = 4 + n, geo = {};
  for (const [k, o] of Object.entries(head.lods)) { const g = new THREE.InstancedBufferGeometry();
    for (const key of ['position', 'normal', 'uv', 'bi', 'bw', 'color', 'kind']) { const [off, w, ty] = o[key]; g.setAttribute(key === 'color' ? 'tint' : key, new THREE.BufferAttribute(new T[ty](buf, at + off, o.n * w), w, key !== 'bi')); }
    const [off, len, ty] = o.index; g.setIndex(new THREE.BufferAttribute(new T[ty](buf, at + off, len), 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6); geo[k] = g; }
  return { ...head, geo }; }

/* a fine grain for noses pressed against the hide: one small tile of relief, made once */
let grain = null;
const grainOf = THREE => { if (grain) return grain; const S = 256, n = 340, P = []; let s = 77; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < n; i++) P.push([r() * S, r() * S]); const H = new Float32Array(S * S), cell = 32, B = Array.from({ length: 64 }, () => []); P.forEach((p, i) => B[(p[1] / cell | 0) * 8 + (p[0] / cell | 0)].push(i));
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { let a = 1e9, b = 1e9; const cx = x / cell | 0, cy = y / cell | 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) for (const q of B[((cy + j + 8) % 8) * 8 + (cx + i + 8) % 8]) { let dx = Math.abs(P[q][0] - x), dy = Math.abs(P[q][1] - y); dx = Math.min(dx, S - dx); dy = Math.min(dy, S - dy); const d = Math.hypot(dx, dy); if (d < a) { b = a; a = d; } else if (d < b) b = d; } H[y * S + x] = Math.min(1, (b - a) / 5); }
  const D = new Uint8Array(S * S * 4); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const i = y * S + x, dx = H[y * S + (x + 1) % S] - H[y * S + (x + S - 1) % S], dy = H[((y + 1) % S) * S + x] - H[((y + S - 1) % S) * S + x]; D[i * 4] = 128 - dx * 90; D[i * 4 + 1] = 128 - dy * 90; D[i * 4 + 2] = H[i] * 255; D[i * 4 + 3] = 255; }
  grain = new THREE.DataTexture(D, S, S); grain.wrapS = grain.wrapT = THREE.RepeatWrapping; grain.magFilter = THREE.LinearFilter; grain.minFilter = THREE.LinearMipmapLinearFilter; grain.generateMipmaps = true; grain.anisotropy = 4; grain.needsUpdate = true; return grain; };

const BONES = `
attribute vec4 bi; attribute vec4 bw; attribute vec4 tint; attribute vec4 kind; attribute float slot; uniform highp sampler2D uBones; uniform vec3 uLo, uHi; varying vec4 vKind; varying vec3 vTint; varying vec3 vBind;
uniform float uChest; uniform vec4 uNos; uniform vec3 uNosN; varying float vBr;
mat4 boneAt(float b) { int x = int(b + .5) * 3, y = int(slot + .5); vec4 a = texelFetch(uBones, ivec2(x, y), 0), c = texelFetch(uBones, ivec2(x + 1, y), 0), d = texelFetch(uBones, ivec2(x + 2, y), 0); return mat4(a.x, c.x, d.x, 0., a.y, c.y, d.y, 0., a.z, c.z, d.z, 0., a.w, c.w, d.w, 1.); }`;
const SKIN = `mat4 sk = boneAt(bi.x) * bw.x; if (bw.y > 0.) sk += boneAt(bi.y) * bw.y; if (bw.z > 0.) sk += boneAt(bi.z) * bw.z; if (bw.w > 0.) sk += boneAt(bi.w) * bw.w; vKind = kind; vTint = tint.rgb * tint.rgb; vBr = 0.; if (uChest >= 0.) { mat4 C = boneAt(uChest); vBr = clamp((length(C[1].xyz) / max(length(C[0].xyz), 1e-5) - 1.) / .014, -1., 3.); }`;
const bend = (sh, U) => { Object.assign(sh.uniforms, U); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + BONES).replace('#include <beginnormal_vertex>', SKIN + '\nvec3 objectNormal = mat3(sk) * normal;').replace('#include <begin_vertex>', 'vBind = mix(uLo, uHi, position); if (uNos.w > 0.) { /* the nostrils: a hollow, and a rim that flares with each breath */ vec3 dn = vec3(vBind.xy, abs(vBind.z)) - uNos.xyz; float off = dot(dn, uNosN), fl = smoothstep(-.3, 1.2, vBr); vec3 dp = dn - uNosN * off; float d = length(dp / vec3(1.5, 1., 1.)) / (uNos.w * (1. + .45 * fl)); float near = 1. - smoothstep(.8, 1.6, abs(off) / uNos.w); vBind += sign(vBind.z + 1e-6) * vec3(0., 0., 0.) + (vBind.z < 0. ? vec3(1., 1., -1.) : vec3(1.)) * uNosN * uNos.w * near * (-.15 * (1. - smoothstep(.3, .95, d)) + (.12 + .22 * fl) * smoothstep(.7, 1., d) * (1. - smoothstep(1., 1.7, d))); } vec3 transformed = (sk * vec4(vBind, 1.)).xyz;'); };

/* where the nostrils are: on the snout, a little back from its tip, up on its side; and the chest bone, whose swell is the breath */
/* (worked out once for each kind: its second skin, when the photographs arrive, takes the same nostrils and never reads the shape again) */
const nosOf = (THREE, K) => K._nos || (K._nos = nosOf0(THREE, K));
function nosOf0(THREE, K) { const ch = K.bones.findIndex(b => b[0] === 'chest'), U = { uChest: { value: ch }, uNos: { value: new THREE.Vector4() }, uNosN: { value: new THREE.Vector3(0, .5, .87) } }, m = K.meta, g = K.geo && (K.geo['0'] || K.geo[0]);
  if (!g || !m || !m.eye || !m.snout || K.name === 'os') return U; const P = g.attributes.position, N = g.attributes.normal, Kd = g.attributes.kind, [lo, hi] = K.box, E = m.eye.p, S = m.snout, L = Math.hypot(S[0] - E[0], S[1] - E[1]), nx = S[0] - .13 * L; const pick = []; let yc = 0;
  for (let i = 0; i < P.count; i++) { const x = lo[0] + (hi[0] - lo[0]) * P.getX(i), z = lo[2] + (hi[2] - lo[2]) * P.getZ(i); if (Math.abs(x - nx) < .03 * L && z > 0 && Kd.getZ(i) < .01) { const y = lo[1] + (hi[1] - lo[1]) * P.getY(i); pick.push([x, y, z, i]); yc += y; } }
  if (!pick.length) return U; yc /= pick.length; let best = pick[0], bs = -1e9; for (const p of pick) { const sc = (p[1] - yc) * .55 + p[2] * .85; if (sc > bs) { bs = sc; best = p; } }
  U.uNos.value.set(best[0], best[1], best[2], .036 * L * (L < .7 ? 1.3 : 1)); U.uNosN.value.set(N.getX(best[3]), N.getY(best[3]), N.getZ(best[3])).normalize(); return U; }

export function skinOf(THREE, K, { env = null, map = null, relief = null, rows }) {
  const tex = new THREE.DataTexture(new Float32Array(K.bones.length * 3 * rows * 4), K.bones.length * 3, rows, THREE.RGBAFormat, THREE.FloatType); tex.needsUpdate = true;
  const U = { uBones: { value: tex }, uLo: { value: new THREE.Vector3(...K.box[0]) }, uHi: { value: new THREE.Vector3(...K.box[1]) }, uGrain: { value: grainOf(THREE) }, uTime: { value: 0 }, ...nosOf(THREE, K) };
  const make = near => { const m = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0, envMap: env, envMapIntensity: 1.05, map: near ? map : null, normalMap: near ? relief : null }); if (relief) m.normalScale.set(1.15, 1.15);
    m.onBeforeCompile = sh => { bend(sh, U); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vKind; varying vec3 vTint; varying vec3 vBind; uniform sampler2D uGrain; uniform float uTime; float gWet, gEye, gNosH = 0., gHo = 0.; varying float vBr; uniform vec4 uNos; uniform vec3 uNosN;\nfloat h1(float x) { return fract(sin(x * 127.1) * 43758.5453); }\nfloat h2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float vn2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1., 0.)), f.x), mix(h2(i + vec2(0., 1.)), h2(i + 1.), f.x), f.y); }')
      .replace('#include <map_fragment>', `gWet = vKind.a; gEye = step(.02, vKind.b); vec3 hide = vTint;
        #ifdef USE_MAP
          hide *= mix(vec3(1.), texture2D(map, vMapUv).rgb, vKind.g);
          if (vKind.g > .5) hide *= .86 + .28 * texture2D(uGrain, vMapUv * 26.).b;
        #else
          if (gEye < .5) hide *= .72 + .5 * texture2D(uGrain, vBind.xy * 1.1 + vBind.z * .37).b;
        #endif
        #ifdef USE_MAP
        if (gEye > .5) { /* a real eye: fibres, a collarette, crypts, a dark limbal ring; round it, a wet white with red veins */
          vec2 e = vMapUv * 2. - 1.; float q = length(e), an = atan(e.y, e.x), u = an / 6.2832 + .5, pw = vKind.b, rq = q / .52;
          float slit = length(vec2(e.x / mix(.35, 1., pw), e.y)), n1 = vn2(vec2(u * 24., q * 5.)) * .6 + vn2(vec2(u * 60., q * 12.)) * .4, n2 = vn2(vec2(u * 70. + n1 * 3., q * 9.));
          float fib = .5 + .5 * sin(an * 61. + n1 * 7. + q * 9.); fib = mix(fib, h1(floor(an * 48. + n2 * 3.)), .3);
          vec3 iris = mix(hide * vec3(1.5, 1.22, .62), hide * vec3(.5, .3, .16), smoothstep(.3, 1., rq) * (.55 + .45 * n1)); iris *= .5 + .8 * fib * (.65 + .35 * n2);
          iris += hide * vec3(.55, .38, .12) * exp(-pow((rq - .44 - .06 * sin(an * 9. + n1 * 5.)) / .07, 2.));
          iris *= 1. - .6 * smoothstep(.55, .8, n2) * smoothstep(.5, .62, rq) * (1. - smoothstep(.85, .9, rq));
          iris += vec3(.05, .09, .04) * smoothstep(.6, .95, n1) * smoothstep(.6, .9, rq);
          iris *= 1. - .92 * smoothstep(.8, 1.02, rq);
          float vn = 0.; for (int k = 0; k < 3; k++) { float fk = float(k), w = fract(u * (7. + fk * 9.) + .2 * sin(q * (7. + fk * 5.) + fk * 3.) + .1 * vn2(vec2(u * 30. + fk * 7., q * 6.))) - .5;
            vn = max(vn, (1. - smoothstep(.0, .05 + .05 * q - fk * .012, abs(w))) * smoothstep(.62 + fk * .07, .98, q) * (.95 / (1. + fk * .6))); }
          vec3 scl = mix(vec3(.24, .18, .12), vec3(.3, .17, .14), n1) * (1. - .75 * smoothstep(.72, 1., q)); scl = mix(scl, vec3(.3, .02, .015), min(1., vn * 1.3)); scl = mix(scl, scl * vec3(1.25, .8, .75), smoothstep(.7, 1., q));
          hide = mix(iris, scl, smoothstep(.52, .56, q)); hide = mix(vec3(.006, .004, .004), hide, smoothstep(.16, .22, slit)); hide *= 1. + .18 * (1. - smoothstep(.0, .25, slit)) * 0.; }
        #endif
        if (uNos.w > 0. && gEye < .5) { vec3 dn = vec3(vBind.xy, abs(vBind.z)) - uNos.xyz; float off = dot(dn, uNosN), fl = smoothstep(-.3, 1.2, vBr); vec3 dp = dn - uNosN * off; float d = length(dp / vec3(1.5, 1., 1.)) / (uNos.w * (1. + .45 * fl)), near = 1. - smoothstep(.8, 1.6, abs(off) / uNos.w), ho = near * (1. - smoothstep(.42, .78, d)); gHo = ho;
          hide = mix(hide, vec3(.03, .012, .01) * (.3 + 1.2 * smoothstep(.1, .75, d)), ho); hide *= 1. - near * .3 * smoothstep(.55, .8, d) * (1. - smoothstep(.85, 1.15, d)); gNosH = near * uNos.w * .6 * (-(1. - smoothstep(.3, .85, d)) + (.35 + .4 * fl) * smoothstep(.7, 1., d) * (1. - smoothstep(1., 1.7, d))); }
        diffuseColor.rgb = hide;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vKind.r; if (gEye < .5) roughnessFactor = min(roughnessFactor, .34 + .16 * texture2D(uGrain, vBind.xz * 1.3 + vBind.y * .9).g); /* a sheen on the hide, as asked */ if (gWet > .02 && gEye < .5) { float w = texture2D(uGrain, vBind.xz * 3.1 + vBind.y * 1.7).b; roughnessFactor = mix(roughnessFactor, .16 + .3 * w, gWet); } roughnessFactor = mix(roughnessFactor, 1., gHo);')
      .replace('#include <normal_fragment_maps>', `#ifdef USE_NORMALMAP_TANGENTSPACE
          vec3 mapN = texture2D(normalMap, vNormalMapUv).xyz * 2. - 1.; float dc = clamp(1.4 - length(vViewPosition) * .16, 0., 1.); mapN.xy = mapN.xy * normalScale + (texture2D(uGrain, vNormalMapUv * 26.).xy * 2. - 1.) * .34 * dc; if (vKind.g > .5) normal = normalize(tbn * mapN);
        #endif
        normal = normalize(mix(normal, nonPerturbedNormal, gHo));
        if (gNosH != 0. || uNos.w > 0.) { vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition), r1 = cross(py, normal), r2 = cross(normal, px); float det = dot(px, r1); vec3 gg = sign(det) * (dFdx(gNosH) * r1 + dFdy(gNosH) * r2); normal = normalize(abs(det) * normal - gg); }`)
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nfloat dull = max(gWet, gEye); dull = max(dull, step(vKind.r, .6) * .7); material.specularF90 = mix(.12, 1., dull); material.specularColor *= mix(.3, 1.15, dull) * (1. - .85 * gHo);'); };
    m.customProgramCacheKey = () => 'dino' + (near ? 'n' + !!map : 'f'); return m; };
  const spit = new THREE.MeshStandardMaterial({ color: '#dfe6e6', transparent: true, opacity: .62, roughness: .04, envMap: env, envMapIntensity: 1.6, depthWrite: false, side: THREE.DoubleSide });
  spit.onBeforeCompile = sh => { bend(sh, U); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vKind; varying vec3 vTint; varying vec3 vBind;'); }; spit.customProgramCacheKey = () => 'dinospit';
  return { U, tex, near: make(true), far: make(false), spit }; }
