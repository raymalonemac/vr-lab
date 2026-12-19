/* ---------------------------------------------------------------------------
   WHAT THE OTHERS ARE RIDING — each friend in the street says which machine
   they are in, which way it points and how it leans (company.js sends it with
   the pose); here one of the same kind is put under them.

   A ride travels as one number: kind + heading × 100 + lean × 100000.
   --------------------------------------------------------------------------- */
import { craft } from './craft-models.js';
import { CRAFT } from './city-craft.js';
import { PHONE } from './lean.js';
export const RIDES = ['', 'drone', 'auto', 'velo', ...Object.keys(CRAFT)];
const T2 = Math.PI * 2;
export const rideCode = r => { const k = r ? RIDES.indexOf(r.k) : 0; return k > 0 ? k + Math.round((((r.yaw % T2) + T2) % T2) / T2 * 999) * 100 + Math.round(Math.max(0, Math.min(1, (r.roll || 0) / 2 + .5)) * 20) * 100000 : 0; };
export const rideOf = n => { n = Math.floor(n || 0); const k = RIDES[n % 100]; return k ? { k, yaw: Math.floor(n / 100) % 1000 / 999 * T2, roll: (Math.floor(n / 100000) % 100 / 20 - .5) * 2 } : null; };

export function cityRiders(K) {
  const { THREE, group, ticks, heads, C, low, parts } = K, make = craft(THREE, { lite: low || PHONE, ENV: K.ENV }), pool = new Map(), MAX = low ? 4 : 10;
  const spin = { avion: 60, biplan: 60, helico: 24 };
  const build = k => { const g = new THREE.Group(), tilt = new THREE.Group(); g.add(tilt); group.add(g); let eye = [0, 1.55, 0], parts2 = null;
    if (k === 'auto' || k === 'velo') { const m = k === 'auto' ? parts.car && parts.car.model : parts.bike && parts.bike.model; if (m) tilt.add(m()); eye = k === 'auto' ? [-.42, 1.55, .3] : [0, 1.6, .34]; }
    else { const o = make(CRAFT[k].m); tilt.add(o.g); eye = o.seat; parts2 = o; for (const d of o.disc || []) d.visible = true; for (const p of o.spin || []) p.visible = o.axis === 'y'; }
    g.traverse(o => { o.raycast = () => {}; }); return { g, tilt, eye, o: parts2, k, used: 0, yaw: 0, roll: 0 }; };
  let n = 0;
  ticks.push((t, dt) => { const hs = heads ? heads() : []; n++; let c = 0;
    for (const h of hs) { const r = h && h.ride; if (!r || r.k === 'drone' || c >= MAX) continue; c++; const L = pool.get(r.k) || pool.set(r.k, []).get(r.k); let m = L.find(q => q.used === n - 1 && q.id === h.id) || L.find(q => q.used < n - 1); if (!m) L.push(m = build(r.k));
      if (m.used < n - 1) { m.yaw = r.yaw; m.roll = r.roll; } m.used = n; m.id = h.id; const e = 1 - Math.exp(-dt * 8), d = Math.atan2(Math.sin(r.yaw - m.yaw), Math.cos(r.yaw - m.yaw)); m.yaw += d * e; m.roll += (r.roll - m.roll) * e;
      const s = Math.sin(m.yaw), co = Math.cos(m.yaw), [ex, ey, ez] = m.eye; m.g.visible = true; m.g.position.set(h.x - ex * co - ez * s, h.y - ey, h.z + ex * s - ez * co); m.g.rotation.y = m.yaw; m.tilt.rotation.z = m.roll; const o = m.o; if (o && spin[m.k]) { for (const p of o.spin) p.rotation[o.axis] += dt * spin[m.k]; if (o.tail) o.tail.rotation.x += dt * 50; } }
    for (const L of pool.values()) for (const m of L) if (m.used !== n) m.g.visible = false; });
  return {};
}
