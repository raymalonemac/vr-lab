/* ---------------------------------------------------------------------------
   BASSLINER303 — the rave around the road.

   bass-vr.js is the app; the sky shader is the whole place. This adds what
   stands in it, so it reads as a party and not a painted ball:

   - a sound system all round you: stacks of black cabinets whose cones
     push out on every bass note and whose rims glow in the sky's colour;
   - acid smileys, real round balloons, drifting overhead, jumping on each
     kick and turning to look at you now and then.

   Reads the levels the room already has (kick flash, bass, hue, playing)
   and touches nothing of the app. Light (Quest 2, phones, older iPads):
   fewer stacks and balloons, no shine.
   --------------------------------------------------------------------------- */

export function bassWorld(THREE, { group, low = false, leave = null }) {
  const root = new THREE.Group(); root.name = 'bass-world'; group.add(root);
  let s = 3031; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const M = o => low ? new THREE.MeshLambertMaterial(o) : new THREE.MeshStandardMaterial(o);

  /* its own light: the sky is a painting and lights nothing */
  const hemi = new THREE.HemisphereLight('#ffd9ff', '#2a0a3a', 1.6), key = new THREE.DirectionalLight('#ffffff', low ? 1.2 : 2.2); key.position.set(3, 8, 4); root.add(hemi, key);

  /* ---- the sound system: real cabinets, Dec 2026 ----
     Black pebbled tolex on rounded boxes with chrome corners and handles, a matte baffle, and real drivers: a curved paper cone
     with its ribs, a soft rubber surround, a dome dust cap and a cast basket with its bolts; a horn on top with its throat; two
     bass ports. The coloured ring behind each surround still breathes with the music. The cones push out on every bass note. */
  const T = (w, h, f, rep = 1) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.anisotropy = 4; return t; };
  const tolex = T(256, 256, (g, w, h) => { g.fillStyle = '#34343c'; g.fillRect(0, 0, w, h); for (let i = 0; i < 5200; i++) { const v = 40 + r() * 40; g.fillStyle = `rgb(${v},${v},${v + 3})`; g.beginPath(); g.arc(r() * w, r() * h, .8 + r() * 1.8, 0, 7); g.fill(); } }, 3);
  const paper = T(256, 256, (g, w, h) => { const c = w / 2; g.fillStyle = '#3a3a40'; g.fillRect(0, 0, w, h); for (let k = 0; k < 9; k++) { g.strokeStyle = `rgba(255,255,255,${.03 + (k % 2) * .03})`; g.lineWidth = 3; g.beginPath(); g.arc(c, c, 30 + k * 11, 0, 7); g.stroke(); } for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(255,255,255,${r() * .04})`; g.fillRect(r() * w, r() * h, 2, 2); } });
  /* a club to reflect: dark, with coloured lights round it, so chrome, cones and domes catch them */
  const club = (() => { const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d'); const bg = g.createLinearGradient(0, 0, 0, 256); bg.addColorStop(0, '#2a1040'); bg.addColorStop(.5, '#14081e'); bg.addColorStop(1, '#06040a'); g.fillStyle = bg; g.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 26; i++) { const x = r() * 512, y = 20 + r() * 110, rr = 10 + r() * 34, col = ['#ff2bd6', '#00e5ff', '#ffe600', '#39ff14', '#a24bff', '#ffffff'][i % 6], gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
    const t = new THREE.CanvasTexture(c); t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const cabM = M({ color: '#ffffff', map: tolex, bumpMap: low ? null : tolex, bumpScale: 1.2, roughness: .78, metalness: 0, ...(low ? {} : { envMap: club, envMapIntensity: .6 }) }), baffleM = M({ color: '#1c1c22', roughness: .9 }),
    coneM = M({ color: '#ffffff', map: paper, roughness: .6, metalness: 0, side: THREE.DoubleSide, ...(low ? {} : { envMap: club, envMapIntensity: .8 }) }), surM = M({ color: '#121214', roughness: .45, metalness: 0 , ...(low ? {} : { envMap: club, envMapIntensity: 1.4 }) }), capM = M({ color: '#202024', roughness: .25, metalness: .35 , ...(low ? {} : { envMap: club, envMapIntensity: 1.4 }) }),
    basketM = M({ color: '#2a2b30', roughness: .4, metalness: .8 , ...(low ? {} : { envMap: club, envMapIntensity: 1.4 }) }), chromeM = M({ color: '#d8dbe0', roughness: .18, metalness: 1 , ...(low ? {} : { envMap: club, envMapIntensity: 1.4 }) }), portM = M({ color: '#050506', roughness: 1 }),
    rimM = new THREE.MeshBasicMaterial({ color: '#ff00cc', toneMapped: false }), dustCap = capM;
  const rbox = (w, h, d, rad) => { const sh = new THREE.Shape(), x = -w / 2, y = -h / 2; sh.moveTo(x + rad, y); sh.lineTo(x + w - rad, y); sh.quadraticCurveTo(x + w, y, x + w, y + rad); sh.lineTo(x + w, y + h - rad); sh.quadraticCurveTo(x + w, y + h, x + w - rad, y + h); sh.lineTo(x + rad, y + h); sh.quadraticCurveTo(x, y + h, x, y + h - rad); sh.lineTo(x, y + rad); sh.quadraticCurveTo(x, y, x + rad, y); const g = new THREE.ExtrudeGeometry(sh, { depth: d - rad * 2, bevelEnabled: true, bevelThickness: rad, bevelSize: rad, bevelSegments: low ? 1 : 3, curveSegments: low ? 3 : 6 }); g.translate(0, 0, -(d - rad * 2) / 2); return g; };
  const SEG = low ? 18 : 36;
  const cab = rbox(1.25, .95, .8, .035), baffle = new THREE.PlaneGeometry(1.15, .86);
  const coneG = new THREE.LatheGeometry([[.335, .0], [.30, -.018], [.24, -.045], [.17, -.075], [.115, -.095]].map(([x, y]) => new THREE.Vector2(x * .8, y)), SEG).rotateX(Math.PI / 2);
  const surG = new THREE.TorusGeometry(.278, .02, 8, SEG, Math.PI * 2), capG = new THREE.SphereGeometry(.1, 18, 8, 0, Math.PI * 2, 0, Math.PI * .42).rotateX(Math.PI / 2).translate(0, 0, -.13);
  const basketG = new THREE.TorusGeometry(.305, .016, 6, SEG), boltG = new THREE.CylinderGeometry(.012, .012, .012, 8).rotateX(Math.PI / 2);
  const cone = coneG, cap = capG, rim = new THREE.TorusGeometry(.322, .008, 6, SEG);
  const hornG = new THREE.LatheGeometry([[.03, -.16], [.04, -.1], [.07, -.04], [.13, 0], [.15, .012]].map(([x, y]) => new THREE.Vector2(x, y)), SEG).rotateX(Math.PI / 2);
  const horn = hornG, cornerG = new THREE.SphereGeometry(.045, 10, 8), handleG = new THREE.TorusGeometry(.07, .012, 6, 14, Math.PI), portG = new THREE.CylinderGeometry(.06, .06, .02, 18).rotateX(Math.PI / 2);
  const STACKS = low ? 4 : 8, cones = [], rims = [];
  for (let k = 0; k < STACKS; k++) {
    const a = (k + .5) / STACKS * Math.PI * 2 + .2, R = 11, st = new THREE.Group(); st.scale.setScalar(1.55); st.position.set(Math.sin(a) * R, 0, -Math.cos(a) * R); st.lookAt(0, 0, 0); root.add(st);
    for (let row = 0; row < 3; row++) {
      const y = .48 + row * .97, c = new THREE.Mesh(cab, cabM); c.position.y = y; st.add(c);
      const bf = new THREE.Mesh(baffle, baffleM); bf.position.set(0, y, .401); st.add(bf);
      if (!low) for (const cx of [-.6, .6]) for (const cy of [-.44, .44]) { const cm = new THREE.Mesh(cornerG, chromeM); cm.position.set(cx, y + cy, .38); cm.scale.set(1, 1, .6); st.add(cm); }
      if (!low) for (const sx of [-1, 1]) { const hd = new THREE.Mesh(handleG, chromeM); hd.position.set(sx * .63, y + .05, 0); hd.rotation.set(0, sx * Math.PI / 2, Math.PI / 2); st.add(hd); }
      if (row < 2) for (const x of [-.3, .3]) {
        const cn = new THREE.Group(); cn.position.set(x, y, .4);
        const body = new THREE.Mesh(cone, coneM); cn.add(body); const sr = new THREE.Mesh(surG, surM); sr.scale.z = .6; cn.add(sr); const cp = new THREE.Mesh(cap, capM); cn.add(cp);
        const bk = new THREE.Mesh(basketG, basketM); bk.position.z = -.004; bk.userData.fixed = 1; st.add(bk); bk.position.set(x, y, .405);
        if (!low) for (let i = 0; i < 8; i++) { const an = i / 8 * Math.PI * 2, bo = new THREE.Mesh(boltG, chromeM); bo.position.set(x + Math.cos(an) * .305, y + Math.sin(an) * .305, .415); st.add(bo); }
        const rr = new THREE.Mesh(rim, rimM); rr.position.set(x, y, .403); rims.push(rr); st.add(rr); st.add(cn); cones.push(cn);
      }
      else { for (const x of [-.36, 0, .36]) { const h = new THREE.Mesh(horn, basketM); h.position.set(x, y + .08, .41); st.add(h); const th = new THREE.Mesh(new THREE.CircleGeometry(.03, 12), portM); th.position.set(x, y + .08, .25); st.add(th); }
        for (const x of [-.3, .3]) { const pt = new THREE.Mesh(portG, portM); pt.position.set(x, y - .3, .405); st.add(pt); const pr = new THREE.Mesh(new THREE.TorusGeometry(.062, .008, 6, 18), surM); pr.position.set(x, y - .3, .41); st.add(pr); } }
    }
  }
  root.traverse(o => { if (o.isMesh) o.raycast = () => {}; });

  /* ---- the smileys ---- */
  const face = (() => { const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 512, 256);
    /* drawn on the front of an equirectangular sheet: u .5 faces out */
    g.fillStyle = '#111'; g.beginPath(); g.ellipse(232, 100, 11, 22, 0, 0, 7); g.ellipse(280, 100, 11, 22, 0, 0, 7); g.fill();
    g.lineWidth = 12; g.lineCap = 'round'; g.strokeStyle = '#111'; g.beginPath(); g.arc(256, 118, 50, .25 * Math.PI, .75 * Math.PI); g.stroke();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; })();
  const BAL = low ? 6 : 14, ball = new THREE.SphereGeometry(.55, low ? 20 : 32, low ? 14 : 22), cols = ['#ffe600', '#39ff14', '#ff2bd6', '#00e5ff', '#ff7a00', '#a24bff'], balls = [];
  const lineM = new THREE.LineBasicMaterial({ color: '#cccccc', transparent: true, opacity: .35 });
  for (let i = 0; i < BAL; i++) {
    const m = M({ map: face, color: cols[i % cols.length], roughness: .25, metalness: 0, emissive: cols[i % cols.length], emissiveIntensity: .12 }), b = new THREE.Mesh(ball, m);
    const a = r() * Math.PI * 2, d = 4.5 + r() * 6, o = { b, x: Math.sin(a) * d, z: -Math.cos(a) * d, y: 3.6 + r() * 2.4, ph: r() * 9, jump: 0, sp: .5 + r() * .5, look: 0 };
    if (o.z > -2 && Math.abs(o.x) < 3) o.z -= 4;   /* not over the console */
    const str = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, -.55, 0), new THREE.Vector3(0, -1.9, 0)]), lineM); b.add(str);
    b.raycast = () => {}; str.raycast = () => {}; root.add(b); balls.push(o);
  }

  /* ---- the way out: a real door behind you, its sign lit green ---- */
  const door = new THREE.Group(); door.position.set(0, 0, 6.5); door.rotation.y = Math.PI; root.add(door);
  const frameM = M({ color: '#22222a', roughness: .5, metalness: .4 }), leafM = M({ color: '#3a3a46', roughness: .45, metalness: .3, emissive: '#000000' });
  for (const [x, w, h, y] of [[-.62, .12, 2.3, 1.15], [.62, .12, 2.3, 1.15], [0, 1.36, .12, 2.3]]) { const f = new THREE.Mesh(new THREE.BoxGeometry(w, h, .16), frameM); f.position.set(x, y, 0); door.add(f); }
  const leaf = new THREE.Mesh(new THREE.BoxGeometry(1.12, 2.22, .06), leafM); leaf.position.set(0, 1.11, 0); door.add(leaf);
  const bar = new THREE.Mesh(new THREE.BoxGeometry(.8, .05, .06), M({ color: '#c8c8d0', metalness: .8, roughness: .25 })); bar.position.set(0, 1.05, .06); door.add(bar);
  const sign = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#062a12'; g.fillRect(0, 0, 256, 64); g.fillStyle = '#3aff7a'; g.font = 'bold 40px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SORTIE', 128, 34); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return new THREE.Mesh(new THREE.PlaneGeometry(.7, .175), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); })(); sign.position.set(0, 2.55, .02); door.add(sign);
  leaf.userData = { hover: 0, label: 'Sortir', onSelect: () => { if (leave) leave(); } };

  let pump = 0, t = 0, lastFlash = 0; const hue = new THREE.Color();
  const tick = function (dt, { flash = 0, bass = 0, hue: h = 0, playing = false, eye = null } = {}) {
    t += dt; pump += ((playing ? Math.min(1, bass * 2.2) : 0) - pump) * Math.min(1, dt * 18);
    hue.setHSL(((h % 1) + 1) % 1, 1, .55); rimM.color.copy(hue).multiplyScalar(.25 + 1.1 * pump + .6 * flash);
    for (let i = 0; i < cones.length; i++) cones[i].position.z = .4 + .045 * pump * (1 + .3 * Math.sin(i));
    const kick = flash > .9 && lastFlash <= .9; lastFlash = flash;
    for (const o of balls) {
      if (kick) o.jump = 1; o.jump = Math.max(0, o.jump - dt * 2.6);
      const bob = Math.sin(t * o.sp + o.ph) * .25 + o.jump * o.jump * .35;
      o.b.position.set(o.x + Math.sin(t * .13 + o.ph) * .8, o.y + bob, o.z + Math.cos(t * .11 + o.ph) * .8);
      o.b.scale.set(1 + .08 * o.jump, 1 - .06 * o.jump, 1 + .08 * o.jump);
      /* now and then a smiley turns to look at you, then drifts off again */
      o.look = Math.max(0, Math.sin(t * .07 + o.ph * 3)); const want = Math.atan2((eye ? eye.x : 0) - o.b.position.x, (eye ? eye.z : 0) - o.b.position.z) - Math.PI / 2, idle = t * .2 + o.ph;
      o.b.rotation.y = idle + (((want - idle + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI) * Math.min(1, o.look * 1.6);
      if (o.b.material.emissiveIntensity !== undefined) o.b.material.emissiveIntensity = .1 + .4 * o.jump;
    }
  };
  tick.door = leaf; return tick;
}
