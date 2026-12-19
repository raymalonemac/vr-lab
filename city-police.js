/* ---------------------------------------------------------------------------
   DOWNTOWN — the police.

   Three pints and then a hand on the car's door, or the drone's: sirens. Three
   cars come down the street, the traffic makes way, five officers get out and
   stand round you, one of them has a word, and it is two minutes in the cell
   (prison-vr.js). Nobody is rough and nobody shouts: it is a lesson, and a joke.

   K.police.arrest()   starts it;  .busy  while it lasts;  .reset()  puts it all away
   --------------------------------------------------------------------------- */
import { carSkin } from './car-skin.js';
import { block } from './soft.js';
import { BEACON } from './beacon.js';
import { crowd } from './people/crowd.js';

/* a patrol car, smooth all round: forward is +x, wheels on y 0 */
export function policeCar(THREE, ENV, low) {
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), ONE = new THREE.Vector3(1, 1, 1);
  const bag = () => { const p = [], n = [], c = [], col = new THREE.Color(); return {
    add(g, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) { g = g.index ? g.toNonIndexed() : g; g.applyMatrix4(M.compose(V.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), ONE)); col.set(color); const P = g.attributes.position.array, N = g.attributes.normal.array; for (let i = 0; i < P.length; i += 3) { p.push(P[i], P[i + 1], P[i + 2]); n.push(N[i], N[i + 1], N[i + 2]); c.push(col.r, col.g, col.b); } return this; },
    done() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); return g; } }; };
  const SEG = low ? 2 : 5, CV = low ? 5 : 12;
  const ext = (s, w, b, taper = 0, y0 = 0) => { const g = new THREE.ExtrudeGeometry(s, { depth: w - b * 2, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: SEG, curveSegments: CV }); g.translate(0, 0, -(w - b * 2) / 2); if (taper) { const a = g.attributes.position; for (let i = 0; i < a.count; i++) a.setZ(i, a.getZ(i) * (1 - Math.max(0, a.getY(i) - y0) * taper)); g.computeVertexNormals(); } return g; };
  const rbox = (w, h, d, r) => { const s = new THREE.Shape(), x = w / 2, y = h / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y); return ext(s, d, Math.min(r, d * .4) * .6); };
  const WHITE = '#f3f5f7', FA = 1.42, BA = -1.42, AR = .4;
  /* the body, in one sweep from bumper to bumper, the wheel arches cut out of it */
  const b = new THREE.Shape(); b.moveTo(-2.36, .36); b.quadraticCurveTo(-2.44, .62, -2.4, .84); b.quadraticCurveTo(-2.36, .98, -2.1, 1.0); b.bezierCurveTo(-1.2, 1.03, .2, 1.02, .95, .98); b.bezierCurveTo(1.6, .93, 2.15, .86, 2.32, .72); b.quadraticCurveTo(2.44, .6, 2.38, .32); b.quadraticCurveTo(2.36, .25, 2.2, .25);
  b.lineTo(FA + AR, .25); b.absarc(FA, .34, AR, -.22, Math.PI + .22, false); b.lineTo(BA + AR, .25); b.absarc(BA, .34, AR, -.22, Math.PI + .22, false); b.lineTo(-2.2, .25); b.quadraticCurveTo(-2.36, .25, -2.36, .36);
  const c = new THREE.Shape(); c.moveTo(-1.98, .96); c.bezierCurveTo(-1.6, 1.16, -1.25, 1.42, -.75, 1.47); c.bezierCurveTo(-.3, 1.5, .1, 1.49, .35, 1.43); c.bezierCurveTo(.7, 1.32, 1.0, 1.12, 1.22, .95); c.lineTo(-1.98, .96);
  const r = new THREE.Shape(); r.moveTo(-1.02, 1.425); r.bezierCurveTo(-.6, 1.52, .1, 1.52, .42, 1.425); r.lineTo(.3, 1.4); r.lineTo(-.9, 1.4); r.lineTo(-1.02, 1.425);
  const paint = bag().add(ext(b, 1.86, .13), WHITE).add(ext(r, 1.44, .04), WHITE), dark = bag(), lamp = bag(), glass = bag().add(ext(c, 1.64, .1, .42, .96), '#10151c');
  for (const s of [-1, 1]) {
    paint.add(rbox(.2, .13, .16, .05), WHITE, .92, 1.06, s * .98);                                                                  /* mirrors */
    const pil = (x0, y0, x1, y1, w) => { const L = Math.hypot(x1 - x0, y1 - y0); paint.add(new THREE.CylinderGeometry(w, w, L, 8), WHITE, (x0 + x1) / 2, (y0 + y1) / 2, s * (.8 - ((y0 + y1) / 2 - .96) * .34), s * -.33, 0, Math.atan2(x0 - x1, y1 - y0)); };
    pil(1.12, .98, .42, 1.41, .035); pil(-.28, .98, -.3, 1.46, .04); pil(-1.84, .99, -.95, 1.43, .05);
    for (const x of [1.0, -.3, -1.12]) dark.add(block(THREE, .012, .5, .004), '#8a9098', x, .68, s * .9305); for (const x of [.55, -.72]) dark.add(rbox(.2, .035, .03, .015), '#c9ced6', x - .1, .84, s * .94);   /* door lines and handles */
    for (const x of [FA, BA]) { dark.add(new THREE.TorusGeometry(.265, .085, low ? 8 : 14, low ? 18 : 34), '#141416', x, .345, s * .83); dark.add(new THREE.CylinderGeometry(.25, .25, .15, low ? 18 : 30), '#26282c', x, .345, s * .8, Math.PI / 2); dark.add(new THREE.TorusGeometry(.2, .018, 6, low ? 18 : 30), '#c9ced6', x, .345, s * .885);
      for (let k = 0; k < 5; k++) { const a = k * Math.PI * .4; dark.add(rbox(.2, .045, .03, .015), '#c9ced6', x + Math.cos(a) * .1, .345 + Math.sin(a) * .1, s * .888, 0, 0, a); } dark.add(new THREE.SphereGeometry(.045, 12, 8), '#e8ebee', x, .345, s * .885); }
    lamp.add(rbox(.1, .13, .4, .05), '#fff6dc', 2.32, .72, s * .62); lamp.add(rbox(.07, .12, .42, .04), '#ff2416', -2.41, .82, s * .62); lamp.add(rbox(.04, .05, .14, .02), '#ffb43a', 2.4, .45, s * .7);
  }
  dark.add(rbox(.06, .17, .78, .05), '#15171b', 2.385, .6, 0); for (let i = 0; i < 4; i++) dark.add(block(THREE, .02, .012, .74), '#9aa1a9', 2.418, .545 + i * .036, 0);   /* the grille */
  for (const s of [-.34, .34]) dark.add(rbox(.07, .42, .06, .025), '#1c1e22', 2.48, .52, s); dark.add(rbox(.06, .06, 1.1, .025), '#1c1e22', 2.49, .62, 0);                                  /* the push bar */
  dark.add(rbox(1.0, .1, 1.5, .04), '#1a1c20', -.02, .24, 0); dark.add(rbox(.3, .05, 1.22, .02), '#1c1e22', -.22, 1.52, 0); dark.add(new THREE.CylinderGeometry(.008, .012, .5, 6), '#1c1e22', -1.5, 1.4, .3, 0, 0, .25);
  for (const x of [2.425, -2.455]) dark.add(block(THREE, .012, .12, .32), '#e9edf1', x, x > 0 ? .4 : .55, 0);
  const bar = s => bag().add(rbox(.26, .11, .56, .045), '#ffffff', -.22, 1.595, s * .3).done();
  /* its livery: one sheet for each side */
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 256; { const g = cv.getContext('2d'); g.clearRect(0, 0, 1024, 256); g.fillStyle = '#123a8c'; g.beginPath(); g.moveTo(0, 176); g.lineTo(1024, 136); g.lineTo(1024, 168); g.lineTo(0, 216); g.fill(); g.fillStyle = '#e9b81f'; g.beginPath(); g.moveTo(0, 222); g.lineTo(1024, 174); g.lineTo(1024, 184); g.lineTo(0, 236); g.fill();
    g.fillStyle = '#123a8c'; g.font = '900 italic 128px "Arial Black", Impact, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('POLICE', 520, 82, 560); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const G = { paint: paint.done(), dark: dark.done(), glass: glass.done(), lamp: lamp.done(), L: bar(-1), R: bar(1), side: new THREE.PlaneGeometry(1.96, .49) };
  const std = o => new THREE.MeshStandardMaterial({ vertexColors: true, envMap: ENV, ...o });
  const mat = { paint: carSkin(std({}), { dirt: .5 }), dark: std({ roughness: .45, metalness: .4, envMapIntensity: .6 }), glass: std({ roughness: .06, metalness: .6, envMapIntensity: 1.3 }), lamp: new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }), side: new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: .4, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }) };
  return () => { const g = new THREE.Group(), red = new THREE.MeshBasicMaterial({ color: '#ff1c1c', toneMapped: false }), blue = new THREE.MeshBasicMaterial({ color: '#2a5cff', toneMapped: false });
    for (const k of ['paint', 'dark', 'glass', 'lamp']) g.add(new THREE.Mesh(G[k], mat[k])); g.add(new THREE.Mesh(G.L, red), new THREE.Mesh(G.R, blue)); for (const s of [-1, 1]) { const d = new THREE.Mesh(G.side, mat.side); d.position.set(0, .66, s * .934); if (s < 0) d.rotation.y = Math.PI; g.add(d); }
    return { g, red, blue }; };
}

