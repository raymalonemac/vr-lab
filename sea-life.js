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
function finT(THREE, lead, trail, th, f = g => g, lite) { const NS = lite ? 6 : 10, NV = lite ? 4 : 7, at = (L, s) => { const x = s * (L.length - 1), i = Math.min(L.length - 2, Math.floor(x)), u = x - i; return [L[i][0] + (L[i + 1][0] - L[i][0]) * u, L[i][1] + (L[i + 1][1] - L[i][1]) * u]; }, pos = [], idx = [];
  for (const sd of [1, -1]) { const o = pos.length / 3; for (let i = 0; i <= NS; i++) { const s = i / NS, A = at(lead, s), B = at(trail, s); for (let j = 0; j <= NV; j++) { const v = j / NV, t = th * Math.pow(1 - s, .7) * Math.pow(Math.sin(Math.PI * v), .6) * (1 - .35 * v); pos.push(sd * t, A[1] + (B[1] - A[1]) * v, A[0] + (B[0] - A[0]) * v); } }
    for (let i = 0; i < NS; i++) for (let j = 0; j < NV; j++) { const a = o + i * (NV + 1) + j, b = a + NV + 1; sd > 0 ? idx.push(a, b, a + 1, a + 1, b, b + 1) : idx.push(a, a + 1, b, a + 1, b + 1, b); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return f(g); }
function body(THREE, prof0, seg) { const prof = smooth(prof0, seg > 14 ? 3 : 2), pos = [], idx = [], n = prof.length; for (let i = 0; i < n; i++) { const [z, w, h, yc] = prof[i]; for (let j = 0; j <= seg; j++) { const a = j / seg * P * 2, s = Math.sin(a), c = Math.cos(a); pos.push(s * w, yc + c * h * (c < 0 ? .92 : 1), z); } }
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < seg; j++) { const a = i * (seg + 1) + j, b = a + seg + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; }
/* a fin: outline in (z, y), a little thickness, then turned and put in place */
function fin(THREE, pts, th, f = g => g) { const s = new THREE.Shape(); pts.forEach(([u, v], i) => i ? s.lineTo(u, v) : s.moveTo(u, v)); const g = new THREE.ExtrudeGeometry(s, { depth: th, bevelEnabled: true, bevelSize: th * .45, bevelThickness: th * .5, bevelSegments: 1, curveSegments: 6 }).translate(0, 0, -th / 2).rotateY(-P / 2); return f(g); }
function merge(THREE, list) { const all = list.map(g => g.index ? g.toNonIndexed() : g); let n = 0; for (const g of all) n += g.attributes.position.count; const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3); let o = 0; for (const g of all) { if (!g.attributes.normal) g.computeVertexNormals(); pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); o += g.attributes.position.count; } const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); return out; }
/* smooth the outline points of a curve */
const curve = (pts, k = 6) => { const out = []; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1]; for (let s = 0; s < k; s++) { const u = s / k; out.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]); } } out.push(pts[pts.length - 1]); return out; };

