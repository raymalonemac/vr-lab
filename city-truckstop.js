/* ---------------------------------------------------------------------------
   LE RELAIS 55 — the truck stop on the winding highway east of town (Dec 2026).

   A wide apron of asphalt by the road: a canopy over three pump islands, its
   underside lit; a food court with a long glass front and its tables seen
   inside; a tall pylon with the prices; two big rigs parked at the side, a
   picnic corner on the grass. Built in a few merged meshes (mesh-bag.js) and
   small painted signs, so it costs little on phones.
   --------------------------------------------------------------------------- */
import { bag } from './mesh-bag.js';
import { PHONE, once, picture } from './lean.js';
const P = Math.PI, SANS = '"Avenir Next", "Helvetica Neue", Arial, sans-serif';

export function truckStop(K) {
  const { THREE, group, low, C } = K, lite = low || PHONE, TS = K.truckStopAt; if (!TS || !K.heightAt) return {};
  const y0 = C.RY + K.heightAt(TS.x, TS.z) + .14, root = new THREE.Group();   /* a hand above the land, which poked up through the asphalt in places */ root.position.set(TS.x, y0, TS.z); root.rotation.y = TS.ry || 0; group.add(root);
  const std = o => new THREE.MeshStandardMaterial({ vertexColors: true, envMap: K.ENV, ...o });
  const mats = { plain: std({ roughness: .85, envMapIntensity: .2 }), metal: std({ roughness: .35, metalness: .75, envMapIntensity: .9 }), paint: std({ roughness: .3, metalness: .2, envMapIntensity: .8 }), tar: std({ roughness: .95, envMapIntensity: .05 }), glow: new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }) };
  const tex = (w, h, f) => { const t = picture(THREE, w, h, f); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };   /* painted when first looked at (phones), let go once the chip has it */
  const card = (t, w, h, x, y, z, ry = 0, lit = true) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), lit ? new THREE.MeshBasicMaterial({ map: t, toneMapped: false }) : new THREE.MeshStandardMaterial({ map: t, roughness: .6 })); m.position.set(x, y, z); m.rotation.y = ry; m.raycast = () => {}; root.add(m); return m; };
  const b = bag(THREE, lite);

  if (K.truckStopAt) (K.noGrass ||= []).push([K.truckStopAt.x, K.truckStopAt.z, 0, 58, 26], [K.truckStopAt.x, K.truckStopAt.z, 0, 48, 31]);   /* no grass up through the asphalt */
  /* the apron: asphalt with painted bays, kerbs round it */
  { const sh = new THREE.Shape(); for (let i = 0; i <= 160; i++) { const a = i / 160 * P * 2, c = Math.cos(a), s2 = Math.sin(a), r = 1 + .05 * Math.sin(a * 3 + 1), X = Math.sign(c) * Math.pow(Math.abs(c), .45) * 62 * r, Z = Math.sign(s2) * Math.pow(Math.abs(s2), .45) * 33 * r; let f = 1; while (f > .3 && K.nearRoad && K.nearRoad(TS.x + X * f, TS.z + Z * f, 6.2)) f -= .01;   /* it stops at the road's shoulder: a corner of it lay over the highway */ const x = X * f, z = Z * f; i ? sh.lineTo(x, -z) : sh.moveTo(x, -z); } b.add('tar', new THREE.ShapeGeometry(sh, 2).rotateX(-P / 2), '#3c3e42', 0, .01, 0); }   /* an apron with soft, rounded edges */
  for (let i = 0; i < 7; i++) b.add('plain', b.box(.15, .02, 5), '#e8e4d8', 30 + i * 3.4, .03, -24);
  for (let i = 0; i < 3; i++) b.add('plain', b.box(.2, .02, 20), '#e8e4d8', -50 + i * 6, .03, 14);

  /* the canopy over the pumps */
  const CX = -6, CZ = 8; for (const [x, z] of [[-11, -5], [11, -5], [-11, 5], [11, 5]]) b.add('paint', b.rbox(.6, 6, .6, .12), '#e9ecef', CX + x, 3, CZ + z);
  b.add('paint', b.rbox(30, .9, 16, .2), '#f4f4f2', CX, 6.4, CZ); b.add('paint', b.box(30.2, .45, 16.2), '#c8201c', CX, 6.2, CZ); b.add('paint', b.box(30.3, .12, 16.3), '#f2c230', CX, 5.95, CZ);
  for (let i = 0; i < 6; i++) for (const z of [-4, 0, 4]) b.add('glow', b.box(1.6, .04, .5), '#fff8e8', CX - 12.5 + i * 5, 5.93, CZ + z);
  for (const x of [-8, 0, 8]) { b.add('paint', b.rbox(1.2, .28, 5.6, .12), '#d0cfc8', CX + x, .14, CZ); for (const s of [-1, 1]) b.at(CX + x, 0, CZ + s * 1.6, 0, () => { b.add('paint', b.rbox(.9, 1.7, .55, .1), '#f4f4f2', 0, 1.13, 0); b.add('paint', b.rbox(.92, .3, .57, .06), '#c8201c', 0, 2.05, 0); b.add('glow', b.box(.5, .32, .02), '#1a3a2a', 0, 1.5, .29 * s); b.add('glow', b.box(.5, .32, .02), '#1a3a2a', 0, 1.5, -.29 * s); for (const e of [-1, 1]) { b.add('metal', b.rbox(.12, .26, .1, .03), '#2a2a2e', e * .5, 1.0, 0); b.pipe('plain', [[e * .5, .95, 0], [e * .62, .6, .05], [e * .55, .25, .08], [e * .48, .3, 0]], .02, '#1c1c20', 10); } }); b.add('metal', b.cyl(.25, .8, 16), '#5a6068', CX + x + .45, .67, CZ + 2.6); }

  /* the food court: a long low building with a glass front looking at the pumps */
  const FX = 22, FZ = -14; b.add('paint', b.rbox(34, 5.2, 14, .2), '#e8e2d4', FX, 2.6, FZ); b.add('paint', b.rbox(35, .5, 15, .2), '#5a3a2a', FX, 5.35, FZ); b.add('paint', b.box(35.4, 1.3, .3), '#2a6a4a', FX, 4.6, FZ + 7.2);
  for (let i = 0; i < 9; i++) b.add('metal', b.box(.16, 3.7, .22), '#2a2e34', FX - 16 + i * 4, 1.95, FZ + 7.05);
  b.add('metal', b.box(32.2, .16, .22), '#2a2e34', FX, .15, FZ + 7.05); b.add('metal', b.box(32.2, .16, .22), '#2a2e34', FX, 3.8, FZ + 7.05);
  for (let i = 0; i < 8; i++) b.add('paint', b.rbox(3.6, .12, 1.4, .05), '#c8201c', FX - 14 + i * 4, 3.95, FZ + 7.9, -.35);
  /* a picnic corner on the grass */
  for (let i = 0; i < 3; i++) b.at(-44 + i * 6, 0, -22, .3 * i, () => { b.add('plain', b.box(2, .08, .8), '#8a5a34', 0, .76, 0); for (const s of [-1, 1]) { b.add('plain', b.box(2, .06, .3), '#8a5a34', 0, .46, s * .62); b.add('plain', b.box(.08, .76, 1.6), '#6a4428', s * .8, .38, 0, s * .35); } });

  /* the big rigs, parked in the bays */
  const rig = (x, z, ry, cab, box) => b.at(x, 0, z, ry, () => { b.add('paint', b.rbox(2.5, 2.9, 3.2, .35), cab, 0, 2.15, 7.2); b.add('paint', b.rbox(2.4, 1.0, 1.8, .2), cab, 0, 1.25, 9.2); b.add('glow', b.box(2.1, .9, .05), '#1a2a3a', 0, 2.9, 8.83); b.add('metal', b.rbox(2.5, .9, .15, .05), '#c8cdd2', 0, 1.1, 10.15); for (const s of [-1, 1]) { b.add('metal', b.cyl(.09, 2.6, 12), '#c8cdd2', s * 1.15, 3.3, 6.2); b.add('glow', b.box(.3, .18, .04), '#fff4d0', s * .95, 1.1, 10.25); }
    b.add('paint', b.rbox(2.6, 3.4, 12.5, .12), box, 0, 2.75, -.2); b.add('metal', b.box(2.5, .25, 13), '#2a2a2e', 0, .95, 0); for (const zz of [8.8, 6.6, -3.8, -5.2]) for (const s of [-1, 1]) b.add('plain', b.cyl(.5, .4, 20), '#16161a', s * 1.05, .5, zz, 0, 0, P / 2); });
  rig(42, -24, P, '#1f4fa8', '#f2f0ea'); rig(52, -24, P, '#c8201c', '#e8b41c');
  b.into(root, mats, m => { m.raycast = () => {}; });

  /* the signs and the window's warm inside */
  const inside = tex(lite ? 512 : 1024, lite ? 64 : 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ffe2a8'); gr.addColorStop(1, '#b87a3a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let i = 0; i < 14; i++) { const x = (i + .5) / 14 * w; g.fillStyle = '#6a3a22'; g.fillRect(x - w / 60, h * .62, w / 30, h * .08); g.fillStyle = '#3a2418'; g.fillRect(x - 1, h * .7, 2, h * .3); g.fillStyle = 'rgba(40,24,16,.55)'; g.beginPath(); g.arc(x + w / 50, h * .5, h * .07, 0, 7); g.fill(); g.fillRect(x + w / 50 - h * .05, h * .55, h * .1, h * .18); } g.fillStyle = '#c8201c'; g.fillRect(0, h * .1, w, h * .12); g.fillStyle = '#fff'; g.font = `700 ${h * .09 | 0}px ${SANS}`; g.textAlign = 'center'; g.fillText('POUTINE · BURGERS · CAFÉ · PIZZA · SALADES · DESSERTS', w / 2, h * .19); });
  card(inside, 32, 3.6, FX, 1.95, FZ + 7.08);
  card(tex(1024, 160, (g, w, h) => { g.fillStyle = '#2a6a4a'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = `800 ${h * .5 | 0}px ${SANS}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('AIRE DE RESTAURATION', w / 2, h * .52); }), 20, 1.1, FX, 4.6, FZ + 7.38);
  card(tex(1024, 120, (g, w, h) => { g.fillStyle = '#c8201c'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = `800 ${h * .62 | 0}px ${SANS}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('RELAIS 55', w / 2, h * .54); }), 12, 1.3, CX, 6.2, CZ + 8.12);
  { const pyl = new THREE.Group(); pyl.position.set(-40, 0, 26); root.add(pyl); const pm = new THREE.MeshStandardMaterial({ color: '#2a2e34', roughness: .5, metalness: .5 }); for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, 12, 10), pm); c.position.set(s * 1.3, 6, 0); pyl.add(c); }
    const pt = tex(256, 512, (g, w, h) => { g.fillStyle = '#c8201c'; g.fillRect(0, 0, w, h * .3); g.fillStyle = '#fff'; g.font = `800 64px ${SANS}`; g.textAlign = 'center'; g.fillText('RELAIS', w / 2, 80); g.fillText('55', w / 2, 140); g.fillStyle = '#111'; g.fillRect(0, h * .3, w, h * .7); g.font = `700 30px ${SANS}`; [['Ordinaire', '1,59'], ['Super', '1,79'], ['Diesel', '1,72']].forEach(([n, v], i) => { const y = h * .3 + 70 + i * 95; g.fillStyle = '#fff'; g.textAlign = 'left'; g.fillText(n, 16, y); g.fillStyle = '#ffd24a'; g.font = `800 52px ${SANS}`; g.textAlign = 'right'; g.fillText(v, w - 14, y + 4); g.font = `700 30px ${SANS}`; }); g.fillStyle = '#fff'; g.font = `600 26px ${SANS}`; g.textAlign = 'center'; g.fillText('RESTO · DOUCHES · WI-FI', w / 2, h - 24); });
    for (const r of [0, P]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(3, 6), new THREE.MeshBasicMaterial({ map: pt, toneMapped: false })); m.position.set(0, 9.5, r ? -.21 : .21); m.rotation.y = r; pyl.add(m); } const bx = new THREE.Mesh(new THREE.BoxGeometry(3.1, 6.1, .4), pm); bx.position.y = 9.5; pyl.add(bx); }
  return { root };
}
