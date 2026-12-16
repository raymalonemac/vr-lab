/* ---------------------------------------------------------------------------
   LA CABINE — the avatar dressing room.

   Opened from the avatar key beside the radio (or the 👤 button on a phone
   or a desk). A round boutique: warm walls, a wooden floor and a round rug,
   a little turning stage in the middle, a tall mirror ahead, clothes racks,
   a hat stand and shelves of folded sweaters around the edge.

   Step 2 builds the room. The mirror (or, on Quest 2, a life-size twin), the
   dressing panel and the options arrive in the next steps.
   --------------------------------------------------------------------------- */

const C = {
  wall: '#f6ead9', wall2: '#efdcc4', trim: '#c9a27a', floor: '#b98a5e', floor2: '#a77950',
  rug: '#e9b7c4', rug2: '#f6d9e0', gold: '#d8b46a', ink: '#5a3b2a', pink: '#e86a92', mint: '#7fcfb4',
};
const FONT = '"Avenir Next", "Nunito", system-ui, -apple-system, sans-serif';

export function mount({ THREE, scene, camera, low = false, click = () => {} }) {
  const group = new THREE.Group();
  group.visible = false;
  scene.add(group);
  const keys = [];

  const tex = (w, h, draw) => {
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    draw(cv.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    return t;
  };
  const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .7, ...o });
  const add = (geo, mat, x = 0, y = 0, z = 0, parent = group) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m; };

  /* ---------------- the room ---------------- */
  const R = 4.2, H = 3.2;
  const wallT = tex(1024, 256, (g, w, h) => {
    g.fillStyle = C.wall; g.fillRect(0, 0, w, h);
    g.fillStyle = C.wall2; for (let x = 0; x < w; x += 64) g.fillRect(x, 0, 26, h * .72);   /* soft stripes above the wainscot */
    g.fillStyle = '#e9d3b8'; g.fillRect(0, h * .72, w, h * .28);
    g.fillStyle = C.trim; g.fillRect(0, h * .71, w, 6); g.fillRect(0, h - 8, w, 8);
    for (let x = 16; x < w; x += 64) { g.strokeStyle = 'rgba(150,110,70,.25)'; g.lineWidth = 3; g.strokeRect(x, h * .76, 40, h * .17); }
  });
  wallT.wrapS = THREE.RepeatWrapping; wallT.repeat.x = 4;
  const walls = add(new THREE.CylinderGeometry(R, R, H, 72, 1, true), new THREE.MeshStandardMaterial({ map: wallT, side: THREE.BackSide, roughness: .9 }), 0, H / 2, 0);
  const floorT = tex(512, 512, (g, w, h) => {
    for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? C.floor : C.floor2; g.fillRect(0, i * 32, w, 32); }
    g.strokeStyle = 'rgba(70,40,20,.35)'; g.lineWidth = 2;
    for (let i = 0; i < 16; i++) { g.beginPath(); g.moveTo(0, i * 32); g.lineTo(w, i * 32); g.stroke(); const x = (i * 173) % w; g.beginPath(); g.moveTo(x, i * 32); g.lineTo(x, i * 32 + 32); g.stroke(); }
  });
  floorT.wrapS = floorT.wrapT = THREE.RepeatWrapping; floorT.repeat.set(3, 3);
  const floor = add(new THREE.CircleGeometry(R, 72), std('#ffffff', { map: floorT, roughness: .55 }));
  floor.rotation.x = -Math.PI / 2;
  const ceil = add(new THREE.CircleGeometry(R, 72), new THREE.MeshBasicMaterial({ color: '#efe2d0' }), 0, H, 0);
  ceil.rotation.x = Math.PI / 2;
  /* a round rug with scalloped rings */
  const rugT = tex(512, 512, (g, w) => {
    const c = w / 2;
    [[250, C.rug], [215, C.rug2], [180, C.rug], [120, C.rug2], [60, C.rug]].forEach(([r, col]) => { g.fillStyle = col; g.beginPath(); g.arc(c, c, r, 0, 7); g.fill(); });
    g.fillStyle = '#fff'; for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; g.beginPath(); g.arc(c + Math.cos(a) * 198, c + Math.sin(a) * 198, 7, 0, 7); g.fill(); }
  });
  const rug = add(new THREE.CircleGeometry(2.1, 64), std('#ffffff', { map: rugT, roughness: 1 }), 0, .004, 0);
  rug.rotation.x = -Math.PI / 2;

  /* the turning stage in the middle */
  const stage = new THREE.Group(); group.add(stage);
  add(new THREE.CylinderGeometry(.62, .66, .08, 48), std('#fff7ee', { roughness: .4 }), 0, .04, 0, stage);
  add(new THREE.TorusGeometry(.64, .012, 8, 64), std(C.gold, { metalness: .6, roughness: .3 }), 0, .08, 0, stage).rotation.x = Math.PI / 2;
  if (!low) add(new THREE.RingGeometry(.66, .72, 64), new THREE.MeshBasicMaterial({ color: '#ffd7e4', transparent: true, opacity: .5, depthWrite: false }), 0, .006, 0, stage).rotation.x = -Math.PI / 2;

  /* light: warm and soft, like a shop */
  group.add(new THREE.HemisphereLight(0xfff6ea, 0x9a7a60, 1.5));
  const sun = new THREE.DirectionalLight(0xffffff, 1.1); sun.position.set(1.2, 3, 1.5); group.add(sun);
  if (!low) {
    const spot = new THREE.PointLight(0xffe2c8, 1.2, 6, 2); spot.position.set(0, 2.6, 0); group.add(spot);
  }
  /* round pendant lamps */
  for (const [x, z] of [[-1.6, -1.2], [1.6, -1.2], [0, 1.8]]) {
    add(new THREE.CylinderGeometry(.004, .004, .7, 6), std('#6b5847'), x, H - .35, z);
    add(new THREE.SphereGeometry(.17, 20, 14), new THREE.MeshStandardMaterial({ color: '#fff3dc', emissive: '#ffe2b0', emissiveIntensity: low ? .4 : .9, roughness: .4 }), x, H - .78, z);
  }

  /* ---------------- the mirror wall (front, -Z) ---------------- */
  const MZ = -R + .25;
  const mirror = new THREE.Group(); mirror.position.set(0, 0, MZ); group.add(mirror);
  const frameM = std(C.gold, { metalness: .55, roughness: .35 });
  add(new THREE.BoxGeometry(1.5, 2.3, .06), std('#8a6a4e'), 0, 1.35, -.03, mirror);
  for (const [x, y, w, h] of [[0, 2.52, 1.56, .08], [0, .18, 1.56, .08], [-.76, 1.35, .08, 2.4], [.76, 1.35, .08, 2.4]])
    add(new THREE.BoxGeometry(w, h, .08), frameM, x, y, .01, mirror);
  /* an oval crest on top */
  const crest = add(new THREE.TorusGeometry(.2, .03, 10, 32), frameM, 0, 2.72, .01, mirror); crest.scale.y = .6;
  /* the glass: a soft sheen until the real mirror arrives */
  const glassT = tex(256, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#dfe9f0'); gr.addColorStop(.5, '#c4d3de'); gr.addColorStop(1, '#e8eff4');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.moveTo(30, 0); g.lineTo(90, 0); g.lineTo(10, 160); g.lineTo(-50, 160); g.fill();
  });
  const glass = add(new THREE.PlaneGeometry(1.42, 2.26), new THREE.MeshStandardMaterial({ map: glassT, roughness: .15, metalness: .3 }), 0, 1.35, .005, mirror);
  glass.name = 'cabine-glass';

  /* the sign over the mirror */
  const signT = tex(1024, 200, (g, w, h) => {
    g.fillStyle = '#fff8ef'; g.beginPath(); g.roundRect(8, 8, w - 16, h - 16, 60); g.fill();
    g.lineWidth = 6; g.strokeStyle = C.gold; g.stroke();
    g.fillStyle = C.ink; g.font = `800 84px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('La cabine d’essayage', w / 2, h / 2 + 4);
  });
  const sign = add(new THREE.PlaneGeometry(2.1, .41), new THREE.MeshBasicMaterial({ map: signT, transparent: true, toneMapped: false }), 0, 2.98, MZ + .02);

  /* ---------------- shop dressing round the edge ---------------- */
  const atWall = (deg, d = .55) => { const a = deg * Math.PI / 180; return { x: Math.sin(a) * (R - d), z: -Math.cos(a) * (R - d), ry: -a }; };
  const place = (o, deg, d) => { const p = atWall(deg, d); o.position.set(p.x, 0, p.z); o.rotation.y = p.ry; group.add(o); return o; };
  const COLS = ['#e0453a', '#f08a24', '#f2c33a', '#7cc35a', '#2fb3c8', '#3a7be0', '#9b5ad6', '#e05a9a', '#f4f1ea', '#33373e'];

  /* two clothes racks with hanging tops */
  const rack = shift => {
    const g = new THREE.Group(), metal = std('#9aa3ad', { metalness: .7, roughness: .3 });
    for (const x of [-.7, .7]) add(new THREE.CylinderGeometry(.015, .015, 1.55, 10), metal, x, .78, 0, g);
    add(new THREE.CylinderGeometry(.013, .013, 1.42, 10), metal, 0, 1.55, 0, g).rotation.z = Math.PI / 2;
    for (const x of [-.7, .7]) add(new THREE.BoxGeometry(.06, .03, .5), metal, x, .015, 0, g);
    for (let i = 0; i < 9; i++) {
      const x = -.58 + i * .145, c = COLS[(i + shift) % COLS.length];
      add(new THREE.TorusGeometry(.03, .004, 6, 12, Math.PI), metal, x, 1.57, 0, g).rotation.y = Math.PI / 2;
      const top = add(new THREE.BoxGeometry(.035, .48, .36), std(c, { roughness: .85 }), x, 1.28, 0, g);
      const sh = add(new THREE.BoxGeometry(.035, .08, .48), std(c, { roughness: .85 }), x, 1.5, 0, g);
    }
    return g;
  };
  place(rack(0), -55);
  place(rack(4), 55);

  /* a hat stand with hats on its arms */
  {
    const g = new THREE.Group(), wood = std('#8a5a3a', { roughness: .6 });
    add(new THREE.CylinderGeometry(.025, .03, 1.75, 10), wood, 0, .88, 0, g);
    add(new THREE.CylinderGeometry(.22, .25, .04, 24), wood, 0, .02, 0, g);
    const hats = [
      () => { const h = new THREE.Group(); add(new THREE.SphereGeometry(.11, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), std('#e0453a', { roughness: .9 }), 0, 0, 0, h); add(new THREE.TorusGeometry(.105, .025, 8, 20), std('#ffffff', { roughness: 1 }), 0, 0, 0, h).rotation.x = Math.PI / 2; add(new THREE.SphereGeometry(.045, 12, 10), std('#ffffff', { roughness: 1 }), 0, .12, 0, h); return h; },
      () => { const h = new THREE.Group(); add(new THREE.CylinderGeometry(.09, .1, .14, 18), std('#33373e'), 0, .07, 0, h); add(new THREE.CylinderGeometry(.17, .17, .01, 24), std('#33373e'), 0, 0, 0, h); return h; },
      () => { const h = new THREE.Group(); add(new THREE.SphereGeometry(.1, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), std('#3a7be0'), 0, 0, 0, h); const b = add(new THREE.BoxGeometry(.12, .01, .1), std('#3a7be0'), 0, 0, .1, h); return h; },
      () => { const h = new THREE.Group(); add(new THREE.ConeGeometry(.1, .3, 18), std('#9b5ad6'), 0, .15, 0, h); add(new THREE.CylinderGeometry(.16, .16, .01, 24), std('#9b5ad6'), 0, 0, 0, h); return h; },
    ];
    hats.forEach((mk, i) => {
      const a = i / hats.length * Math.PI * 2;
      add(new THREE.CylinderGeometry(.01, .01, .18, 6), wood, Math.cos(a) * .08, 1.62, Math.sin(a) * .08, g).rotation.set(Math.sin(a) * .9, 0, -Math.cos(a) * .9);
      const h = mk(); h.position.set(Math.cos(a) * .17, 1.66, Math.sin(a) * .17); h.rotation.set(Math.sin(a) * .4, 0, -Math.cos(a) * .4); g.add(h);
    });
    place(g, -100, .7);
  }

  /* shelves of folded sweaters */
  {
    const g = new THREE.Group(), wood = std('#e8d6bd', { roughness: .7 });
    add(new THREE.BoxGeometry(1.3, 1.6, .05), wood, 0, .8, -.18, g);
    for (let s = 0; s < 4; s++) {
      add(new THREE.BoxGeometry(1.3, .03, .36), wood, 0, .15 + s * .45, 0, g);
      for (let i = 0; i < 4; i++) for (let k = 0; k < 2 + (i + s) % 2; k++)
        add(new THREE.BoxGeometry(.26, .07, .26), std(COLS[(i * 3 + s + k) % COLS.length], { roughness: .9 }), -.46 + i * .31, .2 + s * .45 + k * .075, 0, g);
    }
    for (const x of [-.65, .65]) add(new THREE.BoxGeometry(.04, 1.6, .36), wood, x, .8, 0, g);
    place(g, 100, .45);
  }

  /* a soft bench and a potted plant by the door */
  {
    const g = new THREE.Group();
    const seat = add(new THREE.CapsuleGeometry(.2, .8, 6, 16), std(C.pink, { roughness: .9 }), 0, .4, 0, g); seat.rotation.z = Math.PI / 2; seat.scale.z = .8;
    for (const x of [-.4, .4]) add(new THREE.CylinderGeometry(.02, .02, .22, 8), std(C.gold, { metalness: .6 }), x, .11, 0, g);
    place(g, 155, .6);
    const p = new THREE.Group();
    add(new THREE.CylinderGeometry(.17, .13, .32, 18), std('#f4f1ea'), 0, .16, 0, p);
    for (let i = 0; i < 9; i++) { const l = add(new THREE.SphereGeometry(.12, 10, 8), std(i % 2 ? '#5fae6a' : '#4c9a58', { roughness: .8 }), Math.cos(i * 2.4) * .1, .45 + (i % 3) * .1, Math.sin(i * 2.4) * .1, p); l.scale.set(.7, 1.3, .5); l.rotation.z = Math.cos(i * 2.4) * .5; }
    place(p, -160, .5);
  }

  /* a "soon" card on a little easel by the mirror, until the panel arrives */
  {
    const t = tex(600, 420, (g, w, h) => {
      g.fillStyle = '#fffaf3'; g.beginPath(); g.roundRect(6, 6, w - 12, h - 12, 36); g.fill();
      g.lineWidth = 5; g.strokeStyle = C.pink; g.stroke();
      g.fillStyle = C.ink; g.textAlign = 'center'; g.font = `800 52px ${FONT}`; g.fillText('Bientôt ici :', w / 2, 90);
      g.font = `600 34px ${FONT}`;
      ['ton visage et tes yeux', 'tes cheveux', 'tes chapeaux et lunettes', 'tes vêtements', 'ton code secret'].forEach((s, i) => g.fillText('✦ ' + s, w / 2, 160 + i * 52));
    });
    const card = add(new THREE.PlaneGeometry(.75, .525), new THREE.MeshBasicMaterial({ map: t, toneMapped: false }), 1.35, 1.35, MZ + .35);
    card.rotation.y = -.35;
    const legM = std('#8a5a3a');
    const easel = new THREE.Group(); easel.position.set(1.35, 0, MZ + .35); easel.rotation.y = -.35; group.add(easel);
    for (const s of [-1, 1]) add(new THREE.CylinderGeometry(.014, .014, 1.36, 8), legM, s * .26, .68, -.02, easel);
    add(new THREE.CylinderGeometry(.014, .014, 1.3, 8), legM, 0, .62, -.2, easel).rotation.x = -.3;
    add(new THREE.BoxGeometry(.62, .03, .06), legM, 0, 1.07, .01, easel);
  }

  /* ---------------- each frame ---------------- */
  let t0 = 0;
  function update(t, dt) {
    stage.rotation.y += dt * .25;     /* the stage turns slowly, like a shop display */
    t0 = t;
  }

  return {
    group,
    console: keys,
    update,
    arm: async () => {},
    hud: 'Glisse pour regarder \u00b7 la perle rouge pour sortir',
    allOff: () => {},
    /* you stand on the stage, facing the mirror */
    start: { x: 0, z: .1, yaw: 0 },
    floor: { w: R * 1.5, d: R * 1.5, margin: .4 },
    /* for a test */
    _mirror: mirror, _stage: stage,
  };
}
