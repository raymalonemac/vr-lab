/* ---------------------------------------------------------------------------
   SEA LIFE for the aquarium (aquarium-hall.js), drawn after film of the real
   ones. Every animal is one shape, head towards +z, one unit long (a ray: one
   unit across), and one skin that paints it on the chip and makes it swim:
     shark     a grey reef shark: pointed snout, five gill slits, tall swept
               dorsal, long sickle pectorals, the tail's upper lobe longer;
               bronze-grey above, white below, a sharp line between
     whale     the whale shark: broad flat head, the mouth right across the
               front, ridges along its back, white spots between pale bars
               on blue-grey, a crescent tail
     manta     wings with swept, pointed tips, the two horns rolled in front;
               black above with the white shoulder marks, white below; the
               wings beat in a wave from the body to the tips
     ray       a southern stingray resting on the sand, a long whip of a tail
     reef      reef fish, deep-bodied, forked tail, long fins: clownfish,
               blue tang, yellow tang, emperor angelfish, butterflyfish (by
               instance: iK 0..4)
     sardine   slim and silver, for the school
     seahorse  upright, curled tail, a snout, a little fin that flutters
   Lighting is done here too: the sun from the surface on the back, the
   blue of the water all round, the far ones lost in blue.
   --------------------------------------------------------------------------- */
const P = Math.PI;
/* a body: rings along z, each [z, half-width, half-height, centre y] */
/* rings resampled smoothly (Catmull-Rom on each column), so a body has no corners along its length */
function smooth(prof, k) { const out = [], n = prof.length; for (let i = 0; i < n - 1; i++) { const a = prof[Math.max(0, i - 1)], b = prof[i], c = prof[i + 1], d = prof[Math.min(n - 1, i + 2)]; for (let s = 0; s < k; s++) { const t = s / k, t2 = t * t, t3 = t2 * t; out.push(b.map((_, j) => .5 * (2 * b[j] + (-a[j] + c[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (-a[j] + 3 * b[j] - 3 * c[j] + d[j]) * t3))); } } out.push(prof[n - 1]); return out.map(r => [r[0], Math.max(0, r[1]), Math.max(0, r[2]), r[3]]); }
/* a fin that is thick at its root and thins to nothing at its edge: lead and trail are its two edges, root to tip, in (z, y) */
function finT(THREE, lead, trail, th, f = g => g, lite) { const NS = lite ? 9 : 14, NV = lite ? 4 : 7, at = (L, s) => { const x = s * (L.length - 1), i = Math.min(L.length - 2, Math.floor(x)), u = x - i, A = L[Math.max(0, i - 1)], B = L[i], C = L[i + 1], D = L[Math.min(L.length - 1, i + 2)], u2 = u * u, u3 = u2 * u; return [0, 1].map(k => .5 * (2 * B[k] + (C[k] - A[k]) * u + (2 * A[k] - 5 * B[k] + 4 * C[k] - D[k]) * u2 + (3 * B[k] - A[k] - 3 * C[k] + D[k]) * u3)); }, pos = [], idx = [];   /* a curve through the points: a fin has no corners along its edge */
  for (const sd of [1, -1]) { const o = pos.length / 3; for (let i = 0; i <= NS; i++) { const s = i / NS, A = at(lead, s), B = at(trail, s); for (let j = 0; j <= NV; j++) { const v = j / NV, t = th * Math.pow(1 - s, .7) * Math.pow(Math.sin(Math.PI * v), .6) * (1 - .35 * v); pos.push(sd * t, A[1] + (B[1] - A[1]) * v, A[0] + (B[0] - A[0]) * v); } }
    for (let i = 0; i < NS; i++) for (let j = 0; j < NV; j++) { const a = o + i * (NV + 1) + j, b = a + NV + 1; sd > 0 ? idx.push(a, b, a + 1, a + 1, b, b + 1) : idx.push(a, a + 1, b, a + 1, b + 1, b); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return f(g); }
function body(THREE, prof0, seg) { const prof = smooth(prof0, seg > 14 ? 3 : 2), pos = [], idx = [], n = prof.length; for (let i = 0; i < n; i++) { const [z, w, h, yc] = prof[i]; for (let j = 0; j <= seg; j++) { const a = j / seg * P * 2, s = Math.sin(a), c = Math.cos(a); pos.push(s * w, yc + c * h * (c < 0 ? .92 : 1), z); } }
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < seg; j++) { const a = i * (seg + 1) + j, b = a + seg + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; }
/* a fin: outline in (z, y), a little thickness, then turned and put in place */
function fin(THREE, pts, th, f = g => g) { const s = new THREE.Shape(); pts.forEach(([u, v], i) => i ? s.lineTo(u, v) : s.moveTo(u, v)); const g = new THREE.ExtrudeGeometry(s, { depth: th, bevelEnabled: true, bevelSize: th * .45, bevelThickness: th * .5, bevelSegments: 1, curveSegments: 6 }).translate(0, 0, -th / 2).rotateY(-P / 2); return f(g); }
function merge(THREE, list) { const all = list.map(g => { const q = g.index ? g.toNonIndexed() : g; q.userData.f = g.userData.f; return q; }); let n = 0; for (const g of all) n += g.attributes.position.count; const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), wh = new Float32Array(n); let o = 0; for (const g of all) { const k = g.attributes.position.count; if (!g.attributes.normal) g.computeVertexNormals(); pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); if (g.userData.f) wh.fill(g.userData.f, o, o + k); else if (g.attributes.aF) wh.set(g.attributes.aF.array, o); o += k; } const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); out.setAttribute('aF', new THREE.BufferAttribute(wh, 1)); return out; }
/* what a piece is (aF, for the skin): 1 a fin of a pair (dark on its upper face, pale underneath), 2 a fin of the middle line */
const is = (f, g) => { g.userData.f = f; return g; };
/* smooth the outline points of a curve */
const curve = (pts, k = 6) => { const out = []; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1]; for (let s = 0; s < k; s++) { const u = s / k; out.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]); } } out.push(pts[pts.length - 1]); return out; };

