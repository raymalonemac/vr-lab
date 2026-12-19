import { ghost } from './ghost.js';
import { block } from './soft.js';
/* ---------------------------------------------------------------------------
   DOWNTOWN — the alley, and what is parked at the end of it.

   Between two houses on the avenue there is a gap nobody points you to: bins,
   a back door, a pipe, a lamp. At the far end, on a painted pad, stands a
   one-seat multicopter. It is on no map and nobody in the street mentions it.

   Aim at it and press: you are in the seat, the rotors run up, and it flies.
   A fresh one stands on the pad a moment later, so any number of people can
   be in the air at once. You fly over what has been built and no further: the
   houses are solid, the edge of town turns you back. Touch the ground (or
   press the screen in front of you: it brings you down) and you are out, and
   your machine is gone.

   The page (index.html) hands over the sticks, the keys and the thumb pad
   while `flight.on` is true: flight.drive({ s, f, lift, turn, yaw }, dt).
   --------------------------------------------------------------------------- */
const SANS = '"Avenir Next", "Helvetica Neue", Arial, sans-serif', BLACK = '"Arial Black", Impact, "Helvetica Neue", Arial, sans-serif', MONO = '"Courier New", monospace';

export function cityDrone(K) {
  const { THREE, group, camera, low, tex, put, at, world, pool, halo, keys, ticks, click, ENV, solids, alley, C, heads } = K;
  if (!alley) return {};
  const { RY, GF } = C, A = alley, xc = (A.x0 + A.x1) / 2, sd = A.side, zIn = z => A.zf + sd * z;   /* zIn(d): d metres into the alley */
  const PAD = { x: xc, z: zIn(A.deep - 3.4) }, OUT = sd > 0 ? 0 : Math.PI;                            /* the pad; the heading that looks out to the avenue */

  /* ---------------- the alley itself ---------------- */
  put('box', 'paint', A.x1 - A.x0 - .1, .006, A.deep, xc, .004, zIn(A.deep / 2), '#34353a');                                   /* tarmac between the walls */
  for (const [d, w, l] of [[3.2, .9, 1.6], [7.4, 1.5, .8], [10.2, .7, .5]]) put('cyl', 'glass', w, .008, l, xc + (d % 2 ? .5 : -.6), .012, zIn(d), '#5a6a7a');   /* puddles */
  at(A.x0 + .75, zIn(2.6), 0, () => { put('box', 'plain', 1.1, 1.15, 1.9, 0, .6, 0, '#1f4a36'); put('box', 'plain', 1.16, .07, 1.96, 0, 1.21, 0, '#17382a', 0, 0, -.1); for (const dz of [-.8, .8]) put('cyl', 'plain', .16, .08, .16, .3, .08, dz, '#111', 0, 0, Math.PI / 2); put('box', 'plain', .5, .3, .04, .57, .8, 0, '#e8e2d0'); });   /* a bin on wheels */
  for (const [dx, d, s] of [[.5, 4.6, .6], [.75, 5.1, .5], [.45, 5.5, .45]]) put('lump', 'plain', s, s * .8, s, A.x0 + dx, s * .36, zIn(d), '#141416');   /* bags left beside it */
  at(A.x1 - .7, zIn(5.4), .1, () => { for (let i = 0; i < 3; i++) put('box', 'plain', 1.0, .13, 1.2, (i % 2) * .04, .07 + i * .14, 0, i % 2 ? '#8a6a44' : '#7a5c3a'); put('box', 'plain', .5, .4, .4, .1, .63, .2, '#b08a5a'); put('box', 'plain', .44, .34, .36, -.15, .6, -.3, '#9a7a4e'); });   /* pallets, crates */
  for (const [x, c] of [[A.x0 + .16, '#3a3d42'], [A.x1 - .16, '#5a4a40']]) { put('cyl', 'metal', .12, GF + 5, .12, x, (GF + 5) / 2, zIn(8.2), c); put('box', 'metal', .2, .06, .2, x, .5, zIn(8.2), c); }   /* down-pipes */
  at(A.x1 - .12, zIn(3.6), 0, () => { for (let i = 0; i < 3; i++) { put('box', 'metal', .16, .42, .3, 0, 1.3, -.4 + i * .4, '#6f747a'); put('cyl', 'glass', .14, .03, .14, -.09, 1.36, -.4 + i * .4, '#cfe0ee', 0, 0, Math.PI / 2); } put('cyl', 'metal', .05, 1.1, .05, 0, .55, 0, '#4a4d52'); });   /* meters */
  { const zb = zIn(A.deep - .04), ry = sd > 0 ? Math.PI : 0;   /* the back wall: a steel door, a caged lamp over it */
    put('box', 'metal', 1.0, 2.1, .08, xc - .9, 1.05, zb - sd * .03, '#2a2c30'); put('box', 'metal', .05, .12, .05, xc - .55, 1.05, zb - sd * .09, '#c9b27a');
    put('box', 'metal', .26, .14, .2, xc - .9, 2.42, zb - sd * .1, '#1b1c1e'); put('sph', 'glow', .16, .12, .16, xc - .9, 2.34, zb - sd * .12, '#ffd9a0'); halo(xc - .9, 2.34, zb - sd * .2, '#ffcf8a', 'm', .7); pool(xc - .6, zIn(A.deep - 1.6), 4.2, 3.4, '#ffcf8a', .5);
    /* how to fly it, on an enamel plate by the pad */
    const pt = tex(1024, 640, (g, w, h) => { g.fillStyle = '#f1ecdc'; g.fillRect(0, 0, w, h); g.strokeStyle = '#1b3a6a'; g.lineWidth = 14; g.strokeRect(14, 14, w - 28, h - 28); g.fillStyle = '#1b3a6a'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = `900 64px ${BLACK}`; g.fillText('DRONE D’ESSAI', w / 2, 86); g.font = `600 30px ${SANS}`; g.fillText('une place · vise-le et appuie pour monter', w / 2, 146);
      g.textAlign = 'left'; g.font = `600 31px ${SANS}`; [['Manette gauche', 'avancer, reculer, glisser'], ['Manette droite', 'tourner · monter, descendre'], ['Clavier', 'W A S D · Espace monte · C descend'], ['Téléphone', 'le pavé avance · ▲ ▼ montent, descendent'], ['Pour sortir', 'pose-toi au sol, ou touche l’écran']].forEach(([a, b], i) => { const y = 226 + i * 74; g.fillStyle = '#b3201c'; g.fillText(a, 70, y); g.fillStyle = '#1c1c20'; g.fillText(b, 370, y); });
      g.fillStyle = '#1b3a6a'; g.font = `italic 600 26px ${SANS}`; g.textAlign = 'center'; g.fillText('Il ne quitte pas la ville. Les maisons sont solides.', w / 2, h - 46); });
    const pm = new THREE.Mesh(new THREE.PlaneGeometry(1.5, .94), new THREE.MeshBasicMaterial({ map: pt, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 })); pm.position.set(xc + .95, 1.55, zb - sd * .03); pm.rotation.y = ry; group.add(pm); if (K.dayLift) K.dayLift(pm.material); }
  /* the pad: a ring, a cross, four small blue lamps */
  put('cyl', 'paint', 3.1, .008, 3.1, PAD.x, .012, PAD.z, '#d8b21f'); put('cyl', 'paint', 2.8, .01, 2.8, PAD.x, .014, PAD.z, '#2c2d31'); put('box', 'paint', 1.5, .012, .22, PAD.x, .017, PAD.z, '#d8b21f'); put('box', 'paint', .22, .012, 1.5, PAD.x, .0175, PAD.z, '#d8b21f');
  for (const [dx, dz] of [[-1.25, -1.25], [1.25, -1.25], [-1.25, 1.25], [1.25, 1.25]]) { put('cyl', 'glow', .09, .05, .09, PAD.x + dx, .03, PAD.z + dz, '#4aa8ff'); halo(PAD.x + dx, .08, PAD.z + dz, '#3a98ff', 's', 1); }

  /* ---------------- the machine ---------------- */
  const MAT = {
    frame: new THREE.MeshStandardMaterial({ color: '#2a2c30', roughness: .38, metalness: .8, envMap: ENV, envMapIntensity: 1.1 }),
    body: new THREE.MeshStandardMaterial({ color: '#eef0f2', roughness: .28, metalness: .3, envMap: ENV, envMapIntensity: .9 }),
    seat: new THREE.MeshStandardMaterial({ color: '#17181b', roughness: .9 }),
    accent: new THREE.MeshStandardMaterial({ color: '#ff6a1a', roughness: .45, metalness: .2 }),
    glass: new THREE.MeshStandardMaterial({ color: '#bfe0f2', roughness: .05, metalness: .2, transparent: true, opacity: .28, envMap: ENV, envMapIntensity: 1.6, side: THREE.DoubleSide, depthWrite: false }),
    red: new THREE.MeshBasicMaterial({ color: '#ff2a1c', toneMapped: false }), green: new THREE.MeshBasicMaterial({ color: '#2aff6a', toneMapped: false }), white: new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }),
  };
  const blurT = tex(128, 128, (g, w) => { g.clearRect(0, 0, w, w); const r = g.createRadialGradient(w / 2, w / 2, w * .06, w / 2, w / 2, w / 2); r.addColorStop(0, 'rgba(30,30,34,.0)'); r.addColorStop(.2, 'rgba(30,30,34,.28)'); r.addColorStop(.86, 'rgba(40,40,46,.42)'); r.addColorStop(.94, 'rgba(240,240,240,.5)'); r.addColorStop(1, 'rgba(240,240,240,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); });
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1), UP = new THREE.Vector3(0, 1, 0);
  const PODS = [[-1.12, -1.08], [1.12, -1.08], [-1.12, 1.08], [1.12, 1.08]], RR = .5;
  /* the one you sit in: everything ahead of your knees is see-through, so it never hides where you are going */
  const clear = {}; for (const k in MAT) { const m = clear[k] = MAT[k].clone(); m.transparent = true; m.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vAhead;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAhead = position.z;'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vAhead;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.a *= mix(.2, 1., smoothstep(-.42, .12, vAhead));'); }; m.customProgramCacheKey = () => 'drone-clear'; }
  function makeDrone(withDash) {
    const parts = {};
    const add = (mat, geo, x, y, z, rx = 0, ry = 0, rz = 0) => { const g = geo.index ? geo.toNonIndexed() : geo; g.applyMatrix4(_m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s)); (parts[mat] ??= []).push(g); };
    const box = (mat, w, h, d, x, y, z, rx, ry, rz) => add(mat, block(THREE, w, h, d), x, y, z, rx, ry, rz);
    const tube = (mat, a, b, r) => { const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), len = d.length(), g = new THREE.CylinderGeometry(r, r, len, 8).toNonIndexed(); g.applyMatrix4(_m.compose(_p.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), _q.setFromUnitVectors(UP, d.normalize()), _s)); (parts[mat] ??= []).push(g); };
    /* skids and the pan you put your feet on */
    for (const sx of [-.56, .56]) { tube('frame', [sx, .05, -.95], [sx, .05, .95], .035); tube('frame', [sx, .05, -.95], [sx, .14, -1.08], .035); for (const z of [-.5, .55]) tube('frame', [sx, .05, z], [sx * .7, .4, z], .028); }
    box('frame', 1.0, .04, 1.5, 0, .42, -.05); box('seat', .86, .012, .5, 0, .445, -.5);
    /* the seat: shell, cushions, belts, head rest; a hoop behind the head */
    box('body', .6, .1, .56, 0, .66, .14); box('seat', .5, .1, .48, 0, .75, .12); box('body', .6, .82, .1, 0, 1.12, .46, -.16); box('seat', .5, .72, .08, 0, 1.13, .4, -.16); box('seat', .26, .2, .09, 0, 1.6, .5, -.1);
    for (const sx of [-.27, .27]) { box('body', .07, .26, .5, sx, .8, .12); box('accent', .05, .7, .02, sx * .55, 1.14, .355, -.16); }
    for (const sx of [-.36, .36]) tube('frame', [sx, .44, .56], [sx * .9, 1.82, .62], .03); tube('frame', [-.324, 1.82, .62], [.324, 1.82, .62], .03); tube('frame', [-.36, .9, .58], [.36, .9, .58], .022);
    /* arm rests and the two sticks */
    for (const sx of [-.4, .4]) { box('frame', .09, .04, .46, sx, .98, -.02); tube('frame', [sx, .44, .1], [sx, .98, .1], .022); add('seat', new THREE.CylinderGeometry(.02, .024, .15, 8), sx, 1.07, -.2, -.25); add('accent', new THREE.SphereGeometry(.03, 10, 8), sx, 1.15, -.22); }
    /* the nose: a dash, a small screen of glass, a lamp under it */
    tube('frame', [-.3, .44, -.72], [-.26, 1.02, -.66], .024); tube('frame', [.3, .44, -.72], [.26, 1.02, -.66], .024); box('body', .62, .2, .1, 0, 1.04, -.66, .5); box('seat', .6, .03, .16, 0, 1.15, -.67, .5);
    add('glass', new THREE.CylinderGeometry(.5, .56, .4, 16, 1, true, Math.PI - .8, 1.6), 0, 1.34, -.28, -.18);
    box('body', .5, .16, .34, 0, .52, -.86); add('white', new THREE.SphereGeometry(.05, 10, 8), 0, .47, -1.04);
    /* the battery behind the seat, an orange band round it */
    box('body', .66, .3, .34, 0, .62, .66); box('accent', .68, .05, .36, 0, .7, .66); box('seat', .5, .04, .02, 0, .56, .835);
    /* four arms out to the motors, each motor with a ring round its two rotors */
    for (const [px, pz] of PODS) { tube('frame', [px * .3, .5, pz * .42], [px, .6, pz], .042); tube('frame', [px * .3, .78, pz * .42], [px, .62, pz], .02); add('frame', new THREE.CylinderGeometry(.075, .075, .44, 12), px, .62, pz);
      add('body', new THREE.CylinderGeometry(.085, .085, .1, 12), px, .62, pz); add('frame', new THREE.TorusGeometry(RR + .05, .018, 6, low ? 20 : 32), px, .62, pz, Math.PI / 2);
      for (let k = 0; k < 3; k++) { const a = k * 2.094 + .5; tube('frame', [px, .62, pz], [px + Math.cos(a) * (RR + .05), .62, pz + Math.sin(a) * (RR + .05)], .012); } }
    add('red', new THREE.SphereGeometry(.04, 8, 6), -1.12, .88, -1.08); add('green', new THREE.SphereGeometry(.04, 8, 6), 1.12, .88, -1.08); add('white', new THREE.SphereGeometry(.035, 8, 6), 0, 1.86, .64);
    const g = new THREE.Group(), tilt = new THREE.Group(); g.add(tilt);
    for (const [k, list] of Object.entries(parts)) { let n = 0; for (const q of list) n += q.attributes.position.count; const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3); let o = 0; for (const q of list) { pos.set(q.attributes.position.array, o * 3); nor.set(q.attributes.normal.array, o * 3); o += q.attributes.position.count; }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); const m = new THREE.Mesh(geo, (withDash ? clear : MAT)[k]); m.renderOrder = k === 'glass' ? 5 : withDash ? 4 : 0; tilt.add(m); }
    /* eight rotors, two to a motor, turning opposite ways; at speed they are discs */
    const props = new THREE.InstancedMesh(block(THREE, RR * 2, .012, .075), MAT.seat, 8), discM = new THREE.MeshBasicMaterial({ map: blurT, transparent: true, depthWrite: false, side: THREE.DoubleSide, opacity: 0 }), discs = new THREE.InstancedMesh(new THREE.CircleGeometry(RR, low ? 18 : 28).rotateX(-Math.PI / 2), discM, 8);
    discs.renderOrder = 6; props.frustumCulled = discs.frustumCulled = false; tilt.add(props, discs);
    PODS.forEach(([px, pz], i) => { for (const top of [0, 1]) discs.setMatrixAt(i * 2 + top, _m.makeTranslation(px, top ? .86 : .38, pz)); }); discs.instanceMatrix.needsUpdate = true;
    const D = { g, tilt, props, discM, spin: 0, rpm: 0, screen: null, st: null };
    D.turn = dt => { D.spin += dt * D.rpm * 70; const blur = Math.min(1, Math.max(0, (D.rpm - .12) * 3)); discM.opacity = blur * .9; props.visible = blur < .98; if (!props.visible) return;
      PODS.forEach(([px, pz], i) => { for (const top of [0, 1]) { const a = D.spin * ((i + top) % 2 ? 1 : -1) + i; props.setMatrixAt(i * 2 + top, _m.compose(_p.set(px, top ? .86 : .38, pz), _q.setFromAxisAngle(UP, a), _s)); } }); props.instanceMatrix.needsUpdate = true; };
    D.turn(0);
    if (withDash) { const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256; const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
      const sc = new THREE.Mesh(new THREE.PlaneGeometry(.5, .25), new THREE.MeshBasicMaterial({ map: t, toneMapped: false, transparent: true, opacity: .62 })); sc.renderOrder = 6; sc.position.set(0, 1.115, -.6); sc.rotation.x = -.55; tilt.add(sc); D.screen = sc; D.cv = cv; D.tx = t;
      const nt = tex(128, 128, (g, w) => { g.clearRect(0, 0, w, w); g.beginPath(); g.roundRect(6, 6, w - 12, w - 12, 26); g.fillStyle = '#12060e'; g.fill(); g.lineWidth = 6; g.strokeStyle = '#ff9ad0'; g.stroke(); g.fillStyle = '#ff9ad0'; g.font = '800 84px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('♪', w / 2, w / 2 + 4); }), nb = new THREE.Mesh(new THREE.PlaneGeometry(.11, .11), new THREE.MeshBasicMaterial({ map: nt, transparent: true, toneMapped: false })); nb.position.set(-.33, 1.115, -.6); nb.rotation.x = -.55; tilt.add(nb); D.note = nb; }
    group.add(g); return D;
  }

  /* the one on the pad: it stands there for anybody, and stands there again a moment after it is taken */
  const parked = makeDrone(false); parked.g.position.set(PAD.x, .02, PAD.z); parked.g.rotation.y = OUT;
  const hit = new THREE.Mesh(block(THREE, 2.6, 1.9, 2.6), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); hit.position.set(0, 1.0, 0); hit.name = 'city-drone'; parked.g.add(hit); keys.push(hit);
  const tagT = tex(512, 128, (g, w, h) => { g.clearRect(0, 0, w, h); g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, 28); g.fillStyle = 'rgba(8,12,22,.92)'; g.fill(); g.lineWidth = 5; g.strokeStyle = '#4aa8ff'; g.stroke(); g.fillStyle = '#eaf6ff'; g.font = `700 54px ${SANS}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Monter à bord', w / 2, h / 2 + 3); });
  const tag = new THREE.Mesh(new THREE.PlaneGeometry(1.1, .275), new THREE.MeshBasicMaterial({ map: tagT, transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); tag.position.set(PAD.x, 2.25, PAD.z - sd * .4); tag.rotation.y = OUT; tag.renderOrder = 8; tag.visible = false; group.add(tag);
  let respawn = 0;
  /* the one you fly, and the ones seen under other people who are in the air */
  const mine = makeDrone(true); mine.g.visible = false;
  const others = [0, 1, 2].slice(0, low ? 2 : 3).map(() => { const d = makeDrone('clear'); d.g.visible = false; d.px = d.pz = 0; d.yaw = 0; return d; });
  /* its shadow on whatever is under it, and at night the pool of its lamp */
  const shT = tex(128, 128, (g, w) => { g.clearRect(0, 0, w, w); const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); r.addColorStop(0, 'rgba(0,0,0,.6)'); r.addColorStop(.55, 'rgba(0,0,0,.34)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); });
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: shT, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -8, polygonOffsetUnits: -16 })); shadow.visible = false; shadow.renderOrder = 2; group.add(shadow);
  const lamp = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: shT, color: '#fff2d0', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -9, polygonOffsetUnits: -18 })); lamp.visible = false; lamp.renderOrder = 2; group.add(lamp);
  { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,.75)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; lamp.material.map = t; }

  /* ---------------- flying ---------------- */
  const gh = (x, z) => (K.heightAt ? K.heightAt(x, z) : 0), top = (x, z) => Math.max(under(x, z), gh(x, z)), wet = (x, z) => !!(K.lakeAt && K.lakeAt(x, z));
  const LIM = { x: 125, z: 58, top: 75 }, RAD = 1.6, VMAX = 24, VLIFT = 8.5, TURN = 1.15, SEAT = { y: 1.5, z: .1 };
  const F = { on: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, yaw: 0, t: 0, armed: false, auto: false, hx: 0, hz: 0, headY: 1.6, pitch: 0, roll: 0, note: '', noteT: 0, edge: 0 };
  /* what is under (x, z): the top of a roof, or the ground */
  const under = (x, z, r = .3) => { let top = 0; for (const b of solids) if (x > b[0] - r && x < b[1] + r && z > b[2] - r && z < b[3] + r && b[4] > top) top = b[4]; return top; };
  const sound = (() => { let ac = null, out = null, lp = null, osc = [], hiss = null, started = false;
    const start = () => { try { ac = globalThis.__vrlabAC || (globalThis.__vrlabAC = new (window.AudioContext || window.webkitAudioContext)()); if (ac.state === 'suspended') ac.resume();
        out = ac.createGain(); out.gain.value = 0; lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 700; lp.connect(out); out.connect(ac.destination);
        for (const [d, v, type] of [[1, .34, 'sawtooth'], [1.007, .3, 'sawtooth'], [2.003, .13, 'square'], [3.01, .07, 'sawtooth'], [.5, .2, 'triangle']]) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; g.gain.value = v; o.connect(g); g.connect(lp); o.start(); osc.push([o, d]); }
        const n = ac.createBufferSource(), buf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), ch = buf.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1; n.buffer = buf; n.loop = true; const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 900; bp.Q.value = .6; hiss = ac.createGain(); hiss.gain.value = 0; n.connect(bp); bp.connect(hiss); hiss.connect(out); n.start(); osc.push([n, 0]); started = true; } catch (_) { started = false; } };
    return { set(rpm) { if (!started) { if (rpm < .02) return; start(); if (!started) return; } const t = ac.currentTime, f = 46 + rpm * 96; for (const [o, d] of osc) if (d) o.frequency.setTargetAtTime(f * d, t, .08); lp.frequency.setTargetAtTime(380 + rpm * 1500, t, .1); hiss.gain.setTargetAtTime(rpm * .35, t, .1); out.gain.setTargetAtTime(rpm > .02 ? .035 + rpm * .1 : 0, t, .12); },
      stop() { if (!started) return; const t = ac.currentTime; out.gain.setTargetAtTime(0, t, .2); const dead = osc, o2 = out; osc = []; started = false; setTimeout(() => { for (const [o] of dead) { try { o.stop(); } catch (_) {} } try { o2.disconnect(); } catch (_) {} }, 1200); } }; })();
  /* landed out in the country: a little signpost says how to get back to town */
  const post = new THREE.Group(); post.visible = false; group.add(post);
  { const t = tex(512, 320, (g, w, h) => { g.fillStyle = '#f1ecdc'; g.fillRect(0, 0, w, h); g.strokeStyle = '#1f7a4e'; g.lineWidth = 14; g.strokeRect(10, 10, w - 20, h - 20); g.fillStyle = '#1f7a4e'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 46px ${SANS}`; g.fillText('Retour en ville ?', w / 2, 70); g.fillStyle = '#1c1c20'; g.font = `600 32px ${SANS}`; g.fillText('Appuie sur X (manette gauche)', w / 2, 140); g.fillText('ou sur 🗺️ au téléphone,', w / 2, 186); g.fillText('puis choisis « La rue ».', w / 2, 232); g.fillStyle = '#7a6a4a'; g.font = `italic 500 24px ${SANS}`; g.fillText('Bonne promenade !', w / 2, 284); });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.1, .69), new THREE.MeshBasicMaterial({ map: t })); m.position.y = 1.35; post.add(m); { const bk = new THREE.Mesh(m.geometry, new THREE.MeshStandardMaterial({ color: '#f1ecdc', roughness: .8 })); bk.rotation.y = Math.PI; bk.position.z = -.006; m.add(bk); }   /* a plain back in the sign's own colour: nothing reads backwards from behind */ const st = new THREE.Mesh(block(THREE, .08, 1.1, .08), MAT.frame); st.position.set(0, .5, -.03); post.add(st); }
  const say = (text, secs = 2.6) => { F.note = text; F.noteT = secs; };
  const board = here => { if (F.on || (K.mayDrive && !K.mayDrive())) return; here = here === true && rest; rest = false; unstand(); click(); if (K.speak) K.speak('Bienvenue à bord du drone. Pour sortir, touche l’écran devant toi : le drone se pose tout seul, en douceur. Tu peux sortir quand tu veux.'); post.visible = false; if (K.country) { LIM.x = K.country.x1 - 12; LIM.z = K.country.z1 - 12; LIM.top = 320; } const rig = camera.parent, e = _e.setFromQuaternion(camera.getWorldQuaternion(_q), 'YXZ');
    /* the machine looks out to the avenue, and so do you: a headset is turned to face that way, a screen is asked to look that way */
    if (K.renderer && K.renderer.xr && K.renderer.xr.isPresenting) rig.rotation.y += OUT - e.y; else if (K.setYaw) { const y = rig.rotation.y + OUT - e.y; K.setYaw(y); rig.rotation.y = y; }
    if (here) { const dy = F.yaw - OUT; if (K.renderer && K.renderer.xr && K.renderer.xr.isPresenting) rig.rotation.y += dy; else if (K.setYaw) { const y = rig.rotation.y + dy; K.setYaw(y); rig.rotation.y = y; } }
    Object.assign(F, { on: true, x: here ? F.x : PAD.x, y: here ? F.y : .02, z: here ? F.z : PAD.z, vx: 0, vy: 0, vz: 0, w: 0, yaw: here ? F.yaw : OUT, t: 0, armed: false, auto: false, pitch: 0, roll: 0, hx: camera.position.x, hz: camera.position.z, headY: camera.position.y || 1.6 });
    mine.rpm = 0; mine.g.visible = true; shadow.visible = true; if (!here) { parked.g.visible = false; respawn = 1.6; } tag.visible = false; ghost(THREE, mine.g, true); say('Les rotors se lancent…', 2.2); place(rig); dash(true); };
  /* the rig rides the machine: your head stays where it was over the seat when you got in, lean as you like */
  const place = rig => { const sx = F.x + Math.sin(F.yaw) * SEAT.z, sz = F.z + Math.cos(F.yaw) * SEAT.z, ry = rig.rotation.y, cr = Math.cos(ry), sr = Math.sin(ry);
    rig.position.set(sx - (F.hx * cr + F.hz * sr), F.y + SEAT.y - F.headY, sz - (-F.hx * sr + F.hz * cr));
    mine.g.position.set(F.x, F.y, F.z); mine.g.rotation.y = F.yaw; mine.tilt.rotation.set(F.pitch, 0, F.roll); };
  let rest = false;   /* landed and left: it waits there until you have walked well away */
  const leave = () => { if (K.radio) K.radio.off(); ghost(THREE, mine.g, false); F.on = false; rest = true; mine.rpm = 0; mine.tilt.rotation.set(0, 0, 0); lamp.visible = false; sound.stop(); const rig = camera.parent; rig.position.y = 0;
    const h = camera.getWorldPosition(_p), T = K.townRect, away = T && (h.x < T.x0 || h.x > T.x1 || h.z < T.z0 || h.z > T.z1), inAlley = h.x > A.x0 + .4 && h.x < A.x1 - .4 && (h.z - A.zf) * sd > 0 && (h.z - A.zf) * sd < A.deep - .6, ok = away || inAlley || (Math.abs(h.x) < C.LEN - .6 && Math.abs(h.z) < C.HALF - .6);
    if (away) { post.position.set(h.x + 1.2, RY + gh(h.x + 1.2, h.z - 1.6), h.z - 1.6); post.rotation.y = Math.atan2(h.x - post.position.x, h.z - post.position.z); post.visible = true; }
    return ok ? { ok: true } : { ok: false, x: Math.max(-C.LEN + 1.5, Math.min(C.LEN - 1.5, h.x)), z: Math.max(-C.HALF + 1.2, Math.min(C.HALF - 1.2, h.z)) }; };
  /* one step of flight. inp: s (right), f (forward), lift (up), turn (to the right), each -1..1; yaw: where you look, when the page steers by looking (mouse, touch) */
  /* out on a roof: you stand up there, may walk about on it, and stepping off the edge floats you slowly down to the street */
  let stand = null, roofOut = false, outNow = false; const floorAlso = K.floorAlso || [];
  const unstand = () => { if (!stand) return; const i = floorAlso.indexOf(stand.rect); if (i >= 0) floorAlso.splice(i, 1); stand = null; };
  K.roofAt = (x, z, dt) => { if (!stand) return 0; const b = stand.b; if (x > b[0] - .35 && x < b[1] + .35 && z > b[2] - .35 && z < b[3] + .35) return (stand.y = stand.top); stand.y -= 2.2 * dt; if (stand.y <= 0) { unstand(); return 0; } return stand.y; };
  const leaveRoof = () => { let b = null; for (const q of solids) if (F.x > q[0] - .3 && F.x < q[1] + .3 && F.z > q[2] - .3 && F.z < q[3] + .3 && (!b || q[4] > b[4])) b = q; if (!b) return leave();
    unstand(); if (K.radio) K.radio.off(); ghost(THREE, mine.g, false); F.on = false; rest = true; mine.rpm = 0; mine.tilt.rotation.set(0, 0, 0); lamp.visible = false; sound.stop(); stand = { b, top: b[4] + .12, y: b[4] + .12, rect: { x0: b[0] + .3, x1: b[1] - .3, z0: b[2] + .3, z1: b[3] - .3 } }; floorAlso.push(stand.rect); camera.parent.position.y = stand.top; say('Tu es sur le toit !', 2); return { ok: true }; };
  const drive = (inp, dt) => { if (!F.on) return null; dt = Math.min(dt, .1); F.t += dt; const rig = camera.parent;
    if (roofOut) { roofOut = false; return leaveRoof(); }
    /* out, at once and wherever it is: set down on the nearest clear ground, you beside it */
    if (outNow) { outNow = false; let x = F.x, z = F.z; find: for (let r = 0; r < 420; r += r < 30 ? 2 : 6) for (let i = 0; i < (r ? 20 : 1); i++) { const a = i / 10 * Math.PI; x = F.x + Math.cos(a) * r; z = F.z + Math.sin(a) * r; if (!under(x, z, 2) && !wet(x, z)) break find; }
      F.x = x; F.z = z; F.y = gh(x, z); mine.g.position.set(x, F.y + .02, z); shadow.visible = false; leave(); post.visible = false; const sd2 = under(x + 1.9, z, .4) ? -1.9 : 1.9; return { ok: false, x: x + sd2, z }; }
    let s = inp.s || 0, f = inp.f || 0, lift = inp.lift || 0; const up = F.t > 1.5;   /* the rotors need a moment */
    /* turning builds up and dies away: a small push turns gently, letting go glides to a stop */
    if (typeof inp.yaw === 'number') { const d = Math.atan2(Math.sin(inp.yaw - F.yaw), Math.cos(inp.yaw - F.yaw)), e = d * (1 - Math.exp(-dt / .16)); F.yaw += e; F.w = e / Math.max(dt, .001); }
    else { const q = up ? inp.turn || 0 : 0; F.w = (F.w || 0) + (-Math.sign(q) * Math.abs(q) ** 1.6 * TURN - (F.w || 0)) * (1 - Math.exp(-dt / (q ? .34 : .26))); if (!q && Math.abs(F.w) < .004) F.w = 0; const d = F.w * dt; F.yaw += d; rig.rotation.y += d; }
    const ground = under(F.x, F.z), agl = F.y - Math.max(ground, gh(F.x, F.z));
    if (F.auto) { s = f = 0; lift = -1; if (ground > 0) { let bx = 0, bz = 0, best = 1e9; for (const b of solids) if (F.x > b[0] - .3 && F.x < b[1] + .3 && F.z > b[2] - .3 && F.z < b[3] + .3) for (const [d, ex, ez] of [[F.x - b[0], -1, 0], [b[1] - F.x, 1, 0], [F.z - b[2], 0, -1], [b[3] - F.z, 0, 1]]) if (d < best) { best = d; bx = ex; bz = ez; }
        const c = Math.cos(F.yaw), sn = Math.sin(F.yaw); s = (bx * c - bz * sn) * .5; f = -(bx * sn + bz * c) * .5; lift = agl < 3 ? .4 : 0; } }   /* over a roof: off its nearest edge first, then down */
    if (!up) { s = f = 0; lift = 0; }
    const c = Math.cos(F.yaw), sn = Math.sin(F.yaw), k = 1 - Math.exp(-dt / .85), kv = 1 - Math.exp(-dt / .5);
    const tx = (s * c - f * sn) * VMAX, tz = (-s * sn - f * c) * VMAX, ax = (tx - F.vx) * k / dt, az = (tz - F.vz) * k / dt;
    F.vx += (tx - F.vx) * k; F.vz += (tz - F.vz) * k; F.vy += (lift * VLIFT - F.vy) * kv;
    let nx = F.x + F.vx * dt, nz = F.z + F.vz * dt, ny = F.y + F.vy * dt;
    /* the edge of town turns you back, gently; the ceiling holds */
    F.edge = 0; for (const [v, lim, set] of [[nx, LIM.x, 'vx'], [nz, LIM.z, 'vz']]) if (Math.abs(v) > lim - 12) { const over = (Math.abs(v) - (lim - 12)) / 12; F.edge = Math.max(F.edge, over); if (Math.sign(F[set]) === Math.sign(v)) F[set] *= Math.max(0, 1 - over * over * 1.2); }
    nx = Math.max(-LIM.x, Math.min(LIM.x, nx)); nz = Math.max(-LIM.z, Math.min(LIM.z, nz)); if (ny > LIM.top) { ny = LIM.top; F.vy = Math.min(0, F.vy); }
    if (F.edge > .15 && F.noteT <= 0) say('Fin de la ville : demi-tour', 1.6);
    /* houses are solid: below a roof you slide along its wall, above it you fly over */
    for (const b of solids) { if (ny > b[4] - .25) continue; const x0 = b[0] - RAD, x1 = b[1] + RAD, z0 = b[2] - RAD, z1 = b[3] + RAD; if (nx <= x0 || nx >= x1 || nz <= z0 || nz >= z1) continue;
      const dx0 = nx - x0, dx1 = x1 - nx, dz0 = nz - z0, dz1 = z1 - nz, m = Math.min(dx0, dx1, dz0, dz1);
      if (m === dx0) { nx = x0; if (F.vx > 0) F.vx *= -.2; } else if (m === dx1) { nx = x1; if (F.vx < 0) F.vx *= -.2; } else if (m === dz0) { nz = z0; if (F.vz > 0) F.vz *= -.2; } else { nz = z1; if (F.vz < 0) F.vz *= -.2; } }   /* a soft bounce off the wall */
    /* people are never bumped: near one, low down, it is eased away */
    if (ny - gh(nx, nz) < 3) { const P = K.parts && K.parts.people, hs = heads ? heads() : []; for (const q of [P && P.folk ? P.folk : [], hs]) for (const o of q) { if (!o) continue; const dx = nx - o.x, dz = nz - o.z, d = Math.hypot(dx, dz); if (d < 2.4 && d > .001) { nx = o.x + dx / d * 2.4; nz = o.z + dz / d * 2.4; F.vx *= .3; F.vz *= .3; } } }
    const g2 = under(nx, nz), B = gh(nx, nz), water = g2 === 0 && wet(nx, nz), floor = g2 > 0 ? g2 + .05 : water ? B + 1.3 : B + .02;   /* it can set down on a roof now */ if (water && ny < floor + .05 && F.noteT <= 0) say('Pas sur l’eau !', 1.5); if (ny < floor) { ny = floor; F.vy = Math.max(0, F.vy); }
    F.x = nx; F.y = ny; F.z = nz;
    /* it leans into what it is doing, and never sits quite still in the air */
    const fa = ax * -sn + az * -c, sa = ax * c - az * sn, air = F.y - Math.max(g2, B) > .3 ? 1 : 0, kt = 1 - Math.exp(-dt / .38), bank = Math.max(-.16, Math.min(.16, (F.w || 0) * .12)) * air;
    F.pitch += (Math.max(-.3, Math.min(.3, -fa * .03 - (F.vx * -sn + F.vz * -c) * .012)) * air + Math.sin(F.t * 1.7) * .006 * air - F.pitch) * kt; F.roll += (Math.max(-.3, Math.min(.3, -sa * .03 - (F.vx * c - F.vz * sn) * .012)) * air + Math.sin(F.t * 1.3 + 1) * .006 * air + bank - F.roll) * kt;
    const sp = Math.hypot(F.vx, F.vz), want = !up ? F.t / 1.5 * .42 : .5 + Math.max(0, F.vy) / VLIFT * .3 + sp / VMAX * .2 - Math.max(0, -F.vy) / VLIFT * .1; mine.rpm += (want - mine.rpm) * (1 - Math.exp(-dt / .3)); sound.set(mine.rpm);
    place(rig);
    const sy = g2 > 0 ? g2 : RY + .02 + B, h = Math.max(0, F.y - Math.max(g2, B)), w = 3.2 + h * .06; shadow.position.set(F.x, sy + .03, F.z); shadow.scale.set(w, 1, w); shadow.material.opacity = Math.max(.12, .85 - h * .02);
    const night = !(K.isDay && K.isDay()); lamp.visible = night && h < 40; if (lamp.visible) { const lw = 2.5 + h * .5; lamp.position.set(F.x - sn * h * .25, sy + .035, F.z - c * h * .25); lamp.scale.set(lw, 1, lw); lamp.material.opacity = Math.max(0, .5 - h * .012); }
    if (F.noteT > 0) F.noteT -= dt; if (up && F.t < 1.6 + dt) say('À toi : monte !', 2.4);
    if (F.y - Math.max(g2, B) > 1.2) F.armed = true;
    /* down on the ground again: out you get, and it is gone */
    if (F.armed && g2 === 0 && !water && F.y <= B + .03) return leave();
    /* got up and walked off while it stood on the ground: the same */
    if (g2 === 0 && F.y < B + .4) { const hx = camera.position.x - F.hx, hz = camera.position.z - F.hz; if (hx * hx + hz * hz > .8) return leave(); }
    return null; };
  /* the screen in front of you: how high, how fast, which way; press it to be brought down (or to get out, on the ground) */
  let dashT = 0;
  const dash = force => { if (!mine.cv) return; const g = mine.cv.getContext('2d'), w = 512, h = 256, gnd = under(F.x, F.z), agl = Math.max(0, F.y - top(F.x, F.z)), sp = Math.hypot(F.vx, F.vz) * 3.6, onGround = agl < .3;
    g.fillStyle = '#05080d'; g.fillRect(0, 0, w, h);
    /* the horizon */
    g.save(); g.beginPath(); g.arc(92, 104, 74, 0, 7); g.clip(); g.translate(92, 104); g.rotate(-F.roll * 2.2); const off = F.pitch * 220; g.fillStyle = '#2a7ad8'; g.fillRect(-120, -160 + off, 240, 160); g.fillStyle = '#7a5230'; g.fillRect(-120, off, 240, 160); g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.moveTo(-120, off); g.lineTo(120, off); g.stroke(); g.restore();
    g.strokeStyle = '#ffd23a'; g.lineWidth = 5; g.beginPath(); g.moveTo(52, 104); g.lineTo(78, 104); g.moveTo(106, 104); g.lineTo(132, 104); g.stroke(); g.strokeStyle = '#4a5a6a'; g.lineWidth = 4; g.beginPath(); g.arc(92, 104, 74, 0, 7); g.stroke();
    g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillStyle = '#7fd4ff'; g.font = `600 20px ${SANS}`; g.fillText('ALTITUDE', 190, 30); g.fillText('VITESSE', 356, 30); g.fillStyle = '#eaf6ff'; g.font = `700 52px ${MONO}`; g.fillText(String(Math.round(agl)).padStart(2, ' ') + ' m', 186, 76); g.fillText(String(Math.round(sp)).padStart(2, ' '), 352, 76); g.font = `600 20px ${SANS}`; g.fillText('km/h', 438, 84);
    /* heading tape */
    const hd = ((-F.yaw * 180 / Math.PI) % 360 + 360) % 360, names = ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO']; g.fillStyle = '#0c141e'; g.fillRect(186, 112, 306, 40); g.save(); g.beginPath(); g.rect(186, 112, 306, 40); g.clip(); g.font = `700 22px ${SANS}`; g.textAlign = 'center';
    for (let a = -180; a <= 540; a += 45) { const x = 339 + (a - hd) * 2.2; if (x < 170 || x > 510) continue; g.fillStyle = a % 90 ? '#7f93a8' : '#eaf6ff'; g.fillText(names[((a / 45) % 8 + 8) % 8], x, 133); } g.restore(); g.fillStyle = '#ffd23a'; g.beginPath(); g.moveTo(339, 110); g.lineTo(331, 98); g.lineTo(347, 98); g.closePath(); g.fill();
    /* the key */
    g.beginPath(); g.roundRect(186, 166, 306, 72, 16); g.fillStyle = '#1f7a4e'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#eaf6ff'; g.stroke(); g.fillStyle = '#fff'; g.font = `800 34px ${SANS}`; g.textAlign = 'center'; g.fillText('SORTIR', 339, 204);
    g.textAlign = 'center'; g.font = `600 19px ${SANS}`; g.fillStyle = F.noteT > 0 ? '#ffd23a' : '#7f93a8'; g.fillText(F.noteT > 0 ? F.note : 'touche pour sortir', 92, 214, 176);
    mine.tx.needsUpdate = true; };
  mine.screen.name = 'city-drone-dash'; mine.screen.userData = { hover: 0, label: 'Sortir', onSelect: () => { if (!F.on) return; click(); const gnd = under(F.x, F.z); if (gnd > 0 && F.y - gnd < .35) { roofOut = true; return; } if (F.y - top(F.x, F.z) < .3 && gnd === 0) { F.armed = true; F.y = gh(F.x, F.z); return; } outNow = true; } }; keys.push(mine.screen);
  hit.userData = { hover: 0, label: 'Monter à bord', onSelect: () => board() };
  const rp = K.radio ? K.radio.panel(mine.tilt, 0, 1.44, -.76, -.3, .42) : null; if (mine.note) { mine.note.name = 'city-drone-radio'; keys.push(mine.note); mine.note.userData = { hover: 0, label: 'Radio', onSelect: () => { if (F.on && rp) { click(); rp.toggle(); } } }; }
  const hit2 = new THREE.Mesh(block(THREE, 2.6, 1.9, 2.6), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); hit2.position.set(0, 1.0, 0); hit2.name = 'city-drone-rest'; mine.g.add(hit2); keys.push(hit2); hit2.userData = { hover: 0, label: 'Remonter à bord', onSelect: () => { if (!F.on && rest) board(true); } };

  ticks.push((t, dt, hovered) => {
    /* the parked one: back on its pad a moment after it was taken; a slow blue wink so it is found */
    if (respawn > 0) { respawn -= dt; if (respawn <= 0) { parked.g.visible = true; parked.g.scale.setScalar(.01); } }
    if (parked.g.visible && parked.g.scale.x < 1) parked.g.scale.setScalar(Math.min(1, parked.g.scale.x + dt * 2.2));
    const hot = hovered === hit && !F.on ? 1 : 0; tag.material.opacity += (hot - tag.material.opacity) * (1 - Math.pow(.002, dt)); tag.visible = tag.material.opacity > .02;
    MAT.white.color.setScalar(Math.sin(t * 5.2) > .82 ? 1 : .25);
    if (rest && !F.on) { camera.getWorldPosition(_p); if (Math.hypot(_p.x - F.x, _p.z - F.z) > 45) { rest = false; mine.g.visible = false; shadow.visible = false; } }
    if (F.on) { mine.turn(dt); if ((dashT -= dt) <= 0) { dashT = low ? .22 : .12; dash(); } }
    /* other people in the air: a machine under each of them */
    const hs = heads ? heads() : []; let n = 0;
    for (const h of hs) { if (!h || (h.ride ? h.ride.k !== 'drone' : h.said || h.y - gh(h.x, h.z) < 2.7) || n >= others.length) continue; const d = others[n++], mvx = h.x - d.px, mvz = h.z - d.pz; if (!d.g.visible) { d.g.visible = true; d.rpm = .7; } else if (mvx * mvx + mvz * mvz > 1e-5) { let da = Math.atan2(-mvx, -mvz) - d.yaw; da = Math.atan2(Math.sin(da), Math.cos(da)); d.yaw += da * Math.min(1, dt * 3); }
      d.px = h.x; d.pz = h.z; if (h.ride) d.yaw = h.ride.yaw; d.g.position.set(h.x, h.y - SEAT.y, h.z - .1); d.g.rotation.y = d.yaw; d.turn(dt); }
    for (; n < others.length; n++) others[n].g.visible = false;
  });
  const reset = () => { if (K.radio) K.radio.off(); roofOut = false; if (stand) { unstand(); camera.parent.position.y = 0; } if (rest) { rest = false; mine.g.visible = false; shadow.visible = false; } if (!F.on) return; ghost(THREE, mine.g, false); F.on = false; mine.g.visible = false; shadow.visible = lamp.visible = false; sound.stop(); camera.parent.position.y = 0; post.visible = false; };
  /* called to somebody: it stands there, ready to be boarded */
  const come = (x, z, yaw) => { if (F.on) return; unstand(); outNow = false; rest = true; F.x = x; F.z = z; F.yaw = yaw; F.y = gh(x, z); mine.rpm = 0; mine.tilt.rotation.set(0, 0, 0); mine.g.position.set(x, F.y + .02, z); mine.g.rotation.y = yaw; mine.g.visible = true; };
  return { come, out() { if (F.on) outNow = true; }, flight: { get on() { return F.on; }, drive, board, get state() { return F; } }, pad: PAD, reset, spot: { x: PAD.x, z: PAD.z - sd * 3.2, yaw: sd > 0 ? Math.PI : 0 } };
}
