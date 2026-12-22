/* ---------------------------------------------------------------------------
   HALTE DU GRAND PRÉ (Dec 2026) — a rest area off the winding highway west of
   town: a soft-edged gravel lot with a few cars, picnic tables in the grass, a
   little timber cabin with the washrooms, a map board, bins, and a wooden
   lookout tower over the meadows. Merged meshes, two small painted signs.
   --------------------------------------------------------------------------- */
import { bag } from './mesh-bag.js';
import { PHONE } from './lean.js';
const P = Math.PI, SANS = '"Avenir Next", "Helvetica Neue", Arial, sans-serif';

export function restStop(K) {
  const { THREE, group, low, C } = K, lite = low || PHONE, RS = K.restStopAt; if (!RS || !K.heightAt) return {};
  const root = new THREE.Group(); root.position.set(RS.x, C.RY + K.heightAt(RS.x, RS.z) + .02, RS.z); root.rotation.y = RS.ry || 0; group.add(root);
  const std = o => new THREE.MeshStandardMaterial({ vertexColors: true, envMap: K.ENV, ...o });
  const mats = { plain: std({ roughness: .9, envMapIntensity: .15 }), wood: std({ roughness: .8, envMapIntensity: .2 }), paint: std({ roughness: .3, metalness: .2, envMapIntensity: .8 }), metal: std({ roughness: .4, metalness: .6 }), glow: new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }) };
  const b = bag(THREE, lite);
  /* the gravel lot, soft at the edges */
  { const sh = new THREE.Shape(); for (let i = 0; i <= 60; i++) { const a = i / 60 * P * 2, r = 1 + .08 * Math.sin(a * 3 + .4), x = Math.cos(a) * 30 * r, z = Math.sin(a) * 15 * r; i ? sh.lineTo(x, -z) : sh.moveTo(x, -z); } b.add('plain', new THREE.ShapeGeometry(sh, 2).rotateX(-P / 2), '#9a9284', 0, .14, 12); }
  /* cars parked on it */
  const car = (x, z, ry, c) => b.at(x, 0, z, ry, () => { b.add('paint', b.rbox(1.8, .7, 4.3, .3), c, 0, .65, 0); b.add('paint', b.rbox(1.6, .6, 2.3, .28), c, 0, 1.2, -.2); b.add('glow', b.box(1.5, .45, .05), '#2a3a4a', 0, 1.22, .96); b.add('glow', b.box(1.5, .45, .05), '#2a3a4a', 0, 1.22, -1.36); for (const s of [-1, 1]) for (const zz of [-1.35, 1.35]) b.add('plain', b.cyl(.34, .24, 16), '#16161a', s * .86, .34, zz, 0, 0, P / 2); });
  car(-14, 12, P / 2, '#c8201c'); car(-9, 12, P / 2, '#e8ecf0'); car(-4, 12.4, P / 2 + .1, '#1f4fa8'); car(10, 13, -P / 2, '#2a6a4a');
  /* the cabin */
  b.at(16, 0, -4, P, () => { for (let i = 0; i < 8; i++) for (const [w, x, z, ry] of [[5, 0, 1.8, 0], [5, 0, -1.8, 0], [3.9, 2.4, 0, P / 2], [3.9, -2.4, 0, P / 2]]) b.add('wood', b.cyl(.14, w + .4, 8), ['#8a6440', '#7a5634', '#946c46'][(i + (x ? 1 : 0)) % 3], x, .16 + i * .27, z, 0, ry, P / 2);
    for (const s of [-1, 1]) b.add('plain', b.box(5.8, .1, 2.4), '#3a4a3a', 0, 2.7, s * 1.02, s * .6, 0, 0); b.add('wood', b.box(.9, 1.8, .06), '#2a5a7a', -1, .95, 1.95); b.add('wood', b.box(.9, 1.8, .06), '#7a2a5a', 1, .95, 1.95); });
  /* picnic tables in the grass, under the trees round the lot */
  for (let i = 0; i < 6; i++) { const a = -2.2 + i * .55, x = Math.cos(a) * 26, z = -6 + Math.sin(a) * 10; b.at(x, 0, z, a, () => { b.add('wood', b.box(2, .07, .8), '#8a5a34', 0, .76, 0); for (const s of [-1, 1]) { b.add('wood', b.box(2, .06, .3), '#8a5a34', 0, .46, s * .62); b.add('wood', b.box(.08, .76, 1.6), '#6a4428', s * .8, .38, 0, s * .35); } }); }
  for (const [x, z] of [[-20, 2], [4, 2], [22, 8]]) { b.add('metal', b.cyl(.28, .9, 14), '#2a5a3a', x, .45, z); b.add('metal', b.cyl(.3, .06, 14), '#1c1c20', x, .92, z); }
  /* the lookout: four legs, two landings, a roof */
  b.at(-26, 0, -12, .3, () => { for (const [x, z] of [[-1.4, -1.4], [1.4, -1.4], [-1.4, 1.4], [1.4, 1.4]]) b.add('wood', b.cyl(.14, 8, 8), '#6a4a2c', x, 4, z); for (const y of [3.6, 7]) { b.add('wood', b.box(3.4, .12, 3.4), '#8a6a44', 0, y, 0); for (const [x, z, w, d] of [[0, 1.7, 3.4, .08], [0, -1.7, 3.4, .08], [1.7, 0, .08, 3.4], [-1.7, 0, .08, 3.4]]) b.add('wood', b.box(w, .08, d), '#6a4a2c', x, y + 1, z); }
    for (let i = 0; i < 12; i++) b.add('wood', b.box(.9, .06, .28), '#8a6a44', 1.1, .3 * i + .15, -1.1 + i * .22, -.9, 0, 0); b.add('plain', new THREE.ConeGeometry(2.8, 1.6, 4), '#3a4a3a', 0, 8.9, 0, 0, P / 4, 0); });
  b.into(root, mats, m => { m.raycast = () => {}; });
  /* the sign by the road, and the map board */
  const tex = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const st = tex(512, 256, (g, w, h) => { g.fillStyle = '#1f5a3a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineWidth = 8; g.strokeRect(10, 10, w - 20, h - 20); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = `800 52px ${SANS}`; g.fillText('HALTE', w / 2, 86); g.font = `700 40px ${SANS}`; g.fillText('du Grand Pré', w / 2, 140); g.font = `500 30px ${SANS}`; g.fillText('🌲 pique-nique · toilettes · belvédère', w / 2, 205); });
  for (const r of [0, P]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.6), new THREE.MeshStandardMaterial({ map: st, roughness: .6 })); m.position.set(-4, 2.6, 27); m.rotation.y = r; m.raycast = () => {}; root.add(m); }
  for (const x of [-5.3, -2.7]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, 3.4, 8), new THREE.MeshStandardMaterial({ color: '#8d9399', metalness: .6, roughness: .4 })); p.position.set(x, 1.7, 26.95); root.add(p); }
  return { root };
}
