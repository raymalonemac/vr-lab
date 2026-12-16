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

import { BOTTOMS, STYLES, BUILDS as _B } from './avatar-look.js';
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
  ['Fée', { band: { s: 0 }, hat: { s: 20 }, back: { s: 4, c: '#bfe8ff' }, top: { s: 15, c: '#e05a9a', c2: '#bfe8ff', p: 0 }, aura: 1, buddy: 5, style: 4 }],
  ['Princesse', { hat: { s: 17 }, top: { s: 14, c: '#f29bb0', c2: '#f4f1ea', p: 13 }, neck: { s: 2 }, aura: 1, style: 4 }],
  ['Licorne', { hat: { s: 19 }, hair: { c2: '#e05a9a' }, top: { s: 27, c: '#f4f1ea', c2: '#9b5ad6', p: 0 }, bottom: { s: 4, c: '#e05a9a' }, buddy: 6, aura: 3, style: 4 }],
  ['Ballerine', { top: { s: 16, c: '#f6c6d4', c2: '#ffffff', p: 0 }, band: { s: 2, c: '#f6c6d4' }, style: 4 }],
  ['Danse', { top: { s: 20, c: '#16181c', c2: '#2fb3c8', p: 0 }, bottom: { s: 3, c: '#16181c' }, phones: { s: 1, c: '#2fb3c8' }, aura: 4 }],
  ['Paillettes', { top: { s: 18, c: '#9b5ad6', c2: '#f2c33a', p: 12 }, bottom: { s: 5 }, aura: 1 }],
  ['Chic', { top: { s: 21, c: '#22252b', c2: '#b0204a', p: 0 }, bottom: { s: 5 }, style: 0 }],
  ['Grunge', { hair: { s: 7 }, top: { s: 23, c: '#7a1f1f', c2: '#16181c', p: 0 }, bottom: { s: 2 }, neck: { s: 8 }, style: 2 }],
  ['Synthé', { top: { s: 25, c: '#16181c', c2: '#2fe0c0', p: 0 }, bottom: { s: 1 }, neck: { s: 7 }, phones: { s: 1, c: '#e0453a' }, glasses: { s: 1, c: '#16181c', tint: 0 } }],
  ['T-shirt et jean', { top: { s: 0, c: '#f4f1ea', c2: '#16181c', p: 0 }, bottom: { s: 1 } }],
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

  /* ---------------- four trick mirrors, high on the walls ----------------
     Silver, ringed with bulbs like a star's dressing room. They are not real
     reflections: one little camera stands in front of you and films you, and
     all four show what it sees. At the face counters it films your face up
     close; everywhere else, you from the waist up. */
  const MW = 1.5, MH = 1.05, MY = 2.32;
  const mirrorRT = new THREE.WebGLRenderTarget(low ? 384 : 640, Math.round((low ? 384 : 640) * MH / MW), { type: THREE.HalfFloatType, samples: low ? 0 : 4 });
  const mirrorTex = mirrorRT.texture; mirrorTex.wrapS = THREE.RepeatWrapping; mirrorTex.repeat.x = -1; mirrorTex.offset.x = 1;   /* flipped, like a mirror */
  const trickCam = new THREE.PerspectiveCamera(30, MW / MH, .05, 30);
  trickCam.layers.enable(SELF);
  const silver = std('#e4e7ec', { metalness: .35, roughness: .25 });
  const bulbM = new THREE.MeshStandardMaterial({ color: '#fff6e0', emissive: '#ffe7b0', emissiveIntensity: 1.3, roughness: .3 });
  const mirrors = [0, 90, 180, 270].map(deg => {
    const a = deg * Math.PI / 180, m = new THREE.Group();
    m.position.set(Math.sin(a) * (R - .14), MY, -Math.cos(a) * (R - .14)); m.rotation.order = 'YXZ'; m.rotation.y = -a; m.rotation.x = -.12;
    add(new THREE.BoxGeometry(MW + .3, MH + .3, .05), silver, 0, 0, -.03, m);
    const glass = add(new THREE.PlaneGeometry(MW, MH), new THREE.MeshBasicMaterial({ map: mirrorTex }), 0, 0, .002, m);
    glass.name = 'cabine-glass';
    /* bulbs all the way round */
    const nx = low ? 6 : 9, ny = low ? 4 : 6;
    for (let i = 0; i <= nx; i++) for (const y of [-1, 1]) add(new THREE.SphereGeometry(.035, 12, 8), bulbM, -MW / 2 - .06 + i * (MW + .12) / nx, y * (MH / 2 + .08), .03, m);
    for (let j = 1; j < ny; j++) for (const x of [-1, 1]) add(new THREE.SphereGeometry(.035, 12, 8), bulbM, x * (MW / 2 + .08), -MH / 2 - .06 + j * (MH + .12) / ny, .03, m);
    group.add(m); return m;
  });
  const tall = mirrors[0], vanity = mirrors[0];
  /* film you: from in front of where you are looking */
  let faceZoom = 0, frame = 0;
  const _cd = new THREE.Vector3(), _mp = new THREE.Vector3(), _cc = new THREE.Vector3();
  const _cp = new THREE.Vector3(), _ct = new THREE.Vector3(), _cw = new THREE.Vector3();
  function filmYou(face) {
    if (low && (frame++ & 1)) return;            /* every other frame on Quest 2 */
    faceZoom += ((face ? 1 : 0) - faceZoom) * .12;
    _cw.set(0, 0, -1).applyQuaternion(_hq); _cw.y = 0;
    if (_cw.lengthSq() < 1e-4) _cw.set(0, 0, -1); _cw.normalize();
    const d = THREE.MathUtils.lerp(1.55, .55, faceZoom);
    _ct.copy(_hp).add(new THREE.Vector3(0, THREE.MathUtils.lerp(-.28, -.01, faceZoom), 0));
    _cp.copy(_hp).addScaledVector(_cw, d); _cp.y = _ct.y + THREE.MathUtils.lerp(.12, .02, faceZoom);
    group.localToWorld(_cp); group.localToWorld(_ct);
    trickCam.position.copy(_cp); trickCam.lookAt(_ct); trickCam.updateMatrixWorld();
    const r = renderer, prevRT = r.getRenderTarget(), prevXR = r.xr.enabled;
    const hide = mirrors.map(m => m.visible); mirrors.forEach(m => m.visible = false);
    r.xr.enabled = false; r.setRenderTarget(mirrorRT); r.clear(); r.render(scene, trickCam);
    r.xr.enabled = prevXR; r.setRenderTarget(prevRT);
    mirrors.forEach((m, i) => m.visible = hide[i]);
  }

  /* the sign high on the front wall */
  const signT = tex(1024, 200, (g, w, h) => {
    g.fillStyle = '#fff8ef'; g.beginPath(); g.roundRect(8, 8, w - 16, h - 16, 60); g.fill();
    g.lineWidth = 6; g.strokeStyle = C.gold; g.stroke();
    g.fillStyle = C.ink; g.font = `800 84px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('La cabine d’essayage', w / 2, h / 2 + 4);
  });
  const sign = add(new THREE.PlaneGeometry(2.1, .41), new THREE.MeshBasicMaterial({ map: signT, transparent: true, toneMapped: false }), 0, 2.85, -R + .25);

  const atWall = (deg, d = .55) => { const a = deg * Math.PI / 180; return { x: Math.sin(a) * (R - d), z: -Math.cos(a) * (R - d), ry: -a }; };
  const place = (o, deg, d) => { const p = atWall(deg, d); o.position.set(p.x, 0, p.z); o.rotation.y = p.ry; group.add(o); return o; };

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
  const _gq = new THREE.Quaternion(), _hp = new THREE.Vector3(), _hq = new THREE.Quaternion(), _fw = new THREE.Vector3(), _gi = new THREE.Matrix4();
  function followHead() {
    camera.updateMatrixWorld();
    camera.getWorldPosition(_hp); camera.getWorldQuaternion(_hq);
    group.updateMatrixWorld();
    _gi.copy(group.matrixWorld).invert();
    _hp.applyMatrix4(_gi);
    group.getWorldQuaternion(_gq); _hq.premultiply(_gq.invert());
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
      opt('Garçon ↔ Fille', STYLES, L => L.style, (L, v) => { L.style = v; }),
      { kind: 'opt', label: 'Vêtement', get: L => L.top.s, set: (L, v) => { L.top.s = v; },
        dyn: L => TOPS.map((t, i) => [i, t[1], t[2].g || 'n']).filter(([, , g]) => g === 'n' || L.style === 2 || (L.style < 2 ? g === 'b' : g === 'g')) },
      opt('Le bas', BOTTOMS.map(b => b[1]), L => L.bottom.s, (L, v) => { L.bottom.s = v; }),
    ]],
    ['Couleurs', [
      sw('Couleur', CLOTH_COLOURS, L => L.top.c, (L, v) => { L.top.c = v; }),
      sw('2e couleur', CLOTH_COLOURS, L => L.top.c2, (L, v) => { L.top.c2 = v; }),
      sw('Couleur du bas', CLOTH_COLOURS, L => L.bottom.c, (L, v) => { L.bottom.c = v; }, 'Normale'),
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
  let cat = CATS.length - 1;          /* the only panel left: the secret-code kiosk by the door */

  const PW = 1.2, PH = 1.12;
  const panelG = new THREE.Group();
  /* to the right of the mirror, turned toward where you stand */
  panelG.rotation.order = 'YXZ';
  group.add(panelG);
  const bgCv = document.createElement('canvas'); bgCv.width = 1500; bgCv.height = 1400;
  const bgT = new THREE.CanvasTexture(bgCv); bgT.colorSpace = THREE.SRGBColorSpace; bgT.anisotropy = 4;
  const board = add(new THREE.PlaneGeometry(PW, PH), new THREE.MeshBasicMaterial({ map: bgT, toneMapped: false }), 0, 0, 0, panelG);
  board.renderOrder = 1;
  add(new THREE.BoxGeometry(PW + .06, PH + .06, .04), std(C.gold, { metalness: .5, roughness: .35 }), 0, 0, -.025, panelG);
  /* legs to the floor */
  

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

  /* ---------- the stations: one plaque per kind of thing, all round you ------
     Point at a plaque and the panel slides round to sit under it. */
  const ICON = { 'Mon code': '🔑' };
  function paintPlaques() {}
  /* the panel: a lectern under the chosen plaque, tipped toward you */
  let panelA = 0, panelTo = 0;
  function placeStations() {
    paintPlaques();
    panelTo = 0;
  }

  /* the panel's face: title and the row labels */
  const X0 = -PW / 2 + .05, X1 = PW / 2 - .05;      /* the options area */
  function drawPanel() {
    used = 0;
    const g = bgCv.getContext('2d'), s = bgCv.width / PW;
    const toPx = (x, y) => [(x + PW / 2) * s, (PH / 2 - y) * s];
    g.clearRect(0, 0, bgCv.width, bgCv.height);
    g.fillStyle = '#fffaf3'; g.beginPath(); g.roundRect(0, 0, bgCv.width, bgCv.height, 40); g.fill();
    g.fillStyle = C.ink; g.font = `800 50px ${FONT}`; g.textBaseline = 'middle';
    g.fillText((ICON[CATS[cat][0]] || '') + '  ' + CATS[cat][0], toPx(X0, 0)[0], 50);
    /* tabs down the left */
    placeStations();
    /* the rows */
    let y = PH / 2 - .14;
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
        const list = row.dyn ? row.dyn(look) : row.items.map((l, i) => [i, l]);
        const n = list.length, per = n > 18 ? 6 : n > 12 ? 5 : n > 6 ? 4 : Math.max(2, n), gap = .01;
        const w = Math.min(.26, (X1 - X0 - gap * (per - 1)) / per), h = n > 18 ? .058 : .068;
        list.forEach(([v, label], i) => {
          const cx = X0 + w / 2 + (i % per) * (w + gap), cy = y - h / 2 - Math.floor(i / per) * (h + gap);
          key(cx, cy, w, h, { label, on: cur === v, fs: 56 }, () => change(L => row.set(L, v)));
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
    const by = -PH / 2 + .06, bw = (X1 - X0 - .045) / 4;
    key(X0 + bw / 2, by, bw, .085, { label: '🎲 Au hasard', accent: true, fs: 40 }, randomLook);
    key(X0 + bw * 1.5 + .015, by, bw, .085, { label: '↶ Annuler', fs: 40 }, () => { if (!past.length) return; future.push(snap()); setLook(JSON.parse(past.pop())); });
    key(X0 + bw * 2.5 + .03, by, bw, .085, { label: '↷ Refaire', fs: 40 }, () => { if (!future.length) return; past.push(snap()); setLook(JSON.parse(future.pop())); });
    key(X0 + bw * 3.5 + .045, by, bw, .085, { label: '⟲ Recommencer', fs: 40 }, () => change(L => Object.assign(L, normalizeLook(defaultLook(200, 1 + Math.floor(Math.random() * 1e9))))));
    for (let i = used; i < pool.length; i++) { pool[i].visible = false; pool[i].userData.press = null; }
    bgT.needsUpdate = true;
  }
  drawPanel();
  /* =====================================================================
     THE SHOP: no buttons. All round you, counters and shelves hold the real
     things — hair on mannequin heads, hats, glasses, tops on little
     mannequins, paint pots for the colours. Point at one and press: you are
     wearing it, and the mirrors show you. A counter is built only while you
     face it, so the room stays light.
     ===================================================================== */
  const shop = (() => {
    const base = () => normalizeLook({ ...normalizeLook(defaultLook(200, 3)), hat: { s: 0 }, glasses: { s: 0 }, eyewear: 0, phones: { s: 0 }, ears: 0, band: { s: 0 }, beard: { s: 0 }, extra: { freckles: 0, blush: 0, dimples: 0, paint: 0, mark: 0 } });
    const HEAD = ['skull', 'face'];
    /* what each counter sells: rows of things (heads, tops, …) and rows of pots */
    const heads = (label, n, set, cur, parts, extra = () => ({})) => ({ kind: 'fig', label, n, set, cur, parts, extra, scale: .62 });
    const torsos = (label, n, set, cur, parts = ['body'], extra = () => ({}), list = null) => ({ kind: 'fig', label, n, set, cur, parts, extra, scale: .42, list });
    const pots = (label, cols, set, cur, none = null) => ({ kind: 'pot', label, cols, set, cur, none });
    const SECTIONS = [
      { name: 'Le coiffeur', face: true, rows: [
        heads('Coiffures', HAIRS.length, (L, v) => { L.hair.s = v; }, L => L.hair.s, [...HEAD, 'hair'], L => ({ hair: { ...L.hair } })),
        pots('Couleur', HAIR_COLOURS, (L, v) => { L.hair.c = v; }, L => L.hair.c),
        pots('Mèches', HAIR_COLOURS, (L, v) => { L.hair.c2 = v; }, L => L.hair.c2, 'sans'),
      ] },
      { name: 'Les yeux', face: true, rows: [
        heads('Yeux', EYES.length, (L, v) => { L.eyes.s = v; }, L => L.eyes.s, HEAD, L => ({ eyes: { ...L.eyes } }), 'eyes'),
        heads('Sourcils', BROWS.length, (L, v) => { L.brow.s = v; }, L => L.brow.s, HEAD),
        heads('Taille · cils', 6, (L, v) => { if (v < 4) L.eyes.size = v; else L.eyes.lash = v - 4; }, L => null, HEAD),
        pots('Couleur des yeux', EYE_COLOURS, (L, v) => { L.eyes.c = v; }, L => L.eyes.c),
        pots('Sourcils', HAIR_COLOURS, (L, v) => { L.brow.c = v; }, L => L.brow.c, 'cheveux'),
      ] },
      { name: 'Nez et bouche', face: true, rows: [
        heads('Nez', NOSES.length, (L, v) => { L.nose = v; }, L => L.nose, HEAD),
        heads('Bouches', MOUTHS.length, (L, v) => { L.mouth.s = v; }, L => L.mouth.s, HEAD),
        heads('Expressions', EXPRESSIONS.length, (L, v) => { L.mouth.e = v; }, L => L.mouth.e, HEAD),
        pots('Lèvres', LIPS, (L, v) => { L.mouth.c = v; }, L => L.mouth.c, 'naturel'),
      ] },
      { name: 'Le visage', face: true, rows: [
        heads('Formes', FACES.length, (L, v) => { L.face = v; }, L => L.face, HEAD),
        heads('Barbes', BEARDS.length, (L, v) => { L.beard.s = v; }, L => L.beard.s, [...HEAD, 'beard']),
        heads('Joues', 4 + PAINTS.length - 1, (L, v) => { const k = ['freckles', 'blush', 'dimples', 'mark']; if (v < 4) L.extra[k[v]] = L.extra[k[v]] ? 0 : 1; else L.extra.paint = L.extra.paint === v - 3 ? 0 : v - 3; }, L => null, HEAD),
        pots('Barbe', HAIR_COLOURS, (L, v) => { L.beard.c = v; }, L => L.beard.c, 'cheveux'),
      ] },
      { name: 'Les chapeaux', face: true, rows: [
        heads('Chapeaux', HATS.length, (L, v) => { L.hat.s = v; }, L => L.hat.s, ['skull', 'hat']),
        heads('Oreilles', EARS.length, (L, v) => { L.ears = v; }, L => L.ears, ['skull', 'ears']),
        pots('Couleur', CLOTH_COLOURS, (L, v) => { L.hat.c = v; }, L => L.hat.c),
      ] },
      { name: 'Lunettes et casques', face: true, rows: [
        heads('Lunettes', GLASSES.length, (L, v) => { L.glasses.s = v; }, L => L.glasses.s, ['skull', 'glasses']),
        heads('Autres', EYEWEAR.length, (L, v) => { L.eyewear = v; }, L => L.eyewear, ['skull', 'glasses']),
        heads('Casques · bandeaux', PHONES.length + BANDS.length - 1, (L, v) => { if (v < PHONES.length) L.phones.s = v; else L.band.s = v - PHONES.length + 1; }, L => null, ['skull', 'phones', 'band']),
        pots('Monture', CLOTH_COLOURS, (L, v) => { L.glasses.c = v; L.phones.c = v; L.band.c = v; }, L => L.glasses.c),
        pots('Verres', TINTS.map(t => t[2] || '#eaf4ff'), (L, v) => { L.glasses.tint = TINTS.findIndex(t => (t[2] || '#eaf4ff') === v); }, L => TINTS[L.glasses.tint][2] || '#eaf4ff'),
      ] },
      { name: 'Les vêtements', face: false, wide: 1.6, rows: [
        torsos('Garçon ↔ Fille', STYLES.length, (L, v) => { L.style = v; }, L => L.style, ['body'], () => ({})),
        torsos('Vêtements', TOPS.length, (L, v) => { L.top.s = v; }, L => L.top.s, ['body'], L => ({ top: { ...L.top }, style: L.style }), (L) => TOPS.map((t, i) => [i, t[2].g || 'n']).filter(([, g]) => g === 'n' || L.style === 2 || (L.style < 2 ? g === 'b' : g === 'g')).map(([i]) => i)),
        pots('Couleur', CLOTH_COLOURS, (L, v) => { L.top.c = v; }, L => L.top.c),
        pots('2e couleur', CLOTH_COLOURS, (L, v) => { L.top.c2 = v; }, L => L.top.c2),
      ] },
      { name: 'Motifs et le bas', face: false, rows: [
        torsos('Motifs', PATTERNS.length, (L, v) => { L.top.p = v; }, L => L.top.p, ['body'], L => ({ top: { ...L.top } })),
        torsos('Le bas', BOTTOMS.length, (L, v) => { L.bottom.s = v; }, L => L.bottom.s, ['body', 'bottom'], L => ({ top: { ...L.top }, bottom: { ...L.bottom } })),
        pots('Couleur du bas', CLOTH_COLOURS, (L, v) => { L.bottom.c = v; }, L => L.bottom.c, 'normal'),
      ] },
      { name: 'Accessoires', face: false, rows: [
        torsos('Au cou', NECKS.length, (L, v) => { L.neck.s = v; }, L => L.neck.s, ['body', 'neck'], L => ({ top: { ...L.top }, neck: { ...L.neck } })),
        torsos('Sur le dos', BACKS.length, (L, v) => { L.back.s = v; }, L => L.back.s, ['body', 'back'], L => ({ top: { ...L.top }, back: { ...L.back } })),
        torsos('Compagnons', BUDDIES.length, (L, v) => { L.buddy = v; }, L => L.buddy, ['buddy']),
        pots('Couleur', CLOTH_COLOURS, (L, v) => { L.neck.c = v; L.back.c = v; }, L => L.neck.c),
      ] },
      { name: 'Le corps', face: false, rows: [
        pots('Peau', SKIN_ALL, (L, v) => { L.skin = v; }, L => L.skin),
        torsos('Carrure', BUILDS.length, (L, v) => { L.build = v; }, L => L.build, ['body'], L => ({ top: { ...L.top } })),
        torsos('Épaules · buste', SHOULDERS.length + TORSOS.length, (L, v) => { if (v < SHOULDERS.length) L.shoulders = v; else L.height = v - SHOULDERS.length; }, L => null, ['body'], L => ({ top: { ...L.top } })),
        pots('Mains', ['#d9b38c', ...CLOTH_COLOURS.slice(0, 8), '#aab4c0'], (L, v) => { if (v === '#d9b38c') L.hands.s = 0; else if (v === '#aab4c0') L.hands.s = 3; else { L.hands.s = 1; L.hands.c = v; } }, L => L.hands.s === 0 ? '#d9b38c' : L.hands.s === 3 ? '#aab4c0' : L.hands.c),
      ] },
      { name: 'Les modèles', face: false, wide: 1.5, rows: [
        torsos('Essaie un modèle', PRESETS.length, (L, v) => { const P = PRESETS[v][1]; for (const k in P) L[k] = typeof P[k] === 'object' && P[k] && !Array.isArray(P[k]) ? { ...(L[k] || {}), ...P[k] } : P[k]; }, L => null, null, L => ({})),
      ] },
    ];
    /* the item a figure row shows, for value v, on a mannequin */
    function itemLook(sec, row, v) {
      const L = base();
      const ex = row.extra(look);
      for (const k in ex) L[k] = ex[k];
      if (row.label === 'Taille · cils') { if (v < 4) L.eyes.size = v; else L.eyes.lash = v - 4; }
      else if (row.label === 'Joues') { const k = ['freckles', 'blush', 'dimples', 'mark']; if (v < 4) L.extra[k[v]] = 1; else L.extra.paint = v - 3; L.extra.blush = L.extra.blush || 0; }
      else if (row.label === 'Essaie un modèle') { const P = PRESETS[v][1]; Object.assign(L, JSON.parse(JSON.stringify(look))); for (const k in P) L[k] = typeof P[k] === 'object' && P[k] && !Array.isArray(P[k]) ? { ...(L[k] || {}), ...P[k] } : P[k]; }
      else row.set(L, v);
      return normalizeLook(L);
    }
    const labelOf = (row, v) => {
      const T = { Coiffures: HAIRS, Yeux: EYES, Sourcils: BROWS, Nez: NOSES, Bouches: MOUTHS, Expressions: EXPRESSIONS, Formes: FACES, Barbes: BEARDS,
        Chapeaux: HATS, Oreilles: EARS, Lunettes: GLASSES, Autres: EYEWEAR, Vêtements: TOPS, Motifs: PATTERNS, 'Le bas': BOTTOMS, 'Au cou': NECKS, 'Sur le dos': BACKS, Compagnons: BUDDIES };
      if (T[row.label]) return T[row.label][v][1];
      if (row.label === 'Garçon ↔ Fille') return STYLES[v];
      if (row.label === 'Carrure') return BUILDS[v];
      if (row.label === 'Essaie un modèle') return PRESETS[v][0];
      if (row.label === 'Taille · cils') return v < 4 ? EYE_SIZES[v] : ['Sans cils', 'Avec cils'][v - 4];
      if (row.label === 'Joues') return v < 4 ? ['Taches de rousseur', 'Joues roses', 'Fossettes', 'Grain de beauté'][v] : PAINTS[v - 3][1];
      if (row.label === 'Épaules · buste') return v < SHOULDERS.length ? 'Épaules ' + SHOULDERS[v].toLowerCase() : 'Buste ' + TORSOS[v - SHOULDERS.length].toLowerCase();
      if (row.label === 'Casques · bandeaux') return v < PHONES.length ? PHONES[v][1] : BANDS[v - PHONES.length + 1][1];
      return '';
    };

    /* the counters round the room */
    const R0 = 3.42;                  /* the counters stand against the wall */
    const spans = SECTIONS.map(sc => sc.wide || 1);
    const tot = spans.reduce((a, b) => a + b, 0);
    let acc = 0;
    /* the door sits at -38° with the code kiosk beside it: the counters fill the rest of the wall */
    const A0 = -12 * Math.PI / 180, SPAN = 322 * Math.PI / 180;
    SECTIONS.forEach((sc, i) => { sc.a0 = A0 + acc / tot * SPAN; acc += spans[i]; sc.a1 = A0 + acc / tot * SPAN; sc.mid = (sc.a0 + sc.a1) / 2; });
    const wood = std('#f3e9dc', { roughness: .55 }), woodEdge = std(C.gold, { metalness: .5, roughness: .35 });
    for (const sc of SECTIONS) {
      const g = new THREE.Group(); group.add(g); sc.g = g;
      /* the counter: a curved stand, three tiers and a low shelf of pots */
      const arc = sc.a1 - sc.a0 - .05, steps = 3;
      for (let k = 0; k < steps; k++) {
        const r = R0 + .12 + k * .2, y = .72 + k * .32;
        const tier = new THREE.Mesh(new THREE.CylinderGeometry(r + .1, r + .1, .04, 32, 1, true, Math.PI - sc.a1 + .025, arc), new THREE.MeshStandardMaterial({ color: '#f3e9dc', roughness: .55, side: THREE.DoubleSide }));
        const top = new THREE.Mesh(new THREE.RingGeometry(r - .1, r + .1, 32, 1, -Math.PI / 2 + sc.a0 + .025, arc), wood); top.rotation.x = -Math.PI / 2; top.position.y = y; g.add(top);
        tier.position.y = y - .02; g.add(tier);
        const front = new THREE.Mesh(new THREE.CylinderGeometry(r - .1, r - .1, y, 32, 1, true, Math.PI - sc.a1 + .025, arc), new THREE.MeshStandardMaterial({ color: k % 2 ? '#efe0cc' : '#f6ecde', roughness: .7, side: THREE.DoubleSide }));
        front.position.y = y / 2; g.add(front);
      }
      const potTop = new THREE.Mesh(new THREE.RingGeometry(R0 - .34, R0 - .1, 32, 1, -Math.PI / 2 + sc.a0 + .025, arc), wood); potTop.rotation.x = -Math.PI / 2; potTop.position.y = .5; g.add(potTop);
      const potFront = new THREE.Mesh(new THREE.CylinderGeometry(R0 - .34, R0 - .34, .5, 32, 1, true, Math.PI - sc.a1 + .025, arc), new THREE.MeshStandardMaterial({ color: '#e9d3b8', roughness: .7, side: THREE.DoubleSide }));
      potFront.position.y = .25; g.add(potFront);
      /* its name, painted on a board above */
      const t = tex(640, 130, (c, w, h) => { c.fillStyle = '#fffaf3'; c.beginPath(); c.roundRect(4, 4, w - 8, h - 8, 34); c.fill(); c.lineWidth = 5; c.strokeStyle = C.gold; c.stroke(); c.fillStyle = C.ink; c.font = `800 62px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(sc.name, w / 2, h / 2 + 3); });
      const sign = new THREE.Mesh(new THREE.PlaneGeometry(.8, .16), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false }));
      sign.position.set(Math.sin(sc.mid) * (R0 - .36), .3, -Math.cos(sc.mid) * (R0 - .36)); sign.rotation.y = -sc.mid; g.add(sign);
      sc.items = new THREE.Group(); g.add(sc.items);
      sc.built = false;
    }

    /* place n things evenly along a tier of a counter */
    const along = (sc, k, i, n) => {
      const r = k < 0 ? R0 - .22 : R0 + .12 + k * .2, y = k < 0 ? .5 : .72 + k * .32;
      const pad = .07, a = sc.a0 + pad + (sc.a1 - sc.a0 - 2 * pad) * (n === 1 ? .5 : i / (n - 1));
      return { x: Math.sin(a) * r, y, z: -Math.cos(a) * r, a };
    };
    const hits = [], hitGeo = new THREE.BoxGeometry(1, 1, 1), hitMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });
    const selM = new THREE.MeshBasicMaterial({ color: '#ff7fb0', transparent: true, opacity: .85 });
    function hitBox(sc, p, w, h, d, value, row, labelText) {
      const m = new THREE.Mesh(hitGeo, hitMat);
      m.scale.set(w, h, d); m.position.set(p.x, p.y + h / 2, p.z); m.rotation.y = -p.a;
      m.userData = { shop: true, hover: 0, down: 0, onSelect: () => { m.userData.down = 1; click(); change(L => row.set(L, value)); say(labelText); } };
      sc.items.add(m); keys.push(m); hits.push(m);
      return m;
    }
    /* a little floating name over what you point at */
    const tagCv = document.createElement('canvas'); tagCv.width = 512; tagCv.height = 96;
    const tagT = new THREE.CanvasTexture(tagCv); tagT.colorSpace = THREE.SRGBColorSpace;
    const tag = new THREE.Sprite(new THREE.SpriteMaterial({ map: tagT, transparent: true, depthTest: false, toneMapped: false }));
    tag.scale.set(.42, .08, 1); tag.visible = false; tag.renderOrder = 9; group.add(tag);
    let tagText = '';
    function showTag(text, at) {
      if (text !== tagText) {
        tagText = text; const g2 = tagCv.getContext('2d'); g2.clearRect(0, 0, 512, 96);
        g2.fillStyle = 'rgba(255,250,243,.95)'; g2.beginPath(); g2.roundRect(4, 4, 504, 88, 40); g2.fill();
        g2.fillStyle = C.ink; g2.font = `700 44px ${FONT}`; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillText(text, 256, 50); tagT.needsUpdate = true;
      }
      tag.position.copy(at); tag.visible = true;
    }
    function say(t) { /* the tag shows what you just put on */ lastSaid = t; lastSaidT = 1.4; }
    let lastSaid = '', lastSaidT = 0;

    const figs = [];
    function build(sc) {
      clear(sc);
      const L = look;
      let tier = 0;
      for (const row of sc.rows) {
        if (row.kind === 'pot') continue;
        const list = row.list ? row.list(L) : [...Array(row.n).keys()];
        const cur = row.cur(L);
        const per = Math.max(1, Math.ceil(list.length / (tier === 2 ? 1 : 1)));
        /* a row may need two tiers if it is long */
        const capacity = Math.floor((sc.a1 - sc.a0) * (R0 + .2) / (row.scale > .5 ? .13 : .17));
        const chunks = []; for (let i = 0; i < list.length; i += capacity) chunks.push(list.slice(i, i + capacity));
        for (const ch of chunks) {
          if (tier > 2) break;
          ch.forEach((v, i) => {
            const p = along(sc, tier, i, ch.length);
            const f = buildFigure(THREE, itemLook(sc, row, v), { low: true, parts: row.parts ? new Set(row.parts) : null, mannequin: row.label !== 'Essaie un modèle' });
            const holder = new THREE.Group(); holder.add(f.head, f.body);
            if (row.scale > .5) { f.head.position.set(0, .14, 0); f.body.position.set(0, .0, 0); }
            else if (row.parts) { f.head.position.set(0, .2, 0); f.body.position.set(0, .2, 0); }
            else { f.head.position.set(0, .62, 0); f.body.position.set(0, .48, 0); }
            f.arms && f.arms(null, null);
            holder.scale.setScalar(row.label === 'Essaie un modèle' ? .3 : row.scale);
            holder.position.set(p.x, p.y, p.z); holder.rotation.y = Math.PI - p.a;
            sc.items.add(holder); figs.push(f);
            const h = hitBox(sc, p, .12, row.scale > .5 ? .26 : .3, .14, v, row, labelOf(row, v));
            h.userData.holder = holder; h.userData.label = labelOf(row, v);
            if (cur === v) { const ring = new THREE.Mesh(new THREE.TorusGeometry(.055, .007, 6, 24), selM); ring.rotation.x = Math.PI / 2; ring.position.set(p.x, p.y + .006, p.z); sc.items.add(ring); }
          });
          tier++;
        }
      }
      /* the pots along the low shelf: all the colour rows, one after another */
      const potRows = sc.rows.filter(r => r.kind === 'pot');
      const allPots = [];
      for (const row of potRows) { if (row.none) allPots.push([row, null]); for (const c of row.cols) allPots.push([row, c]); allPots.push(null); }
      const n = allPots.length;
      allPots.forEach((it, i) => {
        if (!it) return;
        const [row, c] = it, p = along(sc, -1, i, n);
        const cur = row.cur(look);
        const pot = new THREE.Group(); pot.position.set(p.x, p.y, p.z); sc.items.add(pot);
        add(new THREE.CylinderGeometry(.026, .022, .05, 14), std('#f4f1ea', { roughness: .4 }), 0, .025, 0, pot);
        if (c) add(new THREE.CylinderGeometry(.023, .023, .006, 14), std(c, { roughness: .35 }), 0, .051, 0, pot);
        else add(new THREE.TorusGeometry(.016, .004, 6, 14), std('#c94a6a'), 0, .053, 0, pot).rotation.x = Math.PI / 2;
        if (cur != null && c && cur.toLowerCase() === c.toLowerCase() || (c == null && cur == null)) add(new THREE.TorusGeometry(.034, .005, 6, 20), selM, 0, .003, 0, pot).rotation.x = Math.PI / 2;
        const h = hitBox(sc, p, .05, .08, .06, c, row, row.label + (c ? '' : ' : ' + row.none));
        h.userData.holder = pot; h.userData.label = row.label + (c ? '' : ' : ' + row.none);
      });
      sc.built = true; sc.ver = JSON.stringify(look);
    }
    function clear(sc) {
      for (const h of hits.filter(h => h.parent === sc.items)) { keys.splice(keys.indexOf(h), 1); hits.splice(hits.indexOf(h), 1); }
      sc.items.traverse(o => { if (o.isMesh && o.geometry !== hitGeo) { o.geometry.dispose(); } });
      while (sc.items.children.length) sc.items.remove(sc.items.children[0]);
      sc.built = false;
    }
    /* which counter you face */
    const facing = () => {
      let a = Math.atan2(_fw.x, -_fw.z);
      const norm = x => { while (x < A0) x += Math.PI * 2; while (x >= A0 + Math.PI * 2) x -= Math.PI * 2; return x; };
      a = norm(a);
      return SECTIONS.find(sc => a >= sc.a0 && a < sc.a1) || (a - (A0 + SPAN) < (A0 + Math.PI * 2 - a) ? SECTIONS[SECTIONS.length - 1] : SECTIONS[0]);
    };
    let current = null, rebuildT = 0;
    return {
      SECTIONS,
      face: () => current && current.face,
      update(t, dt, hovered) {
        const sc = facing();
        if (sc !== current) { current = sc; rebuildT = .25; }
        /* build the counter you look at (and the two beside it), drop the rest */
        if ((rebuildT -= dt) <= 0) {
          const i = SECTIONS.indexOf(current), want = new Set([i, (i + 1) % SECTIONS.length, (i + SECTIONS.length - 1) % SECTIONS.length]);
          SECTIONS.forEach((s2, k) => { if (want.has(k)) { if (!s2.built || s2.ver !== JSON.stringify(look)) { if (k === i || !s2.built) { build(s2); rebuildT = .15; return; } } } else if (s2.built) clear(s2); });
          rebuildT = Math.max(rebuildT, .1);
        }
        let shown = false;
        for (const h of hits) {
          const u = h.userData, on = hovered === h ? 1 : 0;
          u.hover += (on - u.hover) * Math.min(1, dt * 12);
          u.down = Math.max(0, u.down - dt * 5);
          if (u.holder) { u.holder.scale.setScalar((u.holder.userData.s0 ||= u.holder.scale.x) * (1 + u.hover * .18 - u.down * .1)); }
          if (on && u.label) { showTag(u.label, new THREE.Vector3(h.position.x, h.position.y + h.scale.y / 2 + .08, h.position.z)); shown = true; }
        }
        if (!shown) tag.visible = false;
      },
    };
  })();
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
  let t0 = 0, mirA = 0;
  function update(t, dt, hovered) {
    stage.rotation.y += dt * .25;     /* the stage turns slowly, like a shop display */
    t0 = t;
    followHead();
    /* the code kiosk stands by the door */
    { const ka = -21 * Math.PI / 180; panelG.position.set(Math.sin(ka) * 4.05, 1.4, -Math.cos(ka) * 4.05); panelG.rotation.y = -ka; panelG.rotation.x = 0; }
    shop.update(t, dt, hovered);
    /* film you only while a mirror is in front of your eyes */
    { camera.getWorldDirection(_cd); let see = false;
      for (const m of mirrors) { m.getWorldPosition(_mp); _mp.sub(camera.getWorldPosition(_cc)).normalize(); if (_mp.dot(_cd) > .7) { see = true; break; } }
      if (see) filmYou(shop.face()); }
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
      if (u.plaque || u.shop) continue;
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
    start: { x: 0, z: 0, yaw: 0 },
    floor: { w: 5.6, d: 5.6, margin: .3 },
    /* for a test */
    _shop: () => shop, _mirror: tall, _vanity: vanity, _stage: stage, _keys: keys, get _look() { return look; }, _cat: i => { cat = i; drawPanel(); }, _set: (ci, ri, v) => { const row = CATS[ci][1][ri]; change(L => row.set(L, v)); }, _undo: () => { if (past.length) { future.push(snap()); setLook(JSON.parse(past.pop())); } }, _random: () => randomLook(), _self: () => fig,
  };
}

