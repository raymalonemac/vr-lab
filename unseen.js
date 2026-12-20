/* ---------------------------------------------------------------------------
   WHAT NOBODY CAN SEE IS NOT DRAWN. Things made in many copies (bulbs, globes,
   leaves, posts, rocks, pigeons) were all sent to the screen, the whole town's,
   wherever you stood. Here each batch is gone through a few times a second and
   only the copies that count are sent: near enough to fill a pixel or two, and
   not behind you. The house fronts of a side street you cannot look into rest.

   unseen(K)   after the town is built;  .all() puts everything back
   --------------------------------------------------------------------------- */
import { PHONE, OLD, MID } from './lean.js';
export function unseen(K) {
  const { THREE, group, camera, low, C } = K, lite = low || PHONE, MIN = lite ? 2500 : 9000, PX = OLD ? 1 / 170 : MID ? 1 / 280 : lite ? 1 / 420 : 1 / 900;
  const L = [], c = new THREE.Vector3(), f = new THREE.Vector3(), inv = new THREE.Matrix4(), last = new THREE.Vector3(1e9, 0, 0), lf = new THREE.Vector3(); let at = 0, i = 0, born = null, all = false;
  const balls = new Map(), small = r => { if (!balls.has(r)) balls.set(r, OLD ? new THREE.SphereGeometry(r, 7, 5) : new THREE.SphereGeometry(r, 10, 7)); return balls.get(r); };
  const take = () => { const keys = new Set(K.keys || []); group.traverse(m => { if (!m.isInstancedMesh || keys.has(m) || (m.userData && m.userData.onSelect) || m.instanceMatrix.version > 1 || m.instanceMatrix.usage !== THREE.StaticDrawUsage || m.morphTexture) return; const g = m.geometry, n = m.count, t = (g.index || g.attributes.position).count / 3 * n; if (t < MIN || n < 4 || Object.values(g.attributes).some(a => a.isInstancedBufferAttribute)) return;
      if (!g.boundingSphere) g.computeBoundingSphere(); { const q = g.parameters; if (lite && g.type === 'SphereGeometry' && t / n > (OLD ? 60 : 110) && g.index && !g.userData.kept) { const s = m.instanceMatrix.array, big = Math.max(...[0, n >> 2, n >> 1, n - 1].map(k => Math.hypot(s[k * 16], s[k * 16 + 1], s[k * 16 + 2]))) * q.radius; if (big < (OLD ? .3 : .16)) m.geometry = small(q.radius); } } const M = m.instanceMatrix.array.slice(0, n * 16), P = new Float32Array(n * 4), r0 = g.boundingSphere.radius + g.boundingSphere.center.length(); for (let k = 0; k < n; k++) { const o = k * 16; P[k * 4] = M[o + 12]; P[k * 4 + 1] = M[o + 13]; P[k * 4 + 2] = M[o + 14]; P[k * 4 + 3] = r0 * Math.sqrt(Math.max(M[o] ** 2 + M[o + 1] ** 2 + M[o + 2] ** 2, M[o + 4] ** 2 + M[o + 5] ** 2 + M[o + 6] ** 2, M[o + 8] ** 2 + M[o + 9] ** 2 + M[o + 10] ** 2)); }
      if (m.boundingSphere) m.boundingSphere = null; const was = m.frustumCulled; m.frustumCulled = false; L.push({ m, n, M, P, col: m.instanceColor ? m.instanceColor.array.slice(0, n * 3) : null, v: m.instanceMatrix.version, was }); }); };
  const put = q => { const { m, n, M, P, col } = q; if (m.instanceMatrix.version !== q.v) { q.dead = true; return; }   /* somebody moves these: they are left alone */
    m.updateWorldMatrix(true, false); inv.copy(m.matrixWorld).invert(); c.copy(last).applyMatrix4(inv); f.copy(lf).transformDirection(inv); const A = m.instanceMatrix.array, K2 = m.instanceColor && m.instanceColor.array; let w = 0;
    for (let k = 0; k < n; k++) { const x = P[k * 4] - c.x, y = P[k * 4 + 1] - c.y, z = P[k * 4 + 2] - c.z, r = P[k * 4 + 3], d = Math.sqrt(x * x + y * y + z * z); if (!all) { if (r < d * PX) continue; if (d > r + 6 && x * f.x + y * f.y + z * f.z < -.12 * d - r) continue; } const o = k * 16, p = w * 16; for (let j = 0; j < 16; j++) A[p + j] = M[o + j]; if (col && K2) { K2[w * 3] = col[k * 3]; K2[w * 3 + 1] = col[k * 3 + 1]; K2[w * 3 + 2] = col[k * 3 + 2]; } w++; }
    if (w === q.w && q.same === sum(A, w)) return; q.w = w; q.same = sum(A, w); m.count = w; if (w) { const a = m.instanceMatrix; a.clearUpdateRanges(); a.addUpdateRange(0, w * 16); a.needsUpdate = true; q.v = a.version; if (m.instanceColor) { const b = m.instanceColor; b.clearUpdateRanges(); b.addUpdateRange(0, w * 3); b.needsUpdate = true; } } };
  const sum = (A, w) => { let s = 0; for (let k = 0; k < w; k++) s += A[k * 16 + 12] * (k % 7 + 1) + A[k * 16 + 14]; return s; };
  /* the side streets: from the avenue you look into one only when you are near its mouth; from inside one, the others are behind the houses */
  const blocks = (K.parts && K.parts.sides && (OLD || MID ? K.parts.sides.blocks : K.parts.sides.made) || []).filter(b => b.g), Z0 = C ? C.HALF + C.DEPTH : 20, ROOF = 15;
  /* on the old iPad, the window frames of the avenue's own houses too: from sixty metres the painted wall behind them is enough */
  const relief = OLD || MID ? group.children.filter(g => g.name === 'avenue-relief').map(g => { const b = new THREE.Box3().setFromObject(g), q = b.getCenter(new THREE.Vector3()); group.worldToLocal(q); return { g, x: q.x, z: q.z, w: (b.max.x - b.min.x) / 2 }; }) : [];
  const streets = (x, y, z) => { for (const r of relief) r.g.visible = all || Math.hypot(Math.max(0, Math.abs(x - r.x) - r.w), z - r.z) < (OLD ? 48 : 90);
    for (const b of blocks) { const dx = Math.abs(x - b.x), dz = Math.abs(z - b.z), far = Math.hypot(dx, dz); let on = far < (OLD ? 85 : MID ? 130 : lite ? 260 : 420) && !(lite && Math.abs(z) > 98 && Math.sign(z) !== Math.sign(b.z) && y < ROOF); if (on && y < ROOF && Math.abs(z) < 98 && Math.abs(x) < 270) { if (Math.abs(z) < Z0) on = dx < (OLD ? 44 : MID ? 55 : 62); else on = Math.sign(z) === Math.sign(b.z) ? dx < 26 : dx < 34; } b.g.visible = all || on; if ((OLD || MID) && on) { const close = all || far < (OLD ? 34 : 60); if (b.close !== close) { b.close = close; b.g.traverse(o => { if (o.name === 'side-trim' || o.name === 'side-iron') o.visible = close; }); } } } };
  const tick = t => { if (born === null) born = t; if (t - born < 4 && t >= born) return; if (!tick.got) { tick.got = true; take(); } if (!L.length && !blocks.length) return; camera.getWorldPosition(c); group.worldToLocal(c); const q = c.clone(); camera.getWorldPosition(c); camera.getWorldDirection(f);
    if (t > at || at - t > 3) { const turned = f.dot(lf) < .985, moved = c.distanceToSquared(last) > 1; if (turned || moved) { last.copy(c); lf.copy(f); i = 0; streets(q.x, q.y, q.z); } at = t + (lite ? .22 : .15); }
    for (let k = 0; k < (OLD ? 8 : lite ? 5 : 9) && i < L.length; k++, i++) if (!L[i].dead) put(L[i]); };
  return { tick, get n() { return L.length; }, all() { all = true; for (const q of L) if (!q.dead) { q.w = -1; put(q); } for (const b of blocks) b.g.visible = true; all = false; last.set(1e9, 0, 0); } };
}
