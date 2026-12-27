/* =========================================================================
   COMPANY — other people in the lab.
   =========================================================================

   One object the room can ignore. It joins the relay, puts bodies in the
   room, carries whatever the current space is doing to everybody else, and
   opens a voice line. If the relay turns it away — or there is no address to
   try — it goes inert and nothing changes: VR LAB stays a place you visit
   alone.

   The room only has to do four things with it:

       company.update(dt)         every frame
       company.goto(spaceId)      when you walk into a space or back out
       company.share(key, state)  when the space changes what it is doing
       company.mic()              toggle the microphone

   Everything else — who is here, whose turn it is to offer a connection,
   what to do when the wifi drops — happens in here.

   Poses are sent in world coordinates, not rig coordinates. Two headsets
   place their rigs differently for the same spot, so the rig is private and
   the world is the only frame both agree on.
   ========================================================================= */

import { connect, readInvite, myName, setMyName } from './net.js';
import { loadLook } from './avatar-room.js';
import { readPerson, canOff } from './my-person.js';
import { makeAvatars } from './avatars.js';
import { rideCode } from './city-riders.js';
export { makeHand } from './avatars.js';
import { makeVoice } from './voice.js';

const DEAD = {
  live: false, status: 'solo', peers: 0, master: () => null, names: () => [], voiceOn: false, muted: true,
  update() {}, enter() {}, goto() {}, share() {}, act() {}, mic() { return true; },
  startVoice: async () => false, stopVoice() {}, leave() {}, who: () => '', invite: null,
  setLook() {}, saveLook: async () => ({ ok: false, why: 'Pas de connexion au Mac mini.' }), loadLook: async () => ({ ok: false, why: 'Pas de connexion au Mac mini.' }),
};

/* the thumb is down when it touches the stick, a face button or the thumb rest */
export const thumbDown = b => !!b && [3, 4, 5, 6].some(i => b[i] && (b[i].touched || b[i].pressed));

/* your realistic person (the dressing room keeps it in 'vrlab.person') rides inside the look */
let worldOf = () => null;   /* Ray's season and hour, in his look only */
const withPerson = L => { const p = readPerson(), w = worldOf(); if (p) { if (canOff()) p.nocan = 1; else delete p.nocan; }   /* Ray's can put down: the others' machines leave it out of his hand */ return { ...L, ...(p ? { person: p } : {}), ...(w ? { world: w } : {}) }; };

