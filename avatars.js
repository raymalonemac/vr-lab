/* =========================================================================
   AVATARS — the other people in the room.
   =========================================================================

   A face, a top, two hands and a name. The figure comes from the visitor's
   look (avatar-look.js): what they chose in the dressing room, or until
   then a default in their own colour. The tilt of the head still comes
   free from the headset.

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
import { rideOf } from './city-riders.js';
import { buildFigure, defaultLook, normalizeLook, EMOJIS } from './avatar-look.js';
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
      else { const th = h.userData.th; bendChain(ch, [S * HANDTUNE.t * (th * 1.1 + g * .15), S * HANDTUNE.t * (th * 1.3 + g * .2)]); }
    });
  }
  /* thumb: 1 = folded (resting on the stick, the buttons or the thumb
     rest), 0 = up. Lift it off while gripping and you get a thumbs-up. */
  h.userData.th = 0;
  /* where the index finger ends, and which way it points, in the world (insects.js: a butterfly sits there) */
  h.finger = (at, way) => { const a = bones['index-finger-phalanx-distal'], b = bones['index-finger-tip']; if (!a || !b) return false; a.getWorldPosition(way); b.getWorldPosition(at); way.subVectors(at, way).normalize(); return true; };
  h.curl = (grip, trig, thumb = null) => {
    h.userData.g += (grip - h.userData.g) * 0.35; h.userData.t += (trig - h.userData.t) * 0.35;
    const th = thumb == null ? grip : thumb;
    h.userData.th += (th - h.userData.th) * 0.35;
    if (Object.keys(axis).length) pose();
  };
  return h;
}

