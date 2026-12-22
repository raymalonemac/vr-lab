/* ---------------------------------------------------------------------------
   GLOW GOLF, AS IT REALLY LOOKS (Dec 2026)

   A real black-light mini-golf: greens of dark tufted carpet flecked with
   glowing confetti, rounded corners, soft foam bumpers painted in fluorescent
   colour all round, a real cup (white plastic lip, dark hole) with a numbered
   flag that stirs, and obstacles sculpted as they are in those places: a
   volcano with lava glowing in its cracks and crater, a loop-the-loop on two
   rails, and fat spotted toadstools. The walls carry a mural in UV paint.

   The game's physics (glow-golf.js) does not change: the shapes sit exactly
   where its walls and round obstacles are. Textures are small and shared, so
   phones and old iPads keep their memory.
   --------------------------------------------------------------------------- */
import { PHONE, OLD } from './lean.js';
const P = Math.PI, LITE = PHONE || OLD;

export function golfLook(T) {
  const THREE = T.THREE, G = T.group, S = LITE ? 128 : 256;
  const can = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; };
  /* the carpet: short tufts, and the glowing confetti a black light picks out */
  const carpet = can(S, S, (g, w, h) => { g.fillStyle = '#0b3a2c'; g.fillRect(0, 0, w, h); for (let i = 0; i < w * h / 3; i++) { const v = Math.random(); g.fillStyle = `rgba(${20 + v * 40 | 0},${70 + v * 70 | 0},${50 + v * 40 | 0},.55)`; g.fillRect(Math.random() * w, Math.random() * h, 1, 1 + Math.random()); } });
  const fleck = can(S, S, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); const C = ['#ff4fd8', '#39e6ff', '#c8ff3a', '#ffe14a', '#ff7a3a']; for (let i = 0; i < (LITE ? 40 : 120); i++) { g.fillStyle = C[i % 5]; g.save(); g.translate(Math.random() * w, Math.random() * h); g.rotate(Math.random() * 3); g.fillRect(-1.5, -.6, 3, 1.2); g.restore(); } });
  const carpetM = new THREE.MeshStandardMaterial({ map: carpet, emissiveMap: fleck, emissive: '#ffffff', emissiveIntensity: .9, roughness: 1 });
  const rr = (w, d, r) => { const s = new THREE.Shape(), x = w / 2, z = d / 2; s.moveTo(-x + r, -z); s.lineTo(x - r, -z); s.quadraticCurveTo(x, -z, x, -z + r); s.lineTo(x, z - r); s.quadraticCurveTo(x, z, x - r, z); s.lineTo(-x + r, z); s.quadraticCurveTo(-x, z, -x, z - r); s.lineTo(-x, -z + r); s.quadraticCurveTo(-x, -z, -x + r, -z); return s; };
  const paint = c => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: .55, roughness: .55 });
  const noHit = m => { m.raycast = () => {}; return m; };
  const flags = [];
  let num = 0;

  /* one green: carpet, foam bumpers, the cup and its flag */
  const green = (x, z, w, d, c, cx, cz) => { num++;
    const sh = rr(w, d, .32), g = new THREE.ShapeGeometry(sh, LITE ? 4 : 8).rotateX(-P / 2), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 1.6, uv.getY(i) * 1.6);
    const m = noHit(new THREE.Mesh(g, carpetM)); m.position.set(x, .055, z); G.add(m);
    /* the base under the carpet: black, a little proud of the floor */
    const base = noHit(new THREE.Mesh(new THREE.ExtrudeGeometry(rr(w + .1, d + .1, .36), { depth: .05, bevelEnabled: false, curveSegments: LITE ? 4 : 8 }).rotateX(P / 2), new THREE.MeshStandardMaterial({ color: '#0a0712', roughness: .7 }))); base.position.set(x, .055, z); G.add(base);
    /* the bumper: a soft round rail following the edge */
    const pts = sh.getSpacedPoints(LITE ? 48 : 96).map(p => new THREE.Vector3(x + p.x, .1, z - p.y)); pts.pop();
    const rail = noHit(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), LITE ? 64 : 140, .055, LITE ? 6 : 10, true), paint(c))); G.add(rail);
    /* the cup: dark hole, white plastic lip; the flag on its pole, with the hole's number */
    const hx = x + cx, hz = z + cz;
    const hole = noHit(new THREE.Mesh(new THREE.CircleGeometry(.055, 20).rotateX(-P / 2), new THREE.MeshBasicMaterial({ color: '#000' }))); hole.position.set(hx, .058, hz); G.add(hole);
    const lip = noHit(new THREE.Mesh(new THREE.TorusGeometry(.058, .008, 6, 24).rotateX(P / 2), new THREE.MeshStandardMaterial({ color: '#f4f4f8', emissive: '#c8d0ff', emissiveIntensity: .35, roughness: .3 }))); lip.position.set(hx, .059, hz); G.add(lip);
    const pole = noHit(new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, 1.1, 8), new THREE.MeshStandardMaterial({ color: '#f4f4f8', emissive: '#e8ecff', emissiveIntensity: .4 }))); pole.position.set(hx, .6, hz); G.add(pole);
    const ft = can(128, 80, (q, w2, h2) => { q.fillStyle = c; q.fillRect(0, 0, w2, h2); q.fillStyle = '#0a0418'; q.font = 'bold 62px Arial, sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(String(num), w2 / 2, h2 / 2 + 3); });
    const fg = new THREE.PlaneGeometry(.26, .16, 6, 1).translate(.13, 0, 0), flag = noHit(new THREE.Mesh(fg, new THREE.MeshStandardMaterial({ map: ft, emissiveMap: ft, emissive: '#ffffff', emissiveIntensity: .7, side: THREE.DoubleSide, roughness: .8 })));
    flag.position.set(hx + .008, 1.06, hz); G.add(flag); flags.push({ g: fg, o: fg.attributes.position.array.slice(), ph: num });
    /* the black light over it */
    T.R.bulb(x, 3.2, z, '#b8a0ff', .9, true, 1.1); };

  /* a volcano: rough rock, lava in its cracks and crater, glowing and breathing */
  const volcano = (x, z, r) => { const pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16, y = t * 1.45; pts.push(new THREE.Vector2(r * (1 - t * .72) + .04 * Math.sin(t * 17), y)); } pts.push(new THREE.Vector2(r * .2, 1.38), new THREE.Vector2(r * .12, 1.2));
    const g = new THREE.LatheGeometry(pts, LITE ? 22 : 40), q = g.attributes.position; for (let i = 0; i < q.count; i++) { const vx = q.getX(i), vy = q.getY(i), vz = q.getZ(i), a = Math.atan2(vz, vx), k = 1 + .08 * Math.sin(a * 5 + vy * 3) + .05 * Math.sin(a * 11 - vy * 7); if (vy > .02) { q.setX(i, vx * k); q.setZ(i, vz * k); } } g.computeVertexNormals();
    const lava = can(S, S, (c, w, h) => { c.fillStyle = '#000'; c.fillRect(0, 0, w, h); for (let k = 0; k < 7; k++) { let px = k / 7 * w + Math.random() * 20, py = 0; c.strokeStyle = '#ff6a10'; c.lineCap = 'round'; while (py < h) { const nx = px + (Math.random() - .5) * 14, ny = py + 6 + Math.random() * 8; c.lineWidth = 1.5 + (1 - py / h) * 5; c.beginPath(); c.moveTo(px, py); c.lineTo(nx, ny); c.stroke(); px = nx; py = ny; } } const gr = c.createLinearGradient(0, h, 0, h * .82); gr.addColorStop(0, '#ffb02a'); gr.addColorStop(1, 'rgba(255,90,20,0)'); c.fillStyle = gr; c.fillRect(0, h * .8, w, h * .2); });
    const rock = can(S, S, (c, w, h) => { c.fillStyle = '#2a1c1a'; c.fillRect(0, 0, w, h); for (let i = 0; i < w * h / 6; i++) { const v = Math.random(); c.fillStyle = `rgba(${50 + v * 60 | 0},${36 + v * 40 | 0},${34 + v * 34 | 0},.6)`; c.fillRect(Math.random() * w, Math.random() * h, 2, 2); } });
    const m = new THREE.MeshStandardMaterial({ map: rock, emissiveMap: lava, emissive: '#ffffff', emissiveIntensity: 1, roughness: .95 }), v = noHit(new THREE.Mesh(g, m)); v.position.set(x, 0, z); G.add(v);
    const pool_ = noHit(new THREE.Mesh(new THREE.CircleGeometry(r * .22, 16).rotateX(-P / 2), new THREE.MeshBasicMaterial({ color: '#ffa020', toneMapped: false }))); pool_.position.set(x, 1.3, z); G.add(pool_);
    T.ticks.push(t => { const b = .75 + .25 * Math.sin(t * 1.7) + .1 * Math.sin(t * 5.3); m.emissiveIntensity = b; pool_.material.color.setRGB(1, .45 + .2 * b, .08); }); };

  /* the loop-the-loop: two round rails and their ties, standing over the green */
  const loop = (x, z, c) => { const R = .8, N = LITE ? 60 : 110, rail = e => new THREE.CatmullRomCurve3(Array.from({ length: N }, (_, i) => { const a = i / N * P * 2 - P / 2; return new THREE.Vector3(Math.cos(a) * R * (e > 0 ? 1 : 1), .86 + Math.sin(a) * R, (i / N - .5) * .34 + e * .13); }));
    const L = []; for (const e of [-1, 1]) L.push(new THREE.TubeGeometry(rail(e), N, .025, 6, false)); const rm = noHit(new THREE.Mesh(L[0], paint(c))), rm2 = noHit(new THREE.Mesh(L[1], paint(c))); for (const q of [rm, rm2]) { q.position.set(x, 0, z); G.add(q); }
    const ties = new THREE.InstancedMesh(new THREE.BoxGeometry(.03, .022, .3), new THREE.MeshStandardMaterial({ color: '#e8ecff', emissive: '#e8ecff', emissiveIntensity: .35, roughness: .5 }), 24), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(); for (let i = 0; i < 24; i++) { const u = i / 24, a = u * P * 2 - P / 2; M4.compose(new THREE.Vector3(x + Math.cos(a) * R, .86 + Math.sin(a) * R, z + (u - .5) * .34), Q.setFromEuler(E.set(0, 0, a + P / 2)), new THREE.Vector3(1, 1, 1)); ties.setMatrixAt(i, M4); } noHit(ties); G.add(ties);
    for (const s of [-1, 1]) { const leg = noHit(new THREE.Mesh(new THREE.CylinderGeometry(.03, .04, .9, 8), new THREE.MeshStandardMaterial({ color: '#c8cdd8', metalness: .7, roughness: .35 }))); leg.position.set(x + s * .95, .45, z); G.add(leg); } };

  /* a toadstool: a stalk the ball can hit, a domed spotted cap over it that glows */
  const spots = can(S, S / 2, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#000'; for (let i = 0; i < 26; i++) { const r = 3 + Math.random() * (w / 22); c.beginPath(); c.arc(Math.random() * w, Math.random() * h * .8, r, 0, 7); c.fill(); } });
  const capG = new THREE.SphereGeometry(1, LITE ? 16 : 28, LITE ? 8 : 12, 0, P * 2, 0, P / 2), stalkG = new THREE.LatheGeometry([[0, 0], [.17, 0], [.15, .1], [.12, .3], [.13, .4], [0, .42]].map(p => new THREE.Vector2(p[0], p[1])), LITE ? 12 : 20);
  const shroom = (x, z, c, i) => { const st = noHit(new THREE.Mesh(stalkG, new THREE.MeshStandardMaterial({ color: '#f4ecd8', emissive: '#d8d0ff', emissiveIntensity: .3, roughness: .7 }))); st.position.set(x, .05, z); G.add(st);
    const cap = noHit(new THREE.Mesh(capG, new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: .7, emissiveMap: spots, map: spots, roughness: .5 }))); cap.scale.set(.32, .2, .32); cap.position.set(x, .44, z); cap.rotation.y = i; G.add(cap);
    const under = noHit(new THREE.Mesh(new THREE.CircleGeometry(.31, 20).rotateX(P / 2), new THREE.MeshStandardMaterial({ color: '#d8c8b0', roughness: .9 }))); under.position.set(x, .44, z); G.add(under); };

  /* the walls in UV paint: a dark sea-and-jungle mural, fluorescent strokes on black */
  const mural = (x, y, z, w, h, ry, seed) => { const W = LITE ? 512 : 1024, H = W / 4, t = can(W, H, (c, w2, h2) => { c.fillStyle = '#05030c'; c.fillRect(0, 0, w2, h2); let s = seed; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
      const C = ['#ff4fd8', '#39e6ff', '#c8ff3a', '#ffe14a', '#ff7a3a', '#b98cff']; c.lineCap = 'round';
      for (let i = 0; i < 12; i++) { const bx = r() * w2, by = h2, hh = h2 * (.3 + r() * .6); c.strokeStyle = C[i % 6]; c.lineWidth = 2 + r() * 3; c.beginPath(); c.moveTo(bx, by); c.bezierCurveTo(bx + (r() - .5) * 60, by - hh * .4, bx + (r() - .5) * 80, by - hh * .8, bx + (r() - .5) * 40, by - hh); c.stroke(); for (let k = 1; k < 5; k++) { const ly = by - hh * k / 5, d = (k % 2 ? 1 : -1); c.beginPath(); c.moveTo(bx + (r() - .5) * 20, ly); c.quadraticCurveTo(bx + d * 30, ly - 18, bx + d * 46, ly - 4); c.stroke(); } }
      for (let i = 0; i < 9; i++) { const fx = r() * w2, fy = h2 * (.15 + r() * .5), s2 = 10 + r() * 16; c.strokeStyle = C[(i + 2) % 6]; c.lineWidth = 2.5; c.beginPath(); c.ellipse(fx, fy, s2, s2 * .5, 0, 0, 7); c.moveTo(fx - s2, fy); c.lineTo(fx - s2 * 1.6, fy - s2 * .5); c.lineTo(fx - s2 * 1.6, fy + s2 * .5); c.closePath(); c.stroke(); c.fillStyle = C[(i + 2) % 6]; c.beginPath(); c.arc(fx + s2 * .5, fy - s2 * .1, 2, 0, 7); c.fill(); }
      for (let i = 0; i < 60; i++) { c.fillStyle = C[i % 6]; c.beginPath(); c.arc(r() * w2, r() * h2 * .7, .8 + r() * 1.6, 0, 7); c.fill(); } });
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; const m = noHit(new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, color: '#8a8a8a', toneMapped: false }))); m.position.set(x, y, z); m.rotation.y = ry; G.add(m); };

  /* the flags stir */
  T.ticks.push(t => { for (const f of flags) { const a = f.g.attributes.position; for (let i = 0; i < a.count; i++) { const ox = f.o[i * 3]; a.setZ(i, Math.sin(ox * 22 - t * 3 + f.ph) * ox * .12); } a.needsUpdate = true; } });
  return { green, volcano, loop, shroom, mural };
}
