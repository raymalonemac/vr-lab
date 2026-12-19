/* ---------------------------------------------------------------------------
   THE CAN IN RAY'S LEFT HAND: on his avatar (mirrors, selfies, the others) and
   on his own hand in the headset. The left one, so that the right still points.

   Its label is the line "canette" in ads/ads.json, swapped or switched off
   there like any ad. It is an energy drink: like the street's ads for
   grown-ups, only those who have been through the pub's door see it, and Ray.
   --------------------------------------------------------------------------- */
import { adsToday, onGrown } from './ads.js';
const R = .0265, H = .134;
let skin = null;   /* one label, shared */
const label = THREE => skin ??= adsToday('main').then(L => { if (!L.length) return null; const t = new THREE.Texture(L[0].img); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8; t.needsUpdate = true; return t; }).catch(() => null);
export function makeCan(THREE, env = null) {
  const g = new THREE.Group(); g.name = 'canette'; g.visible = false; let ready = false, ok = false; const show = () => { g.visible = ready && ok; };
  onGrown(v => { ok = v; show(); });
  label(THREE).then(map => { if (!map) return; const h = H / 2, v = (x, y) => new THREE.Vector2(x, y), tin = new THREE.MeshStandardMaterial({ color: '#c9ccd2', metalness: .45, roughness: .32, envMap: env, envMapIntensity: 1 });
    const side = new THREE.Mesh(new THREE.CylinderGeometry(R, R, H - .018, 48, 1, true), new THREE.MeshStandardMaterial({ map, metalness: .25, roughness: .38, envMap: env, envMapIntensity: .6 })); side.rotation.y = -Math.PI / 2 + 1.5;
    const top = new THREE.Mesh(new THREE.LatheGeometry([v(R, h - .009), v(R * .985, h - .006), v(R * .9, h - .0015), v(R * .91, h), v(R * .86, h), v(R * .84, h - .004), v(0, h - .004)], 48), tin), foot = new THREE.Mesh(new THREE.LatheGeometry([v(0, -h + .004), v(R * .74, -h + .002), v(R * .8, -h), v(R * .86, -h + .001), v(R, -h + .009)], 48), tin); tin.side = THREE.DoubleSide;
    const tab = new THREE.Mesh(new THREE.TorusGeometry(.0058, .0016, 6, 20), tin); tab.rotation.x = Math.PI / 2; tab.scale.set(1, 1.5, 1); tab.position.set(0, h - .0025, .004); const hole = new THREE.Mesh(new THREE.CircleGeometry(.0065, 20), new THREE.MeshBasicMaterial({ color: '#120c0c' })); hole.rotation.x = -Math.PI / 2; hole.scale.set(1.1, .85, 1); hole.position.set(0, h - .0036, -.011);
    g.add(side, top, foot, tab, hole); g.traverse(o => { o.frustumCulled = false; o.raycast = () => {}; }); ready = true; show(); });
  return g;
}
/* on an avatar, in its rest pose: the can in the palm, the fingers closed round it when it shows (people/puppet.js keeps the forearm up) */
export function holdCan(THREE, vrm, env) {
  const raw = n => vrm.humanoid.getRawBoneNode(n), hand = raw('leftHand'); if (!hand) return; const can = makeCan(THREE, env), p = raw('leftMiddleProximal'), l = p ? p.position.length() : .09, k = l / .091;
  can.position.set(l * .86, -.041 * k, 0); can.rotation.x = Math.PI / 2; hand.add(can); vrm.scene.userData.can = can;
  const bend = []; for (const [f, a] of [['Index', [.62, 1.0, .75]], ['Middle', [.66, 1.05, .8]], ['Ring', [.7, 1.1, .8]], ['Little', [.78, 1.15, .8]]]) ['Proximal', 'Intermediate', 'Distal'].forEach((s, i) => { const b = raw('left' + f + s); if (b) bend.push([b, new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), -a[i])]); });
  for (const [s, x, z] of [['Metacarpal', .25, -.15], ['Proximal', -.1, -.55], ['Distal', 0, -.5]]) { const b = raw('leftThumb' + s); if (b) bend.push([b, new THREE.Quaternion().setFromEuler(new THREE.Euler(x, 0, z))]); }
  can.userData.grip = on => { for (const [b, q] of bend) if (on) b.quaternion.copy(q); else b.quaternion.identity(); };
}
