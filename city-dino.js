/* ---------------------------------------------------------------------------
   DOWNTOWN — the dinosaurs of the clearing.

   Round the roller coaster and nowhere else: brachiosaurs at the edge, herds of
   triceratops, stegosaurs, duck-bills, an armoured ankylosaur, a pack of
   raptors, two tyrannosaurs on the move and one that waits, and pteranodons
   overhead. They keep clear of the track and of the entrance.

   How they look is dino-kind.js (sculpted and painted by tools/dino), how they
   move is dino-rig.js; here is what they do. They walk their rounds, stop to
   graze or look about, call to each other. Come closer and they see you: the
   head turns, the eyes hold you. Come too close and one of them turns, walks up,
   bends until its head is level with yours, draws breath and roars, an arm's
   length from your face; then sniffs you, loses interest and goes. One at a
   time, never touching, and never twice in a row.
   --------------------------------------------------------------------------- */
import { packed } from './ktx.js';
import { readKind, skinOf } from './dino-kind.js';
import { rigOf, bodyOf, pose, reachFor, clamp, ease, to, turn } from './dino-rig.js';
import { PHONE, THRIFT } from './lean.js';
import { makeSpit, holdsOf } from './dino-spit.js';
const TAU = Math.PI * 2, BASE = new URL('./dino/', import.meta.url);
/* rad: room it needs; near: how close is too close; gap: how far from your face the muzzle stops; roar: length of the open mouth; big: weight of its step; rig: how far the head may turn and tip back before horns and frill meet the body (dino-rig.js) */
const KINDS = {
  rex:     { rad: 5.5, len: 12.5, speed: 2.3, spin: .75, notice: 42, near: 17, gap: 1.15, voice: 'rex', roar: 2.6, big: 1, cold: 14 },
  trike:   { rad: 3.8, len: 8.4, speed: 1.15, spin: .6, notice: 26, near: 9.5, gap: 1.3, voice: 'trike', roar: 1.8, big: .55, cold: 18, graze: .35, rig: { maxYaw: .5, maxUp: .2 } },
  stego:   { rad: 3.6, len: 8.2, speed: .85, spin: .5, notice: 22, near: 8, gap: 1.0, voice: 'stego', roar: 1.4, big: .5, cold: 20, graze: .3, rig: { maxYaw: .9 } },
  brachio: { rad: 8, len: 19, speed: 1.1, spin: .22, notice: 60, near: 20, gap: 1.35, voice: 'brachio', roar: 2.8, big: 1, cold: 22, rig: { maxBend: 2.3, maxYaw: 1.2 }, slow: 1.1 },
  para:    { rad: 3.8, len: 10, speed: 1.6, spin: .8, notice: 26, near: 8.5, gap: 1.0, voice: 'para', roar: 2, big: .35, cold: 18, graze: .4 },
  ankylo:  { rad: 3.2, len: 7.2, speed: .7, spin: .5, notice: 18, near: 7, gap: .95, voice: 'stego', roar: 1.3, big: .45, cold: 20, graze: .25, pitch: 1.25, rig: { maxYaw: .5, maxUp: .4 } },
  spino:   { rad: 6, len: 14, speed: 1.9, spin: .6, notice: 34, near: 15, gap: 1.15, voice: 'rex', roar: 2.4, big: .9, cold: 16 },   /* Dec 2026: the spinosaurus, a sail on its back */
  raptor:  { rad: 1.9, len: 5.6, speed: 6.2, spin: 2.6, notice: 26, near: 9, gap: .8, voice: 'raptor', roar: 1.05, big: .12, cold: 10, quick: 1 },
  ptero:   { flyer: 1 } };

