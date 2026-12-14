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
import { makeAvatars } from './avatars.js';
import { makeVoice } from './voice.js';

const DEAD = {
  live: false, status: 'solo', peers: 0, names: () => [], voiceOn: false, muted: true,
  update() {}, goto() {}, share() {}, act() {}, mic() { return true; },
  startVoice: async () => false, stopVoice() {}, leave() {}, who: () => '', invite: null,
};

export function makeCompany({
  THREE, scene, camera, controllers = [], theme = {},
  onState = () => {}, onAct = () => {}, onChange = () => {},
  space = () => 'lab',
} = {}) {
  const invite = readInvite();
  if (!invite) return DEAD;

  const avatars = makeAvatars({ THREE, parent: scene, theme });

  const co = {
    live: true,
    invite,
    status: 'connecting',
    get peers() { return net ? net.peers.size : 0; },
    names: () => avatars.names(),
    voiceOn: false,
    muted: false,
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

  const net = connect({
    invite,
    name: myName(),
    space: space(),
    on: {
      status(s) { co.status = s; onChange(co); },

      welcome() { co.status = 'in'; onChange(co); },

      denied(why) { co.status = 'denied'; co.why = why; onChange(co); },

      here(m) {
        avatars.clear();
        for (const p of m.peers) avatars.add(p.id, p.name);
        if (m.state != null) onState(m.state, m.by, m.space);
        onChange(co);
      },

      join(m) {
        avatars.add(m.id, m.name);
        if (voice) voice.met(m.id);
        onChange(co);
      },

      left(id) {
        avatars.remove(id);
        if (voice) voice.lost(id);
        onChange(co);
      },

      renamed(m) { avatars.rename(m.id, m.name); onChange(co); },

      poses(list) { avatars.poses(list); },

      state(m) { onState(m.v, m.from, m.k); },

      act(m) { onAct(m.a, m.v, m.from); },

      sig(m) { if (voice) voice.signal(m); },
    },
  });

  voice = makeVoice({
    net, avatars,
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

  co.update = dt => {
    putLamp();

    if (net.peers.size) {
      const hands = { l: null, r: null };
      for (const c of controllers) {
        if (!c.userData.handedness || !c.visible) continue;
        hands[c.userData.handedness === 'left' ? 'l' : 'r'] = read(c);
      }
      net.pose(read(camera), hands.l, hands.r, 0);
    }

    avatars.update(dt, camera);
    if (voice) voice.update(camera, bodyAt);

    /* teal while the mic is open, dark while it is muted, invisible when
       there is nobody to talk to */
    const want = !net.peers.size ? 0 : (co.voiceOn ? (co.muted ? 0.3 : 1) : 0.14);
    const m = lamp.material;
    m.opacity += (want - m.opacity) * (1 - Math.exp(-8 * dt));
    m.color.setHex(co.voiceOn && !co.muted ? 0x14a394 : 0x6b7280);
  };

  /* ---- what the room asks for ------------------------------------------ */

  co.goto = id => net.goto(id);
  co.share = (k, v) => net.state(k, v);
  co.act = (a, v) => net.act(a, v);
  co.rename = n => { setMyName(n); net.rename(n); };

  co.startVoice = async () => {
    const ok = await voice.start();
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

  co.leave = () => { if (voice) voice.stop(); net.close(); avatars.clear(); };
  co.resume = () => { if (voice) voice.resume(); };

  /* One line for the hint bar. */
  co.who = () => {
    if (co.status === 'denied') return co.why || 'not on the list';
    if (co.status === 'offline' || co.status === 'reconnecting') return 'reconnecting…';
    if (co.status === 'connecting') return 'connecting…';
    const n = avatars.names();
    if (!n.length) return 'on your own';
    if (n.length === 1) return n[0] + ' is here';
    if (n.length === 2) return n[0] + ' and ' + n[1] + ' are here';
    return n.slice(0, -1).join(', ') + ' and ' + n[n.length - 1] + ' are here';
  };

  co.avatars = avatars;
  co.net = net;
  co.voice = voice;
  return co;
}
