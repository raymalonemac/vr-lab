/* BASSLINER303 — the lasers.

   Eight emitters in a ring round you, half on the floor and half up high,
   six beams each: forty-eight beams, drawn as two instanced meshes (a
   hard core and a soft glow), so the whole rig costs two draw calls.

   They change what they are doing every eight kicks — a fan, a spinning
   cone, every beam crossing at one point that wanders over your head, a
   low scan, a chase — and each beam eases into its new aim rather than
   jumping, so a change of figure sweeps across the room instead of
   cutting. Colour runs with the sky's neon wheel. The kick lifts them and
   lets them fall over a quarter of a second: one pulse a beat, never a
   strobe.

   Not on a Quest 2: there the room has no light effects at all. */

const E = 8, B = 6, N = E * B, LEN = 34;
export const FIGURES = ['fan', 'spin', 'cross', 'scan', 'chase'];

export function makeLasers({ THREE }) {
  const group = new THREE.Group();
  group.name = 'lasers';

  const geo = new THREE.CylinderGeometry(1, 1, 1, 6, 1, true);
  geo.translate(0, 0.5, 0);                     /* base at the emitter, out along +Y */
  const mat = o => new THREE.MeshBasicMaterial({
    color: 0xffffff, transparent: true, opacity: o, depthWrite: false,
    blending: THREE.AdditiveBlending, toneMapped: false, fog: false,
  });
  const core = new THREE.InstancedMesh(geo, mat(0.8), N);
  const glow = new THREE.InstancedMesh(geo, mat(0.09), N);
  for (const m of [core, glow]) {
    m.frustumCulled = false;
    m.renderOrder = 2;
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    group.add(m);
  }
  /* a little bright dot at each emitter, so the beams come from something */
  const heads = new THREE.InstancedMesh(new THREE.SphereGeometry(0.06, 10, 8), mat(0.9), E);
  heads.frustumCulled = false;
  group.add(heads);

  /* the emitters */
  const EM = [];
  for (let e = 0; e < E; e++) {
    const a = (e / E) * Math.PI * 2 + Math.PI / E;
    const high = e % 2 === 1;
    EM.push(new THREE.Vector3(Math.sin(a) * 9.5, high ? 5.2 : 0.06, -Math.cos(a) * 9.5));
  }

  const dirs = Array.from({ length: N }, () => new THREE.Vector3(0, 1, 0));
  const want = new THREE.Vector3(), aim = new THREE.Vector3(), right = new THREE.Vector3(), upv = new THREE.Vector3();
  const UP = new THREE.Vector3(0, 1, 0), Y = new THREE.Vector3(0, 1, 0), tmp = new THREE.Vector3();
  const q = new THREE.Quaternion(), m4 = new THREE.Matrix4(), sc = new THREE.Vector3(), col = new THREE.Color();

  let t = 0, fig = 0, kicks = 0, kickEnv = 0, lastLow = 0, level = 0, on = 0;

  const neon = (h, out) => {
    const f = k => { const c = 0.5 + 0.5 * Math.cos(Math.PI * 2 * (h + k)); return Math.min(1, Math.pow(c, 1.5) * 1.35); };
    return out.setRGB(f(0), f(0.33), f(0.67));
  };

  /* where beam b of emitter e wants to point, for the figure in hand */
  function target(e, b, out) {
    const P = EM[e], high = P.y > 1;
    /* Kept off the panels, which are all within a couple of metres of you
       at desk-to-eye height: the floor emitters fire over your head, the
       high ones down onto the floor on their own side of the room. */
    if (high) aim.set(P.x * 0.32 - P.x, -P.y, P.z * 0.32 - P.z).normalize();
    else aim.set(-P.x, 3.8 - P.y, -P.z).normalize();
    right.crossVectors(aim, UP).normalize();
    upv.crossVectors(right, aim);
    const u = B > 1 ? b / (B - 1) - 0.5 : 0;
    let yaw = 0, pitch = 0;
    switch (FIGURES[fig]) {
      case 'fan': {
        const spread = 0.8 + 0.4 * Math.sin(t * 0.7 + e);
        yaw = u * spread;
        pitch = 0.14 * Math.sin(t * 1.3 + e * 0.8) + (high ? 0 : 0.06);
        break;
      }
      case 'spin': {
        const a = t * (1.4 + level) * (e % 2 ? 1 : -1) + (b / B) * Math.PI * 2;
        yaw = 0.3 * Math.cos(a); pitch = 0.22 * Math.sin(a) + (high ? 0 : 0.12);
        break;
      }
      case 'cross': {
        /* every beam through one point that wanders over your head */
        out.set(3.2 * Math.cos(t * 0.55), 4.6 + 0.8 * Math.sin(t * 0.83), -6.5 + 2.0 * Math.sin(t * 0.55))
           .add(tmp.copy(right).multiplyScalar(u * 1.6)).sub(P).normalize();
        return out;
      }
      case 'scan': {
        yaw = u * 1.3;
        pitch = 0.14 * Math.sin(t * 1.1 + b * 0.5) + (high ? 0 : 0.08);
        break;
      }
      case 'chase': {
        const a = t * 0.9 + e * 0.7;
        yaw = u * 0.6 + 0.45 * Math.sin(a);
        pitch = 0.12 * Math.cos(a * 1.7) + (high ? 0 : 0.08);
        break;
      }
    }
    return out.copy(aim).addScaledVector(right, Math.tan(yaw)).addScaledVector(upv, Math.tan(pitch)).normalize();
  }

  function update(dt, lv = {}, hue = 0, playing = false, o = {}) {
    t += dt * (o.speed || 1);   /* the light desk (bass-show.js): o.fig fixes the figure, o.mono one colour, o.speed how fast */
    /* the kick: an edge on the low band, then a fall over ~0.25 s */
    const low = lv.low || 0;
    if (low > 0.45 && low - lastLow > 0.12) {
      kickEnv = 1; kicks++;
      if (kicks % 8 === 0 && !(o.fig >= 0)) fig = (fig + 1) % FIGURES.length;
    }
    lastLow = low;
    if (o.fig >= 0) fig = o.fig % FIGURES.length;
    const spread = o.mono ? 0 : 1;
    kickEnv = Math.max(0, kickEnv - dt * 4);
    level += ((lv.bass || 0) - level) * Math.min(1, dt * 6);
    /* up while it plays, down over a second when it stops */
    on += ((playing ? 1 : 0) - on) * Math.min(1, dt * (playing ? 3 : 1.2));
    group.visible = on > 0.02;
    if (!group.visible) return;

    const k = 1 - Math.exp(-dt * 5);
    const step = Math.floor(t * 4);
    for (let e = 0; e < E; e++) {
      for (let b = 0; b < B; b++) {
        const i = e * B + b;
        target(e, b, want);
        dirs[i].lerp(want, k).normalize();
        q.setFromUnitVectors(Y, dirs[i]);
        let I = on * (0.45 + 0.35 * level + 0.45 * kickEnv);
        if (FIGURES[fig] === 'chase') I *= ((b + step + e) % 3 === 0) ? 1.0 : 0.15;
        sc.set(0.007 + 0.004 * kickEnv, LEN, 0.007 + 0.004 * kickEnv);
        m4.compose(EM[e], q, sc); core.setMatrixAt(i, m4);
        sc.set(0.05 + 0.03 * level, LEN, 0.05 + 0.03 * level);
        m4.compose(EM[e], q, sc); glow.setMatrixAt(i, m4);
        neon(hue + (e * 0.125 + b * 0.025) * spread, col).multiplyScalar(I * (o.level ?? 1));
        core.setColorAt(i, col); glow.setColorAt(i, col);
      }
      m4.makeTranslation(EM[e].x, EM[e].y, EM[e].z);
      heads.setMatrixAt(e, m4);
      neon(hue + e * 0.125, col).multiplyScalar(on);
      heads.setColorAt(e, col);
    }
    for (const m of [core, glow, heads]) {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
  }

  return { group, update, get figure() { return FIGURES[fig]; }, set figure(n) { fig = ((n % FIGURES.length) + FIGURES.length) % FIGURES.length; } };
}