export function seaShapes(THREE, lite) { const S = lite ? 18 : 28;
  const shark = (() => { const b = body(THREE, [[.5, 0, 0, -.01], [.485, .012, .009, -.011], [.46, .03, .022, -.012], [.42, .048, .036, -.01], [.35, .068, .056, -.006], [.25, .085, .074, -.002], [.12, .094, .084, .002], [0, .092, .084, .005], [-.12, .08, .074, .008], [-.24, .06, .056, .01], [-.34, .038, .036, .012], [-.41, .022, .024, .013], [-.45, .016, .02, .014], [-.47, 0, 0, .014]], S);
    const F = (l, t, th, f) => finT(THREE, l, t, th, f, lite), th = .012;
    const dor = F([[.13, .07], [.07, .15], [.015, .225], [-.015, .245]], [[-.075, .07], [-.05, .12], [-.032, .2], [-.015, .245]], th), d2 = F([[-.27, .03], [-.3, .065], [-.318, .078]], [[-.335, .03], [-.328, .058], [-.318, .078]], th * .6), an = F([[-.28, -.03], [-.31, -.06], [-.33, -.072]], [[-.345, -.025], [-.338, -.05], [-.33, -.072]], th * .6);
    const tail = merge(THREE, [F([[-.43, .02], [-.52, .085], [-.6, .18], [-.645, .25]], [[-.47, .005], [-.55, .035], [-.605, .125], [-.645, .25]], th), F([[-.44, -.005], [-.52, -.055], [-.6, -.135]], [[-.47, .0], [-.55, -.02], [-.6, -.135]], th * .9)]);
    /* Dec 2026: each fin of a pair starts inside its own flank and goes outwards (they were turned the other way: in by one side, through the body, out by the other) */
    const pec = e => is(1, F([[.235, -.02], [.17, .08], [.095, .18], [.045, .225]], [[.105, -.02], [.092, .06], [.068, .15], [.045, .225]], th * 1.1, g => g.rotateZ(-e * (P / 2 + .34)).translate(e * .055, -.034, 0)));
    const pel = e => is(1, F([[-.155, -.015], [-.19, .035], [-.218, .055]], [[-.215, -.015], [-.221, .03], [-.218, .055]], th * .6, g => g.rotateZ(-e * (P / 2 + .6)).translate(e * .03, -.03, 0)));
    return merge(THREE, [b, is(2, dor), is(2, d2), is(2, an), is(2, tail), pec(1), pec(-1), pel(1), pel(-1)]); })();
  /* Dec 2026: the whale shark again. Its ridges are folds of its own skin (they were straight sticks laid on the back, that left it towards the tail); its fins
     start inside the flank they belong to; pelvic and anal fins, and the keel on each side of the root of the tail */
  const whale = (() => { const prof = smooth([[.5, 0, 0, -.006], [.498, .058, .015, -.007], [.488, .094, .031, -.006], [.462, .113, .047, -.002], [.41, .121, .062, .002], [.33, .125, .075, .006], [.22, .126, .086, .009], [.06, .118, .092, .012], [-.1, .1, .084, .014], [-.24, .072, .064, .015], [-.35, .045, .042, .015], [-.43, .025, .026, .015], [-.47, .02, .022, .015], [-.49, 0, 0, .015]], lite ? 3 : 4);
    const N = lite ? 36 : 52, RID = [0, 3, 6, 9].map(k => Math.round(k * N / 40)), pos = [], idx = [], up = (a, b, x) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
    prof.forEach(([z, w, h, yc]) => { const on = up(.4, .26, z) * (1 - .55 * up(-.2, -.46, z)); for (let j = 0; j <= N; j++) { const k = Math.min(j, N - j), a = j / N * P * 2, s = Math.sin(a), c = Math.cos(a), r = RID.indexOf(k), low3 = r === 3 ? up(-.18, -.44, z) * .012 : 0, f = r >= 0 ? .0052 * on + low3 : 0;   /* the lowest ridge widens into the keel */
      pos.push(s * (w + f), yc + c * (h + f) * (c < 0 ? .92 : 1), z); } });
    for (let i = 0; i < prof.length - 1; i++) for (let j = 0; j < N; j++) { const a = i * (N + 1) + j, b = a + N + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); b.setIndex(idx); b.computeVertexNormals(); { const n = b.attributes.normal; for (let i = 0; i < prof.length; i++) { const p = i * (N + 1), q = p + N, x = n.getX(p) + n.getX(q), y = n.getY(p) + n.getY(q), z = n.getZ(p) + n.getZ(q), l = Math.hypot(x, y, z) || 1; n.setXYZ(p, x / l, y / l, z / l); n.setXYZ(q, x / l, y / l, z / l); } }   /* no seam along the spine */
    const F = (l, t, th, f) => finT(THREE, l, t, th, f, lite), th = .015;
    const dor = F([[.0, .06], [-.055, .125], [-.105, .185], [-.138, .205]], [[-.165, .055], [-.158, .11], [-.15, .17], [-.138, .205]], th), d2 = F([[-.3, .025], [-.335, .062], [-.362, .078]], [[-.372, .02], [-.371, .055], [-.362, .078]], th * .55), an = F([[-.31, 0], [-.34, -.032], [-.366, -.046]], [[-.372, .003], [-.373, -.028], [-.366, -.046]], th * .5);
    const tail = merge(THREE, [F([[-.425, .02], [-.5, .075], [-.585, .185], [-.632, .275]], [[-.478, .008], [-.535, .035], [-.592, .14], [-.632, .275]], th), F([[-.43, .005], [-.505, -.055], [-.578, -.135], [-.612, -.18]], [[-.478, .014], [-.535, -.02], [-.584, -.1], [-.612, -.18]], th)]);
    const pec = e => is(1, F([[.235, -.03], [.195, .07], [.115, .185], [.05, .245]], [[.105, -.03], [.105, .06], [.082, .165], [.05, .245]], th * 1.1, g => g.rotateZ(-e * (P / 2 + .3)).translate(e * .098, -.034, 0)));
    const pel = e => is(1, F([[-.17, -.02], [-.2, .03], [-.228, .05]], [[-.222, -.02], [-.23, .025], [-.228, .05]], th * .55, g => g.rotateZ(-e * (P / 2 + .5)).translate(e * .055, -.03, 0)));
    return merge(THREE, [b, is(2, dor), is(2, tail), pec(1), pec(-1), pel(1), pel(-1), is(2, d2), is(2, an)]); })();
  /* a ray: a grid laid on the outline, thick in the middle, nothing at the edge (so the wings can bend) */
  const ray = (front, back, half, thick, tail, horns, hump = 0) => { const NX = lite ? 16 : 30, NZ = lite ? 7 : 12, pos = [], idx = [], ring = []; for (const sd of [1, -1]) { const o = pos.length / 3; for (let i = 0; i <= NX; i++) { const x = -half + 2 * half * i / NX, ax = Math.abs(x) / half, zf = front(ax), zb = back(ax); for (let j = 0; j <= NZ; j++) { const v = j / NZ, z = zb + (zf - zb) * v, t = thick * Math.pow(Math.max(0, 1 - ax), 1.3) * Math.sin(P * v) ** .7 + hump * Math.exp(-((x / .085) ** 2)) * Math.sin(P * v) ** .6 * (sd > 0 ? 1 : .2); pos.push(x, sd * t * (sd > 0 ? 1 : .6), z); } }
      for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) { const a = o + i * (NZ + 1) + j, b = a + NZ + 1; sd > 0 ? idx.push(a, a + 1, b, a + 1, b + 1, b) : idx.push(a, b, a + 1, a + 1, b, b + 1); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const L = [g];
    if (tail) { const g = new THREE.CylinderGeometry(.0015, hump ? .014 : .009, tail, hump ? 7 : 5, hump ? 12 : 6).rotateX(P / 2).translate(0, 0, -tail / 2), q = g.attributes.position; if (hump) { for (let i = 0; i < q.count; i++) { const u = -q.getZ(i) / tail; q.setX(i, q.getX(i) + Math.sin(u * 3.4) * .055 * u); q.setY(i, q.getY(i) + .012 * (1 - u)); } g.computeVertexNormals(); } g.translate(0, 0, back(0) + (hump ? .03 : 0)); L.push(is(2, g)); }
    if (horns) for (const e of [1, -1]) { const zr = front(.15) - .05, c = new THREE.CatmullRomCurve3([[e * .07, .004, zr], [e * .078, .0, zr + .06], [e * .076, -.014, zr + .115], [e * .062, -.028, zr + .13]].map(p => new THREE.Vector3(...p))), nu = lite ? 8 : 12, nr = lite ? 6 : 8, g = new THREE.TubeGeometry(c, nu, .02, nr), q = g.attributes.position; for (let i = 0; i <= nu; i++) { const o = c.getPointAt(i / nu), r = 1.15 - .8 * i / nu; for (let j = 0; j <= nr; j++) { const k = i * (nr + 1) + j; q.setXYZ(k, o.x + (q.getX(k) - o.x) * r * .55, o.y + (q.getY(k) - o.y) * r, o.z + (q.getZ(k) - o.z) * r); } } g.computeVertexNormals(); L.push(g); }   /* Dec 2026: rooted in the front edge of the wing (they floated in front of it), flat, thinner towards the tip */
    return merge(THREE, L); };
  const manta = ray(a => .2 - Math.pow(a, 1.15) * .3 + (a < .12 ? .03 * (1 - a / .12) : 0), a => -.2 + Math.pow(a, 2.2) * .1, .5, .055, .22, true);
  /* Dec 2026: a southern stingray: a rounded disc with a short snout, a raised back, two eyes that stand up from it, a whip of a tail (it was a flat white diamond with a stick) */
  const sting = merge(THREE, [ray(a => .255 * Math.pow(Math.max(0, 1 - Math.pow(a, 1.75)), .8) + (a < .2 ? .03 * (1 - a / .2) : 0), a => -.225 * Math.pow(Math.max(0, 1 - Math.pow(a, 2.3)), .75), .33, .026, .62, false, .034), ...[1, -1].map(e => is(2, new THREE.SphereGeometry(.0165, lite ? 7 : 10, lite ? 5 : 7).scale(1, .9, 1.35).translate(e * .043, .047, .125)))]);
  const reef = (() => { const b = body(THREE, [[.5, 0, 0, -.02], [.48, .02, .03, -.025], [.43, .045, .1, -.02], [.33, .062, .19, 0], [.18, .07, .235, .01], [.02, .066, .23, .015], [-.14, .052, .18, .015], [-.27, .034, .11, .012], [-.36, .022, .06, .01], [-.4, .018, .045, .01], [-.42, 0, 0, .01]], S);
    const F = (l, t, th, f) => finT(THREE, l, t, th, f, lite), th = .012;
    const dor = F([[.26, .18], [.14, .27], [-.05, .31], [-.25, .25], [-.36, .1]], [[.22, .2], [.1, .22], [-.08, .22], [-.24, .16], [-.36, .1]], th), anal = F([[.0, -.2], [-.12, -.26], [-.27, -.2], [-.36, -.07]], [[-.02, -.18], [-.12, -.17], [-.25, -.12], [-.36, -.07]], th);
    const tail = F([[-.4, .02], [-.5, .12], [-.6, .21], [-.625, .22]], [[-.4, -.02], [-.5, -.12], [-.6, -.21], [-.625, -.22]], th);
    const pec = e => F([[.2, -.02], [.14, .02], [.07, .05]], [[.16, -.05], [.11, -.03], [.07, .05]], th * .7, g => g.rotateY(e * .35).translate(e * .06, -.02, 0));
    return merge(THREE, [b, dor, anal, tail, pec(1), pec(-1)]); })();
  const sardine = (() => { const b = body(THREE, [[.5, 0, 0, 0], [.46, .02, .03, 0], [.36, .045, .07, 0], [.15, .055, .09, .005], [-.1, .05, .08, .005], [-.3, .03, .05, .005], [-.4, .016, .025, .005], [-.42, 0, 0, .005]], lite ? 8 : 12); return merge(THREE, [b, fin(THREE, [[-.39, 0], [-.52, .12], [-.58, .16], [-.5, 0], [-.58, -.16], [-.52, -.12]], .004), fin(THREE, [[.08, .08], [-.04, .15], [-.1, .08]], .004)]); })();
  const seahorse = (() => { const C = new THREE.CatmullRomCurve3([[0, -.46, -.02], [.05, -.5, .02], [.03, -.55, .05], [-.01, -.52, .04], [0, -.42, 0], [.02, -.26, -.02], [.05, -.08, .02], [.04, .08, .05], [0, .2, .04], [-.01, .27, .01]].map(p => new THREE.Vector3(p[0] * 0, p[1], p[2] + p[0]))), n = lite ? 40 : 80, g = new THREE.TubeGeometry(C, n, .05, lite ? 6 : 10), q = g.attributes.position, nT = lite ? 6 : 10;
    for (let i = 0; i <= n; i++) { const u = i / n, r = u < .4 ? .25 + u * 1.2 : u < .75 ? .73 + Math.sin((u - .4) / .35 * P) * .5 : 1 - (u - .75) * 1.2, c = C.getPointAt(u); for (let j = 0; j <= nT; j++) { const k = i * (nT + 1) + j; q.setXYZ(k, c.x + (q.getX(k) - c.x) * r * 1.05, c.y + (q.getY(k) - c.y) * r, c.z + (q.getZ(k) - c.z) * r * 1.25); } } g.computeVertexNormals();
    const snout = new THREE.CylinderGeometry(.012, .02, .16, 8).rotateX(P / 2 - .25).translate(0, .25, .11), crown = new THREE.ConeGeometry(.02, .05, 6).translate(0, .31, .0), dfin = fin(THREE, [[-.05, -.1], [-.12, -.04], [-.12, -.16]], .004);
    return merge(THREE, [g, snout, crown, dfin]); })();
  return { shark, whale, manta, sting, reef, sardine, seahorse };
}

/* the skin: kind picks the painting; how it swims: wig (side to side, by z), flap (wings, by x) */
export function seaSkin(THREE, { U, FOG, ENV }, kind, { wig = 0, flap = 0, metal = 0 } = {}) {
  const m = new THREE.MeshStandardMaterial({ color: '#fff', roughness: metal ? .25 : .55, metalness: metal, envMap: ENV, envMapIntensity: .6 });
  const PAINT = {
    shark: `float side = smoothstep(-.012, .012, vL.y - .004 + sin(vL.z * 9.) * .006); if (vF > .5) side = vF < 1.5 ? smoothstep(-.12, .12, vNo.y) : 1.; col = mix(vec3(.50, .54, .56), vec3(.42, .45, .48) * (1. + .08 * sin(vL.z * 40.)), side); if (vF > .5) col *= 1. - .3 * smoothstep(.10, .26, vF < 1.5 ? abs(vL.x) : abs(vL.y));
      float gill = 0.; for (int i = 0; i < 5; i++) { float z0 = .3 - float(i) * .016; gill = max(gill, (1. - smoothstep(.0012, .003, abs(vL.z - z0))) * step(.045, abs(vL.x)) * step(abs(vL.y), .035)); } if (vF < .5) col *= 1. - gill * .55;
      float eye = 1. - smoothstep(.006, .009, length(vec2(vL.z - .41, vL.y - .004))); col = mix(col, vec3(.02), eye * step(.02, abs(vL.x)));`,
    whale: `float side = 1.; vec3 back = vec3(.15, .235, .31) * (1. - .2 * smoothstep(.02, .1, vL.y)), pale = vec3(.78, .84, .87), belly = vec3(.40, .45, .48);
      if (vF < .5) { side = smoothstep(-.058, -.02, vL.y + .005 * sin(vL.z * 23.)); float ang = abs(atan(vL.x, vL.y + .004)), head = smoothstep(.25, .34, vL.z);
        vec2 q = vec2(vL.z * 23., ang * 3.1), id = floor(q), c = fract(q) - .5; float r = fract(sin(dot(id, vec2(12.9, 78.2))) * 43758.5), r2 = fract(r * 17.31);
        float spot = 1. - smoothstep(.15, .21, length(c + (vec2(r, r2) - .5) * .2)), bar = smoothstep(.425, .465, abs(c.x)) * (.45 + .55 * r2);   /* a column of spots between two pale bars */
        vec2 h = vec2(vL.z * 58., ang * 7.5), hi = floor(h), hc = fract(h) - .5; float hr = fract(sin(dot(hi, vec2(41.3, 17.9))) * 24634.6); float dots = (1. - smoothstep(.16, .25, length(hc + (hr - .5) * .45))) * step(.3, hr);   /* and small ones, crowded, on the head */
        col = mix(belly, mix(back, pale, mix(max(spot, bar * .7), dots * .85, head) * .85), side);
        float gill = 0.; for (int i = 0; i < 5; i++) gill = max(gill, (1. - smoothstep(.0012, .0034, abs(vL.z - .268 + float(i) * .018 + vL.y * .12))) * smoothstep(-.05, -.036, vL.y) * (1. - smoothstep(.03, .046, vL.y))); col *= 1. - .68 * gill * step(.07, abs(vL.x));
        float mw = .0072 * smoothstep(.452, .49, vL.z); col = mix(col, vec3(.015, .025, .035), (1. - smoothstep(mw * .5, mw + .0004, abs(vL.y + .0085))) * step(.453, vL.z));   /* the mouth, across the whole front, closing to a point at its corners */
        float ey = length(vec2(vL.z - .437, vL.y + .006)), on = step(.085, abs(vL.x)); col = mix(col, vec3(.62, .68, .72), (1. - smoothstep(.0062, .0076, ey)) * on); col = mix(col, vec3(.01), (1. - smoothstep(.0038, .005, ey)) * on); }
      else { vec2 q = (vF < 1.5 ? vL.xz : vL.yz) * 44., c = fract(q) - .5; float r = fract(sin(dot(floor(q), vec2(12.9, 78.2))) * 43758.5), spot = (1. - smoothstep(.13, .21, length(c + (r - .5) * .3))) * step(.35, r); side = vF < 1.5 ? smoothstep(-.12, .12, vNo.y) : 1.; col = mix(belly, mix(back * .92, pale, spot * .6), side); }`,
    manta: `float top = step(0., vL.y + .001); float ax = abs(vL.x); float shld = (1. - smoothstep(.06, .085, length(vec2(ax - .15, vL.z - .03) * vec2(1., 1.5)))) * smoothstep(.05, .09, ax);
      vec3 up = mix(vec3(.04, .045, .055), vec3(.86, .88, .9), shld * .9); vec2 q = vL.xz * 18.; float dots = (1. - smoothstep(.12, .2, length(fract(q) - .5))) * step(.6, fract(sin(dot(floor(q), vec2(7.1, 31.7))) * 4375.)); vec3 dn = mix(vec3(.94, .95, .96), vec3(.1), dots * .8 * smoothstep(.05, .2, ax));
      col = mix(dn, up, top); col = mix(col, vec3(.05), smoothstep(.2, .24, vL.z) * step(ax, .08) * (1. - top));`,
    sting: `float top = step(0., vL.y + .0005); float n = vnoise(vL.xz * 26.) * .6 + vnoise(vL.xz * 71.) * .4; vec3 up = vec3(.17, .135, .085) * (.72 + .55 * n); up = mix(up, vec3(.30, .26, .18), smoothstep(.62, .75, vnoise(vL.xz * 17. + 7.)) * .5); up *= 1. - .25 * smoothstep(.05, .0, abs(vL.x)) * step(-.2, vL.z);
      col = mix(vec3(.46, .45, .42), up, vF > 1.5 ? 1. : top); if (vF > 1.5) { col = vec3(.13, .10, .065); if (vL.z > .05) col = mix(col, vec3(.01), 1. - smoothstep(.006, .0085, length(vec2(vL.z - .13, vL.y - .05)))); }`,
    reef: `vec3 a = vec3(1.), b = vec3(1.); float z = vL.z, y = vL.y; int k = int(vK + .5);
      if (k == 0) { col = vec3(1., .38, .02); float bands = 0.; for (int i = 0; i < 3; i++) { float z0 = .3 - float(i) * .3; bands = max(bands, 1. - smoothstep(.035, .045, abs(z - z0 + sin(y * 9.) * .02))); } float edge = 0.; for (int i = 0; i < 3; i++) { float z0 = .3 - float(i) * .3, d = abs(z - z0 + sin(y * 9.) * .02); edge = max(edge, smoothstep(.04, .05, d) * (1. - smoothstep(.055, .065, d))); } col = mix(col, vec3(.98), bands); col = mix(col, vec3(.02), edge); }
      else if (k == 1) { col = vec3(.05, .22, .95); float pal = 1. - smoothstep(.0, .03, abs(length(vec2(z * .8 - .02, y - .05)) - .12) - .015); col = mix(col, vec3(.02, .03, .08), pal * step(-.2, z)); col = mix(col, vec3(1., .85, .05), smoothstep(-.36, -.42, z)); }
      else if (k == 2) { col = vec3(1., .84, .02) * (1. + .1 * sin(y * 30.)); col = mix(col, vec3(1.), smoothstep(-.4, -.46, z) * .3); }
      else if (k == 3) { col = mix(vec3(.08, .2, .85), vec3(1., .82, .1), step(.0, sin(y * 70. + z * 18.))); col = mix(col, vec3(.05, .08, .3), smoothstep(.28, .32, z)); col = mix(col, vec3(1., .75, .1), smoothstep(-.38, -.44, z)); }
      else { col = vec3(.98, .97, .92); col = mix(col, vec3(1., .82, .1), smoothstep(.05, .2, y) + smoothstep(-.3, -.4, z)); col = mix(col, vec3(.04), 1. - smoothstep(.02, .03, abs(z - .36))); col = mix(col, vec3(.04), (1. - smoothstep(.04, .06, length(vec2(z + .2, y - .05)))) ); }
      col *= .95 + .1 * smoothstep(-.1, .2, y);`,
    sardine: `col = mix(vec3(.88, .92, .96), vec3(.16, .3, .42), smoothstep(.0, .05, vL.y)); col += vec3(.25) * (1. - smoothstep(.0, .012, abs(vL.y - .005)));`,
    seahorse: `col = vec3(1., .7, .12) * (.8 + .3 * sin(vL.y * 140.)); col = mix(col, vec3(1., .45, .1), smoothstep(.0, .2, vL.y) * .5);`,
  };
  /* Dec 2026: what makes a fish look alive up close: a darker back and paler belly, rows of fine scales that catch the light, a real eye (dark, with a gold ring) */
  const SCALES = `{ vec2 q = vec2(vL.z * 95., vL.y * 95.); q.y += step(.5, fract(q.x * .5)) * .5; float sc = smoothstep(.32, .5, length(fract(q) - .5)); col *= 1. - sc * .13; col *= mix(1.14, .8, smoothstep(-.05, .07, vL.y)); }`;
  const EYE = (z, y, r) => `{ float d = length(vec2(vL.z - ${z}, vL.y - ${y})); float on = step(.012, abs(vL.x)); col = mix(col, vec3(.85, .62, .18), (1. - smoothstep(${r}, ${r} * 1.25, d)) * on); col = mix(col, vec3(.02), (1. - smoothstep(${r} * .62, ${r} * .78, d)) * on); col = mix(col, vec3(.9), (1. - smoothstep(.0, ${r} * .22, length(vec2(vL.z - ${z} - ${r} * .25, vL.y - ${y} - ${r} * .25)))) * on); }`;
  const LIFE = { reef: SCALES + EYE('.405', '.03', '.022'), sardine: SCALES + EYE('.43', '.012', '.014') };
  m.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.uniforms.uWig = { value: wig }; s.uniforms.uFlap = { value: flap };   /* Dec 24, 2026: numbers handed to the shader, so two schools of one kind share it */
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float iP; attribute float iK; attribute float aF; uniform float uT; uniform float uWig; uniform float uFlap; varying vec3 vL; varying vec3 vWp; varying float vK; varying float vF; varying vec3 vNo;').replace('#include <begin_vertex>', `#include <begin_vertex>
      vL = position; vK = iK; vF = aF; vNo = normal; float ph = iP;
      ${wig ? `float wz = smoothstep(.25, -.5, position.z); transformed.x += sin(position.z * 5.2 - uT * (5.5 + fract(ph * 7.) * 2.) + ph * 6.28) * uWig * wz * wz;` : ''}
      ${flap ? `float ax = abs(position.x); transformed.y += sin(uT * 1.25 + ph * 6.28 - ax * 2.6) * pow(ax, 1.5) * uFlap + sin(uT * 1.25 + ph * 6.28 - ax * 2.6 - 1.2) * ax * (position.z + .1) * .25 * uFlap;` : ''}`)
      .replace('#include <project_vertex>', '#include <project_vertex>\n vWp = (modelMatrix * instanceMatrix * vec4(transformed, 1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vL; varying vec3 vWp; varying float vK; varying float vF; varying vec3 vNo; ${FOG}
  float hash2(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); } float vnoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash2(i), hash2(i + vec2(1., 0.)), f.x), mix(hash2(i + vec2(0., 1.)), hash2(i + vec2(1.)), f.x), f.y); }`).replace('#include <color_fragment>', `#include <color_fragment>\n { vec3 col = diffuseColor.rgb; ${PAINT[kind]} ${LIFE[kind] || ''} diffuseColor.rgb = col; }`)
      .replace('#include <dithering_fragment>', `#include <dithering_fragment>
        { vec3 upV = normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz); float sun = max(dot(normal, upV), 0.), fr = pow(1. - abs(dot(normal, normalize(vViewPosition))), 3.);
          float rip = .75 + .5 * caus(vWp.xz * .9, uT);   /* the surface's light, moving over their backs */
          gl_FragColor.rgb += diffuseColor.rgb * (vec3(.62, .82, .95) * sun * 1.05 * rip + vec3(.1, .2, .3) * .55) + vec3(.25, .55, .75) * fr * .25 * (.35 + .65 * smoothstep(-.6, .4, dot(normal, upV)));   /* the rim of light is the surface's: hardly any under the belly */
          gl_FragColor.rgb = under(gl_FragColor.rgb, vWp); }`); };
  m.customProgramCacheKey = () => 'sea-' + kind + (wig ? 1 : 0) + (flap ? 1 : 0) + metal; return m;
}
