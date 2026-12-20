import { OLD } from './lean.js';
/* The family's own things, and the ways round the room.

   - the three coin jars with the girls' names, filling with wooden coins
     as they earn stars;
   - Salem, the black cat with yellow eyes and a white spot on his chest,
     who wanders, sits and meows when touched;
   - the stacking Christmas mugs in their wire rack (polar bear, snowman,
     penguin, reindeer), also drawn flat for counting games;
   - the bouquet in the steel pitcher, the wire fruit bowl;
   - pictures round the walls: Pluuume, Abby and Salem doing winter sports;
   - a wall panel for the colour and brightness of the lights;
   - a holiday radio panel;
   - route(): a way from one spot to another that walks round things, for
     Pluuume and Salem, so nobody goes through the tree. */
import { ST } from './stations.js';
import { block } from './soft.js';
import { radioPlayer } from './radio-wake.js';

import { pluuumeIn } from './pluuume-langues.js';
import { lang } from './lang.js';
const LG = pluuumeIn(lang());   /* null in French */
export function makeHome(THREE, o) {
  const { group, camera, sfx, say, speak, burst, show, loadTex, light, tone } = o;
  const std = p => new THREE.MeshStandardMaterial(p);
  const cv = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); if (draw) draw(x, w, h); return c; };
  const ctex = (c, srgb = true) => { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const FONT = '"Andika", "Comic Sans MS", "Chalkboard SE", sans-serif';
  const picks = [];
  const rnd = (a, b) => a + Math.random() * (b - a);

  /* ================= walking round things ================= */
  const LIM = 6.1;
  const statics = [];
  const ob = (x, z, r) => statics.push({ x, z, r });
  function route(a, b, obs, depth = 0) {
    let best = null, bt = 2;
    const dx = b.x - a.x, dz = b.z - a.z, L2 = dx * dx + dz * dz || 1e-6;
    for (const q of obs) {
      const R = q.r + .28;
      /* she may walk to (or from) a spot right beside a thing */
      if (Math.hypot(b.x - q.x, b.z - q.z) < R || Math.hypot(a.x - q.x, a.z - q.z) < R) continue;
      const t = Math.max(0, Math.min(1, ((q.x - a.x) * dx + (q.z - a.z) * dz) / L2));
      const cx = a.x + dx * t, cz = a.z + dz * t;
      if (Math.hypot(cx - q.x, cz - q.z) < R && t < bt) { bt = t; best = { q, cx, cz, R }; }
    }
    if (!best || depth > 4) return [a.clone(), b.clone()];
    const { q, cx, cz, R } = best;
    let nx = cx - q.x, nz = cz - q.z, n = Math.hypot(nx, nz);
    if (n < 1e-3) { nx = -dz; nz = dx; n = Math.hypot(nx, nz); }
    nx /= n; nz /= n;
    let px = q.x + nx * (R + .2), pz = q.z + nz * (R + .2);
    /* a detour out of the room goes round the other side */
    if (Math.abs(px) > LIM || Math.abs(pz) > LIM) { px = q.x - nx * (R + .2); pz = q.z - nz * (R + .2); }
    const d = new THREE.Vector3(Math.max(-LIM, Math.min(LIM, px)), 0, Math.max(-LIM, Math.min(LIM, pz)));
    return [...route(a, d, obs, depth + 1), ...route(d, b, obs, depth + 1).slice(1)];
  }
  /* something that walks along a route and re-plans as things move */
  function walker(obj, speed, obsFn) {
    const W = { path: [], i: 0, replan: 0, dir: new THREE.Vector3(0, 0, 1), goal: null };
    W.go = to => { W.goal = to.clone(); W.path = route(obj.position.clone().setY(0), W.goal, obsFn()); W.i = 1; W.replan = .8; };
    W.walking = () => W.goal && W.i < W.path.length;
    W.step = dt => {
      if (!W.walking()) return false;
      W.replan -= dt;
      if (W.replan <= 0) { W.path = route(obj.position.clone().setY(0), W.goal, obsFn()); W.i = 1; W.replan = .8; }
      const tgt = W.path[W.i];
      const v = new THREE.Vector3(tgt.x - obj.position.x, 0, tgt.z - obj.position.z), d = v.length();
      if (d < .06) { W.i++; return W.walking(); }
      v.multiplyScalar(1 / d); W.dir.copy(v);
      const s = Math.min(d, speed * dt);
      obj.position.x += v.x * s; obj.position.z += v.z * s;
      return true;
    };
    return W;
  }

  /* ================= the coin jars ================= */
  const KIDS = [
    { name: 'Milane', bg: '#9fb4c4', ink: '#243848', pig: true },
    { name: 'Raphaëlle', bg: '#f4a7c4', ink: '#6a1e44' },
    { name: 'Ellie-Rose', bg: '#a85a48', ink: '#fff3e8' }
  ];
  const norm = s => (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z]/g, '');
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xeef6f4, roughness: .05, metalness: 0, transparent: true, opacity: .22, side: THREE.DoubleSide, depthWrite: false, clearcoat: 1 });
  const lidTex = ctex(cv(256, 32, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#f4f6f8'); g.addColorStop(.5, '#9aa0a8'); g.addColorStop(1, '#e8ebee'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(60,60,70,.35)'; for (let x = 0; x < w; x += 6) c.fillRect(x, 0, 2, h); }));
  const lidMat = std({ map: lidTex, metalness: .5, roughness: .3 });
  const woodTex = ctex(cv(64, 64, (c) => { c.fillStyle = '#d6a66a'; c.fillRect(0, 0, 64, 64); c.strokeStyle = 'rgba(120,70,30,.35)'; c.lineWidth = 2; for (let r = 6; r < 32; r += 5) { c.beginPath(); c.arc(32, 32, r, 0, 7); c.stroke(); } }));
  const coinMat = std({ map: woodTex, roughness: .7 });
  const coinGeo = new THREE.CylinderGeometry(.021, .021, .006, 16);
  const MAXC = 90;
  const jars = KIDS.map((k) => {
    const g = new THREE.Group();
    const JR = .068, JH = .19;
    const body = new THREE.Mesh(new THREE.CylinderGeometry(JR, JR, JH, 32, 1, true), glass); body.position.y = JH / 2; g.add(body);
    const bottom = new THREE.Mesh(new THREE.CircleGeometry(JR, 32), glass); bottom.rotation.x = -Math.PI / 2; bottom.position.y = .002; g.add(bottom);
    const shoulder = new THREE.Mesh(new THREE.CylinderGeometry(JR * .82, JR, .02, 32, 1, true), glass); shoulder.position.y = JH + .01; g.add(shoulder);
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(JR * .86, JR * .86, .028, 32), [lidMat, std({ color: 0xd8dce0, metalness: .9, roughness: .2 }), lidMat]); lid.position.y = JH + .034; g.add(lid);
    /* the label, round the front */
    const lab = cv(512, 200, (c, w, h) => {
      c.fillStyle = k.bg; c.beginPath(); c.roundRect ? c.roundRect(4, 4, w - 8, h - 8, 26) : c.rect(4, 4, w - 8, h - 8); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 5; c.setLineDash([12, 8]); c.strokeRect(18, 18, w - 36, h - 36); c.setLineDash([]);
      c.fillStyle = k.ink; c.textAlign = 'center'; c.textBaseline = 'middle';
      let fs = 78; c.font = `700 ${fs}px ${FONT}`; while (c.measureText(k.name).width > (k.pig ? 300 : 420)) { fs -= 4; c.font = `700 ${fs}px ${FONT}`; }
      c.fillText(k.name, k.pig ? 300 : w / 2, h / 2 + 4);
      if (k.pig) { /* a little pink pig */
        c.save(); c.translate(105, 100);
        c.fillStyle = '#f7b6c8'; c.beginPath(); c.ellipse(0, 0, 58, 48, 0, 0, 7); c.fill();
        c.beginPath(); c.moveTo(-40, -30); c.lineTo(-50, -62); c.lineTo(-18, -44); c.fill(); c.beginPath(); c.moveTo(40, -30); c.lineTo(50, -62); c.lineTo(18, -44); c.fill();
        c.fillStyle = '#ee8fab'; c.beginPath(); c.ellipse(0, 12, 24, 17, 0, 0, 7); c.fill();
        c.fillStyle = '#7a3a50'; [-8, 8].forEach(x => { c.beginPath(); c.arc(x, 12, 4.5, 0, 7); c.fill(); }); [-20, 20].forEach(x => { c.beginPath(); c.arc(x, -12, 5.5, 0, 7); c.fill(); });
        c.restore();
      }
    });
    const label = new THREE.Mesh(new THREE.CylinderGeometry(JR + .002, JR + .002, .085, 32, 1, true, -1.25, 2.5), std({ map: ctex(lab), roughness: .8, side: THREE.DoubleSide }));
    label.position.y = .09; g.add(label);
    /* the coins: a little pile that rises */
    const coins = new THREE.InstancedMesh(coinGeo, coinMat, MAXC); coins.count = 0; coins.frustumCulled = false; g.add(coins);
    const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    for (let i = 0; i < MAXC; i++) {
      const layer = Math.floor(i / 5), a = (i % 5) / 5 * 6.28 + layer * 1.3, r = (i % 5 === 4) ? 0 : .032 + Math.random() * .008;
      e.set(rnd(-.35, .35), rnd(0, 6), rnd(-.35, .35)); q.setFromEuler(e);
      M.compose(new THREE.Vector3(Math.cos(a) * r, .008 + layer * .0105 + Math.random() * .003, Math.sin(a) * r), q, new THREE.Vector3(1, 1, 1));
      coins.setMatrixAt(i, M);
    }
    const hit = new THREE.Mesh(new THREE.CylinderGeometry(JR + .02, JR + .02, JH + .06, 12), new THREE.MeshBasicMaterial({ visible: false }));
    hit.position.y = JH / 2; g.add(hit);
    const J = { kid: k, group: g, coins, n: 0, hit };
    hit.userData.onSelect = () => { sfx.ding(); burst(g.localToWorld(new THREE.Vector3(0, JH + .1, 0)), 20); say(LG ? [...LG.num(J.n % 1000), LG.S.coins] : `Le pot de ${k.name} : ${J.n} pièce${J.n > 1 ? 's' : ''} !`); };
    picks.push(hit);
    return J;
  });
  function setJars(players) {
    jars.forEach(J => {
      const key = Object.keys(players || {}).find(n => norm(n) === norm(J.kid.name));
      J.n = key ? (players[key].stars || 0) : 0;
      J.coins.count = Math.min(MAXC, J.n);
      J.coins.instanceMatrix.needsUpdate = true;
    });
  }
  /* new stars: coins drop in, with a clink each */
  function addCoins(name, k) {
    const J = jars.find(j => norm(j.kid.name) === norm(name)); if (!J) return;
    for (let i = 0; i < k; i++) setTimeout(() => {
      J.n++; J.coins.count = Math.min(MAXC, J.n);
      tone(1800 + Math.random() * 600, .06, 'triangle', .07); tone(2600, .05, 'sine', .04, .03);
      burst(J.group.localToWorld(new THREE.Vector3(0, .25, 0)), 6);
    }, 400 + i * 260);
  }

  /* ================= the Christmas mugs ================= */
  const MUGS = [
    { id: 'ours', name: 'l’ours polaire', body: '#f7f6f2', scarf: ['#2f8f4e', '#ffffff'], stripe: true },
    { id: 'neige', name: 'le bonhomme de neige', body: '#ffffff', scarf: ['#3aa357', '#2b7a40'], stripe: true },
    { id: 'pingouin', name: 'le pingouin', body: '#1e1f24', scarf: ['#d8232f', '#ffffff'], dots: true },
    { id: 'renne', name: 'le renne', body: '#f9f5ee', scarf: ['#8b5a2b', '#6b4020'], stripe: false }
  ];
  /* the face, flat: used on the 3D mugs' wrap and on the counting things */
  function drawFace(c, kind, cx, cy, s) {
    const K = MUGS[kind];
    c.save(); c.translate(cx, cy);
    const dot = (x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x * s, y * s, r * s, 0, 7); c.fill(); };
    if (K.id === 'pingouin') { c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(-14 * s, 2 * s, 22 * s, 26 * s, 0, 0, 7); c.ellipse(14 * s, 2 * s, 22 * s, 26 * s, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(0, 14 * s, 30 * s, 22 * s, 0, 0, 7); c.fill(); }
    dot(-15, -4, 4.5, '#16161a'); dot(15, -4, 4.5, '#16161a'); dot(-13.5, -5.5, 1.5, '#fff'); dot(16.5, -5.5, 1.5, '#fff');
    dot(-24, 8, 6, 'rgba(255,140,170,.55)'); dot(24, 8, 6, 'rgba(255,140,170,.55)');
    if (K.id === 'ours') { c.fillStyle = '#8fc3ea'; c.beginPath(); c.ellipse(0, 10 * s, 14 * s, 10 * s, 0, 0, 7); c.fill(); dot(0, 5, 4.5, '#16161a'); }
    if (K.id === 'neige') { c.fillStyle = '#ff8a1e'; c.beginPath(); c.moveTo(-3 * s, 4 * s); c.lineTo(22 * s, 9 * s); c.lineTo(-3 * s, 12 * s); c.fill(); [-12, -5, 2, 9].forEach((x, i) => dot(x, 20 + (i === 1 || i === 2 ? 3 : 0), 2, '#222')); }
    if (K.id === 'pingouin') { c.fillStyle = '#ffa11e'; c.beginPath(); c.moveTo(-6 * s, 4 * s); c.lineTo(6 * s, 4 * s); c.lineTo(0, 14 * s); c.fill(); }
    if (K.id === 'renne') { c.fillStyle = '#8b5a2b'; c.beginPath(); c.ellipse(0, 12 * s, 18 * s, 12 * s, 0, 0, 7); c.fill(); dot(-6, 11, 3, '#3a2010'); dot(6, 11, 3, '#3a2010');
      c.strokeStyle = '#8b5a2b'; c.lineWidth = 3.5 * s; c.lineCap = 'round'; [-1, 1].forEach(d => { c.beginPath(); c.moveTo(d * 16 * s, -22 * s); c.lineTo(d * 22 * s, -40 * s); c.moveTo(d * 20 * s, -33 * s); c.lineTo(d * 30 * s, -36 * s); c.stroke(); }); }
    c.restore();
  }
  function scarfPattern(c, K, w, h) {
    c.fillStyle = K.scarf[0]; c.fillRect(0, 0, w, h);
    c.fillStyle = K.scarf[1];
    if (K.stripe) for (let x = 0; x < w; x += 24) c.fillRect(x, 0, 10, h);
    if (K.dots) for (let x = 6; x < w; x += 16) for (let y = 6; y < h; y += 16) { c.beginPath(); c.arc(x + (y % 32 ? 8 : 0), y, 3.5, 0, 7); c.fill(); }
  }
  /* a mug drawn flat, for the counting things */
  function drawMug(c, kind, cx, cy, size) {
    const K = MUGS[kind], s = size / 120;
    c.save(); c.translate(cx, cy);
    /* handle = the scarf, looped */
    const sp = cv(64, 64, (x) => scarfPattern(x, K, 64, 64));
    c.lineWidth = 16 * s; c.strokeStyle = c.createPattern(sp, 'repeat');
    c.beginPath(); c.arc(44 * s, 4 * s, 22 * s, -1.3, 1.3); c.stroke();
    c.fillStyle = K.body; c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 3 * s;
    c.beginPath(); c.moveTo(-46 * s, -44 * s); c.lineTo(46 * s, -44 * s); c.lineTo(42 * s, 40 * s); c.quadraticCurveTo(40 * s, 50 * s, 30 * s, 50 * s); c.lineTo(-30 * s, 50 * s); c.quadraticCurveTo(-40 * s, 50 * s, -42 * s, 40 * s); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = K.id === 'pingouin' ? '#3a3b44' : '#e9e4da'; c.beginPath(); c.ellipse(0, -44 * s, 46 * s, 7 * s, 0, 0, 7); c.fill();
    if (K.id === 'ours') { [-30, 30].forEach(x => { c.fillStyle = K.body; c.beginPath(); c.arc(x * s, -46 * s, 11 * s, Math.PI, 0); c.fill(); c.fillStyle = '#f3b8c6'; c.beginPath(); c.arc(x * s, -46 * s, 5 * s, Math.PI, 0); c.fill(); }); }
    drawFace(c, kind, 0, 4 * s, s * 1.15);
    c.restore();
  }
  /* the 3D mugs, stacked in a wire rack */
  function mug3D(kind) {
    const K = MUGS[kind];
    const g = new THREE.Group();
    const wrap = cv(512, 160, (c, w, h) => { c.fillStyle = K.body; c.fillRect(0, 0, w, h); drawFace(c, kind, w / 2, h / 2 + 6, 1.55); });
    const mat = std({ map: ctex(wrap), roughness: .25, metalness: 0 });
    const R = .045, H = .085;
    const body = new THREE.Mesh(new THREE.CylinderGeometry(R, R * .9, H, 32, 1, true, -Math.PI, Math.PI * 2), mat); body.position.y = H / 2; g.add(body);
    const inside = new THREE.Mesh(new THREE.CylinderGeometry(R * .93, R * .84, H * .96, 24, 1, true), std({ color: K.id === 'pingouin' ? 0x2a2b32 : 0xf2efe8, roughness: .3, side: THREE.BackSide })); inside.position.y = H / 2 + .002; g.add(inside);
    const base = new THREE.Mesh(new THREE.CircleGeometry(R * .9, 24), std({ color: 0xe8e2d6 })); base.rotation.x = -Math.PI / 2; base.position.y = .004; g.add(base);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(R * .97, .003, 6, 32), std({ color: K.id === 'pingouin' ? 0x2a2b32 : 0xffffff, roughness: .2 })); rim.rotation.x = Math.PI / 2; rim.position.y = H; g.add(rim);
    const scarf = ctex(cv(128, 32, (c, w, h) => scarfPattern(c, K, w, h)));
    const handle = new THREE.Mesh(new THREE.TorusGeometry(.026, .009, 8, 20, Math.PI * 1.15), std({ map: scarf, roughness: .9 }));
    handle.rotation.z = -Math.PI * .575; handle.position.set(R + .004, H * .52, 0); g.add(handle);
    /* the scarf knot at the top of the handle */
    const knot = new THREE.Mesh(new THREE.SphereGeometry(.011, 10, 8), std({ map: scarf, roughness: .9 })); knot.position.set(R + .004, H * .85, 0); g.add(knot);
    /* snouts and ears that stand out */
    if (K.id === 'ours') {
      const sn = new THREE.Mesh(new THREE.SphereGeometry(.016, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), std({ color: 0x8fc3ea, roughness: .3 })); sn.rotation.x = Math.PI / 2; sn.position.set(0, H * .4, R * .98); g.add(sn);
      [-1, 1].forEach(d => { const e = new THREE.Mesh(new THREE.SphereGeometry(.013, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), std({ color: 0xf7f6f2, roughness: .3 })); e.position.set(d * .028, H, .018); g.add(e); });
    }
    if (K.id === 'renne') { const sn = new THREE.Mesh(new THREE.SphereGeometry(.018, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), std({ color: 0x8b5a2b, roughness: .4 })); sn.rotation.x = Math.PI / 2; sn.position.set(0, H * .36, R * .96); g.add(sn); }
    if (K.id === 'neige') { const n = new THREE.Mesh(new THREE.ConeGeometry(.006, .03, 10), std({ color: 0xff8a1e })); n.rotation.x = Math.PI / 2; n.position.set(0, H * .44, R + .014); g.add(n); }
    if (K.id === 'pingouin') { const b = new THREE.Mesh(new THREE.ConeGeometry(.007, .016, 8), std({ color: 0xffa11e })); b.rotation.x = Math.PI / 2; b.position.set(0, H * .46, R + .006); g.add(b); }
    const hit = new THREE.Mesh(new THREE.CylinderGeometry(R + .02, R + .02, H + .02, 10), new THREE.MeshBasicMaterial({ visible: false })); hit.position.y = H / 2; g.add(hit);
    hit.userData.onSelect = () => { sfx.tap(); say(LG ? LG.S.mug : `C’est la tasse ${K.name.replace(/^l’/, 'de l’').replace(/^le /, 'du ')} !`); };
    picks.push(hit);
    return g;
  }
  const mugRack = new THREE.Group();
  {
    const wire = std({ color: 0x2a2a2e, metalness: .7, roughness: .4 });
    const tube = (pts, r = .003) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), 24, r, 5), wire);
    const H = 4 * .07 + .06;
    [-1, 1].forEach(d => mugRack.add(tube([[d * .06, 0, -.05], [d * .06, H, -.05], [d * .06, H + .03, 0], [d * .06, H, .05], [d * .06, 0, .05]])));
    [0, .07, .14, .21].forEach(y => mugRack.add(tube([[-.06, y + .002, -.05], [.06, y + .002, -.05]])));
    const ring = new THREE.Mesh(new THREE.TorusGeometry(.06, .003, 5, 24), wire); ring.rotation.x = Math.PI / 2; ring.position.y = .002; mugRack.add(ring);
    /* stacked: the reindeer at the bottom, then the penguin, snowman, bear */
    [3, 2, 1, 0].forEach((k, i) => { const m = mug3D(k); m.position.y = i * .072; m.rotation.y = .1 * (i % 2 ? 1 : -1); mugRack.add(m); });
  }

  /* ================= the fruit bowl ================= */
  const fruitBowl = new THREE.Group();
  {
    const wire = std({ color: 0x18181a, metalness: .6, roughness: .45 });
    const R = .15, D = .08;
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * Math.PI * 2, pts = [];
      for (let k = 0; k <= 12; k++) { const t = k / 12, r = .04 + (R - .04) * Math.sin(t * Math.PI / 2); pts.push(new THREE.Vector3(Math.cos(a) * r, .02 + D * (1 - Math.cos(t * Math.PI / 2)), Math.sin(a) * r)); }
      fruitBowl.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, .0028, 5), wire));
    }
    [[.04, .02], [.105, .042], [.135, .068], [R, D + .02]].forEach(([r, y]) => { const t = new THREE.Mesh(new THREE.TorusGeometry(r, .0035, 5, 40), wire); t.rotation.x = Math.PI / 2; t.position.y = y; fruitBowl.add(t); });
    const foot = new THREE.Mesh(new THREE.TorusGeometry(.05, .004, 5, 24), wire); foot.rotation.x = Math.PI / 2; foot.position.y = .003; fruitBowl.add(foot);
    [0, 2.1, 4.2].forEach(a => fruitBowl.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(Math.cos(a) * .05, .003, Math.sin(a) * .05), new THREE.Vector3(Math.cos(a) * .04, .02, Math.sin(a) * .04)), 2, .003, 4), wire)));
    const peel = ctex(cv(128, 64, (c, w, h) => { c.fillStyle = '#ff8c1a'; c.fillRect(0, 0, w, h); for (let i = 0; i < 500; i++) { c.fillStyle = Math.random() < .5 ? 'rgba(200,90,0,.35)' : 'rgba(255,190,90,.35)'; c.beginPath(); c.arc(Math.random() * w, Math.random() * h, 1.2, 0, 7); c.fill(); } }));
    const orangeMat = std({ map: peel, roughness: .55 });
    [[0, .075, 0], [.065, .07, .03], [-.06, .07, .04], [.01, .07, -.07], [.02, .13, .01]].forEach(([x, y, z], i) => {
      if (i === 4) return;
      const o = new THREE.Mesh(new THREE.SphereGeometry(.042, 20, 14), orangeMat); o.position.set(x, y, z); o.scale.y = .94; fruitBowl.add(o);
      const nub = new THREE.Mesh(new THREE.SphereGeometry(.005, 6, 4), std({ color: 0x5a6a2a })); nub.position.set(x, y + .04, z); fruitBowl.add(nub);
    });
    const appleTex = ctex(cv(128, 64, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#c8202a'); g.addColorStop(.6, '#d8342a'); g.addColorStop(1, '#e8b040'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(255,220,120,.3)'; for (let x = 0; x < w; x += 5) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + Math.random() * 4, h); c.stroke(); } }));
    const apple = new THREE.Mesh(new THREE.SphereGeometry(.042, 22, 16), std({ map: appleTex, roughness: .3 })); apple.scale.set(1, .9, 1); apple.position.set(-.005, .135, .005); fruitBowl.add(apple);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(.0025, .002, .025, 5), std({ color: 0x4a3020 })); stem.position.set(-.005, .182, .005); stem.rotation.z = .3; fruitBowl.add(stem);
    const hit = new THREE.Mesh(new THREE.CylinderGeometry(.17, .1, .2, 10), new THREE.MeshBasicMaterial({ visible: false })); hit.position.y = .09; fruitBowl.add(hit);
    hit.userData.onSelect = () => { sfx.tap(); say(pick(['Des oranges et une pomme ! Miam !', 'Combien d’oranges ? Un, deux, trois, quatre !', 'Une pomme rouge et quatre oranges.'])); };
    picks.push(hit);
  }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }

  /* ================= the bouquet ================= */
  const bouquet = new THREE.Group();
  const leds = [];
  {
    /* the steel pitcher */
    const prof = [[0, 0], [.07, 0], [.085, .03], [.09, .09], [.08, .16], [.065, .21], [.07, .245], [.085, .27], [.083, .272]].map(([x, y]) => new THREE.Vector2(x, y));
    const steel = std({ color: 0xe4e8ec, metalness: .45, roughness: .28, side: THREE.DoubleSide });
    bouquet.add(new THREE.Mesh(new THREE.LatheGeometry(prof, 40), steel));
    const hp = [[-.088, .23, 0], [-.135, .225, 0], [-.15, .16, 0], [-.12, .08, 0], [-.088, .06, 0]].map(p => new THREE.Vector3(...p));
    bouquet.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hp), 20, .009, 8), steel));
    const spout = new THREE.Mesh(new THREE.ConeGeometry(.03, .05, 12, 1, true), steel); spout.rotation.z = -1.1; spout.position.set(.09, .262, 0); bouquet.add(spout);
    const TOP = new THREE.Vector3(0, .26, 0);
    const stemMat = std({ color: 0x4f7a32, roughness: .7 });
    const stem = (to, r = .003) => { const mid = TOP.clone().lerp(to, .5); mid.x *= 1.15; mid.z *= 1.15; bouquet.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(to.x * .1, .12, to.z * .1), TOP.clone().add(new THREE.Vector3(to.x * .15, 0, to.z * .15)), mid, to]), 10, r, 4), stemMat)); };
    /* where heads go: a dome over the pitcher */
    const dome = (r, y0, h) => { const a = Math.random() * 6.28, k = Math.sqrt(Math.random()); return new THREE.Vector3(Math.cos(a) * r * k, y0 + h * (1 - k * k * .7) + rnd(-.02, .02), Math.sin(a) * r * k); };
    const face = (m, p) => { const n = p.clone().sub(new THREE.Vector3(0, .15, 0)).normalize(); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n); };
    /* a cup-shaped flower from a petal texture: lathe cup, petals cut out by alpha */
    function petalTex(n, base, tip, opts = {}) {
      return ctex(cv(512, 128, (c, w, h) => {
        c.clearRect(0, 0, w, h);
        for (let i = 0; i < n; i++) {
          const x0 = i * w / n, pw = w / n;
          const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, opts.heart || base); g.addColorStop(.35, base); g.addColorStop(1, tip);
          c.fillStyle = g; c.beginPath(); c.moveTo(x0 + pw * .5, 0);
          c.bezierCurveTo(x0 + pw * (opts.thin ? .2 : -.05), h * .45, x0 + pw * (opts.thin ? .25 : .02), h * .95, x0 + pw * .5, h);
          c.bezierCurveTo(x0 + pw * (opts.thin ? .75 : .98), h * .95, x0 + pw * (opts.thin ? .8 : 1.05), h * .45, x0 + pw * .5, 0); c.fill();
          if (opts.speck) { c.fillStyle = opts.speck; for (let k = 0; k < 14; k++) { c.beginPath(); c.arc(x0 + pw * (.35 + Math.random() * .3), h * (.12 + Math.random() * .35), 2.2, 0, 7); c.fill(); } }
        }
      }));
    }
    function cup(tex, R, depth, segs = 24) {
      const pts = []; for (let k = 0; k <= 8; k++) { const t = k / 8; pts.push(new THREE.Vector2(R * t, depth * Math.pow(t, 1.6))); }
      return new THREE.Mesh(new THREE.LatheGeometry(pts, segs), std({ map: tex, alphaTest: .4, side: THREE.DoubleSide, roughness: .7 }));
    }
    const alsT = petalTex(6, '#ffffff', '#fbf6f0', { heart: '#f2d860', speck: '#5a2a2a' });
    const gerT = petalTex(26, '#ffc8a0', '#ffb58a', { thin: true, heart: '#ff9e6e' });
    const rosePeachT = petalTex(5, '#ffd2b0', '#ffe4cc', { heart: '#f4b080' });
    const roseWhiteT = petalTex(5, '#f6f2ea', '#ffffff', { heart: '#e9e2c8' });
    const pomT = ctex(cv(128, 64, (c, w, h) => { c.fillStyle = '#f4f4ee'; c.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { c.strokeStyle = Math.random() < .5 ? 'rgba(200,205,190,.7)' : 'rgba(255,255,255,.9)'; c.beginPath(); c.arc(Math.random() * w, Math.random() * h, 3, 0, 3); c.stroke(); } }));
    /* alstroemerias: little groups of three */
    for (let i = 0; i < 7; i++) { const p = dome(.22, .42, .16); stem(p); for (let k = 0; k < 3; k++) { const f = cup(alsT, .032, .028); const q = p.clone().add(new THREE.Vector3(rnd(-.03, .03), rnd(-.01, .02), rnd(-.03, .03))); f.position.copy(q); face(f, q); f.rotateX(rnd(-.4, .4)); bouquet.add(f); } }
    /* white pompon mums */
    for (let i = 0; i < 6; i++) { const p = dome(.2, .4, .14); stem(p); const m = new THREE.Mesh(new THREE.SphereGeometry(.03, 16, 12), std({ map: pomT, roughness: .9 })); m.position.copy(p); m.scale.y = .8; face(m, p); bouquet.add(m); }
    /* the two roses: layered cups round a bud */
    [[roseWhiteT, 0xf4efe4], [rosePeachT, 0xffc9a4]].forEach(([t, bud], i) => {
      const p = new THREE.Vector3(i ? -.05 : .06, .53, i ? .05 : -.02); stem(p, .0035);
      const r = new THREE.Group(); r.position.copy(p); face(r, p); bouquet.add(r);
      [[.05, .045, 0], [.038, .045, .6], [.026, .04, 1.2]].forEach(([R, d, rot]) => { const c = cup(t, R, d, 20); c.rotation.y = rot; r.add(c); });
      const b = new THREE.Mesh(new THREE.SphereGeometry(.014, 12, 10), std({ color: bud, roughness: .6 })); b.position.y = .03; b.scale.y = 1.3; r.add(b);
    });
    /* peach gerberas: flat, with dark centres */
    for (let i = 0; i < 4; i++) {
      const p = dome(.25, .44, .12); stem(p);
      const f = cup(gerT, .055, .012, 32); f.position.copy(p); face(f, p); bouquet.add(f);
      const cc = new THREE.Mesh(new THREE.CylinderGeometry(.016, .016, .008, 16), std({ color: 0x6a4a18, roughness: .8 })); cc.position.y = .008; f.add(cc);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(.017, .003, 4, 16), std({ color: 0xf0c040 })); ring.rotation.x = Math.PI / 2; ring.position.y = .01; f.add(ring);
    }
    /* pink hypericum berries */
    const berry = std({ color: 0xe88aa8, roughness: .25 });
    for (let i = 0; i < 6; i++) { const p = dome(.26, .4, .14); stem(p, .002); for (let k = 0; k < 5; k++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.009, 10, 8), berry); b.position.copy(p).add(new THREE.Vector3(rnd(-.02, .02), rnd(-.01, .02), rnd(-.02, .02))); b.scale.y = 1.2; bouquet.add(b); } }
    /* leaves: ruscus, spotted leaves, palm fronds */
    const leafTex = (col, spots) => ctex(cv(64, 128, (c, w, h) => { c.fillStyle = col; c.beginPath(); c.moveTo(w / 2, 0); c.bezierCurveTo(w, h * .3, w, h * .7, w / 2, h); c.bezierCurveTo(0, h * .7, 0, h * .3, w / 2, 0); c.fill(); c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 2; c.beginPath(); c.moveTo(w / 2, 4); c.lineTo(w / 2, h - 4); c.stroke(); if (spots) { c.fillStyle = '#e8d860'; for (let i = 0; i < 26; i++) { c.beginPath(); c.arc(10 + Math.random() * 44, 12 + Math.random() * 104, 1.5 + Math.random() * 2, 0, 7); c.fill(); } } }));
    const ruscus = std({ map: leafTex('#2f5a28'), alphaTest: .4, side: THREE.DoubleSide, roughness: .35 });
    const spotted = std({ map: leafTex('#3f6e2c', true), alphaTest: .4, side: THREE.DoubleSide, roughness: .5 });
    const leaf = (mat, p, w, h) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.copy(p); m.lookAt(p.clone().multiplyScalar(2).setY(p.y + .3)); m.rotateZ(rnd(-.6, .6)); bouquet.add(m); };
    for (let i = 0; i < 9; i++) { const p = dome(.3, .3, .14); stem(p, .002); for (let k = 0; k < 5; k++) leaf(ruscus, p.clone().add(new THREE.Vector3(rnd(-.04, .04), -k * .03, rnd(-.04, .04))), .025, .05); }
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28 + .3, p = new THREE.Vector3(Math.cos(a) * .2, .33, Math.sin(a) * .2); stem(p); leaf(spotted, p, .05, .12); }
    const frondTex = ctex(cv(128, 512, (c, w, h) => { c.strokeStyle = '#3d7a30'; c.lineWidth = 4; c.beginPath(); c.moveTo(w / 2, h); c.lineTo(w / 2, 0); c.stroke(); c.lineWidth = 6; for (let y = 20; y < h - 20; y += 14) { const L = 54 * Math.sin(Math.PI * y / h); [-1, 1].forEach(d => { c.beginPath(); c.moveTo(w / 2, y); c.quadraticCurveTo(w / 2 + d * L * .6, y - 6, w / 2 + d * L, y + 12); c.stroke(); }); } }));
    const frondMat = std({ map: frondTex, alphaTest: .3, side: THREE.DoubleSide, roughness: .5 });
    [[.6, 0], [2.6, .1], [4.4, -.1]].forEach(([a, tilt]) => { const geo = new THREE.PlaneGeometry(.2, .55, 1, 8); const pos = geo.attributes.position; for (let i = 0; i < pos.count; i++) { const y = pos.getY(i); pos.setZ(i, -Math.pow((y + .275) / .55, 2) * .14); } geo.computeVertexNormals(); const m = new THREE.Mesh(geo, frondMat); m.position.set(Math.cos(a) * .12, .5, Math.sin(a) * .12); m.rotation.set(0, -a + Math.PI / 2, 0); m.rotateX(-.6 + tilt); bouquet.add(m); });
    /* baby's breath: a cloud of tiny white dots */
    const bb = [], bbc = 900;
    for (let i = 0; i < bbc; i++) { const p = dome(.3, .36, .24); bb.push(p.x, p.y, p.z); }
    const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(bb, 3));
    bouquet.add(new THREE.Points(bg, new THREE.PointsMaterial({ color: 0xffffff, size: .007 })));
    /* little red LED lights wound through it */
    const lp = []; for (let k = 0; k <= 60; k++) { const t = k / 60, a = t * Math.PI * 6; lp.push(new THREE.Vector3(Math.cos(a) * (.1 + .16 * Math.sin(t * Math.PI)), .3 + t * .3, Math.sin(a) * (.1 + .16 * Math.sin(t * Math.PI)))); }
    const lc = new THREE.CatmullRomCurve3(lp);
    bouquet.add(new THREE.Mesh(new THREE.TubeGeometry(lc, 120, .0009, 3), std({ color: 0x8a7a5a, metalness: .8 })));
    lc.getSpacedPoints(34).forEach(p => { const m = new THREE.Mesh(new THREE.SphereGeometry(.0045, 6, 4), new THREE.MeshBasicMaterial({ color: 0xff2020, toneMapped: false })); m.position.copy(p); bouquet.add(m); leds.push(m); });
    const hit = new THREE.Mesh(new THREE.CylinderGeometry(.3, .1, .75, 10), new THREE.MeshBasicMaterial({ visible: false })); hit.position.y = .38; bouquet.add(hit);
    hit.userData.onSelect = () => { sfx.ding(); burst(bouquet.localToWorld(new THREE.Vector3(0, .5, 0)), 30); say(pick(['Quel joli bouquet ! Des roses, des gerberas et des petites lumières rouges.', 'Sens les fleurs ! Mmm…', 'Il y a une rose blanche et une rose pêche. Les vois-tu ?'])); };
    picks.push(hit);
  }

  /* ================= Salem ================= */
  const cat = new THREE.Group();
  const CAT = {};
  {
    const fur = std({ color: 0x141418, roughness: .75 });
    const body = new THREE.Mesh(new THREE.SphereGeometry(.1, 20, 14), fur); body.scale.set(.85, .8, 1.5); body.position.set(0, .17, 0); cat.add(body);
    const chest = new THREE.Mesh(new THREE.SphereGeometry(.026, 12, 8), std({ color: 0xf4f2ee, roughness: .9 })); chest.scale.set(1, 1.3, .35); chest.position.set(0, .2, .132); cat.add(chest);
    const headG = new THREE.Group(); headG.position.set(0, .29, .14); cat.add(headG);
    const head = new THREE.Mesh(new THREE.SphereGeometry(.068, 20, 14), fur); head.scale.set(1.05, .92, .95); headG.add(head);
    const muz = new THREE.Mesh(new THREE.SphereGeometry(.03, 12, 8), fur); muz.scale.set(1.3, .8, .8); muz.position.set(0, -.022, .052); headG.add(muz);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(.007, 8, 6), std({ color: 0x3a2a30 })); nose.position.set(0, -.012, .077); headG.add(nose);
    [-1, 1].forEach(d => {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(.026, .05, 4), fur); ear.position.set(d * .038, .06, -.005); ear.rotation.set(-.15, 0, -d * .35); headG.add(ear);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(.016, 14, 10), new THREE.MeshStandardMaterial({ color: 0xf4d020, emissive: 0xc8a000, emissiveIntensity: .7, roughness: .15 })); eye.position.set(d * .027, .01, .055); eye.scale.z = .6; headG.add(eye);
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(.0105, 10, 8), new THREE.MeshBasicMaterial({ color: 0x050505 })); pupil.scale.set(.32, 1, .5); pupil.position.set(d * .027, .01, .064); headG.add(pupil);
      [.006, -.004].forEach(y => { const w = new THREE.Mesh(new THREE.CylinderGeometry(.0008, .0008, .07, 3), new THREE.MeshBasicMaterial({ color: 0xdddddd })); w.rotation.z = Math.PI / 2 + d * y * 20; w.position.set(d * .045, -.02 + y, .06); headG.add(w); });
    });
    const legs = [[-.045, .12], [.045, .12], [-.045, -.1], [.045, -.1]].map(([x, z]) => { const p = new THREE.Group(); p.position.set(x, .14, z); const l = new THREE.Mesh(new THREE.CylinderGeometry(.016, .014, .14, 8), fur); l.position.y = -.07; p.add(l); const paw = new THREE.Mesh(new THREE.SphereGeometry(.018, 8, 6), fur); paw.position.set(0, -.138, .006); paw.scale.y = .6; p.add(paw); cat.add(p); return p; });
    const tail = []; let prev = cat; const tailRoot = new THREE.Group(); tailRoot.position.set(0, .2, -.14); cat.add(tailRoot); prev = tailRoot;
    for (let i = 0; i < 8; i++) { const s = new THREE.Group(); s.position.set(0, i ? .034 : 0, 0); const m = new THREE.Mesh(new THREE.CylinderGeometry(.011, .013, .036, 6), fur); m.position.y = .017; s.add(m); prev.add(s); prev = s; tail.push(s); }
    tailRoot.rotation.x = -.9;
    const hit = new THREE.Mesh(block(THREE, .24, .4, .42), new THREE.MeshBasicMaterial({ visible: false })); hit.position.y = .2; cat.add(hit);
    cat.userData.old = [body, chest, headG, ...legs, tailRoot];   /* drawn until the real one has come (pluuume-vr.js) */
    Object.assign(CAT, { body, headG, legs, tail, tailRoot, hit, purr: 0, sit: 0, wantSit: 0 });
  }
  cat.scale.setScalar(1.25);
  function meow() {
    tone(620, .12, 'sawtooth', .04, 0, 1.4); tone(880, .28, 'triangle', .07, .08, .55); tone(760, .3, 'sine', .05, .1, .6);
  }
  CAT.hit.userData.onSelect = () => { meow(); CAT.purr = 3; burst(cat.position.clone().add(new THREE.Vector3(0, .4, 0)), 20); setTimeout(() => speak(pick(['Miaou ! C’est Salem !', 'Salem fait ronron…', 'Miaou ! Salem aime les câlins.', 'Salem le chat noir dit bonjour !'])), 500); };
  picks.push(CAT.hit);

  /* ================= pictures on the walls ================= */
  const frames = [];
  const PICS = [
    ['Pluuume fait du ski', 'ski'], ['Tous en luge !', 'luge'], ['Patin sur le lac', 'patin'], ['Abby joue au hockey', 'hockey'],
    ['Un bonhomme de neige', 'bonhomme'], ['Bataille de boules de neige', 'boules'], ['Salem en planche à neige', 'planche'],
    ['Le traîneau d’Abby', 'traineau'], ['Le saut à ski de Pluuume', 'saut']
  ];
  function salem(c, x, y, s, rot = 0) {
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
    c.fillStyle = '#16161c';
    c.beginPath(); c.ellipse(0, 40, 46, 52, 0, 0, 7); c.fill();
    c.beginPath(); c.arc(0, -30, 40, 0, 7); c.fill();
    c.beginPath(); c.moveTo(-34, -48); c.lineTo(-30, -90); c.lineTo(-8, -64); c.fill(); c.beginPath(); c.moveTo(34, -48); c.lineTo(30, -90); c.lineTo(8, -64); c.fill();
    c.lineWidth = 12; c.strokeStyle = '#16161c'; c.lineCap = 'round'; c.beginPath(); c.moveTo(40, 70); c.bezierCurveTo(90, 70, 90, 10, 70, -10); c.stroke();
    c.fillStyle = '#f6f4f0'; c.beginPath(); c.ellipse(0, 18, 12, 15, 0, 0, 7); c.fill();
    c.fillStyle = '#f2d020'; [-15, 15].forEach(d => { c.beginPath(); c.ellipse(d, -32, 10, 8, 0, 0, 7); c.fill(); });
    c.fillStyle = '#111'; [-15, 15].forEach(d => { c.beginPath(); c.ellipse(d, -32, 2.6, 7, 0, 0, 7); c.fill(); });
    c.fillStyle = '#e88aa8'; c.beginPath(); c.moveTo(-5, -18); c.lineTo(5, -18); c.lineTo(0, -12); c.fill();
    c.strokeStyle = 'rgba(230,230,230,.8)'; c.lineWidth = 1.5; [-1, 1].forEach(d => { [-4, 3].forEach(k => { c.beginPath(); c.moveTo(d * 10, -14 + k); c.lineTo(d * 46, -18 + k * 2); c.stroke(); }); });
    c.restore();
  }
  function hat(c, x, y, s, rot = 0) {
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
    c.fillStyle = '#d8232f'; c.beginPath(); c.moveTo(-40, 0); c.quadraticCurveTo(0, -90, 60, -50); c.lineTo(40, 0); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.roundRect ? c.roundRect(-46, -8, 92, 20, 10) : c.rect(-46, -8, 92, 20); c.fill(); c.beginPath(); c.arc(62, -50, 12, 0, 7); c.fill();
    c.restore();
  }
  function scarf(c, x, y, w, col) { c.fillStyle = col; c.beginPath(); c.roundRect ? c.roundRect(x - w / 2, y, w, 18, 9) : c.rect(x - w / 2, y, w, 18); c.fill(); c.fillRect(x + w * .2, y + 10, 16, 46); }
  function paintPicture(c, kind, title, PL, AB) {
    const W = 768, H = 600;
    const night = ['patin', 'traineau', 'saut'].includes(kind);
    const sky = c.createLinearGradient(0, 0, 0, H); if (night) { sky.addColorStop(0, '#26306a'); sky.addColorStop(.6, '#7a5aa0'); sky.addColorStop(1, '#f0b8d0'); } else { sky.addColorStop(0, '#7ec4f0'); sky.addColorStop(.7, '#d8eefa'); sky.addColorStop(1, '#ffffff'); }
    c.fillStyle = sky; c.fillRect(0, 0, W, H);
    if (night) { c.fillStyle = '#fff8d8'; c.beginPath(); c.arc(640, 90, 40, 0, 7); c.fill(); for (let i = 0; i < 60; i++) { c.fillStyle = 'rgba(255,255,255,.8)'; c.fillRect(Math.random() * W, Math.random() * 260, 2, 2); } }
    /* hills and pine trees */
    c.fillStyle = '#eef4fa'; c.beginPath(); c.moveTo(0, 360); c.quadraticCurveTo(200, 280, 420, 350); c.quadraticCurveTo(600, 300, W, 340); c.lineTo(W, H); c.lineTo(0, H); c.fill();
    const pine = (x, y, s) => { c.fillStyle = '#2d6a3e'; for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(x, y - (90 - k * 22) * s); c.lineTo(x - (30 + k * 10) * s, y - (30 - k * 22) * s); c.lineTo(x + (30 + k * 10) * s, y - (30 - k * 22) * s); c.fill(); } c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x, y - 90 * s); c.lineTo(x - 10 * s, y - 70 * s); c.lineTo(x + 10 * s, y - 70 * s); c.fill(); c.fillStyle = '#6a4a2a'; c.fillRect(x - 5 * s, y - 8 * s, 10 * s, 14 * s); };
    [[60, 350, 1.1], [130, 330, .8], [690, 340, 1.2], [610, 320, .8], [360, 330, .6]].forEach(a => pine(...a));
    const ground = () => { c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(0, 470); c.quadraticCurveTo(380, 420, W, 470); c.lineTo(W, H); c.lineTo(0, H); c.fill(); };
    const img = (im, x, y, h, rot = 0, flip = false) => { if (!im) return; const w = h * im.width / im.height; c.save(); c.translate(x, y); c.rotate(rot); if (flip) c.scale(-1, 1); c.drawImage(im, -w / 2, -h / 2, w, h); c.restore(); };
    const skis = (x, y, rot, len = 220) => { c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = '#e83a6a'; c.beginPath(); c.roundRect ? c.roundRect(-len / 2, -6, len, 12, 6) : c.rect(-len / 2, -6, len, 12); c.fill(); c.fillStyle = '#ff7aa0'; c.fillRect(-len / 2, 8, len, 10); c.restore(); };
    const ball = (x, y, r = 16) => { c.fillStyle = '#fff'; c.strokeStyle = '#c8d8e8'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.stroke(); };
    c.lineCap = 'round';
    if (kind === 'ski') {
      c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(0, 220); c.lineTo(W, 520); c.lineTo(W, H); c.lineTo(0, H); c.fill();
      img(PL, 360, 290, 230, .25); skis(370, 402, .38); hat(c, 330, 205, .9, .2);
      c.strokeStyle = '#5a3a8a'; c.lineWidth = 6; c.beginPath(); c.moveTo(420, 310); c.lineTo(470, 420); c.moveTo(300, 320); c.lineTo(330, 440); c.stroke();
      img(AB, 600, 470, 120, .2); salem(c, 140, 230, .7, .15);
      c.strokeStyle = 'rgba(180,200,230,.8)'; c.lineWidth = 4; c.beginPath(); c.moveTo(80, 260); c.lineTo(300, 380); c.stroke();
    } else if (kind === 'luge') {
      c.fillStyle = '#fff'; c.beginPath(); c.moveTo(0, 300); c.quadraticCurveTo(400, 380, W, 560); c.lineTo(W, H); c.lineTo(0, H); c.fill();
      c.save(); c.translate(400, 420); c.rotate(.28); c.fillStyle = '#b84a2a'; c.fillRect(-190, -10, 380, 26); c.strokeStyle = '#8a3418'; c.lineWidth = 8; c.beginPath(); c.moveTo(-200, 40); c.lineTo(180, 40); c.quadraticCurveTo(230, 40, 220, -10); c.stroke(); c.restore();
      img(PL, 330, 330, 190, .2); hat(c, 300, 260, .75, .2); img(AB, 470, 380, 110, .25); salem(c, 200, 320, .55, .2);
    } else if (kind === 'patin') {
      c.fillStyle = '#bfe4f4'; c.beginPath(); c.ellipse(384, 480, 360, 90, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 3; for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(384, 480, 300 - i * 50, 60 - i * 10, 0, .2, 2.5); c.stroke(); }
      img(PL, 300, 360, 220, -.12); hat(c, 300, 285, .8, -.15);
      c.fillStyle = '#ffffff'; [270, 340].forEach(x => { c.fillRect(x - 26, 462, 52, 18); }); c.fillStyle = '#c8ccd2'; [270, 340].forEach(x => c.fillRect(x - 30, 482, 60, 5));
      salem(c, 540, 450, .55, .35); c.strokeStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.moveTo(440, 500); c.quadraticCurveTo(500, 520, 540, 500); c.stroke();
      img(AB, 640, 430, 100);
    } else if (kind === 'hockey') {
      ground(); c.fillStyle = '#c8ecfa'; c.fillRect(0, 440, W, 160);
      img(AB, 300, 380, 190); hat(c, 300, 285, .85);
      c.strokeStyle = '#8a5a2a'; c.lineWidth = 12; c.beginPath(); c.moveTo(380, 330); c.lineTo(440, 500); c.lineTo(500, 500); c.stroke(); c.fillStyle = '#111'; c.beginPath(); c.ellipse(560, 505, 18, 7, 0, 0, 7); c.fill();
      c.strokeStyle = '#e03030'; c.lineWidth = 6; c.strokeRect(620, 400, 120, 100); c.strokeStyle = 'rgba(80,80,80,.4)'; c.lineWidth = 2; for (let x = 630; x < 740; x += 14) { c.beginPath(); c.moveTo(x, 400); c.lineTo(x, 500); c.stroke(); }
      img(PL, 680, 420, 130); salem(c, 120, 440, .45);
    } else if (kind === 'bonhomme') {
      ground(); c.fillStyle = '#fff'; c.strokeStyle = '#d0e0ee'; c.lineWidth = 4; [[384, 470, 80], [384, 370, 58], [384, 290, 42]].forEach(([x, y, r]) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.stroke(); });
      c.fillStyle = '#111'; [[370, 282], [398, 282]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill(); }); c.fillStyle = '#ff8a1e'; c.beginPath(); c.moveTo(384, 292); c.lineTo(430, 300); c.lineTo(384, 302); c.fill();
      hat(c, 384, 255, .7); scarf(c, 384, 322, 110, '#2f8f4e');
      img(PL, 180, 400, 200); hat(c, 175, 320, .75, -.1); img(AB, 590, 450, 130); salem(c, 520, 280, .45, -.1);
    } else if (kind === 'boules') {
      ground(); img(PL, 200, 390, 210); hat(c, 195, 300, .8, -.1); img(AB, 560, 430, 150, 0, true);
      ball(340, 300); ball(420, 260, 14); ball(470, 320, 12); c.strokeStyle = 'rgba(200,220,240,.8)'; c.lineWidth = 3; c.beginPath(); c.moveTo(260, 330); c.quadraticCurveTo(300, 280, 330, 300); c.stroke();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(640, 470, 50, Math.PI, 0); c.fill(); salem(c, 660, 400, .4); ball(600, 350, 12);
    } else if (kind === 'planche') {
      c.fillStyle = '#fff'; c.beginPath(); c.moveTo(0, 260); c.lineTo(W, 500); c.lineTo(W, H); c.lineTo(0, H); c.fill();
      c.save(); c.translate(390, 420); c.rotate(.3); c.fillStyle = '#7a4ae0'; c.beginPath(); c.roundRect ? c.roundRect(-110, -12, 220, 24, 12) : c.rect(-110, -12, 220, 24); c.fill(); c.fillStyle = '#ffd23a'; c.fillRect(-60, -4, 120, 8); c.restore();
      salem(c, 380, 340, 1.0, .1); hat(c, 380, 268, .7, .1);
      img(PL, 140, 260, 150); img(AB, 640, 480, 110);
    } else if (kind === 'traineau') {
      ground(); c.strokeStyle = '#8a3418'; c.lineWidth = 8; c.beginPath(); c.moveTo(150, 500); c.lineTo(420, 500); c.quadraticCurveTo(460, 500, 450, 460); c.stroke(); c.fillStyle = '#c84a2a'; c.fillRect(160, 440, 260, 50);
      img(PL, 260, 380, 170); hat(c, 255, 310, .65); salem(c, 370, 420, .45);
      c.strokeStyle = '#d9b54a'; c.lineWidth = 4; c.beginPath(); c.moveTo(450, 470); c.lineTo(560, 450); c.stroke();
      img(AB, 620, 430, 150); hat(c, 620, 365, .7, .1);
    } else if (kind === 'saut') {
      c.fillStyle = '#fff'; c.beginPath(); c.moveTo(0, 300); c.lineTo(260, 400); c.lineTo(260, 420); c.lineTo(0, 420); c.fill(); ground();
      img(PL, 470, 230, 190, -.3); skis(480, 335, -.25, 260); hat(c, 440, 160, .75, -.3);
      for (let i = 0; i < 6; i++) { c.fillStyle = `hsl(${i * 60},90%,65%)`; c.beginPath(); c.arc(300 + i * 70, 470 - (i % 2) * 20, 10, 0, 7); c.fill(); }
      img(AB, 160, 470, 120); salem(c, 680, 470, .45);
    }
    /* snow falling, and a garland of lights across the top */
    for (let i = 0; i < 90; i++) { c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.arc(Math.random() * W, Math.random() * H, 1 + Math.random() * 2.5, 0, 7); c.fill(); }
    c.strokeStyle = '#2d6a3e'; c.lineWidth = 6; c.beginPath(); c.moveTo(0, 18); for (let x = 0; x <= W; x += 96) c.quadraticCurveTo(x + 48, 50, x + 96, 18); c.stroke();
    ['#ff3a3a', '#ffd23a', '#3ab0ff', '#3aff6a', '#ff5ad8'].forEach((col, k) => { for (let x = 24 + k * 19; x < W; x += 96) { c.fillStyle = col; c.beginPath(); c.arc(x, 30 + Math.sin((x % 96) / 96 * Math.PI) * 6, 6, 0, 7); c.fill(); } });
    c.fillStyle = 'rgba(255,250,240,.92)'; c.fillRect(0, H - 70, W, 70);
    c.fillStyle = '#6a2a7a'; c.font = `700 40px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(title, W / 2, H - 34);
  }
  const PIC_AT = [
    [3.3, 1.75, -7.17, 0], [5.5, 1.75, -7.17, 0], [-5.4, 1.75, -7.17, 0],
    [-7.17, 1.75, -4.6, Math.PI / 2], [-7.17, 1.75, 2.1, Math.PI / 2], [-7.17, 1.75, 5.2, Math.PI / 2],
    [-3.6, 1.75, 7.17, Math.PI], [2.6, 1.75, 7.17, Math.PI], [7.17, 1.9, .8, -Math.PI / 2]
  ];
  const frameMat = std({ color: 0xd4b06a, metalness: .75, roughness: .3 });
  const picCanvases = [];
  PICS.forEach(([title], i) => {
    const [x, y, z, ry] = PIC_AT[i];
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(1.4); group.add(g);
    const fr = new THREE.Mesh(block(THREE, 1.16, .92, .04), frameMat); fr.position.z = .02; g.add(fr);
    const pc = cv(768, 600); picCanvases.push(pc);
    const t = ctex(pc);
    const pic = new THREE.Mesh(new THREE.PlaneGeometry(1.02, .8), new THREE.MeshBasicMaterial({ map: t, toneMapped: false }));
    pic.position.z = .045; g.add(pic); pic.userData.tex = t;
    pic.userData.onSelect = () => { sfx.tap(); burst(g.localToWorld(new THREE.Vector3(0, 0, .2)), 20); say(title + ' !'); };
    picks.push(pic); frames.push(pic);
  });
  let PL = null, AB = null;
  const paintAll = () => { PICS.forEach(([title, kind], i) => { paintPicture(picCanvases[i].getContext('2d'), kind, title, PL, AB); frames[i].userData.tex.needsUpdate = true; }); };
  paintAll();
  const loadImg = (src, done) => { const im = new Image(); im.onload = () => done(im); im.src = src; };
  loadImg('pluuume/pluuume.png', im => { PL = im; paintAll(); });
  loadImg('pluuume/abby.png', im => { AB = im; paintAll(); });

  /* ================= panels on the wall: the lights, the radio ================= */
  function panel(w, h, cw, ch) {
    const c = cv(cw, ch), t = ctex(c);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, toneMapped: false }));
    const back = new THREE.Mesh(block(THREE, w + .05, h + .05, .03), std({ color: 0xf6f1e6, roughness: .4 })); back.position.z = -.016; m.add(back);
    return { m, c: c.getContext('2d'), t, w, h, cw, ch };
  }
  /* buttons: rectangles in canvas pixels, hit by the uv of the pointer */
  function wire(P, buttons, paint) {
    P.m.userData.onSelect = () => {
      const hit = rayRef && rayRef.intersectObject(P.m, false)[0];
      const uv = hit && hit.uv; if (!uv) return;
      const x = uv.x * P.cw, y = (1 - uv.y) * P.ch;
      const b = buttons().find(b => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
      if (b) { b.on(x, y); paint(); }
    };
    picks.push(P.m);
  }
  let rayRef = null;
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); };

  /* the light panel */
  /* on a lectern in the start corner, facing the corner she starts in, so she
     works the switches looking out over the room and sees it change */
  const LP = panel(.72, .54, 720, 540);
  const lectern = new THREE.Group(); lectern.position.set(5.95, 0, 5.95); lectern.rotation.y = Math.PI / 4; group.add(lectern);
  { const brass = std({ color: 0xc9a25a, metalness: .6, roughness: .35 }), wood = std({ color: 0x5a3a26, roughness: .5 });
    const post = new THREE.Mesh(new THREE.CylinderGeometry(.05, .06, 1.0, 14), brass); post.position.y = .5; lectern.add(post);
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(.24, .28, .05, 28), wood); foot.position.y = .025; lectern.add(foot);
    /* a real lectern: the near edge low, the far edge high, and the panel
       lying flat on the board (it was tilted the other way from the board
       and half sunk into it) */
    const top = new THREE.Mesh(block(THREE, .86, .05, .68), wood); top.position.set(0, 1.08, 0); top.rotation.x = .5; lectern.add(top);
    LP.m.position.set(0, .027, .01); LP.m.rotation.x = -Math.PI / 2; LP.m.scale.setScalar(1.05); top.add(LP.m); }
  const LCOLS = [[null, 'Noël', 'multi'], ['#ffd9a0', 'Chaud'], ['#ffffff', 'Blanc'], ['#ff5aa8', 'Rose'], ['#ff2a2a', 'Rouge'], ['#2aff6a', 'Vert'], ['#3a8aff', 'Bleu'], ['#a05aff', 'Violet'], ['#ffd23a', 'Or'], ['rainbow', 'Arc-en-ciel']];
  let lightSel = 0;
  try { const s = JSON.parse(localStorage.getItem('pluuume.lights') || 'null'); if (s) { lightSel = s.sel || 0; light.dim = s.dim ?? .7; } } catch (_) {}
  const applyLight = () => { const v = LCOLS[lightSel][0]; light.rainbow = v === 'rainbow'; light.col = v && v !== 'rainbow' ? v : null; try { localStorage.setItem('pluuume.lights', JSON.stringify({ sel: lightSel, dim: light.dim })); } catch (_) {} };
  applyLight();
  const lightButtons = () => [
    ...LCOLS.map((_, i) => ({ x: 40 + (i % 5) * 132, y: 120 + Math.floor(i / 5) * 140, w: 112, h: 120, on: () => { lightSel = i; applyLight(); sfx.tap(); } })),
    { x: 40, y: 420, w: 80, h: 80, on: () => { light.dim = Math.max(.08, +(light.dim - .1).toFixed(2)); applyLight(); sfx.tap(); } },
    { x: 600, y: 420, w: 80, h: 80, on: () => { light.dim = Math.min(1, +(light.dim + .1).toFixed(2)); applyLight(); sfx.tap(); } },
    { x: 140, y: 420, w: 440, h: 80, on: (x) => { light.dim = Math.max(.08, Math.min(1, (x - 140) / 440)); applyLight(); sfx.tap(); } }
  ];
  function paintLights() {
    const c = LP.c; c.fillStyle = '#fffaf2'; c.fillRect(0, 0, 720, 540);
    c.fillStyle = '#6a2a7a'; c.font = `700 52px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('💡 Les lumières', 360, 60);
    LCOLS.forEach(([col, name], i) => {
      const x = 40 + (i % 5) * 132, y = 120 + Math.floor(i / 5) * 140;
      rr(c, x, y, 112, 120, 18); c.fillStyle = i === lightSel ? '#ffe6f2' : '#f3eee6'; c.fill(); if (i === lightSel) { c.lineWidth = 6; c.strokeStyle = '#c2185b'; c.stroke(); }
      c.beginPath(); c.arc(x + 56, y + 48, 32, 0, 7);
      if (!col || col === 'rainbow') { const g = c.createConicGradient ? c.createConicGradient(0, x + 56, y + 48) : c.createLinearGradient(x + 24, 0, x + 88, 0); ['#ff3355', '#ffb030', '#ffe066', '#33ff88', '#33ddff', '#4477ff', '#a866ff', '#ff3355'].forEach((k, j) => g.addColorStop(j / 7, k)); c.fillStyle = g; } else c.fillStyle = col;
      c.fill(); c.lineWidth = 2; c.strokeStyle = 'rgba(0,0,0,.2)'; c.stroke();
      c.fillStyle = '#5b2a86'; c.font = `600 22px ${FONT}`; c.fillText(name, x + 56, y + 103);
    });
    rr(c, 40, 420, 80, 80, 16); c.fillStyle = '#efe6ff'; c.fill(); rr(c, 600, 420, 80, 80, 16); c.fill();
    c.fillStyle = '#5b2a86'; c.font = `700 54px ${FONT}`; c.fillText('−', 80, 462); c.fillText('+', 640, 462);
    for (let i = 0; i < 10; i++) { const on = i < Math.round(light.dim * 10); rr(c, 150 + i * 43, 430, 34, 60, 8); c.fillStyle = on ? `hsl(${45 - i * 2},100%,${60 + i * 2}%)` : '#e4ddd2'; c.fill(); }
    c.fillStyle = '#8a7a6a'; c.font = `500 22px ${FONT}`; c.fillText('Doux ←  intensité  → Fort', 360, 520);
    LP.t.needsUpdate = true;
  }
  wire(LP, lightButtons, paintLights); paintLights();

  /* the holiday radio */
  const RADIO_URLS = [ST.noel, ST.noelpop, ST.noel];   /* no adverts (stations.js) */
  const radio = { el: null, playing: false, vol: .2, at: 0, status: '', stopped: false, failed: false };
  try { const v = parseFloat(localStorage.getItem('pluuume.radioVol')); if (v >= 0 && v <= 1) radio.vol = v; radio.stopped = localStorage.getItem('pluuume.radioOff') === '1'; } catch (_) {}
  const RP = panel(.9, .42, 900, 420);
  RP.m.position.set(4.6, 1.5, 7.17); RP.m.rotation.y = Math.PI; RP.m.scale.setScalar(1.5); group.add(RP.m);
  function radioTry() {
    if (!radio.playing) return;
    if (radio.at >= RADIO_URLS.length) { radio.playing = false; radio.failed = true; radio.status = 'la radio ne répond pas'; paintRadio(); return; }
    radio.status = 'je cherche la station…'; paintRadio();
    /* each try has its own number: a station gives way to the next one ONCE, however many ways it reports its failure
       (before, an error and the play it interrupted each skipped a station, and one hiccup ran through the whole list) */
    const turn = radio.turn = (radio.turn || 0) + 1; radio.next = () => { if (radio.playing && radio.turn === turn) { radio.at++; radioTry(); } };
    radio.el.src = RADIO_URLS[radio.at]; radio.el.volume = radio.vol;
    const p = radio.el.play();
    /* a station that neither plays nor fails within 9 s counts as silent: on to the next one */
    clearTimeout(radio.wait); const tried = radio.at; radio.wait = setTimeout(() => { if (radio.at === tried && (radio.el.paused || radio.el.readyState < 3)) radio.next(); }, 14000);
    if (p) p.catch(err => { if (radio.turn !== turn || (err && err.name === 'AbortError')) return; if (err && err.name === 'NotAllowedError') { radio.playing = false; radio.status = 'touche ▶ pour écouter'; paintRadio(); return; } radio.next(); });
  }
  function radioStart() {
    if (!radio.el) {
      const el = radioPlayer();
      el.addEventListener('error', () => { if (radio.playing && el.src && radio.next) radio.next(); });
      el.addEventListener('playing', () => { clearTimeout(radio.wait); radio.status = ''; radio.failed = false; paintRadio(); });
      el.addEventListener('waiting', () => { if (radio.playing) { radio.status = 'un instant…'; paintRadio(); } });
      radio.el = el;
    }
    radio.playing = true; radio.at = radio.failed ? 0 : Math.min(radio.at, RADIO_URLS.length - 1); radioTry();
  }
  function radioStop() { clearTimeout(radio.wait); radio.playing = false; radio.status = ''; if (radio.el) { radio.el.pause(); radio.el.removeAttribute('src'); radio.el.load(); } paintRadio(); }
  const saveRadio = () => { try { localStorage.setItem('pluuume.radioVol', String(radio.vol)); localStorage.setItem('pluuume.radioOff', radio.stopped ? '1' : '0'); } catch (_) {} };
  const radioButtons = () => [
    { x: 40, y: 150, w: 150, h: 150, on: () => { if (radio.playing) { radio.stopped = true; radioStop(); } else { radio.stopped = false; radioStart(); } saveRadio(); sfx.tap(); } },
    { x: 230, y: 190, w: 80, h: 80, on: () => { radio.vol = Math.max(0, Math.round(radio.vol * 10 - 1) / 10); saveRadio(); sfx.tap(); } },
    { x: 760, y: 190, w: 80, h: 80, on: () => { radio.vol = Math.min(1, Math.round(radio.vol * 10 + 1) / 10); saveRadio(); sfx.tap(); } },
    { x: 330, y: 190, w: 410, h: 80, on: (x) => { radio.vol = Math.max(0, Math.min(1, Math.round((x - 330) / 41) / 10)); saveRadio(); sfx.tap(); } }
  ];
  function paintRadio() {
    const c = RP.c; c.fillStyle = '#fffaf2'; c.fillRect(0, 0, 900, 420);
    c.fillStyle = '#b3162c'; c.fillRect(0, 0, 900, 12);
    c.textAlign = 'left'; c.textBaseline = 'middle';
    c.fillStyle = '#6a2a7a'; c.font = `700 50px ${FONT}`; c.fillText('🎄 La radio de Noël', 40, 66);
    c.fillStyle = radio.playing ? '#2a9d8f' : '#8a7a6a'; c.font = `600 28px ${FONT}`;
    c.fillText(radio.status || (radio.playing ? '● Noël classique · sans publicité' : 'Noël classique · sans publicité'), 42, 118);
    rr(c, 40, 150, 150, 150, 30); c.fillStyle = radio.playing ? '#ffe0ec' : '#e8f7ee'; c.fill(); c.lineWidth = 5; c.strokeStyle = radio.playing ? '#c2185b' : '#2a9d8f'; c.stroke();
    c.fillStyle = radio.playing ? '#c2185b' : '#2a9d8f';
    if (radio.playing) { c.fillRect(85, 195, 22, 60); c.fillRect(123, 195, 22, 60); } else { c.beginPath(); c.moveTo(92, 190); c.lineTo(150, 225); c.lineTo(92, 260); c.fill(); }
    rr(c, 230, 190, 80, 80, 16); c.fillStyle = '#efe6ff'; c.fill(); rr(c, 760, 190, 80, 80, 16); c.fill();
    c.textAlign = 'center'; c.fillStyle = '#5b2a86'; c.font = `700 54px ${FONT}`; c.fillText('−', 270, 232); c.fillText('+', 800, 232);
    for (let i = 0; i < 10; i++) { const on = i < Math.round(radio.vol * 10); rr(c, 338 + i * 41, 200, 32, 60, 8); c.fillStyle = on ? `hsl(${340 - i * 6},85%,${62 - i}%)` : '#e4ddd2'; c.fill(); }
    c.fillStyle = '#8a7a6a'; c.font = `500 24px ${FONT}`; c.fillText(`volume ${Math.round(radio.vol * 100)} %`, 535, 295);
    RP.t.needsUpdate = true;
  }
  wire(RP, radioButtons, paintRadio); paintRadio();
  const radioAuto = () => { if (!radio.playing && !radio.stopped) radioStart(); };
  const radioOff = () => { if (radio.playing) radioStop(); };

  /* ================= the fireplace ================= */
  /* A stone chimney breast from floor to ceiling with a white mantel, a
     roaring fire in the firebox, and the big picture (the board) hung above.
     The flames are drawn by a little shader on crossed cards, so they move
     like fire and cost almost nothing. */
  function fireplace(H) {
    const g = new THREE.Group();
    const stoneTex = ctex(cv(512, 512, (c, w, h) => {
      c.fillStyle = '#b9aa98'; c.fillRect(0, 0, w, h);
      let y = 0;
      while (y < h) { const rh = 34 + Math.random() * 30; let x = -Math.random() * 60;
        while (x < w) { const rw = 50 + Math.random() * 70, t = 150 + Math.random() * 60;
          c.fillStyle = `rgb(${t + 25},${t + 12},${t - 6})`; c.beginPath(); c.roundRect ? c.roundRect(x + 3, y + 3, rw - 6, rh - 6, 8) : c.rect(x + 3, y + 3, rw - 6, rh - 6); c.fill();
          x += rw; }
        y += rh; }
      for (let i = 0; i < 3000; i++) { c.fillStyle = `rgba(${Math.random() < .5 ? '60,50,40' : '255,250,240'},.08)`; c.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
    }));
    stoneTex.wrapS = stoneTex.wrapT = THREE.RepeatWrapping;
    const stone = std({ map: stoneTex, roughness: .9 });
    const W = 2.6, Dp = .6, mantelY = 1.22;
    /* the breast: two jambs, a lintel, and the chimney up to the ceiling */
    const box = (w, h, d, x, y, z, mat = stone, rep) => { const m = new THREE.Mesh(block(THREE, w, h, d), mat); m.position.set(x, y, z); g.add(m); return m; };
    const st2 = stone.clone(); st2.map = stoneTex.clone(); st2.map.repeat.set(1.4, 1.6); st2.map.needsUpdate = true;
    box(.8, mantelY, Dp, -(W / 2 - .4), mantelY / 2, 0, st2);
    box(.8, mantelY, Dp, (W / 2 - .4), mantelY / 2, 0, st2);
    box(W - 1.6, mantelY - .82, Dp, 0, .82 + (mantelY - .82) / 2, 0, st2);
    const st3 = stone.clone(); st3.map = stoneTex.clone(); st3.map.repeat.set(2, (H - mantelY) / 1.2); st3.map.needsUpdate = true;
    box(W - .2, H - mantelY, Dp - .1, 0, mantelY + (H - mantelY) / 2, -.05, st3);
    /* the firebox, dark and sooty inside */
    const soot = std({ color: 0x1a1210, roughness: 1 });
    box(1.0, .82, .04, 0, .41, -Dp / 2 + .03, soot);
    box(.04, .82, Dp - .06, -.5, .41, 0, soot); box(.04, .82, Dp - .06, .5, .41, 0, soot);
    box(1.0, .04, Dp - .06, 0, .82, 0, soot);
    /* hearth and mantel */
    const white = std({ color: 0xf3efe6, roughness: .5 });
    box(W + .5, .08, .55, 0, .04, Dp / 2 + .2, std({ color: 0x6a6460, roughness: .6 }));
    box(W + .3, .09, Dp + .14, 0, mantelY + .045, .07, white);
    box(W + .18, .06, Dp + .06, 0, mantelY - .02, .05, white);
    /* logs and a grate */
    const bark = std({ color: 0x4a3020, roughness: .9 });
    [[-.18, .13, .02, .5], [.16, .13, -.02, -.45], [0, .23, -.06, .1]].forEach(([x, y, z, r]) => { const l = new THREE.Mesh(new THREE.CylinderGeometry(.065, .07, .62, 10), bark); l.rotation.z = Math.PI / 2; l.rotation.y = r; l.position.set(x, y, z); g.add(l); });
    const iron = std({ color: 0x1c1c1e, metalness: .7, roughness: .5 });
    for (let k = -2; k <= 2; k++) box(.02, .02, .4, k * .16, .06, 0, iron);
    /* the glow of the embers under the logs */
    const ember = new THREE.Mesh(new THREE.PlaneGeometry(.8, .35), new THREE.MeshBasicMaterial({ color: 0xff5a10, transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
    ember.rotation.x = -Math.PI / 2; ember.position.set(0, .09, 0); g.add(ember);
    /* the flames */
    const fireMat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      uniforms: { uT: { value: 0 }, uSeed: { value: 0 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: `uniform float uT; uniform float uSeed; varying vec2 vUv;
        float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
        float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
        void main(){
          vec2 uv = vUv; float t = uT * 1.6 + uSeed;
          float q = n(vec2(uv.x * 4.0, uv.y * 3.0 - t * 2.2)) * .55 + n(vec2(uv.x * 9.0, uv.y * 6.0 - t * 3.4)) * .35;
          float w = (1.0 - uv.y) * .42 + .04;
          float d = abs(uv.x - .5 + (q - .45) * .25 * uv.y) / w;
          float f = clamp(1.0 - d, 0., 1.) * clamp(1.0 - uv.y * (0.85 + q * .5), 0., 1.) * smoothstep(0., .12, uv.y + .05);
          f = pow(f, 1.2) * 1.8;
          vec3 col = mix(vec3(1., .25, .02), vec3(1., .85, .35), clamp(f * 1.2 - uv.y * .4, 0., 1.));
          gl_FragColor = vec4(col * f, f);
        }`
    });
    const flames = [];
    [[-.18, .62, .55], [.16, .58, .5], [0, .75, .65], [-.05, .5, .4], [.22, .45, .35]].forEach(([x, w, h], i) => {
      [0, Math.PI / 2].forEach(r => {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(w * .6, h), fireMat.clone()); m.material.uniforms.uSeed.value = i * 3.7 + r;
        m.position.set(x, .17 + h / 2, -.03 + (i % 2) * .05); m.rotation.y = r + (Math.random() - .5) * .4; g.add(m); flames.push(m);
      });
    });
    const light = new THREE.PointLight(0xff8a3a, 2.2, 7, 1.6); light.position.set(0, .55, .55); g.add(light);
    /* sparks that rise from the fire */
    const NS = OLD ? 8 : 40, spos = new Float32Array(NS * 3), sv = [];
    for (let i = 0; i < NS; i++) { sv.push({ life: Math.random() }); spos[i * 3 + 1] = -9; }
    const sgeo = new THREE.BufferGeometry(); sgeo.setAttribute('position', new THREE.BufferAttribute(spos, 3));
    const sparks = new THREE.Points(sgeo, new THREE.PointsMaterial({ color: 0xffb050, size: .035, map: (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'), r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.4, 'rgba(255,255,255,.5)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c); })(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    g.add(sparks);
    let crackleAt = 1;
    const hit = new THREE.Mesh(block(THREE, 1.1, .85, .2), new THREE.MeshBasicMaterial({ visible: false })); hit.position.set(0, .42, .3); g.add(hit);
    hit.userData.onSelect = () => { sfx.tap(); for (let i = 0; i < 3; i++) setTimeout(() => crackle(1), i * 90); say(pick(['Il fait bon près du feu !', 'Crac, crac, fait le feu.', 'Attention, c’est chaud !'])); };
    picks.push(hit);
    function crackle(v) { tone(180 + Math.random() * 900, .03 + Math.random() * .04, 'square', .02 * v); }
    function update(t, dt, cam) {
      flames.forEach(m => { m.material.uniforms.uT.value = t; });
      const fl = .85 + Math.sin(t * 9.1) * .08 + Math.sin(t * 23.7) * .06 + Math.random() * .06;
      light.intensity = 2.2 * fl; ember.material.opacity = .55 + .3 * fl;
      for (let i = 0; i < NS; i++) {
        const q = sv[i]; q.life -= dt * (.5 + (i % 5) * .1);
        if (q.life <= 0) { q.life = 1; spos[i * 3] = (Math.random() - .5) * .5; spos[i * 3 + 1] = .25; spos[i * 3 + 2] = (Math.random() - .5) * .2; q.vx = (Math.random() - .5) * .1; }
        spos[i * 3] += (q.vx || 0) * dt + Math.sin(t * 3 + i) * .002; spos[i * 3 + 1] += dt * (.35 + (i % 3) * .1);
        if (spos[i * 3 + 1] > .85) spos[i * 3 + 1] = -9;
      }
      sgeo.attributes.position.needsUpdate = true;
      /* crackles, louder as she comes close */
      crackleAt -= dt;
      if (crackleAt <= 0 && cam) { crackleAt = .08 + Math.random() * .5; const d = cam.distanceTo(g.position); if (d < 6) crackle(Math.max(0, 1 - d / 6)); }
    }
    return { group: g, mantelY: mantelY + .09, update, light };
  }

  /* ================= placing, and every frame ================= */
  function update(t, dt, talking, ray) {
    if (ray) rayRef = ray;
    if (radio.el && radio.playing) radio.el.volume = radio.vol * (talking ? .45 : 1);
    leds.forEach((m, i) => { const k = .5 + .5 * Math.sin(t * 3 + i * 1.7); m.material.color.setRGB(1 * (.35 + .65 * k), .1 * k, .1 * k); });
    /* Salem */
    const walking = CAT.walk && CAT.walk.step(dt);
    if (walking) {
      CAT.sit = Math.max(0, CAT.sit - dt * 3);
      const want = Math.atan2(CAT.walk.dir.x, CAT.walk.dir.z); let dy = want - cat.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); cat.rotation.y += dy * Math.min(1, dt * 6);
      CAT.legs.forEach((l, i) => { l.rotation.x = Math.sin(t * 11 + (i === 0 || i === 3 ? 0 : Math.PI)) * .5; });
      CAT.body.position.y = .17 + Math.abs(Math.sin(t * 11)) * .008;
    } else {
      CAT.sit = Math.min(1, CAT.sit + dt * 2);
      CAT.legs.forEach((l, i) => { l.rotation.x = i >= 2 ? -CAT.sit * 1.1 : 0; });
      CAT.body.rotation.x = -CAT.sit * .45; CAT.body.position.y = .17 - CAT.sit * .03;
      CAT.next -= dt;
      if (CAT.next <= 0) { CAT.next = 7 + Math.random() * 14; CAT.walk.go(pick(CAT.spots)); }
    }
    if (walking) CAT.body.rotation.x = 0;
    /* tail swishes; slower when he purrs */
    CAT.tail.forEach((s, i) => { s.rotation.z = Math.sin(t * (CAT.purr > 0 ? 1.5 : 2.6) - i * .5) * .22; s.rotation.x = .12 + (walking ? 0 : .05); });
    CAT.purr = Math.max(0, CAT.purr - dt);
    CAT.headG.rotation.z = CAT.purr > 0 ? Math.sin(t * 3) * .15 : Math.sin(t * .6) * .05;
    if (CAT.purr > 0 && Math.random() < dt * 6) tone(48 + Math.random() * 6, .08, 'sawtooth', .02);
  }
  function startCat(spots, obsFn) {
    CAT.spots = spots; CAT.walk = walker(cat, .45, obsFn); CAT.next = 3;
    cat.position.copy(spots[0]); group.add(cat);
  }

  return {
    route, walker, statics, ob, picks,
    jars, setJars, addCoins, mugRack, drawMug, MUGS, fruitBowl, bouquet, cat, CAT, startCat,
    update, radioAuto, radioOff, radio, paintLights, fireplace
  };
}
