/* BASSLINER303 — the light desk.

   Everything that lights the room, under one panel that anybody in the room
   can play, and that shows everybody what is on: the LASERS and the LIGHTS
   (the beams) that were already here, now with their colour, figure and
   level in your hands; the THEME (the sky); and new: SPOTS that sweep the
   floor, a full WASH of colour over everything, a GRADIENT and a TEXTURE
   laid on the floor, and SPARKLES that trail everybody's head and hands as
   they move.

   The state is a small plain object. It travels to the others in the room as
   one message (b303:show) and is kept in each preset, so a preset brings its
   light show back with its sound. Nothing here strobes: pulses rise and fall
   over a quarter of a second at the fastest. */

export const CH = ['lasers', 'lights', 'spots', 'wash', 'grad', 'tex', 'spark', 'theme'];
export const CH_NAME = { lasers: 'LASERS', lights: 'LIGHTS', spots: 'SPOTS', wash: 'WASH', grad: 'GRADIENT', tex: 'TEXTURE', spark: 'SPARKLES', theme: 'THEME' };
export const MODES = {
  lasers: ['AUTO', 'FAN', 'SPIN', 'CROSS', 'SCAN', 'CHASE'],
  lights: ['MUSIC', 'SLOW', 'FAST'],
  spots: ['SWEEP', 'CIRCLE', 'BEAT'],
  wash: ['STEADY', 'PULSE', 'BREATHE'],
  grad: ['LINEAR', 'RADIAL', 'SPIN'],
  tex: ['DOTS', 'STRIPES', 'CHECKER', 'WAVES', 'STARS'],
  spark: ['TRAILS', 'GLITTER', 'COMETS'],
  theme: ['PRINT', 'SMILEY', 'SQUELCH'],
};
/* -1 is AUTO: the rainbow, turning with the music */
export const COLOURS = [-1, 0, .08, .16, .33, .5, .62, .78, .9];

export const DEFAULT_SHOW = () => ({
  lasers: { on: 1, c: -1, m: 0, v: .8 },
  lights: { on: 1, c: -1, m: 0, v: .8 },
  spots:  { on: 0, c: -1, m: 0, v: .7 },
  wash:   { on: 0, c: .78, m: 1, v: .35 },
  grad:   { on: 0, c: .9, m: 1, v: .5 },
  tex:    { on: 0, c: .5, m: 0, v: .5 },
  spark:  { on: 1, c: -1, m: 0, v: .7 },
  theme:  { on: 0, c: -1, m: 0, v: 1 },   /* off: the sky changes with each new line, as before; on: it stays on the theme picked */
  always: 0,   /* lights on even when the music is stopped */
});

const neon = (THREE, h, out) => { const f = k => { const c = .5 + .5 * Math.cos(Math.PI * 2 * (h + k)); return Math.min(1, Math.pow(c, 1.5) * 1.35); }; return out.setRGB(f(0), f(.33), f(.67)); };