export function makeCompany({
  THREE, scene, camera, controllers = [], theme = {}, low = false,
  riding = null, seatAt = null, onState = () => {}, onAct = () => {}, onChange = () => {},
  space = () => 'lab',
  world = () => null,
  floorAt = () => 0,   /* the height of the ground at (x, z), where there are hills */
  /* for a guest on a phone or a computer: is the finger or button down, and where is it pointing */
  pressing = () => false, aim = null,
} = {}) {
  worldOf = world;
  const invite = readInvite();
  if (!invite) return DEAD;

  const avatars = makeAvatars({ THREE, parent: scene, theme, low, floorAt });

  const co = {
    live: true,
    invite,
    status: 'connecting',
    get peers() { return net ? near() : 0; },
    /* who came first into the room I am in: him, or me; null when nobody can say */
    master: () => net && net.room === net.space && net.lead && (net.lead === net.id || visible(net.lead)) ? net.lead : null,
    names: () => avatars.names(),
    spots: () => avatars.spots(),
    voiceOn: false,
    muted: false,
    get _voice() { return voice; },
    onPhone: {},             /* the phone (phone.js) listens here */
  };

  /* ---- the marker on your own left hand -------------------------------- */
  /* You can see at a glance whether you are live, the same way you can see
     the mute light on a desk mic. It rides the controller, so it is never
     somewhere you have to go and look for. */
  const lamp = new THREE.Mesh(
    new THREE.TorusGeometry(0.030, 0.0055, 8, 24),
    new THREE.MeshBasicMaterial({ color: 0x14a394, transparent: true, opacity: 0 })
  );
  lamp.rotation.x = Math.PI / 2.35;
  lamp.position.set(0, 0.004, 0.052);
  let lampOn = null;
  const putLamp = () => {
    const left = controllers.find(c => c.userData.handedness === 'left');
    if (left && lampOn !== left) { left.add(lamp); lampOn = left; }
  };

  /* ---- the connection -------------------------------------------------- */

  let voice = null;

  /* ---- one space at a time ------------------------------------------- */
  /* You are in exactly one place: the lab or one space. Only the people in
     that same place are drawn, and only their voices reach you. The relay
     sorts people into rooms; on top of that, each page says where it is
     whenever the relay could not move it (an older relay that does not know
     the space), so nobody is ever left standing in two places at once. */
  const where = new Map();          /* peer id -> the space they said they are in */
  const worn = new Map();           /* peer id -> the look their body was last dressed in */
  let told = null;                  /* the space I last announced, if I had to */
  let tellTimer = 0;
  const placeOf = id => where.get(id) || (net && net.room) || 'lab';
  const visible = id => !!net && net.space !== 'detente' && placeOf(id) === net.space;   /* the relaxation room: everybody has it to themselves */
  const near = () => { let n = 0; for (const id of net.peers.keys()) if (visible(id)) n++; return n; };

  /* bring the bodies and voices in line with who is here */
  const sync = () => {
    for (const [id, p] of net.peers) {
      if (visible(id)) { avatars.add(id, p.name, p.cc); if (p.look && avatars.lookRef(id) !== p.look) { worn.set(id, p.look); avatars.look(id, p.look); } }
      else { avatars.remove(id); worn.delete(id); }
    }
    if (voice) voice.sync();
    onChange(co);
  };

  /* Say where I am, if the relay's own rooms do not already say it. */
  const tell = () => {
    clearTimeout(tellTimer);
    if (!net || co.status !== 'in') return;
    if (net.room !== net.space || (told && told !== net.space)) {
      told = net.space;
      net.act('@where', net.space);
    }
  };

  const net = connect({
    invite,
    name: myName(),
    space: space(),
    look: withPerson(loadLook()),
    on: {
      status(s) { co.status = s; onChange(co); },

      /* everybody hears the room from the start; only talking needs the mic */
      welcome() { co.status = 'in'; if (voice) voice.listen(); onChange(co); },

      denied(why) { co.status = 'denied'; co.why = why; onChange(co); },

      here(m) {
        /* a fresh room from the relay: whatever anybody said before is over */
        where.clear(); told = null;
        avatars.clear(); worn.clear();
        sync();
        tell();
        if (m.state != null && net.room === net.space) onState(m.state, m.by, m.space);
        onChange(co);
      },

      join(m) {
        where.delete(m.id);
        if (told) net.act('@where', net.space);   /* the newcomer needs to know too */
        sync();
      },

      left(id) {
        where.delete(id);
        avatars.remove(id); worn.delete(id);
        if (voice) voice.lost(id);
        onChange(co);
      },

      renamed(m) { avatars.rename(m.id, m.name); onChange(co); },

      look(m) { sync(); },
      lead() { onChange(co); },

      poses(list) { avatars.poses(list); },

      state(m) { if (visible(m.from)) onState(m.v, m.from, m.k); },

      act(m) {
        if (m.a === '@where') {
          if (typeof m.v === 'string') where.set(m.from, m.v);
          sync();
          return;
        }
        if (visible(m.from)) onAct(m.a, m.v, m.from);
      },

      sig(m) { if (voice) voice.signal(m); },
      folk(l) { co.onPhone.folk && co.onPhone.folk(l); co.onFolk && co.onFolk(l); }, text(m) { co.onPhone.text && co.onPhone.text(m); }, call(m) { co.onPhone.call && co.onPhone.call(m); }, acc(m) { co.onPhone.acc && co.onPhone.acc(m); co.onAcc && co.onAcc(m); if (m.k === 'kept' && co.onKept) co.onKept(m); },
    },
  });

  voice = makeVoice({
    net, avatars, allow: id => visible(id),
    onStatus(s) { co.voiceStatus = s; onChange(co); },
  });

  /* ---- sending your own body ------------------------------------------- */

  const _p = new THREE.Vector3();
  const _q = new THREE.Quaternion();
  const _s = new THREE.Vector3();
  const pose = new Array(7);

  const read = obj => {
    obj.matrixWorld.decompose(_p, _q, _s);
    pose[0] = _p.x; pose[1] = _p.y; pose[2] = _p.z;
    pose[3] = _q.x; pose[4] = _q.y; pose[5] = _q.z; pose[6] = _q.w;
    return pose.slice();
  };

  /* Which body a voice should come out of. The avatar's head has already
     been eased into place, so the sound follows the picture rather than the
     packet — otherwise a voice arrives a frame before the face does. */
  const _at = new THREE.Vector3();
  const bodyAt = id => {
    const g = avatars.group.getObjectByName('visitor:' + id);
    return g && g.children[0] ? g.children[0].getWorldPosition(_at) : null;
  };

  const TOUCH = matchMedia('(pointer: coarse)').matches; let alone = 0;
  let fakeT = 0, fakeReach = 0;
  const _fp = new THREE.Vector3(), _fq = new THREE.Quaternion(), _fe = new THREE.Euler();
  const fake = (x, y, z, k) => {
    _fp.set(x, y, z).applyMatrix4(camera.matrixWorld);
    camera.getWorldQuaternion(_fq);
    /* level with the floor, the way an arm hangs, tipping forward as it reaches */
    _fe.setFromQuaternion(_fq, 'YXZ'); _fe.x = -0.9 + k * 0.9; _fe.z = 0;
    _fq.setFromEuler(_fe);
    return [_fp.x, _fp.y, _fp.z, _fq.x, _fq.y, _fq.z, _fq.w];
  };

  co.update = dt => {
    putLamp();

    if (near()) {
      const hands = { l: null, r: null };
      let code = 0, thumbs = 0;
      for (const c of controllers) {
        if (!c.userData.handedness || !c.visible) continue;
        const L = c.userData.handedness === 'left';
        hands[L ? 'l' : 'r'] = read(c);
        const gp = c.userData.src && c.userData.src.gamepad, b = gp ? gp.buttons : [];
        const q = v => Math.max(0, Math.min(9, Math.round((v || 0) * 9)));
        const gr = q(b[1] && b[1].value), tr = q(b[0] && b[0].value);
        code += L ? gr * 1000 + tr * 100 : gr * 10 + tr;
        thumbs |= thumbDown(b) ? (L ? 2 : 1) : 0;
      }
      code += (thumbs + 1) * 10000;   /* thumbs: 10000s digit, 1 + (left folded ×2 + right folded) */
      /* No controllers (a phone, a computer): give them hands anyway, at
         their sides and swinging a little, the right one reaching out to
         whatever they press, so the others see somebody alive. */
      if (!hands.l && !hands.r) {
        fakeT += dt;
        camera.updateMatrixWorld();
        const sw = Math.sin(fakeT * 1.7) * 0.025;
        hands.l = fake(-0.24, -0.46 + sw, -0.12, 0);
        const reach = pressing() ? 1 : 0;
        fakeReach += (reach - fakeReach) * Math.min(1, dt * 10);
        hands.r = fake(0.24 - fakeReach * 0.12, -0.46 - sw + fakeReach * 0.26, -0.12 - fakeReach * 0.38, fakeReach);
      }
      if (fakeReach !== undefined && !controllers.some(c => c.userData.handedness && c.visible)) code = Math.round(fakeReach * 9) * 10;
      const hp = read(camera), at = seatAt && seatAt(); if (at) { const d = [0, 1, 2].map(i => at[i] - hp[i]); for (const q of [hp, hands.l, hands.r]) if (q) for (let i = 0; i < 3; i++) q[i] += d[i]; }   /* looking from behind their own aeroplane, the others still see them in its seat */
      net.pose(hp, hands.l, hands.r, code + 100000 + (riding ? rideCode(riding()) : 0) * 1000000);
    }

    /* on a phone the microphone is only open while somebody is there, or on the line */
    if (voice && co.voiceOn && TOUCH) { const need = near() > 0 || !!(co.onPhone.busy && co.onPhone.busy()); if (need) { alone = 0; if (voice.resting) voice.rouse(); } else if ((alone += dt) > 2) voice.rest(); }

    avatars.update(dt, camera);
    if (voice) voice.update(camera, bodyAt);

    /* teal while the mic is open, dark while it is muted, invisible when
       there is nobody to talk to */
    const want = !near() ? 0 : (co.voiceOn ? (co.muted ? 0.3 : 1) : 0.14);
    const m = lamp.material;
    m.opacity += (want - m.opacity) * (1 - Math.exp(-8 * dt));
    m.color.setHex(co.voiceOn && !co.muted ? 0x14a394 : 0x6b7280);
  };

  /* ---- what the room asks for ------------------------------------------ */

  co.sees = id => net.peers.has(id) && visible(id);
  co.enter = () => net.enter();
  co.goto = id => {
    net.goto(id);
    /* gone from where I was at once, bodies and voices, before the relay answers */
    sync();
    /* if the relay has not moved me by now, it cannot: say where I am myself */
    clearTimeout(tellTimer);
    tellTimer = setTimeout(() => { tell(); sync(); }, 900);
  };
  co.share = (k, v) => net.state(k, v);
  co.act = (a, v) => net.act(a, v);
  co.rename = n => { setMyName(n); net.rename(n); };
  co.setLook = L => { if (net) net.setLook(withPerson(L || loadLook())); };
  co._peers = () => net ? [...net.peers.values()] : [];
  co.saveLook = (L, code) => net ? net.saveLook(L, code) : Promise.resolve({ ok: false, why: 'Pas de connexion au Mac mini.' });
  co.loadLook = code => net ? net.loadLook(code) : Promise.resolve({ ok: false, why: 'Pas de connexion au Mac mini.' });

  co.startVoice = async () => {
    const ok = await voice.start(TOUCH && !!navigator.audioSession && !near() && !(co.onPhone.busy && co.onPhone.busy()));
    co.voiceOn = ok;
    co.muted = false;
    onChange(co);
    return ok;
  };

  co.stopVoice = () => { voice.stop(); co.voiceOn = false; onChange(co); };

  /* First press opens the microphone — a browser will not hand one over
     without a gesture, so the gesture is the press. After that it mutes. */
  co.mic = async () => {
    if (!co.voiceOn) { await co.startVoice(); return co.muted; }
    co.muted = voice.mute();
    onChange(co);
    return co.muted;
  };

  co.voiceStats = () => voice ? voice.stats() : [];
  co.leave = () => { if (voice) voice.stop(); net.close(); avatars.clear(); };
  co.resume = () => { if (voice) voice.resume(); };

  /* One line for the hint bar. */
  co.who = () => {
    if (co.status === 'denied') return co.why || 'pas sur la liste';
    if (co.status === 'offline' || co.status === 'reconnecting') return 'reconnexion…';
    if (co.status === 'connecting') return 'connexion…';
    const n = avatars.names();
    if (!n.length) return 'tu es seul ici';
    if (n.length === 1) return n[0] + ' est ici';
    if (n.length === 2) return n[0] + ' et ' + n[1] + ' sont ici';
    return n.slice(0, -1).join(', ') + ' et ' + n[n.length - 1] + ' sont ici';
  };

  co.avatars = avatars;
  co.net = net;
  co.voice = voice;
  return co;
}
