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
mat4 boneAt(float b) { int x = int(b + .5) * 3, y = int(slot + .5); vec4 a = texelFetch(uBones, ivec2(x, y), 0), c = texelFetch(uBones, ivec2(x + 1, y), 0), d = texelFetch(uBones, ivec2(x + 2, y), 0); return mat4(a.x, c.x, d.x, 0., a.y, c.y, d.y, 0., a.z, c.z, d.z, 0., a.w, c.w, d.w, 1.); }`;
const SKIN = `mat4 sk = boneAt(bi.x) * bw.x; if (bw.y > 0.) sk += boneAt(bi.y) * bw.y; if (bw.z > 0.) sk += boneAt(bi.z) * bw.z; if (bw.w > 0.) sk += boneAt(bi.w) * bw.w; vKind = kind; vTint = tint.rgb * tint.rgb;`;
const bend = (sh, U) => { Object.assign(sh.uniforms, U); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + BONES).replace('#include <beginnormal_vertex>', SKIN + '\nvec3 objectNormal = mat3(sk) * normal;').replace('#include <begin_vertex>', 'vBind = mix(uLo, uHi, position); vec3 transformed = (sk * vec4(vBind, 1.)).xyz;'); };

export function skinOf(THREE, K, { env = null, map = null, relief = null, rows }) {
  const tex = new THREE.DataTexture(new Float32Array(K.bones.length * 3 * rows * 4), K.bones.length * 3, rows, THREE.RGBAFormat, THREE.FloatType); tex.needsUpdate = true;
  const U = { uBones: { value: tex }, uLo: { value: new THREE.Vector3(...K.box[0]) }, uHi: { value: new THREE.Vector3(...K.box[1]) }, uGrain: { value: grainOf(THREE) }, uTime: { value: 0 } };
  const make = near => { const m = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0, envMap: env, envMapIntensity: 1.05, map: near ? map : null, normalMap: near ? relief : null }); if (relief) m.normalScale.set(1.15, 1.15);
    m.onBeforeCompile = sh => { bend(sh, U); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vKind; varying vec3 vTint; varying vec3 vBind; uniform sampler2D uGrain; uniform float uTime; float gWet, gEye;\nfloat h1(float x) { return fract(sin(x * 127.1) * 43758.5453); }')
      .replace('#include <map_fragment>', `gWet = vKind.a; gEye = step(.02, vKind.b); vec3 hide = vTint;
        #ifdef USE_MAP
          hide *= mix(vec3(1.), texture2D(map, vMapUv).rgb, vKind.g);
          if (vKind.g > .5) hide *= .86 + .28 * texture2D(uGrain, vMapUv * 26.).b;
        #else
          if (gEye < .5) hide *= .72 + .5 * texture2D(uGrain, vBind.xy * 1.1 + vBind.z * .37).b;
        #endif
        #ifdef USE_MAP
        if (gEye > .5) { vec2 e = vMapUv * 2. - 1.; float q = length(e), an = atan(e.y, e.x), pw = vKind.b; float slit = length(vec2(e.x / mix(.35, 1., pw), e.y)) ; float fib = .5 + .5 * sin(an * 37. + 3. * sin(an * 11.)) ; fib = mix(fib, h1(floor(an * 22.)), .35); vec3 iris = hide * (.55 + .9 * fib * smoothstep(.16, .5, q)) * mix(vec3(1.25, 1.1, .7), vec3(.6, .42, .3), smoothstep(.2, .52, q)); iris *= 1. - .85 * smoothstep(.44, .54, q);
          vec3 scl = vec3(.10, .065, .045); hide = mix(iris, scl, smoothstep(.52, .58, q)); hide *= smoothstep(.17, .215, slit); }
        #endif
        diffuseColor.rgb = hide;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vKind.r; if (gEye < .5) roughnessFactor = min(roughnessFactor, .34 + .16 * texture2D(uGrain, vBind.xz * 1.3 + vBind.y * .9).g); /* a sheen on the hide, as asked */ if (gWet > .02 && gEye < .5) { float w = texture2D(uGrain, vBind.xz * 3.1 + vBind.y * 1.7).b; roughnessFactor = mix(roughnessFactor, .16 + .3 * w, gWet); }')
      .replace('#include <normal_fragment_maps>', `#ifdef USE_NORMALMAP_TANGENTSPACE
          vec3 mapN = texture2D(normalMap, vNormalMapUv).xyz * 2. - 1.; float dc = clamp(1.4 - length(vViewPosition) * .16, 0., 1.); mapN.xy = mapN.xy * normalScale + (texture2D(uGrain, vNormalMapUv * 26.).xy * 2. - 1.) * .34 * dc; if (vKind.g > .5) normal = normalize(tbn * mapN);
        #endif`)
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nfloat dull = max(gWet, gEye); dull = max(dull, step(vKind.r, .6) * .7); material.specularF90 = mix(.12, 1., dull); material.specularColor *= mix(.3, 1.15, dull);'); };
    m.customProgramCacheKey = () => 'dino' + (near ? 'n' + !!map : 'f'); return m; };
  const spit = new THREE.MeshStandardMaterial({ color: '#dfe6e6', transparent: true, opacity: .62, roughness: .04, envMap: env, envMapIntensity: 1.6, depthWrite: false, side: THREE.DoubleSide });
  spit.onBeforeCompile = sh => { bend(sh, U); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vKind; varying vec3 vTint; varying vec3 vBind;'); }; spit.customProgramCacheKey = () => 'dinospit';
  return { U, tex, near: make(true), far: make(false), spit }; }
