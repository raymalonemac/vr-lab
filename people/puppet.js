// Drives a person (people/build.js) from a head pose and two hand positions: the body stands on the
// floor under the head and turns with it, the head looks where the headset looks, the arms reach
// for the hands (two-bone IK) or hang when there are none. Used for you in mirrors and for friends.
import * as THREE from "three";

export function makePuppet(vrm) {
  vrm.humanoid.autoUpdateHumanBones = false;      // we pose the real bones ourselves
  const raw = (n) => vrm.humanoid.getRawBoneNode(n);
  const root = vrm.scene, head = raw("head"), neck = raw("neck");
  root.updateMatrixWorld(true);
  const s0 = root.getWorldScale(new THREE.Vector3()).y || 1;
  const eye = (head ? head.getWorldPosition(new THREE.Vector3()).y - root.getWorldPosition(new THREE.Vector3()).y : 1.5 * s0) / s0 + 0.09;
  const arms = ["left", "right"].map((side) => ({ side, sgn: side === "left" ? 1 : -1, U: raw(side + "UpperArm"), L: raw(side + "LowerArm"), H: raw(side + "Hand") }));
  const qp = new THREE.Quaternion(), q = new THREE.Quaternion(), d = new THREE.Vector3(), c = new THREE.Vector3();
  const S = new THREE.Vector3(), T = new THREE.Vector3(), E = new THREE.Vector3(), ax = new THREE.Vector3(), pole = new THREE.Vector3(), fw = new THREE.Vector3();
  const YPI = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI), e = new THREE.Euler();
  const legs = ["left", "right"].map((side) => ({ U: raw(side + "UpperLeg"), L: raw(side + "LowerLeg"), F: raw(side + "Foot") }));
  let yaw = null, blinkAt = 2, blink = -1, t = 0, seated = false, stand = 0, mx = 0, mz = 0, lowFor = 0;

  // turn `bone` so that its child (at rest `child.position`) points along world direction `w`
  function aim(bone, child, w) {
    bone.parent.getWorldQuaternion(qp);
    d.copy(w).applyQuaternion(qp.invert()).normalize();
    bone.quaternion.setFromUnitVectors(c.copy(child.position).normalize(), d);
  }
  function arm(a, target, scale) {
    if (!a.U || !a.L || !a.H) return;
    const side = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw)).multiplyScalar(a.sgn);   // outward
    const back = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw));
    if (!target) {                                 // hanging, a little out and forward
      d.set(0, -1, 0).addScaledVector(side, 0.13).addScaledVector(back, -0.04);
      aim(a.U, a.L, d.clone()); aim(a.L, a.H, d.clone().addScaledVector(back, -0.12));
      return;
    }
    a.U.getWorldPosition(S); T.copy(target);
    const l1 = a.L.position.length() * scale, l2 = a.H.position.length() * scale;
    ax.subVectors(T, S); let dist = ax.length();
    const max = (l1 + l2) * 0.999; if (dist > max) { dist = max; } if (dist < 0.05) dist = 0.05;
    ax.normalize();
    const along = (l1 * l1 - l2 * l2 + dist * dist) / (2 * dist), h = Math.sqrt(Math.max(0, l1 * l1 - along * along));
    pole.set(0, -0.8, 0).addScaledVector(back, 0.35).addScaledVector(side, 0.35);
    pole.addScaledVector(ax, -pole.dot(ax)); if (pole.lengthSq() < 1e-6) pole.copy(back); pole.normalize();
    E.copy(S).addScaledVector(ax, along).addScaledVector(pole, h);
    aim(a.U, a.L, d.subVectors(E, S).clone());
    a.L.getWorldPosition(E);
    aim(a.L, a.H, d.copy(S).addScaledVector(ax, dist).sub(E).clone());
  }

  return {
    vrm, eye,
    get top() { return root.position.y + eye * root.scale.y + 0.12; },
    /** headPos, headQuat: in the frame of the avatar's parent (camera convention: looks down -z). Hands: world positions or null. */
    drive(headPos, headQuat, left, right, dt = 0.016, floor = 0) {
      t += dt;
      // the body is sized to its owner: standing height is the highest the head has been, so the
      // avatar's eyes sit where the real ones are and its hands land exactly on the real hands
      // `floor` is the real ground under them (hills). Far above it (a roof, a ride, the air) the ground is taken to be
      // right under their own feet, so nobody is ever left standing inside a hill or a house.
      let g = floor, h = headPos.y - g;
      if (h > 2.35 || h < 0.3) { h = stand || eye; g = headPos.y - h; }
      if (h > stand) stand = stand ? Math.min(h, stand + dt * 0.6) : h;
      // lower than they once were, and walking about like that: that is simply how tall they are now, not somebody sitting
      const moved = Math.hypot(headPos.x - mx, headPos.z - mz);
      if (stand - h < 0.03) { mx = headPos.x; mz = headPos.z; lowFor = 0; }
      else if ((lowFor += dt) > 2.5 && moved > 2.2 || (stand - h < 0.22 && lowFor > 6)) stand = Math.max(h, stand - dt * 0.5);
      root.scale.setScalar(Math.max(0.6, Math.min(1.25, stand / eye)));
      const scale = root.scale.y;
      fw.set(0, 0, -1).applyQuaternion(headQuat);
      const want = Math.atan2(fw.x, fw.z);
      if (yaw === null) yaw = want;
      let dy = Math.atan2(Math.sin(want - yaw), Math.cos(want - yaw));
      if (Math.abs(dy) > 0.5) yaw += dy * Math.min(1, dt * 3);
      root.rotation.set(0, yaw, 0);
      // a head well below standing height means they sat down: the body lowers and the knees bend
      // and the feet stay on the floor whatever happens: never below it
      const low = Math.max(0, eye * scale - h), sit = low > 0.24, thigh = legs[0].L ? legs[0].L.position.length() * scale : 0.4, shin = legs[0].F ? legs[0].F.position.length() * scale : 0.4;
      const down = Math.min(low, sit ? thigh * 0.98 : 0.24);
      root.position.set(headPos.x - Math.sin(yaw) * 0.09, g - down, headPos.z - Math.cos(yaw) * 0.09);
      if (down > 0.012 || seated) for (const L of legs) { if (!L.U || !L.L || !L.F) continue;
        if (down > 0.012) { root.updateMatrixWorld(true);   // a thigh forward, the shin straight down (seated) or back under (knees bent)
          const c1 = sit ? Math.max(0.02, 1 - down / thigh) : 1 - down / (thigh + shin), s1 = Math.sqrt(1 - c1 * c1), back = sit ? 0 : -s1 * thigh / shin, c2 = Math.sqrt(Math.max(0, 1 - back * back));
          aim(L.U, L.L, new THREE.Vector3(Math.sin(yaw) * s1, -c1, Math.cos(yaw) * s1)); aim(L.L, L.F, new THREE.Vector3(Math.sin(yaw) * back, -c2, Math.cos(yaw) * back));
          L.F.parent.getWorldQuaternion(qp); root.getWorldQuaternion(q); L.F.quaternion.copy(qp.invert()).multiply(q); }   // the sole flat
        else { L.U.quaternion.identity(); L.L.quaternion.identity(); L.F.quaternion.identity(); } }
      seated = down > 0.012;
      root.updateMatrixWorld(true);
      if (neck) neck.quaternion.identity();
      if (head) {                                   // the head takes the headset's own turn
        head.parent.getWorldQuaternion(qp);
        root.parent.getWorldQuaternion(q).multiply(headQuat).multiply(YPI);
        head.quaternion.copy(qp.invert()).multiply(q);
        e.setFromQuaternion(head.quaternion, "YXZ");   // necks only turn so far
        e.y = Math.max(-1.2, Math.min(1.2, e.y)); e.x = Math.max(-0.9, Math.min(0.9, e.x)); e.z = Math.max(-0.5, Math.min(0.5, e.z));
        head.quaternion.setFromEuler(e);
      }
      // the avatar stands at its own height: hands keep their place relative to the head
      const lift = 0;   // the body is sized and lowered to its owner, so the hands are exactly where the real ones are
      const hs = [left, right].map((p) => (p ? p.clone().setY(p.y + lift) : null));
      const can = root.userData.can, holds = !!(can && can.visible);   // a can in the left hand: the forearm comes up and the hand stays upright
      if (can && can.userData.held !== holds) { can.userData.held = holds; can.userData.grip(holds); if (!holds && arms[0].H) arms[0].H.quaternion.identity(); }
      if (holds && !hs[0]) { arms[0].U.getWorldPosition(S); hs[0] = S.clone().add(T.set(Math.cos(yaw) * 0.03 + Math.sin(yaw) * 0.3, -0.2 + Math.sin(t * 1.3) * 0.004, -Math.sin(yaw) * 0.03 + Math.cos(yaw) * 0.3).multiplyScalar(scale)); }
      arm(arms[0], hs[0], scale); arm(arms[1], hs[1], scale);
      if (holds) { const H = arms[0].H; H.parent.getWorldQuaternion(qp); d.set(1, 0, 0).applyQuaternion(qp); d.y *= 0.4; d.normalize();   // fingers along the forearm, thumb up, palm inwards
        const up = new THREE.Vector3(0, 1, 0).addScaledVector(d, -d.y).normalize(), y = new THREE.Vector3().crossVectors(up, d);
        H.quaternion.copy(qp.invert()).multiply(q.setFromRotationMatrix(new THREE.Matrix4().makeBasis(d, y, up))); }
      const em = vrm.expressionManager;
      if (em) { if (t > blinkAt) { blink = t; blinkAt = t + 2 + Math.random() * 4; } em.setValue("blink", blink >= 0 && t - blink < 0.15 ? 1 : 0); }
      vrm.update(dt);
    },
  };
}
