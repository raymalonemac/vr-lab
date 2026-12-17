/* ---------------------------------------------------------------------------
   DOWNTOWN — the dinosaurs of the clearing.

   Round the roller coaster and nowhere else: brachiosaurs browsing the tall
   trees at the edge, a herd of triceratops, stegosaurs, duck-bills, an armoured
   ankylosaur, a pack of raptors that runs, two tyrannosaurs, and pteranodons
   wheeling overhead. They keep clear of the track and of the entrance.

   Each kind is one skin: a body swept along its spine (tail to snout) with the
   ribs thick or thin as the animal is, the belly pale, the back dark, stripes
   or blotches over it, scales in the grain; horns, plates, frills and teeth
   are part of the same skin. Legs are separate pieces hung from hip and knee,
   so they step. The tail sways and the neck moves in the vertex shader. All
   of a kind are drawn at once.
   --------------------------------------------------------------------------- */
const TAU = Math.PI * 2;
export function cityDino(K) {
  const { THREE, group, camera, low, ticks, C } = K, CO = K.coasterAt, RY = C.RY; if (!CO || !K.heightAt) return {};
  let seed = 9173; const r = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const col = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; }, mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
  const SIDES = low ? 8 : 14, RINGS = low ? 20 : 44;

  /* ---- a skin being built ---- */
  const Skin = () => { const P = [], Cc = [], U = [], I = [];
    const v = (x, y, z, c, u, w) => { P.push(x, y, z); Cc.push(c[0], c[1], c[2]); U.push(u, w); return P.length / 3 - 1; };
    /* a tube in the plane z = z0 (or leaning out with zs), through stations [x, y, rUp, rSide]; col(frac, upness, x) */
    const tube = (st, colf, o = {}) => { const n = o.rings || Math.max(4, Math.round(RINGS * (o.q || 1))), sides = o.sides || SIDES, z0 = o.z || 0, zs = o.zs || 0, m = st.length - 1, base = P.length / 3; let run = 0, px = 0, py = 0;
      const cr = (a, b, c2, d, t) => .5 * ((2 * b) + (-a + c2) * t + (2 * a - 5 * b + 4 * c2 - d) * t * t + (-a + 3 * b - 3 * c2 + d) * t * t * t);
      const at = f => { const s = Math.min(m - 1e-6, f * m), i = Math.floor(s), t = s - i, A = st[Math.max(0, i - 1)], B = st[i], Cq = st[i + 1], D = st[Math.min(m, i + 2)]; return [0, 1, 2, 3].map(k => cr(A[k], B[k], Cq[k], D[k], t)); };
      for (let i = 0; i <= n; i++) { const f = i / n, q = at(f), q2 = at(Math.min(1, f + .01)), q1 = at(Math.max(0, f - .01)); let tx = q2[0] - q1[0], ty = q2[1] - q1[1]; const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl; const nx = -ty, ny = tx; if (i) run += Math.hypot(q[0] - px, q[1] - py); px = q[0]; py = q[1];
        const rv = Math.max(.004, q[2]), rh = Math.max(.004, q[3]), zc = z0 + zs * f;
        for (let j = 0; j <= sides; j++) { const a = j / sides * TAU, ca = Math.cos(a), sa = Math.sin(a); v(q[0] + nx * ca * rv, q[1] + ny * ca * rv, zc + sa * rh, colf(f, ca * ny + (1 - Math.abs(ny)) * ca * .3, q[0], a, i, j), run / 1.1, j / sides * Math.max(2, Math.round((rv + rh) * 3))); } }
      for (let i = 0; i < n; i++) for (let j = 0; j < sides; j++) { const a = base + i * (sides + 1) + j, b = a + sides + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
      return o; };
    const cone = (b, t, rad, c, sides = 6, c2 = c) => { const ax = [t[0] - b[0], t[1] - b[1], t[2] - b[2]], L = Math.hypot(...ax) || 1, d = ax.map(q => q / L), up = Math.abs(d[1]) < .9 ? [0, 1, 0] : [1, 0, 0], e1 = [d[1] * up[2] - d[2] * up[1], d[2] * up[0] - d[0] * up[2], d[0] * up[1] - d[1] * up[0]], l1 = Math.hypot(...e1), a1 = e1.map(q => q / l1), a2 = [d[1] * a1[2] - d[2] * a1[1], d[2] * a1[0] - d[0] * a1[2], d[0] * a1[1] - d[1] * a1[0]], base = P.length / 3;
      for (let j = 0; j < sides; j++) { const a = j / sides * TAU, ca = Math.cos(a) * rad, sa = Math.sin(a) * rad; v(b[0] + a1[0] * ca + a2[0] * sa, b[1] + a1[1] * ca + a2[1] * sa, b[2] + a1[2] * ca + a2[2] * sa, c, j / sides, 0); } const tip = v(t[0], t[1], t[2], c2, .5, 1);
      for (let j = 0; j < sides; j++) I.push(base + j, tip, base + (j + 1) % sides); };
    const ball = (cx, cy, cz, rx, ry, rz, c, seg = low ? 6 : 9) => { const base = P.length / 3; for (let i = 0; i <= seg; i++) { const th = i / seg * Math.PI; for (let j = 0; j <= seg; j++) { const ph = j / seg * TAU; v(cx + Math.sin(th) * Math.cos(ph) * rx, cy + Math.cos(th) * ry, cz + Math.sin(th) * Math.sin(ph) * rz, c, j / seg, i / seg); } }
      for (let i = 0; i < seg; i++) for (let j = 0; j < seg; j++) { const a = base + i * (seg + 1) + j, b = a + seg + 1; I.push(a, a + 1, b, a + 1, b + 1, b); } };
    /* a flat sheet through points (both faces) */
    const sheet = (pts, c) => { const base = P.length / 3; for (const p of pts) v(p[0], p[1], p[2], c, p[0], p[2]); for (let i = 1; i < pts.length - 1; i++) I.push(base, base + i, base + i + 1, base, base + i + 1, base + i); };
    const done = () => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(Cc, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g; };
    return { tube, cone, ball, sheet, done }; };

  /* ---- scales: a grain for every skin ---- */
  const scaleT = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#d8d8d8'; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 1500; i++) { const x = r() * 256, y = r() * 256, s = 3 + r() * 6, l = 190 + r() * 65; g.fillStyle = `rgb(${l},${l},${l})`; g.strokeStyle = 'rgba(40,36,30,.5)'; g.lineWidth = 1; for (const [ox, oy] of [[0, 0], [256, 0], [0, 256], [-256, 0], [0, -256]]) { g.beginPath(); g.ellipse(x + ox, y + oy, s, s * .8, r() * 3, 0, 7); g.fill(); g.stroke(); } }
    for (let i = 0; i < 60; i++) { g.strokeStyle = 'rgba(30,26,20,.25)'; g.lineWidth = 1 + r() * 1.5; g.beginPath(); const y = r() * 256; g.moveTo(0, y); g.bezierCurveTo(80, y + (r() - .5) * 30, 170, y + (r() - .5) * 30, 256, y); g.stroke(); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; })();
  const uT = { value: 0 };
  const skinMat = sw => { const m = new THREE.MeshStandardMaterial({ vertexColors: true, map: scaleT, roughness: .78, metalness: 0, bumpMap: scaleT, bumpScale: 1.2 });
    m.onBeforeCompile = sh => { sh.uniforms.uT = uT; sh.uniforms.uSw = { value: new THREE.Vector4(sw.tail, sw.tailLen, sw.neck, sw.neckLen) }; sh.uniforms.uAmp = { value: new THREE.Vector2(sw.tailAmp, sw.neckAmp) };
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT; uniform vec4 uSw; uniform vec2 uAmp; attribute float aPh;').replace('#include <begin_vertex>', `#include <begin_vertex>
        float kt = clamp((uSw.x - position.x) / uSw.y, 0., 1.); transformed.z += sin(uT * 1.1 + aPh - kt * 2.6) * uAmp.x * kt * kt;
        float kn = clamp((position.x - uSw.z) / uSw.w, 0., 1.); transformed.z += sin(uT * .45 + aPh * 1.7) * uAmp.y * kn * kn; transformed.y += sin(uT * .31 + aPh * 2.3) * uAmp.y * .35 * kn * kn;`); };
    return m; };
  const legMat = new THREE.MeshStandardMaterial({ vertexColors: true, map: scaleT, roughness: .8, bumpMap: scaleT, bumpScale: 1.2 });

  /* ---- colouring: dark back, lighter flanks, pale belly; bands or blotches over the top ---- */
  const coat = (o) => { const B = col(o.back), S = col(o.side), L = col(o.belly), Kc = col(o.mark || o.back), f = o.freq || 0, blot = o.blot || 0;
    return (fr, up, x, a, i, j) => { let c = up > 0 ? mix(S, B, Math.min(1, up * 1.3)) : mix(S, L, Math.min(1, -up * 1.5));
      if (f) { const w = Math.max(0, Math.sin(x * f + Math.sin(a * 2) * .7)) ** 2 * Math.max(0, up * .8 + .35); c = mix(c, Kc, Math.min(.75, w)); }
      if (blot) { const w = hash(Math.floor(x * blot), Math.floor(a * 2.2)) > .58 ? Math.max(0, up * .7 + .5) * .6 : 0; c = mix(c, Kc, w); }
      const n = .9 + .2 * hash(i * 1.3, j * 2.1); return [c[0] * n, c[1] * n, c[2] * n]; }; };
  const flat = h => { const c = col(h); return () => c; };

  /* a leg: thigh from the hip to the knee; the lower piece from the knee to the ground, bent like theirs; a foot with claws */
  const leg = (o, tone) => { const dark = col(tone.back), side = col(tone.side), cf = (fr, up) => mix(side, dark, fr * .5 + Math.max(0, up) * .3), claw = col('#1c1a16');
    const A = Skin(); A.tube([[0, .25 * o.r, o.r * 1.15, o.r * .8], [o.kx * .5, o.ky * .5, o.r, o.r * .75], [o.kx, o.ky, o.r * .62, o.r * .55]], cf, { q: .3 });
    const B = Skin(), pts = o.bent ? [[0, 0, o.r * .62, o.r * .52], [o.ax, o.ay, o.r * .36, o.r * .34], [o.fx, o.fy, o.r * .3, o.r * .3]] : [[0, 0, o.r * .62, o.r * .58], [o.fx * .5, o.fy * .5, o.r * .52, o.r * .52], [o.fx, o.fy, o.r * .6, o.r * .6]]; B.tube(pts, (fr, up) => mix(side, dark, .5 + fr * .4), { q: .3 });
    if (o.bent) { B.ball(o.fx + o.r * .55, o.fy + o.r * .12, 0, o.r * .95, o.r * .2, o.r * .5, mix(side, dark, .9)); for (const z of [-.28, 0, .28]) B.cone([o.fx + o.r * 1.2, o.fy + o.r * .12, z * o.r * 1.4], [o.fx + o.r * 1.75, o.fy - .02, z * o.r * 1.9], o.r * .12, claw, 5); }
    else { B.ball(o.fx + o.r * .12, o.fy + o.r * .1, 0, o.r * .75, o.r * .22, o.r * .7, mix(side, dark, .9)); for (const z of [-.4, 0, .4]) B.ball(o.fx + o.r * .62, o.fy + o.r * .08, z * o.r, o.r * .16, o.r * .13, o.r * .15, col('#d8d0b8'), 4); }
    return { thigh: A.done(), shin: B.done(), knee: [o.kx, o.ky] }; };

  /* ---------------------------------------------------------------- the kinds ---------------------------------------------------------------- */
  const KINDS = {};
  const eye = (S, x, y, z, s = .09) => { for (const sd of [-1, 1]) { S.ball(x, y, sd * z, s, s, s * .6, col('#d8a020'), 5); S.ball(x + s * .25, y, sd * (z + s * .3), s * .5, s * .6, s * .4, col('#0a0806'), 4); S.ball(x - s * .1, y + s * .9, sd * z, s * 1.5, s * .5, s * .9, col('#2a241c'), 4); } };
  /* TYRANNOSAUR */
  { const tone = { back: '#3f3a2a', side: '#6a6046', belly: '#b9ab88', mark: '#221f16', freq: 1.5 }, cf = coat(tone), S = Skin();
    S.tube([[-7.2, 3.25, .05, .05], [-5.4, 3.5, .26, .2], [-3.2, 3.7, .56, .44], [-1.2, 3.82, .98, .8], [.3, 3.75, 1.18, .95], [1.6, 3.9, 1.02, .8], [2.5, 4.4, .72, .56], [3.1, 4.9, .64, .5], [3.7, 5.08, .72, .56], [4.5, 4.98, .6, .5], [5.15, 4.86, .42, .4], [5.4, 4.8, .16, .26]], cf);
    S.tube([[3.55, 4.5, .3, .46], [4.4, 4.28, .24, .4], [5.2, 4.2, .1, .26]], (f, up) => mix(col(tone.side), col(tone.belly), .5 - up * .4), { q: .35 });
    for (const sd of [-1, 1]) { for (let x = 4.25; x < 5.3; x += .15) { S.cone([x, 4.6, sd * .36 * (1 - (x - 4.2) * .25)], [x + .02, 4.36, sd * .37 * (1 - (x - 4.2) * .25)], .045, col('#f2ecd8'), 4); if (x < 5.1) S.cone([x + .07, 4.36, sd * .33 * (1 - (x - 4.2) * .25)], [x + .07, 4.54, sd * .33 * (1 - (x - 4.2) * .25)], .035, col('#f2ecd8'), 4); }
      S.tube([[2.1, 3.3, .16, .14], [2.55, 2.85, .1, .09], [2.95, 2.95, .06, .06]], flat(tone.side), { z: sd * .78, q: .2, sides: 6 }); S.cone([2.95, 2.95, sd * .78], [3.2, 2.8, sd * .8], .04, col('#1c1a16'), 4); S.ball(5.05, 5.0, sd * .2, .07, .04, .05, col('#15120e'), 4); }
    eye(S, 4.0, 5.24, .5, .1); for (let x = 3.3; x < 4.6; x += .32) S.ball(x, 5.52 + (x - 3.3) * -.03, 0, .2, .14, .26, col('#2c281c'), 5);
    KINDS.rex = { body: S.done(), sway: { tail: -1.2, tailLen: 6, neck: 2.4, neckLen: 3, tailAmp: .7, neckAmp: .22 }, biped: 1, hip: [[-.6, 3.6, .9]], legs: [leg({ r: .62, kx: 1.0, ky: -1.5, bent: 1, ax: -.75, ay: -1.25, fx: .05, fy: -2.02 }, tone)], gait: { A: .5, B: .55, stride: 4.2, bob: .12 }, len: 12.6, rad: 5, speed: 2.6 }; }
  /* TRICERATOPS */
  { const tone = { back: '#5a4a3a', side: '#7c6a52', belly: '#c4b496', mark: '#3a2e22', blot: 1.6 }, cf = coat(tone), S = Skin(), horn = col('#e8dfc8'), hb = col('#8a7a62');
    S.tube([[-4.2, 1.15, .05, .05], [-3, 1.5, .3, .25], [-2, 1.9, .72, .62], [-1, 2.2, 1.08, 1.02], [.3, 2.25, 1.22, 1.16], [1.4, 2.1, 1.02, .96], [2.1, 1.95, .72, .62], [2.7, 1.9, .62, .52], [3.4, 1.6, .44, .38], [3.95, 1.3, .2, .2]], cf);
    S.tube([[2.55, 1.9, .16, 1.0], [2.25, 2.75, .12, 1.3], [2.0, 3.25, .08, 1.05], [1.95, 3.4, .03, .5]], (f, up, x, a, i, j) => { const c = mix(col('#7a5a44'), col('#a8442c'), f); return j % 3 ? c : mix(c, col('#3a2a20'), .5); }, { q: .35 });
    for (let k = -4; k <= 4; k++) S.cone([2.0, 3.25 + .1 * (1 - Math.abs(k) / 4), k * .24], [1.9, 3.55 - Math.abs(k) * .04, k * .27], .09, hb, 4, horn);
    for (const sd of [-1, 1]) { S.cone([2.95, 2.15, sd * .34], [3.5, 2.7, sd * .44], .15, hb, 7, horn); S.cone([3.5, 2.7, sd * .44], [4.0, 3.05, sd * .48], .1, horn, 6); S.ball(3.0, 1.55, sd * .5, .2, .1, .08, hb, 4); }
    S.cone([3.55, 1.78, 0], [3.78, 2.25, 0], .11, hb, 6, horn); S.cone([3.9, 1.32, 0], [4.12, 1.08, 0], .14, col('#4a3e30'), 5); eye(S, 2.98, 1.98, .5, .075);
    KINDS.trike = { body: S.done(), sway: { tail: -2, tailLen: 2.4, neck: 2.2, neckLen: 2, tailAmp: .28, neckAmp: .1 }, hip: [[1.3, 1.55, .78], [-1.3, 1.75, .88]], legs: [leg({ r: .36, kx: .06, ky: -.8, fx: 0, fy: -.72 }, tone), leg({ r: .46, kx: .22, ky: -.92, fx: -.2, fy: -.8 }, tone)], gait: { A: .3, B: .4, stride: 2.4, bob: .04 }, len: 8.4, rad: 3.6, speed: 1.2 }; }
  /* STEGOSAURUS */
  { const tone = { back: '#44563a', side: '#687a4c', belly: '#b8b88c', mark: '#2a3622', freq: 2.2 }, cf = coat(tone), S = Skin();
    const st = [[-4.1, 1.3, .05, .05], [-2.9, 1.7, .28, .22], [-1.7, 2.3, .76, .6], [-.5, 2.6, 1.16, .96], [.7, 2.3, 1.1, .95], [1.8, 1.7, .7, .6], [2.6, 1.2, .38, .3], [3.3, .95, .26, .2], [3.75, .85, .14, .14]]; S.tube(st, cf);
    const topAt = x => { for (let i = 0; i < st.length - 1; i++) if (x >= st[i][0] && x <= st[i + 1][0]) { const t = (x - st[i][0]) / (st[i + 1][0] - st[i][0]); return st[i][1] + st[i][2] + (st[i + 1][1] + st[i + 1][2] - st[i][1] - st[i][2]) * t; } return 1; };
    let k = 0; for (let x = -2.9; x < 2.5; x += .55, k++) { const sz = .35 + .75 * Math.max(0, 1 - Math.abs(x + .6) / 3.2), sd = k % 2 ? 1 : -1, y = topAt(x) - .12; S.tube([[x, y, sz * .34, .05], [x, y + sz * .5, sz * .5, .07], [x, y + sz * .95, sz * .3, .04], [x, y + sz * 1.25, .02, .02]], (f) => mix(col('#6a5a3a'), col('#c8642a'), f), { z: sd * .17, zs: sd * .12, q: .22, sides: 6 }); }
    for (const sd of [-1, 1]) for (const x of [-3.45, -3.85]) S.cone([x, 1.45, sd * .1], [x - .25, 1.95, sd * .95], .08, col('#8a7a62'), 5, col('#f2ecd8')); eye(S, 3.45, 1.02, .17, .045);
    KINDS.stego = { body: S.done(), sway: { tail: -1.8, tailLen: 2.4, neck: 2, neckLen: 1.8, tailAmp: .5, neckAmp: .12 }, hip: [[1.5, 1.2, .62], [-.9, 2.05, .8]], legs: [leg({ r: .28, kx: .05, ky: -.62, fx: 0, fy: -.56 }, tone), leg({ r: .44, kx: .2, ky: -1.1, fx: -.18, fy: -.92 }, tone)], gait: { A: .28, B: .36, stride: 2.2, bob: .04 }, len: 8, rad: 3.4, speed: .9 }; }
  /* BRACHIOSAURUS */
  { const tone = { back: '#5e6258', side: '#858a78', belly: '#cbc7b0', mark: '#454840', blot: .7 }, cf = coat(tone), S = Skin();
    S.tube([[-10.5, 2.4, .06, .06], [-7.5, 3.5, .45, .4], [-4.8, 4.6, 1.1, .95], [-2.2, 5.4, 1.9, 1.6], [.5, 5.9, 2.1, 1.75], [2.8, 6.6, 1.62, 1.3], [4.2, 8.2, .96, .8], [5.4, 10.3, .7, .6], [6.3, 12.3, .56, .48], [6.9, 13.6, .5, .42], [7.5, 14.0, .5, .42], [8.2, 13.8, .36, .36], [8.65, 13.6, .18, .26]], cf, { q: 1.2 });
    S.ball(7.45, 14.46, 0, .46, .3, .26, col(tone.side), 6); eye(S, 7.85, 13.98, .37, .075);
    KINDS.brachio = { body: S.done(), sway: { tail: -4, tailLen: 6.5, neck: 3, neckLen: 6, tailAmp: .8, neckAmp: .9 }, hip: [[2.7, 5.3, 1.2], [-2.7, 4.7, 1.25]], legs: [leg({ r: .62, kx: .1, ky: -2.7, fx: 0, fy: -2.5 }, tone), leg({ r: .7, kx: .3, ky: -2.4, fx: -.3, fy: -2.2 }, tone)], gait: { A: .2, B: .25, stride: 6, bob: .06 }, len: 19, rad: 7.5, speed: 1.1 }; }
  /* PARASAUROLOPHUS */
  { const tone = { back: '#74442a', side: '#a9713e', belly: '#e2cb9c', mark: '#44240f', freq: 2.4 }, cf = coat(tone), S = Skin();
    S.tube([[-5, 1.9, .05, .05], [-3.3, 2.3, .32, .22], [-1.6, 2.6, .8, .55], [-.3, 2.75, 1.05, .76], [1, 2.6, .96, .7], [2, 2.7, .6, .46], [2.7, 3.2, .42, .34], [3.2, 3.7, .36, .3], [3.7, 3.82, .34, .28], [4.3, 3.62, .26, .25], [4.72, 3.46, .12, .22]], cf);
    S.tube([[3.75, 4.0, .15, .13], [3.1, 4.42, .13, .1], [2.4, 4.62, .09, .07], [2.0, 4.6, .03, .03]], (f) => mix(col('#a9713e'), col('#c0321c'), Math.min(1, f * 1.6)), { q: .3, sides: 7 }); eye(S, 3.85, 3.9, .25, .06);
    KINDS.para = { body: S.done(), sway: { tail: -1.6, tailLen: 3.6, neck: 2, neckLen: 2.6, tailAmp: .45, neckAmp: .18 }, hip: [[1.5, 2.0, .6], [-.6, 2.5, .68]], legs: [leg({ r: .26, kx: .2, ky: -1.0, fx: .05, fy: -.95 }, tone), leg({ r: .5, kx: .7, ky: -1.05, bent: 1, ax: -.45, ay: -.8, fx: .05, fy: -1.38 }, tone)], gait: { A: .36, B: .45, stride: 3, bob: .07 }, len: 9.6, rad: 3.6, speed: 1.7 }; }
  /* ANKYLOSAURUS */
  { const tone = { back: '#55503f', side: '#7d735c', belly: '#b6aa8a', mark: '#38342a', blot: 2.2 }, cf = coat(tone), S = Skin(), bone = col('#cfc4a4');
    S.tube([[-3.5, .72, .1, .1], [-2.4, .9, .22, .2], [-1.4, 1.2, .55, .78], [-.3, 1.45, .76, 1.22], [.8, 1.4, .7, 1.16], [1.8, 1.2, .5, .72], [2.4, 1.1, .36, .44], [2.9, 1.0, .28, .38], [3.22, .9, .14, .26]], cf);
    S.ball(-3.75, .72, 0, .4, .24, .46, col('#6a6250'), 7);
    for (let x = -1.7; x < 2.1; x += .42) for (let z = -3; z <= 3; z++) { const zz = z * .3, w = 1.2 * Math.sqrt(Math.max(0, 1 - ((x - .2) / 2.4) ** 2)); if (Math.abs(zz) > w) continue; const y = 1.3 + .78 * Math.sqrt(Math.max(0, 1 - (zz / (w + .1)) ** 2)) * (1 - Math.abs(x - .2) / 5) - .15; S.cone([x, y, zz], [x - .04, y + (Math.abs(z) === 3 ? .1 : .22), zz * (Math.abs(z) === 3 ? 1.5 : 1.05)], .13, col('#6a6250'), 5, bone); }
    for (const sd of [-1, 1]) { S.cone([2.75, 1.22, sd * .3], [2.6, 1.42, sd * .62], .1, col('#6a6250'), 5, bone); S.cone([2.85, .92, sd * .34], [2.7, .86, sd * .66], .09, col('#6a6250'), 5, bone); } eye(S, 2.95, 1.1, .36, .045);
    KINDS.ankylo = { body: S.done(), sway: { tail: -1.6, tailLen: 2.2, neck: 2.2, neckLen: 1, tailAmp: .55, neckAmp: .05 }, hip: [[1.3, .95, .8], [-1.1, 1.0, .85]], legs: [leg({ r: .26, kx: .05, ky: -.5, fx: 0, fy: -.43 }, tone), leg({ r: .3, kx: .1, ky: -.52, fx: -.08, fy: -.46 }, tone)], gait: { A: .3, B: .35, stride: 1.4, bob: .02 }, len: 7, rad: 3, speed: .7 }; }
  /* RAPTOR (a big one) */
  { const tone = { back: '#33291f', side: '#8c5c2c', belly: '#dccba2', mark: '#17120d', freq: 4.5 }, cf = coat(tone), S = Skin();
    S.tube([[-3.1, 1.92, .03, .03], [-2, 1.86, .1, .08], [-1, 1.8, .26, .2], [-.2, 1.75, .45, .34], [.6, 1.8, .42, .32], [1.1, 2.1, .26, .2], [1.45, 2.5, .2, .16], [1.7, 2.72, .22, .18], [2.2, 2.64, .16, .14], [2.56, 2.56, .06, .09]], cf);
    S.tube([[1.62, 2.5, .08, .14], [2.1, 2.44, .06, .11], [2.5, 2.44, .03, .06]], flat(tone.belly), { q: .25, sides: 6 });
    for (const sd of [-1, 1]) { for (let x = 2.0; x < 2.5; x += .09) S.cone([x, 2.56, sd * .1], [x, 2.47, sd * .1], .018, col('#f2ecd8'), 3);
      S.tube([[.85, 1.7, .08, .07], [1.2, 1.4, .06, .05], [1.5, 1.52, .04, .04]], flat(tone.side), { z: sd * .32, q: .2, sides: 5 }); for (let k = 0; k < 5; k++) S.sheet([[.9 + k * .12, 1.62 - k * .06, sd * .36], [.7 + k * .12, 1.25 - k * .04, sd * .46], [.82 + k * .12, 1.2 - k * .04, sd * .44]], mix(col(tone.back), col('#5a2a1a'), k / 5)); }
    for (let k = 0; k < 7; k++) S.sheet([[-3.1 + k * .16, 1.92, 0], [-3.4 + k * .16, 2.2 - k * .02, 0], [-3.3 + k * .16, 1.86, 0]], col(k % 2 ? '#17120d' : '#a8703c')); for (let k = 0; k < 6; k++) S.sheet([[1.2 + k * .1, 2.85 - k * .01, 0], [1.05 + k * .1, 3.1, 0], [1.28 + k * .1, 2.84, 0]], col('#a8442c'));
    eye(S, 1.92, 2.78, .15, .045);
    KINDS.raptor = { body: S.done(), sway: { tail: -.8, tailLen: 2.4, neck: 1, neckLen: 1.6, tailAmp: .22, neckAmp: .12 }, biped: 1, hip: [[-.15, 1.72, .36]], legs: [leg({ r: .26, kx: .5, ky: -.68, bent: 1, ax: -.34, ay: -.55, fx: .04, fy: -.98 }, tone)], gait: { A: .75, B: .8, stride: 2.4, bob: .1 }, len: 5.6, rad: 1.8, speed: 7.5 }; }
  /* PTERANODON */
  { const tone = { back: '#5c5448', side: '#8a8070', belly: '#d2cab6' }, cf = coat(tone), S = Skin();
    S.tube([[-1.0, 0, .04, .04], [-.4, 0, .2, .18], [.2, .02, .25, .22], [.62, .1, .13, .12], [.92, .26, .13, .11], [1.5, .2, .055, .05], [2.15, .1, .012, .012]], cf, { q: .5 });
    S.tube([[.96, .3, .1, .04], [.5, .6, .07, .025], [.05, .78, .02, .01]], (f) => mix(col('#8a8070'), col('#c8502a'), Math.min(1, f * 1.5)), { q: .25, sides: 6 }); S.tube([[.95, .18, .04, .04], [1.5, .12, .03, .03], [2.1, .08, .01, .01]], flat('#c9b98a'), { q: .25, sides: 5 }); eye(S, 1.02, .3, .1, .035);
    for (const sd of [-1, 1]) S.tube([[-.5, -.05, .05, .04], [-.95, -.2, .03, .03], [-1.25, -.2, .02, .02]], flat(tone.side), { z: sd * .14, q: .2, sides: 5 });
    const Wg = Skin(), mem = col('#8f7f6a'), bone = col('#5c5448'), dk = col('#6a5c4c');
    Wg.sheet([[.35, 0, .15], [.6, .02, 1.25], [-.75, 0, .25]], mem); Wg.sheet([[.6, .02, 1.25], [.85, .02, 2.35], [-.4, 0, 1.6], [-.75, 0, .25]], dk); Wg.sheet([[.85, .02, 2.35], [-.15, .0, 3.85], [-.4, 0, 1.6]], mem);
    for (const [a, b, rr] of [[[.35, 0, .15], [.6, .02, 1.25], .05], [[.6, .02, 1.25], [.85, .02, 2.35], .04], [[.85, .02, 2.35], [-.15, 0, 3.85], .025]]) Wg.cone(a, b, rr, bone, 5);
    KINDS.ptero = { body: S.done(), wing: Wg.done(), sway: { tail: -5, tailLen: 1, neck: .5, neckLen: 1.6, tailAmp: 0, neckAmp: .05 }, flyer: 1, len: 3.2 }; }

  /* ---------------------------------------------------------------- where they may go ---------------------------------------------------------------- */
  const TR = K.coasterPts || [], PADS = K.coasterPad ? [K.coasterPad] : [];
  const clear = (x, z, m) => { const d = Math.hypot(x - CO.x, z - CO.z); if (d > CO.r - 14 - m * .5) return false; for (const p of PADS) if (Math.hypot(x - p.x, z - p.z) < 42 + m) return false; for (let i = 0; i < TR.length; i++) { const dx = TR[i][0] - x, dz = TR[i][1] - z; if (dx * dx + dz * dz < (m + 7) * (m + 7)) return false; } return true; };
  /* a loop to walk: an ellipse somewhere every point of which is clear */
  const loop = (m, rmin, rmax) => { for (let t = 0; t < 900; t++) { const a = r() * TAU, d = Math.sqrt(r()) * (CO.r - 30), cx = CO.x + Math.cos(a) * d, cz = CO.z + Math.sin(a) * d, ra = rmin + r() * (rmax - rmin) * (1 - t / 900), rb = ra * (.6 + r() * .4), rot = r() * TAU; let ok = true;
      for (let k = 0; k < 20 && ok; k++) { const q = k / 20 * TAU, lx = Math.cos(q) * ra, lz = Math.sin(q) * rb; ok = clear(cx + lx * Math.cos(rot) - lz * Math.sin(rot), cz + lx * Math.sin(rot) + lz * Math.cos(rot), m); } if (ok) return { cx, cz, ra, rb, rot }; } return null; };
  const spot = m => { for (let t = 0; t < 600; t++) { const a = r() * TAU, d = Math.sqrt(r()) * (CO.r - 20), x = CO.x + Math.cos(a) * d, z = CO.z + Math.sin(a) * d; if (clear(x, z, m)) return [x, z]; } return null; };
  const edge = m => { for (let t = 0; t < 400; t++) { const a = r() * TAU, d = CO.r - 26 - r() * 30, x = CO.x + Math.cos(a) * d, z = CO.z + Math.sin(a) * d; if (clear(x, z, m)) return [x, z, a]; } return null; };

  /* ---------------------------------------------------------------- the animals ---------------------------------------------------------------- */
  const herd = [], want = (kind, n, how) => { const Kd = KINDS[kind]; for (let i = 0; i < n; i++) how(Kd, i); };
  const walkers = (kind, groups, per, rmin, rmax, sc = [.9, 1.1]) => { const Kd = KINDS[kind]; for (let g = 0; g < groups; g++) { const L = loop(Kd.rad, rmin, rmax); if (!L) { const p = spot(Kd.rad); if (p) herd.push({ kind, x: p[0], z: p[1], yaw: r() * TAU, s: sc[0] + r() * (sc[1] - sc[0]), ph: r() * 9, still: 1 }); continue; }
      const dir = r() < .5 ? 1 : -1; for (let i = 0; i < per; i++) herd.push({ kind, L, th: r() * .3 + i * (Kd.len * 1.5 / L.ra) * dir, dir, off: per > 1 ? (r() - .5) * Math.min(4, L.ra * .12) : 0, s: (i && r() < .25 ? .55 : sc[0] + r() * (sc[1] - sc[0])), ph: r() * 9, x: 0, z: 0, yaw: 0, d: r() * 9 }); } };
  const n = k => (low ? Math.ceil(k / 2) : k);
  for (let i = 0; i < n(4); i++) { const e = edge(8); if (e) herd.push({ kind: 'brachio', x: e[0], z: e[1], yaw: -e[2] + (r() - .5) * .6, s: .9 + r() * .25, ph: r() * 9, still: 1 }); }
  walkers('brachio', 1, 2, 60, 110, [.85, 1.05]);
  walkers('trike', n(2), 4, 26, 60); walkers('stego', n(2), 2, 22, 50); walkers('para', n(2), 5, 30, 70); walkers('ankylo', n(2), 1, 16, 34); walkers('raptor', n(2), 4, 30, 80, [.8, 1]); walkers('rex', 2, 1, 40, 90, [.92, 1.08]);
  { const p = spot(6); if (p) herd.push({ kind: 'rex', x: p[0], z: p[1], yaw: r() * TAU, s: 1, ph: 2, still: 1 }); }
  const flyers = []; for (let i = 0; i < n(9); i++) flyers.push({ R: (i % 3 === 0 ? 120 + r() * 160 : CO.r + 20 + r() * 110), h: i % 3 === 0 ? 175 + r() * 60 : 45 + r() * 90, a: r() * TAU, sp: (11 + r() * 6) * (r() < .5 ? 1 : -1), s: 1.6 + r() * .8, ph: r() * 9 });

  /* ---- one drawing per kind and per part ---- */
  const M = new THREE.Matrix4(), M1 = new THREE.Matrix4(), M2 = new THREE.Matrix4(), M3 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), Sc = new THREE.Vector3();
  const IM = (geo, mat, cnt) => { const m = new THREE.InstancedMesh(geo, mat, Math.max(1, cnt)); m.count = cnt; m.frustumCulled = false; group.add(m); return m; };
  const sets = {};
  for (const [kind, Kd] of Object.entries(KINDS)) { const list = Kd.flyer ? flyers : herd.filter(h => h.kind === kind); if (!list.length) continue; const ph = new Float32Array(list.length); list.forEach((h, i) => { ph[i] = h.ph; }); Kd.body.setAttribute('aPh', new THREE.InstancedBufferAttribute(ph, 1));
    const S = { list, body: IM(Kd.body, skinMat(Kd.sway), list.length) };
    if (Kd.flyer) S.wing = IM(Kd.wing, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9, side: THREE.DoubleSide }), list.length * 2);
    else { const per = Kd.biped ? 2 : 4; S.th = []; S.sh = []; Kd.legs.forEach((lg, i) => { S.th.push(IM(lg.thigh, legMat, list.length * 2)); S.sh.push(IM(lg.shin, legMat, list.length * 2)); }); }
    sets[kind] = S; }
  /* soft shadows on the grass */
  const shT = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(0,0,0,.5)'); q.addColorStop(.6, 'rgba(0,0,0,.3)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const shadows = IM(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: shT, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -12 }), herd.length); shadows.renderOrder = 2;

  /* ---- a roar now and then, when you are near ---- */
  let roarT = 14 + r() * 10;
  const roar = vol => { try { const ac = globalThis.__vrlabAC; if (!ac || ac.state !== 'running' || vol < .02) return; const t = ac.currentTime, o = ac.createOscillator(), o2 = ac.createOscillator(), g = ac.createGain(), lp = ac.createBiquadFilter(), ws = ac.createWaveShaper(), cv = new Float32Array(256); for (let i = 0; i < 256; i++) { const x = i / 128 - 1; cv[i] = Math.tanh(x * 3); } ws.curve = cv;
      o.type = 'sawtooth'; o2.type = 'sawtooth'; o.frequency.setValueAtTime(95, t); o.frequency.linearRampToValueAtTime(140, t + .35); o.frequency.exponentialRampToValueAtTime(48, t + 2.4); o2.frequency.setValueAtTime(61, t); o2.frequency.exponentialRampToValueAtTime(33, t + 2.4); const tr = ac.createOscillator(), tg = ac.createGain(); tr.frequency.value = 23; tg.gain.value = .45; tr.connect(tg); tg.connect(g.gain);
      lp.type = 'lowpass'; lp.frequency.setValueAtTime(500, t); lp.frequency.linearRampToValueAtTime(1300, t + .4); lp.frequency.exponentialRampToValueAtTime(260, t + 2.4); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .18); g.gain.setValueAtTime(vol, t + 1.1); g.gain.exponentialRampToValueAtTime(.001, t + 2.6);
      o.connect(ws); o2.connect(ws); ws.connect(lp); lp.connect(g); g.connect(ac.destination); for (const q of [o, o2, tr]) { q.start(t); q.stop(t + 2.7); } } catch (_) {} };

  /* ---- every frame ---- */
  const place = (h, Kd, i, S, t, dt) => { const g = Kd.gait; let lift = 0;
    if (!h.still) { const L = h.L, sp = Kd.speed * (h.s > .7 ? 1 : 1.25); h.th += h.dir * sp * dt / Math.max(8, (L.ra + L.rb) / 2); h.d += sp * dt; const lx = Math.cos(h.th) * (L.ra + h.off), lz = Math.sin(h.th) * (L.rb + h.off), c = Math.cos(L.rot), s = Math.sin(L.rot); h.x = L.cx + lx * c - lz * s; h.z = L.cz + lx * s + lz * c;
      const tx = -Math.sin(h.th) * L.ra * h.dir, tz = Math.cos(h.th) * L.rb * h.dir, wx = tx * c - tz * s, wz = tx * s + tz * c; h.yaw = Math.atan2(-wz, wx); lift = Math.abs(Math.sin(h.d / (g.stride * h.s) * Math.PI)) * g.bob * h.s; }
    const y = RY + .02 + K.heightAt(h.x, h.z);
    M.compose(V.set(h.x, y + lift, h.z), Q.setFromEuler(E.set(0, h.yaw, 0)), Sc.set(h.s, h.s, h.s)); S.body.setMatrixAt(i, M);
    Kd.legs.forEach((lg, li) => { const hp = Kd.hip[li]; for (let sd = 0; sd < 2; sd++) { const phs = h.still ? 0 : h.d / (g.stride * h.s) * Math.PI + (sd ? Math.PI : 0) + (li ? Math.PI : 0), a1 = h.still ? (sd ? .06 : -.06) * (li ? -1 : 1) : Math.sin(phs) * g.A, a2 = h.still ? 0 : -Math.max(0, Math.cos(phs)) * g.B;
        M1.makeTranslation(hp[0], hp[1], hp[2] * (sd ? -1 : 1)); M2.makeRotationZ(a1); M3.multiplyMatrices(M, M1).multiply(M2); S.th[li].setMatrixAt(i * 2 + sd, M3);
        M1.makeTranslation(lg.knee[0], lg.knee[1], 0); M2.makeRotationZ(a2 - a1 * .55); M3.multiply(M1).multiply(M2); S.sh[li].setMatrixAt(i * 2 + sd, M3); } }); };
  const cp = new THREE.Vector3(); let si = 0;
  ticks.push((t, dt) => { camera.getWorldPosition(cp); const far = Math.hypot(cp.x - CO.x, cp.z - CO.z); if (far > 2200) return;   /* nobody near: they stand as they were */
    uT.value = t; dt = Math.min(dt, .1); si = 0;
    for (const [kind, S] of Object.entries(sets)) { const Kd = KINDS[kind];
      if (Kd.flyer) { S.list.forEach((f, i) => { f.a += f.sp * dt / f.R; const x = CO.x + Math.cos(f.a) * f.R, z = CO.z + Math.sin(f.a) * f.R, y = RY + f.h + Math.sin(t * .2 + f.ph) * 8, dir = Math.sign(f.sp), yaw = Math.atan2(-Math.cos(f.a) * dir, -Math.sin(f.a) * dir), fl = Math.sin(t * 2.2 + f.ph), glide = Math.sin(t * .23 + f.ph * 3) > .2 ? .25 : 1, flap = fl * .5 * glide + .12;
          M.compose(V.set(x, y + fl * -.25 * glide, z), Q.setFromEuler(E.set(-dir * .35, yaw, 0, 'YXZ')), Sc.set(f.s, f.s, f.s)); S.body.setMatrixAt(i, M);
          M2.makeRotationX(-flap); M3.multiplyMatrices(M, M2); S.wing.setMatrixAt(i * 2, M3); M1.makeScale(1, 1, -1); M3.multiplyMatrices(M, M1).multiply(M2); S.wing.setMatrixAt(i * 2 + 1, M3); });
        S.body.instanceMatrix.needsUpdate = true; S.wing.instanceMatrix.needsUpdate = true; continue; }
      S.list.forEach((h, i) => { place(h, Kd, i, S, t, dt); const w = Kd.len * h.s; M.compose(V.set(h.x, RY + .06 + K.heightAt(h.x, h.z), h.z), Q.setFromEuler(E.set(0, h.yaw, 0)), Sc.set(w * .95, 1, Kd.rad * h.s * .9)); shadows.setMatrixAt(si++, M); });
      S.body.instanceMatrix.needsUpdate = true; for (const m of [...S.th, ...S.sh]) m.instanceMatrix.needsUpdate = true; }
    shadows.instanceMatrix.needsUpdate = true;
    if ((roarT -= dt) <= 0) { roarT = 16 + Math.random() * 26; let best = 1e9; for (const h of herd) if (h.kind === 'rex') best = Math.min(best, Math.hypot(h.x - cp.x, h.z - cp.z, 0)); if (best < 420) roar(.34 * (1 - best / 420) ** 1.3 + .02); } });
  return { herd, flyers, count: herd.length + flyers.length };
}
