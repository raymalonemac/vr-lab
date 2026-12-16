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

import { buildFigure, normalizeLook, defaultLook, SKINS, FANTASY_SKINS, EYE_COLOURS, HAIR_COLOURS, LIPS, CLOTH_COLOURS, TOPS, PATTERNS,
  HATS, PHONES, EARS, BANDS, GLASSES, TINTS, EYEWEAR, NECKS, BACKS, BUDDIES, HANDS, PLATES, EMOJIS, AURAS,
  FACES, EYES, BROWS, NOSES, MOUTHS, EXPRESSIONS, HAIRS, BEARDS, PAINTS, BUILDS, SHOULDERS, TORSOS, EYE_SIZES } from './avatar-look.js';

const SELF = 5;     /* the layer your own figure lives on: the mirror sees it, your eyes do not */
const LOOK_KEY = 'vrlab.look';
export const loadLook = () => {
  try { const j = localStorage.getItem(LOOK_KEY); if (j) return normalizeLook(JSON.parse(j)); } catch (_) {}
  let seed = 0; try { seed = +localStorage.getItem('vrlab.lookSeed') || 0; if (!seed) { seed = 1 + Math.floor(Math.random() * 1e9); localStorage.setItem('vrlab.lookSeed', String(seed)); } } catch (_) { seed = 7; }
  return normalizeLook(defaultLook(200, seed));
};
export const saveLook = L => { try { localStorage.setItem(LOOK_KEY, JSON.stringify(L)); } catch (_) {} };

/* the words a secret code is made of: the same list as the relay's */
export const CODE_WORDS = ['SAPIN', 'LUNE', 'ETOILE', 'NEIGE', 'SOLEIL', 'NUAGE', 'POMME', 'CERISE', 'BIJOU', 'FUSEE', 'PLUME', 'TIGRE',
  'LAPIN', 'RENARD', 'HIBOU', 'CASTOR', 'ORANGE', 'CITRON', 'GATEAU', 'BONBON', 'PIRATE', 'DRAGON', 'FLEUR', 'OCEAN',
  'VOLCAN', 'COMETE', 'GUITARE', 'TAMBOUR', 'PINGOUIN', 'BALEINE', 'MOUFLE', 'TUQUE', 'CHOCOLAT', 'BISCUIT', 'CRAYON', 'ROBOT',
  'LICORNE', 'CASTEL', 'ARBRE', 'RIVIERE', 'MONTAGNE', 'PAPILLON', 'COCCINELLE', 'TORTUE', 'PANDA', 'KOALA', 'ZEBRE', 'GIRAFE'];
const CODE_KEY = 'vrlab.lookCode';
export const myLookCode = () => { try { return localStorage.getItem(CODE_KEY) || ''; } catch (_) { return ''; } };
export const setLookCode = c => { try { localStorage.setItem(CODE_KEY, c); } catch (_) {} };

/* ready-made looks: they change the clothes and the fun, never your face */
const PRESETS = [
  ['Lutin', { hat: { s: 1, c: '#2e9e6a' }, ears: 2, top: { s: 2, c: '#2e9e6a', c2: '#e0453a', p: 0 }, neck: { s: 1, c: '#e0453a' }, buddy: 2, aura: 1 }],
  ['Astronaute', { hat: { s: 18 }, top: { s: 4, c: '#f4f1ea', c2: '#3a7be0', p: 0 }, back: { s: 1, c: '#c9c4ba' }, buddy: 4 }],
  ['Rock star', { hair: { s: 13 }, glasses: { s: 12, c: '#16181c', tint: 1 }, top: { s: 4, c: '#16181c', c2: '#e0453a', p: 0 }, back: { s: 5, c: '#e0453a' }, aura: 4 }],
  ['Ski', { hat: { s: 1, c: '#3a7be0' }, eyewear: 4, glasses: { s: 0, c: '#f08a24' }, top: { s: 12, c: '#e0453a', c2: '#f4f1ea', p: 0 }, neck: { s: 6, c: '#16181c' } }],
  ['Hockey', { hat: { s: 11, c: '#1f3a68' }, top: { s: 5, c: '#e0453a', c2: '#f4f1ea', p: 0, num: 9 }, hands: { s: 1, c: '#16181c' } }],
  ['Pirate', { hat: { s: 12 }, eyewear: 3, top: { s: 7, c: '#f4f1ea', c2: '#8a5a3a', p: 1 }, neck: { s: 1, c: '#e0453a' }, buddy: 0 }],
  ['Magie', { hat: { s: 9, c: '#5a4fd8' }, back: { s: 2, c: '#5a4fd8' }, top: { s: 13, c: '#9b5ad6', c2: '#f2c33a', p: 5 }, aura: 1, buddy: 2 }],
  ['Royauté', { hat: { s: 8 }, back: { s: 2, c: '#b0204a' }, top: { s: 7, c: '#f4f1ea', c2: '#f2c33a', p: 0 }, neck: { s: 5, c: '#b0204a' } }],
  ['Labo', { top: { s: 8, c: '#7a7f88', c2: '#f4f1ea', p: 0 }, glasses: { s: 1, c: '#33373e', tint: 0 }, hands: { s: 1, c: '#7cc35a' } }],
  ['Fée', { band: { s: 3, c: '#e05a9a' }, back: { s: 4, c: '#bfe8ff' }, top: { s: 11, c: '#e05a9a', c2: '#f4f1ea', p: 3 }, aura: 1, buddy: 5 }],
  ['Père Noël', { hat: { s: 3 }, beard: { s: 9, c: null }, glasses: { s: 9, c: '#c9a227', tint: 0 }, top: { s: 12, c: '#d42a2a', c2: '#f4f1ea', p: 0 }, hands: { s: 2, c: '#16181c' } }],
  ['DJ', { phones: { s: 3, c: '#16181c' }, glasses: { s: 11, c: '#2fb3c8', tint: 3 }, top: { s: 1, c: '#5a4fd8', c2: '#2fb3c8', p: 0 }, aura: 5, plate: { s: 2, c: '#2fb3c8', emoji: 6 } }],
];