/* A wall mirror, after three's Reflector (and the lab's floor mirror in
   studio.js): a second camera mirrored in the glass renders the room into a
   texture, once per eye in a headset. It also sees layer SELF, so you meet
   your own avatar in it while your eyes never see the inside of your head. */
export function makeMirror(THREE, renderer, w, h, scale) {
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

/* Your own avatar for a mirror anywhere (Pluuume's room, the lab…): it
   rides your head, its arms reach for your hands, and it lives on layer
   SELF so only mirrors see it. It picks up a new look from the dressing
   room on its own. */
export function makeSelf(THREE, { parent, camera, low = false, ownHands = () => [null, null] }) {
  const g = new THREE.Group(); parent.add(g);
  let fig = null, worn = '';
  const dress = () => {
    const L = loadLook(), j = JSON.stringify(L);
    if (j === worn) return; worn = j;
    if (fig) { g.remove(fig.head, fig.body); fig.dispose(); }
    fig = buildFigure(THREE, L, { low }); g.add(fig.head, fig.body);
    g.traverse(o => o.layers.set(SELF));
  };
  dress();
  const hp = new THREE.Vector3(), hq = new THREE.Quaternion(), pq = new THREE.Quaternion(), fw = new THREE.Vector3(), inv = new THREE.Matrix4();
  let check = 0;
  return {
    group: g,
    update(t, dt = .016) {
      if ((check += dt) > 2) { check = 0; dress(); }
      camera.updateMatrixWorld(); camera.getWorldPosition(hp); camera.getWorldQuaternion(hq);
      parent.updateMatrixWorld(); inv.copy(parent.matrixWorld).invert(); hp.applyMatrix4(inv);
      parent.getWorldQuaternion(pq); hq.premultiply(pq.invert());     /* into the room's own frame */
      fig.head.position.copy(hp); fig.head.quaternion.copy(hq);
      fw.set(0, 0, -1).applyQuaternion(hq); fw.y = 0;
      if (fw.lengthSq() > 1e-4) { fw.normalize(); fig.body.rotation.y = Math.atan2(-fw.x, -fw.z); }
      fig.body.position.set(hp.x - fw.x * .04, Math.max(.6, hp.y - .14), hp.z - fw.z * .04);
      if (fig.tick) fig.tick(t);
      const w = ownHands().map(h => h && h.visible ? h.localToWorld(new THREE.Vector3(0, 0, .09)) : null);
      fig.arms(w[0], w[1]);
    },
  };
}
