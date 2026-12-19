import { sound } from './sound.js';
/* =========================================================================
   VOICE — talking in the room.
   =========================================================================

   Audio never touches the Mac Mini. The relay passes the handshake and then
   gets out of the way: each pair of headsets opens a direct connection and
   the sound goes straight between them. Fewer hops, less delay, and no
   recording of anybody's conversation sitting on a server.

   A voice is placed where its owner is standing. Turn your head and they
   move across your ears, which is most of what makes a shared room feel like
   a room rather than a conference call.

   Two things that are easy to get wrong and are handled here:

   • Who offers. If both ends offer at once the handshake collides. The peer
     with the smaller id offers and the other waits — no negotiation needed
     to agree on that, both sides can work it out alone.

   • Who is ready. A microphone is only opened when somebody presses for it,
     so one of you is always ready before the other, and an offer sent to
     somebody who has not pressed yet has nowhere to go. Whoever presses
     says so, and the side that is meant to offer offers then. Without this
     the second person to unmute never gets a line and neither of you can
     see why: both ends look connected and neither can hear anything.

   • The silent stream. A remote track routed only into Web Audio often never
     plays in Chromium; the stream has to be attached to an audio element as
     well to start pulling frames. The element is muted and the sound is
     heard through the panner. Dropping that line costs you an hour.
   ========================================================================= */

const ICE = {
  iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] }],
};

/* A voice is clear close up and gone by the far wall. */
const PAN = { refDistance: 1.2, maxDistance: 40, rolloffFactor: 2.2, distanceModel: 'exponential' };   /* close = clear; across the room = a murmur, so two corners can each hold a conversation */