export function cityPolice(K) {
  const { THREE, group, camera, low, ticks, ENV, solids, C, alley, tex } = K, { RY, CX, CH, HALF } = C, half = HALF || 9.4;
  const folk = crowd({ THREE, parent: group, camera, low }); let S = null, make = null, kit = null;
  const hAt = (x, z) => (K.townRect && x > K.townRect.x0 && x < K.townRect.x1 && z > K.townRect.z0 && z < K.townRect.z1) || !K.heightAt ? 0 : K.heightAt(x, z) + .02;
  const step = (x, z) => { const t = !K.townRect || (x > K.townRect.x0 && x < K.townRect.x1 && z > K.townRect.z0 && z < K.townRect.z1); return !t ? RY + hAt(x, z) : Math.abs(z) < C.RW || CX.some(c => Math.abs(x - c) < CH) ? RY : 0; };   /* the road is a kerb lower than the sidewalk */
  const cam = new THREE.Vector3(), dir = new THREE.Vector3(), xr = () => !!(K.renderer && K.renderer.xr && K.renderer.xr.isPresenting);
  const glowT = tex(64, 64, (g, w) => { const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.3, 'rgba(255,255,255,.4)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); });
  const garage = () => { if (kit) return kit; make = policeCar(THREE, ENV, low); return kit = [0, 1, 2].map(() => { const c = make(); c.g.visible = false; group.add(c.g); const gl = (col, z) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color: col, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false })); s.position.set(-.22, 1.62, z); s.scale.setScalar(1.7); c.g.add(s); return s; }; c.gr = gl('#ff3030', -.3); c.gb = gl('#3a6cff', .3);
      const pl = new THREE.Mesh(new THREE.PlaneGeometry(9, 9).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: glowT, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -12 })); pl.position.y = .03; pl.renderOrder = 2; c.g.add(pl); c.pool = pl; return c; }); };
  /* ---- the siren ---- */
  let horn = null; const siren = { on() { try { const ac = globalThis.__vrlabAC || (globalThis.__vrlabAC = new (window.AudioContext || window.webkitAudioContext)()); if (ac.state === 'suspended') ac.resume(); const g = ac.createGain(), f = ac.createBiquadFilter(), o = ac.createOscillator(), l = ac.createOscillator(), d = ac.createGain(); f.type = 'lowpass'; f.frequency.value = 1500; o.type = 'sawtooth'; o.frequency.value = 780; l.type = 'triangle'; l.frequency.value = .42; d.gain.value = 320; l.connect(d).connect(o.frequency); o.connect(f).connect(g).connect(ac.destination); g.gain.value = 0; o.start(); l.start(); horn = { ac, g, o, l }; } catch (_) { horn = null; } },
    vol(v) { if (horn) horn.g.gain.setTargetAtTime(v, horn.ac.currentTime, .15); }, off() { if (!horn) return; const h = horn; horn = null; h.g.gain.setTargetAtTime(0, h.ac.currentTime, .12); h.o.stop(h.ac.currentTime + .8); h.l.stop(h.ac.currentTime + .8); } };

  /* ---- where everybody goes ---- */
  const plan = () => { camera.getWorldPosition(cam); group.worldToLocal(cam); const px = cam.x, pz = cam.z; let O, a, n;
    const cx = CX.find(x => Math.abs(px - x) < CH + 4), town = !K.townRect || (px > K.townRect.x0 && px < K.townRect.x1 && pz > K.townRect.z0 && pz < K.townRect.z1), lane = alley && px > alley.x0 - .5 && px < alley.x1 + .5;
    if (town && cx !== undefined && Math.abs(pz) > half + 1 && !lane) { O = [cx, pz]; a = [0, 1]; n = [px >= cx ? 1 : -1, 0]; }
    else if (town) { O = [px, 0]; a = [1, 0]; n = [0, pz >= 0 ? 1 : -1]; }
    else { camera.getWorldDirection(dir); const l = Math.hypot(dir.x, dir.z) || 1; n = [-dir.x / l, -dir.z / l]; a = [-n[1], n[0]]; O = [px - n[0] * 7, pz - n[1] * 7]; }
    const at = (u, w) => [O[0] + a[0] * u + n[0] * w, O[1] + a[1] * u + n[1] * w], yawOf = (x, z) => Math.atan2(-z, x), far = town ? 78 : 46;
    /* [side it comes from, where it stops along the street, how far over to your side, turned how much] */
    const cars = [[-1, -5.9, 1.9, .42], [1, 5.9, 1.9, .42], [-1, -.2, -1.1, .12]].map(([s, u, w, turn], i) => ({ s, u, w, turn, from: s * (far + i * 7), late: i * .5, at, a, n }));
    for (const c of cars) { const p = at(c.u, c.w), k = -c.s, fx = a[0] * k * Math.cos(c.turn) + n[0] * Math.sin(c.turn), fz = a[1] * k * Math.cos(c.turn) + n[1] * Math.sin(c.turn); c.end = { x: p[0], z: p[1], yaw: yawOf(fx, fz) }; c.go = yawOf(a[0] * k, a[1] * k); }
    return { px, pz, O, a, n, at, cars, town, t: 0, st: 0, cops: [] }; };
  /* the ground round you, in little squares: what can be walked on */
  const N = 120, CELL = .3; const walk = s => { const x0 = s.px - N * CELL / 2, z0 = s.pz - N * CELL / 2, shut = new Uint8Array(N * N), put = (cx, cz, yaw, hl, hw) => { const co = Math.cos(yaw), si = Math.sin(yaw), R = Math.hypot(hl, hw); for (let j = Math.max(0, Math.floor((cz - R - z0) / CELL)); j < Math.min(N, (cz + R - z0) / CELL + 1); j++) for (let i = Math.max(0, Math.floor((cx - R - x0) / CELL)); i < Math.min(N, (cx + R - x0) / CELL + 1); i++) { const dx = x0 + (i + .5) * CELL - cx, dz = z0 + (j + .5) * CELL - cz; if (Math.abs(dx * co - dz * si) < hl && Math.abs(dx * si + dz * co) < hw) shut[j * N + i] = 1; } };
    const G = .28; for (const b of solids) put((b[0] + b[1]) / 2, (b[2] + b[3]) / 2, 0, (b[1] - b[0]) / 2 + G, (b[3] - b[2]) / 2 + G);
    for (const p of (K.traffic ? K.traffic.parked : [])) put(p.x, p.z, p.yaw, 2.5 + G, 1 + G); for (const c of s.cars) put(c.end.x, c.end.z, c.end.yaw, 2.5 + G, .98 + G);
    const F = K.things || []; for (let i = 0; i < F.length; i += 4) if (Math.abs(F[i] - s.px) < 18 && Math.abs(F[i + 1] - s.pz) < 18) put(F[i], F[i + 1], 0, F[i + 2] + .2, F[i + 3] + .2);
    const pc = K.parts.car && K.parts.car.ride; if (pc && pc.state) put(pc.state.x, pc.state.z, pc.state.yaw + Math.PI / 2, 2.3 + G, 1 + G); const dr = K.parts.drone && K.parts.drone.flight; if (dr && dr.state) put(dr.state.x, dr.state.z, 0, 1.25 + G, 1.25 + G); put(s.px, s.pz, 0, 1.05, 1.05);
    const cell = (x, z) => [Math.floor((x - x0) / CELL), Math.floor((z - z0) / CELL)], free = (x, z) => { const [i, j] = cell(x, z); return i >= 0 && j >= 0 && i < N && j < N && !shut[j * N + i]; };
    /* every square's way to you: one flood from the player outwards would end at you; each officer floods from where he is going */
    const flood = (x, z) => { const D = new Int32Array(N * N).fill(-1), Q = [], [i, j] = cell(x, z); D[j * N + i] = 0; Q.push(j * N + i); for (let h = 0; h < Q.length; h++) { const c = Q[h], ci = c % N, cj = (c / N) | 0; for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = ci + di, b = cj + dj, k = b * N + a; if (a < 0 || b < 0 || a >= N || b >= N || shut[k] || D[k] >= 0) continue; D[k] = D[c] + 1; Q.push(k); } } return D; };
    const clear = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.ceil(d / .12); for (let i = 1; i < m; i++) if (!free(a[0] + (b[0] - a[0]) * i / m, a[1] + (b[1] - a[1]) * i / m)) return false; return true; };
    const way = (x, z, D, to) => { let [i, j] = cell(x, z), k = j * N + i; if (D[k] < 0) return null; const P = [[x, z]]; while (D[k] > 0) { let best = k; for (const d of [1, -1, N, -N, N + 1, N - 1, -N + 1, -N - 1]) { const q = k + d; if (q >= 0 && q < N * N && D[q] >= 0 && D[q] < D[best]) best = q; } if (best === k) break; k = best; P.push([x0 + (k % N + .5) * CELL, z0 + (((k / N) | 0) + .5) * CELL]); } P.push(to); const out = []; let a = 0; while (a < P.length - 1) { let b = P.length - 1; while (b > a + 1 && !clear(P[a], P[b])) b--; out.push(P[b]); a = b; } return out; };
    return { free, flood, way }; };
  const IDS = ['cop1', 'cop3', 'cop2', 'cop1', 'cop3'];
  /* five places round you: in front first, then spread as far apart as the walls and the cars allow */
  const stations = s => { const W = s.W = walk(s), door = s.cars.map(c => [1, -1].flatMap(q => [.2, -.9].map(l => { const co = Math.cos(c.end.yaw), si = Math.sin(c.end.yaw), z = q * 1.36; return [c.end.x + l * co + z * si, c.end.z - l * si + z * co]; })).filter(p => W.free(...p)));
    camera.getWorldDirection(dir); const D0 = door.flat()[0] ? W.flood(...door.flat()[0]) : null, spots = []; for (const r of [1.75, 2.2, 2.8, 3.4]) for (let k = 0; k < 28; k++) { const a = k / 28 * 6.283, p = [s.px + Math.sin(a) * r, s.pz + Math.cos(a) * r]; if (W.free(...p) && D0 && W.way(...p, D0, p)) spots.push({ a, r, p }); }
    const got = [], fa = Math.atan2(-s.n[0], -s.n[1]), da = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
    for (let i = 0; i < 5 && spots.length; i++) { let best = null, bv = -1e9; for (const q of spots) { const gap = got.length ? Math.min(...got.map(o => Math.hypot(o.p[0] - q.p[0], o.p[1] - q.p[1]))) : 0; if (got.length && gap < .62) continue; const v = got.length ? Math.min(gap, 1.5) * 1.2 - q.r * .9 - da(q.a, fa) * .12 : -da(q.a, fa) - q.r * .5; if (v > bv) { bv = v; best = q; } } if (!best) break; got.push(best); }
    s.cops = got.map((q, i) => { const c = [2, 0, 1, 0, 1][i], ds = door[c].length ? door[c] : door.flat(), D = W.flood(...q.p); let from = null, way = null, bl = 1e9; for (const d of ds) { const w = W.way(d[0], d[1], D, q.p); if (!w) continue; let L = 0, p = d; for (const o of w) { L += Math.hypot(o[0] - p[0], o[1] - p[1]); p = o; } L += s.used && s.used.has(d) ? 40 : 0; if (L < bl) { bl = L; way = w; from = d; } } if (!from) { from = q.p; way = []; } (s.used ??= new Set()).add(from);
      return { way, spot: q.p, wait: .35 + i * .28, p: folk.add(IDS[i], { x: from[0], z: from[1], y: step(...from), yaw: Math.atan2(s.px - from[0], s.pz - from[1]), scale: 1 + [0, .02, -.02, -.03, .03][i], style: [0, 3, 1, 3, 1][i], seed: i * .21 }) }; }); };

  const face = (p, yaw, k) => { const d = Math.atan2(Math.sin(yaw - p.yaw), Math.cos(yaw - p.yaw)); p.yaw += d * k; };
  const arrest = () => { if (S) return; folk.preload(['cop1', 'cop2', 'cop3']); garage(); S = plan(); const rig = camera.parent; S.hold = [rig.position.x, rig.position.y, rig.position.z]; siren.on(); if (K.traffic) K.traffic.siren = S.a[0] && S.town ? { x: S.O[0] } : { x: null }; };
  const done = () => { if (!S || S.gone) return; S.gone = true; siren.off(); if (K.jailed) K.jailed(); else reset(); };
  const reset = () => { if (!S) return; S = null; siren.off(); BEACON.set(0, 0, -99, 0, 0); BEACON.set(1, 0, -99, 0, 0); folk.clear(); if (kit) for (const c of kit) c.g.visible = false; if (K.traffic) K.traffic.siren = null; };
  const GOES = 6.2, bw = new THREE.Vector3();
  ticks.push((t, dt) => { if (!S) return; const s = S, d = Math.min(dt, .1), rig = camera.parent; s.t += d;
    if (!s.gone) { rig.position.set(...s.hold); }                                                         /* nobody runs from the police */
    let all = true;
    s.cars.forEach((c, i) => { const g = kit[i], u = Math.max(0, Math.min(1, (s.t - c.late) / GOES)), e = 1 - Math.pow(1 - u, 2.2), along = c.from + (c.u - c.from) * e, left = Math.abs(c.u - along), k = Math.max(0, 1 - left / 11), q = k * k * (3 - 2 * k), p = c.at(along, c.w * q), dy = Math.atan2(Math.sin(c.end.yaw - c.go), Math.cos(c.end.yaw - c.go)); if (u < 1) all = false;
      g.g.visible = u > 0; const h = hAt(p[0], p[1]); g.g.position.set(p[0], RY + h, p[1]); g.g.rotation.y = c.go + dy * q;
      const f = .5 + .5 * Math.sin(t * 8.2 + i * 1.3), r = f * f * (3 - 2 * f), b = 1 - r; g.red.color.setRGB(.25 + r * 1.2, .02 + r * .1, .02 + r * .1); g.blue.color.setRGB(.02 + b * .12, .06 + b * .3, .3 + b * 1.3); g.gr.material.opacity = r * .9; g.gb.material.opacity = b * .9; g.pool.material.color.setRGB(r * .7, .04, b * .8); g.pool.material.opacity = .45; if (i < 2 && u > 0) { bw.set(p[0], RY + h + 1.9, p[1]); group.localToWorld(bw); BEACON.set(i, bw.x, bw.y, bw.z, K.isDay && K.isDay() ? .28 : .9, t * (i ? -8.2 : 8.2) + i); } });
    if (!s.gone) siren.vol(all ? 0 : .012 + .05 * Math.min(1, s.t / GOES));
    if (all && s.st === 0) { s.st = 1; s.when = s.t; stations(s); siren.vol(0); if (K.speak) K.speak('Police ! Un instant, s’il te plaît.'); }
    if (s.st === 0 && s.t > .6 && s.t < 3.4 && !xr() && K.setYaw) turn(s.n, d);
    if (s.st >= 2 && s.t - s.when2 < 2.2 && !xr() && K.setYaw && s.cops[0]) { const p = s.cops[0].p, L = Math.hypot(s.px - p.x, s.pz - p.z) || 1; turn([(s.px - p.x) / L, (s.pz - p.z) / L], d); }   /* and to the one who speaks */
    if (s.st >= 1) { let here = 0; for (const c of s.cops) { const p = c.p; if (s.t - s.when < c.wait) continue; const to = c.way[0];
        if (to) { const dx = to[0] - p.x, dz = to[1] - p.z, L = Math.hypot(dx, dz), v = 2.5; p.mode = 'walk'; p.v = v; if (L < v * d + .05) { p.x = to[0]; p.z = to[1]; c.way.shift(); } else { p.x += dx / L * v * d; p.z += dz / L * v * d; } if (L > .05) face(p, Math.atan2(dx, dz), 1 - Math.pow(.001, d)); p.y += (step(p.x, p.z) - p.y) * Math.min(1, d * 12); }
        else { p.mode = 'stand'; p.v = 0; here++; face(p, Math.atan2(s.px - p.x, s.pz - p.z), 1 - Math.pow(.004, d)); } }
      folk.update(t, d);
      if (s.st === 1 && (here >= s.cops.length || s.t - s.when > 12)) { s.st = 2; s.when2 = s.t; if (s.cops[0]) s.cops[0].p.talk = true; }
      if (s.st === 2 && s.t - s.when2 > 3) { s.st = 3; const say = 'Trois pintes, et tu allais conduire ? Pas question ! Deux minutes au poste, pour y réfléchir.'; if (K.speak) K.speak(say); if (K.talkTo) K.talkTo('Police !', say, [['Je vous suis', done]]); }
      if (s.st === 3 && s.t - s.when2 > 16) { if (K.talkTo) K.talkTo(null); done(); } } });
  /* on a screen, your eyes go to the street as they arrive */
  const turn = (n, d) => { camera.getWorldDirection(dir); const now = Math.atan2(-dir.x, -dir.z), want = Math.atan2(n[0], n[1]), k = Math.atan2(Math.sin(want - now), Math.cos(want - now)); K.setYaw(camera.parent.rotation.y + k * (1 - Math.pow(.12, d))); if (S) { const r = camera.parent; S.hold = [r.position.x, r.position.y, r.position.z]; } };
  return { arrest, reset, get busy() { return !!S; }, get _s() { return S; } };
}
