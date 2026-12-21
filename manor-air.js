/* ---------------------------------------------------------------------------
   THE MANOR'S AIR — what hangs in the rooms between the tricks.

   - dust turning slowly in the air, catching the candlelight;
   - a cold mist that creeps along the floor and parts around your legs;
   - cobwebs strung across the top corners of every room.

   All of it is drawn, not lit: no extra lights, a handful of draw calls.
   Light (Quest 2, phones, older iPads): less dust, a plainer mist.
   --------------------------------------------------------------------------- */
export function manorAir(THREE, { group, RM, H = 3.6, lite = false, tex }) {
  const root = new THREE.Group(); root.name = 'manor-air'; group.add(root);
  let s = 4242; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const rooms = Object.values(RM), U = { uT: { value: 0 }, uMe: { value: new THREE.Vector3(0, 0, 99) } };

  /* ---- dust ---- */
  const D = lite ? 160 : 520, home = new Float32Array(D * 4), area = rooms.map(([a, b, c, d]) => (b - a) * (d - c)), tot = area.reduce((x, y) => x + y, 0);
  for (let i = 0; i < D; i++) { let k = r() * tot, j = 0; while (k > area[j]) k -= area[j++]; const [x0, x1, z0, z1] = rooms[j]; home.set([x0 + r() * (x1 - x0), .3 + r() * (H - .6), z0 + r() * (z1 - z0), r()], i * 4); }
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(D * 3), 3)); dg.setAttribute('home', new THREE.BufferAttribute(home, 4));
  const dust = new THREE.Points(dg, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec4 home; uniform float uT; varying float vA;
      void main() { float k = home.w; vec3 p = home.xyz + vec3(sin(uT * .07 + k * 31.) * .45, sin(uT * .05 + k * 17.) * .3, cos(uT * .06 + k * 23.) * .45);
        vec4 mv = modelViewMatrix * vec4(p, 1.); vA = (.35 + .65 * pow(.5 + .5 * sin(uT * (.4 + k) + k * 60.), 3.)) * smoothstep(9., 1.5, -mv.z) * smoothstep(.15, .6, -mv.z); gl_PointSize = (1.5 + 2.5 * k) * 1.8; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: 'varying float vA; void main() { float d = length(gl_PointCoord - .5); if (d > .5) discard; gl_FragColor = vec4(vec3(1., .86, .62) * vA * (1. - d * 2.) * .55, 1.); }' }));
  dust.frustumCulled = false; dust.raycast = () => {}; root.add(dust);

  /* ---- mist along the floor, one sheet per room ---- */
  const mistM = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, defines: lite ? { LITE: 1 } : {},
    vertexShader: 'varying vec3 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform float uT; uniform vec3 uMe; varying vec3 vW;
      float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.), f.x), f.y); }
      void main() { vec2 p = vW.xz * .55; float m = n(p * 1.6 + vec2(uT * .05, uT * .03));
        #ifndef LITE
        m = m * .6 + .4 * n(p * 2.3 - vec2(uT * .08, -uT * .04));
        #endif
        m = smoothstep(.48, .82, m); float part = smoothstep(.25, .9, length(vW.xz - uMe.xz)); gl_FragColor = vec4(vec3(.55, .6, .72), m * .13 * part); }` });
  for (const [x0, x1, z0, z1] of rooms) for (const y of lite ? [.12] : [.1, .32]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0 - .1, z1 - z0 - .1).rotateX(-Math.PI / 2), mistM); m.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); m.renderOrder = 2; m.raycast = () => {}; root.add(m); }

  /* ---- cobwebs in the top corners ---- */
  const web = tex(256, 256, (g, W) => { g.clearRect(0, 0, W, W); g.strokeStyle = 'rgba(225,225,235,.55)'; g.lineWidth = 1.4; const A = 11;
    for (let i = 0; i <= A; i++) { const a = i / A * Math.PI / 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * W * 1.05, Math.sin(a) * W * 1.05); g.stroke(); }
    g.lineWidth = 1; for (let k = 1; k < 9; k++) { const R = k * W / 9 * (1 + .04 * Math.sin(k * 3)); g.beginPath(); for (let i = 0; i <= A; i++) { const a = i / A * Math.PI / 2, rr = R * (i % A === 0 ? 1 : .93 + .07 * Math.sin(i * 5 + k)); const x = Math.cos(a) * rr, y = Math.sin(a) * rr; if (i) { const am = (i - .5) / A * Math.PI / 2, sag = R * .86; g.quadraticCurveTo(Math.cos(am) * sag, Math.sin(am) * sag, x, y); } else g.moveTo(x, y); } g.stroke(); } });
  const webM = new THREE.MeshBasicMaterial({ map: web, transparent: true, depthWrite: false, side: THREE.DoubleSide, opacity: .8 });
  /* a triangle across the corner: two edges on the walls, one hanging free */
  const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 1, 0, 0, 0, 0, 1], 3)); tri.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 1, 1, 0, 0], 2)); tri.setIndex([0, 1, 2]);
  for (const [x0, x1, z0, z1] of rooms) for (const [cx, cz, sx, sz] of [[x0, z0, 1, 1], [x1, z0, -1, 1], [x0, z1, 1, -1], [x1, z1, -1, -1]]) { if (r() < .35) continue; const k = .55 + r() * .6, m = new THREE.Mesh(tri, webM);
    m.position.set(cx + sx * .02, H - .03, cz + sz * .02); m.scale.set(sx * k, 1, sz * k); m.rotation.set(0, 0, 0); m.rotateOnAxis(new THREE.Vector3(sx, 0, -sz).normalize(), -.35 * sx * sz); m.renderOrder = 3; m.raycast = () => {}; root.add(m); }

  const me = new THREE.Vector3();
  return (t, camera) => { U.uT.value = t; camera.getWorldPosition(me); group.worldToLocal(me); U.uMe.value.copy(me); };
}
