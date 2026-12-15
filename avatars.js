/* =========================================================================
   AVATARS — the other people in the room.
   =========================================================================

   A head, two hands and a name. No face: a face that is nearly right is
   worse than none, and the thing that actually tells you where somebody is
   looking is the tilt of their head, which comes free from the headset.

   Poses land twenty times a second and the headset draws at seventy-two or
   ninety, so nothing is placed where the packet says. Each piece eases
   towards its target every frame; the easing is framerate-independent
   (1 - e^-kt), so it looks the same whatever the headset is managing.

   A hand that stops being tracked does not freeze in mid-air — it fades out
   and the arm-less hands simply go away, which reads as somebody putting
   their controller down rather than as a glitch.
   ========================================================================= */

const FACE = '"Avenir Next", "Avenir", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';

/* How fast a limb catches up with where the network says it is. Higher is
   tighter and jitterier; 16 is about a tenth of a second of lag, which hides
   a dropped packet without feeling like syrup. */
const EASE_POS = 16;
const EASE_ROT = 14;

/* Hands like the Quest's own: the smooth, pale, slightly see-through hand
   model from the WebXR input profiles (generic-hand, MIT, vendored in
   hands/), skinned, its fingers bent bone by bone. It curls with the
   controller's buttons: the grip closes the last three fingers and the
   thumb, the trigger bends the index. So a point, a fist, a wave or a
   thumbs-up read across the room.
   hand.curl(grip, trigger) takes 0..1 each. The model loads once and is
   cloned per hand; until it arrives the group is simply empty. */
let handGLB = null;
function loadHands() {
  if (!handGLB) handGLB = Promise.all([
    import('./lib/addons/loaders/GLTFLoader.js'),
    import('./lib/addons/utils/SkeletonUtils.js')
  ]).then(([{ GLTFLoader }, SU]) => {
    const L = new GLTFLoader();
    const get = f => new Promise((ok, no) => L.load(new URL('hands/' + f, import.meta.url).href, ok, undefined, no));
    return Promise.all([get('left.glb'), get('right.glb')]).then(([l, r]) => ({ l: l.scene, r: r.scene, clone: SU.clone }));
  });
  return handGLB;
}
const FINGERS = ['index', 'middle', 'ring', 'pinky'];
export const HANDTUNE = { f: -1, t: 1 };
export function makeHand(THREE, { color = 0xe8eaf0, side = 'r', tint = null } = {}) {
  const c = new THREE.Color(color); if (tint) c.lerp(new THREE.Color(tint), 0.35);
  const mat = new THREE.MeshStandardMaterial({ color: c, roughness: 0.5, metalness: 0.0, envMapIntensity: 0.9, transparent: true, opacity: 0.92 });
  const h = new THREE.Group();
  /* the controller's ray points along -Z; the hand sits behind it, rolled
     the way a hand holds a controller (back of the hand outward) */
  /* the model hangs with its fingers along -Y and the thumb toward -Z;
     turned so the fingers point down the ray and the thumb sits on top,
     fingertips just behind the ray's start */
  const holder = new THREE.Group(); holder.rotation.x = Math.PI / 2; holder.position.set(side === 'l' ? 0.03 : -0.03, 0.0, 0.085); h.add(holder);
  const bones = {}, restP = {}, restQ = {};
  h.userData.skin = [mat];
  h.userData.g = 0.15; h.userData.t = 0.1;
  /* The model's bones are not chained (each is placed on its own, the
     way a tracked hand drives them), so bending is done here: down each
     finger, every joint turns the ones after it about the knuckle line. */
  const CHAINS = [...FINGERS.map(f => ['metacarpal', 'phalanx-proximal', 'phalanx-intermediate', 'phalanx-distal', 'tip'].map(j => `${f}-finger-${j}`)),
    ['thumb-metacarpal', 'thumb-phalanx-proximal', 'thumb-phalanx-distal', 'thumb-tip']];
  const axis = {};
  loadHands().then(H => {
    const m = H.clone(side === 'l' ? H.l : H.r);
    m.traverse(o => {
      if (o.isMesh || o.isSkinnedMesh) { o.material = mat; o.frustumCulled = false; o.castShadow = false; }
      if (o.isBone) { bones[o.name] = o; restP[o.name] = o.position.clone(); restQ[o.name] = o.quaternion.clone(); }
    });
    for (const ch of CHAINS) {
      const a = restP[ch[1]], b = restP[ch[ch.length - 1]]; if (!a || !b) continue;
      const along = b.clone().sub(a).normalize();
      axis[ch[0]] = new THREE.Vector3().crossVectors(along, PALM_N).normalize();
    }
    holder.add(m);
    pose();
  }).catch(() => {});
  const PALM_N = new THREE.Vector3(side === 'l' ? -1 : 1, 0, 0);
  const _q = new THREE.Quaternion(), _r = new THREE.Quaternion(), _p = new THREE.Vector3();
  function bendChain(ch, angles) {
    const ax = axis[ch[0]]; if (!ax) return;
    const pos = ch.map(n => restP[n] && restP[n].clone());
    _r.identity();
    for (let j = 1; j < ch.length; j++) {
      if (!pos[j]) return;
      if (j < ch.length - 1 || true) {
        const ang = angles[j - 1] || 0;
        if (ang && j < ch.length - 1) {
          _q.setFromAxisAngle(ax, ang);
          for (let i = j + 1; i < ch.length; i++) pos[i].sub(pos[j]).applyQuaternion(_q).add(pos[j]);
          _r.premultiply(_q);
        }
      }
      const b = bones[ch[j]]; if (b) { b.position.copy(pos[j]); b.quaternion.copy(_r).multiply(restQ[ch[j]]); }
    }
  }
  function pose() {
    const g = h.userData.g, t = h.userData.t, S = HANDTUNE.f;
    CHAINS.forEach((ch, i) => {
      if (i < 4) { const k = i === 0 ? t : g; bendChain(ch, [S * k * 1.3, S * k * 1.6, S * k * 1.1]); }
      else bendChain(ch, [S * HANDTUNE.t * g * 0.5, S * HANDTUNE.t * g * 0.7]);
    });
  }
  h.curl = (grip, trig) => {
    h.userData.g += (grip - h.userData.g) * 0.35; h.userData.t += (trig - h.userData.t) * 0.35;
    if (Object.keys(axis).length) pose();
  };
  return h;
}