export function makeShow({ THREE, group, rave, lasers, sky, low = false, people = () => [], camera }) {
  let S = DEFAULT_SHOW();
  const root = new THREE.Group(); root.name = 'light-desk'; group.add(root);
  const add = o => { o.frustumCulled = false; root.add(o); return o; };
  const col = new THREE.Color();

  /* ---- spots: cones from high up, and the pool of light where they land ---- */
  const NS = low ? 4 : 8;
  const coneGeo = new THREE.CylinderGeometry(.06, 1, 1, 24, 1, true).translate(0, -.5, 0);
  const coneMat = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uC: { value: new THREE.Color() }, uI: { value: 0 } },
    vertexShader: 'varying float vY; varying vec3 vN, vV; void main() { vY = -position.y; vec4 mv = modelViewMatrix * vec4(position, 1.); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform vec3 uC; uniform float uI; varying float vY; varying vec3 vN, vV; void main() { float rim = pow(1. - abs(dot(vN, vV)), 1.4); float a = (1. - vY) * .55 + .15; gl_FragColor = vec4(uC * uI * a * (.35 + .65 * (1. - rim)), 1.); }' });
  const poolGeo = new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2);
  const poolMat = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uC: { value: new THREE.Color() }, uI: { value: 0 } },
    vertexShader: 'varying vec2 vU; void main() { vU = uv - .5; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'uniform vec3 uC; uniform float uI; varying vec2 vU; void main() { float d = length(vU) * 2.; float a = smoothstep(1., .6, d) * (.55 + .45 * smoothstep(.95, .82, d)); gl_FragColor = vec4(uC * uI * a, 1.); }' });
  const spots = Array.from({ length: NS }, (_, i) => { const cone = add(new THREE.Mesh(coneGeo, coneMat())), pool = add(new THREE.Mesh(poolGeo, poolMat())); const a = i / NS * Math.PI * 2; return { cone, pool, src: new THREE.Vector3(Math.sin(a) * 7, 7.5, -Math.cos(a) * 7), tgt: new THREE.Vector3(), ph: i * 1.3, jump: new THREE.Vector3(Math.sin(a) * 3, 0, -Math.cos(a) * 3) }; });

  /* ---- the wash: a coloured sky inside the sky ---- */
  const wash = add(new THREE.Mesh(new THREE.SphereGeometry(38, 32, 16), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, side: THREE.BackSide, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false })));
  wash.renderOrder = -1;

  /* ---- the floor: a gradient and a texture, two discs just above it ---- */
  const floorMat = kind => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uA: { value: new THREE.Color() }, uB: { value: new THREE.Color() }, uI: { value: 0 }, uT: { value: 0 }, uM: { value: 0 }, uK: { value: 0 } },
    vertexShader: 'varying vec2 vP; void main() { vP = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: kind === 'grad'
      ? 'uniform vec3 uA, uB; uniform float uI, uT, uM; varying vec2 vP; void main() { float r = length(vP), fall = smoothstep(26., 8., r); float t; if (uM < .5) t = .5 + .5 * sin(vP.x * .12 + uT * .3); else if (uM < 1.5) t = .5 + .5 * sin(r * .35 - uT * 1.2); else { float a = atan(vP.y, vP.x); t = .5 + .5 * sin(a * 2. + uT * .6 + r * .08); } gl_FragColor = vec4(mix(uA, uB, t) * uI * fall * .55, 1.); }'
      : 'uniform vec3 uA, uB; uniform float uI, uT, uM, uK; varying vec2 vP; float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5); } void main() { vec2 p = vP; float r = length(p), fall = smoothstep(22., 6., r), v = 0.; vec2 q = p * .9; float b = .7 + .3 * uK;\n'
        + 'if (uM < .5) { vec2 g = fract(q) - .5; v = smoothstep(.32 * b, .22 * b, length(g)); }\n'
        + 'else if (uM < 1.5) { v = smoothstep(.15, .0, abs(fract(p.x * .35 + uT * .25) - .5) - .18); }\n'
        + 'else if (uM < 2.5) { vec2 g = floor(q * .5 + vec2(uT * .1, 0.)); v = mod(g.x + g.y, 2.); }\n'
        + 'else if (uM < 3.5) { v = smoothstep(.2, .0, abs(sin(r * 1.4 - uT * 2.) + sin(p.x * .5 + uT) * .5)); }\n'
        + 'else { vec2 g = floor(q * .6), f = fract(q * .6) - .5; float s = step(.86, h(g)); float tw = .5 + .5 * sin(uT * 4. + h(g + 3.) * 30.); v = s * smoothstep(.18, .0, length(f)) * tw * 2.; }\n'
        + 'gl_FragColor = vec4(mix(uA, uB, .5 + .5 * sin(r * .2 - uT)) * v * uI * fall * .6, 1.); }' });
  const discGeo = new THREE.CircleGeometry(26, 64).rotateX(-Math.PI / 2);
  const grad = add(new THREE.Mesh(discGeo, floorMat('grad'))); grad.position.y = .015; grad.renderOrder = 1;
  const tex = add(new THREE.Mesh(discGeo, floorMat('tex'))); tex.position.y = .02; tex.renderOrder = 2;

  /* ---- sparkles: a pool of points, emitted where people's heads and hands move ---- */
  const NP = low ? 360 : 1600;
  const pPos = new Float32Array(NP * 3), pCol = new Float32Array(NP * 3), pLife = new Float32Array(NP), pVel = new Float32Array(NP * 3), pSize = new Float32Array(NP);
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pPos, 3)); pg.setAttribute('color', new THREE.BufferAttribute(pCol, 3)); pg.setAttribute('aS', new THREE.BufferAttribute(pSize, 1));
  const pm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexColors: true, uniforms: { uPx: { value: 600 } },
    vertexShader: 'attribute float aS; varying vec3 vC; uniform float uPx; void main() { vC = color; vec4 mv = modelViewMatrix * vec4(position, 1.); gl_PointSize = uPx * aS / -mv.z; gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'varying vec3 vC; void main() { vec2 c = gl_PointCoord - .5; float d = length(c), s = max(0., 1. - d * 2.); s = s * s + max(0., 1. - abs(c.x) * 16.) * max(0., 1. - abs(c.y) * 2.2) * .6 + max(0., 1. - abs(c.y) * 16.) * max(0., 1. - abs(c.x) * 2.2) * .6; gl_FragColor = vec4(vC * s, 1.); }' });
  const sparks = add(new THREE.Points(pg, pm)); sparks.renderOrder = 7;
  let pNext = 0; const last = new Map(), wp = new THREE.Vector3(), lp = new THREE.Vector3();
  const emit = (p, n, hue, t) => { for (let k = 0; k < n; k++) { const i = pNext; pNext = (pNext + 1) % NP; pPos[i * 3] = p.x + (Math.random() - .5) * .06; pPos[i * 3 + 1] = p.y + (Math.random() - .5) * .06; pPos[i * 3 + 2] = p.z + (Math.random() - .5) * .06;
    const m = S.spark.m; pVel[i * 3] = (Math.random() - .5) * (m === 1 ? .6 : .15); pVel[i * 3 + 1] = (m === 2 ? -.05 : .08) + (Math.random() - .5) * .2; pVel[i * 3 + 2] = (Math.random() - .5) * (m === 1 ? .6 : .15);
    pLife[i] = m === 2 ? 1.8 : 1.1 + Math.random() * .6; neon(THREE, hue < 0 ? (t * .15 + Math.random() * .3) % 1 : hue, col); pCol[i * 3] = col.r; pCol[i * 3 + 1] = col.g; pCol[i * 3 + 2] = col.b; pSize[i] = (m === 2 ? .07 : .045) * (.6 + Math.random() * .8); } };

  /* ---- each frame ---- */
  let t = 0, kick = 0, lastLow = 0;
  const _v = new THREE.Vector3();
  function update(dt, lv = {}, hue = 0, playing = false, R = null) {
    t += dt;
    const live = playing || !!S.always, lo = lv.low || 0;
    if (lo > .45 && lo - lastLow > .12) kick = 1; lastLow = lo; kick = Math.max(0, kick - dt * 4);
    const hueOf = c => c < 0 ? hue : c;
    /* the lasers and the beams that were here: their colour, figure and level from the desk */
    lasers.update(dt, lv, hueOf(S.lasers.c), S.lasers.on ? live : false, { fig: S.lasers.m > 0 ? S.lasers.m - 1 : -1, mono: S.lasers.c >= 0, level: S.lasers.v * 1.4, speed: 1 });
    rave.update(dt * (S.lights.m === 1 ? .45 : S.lights.m === 2 ? 1.8 : 1), lv, hueOf(S.lights.c), live, { mono: S.lights.c >= 0, level: S.lights.v * 1.4, off: !S.lights.on });
    /* the theme: the sky's own three looks */
    if (S.theme.on && sky && sky.mode !== S.theme.m) sky.set(S.theme.m);
    /* spots */
    const son = S.spots.on ? S.spots.v * (live ? .7 + .5 * kick : .6) : 0;
    spots.forEach((s, i) => {
      const vis = son > .01; s.cone.visible = s.pool.visible = vis; if (!vis) return;
      const sp = .35 + i * .05, m = S.spots.m;
      if (m === 0) s.tgt.set(Math.sin(t * sp + s.ph) * 6, 0, -2 + Math.cos(t * sp * .8 + s.ph * 1.7) * 5);
      else if (m === 1) { const a = t * .5 + i / NS * Math.PI * 2; s.tgt.set(Math.sin(a) * 4.5, 0, Math.cos(a) * 4.5 - 1); }
      else { if (kick > .95 && Math.random() < .5) s.jump.set((Math.random() - .5) * 12, 0, -1 + (Math.random() - .5) * 10); s.tgt.lerp(s.jump, Math.min(1, dt * 8)); }
      const L = s.src.distanceTo(s.tgt); s.cone.position.copy(s.src); s.cone.lookAt(_v.copy(s.tgt).applyMatrix4(root.matrixWorld)); s.cone.rotateX(-Math.PI / 2); s.cone.scale.set(L * .16, L, L * .16);
      s.pool.position.set(s.tgt.x, .03, s.tgt.z); s.pool.scale.setScalar(L * .16 + .2);
      neon(THREE, S.spots.c < 0 ? (hue + i / NS) % 1 : S.spots.c, col); s.cone.material.uniforms.uC.value.copy(col); s.pool.material.uniforms.uC.value.copy(col);
      s.cone.material.uniforms.uI.value = son * .55; s.pool.material.uniforms.uI.value = son * .9;
    });
    /* wash */
    if (S.wash.on) { const m = S.wash.m, pulse = m === 1 ? .45 + .55 * kick : m === 2 ? .55 + .45 * Math.sin(t * 1.2) : 1; neon(THREE, hueOf(S.wash.c), wash.material.color); wash.material.opacity = S.wash.v * .38 * pulse; wash.visible = true; if (camera) camera.getWorldPosition(wash.position), root.worldToLocal(wash.position); }
    else wash.visible = false;
    /* gradient and texture on the floor */
    grad.visible = !!S.grad.on; if (grad.visible) { const u = grad.material.uniforms; neon(THREE, hueOf(S.grad.c), u.uA.value); neon(THREE, (hueOf(S.grad.c) + .33) % 1, u.uB.value); u.uI.value = S.grad.v; u.uT.value = t; u.uM.value = S.grad.m; }
    tex.visible = !!S.tex.on; if (tex.visible) { const u = tex.material.uniforms; neon(THREE, hueOf(S.tex.c), u.uA.value); neon(THREE, (hueOf(S.tex.c) + .12) % 1, u.uB.value); u.uI.value = S.tex.v * (live ? .8 + .4 * kick : .8); u.uT.value = t; u.uM.value = S.tex.m; u.uK.value = kick; }
    /* sparkles: who moved, and how far */
    sparks.visible = !!S.spark.on;
    if (sparks.visible) {
      const rate = S.spark.v * (S.spark.m === 1 ? 2.2 : 1);
      for (const v of people()) for (const part of v.children) { if (!part.visible) continue; part.getWorldPosition(wp); root.worldToLocal(wp); const k = part.uuid, q = last.get(k); last.set(k, wp.clone()); if (!q) continue; const d = wp.distanceTo(q); if (d > .008 && d < 2) emit(wp, Math.min(6, Math.ceil(d * 60 * rate)), S.spark.c, t); }
      if (S.spark.m === 1 && live && Math.random() < kick * .3) for (const v of people()) { v.getWorldPosition(wp); root.worldToLocal(wp); wp.y += 1.2; emit(wp, 8, S.spark.c, t); }
      for (let i = 0; i < NP; i++) { if (pLife[i] <= 0) continue; pLife[i] -= dt; const f = pLife[i] <= 0 ? 0 : Math.min(1, pLife[i] / .5); pPos[i * 3] += pVel[i * 3] * dt; pPos[i * 3 + 1] += pVel[i * 3 + 1] * dt; pPos[i * 3 + 2] += pVel[i * 3 + 2] * dt; if (f < 1) { pCol[i * 3] *= .985; pCol[i * 3 + 1] *= .985; pCol[i * 3 + 2] *= .985; } if (pLife[i] <= 0) pSize[i] = 0; }
      pg.attributes.position.needsUpdate = pg.attributes.color.needsUpdate = pg.attributes.aS.needsUpdate = true;
      if (R) pm.uniforms.uPx.value = R.getSize(_px).y * .9;
    }
  }
  const _px = new THREE.Vector2();

  /* the state: read, changed by the desk, sent and taken back */
  const get = () => JSON.parse(JSON.stringify(S));
  function set(st) { if (!st || typeof st !== 'object') return; const D = DEFAULT_SHOW(); for (const k of CH) { const q = st[k]; if (q && typeof q === 'object') S[k] = { on: q.on ? 1 : 0, c: COLOURS.includes(+q.c) ? +q.c : D[k].c, m: Math.max(0, Math.min(MODES[k].length - 1, q.m | 0)), v: Math.max(0, Math.min(1, +q.v || 0)) }; } S.always = st.always ? 1 : 0; }
  const onNames = () => CH.filter(k => S[k].on).map(k => CH_NAME[k]);
  return { root, update, get, set, get state() { return S; }, onNames };
}
