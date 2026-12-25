/* ---------------------------------------------------------------------------
   A RIDE TAKEN TOGETHER (Dec 25, 2026, Ray asked for it) — both coasters.
   The first press of the green button seats you in front and the train waits
   thirty seconds; whoever presses meanwhile sits down beside you, then in the
   row behind, and so on. (Nobody else in town: nobody to wait for, it goes.)
   Each has a red button of their own, and leaving only takes yourself off.

   There is no chief and nothing is kept on the relay: each rider says every
   second which seat they are in and how long before it leaves, or since it
   left ('ct:<ride>', passed on as it is). Who has not been heard for five
   seconds is off the train. Every page moves its own train by its own clock
   and sits the others in it, so nobody ever trails behind their seat.

     const G = rideGroup(K, { k, seats: [{ c: car, x, y, z }…], cars })
     G.join() → seat or -1   G.leave()   G.follow(v, id)   G.tick(now) → 'idle' | 'wait' | 'run'   G.place()
   --------------------------------------------------------------------------- */
export const WAIT = 30000;
export function rideGroup(K, { k, seats, cars, onRun = () => {}, onIdle = () => {} }) {
  const { THREE } = K, uid = Math.random().toString(36).slice(2, 10), R = new Map(), sat = new Set(), S = new THREE.Vector3(1, 1, 1), sc = new THREE.Vector3();
  let me = -1, phase = 'idle', go = 0, since = 0, told = 0; const now = () => performance.now();
  const send = v => { if (K.act) K.act('ct:' + k, { u: uid, ...v }); }, tell = () => { told = now(); if (me >= 0) send(phase === 'run' ? { s: me, r: Math.round(now() - since) } : { s: me, w: Math.max(0, Math.round(go - now())) }); };
  const free = () => { const t = new Set([...R.values()].map(r => r.s)); for (let i = 0; i < seats.length; i++) if (!t.has(i)) return i; return -1; };
  const run = ago => { phase = 'run'; since = now() - ago; onRun(ago / 1000); }, rest = () => { if (phase === 'idle') return; phase = 'idle'; onIdle(); };
  const G = { get me() { return me; }, get phase() { return phase; }, get left() { return Math.max(0, Math.ceil((go - now()) / 1000)); }, get n() { return R.size + (me >= 0 ? 1 : 0); }, R,
    join() { if (me >= 0 || phase === 'run') return -1; const s = free(); if (s < 0) return -1; me = s; if (phase === 'idle') { phase = 'wait'; go = now() + ((K.heads ? K.heads().length : 0) + R.size > 0 ? WAIT : 0); } tell(); return me; },
    leave() { if (me < 0) return; me = -1; send({ x: 1 }); if (!R.size) rest(); },
    follow(v, id) { if (!v || typeof v !== 'object' || typeof v.u !== 'string' || v.u.length > 12 || v.u === uid || id == null) return; if (v.x) { R.delete(id); if (!R.size && me < 0) rest(); return; }
      const s = v.s, w = v.w, r = v.r; if (!Number.isInteger(s) || s < 0 || s >= seats.length || (!R.has(id) && R.size >= seats.length)) return; const T = now();
      if (Number.isFinite(w)) { if (phase === 'run') { if (me >= 0 || R.size) return; phase = 'idle'; } const g = T + Math.max(0, Math.min(WAIT, w)); if (phase === 'idle') { phase = 'wait'; go = g; } else go = Math.min(go, g); }
      else if (Number.isFinite(r) && r >= 0 && r < 6e5) { if (phase !== 'run') { if (phase === 'wait' && me >= 0 && r > 5000) return; run(r); } } else return;
      R.set(id, { s, u: v.u, at: T }); if (me === s && v.u < uid) { me = -1; me = free(); tell(); } },   /* two on the same seat at the same moment: the same one of them moves over, on both pages */
    tick() { const T = now(); for (const [id, r] of R) if (T - r.at > 5000) R.delete(id); if (me < 0 && !R.size) rest(); if (phase === 'wait' && T >= go) { run(0); tell(); } if (me >= 0 && T - told > 1000) tell(); return phase; },
    /* the others, sat in their places: their whole body goes with the car, upside down too */
    place() { if (!K.sitBody) return; for (const id of sat) if (!R.has(id)) { sat.delete(id); K.sitBody(id, null); } for (const [id, r] of R) { const q = seats[r.s], g = K.sitBody(id, q); if (!g) continue; sat.add(id); cars[q.c].matrix.decompose(g.position, g.quaternion, sc); g.scale.copy(S); } } };
  return G;
}

/* what the train is up to, written on a board: by the green button, and before those already seated */
export function rideBoard(K, G, at) {
  const { THREE, group } = K, c = document.createElement('canvas'); c.width = 640; c.height = 256; const g = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.MeshBasicMaterial({ map: t, toneMapped: false }), bk = new THREE.MeshStandardMaterial({ color: '#16406a', roughness: .7 }), F = '"Avenir Next", "Helvetica Neue", Arial, sans-serif'; let was = '';
  const L = at.map(([x, y, z, yaw, w]) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, w * .4), m), b = new THREE.Mesh(o.geometry, bk); b.rotation.y = Math.PI; b.position.z = -.01; o.add(b); o.position.set(x, y, z); o.rotation.y = yaw; o.visible = false; o.raycast = b.raycast = () => {}; o.name = 'ride-board'; group.add(o); return o; });
  return () => { const p = G.phase, on = p === 'run' || (p === 'wait' && G.left > 0), k = !on ? '' : p + (p === 'wait' ? G.left : '') + '/' + G.n + '/' + (G.me >= 0); for (const o of L) o.visible = on; if (k === was || !on) return; was = k;
    g.fillStyle = '#f4fbff'; g.fillRect(0, 0, 640, 256); g.lineWidth = 16; g.strokeStyle = '#16406a'; g.strokeRect(8, 8, 624, 240); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = p === 'wait' ? '#1f7a4e' : '#16406a'; g.font = '800 72px ' + F; g.fillText(p === 'wait' ? `Départ dans ${G.left} s` : 'Le train est parti', 320, 86, 580);
    g.fillStyle = '#1c1c20'; g.font = '600 42px ' + F; g.fillText(p === 'wait' ? (G.me >= 0 ? `À bord : ${G.n}` : 'Appuie sur le bouton vert pour monter') : 'Il revient bientôt', 320, 176, 580); t.needsUpdate = true; };
}
