import { OLD } from './lean.js';
import { block } from './soft.js';
/* The things in Pluuume's living room, after the family's own.

   The tree in its wicker basket with warm white fairy lights and rose,
   burgundy, pearl and champagne baubles under a glitter star; the
   plywood "dodos" box with its chalkboard plaque counting the sleeps to
   Christmas; the blow-mold Santa and his candle, lit from inside; the
   bronze lantern snow globe; the white ceramic tree with its glittering
   window; the bronze snow-globe locomotive; the garland on the wooden
   railing; the guitar on the wall. Built from plain shapes and painted
   canvases, so it is light enough for a headset. */

export function makeProps(THREE) {
  /* every snow globe's glitter, swirled by animate() each frame */
  const swirls = [];
  function glitterCloud(n, size, shape, col = 0xfff4d8) {
    const pos = new Float32Array(n * 3), seed = [];
    for (let i = 0; i < n; i++) { const v = shape(); pos.set([v.x, v.y, v.z], i * 3); seed.push({ a: Math.random() * 6.28, r: Math.hypot(v.x, v.z), y: v.y, s: .3 + Math.random() * .9, f: Math.random() * 6.28 }); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ map: null, color: col, size, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
    swirls.push({ geo, seed, pos });
    return pts;
  }
  function animate(t, dt) {
    swirls.forEach(S => {
      const p = S.pos;
      S.seed.forEach((q, i) => { q.a += dt * q.s * .8; p[i * 3] = Math.cos(q.a) * q.r; p[i * 3 + 2] = Math.sin(q.a) * q.r; p[i * 3 + 1] = q.y + Math.sin(t * q.s + q.f) * .01; });
      S.geo.attributes.position.needsUpdate = true;
    });
  }
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
  const canvas = (w, h, draw, repeat) => {
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const c = cv.getContext('2d'); draw(c, w, h);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
    t.userData = { cv, c };
    return t;
  };
  const std = (o) => new THREE.MeshStandardMaterial(o);
  const glitter = (c, w, h, cols, n) => { for (let i = 0; i < n; i++) { c.fillStyle = cols[i % cols.length]; c.globalAlpha = .4 + Math.random() * .6; c.fillRect(Math.random() * w, Math.random() * h, 2, 2); } c.globalAlpha = 1; };
  const _dot = () => dotTex;
  const dotTex = canvas(64, 64, (c) => { const g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.35, 'rgba(255,255,255,.6)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); });
  const BRONZE = std({ color: 0x8a6a3c, metalness: .75, roughness: .38 });
  const BRONZE_DK = std({ color: 0x5a4426, metalness: .7, roughness: .45 });

  /* ---------------- the room ---------------- */
  function room() {
    const g = new THREE.Group();
    const W = 14.4, D = 14.4, H = 3.4;   /* four times the floor of the first room */
    const floorTex = canvas(1024, 1024, (c, w, h) => {
      c.fillStyle = '#c9a77c'; c.fillRect(0, 0, w, h);
      const rows = 8;
      for (let r = 0; r < rows; r++) {
        let x = -Math.random() * 300;
        while (x < w) {
          const len = 260 + Math.random() * 380, tone = 175 + Math.random() * 40;
          c.fillStyle = `rgb(${tone + 30},${tone + 3},${tone - 40})`;
          c.fillRect(x, r * h / rows, len, h / rows);
          c.strokeStyle = 'rgba(90,60,30,.12)'; c.lineWidth = 2;
          for (let k = 0; k < 6; k++) { c.beginPath(); const yy = r * h / rows + Math.random() * h / rows; c.moveTo(x, yy); c.bezierCurveTo(x + len * .3, yy + 6, x + len * .6, yy - 6, x + len, yy); c.stroke(); }
          c.fillStyle = 'rgba(60,40,20,.35)'; c.fillRect(x, r * h / rows, 2, h / rows);
          x += len;
        }
        c.fillStyle = 'rgba(60,40,20,.4)'; c.fillRect(0, r * h / rows, w, 2);
      }
    }, [6, 6]);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), std({ map: floorTex, roughness: .45, metalness: 0 }));
    floor.rotation.x = -Math.PI / 2; g.add(floor);
    /* warm beige-yellow walls, with a faint tone-on-tone damask */
    const damask = canvas(256, 256, (c, w, h) => {
      c.fillStyle = '#ead7a4'; c.fillRect(0, 0, w, h);
      c.fillStyle = 'rgba(214,186,124,.28)';
      const motif = (x, y) => { c.save(); c.translate(x, y); for (let k = 0; k < 4; k++) { c.rotate(Math.PI / 2); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(14, -10, 22, -34, 0, -52); c.bezierCurveTo(-22, -34, -14, -10, 0, 0); c.fill(); } c.beginPath(); c.arc(0, 0, 6, 0, 7); c.fill(); c.restore(); };
      motif(64, 64); motif(192, 192); motif(192, 64); motif(64, 192);
      c.fillStyle = 'rgba(200,170,105,.25)'; for (let i = 0; i < 300; i++) c.fillRect(Math.random() * w, Math.random() * h, 1.5, 1.5);
    }, [14, 3]);
    const wallMat = std({ map: damask, roughness: .9 });
    const panelTex = n => canvas(256 * n > 4096 ? 4096 : 256 * n, 128, (c, w, h) => {
      c.clearRect(0, 0, w, h); c.strokeStyle = '#d4b06a'; c.lineWidth = 4;
      for (let k = 0; k < n; k++) { const x0 = k * w / n; c.strokeRect(x0 + 14, 10, w / n - 28, h - 20); }
    });
    const ceil = new THREE.Mesh(new THREE.PlaneGeometry(W, D), std({ color: 0xeeedea, roughness: 1 }));
    ceil.rotation.x = Math.PI / 2; ceil.position.y = H; g.add(ceil);
    const walls = [[0, -D / 2, 0], [0, D / 2, Math.PI], [-W / 2, 0, Math.PI / 2], [W / 2, 0, -Math.PI / 2]];
    walls.forEach(([x, z, ry], i) => {
      const len = i < 2 ? W : D;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(len, H), wallMat);
      m.position.set(x, H / 2, z); m.rotation.y = ry; g.add(m);
      const trim = std({ color: 0xf6f4ef, roughness: .45 });
      const base = new THREE.Mesh(block(THREE, len, .16, .03), trim);
      base.position.set(x, .08, z); base.rotation.y = ry; base.translateZ(.015); g.add(base);
      /* white panelling below a chair rail, gold-edged panels */
      const wains = new THREE.Mesh(block(THREE, len, .9, .02), trim); wains.position.set(x, .45, z); wains.rotation.y = ry; wains.translateZ(.012); g.add(wains);
      const rail = new THREE.Mesh(block(THREE, len, .05, .05), trim); rail.position.set(x, .92, z); rail.rotation.y = ry; rail.translateZ(.025); g.add(rail);
      const gold = std({ color: 0xd4b06a, metalness: .7, roughness: .3 });
      const nP = Math.floor(len / 1.2), pw = len / nP;
      const panel = new THREE.Mesh(new THREE.PlaneGeometry(len, .66), new THREE.MeshStandardMaterial({ map: panelTex(nP), transparent: true, metalness: .6, roughness: .35 }));
      panel.position.set(x, .47, z); panel.rotation.y = ry; panel.translateZ(.024); g.add(panel);
      /* crown moulding along the ceiling */
      const crown = new THREE.Mesh(block(THREE, len, .18, .12), trim); crown.position.set(x, H - .09, z); crown.rotation.y = ry; crown.translateZ(.06); g.add(crown);
      const crownGold = new THREE.Mesh(block(THREE, len, .02, .13), gold); crownGold.position.set(x, H - .19, z); crownGold.rotation.y = ry; crownGold.translateZ(.065); g.add(crownGold);
    });

    /* the tall window, sheer white and striped brown curtains, snow outside */
    const win = new THREE.Group(); win.position.set(-2.3, 0, -D / 2 + .01); g.add(win);
    const outside = canvas(256, 512, (c, w, h) => {
      const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2b3a6b'); gr.addColorStop(.6, '#6a74a8'); gr.addColorStop(1, '#e9e6f4');
      c.fillStyle = gr; c.fillRect(0, 0, w, h);
      c.fillStyle = '#f4f2fa'; c.fillRect(0, h * .78, w, h);
      c.fillStyle = '#3b3555'; for (let i = 0; i < 4; i++) { const x = i * 70 + 10; c.beginPath(); c.moveTo(x, h * .78); c.lineTo(x + 25, h * .5); c.lineTo(x + 50, h * .78); c.fill(); }
      c.fillStyle = 'rgba(255,214,140,.9)'; c.fillRect(170, h * .62, 18, 14);
    });
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(.62, 1.7), new THREE.MeshBasicMaterial({ map: outside, toneMapped: false }));
    glass.position.set(0, 1.45, 0); win.add(glass);
    const frameMat = std({ color: 0xf5f4f0, roughness: .5 });
    [[0, 2.33, .8, .1], [0, .57, .8, .1], [-.36, 1.45, .08, 1.86], [.36, 1.45, .08, 1.86]].forEach(([x, y, w, h]) => {
      const f = new THREE.Mesh(block(THREE, w, h, .08), frameMat); f.position.set(x, y, .04); win.add(f);
    });
    const sheer = new THREE.Mesh(new THREE.PlaneGeometry(.6, 1.55, 24, 1), std({ color: 0xffffff, transparent: true, opacity: .55, roughness: 1, side: THREE.DoubleSide }));
    { const p = sheer.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 40) * .012); sheer.geometry.computeVertexNormals(); }
    sheer.position.set(0, 1.5, .1); win.add(sheer);
    const stripes = canvas(256, 64, (c, w, h) => { const cols = ['#7a5a3a', '#a07a52', '#5e4630', '#b89670', '#8c6a48', '#cdb38f']; let x = 0; while (x < w) { const sw = 4 + Math.random() * 14; c.fillStyle = cols[Math.floor(Math.random() * cols.length)]; c.fillRect(x, 0, sw, h); x += sw; } }, [1, 1]);
    const curtain = new THREE.Mesh(new THREE.PlaneGeometry(.75, 2.45, 40, 1), std({ map: stripes, roughness: .9, side: THREE.DoubleSide }));
    { const p = curtain.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 30) * .04); curtain.geometry.computeVertexNormals(); }
    curtain.position.set(.75, 1.32, .14); win.add(curtain);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(.018, .018, 1.9, 10), BRONZE_DK); rod.rotation.z = Math.PI / 2; rod.position.set(.35, 2.58, .16); win.add(rod);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(.05, 12, 10), BRONZE_DK); knob.position.set(1.3, 2.58, .16); win.add(knob);

    /* the wooden railing along the right, with its garland */
    const rail = new THREE.Group(); rail.position.set(W / 2 - 1.4, 0, -3.0); g.add(rail);
    const RL = 6.4;
    const wood = std({ color: 0xe3c08a, roughness: .55 });
    const top = new THREE.Mesh(block(THREE, .09, .07, RL), wood); top.position.set(0, .98, RL / 2); rail.add(top);
    for (let i = 0; i <= 52; i++) { const b = new THREE.Mesh(block(THREE, .035, .95, .035), wood); b.position.set(0, .48, i * RL / 52); rail.add(b); }
    const post2 = new THREE.Mesh(block(THREE, .11, 1.1, .11), wood); post2.position.set(0, .55, RL); rail.add(post2);
    const post = new THREE.Mesh(block(THREE, .11, 1.1, .11), wood); post.position.set(0, .55, 0); rail.add(post);
    const pts = []; for (let i = 0; i <= 80; i++) pts.push(new THREE.Vector3(Math.sin(i * .9) * .05, 1.06 + Math.sin(i * .5) * .03, i * RL / 80));
    const garlandCurve = new THREE.CatmullRomCurve3(pts);
    const garland = new THREE.Mesh(new THREE.TubeGeometry(garlandCurve, 240, .045, 10), std({ color: 0x1f4a32, emissive: 0x0f3a1e, emissiveIntensity: .5, roughness: .9 }));
    rail.add(garland);
    /* its needles: short sprigs standing out all round, so it reads as fir and not as a tube */
    { const N = OLD ? 500 : 2600, sprig = new THREE.ConeGeometry(.0075, .1, 4); sprig.translate(0, .045, 0); const nm = new THREE.InstancedMesh(sprig, std({ color: 0xffffff, emissive: 0x0f3a1e, emissiveIntensity: .55, roughness: .85 }), N), m = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), s = new THREE.Vector3(), cl = new THREE.Color(), at = garlandCurve.getSpacedPoints(400);
      for (let i = 0; i < N; i++) { const a = Math.random() * Math.PI * 2, p = at[Math.floor(Math.random() * 400)]; v.set(Math.cos(a), Math.sin(a), (Math.random() - .2) * 1.3).normalize(); q.setFromUnitVectors(up, v); const k = .75 + Math.random() * .5; s.set(1, k, 1); m.compose(p.clone().addScaledVector(v, .03), q, s); nm.setMatrixAt(i, m); nm.setColorAt(i, cl.setHSL(.36 + Math.random() * .05, .45, .16 + Math.random() * .14)); } nm.raycast = () => {}; nm.frustumCulled = false; rail.add(nm); }
    for (let i = 0; i < 44; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(.022, 8, 6), std({ color: i % 3 ? 0xb3162c : 0xd94b5c, roughness: .3 })); s.position.set((Math.random() - .5) * .12, 1.08 + Math.random() * .06, Math.random() * RL); rail.add(s); }
    /* points along the garland, in the room's frame, for its twinkling lights */
