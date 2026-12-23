import { OLD } from './lean.js';
import { block } from './soft.js';
import { roomRadio, muteKey } from './room-radio.js';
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

import { BOTTOMS, STYLES, AGES, BUILDS as _B } from './avatar-look.js';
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

export function mount({ THREE, scene, camera, renderer, low = false, click = () => {}, onLook = () => {}, saveRemote = null, loadRemote = null, ownHands = () => [null, null], leave = () => {}, showCode = () => true }) {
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
  /* a square room: four flat walls, so the mirrors sit flat on them */
  const S = 3.8;                              /* half the room's width */
  /* dark, like the lab */
  const wallM = new THREE.MeshStandardMaterial({ color: '#1d6b72', roughness: .8 });
  wallT.repeat.x = 3;
  [[0, -S, 0], [S, 0, -Math.PI / 2], [0, S, Math.PI], [-S, 0, Math.PI / 2]].forEach(([x, z, ry]) => {
    const w = add(new THREE.PlaneGeometry(2 * S, H), wallM, x, H / 2, z); w.rotation.y = ry;
  });
  const floorT = tex(512, 512, (g, w, h) => {
    for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? C.floor : C.floor2; g.fillRect(0, i * 32, w, 32); }
    g.strokeStyle = 'rgba(70,40,20,.35)'; g.lineWidth = 2;
    for (let i = 0; i < 16; i++) { g.beginPath(); g.moveTo(0, i * 32); g.lineTo(w, i * 32); g.stroke(); const x = (i * 173) % w; g.beginPath(); g.moveTo(x, i * 32); g.lineTo(x, i * 32 + 32); g.stroke(); }
  });
  floorT.wrapS = floorT.wrapT = THREE.RepeatWrapping; floorT.repeat.set(3, 3);
  const floor = add(new THREE.PlaneGeometry(2 * S, 2 * S), std('#0c3236', { roughness: .3, metalness: .3 }));
  /* polished, like the lab: a real reflection laid over it (not on Quest 2) */
  if (!low) { const fm = makeMirror(THREE, renderer, 2 * S, 2 * S, .5, .28); fm.rotation.x = -Math.PI / 2; fm.position.y = .003; group.add(fm); }
  floor.rotation.x = -Math.PI / 2;
  const ceil = add(new THREE.PlaneGeometry(2 * S, 2 * S), new THREE.MeshBasicMaterial({ color: '#0a2427' }), 0, H, 0);
  ceil.rotation.x = Math.PI / 2;
  /* where things hang on a wall: wall 0 ahead (-Z), 1 right, 2 behind, 3 left;
     u runs left to right as you face that wall */
  const onWall = (w, u, y, o, out = .03) => {
    const ry = [0, -Math.PI / 2, Math.PI, Math.PI / 2][w];
    const [x, z] = [[u, -S + out], [S - out, u], [-u, S - out], [-S + out, -u]][w];
    o.position.set(x, y, z); o.rotation.y = ry; group.add(o); return o;
  };
  /* a round rug with scalloped rings */
  const rugT = tex(512, 512, (g, w) => {
    const c = w / 2;
    [[250, C.rug], [215, C.rug2], [180, C.rug], [120, C.rug2], [60, C.rug]].forEach(([r, col]) => { g.fillStyle = col; g.beginPath(); g.arc(c, c, r, 0, 7); g.fill(); });
    g.fillStyle = '#fff'; for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; g.beginPath(); g.arc(c + Math.cos(a) * 198, c + Math.sin(a) * 198, 7, 0, 7); g.fill(); }
  });


  /* the turning stage in the middle */
  const stage = new THREE.Group(); group.add(stage);
  add(new THREE.CylinderGeometry(.62, .66, .08, 48), std('#1c2029', { roughness: .4 }), 0, .04, 0, stage);
  add(new THREE.TorusGeometry(.64, .012, 8, 64), std(C.gold, { metalness: .6, roughness: .3 }), 0, .08, 0, stage).rotation.x = Math.PI / 2;
  if (!low) add(new THREE.RingGeometry(.66, .72, 64), new THREE.MeshBasicMaterial({ color: '#4fd6ff', transparent: true, opacity: .35, depthWrite: false }), 0, .006, 0, stage).rotation.x = -Math.PI / 2;

  /* light: warm and soft, like a shop */
  group.add(new THREE.HemisphereLight(0xc8fff4, 0x0d2a2e, 1.5));
  /* spotlights in the ceiling, beams in the haze and pools on the floor, like the lab (not on Quest 2) */
  {
    const pool = tex(256, 256, (g, w) => { const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.35, 'rgba(255,255,255,.4)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); });
    const beamT = tex(8, 256, (g, w, h) => { const r = g.createLinearGradient(0, 0, 0, h); r.addColorStop(0, 'rgba(255,255,255,.9)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); });
    const glow = (map, color, o) => new THREE.MeshBasicMaterial({ map, color, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
    const beamGeo = new THREE.CylinderGeometry(.06, 1, 1, 32, 1, true); beamGeo.translate(0, -.5, 0);
    for (const [x, z, tx, tz, c] of [[-2.6, -2.6, -.9, -1.6, '#4fd6ff'], [2.6, -2.6, .9, -1.6, '#5fffe0'], [0, -3.3, 0, -1.9, '#ffffff'], [-2.6, 2.4, -1, .4, '#5fffe0'], [2.6, 2.4, 1, .4, '#4fd6ff']]) {
      const g = new THREE.Group(); g.position.set(x, H - .18, z); group.add(g);
      const target = new THREE.Vector3(tx, 0, tz), dir = target.clone().sub(g.position).normalize();
      g.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir);
      add(new THREE.CylinderGeometry(.09, .11, .26, 20), std('#0b0d10', { roughness: .4, metalness: .6 }), 0, 0, 0, g);
      const lens = add(new THREE.CircleGeometry(.085, 20), new THREE.MeshBasicMaterial({ color: c, toneMapped: false }), 0, -.131, 0, g); lens.rotation.x = Math.PI / 2;
      if (!low) {
        const len = target.distanceTo(g.position);
        const b = new THREE.Mesh(beamGeo, glow(beamT, c, .07)); b.material.side = THREE.DoubleSide; b.position.y = -.13; b.scale.set(.5 * len / 3, len, .5 * len / 3); g.add(b);
        const p = add(new THREE.PlaneGeometry(2, 2), glow(pool, c, .14), tx, .008, tz); p.rotation.x = -Math.PI / 2;
      }
    }
    /* an LED line where the walls meet the floor */
    const ledM = new THREE.MeshBasicMaterial({ color: '#4fd6ff', toneMapped: false });
    [[0, -S + .01, 0], [S - .01, 0, Math.PI / 2], [0, S - .01, 0], [-S + .01, 0, Math.PI / 2]].forEach(([x, z, ry]) => { const l = add(block(THREE, 2 * S, .012, .012), ledM, x, .02, z); l.rotation.y = ry; });
  }
  /* a soft key light on you, from the mirror's side, so the mirror shows you well */
  const sun = new THREE.DirectionalLight(0xffffff, 1.3); sun.position.set(.6, 2.6, -2.5); group.add(sun);
  if (!low) {
    const spot = new THREE.PointLight(0xffe2c8, 1.2, 6, 2); spot.position.set(0, 2.6, 0); group.add(spot);
  }
  /* ---------------- four trick mirrors, high on the walls ----------------
     Silver, ringed with bulbs like a star's dressing room. They are not real
     reflections: one little camera stands in front of you and films you, and
     all four show what it sees. At the face counters it films your face up
     close; everywhere else, you from the waist up. */
  const MW = 1.5, MH = 1.12, MY = 1.72;
  const mirrorRT = new THREE.WebGLRenderTarget(low ? 384 : 640, Math.round((low ? 384 : 640) * MH / MW), { type: THREE.HalfFloatType, samples: low ? 0 : 4 });
  const mirrorTex = mirrorRT.texture; mirrorTex.wrapS = THREE.RepeatWrapping; mirrorTex.repeat.x = -1; mirrorTex.offset.x = 1;   /* flipped, like a mirror */
  const trickCam = new THREE.PerspectiveCamera(30, MW / MH, .05, 30);
  trickCam.layers.enable(SELF);
  const silver = std('#e4e7ec', { metalness: .35, roughness: .25 });
  const bulbM = new THREE.MeshStandardMaterial({ color: '#fff6e0', emissive: '#ffe7b0', emissiveIntensity: 1.3, roughness: .3 });
  const mirrors = [0].map(w => {
    const m = new THREE.Group();
    add(block(THREE, MW + .3, MH + .3, .05), silver, 0, 0, -.03, m);
    const glass = add(new THREE.PlaneGeometry(MW, MH), new THREE.MeshBasicMaterial({ map: mirrorTex }), 0, 0, .002, m);
    glass.name = 'cabine-glass';
    /* bulbs all the way round */
    const nx = low ? 6 : 9, ny = low ? 4 : 6;
    for (let i = 0; i <= nx; i++) for (const y of [-1, 1]) add(new THREE.SphereGeometry(.035, 12, 8), bulbM, -MW / 2 - .06 + i * (MW + .12) / nx, y * (MH / 2 + .08), .03, m);
    for (let j = 1; j < ny; j++) for (const x of [-1, 1]) add(new THREE.SphereGeometry(.035, 12, 8), bulbM, x * (MW / 2 + .08), -MH / 2 - .06 + j * (MH + .12) / ny, .03, m);
    return onWall(w, 0, MY, m, .06);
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
    g.clearRect(0, 0, w, h);
    g.fillStyle = '#e8edf3'; g.font = `700 76px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    try { g.letterSpacing = '6px'; } catch (_) {}
    g.fillText('LA CABINE D’ESSAYAGE', w / 2, h / 2 + 4);
  });
  const sign = add(new THREE.PlaneGeometry(2.1, .41), new THREE.MeshBasicMaterial({ map: signT, transparent: true, toneMapped: false }), 0, 3.0, -S + .04);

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
  add(block(THREE, PW + .06, PH + .06, .04), std(C.gold, { metalness: .5, roughness: .35 }), 0, 0, -.025, panelG);
  /* legs to the floor */
  

  /* keys: slabs standing proud of the panel, drawn after it; a pool that
     each tab dresses as it needs */
  const KZ = .016;
  function makeKey() {
    const cv = document.createElement('canvas'); cv.width = 320; cv.height = 128;
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    const face = new THREE.MeshBasicMaterial({ map: t, toneMapped: false });
    const side = new THREE.MeshStandardMaterial({ color: 0xd9c2a3, roughness: .6 });
    const m = new THREE.Mesh(block(THREE, 1, 1, .022), [side, side, side, side, face, side]);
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
    try { redrawSections(); } catch (_) {}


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
     SECTIONS ON THE WALLS: a sign for each kind of thing, and for each line
     a ◀ and a ▶. Press and it changes on you at once; the mirrors show it.
     ===================================================================== */
  const R_ = (cat, label) => { const c = CATS.find(c => c[0] === cat); const r = c && c[1].find(r => r.label === label); if (!r) throw new Error('no row ' + cat + '/' + label); return r; };
  const presetRow = { kind: 'preset', label: 'Modèle', get: () => presetAt },
    PRESET_N = PRESETS.length;
  let presetAt = -1;
  const ageRow = { kind: 'opt', label: 'Âge', items: AGES, get: L => L.age, set: (L, v) => { L.age = v; } };
  /* [wall, position along it, title, face?, rows (with a short label each)] */
  const SECS = [
    [0, -1.55, '💇 Coiffure', true, [['Coiffure', R_('Cheveux', 'Coiffure')], ['Couleur', R_('Cheveux', 'Couleur')], ['Mèches', R_('Cheveux', 'Mèches')]]],
    [0, 1.55, '👀 Les yeux', true, [['Yeux', R_('Yeux', 'Forme')], ['Couleur', R_('Yeux', 'Couleur')], ['Taille', R_('Yeux', 'Taille')], ['Cils', R_('Yeux', 'Cils')]]],
    [0, -3.0, '〰️ Sourcils', true, [['Sourcils', R_('Sourcils', 'Forme')], ['Couleur', R_('Sourcils', 'Couleur')]]],
    [0, 3.0, '🙂 Visage', true, [['Forme', R_('Visage', 'Forme du visage')], ['Nez', R_('Visage', 'Nez')], ['Peau', R_('Corps', 'Peau')]]],
    [1, -1.55, '👄 Bouche', true, [['Bouche', R_('Bouche', 'Forme')], ['Expression', R_('Bouche', 'Expression')], ['Lèvres', R_('Bouche', 'Lèvres')]]],
    [1, 1.55, '😊 Joues', true, [['Rousseur', R_('Joues', 'Taches de rousseur')], ['Joues roses', R_('Joues', 'Joues roses')], ['Fossettes', R_('Joues', 'Fossettes')], ['Grain', R_('Joues', 'Grain de beauté')], ['Maquillage', R_('Joues', 'Maquillage')]]],
    [1, -3.0, '🧔 Barbe', true, [['Barbe', R_('Barbe', 'Style')], ['Couleur', R_('Barbe', 'Couleur')]]],
    [1, 3.0, '👓 Lunettes', true, [['Lunettes', R_('Lunettes', 'Lunettes')], ['Monture', R_('Lunettes', 'Monture')], ['Verres', R_('Lunettes', 'Verres')], ['Autres', R_('Lunettes', 'Autres')]]],
    [2, -1.55, '👗 Vêtements', false, [['Style', R_('Haut', 'Garçon ↔ Fille')], ['Haut', R_('Haut', 'Vêtement')], ['Couleur', R_('Couleurs', 'Couleur')], ['2e couleur', R_('Couleurs', '2e couleur')], ['Motif', R_('Motif', 'Motif')]]],
    [2, 1.55, '👖 Le bas', false, [['Le bas', R_('Haut', 'Le bas')], ['Couleur', R_('Couleurs', 'Couleur du bas')], ['Numéro', R_('Motif', 'Numéro (hockey)')]]],
    [2, -3.0, '🎩 Chapeaux', true, [['Chapeau', R_('Chapeaux', 'Chapeau')], ['Couleur', R_('Chapeaux', 'Couleur du chapeau')], ['Oreilles', R_('Chapeaux', 'Oreilles')], ['Casque', R_('Tête', 'Casque d’écoute')], ['Bandeau', R_('Tête', 'Bandeau')]]],
    [2, 3.0, '🎒 Accessoires', false, [['Au cou', R_('Accessoires', 'Au cou')], ['Sur le dos', R_('Accessoires', 'Sur le dos')], ['Couleur', R_('Accessoires', 'Couleur')], ['Compagnon', R_('Compagnon', 'Ton petit compagnon')], ['Aura', R_('Compagnon', 'Aura')]]],
    [3, -1.55, '🧍 Corps', false, [['Âge', ageRow], ['Carrure', R_('Corps', 'Carrure')], ['Épaules', R_('Corps', 'Épaules')], ['Buste', R_('Corps', 'Buste')], ['Mains', R_('Mains & nom', 'Mains')], ['Gants', R_('Mains & nom', 'Couleur des gants')]]],
    [3, -3.0, '✨ Modèles', false, [['Modèle', presetRow], ['Étiquette', R_('Mains & nom', 'Étiquette du nom')], ['Émoji', R_('Mains & nom', 'Émoji')]]],
  ];
  /* the values a line steps through */
  const valuesOf = row => {
    if (row.kind === 'preset') return [...Array(PRESET_N).keys()];
    if (row.kind === 'sw') return [...(row.first ? [null] : []), ...row.cols];
    if (row.dyn) return row.dyn(look).map(v => v[0]);
    return row.items.map((_, i) => i);
  };
  const shown = (row, v) => {
    if (row.kind === 'preset') return v < 0 ? '—' : PRESETS[v][0];
    if (row.kind === 'sw') return v == null ? row.first : null;            /* a colour is drawn as a swatch */
    if (row.dyn) { const d = row.dyn(look).find(x => x[0] === v); return d ? d[1] : TOPS[v] ? TOPS[v][1] : String(v); }
    return row.items[v] ?? String(v);
  };
  function stepRow(row, dir) {
    const vals = valuesOf(row);
    let cur = row.get(look), i = vals.findIndex(v => v === cur || (typeof v === 'string' && typeof cur === 'string' && v.toLowerCase() === cur.toLowerCase()));
    i = ((i < 0 ? (dir > 0 ? -1 : 0) : i) + dir + vals.length) % vals.length;
    const v = vals[i];
    if (row.kind === 'preset') {
      presetAt = v; const P = PRESETS[v][1];
      change(L => { for (const k in P) L[k] = typeof P[k] === 'object' && P[k] && !Array.isArray(P[k]) ? { ...(L[k] || {}), ...P[k] } : P[k]; });
    } else change(L => row.set(L, v));
  }
  /* build the boards */
  const arrowTex = dir => tex(128, 128, (g, w, h) => {
    g.fillStyle = '#1e2430'; g.fillRect(0, 0, w, h); g.lineWidth = 8; g.strokeStyle = '#4fd6ff'; g.strokeRect(4, 4, w - 8, h - 8);
    g.fillStyle = '#4fd6ff'; g.beginPath();
    if (dir < 0) { g.moveTo(84, 30); g.lineTo(40, 64); g.lineTo(84, 98); } else { g.moveTo(44, 30); g.lineTo(88, 64); g.lineTo(44, 98); }
    g.closePath(); g.fill();
  });
  const arrowL = arrowTex(-1), arrowR = arrowTex(1);
  const sideM = new THREE.MeshStandardMaterial({ color: 0x2a3240, roughness: .6 });
  const BW = 1.25, ROW = .15;
  for (const sec of SECS) {
    const [w, u, title, face, rows] = sec;
    const bh = .2 + rows.length * ROW + .04;
    const g = new THREE.Group();
    const cv = document.createElement('canvas'); cv.width = 1000; cv.height = Math.round(1000 * bh / BW);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    add(block(THREE, BW + .05, bh + .05, .03), std('#2a3240', { metalness: .4, roughness: .35 }), 0, 0, -.02, g);
    add(new THREE.PlaneGeometry(BW, bh), new THREE.MeshBasicMaterial({ map: t, toneMapped: false }), 0, 0, 0, g);
    const S2 = { face, rows, cv, t, bh, title };
    rows.forEach(([, row], i) => {
      const y = bh / 2 - .2 - ROW / 2 - i * ROW;
      for (const [dir, tx, x] of [[-1, arrowL, .02], [1, arrowR, BW / 2 - .08]]) {
        const k = new THREE.Mesh(block(THREE, .11, .11, .03), [sideM, sideM, sideM, sideM, new THREE.MeshBasicMaterial({ map: tx, toneMapped: false }), sideM]);
        k.position.set(x, y, .02); k.renderOrder = 2;
        k.userData = { hover: 0, down: 0, base: .02, sec: S2, onSelect: () => { k.userData.down = 1; click(); lastSec = S2; stepRow(row, dir); } };
        g.add(k); keys.push(k);
      }
    });
    S2.draw = () => {
      const c = cv.getContext('2d'), W = cv.width, Hh = cv.height, s = W / BW;
      c.fillStyle = '#151922'; c.fillRect(0, 0, W, Hh);
      c.fillStyle = '#e8edf3'; c.font = `800 64px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(title, W / 2, .1 * s);
      rows.forEach(([lab, row], i) => {
        const y = (.2 + ROW / 2 + i * ROW) * s;
        c.textAlign = 'left'; c.fillStyle = '#8fa0b4'; c.font = `700 44px ${FONT}`; c.fillText(lab, .05 * s, y);
        const v = row.get(look), txt = shown(row, v);
        const x0 = (BW / 2 + .02 + .07) * s, x1 = (BW - .15) * s;
        if (txt == null) { c.fillStyle = v; c.fillRect(x0, y - 30, x1 - x0, 60); c.lineWidth = 4; c.strokeStyle = 'rgba(0,0,0,.25)'; c.strokeRect(x0, y - 30, x1 - x0, 60); }
        else {
          c.textAlign = 'center'; c.fillStyle = '#e8edf3'; let f = 46; c.font = `700 ${f}px ${FONT}`;
          while (c.measureText(txt).width > x1 - x0 && f > 22) { f -= 2; c.font = `700 ${f}px ${FONT}`; }
          c.fillText(txt, (x0 + x1) / 2, y);
        }
      });
      t.needsUpdate = true;
    };
    S2.draw();
    /* every board waits under the mirror, hidden until its icon is pressed */
    g.position.set(0, .66, -S + .55); g.rotation.x = -.45; g.visible = false; group.add(g);
    S2.g = g;
    sec.S = S2;
  }
  let lastSec = null;
  const redrawSections = () => SECS.forEach(s2 => s2.S.draw());

  /* the icons, all round the mirror: press one and its board appears below */
  const ICONS = [...SECS.map(sc => ({ title: sc[2], S: sc.S })), ...(showCode() ? [{ title: '🔑 Mon code', S: null }] : [])];   /* codes: only for Ray */
  let openSec = null;
  function openBoard(it) {
    for (const sc of SECS) sc.S.g.visible = false;
    panelG.visible = false;
    openSec = it;
    if (it.S) { it.S.g.visible = true; lastSec = it.S; }
    else panelG.visible = true;
    for (const ic of icons) ic.userData.draw(ic.userData.it === it);
  }
  const icons = ICONS.map((it, i) => {
    /* left column, top row, right column */
    const n = ICONS.length, L = 5, T = n - 10;
    let x, y;
    if (i < L) { x = -MW / 2 - .42; y = MY - MH / 2 - .1 + (L - 1 - i) * (MH + .35) / (L - 1); }
    else if (i < L + T) { const j = i - L; x = -MW / 2 - .1 + j * (MW + .2) / (T - 1); y = MY + MH / 2 + .38; }
    else { const j = i - L - T; x = MW / 2 + .42; y = MY + MH / 2 + .25 - j * (MH + .35) / (L - 1); }
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 300;
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(.26, .3), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false }));
    m.position.set(x, y, -S + .06); m.renderOrder = 2;
    const [emoji, ...rest] = it.title.split(' '), name = rest.join(' ');
    m.userData = { it, hover: 0, down: 0, base: -S + .06, icon: true,
      draw(on) {
        const g = cv.getContext('2d'); g.clearRect(0, 0, 256, 300);
        g.fillStyle = on ? 'rgba(79,214,255,.22)' : 'rgba(255,255,255,.06)'; g.beginPath(); g.arc(128, 116, 104, 0, 7); g.fill();
        g.lineWidth = on ? 8 : 4; g.strokeStyle = on ? '#4fd6ff' : 'rgba(232,237,243,.35)'; g.stroke();
        g.font = '110px "Apple Color Emoji","Noto Color Emoji",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(emoji, 128, 122);
        g.fillStyle = on ? '#4fd6ff' : '#e8edf3'; let f = 40; g.font = `700 ${f}px ${FONT}`;
        while (g.measureText(name).width > 250 && f > 22) { f -= 2; g.font = `700 ${f}px ${FONT}`; }
        g.fillText(name, 128, 270); t.needsUpdate = true;
      },
      onSelect: () => { m.userData.down = 1; click(); openBoard(it); } };
    m.userData.draw(false);
    group.add(m); keys.push(m);
    return m;
  });
  openBoard(ICONS[0]);
  /* ---------------- the way out: a real door, with a green sign ----------- */
  {
    const door = new THREE.Group();
    const wood = std('#9a6a42', { roughness: .55 }), frame = std('#e9d3b8', { roughness: .6 });
    for (const [x, y, w, h] of [[-.58, 1.12, .1, 2.3], [.58, 1.12, .1, 2.3], [0, 2.3, 1.26, .12]]) add(block(THREE, w, h, .1), frame, x, y, 0, door);
    const leaf = add(block(THREE, 1.06, 2.18, .05), wood, 0, 1.09, -.01, door);
    for (const [y, h] of [[1.6, .7], [.6, .8]]) add(block(THREE, .8, h, .012), std('#8a5a36', { roughness: .5 }), 0, y, .02, door);
    add(new THREE.SphereGeometry(.04, 14, 10), std(C.gold, { metalness: .7, roughness: .25 }), .4, 1.05, .05, door);
    /* the lit sign over it */
    const signT = tex(512, 160, (g, w, h) => {
      g.fillStyle = '#17a35a'; g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, 26); g.fill();
      g.fillStyle = '#fff'; g.font = `800 92px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText('SORTIE  →', w / 2, h / 2 + 4);
    });
    add(new THREE.PlaneGeometry(.75, .235), new THREE.MeshBasicMaterial({ map: signT, toneMapped: false }), 0, 2.56, .06, door);
    { const mk = muteKey(THREE); mk.position.set(.95, 1.4, .08); door.add(mk); keys.push(mk); }
    /* the whole door is the button: point at it and press */
    const hit = add(block(THREE, 1.2, 2.3, .12), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }), 0, 1.12, .05, door);
    hit.name = 'cabine-door';
    hit.userData = { hover: 0, down: 0, base: .05, onSelect: () => { click(); leave(); } };
    keys.push(hit);
    door.userData.leaf = leaf;
    onWall(3, 2.95, 0, door, .08);
    /* a soft green glow on the floor in front of it (not on Quest 2) */
    if (!low) { const glow = add(new THREE.CircleGeometry(.6, 32), new THREE.MeshBasicMaterial({ color: '#5fe39a', transparent: true, opacity: .18, depthWrite: false }), 0, .005, .6, door); glow.rotation.x = -Math.PI / 2; }
  }

  /* your double, slowly turning on a pedestal in the right corner */
  const ped = new THREE.Group(); ped.position.set(S - 1.0, 0, -S + 1.0); group.add(ped);
  add(new THREE.CylinderGeometry(.42, .48, .32, 40), std('#0e2f33', { roughness: .25, metalness: .4 }), 0, .16, 0, ped);
  add(new THREE.TorusGeometry(.44, .012, 8, 60), new THREE.MeshBasicMaterial({ color: '#4fd6ff', toneMapped: false }), 0, .32, 0, ped).rotation.x = Math.PI / 2;
  const twin = new THREE.Group(); twin.position.y = .32; ped.add(twin);
  let twinFig = null, twinWorn = '';
  function dressTwin() {
    const j = JSON.stringify(look); if (j === twinWorn) return; twinWorn = j;
    if (twinFig) { twin.remove(twinFig.head, twinFig.body); twinFig.dispose(); }
    twinFig = buildFigure(THREE, look, { low });
    twinFig.head.position.set(0, 1.5, 0); twinFig.body.position.set(0, 1.36, 0);
    twinFig.arms(null, null);
    twin.add(twinFig.head, twinFig.body);
  }
  dressTwin();
  const muzak = makeMuzak();

  /* ---------------- each frame ---------------- */
  let t0 = 0, mirA = 0;
  function update(t, dt, hovered) {
    stage.rotation.y += dt * .25;     /* the stage turns slowly, like a shop display */
    t0 = t;
    followHead();
    /* the code kiosk stands by the door */
    if (!panelG.userData.placed) { panelG.position.set(0, .7, -S + .55); panelG.rotation.set(-.45, 0, 0); panelG.scale.setScalar(.85); panelG.userData.placed = true; }
    if (hovered && hovered.userData.sec) lastSec = hovered.userData.sec;
    /* film you only while a mirror is in front of your eyes */
    { camera.getWorldDirection(_cd); let see = false;
      for (const m of mirrors) { m.getWorldPosition(_mp); _mp.sub(camera.getWorldPosition(_cc)).normalize(); if (_mp.dot(_cd) > .7) { see = true; break; } }
      if (see) filmYou(!!(lastSec && lastSec.face)); }
    twin.rotation.y += dt * .35; dressTwin(); if (twinFig && twinFig.tick) twinFig.tick(t);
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
      if (u.icon) { m.scale.setScalar(1 + u.hover * .12 - u.down * .08); continue; }
      if (u.plaque || u.shop) continue;
      if (m.name === 'cabine-door') { m.parent.userData.leaf.material.emissive && m.parent.userData.leaf.material.emissive.setRGB(u.hover * .12, u.hover * .09, u.hover * .05); continue; }
      m.position.z = u.base + u.hover * .008 - u.down * .012;
    }
  }

  return {
    group,
    console: keys,
    update,
    arm: async () => { muzak.start(); },
    hud: 'Glisse pour regarder \u00b7 la porte verte pour sortir',
    allOff: () => { muzak.stop(); },
    /* you stand on the rug in front of the mirror, facing it */
    start: { x: 0, z: -1.2, yaw: 0 },
    floor: { w: 2 * S, d: 2 * S, margin: .35 },
    /* for a test */
    _sections: () => SECS, _mirror: tall, _vanity: vanity, _stage: stage, _keys: keys, get _look() { return look; }, _cat: i => { cat = i; drawPanel(); }, _set: (ci, ri, v) => { const row = CATS[ci][1][ri]; change(L => row.set(L, v)); }, _undo: () => { if (past.length) { future.push(snap()); setLook(JSON.parse(past.pop())); } }, _random: () => randomLook(), _self: () => fig,
  };
}

/* A wall mirror, after three's Reflector (and the lab's floor mirror in
   studio.js): a second camera mirrored in the glass renders the room into a
   texture, once per eye in a headset. It also sees layer SELF, so you meet
   your own avatar in it while your eyes never see the inside of your head. */
/* when a mirror was last looked into: that is when your own body is needed */
export const mirrorLive = { at: 0 };
export function makeMirror(THREE, renderer, w, h, scale, strength = 1, reach = 1e9) {   /* further than reach, it is only refreshed now and then */
  let turns = Math.floor(Math.random() * 12), drawn = false;
  const rt = new THREE.WebGLRenderTarget(16, 16, OLD ? { samples: 0 } : { type: THREE.HalfFloatType, samples: 4 });
  const textureMatrix = new THREE.Matrix4();
  const mat = new THREE.ShaderMaterial({
    uniforms: { tMirror: { value: rt.texture }, textureMatrix: { value: textureMatrix } },
    transparent: strength < 1, depthWrite: strength >= 1,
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
      const float strength = ${strength.toFixed(3)};
      void main() {
        vec3 c = texture2DProj(tMirror, vUv).rgb;
        gl_FragColor = vec4(c * 0.94 + vec3(0.01, 0.015, 0.02), strength);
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
    mirrorLive.at = performance.now();
    if (drawn && V.length() > reach && ++turns % 12) return; drawn = true;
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
  mesh.userData.rest = () => { drawn = false; if (rt.width > 16 || rt.height > 16) rt.setSize(16, 16); };   /* its room left: the picture, as large as the screen and four times over, goes back; it is taken again at the next look */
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

/* Shop music: soft, made up as it plays (no stream to fetch). An electric
   piano on a slow bossa, a round bass, a brush shaker and now and then a
   little tune on top, at 10% volume. */
export function makeMuzak() { return { start: () => roomRadio.start('cabine'), stop: () => roomRadio.stop() }; }   /* a real station now */
function makeMuzakOld() {
  let ac = null, out = null, timer = null, beat = 0, next = 0, on = false;
  const BPM = 126, SPB = 60 / BPM;   /* upbeat: a shop on a Saturday */
  /* Fmaj7 · Dm7 · Gm7 · C7, then Am7 · D7 · Gm7 · C7 */
  const PROG = [[53, 57, 60, 64], [50, 53, 57, 60], [55, 58, 62, 65], [48, 52, 55, 58],
                [57, 60, 64, 67], [50, 54, 57, 60], [55, 58, 62, 65], [48, 52, 55, 58]];
  const SCALE = [65, 67, 69, 72, 74, 77, 79];
  const hz = n => 440 * Math.pow(2, (n - 69) / 12);
  function epiano(n, t, len, v) {
    const o = ac.createOscillator(), m = ac.createOscillator(), mg = ac.createGain(), g = ac.createGain();
    o.type = 'sine'; m.type = 'sine';
    o.frequency.value = hz(n); m.frequency.value = hz(n) * 2; mg.gain.value = hz(n) * .9;
    mg.gain.setTargetAtTime(hz(n) * .1, t, .25);
    m.connect(mg).connect(o.frequency);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .01); g.gain.setTargetAtTime(0, t + .05, len * .45);
    o.connect(g).connect(out); o.start(t); m.start(t); o.stop(t + len * 2 + .5); m.stop(t + len * 2 + .5);
  }
  function bass(n, t, len) {
    const o = ac.createOscillator(), g = ac.createGain(), f = ac.createBiquadFilter();
    o.type = 'triangle'; o.frequency.value = hz(n - 12); f.type = 'lowpass'; f.frequency.value = 500;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.5, t + .02); g.gain.setTargetAtTime(0, t + len * .6, .12);
    o.connect(f).connect(g).connect(out); o.start(t); o.stop(t + len + .5);
  }
  let noiseBuf = null;
  function shaker(t, v) {
    if (!noiseBuf) { noiseBuf = ac.createBuffer(1, ac.sampleRate * .2, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length); }
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noiseBuf; f.type = 'highpass'; f.frequency.value = 6000; g.gain.value = v;
    s.connect(f).connect(g).connect(out); s.start(t); s.stop(t + .12);
  }
  function kick(t) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(45, t + .12);
    g.gain.setValueAtTime(.9, t); g.gain.exponentialRampToValueAtTime(.001, t + .22);
    o.connect(g).connect(out); o.start(t); o.stop(t + .25);
  }
  function clap(t) {
    if (!noiseBuf) shaker(t, 0);
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noiseBuf; f.type = 'bandpass'; f.frequency.value = 1800; f.Q.value = .8; g.gain.setValueAtTime(.35, t); g.gain.exponentialRampToValueAtTime(.001, t + .14);
    s.connect(f).connect(g).connect(out); s.start(t); s.stop(t + .16);
  }
  function tick() {
    /* written 4 s ahead: building a new look can hold the page for a moment, and the music must not stop for it */
    if (next < ac.currentTime) next = ac.currentTime + .05;
    while (next < ac.currentTime + 4) {
      { const b4 = beat % 4; kick(next); if (b4 === 1 || b4 === 3) clap(next);
        shaker(next + SPB / 4, .02); shaker(next + SPB * 3 / 4, .02);
        PROG[Math.floor(beat / 4) % PROG.length].slice(1).forEach(n => epiano(n + 12, next + SPB / 2, SPB * .4, .045));   /* off-beat stabs */
        bass(PROG[Math.floor(beat / 4) % PROG.length][0], next + SPB / 2, SPB / 2); }
      const bar = Math.floor(beat / 4) % PROG.length, b = beat % 4, ch = PROG[bar];
      if (b === 0) ch.forEach((n, i) => epiano(n, next + i * .012, SPB * 3, .09));
      if (b === 2 && Math.random() < .6) ch.slice(1).forEach(n => epiano(n, next + SPB * .5, SPB, .05));
      bass(b === 0 ? ch[0] : b === 2 ? ch[0] + 7 : ch[0], next, SPB);
      shaker(next, .05); shaker(next + SPB / 2, .03);
      if (Math.random() < .7) epiano(SCALE[Math.floor(Math.random() * SCALE.length)] + 12, next + (Math.random() < .5 ? 0 : SPB / 2), SPB, .06);
      next += SPB; beat++;
    }
  }
  return {
    start() {
      if (on) return; on = true;
      try {
        ac = ac || (globalThis.__vrlabAC || (globalThis.__vrlabAC = new (window.AudioContext || window.webkitAudioContext)()));
        if (ac.state !== 'running') ac.resume();
        out = ac.createGain(); out.gain.value = .1;                  /* 10% */
        const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3800;
        out.connect(lp).connect(ac.destination);
        next = ac.currentTime + .1; beat = 0;
        timer = setInterval(tick, 100);
      } catch (_) { on = false; }
    },
    stop() {
      on = false; clearInterval(timer); timer = null;
      if (out) { try { out.gain.setTargetAtTime(0, ac.currentTime, .2); const o = out; setTimeout(() => o.disconnect(), 800); } catch (_) {} out = null; }
    },
  };
}

/* A mirror on a wall of a room: it really reflects, you included; lighter on a phone and on a Quest 2. over: a picture with a
   see-through ground, for what is written on the glass. */
export function wallMirror(THREE, renderer, parent, { w, h, x, y, z, ry, low = false, reach = 5, over = null }) {
  /* a mirror draws the whole room a second time: on the old iPads it is a pane of silver, but for the trampolines, where seeing yourself is the game */
  const plainGlass = () => { const c = document.createElement('canvas'); c.width = 64; c.height = 64; const g = c.getContext('2d'), k = g.createLinearGradient(0, 0, 64, 64); k.addColorStop(0, '#aab6c2'); k.addColorStop(.45, '#dfe7ee'); k.addColorStop(.55, '#b4c0cb'); k.addColorStop(1, '#8794a1'); g.fillStyle = k; g.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t })); };
  /* Dec 2026: one true mirror only, the dressing room's own. Every other one (the gym's wall, the barber's, the pub's, the trampolines' giant one) is this pane of silver: a mirror drew the whole room a second time, into a picture as large as the screen */
  const m = plainGlass(); m.name = 'wall-mirror'; m.raycast = () => {}; m.position.set(x, y, z); m.rotation.y = ry; parent.add(m);
  if (over) { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: over, transparent: true, depthWrite: false })); o.raycast = () => {}; o.position.set(x + Math.sin(ry) * .006, y, z + Math.cos(ry) * .006); o.rotation.y = ry; o.renderOrder = 1; parent.add(o); m.userData.over = o; }
  return m; }
