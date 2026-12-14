/* Christmas, all over Pluuume's room.

   Coloured spots shine down at an angle from the ceiling, each with its
   beam in the air and its pool of light on the floor; lights twinkle
   through the garland on the railing; strings of coloured bulbs run round
   the top of the walls; a wreath, stockings, presents under the tree, big
   candy canes and paper snowflakes on the window. No real lights are added
   for any of it: a headset pays for every light on every surface, so the
   beams, pools and bulbs are glowing shapes instead. */

export function makeDeco(THREE, { W, D, H, dotTex, garlandPts, tree, window: winAt, low = false }) {
  const g = new THREE.Group();
  const std = o => new THREE.MeshStandardMaterial(o);
  const add = THREE.AdditiveBlending;

  /* ---- coloured spots from the ceiling, at an angle ---- */
  const beamMat = col => new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: add, side: THREE.DoubleSide,
    uniforms: { c: { value: new THREE.Color(col) }, k: { value: .22 } },
    vertexShader: 'varying float vy; varying vec3 vn; varying vec3 vv; void main(){ vy = uv.y; vn = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position,1.); vv = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform vec3 c; uniform float k; varying float vy; varying vec3 vn; varying vec3 vv; void main(){ float edge = pow(abs(dot(vn, vv)), 1.5); gl_FragColor = vec4(c * k * vy * vy * edge, 1.); }'
  });
  const poolTex = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d'); const r = c.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,.9)'); r.addColorStop(.55, 'rgba(255,255,255,.35)'); r.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = r; c.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(cv); return t; })();
  const SPOTS = [
    [0xff3355, [-4.5, H, -4.8], [-2.2, 0, -2.6]],   /* red on the tree */
    [0x33ff88, [4.8, H, -4.5], [1.2, 0, -2.0]],
    [0xff44dd, [-5.2, H, 1.0], [-1.5, 0, .8]],
    [0x33ddff, [5.0, H, 2.5], [1.8, 0, 1.2]],
    [0xffb030, [0, H, 5.4], [0, 0, 2.0]],
    [0xa866ff, [-2.8, H, 5.2], [-5.0, 0, 4.8]],
    [0x4477ff, [3.2, H, -5.8], [3.6, 0, 3.0]],
    [0xff7fb0, [-5.8, H, -2.0], [-6.2, 1.2, -5.0]],
    [0x66ffd0, [2.4, H, 5.6], [6.3, 0, 0]],
    [0xffe066, [-5.6, H, 2.0], [-4.6, 0, .6]]   /* the dodos box */
  ];
  const beams = [];
  SPOTS.forEach(([col, from, to]) => {
    const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to);
    const L = a.distanceTo(b);
    const geo = new THREE.CylinderGeometry(.05, .55, L, 28, 1, true);
    /* uv.y: 1 at the lamp, 0 at the floor, so the beam fades as it falls */
    const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, .25 + .75 * uv.getY(i));
    const beam = new THREE.Mesh(geo, beamMat(col));
    beam.position.copy(a).lerp(b, .5);
    beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), a.clone().sub(b).normalize());
    /* a Quest 2 keeps the lamps and their pools, not the beams in the air */
    if (!low) g.add(beam); beams.push(beam);
    /* the lamp itself, a little can on the ceiling */
    const can = new THREE.Mesh(new THREE.CylinderGeometry(.08, .1, .16, 16), std({ color: 0x222226, metalness: .6, roughness: .4 }));
    can.position.copy(a).add(new THREE.Vector3(0, -.08, 0)); can.quaternion.copy(beam.quaternion); g.add(can);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(.085, 16), new THREE.MeshBasicMaterial({ color: col, toneMapped: false }));
    lens.position.copy(a).add(b.clone().sub(a).normalize().multiplyScalar(.02)).add(new THREE.Vector3(0, -.16, 0)); lens.lookAt(b); g.add(lens);
    /* the pool where it lands: on the floor, or on the wall if it hits one */
    const pool = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.9), new THREE.MeshBasicMaterial({ map: poolTex, color: col, transparent: true, opacity: .5, blending: add, depthWrite: false, toneMapped: false }));
    if (b.y < .05) { pool.rotation.x = -Math.PI / 2; pool.position.set(b.x, .015, b.z); }
    else { pool.position.copy(b); pool.lookAt(b.x + (b.x < 0 ? 1 : -1), b.y, b.z); }
    pool.scale.set(1, b.y < .05 ? 1.35 : 1, 1);
    g.add(pool); beam.userData.pool = pool;
    beam.userData.col = new THREE.Color(col); beam.userData.lens = lens;
  });
  /* the light panel on the wall sets these: one colour for all (or each
     its own, or a rainbow that rolls) and how bright */
  const LIGHT = { col: null, rainbow: false, dim: .7 };
  const _hc = new THREE.Color();

  /* ---- twinkling bulbs: a shared kind of string ---- */
  const strings = [];
  function bulbString(points, size, palette) {
    const n = points.length, pos = new Float32Array(n * 3), col = new Float32Array(n * 3), base = [], ph = [];
    points.forEach((p, i) => { pos.set([p.x, p.y, p.z], i * 3); const c = new THREE.Color(palette[i % palette.length]); base.push(c); ph.push(Math.random() * 6.28); col.set([c.r, c.g, c.b], i * 3); });
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ map: dotTex, size, vertexColors: true, transparent: true, depthWrite: false, blending: add, toneMapped: false }));
    g.add(pts); strings.push({ geo, base, ph, col });
  }
  /* lights through the garland on the railing */
  bulbString(garlandPts, .09, [0xff3a3a, 0x3aff6a, 0xffd23a, 0x3ab0ff, 0xff5ad8, 0xffffff]);
  /* strings of big coloured bulbs round the top of the walls, in swags */
  const swag = [];
  const edge = [[-W / 2 + .05, -D / 2 + .05], [W / 2 - .05, -D / 2 + .05], [W / 2 - .05, D / 2 - .05], [-W / 2 + .05, D / 2 - .05]];
  for (let s = 0; s < 4; s++) {
    const [x0, z0] = edge[s], [x1, z1] = edge[(s + 1) % 4];
    const len = Math.hypot(x1 - x0, z1 - z0), drops = Math.round(len / 1.2), per = 10;
    for (let k = 0; k < drops; k++) for (let j = 0; j < per; j++) {
      const u = (k + j / per) / drops, sag = Math.sin(Math.PI * j / per) * .28;
      swag.push(new THREE.Vector3(x0 + (x1 - x0) * u, H - .12 - sag, z0 + (z1 - z0) * u));
    }
  }
  bulbString(swag, .11, [0xff3030, 0x30d060, 0xffc020, 0x3080ff, 0xff60c0]);
  /* the wire for the swags */
  const wire = new THREE.Line(new THREE.BufferGeometry().setFromPoints(swag), new THREE.LineBasicMaterial({ color: 0x1d3a22 }));
  g.add(wire);

  /* ---- a wreath on the back wall ---- */
  const wreath = new THREE.Group(); wreath.position.set(0, 2.1, D / 2 - .06); wreath.rotation.y = Math.PI; g.add(wreath);
  const green = std({ color: 0x1f5a35, roughness: .9 });
  wreath.add(new THREE.Mesh(new THREE.TorusGeometry(.42, .13, 12, 40), green));
  for (let i = 0; i < 70; i++) { const a = Math.random() * 6.28, r = .42 + (Math.random() - .5) * .22; const n = new THREE.Mesh(new THREE.ConeGeometry(.04, .14, 5), green); n.position.set(Math.cos(a) * r, Math.sin(a) * r, .06); n.rotation.z = a + Math.random(); wreath.add(n); }
  for (let i = 0; i < 14; i++) { const a = i / 14 * 6.28; const b = new THREE.Mesh(new THREE.SphereGeometry(.035, 10, 8), std({ color: [0xb3162c, 0xd8b89a, 0xf1ebe3][i % 3], metalness: .4, roughness: .3 })); b.position.set(Math.cos(a) * .42, Math.sin(a) * .42, .13); wreath.add(b); }
  const bowMat = std({ color: 0xc8102e, roughness: .5 });
  [-1, 1].forEach(sx => { const loop = new THREE.Mesh(new THREE.TorusGeometry(.09, .03, 8, 16), bowMat); loop.position.set(sx * .1, -.4, .12); loop.scale.set(1, .7, .6); wreath.add(loop); const tail = new THREE.Mesh(new THREE.BoxGeometry(.06, .3, .02), bowMat); tail.position.set(sx * .07, -.58, .12); tail.rotation.z = sx * .3; wreath.add(tail); });
  wreath.add(new THREE.Mesh(new THREE.SphereGeometry(.04, 10, 8), bowMat).translateY(-.4).translateZ(.14));
  const wreathBulbs = []; for (let i = 0; i < 24; i++) { const a = i / 24 * 6.28; wreathBulbs.push(new THREE.Vector3(Math.cos(a) * .5, 2.1 + Math.sin(a) * .5, D / 2 - .2)); }
  bulbString(wreathBulbs, .07, [0xfff0c0]);

  /* ---- stockings on the left wall ---- */
  const stockShape = new THREE.Shape();
  stockShape.moveTo(0, 0); stockShape.lineTo(.16, 0); stockShape.lineTo(.16, -.3); stockShape.quadraticCurveTo(.16, -.42, .26, -.44); stockShape.quadraticCurveTo(.34, -.46, .32, -.54);
  stockShape.quadraticCurveTo(.3, -.6, .12, -.6); stockShape.quadraticCurveTo(0, -.6, 0, -.48); stockShape.lineTo(0, 0);
  ['#c8102e', '#1f7a4a', '#c8102e', '#e7a8b9'].forEach((col, i) => {
    const st = new THREE.Group(); st.position.set(-W / 2 + .06, 1.55, -1.8 + i * .55); st.rotation.y = Math.PI / 2; g.add(st);
    st.add(new THREE.Mesh(new THREE.ExtrudeGeometry(stockShape, { depth: .06, bevelEnabled: true, bevelSize: .015, bevelThickness: .015 }), std({ color: col, roughness: .85 })));
    const cuff = new THREE.Mesh(new THREE.BoxGeometry(.21, .09, .1), std({ color: 0xffffff, roughness: 1 })); cuff.position.set(.08, -.02, .03); st.add(cuff);
    const hook = new THREE.Mesh(new THREE.TorusGeometry(.03, .006, 6, 12), std({ color: 0xd9b54a, metalness: .6 })); hook.position.set(.08, .05, .03); st.add(hook);
  });

  /* ---- presents under the tree ---- */
  const papers = [0xc8102e, 0xe7a8b9, 0xf1ebe3, 0x1f7a4a, 0xd8b89a, 0x8e2c3d];
  for (let i = 0; i < 9; i++) {
    const a = .8 + i * .55, r = .75 + (i % 2) * .15, s = .18 + Math.random() * .14, h = .12 + Math.random() * .14;
    const box = new THREE.Mesh(new THREE.BoxGeometry(s, h, s * (.8 + Math.random() * .4)), std({ color: papers[i % papers.length], roughness: .55 }));
    box.position.set(tree.x + Math.cos(a) * r, h / 2, tree.z + Math.sin(a) * r); box.rotation.y = Math.random() * 3; g.add(box);
    const rib = new THREE.Mesh(new THREE.BoxGeometry(s + .005, h + .005, .025), std({ color: 0xd9b54a, metalness: .5, roughness: .3 })); rib.position.copy(box.position); rib.rotation.y = box.rotation.y; g.add(rib);
  }

  /* ---- big candy canes, by the doorway of the room ---- */
  const caneTex = (() => { const cv = document.createElement('canvas'); cv.width = 64; cv.height = 256; const c = cv.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, 64, 256); c.fillStyle = '#d7192d'; for (let y = -64; y < 256; y += 32) { c.beginPath(); c.moveTo(0, y); c.lineTo(64, y + 32); c.lineTo(64, y + 48); c.lineTo(0, y + 16); c.fill(); } const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 4); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  [[-1.6, 3.6], [1.6, 3.6]].forEach(([x, z], i) => {
    const path = new THREE.CurvePath();
    path.add(new THREE.LineCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 1.1, 0)));
    path.add(new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 1.1, 0), new THREE.Vector3(0, 1.45, 0), new THREE.Vector3(.22 * (i ? -1 : 1), 1.4, 0)));
    path.add(new THREE.LineCurve3(new THREE.Vector3(.22 * (i ? -1 : 1), 1.4, 0), new THREE.Vector3(.28 * (i ? -1 : 1), 1.22, 0)));
    const cane = new THREE.Mesh(new THREE.TubeGeometry(path, 60, .05, 12), std({ map: caneTex, roughness: .3 }));
    cane.position.set(x, 0, z); g.add(cane);
  });

  /* ---- paper snowflakes on the window ---- */
  const flakeTex = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d'); c.strokeStyle = '#fff'; c.lineWidth = 6; c.lineCap = 'round'; for (let k = 0; k < 6; k++) { c.save(); c.translate(64, 64); c.rotate(k * Math.PI / 3); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -54); c.moveTo(0, -34); c.lineTo(-14, -46); c.moveTo(0, -34); c.lineTo(14, -46); c.stroke(); c.restore(); } const t = new THREE.CanvasTexture(cv); return t; })();
  [[-.15, 2.0, .16], [.15, 1.6, .12], [-.1, 1.1, .14], [.14, .85, .1]].forEach(([x, y, s]) => {
    const f = new THREE.Mesh(new THREE.PlaneGeometry(s, s), new THREE.MeshBasicMaterial({ map: flakeTex, transparent: true, depthWrite: false }));
    f.position.set(winAt.x + x, y, winAt.z + .05); g.add(f);
  });

  /* ---- fairy dust floating all through the room ---- */
  /* pink motes, each drifting slowly up or down on its own, swaying a little;
     now and then one catches the light and sparkles */
  const NF = low ? 200 : 450, fpos = new Float32Array(NF * 3), fcol = new Float32Array(NF * 3), fseed = [];
  const FCOL = [[1, .55, .8], [1, .7, .88], [1, .45, .72], [1, .8, .92]];
  for (let i = 0; i < NF; i++) {
    fseed.push({ x: (Math.random() - .5) * (W - .6), y: .1 + Math.random() * (H - .2), z: (Math.random() - .5) * (D - .6),
      vy: (Math.random() < .5 ? -1 : 1) * (.03 + Math.random() * .1), s: .2 + Math.random() * .5, p: Math.random() * 6.28,
      c: FCOL[i % FCOL.length], spark: 0, turn: 2 + Math.random() * 6 });
  }
  const fgeo = new THREE.BufferGeometry(); fgeo.setAttribute('position', new THREE.BufferAttribute(fpos, 3)); fgeo.setAttribute('color', new THREE.BufferAttribute(fcol, 3));
  g.add(new THREE.Points(fgeo, new THREE.PointsMaterial({ map: dotTex, size: .0135, vertexColors: true, transparent: true, depthWrite: false, blending: add, toneMapped: false })));
  let lastT = 0;

  /* ---- a crystal chandelier, gold arms and glass drops ---- */
  const chand = new THREE.Group(); chand.position.set(0, H, -.8); g.add(chand);
  const goldM = std({ color: 0xd4b06a, metalness: .85, roughness: .25 });
  const glassM = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0, metalness: 0, clearcoat: 1, transparent: true, opacity: .75, emissive: 0xfff0e0, emissiveIntensity: .25 });
  const chain = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .5, 6), goldM); chain.position.y = -.25; chand.add(chain);
  const ringA = new THREE.Mesh(new THREE.TorusGeometry(.42, .02, 8, 48), goldM); ringA.rotation.x = Math.PI / 2; ringA.position.y = -.75; chand.add(ringA);
  const ringB = new THREE.Mesh(new THREE.TorusGeometry(.26, .018, 8, 40), goldM); ringB.rotation.x = Math.PI / 2; ringB.position.y = -.6; chand.add(ringB);
  const stem = new THREE.Mesh(new THREE.SphereGeometry(.07, 16, 12), goldM); stem.position.y = -.62; chand.add(stem);
  const drop = new THREE.OctahedronGeometry(.03, 0);
  const candles = [];
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * 6.28;
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, .42, 6), goldM); arm.position.set(Math.cos(a) * .21, -.7, Math.sin(a) * .21); arm.rotation.z = Math.PI / 2; arm.rotation.y = -a; chand.add(arm);
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(.03, .02, .04, 10), goldM); cup.position.set(Math.cos(a) * .42, -.72, Math.sin(a) * .42); chand.add(cup);
    candles.push(new THREE.Vector3(Math.cos(a) * .42, H - .66, Math.sin(a) * .42 - .8));
    for (let k = 1; k <= 3; k++) { const d = new THREE.Mesh(drop, glassM); d.scale.y = 1.6; d.position.set(Math.cos(a + .26) * .4, -.75 - k * .07, Math.sin(a + .26) * .4); chand.add(d); }
  }
  for (let k = 0; k < 7; k++) { const d = new THREE.Mesh(drop, glassM); d.scale.setScalar(1.4 - k * .12); d.scale.y *= 1.6; d.position.y = -.82 - k * .07; chand.add(d); }
  bulbString(candles, .14, [0xfff2d0]);

  /* ---- a round rug under the play area ---- */
  const rugTex = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 1024; const c = cv.getContext('2d');
    const ring = (r, col, w) => { c.beginPath(); c.arc(512, 512, r, 0, 7); c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
    c.fillStyle = '#f6e6ee'; c.beginPath(); c.arc(512, 512, 508, 0, 7); c.fill();
    ring(490, '#c95a86', 26); ring(455, '#e8c98a', 8); ring(300, '#e9b8cf', 70); ring(160, '#f2d8e4', 50);
    c.fillStyle = '#c95a86'; for (let i = 0; i < 24; i++) { const a = i / 24 * 6.28; c.save(); c.translate(512 + Math.cos(a) * 395, 512 + Math.sin(a) * 395); c.rotate(a); c.beginPath(); c.ellipse(0, 0, 26, 12, 0, 0, 7); c.fill(); c.restore(); }
    c.fillStyle = '#e8c98a'; for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; c.beginPath(); c.arc(512 + Math.cos(a) * 225, 512 + Math.sin(a) * 225, 18, 0, 7); c.fill(); }
    for (let i = 0; i < 9000; i++) { c.fillStyle = `rgba(255,255,255,${Math.random() * .12})`; c.fillRect(Math.random() * 1024, Math.random() * 1024, 2, 2); }
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; })();
  const rug = new THREE.Mesh(new THREE.CircleGeometry(2.9, 64), new THREE.MeshStandardMaterial({ map: rugTex, roughness: 1 }));
  rug.rotation.x = -Math.PI / 2; rug.position.set(0, .006, -1.0); g.add(rug);

  function update(t) {
    const dt = Math.min(.05, Math.max(0, t - lastT)); lastT = t;
    for (let i = 0; i < NF; i++) {
      const q = fseed[i];
      /* drift up or down; now and then change its mind; wrap at floor and ceiling */
      q.turn -= dt; if (q.turn <= 0) { q.vy = (Math.random() < .5 ? -1 : 1) * (.03 + Math.random() * .1); q.turn = 2 + Math.random() * 6; }
      q.y += q.vy * dt; if (q.y > H - .05) q.y = .1; else if (q.y < .05) q.y = H - .1;
      fpos[i * 3] = q.x + Math.sin(t * q.s + q.p) * .25; fpos[i * 3 + 1] = q.y; fpos[i * 3 + 2] = q.z + Math.cos(t * q.s * .8 + q.p) * .25;
      /* a soft glow, and once in a while a bright sparkle that fades */
      if (q.spark <= 0 && Math.random() < dt * .08) q.spark = 1;
      q.spark = Math.max(0, q.spark - dt * 2.2);
      const k = .35 + .2 * Math.sin(t * 2 + q.p) + q.spark * 2.2;
      fcol[i * 3] = q.c[0] * k; fcol[i * 3 + 1] = q.c[1] * k; fcol[i * 3 + 2] = q.c[2] * k;
    }
    fgeo.attributes.position.needsUpdate = true; fgeo.attributes.color.needsUpdate = true;
    strings.forEach(S => {
      for (let i = 0; i < S.base.length; i++) {
        const k = .35 + .65 * Math.max(0, Math.sin(t * 2.2 + S.ph[i]) * .5 + .5) ** 2;
        S.col[i * 3] = S.base[i].r * k; S.col[i * 3 + 1] = S.base[i].g * k; S.col[i * 3 + 2] = S.base[i].b * k;
      }
      S.geo.attributes.color.needsUpdate = true;
    });
    beams.forEach((b, i) => {
      const k = (.19 + .05 * Math.sin(t * .7 + i)) * LIGHT.dim / .7 * (LIGHT.col || LIGHT.rainbow ? 1.7 : 1);
      if (LIGHT.rainbow) _hc.setHSL((t * .08 + i / beams.length) % 1, 1, .55);
      else if (LIGHT.col) _hc.set(LIGHT.col); else _hc.copy(b.userData.col);
      b.material.uniforms.c.value.copy(_hc); b.userData.pool.material.color.copy(_hc); b.userData.lens.material.color.copy(_hc);
      b.material.uniforms.k.value = k; b.userData.pool.material.opacity = (.4 + .12 * Math.sin(t * .7 + i)) * Math.min(1.4, LIGHT.dim / .7);
    });
  }
  return { group: g, update, light: LIGHT };
}