export function makeAvatars({ THREE, parent, theme = {} }) {
  const INK = theme.ink ?? 0x262a31;
  const SKIN = theme.base2 ?? 0xdadee4;
  const HI = theme.hi ?? 0xffffff;

  /* Each visitor gets a colour of their own, picked off a wheel so two
     people are never close. It is the one thing that stays theirs. */
  const HUES = [262, 174, 32, 322, 200, 96, 14, 284];
  const hueOf = i => HUES[i % HUES.length];

  const group = new THREE.Group();
  group.name = 'visitors';
  parent.add(group);

  /* One geometry and one name-plate shape for everybody. */
  const headGeo = new THREE.SphereGeometry(0.108, 28, 20);
  headGeo.scale(1, 0.94, 1.06);
  const visorGeo = new THREE.SphereGeometry(0.1092, 28, 16, Math.PI * 0.62, Math.PI * 0.76, Math.PI * 0.28, Math.PI * 0.42);
  const handGeo = new THREE.CapsuleGeometry(0.03, 0.07, 4, 14);
  /* a body under the head, so a person reads as a person across the room */
  const torsoGeo = new THREE.CapsuleGeometry(0.15, 0.32, 6, 18);
  torsoGeo.scale(1, 1, 0.72);
  const tipGeo = new THREE.SphereGeometry(0.0085, 14, 10);
  const ringGeo = new THREE.RingGeometry(0.17, 0.215, 40);
  ringGeo.rotateX(-Math.PI / 2);

  const plate = (name, hue) => {
    const W = 512, H = 128;
    const cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    const g = cv.getContext('2d');
    g.clearRect(0, 0, W, H);

    /* a soft slab in the room's own light grey, so it belongs here */
    const r = 30;
    g.fillStyle = 'rgba(255,255,255,.93)';
    g.beginPath();
    g.moveTo(r, 6); g.arcTo(W - 6, 6, W - 6, H - 6, r); g.arcTo(W - 6, H - 6, 6, H - 6, r);
    g.arcTo(6, H - 6, 6, 6, r); g.arcTo(6, 6, W - 6, 6, r); g.closePath(); g.fill();

    g.fillStyle = `hsl(${hue} 62% 46%)`;
    g.beginPath(); g.arc(50, H / 2, 13, 0, Math.PI * 2); g.fill();

    g.fillStyle = '#262a31';
    g.font = '600 52px ' + FACE;
    g.textBaseline = 'middle';
    let size = 52, text = name;
    while (g.measureText(text).width > W - 110 && size > 22) { size -= 2; g.font = '600 ' + size + 'px ' + FACE; }
    g.fillText(text, 80, H / 2 + 2);

    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  };

  const people = new Map();     /* id -> body */
  let seats = 0;

  function body(id, name) {
    const hue = hueOf(seats++);
    const tint = new THREE.Color().setHSL(hue / 360, 0.52, 0.55);

    const g = new THREE.Group();
    g.name = 'visitor:' + id;

    const head = new THREE.Mesh(headGeo, new THREE.MeshStandardMaterial({
      color: SKIN, roughness: 0.46, metalness: 0.04, envMapIntensity: 0.9,
    }));
    const visor = new THREE.Mesh(visorGeo, new THREE.MeshStandardMaterial({
      color: tint, roughness: 0.28, metalness: 0.1, envMapIntensity: 1.1,
    }));
    head.add(visor);
    g.add(head);
    const torso = new THREE.Mesh(torsoGeo, new THREE.MeshStandardMaterial({
      color: tint, roughness: 0.55, metalness: 0.05, envMapIntensity: 0.8,
    }));
    g.add(torso);

    /* a thin band that lifts when they talk */
    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(0.125, 0.009, 8, 36),
      new THREE.MeshBasicMaterial({ color: tint, transparent: true, opacity: 0 })
    );
    halo.rotation.x = Math.PI / 2;
    head.add(halo);

    const tag = new THREE.Sprite(new THREE.SpriteMaterial({
      map: plate(name, hue), transparent: true, depthWrite: false, depthTest: true,
    }));
    tag.scale.set(0.36, 0.09, 1);
    tag.center.set(0.5, 0);
    g.add(tag);

    const hands = ['l', 'r'].map(side => {
      const h = makeHand(THREE, { side, tint });
      h.visible = false;
      h.userData.fade = 0;
      g.add(h);
      return h;
    });

    /* where they are standing, so you can find them across the room */
    const ring = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({
      color: tint, transparent: true, opacity: 0.3, depthWrite: false,
    }));
    g.add(ring);

    const b = {
      id, name, hue, tint, g, head, visor, halo, tag, hands, ring, torso,
      /* targets, from the wire */
      hp: new THREE.Vector3(0, 1.6, 0), hq: new THREE.Quaternion(),
      lp: new THREE.Vector3(), lq: new THREE.Quaternion(),
      rp: new THREE.Vector3(), rq: new THREE.Quaternion(),
      hasL: false, hasR: false,
      fresh: false, voice: 0, lastHeard: 0,
      /* what is drawn, easing towards the targets */
      shown: false,
    };
    head.position.copy(b.hp);
    group.add(g);
    people.set(id, b);
    return b;
  }

  const _q = new THREE.Quaternion();
  const _v = new THREE.Vector3();

  const put = (vec, quat, a, i = 0) => {
    vec.set(a[i], a[i + 1], a[i + 2]);
    quat.set(a[i + 3], a[i + 4], a[i + 5], a[i + 6]);
  };

  return {
    group,

    /* somebody arrived */
    add(id, name) {
      if (people.has(id)) { people.get(id).name = name; return people.get(id); }
      return body(id, name);
    },

    /* somebody went */
    remove(id) {
      const b = people.get(id);
      if (!b) return;
      group.remove(b.g);
      b.g.traverse(o => {
        if (o.material) {
          if (o.material.map && o.material.map !== null && o.isSprite) o.material.map.dispose();
          o.material.dispose();
        }
      });
      people.delete(id);
    },

    clear() { for (const id of [...people.keys()]) this.remove(id); seats = 0; },

    rename(id, name) {
      const b = people.get(id);
      if (!b) return;
      b.name = name;
      const old = b.tag.material.map;
      b.tag.material.map = plate(name, b.hue);
      b.tag.material.needsUpdate = true;
      if (old) old.dispose();
    },

    /* a packet of bodies */
    poses(list) {
      for (const p of list) {
        const b = people.get(p.id);
        if (!b) continue;
        if (p.h) put(b.hp, b.hq, p.h);
        b.hasL = !!p.l; if (p.l) put(b.lp, b.lq, p.l);
        b.hasR = !!p.r; if (p.r) put(b.rp, b.rq, p.r);
        /* how their fingers are bent rides along as one number: lg lt rg rt, a digit each */
        const k = Math.round(p.t || 0);
        b.curl = [Math.floor(k / 1000) % 10 / 9, Math.floor(k / 100) % 10 / 9, Math.floor(k / 10) % 10 / 9, k % 10 / 9];
        b.fresh = true;
      }
    },

    /* how loudly somebody is talking, 0..1 */
    voice(id, level) {
      const b = people.get(id);
      if (!b) return;
      b.voice = level;
      if (level > 0.06) b.lastHeard = performance.now();
    },

    has: id => people.has(id),
    get count() { return people.size; },
    names: () => [...people.values()].map(b => b.name),

    update(dt, eye) {
      const kp = 1 - Math.exp(-EASE_POS * dt);
      const kr = 1 - Math.exp(-EASE_ROT * dt);
      const now = performance.now();

      for (const b of people.values()) {
        /* the first packet places them; after that they ease */
        if (b.fresh && !b.shown) {
          b.head.position.copy(b.hp); b.head.quaternion.copy(b.hq);
          b.shown = true;
        }
        b.head.position.lerp(b.hp, kp);
        b.head.quaternion.slerp(b.hq, kr);

        /* the ring sits under them, flat on the floor */
        b.ring.position.set(b.head.position.x, 0.004, b.head.position.z);
        /* the body hangs under the head and turns with it, upright */
        _v.set(0, 0, -1).applyQuaternion(b.head.quaternion); _v.y = 0;
        if (_v.lengthSq() > 1e-4) b.torso.rotation.y = Math.atan2(-_v.x, -_v.z);
        b.torso.position.set(b.head.position.x - _v.x * 0.06, Math.max(0.4, b.head.position.y - 0.46), b.head.position.z - _v.z * 0.06);
        b.tag.position.set(b.head.position.x, b.head.position.y + 0.15, b.head.position.z);

        for (let i = 0; i < 2; i++) {
          const h = b.hands[i];
          const on = i === 0 ? b.hasL : b.hasR;
          const tp = i === 0 ? b.lp : b.rp;
          const tq = i === 0 ? b.lq : b.rq;
          if (on) {
            if (!h.visible) { h.visible = true; h.position.copy(tp); h.quaternion.copy(tq); }
            h.position.lerp(tp, kp);
            h.quaternion.slerp(tq, kr);
            if (b.curl) h.curl(b.curl[i * 2], b.curl[i * 2 + 1]);
          }
          /* a hand that stopped reporting fades instead of freezing */
          const want = on ? 1 : 0;
          h.userData.fade += (want - h.userData.fade) * (1 - Math.exp(-7 * dt));
          const o = h.userData.fade;
          for (const m of h.userData.skin) { m.opacity = o; m.transparent = o < 0.995; }
          if (o < 0.01) h.visible = false; else h.visible = true;
        }

        /* the halo breathes while they are speaking and settles when they stop */
        const talking = b.voice > 0.05 ? b.voice : 0;
        const since = (now - b.lastHeard) / 1000;
        const want = talking > 0 ? Math.min(1, 0.35 + talking * 1.6) : (since < 0.4 ? 0.25 : 0);
        b.halo.material.opacity += (want - b.halo.material.opacity) * (1 - Math.exp(-10 * dt));
        const s = 1 + b.halo.material.opacity * 0.09;
        b.halo.scale.set(s, s, 1);

        b.fresh = false;
      }
    },
  };
}