export function seaShapes(THREE, lite) { const S = lite ? 18 : 28;
  const shark = (() => { const b = body(THREE, [[.5, 0, 0, -.01], [.485, .012, .009, -.011], [.46, .03, .022, -.012], [.42, .048, .036, -.01], [.35, .068, .056, -.006], [.25, .085, .074, -.002], [.12, .094, .084, .002], [0, .092, .084, .005], [-.12, .08, .074, .008], [-.24, .06, .056, .01], [-.34, .038, .036, .012], [-.41, .022, .024, .013], [-.45, .016, .02, .014], [-.47, 0, 0, .014]], S);
    const F = (l, t, th, f) => finT(THREE, l, t, th, f, lite), th = .012;
    const dor = F([[.13, .07], [.07, .15], [.015, .225], [-.015, .245]], [[-.075, .07], [-.05, .12], [-.032, .2], [-.015, .245]], th), d2 = F([[-.27, .03], [-.3, .065], [-.318, .078]], [[-.335, .03], [-.328, .058], [-.318, .078]], th * .6), an = F([[-.28, -.03], [-.31, -.06], [-.33, -.072]], [[-.345, -.025], [-.338, -.05], [-.33, -.072]], th * .6);
    const tail = merge(THREE, [F([[-.43, .02], [-.52, .085], [-.6, .18], [-.645, .25]], [[-.47, .005], [-.55, .035], [-.605, .125], [-.645, .25]], th), F([[-.44, -.005], [-.52, -.055], [-.6, -.135]], [[-.47, .0], [-.55, -.02], [-.6, -.135]], th * .9)]);
    const pec = e => F([[.23, 0], [.16, .09], [.085, .18], [.045, .22]], [[.11, 0], [.09, .06], [.065, .15], [.045, .22]], th * 1.1, g => g.rotateZ(e * (P / 2 + .42)).translate(e * .062, -.045, 0));
    const pel = e => F([[-.16, 0], [-.19, .035], [-.215, .05]], [[-.215, 0], [-.218, .03], [-.215, .05]], th * .6, g => g.rotateZ(e * (P / 2 + .7)).translate(e * .035, -.058, 0));
    return merge(THREE, [b, dor, d2, an, tail, pec(1), pec(-1), pel(1), pel(-1)]); })();
  const whale = (() => { const b = body(THREE, [[.5, 0, 0, -.004], [.497, .06, .018, -.006], [.485, .095, .036, -.004], [.45, .115, .055, 0], [.36, .125, .072, .004], [.22, .126, .086, .008], [.06, .118, .092, .012], [-.1, .1, .084, .014], [-.24, .072, .064, .015], [-.35, .045, .042, .015], [-.43, .025, .026, .015], [-.47, .02, .022, .015], [-.49, 0, 0, .015]], S);
    const F = (l, t, th, f) => finT(THREE, l, t, th, f, lite), th = .016;
    const dor = F([[-.02, .08], [-.07, .14], [-.11, .19], [-.128, .2]], [[-.17, .07], [-.15, .11], [-.135, .17], [-.128, .2]], th), d2 = F([[-.31, .035], [-.34, .07], [-.36, .078]], [[-.375, .03], [-.368, .06], [-.36, .078]], th * .6);
    const tail = merge(THREE, [F([[-.44, .015], [-.52, .08], [-.6, .19], [-.64, .27]], [[-.48, .005], [-.56, .03], [-.61, .13], [-.64, .27]], th), F([[-.45, -.005], [-.53, -.07], [-.6, -.15], [-.62, -.18]], [[-.48, 0], [-.56, -.03], [-.6, -.1], [-.62, -.18]], th)]);
    const pec = e => F([[.24, 0], [.17, .1], [.08, .21], [.04, .245]], [[.1, 0], [.085, .08], [.06, .18], [.04, .245]], th, g => g.rotateZ(e * (P / 2 + .38)).translate(e * .1, -.06, 0));
    const ridge = e => new THREE.CylinderGeometry(.004, .004, .6, 4, 1).rotateX(P / 2).translate(e * .045, .085, .02);
    return merge(THREE, [b, dor, tail, pec(1), pec(-1), d2, ridge(1), ridge(-1), ridge(0)]); })();
  /* a ray: a grid laid on the outline, thick in the middle, nothing at the edge (so the wings can bend) */
  const ray = (front, back, half, thick, tail, horns) => { const NX = lite ? 16 : 30, NZ = lite ? 7 : 12, pos = [], idx = [], ring = []; for (const sd of [1, -1]) { const o = pos.length / 3; for (let i = 0; i <= NX; i++) { const x = -half + 2 * half * i / NX, ax = Math.abs(x) / half, zf = front(ax), zb = back(ax); for (let j = 0; j <= NZ; j++) { const v = j / NZ, z = zb + (zf - zb) * v, t = thick * Math.pow(Math.max(0, 1 - ax), 1.3) * Math.sin(P * v) ** .7; pos.push(x, sd * t * (sd > 0 ? 1 : .6), z); } }
      for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) { const a = o + i * (NZ + 1) + j, b = a + NZ + 1; sd > 0 ? idx.push(a, a + 1, b, a + 1, b + 1, b) : idx.push(a, b, a + 1, a + 1, b, b + 1); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const L = [g];
    if (tail) L.push(new THREE.CylinderGeometry(.002, .009, tail, 5, 6).rotateX(P / 2).translate(0, 0, back(0) - tail / 2));
    if (horns) for (const e of [1, -1]) { const c = new THREE.CatmullRomCurve3([[e * .075, .0, front(0) - .02], [e * .085, -.01, front(0) + .05], [e * .075, -.03, front(0) + .1], [e * .06, -.035, front(0) + .09]].map(p => new THREE.Vector3(...p))); L.push(new THREE.TubeGeometry(c, 8, .014, 6)); }
    return merge(THREE, L); };
  const manta = ray(a => .2 - Math.pow(a, 1.15) * .3 + (a < .12 ? .03 * (1 - a / .12) : 0), a => -.2 + Math.pow(a, 2.2) * .1, .5, .055, .22, true);
  const sting = ray(a => .32 - a * .32, a => -.3 + a * .3, .3, .04, .62, false);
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
    shark: `float side = smoothstep(-.012, .012, vL.y - .004 + sin(vL.z * 9.) * .006); side = max(side, smoothstep(.1, .14, abs(vL.x)) * .85); col = mix(vec3(.93, .94, .95), vec3(.42, .45, .48) * (1. + .08 * sin(vL.z * 40.)), side);
      float gill = (1. - step(.054, abs(vL.x))) * 0.; for (int i = 0; i < 5; i++) { float z0 = .3 - float(i) * .016; gill = max(gill, (1. - smoothstep(.0012, .003, abs(vL.z - z0))) * step(.045, abs(vL.x)) * step(abs(vL.y), .035)); } col *= 1. - gill * .55;
      float eye = 1. - smoothstep(.006, .009, length(vec2(abs(vL.x) - .036, vL.y - .006) * vec2(1., 1.)) + smoothstep(.006, .0, abs(vL.z - .41)) * 0.); col = mix(col, vec3(.02), eye * step(.4, vL.z) * step(vL.z, .42));
      col = mix(col, col * .55, smoothstep(.0, .1, -vL.y - .02) * step(.55, abs(vL.x) * 0. + 1.) * 0.);`,
    whale: `float side = max(smoothstep(-.02, .02, vL.y - .005), smoothstep(.13, .17, abs(vL.x)) * .9); vec3 back = vec3(.17, .27, .36); vec2 q = vec2(vL.z * 26., atan(vL.x, vL.y + .01) * 3.2); vec2 c = fract(q) - .5; float r = fract(sin(dot(floor(q), vec2(12.9, 78.2))) * 43758.5);
      float spot = 1. - smoothstep(.13, .2, length(c + (r - .5) * .2)); float bar = 1. - smoothstep(.02, .05, abs(c.x)); float head = smoothstep(.3, .45, vL.z); spot *= mix(1., step(.4, r), head); bar *= 1. - head;
      col = mix(vec3(.9, .92, .93), back, side); col = mix(col, vec3(.82, .87, .9), max(spot, bar * .55) * side); col = mix(col, vec3(.03, .04, .05), (1. - smoothstep(.004, .008, abs(vL.y + .006))) * step(.47, vL.z));`,
    manta: `float top = step(0., vL.y + .001); float ax = abs(vL.x); float shld = (1. - smoothstep(.06, .085, length(vec2(ax - .15, vL.z - .03) * vec2(1., 1.5)))) * smoothstep(.05, .09, ax);
      vec3 up = mix(vec3(.04, .045, .055), vec3(.86, .88, .9), shld * .9); vec2 q = vL.xz * 18.; float dots = (1. - smoothstep(.12, .2, length(fract(q) - .5))) * step(.6, fract(sin(dot(floor(q), vec2(7.1, 31.7))) * 4375.)); vec3 dn = mix(vec3(.94, .95, .96), vec3(.1), dots * .8 * smoothstep(.05, .2, ax));
      col = mix(dn, up, top); col = mix(col, vec3(.05), smoothstep(.2, .24, vL.z) * step(ax, .08) * (1. - top));`,
    sting: `float top = step(0., vL.y + .001); vec2 q = vL.xz * 20.; float n = fract(sin(dot(floor(q), vec2(3.1, 17.7))) * 4375.); col = mix(vec3(.9, .88, .82), vec3(.42, .36, .27) * (.85 + .3 * n), top);`,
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
  m.onBeforeCompile = s => { Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float iP; attribute float iK; uniform float uT; varying vec3 vL; varying vec3 vWp; varying float vK;').replace('#include <begin_vertex>', `#include <begin_vertex>
      vL = position; vK = iK; float ph = iP;
      ${wig ? `float wz = smoothstep(.25, -.5, position.z); transformed.x += sin(position.z * 5.2 - uT * (5.5 + fract(ph * 7.) * 2.) + ph * 6.28) * ${wig.toFixed(3)} * wz * wz;` : ''}
      ${flap ? `float ax = abs(position.x); transformed.y += sin(uT * 1.25 + ph * 6.28 - ax * 2.6) * pow(ax, 1.5) * ${flap.toFixed(3)} + sin(uT * 1.25 + ph * 6.28 - ax * 2.6 - 1.2) * ax * (position.z + .1) * .25 * ${flap.toFixed(3)};` : ''}`)
      .replace('#include <project_vertex>', '#include <project_vertex>\n vWp = (modelMatrix * instanceMatrix * vec4(transformed, 1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vL; varying vec3 vWp; varying float vK; ${FOG}`).replace('#include <color_fragment>', `#include <color_fragment>\n { vec3 col = diffuseColor.rgb; ${PAINT[kind]} ${LIFE[kind] || ''} diffuseColor.rgb = col; }`)
      .replace('#include <dithering_fragment>', `#include <dithering_fragment>
        { vec3 upV = normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz); float sun = max(dot(normal, upV), 0.), fr = pow(1. - abs(dot(normal, normalize(vViewPosition))), 3.);
          float rip = .75 + .5 * caus(vWp.xz * .9, uT);   /* the surface's light, moving over their backs */
          gl_FragColor.rgb += diffuseColor.rgb * (vec3(.62, .82, .95) * sun * 1.05 * rip + vec3(.1, .2, .3) * .55) + vec3(.25, .55, .75) * fr * .25;
          gl_FragColor.rgb = under(gl_FragColor.rgb, vWp); }`); };
  m.customProgramCacheKey = () => 'sea-' + kind + wig + flap + metal; return m;
}
