/* ---------------------------------------------------------------------------
   O'MALONE'S — an Irish pub, four times the floor of the lab (26 m × 26 m).

   Along the north wall, the long bar: dark wood, brass foot rail, taps, stools,
   and behind it the mirror and the shelves of bottles. West, a row of snugs.
   East, the stone fireplace with its armchairs, and further on the dartboard.
   North-east, the little stage where the session plays: fiddle, bodhrán,
   guitar, a microphone. Round tables in the middle, barrels to lean on, a
   piano, a chalkboard, pictures and old signs, beams and green lamps.

   Almost everything is made of four shapes drawn as instances (a box, a
   cylinder, a cone, a ball) in five materials, so the whole pub costs a
   couple of dozen draw calls. Labels and names are invented: no real brands.
   It is décor: nothing is served.
   --------------------------------------------------------------------------- */

const FONT = '"Avenir Next", "Nunito", system-ui, -apple-system, sans-serif';
const SERIF = 'Georgia, "Times New Roman", serif';

export function mount({ THREE, scene, camera, renderer, low = false, click = () => {}, leave = () => {} }) {
  const group = new THREE.Group();
  group.visible = false;
  scene.add(group);
  const keys = [];
  const W = 26, D = 26, H = 4.2, hw = W / 2, hd = D / 2;

  const tex = (w, h, draw, rx = 1, ry = 1) => {
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    draw(cv.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = low ? 2 : 8;
    if (rx !== 1 || ry !== 1) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); }
    return t;
  };
  const rnd = (() => { let s = 12345; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  const plane = (w, h, mat, x, y, z, ry = 0, rx = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); group.add(m); return m; };

  /* ---------------- instanced building blocks ---------------- */
  const woodT = tex(256, 256, (g, w, h) => {
    g.fillStyle = '#b89a78'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 160; i++) { g.strokeStyle = `rgba(${40 + rnd() * 40},${20 + rnd() * 20},10,${.08 + rnd() * .18})`; g.lineWidth = 1 + rnd() * 2.5; const y = rnd() * h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + rnd() * 10 - 5, w * .6, y + rnd() * 10 - 5, w, y + rnd() * 6 - 3); g.stroke(); }
  });
  /* what the brass, the glass and the varnish reflect: a warm room with lamps and windows (drawn, not photographed) */
  const ENV = (() => {
    const t = tex(512, 256, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#4a3520'); gr.addColorStop(.35, '#2a1c10'); gr.addColorStop(.5, '#1c120a'); gr.addColorStop(.62, '#3a2414'); gr.addColorStop(1, '#5a3a22'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 14; i++) { const x = rnd() * w, y = 40 + rnd() * 60, r = 8 + rnd() * 14; const rg = g.createRadialGradient(x, y, 0, x, y, r * 2.2); rg.addColorStop(0, 'rgba(255,236,190,1)'); rg.addColorStop(.4, 'rgba(255,190,110,.7)'); rg.addColorStop(1, 'rgba(255,160,60,0)'); g.fillStyle = rg; g.fillRect(x - r * 3, y - r * 3, r * 6, r * 6); }
      g.fillStyle = 'rgba(255,225,160,.8)'; for (const x of [60, 190, 330, 450]) g.fillRect(x, 96, 34, 26);
      g.fillStyle = 'rgba(255,120,40,.9)'; g.fillRect(250, 150, 30, 18);
    });
    t.mapping = THREE.EquirectangularReflectionMapping; return t;
  })();
  const MATS = {
    wood: new THREE.MeshStandardMaterial({ map: woodT, bumpMap: woodT, bumpScale: low ? 0 : .6, roughness: .42, metalness: .0, envMap: ENV, envMapIntensity: .5 }),
    plain: new THREE.MeshStandardMaterial({ roughness: .78 }),
    metal: new THREE.MeshStandardMaterial({ roughness: .22, metalness: 1, envMap: ENV, envMapIntensity: 1.5 }),
    glass: new THREE.MeshStandardMaterial({ roughness: .05, metalness: .25, transparent: true, opacity: .62, envMap: ENV, envMapIntensity: 1.6 }),
    glow: new THREE.MeshBasicMaterial({ toneMapped: false }),
  };
  const GEOS = {
    box: new THREE.BoxGeometry(1, 1, 1),
    cyl: new THREE.CylinderGeometry(.5, .5, 1, low ? 12 : 20),
    cone: new THREE.CylinderGeometry(.22, .5, 1, low ? 12 : 20),
    sph: new THREE.SphereGeometry(.5, low ? 10 : 16, low ? 8 : 12),
  };
  const lists = {};
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
  let frame = new THREE.Matrix4();   /* the piece of furniture being built stands here */
  const put = (shape, mat, sx, sy, sz, x, y, z, color = '#ffffff', rx = 0, ry = 0, rz = 0) => {
    _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s.set(sx, sy, sz)).premultiply(frame);
    (lists[mat + '|' + shape] ??= []).push({ m: _m.clone(), c: new THREE.Color(color) });
  };
  const at = (x, z, ry, fn, y = 0) => { const keep = frame; frame = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new THREE.Vector3(1, 1, 1)).premultiply(keep); fn(); frame = keep; };
  const DARK = '#4a3122', MID = '#7a5638', LIGHT = '#b08d64', BRASS = '#e0b25a', IRON = '#3a3a3e', GREEN = '#1f5a3c', RED = '#7a2424', CREAM = '#efe3c8';

  /* ---------------- shell: floor, walls, ceiling, beams ---------------- */
  {
    const floorT = tex(512, 512, (g, w, h) => {
      for (let i = 0; i < 8; i++) {
        const y0 = i * h / 8;
        g.fillStyle = `rgb(${84 + rnd() * 30},${58 + rnd() * 18},${38 + rnd() * 12})`; g.fillRect(0, y0, w, h / 8);
        for (let k = 0; k < 14; k++) { g.strokeStyle = `rgba(30,15,5,${.1 + rnd() * .15})`; g.beginPath(); const y = y0 + rnd() * h / 8; g.moveTo(0, y); g.lineTo(w, y + rnd() * 4 - 2); g.stroke(); }
        g.fillStyle = 'rgba(20,10,4,.7)'; g.fillRect(0, y0, w, 2);
        const cut = rnd() * w; g.fillRect(cut, y0, 2, h / 8);
      }
    }, 12, 12);
    const f = plane(W, D, new THREE.MeshStandardMaterial({ map: floorT, bumpMap: floorT, bumpScale: low ? 0 : .5, roughness: .5, envMap: ENV, envMapIntensity: .35 }), 0, 0, 0, 0, -Math.PI / 2);
    f.name = 'pub-floor';
    const wallT = tex(512, 1024, (g, w, h) => {
      g.fillStyle = '#23513c'; g.fillRect(0, 0, w, h);                         /* deep green plaster */
      for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${rnd() > .5 ? 255 : 0},${rnd() > .5 ? 255 : 0},200,${rnd() * .03})`; g.fillRect(rnd() * w, rnd() * h * .64, 3, 3); }
      const y0 = h * .64;                                                       /* wainscot */
      g.fillStyle = '#4a2f1e'; g.fillRect(0, y0, w, h - y0);
      for (let i = 0; i < 4; i++) { const x = i * w / 4; g.fillStyle = '#5b3b27'; g.fillRect(x + 14, y0 + 44, w / 4 - 28, h - y0 - 100); g.strokeStyle = '#2c1a10'; g.lineWidth = 5; g.strokeRect(x + 14, y0 + 44, w / 4 - 28, h - y0 - 100); g.strokeStyle = 'rgba(255,220,170,.12)'; g.lineWidth = 2; g.strokeRect(x + 22, y0 + 52, w / 4 - 44, h - y0 - 116); }
      g.fillStyle = '#6b452c'; g.fillRect(0, y0 - 8, w, 26); g.fillStyle = '#2c1a10'; g.fillRect(0, y0 + 18, w, 5);
      g.fillStyle = '#3a2416'; g.fillRect(0, h - 46, w, 46);
      g.fillStyle = '#c9a24a'; g.fillRect(0, y0 - 54, w, 5);                    /* a gold line round the room */
      let sh = g.createLinearGradient(0, 0, 0, h * .3); sh.addColorStop(0, 'rgba(0,0,0,.5)'); sh.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = sh; g.fillRect(0, 0, w, h * .3);
      sh = g.createLinearGradient(0, h * .86, 0, h); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.55)'); g.fillStyle = sh; g.fillRect(0, h * .86, w, h * .14);
    }, 7, 1);
    const wm = new THREE.MeshStandardMaterial({ map: wallT, roughness: .85 });
    plane(W, H, wm, 0, H / 2, -hd, 0); plane(W, H, wm, 0, H / 2, hd, Math.PI);
    plane(D, H, wm, hw, H / 2, 0, -Math.PI / 2); plane(D, H, wm, -hw, H / 2, 0, Math.PI / 2);
    plane(W, D, new THREE.MeshStandardMaterial({ color: '#d9c7a1', roughness: .95 }), 0, H, 0, 0, Math.PI / 2);
    for (let i = 0; i < 7; i++) put('box', 'wood', W, .28, .24, 0, H - .14, -hd + 1.9 + i * 3.7, DARK);
    for (const x of [-6.5, 0, 6.5]) put('box', 'wood', .3, .34, D, x, H - .17, 0, DARK);
    for (const [x, z] of [[-6.5, -2], [6.5, -2], [-6.5, 5.4], [6.5, 5.4]]) { put('box', 'wood', .3, H, .3, x, H / 2, z, DARK); put('box', 'wood', .44, .2, .44, x, .1, z, DARK); put('box', 'wood', .44, .14, .44, x, H - .4, z, DARK); }
  }
  group.add(new THREE.HemisphereLight(0xffe6c2, 0x3a2414, low ? 2.1 : 1.6));
  { const d = new THREE.DirectionalLight(0xffd9a8, low ? 1.1 : .7); d.position.set(4, 8, 6); group.add(d); }

  /* ---------------- furniture ---------------- */
  const stool = (x, z, seat = GREEN) => at(x, z, 0, () => {
    put('cyl', 'plain', .37, .07, .37, 0, .77, 0, seat); put('cyl', 'wood', .39, .03, .39, 0, .725, 0, DARK);
    put('cyl', 'metal', .05, .7, .05, 0, .37, 0, BRASS); put('cyl', 'metal', .42, .03, .42, 0, .015, 0, BRASS); put('cyl', 'metal', .3, .02, .3, 0, .28, 0, BRASS); shade(0, 0, .9);
  });
  const chair = (x, z, ry) => at(x, z, ry, () => {
    put('box', 'wood', .42, .05, .42, 0, .46, 0, MID);
    for (const [a, b] of [[-.18, -.18], [.18, -.18], [-.18, .18], [.18, .18]]) put('box', 'wood', .045, .46, .045, a, .23, b, DARK);
    for (const a of [-.18, .18]) put('box', 'wood', .045, .5, .045, a, .72, .19, DARK);
    put('box', 'wood', .4, .1, .03, 0, .9, .19, MID); put('box', 'wood', .4, .06, .03, 0, .7, .19, MID);
  });
  const lamp = (x, z, y = 2.35, shade = GREEN) => {
    put('cyl', 'metal', .015, H - y - .1, .015, x, (H + y) / 2 + .05, z, IRON);
    put('cone', 'plain', .46, .22, .46, x, y, z, shade); put('sph', 'glow', .11, .11, .11, x, y - .1, z, '#ffe2a6');
    pools.push([x, z]);
  };
  const pools = [], shades = [], mats = [[], [], []];   /* lamp pools, soft dark under things, beer mats per house brand */
  const shade = (x, z, w, d = w) => { const v = new THREE.Vector3(x, 0, z).applyMatrix4(frame); shades.push([v.x, v.z, w, d]); };
  const mat = (b, x, y, z) => { const v = new THREE.Vector3(x, y, z).applyMatrix4(frame); mats[b].push([v.x, v.y, v.z, rnd() * 6]); };
  const roundTable = (x, z, n = 4, turn = 0) => at(x, z, turn, () => {
    put('cyl', 'wood', 1.0, .05, 1.0, 0, .75, 0, MID); put('cyl', 'wood', .11, .7, .11, 0, .37, 0, DARK); put('cyl', 'metal', .56, .04, .56, 0, .02, 0, IRON);
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; chair(Math.sin(a) * .86, Math.cos(a) * .86, a); }
    put('cyl', 'glass', .07, .1, .07, .12, .83, .1, '#fff2c0'); put('sph', 'glow', .035, .05, .035, .12, .87, .1, '#ffcf70');   /* a candle */
    shade(0, 0, 2.6); mat(Math.floor(rnd() * 3), -.2, .777, .12); mat(Math.floor(rnd() * 3), .1, .777, -.25);
  });
  const barrel = (x, z, tall = .95) => at(x, z, 0, () => {
    put('cyl', 'wood', .6, tall, .6, 0, tall / 2, 0, MID); put('cyl', 'wood', .68, tall * .55, .68, 0, tall / 2, 0, MID);
    for (const f of [.08, .3, .7, .92]) put('cyl', 'metal', (f > .2 && f < .8 ? .7 : .63), .035, (f > .2 && f < .8 ? .7 : .63), 0, tall * f, 0, IRON);
    put('cyl', 'wood', .56, .02, .56, 0, tall + .005, 0, DARK); shade(0, 0, 1.3); mat(Math.floor(rnd() * 3), .08, tall + .017, .05);
  });
  const booth = (x, z, ry) => at(x, z, ry, () => {          /* a snug: two benches face to face, a table, high backs */
    for (const s of [-1, 1]) {
      put('box', 'wood', 1.7, .42, .56, 0, .21, s * .95, DARK); put('box', 'plain', 1.66, .1, .52, 0, .47, s * .95, RED);
      put('box', 'wood', 1.7, 1.5, .1, 0, .75, s * 1.28, DARK); put('box', 'plain', 1.6, .62, .08, 0, .88, s * 1.2, RED);
      put('box', 'glass', 1.6, .46, .03, 0, 1.75, s * 1.28, '#e9d9a8'); put('box', 'wood', 1.7, .07, .12, 0, 2.02, s * 1.28, DARK);
    }
    put('box', 'wood', 1.25, .06, .78, .1, .75, 0, MID); put('box', 'wood', .12, .72, .5, .1, .36, 0, DARK); shade(0, 0, 2.6, 3.4); mat(0, .3, .783, .2); mat(1, -.1, .783, -.2);
    put('cyl', 'glass', .07, .1, .07, .2, .83, 0, '#fff2c0'); put('sph', 'glow', .035, .05, .035, .2, .87, 0, '#ffcf70');
  });

  /* ---- the bar (north) ---- */
  const BZ = -10.2, BX0 = -9.5, BX1 = 5.5, BL = BX1 - BX0, BC = (BX0 + BX1) / 2;
  {
    put('box', 'wood', BL, 1.05, .7, BC, .525, BZ, DARK);
    put('box', 'wood', BL + .3, .07, 1.0, BC, 1.085, BZ + .08, MID);
    put('box', 'wood', BL + .1, .1, .06, BC, 1.0, BZ + .38, LIGHT);
    for (let x = BX0 + .75; x < BX1; x += 1.5) { put('box', 'wood', 1.1, .7, .03, x, .55, BZ + .36, MID); put('box', 'wood', .9, .5, .03, x, .55, BZ + .375, DARK); }
    put('cyl', 'metal', .06, BL, .06, BC, .2, BZ + .62, BRASS, 0, 0, Math.PI / 2);
    for (let x = BX0 + .5; x < BX1; x += 2) put('cyl', 'metal', .035, .3, .035, x, .2, BZ + .49, BRASS, Math.PI / 2);
    /* the end of the bar turns back to the wall, with a flap */
    put('box', 'wood', .7, 1.05, 2.4, BX1 + .35, .525, BZ - 1.2 + .35, DARK); put('box', 'wood', .95, .07, 2.6, BX1 + .35, 1.085, BZ - 1.1 + .35, MID);
    shades.push([BC, BZ + .35, BL + 1, 2.2]); for (let i = 0; i < 12; i++) mats[i % 3].push([BX0 + .8 + i * 1.2 + rnd() * .3, 1.123, BZ + .18 + rnd() * .2, rnd() * 6]);
    for (let i = 0; i < 10; i++) stool(BX0 + .9 + i * 1.45, BZ + 1.05, i % 3 === 1 ? RED : GREEN);
    /* taps: three fonts, brass, with their handles */
    for (const x of [-6, -2, 2]) at(x, BZ + .05, 0, () => {
      put('box', 'metal', .7, .04, .26, 0, 1.14, .16, IRON);                               /* drip tray */
      put('cyl', 'metal', .09, .42, .09, 0, 1.33, -.08, BRASS); put('box', 'metal', .62, .1, .12, 0, 1.56, -.08, BRASS);
      ['#151515', '#8a1a1e', '#1d5a3c'].forEach((c, i) => { const hx = (i - 1) * .2;
        put('cyl', 'metal', .03, .1, .03, hx, 1.5, .02, BRASS, Math.PI / 2); put('cyl', 'metal', .022, .1, .022, hx, 1.46, .07, BRASS);
        put('box', 'plain', .05, .2, .04, hx, 1.71, -.06, c, -.25); put('sph', 'plain', .06, .06, .06, hx, 1.82, -.09, c); });
    });
    /* a few glasses left on the bar, a till, bar towels, a bell */
    for (const [x, full] of [[-7.6, 1], [-4.2, 1], [-3.9, 0], [.4, 1], [3.6, 0], [4.4, 1]]) at(x, BZ + .22, 0, () => {
      if (full) { put('cone', 'plain', .088, .125, .088, 0, 1.183, 0, '#120a07', Math.PI); put('cone', 'plain', .09, .03, .09, 0, 1.262, 0, '#f1e2c2', Math.PI); }
      else put('cone', 'glass', .088, .16, .088, 0, 1.2, 0, '#f4f4f4', Math.PI);
    });
    put('box', 'metal', .46, .3, .4, 4.9, 1.27, BZ - .05, IRON); put('box', 'metal', .4, .12, .3, 4.9, 1.47, BZ - .1, BRASS); put('box', 'plain', .3, .1, .02, 4.9, 1.47, BZ + .06, '#1d3a2a');
    for (const x of [-8.4, -.6, 2.9]) put('box', 'plain', .5, .012, .22, x, 1.126, BZ + .3, x < 0 ? GREEN : RED);
    put('cyl', 'metal', .02, .28, .02, -9.2, 1.26, BZ, BRASS); put('cone', 'metal', .16, .14, .16, -9.2, 1.38, BZ, BRASS);
    /* the glass rack hanging over the bar */
    put('box', 'wood', BL - 2, .06, .5, BC, 2.45, BZ + .05, DARK); put('box', 'wood', BL - 2, .05, .05, BC, 2.3, BZ + .28, DARK); put('box', 'wood', BL - 2, .05, .05, BC, 2.3, BZ - .18, DARK);
    for (let x = BX0 + 1.2; x < BX1 - 1; x += 2.6) for (const z of [.28, -.18]) put('cyl', 'metal', .02, H - 2.45, .02, x, (H + 2.45) / 2, BZ + z, IRON);
    for (let x = BX0 + 1.3; x < BX1 - 1.2; x += (low ? .5 : .26)) for (const z of [.2, -.1]) put('cone', 'glass', .09, .16, .09, x, 2.33, BZ + z, '#ffffff', Math.PI);
    /* the back bar: cupboards, shelves, bottles, and the mirror between */
    const WZ = -hd + .28;
    put('box', 'wood', BL, 1.0, .55, BC, .5, WZ, DARK); put('box', 'wood', BL + .1, .05, .62, BC, 1.025, WZ + .02, MID);
    for (let x = BX0 + .75; x < BX1; x += 1.5) { put('box', 'wood', 1.2, .7, .02, x, .5, WZ + .285, MID); put('sph', 'metal', .04, .04, .04, x + .45, .55, WZ + .3, BRASS); }
    for (const x of [BX0, BX0 + BL / 4, BC - 4.2, BC + 4.2, BX1 - BL / 4 + 0, BX1]) put('box', 'wood', .14, 2.3, .32, x, 2.15, WZ - .1, DARK);
    put('box', 'wood', BL + .3, .22, .4, BC, 3.38, WZ - .08, DARK); put('box', 'wood', BL + .5, .08, .5, BC, 3.52, WZ - .06, MID);
    const COLS = ['#7a4a12', '#2f5d2a', '#d9c9a0', '#3a1d0c', '#a0522d', '#1f3d5a', '#c8902c'];
    for (const y of [1.45, 1.95, 2.45, 2.95]) {
      const mid = y < 2.9;
      for (const [a, b] of mid ? [[BX0 + .1, BC - 4.3], [BC + 4.3, BX1 - .1]] : [[BX0 + .1, BX1 - .1]]) {
        put('box', 'wood', b - a, .04, .3, (a + b) / 2, y, WZ - .08, MID);
        for (let x = a + .12; x < b - .08; x += (low ? .34 : .17) + rnd() * .05) {
          const c = COLS[Math.floor(rnd() * COLS.length)], h = .2 + rnd() * .09, r = .065 + rnd() * .02, z = WZ - .06 + rnd() * .06;
          put('cyl', 'glass', r, h, r, x, y + .02 + h / 2, z, c); put('cyl', 'glass', r * .4, .09, r * .4, x, y + .02 + h + .045, z, c);
          if (!low) put('box', 'plain', r * .9, h * .4, .004, x, y + .02 + h * .45, z + r / 2, rnd() > .5 ? CREAM : '#e9d08a');
        }
      }
    }
    /* the mirror, with the house name across it */
    const mirT = tex(1024, 256, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#5d6b68'); gr.addColorStop(.45, '#a9b6b1'); gr.addColorStop(.55, '#8e9c98'); gr.addColorStop(1, '#55625f'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#c9a24a'; g.lineWidth = 10; g.strokeRect(14, 14, w - 28, h - 28); g.lineWidth = 3; g.strokeRect(30, 30, w - 60, h - 60);
      g.fillStyle = '#c9a24a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 104px ${SERIF}`; g.fillText('O’MALONE’S', w / 2, h / 2 - 14);
      g.font = `italic 34px ${SERIF}`; g.fillText('Céad míle fáilte  ·  Cent mille bienvenues', w / 2, h / 2 + 68);
    });
    plane(8.3, 1.42, new THREE.MeshStandardMaterial({ map: mirT, roughness: .42, metalness: .5, envMap: ENV, envMapIntensity: .8 }), BC, 2.2, -hd + .06);
    put('box', 'wood', 8.6, .12, .1, BC, 2.96, -hd + .08, MID); put('box', 'wood', 8.6, .12, .1, BC, 1.44, -hd + .08, MID);
    for (const x of [BC - 4.3, BC + 4.3]) put('box', 'wood', .12, 1.6, .1, x, 2.2, -hd + .08, MID);
    for (const x of [-7.2, -3.4, .4, 4.2]) lamp(x, BZ + .1, 2.85, BRASS);
    /* barrels at the open end, to lean on */
    barrel(BX0 - 1.4, BZ + .3, 1.1); barrel(BX0 - 2.4, BZ - 1.2, .95);
  }

  /* ---- the snugs (west) ---- */
  for (let i = 0; i < 4; i++) { const z = -5.2 + i * 4.1; booth(-hw + 1.35, z, 0); lamp(-hw + 1.4, z, 2.3, RED); }

  /* ---- tables in the middle ---- */
  const TABLES = [[-4.6, -5.4, 4], [-.2, -6.2, 3], [-4.4, -.6, 4], [.6, -1.6, 4], [-4.6, 4.2, 4], [.2, 3.4, 5], [-2.2, 8.2, 4], [3.6, 7.6, 3], [4.6, -5.2, 4]];
  TABLES.forEach(([x, z, n], i) => { roundTable(x, z, n, i * .7); lamp(x, z, 2.2, i % 2 ? GREEN : '#234a6b'); });
  barrel(2.9, 1.2, 1.1); barrel(-7.6, 9.6, 1.1); stool(3.7, 1.5, RED); stool(2.3, .4, RED);
  barrel(-11.6, 11.4); barrel(-10.7, 11.8, .9); barrel(-11.3, 10.4, .9);

  /* ---- the fireplace (east), armchairs and a rug ---- */
  const FZ = -1.6, fire = [];
  {
    const stoneT = tex(512, 512, (g, w, h) => {
      g.fillStyle = '#2a2826'; g.fillRect(0, 0, w, h);
      for (let r = 0; r < 9; r++) { let x = -rnd() * 60; while (x < w) { const sw = 60 + rnd() * 90, sh = h / 9; const v = 62 + rnd() * 44; g.fillStyle = `rgb(${v},${v - 5},${v - 12})`; g.beginPath(); g.roundRect(x + 4, r * sh + 4, sw - 8, sh - 8, 12); g.fill(); x += sw; } }
    });
    const stone = new THREE.MeshStandardMaterial({ map: stoneT, roughness: .95 });
    const sb = (w, h, d, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), stone); m.position.set(x, y, z); group.add(m); };
    const X = hw - .45;
    sb(.9, H, 3.6, X, H / 2, FZ);                                  /* the chimney breast */
    sb(.5, 1.5, .7, X - .55, .75, FZ - 1.25); sb(.5, 1.5, .7, X - .55, .75, FZ + 1.25); sb(.5, .5, 3.2, X - .55, 1.75, FZ);
    sb(1.3, .12, 3.6, X - .8, .06, FZ);                            /* the hearth */
    put('box', 'wood', .5, .14, 3.5, X - .62, 2.07, FZ, DARK);     /* the mantel */
    put('box', 'plain', .1, 1.5, 1.8, X - .42, .75, FZ, '#0c0a09');
    put('cyl', 'wood', .16, .9, .16, X - .62, .22, FZ - .1, '#3a2416', Math.PI / 2); put('cyl', 'wood', .15, .85, .15, X - .7, .22, FZ + .15, '#4a2c18', Math.PI / 2, .5); put('cyl', 'wood', .14, .8, .14, X - .62, .37, FZ + .02, '#2e1c10', Math.PI / 2, -.3);
    put('box', 'metal', .04, .3, 1.5, X - 1.0, .27, FZ, IRON); for (const z of [-.7, 0, .7]) put('box', 'metal', .3, .04, .04, X - .88, .14, FZ + z, IRON);
    for (const [z, c] of [[-1.3, BRASS], [-.9, '#7a8a8a'], [1.2, BRASS]]) put('cyl', 'metal', .1, .28, .1, X - .62, 2.28, FZ + z, c);
    put('box', 'wood', .06, .4, .4, X - .62, 2.36, FZ + 1.0, MID, 0, 0, 0); put('cyl', 'plain', .32, .04, .32, X - .58, 2.36, FZ + 1.0, CREAM, 0, 0, Math.PI / 2);   /* a clock */
    const flameT = tex(128, 128, (g, w) => { const r = g.createRadialGradient(w / 2, w * .62, 2, w / 2, w * .55, w * .5); r.addColorStop(0, 'rgba(255,240,170,1)'); r.addColorStop(.35, 'rgba(255,150,40,.85)'); r.addColorStop(1, 'rgba(255,60,0,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); });
    for (let i = 0; i < (low ? 3 : 6); i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameT, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false })); s.position.set(X - .66, .55, FZ - .35 + i * (low ? .35 : .14)); s.userData.ph = rnd() * 6; group.add(s); fire.push(s); }
    if (!low) { const pl = new THREE.PointLight(0xff9040, 14, 9, 1.6); pl.position.set(X - 1.2, .9, FZ); group.add(pl); fire.light = pl; }
    const rugT = tex(256, 256, (g, w, h) => { g.fillStyle = '#6b1f1f'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d8b56a'; g.lineWidth = 8; g.strokeRect(14, 14, w - 28, h - 28); g.lineWidth = 3; g.strokeRect(34, 34, w - 68, h - 68); g.fillStyle = '#1f4a3a'; g.beginPath(); g.ellipse(w / 2, h / 2, 60, 80, 0, 0, 7); g.fill(); g.strokeStyle = '#d8b56a'; g.stroke(); });
    plane(3.2, 4.4, new THREE.MeshStandardMaterial({ map: rugT, roughness: .95 }), X - 3.0, .012, FZ, 0, -Math.PI / 2);
    const armchair = (x, z, ry) => at(x, z, ry, () => { put('box', 'plain', .9, .34, .85, 0, .3, 0, GREEN); put('box', 'plain', .9, .75, .22, 0, .78, .36, GREEN); for (const s of [-1, 1]) put('box', 'plain', .2, .34, .85, s * .45, .6, 0, GREEN); put('box', 'plain', .62, .1, .6, 0, .5, -.06, '#2a7049'); for (const [a, b] of [[-.36, -.34], [.36, -.34], [-.36, .34], [.36, .34]]) put('cyl', 'wood', .07, .13, .07, a, .065, b, DARK); });
    armchair(X - 2.5, FZ - 1.7, 2.6); armchair(X - 2.5, FZ + 1.7, .55); armchair(X - 4.4, FZ, Math.PI / 2 * 3);
    at(X - 2.9, FZ, 0, () => { put('cyl', 'wood', .6, .05, .6, 0, .5, 0, MID); put('cyl', 'wood', .09, .48, .09, 0, .25, 0, DARK); put('box', 'plain', .26, .04, .18, .05, .545, 0, RED); });
    lamp(X - 3.0, FZ, 2.5, RED);
  }

  /* ---- the stage (north-east): the session's corner ---- */
  let musicKey = null;
  {
    const SX = 10.1, SZ = -10.3;
    put('box', 'wood', 5.4, .26, 5.0, SX, .13, SZ, MID); put('box', 'wood', 5.5, .05, 5.1, SX, .27, SZ, LIGHT); put('box', 'wood', 1.6, .13, .5, SX - 1.4, .065, SZ + 2.75, MID);
    const curtT = tex(256, 256, (g, w, h) => { for (let i = 0; i < 16; i++) { const gr = g.createLinearGradient(i * 16, 0, i * 16 + 16, 0); gr.addColorStop(0, '#5a1414'); gr.addColorStop(.5, '#8a2222'); gr.addColorStop(1, '#4a1010'); g.fillStyle = gr; g.fillRect(i * 16, 0, 16, h); } }, 3, 1);
    const cm = new THREE.MeshStandardMaterial({ map: curtT, roughness: .95 });
    plane(5.2, 3.2, cm, SX, 1.9, -hd + .05); plane(4.8, 3.2, cm, hw - .05, 1.9, SZ, -Math.PI / 2);
    const Y = .29;
    at(SX - 1.3, SZ + .2, .3, () => {                                         /* the fiddle on its chair */
      chair(0, 0, Math.PI); put('box', 'wood', .2, .05, .34, 0, .52 + Y * 0, -.02, '#9a4a1c', 0, .5); put('box', 'wood', .035, .03, .3, .12, .535, -.24, '#2a1a10', 0, .5); put('cyl', 'wood', .012, .62, .012, -.1, .56, .02, LIGHT, Math.PI / 2, 0, .9);
    }, Y);
    at(SX + .2, SZ - .6, 0, () => {                                           /* the bodhrán, leaning on a stool, with its tipper */
      stool(0, 0, RED); put('cyl', 'wood', .5, .1, .5, 0, 1.06, .02, MID, 1.1); put('cyl', 'plain', .47, .012, .47, 0, 1.085, .065, '#eadfc6', 1.1); put('cyl', 'wood', .02, .22, .02, .2, .83, .1, DARK, 0, 0, 1.2);
    }, Y);
    at(SX + 1.5, SZ + .3, -.5, () => {                                        /* the guitar on its stand */
      put('cyl', 'metal', .02, .7, .02, 0, .35, .1, IRON); for (const a of [-.5, .5]) put('cyl', 'metal', .015, .45, .015, a * .3, .12, .1, IRON, 0, 0, a * 1.6);
      put('cyl', 'wood', .4, .1, .4, 0, .42, 0, '#b5651d', Math.PI / 2 - .15); put('cyl', 'wood', .3, .1, .3, 0, .68, .04, '#b5651d', Math.PI / 2 - .15); put('cyl', 'plain', .1, .105, .1, 0, .6, .028, '#1a0f0a', Math.PI / 2 - .15);
      put('box', 'wood', .055, .62, .03, 0, 1.1, .1, '#3a2416', -.15); put('box', 'wood', .08, .16, .03, 0, 1.47, .155, '#2a1a10', -.15);
    }, Y);
    at(SX - .2, SZ + 1.3, 0, () => {                                          /* the microphone */
      put('cyl', 'metal', .32, .03, .32, 0, .015, 0, IRON); put('cyl', 'metal', .022, 1.45, .022, 0, .74, 0, IRON); put('cyl', 'metal', .035, .14, .035, 0, 1.5, .04, IRON, .9); put('sph', 'metal', .07, .07, .07, 0, 1.55, .1, '#9a9aa2');
    }, Y);
    at(SX + 2.0, SZ - 1.7, 0, () => { put('box', 'plain', .6, .5, .32, 0, .25, 0, '#1a1a1c'); put('box', 'plain', .52, .36, .02, 0, .27, .165, '#3a332a'); put('box', 'metal', .5, .05, .02, 0, .47, .165, BRASS); }, Y);
    at(SX - 2.0, SZ - 1.4, .4, () => { chair(0, 0, Math.PI); put('box', 'plain', .3, .12, .16, 0, .55, 0, '#1c1c1c'); put('box', 'plain', .16, .13, .17, 0, .55, 0, '#e8dcc0'); }, Y);   /* a squeezebox */
    lamp(SX - .8, SZ + .4, 3.0, BRASS); lamp(SX + 1.2, SZ - .4, 3.0, BRASS);
    /* the notice: press it and the session plays (or rests) */
    const signT = tex(512, 320, (g, w, h) => { g.fillStyle = '#16301f'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c9a24a'; g.lineWidth = 10; g.strokeRect(10, 10, w - 20, h - 20);
      g.fillStyle = '#e9d08a'; g.textAlign = 'center'; g.font = `700 64px ${SERIF}`; g.fillText('SEISIÚN', w / 2, 92); g.font = `italic 36px ${SERIF}`; g.fillText('Musique ce soir · Ceol anocht', w / 2, 150);
      g.fillStyle = '#fff'; g.font = `700 44px ${FONT}`; g.fillText('♫  Appuie ici  ♫', w / 2, 240); g.font = `500 26px ${FONT}`; g.fillStyle = '#cfe3d6'; g.fillText('pour lancer ou arrêter la musique', w / 2, 284); });
    musicKey = plane(1.3, .81, new THREE.MeshBasicMaterial({ map: signT, toneMapped: false }), SX - 3.1, 1.75, SZ + 2.0, -Math.PI / 2 - .9);
    put('cyl', 'wood', .07, 1.35, .07, SX - 3.1, .675, SZ + 2.0, DARK); put('cyl', 'wood', .4, .04, .4, SX - 3.1, .02, SZ + 2.0, DARK);
    musicKey.name = 'pub-music'; musicKey.userData = { hover: 0, onSelect: () => { click(); jig.toggle(); } }; keys.push(musicKey);
  }

  /* ---- darts (east wall, south part) ---- */
  const darts = [];
  let board = null, lastRay = null, dartN = 0;
  {
    const DZ = 6.4, X = hw - .06;
    const dT = tex(512, 512, (g, w) => {
      const c = w / 2; g.fillStyle = '#111'; g.beginPath(); g.arc(c, c, 250, 0, 7); g.fill();
      const NUM = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
      for (let i = 0; i < 20; i++) { const a0 = (i - .5) / 20 * Math.PI * 2 - Math.PI / 2, a1 = (i + .5) / 20 * Math.PI * 2 - Math.PI / 2;
        const seg = (r0, r1, col) => { g.beginPath(); g.arc(c, c, r1, a0, a1); g.arc(c, c, r0, a1, a0, true); g.closePath(); g.fillStyle = col; g.fill(); };
        seg(20, 200, i % 2 ? '#e9dcb8' : '#161616'); seg(110, 124, i % 2 ? '#1f7a3c' : '#b3202a'); seg(186, 200, i % 2 ? '#1f7a3c' : '#b3202a');
        const am = i / 20 * Math.PI * 2 - Math.PI / 2; g.fillStyle = '#e9dcb8'; g.font = `700 28px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(NUM[i], c + Math.cos(am) * 226, c + Math.sin(am) * 226); }
      g.fillStyle = '#1f7a3c'; g.beginPath(); g.arc(c, c, 20, 0, 7); g.fill(); g.fillStyle = '#b3202a'; g.beginPath(); g.arc(c, c, 9, 0, 7); g.fill();
    });
    put('box', 'wood', .08, 1.3, 1.3, X - .02, 1.73, DZ, DARK); for (const s of [-1, 1]) put('box', 'wood', .05, 1.3, .62, X - .28, 1.73, DZ + s * .92, MID, 0, s * -.35);
    board = new THREE.Mesh(new THREE.CircleGeometry(.46, 40), new THREE.MeshStandardMaterial({ map: dT, roughness: .9 })); board.position.set(X - .07, 1.73, DZ); board.rotation.y = -Math.PI / 2; group.add(board);
    board.name = 'pub-darts';
    board.userData = { hover: 0, onSelect: () => {
      const h = lastRay && lastRay.intersectObject(board, false)[0]; if (!h) return; click();
      let d = darts[dartN % 6];
      if (!d) { d = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(.008, .012, .13, 8), new THREE.MeshStandardMaterial({ color: BRASS, metalness: .8, roughness: .3 })); b.rotation.z = Math.PI / 2; b.position.x = -.065;
        const f = new THREE.Mesh(new THREE.ConeGeometry(.03, .07, 4), new THREE.MeshStandardMaterial({ color: ['#c8202a', '#1f7a3c', '#e9c46a'][dartN % 3] })); f.rotation.z = -Math.PI / 2; f.position.x = -.15; d.add(b, f); group.add(d); darts[dartN % 6] = d; }
      group.worldToLocal(d.position.copy(h.point)); d.rotation.set(0, 0, (rnd() - .5) * .3); dartN++;
    } };
    keys.push(board);
    put('box', 'plain', .05, .004, 1.2, X - 2.37, .006, DZ, BRASS);                 /* the oche: stand behind the brass line */
    const sc = tex(256, 384, (g, w, h) => { g.fillStyle = '#1b1b1b'; g.fillRect(0, 0, w, h); g.strokeStyle = '#7a5a3a'; g.lineWidth = 12; g.strokeRect(0, 0, w, h); g.fillStyle = '#eee'; g.font = `32px ${FONT}`; g.fillText('501', 30, 60); g.fillText('501', 150, 60); g.fillText('441', 30, 110); g.fillText('460', 150, 110); g.fillText('381', 30, 160); g.fillText('400', 150, 160); g.beginPath(); g.moveTo(128, 20); g.lineTo(128, h - 20); g.strokeStyle = '#eee'; g.lineWidth = 2; g.stroke(); });
    plane(.5, .75, new THREE.MeshBasicMaterial({ map: sc, toneMapped: false }), X, 1.7, DZ + 1.55, -Math.PI / 2);
    lamp(X - .9, DZ, 2.7, GREEN);
  }

  /* ---- the piano (south wall) ---- */
  at(8.4, hd - .42, Math.PI, () => {
    put('box', 'wood', 1.5, 1.25, .55, 0, .625, 0, '#2a1a12'); put('box', 'wood', 1.5, .08, .35, 0, .74, .42, '#2a1a12'); put('box', 'plain', 1.36, .03, .16, 0, .785, .47, '#f4f1e8');
    for (let i = 0; i < 20; i++) put('box', 'plain', .022, .034, .1, -.62 + i * .0655 + (i % 7 > 2 ? .02 : 0), .79, .44, '#111');
    for (const s of [-1, 1]) put('box', 'wood', .08, .72, .1, s * .7, .36, .5, '#2a1a12');
    put('box', 'wood', 1.56, .05, .6, 0, 1.27, 0, '#3a2418'); put('box', 'plain', .5, .34, .02, 0, .98, .29, CREAM, -.2);
    put('box', 'wood', .7, .06, .32, 0, .48, .95, DARK); for (const [a, b] of [[-.3, .83], [.3, .83], [-.3, 1.07], [.3, 1.07]]) put('box', 'wood', .05, .46, .05, a, .23, b, DARK);
    put('cyl', 'metal', .08, .22, .08, .55, 1.41, 0, BRASS); put('sph', 'glow', .05, .07, .05, .55, 1.55, 0, '#ffcf70');
  });

  /* ---- the way out, windows, coat hooks, chalkboard, pictures ---- */
  {
    const doorT = tex(256, 512, (g, w, h) => { g.fillStyle = '#1d5a34'; g.fillRect(0, 0, w, h); g.strokeStyle = '#0e3a20'; g.lineWidth = 8; for (const [x, y, ww, hh] of [[24, 24, 208, 150], [24, 200, 94, 130], [138, 200, 94, 130], [24, 356, 208, 132]]) g.strokeRect(x, y, ww, hh);
      g.fillStyle = '#e6d9a8'; g.fillRect(40, 40, 176, 118); g.fillStyle = '#1d5a34'; g.font = `700 30px ${SERIF}`; g.textAlign = 'center'; g.fillText('O’MALONE’S', w / 2, 92); g.font = `italic 20px ${SERIF}`; g.fillText('slán abhaile', w / 2, 128); });
    put('box', 'wood', 1.5, 2.5, .16, 0, 1.25, hd - .06, DARK);
    const d = plane(1.2, 2.3, new THREE.MeshStandardMaterial({ map: doorT, roughness: .5 }), 0, 1.16, hd - .15, Math.PI);
    put('sph', 'metal', .09, .09, .09, -.42, 1.05, hd - .2, BRASS);
    const outT = tex(512, 128, (g, w, h) => { g.fillStyle = '#17a35a'; g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, 22); g.fill(); g.fillStyle = '#fff'; g.font = `800 78px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SORTIE  →', w / 2, h / 2 + 4); });
    plane(.95, .24, new THREE.MeshBasicMaterial({ map: outT, toneMapped: false }), 0, 2.72, hd - .16, Math.PI);
    d.name = 'pub-door'; d.userData = { hover: 0, onSelect: () => { click(); leave(); } }; keys.push(d);
    const winT = tex(256, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#f4dfa6'); gr.addColorStop(1, '#d8a85c'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(70,45,20,.9)'; g.lineWidth = 3; for (let i = -8; i < 16; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32 + h, h); g.stroke(); g.beginPath(); g.moveTo(i * 32 + h, 0); g.lineTo(i * 32, h); g.stroke(); }
      g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(w / 2, h / 2, 92, 48, 0, 0, 7); g.fill(); g.fillStyle = '#5a3a1a'; g.font = `700 28px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('O’MALONE’S', w / 2, h / 2); });
    const wm = new THREE.MeshBasicMaterial({ map: winT, toneMapped: false });
    for (const x of [-9.5, -5, 4.2, 11.3]) { plane(1.9, 1.5, wm, x, 2.25, hd - .04, Math.PI); put('box', 'wood', 2.1, .1, .12, x, 3.05, hd - .06, DARK); put('box', 'wood', 2.2, .1, .22, x, 1.45, hd - .1, DARK); for (const s of [-1, 0, 1]) put('box', 'wood', .09, 1.6, .1, x + s * 1.0, 2.25, hd - .06, DARK); }
    put('box', 'wood', 2.4, .12, .05, -2.6, 1.75, hd - .04, MID); for (let i = 0; i < 6; i++) { put('cyl', 'metal', .025, .12, .025, -3.6 + i * .4, 1.72, hd - .11, BRASS, Math.PI / 2); put('sph', 'metal', .05, .05, .05, -3.6 + i * .4, 1.72, hd - .18, BRASS); }
    put('box', 'plain', .34, .8, .1, -3.2, 1.3, hd - .16, '#3a3f4a'); put('box', 'plain', .3, .7, .1, -2.4, 1.34, hd - .16, '#7a2e2e'); put('cone', 'plain', .34, .18, .34, -2.8, 1.84, hd - .22, '#5a4632');   /* coats and a cap */
    at(1.9, hd - .5, 0, () => { put('cyl', 'metal', .3, .6, .3, 0, .3, 0, BRASS); put('cyl', 'plain', .02, .9, .02, .05, .75, 0, '#111', .1, 0, .12); put('cyl', 'plain', .02, .85, .02, -.06, .72, .04, '#5a1f1f', -.1, 0, -.1); });   /* umbrellas */
    /* the chalkboard */
    const chalk = tex(768, 1024, (g, w, h) => { g.fillStyle = '#1e2a25'; g.fillRect(0, 0, w, h); for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(255,255,255,${rnd() * .03})`; g.fillRect(rnd() * w, rnd() * h, 30 + rnd() * 80, 2); }
      g.fillStyle = '#f5f0e0'; g.textAlign = 'center'; g.font = `700 70px ${SERIF}`; g.fillText('Aujourd’hui · Today', w / 2, 100); g.fillStyle = '#e9c46a'; g.fillRect(140, 126, w - 280, 4);
      const rows = [['Ragoût irlandais', 'Irish stew'], ['Poisson-frites', 'Fish & chips'], ['Colcannon', 'chou et pommes de terre'], ['Boxty', 'galettes de pommes de terre'], ['Pain au bicarbonate', 'Soda bread'], ['Tarte aux pommes', 'Apple tart'], ['— À boire · Drinks —', ''], ['Limonade maison', 'Jus de pomme · Apple juice'], ['Chocolat chaud', 'Thé · Tea']];
      rows.forEach(([a, b], i) => { const y = 210 + i * 86; g.fillStyle = a.startsWith('—') ? '#e9c46a' : '#f5f0e0'; g.font = `600 44px ${FONT}`; g.fillText(a, w / 2, y); g.fillStyle = '#a9c9b8'; g.font = `italic 28px ${SERIF}`; g.fillText(b, w / 2, y + 36); });
      g.fillStyle = '#7fd39a'; g.font = `60px ${FONT}`; g.fillText('☘', 90, 100); g.fillText('☘', w - 90, 100); });
    put('box', 'wood', 1.5, 1.95, .06, BX1 + 2.2, 1.9, -hd + .05, MID);
    plane(1.35, 1.8, new THREE.MeshBasicMaterial({ map: chalk, toneMapped: false }), BX1 + 2.2, 1.9, -hd + .09);
    /* pictures and old signs */
    const frame = (w, h, x, y, z, ry, draw, glow = false, mirror = false) => {
      const t = tex(384, Math.round(384 * h / w), draw);
      const nx = Math.sin(ry), nz = Math.cos(ry);
      const fr = new THREE.Mesh(new THREE.BoxGeometry(w + .12, h + .12, .05), new THREE.MeshStandardMaterial({ color: '#3a2416', roughness: .5 })); fr.position.set(x, y, z); fr.rotation.y = ry; group.add(fr);
      plane(w, h, glow ? new THREE.MeshBasicMaterial({ map: t, toneMapped: false }) : new THREE.MeshStandardMaterial(mirror ? { map: t, roughness: .2, metalness: .6, envMap: ENV, envMapIntensity: 1.2 } : { map: t, roughness: .8 }), x + nx * .03, y, z + nz * .03, ry);
    };
    const sky = (g, w, h, a, b) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr; g.fillRect(0, 0, w, h); };
    const cliffs = (g, w, h) => { sky(g, w, h, '#9fc4d8', '#e8e2c8'); g.fillStyle = '#3f6f8a'; g.fillRect(0, h * .62, w, h); g.fillStyle = '#3f7a45'; g.beginPath(); g.moveTo(0, h * .3); g.lineTo(w * .35, h * .34); g.lineTo(w * .42, h * .8); g.lineTo(0, h * .8); g.fill(); g.fillStyle = '#5a5248'; g.beginPath(); g.moveTo(w * .35, h * .34); g.lineTo(w * .42, h * .8); g.lineTo(w * .3, h * .8); g.fill(); g.fillStyle = '#4c8a52'; g.beginPath(); g.moveTo(w * .5, h * .46); g.lineTo(w * .8, h * .5); g.lineTo(w * .84, h * .8); g.lineTo(w * .5, h * .8); g.fill(); };
    const hills = (g, w, h) => { sky(g, w, h, '#c9d8e0', '#f1e6c4'); for (let i = 0; i < 4; i++) { g.fillStyle = ['#7aa86a', '#5f9a58', '#4c8a4a', '#3a7a3e'][i]; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 8) g.lineTo(x, h * (.5 + i * .12) + Math.sin(x / 40 + i * 2) * 14); g.lineTo(w, h); g.fill(); } g.fillStyle = '#f4f1e8'; g.fillRect(w * .62, h * .62, 44, 26); g.fillStyle = '#c9a24a'; g.beginPath(); g.moveTo(w * .6, h * .62); g.lineTo(w * .62 + 22, h * .5); g.lineTo(w * .62 + 66, h * .62); g.fill(); };
    const harp = (g, w, h) => { g.fillStyle = '#16301f'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d8b56a'; g.lineWidth = 12; g.beginPath(); g.moveTo(w * .3, h * .85); g.lineTo(w * .3, h * .2); g.quadraticCurveTo(w * .7, h * .05, w * .72, h * .4); g.quadraticCurveTo(w * .6, h * .7, w * .3, h * .85); g.stroke(); g.lineWidth = 2; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(w * (.34 + i * .04), h * (.2 + i * .012)); g.lineTo(w * (.34 + i * .04), h * (.8 - i * .055)); g.stroke(); } };
    const sign = (bg, fg, lines) => (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = fg; g.lineWidth = 8; g.strokeRect(12, 12, w - 24, h - 24); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; lines.forEach(([t, s, f], i) => { g.font = `${f || '700'} ${s}px ${SERIF}`; g.fillText(t, w / 2, h * (i + 1) / (lines.length + 1)); }); };
    const map = (g, w, h) => { g.fillStyle = '#e6d3a3'; g.fillRect(0, 0, w, h); g.fillStyle = '#7fa07a'; g.beginPath(); g.moveTo(w * .45, h * .12); g.bezierCurveTo(w * .8, h * .1, w * .78, h * .5, w * .66, h * .82); g.bezierCurveTo(w * .4, h * .98, w * .2, h * .8, w * .28, h * .55); g.bezierCurveTo(w * .18, h * .35, w * .3, h * .15, w * .45, h * .12); g.fill(); g.strokeStyle = '#5a4a2a'; g.lineWidth = 2; g.stroke(); g.fillStyle = '#5a4a2a'; g.font = `italic 30px ${SERIF}`; g.textAlign = 'center'; g.fillText('Éire', w * .5, h * .5); };
    const N = -hd + .04, Sw = hd - .04, Ww = -hw + .04, Ew = hw - .04;
    frame(1.5, 1.0, -11.3, 2.5, N, 0, cliffs); frame(.9, 1.2, BX1 + 4.0, 2.6, N, 0, harp);
    frame(1.3, .7, -9.5, 3.42, Sw, Math.PI, sign('#16301f', '#e9d08a', [['CÉAD MÍLE FÁILTE', 38], ['cent mille bienvenues', 26, 'italic']]));
    frame(1.2, .8, -7.2, 2.5, Sw, Math.PI, hills); frame(.8, 1.0, 2.4, 2.5, Sw, Math.PI, map); frame(1.4, .8, 6.3, 2.75, Sw, Math.PI, sign('#f1e6c4', '#7a1f1f', [['STOUT MAISON', 44], ['tirée lentement · bien fraîche', 24, 'italic']]));
    for (const [z, d] of [[-7.2, sign('#7a1f1f', '#f1e6c4', [['SLÁINTE !', 60], ['à ta santé', 28, 'italic']])], [-3.1, hills], [5.1, cliffs], [9.4, sign('#1f3d5a', '#f1e6c4', [['PORT DE GALWAY', 34], ['bateaux · filets · marées', 22, 'italic']])]]) frame(1.0, .7, Ww, 2.85, z, Math.PI / 2, d);
    frame(1.3, .9, Ew, 2.7, -6.4, -Math.PI / 2, map); frame(1.4, .8, Ew, 2.7, 2.6, -Math.PI / 2, sign('#16301f', '#e9d08a', [['WHISKEY', 56], ['vieilli 12 ans en fût de chêne', 22, 'italic']])); frame(1.2, .8, Ew, 2.6, 10.2, -Math.PI / 2, cliffs);
    frame(1.6, .6, Ew, 3.3, 6.4, -Math.PI / 2, sign('#111', '#e9d08a', [['FLÉCHETTES · DARTS', 34]]));
  }

  /* ---------------- the house's three ales (all invented), on neon, mirrors, taps and mats ----------------
     Blackwater, a dry stout (black, cream and gold, a heron); Red Fox, an Irish red ale (deep red, a fox);
     Castlebridge, a cream ale (green and gold, a tower on its bridge). */
  const heron = (g, x, y, s) => { g.beginPath(); g.moveTo(x - 30 * s, y + 50 * s); g.lineTo(x - 4 * s, y - 4 * s); g.quadraticCurveTo(x + 6 * s, y - 40 * s, x + 2 * s, y - 62 * s); g.lineTo(x + 34 * s, y - 56 * s); g.lineTo(x + 6 * s, y - 50 * s); g.quadraticCurveTo(x + 22 * s, y - 14 * s, x + 30 * s, y + 8 * s); g.quadraticCurveTo(x + 10 * s, y + 20 * s, x - 4 * s, y - 4 * s); g.moveTo(x + 8 * s, y + 14 * s); g.lineTo(x + 6 * s, y + 56 * s); g.moveTo(x + 16 * s, y + 12 * s); g.lineTo(x + 18 * s, y + 56 * s); };
  const fox = (g, x, y, s) => { g.beginPath(); g.moveTo(x - 44 * s, y - 44 * s); g.lineTo(x - 18 * s, y - 14 * s); g.lineTo(x + 18 * s, y - 14 * s); g.lineTo(x + 44 * s, y - 44 * s); g.lineTo(x + 40 * s, y + 4 * s); g.lineTo(x, y + 52 * s); g.lineTo(x - 40 * s, y + 4 * s); g.closePath(); g.moveTo(x - 20 * s, y + 4 * s); g.lineTo(x - 8 * s, y + 10 * s); g.moveTo(x + 20 * s, y + 4 * s); g.lineTo(x + 8 * s, y + 10 * s); };
  const tower = (g, x, y, s) => { g.beginPath(); g.moveTo(x - 60 * s, y + 50 * s); g.lineTo(x - 60 * s, y + 22 * s); g.quadraticCurveTo(x - 34 * s, y - 6 * s, x - 14 * s, y + 22 * s); g.lineTo(x - 14 * s, y - 50 * s); g.lineTo(x - 6 * s, y - 50 * s); g.lineTo(x - 6 * s, y - 42 * s); g.lineTo(x + 6 * s, y - 42 * s); g.lineTo(x + 6 * s, y - 50 * s); g.lineTo(x + 14 * s, y - 50 * s); g.lineTo(x + 14 * s, y + 22 * s); g.quadraticCurveTo(x + 34 * s, y - 6 * s, x + 60 * s, y + 22 * s); g.lineTo(x + 60 * s, y + 50 * s); g.closePath(); };
  const BRANDS = [
    { name: 'BLACKWATER', sub: 'DRY STOUT', bg: '#0c0c0c', fg: '#eadfc2', ac: '#d8a94a', neon: '#fff1cf', neon2: '#ffc04a', emblem: heron },
    { name: 'RED FOX', sub: 'IRISH RED ALE', bg: '#7a1418', fg: '#f3e6c8', ac: '#f0b14a', neon: '#ff3b30', neon2: '#fff1cf', emblem: fox },
    { name: 'CASTLEBRIDGE', sub: 'CREAM ALE', bg: '#14432e', fg: '#f3e6c8', ac: '#d8a94a', neon: '#39ff88', neon2: '#ffd86b', emblem: tower },
  ];
  const badge = b => tex(256, 256, (g, w) => { g.clearRect(0, 0, w, w); g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fillStyle = b.bg; g.fill(); g.lineWidth = 8; g.strokeStyle = b.ac; g.stroke(); g.beginPath(); g.arc(128, 128, 108, 0, 7); g.lineWidth = 2; g.stroke();
    g.strokeStyle = b.ac; g.lineWidth = 6; g.lineJoin = 'round'; b.emblem(g, 128, 104, .9); g.stroke();
    g.fillStyle = b.fg; g.textAlign = 'center'; g.font = `700 ${b.name.length > 9 ? 26 : 34}px ${SERIF}`; g.fillText(b.name, 128, 196); g.font = `600 15px ${FONT}`; g.fillStyle = b.ac; g.fillText(b.sub, 128, 220); });
  const BADGES = BRANDS.map(badge);
  /* a badge on each tap font */
  [-6, -2, 2].forEach((x, i) => { const m = plane(.2, .2, new THREE.MeshStandardMaterial({ map: BADGES[i], transparent: true, roughness: .35, metalness: .3, envMap: ENV }), x, 1.57, BZ + .05 - .08 + .065); m.renderOrder = 3; });
  /* beer mats: on the bar, the tables, the barrels */
  mats.forEach((arr, b) => { if (!arr.length) return; const im = new THREE.InstancedMesh(new THREE.CircleGeometry(.052, 20).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: BADGES[b], roughness: .9 }), arr.length);
    arr.forEach(([x, y, z, r], i) => im.setMatrixAt(i, _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(0, r, 0)), _s.set(1, 1, 1)))); im.frustumCulled = false; group.add(im); });
  /* mirror signs, gilded, the kind breweries used to give pubs */
  const mirrorSign = b => (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#59605e'); gr.addColorStop(.5, '#aab3b0'); gr.addColorStop(1, '#4f5654'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = b.bg; g.globalAlpha = .82; g.beginPath(); g.ellipse(w / 2, h / 2, w * .44, h * .42, 0, 0, 7); g.fill(); g.globalAlpha = 1; g.strokeStyle = b.ac; g.lineWidth = 6; g.stroke();
    g.lineWidth = 5; g.lineJoin = 'round'; b.emblem(g, w / 2, h * .36, h / 300); g.stroke();
    g.fillStyle = b.ac; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${b.name.length > 9 ? 40 : 52}px ${SERIF}`; g.fillText(b.name, w / 2, h * .66); g.fillStyle = b.fg; g.font = `italic 24px ${SERIF}`; g.fillText(b.sub.toLowerCase() + ' · brassée ici', w / 2, h * .8); };
  for (const [b, w, h, x, y, z, ry] of [[1, 1.0, .75, -hw + .04, 2.85, 1.0, Math.PI / 2], [2, 1.0, .75, hw - .04, 2.6, -4.6, -Math.PI / 2], [0, 1.0, .75, -7.2, 3.5, hd - .04, Math.PI]]) {
    const nx = Math.sin(ry), nz = Math.cos(ry);
    const fr = new THREE.Mesh(new THREE.BoxGeometry(w + .14, h + .14, .05), new THREE.MeshStandardMaterial({ color: '#c9a24a', roughness: .3, metalness: .9, envMap: ENV })); fr.position.set(x, y, z); fr.rotation.y = ry; group.add(fr);
    plane(w, h, new THREE.MeshStandardMaterial({ map: tex(512, 384, mirrorSign(BRANDS[b])), roughness: .15, metalness: .7, envMap: ENV, envMapIntensity: 1.3 }), x + nx * .03, y, z + nz * .03, ry);
  }
  /* neon: glass tubes with their glow, and a halo on the wall behind */
  const neons = [];
  const haloT = tex(128, 128, (g, w) => { const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); r.addColorStop(0, 'rgba(255,255,255,.5)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); });
  const neon = (w, h, x, y, z, ry, color, draw, flicker = false) => {
    const t = tex(768, Math.round(768 * h / w), (g, cw, ch) => { g.clearRect(0, 0, cw, ch); g.lineJoin = g.lineCap = 'round'; g.textAlign = 'center'; g.textBaseline = 'middle';
      const tube = (col, fn, lw = 9) => { for (const [blur, width, c] of [[40, lw * 2, col], [18, lw * 1.7, col], [6, lw * 1.7, col], [0, lw * .6, '#ffffff']]) { g.shadowColor = col; g.shadowBlur = blur; g.strokeStyle = c; g.lineWidth = width; fn(); } g.shadowBlur = 0; };
      draw(g, cw, ch, tube); });
    const nx = Math.sin(ry), nz = Math.cos(ry);
    const halo = plane(w * 1.5, h * 1.9, new THREE.MeshBasicMaterial({ map: haloT, color, transparent: true, opacity: .34, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }), x + nx * .012, y, z + nz * .012, ry);
    const m = plane(w, h, new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false }), x + nx * .07, y, z + nz * .07, ry);
    m.renderOrder = 4; halo.renderOrder = 3;
    if (!low) { const l = new THREE.PointLight(color, 3.5, 5, 1.8); l.position.set(x + nx * .6, y, z + nz * .6); group.add(l); m.userData.light = l; }
    neons.push({ m, halo, flicker });
  };
  const word = (text, font, y = .5) => (g, w, h, tube, col) => tube(col, () => g.strokeText(text, w / 2, h * y), 7);
  const brandNeon = b => (g, w, h, tube) => { g.font = `700 ${b.name.length > 9 ? 96 : 124}px ${SERIF}`; tube(b.neon, () => g.strokeText(b.name, w * .58, h * .4, w * .76), 6);
    g.font = `600 52px ${FONT}`; tube(b.neon2, () => g.strokeText(b.sub, w * .58, h * .78), 4); tube(b.neon2, () => { b.emblem(g, w * .1, h * .5, h / 150); g.stroke(); }, 6); };
  const Nw = -hd + .02, Sw2 = hd - .02, Ww2 = -hw + .02, Ew2 = hw - .02;
  neon(3.4, 1.0, 10.1, 3.05, -hd + .08, 0, '#ff5fae', (g, w, h, tube) => { g.font = `italic 700 150px ${SERIF}`; tube('#ff5fae', () => g.strokeText('O’Malone’s', w / 2, h * .46), 7); tube('#ffd86b', () => { g.beginPath(); g.moveTo(w * .12, h * .86); g.quadraticCurveTo(w / 2, h * .98, w * .88, h * .86); g.stroke(); }, 6); });
  neon(2.6, .75, Ww2, 3.5, -5.2, Math.PI / 2, BRANDS[0].neon2, brandNeon(BRANDS[0]));
  neon(2.4, .75, 6.3, 3.6, Sw2, Math.PI, BRANDS[1].neon, brandNeon(BRANDS[1]), true);
  neon(2.8, .75, Ew2, 3.55, 4.4, -Math.PI / 2, BRANDS[2].neon, brandNeon(BRANDS[2]));
  neon(1.1, .5, 1.75, 2.45, Sw2, Math.PI, '#39ff88', (g, w, h, tube) => { g.font = `700 150px ${FONT}`; tube('#39ff88', () => g.strokeText('OUVERT', w / 2, h * .52), 8); tube('#ff3b30', () => g.strokeRect(24, 24, w - 48, h - 48), 6); });
  neon(1.5, .9, hw - .12, 3.0, -9.2, -Math.PI / 2, '#39ff88', (g, w, h, tube) => { g.font = `700 100px ${FONT}`; tube('#ffd86b', () => g.strokeText('LIVE MUSIC', w * .5, h * .3), 6); g.font = `300px ${FONT}`; tube('#39ff88', () => g.strokeText('☘', w * .5, h * .7), 5); });
  neon(1.3, .55, -11.3, 3.5, Nw, 0, '#6fc3ff', (g, w, h, tube) => { g.font = `italic 700 170px ${SERIF}`; tube('#6fc3ff', () => g.strokeText('Sláinte', w / 2, h * .5), 7); });
  /* the harp, Ireland's own emblem, in yellow and white neon over the fire (our own drawing: a plain Celtic harp) */
  neon(1.45, 1.8, hw - .93, 3.2, FZ, -Math.PI / 2, '#ffd23f', (g, w, h, tube) => {
    const X = f => w * f, Y = f => h * f;
    tube('#ffd23f', () => { g.beginPath(); g.moveTo(X(.26), Y(.9)); g.lineTo(X(.2), Y(.16)); g.bezierCurveTo(X(.34), Y(.02), X(.5), Y(.2), X(.62), Y(.14)); g.bezierCurveTo(X(.74), Y(.08), X(.84), Y(.12), X(.82), Y(.22));   /* the pillar, and the neck's wave */
      g.bezierCurveTo(X(.86), Y(.5), X(.6), Y(.78), X(.26), Y(.9)); g.stroke(); }, 10);                                                                                   /* the soundbox sweeping back down */
    tube('#ffd23f', () => { g.beginPath(); g.arc(X(.2), Y(.13), w * .035, 0, 7); g.stroke(); g.beginPath(); g.moveTo(X(.18), Y(.93)); g.lineTo(X(.36), Y(.93)); g.stroke(); }, 7);
    for (let i = 0; i < 9; i++) { const x = .3 + i * .055, top = .2 - Math.sin(i / 8 * Math.PI) * .03 + i * .004, bot = .86 - i * .062;
      tube('#ffffff', () => { g.beginPath(); g.moveTo(X(x), Y(top)); g.lineTo(X(x), Y(bot)); g.stroke(); }, 3.2); }
  });
  /* dust turning in the lamplight */
  let dust = null;
  if (!low) { const n = 260, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const [x, z] = pools[Math.floor(rnd() * pools.length)]; pos[i * 3] = x + (rnd() - .5) * 1.6; pos[i * 3 + 1] = .6 + rnd() * 1.9; pos[i * 3 + 2] = z + (rnd() - .5) * 1.6; }
    const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    dust = new THREE.Points(bg, new THREE.PointsMaterial({ color: '#ffe2a6', size: .018, transparent: true, opacity: .45, blending: THREE.AdditiveBlending, depthWrite: false })); dust.frustumCulled = false; group.add(dust); }
  /* soft dark under the furniture, as if the lamps cast it */
  { const shT = tex(128, 128, (g, w) => { const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); r.addColorStop(0, 'rgba(0,0,0,.5)'); r.addColorStop(.6, 'rgba(0,0,0,.28)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); });
    const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: shT, transparent: true, depthWrite: false }), shades.length);
    shades.forEach(([x, z, w, d], i) => im.setMatrixAt(i, _m.compose(_p.set(x, .008, z), _q.identity(), _s.set(w, 1, d)))); im.frustumCulled = false; group.add(im); }

  /* ---------------- build the instances ---------------- */
  for (const [key, arr] of Object.entries(lists)) {
    const [mat, shape] = key.split('|');
    const im = new THREE.InstancedMesh(GEOS[shape], MATS[mat], arr.length);
    arr.forEach((o, i) => { im.setMatrixAt(i, o.m); im.setColorAt(i, o.c); });
    im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
    im.frustumCulled = false;
    if (mat === 'glass') im.renderOrder = 2;
    group.add(im);
  }
  /* warm pools of light on the floor under each lamp (cheap, no real lights) */
  {
    const poolT = tex(128, 128, (g, w) => { const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); r.addColorStop(0, 'rgba(255,214,150,.55)'); r.addColorStop(1, 'rgba(255,214,150,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); });
    const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: poolT, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }), pools.length);
    pools.forEach(([x, z], i) => im.setMatrixAt(i, _m.compose(_p.set(x, .02, z), _q.identity(), _s.set(3.4, 1, 3.4))));
    im.frustumCulled = false; im.renderOrder = 1; group.add(im);
  }
  if (!low) for (const [x, z] of [[-5, BZ + 1.5], [2, BZ + 1.5], [-3, 3], [9.5, -9]]) { const p = new THREE.PointLight(0xffc680, 10, 11, 1.7); p.position.set(x, 2.6, z); group.add(p); }

  /* ---------------- the session: a little jig of our own, quietly ---------------- */
  const jig = (() => {
    let ac = null, out = null, timer = null, next = 0, step = 0, on = false, wanted = true;
    const D = [62, 64, 66, 67, 69, 71, 73, 74, 76, 78, 79, 81];                 /* D major, a fiddle's range */
    const A = [[0, 2, 4, 7, 4, 2], [4, 5, 7, 9, 7, 5], [7, 9, 11, 9, 7, 4], [5, 4, 2, 4, 2, 0]];
    const B = [[7, 9, 11, 9, 7, 9], [11, 9, 7, 5, 4, 5], [7, 4, 2, 4, 7, 9], [7, 5, 4, 2, 0, 0]];
    const TUNE = [...A, ...A, ...B, ...B];
    const hz = m => 440 * Math.pow(2, (m - 69) / 12), S = 60 / 116 / 3;     /* a jig: six quavers to the bar */
    const note = (t, m, len, vol, type) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = hz(m);
      const v = ac.createOscillator(), vg = ac.createGain(); v.frequency.value = 5.5; vg.gain.value = hz(m) * .006; v.connect(vg); vg.connect(o.frequency);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .02); g.gain.exponentialRampToValueAtTime(.0008, t + len); o.connect(g); g.connect(out); o.start(t); v.start(t); o.stop(t + len + .02); v.stop(t + len + .02); };
    const thump = (t, vol) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(52, t + .12); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + .16); o.connect(g); g.connect(out); o.start(t); o.stop(t + .18); };
    const tick = () => { if (!on) return;
      while (next < ac.currentTime + .25) { const bar = TUNE[Math.floor(step / 6) % TUNE.length], i = step % 6;
        note(next, D[bar[i]] + (Math.floor(step / 96) % 2 ? 0 : 0), S * 1.05, .2, 'sawtooth');
        if (i === 0) { thump(next, .5); note(next, D[bar[0]] - 24, S * 3, .16, 'triangle'); } else if (i === 3) { thump(next, .3); note(next, D[bar[3]] - 17, S * 3, .1, 'triangle'); } else if (i === 2 || i === 5) thump(next, .12);
        next += S; step++; } };
    const start = () => { if (on || !wanted) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
        if (!out) { out = ac.createGain(); out.gain.value = .12; const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600; out.connect(lp); lp.connect(ac.destination); }
        on = true; next = ac.currentTime + .1; timer = setInterval(tick, 80); } catch (_) {} };
    const stop = () => { on = false; clearInterval(timer); };
    return { start, stop, toggle: () => { wanted = !on; on ? stop() : start(); }, get on() { return on; } };
  })();

  /* ---------------- each frame ---------------- */
  function update(t, dt, hovered, ray) {
    lastRay = ray || lastRay;
    for (const s of fire) { const k = t * 7 + s.userData.ph, f = .75 + Math.sin(k) * .12 + Math.sin(k * 2.3) * .1; s.scale.set(.5 * f, .8 * f + .08 * Math.sin(k * 1.7), 1); s.position.y = .5 + .1 * f; }
    for (const n of neons) if (n.flicker) { const f = (Math.sin(t * 31) > .93 || Math.sin(t * 2.3) > .985) ? .35 : 1; n.m.material.opacity = f; n.halo.material.opacity = .34 * f; if (n.m.userData.light) n.m.userData.light.intensity = 3.5 * f; }
    if (dust) { const a = dust.geometry.attributes.position; for (let i = 0; i < a.count; i++) { let y = a.getY(i) + dt * (.02 + (i % 7) * .004); if (y > 2.6) y = .6; a.setY(i, y); a.setX(i, a.getX(i) + Math.sin(t * .4 + i) * dt * .02); } a.needsUpdate = true; }
    if (fire.light) fire.light.intensity = 12 + Math.sin(t * 9) * 2.5 + Math.sin(t * 23) * 1.5;
    const k = Math.min(1, dt * 12);
    for (const m of keys) { const u = m.userData; u.hover += ((hovered === m ? 1 : 0) - u.hover) * k; if (m === musicKey) m.scale.setScalar(1 + u.hover * .06); }
  }

  return {
    group, console: keys, update,
    arm: async () => { jig.start(); },
    allOff: () => { jig.stop(); },
    hud: 'O’Malone’s · le bar au fond, la cheminée à droite, la scène au fond à droite · la porte verte derrière toi pour sortir',
    start: { x: 0, z: 9.6, yaw: 0 },
    floor: { w: W, d: D, margin: .5 },
    _jig: jig, _darts: () => dartN, _board: board,
  };
}
