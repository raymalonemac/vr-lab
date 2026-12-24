/* ---------------------------------------------------------------------------
   THE MUSEUM'S SKELETON, AND WHAT IT DOES WHEN TOUCHED.

   Two bodies on the same joints: the bones (dino/os) and the living brachiosaur
   (dino/brachio), both sculpted by tools/dino. Touch the bones and a line of gold
   runs from the tail to the nose; behind it there is an animal. It blinks, finds
   you, comes down to your face, breathes in, roars, has a look at you, goes back
   to its place and turns to bone again, ready for the next one.

   It never touches you, your view is never moved, and the ropes in front of it
   sink into the floor while it is awake, so that it walks through nothing.
   --------------------------------------------------------------------------- */
import { packed } from './ktx.js';
import { readKind, skinOf } from './dino-kind.js';
import { makeSpit, holdsOf } from './dino-spit.js';
import { rigOf, bodyOf, pose, reachFor, clamp, ease, to, turn } from './dino-rig.js';
import { PHONE } from './lean.js';
const BASE = new URL('./dino/', import.meta.url), TAU = Math.PI * 2;
/* how the neck folds: reaching far, or arched over for someone right at its feet */
const FAR = [.29, .25, .18, .12, .08, .04, 0], NEAR = [-.2, .42, .65, .25, .12, .07, 0];

