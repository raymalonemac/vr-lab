/* =========================================================================
   STUDIO — the room dressed as a broadcast set: a lighting grid overhead
   with fixtures and their beams in the haze, a curved anchor desk in front
   of the big video wall, an LED ring set into the floor, light bleeding
   off every screen onto the wall and the floor, and a polished black floor
   that reflects all of it.

   The reflections are one capture of the finished room into a cube map,
   taken after the screenshots have landed, so a headset pays for them
   once at load and never again.
   ========================================================================= */
export function dressStudio(THREE, K) {
  const { scene, room, renderer, ROOM, plinths, floor, halo, ST } = K;
  if (halo) halo.visible = false;        /* a set has no ornaments; the light is the show */
  const glows = [];                        /* additive light, kept out of the reflection capture */
  const add = m => { room.add(m); return m; };
  const A = new THREE.Color(ST.accent), B = new THREE.Color(ST.accent2 || ST.accent), Wt = new THREE.Color(ST.white || '#f4f6ff');

  /* ---------- soft round and soft linear glows, drawn once ---------- */
  const canvasTex = (w, h, draw) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  };
  const radial = canvasTex(256, 256, (x, w, h) => {
    const g = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.3, 'rgba(255,255,255,0.45)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
  });
  const rect = canvasTex(256, 256, (x, w, h) => {      /* a soft-edged rectangle, for screen bleed */
    x.filter = 'blur(28px)'; x.fillStyle = '#fff'; x.fillRect(48, 48, w - 96, h - 96);
  });
  const beam = canvasTex(8, 256, (x, w, h) => {        /* bright at the lens, gone by the floor */
    const g = x.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(0.5, 'rgba(255,255,255,0.25)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
  });
  const glow = (tex, color, opacity) => {
    const m = new THREE.MeshBasicMaterial({ map: tex, color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false });
    m.userData.glow = true; return m;
  };
  const led = (color, k = 1) => new THREE.MeshBasicMaterial({ color: color.clone().multiplyScalar(k), toneMapped: false });

  const matBlack = new THREE.MeshPhysicalMaterial({ color: 0x0b0c10, roughness: 0.25, metalness: 0.6, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1 });
  const matSteel = new THREE.MeshStandardMaterial({ color: 0x2a2d33, roughness: 0.4, metalness: 0.9, envMapIntensity: 1 });

  /* ---------- every screen spills its own colour ---------- */
  plinths.forEach(q => {
    const c = new THREE.Color(q.p.color);
    const bleed = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.4), glow(rect, c, 0.55));
    bleed.position.set(0, 1.84, 0.012); q.root.add(bleed);
    q.poolMat.blending = THREE.AdditiveBlending; q.poolMat.opacity = 0.5; q.poolMat.toneMapped = false;
    q.railMat.emissive.copy(A); q.railMat.color.set(0x111111);
    q.railBase = 2.2; q.railMat.emissiveIntensity = 2.2; q.railMat.toneMapped = false;
  });

  /* ---------- the lighting grid ---------- */
  const H = ROOM.h - 0.28, inset = 1.4, hw = ROOM.w / 2 - inset, hd = ROOM.d / 2 - inset;
  const runs = [
    [[-hw, -hd], [hw, -hd]], [[-hw, hd], [hw, hd]], [[-hw, -hd], [-hw, hd]], [[hw, -hd], [hw, hd]],
    [[-hw, 0], [hw, 0]], [[0, -hd], [0, hd]]
  ];
  const S = 0.29, chord = 0.022;
  let lacings = 0; runs.forEach(([a, b]) => { lacings += Math.floor(Math.hypot(b[0] - a[0], b[1] - a[1]) / S) * 4; });
  const lace = new THREE.InstancedMesh(new THREE.BoxGeometry(0.012, 0.012, Math.hypot(S, S)), matSteel, lacings);
  const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1);
  let li = 0;
  runs.forEach(([a, b]) => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ang = Math.atan2(b[0] - a[0], b[1] - a[1]);
    const mid = new THREE.Vector3((a[0] + b[0]) / 2, H, (a[1] + b[1]) / 2);
    const g = new THREE.Group(); g.position.copy(mid); g.rotation.y = ang; add(g);
    [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([x, y]) => {
      const c = new THREE.Mesh(new THREE.BoxGeometry(chord, chord, L), matSteel);
      c.position.set(x * S / 2, y * S / 2, 0); g.add(c);
    });
    const n = Math.floor(L / S);
    for (let k = 0; k < n; k++) {
      const z = -L / 2 + (k + 0.5) * S;
      const sg = k % 2 ? 1 : -1;
      [[0, S / 2, 'y', sg], [0, -S / 2, 'y', -sg], [S / 2, 0, 'x', sg], [-S / 2, 0, 'x', -sg]].forEach(([x, y, axis, sgn]) => {
        const p = new THREE.Vector3(x, y, z).applyAxisAngle(new THREE.Vector3(0, 1, 0), ang).add(mid);
        q4.setFromAxisAngle(new THREE.Vector3(0, 1, 0), ang)
          .multiply(new THREE.Quaternion().setFromAxisAngle(axis === 'y' ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0), sgn * Math.PI / 4));
        m4.compose(p, q4, one); lace.setMatrixAt(li++, m4);
      });
    }
  });
  lace.count = li; add(lace);
  /* the grid hangs on four drop rods */
  [[-hw, -hd], [hw, -hd], [-hw, hd], [hw, hd]].forEach(([x, z]) => {
    const r = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, ROOM.h - H), matSteel);
    r.position.set(x, (ROOM.h + H) / 2, z); add(r);
  });

  /* ---------- fixtures, and their beams in the haze ---------- */
  const fixtureGeo = new THREE.CylinderGeometry(0.09, 0.11, 0.26, 20);
  const lensGeo = new THREE.CircleGeometry(0.085, 20);
  const beamGeo = new THREE.CylinderGeometry(0.06, 1, 1, 32, 1, true);
  beamGeo.translate(0, -0.5, 0);
  const beamMat = c => { const m = glow(beam, c, ST.haze ?? 0.07); m.side = THREE.DoubleSide; return m; };
  const spot = (x, z, tx, tz, color, beamOn) => {
    const g = new THREE.Group(); g.position.set(x, H - 0.2, z); add(g);
    const target = new THREE.Vector3(tx, 0, tz);
    const dir = target.clone().sub(g.position).normalize();
    g.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir);
    const body = new THREE.Mesh(fixtureGeo, matBlack); g.add(body);
    const lens = new THREE.Mesh(lensGeo, led(color, 2)); lens.rotation.x = Math.PI / 2; lens.position.y = -0.131; g.add(lens);
    const flare = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.6), glow(radial, color, 0.6)); flare.position.y = -0.14; flare.rotation.x = Math.PI / 2; g.add(flare);
    if (beamOn) {
      const len = target.distanceTo(g.position);
      const b = new THREE.Mesh(beamGeo, beamMat(color)); b.position.y = -0.13; b.scale.set(0.55 * len / 3, len, 0.55 * len / 3); g.add(b);
      const pool = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2), glow(radial, color, 0.12));
      pool.rotation.x = -Math.PI / 2; pool.position.set(tx, 0.007, tz); add(pool);
    }
  };
  /* key lights over the ring, pointed in at the middle */
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2 + Math.PI / 8, x = Math.sin(a) * hw, z = Math.cos(a) * hd;
    spot(x, z, Math.sin(a) * 1.4, Math.cos(a) * 1.4, i % 2 ? Wt : (i % 4 ? A : B), true);
  }
  /* a row along each screen wall, washing the screens */
  [[-hw, 0], [hw, 0], [0, -hd]].forEach(([x, z]) => {
    for (let k = -2; k <= 2; k++) {
      const px = x || k * 2.3, pz = z || k * 2.3;
      spot(px, pz, px * 1.25 || px, pz * 1.25 || pz, Wt, false);
    }
  });

  /* ---------- the LED ring set into the floor, and the halo above ---------- */
  const ring = new THREE.Mesh(new THREE.RingGeometry(3.29, 3.35, 256), led(A, 1.6));
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.006; add(ring);
  const ring2 = new THREE.Mesh(new THREE.RingGeometry(3.47, 3.48, 256), led(B, 1.2));
  ring2.rotation.x = -Math.PI / 2; ring2.position.y = 0.006; add(ring2);
  const ringGlow = new THREE.Mesh(new THREE.RingGeometry(3.0, 3.7, 256), glow(canvasTex(512, 8, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
  }), A, 0.35));
  /* RingGeometry's u runs round the ring; turn the glow so it runs across it */
  { const pos = ringGlow.geometry.attributes.position, uv = ringGlow.geometry.attributes.uv;
    for (let i = 0; i < pos.count; i++) { const r = Math.hypot(pos.getX(i), pos.getY(i)); uv.setXY(i, (r - 3.0) / 0.7, 0.5); } uv.needsUpdate = true; }
  ringGlow.rotation.x = -Math.PI / 2; ringGlow.position.y = 0.008; add(ringGlow);
  /* a slim ring of light hung over the middle, the set's one overhead signature */
  const crown = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.012, 8, 200), led(A, 1.2));
  crown.rotation.x = Math.PI / 2; crown.position.y = H + 0.05; add(crown);
  const crown2 = new THREE.Mesh(new THREE.TorusGeometry(2.45, 0.006, 8, 200), led(B, 1.0));
  crown2.rotation.x = Math.PI / 2; crown2.position.y = H + 0.05; add(crown2);

  /* ---------- the anchor desk, in front of the video wall ---------- */
  {
    const C = new THREE.Vector3(0, 0, 5.4), r0 = 1.55, r1 = 2.15, span = THREE.MathUtils.degToRad(104);
    const sh = new THREE.Shape();
    const a0 = Math.PI / 2 - span / 2;      /* centred on shape +y, which the turn below makes world -z: toward the room */
    sh.absarc(0, 0, r1, a0, a0 + span, false);
    sh.absarc(0, 0, r0, a0 + span, a0, true);
    const top = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, curveSegments: 64 }), matBlack);
    top.rotation.x = -Math.PI / 2; top.position.set(C.x, 0.98, C.z); add(top);
    const body = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.94, bevelEnabled: false, curveSegments: 64 }),
      new THREE.MeshPhysicalMaterial({ color: 0x0d0f14, roughness: 0.35, metalness: 0.3, clearcoat: 0.6, envMapIntensity: 1 }));
    body.scale.set(0.97, 0.97, 1); body.rotation.x = -Math.PI / 2; body.position.set(C.x, 0.02, C.z); add(body);
    /* the LED band across its face, and a kick light at its foot */
    const band = new THREE.Mesh(new THREE.CylinderGeometry(r1 * 0.985, r1 * 0.985, 0.12, 96, 1, true, Math.PI - span / 2, span),
      new THREE.MeshBasicMaterial({ map: canvasTex(1024, 16, (x, w, h) => {
        const g = x.createLinearGradient(0, 0, w, 0);
        g.addColorStop(0, '#' + B.getHexString()); g.addColorStop(0.5, '#' + A.getHexString()); g.addColorStop(1, '#' + B.getHexString());
        x.fillStyle = g; x.fillRect(0, 0, w, h);
      }), toneMapped: false, side: THREE.DoubleSide }));
    band.position.set(C.x, 0.72, C.z); add(band);
    const kick = new THREE.Mesh(new THREE.CylinderGeometry(r1 * 0.99, r1 * 0.99, 0.02, 96, 1, true, Math.PI - span / 2, span), led(A, 1.8));
    kick.position.set(C.x, 0.03, C.z); add(kick);
    const spill = new THREE.Mesh(new THREE.PlaneGeometry(5, 2.2), glow(radial, A, 0.3));
    spill.rotation.x = -Math.PI / 2; spill.position.set(0, 0.008, C.z - r1 - 0.3); add(spill);
  }

  /* ---------- the floor reflects the finished room ---------- */
  const rt = new THREE.WebGLCubeRenderTarget(512, { type: THREE.HalfFloatType });
  const cube = new THREE.CubeCamera(0.1, 60, rt);
  cube.position.set(0, 1.0, 0); scene.add(cube);
  floor.material.envMap = rt.texture;
  floor.material.envMapIntensity = ST.floorReflect ?? 1.2;
  function capture() {
    const was = floor.visible; floor.visible = false;
    const hidden = [];
    scene.traverse(o => { if (o.visible && o.material && o.material.userData && o.material.userData.glow) { o.visible = false; hidden.push(o); } });
    const xr = renderer.xr.enabled; renderer.xr.enabled = false;
    cube.update(renderer, scene);
    renderer.xr.enabled = xr; floor.visible = was;
    hidden.forEach(o => { o.visible = true; });
    rt.texture.needsPMREMUpdate = true;
  }
  capture();
  setTimeout(capture, 2500);          /* again once the screenshots are on the screens */
  setTimeout(capture, 6000);

  return { capture };
}
