/* ---------------------------------------------------------------------------
   SYNAPSE — the world around the instrument.

   synapse-vr.js is the app, rebuilt faithfully in the room; this module is
   only what stands around it, so the black expanse becomes a place:

   - a membrane underfoot: living cells, their walls faintly lit, a pool of
     each neuron's colour beneath it and a ripple running out when it fires;
   - a forest of giant neurons far off all around you, their branches lit
     by signals that run out from the body to the tips — more of them, and
     brighter, the more you play;
   - vesicles drifting in the dark between, little lit bubbles;
   - long nerves strung across the far forest, sparks running along them.

   It reads the neurons (where they are, their colour, how lit, when they
   fire) and changes nothing in them. On Quest 2 (low) the floor keeps its
   cells but no pools or ripples, and the forest and the bubbles are fewer.
   --------------------------------------------------------------------------- */

export function synapseWorld(THREE, { group, neurons, low = false }) {
  const root = new THREE.Group(); root.name = 'synapse-world'; group.add(root);
  let s = 9173; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, rr = (a, b) => a + (b - a) * r();
  const add = o => Object.assign({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }, o);
  const N = neurons.length, nP = neurons.map(() => new THREE.Vector3()), nC = neurons.map(() => new THREE.Color());

  /* ---- the membrane ---- */
  const U = { uT: { value: 0 }, uP: { value: Array.from({ length: 7 }, () => new THREE.Vector4()) }, uC: { value: Array.from({ length: 7 }, () => new THREE.Vector3()) }, uR: { value: Array.from({ length: 7 }, () => new THREE.Vector2(99, 0)) }, uAll: { value: 0 } };
  const floor = new THREE.Mesh(new THREE.CircleGeometry(34, 96).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false, defines: low ? { LOW: 1 } : {},
    vertexShader: 'varying vec3 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `precision highp float; varying vec3 vW; uniform float uT, uAll; uniform vec4 uP[7]; uniform vec3 uC[7]; uniform vec2 uR[7];
      vec2 h2(vec2 p) { p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3))); return fract(sin(p) * 43758.5453); }
      /* cells: the distance to the nearest wall, and which cell */
      vec3 cells(vec2 p) { vec2 i = floor(p), f = fract(p); float a = 9., b = 9.; vec2 id = vec2(0.);
        for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(x, y), o = h2(i + g); o = .5 + .38 * sin(uT * .35 + 6.2831 * o); float d = length(g + o - f); if (d < a) { b = a; a = d; id = i + g; } else if (d < b) b = d; }
        return vec3(b - a, id); }
      void main() { vec2 p = vW.xz; float R = length(p), fade = 1. - smoothstep(10., 33., R);
        vec3 c = cells(p * .75), c2 = cells(p * 2.1 + 7.); float wall = 1. - smoothstep(.0, .09, c.x), fine = 1. - smoothstep(.0, .06, c2.x), nuc = h2(c.yz).x;
        vec3 col = vec3(.010, .008, .026) + vec3(.05, .035, .12) * wall * (.55 + .45 * sin(uT * .6 + nuc * 6.)) + vec3(.02, .03, .07) * fine * .5;
        col += vec3(.03, .02, .07) * (1. - smoothstep(.0, .35, c.x)) * .4 * nuc;
        #ifndef LOW
        for (int i = 0; i < 7; i++) { float d = length(p - uP[i].xy), lit = uP[i].z; vec3 k = uC[i];
          col += k * (lit * .9 + .15) * exp(-d * d * .9) * (.35 + .65 * wall);
          float rd = uR[i].x, ra = uR[i].y; col += k * ra * exp(-pow((d - rd) / .35, 2.)) * (.4 + .6 * wall) * 1.4; }
        col += vec3(.09, .06, .2) * uAll * wall * .5;
        #endif
        gl_FragColor = vec4(col * fade, fade); }` }));
  floor.position.y = .002; floor.renderOrder = -0.5; floor.raycast = () => {}; root.add(floor);

  /* ---- a soft dot, for bodies, bubbles and sparks ---- */
  const dot = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.25, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();

  /* ---- the forest: giant neurons far off, signals running out along their branches ---- */
  const TREES = low ? 14 : 34, LP = [], LD = [], LS = [], LC = [], bodies = [], PAL = [[.55, .42, 1], [.35, .75, 1], [.9, .45, .95], [.45, .95, .85], [1, .6, .5]];
  for (let k = 0; k < TREES; k++) {
    const a = rr(0, 6.2832), d = rr(24, 46), y = rr(-8, 18), O = new THREE.Vector3(Math.cos(a) * d, y, Math.sin(a) * d);
    if (O.z < 0 && Math.abs(O.x) < 16) { O.z -= 8; O.y += 6; }   /* clear of the constellation */
    const sc = rr(2.2, 5.5), seed = r(), pal = PAL[(r() * PAL.length) | 0]; bodies.push([O, sc, pal, seed]);
    const grow = (P, dir, len, depth, dist) => { const steps = 5, seg = len / steps; let q = P.clone(); const v = dir.clone();
      for (let i = 0; i < steps; i++) { v.x += rr(-.35, .35); v.y += rr(-.35, .35); v.z += rr(-.35, .35); v.normalize(); const n = q.clone().addScaledVector(v, seg);
        LP.push(q.x, q.y, q.z, n.x, n.y, n.z); LD.push(dist, dist + seg); LS.push(seed, seed); LC.push(...pal, ...pal); dist += seg; q = n; }
      if (depth > 0) { const kids = depth > 1 ? 3 : 2; for (let j = 0; j < kids; j++) { const nd = v.clone().add(new THREE.Vector3(rr(-.9, .9), rr(-.9, .9), rr(-.9, .9))).normalize(); grow(q, nd, len * rr(.5, .72), depth - 1, dist); } } };
    const arms = low ? 5 : 7; for (let j = 0; j < arms; j++) { const dir = new THREE.Vector3(rr(-1, 1), rr(-1, 1), rr(-1, 1)).normalize(); grow(O, dir, sc * rr(.7, 1.3), low ? 2 : 3, 0); }
    /* the axon: one long trunk that goes off further than the rest */
    grow(O, new THREE.Vector3(rr(-1, 1), rr(-.6, .2), rr(-1, 1)).normalize(), sc * 3.2, 1, 0);
  }
  const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute(LP, 3)); fg.setAttribute('dist', new THREE.Float32BufferAttribute(LD, 1)); fg.setAttribute('seed', new THREE.Float32BufferAttribute(LS, 1)); fg.setAttribute('tint', new THREE.Float32BufferAttribute(LC, 3));
  const FU = { uT: { value: 0 }, uAll: { value: 0 } };
  const forest = new THREE.LineSegments(fg, new THREE.ShaderMaterial(add({ uniforms: FU,
    vertexShader: 'attribute float dist, seed; attribute vec3 tint; varying float vD, vS; varying vec3 vC; void main() { vD = dist; vS = seed; vC = tint; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float uT, uAll; varying float vD, vS; varying vec3 vC;
      void main() { float sp = 4. + 3. * vS, per = 9. + 6. * vS - 4. * uAll, ph = fract((vD - (uT + vS * 40.) * sp) / per); float pulse = exp(-ph * ph * 160.) + exp(-pow(1. - ph, 2.) * 160.);
        float base = .05 * exp(-vD * .07) + .015; gl_FragColor = vec4(vC * (base * (1. + uAll) + pulse * (.55 + .9 * uAll) * exp(-vD * .05)), 1.); }` })));
  forest.frustumCulled = false; forest.raycast = () => {}; root.add(forest);
  /* their bodies: a soft glow that breathes */
  const bp = new Float32Array(TREES * 3), bc = new Float32Array(TREES * 3), bs = new Float32Array(TREES);
  bodies.forEach(([O, sc, pal], i) => { bp.set([O.x, O.y, O.z], i * 3); bc.set(pal, i * 3); bs[i] = sc; });
  const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.BufferAttribute(bp, 3)); bg.setAttribute('tint', new THREE.BufferAttribute(bc, 3)); bg.setAttribute('sz', new THREE.BufferAttribute(bs, 1));
  const somas = new THREE.Points(bg, new THREE.ShaderMaterial(add({ uniforms: { uT: FU.uT, uAll: FU.uAll, map: { value: dot } },
    vertexShader: 'attribute vec3 tint; attribute float sz; uniform float uT, uAll; varying vec3 vC; void main() { vec4 mv = modelViewMatrix * vec4(position, 1.); vC = tint * (.5 + .25 * sin(uT * 1.3 + sz * 7.) + .5 * uAll); gl_PointSize = sz * 120. / -mv.z; gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform sampler2D map; varying vec3 vC; void main() { gl_FragColor = vec4(vC * texture2D(map, gl_PointCoord).a, 1.); }' })));
  somas.frustumCulled = false; somas.raycast = () => {}; root.add(somas);

  /* ---- vesicles: lit bubbles drifting in the dark between ---- */
  const VN = low ? 140 : 420, vp = new Float32Array(VN * 3), vb = new Float32Array(VN * 4);
  for (let i = 0; i < VN; i++) { const a = rr(0, 6.2832), d = rr(2.5, 22); vb.set([Math.cos(a) * d, rr(.3, 9), Math.sin(a) * d, r()], i * 4); }
  const vg = new THREE.BufferGeometry(); vg.setAttribute('position', new THREE.BufferAttribute(vp, 3)); vg.setAttribute('home', new THREE.BufferAttribute(vb, 4));
  const VU = { uT: FU.uT, uAll: FU.uAll, uTint: { value: new THREE.Color(.5, .45, 1) }, map: { value: dot } };
  const ves = new THREE.Points(vg, new THREE.ShaderMaterial(add({ uniforms: VU,
    vertexShader: `attribute vec4 home; uniform float uT, uAll; uniform vec3 uTint; varying vec3 vC; varying float vR;
      void main() { float k = home.w; vec3 p = home.xyz + vec3(sin(uT * .11 + k * 40.) * 1.6, sin(uT * .17 + k * 23.) * .9 + mod(uT * (.05 + .08 * k) + k * 9., 9.) - 4.5, cos(uT * .13 + k * 31.) * 1.6); p.y = mod(p.y, 10.) + .2;
        vec4 mv = modelViewMatrix * vec4(p, 1.); vR = k; vC = mix(vec3(.6, .7, 1.), uTint, .6) * (.18 + .25 * uAll) * (.6 + .4 * sin(uT * 2. + k * 50.)); gl_PointSize = (.06 + .12 * k) * 900. / -mv.z; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: 'uniform sampler2D map; varying vec3 vC; varying float vR; void main() { vec2 q = gl_PointCoord * 2. - 1.; float d = length(q); if (d > 1.) discard; float rim = smoothstep(.6, .95, d) * (1. - smoothstep(.95, 1., d)); gl_FragColor = vec4(vC * (rim * 1.6 + .25 * texture2D(map, gl_PointCoord).a), 1.); }' })));
  ves.frustumCulled = false; ves.raycast = () => {}; root.add(ves);

  /* ---- Dec 2026, deeper: the neurons talk ----
     - a spray of transmitter: each time a neuron fires, a burst of its own colour sprays out of it and drifts off, fading;
     - a web of synapses: a glowing thread hangs between neighbouring neurons, and a spark runs along it from the one that fired;
     - glial stars: big soft star-shaped cells drifting far off, breathing with how much is playing. */
  const SPN = low ? 300 : 1400, spP = new Float32Array(SPN * 3), spV = new Float32Array(SPN * 3), spC = new Float32Array(SPN * 3), spL = new Float32Array(SPN), spS = new Float32Array(SPN);
  const spG = new THREE.BufferGeometry(); spG.setAttribute('position', new THREE.BufferAttribute(spP, 3)); spG.setAttribute('color', new THREE.BufferAttribute(spC, 3)); spG.setAttribute('sz', new THREE.BufferAttribute(spS, 1));
  const spray = new THREE.Points(spG, new THREE.ShaderMaterial(add({ vertexColors: true, uniforms: { map: { value: dot } },
    vertexShader: 'attribute float sz; varying vec3 vC; void main() { vC = color; vec4 mv = modelViewMatrix * vec4(position, 1.); gl_PointSize = sz * 700. / -mv.z; gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform sampler2D map; varying vec3 vC; void main() { gl_FragColor = vec4(vC * texture2D(map, gl_PointCoord).a * 1.6, 1.); }' })));
  spray.frustumCulled = false; spray.raycast = () => {}; root.add(spray); let spN = 0;
  const burst = (p, c, a) => { const n = Math.round((low ? 10 : 28) * Math.min(1.2, a + .3)); for (let k = 0; k < n; k++) { const i = spN; spN = (spN + 1) % SPN; spP.set([p.x, p.y, p.z], i * 3); const v = new THREE.Vector3(rr(-1, 1), rr(-.6, 1), rr(-1, 1)).normalize().multiplyScalar(rr(.4, 1.6)); spV.set([v.x, v.y, v.z], i * 3); spC.set([c.r, c.g, c.b], i * 3); spL[i] = rr(1, 2.2); spS[i] = rr(.02, .055); } };
  /* the web: each neuron to its two nearest */
  const SEGS = 28, links = []; let linksBuilt = false;
  const wG = new THREE.BufferGeometry(), wMat = new THREE.ShaderMaterial(add({ uniforms: { uT: FU.uT },
    vertexShader: 'attribute float u, glow; attribute vec3 tint; varying float vU, vG; varying vec3 vC; void main() { vU = u; vG = glow; vC = tint; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'uniform float uT; varying float vU, vG; varying vec3 vC; void main() { float flick = .7 + .3 * sin(uT * 3. + vU * 20.); gl_FragColor = vec4(vC * (.09 * flick + vG), 1.); }' }));
  const web = new THREE.LineSegments(wG, wMat); web.frustumCulled = false; web.raycast = () => {}; root.add(web);
  const buildLinks = () => { linksBuilt = true; const seen = new Set(); for (let i = 0; i < N; i++) { const d = []; for (let j = 0; j < N; j++) if (j !== i) d.push([j, nP[i].distanceTo(nP[j])]); d.sort((a, b) => a[1] - b[1]); for (const [j] of d.slice(0, 2)) { const k = Math.min(i, j) + ':' + Math.max(i, j); if (seen.has(k)) continue; seen.add(k); links.push({ a: i, b: j, sag: rr(.3, .9), s: -1, from: 0 }); } }
    const L = links.length, V = L * SEGS * 2; wG.setAttribute('position', new THREE.BufferAttribute(new Float32Array(V * 3), 3)); wG.setAttribute('u', new THREE.BufferAttribute(new Float32Array(V), 1)); wG.setAttribute('glow', new THREE.BufferAttribute(new Float32Array(V), 1)); wG.setAttribute('tint', new THREE.BufferAttribute(new Float32Array(V * 3), 3)); };
  const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _m = new THREE.Vector3(), _q = new THREE.Vector3();
  const bez = (a, b, sag, u, out) => { _m.copy(a).add(b).multiplyScalar(.5); _m.y -= sag; const w = 1 - u; return out.set(w * w * a.x + 2 * w * u * _m.x + u * u * b.x, w * w * a.y + 2 * w * u * _m.y + u * u * b.y, w * w * a.z + 2 * w * u * _m.z + u * u * b.z); };
  /* glial stars */
  const GN = low ? 6 : 16, gP = new Float32Array(GN * 3), gH = new Float32Array(GN * 4);
  for (let i = 0; i < GN; i++) { const a = rr(0, 6.2832), d = rr(12, 26); gH.set([Math.cos(a) * d, rr(2, 10), Math.sin(a) * d, r()], i * 4); }
  const gG = new THREE.BufferGeometry(); gG.setAttribute('position', new THREE.BufferAttribute(gP, 3)); gG.setAttribute('home', new THREE.BufferAttribute(gH, 4));
  const glia = new THREE.Points(gG, new THREE.ShaderMaterial(add({ uniforms: { uT: FU.uT, uAll: FU.uAll, uTint: VU.uTint },
    vertexShader: 'attribute vec4 home; uniform float uT, uAll; uniform vec3 uTint; varying vec3 vC; varying float vK; void main() { float k = home.w; vec3 p = home.xyz + vec3(sin(uT * .05 + k * 9.) * 2., sin(uT * .07 + k * 5.), cos(uT * .04 + k * 7.) * 2.); vec4 mv = modelViewMatrix * vec4(p, 1.); vK = k; vC = mix(vec3(.4, .5, 1.), uTint, .5) * (.25 + .5 * uAll) * (.7 + .3 * sin(uT * .8 + k * 20.)); gl_PointSize = (1.6 + 1.4 * k) * 900. / -mv.z; gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform float uT; varying vec3 vC; varying float vK; void main() { vec2 q = gl_PointCoord * 2. - 1.; float r = length(q), a = atan(q.y, q.x); float arms = pow(abs(cos(a * 3. + vK * 6. + uT * .1)), 6.); float body = exp(-r * r * 18.); float star = arms * exp(-r * 3.2) * (1. - smoothstep(.85, 1., r)); gl_FragColor = vec4(vC * (body * 1.2 + star * .9), 1.); }' })));
  glia.frustumCulled = false; glia.raycast = () => {}; root.add(glia);

  /* ---- the tick: read the neurons, light the world from them ---- */
  const ripples = neurons.map(() => ({ rd: 99, a: 0, last: 0 }));
  let all = 0;
  return function tick(t, dt) {
    U.uT.value = FU.uT.value = t; let sum = 0, best = null, bestA = 0;
    neurons.forEach((n, i) => { (n.nest || n.mesh).getWorldPosition(nP[i]); const m = n.mat && (n.mat.emissive || n.mat.color); if (m) nC[i].copy(n.mat.color || m); const act = Math.min(1.2, n.act || 0), fire = n.fire || 0; sum += act;
      if (act > bestA) { bestA = act; best = nC[i]; }
      const R = ripples[i]; if (fire > R.last + .25) { R.rd = 0; R.a = Math.min(1.2, fire); root.worldToLocal(_q.copy(nP[i])); burst(_q, nC[i], R.a); for (const l of links) if (l.a === i || l.b === i) { l.s = 0; l.from = l.a === i ? 0 : 1; } } R.last = fire; R.rd += dt * 3.2; R.a *= Math.exp(-dt * 1.1);
      if (i < 7) { U.uP.value[i].set(nP[i].x, nP[i].z, act, 0); U.uC.value[i].set(nC[i].r, nC[i].g, nC[i].b); U.uR.value[i].set(R.rd, R.a); } });
    all += (Math.min(1, Math.max(0, sum / Math.max(1, N) - .14) * 2.2) - all) * Math.min(1, dt * 1.5); U.uAll.value = FU.uAll.value = all;
    if (best) VU.uTint.value.lerp(best, Math.min(1, dt * .8));
    /* the sprays drift and fade */
    for (let i = 0; i < SPN; i++) { if (spL[i] <= 0) continue; spL[i] -= dt; spP[i * 3] += spV[i * 3] * dt; spP[i * 3 + 1] += spV[i * 3 + 1] * dt; spP[i * 3 + 2] += spV[i * 3 + 2] * dt; spV[i * 3] *= .985; spV[i * 3 + 1] *= .985; spV[i * 3 + 2] *= .985; if (spL[i] < .6) { const f = Math.max(0, spL[i] / .6); spC[i * 3] *= .96; spC[i * 3 + 1] *= .96; spC[i * 3 + 2] *= .96; if (f <= 0) spS[i] = 0; } }
    spG.attributes.position.needsUpdate = spG.attributes.color.needsUpdate = spG.attributes.sz.needsUpdate = true;
    /* the web, hung between where the neurons are now, with a spark running along from whichever fired */
    if (!linksBuilt && N > 1) buildLinks();
    if (links.length) { const pa = wG.attributes.position.array, ua = wG.attributes.u.array, ga = wG.attributes.glow.array, ta = wG.attributes.tint.array; let o = 0;
      links.forEach(l => { root.worldToLocal(_a.copy(nP[l.a])); root.worldToLocal(_b.copy(nP[l.b])); if (l.s >= 0) { l.s += dt * 1.4; if (l.s > 1.3) l.s = -1; }
        for (let k = 0; k < SEGS; k++) for (const e of [0, 1]) { const u = (k + e) / SEGS; bez(_a, _b, l.sag, u, _q); pa[o * 3] = _q.x; pa[o * 3 + 1] = _q.y; pa[o * 3 + 2] = _q.z; ua[o] = u; const pu = l.from ? 1 - u : u; ga[o] = l.s >= 0 ? Math.exp(-Math.pow((pu - l.s) * 9, 2)) * 1.4 : 0; const c = u < .5 ? nC[l.a] : nC[l.b]; ta[o * 3] = c.r; ta[o * 3 + 1] = c.g; ta[o * 3 + 2] = c.b; o++; } });
      wG.attributes.position.needsUpdate = wG.attributes.u.needsUpdate = wG.attributes.glow.needsUpdate = wG.attributes.tint.needsUpdate = true; }
  };
}