const garlandPts = garlandCurve.getSpacedPoints(119).map((p, i) => { const a = (i % 3 - 1) * 1.25 + (Math.random() - .5) * .5; return p.clone().add(rail.position).add(new THREE.Vector3(Math.sin(a) * .105, Math.cos(a) * .105, 0)); });

    /* the guitar on the wall above the railing */
    const guitar = new THREE.Group(); guitar.position.set(W / 2 - .02, 1.75, -2.6); guitar.rotation.y = -Math.PI / 2; g.add(guitar);
    const bodyShape = new THREE.Shape();
    bodyShape.absellipse(0, -.12, .2, .2, 0, Math.PI * 2);
    const upper = new THREE.Shape(); upper.absellipse(0, .14, .15, .15, 0, Math.PI * 2);
    const top2 = std({ color: 0xf0e2c2, roughness: .4 });
    const b1 = new THREE.Mesh(new THREE.ExtrudeGeometry(bodyShape, { depth: .09, bevelEnabled: false }), top2);
    const b2 = new THREE.Mesh(new THREE.ExtrudeGeometry(upper, { depth: .09, bevelEnabled: false }), top2);
    guitar.add(b1, b2);
    const hole = new THREE.Mesh(new THREE.CircleGeometry(.055, 20), std({ color: 0x111111 })); hole.position.set(0, .02, .091); guitar.add(hole);
    const neck = new THREE.Mesh(block(THREE, .055, .55, .03), std({ color: 0x4a3020 })); neck.position.set(0, .52, .08); guitar.add(neck);
    const head = new THREE.Mesh(block(THREE, .075, .16, .03), std({ color: 0x3a2418 })); head.position.set(0, .86, .07); guitar.add(head);
    const bridge = new THREE.Mesh(block(THREE, .14, .025, .01), std({ color: 0x3a2418 })); bridge.position.set(0, -.16, .095); guitar.add(bridge);

    /* a low black sideboard on the left wall, for the little things */
    /* a little round wooden side table, for the lantern */
    const tbl = new THREE.Group(); tbl.position.set(-5.0, 0, 4.8); g.add(tbl);
    const ttop = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, .04, 32), std({ color: 0xd9b98a, roughness: .5 })); ttop.position.y = .62; tbl.add(ttop);
    const tleg = new THREE.Mesh(new THREE.CylinderGeometry(.04, .06, .6, 12), std({ color: 0xc8a878, roughness: .5 })); tleg.position.y = .31; tbl.add(tleg);
    const tfoot = new THREE.Mesh(new THREE.CylinderGeometry(.2, .22, .03, 24), std({ color: 0xc8a878, roughness: .5 })); tfoot.position.y = .015; tbl.add(tfoot);

    return { group: g, W, D, H, tableTop: new THREE.Vector3(-5.0, .64, 4.8), garlandPts };
  }

  /* ---------------- the tree, in its wicker basket ---------------- */
  function tree() {
    const g = new THREE.Group();
    const needles = canvas(256, 256, (c, w, h) => {
      c.fillStyle = '#163a26'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 2600; i++) {
        const x = Math.random() * w, y = Math.random() * h, a = Math.PI / 2 + (Math.random() - .5) * 1.2, l = 6 + Math.random() * 10;
        c.strokeStyle = `hsl(${140 + Math.random() * 14},${35 + Math.random() * 20}%,${14 + Math.random() * 18}%)`;
        c.lineWidth = 1.4; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke();
      }
    }, [6, 2]);
    const fir = std({ map: needles, roughness: .95 });
    const H = 2.15, layers = 9;
    for (let i = 0; i < layers; i++) {
      const t = i / layers, r = (1 - t) * .78 + .06, h = .5;
      const geo = new THREE.ConeGeometry(r, h, 18, 1, true);
      const p = geo.attributes.position;
      for (let k = 0; k < p.count; k++) { if (p.getY(k) < 0) { const x = p.getX(k), z = p.getZ(k), j = 1 + (Math.random() - .5) * .22; p.setX(k, x * j); p.setZ(k, z * j); p.setY(k, p.getY(k) - Math.random() * .06); } }
      geo.computeVertexNormals();
      const c = new THREE.Mesh(geo, fir); c.position.y = .55 + t * (H - .7) + h / 2; c.rotation.y = i * .7; g.add(c);
    }
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(.05, .06, .6, 8), std({ color: 0x3a2a1a })); trunk.position.y = .45; g.add(trunk);
    /* the wicker basket skirt */
    const weave = canvas(512, 128, (c, w, h) => {
      c.fillStyle = '#7d705e'; c.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 8) for (let x = 0; x < w; x += 24) {
        const off = (y / 8) % 2 ? 12 : 0;
        const gr = c.createLinearGradient(0, y, 0, y + 8); gr.addColorStop(0, '#b3a58c'); gr.addColorStop(.5, '#9b8d74'); gr.addColorStop(1, '#6c604f');
        c.fillStyle = gr; rr(c, x + off, y + 1, 20, 6, 3); c.fill();
      }
    }, [4, 1]);
    const basket = new THREE.Mesh(new THREE.CylinderGeometry(.5, .62, .42, 32, 1, true), std({ map: weave, roughness: .9, side: THREE.DoubleSide }));
    basket.position.y = .21; g.add(basket);
    const lip = new THREE.Mesh(new THREE.TorusGeometry(.5, .03, 8, 40), std({ map: weave, roughness: .9 })); lip.rotation.x = Math.PI / 2; lip.position.y = .42; g.add(lip);

    /* the family's baubles: rose, burgundy, pearl, champagne, blush */
    const COLS = [[0xb85a66, .5, .35], [0x7d2333, .55, .3], [0xf1ebe3, .2, .15], [0xd8b89a, .7, .3], [0xe7b2b7, .4, .3], [0x9e2a3a, .3, .55]];
    const surf = (t, a, inset = 0) => { const r = (1 - t) * .74 + .05 - inset; return new THREE.Vector3(Math.cos(a) * r, .62 + t * (H - .75), Math.sin(a) * r); };
    for (let i = 0; i < 34; i++) {
      const [col, met, rough] = COLS[i % COLS.length];
      const s = new THREE.Mesh(new THREE.SphereGeometry(.045 + Math.random() * .025, 16, 12), std({ color: col, metalness: met, roughness: rough }));
      s.position.copy(surf(Math.random() * .9, Math.random() * Math.PI * 2, -.01)); g.add(s);
    }
    /* pink berry picks */
    for (let i = 0; i < 60; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(.012, 6, 5), std({ color: 0xe8b9b4, roughness: .5 })); s.position.copy(surf(Math.random() * .92, Math.random() * Math.PI * 2, -.02)); g.add(s); }
    /* the warm white fairy lights */
    const NL = 420, lp = new Float32Array(NL * 3), phase = new Float32Array(NL);
    for (let i = 0; i < NL; i++) { const v = surf(Math.random() * .95, Math.random() * Math.PI * 2, -.015); lp.set([v.x, v.y, v.z], i * 3); phase[i] = Math.random() * 6.28; }
    const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.BufferAttribute(lp, 3));
    const lightsMat = new THREE.PointsMaterial({ map: dotTex, color: 0xffd98a, size: .06, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
    g.add(new THREE.Points(lg, lightsMat));
    const glow = new THREE.PointLight(0xffc873, 5, 5, 1.6); glow.position.set(0, 1.3, .5); g.add(glow);
    /* the glitter star topper */
    const st = new THREE.Shape();
    for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? .07 : .17; i ? st.lineTo(Math.cos(a) * r, Math.sin(a) * r) : st.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
    const holeS = new THREE.Path(); holeS.absarc(0, 0, .04, 0, Math.PI * 2, true); st.holes.push(holeS);
    const starTex = canvas(128, 128, (c, w, h) => { c.fillStyle = '#b89a6a'; c.fillRect(0, 0, w, h); glitter(c, w, h, ['#fff6d8', '#e8cf9c', '#ffffff', '#8c7048'], 1800); });
    const star = new THREE.Mesh(new THREE.ExtrudeGeometry(st, { depth: .025, bevelEnabled: true, bevelSize: .008, bevelThickness: .006, bevelSegments: 1 }), std({ map: starTex, metalness: .6, roughness: .35, emissive: 0x4a3a20, emissiveIntensity: .4 }));
    star.position.y = H + .12; g.add(star);
    /* spots for the baubles she earns, on the front of the tree */
    const earnSpots = [];
    for (let i = 0; i < 24; i++) earnSpots.push(surf(.08 + (i % 8) / 8 * .8, Math.PI / 2 + ((i * 1.37) % 1.8) - .9 + Math.floor(i / 8) * .25, -.03));
    return { group: g, star, lightsMat, phase, lightGeo: lg, earnSpots, H };
  }

  /* ---------------- the dodos box ---------------- */
  function dodosBox() {
    const g = new THREE.Group();
    const ply = canvas(256, 256, (c, w, h) => { c.fillStyle = '#e2d2b4'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(150,120,80,.18)'; for (let i = 0; i < 40; i++) { c.lineWidth = 1 + Math.random() * 2; c.beginPath(); const y = Math.random() * h; c.moveTo(0, y); c.bezierCurveTo(w * .3, y + 8, w * .7, y - 8, w, y + 3); c.stroke(); } });
    const plyMat = std({ map: ply, roughness: .75 });
    const S = .42, Hb = .26;
    const base = new THREE.Mesh(block(THREE, S, Hb, S), plyMat); base.position.y = Hb / 2; g.add(base);
    const label = canvas(512, 512, () => {});
    const paintLabel = (n) => {
      const { c } = label.userData, w = 512, h = 512;
      c.drawImage(ply.image, 0, 0, w, h);
      /* the chalkboard plaque with its scalloped corners */
      c.fillStyle = '#141414';
      c.beginPath(); const x = 96, y = 70, pw = 320, ph = 250, k = 30;
      c.moveTo(x + k, y); c.lineTo(x + pw - k, y); c.arc(x + pw, y, k, Math.PI, Math.PI / 2, true); c.lineTo(x + pw, y + ph - k);
      c.arc(x + pw, y + ph, k, -Math.PI / 2, Math.PI, true); c.lineTo(x + k, y + ph); c.arc(x, y + ph, k, 0, -Math.PI / 2, true);
      c.lineTo(x, y + k); c.arc(x, y, k, Math.PI / 2, 0, true); c.closePath(); c.fill();
      c.fillStyle = 'rgba(255,255,255,.06)'; c.fill();
      c.font = '700 170px "Chalkboard SE", "Comic Sans MS", "Segoe Print", cursive'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillStyle = 'rgba(240,240,235,.92)'; c.fillText(String(n), 256, 200);
      /* "dodos" in gold glitter cursive */
      c.font = 'italic 600 120px "Snell Roundhand", "Brush Script MT", "Segoe Script", cursive';
      const gr = c.createLinearGradient(0, 360, 0, 470); gr.addColorStop(0, '#e8cf7a'); gr.addColorStop(1, '#a88a3a');
      c.fillStyle = gr; c.fillText('dodos', 256, 420);
      c.save(); c.globalCompositeOperation = 'source-atop'; glitter(c, 512, 512, ['#fff6c8', '#ffffff', '#c9a24a'], 0); c.restore();
      label.needsUpdate = true;
    };
    const lidMat = [plyMat, plyMat, std({ map: label, roughness: .6 }), plyMat, plyMat, plyMat];
    const lidPivot = new THREE.Group(); lidPivot.position.set(0, Hb, -S / 2); g.add(lidPivot);
    const lid = new THREE.Mesh(block(THREE, S + .01, .025, S + .01), lidMat); lid.position.set(0, .0125, S / 2); lidPivot.add(lid);
    const inside = new THREE.Mesh(new THREE.PlaneGeometry(S - .03, S - .03), std({ color: 0xffe9b0, emissive: 0xffc860, emissiveIntensity: .6 }));
    inside.rotation.x = -Math.PI / 2; inside.position.y = Hb - .02; g.add(inside);
    return { group: g, lidPivot, pick: [base, lid], paintLabel, top: new THREE.Vector3(0, Hb + .05, 0) };
  }

  /* ---------------- the blow-mold Santa and his candle ---------------- */
  function santa() {
    const g = new THREE.Group();
    const red = std({ color: 0xd8341e, roughness: .45, emissive: 0x7a1408, emissiveIntensity: .55 });
    const white = std({ color: 0xfaf5ec, roughness: .5, emissive: 0x6a6050, emissiveIntensity: .45 });
    const skin = std({ color: 0xf6d2b0, roughness: .5, emissive: 0x6a4a30, emissiveIntensity: .4 });
    const black = std({ color: 0x1a1a1a, roughness: .4 });
    const lathe = (pts, mat, y) => { const m = new THREE.Mesh(new THREE.LatheGeometry(pts.map(([r, h]) => new THREE.Vector2(r, h)), 28), mat); m.position.y = y; g.add(m); return m; };
    const snow = new THREE.Mesh(new THREE.SphereGeometry(.24, 20, 12), white); snow.scale.set(1.15, .3, 1); snow.position.y = .05; g.add(snow);
    [-.08, .08].forEach(x => { const b = new THREE.Mesh(new THREE.SphereGeometry(.09, 16, 12), black); b.scale.set(1, .8, 1.4); b.position.set(x, .14, .03); g.add(b); });
    lathe([[.0, 0], [.17, .02], [.2, .15], [.22, .35], [.2, .55], [.15, .68], [0, .7]], red, .2);
    lathe([[.215, 0], [.235, .04], [.215, .08]], white, .26);
    const belt = new THREE.Mesh(new THREE.TorusGeometry(.215, .025, 8, 32), black); belt.rotation.x = Math.PI / 2; belt.position.y = .55; g.add(belt);
    const buckle = new THREE.Mesh(block(THREE, .09, .07, .02), std({ color: 0x222222, metalness: .5 })); buckle.position.set(0, .55, .225); g.add(buckle);
    [-.16, .16].forEach(x => { const m = new THREE.Mesh(new THREE.SphereGeometry(.065, 12, 10), white); m.scale.set(1.2, .9, 1); m.position.set(x * .7, .56, .19); g.add(m); });
    const beard = new THREE.Mesh(new THREE.SphereGeometry(.15, 20, 14, 0, Math.PI * 2, 0, Math.PI * .7), white); beard.rotation.x = Math.PI; beard.position.set(0, .96, .05); beard.scale.set(1, 1.35, .9); g.add(beard);
    const face = new THREE.Mesh(new THREE.SphereGeometry(.12, 20, 14), skin); face.position.set(0, 1.03, .03); g.add(face);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(.028, 10, 8), std({ color: 0xf0a090, emissive: 0x6a3020, emissiveIntensity: .4 })); nose.position.set(0, 1.03, .15); g.add(nose);
    [-.045, .045].forEach(x => { const e = new THREE.Mesh(new THREE.SphereGeometry(.014, 8, 6), std({ color: 0x3a6ad8 })); e.position.set(x, 1.07, .135); g.add(e); });
    const mus = new THREE.Mesh(new THREE.SphereGeometry(.07, 12, 8), white); mus.scale.set(1.3, .45, .6); mus.position.set(0, .99, .13); g.add(mus);
    const hat = new THREE.Mesh(new THREE.ConeGeometry(.12, .2, 20), red); hat.position.set(0, 1.2, 0); hat.rotation.x = -.25; g.add(hat);
    const brim = new THREE.Mesh(new THREE.TorusGeometry(.12, .03, 8, 24), white); brim.rotation.x = Math.PI / 2 - .2; brim.position.set(0, 1.12, .01); g.add(brim);
    const glow = new THREE.PointLight(0xff8a50, 1.2, 2.2); glow.position.set(0, .7, .45); g.add(glow);

    const candle = new THREE.Group(); candle.position.set(.42, 0, -.12); g.add(candle);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(.06, .075, 1.05, 16), std({ color: 0xc8501c, roughness: .4, emissive: 0x6a2008, emissiveIntensity: .5 })); body.position.y = .52; candle.add(body);
    const drip = new THREE.Mesh(new THREE.TorusGeometry(.062, .015, 6, 16), std({ color: 0xd0602a, emissive: 0x6a2008, emissiveIntensity: .5 })); drip.rotation.x = Math.PI / 2; drip.position.y = 1.04; candle.add(drip);
    const flame = new THREE.Mesh(new THREE.SphereGeometry(.05, 14, 10), new THREE.MeshBasicMaterial({ color: 0xffd23a, toneMapped: false })); flame.scale.set(.8, 1.6, .8); flame.position.y = 1.14; candle.add(flame);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex, color: 0xffb030, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .8 })); halo.scale.setScalar(.45); halo.position.y = 1.15; candle.add(halo);
    const cl = new THREE.PointLight(0xffa040, 1.4, 3); cl.position.y = 1.2; candle.add(cl);
    return { group: g, flame, cl, halo };
  }

  /* ---------------- the bronze lantern snow globe ---------------- */
  function lantern(scale = 1) {
    const g = new THREE.Group();
    const base = new THREE.Mesh(new THREE.LatheGeometry([[.0, 0], [.2, 0], [.21, .03], [.19, .06], [.2, .12], [.17, .16], [.15, .17], [0, .17]].map(([r, h]) => new THREE.Vector2(r, h)), 32), BRONZE);
    g.add(base);
    const R = .19;
    const globe = new THREE.Mesh(new THREE.SphereGeometry(R, 32, 20), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: .16, roughness: .05, metalness: 0, clearcoat: 1, depthWrite: false }));
    globe.position.y = .17 + R * .9; globe.renderOrder = 3; g.add(globe);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(.08, .17, .09, 24), BRONZE); cap.position.y = .17 + R * 1.85; g.add(cap);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(.05, .06, .05, 16), BRONZE_DK); top.position.y = cap.position.y + .07; g.add(top);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(.06, .012, 8, 24), BRONZE_DK); ring.position.y = cap.position.y + .15; g.add(ring);
    /* inside: a little tree and two Santas on snow */
    const inner = new THREE.Group(); inner.position.y = .19; g.add(inner);
    const snowDisc = new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, .02, 24), std({ color: 0xffffff, emissive: 0x605850, emissiveIntensity: .5 })); inner.add(snowDisc);
    const t = new THREE.Mesh(new THREE.ConeGeometry(.05, .18, 10), std({ color: 0x2f7a4a, emissive: 0x103018, emissiveIntensity: .6 })); t.position.y = .1; inner.add(t);
    [-.09, .09].forEach(x => { const s = new THREE.Mesh(new THREE.CapsuleGeometry(.02, .04, 4, 8), std({ color: 0xd8341e, emissive: 0x6a1408, emissiveIntensity: .6 })); s.position.set(x, .05, .04); inner.add(s); });
    const NG = 260, gp = new Float32Array(NG * 3), gv = [];
    for (let i = 0; i < NG; i++) { const v = new THREE.Vector3().randomDirection().multiplyScalar(Math.random() * R * .9); gp.set([v.x, v.y, v.z], i * 3); gv.push(Math.random()); }
    const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.BufferAttribute(gp, 3));
    const glitterPts = glitterCloud(NG, .018, () => new THREE.Vector3().randomDirection().multiplyScalar(Math.random() * R * .88));
    glitterPts.material.map = dotTex;
    glitterPts.position.y = globe.position.y; g.add(glitterPts);
    const lamp = new THREE.PointLight(0xffe0a0, .8, 1.5); lamp.position.y = globe.position.y; g.add(lamp);
    g.scale.setScalar(scale);
    return { group: g, globe, glitter: glitterPts, inner, R: R * scale, center: globe.position.clone().multiplyScalar(scale) };
  }

  /* ---------------- the white ceramic tree ---------------- */
  function ceramicTree() {
    const g = new THREE.Group();
    const cer = std({ color: 0xf2efea, roughness: .25, metalness: 0 });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(.13, .15, .08, 24), cer); base.position.y = .04; g.add(base);
    for (let i = 0; i < 7; i++) {
      const t = i / 7, r = (1 - t) * .17 + .03;
      const geo = new THREE.ConeGeometry(r, .12, 16, 1, true);
      const p = geo.attributes.position; for (let k = 0; k < p.count; k++) if (p.getY(k) < 0) { const a = Math.atan2(p.getZ(k), p.getX(k)); const j = 1 + Math.sin(a * 8) * .08; p.setX(k, p.getX(k) * j); p.setZ(k, p.getZ(k) * j); }
      geo.computeVertexNormals();
      const c = new THREE.Mesh(geo, cer); c.position.y = .14 + t * .36; g.add(c);
    }
    const win = canvas(128, 128, (c, w, h) => { c.fillStyle = '#dfe6ef'; c.fillRect(0, 0, w, h); c.fillStyle = '#2f6a40'; c.beginPath(); c.moveTo(64, 30); c.lineTo(88, 96); c.lineTo(40, 96); c.fill(); c.fillStyle = '#ffe070'; c.beginPath(); c.arc(64, 28, 6, 0, 7); c.fill(); c.fillStyle = '#b8394a'; c.fillRect(14, 82, 20, 18); c.fillRect(94, 84, 18, 16); glitter(c, w, h, ['#ffffff', '#cfe0ff', '#ffe8a0'], 500); });
    const window_ = new THREE.Mesh(new THREE.CircleGeometry(.075, 24), new THREE.MeshBasicMaterial({ map: win, toneMapped: false })); window_.position.set(0, .22, .135); g.add(window_);
    /* the window is a snow globe: glitter swirling behind a bulge of glass */
    const cg = glitterCloud(90, .01, () => new THREE.Vector3((Math.random() - .5) * .13, (Math.random() - .5) * .13, (Math.random() - .5) * .02));
    cg.material.map = dotTex; cg.position.set(0, .22, .15); g.add(cg);
    const bulge = new THREE.Mesh(new THREE.SphereGeometry(.078, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: .15, roughness: .05, clearcoat: 1, depthWrite: false }));
    bulge.rotation.x = Math.PI / 2; bulge.scale.y = .4; bulge.position.set(0, .22, .137); g.add(bulge);
    const sm = new THREE.Mesh(new THREE.OctahedronGeometry(.045, 0), new THREE.MeshBasicMaterial({ color: 0xdfe8ff, toneMapped: false })); sm.position.y = .56; g.add(sm);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex, color: 0xb8c8ff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); halo.scale.setScalar(.25); halo.position.y = .56; g.add(halo);
    return { group: g, star: sm };
  }

  /* ---------------- the bronze snow-globe locomotive ----------------
     Used small on the sideboard, and big as the train in the word games. */
  function locomotive() {
    const g = new THREE.Group();
    const boiler = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, .34, 24), BRONZE); boiler.rotation.z = Math.PI / 2; boiler.position.set(.1, .2, 0); g.add(boiler);
    for (let i = 0; i < 3; i++) { const band = new THREE.Mesh(new THREE.TorusGeometry(.092, .008, 6, 24), BRONZE_DK); band.rotation.y = Math.PI / 2; band.position.set(.0 + i * .1, .2, 0); g.add(band); }
    const front = new THREE.Mesh(new THREE.CylinderGeometry(.095, .095, .03, 24), BRONZE_DK); front.rotation.z = Math.PI / 2; front.position.set(.28, .2, 0); g.add(front);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(.025, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffe9a0, toneMapped: false })); lamp.position.set(.3, .24, 0); g.add(lamp);
    const chimney = new THREE.Mesh(new THREE.CylinderGeometry(.04, .03, .1, 16), BRONZE_DK); chimney.position.set(.2, .32, 0); g.add(chimney);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(.035, 12, 8), BRONZE); dome.position.set(.06, .3, 0); g.add(dome);
    const cab = new THREE.Mesh(block(THREE, .2, .26, .22), BRONZE); cab.position.set(-.15, .25, 0); g.add(cab);
    const roof = new THREE.Mesh(block(THREE, .24, .025, .26), BRONZE_DK); roof.position.set(-.15, .39, 0); g.add(roof);
    const scene = canvas(128, 128, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#fff6d0'); gr.addColorStop(1, '#ffd890'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = '#d23a2a'; c.beginPath(); c.arc(64, 78, 26, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(64, 50, 16, 0, 7); c.fill(); c.fillStyle = '#f4c8a8'; c.beginPath(); c.arc(64, 46, 10, 0, 7); c.fill(); c.fillStyle = '#d23a2a'; c.beginPath(); c.moveTo(52, 40); c.lineTo(64, 18); c.lineTo(76, 40); c.fill(); glitter(c, w, h, ['#ffffff', '#fff2c0'], 400); });
    const winMat = new THREE.MeshBasicMaterial({ map: scene, toneMapped: false });
    /* the cab is a snow globe: glitter swirls round Santa inside */
    const lg = glitterCloud(120, .012, () => new THREE.Vector3((Math.random() - .5) * .16, (Math.random() - .5) * .2, (Math.random() - .5) * .18));
    lg.material.map = dotTex; lg.position.set(-.15, .26, 0); g.add(lg);
    [.111, -.111].forEach(z => { const w = new THREE.Mesh(new THREE.PlaneGeometry(.13, .14), winMat); w.position.set(-.15, .26, z); if (z < 0) w.rotation.y = Math.PI; g.add(w); });
    const wheelMat = BRONZE_DK;
    [[.2, .055], [.06, .07], [-.1, .085], [-.2, .085]].forEach(([x, r]) => [.1, -.1].forEach(z => { const w = new THREE.Mesh(new THREE.CylinderGeometry(r, r, .025, 20), wheelMat); w.rotation.x = Math.PI / 2; w.position.set(x, r, z); g.add(w); }));
    const catcher = new THREE.Mesh(new THREE.ConeGeometry(.08, .08, 4), BRONZE_DK); catcher.rotation.z = -Math.PI / 2; catcher.rotation.x = Math.PI / 4; catcher.position.set(.32, .06, 0); g.add(catcher);
    return { group: g, length: .7 };
  }
  /* a wagon for the train: bronze, open, with a sign on the side facing her */
  function wagon() {
    const g = new THREE.Group();
    const box = new THREE.Mesh(block(THREE, .4, .16, .24), BRONZE); box.position.y = .14; g.add(box);
    const rim = new THREE.Mesh(block(THREE, .42, .02, .26), BRONZE_DK); rim.position.y = .23; g.add(rim);
    [.12, -.12].forEach(x => [.1, -.1].forEach(z => { const w = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .025, 16), BRONZE_DK); w.rotation.x = Math.PI / 2; w.position.set(x, .05, z); g.add(w); }));
    const tex = canvas(256, 160, () => {});
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(.38, .24), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false }));
    sign.position.set(0, .36, .0); g.add(sign);
    return { group: g, sign, tex };
  }

  /* ---------------- presents: the menu ---------------- */
  const PAPERS = [['#e7a8b9', '#fff'], ['#8e2c3d', '#e8cf9c'], ['#f3ece4', '#c9737b'], ['#b98bd9', '#fff'], ['#4fb3a8', '#fff2d0'], ['#d9b99b', '#7d2333']];
  function present(i) {
    const g = new THREE.Group();
    const [bg, fg] = PAPERS[i % PAPERS.length];
    const paper = canvas(256, 256, (c, w, h) => {
      c.fillStyle = bg; c.fillRect(0, 0, w, h);
      c.fillStyle = fg; c.globalAlpha = .55;
      for (let y = 16; y < h; y += 48) for (let x = (y / 48 % 2) * 24 + 12; x < w; x += 48) { c.beginPath(); for (let k = 0; k < 10; k++) { const a = Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 4 : 9; c.lineTo(x + Math.cos(a) * r, y - Math.sin(a) * r); } c.fill(); }
      c.globalAlpha = 1;
      c.fillStyle = '#d9b54a'; c.fillRect(w / 2 - 14, 0, 28, h);
    });
    const mat = std({ map: paper, roughness: .55 });
    const S = .34 + (i % 3) * .03, Hb = .26 + (i % 2) * .06;
    const box = new THREE.Mesh(block(THREE, S, Hb, S), mat); box.position.y = Hb / 2; g.add(box);
    const lid = new THREE.Group(); lid.position.y = Hb; g.add(lid);
    const lidBox = new THREE.Mesh(block(THREE, S + .03, .06, S + .03), mat); lidBox.position.y = .03; lid.add(lidBox);
    const ribbon = std({ color: 0xd9b54a, metalness: .5, roughness: .35 });
    const r1 = new THREE.Mesh(block(THREE, S + .035, .062, .05), ribbon); r1.position.y = .03; lid.add(r1);
    [-1, 1].forEach(s => { const bow = new THREE.Mesh(new THREE.TorusGeometry(.05, .018, 8, 16), ribbon); bow.position.set(s * .045, .09, 0); bow.rotation.set(0, Math.PI / 2, s * .5); lid.add(bow); });
    const tagTex = canvas(320, 220, () => {});
    const tag = new THREE.Mesh(new THREE.PlaneGeometry(.37, .255), new THREE.MeshBasicMaterial({ map: tagTex, transparent: true, toneMapped: false }));
    tag.position.y = Hb + .36; g.add(tag);
    return { group: g, box, lid, lidBox, tag, tagTex, Hb };
  }


  /* ---------------- Pluuume, in 3D ----------------
     After the plush in the app's drawing: a round grey sloth with a pale
     face, the brown masks round big golden eyes, a black button nose, pink
     cheeks, long arms with three claws, and his wand with its gold star. */
  function sloth() {
    const g = new THREE.Group();
    const fur = std({ color: 0xb7b2ad, roughness: .95 });
    const furLt = std({ color: 0xe9e6e1, roughness: .95 });
    const mask = std({ color: 0x5a3a26, roughness: .8 });
    const dark = std({ color: 0x1b1612, roughness: .35 });
    const body = new THREE.Mesh(new THREE.SphereGeometry(.2, 28, 20), fur); body.scale.set(1, 1.15, .9); body.position.y = .2; g.add(body);
    const belly = new THREE.Mesh(new THREE.SphereGeometry(.15, 24, 16), furLt); belly.scale.set(1, 1.2, .55); belly.position.set(0, .19, .11); g.add(belly);
    const headG = new THREE.Group(); headG.position.y = .5; g.add(headG);
    const head = new THREE.Mesh(new THREE.SphereGeometry(.19, 32, 24), fur); head.scale.set(1.1, 1, .95); headG.add(head);
    const face = new THREE.Mesh(new THREE.SphereGeometry(.16, 32, 24), furLt); face.scale.set(1.1, .85, .55); face.position.set(0, -.01, .1); headG.add(face);
    const eyes = [];
    [-1, 1].forEach(sx => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(.07, 20, 14), mask); m.scale.set(1.25, .85, .5); m.position.set(sx * .075, .02, .16); m.rotation.z = sx * -.35; headG.add(m);
      const eye = new THREE.Group(); eye.position.set(sx * .075, .025, .19); headG.add(eye);
      const iris = new THREE.Mesh(new THREE.SphereGeometry(.042, 20, 14), std({ color: 0xf2b81c, roughness: .2, metalness: .2, emissive: 0x5a3a00, emissiveIntensity: .3 })); iris.scale.z = .6; eye.add(iris);
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(.026, 16, 12), dark); pupil.position.z = .018; pupil.scale.z = .5; eye.add(pupil);
      const glint = new THREE.Mesh(new THREE.SphereGeometry(.009, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff })); glint.position.set(-.012, .014, .032); eye.add(glint);
      eyes.push(eye);
      const cheek = new THREE.Mesh(new THREE.CircleGeometry(.025, 16), new THREE.MeshBasicMaterial({ color: 0xf4a6b4, transparent: true, opacity: .8 })); cheek.position.set(sx * .13, -.06, .175); cheek.rotation.y = sx * .5; headG.add(cheek);
    });
    const nose = new THREE.Mesh(new THREE.SphereGeometry(.028, 16, 12), dark); nose.scale.set(1.3, .9, .8); nose.position.set(0, -.04, .2); headG.add(nose);
    const mouth = new THREE.Mesh(new THREE.TorusGeometry(.03, .006, 6, 16, Math.PI), std({ color: 0x6a2a3a })); mouth.rotation.z = Math.PI; mouth.position.set(0, -.085, .185); headG.add(mouth);
    const tongue = new THREE.Mesh(new THREE.SphereGeometry(.015, 10, 8), std({ color: 0xe77a9a })); tongue.scale.set(1.2, .7, .5); tongue.position.set(0, -.1, .18); headG.add(tongue);
    /* arms: shoulder pivots so they can wave */
    const arms = [];
    [-1, 1].forEach(sx => {
      const pivot = new THREE.Group(); pivot.position.set(sx * .17, .3, 0); g.add(pivot);
      const arm = new THREE.Mesh(new THREE.CapsuleGeometry(.045, .2, 6, 12), fur); arm.position.y = -.12; pivot.add(arm);
      for (let k = -1; k <= 1; k++) { const claw = new THREE.Mesh(new THREE.ConeGeometry(.01, .05, 6), std({ color: 0x4a4038 })); claw.position.set(k * .018, -.27, .015); claw.rotation.x = .3; pivot.add(claw); }
      pivot.rotation.z = sx * .35;
      arms.push(pivot);
    });
    /* the wand in his right hand */
    /* held in the paw at the end of the arm, pointing out in front of him,
       not back up the arm into his body */
    const paw = new THREE.Mesh(new THREE.SphereGeometry(.04, 14, 10), fur); paw.position.set(0, -.25, .02); arms[1].add(paw);
    const WT = 1.45;
    const wand = new THREE.Group(); wand.position.set(0, -.26, .05); wand.rotation.x = WT; arms[1].add(wand);
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, .3, 8), std({ color: 0xb48cff, roughness: .3 })); stick.position.y = .13; wand.add(stick);
    const st = new THREE.Shape();
    for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? .022 : .05; i ? st.lineTo(Math.cos(a) * r, Math.sin(a) * r) : st.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
    const star = new THREE.Mesh(new THREE.ExtrudeGeometry(st, { depth: .012, bevelEnabled: false }), new THREE.MeshStandardMaterial({ color: 0xffcf3a, emissive: 0xffb000, emissiveIntensity: .6, metalness: .3, roughness: .3 }));
    star.position.y = .3; star.rotation.x = -WT; wand.add(star);
    /* legs and feet */
    [-1, 1].forEach(sx => { const f = new THREE.Mesh(new THREE.SphereGeometry(.06, 16, 12), furLt); f.scale.set(1, .7, 1.3); f.position.set(sx * .09, .02, .05); g.add(f); });
    const tail = new THREE.Mesh(new THREE.SphereGeometry(.04, 12, 10), fur); tail.position.set(0, .12, -.17); g.add(tail);
    const picks = []; g.traverse(o => { if (o.isMesh) picks.push(o); });
    return { group: g, headG, arms, wand, star, eyes, mouth, picks };
  }

  return { animate, glitterCloud, sloth, room, tree, dodosBox, santa, lantern, ceramicTree, locomotive, wagon, present, canvas, dotTex, rr };
}
