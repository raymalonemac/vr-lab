/* ---------------------------------------------------------------------------
   THE HILL CHAPEL (Dec 2026) — a little white country chapel on a quiet green
   hill: whitewashed walls, a steep slate roof, a bell tower with a silver
   spire and its cross, arched windows that glow warm at night, a picket fence
   round a few old stones, a bench looking out over the valley. City-park.js
   picks the hill (K.chapelAt). One merged mesh per material.
   --------------------------------------------------------------------------- */
import { bag } from './mesh-bag.js';
import { PHONE } from './lean.js';
const P = Math.PI;

export function chapel(K) {
  const { THREE, group, low, C } = K, lite = low || PHONE, Q = K.chapelAt; if (!Q || !K.heightAt) return {};
  const root = new THREE.Group(); root.position.set(Q.x, C.RY + K.heightAt(Q.x, Q.z) - .1, Q.z); root.rotation.y = Q.ry || 0; group.add(root);
  const std = o => new THREE.MeshStandardMaterial({ vertexColors: true, envMap: K.ENV, ...o });
  const mats = { plain: std({ roughness: .9, envMapIntensity: .15 }), slate: std({ roughness: .6, envMapIntensity: .4 }), metal: std({ roughness: .25, metalness: .9, envMapIntensity: 1 }), wood: std({ roughness: .8 }), glow: new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }) };
  const b = bag(THREE, lite), WH = '#f1ede4';
  b.add('plain', b.rbox(6, 4.4, 10, .1), WH, 0, 2.2, 0); b.add('plain', b.rbox(6.4, .5, 10.4, .1), '#b8b0a0', 0, .25, 0);
  { const sh = new THREE.Shape(); sh.moveTo(-3.4, 0); sh.lineTo(3.4, 0); sh.lineTo(0, 3.4); sh.lineTo(-3.4, 0); const g = new THREE.ExtrudeGeometry(sh, { depth: 10.6, bevelEnabled: false }).translate(0, 0, -5.3); b.add('slate', g, '#3a4048', 0, 4.35, 0); const gw = new THREE.ShapeGeometry((() => { const s2 = new THREE.Shape(); s2.moveTo(-3, 0); s2.lineTo(3, 0); s2.lineTo(0, 3); s2.lineTo(-3, 0); return s2; })()); for (const z of [5.01, -5.01]) b.add('plain', gw.clone(), WH, 0, 4.4, z, 0, z > 0 ? 0 : P, 0); }
  /* the bell tower over the door, its spire and cross */
  b.add('plain', b.rbox(2.4, 7, 2.4, .05), WH, 0, 3.5, 5.6); b.add('slate', new THREE.ConeGeometry(1.9, 5.5, 8), '#a8b0b8', 0, 9.75, 5.6, 0, P / 8, 0); b.add('metal', b.box(.1, 1.4, .1), '#c9a24a', 0, 13.2, 5.6); b.add('metal', b.box(.7, .1, .1), '#c9a24a', 0, 13.4, 5.6);
  for (const s of [-1, 1]) { b.add('glow', b.box(.06, 1, .5), '#2a2420', s * 1.21, 6, 5.6); b.add('glow', b.box(.5, 1, .06), '#2a2420', 0, 6, 5.6 + s * 1.21); } b.add('metal', b.ball(.35, 12), '#b8902a', 0, 5.9, 5.6);
  b.add('wood', b.rbox(1.3, 2.2, .1, .5), '#6a3a22', 0, 1.1, 6.82); b.add('plain', b.box(1.6, .2, .8), '#b8b0a0', 0, .1, 7.2);
  /* arched windows, two each side */
  for (const s of [-1, 1]) for (const z of [-2.5, 1.5]) { b.add('glow', b.rbox(.06, 1.8, .8, .38), '#ffd88a', s * 3.02, 2.4, z); b.add('plain', b.box(.1, .08, 1), '#b8b0a0', s * 3.04, 1.45, z); }
  /* picket fence round the old stones, a bench looking out */
  for (let i = 0; i < 26; i++) { const a = i / 26 * P * 2, x = Math.cos(a) * 11, z = Math.sin(a) * 13; if (Math.abs(x) < 1.4 && z > 0) continue; b.add('wood', b.box(.1, 1, .1), '#f4f4f0', x, .5, z); b.add('wood', b.box(.12, .1, 2.7), '#f4f4f0', x, .8, z, 0, -a, 0); }
  for (let i = 0; i < 7; i++) { const x = -7.5 + (i % 4) * 1.6, z = -7 + Math.floor(i / 4) * 2.4; b.add('plain', b.rbox(.6, .9 + (i % 3) * .15, .14, .25), ['#9a968e', '#8a867e', '#a8a49a'][i % 3], x, .45, z, 0, 0, (i % 2 ? .06 : -.05)); }
  b.at(6.5, 0, 9, -.6, () => { b.add('wood', b.box(1.8, .06, .45), '#8a5a34', 0, .46, 0); for (const s of [-.75, .75]) b.add('wood', b.box(.08, .46, .4), '#5a3a22', s, .23, 0); b.add('wood', b.box(1.8, .4, .05), '#8a5a34', 0, .75, -.2); });
  b.into(root, mats, m => { m.raycast = () => {}; });
  return { root };
}
