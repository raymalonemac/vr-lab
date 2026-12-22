/* Real flower shapes, in place of balls on sticks (Dec 2026: "NO more blocky flowers anywhere").
   Every piece is a thin curved blade made from a grid: petals cup and curl, leaves are long pointed
   blades that bend over. Heads come in two meshes: the petals (take the instance colour) and the heart. */
import { mergeGeometries } from './lib/addons/utils/BufferGeometryUtils.js';

/* one blade along +y: length L, widest w at `at`, bent forward by `bend` (radians over its length), cupped by `cup` */
export function blade(THREE, L, w, { at = .45, bend = .4, cup = .3, segs = 6, cols = 3 } = {}) {
  const P = [], I = []; let y = 0, z = 0;
  for (let j = 0; j <= segs; j++) {
    const t = j / segs, sh = t < at ? Math.sin(Math.PI / 2 * t / at) : Math.cos(Math.PI / 2 * (t - at) / (1 - at)), wide = w * Math.pow(Math.max(0, sh), .7);
    if (j) { const a = bend * (t - .5 / segs); y += Math.cos(a) * L / segs; z += Math.sin(a) * L / segs; }   /* the spine bends toward +z as it goes */
    for (let i = 0; i <= cols; i++) { const u = i / cols * 2 - 1; P.push(u * wide, y, z + cup * wide * (1 - u * u)); }
  }
  for (let j = 0; j < segs; j++) for (let i = 0; i < cols; i++) { const a = j * (cols + 1) + i, b = a + cols + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}

/* a ring of petals round the y axis: n petals, each tipped up by `rise` (0 flat like a daisy, ~1.2 a closed tulip) */
export function petals(THREE, n, L, w, rise, opts = {}) {
  const list = [];
  for (let k = 0; k < n; k++) {
    const g = blade(THREE, L, w, { at: opts.at ?? .55, bend: opts.bend ?? .1, cup: opts.cup ?? .35, segs: opts.segs ?? 5, cols: 2 });
    g.rotateX(Math.PI / 2 - rise); g.rotateY(k / n * Math.PI * 2 + (opts.twist || 0) * (k % 2)); if (opts.y) g.translate(0, opts.y * (k % 2), 0); list.push(g);
  }
  const m = mergeGeometries(list); list.forEach(g => g.dispose()); return m;
}

/* the kinds: each gives { head, heart } at unit size (about 1 across) */
export function flowerKinds(THREE, lite = false) {
  const sph = (r, sy = 1) => new THREE.SphereGeometry(r, lite ? 8 : 12, lite ? 6 : 8).scale(1, sy, 1);
  return {
    daisy:  { head: petals(THREE, lite ? 12 : 18, .5, .07, .12, { bend: .15, cup: .2 }), heart: sph(.13, .55) },
    cosmos: { head: petals(THREE, 8, .48, .15, .3, { bend: .1, cup: .25, at: .7 }), heart: sph(.09, .6) },
    tulip:  { head: petals(THREE, 6, .62, .26, 1.22, { bend: -.35, cup: .6, at: .55, twist: .5, y: .03 }), heart: sph(.06, 1) },
    poppy:  { head: petals(THREE, 5, .42, .3, .75, { bend: -.15, cup: .7, at: .6 }), heart: sph(.1, .7) },
  };
}

/* a leaf at the foot: long, pointed, bending out and over */
export function footLeaf(THREE) { const g = blade(THREE, 1, .09, { at: .35, bend: 1.1, cup: .5, segs: 7, cols: 2 }); return g; }

/* a stem that curves a little (unit tall) */
export function stemGeo(THREE) { const c = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(.03, .35, .01), new THREE.Vector3(-.02, .7, 0), new THREE.Vector3(0, 1, 0)]); return new THREE.TubeGeometry(c, 6, .007, 4, false); }