export function makeAvatars({ THREE, parent, theme = {}, low = false, floorAt = () => 0 }) {
  const _wr = [new THREE.Vector3(), new THREE.Vector3()];
  const hashId = id => { let h = 2166136261; for (const c of String(id)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
  const INK = theme.ink ?? 0x262a31;
  const HI = theme.hi ?? 0xffffff;

  /* Each visitor gets a colour of their own, picked off a wheel so two
     people are never close. It is the one thing that stays theirs. */
  const HUES = [262, 174, 32, 322, 200, 96, 14, 284];
  const hueOf = i => HUES[i % HUES.length];

  const group = new THREE.Group();
  group.name = 'visitors';
  parent.add(group);

  /* One geometry and one name-plate shape for everybody. */
  const handGeo = new THREE.CapsuleGeometry(0.03, 0.07, 4, 14);
  const tipGeo = new THREE.SphereGeometry(0.0085, 14, 10);
  const ringGeo = new THREE.RingGeometry(0.17, 0.215, 40);
  ringGeo.rotateX(-Math.PI / 2);

  /* the flag of the country they are in, after the name (Dec 25, 2026): flags/<cc>.webp, fetched the first time somebody from there is seen */
  const lands = new Map(), flags = new Map();   /* id -> cc; cc -> picture */
  const flagFor = id => { const cc = lands.get(id); if (!cc) return null; let f = flags.get(cc); if (!f) { f = new Image(); flags.set(cc, f); f.onload = () => { for (const [k, c] of lands) if (c === cc && people.has(k)) api.rename(k, people.get(k).name); }; f.onerror = () => { f.bad = true; }; f.src = new URL('./flags/' + cc + '.webp', import.meta.url).href; } return f.complete && f.naturalWidth && !f.bad ? f : null; };
  const plate = (name, hue, pl = null, id = null) => {
    const W = 512, H = 128;
    const cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    const g = cv.getContext('2d');
    g.clearRect(0, 0, W, H);

    /* the name plate, in the style chosen in the dressing room */
    const st = pl ? pl.s : 0, accent = (pl && pl.c) || `hsl(${hue} 62% 46%)`, emoji = pl && pl.emoji ? EMOJIS[pl.emoji] : '';
    const r = st === 1 || st === 5 ? 56 : st === 4 ? 8 : 30;
    const bg = { 0: 'rgba(255,255,255,.93)', 1: accent, 2: 'rgba(16,18,24,.92)', 3: accent, 4: '#fff7e0', 5: 'rgba(255,255,255,.96)' }[st];
    g.fillStyle = bg;
    g.beginPath();
    g.moveTo(r, 6); g.arcTo(W - 6, 6, W - 6, H - 6, r); g.arcTo(W - 6, H - 6, 6, H - 6, r);
    g.arcTo(6, H - 6, 6, 6, r); g.arcTo(6, 6, W - 6, 6, r); g.closePath(); g.fill();
    if (st === 2) { g.lineWidth = 6; g.strokeStyle = accent; g.shadowColor = accent; g.shadowBlur = 18; g.stroke(); g.shadowBlur = 0; }
    if (st === 3) { g.fillStyle = 'rgba(0,0,0,.15)'; g.fillRect(6, H - 26, W - 12, 8); }
    if (st === 4) { g.lineWidth = 5; g.strokeStyle = '#c9a27a'; g.setLineDash([12, 8]); g.stroke(); g.setLineDash([]); }
    if (st === 5) for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(40 + i * 86, 12, 22, 0, 7); g.fill(); g.beginPath(); g.arc(70 + i * 86, H - 10, 18, 0, 7); g.fill(); }

    let x0 = 80;
    if (emoji) { g.font = '56px "Apple Color Emoji","Noto Color Emoji",sans-serif'; g.textBaseline = 'middle'; g.fillText(emoji, 22, H / 2 + 4); x0 = 92; }
    else if (st === 0 || st === 4 || st === 5) { g.fillStyle = accent; g.beginPath(); g.arc(50, H / 2, 13, 0, Math.PI * 2); g.fill(); }
    else x0 = 40;

    g.fillStyle = st === 2 ? '#ffffff' : st === 1 || st === 3 ? '#ffffff' : '#262a31';
    g.font = '600 52px ' + FACE;
    g.textBaseline = 'middle';
    let size = 52, text = name; const flag = flagFor(id), room = flag ? 104 : 0;
    while (g.measureText(text).width > W - x0 - 30 - room && size > 22) { size -= 2; g.font = '600 ' + size + 'px ' + FACE; }
    g.fillText(text, x0, H / 2 + 2);
    if (flag) { const fx = Math.min(W - 108, x0 + g.measureText(text).width + 20), fw = 80, fh = 60, fy = (H - fh) / 2, q = 9; g.save(); g.beginPath(); g.moveTo(fx + q, fy); g.arcTo(fx + fw, fy, fx + fw, fy + fh, q); g.arcTo(fx + fw, fy + fh, fx, fy + fh, q); g.arcTo(fx, fy + fh, fx, fy, q); g.arcTo(fx, fy, fx + fw, fy, q); g.closePath(); g.save(); g.clip(); g.drawImage(flag, fx, fy, fw, fh); g.restore(); g.lineWidth = 2; g.strokeStyle = 'rgba(0,0,0,.28)'; g.stroke(); g.restore(); }

    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  };

  const people = new Map();     /* id -> body */
  const lastLook = new Map();   /* id -> the look they last sent */
  let seats = 0;

  function body(id, name) {
    const hue = hueOf(seats++);
    const tint = new THREE.Color().setHSL(hue / 360, 0.52, 0.55);

    const g = new THREE.Group();
    g.name = 'visitor:' + id;

    /* the figure: a face, hair and clothes from their look (avatar-look.js).
       The head group rides the headset; the body hangs under it, upright. */
    const look = defaultLook(hue, hashId(id));
    const fig = buildFigure(THREE, look, { low });
    const head = fig.head, torso = fig.body;
    g.add(head, torso);

    /* a thin band that lifts when they talk */
    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(0.125, 0.009, 8, 36),
      new THREE.MeshBasicMaterial({ color: tint, transparent: true, opacity: 0 })
    );
    halo.rotation.x = Math.PI / 2;
    head.add(halo);

    const tag = new THREE.Sprite(new THREE.SpriteMaterial({
      map: plate(name, hue, null, id), transparent: true, depthWrite: false, depthTest: true,
    }));
    tag.scale.set(0.36, 0.09, 1);
    tag.center.set(0.5, 0);
    tag.visible = !/^ray$/i.test(String(name || '').trim());   /* Ray goes about without a name over his head */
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
      id, name, hue, tint, g, head, halo, tag, hands, ring, torso, fig, look: fig.look,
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

  /* a realistic person (people/build.js) instead of the cartoon figure, when their look carries one */
  async function dressPerson(b, rec) {
    const drop = P => { if (b.person) { b.g.remove(b.person.vrm.scene); if (P) P.disposePerson(b.person.vrm); b.person = null; b.head.visible = b.torso.visible = true; b.ring.visible = true; } };
    if (!rec) return drop(null);
    b.busy = true;
    try {
      b.step = 1; const P = await import('./people/build.js'); b.step = 2; const { makePuppet } = await import('./people/puppet.js'); b.step = 3;
      const vrm = await P.makePerson(rec, { ray: /^ray$/i.test(String(b.name || '').trim()), texSize: low ? 512 : 1024 });
      b.step = 4;
      if (people.get(b.id) !== b) P.disposePerson(vrm);
      else {
        /* the lab is a dark room: people carry a little of their own light, so they are never a black shape */
        vrm.scene.traverse(o => { for (const m of (o.isMesh ? [].concat(o.material) : [])) if (m && m.emissive) {
          if (m.map) { m.emissiveMap = m.map; m.emissive.set(0xffffff); m.emissiveIntensity = .5; } else { m.emissive.copy(m.color); m.emissiveIntensity = .35; }
          m.needsUpdate = true; } });
        drop(P); b.g.add(vrm.scene); b.person = makePuppet(vrm);
      }
    } catch (e) { b.step = 'ERR ' + (e && e.message); console.warn('person: ' + (e && e.message)); }
    b.busy = false;
  }
  /* each frame: does what they wear match what their look says? (one build at a time per body) */
  function wearCheck(b) {
    if (b.busy) return;
    const rec = b.lookRef && b.lookRef.person, key = rec ? JSON.stringify(rec) + '|' + b.name : '';
    if (key !== (b.personKey || '')) { b.personKey = key; dressPerson(b, rec); }
  }

  const put = (vec, quat, a, i = 0) => {
    vec.set(a[i], a[i + 1], a[i + 2]);
    quat.set(a[i + 3], a[i + 4], a[i + 5], a[i + 6]);
  };

  const _sp = new THREE.Vector3(), _st = new THREE.Vector3(), _sq = new THREE.Quaternion(), _si = new THREE.Quaternion(), _sh = new THREE.Quaternion();
  const api = {
    group,
    /* is anybody here in a headset right now? (the iPad's rainbow frame) */
    anyVR() { const t = performance.now(); for (const b of people.values()) if (b.vrAt && t - b.vrAt < 3000) return true; return false; },

    /* somebody arrived */
    add(id, name, cc) {
      if (/^[a-z]{2}$/.test(cc || '')) { if (lands.get(id) !== cc) { lands.set(id, cc); if (people.has(id)) this.rename(id, name); } }
      if (people.has(id)) { people.get(id).name = name; return people.get(id); }
      const b = body(id, name);
      if (lastLook.has(id)) this.look(id, lastLook.get(id));   /* a body made again keeps what they wore */
      return b;
    },

    /* somebody went */
    remove(id) {
      const b = people.get(id); lands.delete(id);
      if (!b) return;
      group.remove(b.g);
      b.fig.dispose();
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
      b.tag.visible = !/^ray$/i.test(String(name || '').trim());
      const old = b.tag.material.map;
      b.tag.material.map = plate(name, b.hue, b.look && b.look.plate, id);
      b.tag.material.needsUpdate = true;
      if (old) old.dispose();
    },

    /* somebody dressed up: rebuild their figure from the new look */
    look(id, look) {
      const b = people.get(id);
      if (!b) return;
      b.lookRef = look; lastLook.set(id, look);
      const L = normalizeLook(look, b.look);
      const fig = buildFigure(THREE, L, { low });
      fig.head.position.copy(b.head.position); fig.head.quaternion.copy(b.head.quaternion);
      fig.body.position.copy(b.torso.position); fig.body.rotation.copy(b.torso.rotation);
      b.halo.parent && b.halo.parent.remove(b.halo); fig.head.add(b.halo);
      b.g.remove(b.head, b.torso); b.fig.dispose();
      b.g.add(fig.head, fig.body);
      b.fig = fig; b.head = fig.head; b.torso = fig.body; b.look = fig.look;
      /* hands in their colour, the plate in its style */
      const hc = new THREE.Color(fig.handLook.color);
      for (const h of b.hands) for (const m of h.userData.skin || []) { m.color.copy(hc); m.opacity = fig.handLook.ghost ? .35 : .95; m.metalness = fig.handLook.s === 3 ? .6 : 0; }
      const old = b.tag.material.map; b.tag.material.map = plate(b.name, b.hue, L.plate, id); b.tag.material.needsUpdate = true; if (old) old.dispose();
    },
    lookOf: id => people.get(id)?.look,
    lookRef: id => people.get(id)?.lookRef,
    /* sat in a ride that this page moves itself (ride-group.js): their body goes with the car's own frame, seat = { x, y, z } the eyes in it. → their group, or null */
    sit(id, seat) { const b = people.get(id); if (!b) return null; if (!seat) { if (b.sit) { b.sit = null; b.g.position.set(0, 0, 0); b.g.quaternion.identity(); b.ring.visible = !b.person; b.shown = false; b.fresh = true; } return null; } if (!b.sit) b.ring.visible = false; b.sit = seat; return b.g; },
    heads: () => [...people.entries()].filter(([, b]) => b.g.visible && !b.sit).map(([id, b]) => { const p = b.head.position; p.id = id; p.ride = b.ride; p.said = b.said; return p; }),
    _state: id => { const b = people.get(id); return b && { busy: !!b.busy, key: (b.personKey || '').length, person: !!b.person, step: b.step }; },

    /* a packet of bodies */
    /* where everybody stands, for the map */
    spots() { const L = []; for (const [id, b] of people) { if (!b.hp) continue; const e = new THREE.Euler().setFromQuaternion(b.hq, 'YXZ'); L.push({ id, name: b.name, x: b.hp.x, z: b.hp.z, yaw: e.y }); } return L; },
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
        /* the thumbs ride above: 10000s digit = 1 + left folded ×2 + right folded; 0 = an older page */
        const tb = Math.floor(k / 10000) % 10;
        /* and above those, what they are riding (city-riders.js); 100000s digit: 1 = a page new enough to say */
        b.said = Math.floor(k / 100000) % 10 > 0; b.ride = b.said ? rideOf(Math.floor(k / 1000000)) : null;
        b.thumbs = tb ? [(tb - 1) >> 1 & 1, (tb - 1) & 1] : null;
        b.vrAt = tb ? performance.now() : (b.vrAt || 0);   /* thumbs come only from real controllers: they are in a headset */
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
        wearCheck(b);
        /* the first packet places them; after that they ease */
        if (b.fresh && !b.shown) {
          b.head.position.copy(b.hp); b.head.quaternion.copy(b.hq);
          b.shown = true;
        }
        /* in a ride: worked out as if the car stood still at the middle of the world, then put back where the car is */
        const sit = b.sit; if (sit) { _sp.copy(b.g.position); _sq.copy(b.g.quaternion); _si.copy(_sq).invert(); b.g.position.set(0, 0, 0); b.g.quaternion.identity(); b.g.updateMatrixWorld(true); b.head.position.set(sit.x, sit.y, sit.z); b.head.quaternion.slerp(_sh.copy(_si).multiply(b.hq), kr); } else {
        b.head.position.lerp(b.hp, kp);
        b.head.quaternion.slerp(b.hq, kr); }

        /* the ring sits under them, flat on the floor */
        const gy = sit ? sit.y - 1.12 : floorAt(b.head.position.x, b.head.position.z) || 0, fy = b.head.position.y - gy > 2.35 ? b.head.position.y - 1.6 : gy;   /* the ground there; on a roof or in the air, what is under their feet */
        b.ring.position.set(b.head.position.x, fy + 0.004, b.head.position.z);
        /* the body hangs under the head and turns with it, upright */
        _v.set(0, 0, -1).applyQuaternion(b.head.quaternion); _v.y = 0;
        if (_v.lengthSq() > 1e-4) b.torso.rotation.y = Math.atan2(-_v.x, -_v.z);
        b.torso.position.set(b.head.position.x - _v.x * 0.04, Math.max(fy + 0.6, b.head.position.y - 0.14), b.head.position.z - _v.z * 0.04);
        b.tag.position.set(b.head.position.x, b.head.position.y + (b.look && (b.look.hat.s || b.look.ears) ? 0.33 : 0.21), b.head.position.z);
        if (b.fig.tick) b.fig.tick(now / 1000);

        for (let i = 0; i < 2; i++) {
          const h = b.hands[i];
          const on = i === 0 ? b.hasL : b.hasR;
          let tp = i === 0 ? b.lp : b.rp, tq = i === 0 ? b.lq : b.rq; if (sit) { tp = _st.copy(tp).sub(b.hp).applyQuaternion(_si).add(b.head.position); tq = _sh.copy(_si).multiply(tq); }
          if (on) {
            if (!h.visible) { h.visible = true; h.position.copy(tp); h.quaternion.copy(tq); }
            h.position.lerp(tp, kp);
            h.quaternion.slerp(tq, kr);
            if (b.curl) h.curl(b.curl[i * 2], b.curl[i * 2 + 1], b.thumbs ? b.thumbs[i] : null);
          }
          /* a hand that stopped reporting fades instead of freezing */
          const want = on ? 1 : 0;
          h.userData.fade += (want - h.userData.fade) * (1 - Math.exp(-7 * dt));
          const o = h.userData.fade;
          for (const m of h.userData.skin) { m.opacity = o; m.transparent = o < 0.995; }
          if (o < 0.01) h.visible = false; else h.visible = true;
        }

        /* a realistic person: the whole body is theirs, hands and all */
        if (b.person) {
          b.head.visible = b.torso.visible = false; b.ring.visible = false;
          const w = b.hands.map((h, i) => h.userData.fade > .3 ? h.localToWorld(_wr[i].set(0, 0, .09)).clone() : null);
          for (const h of b.hands) h.visible = false;
          b.person.drive(b.head.position, b.head.quaternion, w[0], w[1], dt, b.ride ? b.head.position.y - (b.ride.k === 'velo' ? 1.5 : 1.12) : gy);
          b.tag.position.y = b.person.top + .1;
        } else
        /* arms reach for the hands */
        if (b.fig.arms) {
          const w = b.hands.map(h => h.visible && h.userData.fade > .3 ? h.localToWorld(_wr[h === b.hands[0] ? 0 : 1].set(0, 0, .09)) : null);
          b.fig.arms(w[0], w[1]);
        }

        /* the halo breathes while they are speaking and settles when they stop */
        const talking = b.voice > 0.05 ? b.voice : 0;
        const since = (now - b.lastHeard) / 1000;
        const want = talking > 0 ? Math.min(1, 0.35 + talking * 1.6) : (since < 0.4 ? 0.25 : 0);
        b.halo.material.opacity += (want - b.halo.material.opacity) * (1 - Math.exp(-10 * dt));
        const s = 1 + b.halo.material.opacity * 0.09;
        b.halo.scale.set(s, s, 1);

        b.fresh = false; if (sit) { b.g.position.copy(_sp); b.g.quaternion.copy(_sq); }
      }
    },
  };
  return api;
}
