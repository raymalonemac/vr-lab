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
export function traffic(K) {
  const { THREE, group, low, tex, rnd, pick, put, ticks, camera, ENV, C } = K;
  const { RW, LEN, FAR, RY, CX, CH } = C;

  /* ---------------- shapes ---------------- */
  const builder = () => { const pos = [], nor = [], col = [], M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    const add = (geo, x, y, z, c, rx = 0, ry = 0, rz = 0) => { const g = geo.index ? geo.toNonIndexed() : geo; g.applyMatrix4(M.compose(new THREE.Vector3(x, y, z), q.setFromEuler(e.set(rx, ry, rz)), new THREE.Vector3(1, 1, 1)));
      const p = g.attributes.position.array, n = g.attributes.normal.array; for (let i = 0; i < p.length; i++) { pos.push(p[i]); nor.push(n[i]); } for (let i = 0; i < p.length / 3; i++) col.push(c[0], c[1], c[2]); };
    return { add,
      box: (w, h, d, x, y, z, c, rz = 0) => add(new THREE.BoxGeometry(w, h, d), x, y, z, c, 0, 0, rz),
      wheel: (r, w, x, z) => { add(new THREE.CylinderGeometry(r, r, w, low ? 10 : 16), x, r, z, TYRE, Math.PI / 2); add(new THREE.CylinderGeometry(r * .58, r * .58, w + .02, low ? 8 : 12), x, r, z, HUB, Math.PI / 2); },
      /* a side profile [[x,y]…] pushed across the width */
      slab: (pts, width, c, bevel = .05) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath();
        const g = new THREE.ExtrudeGeometry(s, { depth: width - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: low ? 1 : 2, curveSegments: 2 }); g.translate(0, 0, -(width - bevel * 2) / 2); add(g, 0, 0, 0, c); },
      done: () => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return g; },
    }; };
  const PAINT = [1, 1, 1], GLASS = [.07, .09, .12], TYRE = [.03, .03, .03], HUB = [.5, .5, .52], DARK = [.05, .05, .06], CHROME = [.75, .75, .78], HEAD = [1, .95, .8], TAIL = [1, .07, .04], AMBER = [1, .62, .1], WARM = [.95, .82, .6];
  /* a car from a few numbers: length, width, height, belt line, and where the glass starts and ends */
  const car = (o) => { const B = builder(), Lm = builder(), { L, W, H, belt, cab } = o, h = L / 2, f = h + .075;   /* f: where the rounded skin really ends */
    B.slab([[-h, .3], [-h, belt - .08], [-h + .14, belt], [cab[3] + .25, belt], [h - .3, belt - .16], [h, belt - .38], [h, .3]], W, PAINT, .07);
    B.slab([[cab[0], belt - .02], [cab[1], H], [cab[2], H], [cab[3], belt - .02]], W - .22, GLASS, .05); B.box(cab[2] - cab[1] + .16, .05, W - .34, (cab[1] + cab[2]) / 2, H + .04, 0, PAINT);
    B.box(.09, H - belt, W - .2, (cab[1] + cab[2]) / 2 - .1, (H + belt) / 2, 0, PAINT);                               /* the pillar between the doors */
    for (const x of [h - .88, -h + .92]) for (const z of [-1, 1]) B.wheel(.33, .24, x, z * (W / 2 - .1));
    B.box(.05, .26, W * .5, f, .6, 0, DARK); B.box(.1, .16, W - .06, f - .03, .36, 0, DARK); B.box(.1, .16, W - .06, -f + .03, .36, 0, DARK);   /* grille, bumpers */
    B.box(.03, .12, .42, f + .012, .46, 0, [.9, .9, .85]); B.box(.03, .12, .42, -f - .012, .56, 0, [.9, .9, .85]);                                    /* plates */
    for (const z of [-1, 1]) { B.box(.05, .14, .36, f - .02, .74, z * (W / 2 - .34), CHROME); B.box(.05, .12, .4, -f + .02, .84, z * (W / 2 - .32), [.35, .03, .03]); B.box(.16, .1, .2, cab[3] - .15, belt + .08, z * (W / 2 + .08), PAINT); }
    if (o.bed) { B.box(o.bed[1] - o.bed[0], .03, W - .3, (o.bed[0] + o.bed[1]) / 2, belt + .012, 0, DARK); }
    if (o.taxi) { B.box(.5, .16, .34, (cab[1] + cab[2]) / 2, H + .12, 0, DARK); for (let i = 0; i < 9; i++) for (const z of [-1, 1]) B.box(.14, .1, .01, -1.3 + i * .3, belt - .2 - (i % 2) * .1, z * (W / 2 + .004), DARK); Lm.box(.46, .13, .36, (cab[1] + cab[2]) / 2, H + .12, 0, [1, .85, .2]); }
    for (const z of [-1, 1]) { Lm.box(.05, .13, .34, f - .012, .74, z * (W / 2 - .34), HEAD); Lm.box(.05, .11, .38, -f + .012, .84, z * (W / 2 - .32), TAIL); }
    return { body: B.done(), lamps: Lm.done(), L: L + .15, front: f, head: .74 }; };
  const truck = () => { const B = builder(), Lm = builder();
    B.box(1.75, 1.8, 2.1, 2.3, 1.3, 0, PAINT); B.box(.06, .78, 1.9, 3.19, 1.68, 0, GLASS); for (const z of [-1, 1]) B.box(.9, .6, .03, 2.5, 1.72, z * 1.06, GLASS);
    B.box(4.7, 2.6, 2.34, -1.0, 2.0, 0, PAINT); B.box(6.2, .3, 1.9, -.2, .62, 0, DARK); B.box(.14, .3, 2.2, 3.2, .5, 0, DARK); B.box(.1, .1, 2.3, -3.36, .6, 0, DARK);
    for (const x of [2.25, -2.1]) for (const z of [-1, 1]) B.wheel(.44, .3, x, z * .98); for (const z of [-1, 1]) B.box(.05, 2.3, .04, -3.36, 2.0, z * .6, DARK);
    for (const z of [-1, 1]) { Lm.box(.05, .16, .3, 3.2, .82, z * .82, HEAD); Lm.box(.05, .14, .2, -3.37, .82, z * 1.0, TAIL); Lm.box(.05, .06, .1, 3.18, 2.26, z * .9, AMBER); } Lm.box(.05, .06, .1, 3.18, 2.26, 0, AMBER);
    return { body: B.done(), lamps: Lm.done(), L: 6.6, front: 3.25, head: .82 }; };
  const bus = () => { const B = builder(), Lm = builder();
    B.box(12, 2.75, 2.55, 0, 1.78, 0, PAINT); B.box(.05, 1.5, 2.3, 6.01, 2.0, 0, GLASS); B.box(.05, .8, 2.0, -6.01, 2.3, 0, GLASS); B.box(11.4, .2, 2.57, 0, .62, 0, DARK);
    for (const z of [-1, 1]) { B.box(10.6, 1.0, .02, -.3, 2.22, z * 1.286, GLASS); for (let i = 0; i < 9; i++) Lm.box(1.0, .8, .01, -4.9 + i * 1.16, 2.22, z * 1.3, WARM); }
    for (const x of [3.9, -3.6]) for (const z of [-1, 1]) B.wheel(.5, .32, x, z * 1.08);
    Lm.box(.05, .3, 1.7, 6.03, 2.92, 0, AMBER); for (const z of [-1, 1]) { Lm.box(.05, .16, .3, 6.03, .9, z * .95, HEAD); Lm.box(.05, .16, .22, -6.03, 1.0, z * 1.05, TAIL); }
    return { body: B.done(), lamps: Lm.done(), L: 12, front: 6.05, head: .9 }; };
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
  const KINDS = {
    sedan: car({ L: 4.6, W: 1.84, H: 1.44, belt: .92, cab: [-1.78, -1.15, .45, 1.15] }),
    taxi: car({ L: 4.7, W: 1.86, H: 1.46, belt: .94, cab: [-1.8, -1.15, .5, 1.2], taxi: 1 }),
    suv: car({ L: 4.8, W: 1.95, H: 1.78, belt: 1.06, cab: [-2.3, -2.1, .5, 1.22] }),
    pickup: car({ L: 5.5, W: 2.0, H: 1.86, belt: 1.1, cab: [-.3, -.1, 1.0, 1.72], bed: [-2.6, -.4] }),
    truck: truck(), bus: bus(), bike: cycle(),
  };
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
      put('box', 'metal', fx ? .3 : .38, 1.12, fz ? .3 : .38, hx, y, hz, '#131416'); put('box', 'metal', fx ? .04 : .62, 1.36, fz ? .04 : .62, hx - fx * .16, y, hz - fz * .16, '#0c0c0e');
      ['r', 'y', 'g'].forEach((k, n) => lamps.push({ i, axis, k, x: hx + fx * .16, y: y + .34 - n * .34, z: hz + fz * .16 })); heads.push({ i, axis, x: hx + fx * .3, y, z: hz + fz * .3 }); }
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
  const pedMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(.2, .22, .2), new THREE.MeshBasicMaterial({ toneMapped: false }), peds.length);
  { const M = new THREE.Matrix4(); lamps.forEach((l, n) => lampMesh.setMatrixAt(n, M.makeTranslation(l.x, l.y, l.z))); peds.forEach((p, n) => { pedMesh.setMatrixAt(n, M.makeTranslation(p.x, p.y, p.z)); put('box', 'metal', .26, .05, .26, p.x, p.y + .135, p.z, '#0c0c0e'); }); }
  lampMesh.frustumCulled = pedMesh.frustumCulled = false; group.add(lampMesh, pedMesh);
  const LIT = { r: new THREE.Color('#ff2a1c'), y: new THREE.Color('#ffb81f'), g: new THREE.Color('#2bff8a') }, DIM = { r: new THREE.Color('#2a0806'), y: new THREE.Color('#2a1c05'), g: new THREE.Color('#062a16') }, WALK = new THREE.Color('#aebfd0'), DONT = new THREE.Color('#d4500c');
  const glowT = tex(64, 64, (g, w) => { const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.3, 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); });
  const dots = (n, size) => { const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    const p = new THREE.Points(geo, new THREE.PointsMaterial({ map: glowT, size, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, sizeAttenuation: true })); p.frustumCulled = false; p.renderOrder = 3; group.add(p); geo.pts = p; return geo; };
  const headGlow = dots(heads.length, 2.6); heads.forEach((h, n) => headGlow.attributes.position.setXYZ(n, h.x, h.y, h.z));
  let shown = '';
  const showLights = t => { const st = CX.map((_, i) => phase(i, t)), key = st.join(''); if (key === shown) return; shown = key;
    lamps.forEach((l, n) => lampMesh.setColorAt(n, st[l.i][l.axis] === l.k ? LIT[l.k] : DIM[l.k])); lampMesh.instanceColor.needsUpdate = true;
    peds.forEach((p, n) => pedMesh.setColorAt(n, st[p.i][p.axis] === 'g' ? WALK : DONT)); pedMesh.instanceColor.needsUpdate = true;
    heads.forEach((h, n) => { const c = LIT[st[h.i][h.axis]]; headGlow.attributes.color.setXYZ(n, c.r * .8, c.g * .8, c.b * .8); }); headGlow.attributes.color.needsUpdate = true; };

  /* ---------------- lanes ---------------- */
  const ZL = 96, lanes = [];
  const lane = (x0, z0, dx, dz, len, stops, kinds, n, v0) => { const Lr = { x0, z0, dx, dz, len, stops, v: [], yaw: Math.atan2(-dz, dx) };
    for (let k = 0; k < n; k++) { const kind = pick(kinds); Lr.v.push({ kind, s: (k + rnd() * .6) * len / n, v: v0 * (.8 + rnd() * .3), v0: v0 * (.85 + rnd() * .3) * (kind === 'bus' ? .8 : kind === 'truck' ? .88 : 1), L: KINDS[kind].L, lane: Lr, col: new THREE.Color(paintOf(kind)) }); }
    Lr.v.sort((a, b) => a.s - b.s); lanes.push(Lr); return Lr; };
  const MIX = ['sedan', 'sedan', 'sedan', 'sedan', 'taxi', 'taxi', 'suv', 'suv', 'pickup', 'pickup', 'truck', 'bus'], nMain = low ? 3 : 4, nSide = 1;   /* a quiet town */
  /* the avenue: east on the south side, west on the north; a red light holds the nose 4.8 m short of the crossing */
  lane(-FAR, 1.65, 1, 0, FAR * 2, CX.map((cx, i) => ({ s: cx - CH - 4.8 + FAR, i, axis: 0 })), MIX, nMain, 11);
  lane(FAR, -1.65, -1, 0, FAR * 2, CX.map((cx, i) => ({ s: FAR - (cx + CH + 4.8), i, axis: 0 })).reverse(), MIX, nMain, 11);
  lane(-FAR, 3.85, 1, 0, FAR * 2, CX.map((cx, i) => ({ s: cx - CH - 4.8 + FAR, i, axis: 0 })), ['bike'], low ? 2 : 3, 5.2);
  lane(FAR, -3.85, -1, 0, FAR * 2, CX.map((cx, i) => ({ s: FAR - (cx + CH + 4.8), i, axis: 0 })).reverse(), ['bike'], low ? 2 : 3, 5.2);
  CX.forEach((cx, i) => { lane(cx + 2.4, ZL, 0, -1, ZL * 2, [{ s: ZL - (RW + 4.8), i, axis: 1 }], MIX.slice(0, 10), nSide, 9); lane(cx - 2.4, -ZL, 0, 1, ZL * 2, [{ s: ZL - (RW + 4.8), i, axis: 1 }], MIX.slice(0, 10), nSide, 9); });
  const moving = lanes.flatMap(l => l.v);

  /* parked along both curbs, noses the way the traffic runs */
  const cine = (K.shops || []).find(o => o.id === 'cinema'), cineX = cine ? (cine.x0 + cine.x1) / 2 : null;
  const HOLD = (K.crossX ?? -5.5) + 16; const parked = [], noPark = (x, side) => CX.some(cx => Math.abs(x - cx) < CH + 8) || (side < 0 && Math.abs(x + 58) < 9) || (side > 0 && Math.abs(x - 62) < 9) || (side > 0 && x > -67 && x < -52) || Math.abs(x - (K.crossX ?? -5.5)) < 7 || (cineX !== null && side < 0 && Math.abs(x - cineX) < 6);   /* the crosswalk to Pluuume's door and the view across it, and the cinema's doorstep */
  for (const side of [-1, 1]) for (let x = -LEN - 26; x < LEN + 26; x += 6) { if (noPark(x, side) || rnd() < .42) continue; const kind = pick(['sedan', 'sedan', 'sedan', 'suv', 'suv', 'pickup', 'taxi', 'truck']); if (kind === 'truck' && rnd() < .6) continue;
    const pk = { kind, x: x + (rnd() - .5) * .5, z: side * (5.42 + (kind === 'truck' ? -.05 : 0)), yaw: side > 0 ? 0 : Math.PI, col: new THREE.Color(paintOf(kind)) }; if (!(side > 0 && Math.abs(pk.x - HOLD) < 5.7)) parked.push(pk); }   /* one place kept for the pink car */

  /* ---------------- the meshes: one body and one set of lamps per kind ---------------- */
  const bodyMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .32, metalness: .55, envMap: ENV, envMapIntensity: 1.1 }), lampMat = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
  /* the paint goes on what is white in the shape: not on tyres, hubs, glass or somebody's face */
  bodyMat.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>\n#ifdef USE_INSTANCING_COLOR\nif (color.r + color.g + color.b < 2.96) vColor.rgb = color.rgb;\n#endif'); };
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), P = new THREE.Vector3(), ONE = new THREE.Vector3(1, 1, 1);
  const sets = {};
  for (const [kind, G] of Object.entries(KINDS)) { const mv = moving.filter(v => v.kind === kind), pk = parked.filter(p => p.kind === kind); if (!mv.length && !pk.length) continue;
    const body = new THREE.InstancedMesh(G.body, bodyMat, mv.length + pk.length), lampsM = mv.length ? new THREE.InstancedMesh(G.lamps, lampMat, mv.length) : null;
    mv.forEach((v, n) => { v.n = n; body.setColorAt(n, v.col); }); pk.forEach((p, n) => { body.setMatrixAt(mv.length + n, M.compose(P.set(p.x, RY, p.z), q.setFromAxisAngle(UP, p.yaw), ONE)); body.setColorAt(mv.length + n, p.col); });
    body.frustumCulled = false; group.add(body); if (lampsM) { lampsM.frustumCulled = false; group.add(lampsM); } if (body.instanceColor) body.instanceColor.needsUpdate = true; sets[kind] = { body, lamps: lampsM }; }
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
      while (Lr.v.length && Lr.v[Lr.v.length - 1].s > Lr.len) { const v = Lr.v.pop(); v.s -= Lr.len; const first = Lr.v[0]; if (first && v.s > first.s - first.L - 8) v.s = first.s - first.L - 8 - rnd() * 20; v.col.set(paintOf(v.kind)); sets[v.kind].body.setColorAt(v.n, v.col); sets[v.kind].body.instanceColor.needsUpdate = true; Lr.v.unshift(v); }
    }
    q.identity(); let n = 0; const gp = carGlow.attributes.position, gc = carGlow.attributes.color;
    for (const Lr of lanes) { const aside = out.siren && Lr.dx && Math.abs(Lr.z0) < 2 ? .6 : 0; Lr.off = (Lr.off || 0) + (aside - (Lr.off || 0)) * Math.min(1, d * 1.6);   /* and you keep to the side */
      q.setFromAxisAngle(UP, Lr.yaw); for (const v of Lr.v) { const G = KINDS[v.kind], x = Lr.x0 + Lr.dx * v.s, z = Lr.z0 + Lr.dz * v.s + (Lr.z0 < 0 ? -1 : 1) * Lr.off, set = sets[v.kind];
      M.compose(P.set(x, RY, z), q, ONE); set.body.setMatrixAt(v.n, M); set.lamps.setMatrixAt(v.n, M);
      const bw = G.bike ? 1.2 : 4.4, bl = G.bike ? 4 : 13; M.compose(P.set(x + Lr.dx * G.front, RY + .02, z + Lr.dz * G.front), q, S3.set(bl, 1, bw)); beams.setMatrixAt(n, M);
      gp.setXYZ(n * 2, x + Lr.dx * (G.front + .05), RY + G.head, z + Lr.dz * (G.front + .05)); gc.setXYZ(n * 2, G.bike ? .35 : .95, G.bike ? .33 : .9, G.bike ? .3 : .75);
      const brake = v.v < v.v0 * .5 ? 1 : .45; gp.setXYZ(n * 2 + 1, x - Lr.dx * (G.L - G.front + .05), RY + G.head + .08, z - Lr.dz * (G.L - G.front + .05)); gc.setXYZ(n * 2 + 1, brake * (G.bike ? .5 : 1), .04 * brake, .03 * brake);
      const dd = Math.hypot(x - cam.x, z - cam.z); if (!G.bike && dd < nd) { nd = dd; nv = v.v; } n++; } }
    for (const s of Object.values(sets)) { s.body.instanceMatrix.needsUpdate = true; if (s.lamps) s.lamps.instanceMatrix.needsUpdate = true; }
    beams.instanceMatrix.needsUpdate = true; gp.needsUpdate = true; gc.needsUpdate = true; out.near.d = nd; out.near.v = nv;
  });
  K.traffic = out; return out;
}
