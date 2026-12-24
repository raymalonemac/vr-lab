/* ---------------------------------------------------------------------------
   SYNAPSE — bodies (Dec 24, 2026).

   The instrument (synapse-vr.js) draws each neuron the way the flat app does:
   a small core, hair-thin dendrites, rings and beads. Round you in a headset
   that is a constellation of dots. This module gives every neuron a body you
   can stand next to:

   - a soma: a living, breathing cell of light round the core, its skin
     brighter at the edge, swelling when the neuron fires;
   - great dendrites: tapering, forking limbs that reach a metre and more
     out of the cell and away from the middle of the ring, with a wave of
     light running out along them each time the neuron fires;
   - axons: a real tube along each thread between two neurons, lit by
     whichever end is sounding, with slow beads of light travelling in it.

   It reads the neurons (where they are, their colour, how lit) and the
   threads, and changes nothing in them. Three draw calls, three shaders,
   whatever the count. Fewer sides and forks on a Quest 2 or a phone (low).
   --------------------------------------------------------------------------- */
export function synapseBodies(THREE, { group, neurons, links, apex = [0, 3.4, -2], low = false }) {
  const root = new THREE.Group(); root.name = 'synapse-bodies'; group.add(root);
  let s = 60413; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, rr = (a, b) => a + (b - a) * r();
  const N = neurons.length;
  const U = { uT: { value: 0 }, uC: { value: Array.from({ length: 7 }, () => new THREE.Vector3(.7, .75, 1)) }, uA: { value: new Float32Array(7) }, uF: { value: new Float32Array(7) }, uP: { value: new Float32Array(12).fill(-1) } };
  const HEAD = 'uniform float uT; uniform vec3 uC[7]; uniform float uA[7]; uniform float uF[7];';
  const pick = (name, type) => `${type} ${name}; { int k = int(aN + .5); ${name} = ${type === 'vec3' ? 'uC' : name === 'fr' ? 'uF' : 'uA'}[0]; for (int i = 1; i < 7; i++) if (i == k) ${name} = ${type === 'vec3' ? 'uC' : name === 'fr' ? 'uF' : 'uA'}[i]; }`;
  const mat = (vs, fs, o = {}) => new THREE.ShaderMaterial(Object.assign({ uniforms: U, vertexShader: vs, fragmentShader: fs }, o));
  const merge = parts => { let nv = 0, ni = 0; for (const g of parts) { nv += g.p.length / 3; ni += g.i.length; } const P = new Float32Array(nv * 3), Nn = new Float32Array(nv * 3), A = new Float32Array(nv * 4), I = new Uint32Array(ni); let v = 0, k = 0; for (const g of parts) { P.set(g.p, v * 3); Nn.set(g.n, v * 3); A.set(g.a, v * 4); for (let j = 0; j < g.i.length; j++) I[k++] = g.i[j] + v; v += g.p.length / 3; } const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(Nn, 3)); geo.setAttribute('aD', new THREE.BufferAttribute(A, 4)); geo.setIndex(new THREE.BufferAttribute(I, 1)); return geo; };

  /* a limb: a tube along a curve, thick at one end and fine at the other. aD = (which neuron, how far along 0..1, a number of its own, second neuron or -1) */
  const V = THREE.Vector3, SIDES = low ? 5 : 7;
  const limb = (pts, r0, r1, n, u0, u1, seed, n2 = -1) => { const c = new THREE.CatmullRomCurve3(pts), seg = Math.max(4, Math.round(c.getLength() / (low ? .22 : .14))), fr = c.computeFrenetFrames(seg, false), p = [], nn = [], a = [], ix = [], q = new V();
    for (let i = 0; i <= seg; i++) { const f = i / seg; c.getPointAt(f, q); const rad = r0 + (r1 - r0) * Math.pow(f, .8); for (let j = 0; j <= SIDES; j++) { const an = j / SIDES * Math.PI * 2, cx = Math.cos(an), sy = Math.sin(an), N1 = fr.normals[i], B = fr.binormals[i], nx = cx * N1.x + sy * B.x, ny = cx * N1.y + sy * B.y, nz = cx * N1.z + sy * B.z; p.push(q.x + nx * rad, q.y + ny * rad, q.z + nz * rad); nn.push(nx, ny, nz); a.push(n, u0 + (u1 - u0) * f, seed, n2); } }
    for (let i = 0; i < seg; i++) for (let j = 0; j < SIDES; j++) { const o = i * (SIDES + 1) + j; ix.push(o, o + SIDES + 1, o + 1, o + 1, o + SIDES + 1, o + SIDES + 2); }
    return { p, n: nn, a, i: ix }; };

  /* ---- the dendrites ---- */
  const dParts = [], wander = (from, dir, len, bend) => { const pts = [from.clone()], d = dir.clone().normalize(), side = new V(rr(-1, 1), rr(-1, 1), rr(-1, 1)).cross(d).normalize(); let p = from.clone(); for (let k = 1; k <= 4; k++) { d.addScaledVector(side, bend * rr(.2, 1)).add(new V(rr(-.12, .12), rr(-.12, .12) + .03, rr(-.12, .12))).normalize(); p = p.clone().addScaledVector(d, len / 4); pts.push(p); } return { pts, d }; };
  neurons.forEach((n, k) => { const c = new V(n.seat.x, n.seat.y, n.seat.z), out = new V(n.seat.x - apex[0], (n.seat.y - apex[1]) * .5, n.seat.z - apex[2]).normalize(), T = low ? 5 : 7;
    for (let b = 0; b < T; b++) { const a = b / T * Math.PI * 2 + rr(-.3, .3), up = new V(0, 1, 0), e1 = new V().crossVectors(out, up).normalize(), e2 = new V().crossVectors(e1, out).normalize(), lean = b === 0 ? 0 : rr(.75, 1.35), dir = out.clone().multiplyScalar(Math.cos(lean)).addScaledVector(e1, Math.cos(a) * Math.sin(lean)).addScaledVector(e2, Math.sin(a) * Math.sin(lean));
      const len = rr(.9, 1.7) * (b === 0 ? 1.25 : 1), w = wander(c.clone().addScaledVector(dir, .12), dir, len, rr(-.5, .5)), sd = rr(0, 6.3); dParts.push(limb(w.pts, .034, .009, k, 0, .62, sd));
      for (let f = 0; f < (low ? 1 : 2); f++) { const at = w.pts[2 + f], fd = w.d.clone().add(new V(rr(-.9, .9), rr(-.5, .9), rr(-.9, .9))).normalize(), w2 = wander(at, fd, len * rr(.4, .62), rr(-.6, .6)); dParts.push(limb(w2.pts, .016 - f * .004, .004, k, .32 + f * .15, 1, sd + f + 1)); } } });
  const dend = new THREE.Mesh(merge(dParts), mat(
    `${HEAD} attribute vec4 aD; varying vec3 vN, vV, vCol; varying float vU, vAct, vFire, vSeed;
     void main() { float aN = aD.x; ${pick('col', 'vec3')} ${pick('act', 'float')} ${pick('fr', 'float')} vCol = col; vAct = act; vFire = fr; vU = aD.y; vSeed = aD.z;
       vec3 p = position; float sway = aD.y * aD.y; p += sway * .05 * vec3(sin(uT * .7 + aD.z * 3.), sin(uT * .9 + aD.z * 5.), cos(uT * .6 + aD.z * 4.));
       vec4 mv = modelViewMatrix * vec4(p, 1.); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
    `precision highp float; uniform float uT; varying vec3 vN, vV, vCol; varying float vU, vAct, vFire, vSeed;
     void main() { float rim = pow(1. - abs(dot(normalize(vN), normalize(vV))), 2.2);
       float wave = exp(-pow((vU - (1. - vFire) * 1.25) * 5., 2.)) * step(.02, vFire);   /* runs out from the cell as the firing fades */
       float idle = .5 + .5 * sin(vU * 9. - uT * 1.1 + vSeed);                            /* a slow shimmer at rest */
       vec3 body = vCol * (.13 + .09 * idle + .3 * min(vAct, 1.2) * (1. - vU * .6));
       vec3 c = body + vCol * rim * (.5 + .6 * min(vAct, 1.2)) + (vCol * .8 + .3) * wave * 1.5;
       c *= 1. - .35 * vU;   /* the tips fade into the dark */
       gl_FragColor = vec4(c, 1.); }`));
  dend.frustumCulled = false; root.add(dend);

  /* ---- the somas: one cell, seven times ---- */
  const sg = new THREE.IcosahedronGeometry(1, low ? 3 : 4), soma = new THREE.InstancedMesh(sg, mat(
    `${HEAD} attribute float aN; varying vec3 vN, vV, vCol; varying float vAct, vFire;
     void main() { ${pick('col', 'vec3')} ${pick('act', 'float')} ${pick('fr', 'float')} vCol = col; vAct = act; vFire = fr;
       float ph = aN * 1.7, w = 1. + .07 * sin(position.x * 5. + uT * .9 + ph) * cos(position.z * 4. - uT * .7) + .05 * sin(position.y * 7. + uT * 1.3 + ph) + .1 * fr;
       vec4 mv = modelViewMatrix * instanceMatrix * vec4(position * w, 1.); vN = normalize(normalMatrix * mat3(instanceMatrix) * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
    `precision highp float; varying vec3 vN, vV, vCol; varying float vAct, vFire;
     void main() { float d = abs(dot(normalize(vN), normalize(vV))), rim = pow(1. - d, 2.4), heart = pow(d, 5.);
       vec3 c = vCol * (rim * (.8 + .9 * min(vAct, 1.3)) + heart * (.16 + .5 * min(vAct, 1.3)) + .05) + vec3(1.) * vFire * rim * .5;
       gl_FragColor = vec4(c, 1.); }`, { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), N);
  { const an = new Float32Array(N), M = new THREE.Matrix4(); neurons.forEach((n, k) => { an[k] = k; soma.setMatrixAt(k, M.makeScale(.21, .21, .21).setPosition(n.seat.x, n.seat.y, n.seat.z)); }); sg.setAttribute('aN', new THREE.InstancedBufferAttribute(an, 1)); }
  soma.frustumCulled = false; soma.renderOrder = 3; root.add(soma);

  /* ---- the axons: a tube along every thread ---- */
  const idx = new Map(neurons.map((n, k) => [n.deg, k]));
  const aParts = links.map((L, li) => limb(L.pts.filter((_, i) => i % 2 === 0 || i === L.pts.length - 1).map(p => new V(p[0], p[1], p[2])), .013, .013, idx.get(L.a), 0, 1, li * 1.37, idx.get(L.b)));
  const axon = new THREE.Mesh(merge(aParts), mat(
    `${HEAD} attribute vec4 aD; uniform float uP[12]; varying vec3 vN, vV, vCol; varying float vU, vGlow, vSeed, vP;
     void main() { { int li = int(aD.z / 1.37 + .5); vP = uP[0]; for (int i = 1; i < 12; i++) if (i == li) vP = uP[i]; } float aN = aD.x; ${pick('col', 'vec3')} ${pick('act', 'float')} vec3 c1 = col; float a1 = act; aN = aD.w; ${pick('col2', 'vec3').replace(/col2 = uC/g, 'col2 = uC')} ${pick('act2', 'float').replace(/uA\[/g, 'uA[')}
       vCol = mix(c1, col2, aD.y); vGlow = mix(a1, act2, aD.y) * .5 + max(a1 * (1. - aD.y), act2 * aD.y) * .5; vU = aD.y; vSeed = aD.z;
       vec4 mv = modelViewMatrix * vec4(position, 1.); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
    `precision highp float; uniform float uT; varying vec3 vN, vV, vCol; varying float vU, vGlow, vSeed, vP;
     void main() { float rim = pow(1. - abs(dot(normalize(vN), normalize(vV))), 1.6);
       float rev = step(2., vP), pp = vP - 2. * rev, uu = mix(vU, 1. - vU, rev), packet = vP < 0. ? 0. : exp(-pow((uu - pp) * 20., 2.)) * (1. - smoothstep(.9, 1.25, pp));   /* a packet of light sent down the axon by the neuron that just fired */
       float bead = pow(.5 + .5 * sin(vU * 26. - uT * 2.2 + vSeed * 4.), 10.);
       vec3 c = vCol * (.2 + rim * .3 + min(vGlow, 1.2) * (.3 + .6 * bead) + bead * .16) + (vCol * .7 + .45) * packet * 1.7;
       gl_FragColor = vec4(c, 1.); }`, { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  axon.frustumCulled = false; axon.renderOrder = 2; root.add(axon);

  const sm = new Float32Array(7), was = new Float32Array(7), LP = links.slice(0, 12).map(() => ({ p: -1, rev: 0 }));
  return { root,
    update(t, dt) { U.uT.value = t % 1000; neurons.forEach((n, k) => { const c = n.rgb || [200, 200, 255]; U.uC.value[k].set(c[0] / 255, c[1] / 255, c[2] / 255); const a = Math.max(n.act || 0, n.lit || 0); sm[k] += (a - sm[k]) * Math.min(1, dt * 9); U.uA.value[k] = sm[k]; U.uF.value[k] = Math.max(0, Math.min(1, n.fire || 0)); const f = n.fire || 0; if (f > .85 && was[k] < .6) links.slice(0, 12).forEach((L, i) => { if (L.a === n.deg) { LP[i].p = 0; LP[i].rev = 0; } else if (L.b === n.deg) { LP[i].p = 0; LP[i].rev = 1; } }); was[k] = f; });
      LP.forEach((q, i) => { if (q.p >= 0) { q.p += dt * 1.15; if (q.p > 1.3) q.p = -1; } U.uP.value[i] = q.p < 0 ? -1 : q.p + 2 * q.rev; }); } };
}
