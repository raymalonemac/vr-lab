/* ---------------------------------------------------------------------------
   THE SUBWAY'S STREET ENTRANCES, downtown and all over the country: real stairs
   going down into the light under a glass canopy, a lit post with the line's
   badge and the stop's name. Walk onto the stairs, or press them, and you are on
   the platform (metro-vr.js). Coming up, you face what the stop is named for.

   metroGround(K, …)  early, from city-park.js: picks and flattens the country spots
   cityMetro(K)       the entrances; .spot(id) where you stand when you come up
   --------------------------------------------------------------------------- */
import { block } from './soft.js';
import { bag } from './mesh-bag.js';
import { STOPS, LINE, badge } from './metro-line.js';
const P = Math.PI;

/* a free place near where the stop should be, and the land made level under it. HG: the heights on the grid */
export function metroGround(K, { ok, height, flatten }) { K.metroSpots = {};
  for (const s of STOPS) { if (s.town || s.near) continue; let best = null, bv = 1e9; const R = s.fix ? 0 : 46;
    for (let r = 0; r <= R; r += 6) for (let k = 0; k < (r ? 14 : 1); k++) { const a = k / 14 * P * 2, x = s.x + Math.cos(a) * r, z = s.z + Math.sin(a) * r; if (!s.fix && !ok(x, z)) continue; const h = height(x, z); let d = 0; for (let q = 0; q < 8; q++) d = Math.max(d, Math.abs(height(x + Math.cos(q * .785) * 9, z + Math.sin(q * .785) * 9) - h)); const v = d * 2 + r * .25; if (v < bv) { bv = v; best = [x, z]; } }
    const [x, z] = best || [s.x, s.z]; flatten(x, z); K.metroSpots[s.id] = { x, z, ry: Math.atan2(s.look[0] - x, s.look[1] - z) }; } }

