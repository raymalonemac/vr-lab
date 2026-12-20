/* ---------------------------------------------------------------------------
   HOW WINTER LOOKS in the lab, everywhere outside. Learnt from a Christmas
   picture that moves: a soft teal sky heavy with snow, no hard sun; big slow
   flakes, near ones large and soft, far ones a fine veil, all swaying on the
   same light air; windows and lamps warm and lit at any hour; deep reds,
   greens and golds; ice that holds the lights in long trembling streaks.

     winterSky(THREE, w)        the day's sky, painted
     NIGHT                      the stops of the night's
     snowfall(K)                the flakes round you (shader, nothing per frame)
     bows(K, at)                red bows on the street's lamp posts
     rich(THREE)                colours a little fuller, in every material
   --------------------------------------------------------------------------- */
import { snowy } from './season.js';
import { PHONE, OLD, FLAT } from './lean.js';
export const NIGHT = ['#04121b', '#08222e', '#12394a', '#23505e', '#4a6266'];
/* called once, before any material is compiled */
export const rich = THREE => { if (!snowy()) return; const C = THREE.ShaderChunk; if (C.tonemapping_fragment.includes('fuller')) return; C.tonemapping_fragment += '\n{ /* fuller */ float lum_ = dot( gl_FragColor.rgb, vec3( .2126, .7152, .0722 ) ); gl_FragColor.rgb = max( vec3( 0. ), mix( vec3( lum_ ), gl_FragColor.rgb, 1.15 ) ); }'; };

export function winterSky(THREE, W) { const H = W / 2, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'); let s = 77; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const q = g.createLinearGradient(0, 0, 0, H / 2); for (const [k, c] of [[0, '#1f6377'], [.3, '#34808f'], [.6, '#5a9ea9'], [.82, '#8dbfc5'], [.95, '#c4dad8'], [1, '#e4e2d8']]) q.addColorStop(k, c); g.fillStyle = q; g.fillRect(0, 0, W, H / 2); g.fillStyle = '#e4e6e2'; g.fillRect(0, H / 2, W, H / 2);
  /* soft washes of cloud, wide and low, wrapped round the seam */
  for (let i = 0; i < (FLAT ? 110 : 260); i++) { const v = Math.pow(r(), .7), x = r() * W, y = H / 2 * (.12 + v * .86), R = W * (.02 + r() * .07) * (1.2 - v * .5), pale = r() < .62, a = .05 + r() * .10, c = pale ? '238,244,242' : v > .7 ? '196,186,196' : '52,118,134'; for (const o of [-W, 0, W]) { if (x + o < -R * 3 || x + o > W + R * 3) continue; g.save(); g.translate(x + o, y); g.scale(2.6, .62); const k = g.createRadialGradient(0, 0, 0, 0, 0, R); k.addColorStop(0, `rgba(${c},${a})`); k.addColorStop(.5, `rgba(${c},${a * .55})`); k.addColorStop(1, `rgba(${c},0)`); g.fillStyle = k; g.fillRect(-R, -R, R * 2, R * 2); g.restore(); } }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; return t; }

/* the flakes: two boxes that travel with you, a near one and a deep one. Each flake keeps its own place in the world; the box only
   decides which of its copies you see, so they do not follow your head. */