export function cityDino(K) {
  const { THREE, group, camera, low, ticks, C, renderer } = K, CO = K.coasterAt, RY = C.RY; if (!CO || !K.heightAt) return {};
  const lite = low || PHONE; let seed = 9173; const r = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const ground = (x, z) => RY + .02 + K.heightAt(x, z);

  /* ---------------------------------------------------------------- where they may go ---------------------------------------------------------------- */
  const TR = K.coasterPts || [], PADS = K.coasterPad ? [K.coasterPad] : [];
  const clear = (x, z, m) => { const d = Math.hypot(x - CO.x, z - CO.z); if (d > CO.r - 14 - m * .5) return false; for (const p of PADS) if (Math.hypot(x - p.x, z - p.z) < 42 + m) return false; for (let i = 0; i < TR.length; i++) { const dx = TR[i][0] - x, dz = TR[i][1] - z; if (dx * dx + dz * dz < (m + 7) * (m + 7)) return false; } return true; };
  /* a loop to walk: an ellipse somewhere every point of which is clear */
  const loop = (m, rmin, rmax) => { for (let t = 0; t < 900; t++) { const a = r() * TAU, d = Math.sqrt(r()) * (CO.r - 30), cx = CO.x + Math.cos(a) * d, cz = CO.z + Math.sin(a) * d, ra = rmin + r() * (rmax - rmin) * (1 - t / 900), rb = ra * (.6 + r() * .4), rot = r() * TAU; let ok = true;
      for (let k = 0; k < 20 && ok; k++) { const q = k / 20 * TAU, lx = Math.cos(q) * ra, lz = Math.sin(q) * rb; ok = clear(cx + lx * Math.cos(rot) - lz * Math.sin(rot), cz + lx * Math.sin(rot) + lz * Math.cos(rot), m); } if (ok) return { cx, cz, ra, rb, rot }; } return null; };
  const spot = m => { for (let t = 0; t < 600; t++) { const a = r() * TAU, d = Math.sqrt(r()) * (CO.r - 20), x = CO.x + Math.cos(a) * d, z = CO.z + Math.sin(a) * d; if (clear(x, z, m)) return [x, z]; } return null; };
  const edge = m => { for (let t = 0; t < 400; t++) { const a = r() * TAU, d = CO.r - 26 - r() * 30, x = CO.x + Math.cos(a) * d, z = CO.z + Math.sin(a) * d; if (clear(x, z, m)) return [x, z, a]; } return null; };

  /* ---------------------------------------------------------------- the animals ---------------------------------------------------------------- */
  const herd = [], ptOf = (L, th, off, O) => { const lx = Math.cos(th) * (L.ra + off), lz = Math.sin(th) * (L.rb + off), c = Math.cos(L.rot), s = Math.sin(L.rot); O[0] = L.cx + lx * c - lz * s; O[1] = L.cz + lx * s + lz * c; return O; }, pt = [0, 0];
  const born = (kind, o) => { const h = { kind, x: 0, z: 0, yaw: 0, s: 1, v: 0, turn: 0, ph: r() * 9, st: 'roam', at: 0, cool: 0, next: 6 + r() * 25, want: {}, d: 1e9, ...o }; if (h.L) { ptOf(h.L, h.th, h.off, pt); h.x = pt[0]; h.z = pt[1]; ptOf(h.L, h.th + .02 * h.dir, h.off, pt); h.yaw = Math.atan2(-(pt[1] - h.z), pt[0] - h.x); } herd.push(h); };
  const walkers = (kind, groups, per, rmin, rmax, sc = [.9, 1.1]) => { const Kd = KINDS[kind]; for (let g = 0; g < groups; g++) { const L = loop(Kd.rad, rmin, rmax); if (!L) { const p = spot(Kd.rad); if (p) born(kind, { x: p[0], z: p[1], yaw: r() * TAU, s: sc[0] + r() * (sc[1] - sc[0]), still: 1 }); continue; }
      const dir = r() < .5 ? 1 : -1, t0 = r() * TAU; for (let i = 0; i < per; i++) born(kind, { L, th: t0 - i * (Kd.len * 1.35 / L.ra) * dir, dir, off: per > 1 ? (r() - .5) * Math.min(4, L.ra * .12) : 0, s: (i && r() < .25 ? .6 : sc[0] + r() * (sc[1] - sc[0])) }); } };
  const n = k => (lite ? Math.ceil(k / 2) : k);   /* phones and the older iPads: about as many as before, for their memory */
  for (let i = 0; i < n(4); i++) { const e = edge(8); if (e) born('brachio', { x: e[0], z: e[1], yaw: -e[2] + Math.PI + (r() - .5) * 1.2, s: .9 + r() * .2, still: 1 }); }
  /* sixty per cent more than there were, as asked */ walkers('brachio', 1, 3, 60, 110, [.85, 1.05]); walkers('trike', n(3), 3, 26, 60); walkers('stego', n(3), 2, 22, 50); walkers('para', n(3), 5, 30, 70); walkers('ankylo', n(4), 1, 16, 34); walkers('raptor', n(3), 3, 30, 80, [.85, 1.05]); walkers('rex', 3, 1, 40, 90, [.94, 1.06]); walkers('spino', lite ? 1 : 2, 1, 36, 85, [.95, 1.05]);
  { const p = spot(6); if (p) born('rex', { x: p[0], z: p[1], yaw: r() * TAU, s: 1, still: 1 }); }
  const flyers = []; for (let i = 0; i < n(8); i++) flyers.push({ kind: 'ptero', R: (i % 3 === 0 ? 120 + r() * 160 : CO.r + 20 + r() * 110), h: i % 3 === 0 ? 175 + r() * 60 : 45 + r() * 90, a: r() * TAU, sp: (11 + r() * 6) * (r() < .5 ? 1 : -1), s: 1.6 + r() * .8, ph: r() * 9, v: 0, turn: 0, want: {}, d: 1e9 });

  /* ---- each kind is fetched as you come near the valley, its painted sheet when one of them is close ---- */
  const sets = {}; for (const kind of Object.keys(KINDS)) { const list = kind === 'ptero' ? flyers : herd.filter(h => h.kind === kind); if (list.length) sets[kind] = { kind, list, state: 0 }; }
  const order = ['rex', 'spino', 'brachio', 'trike', 'para', 'stego', 'raptor', 'ankylo', 'ptero'].filter(k => sets[k]);
  const load = async S => { S.state = 1; try { const G = await readKind(THREE, S.kind, BASE), R = rigOf(G), Kd = KINDS[S.kind]; Object.assign(R.M, Kd.rig || {}); S.R = R; S.G = G; S.holds = holdsOf(G); S.skin = skinOf(THREE, G, { env: K.ENV, rows: S.list.length }); S.list.forEach((h, i) => { h.row = i; h.b = bodyOf(R, h.ph); });
      S.draw = {}; for (const [k, m] of [['0', S.skin.near], ['1', S.skin.far], ['2', S.skin.far]]) { const g = G.geo[k]; if (!g) continue; const a = new THREE.InstancedBufferAttribute(new Float32Array(S.list.length), 1); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute('slot', a); g.instanceCount = 0; if (THRIFT) for (const [n, q] of [...Object.entries(g.attributes), ['index', g.index]]) if (q && n !== 'slot') { q.array = q.array.slice(); q.onUpload(function () { this.array = new this.array.constructor(0); }); }   /* Dec 2026, phones and Quest 2: each part of a shape is its own piece (the file it was read from can go), and leaves the page once the chip has it */ const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.visible = false; o.name = 'dino-' + S.kind + k; o.raycast = () => {}; group.add(o); S.draw[k] = o; } if (THRIFT) delete G.geo.spit;   /* (read above for where the hands hold; nothing looks at it again) */ S.state = 2; } catch (e) { S.state = 3; console.warn('dinosaur', S.kind, e); } };
  const tl = new THREE.TextureLoader(), pic = async (n, lin) => (await packed(new URL(n + '.ktx2', BASE).href, 0, lin)) || tl.loadAsync(new URL(n + '.webp', BASE).href)   /* Dec 24, 2026: packed for the chip (ktx.js), a quarter of the weight; the .webp where that cannot be had */, sheet = async S => { S.sheet = 1; const sz = lite ? '-s' : ''; try { const [a, b] = await Promise.all([pic(S.kind + sz), pic(S.kind + '-n' + sz, true)]); a.colorSpace = THREE.SRGBColorSpace; a.anisotropy = b.anisotropy = lite ? 4 : 8; const old = S.skin, nw = skinOf(THREE, S.G, { env: K.ENV, map: a, relief: b, rows: S.list.length }); nw.tex.image.data.set(old.tex.image.data); nw.tex.needsUpdate = true; for (const [k, m] of [['0', nw.near], ['1', nw.far], ['2', nw.far]]) if (S.draw[k]) S.draw[k].material = m; old.tex.dispose(); for (const m of [old.near, old.far, old.spit]) m.dispose(); S.skin = nw; S.sheet = 2; } catch (e) { S.sheet = 3; console.warn('dinosaur sheet', S.kind, e); } };

  /* soft shadows on the grass: one under the body, one under each foot close by */
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), Sc = new THREE.Vector3();
  const shT = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(0,0,0,.55)'); q.addColorStop(.55, 'rgba(0,0,0,.3)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const shadows = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: shT, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -12 }), herd.length * 5); shadows.frustumCulled = false; shadows.renderOrder = 2; group.add(shadows); shadows.raycast = () => {};

  /* ---- what flies out of an open mouth: drops, and warm breath in the cold ---- */
  const soft = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,.9)'); q.addColorStop(.4, 'rgba(255,255,255,.35)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const spray = (N, size, op, grav, drag, life) => { const P = new Float32Array(N * 3), Vv = new Float32Array(N * 3), L = new Float32Array(N), g = new THREE.BufferGeometry(); P.fill(-1e4); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); const o = new THREE.Points(g, new THREE.PointsMaterial({ size, map: soft, color: '#eef4f6', transparent: true, opacity: op, depthWrite: false })); o.frustumCulled = false; o.visible = false; o.raycast = () => {}; group.add(o); let k = 0, live = 0;
    return { add(p, f, sp, w, spread) { const i = k = (k + 1) % N; for (let q = 0; q < 3; q++) { P[i * 3 + q] = p[q] + (Math.random() - .5) * spread; Vv[i * 3 + q] = f[q] * sp * (.5 + Math.random() * .8) + (Math.random() - .5) * w; } L[i] = life * (.6 + Math.random() * .6); live = life * 1.4; o.visible = true; }, step(dt) { if (live <= 0) { o.visible = false; return; } live -= dt; const kd = Math.exp(-drag * dt); for (let i = 0; i < N; i++) { if (L[i] <= 0) continue; if ((L[i] -= dt) <= 0) { P[i * 3 + 1] = -1e4; continue; } Vv[i * 3 + 1] -= grav * dt; for (let q = 0; q < 3; q++) { Vv[i * 3 + q] *= kd; P[i * 3 + q] += Vv[i * 3 + q] * dt; } } g.attributes.position.needsUpdate = true; } }; };
  const mist = spray(lite ? 20 : 46, .6, .035, -.25, 2.2, 1.5), spit = makeSpit(THREE, { group, lite, night: () => !!(K.isDay && !K.isDay()), ground });

  /* ---- their voices ---- */
  const bufs = {}, ear = [0, 0]; const say = (name, x, y, z, vol, ref = 9, rate = 1) => { const ac = globalThis.__vrlabAC; if (!ac || ac.state !== 'running') return; const d = Math.hypot(x - cp.x, y - cp.y, z - cp.z), g0 = vol / (1 + Math.pow(d / ref, 1.35)); if (g0 < .012) return;
    const play = buf => { try { const s = ac.createBufferSource(), g = ac.createGain(), lp = ac.createBiquadFilter(), pn = ac.createStereoPanner(); s.buffer = buf; s.playbackRate.value = rate; g.gain.value = Math.min(1, g0); lp.type = 'lowpass'; lp.frequency.value = clamp(16000 / (1 + d / 55), 500, 16000); pn.pan.value = clamp(((x - cp.x) * ear[0] + (z - cp.z) * ear[1]) / Math.max(1.5, d), -1, 1) * .8; s.connect(lp); lp.connect(g); g.connect(pn); pn.connect(ac.destination); s.start(ac.currentTime + Math.min(1.2, d / 340)); } catch (_) {} };
    const b = bufs[name]; if (b && b.duration) return play(b); if (b) return; bufs[name] = 1; fetch(new URL(name + '.mp3', BASE)).then(q => q.arrayBuffer()).then(q => ac.decodeAudioData(q)).then(q => { bufs[name] = q; play(q); }).catch(() => { bufs[name] = 0; }); };
  const warm = names => { const ac = globalThis.__vrlabAC; if (!ac) return; for (const name of names) if (!bufs[name]) { bufs[name] = 1; fetch(new URL(name + '.mp3', BASE)).then(q => q.arrayBuffer()).then(q => ac.decodeAudioData(q)).then(q => { bufs[name] = q; }).catch(() => { bufs[name] = 0; }); } };
  const late = () => { const ac = globalThis.__vrlabAC; return ac ? Math.min(.16, (ac.baseLatency || 0) + (ac.outputLatency || .04)) : .05; };
  /* in the hands too, when it is that close */
  const shudder = (k, ms) => { try { const s = renderer && renderer.xr && renderer.xr.getSession && renderer.xr.getSession(); if (s) for (const i of s.inputSources) { const a = i.gamepad && i.gamepad.hapticActuators && i.gamepad.hapticActuators[0]; if (a) a.pulse(k, ms); } } catch (_) {} };

  /* ---------------------------------------------------------------- what they do ---------------------------------------------------------------- */
  const cp = new THREE.Vector3(), cd = new THREE.Vector3(), P3 = [0, 0, 0]; let star = null, callT = 14, onFoot = false;
  const steer = (h, yaw, rate, dt) => { const a = turn(yaw - h.yaw), k = clamp(a * 2.2, -rate, rate); h.turn = to(h.turn, k, 4, dt); h.yaw += h.turn * dt; return Math.abs(a); };
  /* ---- they are solid to each other. A body is five rounds in a row, from the tail to the nose: whoever comes against another is turned and pushed aside, the lighter one
     more; and those who walk see it coming and go round ---- */
  const OFF = [-.42, -.24, -.04, .17, .36], FAT = [.55, 1, 1.25, 1.1, .85], size = h => h.hl ??= KINDS[h.kind].len * h.s, fat = h => h.hw ??= (h.kind === 'ankylo' ? .17 : h.kind === 'raptor' ? .085 : .125) * size(h);
  const apart = dt => { for (let i = 0; i < herd.length; i++) { const a = herd[i]; if (!a.first) continue; for (let j = i + 1; j < herd.length; j++) { const b = herd[j], la = size(a), lb = size(b), dx = b.x - a.x, dz = b.z - a.z, far = (la + lb) * .62; if (!b.first || dx * dx + dz * dz > far * far) continue;
      const ca = Math.cos(a.yaw), sa = -Math.sin(a.yaw), cb = Math.cos(b.yaw), sb = -Math.sin(b.yaw), wa = fat(a), wb = fat(b); let e = 0, nx = 0, nz = 0, oa = 0, ob = 0;
      for (let p = 0; p < 5; p++) for (let q = 0; q < 5; q++) { const A = OFF[p] * la, B = OFF[q] * lb, x = dx + cb * B - ca * A, z = dz + sb * B - sa * A, d = Math.hypot(x, z) || .01, o = wa * FAT[p] + wb * FAT[q] - d; if (o > e) { e = o; nx = x / d; nz = z / d; oa = A; ob = B; } }
      if (!e) continue; const ma = la * la * (star === a ? 9 : 1), mb = lb * lb * (star === b ? 9 : 1), hid = a.d > 260 && b.d > 260, m = hid ? e : Math.min(e, dt * (.5 + e * 1.2)), ka = m * mb / (ma + mb), kb = m * ma / (ma + mb);
      for (const [h, k, sg, c, s, o, l] of [[a, ka, -1, ca, sa, oa, la], [b, kb, 1, cb, sb, ob, lb]]) { const X = nx * k * sg, Z = nz * k * sg, x = h.x + X, z = h.z + Z; if (clear(x, z, KINDS[h.kind].rad * .5) || !clear(h.x, h.z, KINDS[h.kind].rad * .5)) { h.x = x; h.z = z; } if (Math.abs(o) > l * .1) h.yaw += clamp((X * s - Z * c) / o * .7, -dt * .5, dt * .5); } } } };
  /* which way to lean so as to pass beside whoever is ahead, and how much room is left in front */
  const way_ = [0, 99]; const ahead = h => { let lean = 0, room_ = 99; const c = Math.cos(h.yaw), s = -Math.sin(h.yaw), l = size(h), w = fat(h), see = l * .9 + 5 + (KINDS[h.kind].quick ? 7 : 0), nose = l * .42;
    for (const o of herd) { if (o === h) continue; const dx = o.x - h.x, dz = o.z - h.z, L = size(o); if (dx * dx + dz * dz > (see + L * .6) ** 2) continue; const co = Math.cos(o.yaw), so = -Math.sin(o.yaw), W = fat(o); for (let q = 0; q < 5; q++) { const x = dx + co * OFF[q] * L, z = dz + so * OFF[q] * L, f = x * c + z * s - nose, side = -x * s + z * c, need = (w * 1.2 + W * FAT[q]) * 1.25 + .4; if (f < -nose * .5 || f > see || Math.abs(side) > need) continue;
        const k = (1 - Math.max(0, f) / see) * (1.25 - Math.abs(side) / need); const sg = Math.abs(side) < .5 ? (h.lean || (h.lean = h.ph > 4.5 ? 1 : -1)) : side > 0 ? 1 : -1; lean += sg * k; if (Math.abs(side) < need * .8) room_ = Math.min(room_, f - W * FAT[q]); } } if (!lean) h.lean = 0; else h.lean = Math.sign(lean); way_[0] = clamp(lean, -1.15, 1.15); way_[1] = room_; return way_; };
  const open = (h, st, t) => { h.st = st; h.at = t; h.said = 0; };
  const think = (h, S, t, dt) => { h.want.eyes = Math.hypot(cp.x - h.x, cp.z - h.z) < 80 ? P3 : null;   /* its eyes follow you, wherever its head is */ const Kd = KINDS[h.kind], R = S.R, w = h.want, dx = cp.x - h.x, dz = cp.z - h.z, d = h.d = Math.hypot(dx, dz), el = t - h.at, sees = onFoot && d < Kd.notice, toYou = Math.atan2(-dz, dx); w.look = null; w.bend = 0; w.up = 0; w.jaw = 0; w.shake = 0; w.alert = 0; w.chew = 0; w.tilt = 0; w.side = 0; w.puff = 0; w.blow = 0; w.lid = 0; w.fast = Kd.slow || 2.2; w.snap = 5; w.quick = Kd.quick ? 6 : Kd.slow ? 1.4 : 2.6; let v = 0;
    if (star === h && (!onFoot || d > Kd.near * 2.4) && h.st !== 'roam') { star = null; h.cool = t + 4; open(h, 'roam', t); }
    if (!star && onFoot && d < Kd.near && d > 1.2 && t > h.cool && h.s > .7) { star = h; open(h, 'face', t); warm([Kd.voice, 'huff']); }
    if (star === h) { w.look = P3; w.alert = 1; const eyeY = cp.y - ground(h.x, h.z), up = .3, aim = reachFor(R, h.s, Math.max(.8, eyeY + (R.M.snout[1] - R.M.mouth[1]) * h.s * 1.3), up), D = aim.x + Kd.gap, err = d - D;
      if (h.st === 'face') { const a = steer(h, toYou, Kd.spin, dt); if (a < .3 || el > 6) open(h, 'come', t); }
      else if (h.st === 'come') { steer(h, toYou, Kd.spin * .8, dt); const mxv = Math.max(.9, Math.min(Kd.speed, 2.2)); v = clamp(err * .9, -mxv * .6, mxv); w.bend = aim.f * ease(clamp(1 - Math.abs(err) / (Kd.len * .55), 0, 1)); w.jaw = .08 + .05 * Math.sin(t * 2); if ((Math.abs(err) < .3 && Math.abs(h.v) < .5 && Math.abs(h.b.bend - aim.f) < .1) || el > (Kd.slow ? 18 : 9)) open(h, 'roar', t);   /* the head all the way down first */ }
      else if (h.st === 'roar') { steer(h, toYou, Kd.spin * .5, dt); const pre = Kd.slow ? 1.1 : .62, u = el - pre, end = Kd.roar; w.fast = Kd.slow ? 1.6 : 13; w.quick = Kd.slow ? 2 : 9;
        if (u < 0) { w.bend = aim.f - (Kd.slow ? .02 : .13); w.jaw = .22 * ease(clamp(1 + u / pre, 0, 1)); w.puff = 1; w.up = .08; w.fast = Kd.slow || 5; }
        else if (u < end) { const k = u / end; w.bend = aim.f; w.up = up + .05 * Math.sin(u * 5); w.jaw = 1.08 - .12 * k + .03 * Math.sin(u * 9); w.snap = Kd.slow ? 4 : 13; w.shake = Math.sin(Math.min(1, k * 4) * Math.PI / 2) * (1 - k * .6); w.side = Math.sin(u * (Kd.slow ? 1.1 : 2.4)) * (Kd.slow ? .05 : .13); w.lid = .12; w.blow = Math.min(1, k * 7) * (1 - k * k);
        }
        else if (u < end + .5) { w.bend = aim.f; w.jaw = .1; w.up = .1; w.snap = 10; } else open(h, 'sniff', t);
        /* one roar, once: not again on its way out, when the next thing it does has already begun */
        if (h.st === 'roar' && u > -.06 && !h.said) { h.said = 1; callT = Math.max(callT, 16); say(Kd.voice, ...h.b.head, 1, 14, (Kd.pitch || 1) * (.97 + Math.random() * .06) / Math.pow(h.s, .35)); shudder(.9, 900); } if (h.st === 'roar' && u > .9 && h.said === 1) { h.said = 2; shudder(.6, 800); } }
      else if (h.st === 'sniff') { steer(h, toYou, Kd.spin * .3, dt); w.alert = .4; w.bend = aim.f + .03; w.tilt = .2 * Math.sin(el * 1.5) * (Kd.slow ? .4 : 1); w.up = .06; w.side = (Kd.quick ? .8 : h.kind === 'rex' ? 1.0 : .7) * Math.sin(Math.min(el, 3.2) * 1.95) * (h.ph > 4.5 ? 1 : -1); w.jaw = .05 * (Math.sin(el * 9) > .4 ? 1 : 0); w.puff = Math.max(0, Math.sin(el * 5)) * .6; if (el > .7 && !h.said) { h.said = 1; say('huff', ...h.b.mouth, .7, 5, (Kd.pitch || 1) / Math.pow(h.s, .3)); for (let q = 0; q < 6; q++) mist.add(h.b.mouth, h.b.fwd, 2.4, .4, .15 * h.s); } if (el > 3.4) { star = null; h.cool = t + Kd.cold + Math.random() * 9; h.next = t + 12; open(h, 'roam', t); } }
    } else {
      if (sees) { w.look = d < Kd.notice * .75 || Math.sin(t * .21 + h.ph * 3) > -.2 ? P3 : null; w.alert = d < Kd.near * 1.6 ? .6 : .1; }
      if (h.st === 'call') { const k = el / (Kd.roar + .5); w.bend = Kd.slow ? -.12 : -.22; w.up = .25; w.jaw = k < .12 ? k * 8 : k < .85 ? 1 : 0; w.snap = 9; w.shake = k > .1 && k < .8 ? .55 : 0; if (!h.said && k > .08) { h.said = 1; say(Kd.voice, ...h.b.head, .9, 46, (Kd.pitch || 1) * (.94 + Math.random() * .1) / Math.pow(h.s, .35)); } if (k > 1) open(h, 'roam', t); }
      else if (h.st === 'graze') { if (w.look && d < Kd.near * 1.5) { open(h, 'roam', t); h.next = t + 6; } w.look = null; const q = reachFor(R, h.s, (Kd.graze || 1) * h.s, -.55); w.bend = q.f * (el < h.len - 2 ? 1 : 0); w.up = -.55 * (el < h.len - 2 ? 1 : 0); w.chew = el > 1.6 && Math.sin(t * .8 + h.ph) > -.4 ? 1 : 0; w.fast = 1.1; if (el > h.len) { open(h, 'roam', t); h.next = t + 14 + Math.random() * 26; } }
      else if (h.st === 'gaze') { w.up = Math.sin(el * .7 + h.ph) * .16; w.jaw = h.yawn && el > 1.6 && el < 4.2 ? Math.sin((el - 1.6) / 2.6 * Math.PI) * 1.1 : 0; w.snap = 3; if (w.jaw > .5) w.lid = .55; if (el > h.len) { open(h, 'roam', t); h.next = t + 16 + Math.random() * 26; } }
      else { if (h.L) { let g = 0; while (g++ < 40) { ptOf(h.L, h.th, h.off, pt); if (Math.hypot(pt[0] - h.x, pt[1] - h.z) > Kd.rad * 1.5) break; h.th += h.dir * .02; } const [lean, free] = ahead(h), a = steer(h, Math.atan2(-(pt[1] - h.z), pt[0] - h.x) + lean, Kd.spin, dt); h.free = free; v = Kd.speed * Math.sqrt(h.s) * clamp(1.25 - a * .8, .25, 1); } else h.turn = to(h.turn, 0, 3, dt);
        if (t > h.next) { if (Kd.graze && Math.random() < .7) { open(h, 'graze', t); h.len = 8 + Math.random() * 10; } else { open(h, 'gaze', t); h.len = 5 + Math.random() * 5; h.yawn = Math.random() < .5; } } }
      /* nobody is walked over: you, or each other */
      if (v) { const cY = Math.cos(h.yaw), sY = -Math.sin(h.yaw); if (onFoot && d < Kd.rad * 1.5 + 2 && dx * cY + dz * sY > -1) v = 0; v *= clamp(h.free / (1.5 + Kd.speed * .9), .12, 1); }
    }
    h.v = to(h.v, v, Kd.quick ? 3 : 1.8, dt); if (Math.abs(h.v) < .02 && !v) h.v = 0; const nx = h.x + Math.cos(h.yaw) * h.v * dt, nz = h.z - Math.sin(h.yaw) * h.v * dt; if (star !== h || clear(nx, nz, Kd.rad * .55) || !clear(h.x, h.z, Kd.rad * .55)) { h.x = nx; h.z = nz; } else h.v = 0; };

  /* ---- every frame ---- */
  let frame = 0, wait = 0; const lod = { 0: [], 1: [], 2: [] };
  let lastT = 0;
  ticks.push((t, dt) => { lastT = t; camera.getWorldPosition(cp); group.worldToLocal(cp); const far = Math.hypot(cp.x - CO.x, cp.z - CO.z); if (far > 1500) return; dt = Math.min(dt, .1); frame++;
    if ((wait -= dt) < 0) { wait = .3; const S = order.map(k => sets[k]); if (!S.some(q => q.state === 1)) { const q = S.find(q => q.state === 0); if (q) load(q); } for (const q of S) if (q.state === 2 && !q.sheet && q.list.some(h => h.d < (lite ? 60 : 110))) { sheet(q); break; } }
    camera.getWorldDirection(cd); { const l = Math.hypot(cd.x, cd.z) || 1; ear[0] = -cd.z / l; ear[1] = cd.x / l; } P3[0] = cp.x; P3[1] = cp.y; P3[2] = cp.z; const hy = cp.y - ground(cp.x, cp.z); onFoot = hy > -.5 && hy < 3.4; let si = 0;
    for (const k of order) { const S = sets[k]; if (S.state !== 2) continue; const { R, skin, list, draw } = S, data = skin.tex.image.data, rows = []; let dirty = false;
      for (const h of list) { h.acc = (h.acc || 0) + dt; const dd = h.d, every = h.first && dd > 700 ? 12 : h.first && dd > 260 ? 4 : h.first && dd > 120 ? 2 : 1; if ((frame + h.row) % every) { rows.push(h); continue; } const q = Math.min(h.acc, .25); h.acc = 0; h.first = 1; dirty = true;
        if (k === 'ptero') { h.a += h.sp * q / h.R; h.x = CO.x + Math.cos(h.a) * h.R; h.z = CO.z + Math.sin(h.a) * h.R; h.y = RY + h.h + Math.sin(t * .2 + h.ph) * 8; const dir = Math.sign(h.sp), gl = Math.sin(t * .23 + h.ph * 3) > .2 ? .18 : 1, f = t * 2.6 + h.ph; h.yaw = Math.atan2(-Math.cos(h.a) * dir, -Math.sin(h.a) * dir); h.gl = to(h.gl || 0, gl, 2, q); const w = h.want; w.bank = dir * .3; w.flap = Math.sin(f) * .55 * h.gl + .1; w.flap2 = Math.sin(f - .9) * .4 * h.gl - .04; w.low = -Math.sin(f) * .12 * h.gl; w.jaw = Math.sin(t * .31 + h.ph) > .93 ? .9 : 0; h.d = Math.hypot(h.x - cp.x, h.y - cp.y, h.z - cp.z); pose(R, h, h.b, w, t, q, ground, data, h.row); }
        else { think(h, S, t, q); pose(R, h, h.b, h.want, t, q, ground, data, h.row); const Kd = KINDS[k]; /* the sound begins in the blades a tenth of a second before the weight comes down, and a headset is late besides: it is sent off ahead, to be heard as the foot lands */
          for (const f of h.b.feet) { if (f.up && !f.told && f.left < .11 + late()) { f.told = 1; const heavy = Kd.big * h.s; if (h.d < 18 + heavy * 45) say('herbe' + (1 + Math.floor(Math.random() * 3)), f.x, f.y, f.z, .1 + heavy * .62, 3 + heavy * 5, 1.5 - Math.min(1, heavy) * .62 + Math.random() * .12); } if (f.hit) { f.hit = 0; if (h.d < 9 && Kd.big > .9) shudder(.25, 60); } } }
        rows.push(h); }
      if (dirty) skin.tex.needsUpdate = true;
      /* which of the three bodies each one wears */
      lod[0].length = lod[1].length = lod[2].length = 0; rows.sort((a, b) => a.d - b.d); for (const h of rows) { const size = (R.M.len || 4) * h.s, dx = h.x - cp.x, dz = h.z - cp.z, dy = (h.y || cp.y) - cp.y, q = h.d; if (q > size * 1.6 && (dx * cd.x + dy * cd.y + dz * cd.z) < q * .05) continue; const a = q / size; if (a > 60 && hy < 40) continue;   /* from the ground, that far, the woods hide it (Dec 25, 2026) */ lod[S.sheet === 2 && lod[0].length < (low ? 1 : lite ? 2 : 6) && a < (low ? 3 : lite ? 3.5 : 8) ? 0 : lod[1].length < (low ? 3 : 20) && a < (low ? 9 : lite ? 12 : 26) ? 1 : 2].push(h); }
      for (const i of ['0', '1', '2']) { const o = draw[i], l = lod[i]; if (!o) continue; const a = o.geometry.attributes.slot; l.forEach((h, j) => { a.array[j] = h.row; }); a.needsUpdate = l.length > 0; o.geometry.instanceCount = l.length; o.visible = l.length > 0; }
      if (k !== 'ptero') for (const h of rows) { if (h.d > 420) continue; const w = R.M.len * h.s; M.compose(V.set(h.x, ground(h.x, h.z) + .05, h.z), Q.setFromEuler(E.set(0, h.yaw, 0)), Sc.set(w * .8, 1, KINDS[k].rad * h.s * .72)); shadows.setMatrixAt(si++, M); if (h.d < 45) for (const f of h.b.feet) { const z = R.hip * h.s * .3 * (f.up ? .8 : 1); M.compose(V.set(f.x + Math.cos(h.yaw) * z * .25, ground(f.x, f.z) + .06, f.z - Math.sin(h.yaw) * z * .25), Q, Sc.set(z * 1.25, 1, z)); shadows.setMatrixAt(si++, M); } } }
    apart(dt); shadows.count = si; shadows.instanceMatrix.needsUpdate = true; mist.step(dt); { const S = star && sets[star.kind], on = S && S.state === 2 && star.d < 25 && (star.st === 'roar' || star.st === 'sniff' || star.st === 'come'); spit.step(dt, t, on ? S : null, on ? star : null, on ? star.want.blow || 0 : 0, cp); }
    /* one of them calls across the valley */
    if ((callT -= dt) < 0) { callT = 14 + Math.random() * 22; const L = herd.filter(h => h.b && h.st === 'roam' && h !== star && h.d < 260 && h.d > 12); if (L.length) open(L[Math.floor(Math.random() * L.length)], 'call', t); } });
  return { herd, flyers, sets, count: herd.length + flyers.length, get star() { return star; }, KINDS, call: h => { star = h; h.cool = 0; open(h, 'face', lastT); } };   /* call: for the front-page film, that one comes to you */
}
