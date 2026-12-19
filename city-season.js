/* ---------------------------------------------------------------------------
   WHAT THE SEASON LEAVES ON THE STREET, AND WHAT IS IN THE AIR.
     winter   snowflakes                    (the snow itself: city-xmas.js)
     spring   tulips round the trees, petals on the sidewalk and in the wind
     summer   beds in full flower, seed fluff by day, fireflies at night
     autumn   fallen leaves, heaps at the trees, pumpkins at the doors
   The air goes along with you: a box of it round your head, wrapped at its sides.
   --------------------------------------------------------------------------- */
import { snowfall } from './winter-look.js';
import { season, snowy, look } from './season.js';
import { PHONE } from './lean.js';
export function citySeason(K) {
  const { THREE, group, camera, low, ticks, shops, spots, C } = K, { RW, HALF, LEN, RY, CX, CH } = C, lite = low || PHONE, S = season(), L = look();
  let q = 77123; const r = () => (q = (q * 16807) % 2147483647) / 2147483647, pk = a => a[Math.floor(r() * a.length)];
  const o = new THREE.Object3D(), col = new THREE.Color(), UP = new THREE.Vector3(0, 1, 0), mat = p => new THREE.MeshStandardMaterial({ roughness: .85, envMap: K.ENV, envMapIntensity: .3, ...p });
  const many = (geo, m, list) => { if (!list.length) return null; const im = new THREE.InstancedMesh(geo, m, list.length); list.forEach(([x, y, z, rx, ry, rz, s, c, sy], i) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz, 'YXZ'); o.scale.set(s, sy ?? s, s); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, col.set(c)); }); im.frustumCulled = false; im.raycast = () => {}; group.add(im); return im; };
  const tex = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  /* a maple leaf, a petal: white, so that each takes its own colour */
  const leafT = tex(128, 128, g => { g.translate(64, 70); g.fillStyle = '#fff'; g.beginPath(); const P = [[0, -58], [9, -36], [24, -44], [21, -22], [50, -24], [42, -9], [54, 4], [30, 14], [34, 26], [5, 22]]; g.moveTo(...P[0]); for (const p of P.slice(1)) g.lineTo(...p); g.lineTo(3, 52); g.lineTo(-3, 52); for (const p of P.slice(1).reverse()) g.lineTo(-p[0], p[1]); g.closePath(); g.fill(); g.strokeStyle = 'rgba(60,20,0,.4)'; g.lineWidth = 2.4; for (const a of [0, .75, -.75, 1.5, -1.5]) { g.beginPath(); g.moveTo(0, 20); g.lineTo(Math.sin(a) * 40, 14 - Math.cos(a) * 52); g.stroke(); } });
  const petalT = tex(64, 64, g => { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(32, 60); g.bezierCurveTo(2, 40, 8, 6, 26, 6); g.lineTo(32, 13); g.lineTo(38, 6); g.bezierCurveTo(56, 6, 62, 40, 32, 60); g.fill(); });
  const card = new THREE.PlaneGeometry(1, 1), flat = -Math.PI / 2, T = spots.trees || [], autumn = S === 'automne', spring = S === 'printemps', ground = t => mat({ map: t, alphaTest: .45, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 });
  const street = () => { const x = (r() * 2 - 1) * (LEN + 6), side = r() < .5 ? -1 : 1, k = r(), z = side * (k < .42 ? RW - .12 - r() * .5 : k < .8 ? RW + .2 + r() * 1.5 : RW + 1.6 + r() * (HALF - RW - 2)), road = k < .42; return [x, road ? RY + .02 : .02, z]; };

  if (autumn || spring) { const A = [], n = lite ? 900 : 2400, c = autumn ? L.leaves : ['#f7b9d0', '#fbdde8', '#f39abb', '#ffffff'], s0 = autumn ? .13 : .05;
    for (let i = 0; i < n; i++) { const [x, y, z] = street(); A.push([x, y + r() * .012, z, flat + (r() - .5) * .5, r() * 6.3, 0, s0 * (.7 + r() * .7), pk(c)]); }
    for (const t of T) for (let i = 0, m = autumn ? (lite ? 26 : 70) : 34; i < m; i++) { const a = r() * 6.3, d = Math.sqrt(r()) * (autumn ? 1.15 : 1.7); A.push([t.x + Math.cos(a) * d, .03 + (autumn ? Math.max(0, 1 - d) * .16 * r() : 0), t.side * (RW + 1.15) + Math.sin(a) * d, flat + (r() - .5) * (autumn ? 1.1 : .3), r() * 6.3, 0, s0 * (.8 + r() * .6), pk(c)]); }
    many(card, ground(autumn ? leafT : petalT), A); }

  if (autumn) { /* pumpkins by the doors: ribbed, round, a green stalk. No faces on them */
    const g = new THREE.SphereGeometry(.5, lite ? 24 : 40, lite ? 12 : 20), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), e = Math.hypot(x, z) * 2, k = 1 - .1 * Math.pow(Math.abs(Math.cos(a * 5)), 6) * e; p.setXYZ(i, x * k, y * .76 - Math.sign(y) * .07 * Math.pow(1 - e, 3), z * k); } g.computeVertexNormals();
    const B = [], ST = []; for (const s of shops) { if (!s.door || s.id === 'cinema') continue; for (const d of [-1, 1]) { const x0 = s.door.x + d * 1.15; if (x0 < s.x0 + .5 || x0 > s.x1 - .5 || r() < .25) continue; for (let i = 0, n = 1 + Math.floor(r() * 3); i < n; i++) { const k = i ? .2 + r() * .12 : .36 + r() * .14, x = x0 + d * (i ? .34 : 0) * (i === 2 ? .2 : 1), z = s.zf - s.side * (.34 + (i === 2 ? .34 : 0)); B.push([x, k * .37, z, 0, r() * 6, 0, k, pk(['#e8761c', '#f08a24', '#d8641a', '#f2a23a', '#efe0c0'])]); ST.push([x, k * .37 + k * .36, z, .25, r() * 6, .2, k, '#5a7a34']); } } }
    many(g, mat({ roughness: .45, envMapIntensity: .5 }), B); many(new THREE.CylinderGeometry(.035, .075, .2, 10), mat({}), ST); }

  if (spring || S === 'ete') { /* flowers round the foot of every tree */
    const stem = new THREE.CylinderGeometry(.006, .008, 1, 5).translate(0, .5, 0), leaf = new THREE.SphereGeometry(.5, 8, 6).scale(.07, 1, .22).translate(0, .42, 0), head = spring ? new THREE.SphereGeometry(.5, 12, 10).scale(.82, 1.15, .82) : new THREE.SphereGeometry(.5, 12, 8).scale(1, .42, 1), F = [], SM = [], LF = [], EY = [], c = spring ? ['#ff5a6a', '#ffd23a', '#ff8ac0', '#ffffff', '#c86ae0', '#ff8a3a'] : ['#ff5aa0', '#ffffff', '#ffb02e', '#ff6a3a', '#b06af0', '#ffe04a'];
    for (const t of T) { const hue = pk(c), hue2 = pk(c); for (let i = 0, n = lite ? 14 : 30; i < n; i++) { const a = i * 2.4, d = .24 + .34 * Math.sqrt((i + .5) / n), x = t.x + Math.cos(a) * d, z = t.side * (RW + 1.15) + Math.sin(a) * d, h = (spring ? .2 : .16) + r() * .12; SM.push([x, .02, z, 0, 0, 0, 1, '#5a9a3c', h]); F.push([x, .02 + h, z, spring ? 0 : .3 * r(), a, spring ? 0 : .3 * r(), spring ? .062 : .085, i % 3 ? hue : hue2]); if (!spring) EY.push([x, .042 + h, z, 0, 0, 0, .03, '#ffd23a']); if (i % 2) LF.push([x, .01, z, 0, a, .25, 1, pk(['#5a9a3c', '#6aac48']), .24]); } }
    many(stem, mat({}), SM); many(leaf, mat({}), LF); many(head, mat({ roughness: .55 }), F); many(new THREE.SphereGeometry(.5, 8, 6), mat({}), EY); }

  /* ---- the air ---- */
  const BX = 15, BY = 9, cp = new THREE.Vector3(), wrap = (v, c, b) => { const d = v - c; return d > b ? v - 2 * b : d < -b ? v + 2 * b : v; }, snow = snowy(), summer = S === 'ete';
  if (snow) snowfall(K);
  if (summer) { const N = snow ? (lite ? 420 : 1100) : (lite ? 50 : 110), P = new Float32Array(N * 3), V = []; for (let i = 0; i < N; i++) { P[i * 3] = (r() * 2 - 1) * BX; P[i * 3 + 1] = r() * BY * 2 - BY; P[i * 3 + 2] = (r() * 2 - 1) * BX; V.push([r() * 6.3, .55 + r() * .6, .4 + r()]); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); const t = tex(64, 64, g => { const q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.35, 'rgba(255,255,255,.75)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); });
    const m = new THREE.PointsMaterial({ map: t, size: snow ? .055 : .05, transparent: true, depthWrite: false, opacity: snow ? .9 : .7, color: '#ffffff', fog: false }), pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.raycast = () => {}; pts.name = 'city-air'; group.add(pts);
    ticks.push((tm, dt) => { camera.getWorldPosition(cp); dt = Math.min(dt, .05); const day = !K.isDay || K.isDay(), fly = summer && !day; if (summer) { m.color.set(fly ? '#e8ff7a' : '#ffffff'); m.size = fly ? .07 : .045; m.blending = fly ? THREE.AdditiveBlending : THREE.NormalBlending; m.opacity = fly ? .55 + .45 * Math.sin(tm * 2.1) : .7; }
      for (let i = 0; i < N; i++) { const [a, v, w] = V[i], k = i * 3; P[k] = wrap(P[k] + (Math.sin(tm * w + a) * .3 + (snow ? .18 : .12)) * dt, cp.x, BX); P[k + 1] = wrap(P[k + 1] - (snow ? v : Math.sin(tm * .7 * w + a) * .16) * dt, cp.y, snow ? BY : 3); P[k + 2] = wrap(P[k + 2] + Math.cos(tm * w * .8 + a) * .26 * dt, cp.z, BX); } g.attributes.position.needsUpdate = true; }); }
  if (autumn || spring) { const N = lite ? 46 : (autumn ? 90 : 150), c = autumn ? L.leaves : ['#f7b9d0', '#fbdde8', '#ffffff'], im = new THREE.InstancedMesh(card, mat({ map: autumn ? leafT : petalT, alphaTest: .45, side: THREE.DoubleSide }), N), A = []; im.frustumCulled = false; im.raycast = () => {}; im.name = 'city-air'; group.add(im);
    /* each leaf lets go of a real tree near you, from inside its crown, drifts down to the foot of it, lies there a moment, and another lets go.
       No tree near: no leaf. From above the trees you look down on them falling. */
    for (let i = 0; i < N; i++) { A.push({ y: -1, g: 0, rest: r() * 9, a: r() * 6.3, v: (autumn ? .55 : .35) + r() * .4, w: .8 + r() * 1.4, s: (autumn ? .13 : .045) * (.8 + r() * .6) }); im.setColorAt(i, col.set(pk(c))); }
    const REACH = lite ? 24 : 34, near = []; let look = 0; const find = () => { near.length = 0; const add = (x, y, z, s, top) => { const d = Math.hypot(x - cp.x, z - cp.z); if (d < REACH && cp.y < y + 45) near.push([x, y, z, s, top]); }; for (const q of T) add(q.x, C.RY, q.side * (RW + 1.15), .5, 4.4); for (const q of K.trees || []) if (q[4] < 3 && Math.abs(q[0] - cp.x) < REACH) add(q[0], q[1] + .12, q[2], q[3], 9 * q[3]); };
    const drop = p => { const q = near[Math.floor(Math.random() * near.length)], an = Math.random() * 6.3, d = Math.sqrt(Math.random()) * 3.2 * q[3]; p.x = q[0] + Math.cos(an) * d; p.z = q[2] + Math.sin(an) * d; p.g = q[1] + .03; p.y = q[1] + q[4] * (.42 + Math.random() * .5); p.rest = 2 + Math.random() * 6; };
    ticks.push((tm, dt) => { camera.getWorldPosition(cp); dt = Math.min(dt, .05); if (tm > look || look - tm > 2) { look = tm + .8; find(); } const gust = .35 + .3 * Math.sin(tm * .23); A.forEach((p, i) => { const sw = Math.sin(tm * p.w * 1.6 + p.a), down = p.y <= p.g; if (down) { p.rest -= dt; if (p.rest < 0 && near.length) drop(p); } else { p.x += (gust + sw * .55) * dt; p.z += Math.cos(tm * p.w + p.a) * .4 * dt; p.y = Math.max(p.g, p.y - p.v * (.6 + .4 * sw * sw) * dt); }
      o.position.set(p.x || 0, p.y, p.z || 0); if (p.y <= p.g) o.rotation.set(-Math.PI / 2, 0, p.a); else o.rotation.set(sw * 1.1 + 1.2, tm * p.w + p.a, Math.cos(tm * p.w * 1.3 + p.a) * .9); o.scale.setScalar(p.x === undefined || (down && p.rest < 0) ? 0 : p.s); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.instanceMatrix.needsUpdate = true; }); }
  return {};
}