export function snowfall(K) { const { THREE, group, camera, ticks, low, renderer } = K, root = new THREE.Group(); root.name = 'city-air'; group.add(root);
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 64; { const g = cv.getContext('2d'); let s = 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let k = 0; k < 4; k++) for (let i = 0; i < (k ? 5 + k : 1); i++) { const a = r() * 6.3, d = k ? r() * 9 : 0, R = k ? 10 + r() * 9 : 27, x = k * 64 + 32 + Math.cos(a) * d, y = 32 + Math.sin(a) * d, q = g.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.45, 'rgba(255,255,255,.82)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(k * 64, 0, 64, 64); } }
  const map = new THREE.CanvasTexture(cv), U = { t: { value: 0 }, eye: { value: new THREE.Vector3() }, px: { value: 400 }, lit: { value: 1 }, map: { value: map } }, all = [];
  for (const [N, box, s0, s1, v0, v1, a] of FLAT ? [[300, 18, .03, .13, .75, 1.3, 1], [350, 40, .07, .2, .9, 1.5, .9]] : low ? [[900, 18, .03, .13, .75, 1.3, 1], [900, 40, .07, .2, .9, 1.5, .9]] : PHONE ? [[1800, 18, .03, .13, .75, 1.3, 1], [2400, 36, .05, .18, .9, 1.5, .95], [2000, 70, .10, .30, 1.2, 2, .9]] : [[3800, 20, .028, .13, .75, 1.3, 1], [6000, 40, .05, .19, .9, 1.5, .95], [5600, 76, .09, .30, 1.2, 2, .92]]) { const p = new Float32Array(N * 3), q = new Float32Array(N * 4); for (let i = 0; i < N; i++) { p.set([Math.random() * box, Math.random() * box, Math.random() * box], i * 3); const big = Math.pow(Math.random(), 2.6); q.set([s0 + (s1 - s0) * big, v0 + (v1 - v0) * (.35 * Math.random() + .65 * big), Math.random() * 6.28, Math.floor(Math.random() * 4)], i * 4); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('q', new THREE.BufferAttribute(q, 4));
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...U, box: { value: box }, a: { value: a } }, vertexShader: `attribute vec4 q; uniform float t, px, box; uniform vec3 eye; varying float vA, vK; void main() { vec3 p = position; p.y -= q.y * t; p.x += .32 * t + sin(t * (.5 + fract(q.z) * .5) + q.z) * .35 + sin(t * 1.7 + q.z * 3.) * .07; p.z += .12 * t + cos(t * (.42 + fract(q.z * 3.) * .4) + q.z) * .32; vec3 d = mod(p - eye, box) - box * .5; vec4 v = viewMatrix * vec4(eye + d, 1.); gl_Position = projectionMatrix * v; float far = length(d); vA = smoothstep(box * .5, box * .36, far) * smoothstep(.25, .9, far); vK = q.w; gl_PointSize = clamp(q.x * px * projectionMatrix[1][1] / max(.1, -v.z), 1.2, px * .07); }`,
      fragmentShader: `uniform sampler2D map; uniform float lit, a; varying float vA, vK; void main() { float k = texture2D(map, vec2((gl_PointCoord.x * .96 + .02 + vK) / 4., gl_PointCoord.y)).a * vA * a; if (k < .01) discard; gl_FragColor = vec4(mix(vec3(.62, .74, .86), vec3(1.), lit), k); }` });
    const pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.raycast = () => {}; pts.renderOrder = 6; root.add(pts); all.push(pts); }
  const size = new THREE.Vector2(), xr = () => renderer.xr && renderer.xr.isPresenting; let from = 0;
  ticks.push(t => { if (!from || t < from) from = t; U.t.value = (t - from) % 4000; camera.getWorldPosition(U.eye.value); U.lit.value = !K.isDay || K.isDay() ? 1 : .55; if (xr()) U.px.value = low ? 900 : 1000; else { renderer.getDrawingBufferSize(size); U.px.value = size.y * .5; } });
  return root; }

/* a bow with two loops, a knot and long tails, tied to a post: list = [[x, y, z, yaw, size]] */
export function bows(K, list) { if (!list.length) return; const { THREE, group, ENV } = K, parts = [], add = (g, c, x = 0, y = 0, z = 0, rz = 0, s = [1, 1, 1]) => { const n = g.index ? g.toNonIndexed() : g; n.scale(...s).rotateZ(rz).translate(x, y, z); parts.push([n, new THREE.Color(c)]); };
  for (const e of [-1, 1]) { add(new THREE.SphereGeometry(.2, 18, 12), '#a8141f', e * .23, .02, 0, e * .35, [1.15, .68, .42]); add(new THREE.SphereGeometry(.08, 12, 8), '#5f0a11', e * .33, .05, .055, e * .35, [1, .6, .4]); const p = [], T = i => { const u = i / 10; return [e * (.05 + .28 * u + .04 * Math.sin(u * 7)), -.06 - 1.3 * u, .02 + .07 * Math.sin(u * 8 + e)]; }; for (let i = 0; i < 10; i++) { const A = T(i), B = T(i + 1), h = .075; p.push(A[0] - h, A[1], A[2], B[0] - h, B[1], B[2], B[0] + h, B[1], B[2], A[0] - h, A[1], A[2], B[0] + h, B[1], B[2], A[0] + h, A[1], A[2]); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); add(g, '#98121c'); } add(new THREE.SphereGeometry(.085, 14, 10), '#c01c28', 0, 0, .06);
  const P = [], N = [], C = []; for (const [g, c] of parts) { P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); for (let i = 0; i < g.attributes.position.count; i++) C.push(c.r, c.g, c.b); } const g = new THREE.BufferGeometry(); for (const [k, a] of [['position', P], ['normal', N], ['color', C]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, 3));
  const im = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .55, side: THREE.DoubleSide, envMap: ENV, envMapIntensity: .6 }), list.length), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0); list.forEach(([x, y, z, a, s = 1], i) => im.setMatrixAt(i, M.compose(V.set(x, y, z), Q.setFromAxisAngle(Y, a), S.setScalar(s)))); im.frustumCulled = false; im.name = 'bows'; group.add(im); return im; }