export function museumDino({ THREE, group, camera, renderer, low, keys, ticks, starts, stops, ENV, home = [0, -3], stage = [4.8, 1.7, .3], scale = .5, rest = .3, ropes = null }) {
  const lite = low || PHONE, SX = -9.6, EX = 8.8, ground = (x, z) => (Math.abs(x - home[0]) < stage[0] && Math.abs(z - home[1]) < stage[1] ? stage[2] : 0);
  const h = { x: home[0], z: home[1], yaw: Math.PI, s: scale, v: 0, turn: 0, st: 'bone', at: 0, said: 0 }, w = {}, uEdge = { value: SX }, uGlow = { value: 0 }; let R = null, b = null, A = null, B = null, alive = null, T0 = 0, wanted = false, inside = false, arch = 0;
  const open = (st, t) => { h.st = st; h.at = t; h.said = 0; };

  /* ---- a body: its mesh, and a line of gold where one turns into the other ---- */
  const tl = new THREE.TextureLoader(), sz = lite ? '-s' : '', pic = async (n, lin) => (await packed(new URL(n + '.ktx2', BASE).href, 0, lin)) || tl.loadAsync(new URL(n + '.webp', BASE).href)   /* Dec 24, 2026: packed for the chip (ktx.js), a quarter of the weight; the .webp where that cannot be had */;
  const body = async (name, living) => { const [K, map, relief] = await Promise.all([readKind(THREE, name, BASE), pic(name + sz), pic(name + '-n' + sz, true)]); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = relief.anisotropy = lite ? 4 : 8;
    const skin = skinOf(THREE, K, { env: ENV, map, relief, rows: 1 }), draw = {};
    for (const m of [skin.near, skin.spit]) { const f = m.onBeforeCompile, key = m.customProgramCacheKey(); m.onBeforeCompile = sh => { f(sh); sh.uniforms.uEdge = uEdge; sh.uniforms.uGlow = uGlow; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uEdge, uGlow;').replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
      float rag = vBind.x + .16 * sin(vBind.y * 9. + vBind.z * 5.) + .1 * sin(vBind.z * 17. - vBind.y * 13.) - uEdge; if (${living ? 'rag > 0.' : 'rag < 0.'}) discard;`).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += uGlow * (vec3(1., .62, .18) * 2.6 * exp(-abs(rag) * 3.2) + vec3(.22, .13, .03) * exp(-abs(rag) * .7));'); }; m.customProgramCacheKey = () => key + 'm' + living; }
    for (const [k, m] of [[low && !living ? '1' : '0', skin.near], ['spit', skin.spit]]) { const g = K.geo[k]; if (!g || (k === 'spit' && !living)) continue; g.setAttribute('slot', new THREE.InstancedBufferAttribute(new Float32Array(1), 1)); g.instanceCount = 1; const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.raycast = () => {}; o.visible = !living; o.name = 'musee-' + name + k; if (k === 'spit') o.renderOrder = 3; group.add(o); draw[k === 'spit' ? 'spit' : 'body'] = o; }
    return { K, skin, draw }; };
  const write = () => { for (const q of [A, B]) if (q && q.draw.body.visible) { if (q !== A) q.skin.tex.image.data.set(A.skin.tex.image.data); q.skin.tex.needsUpdate = true; } };
  const still = () => { for (const k of ['look', 'up', 'jaw', 'shake', 'alert', 'chew', 'tilt', 'side', 'puff', 'lid']) w[k] = 0; w.look = null; w.bend = rest; w.fast = 1.3; w.quick = 1.5; w.snap = 6; };
  const stand = () => { h.x = home[0]; h.z = home[1]; h.yaw = Math.PI; h.v = h.turn = 0; arch = 0; R.bw = FAR.slice(); b = bodyOf(R, 2.3); still(); for (let i = 0; i < 90; i++) pose(R, h, b, w, 1 + i * .05, .05, ground, A.skin.tex.image.data, 0); w.up = 0; A.draw.body.visible = true; if (B) B.draw.body.visible = B.draw.spit.visible = false; uEdge.value = SX; uGlow.value = 0; open('bone', 0); write(); };
  const getB = () => alive ??= body('brachio', true).then(q => { B = q; }).catch(e => { alive = null; console.warn('museum: the living one', e); });
  body('os', false).then(q => { A = q; R = rigOf(q.K); R.M.maxBend = 2.15; R.M.maxHead = 2.9; stand(); }).catch(e => console.warn('museum: the bones', e));
  starts.push(() => { inside = true; setTimeout(() => { if (inside) { getB(); hear(); } }, 2500); });
  stops.push(() => { inside = false; wanted = false; hum(0); if (A && h.st !== 'bone') stand(); lower(0); });

  /* ---- the ropes, down into the floor while it is awake ---- */
  let down = 0; const lower = k => { down = k; if (ropes) { ropes.position.y = -1.15 * ease(k); ropes.visible = k < .99; } };

  /* ---- what one touches ---- */
  const none = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });
  for (const [sx, sy, sz_, x, y] of [[4.6, 3.3, 1.6, .1, 1.95], [2.4, 3.6, .9, -2.9, 5], [2.6, 1.2, .7, 3.4, 2.4]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz_), none); m.position.set(home[0] + x, y, home[1]); m.name = 'musee-dino'; m.userData = { label: 'Toucher le squelette', hover: 0, onSelect: () => { if (h.st !== 'bone' || wanted) return; wanted = true; getB(); hear(); chime(); } }; group.add(m); keys.push(m); }

  /* ---- sounds: its voice, and a run of little bells ---- */
  const bufs = {}, AC = () => { const ac = globalThis.__vrlabAC; return ac && ac.state === 'running' ? ac : null; }; let huming = null;
  const hear = () => { const ac = globalThis.__vrlabAC; if (!ac) return; for (const k of ['brachio', 'huff']) bufs[k] ??= fetch(new URL(k + '.mp3', BASE)).then(q => q.arrayBuffer()).then(q => ac.decodeAudioData(q)).catch(() => { bufs[k] = null; return null; }); };
  const late = () => { const a = globalThis.__vrlabAC; return a ? Math.min(.16, (a.baseLatency || 0) + (a.outputLatency || .04)) : .05; };   /* sent off ahead, to be heard as the foot lands */
  const say = (k, vol, rate = 1) => { hear(); const ac = AC(); if (!ac || !bufs[k]) return; bufs[k].then(q => { if (!q || !inside) return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = q; s.playbackRate.value = rate; g.gain.value = vol; s.connect(g).connect(ac.destination); s.start(); }); };
  const hum = v => { if (huming && !v) { const ac = globalThis.__vrlabAC; huming.gain.linearRampToValueAtTime(0, ac.currentTime + .2); huming = null; } };
  const chime = (back = 0) => { const ac = AC(); if (!ac) return; const out = ac.createGain(); out.gain.setValueAtTime(.16, ac.currentTime); out.connect(ac.destination); huming = out; const N = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760, 2093, 2349]; for (let i = 0; i < 22; i++) { const f = N[back ? 11 - Math.floor(i / 2) : Math.floor(i / 2)] * (i % 2 ? 1.5 : 1), t = ac.currentTime + i * .15, o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.32, t + .012); g.gain.exponentialRampToValueAtTime(.0008, t + 1.3); o.connect(g).connect(out); o.start(t); o.stop(t + 1.4); } };
  const shudder = (k, ms) => { try { const s = renderer && renderer.xr.getSession(); if (s) for (const i of s.inputSources) { const a = i.gamepad && i.gamepad.hapticActuators && i.gamepad.hapticActuators[0]; if (a) a.pulse(k, ms); } } catch (_) {} };

  /* ---- sparks, drops, warm breath ---- */
  const dot = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.3, 'rgba(255,255,255,.4)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const spray = (N, size, op, grav, drag, life, color, add) => { const Ps = new Float32Array(N * 3).fill(-1e4), V = new Float32Array(N * 3), L = new Float32Array(N), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(Ps, 3)); const o = new THREE.Points(g, new THREE.PointsMaterial({ size, map: dot, color, transparent: true, opacity: op, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, toneMapped: !add })); o.frustumCulled = false; o.visible = false; o.raycast = () => {}; group.add(o); let k = 0, live = 0;
    return { add(p, f, sp, wd, spread) { const i = k = (k + 1) % N; for (let q = 0; q < 3; q++) { Ps[i * 3 + q] = p[q] + (Math.random() - .5) * spread; V[i * 3 + q] = f[q] * sp * (.5 + Math.random() * .8) + (Math.random() - .5) * wd; } L[i] = life * (.6 + Math.random() * .6); live = life * 1.4; o.visible = true; }, step(dt) { if (live <= 0) { o.visible = false; return; } live -= dt; const kd = Math.exp(-drag * dt); for (let i = 0; i < N; i++) { if (L[i] <= 0) continue; if ((L[i] -= dt) <= 0) { Ps[i * 3 + 1] = -1e4; continue; } V[i * 3 + 1] -= grav * dt; for (let q = 0; q < 3; q++) { V[i * 3 + q] *= kd; Ps[i * 3 + q] += V[i * 3 + q] * dt; } } g.attributes.position.needsUpdate = true; } }; };
  let blow = 0; const star = { row: 0, s: 1, b: null }, spit = makeSpit(THREE, { group, lite }), mist = spray(lite ? 16 : 40, .5, .035, -.25, 2.2, 1.5, '#eef4f6'), gold = spray(lite ? 160 : 420, .13, .95, .5, 1.1, 1.3, '#ffcf6a', true), UP = [0, 1, 0], sp = [0, 0, 0];
  let order = null; const spark = () => { /* a point of the body where the line is just now */ const g = A.K.geo['2'], P = g.attributes.position, I = g.attributes.bi, bx = A.K.box, X = i => bx[0][0] + P.getX(i) * (bx[1][0] - bx[0][0]); if (!order) { order = Array.from({ length: P.count }, (_, i) => i).sort((p, q) => X(p) - X(q)); } let lo = 0, hi = order.length - 1; const e = uEdge.value + (Math.random() - .5) * .3; while (lo < hi) { const m = (lo + hi) >> 1; if (X(order[m]) < e) lo = m + 1; else hi = m; } const i = order[lo], x = X(i), y = bx[0][1] + P.getY(i) * (bx[1][1] - bx[0][1]), z = bx[0][2] + P.getZ(i) * (bx[1][2] - bx[0][2]), D = A.skin.tex.image.data, o = I.getX(i) * 12; for (let q = 0; q < 3; q++) sp[q] = D[o + q * 4] * x + D[o + q * 4 + 1] * y + D[o + q * 4 + 2] * z + D[o + q * 4 + 3]; gold.add(sp, UP, .35, .7, .08); };

  /* ---- its shadow: one under the body, one under each foot ---- */
  const dark = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: dot, color: '#000', transparent: true, opacity: .5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 }), 5), M4 = new THREE.Matrix4(), Q4 = new THREE.Quaternion(), V3 = new THREE.Vector3(), S3 = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0); dark.frustumCulled = false; dark.raycast = () => {}; dark.count = 0; dark.renderOrder = 2; group.add(dark);
  const shade = () => { Q4.setFromAxisAngle(Y, h.yaw); dark.setMatrixAt(0, M4.compose(V3.set(h.x, ground(h.x, h.z) + .012, h.z), Q4, S3.set(5 * scale / .5, 1, 2.1 * scale / .5))); b.feet.forEach((f, i) => dark.setMatrixAt(i + 1, M4.compose(V3.set(f.x, ground(f.x, f.z) + .016, f.z), Q4, S3.set(.75, 1, .6)))); dark.count = 5; dark.instanceMatrix.needsUpdate = true; };

  /* ---- how to bring its nose to a given height, at a given distance: how far the neck folds, and how ---- */
  const bends = k => { for (let i = 0; i < R.bw.length; i++) R.bw[i] = FAR[i] + (NEAR[i] - FAR[i]) * k; };
  const solve = (dist, y) => { let best = null; const keep = arch; for (let k = 0; k <= 10; k++) { bends(k / 10); const q = reachFor(R, scale, y, .25), e = Math.abs(q.x - dist) + (q.f > .985 ? 9 : 0); if (!best || e < best.e - .02) best = { e, f: q.f, x: q.x, k: k / 10 }; } bends(keep); return best; };

  const cp = new THREE.Vector3(), P3 = [0, 0, 0], goal = { x: 0, z: 0, f: 0, k: 0, yaw: 0 };
  const plan = () => { /* where to stand so that the muzzle stops an arm's length from the face */ const eye = cp.y, gap = .85; let dx = cp.x - home[0], dz = cp.z - home[1], d = Math.hypot(dx, dz); if (d < .3) { dx = 0; dz = 1; d = 1; } dx /= d; dz /= d; bends(0); const yy = g => Math.max(.7, eye - g + .3), D = reachFor(R, scale, yy(stage[2]), .25).x + gap; let x = home[0], z = home[1]; const real = Math.hypot(cp.x - x, cp.z - z);
    if (real > D) { x += dx * (real - D); z += dz * (real - D); } else if (real < 4.75) { x -= dx * (4.75 - real); z -= dz * (4.75 - real); } z = clamp(z, -5.3, 3); const L = z > home[1] + .5 ? .9 : 2.2; x = clamp(x, home[0] - L, home[0] + L); bends(arch);
    const s = solve(Math.hypot(cp.x - x, cp.z - z) - gap, yy(ground(x, z))); goal.x = x; goal.z = z; goal.f = s.f; goal.k = s.k; return goal; };
  const steer = (yaw, rate, dt) => { const a = turn(yaw - h.yaw), k = clamp(a * 2, -rate, rate); h.turn = to(h.turn, k, 4, dt); h.yaw += h.turn * dt; return Math.abs(a); };
  const walk = (x, z, dt) => { /* along its own length: forwards or backwards; the rest, a little, sideways */ const dx = x - h.x, dz = z - h.z, c = Math.cos(h.yaw), s = -Math.sin(h.yaw), f = dx * c + dz * s; h.v = to(h.v, clamp(f * 1.2, -.8, 1.25), 2, dt); h.x += c * h.v * dt; h.z += s * h.v * dt; const l = -dx * s + dz * c, q = clamp(l, -.35, .35) * Math.min(1, dt * 1.2); h.x += -s * q; h.z += c * q; return Math.hypot(dx, dz); };

  ticks.push((t, dt) => { if (!A || !inside) return; dt = Math.min(dt, .06); T0 += dt; t = T0; if (B) { B.holds ??= holdsOf(B.K); const me = B.draw.body.visible && (h.st === 'roar' || h.st === 'sniff') ? star : null; star.b = b; star.s = h.s; spit.step(dt, t, me ? { skin: B.skin, holds: B.holds, R } : null, me, blow, cp); blow = 0; } mist.step(dt); gold.step(dt); const nd = to(down, h.st === 'bone' && !wanted ? 0 : 1, 1.6, dt); if (Math.abs(nd - down) > 1e-4) lower(nd < .004 ? 0 : nd); if (!dark.count) shade();
    if (h.st === 'bone') { if (wanted) { uGlow.value = to(uGlow.value, 1, 2, dt); if (Math.random() < dt * 60) spark(); if (B) { wanted = false; B.draw.body.visible = true; open('wake', t); } } return; }
    camera.getWorldPosition(cp); group.worldToLocal(cp); P3[0] = cp.x; P3[1] = cp.y; P3[2] = cp.z; const el = t - h.at, face = Math.atan2(-(cp.z - h.z), cp.x - h.x); still();
    const rate = n => { for (let i = Math.random() < (n * dt) % 1 ? Math.ceil(n * dt) : Math.floor(n * dt); i > 0; i--) spark(); };
    if (h.st === 'wake' || h.st === 'bones') { const on = h.st === 'wake', k = clamp(el / 3.1, 0, 1), e = on ? k : 1 - k; uEdge.value = SX + (EX - SX) * e; uGlow.value = Math.min(1, (1 - k) * 6); rate(lite ? 70 : 190); if (k >= 1) { if (on) { A.draw.body.visible = false; open('blink', t); } else { B.draw.body.visible = false; uEdge.value = SX; uGlow.value = 0; write(); open('bone', t); return; } } if (!on) { write(); return; } w.lid = 1; }
    else if (h.st === 'blink') { /* it shakes itself, opens its eyes, and sees you */ w.lid = el < .5 ? 1 - el * 2 : 0; w.shake = el > .2 && el < .9 ? .35 : 0; w.puff = el < 1 ? 1 : 0; if (el > .8) { w.look = P3; w.alert = .7; } if (!h.said && el > .3) { h.said = 1; say('huff', .6, .85); } if (el > 1.5) open('come', t); }
    else if (h.st === 'come') { if (!h.said || el < 6) { plan(); h.said = 1; } const way = Math.hypot(goal.x - h.x, goal.z - h.z), a = steer(Math.hypot(cp.x - h.x, cp.z - h.z) > .8 ? face : h.yaw, .75, dt); let left = way; if (a < .7) left = walk(goal.x, goal.z, dt); else h.v = to(h.v, 0, 3, dt); w.look = P3; w.alert = 1; const near = ease(clamp(1.35 - left / 2 - a * .6, 0, 1)); arch = to(arch, goal.k * near, 1.8, dt); w.bend = rest + (goal.f - rest) * near; w.jaw = .06; if ((left < .25 && a < .12 && Math.abs(b.bend - goal.f) < .05 && Math.abs(arch - goal.k) < .05) || el > 13) open('roar', t); }
    else if (h.st === 'roar') { const pre = 1.0, u = el - pre, end = 2.8; steer(face, .4, dt); h.v = to(h.v, 0, 4, dt); w.look = P3; w.alert = 1; w.fast = 2.2; w.quick = 2.5; arch = to(arch, goal.k, 2, dt);
      if (u < 0) { w.bend = goal.f - .03; w.jaw = .22 * ease(clamp(1 + u / pre, 0, 1)); w.puff = 1; w.up = .05; }
      else if (u < end) { const k = u / end; w.bend = goal.f; w.up = .42 + .05 * Math.sin(u * 5); w.jaw = 1.08 - .12 * k + .03 * Math.sin(u * 9); w.snap = 4; w.side = Math.sin(u * 1.1) * .05; w.shake = Math.sin(Math.min(1, k * 4) * Math.PI / 2) * (1 - k * .6); w.lid = .12; blow = Math.min(1, k * 7) * (1 - k * k); }
      else { w.bend = goal.f; w.jaw = .1; w.up = .1; if (u > end + .5) open('sniff', t); }
      if (h.st === 'roar' && u > -.06 && !h.said) { h.said = 1; say('brachio', 1, .97 + Math.random() * .06); shudder(.9, 900); } if (h.st === 'roar' && u > .9 && h.said === 1) { h.said = 2; shudder(.6, 800); } }
    else if (h.st === 'sniff') { steer(face, .3, dt); w.look = P3; w.alert = .4; w.bend = goal.f + .01; w.up = .06; w.side = .7 * Math.sin(Math.min(el, 3.2) * 1.95); w.tilt = .08 * Math.sin(el * 1.5); w.puff = Math.max(0, Math.sin(el * 5)) * .6; if (el > .7 && !h.said) { h.said = 1; say('huff', .7); for (let q = 0; q < 6; q++) mist.add(b.mouth, b.fwd, 2, .4, .1); } if (el > 3.8) open('home', t); }
    else if (h.st === 'home') { /* up first, then back to its place, then as it stood */ arch = to(arch, 0, 1.2, dt); const d = Math.hypot(home[0] - h.x, home[1] - h.z); if (el > 1.2) { if (d > .12 && !h.said) walk(home[0], home[1], dt); else { h.said = 1; h.v = to(h.v, 0, 4, dt); h.x = to(h.x, home[0], 1.5, dt); h.z = to(h.z, home[1], 1.5, dt); const a = steer(Math.PI, .6, dt); if ((a < .03 && Math.abs(h.turn) < .03 && Math.abs(b.bend - rest) < .02 && !b.feet.some(f => f.up)) || el > 32) { h.x = home[0]; h.z = home[1]; h.v = h.turn = 0; A.draw.body.visible = true; open('bones', t); chime(1); } } } if (el > 2 && el < 4) w.look = P3; }
    bends(arch); pose(R, h, b, w, t, dt, ground, A.skin.tex.image.data, 0); for (const f of b.feet) { f.hit = 0; if (f.up && !f.told && f.left < .05 + late()) { f.told = 1;   /* no footstep sound in the museum (asked) */ } } B.draw.spit.visible = false; B.skin.U.uTime.value = t; write(); if (B.draw.spit.visible) B.skin.tex.needsUpdate = true; shade(); });
  return { get state() { return h.st; }, h, goal, get b() { return b; }, get ready() { return !!(A && B); }, touch: () => keys.find(k => k.name === 'musee-dino').userData.onSelect() };
}