export function makeVoice({ net, avatars, onStatus = () => {}, allow = () => true } = {}) {
  /* only the people standing in the same space as you */
  const near = () => [...net.peers.keys()].filter(id => allow(id));
  let ctx = null, mine = null, gate = null, want = false;
  const pears = new Map();       /* peer id -> { pc, el, src, pan, meter, data } */
  const level = new Float32Array(128);

  const v = {
    on: false,
    muted: false,
    status: 'off',
    error: '',
    get talking() { return v.on && !v.muted; },
  };

  const say = s => { v.status = s; onStatus(s, v); };

  const audio = () => {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' });
      gate = ctx.createGain();
      gate.gain.value = 1;
      gate.connect(ctx.destination);
    }
    return ctx;
  };

  /* ---- the microphone ---------------------------------------------- */

  async function open() {
    if (mine) return mine;
    sound.mic(true);
    try {
      mine = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,       /* a headset speaker feeding its own mic
                                           is the whole reason a shared room
                                           howls; leave these on */
          noiseSuppression: true,
          autoGainControl: true,
          channelCount: 1,
        },
        video: false,
      });
      return mine;
    } catch (e) {
      sound.mic(false);
      v.error = e && e.name === 'NotAllowedError'
        ? 'The headset did not give the page a microphone.'
        : 'No microphone: ' + (e && e.message ? e.message : e);
      say('nomic');
      return null;
    }
  }

  /* ---- one peer ------------------------------------------------------ */

  function peer(id) {
    if (pears.has(id)) return pears.get(id);

    const pc = new RTCPeerConnection(ICE);
    const p = { pc, el: null, src: null, pan: null, meter: null, polite: net.id > id, making: false };
    pears.set(id, p);

    if (mine) for (const track of mine.getTracks()) pc.addTrack(track, mine);

    pc.onicecandidate = e => { if (e.candidate) net.sig(id, { ice: e.candidate }); };

    pc.ontrack = e => {
      const stream = e.streams[0] || new MediaStream([e.track]);

      /* the line that makes it audible at all — see the note at the top */
      const el = new Audio();
      el.srcObject = stream;
      el.muted = true;
      el.autoplay = true;
      el.play().catch(() => {});
      p.el = el;

      const c = audio();
      p.src = c.createMediaStreamSource(stream);
      p.pan = c.createPanner();
      Object.assign(p.pan, { panningModel: 'HRTF', ...PAN });
      p.meter = c.createAnalyser();
      p.meter.fftSize = 256;
      p.src.connect(p.pan);
      p.pan.connect(gate);
      p.src.connect(p.meter);
      say('talking');
    };

    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'failed') {
        /* a NAT the handshake could not get through: try once more fresh */
        drop(id);
        if (want && net.peers.has(id) && allow(id)) setTimeout(() => greet(id), 800);
      }
    };

    return p;
  }

  async function greet(id, fresh) {
    if (!want || id === net.id || !allow(id)) return;
    /* only one side offers, so the two never collide */
    if (!(net.id < id)) return;
    if (fresh) drop(id);
    const p = peer(id);
    try {
      p.making = true;
      const offer = await p.pc.createOffer({ offerToReceiveAudio: true });
      await p.pc.setLocalDescription(offer);
      net.sig(id, { sdp: p.pc.localDescription });
    } catch (e) { console.warn('voice offer', e); }
    finally { p.making = false; }
  }

  async function heard(from, d) {
    if (!want || !d || !allow(from)) return;
    /* "my microphone is open now" — the cue for whichever of us is meant to
       offer to go ahead and do it, from a clean connection. */
    if (d.hello) { greet(from, true); return; }
    const p = peer(from);
    try {
      if (d.sdp) {
        await p.pc.setRemoteDescription(d.sdp);
        if (d.sdp.type === 'offer') {
          const answer = await p.pc.createAnswer();
          await p.pc.setLocalDescription(answer);
          net.sig(from, { sdp: p.pc.localDescription });
        }
      } else if (d.ice) {
        await p.pc.addIceCandidate(d.ice).catch(() => {});
      }
    } catch (e) { console.warn('voice signal', e); }
  }

  function drop(id) {
    const p = pears.get(id);
    if (!p) return;
    try { p.pc.close(); } catch {}
    if (p.el) { try { p.el.pause(); p.el.srcObject = null; } catch {} }
    for (const n of [p.src, p.pan, p.meter]) { try { n && n.disconnect(); } catch {} }
    pears.delete(id);
    if (!pears.size && v.on) say('alone');
  }

  /* ---- what the room calls -------------------------------------------- */

  /* Hear the others without a microphone of your own. The lines are set
     up at once; the sound starts the first time the page is touched, which
     is when a browser lets audio play. */
  v.listen = () => {
    if (want) return;
    want = true;
    audio();
    const wake = () => { if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {}); for (const p of pears.values()) if (p.el) p.el.play().catch(() => {}); };
    ['pointerdown', 'keydown', 'touchend'].forEach(e => addEventListener(e, wake, { capture: true, passive: true }));
    for (const id of near()) { net.sig(id, { hello: 1 }); greet(id); }
  };

  v.start = async quiet => {
    if (v.on) return true;
    /* nobody here yet, on a phone: ready to talk, but the microphone stays shut until somebody comes
       (opening and closing it at the door put the iPhone's whole sound to sleep) */
    if (quiet) { audio(); if (ctx.state !== 'running') ctx.resume().catch(() => {}); want = true; v.on = true; v.resting = true; say('alone'); return true; }
    say('asking');
    const s = await open();
    if (!s) return false;
    audio();
    if (ctx.state === 'suspended') await ctx.resume().catch(() => {});
    want = true;
    v.on = true;
    say(near().length ? 'talking' : 'alone');
    /* the lines that were listening only have no track of ours on them:
       start each one fresh, whichever side is meant to offer */
    for (const id of near()) {
      drop(id);
      net.sig(id, { hello: 1 });     /* tell them to offer again, if it is theirs to */
      greet(id);                     /* and offer, if it is ours */
    }
    return true;
  };

  v._bytes = async () => { let n = 0; for (const { pc } of pears.values()) (await pc.getStats()).forEach(r => { if (r.type === 'inbound-rtp' && r.kind === 'audio') n += r.bytesReceived || 0; }); return n; };
  v.open = open;                     /* the same microphone, for a phone call */

  v.stop = () => {
    want = false;
    v.listening = false;
    v.on = false;
    for (const id of [...pears.keys()]) drop(id);
    if (mine) { for (const t of mine.getTracks()) t.stop(); mine = null; }
    sound.mic(false);
    say('off');
  };

  /* Nobody to talk to: on a phone the microphone is put down, or the phone thinks it is in a call and
     will not let its volume go to nothing. It is picked up again the moment somebody is there. */
  v.resting = false;
  v.rest = () => { if (!v.on || !mine || v.resting) return; for (const t of mine.getTracks()) t.stop(); mine = null; v.resting = true; sound.mic(false); };
  v.rouse = async () => { if (!v.resting) return; v.resting = false; if (!await open()) return; for (const t of mine.getAudioTracks()) t.enabled = !v.muted; for (const id of near()) { drop(id); net.sig(id, { hello: 1 }); greet(id); } };

  v.mute = on => {
    v.muted = on === undefined ? !v.muted : !!on;
    if (mine) for (const t of mine.getAudioTracks()) t.enabled = !v.muted;
    return v.muted;
  };

  /* somebody new walked in */
  v.met = id => { if (want && allow(id) && !pears.has(id)) { net.sig(id, { hello: 1 }); greet(id); } };
  /* After a move: hang up on everybody who is not in this space any more,
     and ring the ones who are. */
  v.sync = () => {
    for (const id of [...pears.keys()]) if (!net.peers.has(id) || !allow(id)) drop(id);
    for (const id of near()) v.met(id);
  };
  v.lost = id => drop(id);
  v.signal = m => heard(m.from, m.d);

  /* Called every frame. Moves each voice to its body and reads how loud it
     is, so the ring round their head can answer. */
  v.update = (camera, bodies) => {
    if (!ctx || !pears.size) return;
    const L = ctx.listener;
    const t = ctx.currentTime;
    /* The ear is read straight off the camera's world matrix: columns 1 and
       3 are up and forward, the last column is where it is. Nothing in here
       needs three.js, which keeps the voice independent of the renderer. */
    const m = camera.matrixWorld.elements;
    const px = m[12], py = m[13], pz = m[14];
    /* the newer properties where they exist, the old setters where they do not */
    if (L.positionX) {
      L.positionX.setValueAtTime(px, t); L.positionY.setValueAtTime(py, t); L.positionZ.setValueAtTime(pz, t);
    } else if (L.setPosition) L.setPosition(px, py, pz);

    /* three's camera looks down -Z; the listener wants that as forward */
    if (L.forwardX) {
      L.forwardX.setValueAtTime(-m[8], t); L.forwardY.setValueAtTime(-m[9], t); L.forwardZ.setValueAtTime(-m[10], t);
      L.upX.setValueAtTime(m[4], t); L.upY.setValueAtTime(m[5], t); L.upZ.setValueAtTime(m[6], t);
    } else if (L.setOrientation) L.setOrientation(-m[8], -m[9], -m[10], m[4], m[5], m[6]);

    for (const [id, p] of pears) {
      if (!p.pan) continue;
      const at = bodies && bodies(id);
      if (at) {
        if (p.pan.positionX) {
          p.pan.positionX.setValueAtTime(at.x, t);
          p.pan.positionY.setValueAtTime(at.y, t);
          p.pan.positionZ.setValueAtTime(at.z, t);
        } else if (p.pan.setPosition) p.pan.setPosition(at.x, at.y, at.z);
      }
      if (p.meter && avatars) {
        p.meter.getFloatTimeDomainData(level);
        let peak = 0;
        for (let i = 0; i < level.length; i++) { const a = level[i] < 0 ? -level[i] : level[i]; if (a > peak) peak = a; }
        avatars.voice(id, Math.min(1, peak * 2.4));
      }
    }
  };

  v.resume = () => { if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {}); };
  v.peers = () => [...pears.keys()];

  /* How each line is actually doing. A connection that exists and a voice
     you can hear are different things: this asks the connection itself how
     much audio has arrived and how long the round trip is, which is what
     tells you whether somebody has gone quiet or gone away. */
  v.stats = async () => {
    const out = [];
    for (const [id, p] of pears) {
      const row = { id, state: p.pc.connectionState, bytes: 0, lost: 0, rtt: null, jitter: null };
      try {
        const stats = await p.pc.getStats();
        stats.forEach(r => {
          if (r.type === 'inbound-rtp' && r.kind === 'audio') {
            row.bytes = r.bytesReceived || 0;
            row.lost = r.packetsLost || 0;
            row.jitter = r.jitter ?? null;
          }
          if (r.type === 'candidate-pair' && r.state === 'succeeded' && r.currentRoundTripTime != null) {
            row.rtt = Math.round(r.currentRoundTripTime * 1000);
          }
        });
      } catch {}
      out.push(row);
    }
    return out;
  };

  return v;
}
