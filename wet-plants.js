/* ---------------------------------------------------------------------------
   ON THE WATER (Dec 2026): water lilies in the shallows of every lake, in loose
   rafts along the shore, their round pads notched to the middle and a little
   raised at the rim, some turned up by the breeze; white and pink flowers among
   them, open, with pointed petals round a gold heart; and leaves fallen on the
   water, drifting slowly. Pads rock a little on the swell (shader, uT).
   wetPlants(K) -> {} ; uses K.lakes, K.heightAt, C.RY
   --------------------------------------------------------------------------- */
import { petals } from './flower-geo.js';
import { blade } from './flower-geo.js';
import { snowy, season } from './season.js';
import { PHONE } from './lean.js';

export function wetPlants(K) {
  const { THREE, group, low, ticks, C } = K, L = K.lakes; if (!L || !K.heightAt || snowy()) return {}; const lite = low || PHONE, RY = C.RY, W = RY + .02, fall = season() === 'automne';
  let q = 4242; const r = () => (q = (q * 16807) % 2147483647) / 2147483647, pk = a => a[Math.floor(r() * a.length)];
  const U = { value: 0 }, sway = (m, amp) => { m.onBeforeCompile = sh => { sh.uniforms.uT = U; sh.vertexShader = 'uniform float uT;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    #ifdef USE_INSTANCING
      float ph = instanceMatrix[3][0] * .37 + instanceMatrix[3][2] * .29;
    #else
      float ph = 0.;
    #endif
    transformed.y += sin( uT * .9 + ph + position.x * 2. ) * ${amp.toFixed(3)} * length( position.xz );`); }; return m; };
  /* the pad: a disc with a notch to its middle, the rim turned up, veins in its colour */
  const pad = (() => { const seg = lite ? 18 : 28, ring = 4, p = [0, .004, 0], c = [], I = []; const k0 = new THREE.Color('#2f5a22'), k1 = new THREE.Color('#58803a'); c.push(k0.r, k0.g, k0.b);
    for (let j = 1; j <= ring; j++) for (let i = 0; i <= seg; i++) { const a = .16 + i / seg * (6.283 - .32), rr = j / ring * .5, rim = j === ring ? .025 : 0; p.push(Math.cos(a) * rr, rim + rr * rr * .02, Math.sin(a) * rr); const v = (Math.sin(a * 9) * .5 + .5) * .25, cc = k0.clone().lerp(k1, j / ring * .7 + v); c.push(cc.r, cc.g, cc.b); }
    for (let i = 0; i < seg; i++) I.push(0, 1 + i + 1, 1 + i); for (let j = 1; j < ring; j++) for (let i = 0; i < seg; i++) { const a = 1 + (j - 1) * (seg + 1) + i, b = a + seg + 1; I.push(a, a + 1, b, a + 1, b + 1, b); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(I); g.computeVertexNormals(); return g; })();
  const pads = [], flowers = [];
  for (const [lx, lz, rx, rz] of L) for (let f = 0, n = K.rafts || (lite ? 5 : 11); f < n; f++) {   /* rafts along the shore, where it is shallow */
    const a0 = r() * 6.283; let cx = null, cz = null; for (let s = .98; s > .5; s -= .02) { const x = lx + Math.cos(a0) * rx * s, z = lz + Math.sin(a0) * rz * s, h = K.heightAt(x, z); if (h < -.15 && h > -2.6) { cx = x; cz = z; break; } } if (cx === null) continue;
    const m = lite ? 9 : 18 + Math.floor(r() * 16), spread = 2 + r() * 4; for (let i = 0; i < m; i++) { const d = Math.sqrt(r()) * spread, b = r() * 6.283, x = cx + Math.cos(b) * d * 1.6, z = cz + Math.sin(b) * d, h = K.heightAt(x, z); if (h > -.08) continue; const s = .5 + r() * .7 - d / spread * .2; pads.push([x, z, s, r() * 6.283]); if (r() < .14) flowers.push([x + (r() - .5) * .2 * s, z + (r() - .5) * .2 * s, .9 + r() * .4, pk(['#ffffff', '#fff4f0', '#ffb8d0', '#ff8ab8'])]); } }
  if (pads.length) { const m = new THREE.InstancedMesh(pad, sway(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .4, envMap: K.ENV, envMapIntensity: .6, side: THREE.DoubleSide }), .02), pads.length), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), S = new THREE.Vector3();
    pads.forEach(([x, z, s, ry], i) => m.setMatrixAt(i, M.compose(V.set(x, W + .055 + i % 7 * .001, z), Q.setFromEuler(E.set((r() - .5) * .05, ry, (r() - .5) * .05)), S.set(s, s, s)))); m.name = 'lily-pads'; m.raycast = () => {}; group.add(m); }
  if (flowers.length) { const head = petals(THREE, lite ? 12 : 16, .14, .045, .55, { bend: -.2, cup: .3, at: .5, twist: .25, y: .015 }), inner = petals(THREE, 8, .1, .035, .95, { bend: -.3, cup: .3 }), heart = new THREE.SphereGeometry(.03, 8, 6).scale(1, .6, 1).translate(0, .03, 0);
    const mk = (g, mat, col) => { const m = new THREE.InstancedMesh(g, mat, flowers.length), M = new THREE.Matrix4(), c = new THREE.Color(); flowers.forEach(([x, z, s, cc], i) => { m.setMatrixAt(i, M.makeScale(s, s, s).setPosition(x, W + .07, z)); m.setColorAt(i, c.set(col || cc)); }); m.raycast = () => {}; group.add(m); };
    mk(head, new THREE.MeshStandardMaterial({ roughness: .5, side: THREE.DoubleSide, emissive: '#2a2020' })); mk(inner, new THREE.MeshStandardMaterial({ roughness: .5, side: THREE.DoubleSide })); mk(heart, new THREE.MeshStandardMaterial({ roughness: .7 }), '#ffc21a'); }
  /* leaves fallen on the water, drifting round slowly */
  const drift = []; for (const [lx, lz, rx, rz] of L) for (let i = 0, n = lite ? 10 : fall ? 60 : 24; i < n; i++) { const a = r() * 6.283, s = .55 + r() * .4, x = lx + Math.cos(a) * rx * s, z = lz + Math.sin(a) * rz * s; if (K.heightAt(x, z) > -.1) continue; drift.push({ x, z, a: r() * 6.28, v: .04 + r() * .06, w: (r() - .5) * .3, s: .07 + r() * .06, c: fall || r() < .5 ? pk(['#c8501a', '#e0901a', '#a83a1a', '#d8b02a']) : pk(['#6a8a2a', '#8a7a2a']) }); }
  if (drift.length) { const g = blade(THREE, 1, .32, { at: .45, bend: .1, cup: .12, segs: 5, cols: 2 }).rotateX(-Math.PI / 2 + .06).translate(0, 0, .5), m = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ roughness: .7, side: THREE.DoubleSide }), drift.length), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), V = new THREE.Vector3(), S = new THREE.Vector3(), c = new THREE.Color();
    drift.forEach((d, i) => m.setColorAt(i, c.set(d.c))); m.raycast = () => {}; group.add(m); let k = 0;
    ticks.push((t, dt) => { U.value = t; if (++k % 3) return; for (let i = 0; i < drift.length; i++) { const d = drift[i]; d.a += d.w * dt * 3; d.x += Math.cos(d.a) * d.v * dt * 3; d.z += Math.sin(d.a) * d.v * dt * 3; if (K.heightAt(d.x, d.z) > -.08) { d.a += Math.PI; d.x += Math.cos(d.a) * .3; d.z += Math.sin(d.a) * .3; } m.setMatrixAt(i, M.compose(V.set(d.x, W + .06 + Math.sin(t + i) * .004, d.z), Q.setFromAxisAngle(Y, d.a), S.set(d.s, d.s, d.s))); } m.instanceMatrix.needsUpdate = true; }); }
  else ticks.push(t => { U.value = t; });
  return { pads: pads.length, flowers: flowers.length };
}
