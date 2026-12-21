/* ---------------------------------------------------------------------------
   THE WOOD-FIRED OVEN of Pizza Chez Angelo, as the Neapolitan ones are: a
   low dome dressed in copper and gold mosaic on a stone plinth, a granite
   ledge, a brick arch round the mouth, the fire alive inside it (drawn on
   the chip: flames that lick up the inner wall, embers that breathe), a
   copper hood and flue up to the ceiling, logs stacked under it in their
   niche, and the peel leaning by the door. Front towards +z.
     pizzaOven(T, x, z)
   --------------------------------------------------------------------------- */
const P = Math.PI;
export function pizzaOven(T, X, Z) {
  const { THREE } = T, R = T.R, ENV = R.ENV, g = new THREE.Group(); g.position.set(X, 0, Z); T.group.add(g);
  const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
  let sd = 7; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const add = (geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = m.receiveShadow = false; m.raycast = () => {}; g.add(m); return m; };
  /* the textures */
  const mosaic = cv(1024, 512, (c, w, h) => { c.fillStyle = '#2a1a10'; c.fillRect(0, 0, w, h); const s = 12; for (let y = 0; y < h; y += s) for (let x = 0; x < w; x += s) { const k = r(), hue = k < .55 ? [178 + r() * 40, 92 + r() * 40, 38 + r() * 20] : k < .85 ? [212 + r() * 30, 168 + r() * 30, 60 + r() * 30] : [140 + r() * 30, 54 + r() * 20, 30 + r() * 10]; c.fillStyle = `rgb(${hue.map(Math.round)})`; c.fillRect(x + 1, y + 1, s - 2.2, s - 2.2); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(x + 1, y + 1, s - 2.2, 2); } });
  const stone = cv(512, 256, (c, w, h) => { c.fillStyle = '#5a4a3e'; c.fillRect(0, 0, w, h); let y = 0; while (y < h) { const bh = 26 + r() * 22; let x = -r() * 40; while (x < w) { const bw = 40 + r() * 60, v = 110 + r() * 60; c.fillStyle = `rgb(${v},${v * .86 | 0},${v * .72 | 0})`; c.beginPath(); c.roundRect(x + 2, y + 2, bw - 4, bh - 4, 6); c.fill(); c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(x + 2, y + bh - 8, bw - 4, 5); x += bw; } y += bh; } });
  const brick = cv(256, 128, (c, w, h) => { c.fillStyle = '#d8c8b0'; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 32) for (let x = (y / 32) % 2 ? -32 : 0; x < w; x += 64) { const v = 150 + r() * 50; c.fillStyle = `rgb(${v},${v * .45 | 0},${v * .3 | 0})`; c.fillRect(x + 3, y + 3, 58, 26); c.fillStyle = 'rgba(0,0,0,.15)'; c.fillRect(x + 3, y + 23, 58, 6); } });
  const granite = cv(256, 256, (c, w, h) => { c.fillStyle = '#2c2a28'; c.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { const v = r() < .5 ? 20 + r() * 30 : 120 + r() * 120; c.fillStyle = `rgba(${v},${v},${v * .96},.7)`; c.fillRect(r() * w, r() * h, 1 + r() * 2.4, 1 + r() * 2.4); } });
  /* real firewood: furrowed oak bark (ridges, cracks, grey weathering, a little moss), and sawn ends with growth rings, heartwood, radial checks and saw marks */
  const bark = cv(256, 512, (c, w, h) => { c.fillStyle = '#4a3828'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 46; i++) { const x = r() * w, ww = 4 + r() * 10, v = 70 + r() * 50; c.fillStyle = `rgb(${v},${v * .8 | 0},${v * .62 | 0})`; c.beginPath(); c.moveTo(x, 0); for (let y = 0; y <= h; y += 16) c.lineTo(x + Math.sin(y * .02 + i) * 5 + (r() - .5) * 3, y); for (let y = h; y >= 0; y -= 16) c.lineTo(x + ww + Math.sin(y * .02 + i) * 5 + (r() - .5) * 3, y); c.fill(); }
    for (let i = 0; i < 70; i++) { c.strokeStyle = `rgba(${18 + r() * 14},${12 + r() * 10},${8 + r() * 6},.9)`; c.lineWidth = 1.5 + r() * 3; const x = r() * w, y0 = r() * h, L = 40 + r() * 160; c.beginPath(); c.moveTo(x, y0); c.bezierCurveTo(x + (r() - .5) * 14, y0 + L / 3, x + (r() - .5) * 14, y0 + L * .66, x + (r() - .5) * 8, y0 + L); c.stroke(); }
    for (let i = 0; i < 260; i++) { c.fillStyle = r() < .7 ? `rgba(150,140,124,${.08 + r() * .14})` : `rgba(86,110,52,${.12 + r() * .2})`; c.beginPath(); c.ellipse(r() * w, r() * h, 2 + r() * 9, 1 + r() * 4, r() * 3, 0, 7); c.fill(); }
    for (let i = 0; i < 9; i++) { const x = r() * w, y = r() * h; c.fillStyle = 'rgba(20,12,6,.9)'; c.beginPath(); c.ellipse(x, y, 6 + r() * 6, 9 + r() * 8, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(120,90,60,.7)'; c.lineWidth = 2; c.stroke(); } });
  const grain = cv(256, 256, (c, w, h) => { const cx = w / 2 + (r() - .5) * 30, cy = h / 2 + (r() - .5) * 30; c.fillStyle = '#c99a62'; c.fillRect(0, 0, w, h);
    for (let k = 34; k > 0; k--) { const R0 = k * 3.6; c.beginPath(); for (let a = 0; a <= 6.3; a += .12) { const q = R0 * (1 + Math.sin(a * 3 + k) * .03 + Math.sin(a * 7) * .015); c.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); } const v = k % 2 ? 196 : 176, d = k < 12 ? .82 : 1; c.fillStyle = `rgb(${v * d | 0},${v * .74 * d | 0},${v * .48 * d | 0})`; c.fill(); c.strokeStyle = 'rgba(110,70,36,.45)'; c.lineWidth = 1; c.stroke(); }
    c.strokeStyle = 'rgba(40,22,10,.85)'; for (let i = 0; i < 5; i++) { const a = r() * 6.3, L = 30 + r() * 80; c.lineWidth = 1 + r() * 2; c.beginPath(); c.moveTo(cx + Math.cos(a) * 6, cy + Math.sin(a) * 6); c.lineTo(cx + Math.cos(a + (r() - .5) * .1) * L, cy + Math.sin(a) * L); c.stroke(); }
    c.strokeStyle = 'rgba(255,240,210,.08)'; c.lineWidth = 2; for (let y = 0; y < h; y += 6 + r() * 6) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y + 30); c.stroke(); }
    c.lineWidth = 14; c.strokeStyle = '#3a2a1c'; c.beginPath(); c.arc(cx, cy, 124, 0, 7); c.stroke(); c.lineWidth = 4; c.strokeStyle = '#6a4a2c'; c.beginPath(); c.arc(cx, cy, 116, 0, 7); c.stroke(); });
  const M = (o) => new THREE.MeshStandardMaterial({ envMap: ENV, envMapIntensity: .5, roughness: .8, ...o });
  /* the plinth: stone, rounded at the front corners, with the wood niche */
  { const s = new THREE.Shape(), W = 1.3, D = .8, rr = .25; s.moveTo(-W, -D); s.lineTo(W, -D); s.lineTo(W, D - rr); s.quadraticCurveTo(W, D, W - rr, D); s.lineTo(-W + rr, D); s.quadraticCurveTo(-W, D, -W, D - rr); s.closePath();
    const st = stone.clone(); st.repeat.set(2, 1); st.needsUpdate = true; add(new THREE.ExtrudeGeometry(s, { depth: .92, bevelEnabled: true, bevelSize: .02, bevelThickness: .02, bevelSegments: 2, curveSegments: 16 }).rotateX(-P / 2), M({ map: st, roughness: .9 }), 0, 0, 0);
    add(new THREE.ExtrudeGeometry(s, { depth: .07, bevelEnabled: true, bevelSize: .035, bevelThickness: .02, bevelSegments: 3, curveSegments: 16 }).rotateX(-P / 2).scale(1.04, 1, 1.05), M({ map: granite, roughness: .25, metalness: .1, envMapIntensity: 1 }), 0, .93, 0);
    add(new THREE.BoxGeometry(1.5, .5, .5), M({ color: '#120c08', roughness: 1 }), 0, .32, .58);
    /* the logs: not one tube copied, but each its own girth and length, a little bent and knobbly, the sawn end turned a different way */
    const lm = M({ map: bark, roughness: .97, bumpMap: bark, bumpScale: 2.2 }), ends = []; for (let k = 0; k < 3; k++) { const t = grain.clone(); t.center.set(.5, .5); t.rotation = k * 2.1; t.needsUpdate = true; ends.push(M({ map: t, roughness: .85, bumpMap: t, bumpScale: .6 })); }
    const logGeo = () => { const R0 = .058 + r() * .018, geo = new THREE.CylinderGeometry(R0 * (.94 + r() * .06), R0, .44 + r() * .06, 16, 6), p = geo.attributes.position, ph = r() * 6, bend = (r() - .5) * .012; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), side = Math.abs(Math.hypot(x, z) - R0) < R0 * .3 && Math.abs(y) < .2; const k = side ? 1 + Math.sin(a * 5 + ph) * .05 + Math.sin(a * 11 + y * 30) * .025 : 1; p.setXYZ(i, x * k + bend * Math.cos(y * 6), y, z * k); } geo.computeVertexNormals(); return geo; };
    for (let i = 0; i < 17; i++) { const row = i < 7 ? 0 : i < 13 ? 1 : 2, k = row === 0 ? i : row === 1 ? i - 7 : i - 13; const x = -.62 + (k + row * .5) * .19 + (r() - .5) * .02, y = .14 + row * .125; const e = ends[i % 3]; add(logGeo(), [lm, e, e], x, y, .67 + (r() - .5) * .03, P / 2 + (r() - .5) * .06, r() * 6.3, (r() - .5) * .08); } }
  /* the dome: a low curve, the mosaic laid round it */
  const DY = .99, DZ = -.12; { const pr = [[1.18, 0], [1.17, .12], [1.12, .32], [1.0, .52], [.82, .7], [.56, .84], [.28, .91], [0, .93]].map(([a, b]) => new THREE.Vector2(a, b)); const mos = mosaic.clone(); mos.repeat.set(3, 1); mos.needsUpdate = true;
    add(new THREE.LatheGeometry(pr, 96), M({ map: mos, roughness: .32, metalness: .35, envMapIntensity: 1.2 }), 0, DY, DZ).scale.set(1, 1, .82);
    add(new THREE.TorusGeometry(1.18, .035, 10, 96).rotateX(P / 2), M({ color: '#8a6a3a', metalness: .8, roughness: .3, envMapIntensity: 1.2 }), 0, DY + .015, DZ).scale.set(1, 1, .82); }
  /* the mouth: a brick arch, and the fire inside */
  const AW = .44, AH = .5, AZ = .9, AY = DY + .02; { const arch = (w, h, y0, k = 24) => { const s = new THREE.Shape(); s.moveTo(-w, y0); s.lineTo(-w, h - w * .55); s.absellipse(0, h - w * .55, w, w * .55, P, 0, true); s.lineTo(w, y0); s.closePath(); return s; };
    /* the face round the mouth, and its voussoirs */
    const face = arch(AW + .24, AH + .2, 0); face.holes.push(new THREE.Path(arch(AW, AH, 0).getPoints(40))); const bk = brick.clone(); bk.repeat.set(2, 2); bk.needsUpdate = true; add(new THREE.ExtrudeGeometry(face, { depth: .16, bevelEnabled: true, bevelSize: .015, bevelThickness: .015, bevelSegments: 2, curveSegments: 24 }), M({ map: bk, roughness: .85 }), 0, AY, AZ - .08);
    const vm = M({ color: '#9a4a2e', roughness: .8 }); for (let i = 0; i <= 12; i++) { const a = P - i / 12 * P, cx = Math.cos(a) * (AW + .1), cy = AH - AW * .55 + Math.sin(a) * (AW * .55 + .1); add(new THREE.BoxGeometry(.075, .2, .2), vm, cx, AY + cy, AZ + .04, 0, 0, a - P / 2).scale.set(1, 1, 1); }
    /* inside: dark, lit by the fire */
    const U = { uT: { value: 0 } }; T.ticks.push(t => { U.uT.value = t % 600; });
    const inner = new THREE.ShaderMaterial({ uniforms: U, vertexShader: 'varying vec2 vU; void main() { vU = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `uniform float uT; varying vec2 vU;
      float h(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); } float n(vec2 p) { vec2 i = floor(p), f = p - i; f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.), f.x), f.y); } float fb(vec2 p) { float s = 0., a = .5; for (int i = 0; i < 4; i++) { s += a * n(p); p *= 2.1; a *= .5; } return s; }
      void main() { vec2 p = vU; float x = p.x + .12, y = p.y; vec3 c = vec3(.05, .025, .015) * (1. + 2. * (1. - smoothstep(0., .5, y)));
        /* the flames at the back left, licking up and curling over */
        float fl = fb(vec2(x * 7., y * 4. - uT * 2.6)) * 1.25 - smoothstep(.0, .55, y) * .9 - smoothstep(.1, .35, abs(x + .05)) * 1.2; float F = smoothstep(.12, .5, fl);
        c += mix(vec3(1.2, .25, .02), vec3(1.6, 1.05, .35), smoothstep(.3, .75, fl)) * F * 1.6;
        /* embers on the floor */ float em = fb(vec2(p.x * 22., p.y * 30. + uT * .3)) * (1. - smoothstep(.0, .08, y)); c += vec3(1., .3, .03) * pow(em, 2.) * 2.2 * (.7 + .3 * sin(uT * 3. + p.x * 20.));
        c += vec3(.5, .18, .04) * (1. - smoothstep(.0, .5, length(vec2(x, y - .1)))) * (.7 + .15 * sin(uT * 9.) + .1 * sin(uT * 23.));
        gl_FragColor = vec4(c, 1.); }` });
    add(new THREE.ShapeGeometry(arch(AW, AH, 0), 24), inner, 0, AY, AZ - .02);
    /* the floor of the mouth: the oven's stone sill */
    add(new THREE.BoxGeometry(AW * 2 + .1, .04, .22), M({ color: '#d8c8a8', roughness: .7 }), 0, AY + .01, AZ + .02);
    /* glow on the ledge in front */
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(1.4, .7).rotateX(-P / 2), new THREE.MeshBasicMaterial({ color: '#ff7a2a', transparent: true, opacity: .22, blending: THREE.AdditiveBlending, depthWrite: false, map: cv(64, 64, (c, w) => { const q = c.createRadialGradient(w / 2, 0, 2, w / 2, 0, w); q.addColorStop(0, '#fff'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(0, 0, w, w); }) })); gl.position.set(0, AY + .035, AZ + .36); gl.raycast = () => {}; g.add(gl); T.ticks.push(t => { gl.material.opacity = .2 + Math.sin(t * 9) * .03 + Math.sin(t * 23) * .02; }); }
  /* the copper hood and the flue */
  { const cu = M({ color: '#c8783a', metalness: .9, roughness: .28, envMapIntensity: 1.3 }); add(new THREE.CylinderGeometry(.16, .42, .34, 40, 1, true), Object.assign(cu.clone(), { side: THREE.DoubleSide }), 0, AY + AH + .5, AZ - .02).scale.set(1, 1, .7); add(new THREE.CylinderGeometry(.14, .14, 3.3 - (AY + AH + .67), 32), cu, 0, (3.3 + AY + AH + .67) / 2, AZ - .05); add(new THREE.TorusGeometry(.145, .015, 8, 32).rotateX(P / 2), cu, 0, AY + AH + 1.0, AZ - .05); }
  /* the peel */
  { const w = M({ color: '#b8864a', roughness: .6 }), al = M({ color: '#d8dade', metalness: .9, roughness: .3, envMapIntensity: 1.2 }); const p = new THREE.Group(); p.position.set(1.42, 0, .5); p.rotation.set(-.08, -.4, -.12); g.add(p); const h = new THREE.Mesh(new THREE.CylinderGeometry(.016, .018, 1.5, 10), w); h.position.y = .95; p.add(h); const b = new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, .006, 36), al); b.rotation.x = P / 2; b.scale.set(1, 1, 1); b.position.y = .2; p.add(b); }
  return g;
}
