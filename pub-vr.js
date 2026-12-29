import { OLD, FLAT } from './lean.js';
import { ST } from './stations.js';
import { adsToday, fit, setGrown } from './ads.js';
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
import { block } from './soft.js';
import { prop, propMat } from './props.js';
import { softBox, soften } from './soft.js';
import { roomLight } from './light-room.js';
import { realFloor, plaster } from './photo-room.js';
import { crowd } from './people/crowd.js';
import { wallMirror } from './avatar-room.js';
import { radioPlayerFor } from './radio-wake.js';

const FONT = '"Avenir Next", "Nunito", system-ui, -apple-system, sans-serif';
const SERIF = 'Georgia, "Times New Roman", serif';

export function mount({ onPint = () => {}, sitAt = null, standUp = () => {}, heads = () => [], THREE, scene, camera, renderer, low = false, click = () => {}, leave = () => {}, goRack = null, goFilm = null, goSalle = null }) {
  const group = new THREE.Group();
  group.visible = false;
  scene.add(group);
  const keys = [];
  /* Dec 29, 2026: a little over two metres wider. The back wall was full --
     the way out in the middle, the chair's door, a poster and two windows --
     and there was no stretch of it left to put another door in. The width
     is what moved, not the depth, so the room is no longer than it was;
     everything hung on a wall follows hw out with it, and what stands at a
     fixed spot (the windows, the two doors, the shelf) stays where it has
     always been, with the new wall appearing at either end. */
  const W = 15.6, D = 13, H = 3.4, hw = W / 2, hd = D / 2;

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
  soften(Object.values(MATS));   /* soft.js: nothing blocky */
  MATS.prop = propMat(THREE, ENV);
  const GEOS = {
    box: softBox(THREE),
    cyl: new THREE.CylinderGeometry(.5, .5, 1, low ? 14 : 28),
    cone: new THREE.CylinderGeometry(.22, .5, 1, low ? 14 : 28),
    sph: new THREE.SphereGeometry(.5, low ? 14 : 24, low ? 9 : 16),
  };
  const LAMPS = low || !renderer ? null : roomLight({ THREE, renderer, scene, group, ENV, fine: !(navigator.maxTouchPoints > 1) && !/Quest|Oculus/.test(navigator.userAgent) });   /* light-room.js: the lamps, the neon and the fire light the walls, and everything polished reflects the room */
  { /* glassware: a stemmed glass, a tulip pint, what is in it, its cream. Bases at y = 0 */ const L = (p, n = low ? 14 : 30) => new THREE.LatheGeometry(p.map(q => new THREE.Vector2(...q)), n);
    GEOS.wine = L([[0, 0], [.034, .001], [.035, .003], [.006, .008], [.0038, .03], [.0038, .075], [.010, .084], [.028, .100], [.038, .125], [.039, .150], [.034, .182], [.0325, .182], [.0375, .150], [.0365, .126], [.026, .102], [0, .088]]);
    GEOS.pint = L([[0, 0], [.030, 0], [.031, .006], [.029, .02], [.031, .06], [.039, .10], [.043, .125], [.042, .152], [.0405, .152], [.0415, .125], [.0375, .10], [.029, .06], [.027, .02], [0, .014]]); GEOS.stout = L([[0, .015], [.0265, .021], [.0285, .06], [.037, .10], [.0405, .122], [.0408, .132], [0, .132]]); GEOS.cream = L([[0, .132], [.0409, .132], [.0408, .146], [.034, .151], [0, .152]]); }
  const lists = {};
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
  let frame = new THREE.Matrix4();   /* the piece of furniture being built stands here */
  let nth = 0; const hair = v => nth * Math.min(.0002, Math.abs(v) * .002);   /* no two pieces the same size: faces laid flush never flicker (see room-kit.js) */
  const put = (shape, mat, sx, sy, sz, x, y, z, color = '#ffffff', rx = 0, ry = 0, rz = 0) => {
    nth = (nth + 1) % 29; sx += hair(sx); sy += hair(sy); sz += hair(sz);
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
    }, 6, 6);
    const f = plane(W, D, realFloor(THREE, { kind: 'wood', c1: '#7a4a2a', w: W, d: D, ENV, aniso: 8 }), 0, 0, 0, 0, -Math.PI / 2);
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
    }, 4, 1);
    const wm = plaster(THREE, new THREE.MeshStandardMaterial({ map: wallT, roughness: .62 }), W, H, ENV);
    plane(W, H, wm, 0, H / 2, -hd, 0); plane(W, H, wm, 0, H / 2, hd, Math.PI);
    plane(D, H, wm, hw, H / 2, 0, -Math.PI / 2); plane(D, H, wm, -hw, H / 2, 0, Math.PI / 2);
    plane(W, D, plaster(THREE, new THREE.MeshStandardMaterial({ color: '#8a6a48', roughness: .9 }), W, D, ENV), 0, H, 0, 0, Math.PI / 2);   /* a smoke-dark ceiling */
    for (let i = 0; i < 4; i++) put('box', 'wood', W, .28, .24, 0, H - .14, -hd + 1.5 + i * 3.4, DARK);
    for (const x of [-2.6, 2.6]) put('box', 'wood', .3, .34, D, x, H - .17, 0, DARK);
    for (const [x, z] of [[-2.6, 1.5], [2.6, 3.2]]) { put('box', 'wood', .3, H, .3, x, H / 2, z, DARK); put('box', 'wood', .44, .2, .44, x, .1, z, DARK); put('box', 'wood', .44, .14, .44, x, H - .4, z, DARK); }
  }
  group.add(new THREE.HemisphereLight(0xffe6c2, 0x3a2414, low ? .4 : .62));   /* a dark pub: the lamps, the fire and the neon do the work */
  { const d = new THREE.DirectionalLight(0xffd9a8, low ? .3 : .15); d.position.set(4, 8, 6); group.add(d); }

  /* ---------------- seats: press one and you sit; a pint of the house stout stands before whoever is sitting ----------------
     seatHere(x, z, yaw, drop, [px, py, pz]): in the furniture's own frame. yaw 0 faces the piece's -z. drop: how far
     the eyes come down from standing. The pint's place is given the same way. Stage furniture (lifted) is no seat. */
  const seats = [];
  const seatHere = (x, z, yaw, drop, pint) => {
    if (frame.elements[13] > .01) return;
    const p = new THREE.Vector3(x, 0, z).applyMatrix4(frame), f = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw)).transformDirection(frame);
    seats.push({ x: p.x, z: p.z, yaw: Math.atan2(-f.x, -f.z), drop, pint: new THREE.Vector3(...pint).applyMatrix4(frame) });
  };

  /* ---------------- furniture ---------------- */
  const stool = (x, z, seat = GREEN) => at(x, z, 0, () => {
    put('stool', 'prop', 1, 1.06, 1, 0, 0, 0, seat); shade(0, 0, .9);
    seatHere(0, 0, 0, .04, [0, 1.125, -.62]);
  });
  const chair = (x, z, ry) => at(x, z, ry, () => {
    put('chair', 'prop', 1, 1, 1, 0, 0, 0, '#5a2c1c');
    seatHere(0, 0, 0, .38, [0, .78, -.5]);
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
    for (const sd of [-1, 1]) for (const bx of [-.42, .42]) seatHere(bx, sd * .95, sd > 0 ? 0 : Math.PI, .32, [bx * .8 + .1, .785, sd * .26]);
  });

  let speaker = null, speakerLed = null;

  /* ---------------- the street outside (south side only), seen through the stained glass ----------------
     Evening. People walk by, a car now and then, sometimes a lorry, once in a long while a fire engine or
     a police car with its lights going. All of it blurred shapes behind the glass; the sound is faint and
     muffled, as through a wall. */
  const street = (() => {
    const wins = [], things = [];
    const CW = 256, CH = 200, SPAN = 1.9, VIEW_H = 3.2;           /* each pane shows 1.9 m of street */
    let nextWalk = 2, nextCar = 5, nextBig = 40, nextBlue = 90 + rnd() * 90, last = 0, ac = null, bus = null, noise = null;
    const R = (a, b) => a + Math.random() * (b - a);
    function spawn(kind) {
      const dir = Math.random() < .5 ? 1 : -1, o = { kind, dir, x: -dir * 14, t: 0 };
      if (kind === 'walk') Object.assign(o, { v: R(.9, 1.5), w: .5, h: R(1.5, 1.85), y: 0, col: ['#1a1a22', '#2a2030', '#20282a', '#3a2a22'][Math.floor(R(0, 4))], far: Math.random() < .4 });
      if (kind === 'car') Object.assign(o, { v: R(6, 10), w: R(3.8, 4.5), h: 1.4, col: ['#2a2a30', '#5a1a1a', '#1a3050', '#c8c8c8', '#3a4a3a'][Math.floor(R(0, 5))] });
      if (kind === 'lorry') Object.assign(o, { v: R(5, 7), w: 8, h: 3.0, col: ['#d8d2c0', '#2f4a6a', '#5a5a5a'][Math.floor(R(0, 3))] });
      if (kind === 'fire') Object.assign(o, { v: 9, w: 7.5, h: 2.9, col: '#b01818', blue: ['#ff3030', '#ffffff'] });
      if (kind === 'police') Object.assign(o, { v: 12, w: 4.4, h: 1.45, col: '#e8e8ee', blue: ['#3060ff', '#ff3030'] });
      things.push(o); if (kind !== 'walk') sound(o);
    }
    /* muffled sound: tyre hiss through a wall, and a siren that sounds far off */
    function sound(o) {
      if (!ac) return;
      try {
        const dur = 28 / o.v, t0 = ac.currentTime, mid = t0 + dur / 2;
        const src = ac.createBufferSource(); src.buffer = noise; src.loop = true;
        const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = o.kind === 'car' || o.kind === 'police' ? 320 : 180;
        const g = ac.createGain(); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(o.kind === 'car' ? .1 : .18, mid); g.gain.linearRampToValueAtTime(0, t0 + dur);
        src.connect(lp).connect(g).connect(bus); src.start(t0); src.stop(t0 + dur + .1);
        if (o.blue) { const s = ac.createOscillator(), sg = ac.createGain(), sl = ac.createBiquadFilter(); s.type = 'square'; sl.type = 'lowpass'; sl.frequency.value = 520;
          for (let t = t0, hi = true; t < t0 + dur; t += .55, hi = !hi) s.frequency.setValueAtTime((hi ? 660 : 495) * (t < mid ? 1.03 : .97), t);
          sg.gain.setValueAtTime(0, t0); sg.gain.linearRampToValueAtTime(.05, mid); sg.gain.linearRampToValueAtTime(0, t0 + dur);
          s.connect(sl).connect(sg).connect(bus); s.start(t0); s.stop(t0 + dur + .1); }
      } catch (_) {}
    }
    const soft = document.createElement('canvas');   /* whoever passes is drawn sharp here, and blurred once behind the glass */
    function draw(win, t) {
      /* Dec 24, 2026: nobody at this window, and it was already drawn empty: nothing to paint nor to send to the chip */
      const seen = things.some(o => Math.abs(o.x - win.x) < o.w / 2 + SPAN / 2 + .5); if (!seen && win.empty) return; win.empty = !seen;
      let g = win.g; const x0 = win.x + SPAN / 2, px = X => (x0 - X) / SPAN * CW, sc = CH / VIEW_H, ground = CH - 6;
      const sky = g.createLinearGradient(0, 0, 0, CH); sky.addColorStop(0, '#5f7fb4'); sky.addColorStop(.62, '#e6a06a'); sky.addColorStop(.8, '#8a6a5a'); sky.addColorStop(1, '#3a3430');   /* dusk: bright enough that shapes read against it */
      g.filter = 'none'; g.fillStyle = sky; g.fillRect(0, 0, CW, CH);
      g.fillStyle = 'rgba(255,190,110,.55)'; for (let i = -3; i < 4; i++) { const X = i * 5.5 + 1.3; g.beginPath(); g.arc(px(X), CH * .3, 26, 0, 7); g.fill(); }   /* street lamps over the road */
      g.fillStyle = '#2a2a3a'; for (let i = -6; i < 7; i++) { const X = i * 2.6, hh = 90 + ((i * 37 + 200) % 50); g.fillRect(px(X + 1.2), ground - hh - 60, 2.3 / SPAN * CW, hh); }      /* houses across the way */
      if (soft.width !== CW) { soft.width = CW; soft.height = CH; } const out = g; if (seen) { g = soft.getContext('2d'); g.clearRect(0, 0, CW, CH); }
      if (seen) for (const o of things) {
        const a = px(o.x + o.w / 2), w = o.w / SPAN * CW, h = o.h * sc * (o.far ? .8 : 1), y = ground - h - (o.far ? 14 : 0);
        if (a > CW + 30 || a + w < -30) continue;
        g.fillStyle = o.col;
        if (o.kind === 'walk') { g.beginPath(); g.ellipse(a + w / 2, y + h * .12, w * .28, h * .12, 0, 0, 7); g.fill(); g.fillRect(a + w * .15, y + h * .2, w * .7, h * .5); const st = Math.sin(o.t * 7) * w * .25; g.fillRect(a + w * .3 + st, y + h * .68, w * .16, h * .32); g.fillRect(a + w * .55 - st, y + h * .68, w * .16, h * .32); }
        else {
          g.fillRect(a, y + (o.kind === 'car' || o.kind === 'police' ? h * .35 : 0), w, h * (o.kind === 'car' || o.kind === 'police' ? .5 : .88));
          if (o.kind === 'car' || o.kind === 'police') g.fillRect(a + w * .22, y, w * .5, h * .42);
          g.fillStyle = '#0c0c0c'; for (const k of (o.w > 6 ? [.12, .3, .78, .9] : [.18, .8])) { g.beginPath(); g.arc(a + w * k, ground - 5, o.w > 6 ? 9 : 7, 0, 7); g.fill(); }
          const front = o.dir > 0 ? a : a + w;                       /* +x is to the left on the glass */
          g.fillStyle = 'rgba(255,240,190,.95)'; g.beginPath(); g.arc(front, ground - h * .3, 7, 0, 7); g.fill();
          g.fillStyle = 'rgba(255,40,30,.9)'; g.beginPath(); g.arc(o.dir > 0 ? a + w : a, ground - h * .32, 5, 0, 7); g.fill();
          if (o.blue) { g.fillStyle = o.blue[Math.floor(t * 6) % 2]; g.beginPath(); g.arc(a + w * .45, y - 2, 12, 0, 7); g.fill(); g.globalAlpha = .25; g.fillRect(0, 0, CW, CH); g.globalAlpha = 1; }
        }
      }
      if (seen) { g = out; g.filter = 'blur(3px)'; g.drawImage(soft, 0, 0); g.filter = 'none'; }
      g.drawImage(win.glass, 0, 0, CW, CH);
      win.tex.needsUpdate = true;
    }
    return {
      window(mesh, x, glass) { const cv = document.createElement('canvas'); cv.width = CW; cv.height = CH; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; mesh.material.map = tx; mesh.material.needsUpdate = true;
        wins.push({ x, g: cv.getContext('2d'), tex: tx, glass, empty: false }); },
      start() { try { ac = ac || (globalThis.__vrlabAC || (globalThis.__vrlabAC = new (window.AudioContext || window.webkitAudioContext)())); if (ac.state === 'suspended') ac.resume();
          if (!bus) { bus = ac.createGain(); bus.gain.value = .5; bus.connect(ac.destination); noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
            /* the room itself, from the first second: the low murmur of people talking, and the air */
            for (const [f, q, v, r, w] of [[260, .8, .10, .83, .04], [520, 1.1, .06, 1.31, .03], [900, 1.4, .022, 2.1, .012], [120, .5, .09, .11, .01]]) { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(), o = ac.createOscillator(), og = ac.createGain(); s.buffer = noise; s.loop = true; s.playbackRate.value = .8 + r * .1; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; g.gain.value = v; o.frequency.value = r; og.gain.value = w; o.connect(og).connect(g.gain); s.connect(b).connect(g).connect(bus); s.start(); o.start(); } }
          bus.gain.cancelScheduledValues(ac.currentTime); bus.gain.setTargetAtTime(.5, ac.currentTime, .3); } catch (_) {} },
      stop() { things.length = 0; if (bus) { bus.gain.cancelScheduledValues(ac.currentTime); bus.gain.setTargetAtTime(0, ac.currentTime, .12); } },   /* the context is everybody's: never put to sleep */
      update(t, dt) {
        if ((nextWalk -= dt) < 0) { spawn('walk'); nextWalk = R(4, 13); }
        if ((nextCar -= dt) < 0) { spawn('car'); nextCar = R(9, 24); }
        if ((nextBig -= dt) < 0) { spawn('lorry'); nextBig = R(50, 110); }
        if ((nextBlue -= dt) < 0) { spawn(Math.random() < .5 ? 'fire' : 'police'); nextBlue = R(150, 300); }
        for (let i = things.length - 1; i >= 0; i--) { const o = things[i]; o.x += o.dir * o.v * dt; o.t += dt; if (Math.abs(o.x) > 15) things.splice(i, 1); }
        if (t - last > (low ? .12 : .07)) { last = t; for (const w of wins) draw(w, t); }
      },
      _spawn: spawn, _things: things,
    };
  })();
  /* ---- the bar (north) ---- */
  const TAPS = [-4.2, -2.2, -.2];
  const BZ = -hd + 2.8, BX0 = -5.2, BX1 = .8, BL = BX1 - BX0, BC = (BX0 + BX1) / 2;
  {
    put('box', 'wood', BL, 1.05, .7, BC, .525, BZ, DARK);
    put('box', 'wood', BL + .3, .07, 1.0, BC, 1.085, BZ + .08, MID);
    put('box', 'wood', BL + .1, .1, .06, BC, 1.0, BZ + .38, LIGHT);
    for (let x = BX0 + .75; x < BX1; x += 1.5) { put('box', 'wood', 1.1, .7, .03, x, .55, BZ + .36, MID); put('box', 'wood', .9, .5, .03, x, .55, BZ + .375, DARK); }
    put('cyl', 'metal', .06, BL, .06, BC, .2, BZ + .62, BRASS, 0, 0, Math.PI / 2);
    for (let x = BX0 + .5; x < BX1; x += 2) put('cyl', 'metal', .035, .3, .035, x, .2, BZ + .49, BRASS, Math.PI / 2);
    /* the end of the bar turns back to the wall, with a flap */
    put('box', 'wood', .7, 1.05, 2.4, BX1 + .35, .525, BZ - 1.2 + .35, DARK); put('box', 'wood', .95, .07, 2.6, BX1 + .35, 1.085, BZ - 1.1 + .35, MID);
    shades.push([BC, BZ + .35, BL + 1, 2.2]); for (let i = 0; i < 6; i++) mats[i % 3].push([BX0 + .6 + i * .9 + rnd() * .3, 1.123, BZ + .18 + rnd() * .2, rnd() * 6]);
    for (let i = 0; i < 5; i++) stool(BX0 + .7 + i * 1.2, BZ + 1.05, i % 3 === 1 ? RED : GREEN);
    /* taps: three fonts, brass, with their handles */
    for (const x of TAPS) at(x, BZ + .05, 0, () => {
      put('box', 'metal', .7, .04, .26, 0, 1.14, .16, IRON);                               /* drip tray */
      put('cyl', 'metal', .09, .42, .09, 0, 1.33, -.08, BRASS); put('box', 'metal', .62, .1, .12, 0, 1.56, -.08, BRASS);
      ['#151515', '#8a1a1e', '#1d5a3c'].forEach((c, i) => { const hx = (i - 1) * .2;
        put('cyl', 'metal', .03, .1, .03, hx, 1.5, .02, BRASS, Math.PI / 2); put('cyl', 'metal', .022, .1, .022, hx, 1.46, .07, BRASS);
        put('box', 'plain', .05, .2, .04, hx, 1.71, -.06, c, -.25); put('sph', 'plain', .06, .06, .06, hx, 1.82, -.09, c); });
    });
    /* a few glasses left on the bar, a till, bar towels, a bell */
    for (const [x, full] of [[-4.9, 1], [-3.3, 1], [-3.0, 0], [-1.2, 1], [.1, 0]]) at(x, BZ + .22, 0, () => {
      if (full) { put('stout', 'plain', 1, 1, 1, 0, 1.122, 0, '#140a06'); put('cream', 'plain', 1, 1, 1, 0, 1.122, 0, '#f1e2c2'); } put('pint', 'glass', 1, 1, 1, 0, 1.122, 0, '#ffffff');
    });
    put('box', 'metal', .46, .3, .4, .35, 1.27, BZ - .05, IRON); put('box', 'metal', .4, .12, .3, .35, 1.47, BZ - .1, BRASS); put('box', 'plain', .3, .1, .02, .35, 1.47, BZ + .06, '#1d3a2a');
    for (const x of [-4.5, -1.7]) put('box', 'plain', .5, .012, .22, x, 1.126, BZ + .3, x < -3 ? GREEN : RED);
    put('cyl', 'metal', .02, .28, .02, -5.0, 1.26, BZ, BRASS); put('cone', 'metal', .16, .14, .16, -5.0, 1.38, BZ, BRASS);
    /* the glass rack hanging over the bar */
    put('box', 'wood', BL - 1, .06, .5, BC, 2.45, BZ + .05, DARK); put('box', 'wood', BL - 1, .05, .05, BC, 2.3, BZ + .28, DARK); put('box', 'wood', BL - 1, .05, .05, BC, 2.3, BZ - .18, DARK);
    for (let x = BX0 + .7; x < BX1 - .4; x += 1.6) for (const z of [.28, -.18]) put('cyl', 'metal', .02, H - 2.45, .02, x, (H + 2.45) / 2, BZ + z, IRON);
    for (let x = BX0 + .7; x < BX1 - .6; x += (low ? .5 : .26)) for (const z of [.2, -.1]) put('wine', 'glass', 1, 1, 1, x, 2.42, BZ + z, '#ffffff', Math.PI);
    /* the back bar: cupboards, shelves, bottles, and the mirror between */
    const WZ = -hd + .28;
    { /* the little speaker on the back bar: press it and the music is off for you alone (again: back on) */
      const sm = new THREE.MeshStandardMaterial({ color: '#141416', roughness: .6 });
      speaker = new THREE.Mesh(block(THREE, .26, .36, .2), sm); speaker.position.set(BX1 - .45, 1.24, WZ + .12); group.add(speaker);
      const cone = new THREE.Mesh(new THREE.CircleGeometry(.09, 24), new THREE.MeshStandardMaterial({ color: '#2a2a2e', roughness: .9 })); cone.position.set(0, -.04, .101); speaker.add(cone);
      const tw = new THREE.Mesh(new THREE.CircleGeometry(.03, 16), new THREE.MeshStandardMaterial({ color: '#3a3a40' })); tw.position.set(0, .11, .101); speaker.add(tw);
      speakerLed = new THREE.Mesh(new THREE.CircleGeometry(.008, 12), new THREE.MeshBasicMaterial({ color: 0x1f7a4e })); speakerLed.position.set(.09, .15, .102); speaker.add(speakerLed);
      speaker.scale.setScalar(.58); speaker.position.y -= .08;   /* a small dark box among the bottles: there if you look for it */
      speaker.name = 'pub-speaker'; speaker.userData = { hover: 0, onSelect: () => { click(); music.toggle(); } }; keys.push(speaker); }
    put('box', 'wood', BL, 1.0, .55, BC, .5, WZ, DARK); put('box', 'wood', BL + .1, .05, .62, BC, 1.025, WZ + .02, MID);
    for (let x = BX0 + .75; x < BX1; x += 1.5) { put('box', 'wood', 1.2, .7, .02, x, .5, WZ + .285, MID); put('sph', 'metal', .04, .04, .04, x + .45, .55, WZ + .3, BRASS); }
    for (const x of [BX0, BC - 1.7, BC + 1.7, BX1]) put('box', 'wood', .14, 2.1, .32, x, 2.05, WZ - .1, DARK);
    put('box', 'wood', BL + .3, .2, .4, BC, 3.16, WZ - .08, DARK); put('box', 'wood', BL + .5, .07, .5, BC, 3.29, WZ - .06, MID);
    const COLS = ['#7a4a12', '#2f5d2a', '#d9c9a0', '#3a1d0c', '#a0522d', '#1f3d5a', '#c8902c'];
    for (const y of [1.45, 1.9, 2.35, 2.8]) {
      const mid = y < 2.75;
      for (const [a, b] of mid ? [[BX0 + .1, BC - 1.78], [BC + 1.78, BX1 - .1]] : [[BX0 + .1, BX1 - .1]]) {
        put('box', 'wood', b - a, .04, .3, (a + b) / 2, y, WZ - .08, MID);
        for (let x = a + .12; x < b - .08; x += (low ? .34 : .17) + rnd() * .05) {
          const c = COLS[Math.floor(rnd() * COLS.length)], h = .2 + rnd() * .09, r = .065 + rnd() * .02, z = WZ - .06 + rnd() * .06;
          put('bottle', 'prop', r * 13.5, h * 4.2, r * 13.5, x, y + .02, z, c, 0, Math.PI);
        }
      }
    }
    /* the mirror, with the house name across it */
    const mirT = tex(1024, 256, (g, w, h) => {
      g.clearRect(0, 0, w, h);
      g.strokeStyle = '#c9a24a'; g.lineWidth = 10; g.strokeRect(14, 14, w - 28, h - 28); g.lineWidth = 3; g.strokeRect(30, 30, w - 60, h - 60);
      g.fillStyle = '#c9a24a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 104px ${SERIF}`; g.fillText('MALONE’S', w / 2, h / 2 - 14);
      g.font = `italic 34px ${SERIF}`; g.fillText('Céad míle fáilte  ·  Cent mille bienvenues', w / 2, h / 2 + 68);
    });
    wallMirror(THREE, renderer, group, { w: 3.3, h: 1.12, x: BC, y: 2.1, z: -hd + .06, ry: 0, low, reach: 6, over: mirT });
    put('box', 'wood', 3.5, .1, .1, BC, 2.71, -hd + .08, MID); put('box', 'wood', 3.5, .1, .1, BC, 1.49, -hd + .08, MID);
    for (const x of [BC - 1.7, BC + 1.7]) put('box', 'wood', .1, 1.3, .1, x, 2.1, -hd + .08, MID);
    for (const x of [-4.2, -2.2, -.2]) lamp(x, BZ + .55, 2.62, BRASS);
    /* barrels at the open end, to lean on */
  }

  /* ---- the snugs (west) ---- */
  for (let i = 0; i < 2; i++) { const z = -.5 + i * 3.1; booth(-hw + 1.35, z, 0); lamp(-hw + 1.4, z, 2.3, RED); }

  /* ---- tables in the middle ---- */
  const TABLES = [[-1.8, -.6, 4], [.9, 2.2, 3], [-2.0, 4.0, 4]];
  TABLES.forEach(([x, z, n], i) => { roundTable(x, z, n, i * .7); lamp(x, z, 2.2, i % 2 ? GREEN : '#234a6b'); });
  barrel(1.7, -1.3, 1.1); stool(.95, -1.75, RED); barrel(hw - .8, hd - .75, .9);

  /* ---- the fireplace (east), armchairs and a rug ---- */
  const FZ = .6, fire = [];
  {
    const stoneT = tex(512, 512, (g, w, h) => {
      g.fillStyle = '#2a2826'; g.fillRect(0, 0, w, h);
      for (let r = 0; r < 9; r++) { let x = -rnd() * 60; while (x < w) { const sw = 60 + rnd() * 90, sh = h / 9; const v = 62 + rnd() * 44; g.fillStyle = `rgb(${v},${v - 5},${v - 12})`; g.beginPath(); g.roundRect(x + 4, r * sh + 4, sw - 8, sh - 8, 12); g.fill(); x += sw; } }
    });
    const stone = new THREE.MeshStandardMaterial({ map: stoneT, roughness: .95 });
    const sb = (w, h, d, x, y, z) => { const m = new THREE.Mesh(block(THREE, w, h, d), stone); m.position.set(x, y, z); group.add(m); };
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
    if (!low) { const pl = new THREE.PointLight(0xff9040, 5, 7, 1.6); pl.position.set(X - 1.2, .9, FZ); group.add(pl); fire.light = pl; }
    const rugT = tex(256, 256, (g, w, h) => { g.fillStyle = '#6b1f1f'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d8b56a'; g.lineWidth = 8; g.strokeRect(14, 14, w - 28, h - 28); g.lineWidth = 3; g.strokeRect(34, 34, w - 68, h - 68); g.fillStyle = '#1f4a3a'; g.beginPath(); g.ellipse(w / 2, h / 2, 60, 80, 0, 0, 7); g.fill(); g.strokeStyle = '#d8b56a'; g.stroke(); });
    plane(2.3, 3.2, new THREE.MeshStandardMaterial({ map: rugT, roughness: .95 }), X - 2.35, .012, FZ, 0, -Math.PI / 2);
    const armchair = (x, z, ry) => at(x, z, ry, () => { seatHere(0, -.05, 0, .42, [.45, .775, -.1]); put('armchair', 'prop', 1.08, 1.08, 1.08, 0, 0, 0, GREEN); shade(0, 0, 1.7); });
    armchair(X - 2.2, FZ - 1.25, 2.6); armchair(X - 2.2, FZ + 1.25, .55);
    at(X - 2.7, FZ, 0, () => { put('cyl', 'wood', .6, .05, .6, 0, .5, 0, MID); put('cyl', 'wood', .09, .48, .09, 0, .25, 0, DARK); put('box', 'plain', .26, .04, .18, .05, .545, 0, RED); });
    lamp(X - 2.5, FZ, 2.4, RED);
  }

  /* ---- the stage (north-east): the session's corner ---- */
  let musicKey = null;
  {
    const SX = hw - 2.1, SZ = -hd + 1.9;
    put('box', 'wood', 3.7, .26, 3.3, SX, .13, SZ, MID); put('box', 'wood', 3.8, .05, 3.4, SX, .27, SZ, LIGHT); put('box', 'wood', 1.4, .13, .45, SX - .9, .065, SZ + 1.9, MID);
    const curtT = tex(256, 256, (g, w, h) => { for (let i = 0; i < 16; i++) { const gr = g.createLinearGradient(i * 16, 0, i * 16 + 16, 0); gr.addColorStop(0, '#5a1414'); gr.addColorStop(.5, '#8a2222'); gr.addColorStop(1, '#4a1010'); g.fillStyle = gr; g.fillRect(i * 16, 0, 16, h); } }, 3, 1);
    const cm = new THREE.MeshStandardMaterial({ map: curtT, roughness: .95 });
    plane(3.7, 2.8, cm, SX, 1.7, -hd + .05); plane(3.3, 2.8, cm, hw - .05, 1.7, SZ, -Math.PI / 2);
    const Y = .29;
    at(SX - 1.0, SZ + .3, .3, () => {                                         /* the fiddle on its chair */
      chair(0, 0, Math.PI); put('box', 'wood', .2, .05, .34, 0, .52 + Y * 0, -.02, '#9a4a1c', 0, .5); put('box', 'wood', .035, .03, .3, .12, .535, -.24, '#2a1a10', 0, .5); put('cyl', 'wood', .012, .62, .012, -.1, .56, .02, LIGHT, Math.PI / 2, 0, .9);
    }, Y);
    at(SX - .35, SZ + .75, 0, () => {                                           /* the bodhrán, leaning on a stool, with its tipper */
      stool(0, 0, RED); put('cyl', 'wood', .5, .1, .5, 0, 1.06, .02, MID, 1.1); put('cyl', 'plain', .47, .012, .47, 0, 1.085, .065, '#eadfc6', 1.1); put('cyl', 'wood', .02, .22, .02, .2, .83, .1, DARK, 0, 0, 1.2);
    }, Y);
    at(SX + 1.2, SZ + .5, -.5, () => {                                        /* the guitar on its stand */
      put('cyl', 'metal', .02, .7, .02, 0, .35, .1, IRON); for (const a of [-.5, .5]) put('cyl', 'metal', .015, .45, .015, a * .3, .12, .1, IRON, 0, 0, a * 1.6);
      put('cyl', 'wood', .4, .1, .4, 0, .42, 0, '#b5651d', Math.PI / 2 - .15); put('cyl', 'wood', .3, .1, .3, 0, .68, .04, '#b5651d', Math.PI / 2 - .15); put('cyl', 'plain', .1, .105, .1, 0, .6, .028, '#1a0f0a', Math.PI / 2 - .15);
      put('box', 'wood', .055, .62, .03, 0, 1.1, .1, '#3a2416', -.15); put('box', 'wood', .08, .16, .03, 0, 1.47, .155, '#2a1a10', -.15);
    }, Y);
    at(SX + .1, SZ + 1.2, 0, () => {                                          /* the microphone */
      put('cyl', 'metal', .32, .03, .32, 0, .015, 0, IRON); put('cyl', 'metal', .022, 1.45, .022, 0, .74, 0, IRON); put('cyl', 'metal', .035, .14, .035, 0, 1.5, .04, IRON, .9); put('sph', 'metal', .07, .07, .07, 0, 1.55, .1, '#9a9aa2');
    }, Y);
    at(SX + 1.3, SZ - 1.2, 0, () => { put('box', 'plain', .6, .5, .32, 0, .25, 0, '#1a1a1c'); put('box', 'plain', .52, .36, .02, 0, .27, .165, '#3a332a'); put('box', 'metal', .5, .05, .02, 0, .47, .165, BRASS); }, Y);
    at(SX - 1.3, SZ - 1.0, .4, () => { chair(0, 0, Math.PI); put('box', 'plain', .3, .12, .16, 0, .55, 0, '#1c1c1c'); put('box', 'plain', .16, .13, .17, 0, .55, 0, '#e8dcc0'); }, Y);   /* a squeezebox */
    at(SX + .15, SZ - .85, 0, () => {                                          /* the drum kit */
      const SH = '#7a1c1c', HEAD = '#ece6d6';
      put('cyl', 'plain', .56, .4, .56, 0, .3, 0, SH, Math.PI / 2); put('cyl', 'plain', .52, .012, .52, 0, .3, .2, HEAD, Math.PI / 2); for (const a of [-.2, .2]) put('cyl', 'metal', .02, .2, .02, a, .1, .22, IRON, .5);
      put('cyl', 'plain', .36, .14, .36, -.45, .66, .22, SH); put('cyl', 'plain', .34, .012, .34, -.45, .735, .22, HEAD); put('cyl', 'metal', .025, .6, .025, -.45, .3, .22, IRON);
      for (const sx of [-.19, .19]) { put('cyl', 'plain', .28, .2, .28, sx, .78, .02, SH, .3); put('cyl', 'plain', .26, .012, .26, sx, .88, .05, HEAD, .3); }
      put('cyl', 'plain', .4, .38, .4, .52, .42, .16, SH); put('cyl', 'plain', .38, .012, .38, .52, .615, .16, HEAD); for (const a of [-.12, .12]) put('cyl', 'metal', .018, .24, .018, .52 + a, .12, .16, IRON);
      put('cyl', 'metal', .025, .9, .025, -.72, .45, .05, IRON); put('cyl', 'metal', .34, .012, .34, -.72, .9, .05, BRASS); put('cyl', 'metal', .34, .012, .34, -.72, .93, .05, BRASS);
      for (const [x, y] of [[-.55, 1.3], [.6, 1.36]]) { put('cyl', 'metal', .025, y, .025, x, y / 2, -.32, IRON); put('cyl', 'metal', .46, .012, .46, x, y, -.32, BRASS, .18); }
      stool(0, -.5, '#1a1a1c');
    }, Y);
    at(SX + 1.4, SZ - .35, -.25, () => {                                       /* the bass amp: a head on a tall cabinet */
      put('box', 'plain', .66, .82, .4, 0, .41, 0, '#151517'); put('box', 'plain', .58, .7, .02, 0, .41, .205, '#2c2a27'); for (const y of [.24, .58]) put('cyl', 'plain', .26, .02, .26, 0, y, .21, '#0c0c0d', Math.PI / 2);
      put('box', 'plain', .6, .2, .34, 0, .93, 0, '#1c1c1e'); put('box', 'metal', .54, .07, .02, 0, .95, .175, '#b9bcc2'); for (let i = 0; i < 5; i++) put('cyl', 'metal', .035, .03, .035, -.2 + i * .1, .95, .19, IRON, Math.PI / 2);
    }, Y);
    lamp(SX - .6, SZ + .4, 2.75, BRASS); lamp(SX + .9, SZ - .3, 2.75, BRASS);
    /* the notice: press it and the session plays (or rests) */
    const signT = tex(512, 320, (g, w, h) => { g.fillStyle = '#16301f'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c9a24a'; g.lineWidth = 10; g.strokeRect(10, 10, w - 20, h - 20);
      g.fillStyle = '#e9d08a'; g.textAlign = 'center'; g.font = `700 64px ${SERIF}`; g.fillText('SEISIÚN', w / 2, 92); g.font = `italic 36px ${SERIF}`; g.fillText('Musique ce soir · Ceol anocht', w / 2, 150);
      g.fillStyle = '#fff'; g.font = `700 44px ${FONT}`; g.fillText('♫  Appuie ici  ♫', w / 2, 240); g.font = `500 26px ${FONT}`; g.fillStyle = '#cfe3d6'; g.fillText('pour lancer ou arrêter la musique', w / 2, 284); });
    musicKey = plane(1.3, .81, new THREE.MeshBasicMaterial({ map: signT, toneMapped: false }), SX - 2.3, 1.75, SZ + 2.1, -Math.PI / 2 - .9);
    put('cyl', 'wood', .07, 1.35, .07, SX - 2.3, .675, SZ + 2.1, DARK); put('cyl', 'wood', .4, .04, .4, SX - 2.3, .02, SZ + 2.1, DARK);
    musicKey.name = 'pub-music'; musicKey.userData = { hover: 0, onSelect: () => { click(); music.toggle(); } }; keys.push(musicKey);
  }

  /* ---- darts (east wall, south part) ---- */
  const darts = [];
  let board = null, lastRay = null, dartN = 0;
  {
    const DZ = hd - 2.0, X = hw - .06;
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
    plane(.5, .75, new THREE.MeshBasicMaterial({ map: sc, toneMapped: false }), X, 1.7, DZ + 1.4, -Math.PI / 2);
    lamp(X - .9, DZ, 2.5, GREEN);
  }

  /* ---- the piano (south wall) ---- */
  at(3.0, hd - .42, Math.PI, () => {
    put('box', 'wood', 1.5, 1.25, .55, 0, .625, 0, '#2a1a12'); put('box', 'wood', 1.5, .08, .35, 0, .74, .42, '#2a1a12'); put('box', 'plain', 1.36, .03, .16, 0, .785, .47, '#f4f1e8');
    for (let i = 0; i < 20; i++) put('box', 'plain', .022, .034, .1, -.62 + i * .0655 + (i % 7 > 2 ? .02 : 0), .79, .44, '#111');
    for (const s of [-1, 1]) put('box', 'wood', .08, .72, .1, s * .7, .36, .5, '#2a1a12');
    put('box', 'wood', 1.56, .05, .6, 0, 1.27, 0, '#3a2418'); put('box', 'plain', .5, .34, .02, 0, .98, .29, CREAM, -.2);
    put('box', 'wood', .7, .06, .32, 0, .48, .95, DARK); seatHere(0, .95, 0, .38, [.32, 1.3, 0]); for (const [a, b] of [[-.3, .83], [.3, .83], [-.3, 1.07], [.3, 1.07]]) put('box', 'wood', .05, .46, .05, a, .23, b, DARK);
    put('cyl', 'metal', .08, .22, .08, .55, 1.41, 0, BRASS); put('sph', 'glow', .05, .07, .05, .55, 1.55, 0, '#ffcf70');
  });

  /* ---- the way out, windows, coat hooks, chalkboard, pictures ---- */
  {
    const doorT = tex(256, 512, (g, w, h) => { g.fillStyle = '#1d5a34'; g.fillRect(0, 0, w, h); g.strokeStyle = '#0e3a20'; g.lineWidth = 8; for (const [x, y, ww, hh] of [[24, 24, 208, 150], [24, 200, 94, 130], [138, 200, 94, 130], [24, 356, 208, 132]]) g.strokeRect(x, y, ww, hh);
      g.fillStyle = '#e6d9a8'; g.fillRect(40, 40, 176, 118); g.fillStyle = '#1d5a34'; g.font = `700 30px ${SERIF}`; g.textAlign = 'center'; g.fillText('MALONE’S', w / 2, 92); g.font = `italic 20px ${SERIF}`; g.fillText('slán abhaile', w / 2, 128); });
    put('box', 'wood', 1.5, 2.5, .16, 0, 1.25, hd - .06, DARK);
    const d = plane(1.2, 2.3, new THREE.MeshStandardMaterial({ map: doorT, roughness: .5 }), 0, 1.16, hd - .15, Math.PI);
    put('sph', 'metal', .09, .09, .09, -.42, 1.05, hd - .2, BRASS);
    const outT = tex(512, 128, (g, w, h) => { g.fillStyle = '#17a35a'; g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, 22); g.fill(); g.fillStyle = '#fff'; g.font = `800 78px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SORTIE  →', w / 2, h / 2 + 4); });
    plane(.95, .24, new THREE.MeshBasicMaterial({ map: outT, toneMapped: false }), 0, 2.72, hd - .16, Math.PI);
    d.name = 'pub-door'; d.userData = { hover: 0, onSelect: () => { click(); leave(); } }; keys.push(d);
    /* Dec 25, 2026: the back room, by the snugs: the rack (rack-vr.js). This is its only door */
    if (goRack) { const RZ = 5.5, X = -hw, backT = tex(256, 512, (g, w, h) => { g.fillStyle = '#23262c'; g.fillRect(0, 0, w, h); g.strokeStyle = '#0f1114'; g.lineWidth = 8; for (const [x, y, ww, hh] of [[24, 24, 208, 190], [24, 240, 208, 248]]) g.strokeRect(x, y, ww, hh); g.fillStyle = '#e7e9ed'; g.beginPath(); g.roundRect(44, 60, 168, 118, 8); g.fill();
        g.fillStyle = '#15171b'; g.font = `800 38px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('LE RACK', w / 2, 92, 150); for (const [x, c] of [[78, '#19b7a6'], [178, '#19b7a6']]) { g.beginPath(); g.arc(x, 132, 13, 0, 7); g.fillStyle = '#9aa0a8'; g.fill(); g.beginPath(); g.arc(x, 132, 7, 0, 7); g.fillStyle = c; g.fill(); } g.strokeStyle = '#19b7a6'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(78, 132); g.quadraticCurveTo(128, 196, 178, 132); g.stroke(); });
      put('box', 'wood', .16, 2.4, 1.32, X + .06, 1.2, RZ, DARK); const b = plane(1.06, 2.2, new THREE.MeshStandardMaterial({ map: backT, roughness: .5, emissive: '#ffffff', emissiveMap: backT, emissiveIntensity: .4 }), X + .15, 1.11, RZ, Math.PI / 2); put('sph', 'metal', .08, .08, .08, X + .2, 1.05, RZ - .4, BRASS);
      b.name = 'pub-rack'; b.userData = { hover: 0, onSelect: () => { click(); goRack(); } }; keys.push(b); }
    /* Dec 29, 2026: the bare room with the chair (film-vr.js), between the way out and the window. This is its only door */
    if (goFilm) { const FX = 2.02, chairT = tex(256, 512, (g, w, h) => { g.fillStyle = '#2b2622'; g.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(0,0,0,${rnd() * .14})`; g.fillRect(rnd() * w, 0, 1 + rnd() * 2, h); } g.strokeStyle = '#14110e'; g.lineWidth = 8; g.strokeRect(24, 24, 208, 464); g.strokeRect(44, 236, 168, 230);
        g.fillStyle = '#e9e2d2'; g.beginPath(); g.roundRect(46, 58, 164, 132, 6); g.fill(); g.strokeStyle = '#241f1a'; g.lineWidth = 8; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(104, 74); g.lineTo(108, 122); g.lineTo(150, 122); g.lineTo(154, 150); g.moveTo(108, 122); g.lineTo(102, 150); g.stroke(); g.fillStyle = '#241f1a'; g.font = `700 24px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('LA CHAISE', w / 2, 172, 146); });
      put('box', 'wood', 1.32, 2.4, .16, FX, 1.2, hd - .06, DARK); const c = plane(1.06, 2.2, new THREE.MeshStandardMaterial({ map: chairT, roughness: .5, emissive: '#ffffff', emissiveMap: chairT, emissiveIntensity: .4 }), FX, 1.11, hd - .15, Math.PI); put('sph', 'metal', .08, .08, .08, FX - .4, 1.05, hd - .2, BRASS);
      c.name = 'pub-film'; c.userData = { hover: 0, onSelect: () => { click(); goFilm(); } }; keys.push(c); }
    /* Dec 29, 2026: a room of his own, at the quiet end of the back wall past
       the window. It is only here when the lab serving this page has one to
       open; away from the house the address does not answer and no door is
       built, which is why nothing here says what is behind it. */
    if (goSalle) { const SX = -6.72, salleT = tex(256, 512, (g, w, h) => { g.fillStyle = '#efeae2'; g.fillRect(0, 0, w, h); for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(120,110,96,${rnd() * .07})`; g.fillRect(rnd() * w, 0, 1 + rnd() * 2, h); } g.strokeStyle = '#cdc4b4'; g.lineWidth = 7; g.strokeRect(22, 22, 212, 468); g.strokeRect(42, 234, 172, 232);
        g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(46, 58, 164, 132, 8); g.fill(); g.strokeStyle = '#cdc4b4'; g.lineWidth = 5; g.stroke();
        g.strokeStyle = '#8d8375'; g.lineWidth = 6; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(74, 150); g.lineTo(104, 108); g.lineTo(152, 108); g.lineTo(182, 150); g.stroke(); g.beginPath(); g.moveTo(104, 108); g.lineTo(104, 150); g.moveTo(152, 108); g.lineTo(152, 150); g.stroke();
        g.fillStyle = '#4a4438'; g.font = `700 24px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('LA PIÈCE', w / 2, 172, 146); });
      put('box', 'wood', 1.32, 2.4, .16, SX, 1.2, hd - .06, DARK); const s = plane(1.06, 2.2, new THREE.MeshStandardMaterial({ map: salleT, roughness: .5, emissive: '#ffffff', emissiveMap: salleT, emissiveIntensity: .35 }), SX, 1.11, hd - .15, Math.PI); put('sph', 'metal', .08, .08, .08, SX + .4, 1.05, hd - .2, BRASS);
      s.name = 'pub-salle'; s.userData = { hover: 0, onSelect: () => { click(); goSalle(); } }; keys.push(s); }
    const winT = tex(256, 256, (g, w, h) => { /* stained glass, laid over the street: coloured diamonds you can half see through */
      for (let r = -1; r < 9; r++) for (let c = -1; c < 9; c++) { g.fillStyle = ['rgba(210,150,40,.16)', 'rgba(40,120,70,.15)', 'rgba(150,40,40,.14)', 'rgba(230,200,120,.10)'][(r * 3 + c * 5 + 40) % 4]; g.beginPath(); const cx = c * 32 + (r % 2 ? 16 : 0) + 16, cy = r * 32 + 16; g.moveTo(cx, cy - 32); g.lineTo(cx + 16, cy); g.lineTo(cx, cy + 32); g.lineTo(cx - 16, cy); g.fill(); }
      g.strokeStyle = 'rgba(40,28,14,.75)'; g.lineWidth = 2; for (let i = -8; i < 16; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32 + h, h); g.stroke(); g.beginPath(); g.moveTo(i * 32 + h, 0); g.lineTo(i * 32, h); g.stroke(); }
      g.fillStyle = 'rgba(240,225,180,.5)'; g.beginPath(); g.ellipse(w / 2, 34, 84, 22, 0, 0, 7); g.fill(); g.fillStyle = '#3a240f'; g.font = `700 22px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('MALONE’S', w / 2, 35); });
    const wm = new THREE.MeshBasicMaterial({ map: winT, toneMapped: false });
    for (const x of [-4.7, 4.9]) { street.window(plane(1.9, 1.5, new THREE.MeshBasicMaterial({ toneMapped: false }), x, 2.25, hd - .04, Math.PI), x, winT.image); put('box', 'wood', 2.1, .1, .12, x, 3.05, hd - .06, DARK); put('box', 'wood', 2.2, .1, .22, x, 1.45, hd - .1, DARK); for (const s of [-1, 0, 1]) put('box', 'wood', .09, 1.6, .1, x + s * 1.0, 2.25, hd - .06, DARK); }
    put('box', 'wood', 2.4, .12, .05, -2.6, 1.75, hd - .04, MID); for (let i = 0; i < 6; i++) { put('cyl', 'metal', .025, .12, .025, -3.6 + i * .4, 1.72, hd - .11, BRASS, Math.PI / 2); put('sph', 'metal', .05, .05, .05, -3.6 + i * .4, 1.72, hd - .18, BRASS); }
    put('box', 'plain', .34, .8, .1, -3.2, 1.3, hd - .16, '#3a3f4a'); put('box', 'plain', .3, .7, .1, -2.4, 1.34, hd - .16, '#7a2e2e'); put('cone', 'plain', .34, .18, .34, -2.8, 1.84, hd - .22, '#5a4632');   /* coats and a cap */
    at(1.15, hd - .5, 0, () => { put('cyl', 'metal', .3, .6, .3, 0, .3, 0, BRASS); put('cyl', 'plain', .02, .9, .02, .05, .75, 0, '#111', .1, 0, .12); put('cyl', 'plain', .02, .85, .02, -.06, .72, .04, '#5a1f1f', -.1, 0, -.1); });   /* umbrellas */
    /* the chalkboard */
    const chalk = tex(768, 1024, (g, w, h) => { g.fillStyle = '#1e2a25'; g.fillRect(0, 0, w, h); for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(255,255,255,${rnd() * .03})`; g.fillRect(rnd() * w, rnd() * h, 30 + rnd() * 80, 2); }
      g.fillStyle = '#f5f0e0'; g.textAlign = 'center'; g.font = `700 70px ${SERIF}`; g.fillText('Aujourd’hui', w / 2, 100); g.fillStyle = '#e9c46a'; g.fillRect(140, 126, w - 280, 4);
      const rows = [['Ragoût irlandais', 'mijoté à l’agneau'], ['Poisson-frites', 'morue et frites'], ['Colcannon', 'chou et pommes de terre'], ['Boxty', 'galettes de pommes de terre'], ['Pain au bicarbonate', 'tout chaud'], ['Tarte aux pommes', 'et crème'], ['— À boire —', ''], ['Limonade maison', 'Jus de pomme'], ['Chocolat chaud', 'Thé']];
      rows.forEach(([a, b], i) => { const y = 210 + i * 86; g.fillStyle = a.startsWith('—') ? '#e9c46a' : '#f5f0e0'; g.font = `600 44px ${FONT}`; g.fillText(a, w / 2, y); g.fillStyle = '#a9c9b8'; g.font = `italic 28px ${SERIF}`; g.fillText(b, w / 2, y + 36); });
      g.fillStyle = '#7fd39a'; g.font = `60px ${FONT}`; g.fillText('☘', 90, 100); g.fillText('☘', w - 90, 100); });
    /* smaller since Dec 25, 2026: the door to the rack stands beside it */
    put('box', 'wood', .06, .99, .76, -hw + .05, 1.72, hd - 2.12, MID);
    plane(.66, .88, new THREE.MeshBasicMaterial({ map: chalk, toneMapped: false }), -hw + .09, 1.72, hd - 2.12, Math.PI / 2);
    /* pictures and old signs */
    const frame = (w, h, x, y, z, ry, draw, glow = false, mirror = false) => {
      const t = tex(384, Math.round(384 * h / w), draw);
      const nx = Math.sin(ry), nz = Math.cos(ry);
      const fr = new THREE.Mesh(block(THREE, w + .12, h + .12, .05), new THREE.MeshStandardMaterial({ color: '#3a2416', roughness: .5 })); fr.position.set(x, y, z); fr.rotation.y = ry; group.add(fr);
      plane(w, h, glow ? new THREE.MeshBasicMaterial({ map: t, toneMapped: false }) : new THREE.MeshStandardMaterial(mirror ? { map: t, roughness: .2, metalness: .6, envMap: ENV, envMapIntensity: 1.2 } : { map: t, roughness: .8 }), x + nx * .03, y, z + nz * .03, ry);
    };
    const sky = (g, w, h, a, b) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr; g.fillRect(0, 0, w, h); };
    const cliffs = (g, w, h) => { sky(g, w, h, '#9fc4d8', '#e8e2c8'); g.fillStyle = '#3f6f8a'; g.fillRect(0, h * .62, w, h); g.fillStyle = '#3f7a45'; g.beginPath(); g.moveTo(0, h * .3); g.lineTo(w * .35, h * .34); g.lineTo(w * .42, h * .8); g.lineTo(0, h * .8); g.fill(); g.fillStyle = '#5a5248'; g.beginPath(); g.moveTo(w * .35, h * .34); g.lineTo(w * .42, h * .8); g.lineTo(w * .3, h * .8); g.fill(); g.fillStyle = '#4c8a52'; g.beginPath(); g.moveTo(w * .5, h * .46); g.lineTo(w * .8, h * .5); g.lineTo(w * .84, h * .8); g.lineTo(w * .5, h * .8); g.fill(); };
    const hills = (g, w, h) => { sky(g, w, h, '#c9d8e0', '#f1e6c4'); for (let i = 0; i < 4; i++) { g.fillStyle = ['#7aa86a', '#5f9a58', '#4c8a4a', '#3a7a3e'][i]; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 8) g.lineTo(x, h * (.5 + i * .12) + Math.sin(x / 40 + i * 2) * 14); g.lineTo(w, h); g.fill(); } g.fillStyle = '#f4f1e8'; g.fillRect(w * .62, h * .62, 44, 26); g.fillStyle = '#c9a24a'; g.beginPath(); g.moveTo(w * .6, h * .62); g.lineTo(w * .62 + 22, h * .5); g.lineTo(w * .62 + 66, h * .62); g.fill(); };
    const harp = (g, w, h) => { g.fillStyle = '#16301f'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d8b56a'; g.lineWidth = 12; g.beginPath(); g.moveTo(w * .3, h * .85); g.lineTo(w * .3, h * .2); g.quadraticCurveTo(w * .7, h * .05, w * .72, h * .4); g.quadraticCurveTo(w * .6, h * .7, w * .3, h * .85); g.stroke(); g.lineWidth = 2; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(w * (.34 + i * .04), h * (.2 + i * .012)); g.lineTo(w * (.34 + i * .04), h * (.8 - i * .055)); g.stroke(); } };
    const sign = (bg, fg, lines) => (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = fg; g.lineWidth = 8; g.strokeRect(12, 12, w - 24, h - 24); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; lines.forEach(([t, s, f], i) => { g.font = `${f || '700'} ${s}px ${SERIF}`; g.fillText(t, w / 2, h * (i + 1) / (lines.length + 1)); }); };
    const map = (g, w, h) => { g.fillStyle = '#e6d3a3'; g.fillRect(0, 0, w, h); g.fillStyle = '#7fa07a'; g.beginPath(); g.moveTo(w * .45, h * .12); g.bezierCurveTo(w * .8, h * .1, w * .78, h * .5, w * .66, h * .82); g.bezierCurveTo(w * .4, h * .98, w * .2, h * .8, w * .28, h * .55); g.bezierCurveTo(w * .18, h * .35, w * .3, h * .15, w * .45, h * .12); g.fill(); g.strokeStyle = '#5a4a2a'; g.lineWidth = 2; g.stroke(); g.fillStyle = '#5a4a2a'; g.font = `italic 30px ${SERIF}`; g.textAlign = 'center'; g.fillText('Éire', w * .5, h * .5); };
    const N = -hd + .04, Sw = hd - .04, Ww = -hw + .04, Ew = hw - .04;
    frame(1.3, .5, Ew, 2.85, hd - 2.0, -Math.PI / 2, sign('#111', '#e9d08a', [['FLÉCHETTES · DARTS', 34]]));
    frame(1.0, .7, Ww, 2.6, -hd + 1.1, Math.PI / 2, cliffs); frame(.9, .6, Sw, 2.5, -hw + 3.3 + 2.0, Math.PI, hills);
  }

  /* ---------------- the house's three ales (all invented), on neon, mirrors, taps and mats ----------------
     Blackwater, a dry stout (black, cream and gold, a heron); Red Fox, an Irish red ale (deep red, a fox);
     Castlebridge, a cream ale (green and gold, a tower on its bridge). */
  const heron = (g, x, y, s) => { g.beginPath(); g.moveTo(x - 30 * s, y + 50 * s); g.lineTo(x - 4 * s, y - 4 * s); g.quadraticCurveTo(x + 6 * s, y - 40 * s, x + 2 * s, y - 62 * s); g.lineTo(x + 34 * s, y - 56 * s); g.lineTo(x + 6 * s, y - 50 * s); g.quadraticCurveTo(x + 22 * s, y - 14 * s, x + 30 * s, y + 8 * s); g.quadraticCurveTo(x + 10 * s, y + 20 * s, x - 4 * s, y - 4 * s); g.moveTo(x + 8 * s, y + 14 * s); g.lineTo(x + 6 * s, y + 56 * s); g.moveTo(x + 16 * s, y + 12 * s); g.lineTo(x + 18 * s, y + 56 * s); };
  const fox = (g, x, y, s) => { g.beginPath(); g.moveTo(x - 44 * s, y - 44 * s); g.lineTo(x - 18 * s, y - 14 * s); g.lineTo(x + 18 * s, y - 14 * s); g.lineTo(x + 44 * s, y - 44 * s); g.lineTo(x + 40 * s, y + 4 * s); g.lineTo(x, y + 52 * s); g.lineTo(x - 40 * s, y + 4 * s); g.closePath(); g.moveTo(x - 20 * s, y + 4 * s); g.lineTo(x - 8 * s, y + 10 * s); g.moveTo(x + 20 * s, y + 4 * s); g.lineTo(x + 8 * s, y + 10 * s); };
  const tower = (g, x, y, s) => { g.beginPath(); g.moveTo(x - 60 * s, y + 50 * s); g.lineTo(x - 60 * s, y + 22 * s); g.quadraticCurveTo(x - 34 * s, y - 6 * s, x - 14 * s, y + 22 * s); g.lineTo(x - 14 * s, y - 50 * s); g.lineTo(x - 6 * s, y - 50 * s); g.lineTo(x - 6 * s, y - 42 * s); g.lineTo(x + 6 * s, y - 42 * s); g.lineTo(x + 6 * s, y - 50 * s); g.lineTo(x + 14 * s, y - 50 * s); g.lineTo(x + 14 * s, y + 22 * s); g.quadraticCurveTo(x + 34 * s, y - 6 * s, x + 60 * s, y + 22 * s); g.lineTo(x + 60 * s, y + 50 * s); g.closePath(); };
  const BRANDS = [
    { name: 'BLACKWATER', sub: 'STOUT SEC', bg: '#0c0c0c', fg: '#eadfc2', ac: '#d8a94a', neon: '#fff1cf', neon2: '#ffc04a', emblem: heron },
    { name: 'RENARD ROUX', sub: 'ROUSSE IRLANDAISE', bg: '#7a1418', fg: '#f3e6c8', ac: '#f0b14a', neon: '#ff3b30', neon2: '#fff1cf', emblem: fox },
    { name: 'CASTLEBRIDGE', sub: 'BLONDE CRÉMEUSE', bg: '#14432e', fg: '#f3e6c8', ac: '#d8a94a', neon: '#39ff88', neon2: '#ffd86b', emblem: tower },
  ];
  const badge = b => tex(256, 256, (g, w) => { g.clearRect(0, 0, w, w); g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fillStyle = b.bg; g.fill(); g.lineWidth = 8; g.strokeStyle = b.ac; g.stroke(); g.beginPath(); g.arc(128, 128, 108, 0, 7); g.lineWidth = 2; g.stroke();
    g.strokeStyle = b.ac; g.lineWidth = 6; g.lineJoin = 'round'; b.emblem(g, 128, 104, .9); g.stroke();
    g.fillStyle = b.fg; g.textAlign = 'center'; g.font = `700 ${b.name.length > 9 ? 26 : 34}px ${SERIF}`; g.fillText(b.name, 128, 196); g.font = `600 15px ${FONT}`; g.fillStyle = b.ac; g.fillText(b.sub, 128, 220); });
  const BADGES = BRANDS.map(badge);
  /* a badge on each tap font */
  const wears = BRANDS.map(() => []), wall = [], tubesOf = [];   /* what carries each ale's badge, its mirror and its neon: a real brand takes them over (ads.js) */
  TAPS.forEach((x, i) => { const m = plane(.2, .2, new THREE.MeshStandardMaterial({ map: BADGES[i], transparent: true, roughness: .35, metalness: .3, envMap: ENV }), x, 1.57, BZ + .05 - .08 + .065); m.renderOrder = 3; wears[i].push(m.material); });
  /* beer mats: on the bar, the tables, the barrels */
  mats.forEach((arr, b) => { if (!arr.length) return; const im = new THREE.InstancedMesh(new THREE.CircleGeometry(.052, 20).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: BADGES[b], roughness: .9 }), arr.length);
    arr.forEach(([x, y, z, r], i) => im.setMatrixAt(i, _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(0, r, 0)), _s.set(1, 1, 1)))); im.frustumCulled = false; group.add(im); wears[b].push(im.material); });
  /* mirror signs, gilded, the kind breweries used to give pubs */
  const mirrorSign = b => (g, w, h) => { g.clearRect(0, 0, w, h);
    g.fillStyle = b.bg; g.globalAlpha = .82; g.beginPath(); g.ellipse(w / 2, h / 2, w * .40, h * .38, 0, 0, 7); g.globalAlpha = .6; g.fill(); g.globalAlpha = 1; g.strokeStyle = b.ac; g.lineWidth = 6; g.stroke();
    g.lineWidth = 5; g.lineJoin = 'round'; b.emblem(g, w / 2, h * .36, h / 300); g.stroke();
    g.fillStyle = b.ac; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${b.name.length > 9 ? 40 : 52}px ${SERIF}`; g.fillText(b.name, w / 2, h * .66); g.fillStyle = b.fg; g.font = `italic 24px ${SERIF}`; g.fillText(b.sub.toLowerCase() + ' · brassée ici', w / 2, h * .8); };
  for (const [b, w, h, x, y, z, ry] of [[1, 1.0, .75, -hw + .04, 2.6, 1.05, Math.PI / 2], [0, 1.0, .75, hw - .04, 2.4, -2.1, -Math.PI / 2], [2, .9, .68, -2.98, 2.2, hd - .04, Math.PI]]) {
    const nx = Math.sin(ry), nz = Math.cos(ry);
    const fr = new THREE.Mesh(block(THREE, w + .14, h + .14, .05), new THREE.MeshStandardMaterial({ color: '#c9a24a', roughness: .3, metalness: .9, envMap: ENV })); fr.position.set(x, y, z); fr.rotation.y = ry; group.add(fr);
    wall[b] = wallMirror(THREE, renderer, group, { w, h, x: x + nx * .03, y, z: z + nz * .03, ry, low, reach: 3, over: tex(512, 384, mirrorSign(BRANDS[b])) });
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
    if (LAMPS) LAMPS.lamp(x + nx * .35, y, z + nz * .35, color, .22);
    neons.push({ m, halo, flicker });
  };
  const word = (text, font, y = .5) => (g, w, h, tube, col) => tube(col, () => g.strokeText(text, w / 2, h * y), 7);
  const brandNeon = b => (g, w, h, tube) => { g.font = `700 ${b.name.length > 9 ? 96 : 124}px ${SERIF}`; tube(b.neon, () => g.strokeText(b.name, w * .58, h * .4, w * .76), 6);
    g.font = `600 52px ${FONT}`; tube(b.neon2, () => g.strokeText(b.sub, w * .58, h * .78), 4); tube(b.neon2, () => { b.emblem(g, w * .1, h * .5, h / 150); g.stroke(); }, 6); };
  const SXn = hw - 2.1;
  const Nw = -hd + .02, Sw2 = hd - .02, Ww2 = -hw + .02, Ew2 = hw - .02;
  neon(2.7, .8, SXn, 2.6, -hd + .08, 0, '#ff5fae', (g, w, h, tube) => { g.font = `italic 700 150px ${SERIF}`; tube('#ff5fae', () => g.strokeText('Malone’s', w / 2, h * .46), 7); tube('#ffd86b', () => { g.beginPath(); g.moveTo(w * .12, h * .86); g.quadraticCurveTo(w / 2, h * .98, w * .88, h * .86); g.stroke(); }, 6); });
  neon(2.0, .58, Ww2, 2.6, -hd + 2.9, Math.PI / 2, BRANDS[0].neon2, brandNeon(BRANDS[0]));
  /* the beams run into this wall at x = ±2.6: every sign hangs clear of them, and below them */
  neon(1.6, .5, 1.52, 2.74, Sw2, Math.PI, BRANDS[1].neon, brandNeon(BRANDS[1]), true);
  neon(1.6, .45, -1.52, 2.74, Sw2, Math.PI, BRANDS[2].neon, brandNeon(BRANDS[2])); tubesOf.push(neons.at(-3), neons.at(-2), neons.at(-1));
  /* real brands, with their approval: a beer takes over a tap, its mats, its mirror (and the invented one's neon goes out); an energy drink has a lit poster */
  adsToday('pub').then(L => { for (const ad of L.flatMap(q => q.places.map(place => ({ ...q, place })))) { const n = +ad.place.at(-1) - 1;
    if (ad.place.startsWith('b')) { const t = tex(512, 512, (g, w) => { g.beginPath(); g.arc(256, 256, 250, 0, 7); g.fillStyle = ad.fond || '#ffffff'; g.fill(); g.save(); g.translate(76, 76); fit(g, ad.img, w - 152, w - 152, ''); g.restore(); g.lineWidth = 10; g.strokeStyle = '#c9a24a'; g.beginPath(); g.arc(256, 256, 246, 0, 7); g.stroke(); }); for (const m of wears[n]) m.map = t;
      const o = wall[n] && wall[n].userData.over; if (o) o.material.map = tex(1024, 768, (g, w, h) => { g.clearRect(0, 0, w, h); g.beginPath(); g.ellipse(w / 2, h / 2, w * .42, h * .42, 0, 0, 7); g.fillStyle = ad.fond || '#ffffff'; g.fill(); g.lineWidth = 12; g.strokeStyle = '#c9a24a'; g.stroke(); g.save(); g.translate(w * .22, h * .22); fit(g, ad.img, w * .56, h * .56, ''); g.restore(); });
      const k = tubesOf[n]; if (k) { k.m.visible = k.halo.visible = false; k.flicker = false; if (k.m.userData.light) k.m.userData.light.visible = false; } }
    /* The first poster shares the back wall with the chair's door. At 3.10
       its frame ended two centimetres from the door's, which reads as
       touching it. The clear run between the door frame (ends 2.68) and the
       window's trim (starts 3.85) is 1.17 m and the frame is 0.80 wide, so
       3.27 centres it there with about eighteen centimetres either side. */
    else { const [mw, mh, x, y, z, ry] = [[.7, 1.05, 3.27, 2.28, hd - .04, Math.PI], [.68, .9, hw - .04, 2.2, 2.8, -Math.PI / 2], [.72, 1.08, -hw + .04, 2.2, 3.72, Math.PI / 2]][n], k = Math.min(mw / ad.img.width, mh / ad.img.height), w = ad.img.width * k, h = ad.img.height * k, nx = Math.sin(ry), nz = Math.cos(ry), fr = new THREE.Mesh(block(THREE, w + .1, h + .1, .06), new THREE.MeshStandardMaterial({ color: '#15171b', roughness: .35, metalness: .7, envMap: ENV })); fr.position.set(x, y, z); fr.rotation.y = ry; group.add(fr); plane(w, h, new THREE.MeshBasicMaterial({ map: tex(Math.round(768 * w / Math.max(w, h)), Math.round(768 * h / Math.max(w, h)), (g, a, b) => fit(g, ad.img, a, b, ad.fond || '#ffffff')), toneMapped: false }), x + nx * .035, y, z + nz * .035, ry).name = 'ad-' + ad.place; } } });
  neon(1.1, .5, 4.9, 2.62, Sw2 - .06, Math.PI, '#39ff88', (g, w, h, tube) => { g.font = `700 150px ${FONT}`; tube('#39ff88', () => g.strokeText('OUVERT', w / 2, h * .52), 8); tube('#ff3b30', () => g.strokeRect(24, 24, w - 48, h - 48), 6); });
  neon(1.2, .72, hw - .12, 2.58, -hd + 1.9, -Math.PI / 2, '#39ff88', (g, w, h, tube) => { g.font = `700 100px ${FONT}`; tube('#ffd86b', () => g.strokeText('MUSIQUE', w * .5, h * .3), 6); g.font = `300px ${FONT}`; tube('#39ff88', () => g.strokeText('☘', w * .5, h * .7), 5); });
  /* a toucan on its branch, our own drawing */
  neon(1.1, 1.1, Ww2, 2.45, -.95, Math.PI / 2, '#ffb02a', (g, w, h, tube) => {
    tube('#39ff88', () => { g.beginPath(); g.moveTo(w * .08, h * .8); g.quadraticCurveTo(w * .5, h * .74, w * .92, h * .82); g.moveTo(w * .7, h * .79); g.quadraticCurveTo(w * .8, h * .66, w * .9, h * .68); g.stroke(); }, 7);                       /* the branch, a leaf */
    tube('#6fc3ff', () => { g.beginPath(); g.ellipse(w * .44, h * .5, w * .17, h * .25, -.25, 0, 7); g.stroke(); g.beginPath(); g.moveTo(w * .34, h * .7); g.quadraticCurveTo(w * .2, h * .86, w * .13, h * .96); g.moveTo(w * .4, h * .73); g.quadraticCurveTo(w * .3, h * .88, w * .26, h * .97); g.stroke(); }, 7);   /* body and tail */
    tube('#ffffff', () => { g.beginPath(); g.arc(w * .53, h * .27, w * .11, 0, 7); g.stroke(); g.beginPath(); g.arc(w * .56, h * .25, w * .018, 0, 7); g.stroke(); }, 6);                                                                                 /* head and eye */
    tube('#ffb02a', () => { g.beginPath(); g.moveTo(w * .62, h * .2); g.bezierCurveTo(w * .8, h * .1, w * .97, h * .2, w * .93, h * .42); g.bezierCurveTo(w * .86, h * .34, w * .74, h * .33, w * .63, h * .33); g.stroke(); g.beginPath(); g.moveTo(w * .64, h * .27); g.quadraticCurveTo(w * .8, h * .24, w * .91, h * .33); g.stroke(); }, 7);   /* the great beak */
    tube('#ff3b30', () => { g.beginPath(); g.moveTo(w * .88, h * .3); g.quadraticCurveTo(w * .95, h * .3, w * .93, h * .42); g.stroke(); g.beginPath(); g.moveTo(w * .42, h * .74); g.lineTo(w * .42, h * .79); g.moveTo(w * .5, h * .73); g.lineTo(w * .5, h * .78); g.stroke(); }, 5); });
  neon(1.1, .46, Ww2, 2.6, 2.62, Math.PI / 2, '#6fc3ff', (g, w, h, tube) => { g.font = `italic 700 170px ${SERIF}`; tube('#6fc3ff', () => g.strokeText('Sláinte', w / 2, h * .5), 7); });
  /* the harp, Ireland's own emblem, in yellow and white neon over the fire (our own drawing: a plain Celtic harp) */
  neon(.92, 1.14, hw - .93, 2.8, FZ, -Math.PI / 2, '#ffd23f', (g, w, h, tube) => {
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
    dust = new THREE.Points(bg, new THREE.PointsMaterial({ color: '#ffe2a6', size: .014, map: (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'), r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.4, 'rgba(255,255,255,.5)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c); })(), transparent: true, opacity: .3, blending: THREE.AdditiveBlending, depthWrite: false })); dust.frustumCulled = false; group.add(dust); }
  /* soft dark under the furniture, as if the lamps cast it */
  { const shT = tex(128, 128, (g, w) => { const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); r.addColorStop(0, 'rgba(0,0,0,.5)'); r.addColorStop(.6, 'rgba(0,0,0,.28)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); });
    const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: shT, transparent: true, depthWrite: false }), shades.length);
    shades.forEach(([x, z, w, d], i) => im.setMatrixAt(i, _m.compose(_p.set(x, .008, z), _q.identity(), _s.set(w, 1, d)))); im.frustumCulled = false; group.add(im); }

  /* ---------------- build the instances ---------------- */
  for (const [key, arr] of Object.entries(lists)) {
    const [mat, shape] = key.split('|');
    const im = new THREE.InstancedMesh(GEOS[shape] ??= prop(THREE, shape, low), MATS[mat], arr.length);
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
  if (LAMPS) for (const [x, z] of pools) { LAMPS.lamp(x, 2.05, z, '#ffc680', 1.9, true); LAMPS.beam(x, 2.08, z, .85, 2.0, '#ffc680', .20); }
  if (LAMPS) { LAMPS.lamp(hw - 1.2, .8, FZ, '#ff8030', 1.3); for (const x of [-4.7, 4.9]) LAMPS.lamp(x, 2.2, hd - .5, '#ffb888', .35); LAMPS.build(W, D, H); }


  /* seat keys and their pints */
  /* a real pint: the straight-sided glass with the bulge under the rim that pubs on this side of the ocean pour into (568 ml, 15 cm tall) */
  const PH = .152, pr = y => { const u = y / PH, K = [[0, .0285], [.08, .0292], [.7, .0375], [.8, .0425], [.88, .0405], [1, .0415]]; for (let i = 0; i < K.length - 1; i++) if (u <= K[i + 1][0]) { const t = (u - K[i][0]) / (K[i + 1][0] - K[i][0]), e = t * t * (3 - 2 * t); return K[i][1] + (K[i + 1][1] - K[i][1]) * e; } return .0415; };
  const lathe = pts => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), 20);
  const glassGeo = (() => { const P = [[0, 0], [.0285, 0]]; for (let i = 1; i <= 16; i++) { const y = i / 16 * PH; P.push([pr(y), y]); } for (let i = 16; i >= 1; i--) { const y = i / 16 * PH; if (y > .008) P.push([pr(y) - .0016, y]); } P.push([.026, .008], [0, .008]); return lathe(P); })();
  const LIQ = new Map(), topOf = L => .008 + L * (PH - .008 - .012);
  const liquidGeo = L => { const k = Math.round(L * 40); if (!LIQ.has(k)) { const yT = topOf(k / 40), P = [[0, .0085]]; for (let i = 0; i <= 12; i++) { const y = .0085 + (yT - .0085) * i / 12; P.push([pr(y) - .0022, y]); } P.push([0, yT]); LIQ.set(k, lathe(P)); } return LIQ.get(k); };
  const LACE = new Map(), laceGeo = L => { const k = Math.round(L * 20); if (!LACE.has(k)) { const y0 = topOf(k / 20), y1 = PH - .012, P = []; for (let i = 0; i <= 8; i++) { const y = y0 + (y1 - y0) * i / 8; P.push([pr(y) - .002, y]); } LACE.set(k, lathe(P)); } return LACE.get(k); };
  const headGeoFull = new THREE.CylinderGeometry(1, 1, 1, 20), pintGeo = liquidGeo(1), headGeo = headGeoFull;
  /* the lace the head leaves on the glass as it goes down: rings and ragged patches of foam */
  const laceT = tex(256, 256, (g, w, h) => { g.clearRect(0, 0, w, h); for (let band = 0; band < 5; band++) { const y = h * (.12 + band * .19); for (let x = 0; x < w; x += 3) { const a = .25 + rnd() * .6, t = 3 + rnd() * 9 * (rnd() < .2 ? 2.5 : 1); g.fillStyle = `rgba(244,232,205,${a})`; g.fillRect(x, y - t / 2 + Math.sin(x * .09 + band) * 4, 3, t); } } for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(244,232,205,${.15 + rnd() * .5})`; g.beginPath(); g.arc(rnd() * w, rnd() * h, 1 + rnd() * 3.5, 0, 7); g.fill(); } });
  laceT.wrapS = THREE.RepeatWrapping; const laceM = new THREE.MeshStandardMaterial({ map: laceT, transparent: true, roughness: .9, depthWrite: false, side: THREE.DoubleSide });
  const shellGeo = glassGeo, shellM = new THREE.MeshStandardMaterial({ color: '#dfeff2', roughness: .05, metalness: .2, transparent: true, opacity: .13, envMap: ENV, side: THREE.DoubleSide, depthWrite: false });
  const stoutM = new THREE.MeshStandardMaterial({ color: '#0d0705', roughness: .15, metalness: .1, side: THREE.DoubleSide }), creamM = new THREE.MeshStandardMaterial({ color: '#f1e3c4', roughness: .8 });
  const seatM = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });
  let mySeat = null, seatClock = 0;
  for (const st of seats) {
    const hit = new THREE.Mesh(block(THREE, .5, .55, .5), seatM); hit.position.set(st.x, .62 - st.drop * .55, st.z); group.add(hit);
    hit.name = 'pub-seat'; hit.userData = { hover: 0, onSelect: () => { if (!sitAt) return; click(); const at = st.npc ? seats.filter(o => !o.npc).sort((a, b) => Math.hypot(a.x - st.x, a.z - st.z) - Math.hypot(b.x - st.x, b.z - st.z))[0] : st; mySeat = at; sitAt({ x: at.x, z: at.z, yaw: at.yaw, drop: at.drop - .15 }); } };   /* six inches higher: the seats sat too low */
    keys.push(hit);
    const pint = new THREE.Group(); const body = new THREE.Mesh(pintGeo, stoutM), top = new THREE.Mesh(headGeo, creamM), lace = new THREE.Mesh(laceGeo(1), laceM); lace.visible = false; lace.rotation.y = rnd() * 6; pint.add(body, top, lace); st.lace = lace;
    const shell = new THREE.Mesh(shellGeo, shellM); shell.renderOrder = 5; pint.add(shell); const gh = new THREE.Mesh(block(THREE, .14, .24, .14), seatM); gh.position.y = .1; gh.name = 'pub-glass'; pint.add(gh); keys.push(gh);
    gh.userData = { st, hover: 0, get label() { return st.level > .01 ? 'Boire une gorgée' : 'Le serveur arrive…'; }, onSelect: () => sip(st) };
    pint.rotation.order = 'YXZ'; pint.position.copy(st.pint); pint.visible = false; group.add(pint); st.glass = pint; st.liq = body; st.head = top; st.level = 1; st.sip = -1; setLevel(st);
  }
  /* ---- drinking: aim at your glass and press; it comes up to your lips, the level goes down a fifth; empty, and the waiter brings another ---- */
  /* a full pint wears a thick creamy head; after the first sip only a thin collar is left on the beer, and the rest clings to the glass */
  function setLevel(st, L = Math.max(0, st.level)) { const yT = topOf(L), full = L > .97, th = full ? .014 : .0035, r = pr(yT) - .0024; st.liq.geometry = liquidGeo(L); st.liq.visible = L > .01; st.head.scale.set(r, th, r); st.head.position.y = yT + th / 2 - (full ? .004 : 0); st.head.visible = L > .01; if (st.lace) { st.lace.visible = L < .97; if (L < .97) st.lace.geometry = laceGeo(L); } }
  const gulp = () => { try { const ac = globalThis.__vrlabAC; if (!ac || ac.state !== 'running') return; const t = ac.currentTime; for (let i = 0; i < 2; i++) { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(190, t + i * .26); o.frequency.exponentialRampToValueAtTime(95, t + i * .26 + .12); g.gain.setValueAtTime(0, t + i * .26); g.gain.linearRampToValueAtTime(.06, t + i * .26 + .02); g.gain.exponentialRampToValueAtTime(.001, t + i * .26 + .16); o.connect(g).connect(ac.destination); o.start(t + i * .26); o.stop(t + i * .26 + .2); } } catch (_) {} };
  function sip(st) { if (st !== mySeat || st.sip >= 0 || st.level <= .01) return; click(); st.sip = 0; st.drank = false; }
  const _mouth = new THREE.Vector3(), _fw = new THREE.Vector3(), _ce = new THREE.Euler();
  /* the waiter: a real person (people/crowd.js), a tray on his hand; he knows where the furniture is and walks round it */
  const folk = crowd({ THREE, parent: group, camera, low });
  /* the regulars: a few seats are theirs (press one and you get the free seat next to it) */
  { const free = seats.slice(), who = FLAT ? ['m4', 'f4'] : ['m4', 'f4', 'm2', 'f6', 'm3']; for (let i = 0; i < who.length && free.length > 6; i++) { const k = Math.floor(rnd() * free.length), st = free.splice(k, 1)[0]; st.npc = who[i]; const by = free.filter(o => Math.hypot(o.x - st.x, o.z - st.z) < 1.1)[0]; if (by && i + 1 < who.length && i % 2 === 0) { by.npc = who[++i]; by.chat = st.chat = 1; free.splice(free.indexOf(by), 1); } } }
  const waiter = (() => { const g = new THREE.Group();
    const tray = new THREE.Mesh(new THREE.CylinderGeometry(.17, .17, .015, 20), new THREE.MeshStandardMaterial({ color: '#c8cdd2', roughness: .3, metalness: .8, envMap: ENV })); tray.position.set(.2, 1.13, -.42); g.add(tray);
    const full = new THREE.Group(), fb = new THREE.Mesh(pintGeo, stoutM), ft = new THREE.Mesh(headGeo, creamM), fs = new THREE.Mesh(glassGeo, shellM); { const yT = topOf(1), r = pr(yT) - .0024; ft.scale.set(r, .014, r); ft.position.y = yT + .003; } full.add(fb, ft, fs); full.position.set(.2, 1.14, -.42); g.add(full);
    full.visible = false; group.add(g); return { g, full, job: null, x: 0, z: 0, yaw: 0, path: [], body: null }; })();
  /* the floor plan, in quarter-metre squares: whatever stands between shin and shoulder is in the way, with elbow room */
  const NS = .25, NW = Math.round(W / NS), ND = Math.round(D / NS), shut = new Uint8Array(NW * ND), cellOf = (x, z) => [Math.max(0, Math.min(NW - 1, Math.floor((x + hw) / NS))), Math.max(0, Math.min(ND - 1, Math.floor((z + hd) / NS)))], midOf = (i, k) => ({ x: (i + .5) * NS - hw, z: (k + .5) * NS - hd });
  { const bx = new THREE.Box3(), unit = new THREE.Box3(new THREE.Vector3(-.5, -.5, -.5), new THREE.Vector3(.5, .5, .5)), M = .2; for (const [key, L] of Object.entries(lists)) if (!/glow/.test(key)) for (const e of L) { bx.copy(unit).applyMatrix4(e.m); if (bx.max.y < .16 || bx.min.y > 1.5 || bx.max.x - bx.min.x > W - 1 && bx.max.z - bx.min.z > D - 1) continue; const a = cellOf(bx.min.x - M, bx.min.z - M), b = cellOf(bx.max.x + M, bx.max.z + M); for (let i = a[0]; i <= b[0]; i++) for (let k = a[1]; k <= b[1]; k++) { const c = midOf(i, k); if (c.x > bx.min.x - M && c.x < bx.max.x + M && c.z > bx.min.z - M && c.z < bx.max.z + M) shut[k * NW + i] = 1; } }
    for (let i = 0; i < NW; i++) for (let k = 0; k < ND; k++) if (i < 2 || k < 2 || i > NW - 3 || k > ND - 3) shut[k * NW + i] = 1; }
  /* every square he can reach from where he waits, and how to get back from each */
  const flood = (x, z) => { const [i0, k0] = cellOf(x, z), from = new Int32Array(NW * ND).fill(-1), Q = [k0 * NW + i0]; from[Q[0]] = Q[0]; for (let h = 0; h < Q.length; h++) { const c = Q[h], i = c % NW, k = (c / NW) | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const ni = i + a, nk = k + b, n = nk * NW + ni; if (ni < 0 || nk < 0 || ni >= NW || nk >= ND || shut[n] || from[n] >= 0 || (a && b && (shut[k * NW + ni] || shut[nk * NW + i]))) continue; from[n] = c; Q.push(n); } } return { from, Q }; };
  const clear = (a, b) => { const n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / .1); for (let i = 0; i <= n; i++) { const [x, z] = cellOf(a.x + (b.x - a.x) * i / n, a.z + (b.z - a.z) * i / n); if (shut[z * NW + x]) return false; } return true; };
  const way = (F, n) => { const p = []; for (; F.from[n] !== n; n = F.from[n]) p.push(midOf(n % NW, (n / NW) | 0)); p.push(midOf(n % NW, (n / NW) | 0)); p.reverse(); const out = [p[0]]; for (let i = 0; i < p.length - 1;) { let j = p.length - 1; while (j > i + 1 && !clear(p[i], p[j])) j--; out.push(p[j]); i = j; } return out; };
  /* where he waits: the open floor nearest the end of the bar that leads to the most seats */
  const home = (() => { let best = null; for (let i = 0; i < NW; i++) for (let k = 0; k < ND; k++) if (!shut[k * NW + i]) { const c = midOf(i, k), d = Math.hypot(c.x - (BX1 + 1.1), c.z - (BZ + 1.5)); if (!best || d < best.d) best = { ...c, d }; } const F = flood(best.x, best.z); return { x: best.x, z: best.z, F }; })();
  waiter.x = home.x; waiter.z = home.z; waiter.yaw = 0;
  const callWaiter = st => { if (waiter.job) return; let best = -1, bd = 9; for (const n of home.F.Q) { const c = midOf(n % NW, (n / NW) | 0), d = Math.hypot(c.x - st.pint.x, c.z - st.pint.z) + (Math.hypot(c.x - st.x, c.z - st.z) < .5 ? 3 : 0); if (d < bd) { bd = d; best = n; } }
    waiter.job = { st, ph: 0, t: 0, out: way(home.F, best) }; waiter.path = waiter.job.out.slice(1); waiter.full.visible = true; };
  const bub = (() => { const n = 26, P = new Float32Array(n * 3), seedB = []; for (let i = 0; i < n; i++) seedB.push([rnd() * 6.28, .3 + rnd() * .65, rnd(), .5 + rnd()]); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); const m = new THREE.Points(g, new THREE.PointsMaterial({ color: '#e8d2a0', size: .0035, sizeAttenuation: true, transparent: true, opacity: .8, depthWrite: false })); m.frustumCulled = false; m.visible = false; m.renderOrder = 4; return { m, P, seedB, n }; })();
  function bubbles(t) { const st = mySeat; if (!st || st.level <= .02) { bub.m.visible = false; return; } if (bub.m.parent !== st.glass) st.glass.add(bub.m); bub.m.visible = true; const yT = topOf(st.level); for (let i = 0; i < bub.n; i++) { const [a, rr, ph, sp] = bub.seedB[i], y = .012 + ((t * .02 * sp + ph) % 1) * (yT - .014), r = (pr(y) - .004) * rr; bub.P[i * 3] = Math.cos(a) * r; bub.P[i * 3 + 1] = y; bub.P[i * 3 + 2] = Math.sin(a) * r; } bub.m.geometry.attributes.position.needsUpdate = true; }
  function drinkStep(t, dt) { bubbles(t);
    for (const st of seats) { if (st.sip < 0) continue; st.sip += dt; const u = st.sip, k = u < .45 ? u / .45 : u < 1.05 ? 1 : Math.max(0, 1 - (u - 1.05) / .45), e = k * k * (3 - 2 * k);
      camera.getWorldPosition(_mouth); camera.getWorldDirection(_fw); _mouth.addScaledVector(_fw, .3); _mouth.y -= .2; group.worldToLocal(_mouth); st.glass.position.lerpVectors(st.pint, _mouth, e); _ce.setFromQuaternion(camera.getWorldQuaternion(new THREE.Quaternion()), 'YXZ'); st.glass.rotation.set(e * (.5 + (1 - st.level) * .7), _ce.y, 0);   /* tipped towards you: the rim comes to your lips */
      if (u > .6 && !st.drank) { st.drank = true; st.level = Math.max(0, st.level - .2); gulp(); } if (u > .6 && u < 1.05) { const from = st.level + .2, f = (u - .6) / .45; setLevel(st, Math.max(0, from - .2 * f)); }
      if (u >= 1.5) { st.sip = -1; st.glass.position.copy(st.pint); st.glass.rotation.set(0, 0, 0); setLevel(st); if (st.level <= .01) { st.wait = 1.4; onPint(); } } }
    if (mySeat && mySeat.wait > 0 && (mySeat.wait -= dt) <= 0) callWaiter(mySeat);
    const J = waiter.job, b = waiter.body; let v = 0, want = waiter.yaw;
    if (waiter.path.length) { const g = waiter.path[0], dx = g.x - waiter.x, dz = g.z - waiter.z, d = Math.hypot(dx, dz); if (d < .05) waiter.path.shift(); else { v = 1.15; const s = Math.min(d, v * dt); waiter.x += dx / d * s; waiter.z += dz / d * s; want = Math.atan2(dx, dz); } }
    else if (J) { if (J.ph === 0) { J.ph = 1; J.t = 0; } if (J.ph === 1) { want = Math.atan2(J.st.pint.x - waiter.x, J.st.pint.z - waiter.z); if ((J.t += dt) > 1.2) { J.st.level = 1; setLevel(J.st); waiter.full.visible = false; J.ph = 2; waiter.path = J.out.slice(0, -1).reverse(); } } else if (J.ph === 2) waiter.job = null; }
    else want = Math.atan2(-waiter.x, -waiter.z + 1);
    { const a = Math.atan2(Math.sin(want - waiter.yaw), Math.cos(want - waiter.yaw)); waiter.yaw += a * Math.min(1, dt * 7); } waiter.g.rotation.y = waiter.yaw + Math.PI; if (b) { b.x = waiter.x; b.z = waiter.z; b.yaw = waiter.yaw; b.v = v; b.mode = v ? 'walk' : 'stand'; }
    waiter.g.position.set(waiter.x, 0, waiter.z); }
  const _head = new THREE.Vector3();
  function seatStep(dt) {
    if ((seatClock += dt) < .25) return; seatClock = 0;
    camera.getWorldPosition(_head); group.worldToLocal(_head);
    if (mySeat && Math.hypot(_head.x - mySeat.x, _head.z - mySeat.z) > .55) { mySeat = null; standUp(); }   /* walked or hopped away: on your feet again */
    const others = heads();
    for (const st of seats) {
      let on = st === mySeat || !!st.npc;
      if (!on) for (const h of others) if (Math.hypot(h.x - st.x, h.z - st.z) < .32 && (st.drop < .1 || h.y < 1.5)) { on = true; break; }
      st.glass.visible = on;
    }
  }

  /* ---------------- the music: a rock station without adverts at 10 % (stations.js). Nothing is made up here any more: no station, no music.
     Muting (the speaker behind the bar, or the SEISIÚN notice) is each person's own: nobody else's sound changes. */
  const music = (() => {
    const URLS = [ST.rock, ST.fiprock, ST.rock, ST.paradis];
    let el = null, at = 0, muted = false, inside = false, wait = 0;
    const led = () => { if (speakerLed) speakerLed.material.color.set(muted ? 0x7a2a2e : 0x1f7a4e); };
    const next = () => { clearTimeout(wait); if (!inside || muted) return; at++; tryOne(); };
    function tryOne() {
      clearTimeout(wait);
      if (at >= URLS.length) { at = 0; wait = setTimeout(tryOne, 12000); return; }   /* none answers: all over again in a while */
      el.src = URLS[at]; el.volume = .1;
      const p = el.play(); if (p && p.catch) p.catch(() => {});   /* refused for want of a press: radio-wake.js starts it; a dead station says 'error' */
      wait = setTimeout(() => { if (!el.paused && el.readyState < 3) next(); }, 7000);   /* a station that never starts counts as silent */
    }
    function start() {
      if (!inside || muted) return;
      if (!el) { el = radioPlayerFor(group); el.addEventListener('error', () => { if (el.src) next(); }); el.addEventListener('playing', () => { clearTimeout(wait); }); }
      at = 0; tryOne();
    }
    function stop() { clearTimeout(wait); if (el) { el.pause(); el.removeAttribute('src'); el.load(); } }
    return { enter() { inside = true; led(); start(); }, leave() { inside = false; stop(); }, toggle() { muted = !muted; led(); muted ? stop() : start(); }, get muted() { return muted; } };
  })();

  /* ---------------- each frame ---------------- */
  function update(t, dt, hovered, ray) {
    lastRay = ray || lastRay;
    if (LAMPS) LAMPS.tick(t); street.update(t, dt); seatStep(dt); drinkStep(t, dt); folk.update(t, Math.min(dt, .1));
    for (const s of fire) { const k = t * 7 + s.userData.ph, f = .75 + Math.sin(k) * .12 + Math.sin(k * 2.3) * .1; s.scale.set(.5 * f, .8 * f + .08 * Math.sin(k * 1.7), 1); s.position.y = .5 + .1 * f; }
    for (const n of neons) if (n.flicker) { const f = (Math.sin(t * 31) > .93 || Math.sin(t * 2.3) > .985) ? .35 : 1; n.m.material.opacity = f; n.halo.material.opacity = .34 * f; if (n.m.userData.light) n.m.userData.light.intensity = 3.5 * f; }
    if (dust) { const a = dust.geometry.attributes.position; for (let i = 0; i < a.count; i++) { let y = a.getY(i) + dt * (.02 + (i % 7) * .004); if (y > 2.6) y = .6; a.setY(i, y); a.setX(i, a.getX(i) + Math.sin(t * .4 + i) * dt * .02); } a.needsUpdate = true; }
    if (fire.light) fire.light.intensity = 4.6 + Math.sin(t * 9) * .9 + Math.sin(t * 23) * .6;
    const k = Math.min(1, dt * 12);
    for (const m of keys) { const u = m.userData; u.hover += ((hovered === m ? 1 : 0) - u.hover) * k; if (m === musicKey) m.scale.setScalar(1 + u.hover * .06); }
  }

  return {
    group, console: keys, update,
    _waiter: { waiter, seats, callWaiter, shut: (x, z) => { const [i, k] = cellOf(x, z); return !!shut[k * NW + i]; } },
    arm: async () => { setGrown(true);   /* through the door: the street's own ads for grown-ups may show (ads.js) */ music.enter(); street.start();
      if (!folk.list.length) { waiter.body = folk.add('waiter', { x: waiter.x, z: waiter.z, yaw: waiter.yaw, carry: -1 }); folk.add('m5', { x: BX0 + 1.7, z: BZ - .85, yaw: 0, talk: 1, seed: .3 });
        for (const st of seats) if (st.npc) folk.add(st.npc, { x: st.x, z: st.z, yaw: st.yaw + Math.PI, mode: 'sit', seat: Math.max(.4, .84 - st.drop), talk: st.chat, seed: st.x * .37 % 1, lean: .1 }); } },
    allOff: () => { folk.clear(); waiter.body = null; music.leave(); street.stop(); if (mySeat) { mySeat = null; standUp(); } },
    hud: 'Malone’s · appuie sur un tabouret ou une chaise pour t’asseoir · la porte verte derrière toi pour sortir',
    start: { x: 0, z: hd - 1.5, yaw: 0 },
    floor: { w: W, d: D, margin: .5 },
    _seats: seats, _music: music, _street: street, _darts: () => dartN, _board: board,
  };
}
