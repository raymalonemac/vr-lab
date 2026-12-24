/* ---------------------------------------------------------------------------
   A BAG OF SHAPES. Throw geometry in, each piece with its colour and its place;
   get back one mesh per material. Smooth things (tubes, rounded blocks, arches)
   cost no more draw calls than boxes did.

   const b = bag(THREE, low);  b.add('metal', b.rbox(1, .2, .4, .05), '#ccc', x, y, z, rx, ry, rz);
   b.into(group, { metal: material, … })
   --------------------------------------------------------------------------- */
import { chipOnly, THRIFT } from './lean.js';
import { tops } from './roofs.js';   /* Ray's roofs: what looks up at the sky is kept from a country building's shapes, while the town asks for it */
/* A plain material (no picture of any kind, no shader of its own) never reads where a picture would sit on the shape, so on phones that table is not kept. */
const MAPS = ['map', 'alphaMap', 'normalMap', 'bumpMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'aoMap', 'lightMap', 'displacementMap', 'specularMap', 'clearcoatMap', 'transmissionMap', 'gradientMap', 'matcap'];
export function bag(THREE, low = false) {
  const bare = mt => !!mt && !Array.isArray(mt) && !mt.isShaderMaterial && mt.onBeforeCompile === THREE.Material.prototype.onBeforeCompile && !MAPS.some(q => mt[q]);
  const B = {}, M = new THREE.Matrix4(), NM = new THREE.Matrix3(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), S = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), col = new THREE.Color(); let F = null, shade = null;
  const self = {
    /* A shape that shares its corners between faces (a ball, a tube) keeps sharing them here: each corner is written once and the faces point at it,
       a third of the weight of writing every face out in full. The result on screen is the same, dot for dot. */
    add(key, g, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) { if (typeof s === 'number') S.set(s, s, s); else S.set(...s); M.compose(V.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), S);
      const b = B[key] ??= { p: [], n: [], c: [], u: [], i: [], v: 0 }; col.set(color);
      if (!g.index) { g.applyMatrix4(M); if (F) g.applyMatrix4(F); const P = g.attributes.position.array, N = g.attributes.normal.array, U = g.attributes.uv && g.attributes.uv.array;
        for (let i = 0, k = 0; i < P.length; i += 3, k += 2) { b.p.push(P[i], P[i + 1], P[i + 2]); b.n.push(N[i], N[i + 1], N[i + 2]); const l = shade ? shade(P[i], P[i + 1], P[i + 2], N[i], N[i + 1], N[i + 2]) : 1; b.c.push(col.r * l, col.g * l, col.b * l); b.u.push(U ? U[k] : 0, U ? U[k + 1] : 0); b.i.push(b.v++); } return self; }
      if (F) M.premultiply(F); NM.getNormalMatrix(M); const P = g.attributes.position.array, N = g.attributes.normal.array, U = g.attributes.uv && g.attributes.uv.array, e = M.elements, q = NM.elements, I = g.index.array, base = b.v, f = Math.fround;
      for (let i = 0, k = 0; i < P.length; i += 3, k += 2) { const px = P[i], py = P[i + 1], pz = P[i + 2], X = f(e[0] * px + e[4] * py + e[8] * pz + e[12]), Y = f(e[1] * px + e[5] * py + e[9] * pz + e[13]), Z = f(e[2] * px + e[6] * py + e[10] * pz + e[14]); let nx = q[0] * N[i] + q[3] * N[i + 1] + q[6] * N[i + 2], ny = q[1] * N[i] + q[4] * N[i + 1] + q[7] * N[i + 2], nz = q[2] * N[i] + q[5] * N[i + 1] + q[8] * N[i + 2]; const d = Math.hypot(nx, ny, nz) || 1; nx = f(nx / d); ny = f(ny / d); nz = f(nz / d);
        b.p.push(X, Y, Z); b.n.push(nx, ny, nz); const l = shade ? shade(X, Y, Z, nx, ny, nz) : 1; b.c.push(col.r * l, col.g * l, col.b * l); b.u.push(U ? U[k] : 0, U ? U[k + 1] : 0); }
      for (let i = 0; i < I.length; i++) b.i.push(base + I[i]); b.v += P.length / 3; return self; },
    /* everything added inside fn stands in this frame */
    at(x, y, z, ry, fn, s = 1) { const keep = F; F = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new THREE.Vector3(s, s, s)); if (keep) F.premultiply(keep); fn(); F = keep; return self; },
    lit(fn) { shade = fn; return self; },
    /* shapes */
    box: (w, h, d) => new THREE.BoxGeometry(w, h, d), cyl: (r, h, n = 20, r2 = r) => new THREE.CylinderGeometry(r2, r, h, low ? Math.max(8, n >> 1) : n), ball: (r, n = 20) => new THREE.SphereGeometry(r, low ? Math.max(8, n >> 1) : n, low ? Math.max(6, n >> 2) : Math.max(8, Math.round(n * .6))), torus: (r, t, n = 28, arc = Math.PI * 2) => new THREE.TorusGeometry(r, t, low ? 6 : 10, low ? n >> 1 : n, arc),
    rbox(w, h, d, r = .03) { const x = w / 2, y = h / 2, b = Math.min(r * .7, d * .45), s = new THREE.Shape(); r = Math.min(r, x * .98, y * .98); s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y);
      const g = new THREE.ExtrudeGeometry(s, { depth: d - b * 2, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: low ? 1 : 3, curveSegments: low ? 2 : 5 }); g.translate(0, 0, -(d - b * 2) / 2); return g; },
    /* a tube from a to b, or through a list of points */
    rod(key, a, b, r, color, r2 = r, n = 10) { V.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const L = V.length(), g = self.cyl(r, L, n, r2), q = new THREE.Quaternion().setFromUnitVectors(UP, V.clone().normalize()), e = new THREE.Euler().setFromQuaternion(q); return self.add(key, g, color, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, e.x, e.y, e.z); },
    pipe(key, pts, r, color, seg = 24, closed = false) { return self.add(key, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), closed), low ? Math.ceil(seg / 2) : seg, r, low ? 5 : 8, closed), color); },
    geo(key) { const b = B[key]; if (!b) return null; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3)); if (THRIFT) { const N = new Int8Array(b.n.length), K = new Uint16Array(b.c.length); for (let i = 0; i < N.length; i++) { N[i] = Math.round(b.n[i] * 127); K[i] = Math.min(65535, b.c[i] * 65535); } g.setAttribute('normal', new THREE.BufferAttribute(N, 3, true)); g.setAttribute('color', new THREE.BufferAttribute(K, 3, true)); } else { g.setAttribute('normal', new THREE.Float32BufferAttribute(b.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(b.c, 3)); } g.setAttribute('uv', new THREE.Float32BufferAttribute(b.u, 2)); g.setIndex(b.i); delete B[key]; return g; },
    into(group, mats, each) { const out = {}; for (const k of Object.keys(B)) { const m = new THREE.Mesh(self.geo(k), mats[k] || mats.plain); m.name = 'bag-' + k; if (each) each(m, k); if (THRIFT && bare(m.material) && m.geometry.attributes.uv) m.geometry.deleteAttribute('uv'); if (tops.on) tops.keep(m); chipOnly(m); group.add(m); out[k] = m; } return out; },
  };
  return self;
}
