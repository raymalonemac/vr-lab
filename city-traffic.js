/* ---------------------------------------------------------------------------
   DOWNTOWN — the traffic and its lights.

   Cars, cabs, pick-ups, delivery trucks, buses and people on bikes run both
   ways along the avenue and up and down the two side streets. They keep
   their distance, stop at the red lights, and stop for you if you stand in
   the road. Cars are parked along both curbs.

   Each kind of vehicle is ONE shape (body, glass, wheels, in vertex colours)
   drawn as instances, tinted by its paint; its lamps are a second shape that
   glows. Headlight beams on the road and the glow round the lamps are one
   mesh each for the whole street.
   --------------------------------------------------------------------------- */
import { carSkin } from './car-skin.js';
import { snowy } from './season.js';
import { block } from './soft.js';
import { vehicles } from './cars.js';
import { PHONE, HAND, OLD, MID, HEADSET2, slim } from './lean.js';
import { slim as fewer } from './lighter.js';
export function traffic(K) {
  const { THREE, group, low, tex, rnd, pick, put, ticks, camera, ENV, C } = K;
  const { RW, LEN, FAR, RY, CX, CH } = C;

  /* ---------------- shapes ---------------- */
  const builder = () => { const pos = [], nor = [], col = [], M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    const add = (geo, x, y, z, c, rx = 0, ry = 0, rz = 0) => { const g = geo.index ? geo.toNonIndexed() : geo; g.applyMatrix4(M.compose(new THREE.Vector3(x, y, z), q.setFromEuler(e.set(rx, ry, rz)), new THREE.Vector3(1, 1, 1)));
      const p = g.attributes.position.array, n = g.attributes.normal.array; for (let i = 0; i < p.length; i++) { pos.push(p[i]); nor.push(n[i]); } for (let i = 0; i < p.length / 3; i++) col.push(c[0], c[1], c[2]); };
    return { add,
      box: (w, h, d, x, y, z, c, rz = 0) => add(block(THREE, w, h, d), x, y, z, c, 0, 0, rz),
      wheel: (r, w, x, z) => { add(new THREE.CylinderGeometry(r, r, w, low ? 10 : 16), x, r, z, TYRE, Math.PI / 2); add(new THREE.CylinderGeometry(r * .58, r * .58, w + .02, low ? 8 : 12), x, r, z, HUB, Math.PI / 2); },
      /* a side profile [[x,y]…] pushed across the width */
      slab: (pts, width, c, bevel = .05) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath();
        const g = new THREE.ExtrudeGeometry(s, { depth: width - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: low ? 1 : 2, curveSegments: 2 }); g.translate(0, 0, -(width - bevel * 2) / 2); add(g, 0, 0, 0, c); },
      done: () => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return g; },
    }; };
  const PAINT = [1, 1, 1], GLASS = [.07, .09, .12], TYRE = [.03, .03, .03], HUB = [.5, .5, .52], DARK = [.05, .05, .06], CHROME = [.75, .75, .78], HEAD = [1, .95, .8], TAIL = [1, .07, .04], AMBER = [1, .62, .1], WARM = [.95, .82, .6];
  const cycle = () => { const B = builder(), Lm = builder(), FR = [.16, .16, .18], LEG = [.07, .08, .12], SKIN = [.7, .52, .42], N1 = low ? 8 : 14;
    const V1 = new THREE.Vector3(), qq = new THREE.Quaternion(), ee = new THREE.Euler(), UP1 = new THREE.Vector3(0, 1, 0);
    /* a tube or a limb from one point to another, round at both ends; a ball, squashed as needed */
    const rod = (a, b, r, c, r2 = r) => { V1.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const L = V1.length(), g = r === r2 ? new THREE.CapsuleGeometry(r, L, low ? 3 : 5, N1) : new THREE.CylinderGeometry(r2, r, L, N1); ee.setFromQuaternion(qq.setFromUnitVectors(UP1, V1.normalize())); B.add(g, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, c, ee.x, ee.y, ee.z); };
    const ball = (r, x, y, z, c, sx = 1, sy = 1, sz = 1, rz = 0, half = 0) => { const g = new THREE.SphereGeometry(r, N1 + 4, low ? 8 : 12, 0, Math.PI * 2, 0, half || Math.PI); g.scale(sx, sy, sz); B.add(g, x, y, z, c, 0, 0, rz); };
    for (const x of [.52, -.52]) { B.add(new THREE.TorusGeometry(.32, .018, 8, low ? 20 : 36), x, .35, 0, TYRE); B.add(new THREE.TorusGeometry(.295, .01, 6, low ? 20 : 36), x, .35, 0, HUB); for (let a = 0; a < 6; a++) { const t = a * Math.PI / 6; rod([x - Math.cos(t) * .29, .35 - Math.sin(t) * .29, 0], [x + Math.cos(t) * .29, .35 + Math.sin(t) * .29, 0], .0035, HUB); } rod([x, .35, -.05], [x, .35, .05], .02, HUB); }
    const SE = [-.3, .86, 0], BB = [-.05, .33, 0], HD = [.36, .84, 0], HL = [.4, .7, 0]; rod(SE, BB, .018, FR); rod([-.28, .8, 0], HD, .018, FR); rod(BB, HL, .021, FR); rod(HD, HL, .022, FR); for (const z of [-.04, .04]) { rod(HL, [.52, .35, z], .012, FR); rod(BB, [-.52, .35, z], .011, FR); rod([-.27, .76, 0], [-.52, .35, z], .01, FR); }
    rod([.36, .84, 0], [.38, .98, 0], .014, FR); rod([.38, .99, -.22], [.38, .99, .22], .013, FR); ball(.12, -.32, .91, 0, DARK, 1.2, .32, .62); B.add(new THREE.CylinderGeometry(.09, .09, .012, N1).rotateX(Math.PI / 2), BB[0], BB[1], .05, HUB);
    /* the rider: hips on the saddle, back bent to the bars, a helmet */
    const HP = [-.28, 1.0, 0], SH = [.06, 1.42, 0]; rod(HP, SH, .135, PAINT); ball(.16, SH[0] - .02, SH[1] - .02, 0, PAINT, .85, .8, 1.25); ball(.15, HP[0], HP[1], 0, LEG, 1, .85, 1.1); rod([.1, 1.5, 0], [.15, 1.6, 0], .05, SKIN);
    ball(.1, .19, 1.68, 0, SKIN, 1, 1.18, .86); ball(.022, .29, 1.665, 0, SKIN); ball(.125, .175, 1.715, 0, PAINT, 1.2, .95, .95, -.08, Math.PI * .55); for (const z of [-.04, 0, .04]) ball(.02, .15, 1.828, z, DARK, 4, .4, .5);
    for (const z of [-1, 1]) { rod([.06, 1.4, z * .17], [.2, 1.17, z * .21], .048, PAINT); rod([.2, 1.17, z * .21], [.36, 1.02, z * .19], .038, PAINT); ball(.04, .385, 1.005, z * .19, SKIN);
      const K1 = z > 0 ? [.14, .92, .1] : [.08, .7, -.1], F1 = z > 0 ? [-.02, .5, .11] : [-.1, .2, -.11]; rod([-.26, .97, z * .08], K1, .072, LEG); rod(K1, F1, .048, LEG); ball(.05, F1[0] + .05, F1[1] - .03, F1[2], DARK, 2, .75, .85); rod([F1[0] + .03, F1[1] - .075, z * .07], [F1[0] + .03, F1[1] - .075, z * .15], .012, HUB); rod([BB[0], BB[1], z * .06], [F1[0] + .03, F1[1] - .075, z * .06], .011, HUB); }
    Lm.add(new THREE.SphereGeometry(.035, 10, 8), .43, .93, 0, HEAD); Lm.add(new THREE.SphereGeometry(.028, 10, 8), -.42, .78, 0, TAIL);
    return { body: B.done(), lamps: Lm.done(), L: 1.8, front: .9, head: .93, bike: 1 }; };
  const KINDS = { ...vehicles(THREE, { lite: low || PHONE || HAND })   /* Dec 24, 2026: he chose the lighter car for newer iPhones too (a full one is 51,600 triangles, ten of them near you half a million) */, bike: cycle() }, _shared = (K.carKinds = KINDS), FARK = vehicles(THREE, { tiny: true }), NEAR = OLD ? 11 : MID ? 16 : low || PHONE ? 19 : HAND ? 30 : 46;   /* cars.js; a light shape for those further than NEAR */
  const COLORS = ['#c3c6ca', '#1a1b1e', '#f1eee6', '#5a1014', '#14315a', '#3a3d42', '#7a8a94', '#254a34', '#9a1c1c', '#c8b890', '#2a2f4a'];
  const TRUCKS = ['#f1eee6', '#d8d2c4', '#4a3524', '#1f4a8a', '#e9a81c'], JACKETS = ['#e84a3a', '#f2c230', '#3ad0ff', '#f1eee6', '#7dff9a', '#ff7ac8'];
  const paintOf = kind => kind === 'taxi' ? '#f2c230' : kind === 'bus' ? pick(['#1f5fae', '#e9e6dc']) : kind === 'truck' ? pick(TRUCKS) : kind === 'bike' ? pick(JACKETS) : pick(COLORS);

  /* ---------------- the lights at the two crossings ---------------- */
  const CYC = 44;
  const phase = (i, t) => { const u = (t + i * 9) % CYC; return u < 21 ? 'gr' : u < 24 ? 'yr' : u < 25.5 ? 'rr' : u < 38 ? 'rg' : u < 41 ? 'ry' : 'rr'; };   /* [avenue, side street] */
  K.signal = phase;
  const lamps = [], peds = [], heads = [];
  const mast = (i, axis, px, pz, ax, az, d, fx, fz) => {
    put('cone', 'metal', .3, 7, .3, px, 3.5, pz, '#3f444b'); put('cyl', 'metal', .5, .5, .5, px, .25, pz, '#3f444b'); put('box', 'metal', ax ? d + .9 : .14, .14, az ? d + .9 : .14, px + ax * (d + .9) / 2, 6.75, pz + az * (d + .9) / 2, '#3f444b');
    for (const [dd, y] of [[d, 6.1], [.0, 3.5]]) { const hx = px + ax * dd + (dd ? 0 : fx * .34), hz = pz + az * dd + (dd ? 0 : fz * .34);
      ((K.stands ??= {}).light ??= []).push([hx, y, hz, Math.atan2(-fz, fx), '#17191c']);
      ['r', 'y', 'g'].forEach((k, n) => lamps.push({ i, axis, k, x: hx + fx * .115, y: y + .34 - n * .34, z: hz + fz * .115 })); heads.push({ i, axis, fx, fz, x: hx + fx * .3, y, z: hz + fz * .3 }); }
    /* the walk / don't-walk boxes on the post: one for each way you can cross from this corner */
    peds.push({ i, axis: 0, x: px + .27 * (px > CX[i] ? 1 : -1), y: 2.7, z: pz }, { i, axis: 1, x: px, y: 2.7, z: pz + .27 * (pz > 0 ? -1 : 1) });
  };
  CX.forEach((cx, i) => {
    mast(i, 0, cx + CH + 1.0, RW + .7, 0, -1, RW + .7 - 1.65, -1, 0);    /* for the cars going east */
    mast(i, 0, cx - CH - 1.0, -RW - .7, 0, 1, RW + .7 - 1.65, 1, 0);     /* west */
    mast(i, 1, cx + CH + .7, -RW - 1.0, -1, 0, CH + .7 - 2.4, 0, 1);     /* north, up the side street */
    mast(i, 1, cx - CH - .7, RW + 1.0, 1, 0, CH + .7 - 2.4, 0, -1);      /* south */
  });
  const lampMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(.105, 10, 8), new THREE.MeshBasicMaterial({ toneMapped: false }), lamps.length);
  const pedMesh = new THREE.InstancedMesh(block(THREE, .2, .22, .2), new THREE.MeshBasicMaterial({ toneMapped: false }), peds.length);
  { const M = new THREE.Matrix4(); lamps.forEach((l, n) => lampMesh.setMatrixAt(n, M.makeTranslation(l.x, l.y, l.z))); peds.forEach((p, n) => { pedMesh.setMatrixAt(n, M.makeTranslation(p.x, p.y, p.z)); put('box', 'metal', .26, .05, .26, p.x, p.y + .135, p.z, '#0c0c0e'); }); }
  lampMesh.frustumCulled = pedMesh.frustumCulled = false; group.add(lampMesh, pedMesh);
  const LIT = { r: new THREE.Color('#ff2a1c'), y: new THREE.Color('#ffb81f'), g: new THREE.Color('#2bff8a') }, DIM = { r: new THREE.Color('#2a0806'), y: new THREE.Color('#2a1c05'), g: new THREE.Color('#062a16') }, WALK = new THREE.Color('#aebfd0'), DONT = new THREE.Color('#d4500c');
  const glowT = tex(64, 64, (g, w) => { const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.3, 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); });
  const dots = (n, size) => { const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    const p = new THREE.Points(geo, new THREE.PointsMaterial({ map: glowT, size, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, sizeAttenuation: true })); p.frustumCulled = false; p.renderOrder = 3; group.add(p); geo.pts = p; return geo; };
  const headGlow = dots(heads.length, 1.7); heads.forEach((h, n) => headGlow.attributes.position.setXYZ(n, h.x, h.y, h.z));
  let shown = '';
  const showLights = t => { const st = CX.map((_, i) => phase(i, t)), key = st.join(''); if (key === shown) return; shown = key;
    lamps.forEach((l, n) => lampMesh.setColorAt(n, st[l.i][l.axis] === l.k ? LIT[l.k] : DIM[l.k])); lampMesh.instanceColor.needsUpdate = true;
    peds.forEach((p, n) => pedMesh.setColorAt(n, st[p.i][p.axis] === 'g' ? WALK : DONT)); pedMesh.instanceColor.needsUpdate = true;
    };
  /* a lamp shines forward only: from behind its box you see the box */
  const eye = new THREE.Vector3(); const shine = t => { K.camera.getWorldPosition(eye); group.worldToLocal(eye); heads.forEach((h, n) => { const dx = eye.x - h.x, dz = eye.z - h.z, f = Math.max(0, Math.min(1, (dx * h.fx + dz * h.fz) / (Math.hypot(dx, dz) || 1) * 1.6 - .1)) * .7, c = LIT[phase(h.i, t)[h.axis]]; headGlow.attributes.color.setXYZ(n, c.r * f, c.g * f, c.b * f); }); headGlow.attributes.color.needsUpdate = true; }; ticks.push(t => shine(t));


  /* ---------------- lanes ---------------- */
  const ZL = 96, lanes = [];
  const lane = (x0, z0, dx, dz, len, stops, kinds, n, v0) => { const Lr = { x0, z0, dx, dz, len, stops, v: [], yaw: Math.atan2(-dz, dx) };
    for (let k = 0; k < n; k++) { const kind = pick(kinds); Lr.v.push({ kind, s: (k + rnd() * .6) * len / n, v: v0 * (.8 + rnd() * .3), v0: v0 * (.85 + rnd() * .3) * (kind === 'bus' ? .8 : kind === 'truck' ? .88 : 1), L: KINDS[kind].L, lane: Lr, col: new THREE.Color(paintOf(kind)) }); }
    Lr.v.sort((a, b) => a.s - b.s); lanes.push(Lr); return Lr; };
  const MIX = ['sedan', 'sedan', 'sedan', 'sedan', 'taxi', 'taxi', 'suv', 'suv', 'pickup', 'pickup', 'truck', 'bus'], nMain = OLD ? 1 : low ? 3 : 4, nSide = 1;   /* a quiet town */
  /* the avenue: east on the south side, west on the north; a red light holds the nose 4.8 m short of the crossing */
  lane(-FAR, 1.65, 1, 0, FAR * 2, CX.map((cx, i) => ({ s: cx - CH - 4.8 + FAR, i, axis: 0 })), MIX, MID ? 2 : nMain, 11);
  lane(FAR, -1.65, -1, 0, FAR * 2, CX.map((cx, i) => ({ s: FAR - (cx + CH + 4.8), i, axis: 0 })).reverse(), MIX, MID ? 1 : nMain, 11);
  lane(-FAR, 3.85, 1, 0, FAR * 2, CX.map((cx, i) => ({ s: cx - CH - 4.8 + FAR, i, axis: 0 })), ['bike'], OLD ? 0 : low ? 2 : 3, 5.2);
  lane(FAR, -3.85, -1, 0, FAR * 2, CX.map((cx, i) => ({ s: FAR - (cx + CH + 4.8), i, axis: 0 })).reverse(), ['bike'], OLD || MID ? 1 : low ? 2 : 3, 5.2);
  CX.forEach((cx, i) => { lane(cx + 1.6, ZL, 0, -1, ZL * 2, [{ s: ZL - (RW + 4.8), i, axis: 1 }], MIX.slice(0, 10), nSide, 9); lane(cx - 1.6, -ZL, 0, 1, ZL * 2, [{ s: ZL - (RW + 4.8), i, axis: 1 }], MIX.slice(0, 10), OLD ? 0 : nSide, 9); });
  const moving = lanes.flatMap(l => l.v);

  /* parked along both curbs, noses the way the traffic runs */
  const cine = (K.shops || []).find(o => o.id === 'cinema'), cineX = cine ? (cine.x0 + cine.x1) / 2 : null;
  const HOLD = (K.crossX ?? -5.5) + 16; const parked = [], noPark = (x, side) => CX.some(cx => Math.abs(x - cx) < CH + 8) || (side < 0 && Math.abs(x + 58) < 9) || (side > 0 && Math.abs(x - 62) < 9) || (side > 0 && x > -67 && x < -52) || Math.abs(x - (K.crossX ?? -5.5)) < 7 || (cineX !== null && side < 0 && Math.abs(x - cineX) < 6);   /* the crosswalk to Pluuume's door and the view across it, and the cinema's doorstep */
  for (const side of [-1, 1]) for (let x = -LEN - 26; x < LEN + 26; x += 6) { if (noPark(x, side) || rnd() < (OLD ? .9 : MID ? .71 : .42)) continue; const kind = pick(['sedan', 'sedan', 'sedan', 'suv', 'suv', 'pickup', 'taxi', 'truck']); if (kind === 'truck' && rnd() < .6) continue;
    const pk = { kind, x: x + (rnd() - .5) * .5, z: side * (5.42 + (kind === 'truck' ? -.05 : 0)), yaw: side > 0 ? 0 : Math.PI, col: new THREE.Color(paintOf(kind)) }; if (!(side > 0 && Math.abs(pk.x - HOLD) < 5.7)) parked.push(pk); }   /* one place kept for the pink car */
  for (const cx of CX) for (const s of [-1, 1]) for (const sd of [-1, 1]) for (let z = 21; z < (low ? 50 : 88); z += 5.9) { if (rnd() < (OLD ? .97 : MID ? .85 : low ? .7 : .42)) continue; const kind = pick(['sedan', 'sedan', 'suv', 'sedan', 'pickup', 'suv']); parked.push({ kind, x: cx + s * 4.02, z: sd * z + (rnd() - .5) * .5, yaw: s * Math.PI / 2, col: new THREE.Color(paintOf(kind)) }); }   /* and down the side streets */

  /* ---------------- the meshes: one body and one set of lamps per kind ---------------- */
  const bodyMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .26, metalness: .4, envMap: ENV, envMapIntensity: 1.1 }), lampMat = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
  /* the paint goes on what is white in the shape: not on tyres, hubs, glass or somebody's face */
  bodyMat.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>\n#ifdef USE_INSTANCING_COLOR\nif (color.r + color.g + color.b < 2.96) vColor.rgb = color.rgb;\n#endif'); };
  carSkin(bodyMat, { salt: snowy() });
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), P = new THREE.Vector3(), ONE = new THREE.Vector3(1, 1, 1), WHITE = new THREE.Color(1, 1, 1);
  const sets = {};
  for (const [kind, G] of Object.entries(KINDS)) { const mv = moving.filter(v => v.kind === kind), pk = parked.filter(p => p.kind === kind); if (!mv.length && !pk.length) continue;
    const mk = g => { const m = new THREE.InstancedMesh(slim(THREE, g), bodyMat, mv.length + pk.length); m.frustumCulled = false; m.setColorAt(0, WHITE); m.count = 0; group.add(m); return m; }, body = mk(G.body), far = FARK[kind] ? mk(FARK[kind].body) : null, lampsM = mv.length ? new THREE.InstancedMesh(G.lamps, lampMat, mv.length) : null;
    mv.forEach((v, n) => { v.n = n; }); for (const p of pk) p.M = new THREE.Matrix4().compose(P.set(p.x, RY, p.z), q.setFromAxisAngle(UP, p.yaw), ONE).clone();
    if (lampsM) { lampsM.frustumCulled = false; group.add(lampsM); } let dot = null; if (HEADSET2 && far) { const g = fewer(THREE, FARK[kind].body, .35, .04); if (g !== FARK[kind].body) dot = mk(g); } sets[kind] = { body, far, dot, lamps: lampsM, pk, a: 0, b: 0, c: 0 }; }
  /* every car, every frame: into the fine shape or the light one */
  /* Dec 24, 2026: on a phone or a Quest 2, from the ground, a car further than 180 m is its lamps only: a hundred small cars the length of the avenue were 125,000 triangles */
  const FARCUT = low || PHONE ? 180 * 180 : HAND ? 230 * 230 : 0, ahead = new THREE.Vector3(), place = (S, M1, col, x, z) => { const d2 = (x - cam.x) ** 2 + (z - cam.z) ** 2; if (!S.far && cam.y < 30 && d2 > (low || HAND ? 8100 : 19600)) return;   /* a bicycle has no light shape: whole, twenty thousand triangles, at any distance (Dec 25, 2026) */ if (HEADSET2) { /* Dec 25, 2026: not those behind you, and from fifty-five metres a third shape, simpler still */ if (d2 > 80 && (x - cam.x) * ahead.x + (RY - cam.y) * ahead.y + (z - cam.z) * ahead.z < -.15 * Math.sqrt(d2) - 4) return; if (S.dot && d2 > 3025 && d2 < FARCUT) { const i = S.c++; S.dot.setMatrixAt(i, M1); S.dot.setColorAt(i, col); return; } } if (FARCUT && S.far && d2 > FARCUT && cam.y < 30) return; const near = !S.far || d2 < NEAR * NEAR && cam.y < 30, m = near ? S.body : S.far, i = near ? S.a++ : S.b++; m.setMatrixAt(i, M1); m.setColorAt(i, col); };
  /* headlight beams on the road, and the glow round head and tail lamps */
  const beamT = tex(64, 128, (g, w, h) => { const gr = g.createLinearGradient(0, h, 0, 0); gr.addColorStop(0, 'rgba(255,240,210,.9)'); gr.addColorStop(.35, 'rgba(255,240,210,.35)'); gr.addColorStop(1, 'rgba(255,240,210,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const m = g.createLinearGradient(0, 0, w, 0); m.addColorStop(0, 'rgba(0,0,0,1)'); m.addColorStop(.3, 'rgba(0,0,0,0)'); m.addColorStop(.7, 'rgba(0,0,0,0)'); m.addColorStop(1, 'rgba(0,0,0,1)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = m; g.fillRect(0, 0, w, h); });
  const beamGeo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).rotateY(-Math.PI / 2).translate(.5, 0, 0);   /* lies on the road, running forward (+x) from the nose */
  const beams = new THREE.InstancedMesh(beamGeo, new THREE.MeshBasicMaterial({ map: beamT, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, opacity: .5, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -12 }), moving.length); beams.frustumCulled = false; beams.renderOrder = 2; group.add(beams);
  const carGlow = dots(moving.length * 2, 1.7), S3 = new THREE.Vector3(), cam = new THREE.Vector3();
  if (K.dayBits) K.dayBits.night.push(beams, carGlow.pts);   /* headlights matter at night only */

  /* ---------------- driving ---------------- */
  const A = 2.4, Bk = 4.5;
  const out = { phase, moving, parked, siren: null, near: { d: 99, v: 0 }, honk: 0 };
  ticks.push((t, dt) => { showLights(t); const d = Math.min(dt, .05);
    camera.getWorldPosition(cam); group.worldToLocal(cam); let nd = 99, nv = 0;
    for (const Lr of lanes) { const you = (cam.x - Lr.x0) * Lr.dx + (cam.z - Lr.z0) * Lr.dz, off = Math.abs((cam.x - Lr.x0) * -Lr.dz + (cam.z - Lr.z0) * Lr.dx), inWay = off < 1.5 && cam.y < 2.6;
      for (let k = Lr.v.length - 1; k >= 0; k--) { const v = Lr.v[k], lead = Lr.v[k + 1], nose = v.s + v.L / 2; let gap = 1e3;
        if (lead) gap = lead.s - lead.L / 2 - nose - 1.6;
        const P0 = out.siren && out.siren.x !== null && Lr.dx ? (out.siren.x - Lr.x0) * Lr.dx : null;   /* the police are coming: along the avenue you stop short of them, or clear off if you are past; nobody comes out of a side street */
        if (P0 !== null && nose < P0 - 14) gap = Math.min(gap, P0 - 14 - nose);
        if (P0 === null || nose < P0 - 14) for (const st of Lr.stops) { if (st.s < nose - 1.5) continue; const c = phase(st.i, t)[st.axis], dist = st.s - nose; if (c === 'r' || (out.siren && st.axis === 1) || (c === 'y' && dist > v.v * 1.6)) gap = Math.min(gap, dist); break; }
        if (inWay && you > nose - .5) { const g2 = you - nose - 2.2; if (g2 < gap) { gap = g2; if (g2 < 4 && v.v < .3 && v.kind !== 'bike') out.honk = Math.max(out.honk, 1); } }
        const rush = P0 !== null && nose >= P0 - 14 ? 2 : 1;   /* already level with the place: clear off, quickly */
        const target = Math.min(v.v0 * rush, Math.sqrt(2 * Bk * .55 * Math.max(0, gap)));
        v.v += Math.max(-Bk * 1.6 * d, Math.min(A * rush * d, target - v.v)); if (v.v < .02) v.v = 0; v.s += v.v * d;
      }
      /* off the far end: come back at the start, another colour */
      while (Lr.v.length && Lr.v[Lr.v.length - 1].s > Lr.len) { const v = Lr.v.pop(); v.s -= Lr.len; const first = Lr.v[0]; if (first && v.s > first.s - first.L - 8) v.s = first.s - first.L - 8 - rnd() * 20; v.col.set(paintOf(v.kind)); Lr.v.unshift(v); }
    }
    if (HEADSET2) camera.getWorldDirection(ahead); q.identity(); let n = 0; const gp = carGlow.attributes.position, gc = carGlow.attributes.color;
    for (const Lr of lanes) { const aside = out.siren && Lr.dx && Math.abs(Lr.z0) < 2 ? .6 : 0; Lr.off = (Lr.off || 0) + (aside - (Lr.off || 0)) * Math.min(1, d * 1.6);   /* and you keep to the side */
      q.setFromAxisAngle(UP, Lr.yaw); for (const v of Lr.v) { const G = KINDS[v.kind], x = Lr.x0 + Lr.dx * v.s, z = Lr.z0 + Lr.dz * v.s + (Lr.z0 < 0 ? -1 : 1) * Lr.off, set = sets[v.kind];
      M.compose(P.set(x, RY, z), q, ONE); place(set, M, v.col, x, z); set.lamps.setMatrixAt(v.n, M);
      const bw = G.bike ? 1.2 : 4.4, bl = G.bike ? 4 : 13; M.compose(P.set(x + Lr.dx * G.front, RY + .02, z + Lr.dz * G.front), q, S3.set(bl, 1, bw)); beams.setMatrixAt(n, M);
      gp.setXYZ(n * 2, x + Lr.dx * (G.front + .05), RY + G.head, z + Lr.dz * (G.front + .05)); gc.setXYZ(n * 2, G.bike ? .35 : .95, G.bike ? .33 : .9, G.bike ? .3 : .75);
      const brake = v.v < v.v0 * .5 ? 1 : .45; gp.setXYZ(n * 2 + 1, x - Lr.dx * (G.L - G.front + .05), RY + G.head + .08, z - Lr.dz * (G.L - G.front + .05)); gc.setXYZ(n * 2 + 1, brake * (G.bike ? .5 : 1), .04 * brake, .03 * brake);
      const dd = Math.hypot(x - cam.x, z - cam.z); if (!G.bike && dd < nd) { nd = dd; nv = v.v; } n++; } }
    for (const s of Object.values(sets)) { for (const p of s.pk) place(s, p.M, p.col, p.x, p.z); for (const [m, n2] of [[s.body, s.a], [s.far, s.b], [s.dot, s.c]]) if (m) { m.count = n2; m.visible = n2 > 0; m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; } s.a = s.b = s.c = 0; if (s.lamps) s.lamps.instanceMatrix.needsUpdate = true; }
    beams.instanceMatrix.needsUpdate = true; gp.needsUpdate = true; gc.needsUpdate = true; out.near.d = nd; out.near.v = nv;
  });
  K.traffic = out; return out;
}
