// Your own realistic body for mirrors outside the dressing room: it wears the look kept on this device
// ('vrlab.person'), lives on the SELF layer (mirrors see it, your eyes do not), and follows your head and hands.
import { makePerson, disposePerson, cleanRecipe, DEFAULT_RECIPE } from "./build.js";
import { makePuppet } from "./puppet.js";
import { personRaw, canOff } from "../my-person.js";

const SELF = 5;

export function makePersonSelf(THREE, { parent, camera, low = false, ownHands = () => [null, null], isRay = () => false }) {
  const g = new THREE.Group(); parent.add(g);
  let me = null, puppet = null, worn = null, busy = false, check = 9;
  async function dress() {
    const raw = personRaw();
    const key = (raw || "") + "|" + isRay() + "|" + canOff();
    if (busy || key === worn) return;
    busy = true;
    try {
      let rec = null; try { rec = JSON.parse(raw || "null"); } catch (_) {}
      const ray = isRay(), v = await makePerson(await cleanRecipe(rec || structuredClone(DEFAULT_RECIPE), { ray }), { ray, texSize: low ? 512 : 1024, can: !canOff() });
      if (me) { g.remove(me.scene); disposePerson(me); }
      me = v; puppet = makePuppet(me); g.add(me.scene);
      me.scene.traverse((o) => { o.layers.set(SELF); o.frustumCulled = false; });
      worn = key;
    } catch (e) { console.warn("self: could not build", e); worn = key; }
    busy = false;
  }
  const hp = new THREE.Vector3(), hq = new THREE.Quaternion(), pq = new THREE.Quaternion(), inv = new THREE.Matrix4();
  return {
    group: g,
    update(t, dt = 0.016) {
      if ((check += dt) > 2) { check = 0; dress(); }
      if (!puppet) return;
      camera.updateMatrixWorld(); camera.getWorldPosition(hp); camera.getWorldQuaternion(hq);
      parent.updateMatrixWorld(); inv.copy(parent.matrixWorld).invert(); hp.applyMatrix4(inv);
      parent.getWorldQuaternion(pq); hq.premultiply(pq.invert());
      const w = ownHands().map((h) => (h && h.visible ? h.localToWorld(new THREE.Vector3(0, 0, 0.09)) : null));
      puppet.drive(hp, hq, w[0], w[1], dt);
    },
  };
}