export function cityMetro(K) {
  const { THREE, group, camera, low, tex, keys, ticks, click, C } = K, { RW, RY } = C, spots = K.metroSpots || {}, TR = K.coasterPts || (K.coasterPts = []);
  const clearOf = (x, z, d) => !TR.some(p => Math.hypot(p[0] - x, p[1] - z) < d);
  for (const s of STOPS) { if (s.town) spots[s.id] = { x: s.x, z: s.z * (RW + 1.5), ry: s.town * P / 2, town: 1 };
    if (s.near === 'coaster' && K.coasterPad) { const c = K.coasterPad; find: for (let r = 13; r < 70; r += 4) for (let k = 0; k < 16; k++) { const a = k / 16 * P * 2 + .5, x = c.x + Math.cos(a) * r, z = c.z + Math.sin(a) * r; if (clearOf(x, z, 11)) { const T = TR.reduce((m, p) => Math.hypot(p[0] - x, p[1] - z) < Math.hypot(m[0] - x, m[1] - z) ? p : m, TR[0] || [x, z + 1]); spots[s.id] = { x, z, ry: Math.atan2(T[0] - x, T[1] - z) }; break find; } } }
    if (s.near === 'dinos' && K.coasterAt) { const c = K.coasterAt; find2: for (let r = 0; r < 120; r += 8) for (let k = 0; k < 12; k++) { const a = k / 12 * P * 2, x = c.x - 60 + Math.cos(a) * r, z = c.z + c.r - 74 + Math.sin(a) * r; if (Math.hypot(x - c.x, z - c.z) < c.r - 30 && clearOf(x, z, 18) && !(K.nearRoad && K.nearRoad(x, z, 10))) { spots[s.id] = { x, z, ry: Math.atan2(c.x - x, c.z - z) }; break find2; } } } }
  const floorY = (x, z) => (K.townRect && x > K.townRect.x0 && x < K.townRect.x1 && z > K.townRect.z0 && z < K.townRect.z1) || !K.heightAt ? 0 : K.heightAt(x, z);
  for (const s of STOPS) { const p = spots[s.id]; if (!p) continue; p.y = floorY(p.x, p.z) + (s.up || 0); if (!p.town) for (let a = 0; a < 8; a++) TR.push([p.x + Math.cos(a * .785) * 6, p.z + Math.sin(a * .785) * 6]); }   /* the dinosaurs keep off the stairs */

  /* ---------------- one entrance, built once: it opens towards +z and goes down towards -z ---------------- */
  const W = .95, L = 2.3, DEEP = 3.5, N = 16, G = '#1f4d3a', G2 = '#2c6a50', BR = '#c9a24a';
  const top = bag(THREE, low), well = bag(THREE, low), stone = '#b9b4aa';
  /* above ground: a granite kerb, bronze-green rails with scrolls, posts, a glass canopy on curved ribs */
  for (const s of [-1, 1]) top.add('plain', top.rbox(.26, .34, L * 2 + .5, .05), stone, s * (W + .14), .1, -.02); top.add('plain', top.rbox(W * 2 + .54, .34, .26, .05), stone, 0, .1, -L - .14);
  top.add('plain', top.rbox(W * 2 + 1.9, .14, L * 2 + 3.4, .05), '#a7a39a', 0, -.072, .55);
  for (const s of [-1, 1]) { const x = s * (W + .14); top.pipe('metal', [[x, 1.06, L + .1], [x, 1.12, L - .3], [x, 1.12, 0], [x, 1.12, -L - .1]], .032, BR, 30); top.rod('metal', [x, .42, L], [x, .42, -L], .016, G); top.rod('metal', [x, .94, L], [x, .94, -L], .016, G);
    for (let i = 0; i <= 10; i++) { const z = -L + i * L * .2; top.rod('metal', [x, .26, z], [x, 1.1, z], i % 5 ? .013 : .03, G); if (i < 10) { top.add('metal', top.torus(.115, .011, 20), G2, x, .68, z + L * .1, 0, P / 2); top.add('metal', top.torus(.06, .009, 16), BR, x, .68, z + L * .1, 0, P / 2); } } top.add('metal', top.ball(.06, 16), BR, x, 1.12, L + .02); }
  { const z = -L - .14; top.pipe('metal', [[-W - .14, 1.12, z], [0, 1.12, z], [W + .14, 1.12, z]], .032, BR, 8); for (let i = 0; i <= 8; i++) top.rod('metal', [-W + i * W * .25, .26, z], [-W + i * W * .25, 1.1, z], .013, G); }
  const arch = u => [(W + .26) * Math.cos(P * (1 - u)), 2.35 + .62 * Math.sin(P * u)];   /* the canopy's curve across the stairs */
  for (const z of [1.3, 0, -1.2, -2.42]) { const pts = []; for (let i = 0; i <= 14; i++) { const [x, y] = arch(i / 14); pts.push([x, y, z]); } top.pipe('metal', pts, .034, G, 28); for (const s of [-1, 1]) if (z !== 0) { top.rod('metal', [s * (W + .26), .2, z], [s * (W + .26), 2.36, z], .042, G, .034); top.add('metal', top.ball(.055, 14), BR, s * (W + .26), 2.38, z); } }
  for (let i = 0; i <= 6; i++) { const [x, y] = arch(i / 6); top.rod('metal', [x, y, 1.7], [x, y, -2.8], .014, G2); }
  { const g = new THREE.PlaneGeometry(1, 4.5, low ? 10 : 22, 1).rotateX(-P / 2), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const [x, y] = arch(a.getX(i) + .5); a.setX(i, x * 1.02); a.setY(i, y + .02); } g.computeVertexNormals(); top.add('glass', g, '#cfeaf2', 0, 0, -.55); }
  top.add('plain', top.rbox(2.36, .44, .12, .05), '#14171b', 0, 2.16, 1.72); top.add('metal', top.rbox(2.44, .05, .16, .02), BR, 0, 2.4, 1.72); top.add('metal', top.rbox(2.44, .05, .16, .02), BR, 0, 1.92, 1.72);
  /* the post with the badge */
  const PX = W + .62, PZ = L + .2; top.add('metal', top.cyl(.13, .1, 24), G, PX, .05, PZ); top.add('metal', top.cyl(.055, 3.1, 18, .045), G, PX, 1.55, PZ); top.add('metal', top.torus(.07, .018, 18), BR, PX, 2.55, PZ, P / 2); top.add('metal', top.cyl(.47, .16, 40), '#14171b', PX, 3.4, PZ, P / 2); top.add('metal', top.torus(.47, .03, 40), BR, PX, 3.4, PZ);
  for (const s of [-1, 1]) top.add('glow', top.ball(.14, 20), '#fff3d0', s * (W + .26), 2.62, 1.3);
  /* below: treads with a brass nose, white tiles, brass rails, lamps, and the passage to the platform, all painted with its own light */
  const lamps = [[0, -1.0, .9], [0, -1.6, -1.5], [0, -1.7, -4.2], [0, -1.7, -7]], glowAt = (x, y, z, nx, ny, nz) => { let l = .1; for (const q of lamps) { const dx = q[0] - x, dy = q[1] - y, dz = q[2] - z, d2 = dx * dx + dy * dy + dz * dz + .25, k = (dx * nx + dy * ny + dz * nz) / Math.sqrt(d2); l += (Math.max(0, k) * .75 + .25) * 1.15 / d2; } const day = Math.max(0, 1 + y / 2.2) * .5; return Math.min(1.12, l + day * (ny > .5 ? 1 : .6)); };
  well.lit(glowAt);
  for (let i = 0; i < N; i++) { const y = -(i + 1) * DEEP / N, z = L - .12 - (i + .5) * (L * 2 - .1) / N, d = (L * 2) / N; well.add('in', well.box(W * 2, DEEP / N, d + .02), i % 2 ? '#a9a59c' : '#b2aea5', 0, y, z); well.add('in', well.box(W * 2, .022, .035), '#e8c45a', 0, y + DEEP / N / 2 + .004, z + d / 2 - .02); }
  const wall = (w, h, x, y, z, ry) => { const nx = Math.ceil(w / .16), ny = Math.ceil(h / .16), g = new THREE.PlaneGeometry(w, h, Math.min(nx, 40), Math.min(ny, 22)); const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * w / .64, u.getY(i) * h / .64); well.add('tile', g, '#ffffff', x, y, z, 0, ry); };
  for (const s of [-1, 1]) { wall(L * 2 + 6, DEEP + .3, s * W, -DEEP / 2 - .12, -3, -s * P / 2); well.pipe('in', [[s * (W - .08), .55, L - .1], [s * (W - .08), -DEEP + .92, -L + .05], [s * (W - .08), -DEEP + .92, -L - 2]], .024, '#e0b84e', 30); }
  wall(W * 2, 1.3, 0, -DEEP + .65 + 1.0, -8.2, 0); { const g = new THREE.PlaneGeometry(W * 2, 6, 10, 24).rotateX(-P / 2); well.add('in', g, '#9d9a92', 0, -DEEP + .02, -5.2); const c = new THREE.PlaneGeometry(W * 2, 6, 10, 24).rotateX(P / 2); well.add('in', c, '#d8d4c8', 0, -1.1, -L - 2.95); well.add('in', new THREE.PlaneGeometry(W * 2, 1.1), '#d8d4c8', 0, -.55, -L + .02); }
  for (const [x, y, z] of lamps.slice(1)) well.add('lamp', well.rbox(.9, .06, .2, .03), '#fff4d8', x, y + .52, z);
  const gm = { plain: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .75 }), metal: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .34, metalness: .7, envMap: K.ENV, envMapIntensity: 1.1 }), glass: new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, opacity: .34, roughness: .05, metalness: .2, envMap: K.ENV, envMapIntensity: 1.6, side: THREE.DoubleSide, depthWrite: false }), glow: new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }) };
  const tileT = tex(256, 256, (g, S) => { g.fillStyle = '#8f9290'; g.fillRect(0, 0, S, S); for (let r = 0; r < 8; r++) for (let c = -1; c < 4; c++) { const v = 232 + Math.random() * 20, x = c * 64 + (r % 2) * 32, y = r * 32; g.fillStyle = `rgb(${v},${v - 2},${v - 10})`; g.beginPath(); g.roundRect(x + 1.5, y + 1.5, 61, 29, 3); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(x + 4, y + 4, 54, 2); g.fillStyle = 'rgba(0,0,0,.1)'; g.fillRect(x + 4, y + 26, 54, 3); } }, 1);
  const wm = { in: new THREE.MeshBasicMaterial({ vertexColors: true }), tile: new THREE.MeshBasicMaterial({ vertexColors: true, map: tileT }), lamp: new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }) };
  const topG = Object.fromEntries(['plain', 'metal', 'glass', 'glow'].map(k => [k, top.geo(k)])), wellG = Object.fromEntries(['in', 'tile', 'lamp'].map(k => [k, well.geo(k)]));
  /* the hole: the ground is not cut. Where the opening is really in sight (the first sheet marks it), the depth is wiped (the second), and the stairs show */
  const holeG = new THREE.PlaneGeometry(W * 2, L * 2 + .1).rotateX(-P / 2), mark = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, stencilWrite: true, stencilRef: 1, stencilFunc: THREE.AlwaysStencilFunc, stencilZPass: THREE.ReplaceStencilOp, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -12 });
  const wipe = new THREE.ShaderMaterial({ vertexShader: 'void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'void main() { gl_FragColor = vec4(.02, .02, .022, 1.); gl_FragDepth = 1.; }', depthFunc: THREE.AlwaysDepth, stencilWrite: true, stencilRef: 1, stencilFunc: THREE.EqualStencilFunc, stencilZPass: THREE.ZeroStencilOp });
  const hitG = block(THREE, W * 2 + .2, 1.9, L * 2), hitM = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
  const badgeT = tex(256, 256, (g, S) => badge(g, S / 2, S / 2, S / 2 - 3)), badgeM = new THREE.MeshBasicMaterial({ map: badgeT, transparent: true, toneMapped: false });

  /* only the nearest few are built up; they move to wherever you are */
  const gates = Array.from({ length: low ? 2 : 3 }, () => { const g = new THREE.Group(); g.visible = false; group.add(g); for (const k in topG) { const m = new THREE.Mesh(topG[k], gm[k]); if (k === 'glass') m.renderOrder = 5; g.add(m); } for (const k in wellG) { const m = new THREE.Mesh(wellG[k], wm[k]); m.renderOrder = 3; g.add(m); }
    const a = new THREE.Mesh(holeG, mark), b = new THREE.Mesh(holeG, wipe); a.position.y = b.position.y = .03; a.renderOrder = 1; b.renderOrder = 2; g.add(a, b);
    for (const s of [0, P]) { const m = new THREE.Mesh(new THREE.CircleGeometry(.44, 40), badgeM); m.position.set(PX, 3.4, PZ + (s ? -.085 : .085)); m.rotation.y = s; g.add(m); }
    const cv = document.createElement('canvas'); cv.width = 768; cv.height = 144; const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const sm = new THREE.MeshBasicMaterial({ map: t, toneMapped: false }); for (const s of [0, P]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.26, .424), sm); m.position.set(0, 2.16, 1.72 + (s ? -.066 : .066)); m.rotation.y = s; g.add(m); }
    const hit = new THREE.Mesh(hitG, hitM); hit.position.set(0, .7, 0); hit.name = 'metro-stairs'; g.add(hit); keys.push(hit); const G1 = { g, cv, t, id: null, hit }; hit.userData = { hover: 0, label: 'Le métro', onSelect: () => down(G1.id) }; return G1; });
  const name = (G1, s) => { const g = G1.cv.getContext('2d'); g.fillStyle = '#14171b'; g.fillRect(0, 0, 768, 144); badge(g, 74, 72, 56); g.fillStyle = s.c; g.fillRect(148, 120, 596, 9); g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.textAlign = 'left'; g.font = '800 64px "Avenir Next", "Helvetica Neue", Arial, sans-serif'; g.fillText(s.n, 148, 68, 596); G1.t.needsUpdate = true; };
  let gone = 0; const down = id => { if (!id || gone || (K.parts.police && K.parts.police.busy) || (K.flightOn && K.flightOn())) return; gone = 1; setTimeout(() => { gone = 0; }, 2500); click(); if (K.metro) K.metro(id); };
  const list = STOPS.filter(s => spots[s.id]), cam = new THREE.Vector3(); let next = 0;
  ticks.push(t => { if (t < next && t > next - 2) return; next = t + .15; camera.getWorldPosition(cam); group.worldToLocal(cam); const near = list.map(s => [s, Math.hypot(spots[s.id].x - cam.x, spots[s.id].z - cam.z)]).sort((a, b) => a[1] - b[1]).slice(0, gates.length).filter(q => q[1] < 420);
    for (const G1 of gates) if (G1.id && !near.some(q => q[0].id === G1.id)) { G1.id = null; G1.g.visible = false; }
    for (const [s] of near) { if (gates.some(q => q.id === s.id)) continue; const G1 = gates.find(q => !q.id), p = spots[s.id]; if (!G1) break; G1.id = s.id; G1.g.visible = true; G1.g.position.set(p.x, p.y, p.z); G1.g.rotation.y = p.ry; name(G1, s); }
    /* onto the stairs on foot: down you go */
    const b = near[0]; if (b && b[1] < 2.4 && !(K.flightOn && K.flightOn())) { const p = spots[b[0].id], dx = cam.x - p.x, dz = cam.z - p.z, lx = dx * Math.cos(p.ry) - dz * Math.sin(p.ry), lz = dx * Math.sin(p.ry) + dz * Math.cos(p.ry); if (Math.abs(lx) < W - .1 && lz < L - .45 && lz > -L && cam.y - p.y < 2.6) down(b[0].id); } });
  return { spots, down, spot: id => { const p = spots[id] || spots.centre, d = p.town ? 3.9 : 5.2; return { x: p.x + Math.sin(p.ry) * d, z: p.z + Math.cos(p.ry) * d, yaw: p.ry + P }; } };
}