export function mount({ THREE, scene, camera, renderer, low = false, click = () => {}, onLook = () => {}, saveRemote = null, loadRemote = null, ownHands = () => [null, null], leave = () => {} }) {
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
  /* the glass: a real mirror, on every headset (a lighter one on Quest 2) */
  const glass = makeMirror(THREE, renderer, 1.42, 2.26, low ? .45 : .75);
  glass.position.set(0, 1.35, .006); mirror.add(glass);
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
  place(rack(0), -68);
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

  /* ---------------- you, as the mirror sees you ---------------- */
  let look = loadLook(), fig = null;
  const selfG = new THREE.Group(); group.add(selfG);
  function dress(L) {
    if (fig) { selfG.remove(fig.head, fig.body); fig.dispose(); }
    fig = buildFigure(THREE, L, { low });
    selfG.add(fig.head, fig.body);
    selfG.traverse(o => o.layers.set(SELF));
  }
  dress(look);
  const _hp = new THREE.Vector3(), _hq = new THREE.Quaternion(), _fw = new THREE.Vector3(), _gi = new THREE.Matrix4();
  function followHead() {
    camera.updateMatrixWorld();
    camera.getWorldPosition(_hp); camera.getWorldQuaternion(_hq);
    group.updateMatrixWorld();
    _gi.copy(group.matrixWorld).invert();
    _hp.applyMatrix4(_gi);
    fig.head.position.copy(_hp); fig.head.quaternion.copy(_hq);
    _fw.set(0, 0, -1).applyQuaternion(_hq); _fw.y = 0;
    if (_fw.lengthSq() > 1e-4) { _fw.normalize(); fig.body.rotation.y = Math.atan2(-_fw.x, -_fw.z); }
    fig.body.position.set(_hp.x - _fw.x * .04, Math.max(.6, _hp.y - .14), _hp.z - _fw.z * .04);
  }

  /* ---------------- the dressing panel ---------------- */
  /* a few colours the lips, brows and streaks can take */
  const SKIN_ALL = [...SKINS, ...FANTASY_SKINS];
  const opt = (label, items, get, set) => ({ kind: 'opt', label, items, get, set });
  const sw = (label, cols, get, set, first) => ({ kind: 'sw', label, cols, get, set, first });
  const yesno = (label, get, set) => opt(label, ['Non', 'Oui'], get, set);
  const CATS = [
    ['Corps', [
      sw('Peau', SKIN_ALL, L => L.skin, (L, v) => { L.skin = v; }),
      opt('Carrure', BUILDS, L => L.build, (L, v) => { L.build = v; }),
      opt('Épaules', SHOULDERS, L => L.shoulders, (L, v) => { L.shoulders = v; }),
      opt('Buste', TORSOS, L => L.height, (L, v) => { L.height = v; }),
    ]],
    ['Visage', [
      opt('Forme du visage', FACES.map(f => f[1]), L => L.face, (L, v) => { L.face = v; }),
      opt('Nez', NOSES.map(f => f[1]), L => L.nose, (L, v) => { L.nose = v; }),
    ]],
    ['Yeux', [
      opt('Forme', EYES.map(f => f[1]), L => L.eyes.s, (L, v) => { L.eyes.s = v; }),
      sw('Couleur', EYE_COLOURS, L => L.eyes.c, (L, v) => { L.eyes.c = v; }),
      opt('Taille', EYE_SIZES, L => L.eyes.size, (L, v) => { L.eyes.size = v; }),
      opt('Cils', ['Sans', 'Avec'], L => L.eyes.lash, (L, v) => { L.eyes.lash = v; }),
    ]],
    ['Sourcils', [
      opt('Forme', BROWS.map(f => f[1]), L => L.brow.s, (L, v) => { L.brow.s = v; }),
      sw('Couleur', HAIR_COLOURS, L => L.brow.c, (L, v) => { L.brow.c = v; }, 'Comme les cheveux'),
    ]],
    ['Bouche', [
      opt('Forme', MOUTHS.map(f => f[1]), L => L.mouth.s, (L, v) => { L.mouth.s = v; }),
      opt('Expression', EXPRESSIONS.map(f => f[1]), L => L.mouth.e, (L, v) => { L.mouth.e = v; }),
      sw('Lèvres', LIPS, L => L.mouth.c, (L, v) => { L.mouth.c = v; }, 'Naturelles'),
    ]],
    ['Joues', [
      yesno('Taches de rousseur', L => L.extra.freckles, (L, v) => { L.extra.freckles = v; }),
      yesno('Joues roses', L => L.extra.blush, (L, v) => { L.extra.blush = v; }),
      yesno('Fossettes', L => L.extra.dimples, (L, v) => { L.extra.dimples = v; }),
      yesno('Grain de beauté', L => L.extra.mark, (L, v) => { L.extra.mark = v; }),
      opt('Maquillage', PAINTS.map(f => f[1]), L => L.extra.paint, (L, v) => { L.extra.paint = v; }),
    ]],
    ['Cheveux', [
      opt('Coiffure', HAIRS.map(f => f[1]), L => L.hair.s, (L, v) => { L.hair.s = v; }),
      sw('Couleur', HAIR_COLOURS, L => L.hair.c, (L, v) => { L.hair.c = v; }),
      sw('Mèches', HAIR_COLOURS, L => L.hair.c2, (L, v) => { L.hair.c2 = v; }, 'Aucune'),
    ]],
    ['Barbe', [
      opt('Style', BEARDS.map(f => f[1]), L => L.beard.s, (L, v) => { L.beard.s = v; }),
      sw('Couleur', HAIR_COLOURS, L => L.beard.c, (L, v) => { L.beard.c = v; }, 'Comme les cheveux'),
    ]],
    ['Chapeaux', [
      opt('Chapeau', HATS.map(f => f[1]), L => L.hat.s, (L, v) => { L.hat.s = v; }),
      sw('Couleur du chapeau', CLOTH_COLOURS, L => L.hat.c, (L, v) => { L.hat.c = v; }),
      opt('Oreilles', EARS.map(f => f[1]), L => L.ears, (L, v) => { L.ears = v; }),
    ]],
    ['Tête', [
      opt('Casque d’écoute', PHONES.map(f => f[1]), L => L.phones.s, (L, v) => { L.phones.s = v; }),
      sw('Couleur du casque', CLOTH_COLOURS, L => L.phones.c, (L, v) => { L.phones.c = v; }),
      opt('Bandeau', BANDS.map(f => f[1]), L => L.band.s, (L, v) => { L.band.s = v; }),
      sw('Couleur du bandeau', CLOTH_COLOURS, L => L.band.c, (L, v) => { L.band.c = v; }),
    ]],
    ['Lunettes', [
      opt('Lunettes', GLASSES.map(f => f[1]), L => L.glasses.s, (L, v) => { L.glasses.s = v; }),
      sw('Monture', CLOTH_COLOURS, L => L.glasses.c, (L, v) => { L.glasses.c = v; }),
      opt('Verres', TINTS.map(f => f[1]), L => L.glasses.tint, (L, v) => { L.glasses.tint = v; }),
      opt('Autres', EYEWEAR.map(f => f[1]), L => L.eyewear, (L, v) => { L.eyewear = v; }),
    ]],
    ['Haut', [
      opt('Vêtement', TOPS.map(f => f[1]), L => L.top.s, (L, v) => { L.top.s = v; }),
      sw('Couleur', CLOTH_COLOURS, L => L.top.c, (L, v) => { L.top.c = v; }),
      sw('2e couleur', CLOTH_COLOURS, L => L.top.c2, (L, v) => { L.top.c2 = v; }),
    ]],
    ['Motif', [
      opt('Motif', PATTERNS.map(f => f[1]), L => L.top.p, (L, v) => { L.top.p = v; }),
      opt('Numéro (hockey)', ['1', '4', '7', '8', '9', '10', '11', '13', '19', '23', '29', '44', '66', '87', '91', '99'], L => ['1', '4', '7', '8', '9', '10', '11', '13', '19', '23', '29', '44', '66', '87', '91', '99'].indexOf(String(L.top.num)), (L, v) => { L.top.num = +['1', '4', '7', '8', '9', '10', '11', '13', '19', '23', '29', '44', '66', '87', '91', '99'][v]; }),
    ]],
    ['Accessoires', [
      opt('Au cou', NECKS.map(f => f[1]), L => L.neck.s, (L, v) => { L.neck.s = v; }),
      sw('Couleur', CLOTH_COLOURS, L => L.neck.c, (L, v) => { L.neck.c = v; }),
      opt('Sur le dos', BACKS.map(f => f[1]), L => L.back.s, (L, v) => { L.back.s = v; }),
      sw('Couleur', CLOTH_COLOURS, L => L.back.c, (L, v) => { L.back.c = v; }),
    ]],
    ['Compagnon', [
      opt('Ton petit compagnon', BUDDIES.map(f => f[1]), L => L.buddy, (L, v) => { L.buddy = v; }),
      opt('Aura', AURAS.map(f => f[1]), L => L.aura, (L, v) => { L.aura = v; }),
    ]],
    ['Mains & nom', [
      opt('Mains', HANDS.map(f => f[1]), L => L.hands.s, (L, v) => { L.hands.s = v; }),
      sw('Couleur des gants', CLOTH_COLOURS, L => L.hands.c, (L, v) => { L.hands.c = v; }),
      opt('Étiquette du nom', PLATES.map(f => f[1]), L => L.plate.s, (L, v) => { L.plate.s = v; }),
      opt('Émoji', EMOJIS.map(e => e || 'Aucun'), L => L.plate.emoji, (L, v) => { L.plate.emoji = v; }),
    ]],
    ['Modèles', [
      { kind: 'btns', label: 'Essaie un modèle (ton visage reste le tien)', get: () => null,
        items: () => PRESETS.map(([name, P]) => ({ label: name, press: () => change(L => { for (const k in P) L[k] = typeof P[k] === 'object' && P[k] && !Array.isArray(P[k]) ? { ...(L[k] || {}), ...P[k] } : P[k]; }) })) },
    ]],
    ['Mon code', [
      { kind: 'code', label: '' },
    ]],
  ];
  let cat = 0;

  const PW = 1.5, PH = 1.46;
  const panelG = new THREE.Group();
  /* to the right of the mirror, turned toward where you stand */
  panelG.position.set(.98, 1.3, -3.2); panelG.rotation.y = -1.0;
  group.add(panelG);
  const bgCv = document.createElement('canvas'); bgCv.width = 1500; bgCv.height = 1460;
  const bgT = new THREE.CanvasTexture(bgCv); bgT.colorSpace = THREE.SRGBColorSpace; bgT.anisotropy = 4;
  const board = add(new THREE.PlaneGeometry(PW, PH), new THREE.MeshBasicMaterial({ map: bgT, toneMapped: false }), 0, 0, 0, panelG);
  board.renderOrder = 1;
  add(new THREE.BoxGeometry(PW + .06, PH + .06, .04), std(C.gold, { metalness: .5, roughness: .35 }), 0, 0, -.025, panelG);
  /* legs to the floor */
  for (const x of [-.6, .6]) add(new THREE.CylinderGeometry(.018, .018, 1.3 - PH / 2, 8), std('#8a6a4e'), x, -PH / 2 - (1.3 - PH / 2) / 2, -.04, panelG);

  /* keys: slabs standing proud of the panel, drawn after it; a pool that
     each tab dresses as it needs */
  const KZ = .016;
  function makeKey() {
    const cv = document.createElement('canvas'); cv.width = 320; cv.height = 128;
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    const face = new THREE.MeshBasicMaterial({ map: t, toneMapped: false });
    const side = new THREE.MeshStandardMaterial({ color: 0xd9c2a3, roughness: .6 });
    const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, .022), [side, side, side, side, face, side]);
    m.renderOrder = 2; m.visible = false;
    m.userData = { hover: 0, down: 0, cv, t, side, onSelect: () => { if (!m.visible || !m.userData.press) return; m.userData.down = 1; click(); m.userData.press(); } };
    panelG.add(m); keys.push(m);
    return m;
  }
  const pool = Array.from({ length: 96 }, makeKey);
  let used = 0;
  function key(x, y, w, h, { label = '', col = null, on = false, tab = false, accent = false, fs = 44 } = {}, press) {
    const m = pool[used++]; if (!m) return null;
    const u = m.userData, cv = u.cv;
    const W = Math.round(128 * w / h); if (cv.width !== W) { cv.width = W; u.t.dispose(); u.t = new THREE.CanvasTexture(cv); u.t.colorSpace = THREE.SRGBColorSpace; m.material[4].map = u.t; m.material[4].needsUpdate = true; }
    const g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, 128);
    if (col) {
      g.fillStyle = col; g.fillRect(0, 0, cv.width, 128);
      g.lineWidth = on ? 16 : 5; g.strokeStyle = on ? '#ffffff' : 'rgba(0,0,0,.25)'; g.strokeRect(on ? 8 : 3, on ? 8 : 3, cv.width - (on ? 16 : 6), 128 - (on ? 16 : 6));
      if (on) { g.lineWidth = 5; g.strokeStyle = C.ink; g.strokeRect(17, 17, cv.width - 34, 94); }
    } else {
      g.fillStyle = on ? C.pink : tab ? '#fff3e4' : accent ? C.mint : '#fffaf3'; g.fillRect(0, 0, cv.width, 128);
      g.lineWidth = 6; g.strokeStyle = on ? '#b8406a' : 'rgba(150,110,70,.45)'; g.strokeRect(3, 3, cv.width - 6, 122);
      g.fillStyle = on ? '#ffffff' : C.ink; g.textAlign = 'center'; g.textBaseline = 'middle';
      let f = fs; g.font = `700 ${f}px ${FONT}`;
      while (g.measureText(label).width > cv.width - 20 && f > 18) { f -= 2; g.font = `700 ${f}px ${FONT}`; }
      g.fillText(label, cv.width / 2, 68);
    }
    u.t.needsUpdate = true;
    u.side.color.set(on ? 0xb8406a : 0xd9c2a3);
    m.scale.set(w, h, 1); m.position.set(x, y, KZ); u.base = KZ;
    u.press = press; m.visible = true;
    return m;
  }

  /* history, for Annuler / Refaire */
  const past = [], future = [];
  const snap = () => JSON.stringify(look);
  function change(fn) {
    past.push(snap()); if (past.length > 60) past.shift(); future.length = 0;
    const L = JSON.parse(snap()); fn(L); setLook(L);
  }
  function setLook(L, keep = true) {
    look = normalizeLook(L, look);
    dress(look);
    if (keep) { saveLook(look); onLook(look); }
    drawPanel();
  }
  function randomLook() {
    const r = n => Math.floor(Math.random() * n), pick = a => a[r(a.length)];
    change(L => {
      L.skin = pick(SKINS); L.face = r(FACES.length); L.build = r(4); L.shoulders = r(3); L.height = r(5);
      L.eyes = { s: r(EYES.length), c: pick(EYE_COLOURS), lash: r(2), size: r(4) };
      L.brow = { s: r(BROWS.length - 1), c: null }; L.nose = r(NOSES.length);
      L.mouth = { s: r(MOUTHS.length), e: r(EXPRESSIONS.length), c: Math.random() < .3 ? pick(LIPS) : null };
      L.extra = { freckles: +(Math.random() < .3), blush: +(Math.random() < .4), dimples: +(Math.random() < .3), paint: Math.random() < .2 ? 1 + r(PAINTS.length - 1) : 0, mark: +(Math.random() < .15) };
      L.hair = { s: r(HAIRS.length), c: pick(HAIR_COLOURS), c2: Math.random() < .2 ? pick(HAIR_COLOURS) : null };
      L.beard = { s: Math.random() < .2 ? 1 + r(BEARDS.length - 1) : 0, c: null };
      L.top = { ...L.top, s: r(8), c: pick(['#e0453a', '#f08a24', '#f2c33a', '#7cc35a', '#2fb3c8', '#3a7be0', '#9b5ad6', '#e05a9a', '#33373e']), p: Math.random() < .4 ? r(12) : 0 };
    });
  }

  /* ---------- Mon code: save on the Mac mini, or bring a look back ----------
     Saving gives a code made of two words and a number. Bringing one back is
     done with keys: the first word, the second, then the number. */
  let codeMsg = '', entry = null;     /* entry: { w1, w2, n } while typing a code */
  const busy = { on: false };
  async function saveCode() {
    if (busy.on || !saveRemote) return;
    busy.on = true; codeMsg = 'J’envoie ton avatar au Mac mini…'; drawPanel();
    const r = await saveRemote(look, myLookCode() || undefined);
    busy.on = false;
    if (r && r.ok) { setLookCode(r.code); codeMsg = 'Sauvegardé ! Garde bien ton code.'; }
    else codeMsg = (r && r.why) || 'Ça n’a pas marché.';
    drawPanel();
  }
  async function loadCode(code) {
    if (busy.on || !loadRemote) return;
    busy.on = true; codeMsg = 'Je cherche ce code…'; drawPanel();
    const r = await loadRemote(code);
    busy.on = false;
    if (r && r.ok) { setLookCode(r.code); entry = null; codeMsg = 'Te revoilà !'; change(L => Object.assign(L, normalizeLook(r.look))); return; }
    codeMsg = (r && r.why) || 'Ça n’a pas marché.';
    drawPanel();
  }
  function codeRows(g, toPx, y) {
    const txt = (t, size, col, yy) => { g.fillStyle = col; g.font = `700 ${size}px ${FONT}`; g.fillText(t, toPx(X0, 0)[0], toPx(0, yy)[1]); };
    const mine = myLookCode();
    if (!entry) {
      txt('Ton code secret', 36, '#8a6a4e', y); y -= .07;
      txt(mine ? mine.replace(/-/g, ' · ') : '(pas encore de code)', mine ? 64 : 40, mine ? C.pink : '#a08a70', y); y -= .09;
      txt('Avec ce code, tu retrouves ton avatar sur n’importe quel appareil.', 30, C.ink, y); y -= .08;
      const w = (X1 - X0 - .02) / 2, h = .1;
      key(X0 + w / 2, y - h / 2, w, h, { label: mine ? '💾 Mettre à jour' : '💾 Sauvegarder', accent: true, fs: 52 }, saveCode);
      key(X0 + w * 1.5 + .02, y - h / 2, w, h, { label: '🔑 J’ai déjà un code', fs: 52 }, () => { entry = { w1: null, w2: null, n: '' }; codeMsg = ''; drawPanel(); });
      y -= h + .06;
    } else {
      const shown = [entry.w1 || '…', entry.w2 || (entry.w1 ? '…' : ''), entry.w2 ? (entry.n || '…') : ''].filter(Boolean).join(' · ');
      txt(!entry.w1 ? 'Choisis le 1er mot' : !entry.w2 ? 'Choisis le 2e mot' : 'Tape le nombre', 36, '#8a6a4e', y); y -= .07;
      txt(shown, 56, C.pink, y); y -= .07;
      if (!entry.w2) {
        const per = 6, gap = .01, w = (X1 - X0 - gap * (per - 1)) / per, h = .066;
        CODE_WORDS.forEach((wd, i) => key(X0 + w / 2 + (i % per) * (w + gap), y - h / 2 - Math.floor(i / per) * (h + gap), w, h, { label: wd, fs: 46 },
          () => { if (!entry.w1) entry.w1 = wd; else entry.w2 = wd; drawPanel(); }));
        y -= Math.ceil(CODE_WORDS.length / per) * (h + gap) + .02;
      } else {
        const per = 6, gap = .012, w = .12, h = .09;
        [...'1234567890'].forEach((d, i) => key(X0 + w / 2 + (i % per) * (w + gap), y - h / 2 - Math.floor(i / per) * (h + gap), w, h, { label: d, fs: 64 },
          () => { if (entry.n.length < 2) entry.n += d; drawPanel(); }));
        key(X0 + w * 4.5 + gap * 4 + w / 2 + .03, y - h * 1.5 - gap, w * 2 + gap, h, { label: '⌫', fs: 60 }, () => { entry.n = entry.n.slice(0, -1); drawPanel(); });
        y -= 2 * (h + gap) + .03;
        if (entry.n.length === 2) { key(X0 + .2, y - .05, .4, .1, { label: '✔ Retrouver', accent: true, fs: 56 }, () => loadCode(`${entry.w1}-${entry.w2}-${entry.n}`)); y -= .13; }
      }
      key(X1 - .1, y - .04, .2, .08, { label: '✕ Annuler', fs: 48 }, () => { entry = null; codeMsg = ''; drawPanel(); });
      y -= .1;
    }
    if (codeMsg) txt(codeMsg, 34, C.ink, y);
    return y - .06;
  }

  /* the panel's face: title, the tab column, the row labels */
  const X0 = -PW / 2 + .34, X1 = PW / 2 - .05;      /* the options area */
  function drawPanel() {
    used = 0;
    const g = bgCv.getContext('2d'), s = bgCv.width / PW;
    const toPx = (x, y) => [(x + PW / 2) * s, (PH / 2 - y) * s];
    g.clearRect(0, 0, bgCv.width, bgCv.height);
    g.fillStyle = '#fffaf3'; g.beginPath(); g.roundRect(0, 0, bgCv.width, bgCv.height, 40); g.fill();
    g.fillStyle = '#f4e4cf'; g.beginPath(); g.roundRect(14, 14, (X0 - .04 + PW / 2) * s - 14, bgCv.height - 28, 30); g.fill();
    g.fillStyle = C.ink; g.font = `800 56px ${FONT}`; g.textBaseline = 'middle';
    g.fillText(CATS[cat][0], toPx(X0, 0)[0], 64);
    /* tabs down the left */
    CATS.forEach(([name], i) => key(-PW / 2 + .17, PH / 2 - .065 - i * .0745, .27, .062, { label: name, on: i === cat, tab: true, fs: 50 }, () => { cat = i; drawPanel(); }));
    /* the rows */
    let y = PH / 2 - .2;
    for (const row of CATS[cat][1]) {
      g.fillStyle = '#8a6a4e'; g.font = `600 34px ${FONT}`; g.fillText(row.label, toPx(X0, 0)[0], toPx(0, y)[1]);
      y -= row.label ? .055 : 0;
      const cur = row.get ? row.get(look) : null;
      if (row.kind === 'btns') {
        const items = row.items(), per = 4, gap = .012, w = (X1 - X0 - gap * (per - 1)) / per, h = .085;
        items.forEach((it, i) => key(X0 + w / 2 + (i % per) * (w + gap), y - h / 2 - Math.floor(i / per) * (h + gap), w, h, { label: it.label, on: !!it.on, accent: !!it.accent, fs: 50 }, it.press));
        y -= Math.ceil(items.length / per) * (h + gap) + .03;
      } else if (row.kind === 'code') {
        y = codeRows(g, toPx, y);
      } else if (row.kind === 'opt') {
        const n = row.items.length, per = n > 12 ? 5 : n > 6 ? 4 : Math.max(2, n), gap = .012;
        const w = Math.min(.26, (X1 - X0 - gap * (per - 1)) / per), h = .072;
        row.items.forEach((label, i) => {
          const cx = X0 + w / 2 + (i % per) * (w + gap), cy = y - h / 2 - Math.floor(i / per) * (h + gap);
          key(cx, cy, w, h, { label, on: cur === i, fs: 56 }, () => change(L => row.set(L, i)));
        });
        y -= Math.ceil(n / per) * (h + gap) + .03;
      } else {
        const list = [...(row.first ? [null] : []), ...row.cols], per = 12, gap = .01;
        const w = (X1 - X0 - gap * (per - 1)) / per, h = .07;
        let i = 0;
        for (const c of list) {
          if (c === null) {
            /* the "none" or "same as" choice takes the room of three swatches */
            const ww = w * 3 + gap * 2;
            key(X0 + ww / 2, y - h / 2, ww, h, { label: row.first, on: cur == null, fs: 34 }, () => change(L => row.set(L, null)));
            i += 3; continue;
          }
          const cx = X0 + w / 2 + (i % per) * (w + gap), cy = y - h / 2 - Math.floor(i / per) * (h + gap);
          key(cx, cy, w, h, { col: c, on: cur && cur.toLowerCase() === c.toLowerCase() }, () => change(L => row.set(L, c)));
          i++;
        }
        y -= Math.ceil(i / per) * (h + gap) + .03;
      }
    }
    /* the bottom row: dice, undo, redo, reset */
    const by = -PH / 2 + .07, bw = .25;
    key(X0 + bw / 2, by, bw, .085, { label: '🎲 Au hasard', accent: true, fs: 40 }, randomLook);
    key(X0 + bw * 1.5 + .015, by, bw, .085, { label: '↶ Annuler', fs: 40 }, () => { if (!past.length) return; future.push(snap()); setLook(JSON.parse(past.pop())); });
    key(X0 + bw * 2.5 + .03, by, bw, .085, { label: '↷ Refaire', fs: 40 }, () => { if (!future.length) return; past.push(snap()); setLook(JSON.parse(future.pop())); });
    key(X0 + bw * 3.5 + .045, by, bw, .085, { label: '⟲ Recommencer', fs: 40 }, () => change(L => Object.assign(L, normalizeLook(defaultLook(200, 1 + Math.floor(Math.random() * 1e9))))));
    for (let i = used; i < pool.length; i++) { pool[i].visible = false; pool[i].userData.press = null; }
    bgT.needsUpdate = true;
  }
  drawPanel();
  /* ---------------- the way out: a real door, with a green sign ----------- */
  {
    const door = new THREE.Group();
    const wood = std('#9a6a42', { roughness: .55 }), frame = std('#e9d3b8', { roughness: .6 });
    for (const [x, y, w, h] of [[-.58, 1.12, .1, 2.3], [.58, 1.12, .1, 2.3], [0, 2.3, 1.26, .12]]) add(new THREE.BoxGeometry(w, h, .1), frame, x, y, 0, door);
    const leaf = add(new THREE.BoxGeometry(1.06, 2.18, .05), wood, 0, 1.09, -.01, door);
    for (const [y, h] of [[1.6, .7], [.6, .8]]) add(new THREE.BoxGeometry(.8, h, .012), std('#8a5a36', { roughness: .5 }), 0, y, .02, door);
    add(new THREE.SphereGeometry(.04, 14, 10), std(C.gold, { metalness: .7, roughness: .25 }), .4, 1.05, .05, door);
    /* the lit sign over it */
    const signT = tex(512, 160, (g, w, h) => {
      g.fillStyle = '#17a35a'; g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, 26); g.fill();
      g.fillStyle = '#fff'; g.font = `800 92px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText('SORTIE  →', w / 2, h / 2 + 4);
    });
    add(new THREE.PlaneGeometry(.75, .235), new THREE.MeshBasicMaterial({ map: signT, toneMapped: false }), 0, 2.56, .06, door);
    /* the whole door is the button: point at it and press */
    const hit = add(new THREE.BoxGeometry(1.2, 2.3, .12), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }), 0, 1.12, .05, door);
    hit.name = 'cabine-door';
    hit.userData = { hover: 0, down: 0, base: .05, onSelect: () => { click(); leave(); } };
    keys.push(hit);
    door.userData.leaf = leaf;
    place(door, -38, .08);
    /* a soft green glow on the floor in front of it (not on Quest 2) */
    if (!low) { const glow = add(new THREE.CircleGeometry(.6, 32), new THREE.MeshBasicMaterial({ color: '#5fe39a', transparent: true, opacity: .18, depthWrite: false }), 0, .005, .6, door); glow.rotation.x = -Math.PI / 2; }
  }

  /* ---------------- each frame ---------------- */
  let t0 = 0;
  function update(t, dt, hovered) {
    stage.rotation.y += dt * .25;     /* the stage turns slowly, like a shop display */
    t0 = t;
    followHead();
    if (fig && fig.tick) fig.tick(t);
    if (fig && fig.arms) {
      const hs = ownHands();
      const w = hs.map(h => h && h.visible ? h.localToWorld(new THREE.Vector3(0, 0, .09)) : null);
      fig.arms(w[0], w[1]);
    }
    const k = Math.min(1, dt * 12);
    for (const m of keys) {
      if (!m.visible) continue;
      const u = m.userData;
      u.hover += ((hovered === m ? 1 : 0) - u.hover) * k;
      u.down = Math.max(0, u.down - dt * 6);
      if (m.name === 'cabine-door') { m.parent.userData.leaf.material.emissive && m.parent.userData.leaf.material.emissive.setRGB(u.hover * .12, u.hover * .09, u.hover * .05); continue; }
      m.position.z = u.base + u.hover * .008 - u.down * .012;
    }
  }

  return {
    group,
    console: keys,
    update,
    arm: async () => {},
    hud: 'Glisse pour regarder \u00b7 la porte verte pour sortir',
    allOff: () => {},
    /* you stand on the rug in front of the mirror, facing it */
    start: { x: 0, z: -2.85, yaw: 0 },
    floor: { w: R * 1.5, d: R * 1.5, margin: .4 },
    /* for a test */
    _mirror: mirror, _stage: stage, _keys: keys, get _look() { return look; }, _cat: i => { cat = i; drawPanel(); }, _set: (ci, ri, v) => { const row = CATS[ci][1][ri]; change(L => row.set(L, v)); }, _undo: () => { if (past.length) { future.push(snap()); setLook(JSON.parse(past.pop())); } }, _random: () => randomLook(), _self: () => fig,
  };
}

/* A wall mirror, after three's Reflector (and the lab's floor mirror in
   studio.js): a second camera mirrored in the glass renders the room into a
   texture, once per eye in a headset. It also sees layer SELF, so you meet
   your own avatar in it while your eyes never see the inside of your head. */
function makeMirror(THREE, renderer, w, h, scale) {
  const rt = new THREE.WebGLRenderTarget(16, 16, { type: THREE.HalfFloatType, samples: 4 });
  const textureMatrix = new THREE.Matrix4();
  const mat = new THREE.ShaderMaterial({
    uniforms: { tMirror: { value: rt.texture }, textureMatrix: { value: textureMatrix } },
    vertexShader: `
      uniform mat4 textureMatrix;
      varying vec4 vUv;
      void main() {
        vUv = textureMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      uniform sampler2D tMirror;
      varying vec4 vUv;
      void main() {
        vec3 c = texture2DProj(tMirror, vUv).rgb;
        gl_FragColor = vec4(c * 0.94 + vec3(0.01, 0.015, 0.02), 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  const cam = new THREE.PerspectiveCamera();
  cam.layers.enable(SELF);
  const P = new THREE.Vector3(), C = new THREE.Vector3(), N = new THREE.Vector3(), V = new THREE.Vector3(),
        T = new THREE.Vector3(), L = new THREE.Vector3(), R = new THREE.Matrix4(),
        plane = new THREE.Plane(), clip = new THREE.Vector4(), q = new THREE.Vector4(), size = new THREE.Vector2();
  mesh.onBeforeRender = (r, scene, camera) => {
    if (camera === cam) return;
    P.setFromMatrixPosition(mesh.matrixWorld);
    C.setFromMatrixPosition(camera.matrixWorld);
    R.extractRotation(mesh.matrixWorld);
    N.set(0, 0, 1).applyMatrix4(R);
    V.subVectors(P, C);
    if (V.dot(N) > 0) return;
    V.reflect(N).negate().add(P);
    R.extractRotation(camera.matrixWorld);
    L.set(0, 0, -1).applyMatrix4(R).add(C);
    T.subVectors(P, L).reflect(N).negate().add(P);
    cam.position.copy(V);
    cam.up.set(0, 1, 0).applyMatrix4(R).reflect(N);
    cam.lookAt(T);
    cam.far = camera.far;
    cam.updateMatrixWorld();
    cam.projectionMatrix.copy(camera.projectionMatrix);
    textureMatrix.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
    textureMatrix.multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse).multiply(mesh.matrixWorld);
    plane.setFromNormalAndCoplanarPoint(N, P).applyMatrix4(cam.matrixWorldInverse);
    clip.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant);
    const e = cam.projectionMatrix.elements;
    q.x = (Math.sign(clip.x) + e[8]) / e[0];
    q.y = (Math.sign(clip.y) + e[9]) / e[5];
    q.z = -1.0;
    q.w = (1.0 + e[10]) / e[14];
    clip.multiplyScalar(2.0 / clip.dot(q));
    e[2] = clip.x; e[6] = clip.y; e[10] = clip.z + 1.0 - 0.003; e[14] = clip.w;
    if (camera.viewport) size.set(camera.viewport.z, camera.viewport.w);
    else r.getDrawingBufferSize(size);
    const W = Math.max(16, Math.round(size.x * scale)), H = Math.max(16, Math.round(size.y * scale));
    if (rt.width !== W || rt.height !== H) rt.setSize(W, H);
    mesh.visible = false;
    const prevRT = r.getRenderTarget(), prevXR = r.xr.enabled, prevShadow = r.shadowMap.autoUpdate;
    r.xr.enabled = false; r.shadowMap.autoUpdate = false;
    r.setRenderTarget(rt);
    r.state.buffers.depth.setMask(true);
    if (r.autoClear === false) r.clear();
    r.render(scene, cam);
    r.xr.enabled = prevXR; r.shadowMap.autoUpdate = prevShadow;
    r.setRenderTarget(prevRT);
    if (camera.viewport !== undefined) r.state.viewport(camera.viewport);
    mesh.visible = true;
  };
  return mesh;
}
