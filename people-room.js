import { muteKey } from './room-radio.js';
/* ---------------------------------------------------------------------------
   LA CABINE — the dressing room, with real people (people/build.js).

   A square teal room like the lab. On the front wall, a tall silver mirror
   ringed with bulbs, and a real reflection in it: you, as a realistic person,
   standing where you stand and looking where you look. Around the mirror,
   icons; press one and its board opens to the mirror's right: ready-made
   people, the body sliders, skin and eyes, the face, hair, clothes, shoes,
   hats, glasses, beards. In the corner your double turns on a pedestal.

   The look (a recipe) is kept on this device ('vrlab.person'). Some things
   (the astronaut) are Ray's alone: they only show when he has his code.
   --------------------------------------------------------------------------- */
import { makePerson, disposePerson, loadPeople, loadPresets, cleanRecipe, DEFAULT_RECIPE, A as ASSETS } from './people/build.js';
import { makeMirror, makeMuzak } from './avatar-room.js';
import { makePuppet } from './people/puppet.js';

const SELF = 5;                 /* your own body: mirrors see it, your eyes do not */
const KEY = 'vrlab.person';
const FONT = '"Avenir Next", "Nunito", system-ui, -apple-system, sans-serif';
const ACC = '#4fd6ff';

export const loadRecipe = () => { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (_) { return null; } };
export const saveRecipe = r => { try { localStorage.setItem(KEY, JSON.stringify(r)); } catch (_) {} };

const HAIR_COLOURS = [['Noir', '#1d1a18'], ['Brun foncé', '#3a281d'], ['Brun', '#5e4029'], ['Auburn', '#6f3420'], ['Roux', '#9a4524'], ['Blond foncé', '#8c6c45'],
  ['Blond', '#c4a36d'], ['Blond clair', '#ddc797'], ['Gris', '#8e8a86'], ['Blanc', '#e6e3de'], ['Bleu', '#2f5fd0'], ['Turquoise', '#1f9a94'], ['Vert', '#3f9a3a'], ['Mauve', '#7a3fb8'], ['Rose', '#e05a9a'], ['Argent', '#c8ccd4']];
const FANTASY = [['Naturelle', null], ['Vert', '#5fa85a'], ['Turquoise', '#3fa3a0'], ['Bleu', '#5a7fd0'], ['Mauve', '#9a6ad0'], ['Gris', '#9a9aa2'], ['Or', '#d0a640'], ['Rouge', '#c8584a']];
const EYES = [['brown', '#5a3a22'], ['brownlight', '#8a5a2e'], ['green', '#4c7a3a'], ['bluegreen', '#3f8080'], ['blue', '#3d6fb0'], ['lightblue', '#7fb0e0'], ['deepblue', '#20407a'], ['grey', '#8a9096'], ['ice', '#cfe4f0']];
const CLOTH_COLOURS = ['#ffffff', '#1c1c22', '#8f99a6', '#e63946', '#ff5fae', '#ff9f1c', '#ffd23f', '#3fae6b', '#2ec4b6', '#3f7fd6', '#7b4bc4', '#c9a7f0'];
const FACE_FR = { noseSize: 'Nez : taille', noseWidth: 'Nez : largeur', noseLength: 'Nez : longueur', noseDepth: 'Nez : avancée', noseHump: 'Nez : bosse', noseTip: 'Nez : pointe',
  noseNostrils: 'Narines', headWidth: 'Visage : largeur', headLength: 'Visage : longueur', chinWidth: 'Menton : largeur', chinProminent: 'Menton', cheekbones: 'Pommettes',
  lips: 'Lèvres', mouthWidth: 'Bouche : largeur', eyeSize: 'Yeux : taille', earSize: 'Oreilles : taille', earWing: 'Oreilles décollées', earPointed: 'Oreilles pointues' };

export function mount({ THREE, scene, camera, renderer, low = false, click = () => {}, leave = () => {}, isRay = () => false, onRecipe = () => {}, ownHands = () => [null, null], peers = () => [] }) {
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
  const rr = (g, x, y, w, h, r) => { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); };

  /* ---------------- the room ---------------- */
  const S = 3.8, H = 3.2;
  const wallM = new THREE.MeshStandardMaterial({ color: '#1d6b72', roughness: .8 });
  [[0, -S, 0], [S, 0, -Math.PI / 2], [0, S, Math.PI], [-S, 0, Math.PI / 2]].forEach(([x, z, ry]) => {
    const w = add(new THREE.PlaneGeometry(2 * S, H), wallM, x, H / 2, z); w.rotation.y = ry;
  });
  const floor = add(new THREE.PlaneGeometry(2 * S, 2 * S), std('#0c3236', { roughness: .3, metalness: .3 }));
  floor.rotation.x = -Math.PI / 2;
  if (!low) { const fm = makeMirror(THREE, renderer, 2 * S, 2 * S, .5, .28); fm.rotation.x = -Math.PI / 2; fm.position.y = .003; group.add(fm); }
  const ceil = add(new THREE.PlaneGeometry(2 * S, 2 * S), new THREE.MeshBasicMaterial({ color: '#0a2427' }), 0, H, 0);
  ceil.rotation.x = Math.PI / 2;
  const onWall = (w, u, y, o, out = .03) => {
    const ry = [0, -Math.PI / 2, Math.PI, Math.PI / 2][w];
    const [x, z] = [[u, -S + out], [S - out, u], [-u, S - out], [-S + out, -u]][w];
    o.position.set(x, y, z); o.rotation.y = ry; group.add(o); return o;
  };
  group.add(new THREE.HemisphereLight(0xc8fff4, 0x0d2a2e, 1.5));
  {
    const pool = tex(256, 256, (g, w) => { const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.35, 'rgba(255,255,255,.4)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); });
    const beamT = tex(8, 256, (g, w, h) => { const r = g.createLinearGradient(0, 0, 0, h); r.addColorStop(0, 'rgba(255,255,255,.9)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); });
    const glow = (map, color, o) => new THREE.MeshBasicMaterial({ map, color, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
    const beamGeo = new THREE.CylinderGeometry(.06, 1, 1, 32, 1, true); beamGeo.translate(0, -.5, 0);
    for (const [x, z, tx, tz, c] of [[-2.6, -2.6, -.9, -1.6, '#4fd6ff'], [2.6, -2.6, .9, -1.6, '#5fffe0'], [-2.6, 2.4, -1, .4, '#5fffe0'], [2.6, 2.4, 1, .4, '#4fd6ff']]) {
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
    const ledM = new THREE.MeshBasicMaterial({ color: ACC, toneMapped: false });
    [[0, -S + .01, 0], [S - .01, 0, Math.PI / 2], [0, S - .01, 0], [-S + .01, 0, Math.PI / 2]].forEach(([x, z, ry]) => { const l = add(new THREE.BoxGeometry(2 * S, .012, .012), ledM, x, .02, z); l.rotation.y = ry; });
  }
  /* light on you from the mirror's side, so the mirror shows you well */
  const sun = new THREE.DirectionalLight(0xffffff, 1.6); sun.position.set(.6, 2.8, -2.2); group.add(sun);
  const fill = new THREE.DirectionalLight(0xbfe8ff, .6); fill.position.set(-2, 1.6, 1); group.add(fill);
  {
    const signT = tex(1024, 200, (g, w, h) => {
      g.fillStyle = '#e8edf3'; g.font = `700 76px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
      try { g.letterSpacing = '6px'; } catch (_) {}
      g.fillText('LA CABINE D’ESSAYAGE', w / 2, h / 2 + 4);
    });
    add(new THREE.PlaneGeometry(2.1, .41), new THREE.MeshBasicMaterial({ map: signT, transparent: true, toneMapped: false }), 0, 2.95, -S + .04);
  }

  /* ---------------- the mirror: tall, silver, bulbs all round, a real reflection ---------------- */
  const MW = 1.5, MH = 2.15, MY = 1.2;
  {
    const m = new THREE.Group();
    const silver = std('#e4e7ec', { metalness: .45, roughness: .22 });
    const bulbM = new THREE.MeshBasicMaterial({ color: '#fffaf0', toneMapped: false });
    /* each bulb wears a soft warm halo, so the ring of lights really glows */
    const hc = document.createElement('canvas'); hc.width = hc.height = 64; { const x = hc.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, 'rgba(255,244,214,1)'); gr.addColorStop(.25, 'rgba(255,224,160,.55)'); gr.addColorStop(1, 'rgba(255,200,120,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); }
    const haloM = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(hc), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
    const haloG = new THREE.PlaneGeometry(.3, .3);
    const _add = add; const addBulb = (g, mat, x, y, z, par) => { const b = _add(g, mat, x, y, z, par); const h = new THREE.Mesh(haloG, haloM); h.position.set(x, y, z + .04); h.renderOrder = 5; par.add(h); return b; };
    add(new THREE.BoxGeometry(MW + .3, MH + .3, .05), silver, 0, 0, -.03, m);
    const glass = makeMirror(THREE, renderer, MW, MH, low ? .4 : .75, 1);
    glass.position.z = .002; m.add(glass);
    const nx = low ? 5 : 8, ny = low ? 7 : 11;
    for (let i = 0; i <= nx; i++) for (const y of [-1, 1]) addBulb(new THREE.SphereGeometry(.035, 12, 8), bulbM, -MW / 2 - .06 + i * (MW + .12) / nx, y * (MH / 2 + .08), .03, m);
    for (let j = 1; j < ny; j++) for (const x of [-1, 1]) addBulb(new THREE.SphereGeometry(.035, 12, 8), bulbM, x * (MW / 2 + .08), -MH / 2 - .06 + j * (MH + .12) / ny, .03, m);
    onWall(0, 0, MY, m, .06);
  }

  /* ---------------- the door out ---------------- */
  {
    const door = new THREE.Group();
    const wood = std('#2a3a3e', { roughness: .45, metalness: .3 }), frame = std('#d9e2e6', { roughness: .5 });
    for (const [x, y, w, h] of [[-.58, 1.12, .1, 2.3], [.58, 1.12, .1, 2.3], [0, 2.3, 1.26, .12]]) add(new THREE.BoxGeometry(w, h, .1), frame, x, y, 0, door);
    const leaf = add(new THREE.BoxGeometry(1.06, 2.18, .05), wood, 0, 1.09, -.01, door);
    add(new THREE.SphereGeometry(.04, 14, 10), std('#d8b46a', { metalness: .7, roughness: .25 }), .4, 1.05, .05, door);
    const signT = tex(512, 160, (g, w, h) => {
      g.fillStyle = '#17a35a'; rr(g, 4, 4, w - 8, h - 8, 26); g.fill();
      g.fillStyle = '#fff'; g.font = `800 92px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText('SORTIE  →', w / 2, h / 2 + 4);
    });
    add(new THREE.PlaneGeometry(.75, .235), new THREE.MeshBasicMaterial({ map: signT, toneMapped: false }), 0, 2.56, .06, door);
    { const mk = muteKey(THREE); mk.position.set(.95, 1.4, .08); door.add(mk); keys.push(mk); }
    const hit = add(new THREE.BoxGeometry(1.2, 2.3, .12), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }), 0, 1.12, .05, door);
    hit.name = 'cabine-door';
    hit.userData = { hover: 0, down: 0, door: leaf, onSelect: () => { click(); leave(); } };
    keys.push(hit);
    onWall(3, 2.95, 0, door, .08);
  }

  /* ---------------- the catalogue ---------------- */
  let base = null, presets = [];
  let recipe = loadRecipe() || structuredClone(DEFAULT_RECIPE);
  const thumbs = new Map();   /* url -> Image (drawn when it arrives) */
  const thumb = url => {
    if (!thumbs.has(url)) { const im = new Image(); im.onload = () => { dirty = true; }; im.src = url; thumbs.set(url, im); }
    const im = thumbs.get(url); return im.complete && im.naturalWidth ? im : null;
  };
  const items = slot => (base ? base.index.categories[slot].items : []).filter(i => isRay() || !i.rayOnly);
  const itemThumb = it => it.thumb ? ASSETS + 'thumbs/' + it.id + '.webp' : null;

  /* the sections: [icon, title, kind] */
  const SECS = [
    { icon: '★', title: 'Prêts à porter', kind: 'presets' },
    { icon: '🧍', title: 'Corps', kind: 'body' },
    { icon: '🎨', title: 'Peau et yeux', kind: 'skin' },
    { icon: '🙂', title: 'Visage', kind: 'face' },
    { icon: '💇', title: 'Cheveux', kind: 'tiles', slot: 'hair', colours: true },
    { icon: '🦄', title: 'Enfants : robes et costumes', kind: 'tiles', slot: 'outfit', only: i => i.kid },
    { icon: '👗', title: 'Tenues', kind: 'tiles', slot: 'outfit', only: i => !i.kid },
    { icon: '👕', title: 'Hauts', kind: 'tiles', slot: 'top', tint: true },
    { icon: '👖', title: 'Bas', kind: 'tiles', slot: 'bottom', tint: true },
    { icon: '👟', title: 'Chaussures', kind: 'tiles', slot: 'shoes' },
    { icon: '🎩', title: 'Chapeaux', kind: 'tiles', slot: 'hat' },
    { icon: '👓', title: 'Lunettes', kind: 'tiles', slot: 'glasses' },
    { icon: '🧔', title: 'Barbe', kind: 'tiles', slot: 'beard', also: 'moustache' },
    { icon: '〰', title: 'Sourcils', kind: 'tiles', slot: 'eyebrows' },
    { icon: '🚀', title: 'Astronaute', kind: 'astro' },   /* Ray's alone: one press puts the whole suit on */
    { icon: '☀️', title: 'Jour ou nuit en ville', kind: 'day' },   /* the street by day or by night, for those with no Y button to press */
  ];
  const DAY_KEY = 'vrlab.ville.light', isDay = () => { try { return localStorage.getItem(DAY_KEY) !== '0'; } catch (_) { return true; } };   /* day unless the night was chosen */
  let sec = 0, page = 0;

  /* the board, to the right of the mirror */
  const BW = 1.55, BH = 1.3, CW = 1240, CH = Math.round(CW * BH / BW);
  const boardCv = document.createElement('canvas'); boardCv.width = CW; boardCv.height = CH;
  const boardT = new THREE.CanvasTexture(boardCv); boardT.colorSpace = THREE.SRGBColorSpace; boardT.anisotropy = 4;
  const boardG = new THREE.Group();
  const board = add(new THREE.PlaneGeometry(BW, BH), new THREE.MeshBasicMaterial({ map: boardT, transparent: true, toneMapped: false }), 0, 0, 0, boardG);
  board.name = 'cabine-board';
  board.userData = { hover: 0, down: 0, flat: true, onSelect: () => press() };
  keys.push(board);
  onWall(0, 2.5, 1.45, boardG, .05);
  boardG.rotation.y = -.35;   /* turned a little toward the middle of the room */
  boardG.position.z += .25;

  /* the icons, in two columns either side of the mirror */
  const iconKeys = SECS.map((s, i) => {
    const t = tex(256, 256, (g, w) => {
      g.beginPath(); g.arc(w / 2, w / 2, w / 2 - 8, 0, 7); g.fillStyle = 'rgba(6,24,28,.9)'; g.fill();
      g.lineWidth = 8; g.strokeStyle = ACC; g.stroke();
      g.font = `110px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(s.kind === 'day' ? (isDay() ? '☀️' : '🌙') : s.icon, w / 2, w / 2 + 8);
    });
    /* the day key shows what the street is set to: a sun or a moon */
    const other = s.kind !== 'day' ? null : tex(256, 256, (g, w) => { g.beginPath(); g.arc(w / 2, w / 2, w / 2 - 8, 0, 7); g.fillStyle = 'rgba(6,24,28,.9)'; g.fill(); g.lineWidth = 8; g.strokeStyle = ACC; g.stroke(); g.font = `110px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(isDay() ? '🌙' : '☀️', w / 2, w / 2 + 8); });
    /* a round key standing proud of the wall, its picture on its face */
    const m = new THREE.Mesh(new THREE.CylinderGeometry(.11, .11, .035, 40), std('#0d2a30', { roughness: .4, metalness: .3 }));
    m.rotation.x = Math.PI / 2;
    const faceM = new THREE.Mesh(new THREE.CircleGeometry(.105, 40), new THREE.MeshBasicMaterial({ map: t, toneMapped: false }));
    faceM.rotation.x = -Math.PI / 2; faceM.position.y = .0185; m.add(faceM);
    m.userData.face = faceM;
    const left = i < 8, row = left ? i : i - 8;
    const g = new THREE.Group(); g.add(m);
    onWall(0, (left ? -1 : 1) * (MW / 2 + .42), 2.2 - row * .27, g, .06);
    m.userData = { hover: 0, down: 0, icon: true, face: faceM, onSelect: () => {
      m.userData.down = 1; click(); picker = null;
      if (s.kind === 'astro') { wearAstronaut(); return; }
      if (s.kind === 'day') { try { localStorage.setItem(DAY_KEY, isDay() ? '0' : '1'); } catch (_) {} const mp = faceM.material.map; faceM.material.map = faceM.userData.other; faceM.userData.other = mp; faceM.material.needsUpdate = true; return; }
      sec = i; page = 0; dirty = true; } };
    if (other) faceM.userData.other = other;
    if (s.kind === 'astro') { g.visible = false; m.userData.rayOnly = g; }
    m.name = 'icon-' + i;
    keys.push(m);
    return m;
  });
  /* the label under each icon is drawn on the board's title; the active one glows */

  /* ---------------- drawing the board ---------------- */
  let dirty = true, hits = [], building = false, slider = null;
  function draw() {
    const g = boardCv.getContext('2d');
    hits = [];
    g.clearRect(0, 0, CW, CH);
    rr(g, 6, 6, CW - 12, CH - 12, 36); g.fillStyle = 'rgba(5,20,24,.92)'; g.fill();
    g.lineWidth = 5; g.strokeStyle = 'rgba(79,214,255,.55)'; g.stroke();
    const s = SECS[sec];
    g.fillStyle = '#e8fbff'; g.font = `700 54px ${FONT}`; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    g.fillText(s.icon + '  ' + s.title, 44, 86);
    if (building) { g.fillStyle = ACC; g.font = `600 34px ${FONT}`; g.textAlign = 'right'; g.fillText('Je t’habille…', CW - 44, 84); }
    if (!base) { g.fillStyle = '#9fc4cc'; g.font = `500 40px ${FONT}`; g.textAlign = 'left'; g.fillText('Je prépare la cabine…', 44, 200); boardT.needsUpdate = true; return; }
    if (picker) { g.clearRect(30, 30, CW - 60, 80); drawPicker(g); boardT.needsUpdate = true; return; }
    if (s.kind === 'presets') tiles(g, presets.map(p => ({ id: p.id, label: p.label, img: ASSETS + 'presets/' + p.id + '.webp', on: false, pick: () => pickPreset(p) })), 130);
    else if (s.kind === 'body') sliders(g, [
      ['Homme  ↔  Femme', 0, 1, () => 1 - recipe.body.gender, v => { recipe.body.gender = 1 - v; }],
      ['Âge', 0.1, 1, () => recipe.body.age, v => { recipe.body.age = v; }],   /* 11 years and up */
      ['Poids', 0, 1, () => recipe.body.weight, v => { recipe.body.weight = v; }],
      ['Muscles', 0, 1, () => recipe.body.muscle, v => { recipe.body.muscle = v; }],
      ['Taille', .85, 1.15, () => recipe.height ?? 1, v => { recipe.height = v; }],
    ], 150);
    else if (s.kind === 'skin') {
      let y = sliders(g, [['Teint  clair  ↔  foncé', 0, 1, () => recipe.skin.tone, v => { recipe.skin.tone = v; }]], 150);
      y = swatches(g, 'Peau de fantaisie', [...FANTASY.map(([n, c]) => ({ c, label: n, on: (recipe.skin.color || null) === c, pick: () => { recipe.skin.color = c; } })), rainbow('Couleur de peau', () => recipe.skin.color, c => { recipe.skin.color = c; })], y + 10);
      swatches(g, 'Yeux', EYES.map(([n, c]) => ({ c, on: recipe.eyes === n, pick: () => { recipe.eyes = n; } })), y + 10);
    }
    else if (s.kind === 'face') {
      const mods = base.modifiers || [];
      const per = 6, pages = Math.ceil(mods.length / per); page = Math.min(page, pages - 1);
      sliders(g, mods.slice(page * per, page * per + per).map(m => [FACE_FR[m.id] || m.label, -1, 1, () => (recipe.face || {})[m.id] ?? 0, v => { recipe.face = { ...(recipe.face || {}), [m.id]: Math.abs(v) < .04 ? 0 : v }; }]), 150);
      pager(g, pages);
    }
    else if (s.kind === 'tiles') {
      const list = [];
      const cat = base.index.categories[s.slot];
      if (cat.none !== null && cat.none !== undefined && s.slot !== 'outfit') list.push({ id: null, label: cat.none || 'Aucun', img: null, on: !current(s.slot), pick: () => setSlot(s.slot, null) });
      for (const it of items(s.slot).filter(s.only || (() => true))) list.push({ id: it.id, label: it.label, icon: it.icon, img: itemThumb(it), on: current(s.slot) === it.id, pick: () => setSlot(s.slot, it.id) });
      if (s.also) for (const it of items(s.also)) list.push({ id: it.id, label: it.label, img: itemThumb(it), on: current(s.also) === it.id, pick: () => setSlot(s.also, current(s.also) === it.id ? null : it.id) });
      let y = 130;
      if (s.colours) y = swatches(g, null, [...HAIR_COLOURS.map(([n, c]) => ({ c, on: recipe.hair.color === c, pick: () => { recipe.hair.color = c; } })), rainbow('Couleur des cheveux', () => recipe.hair.color, c => { recipe.hair.color = c; })], y - 10, 40);
      if (s.tint) { const cs = recipe.colors || (recipe.colors = {}), set = c => { recipe.colors = { ...recipe.colors, [s.slot]: c }; };
        y = swatches(g, null, [{ c: null, on: !cs[s.slot], pick: () => set(null) }, ...CLOTH_COLOURS.map(c => ({ c, on: cs[s.slot] === c, pick: () => set(c) })), rainbow('Couleur du vêtement', () => cs[s.slot], set)], y - 10, 40); }
      tiles(g, list, y);
    }
    boardT.needsUpdate = true;
  }
  /* the gradient colour chooser: any colour at all (hue across, light to dark down) */
  let picker = null, area = null;
  const rainbow = (title, get, set) => ({ rainbow: true, on: false, pick: () => { picker = { title, get, set }; } });
  const hsl = (h, s, l) => { const a = s * Math.min(l, 1 - l), f = n => { const k = (n + h / 30) % 12; return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0'); }; return '#' + f(0) + f(8) + f(4); };
  function drawPicker(g) {
    g.fillStyle = '#e8fbff'; g.font = `700 54px ${FONT}`; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillText('🌈  ' + picker.title, 44, 86);
    const x0 = 44, y0 = 130, w = CW - 88, h = CH - y0 - 140, N = 72;
    for (let i = 0; i < N; i++) {
      const lg = g.createLinearGradient(0, y0, 0, y0 + h);
      lg.addColorStop(0, '#fff'); lg.addColorStop(.5, `hsl(${i / N * 360},90%,50%)`); lg.addColorStop(1, '#000');
      g.fillStyle = lg; g.fillRect(x0 + i * w / N, y0, w / N + 1, h);
    }
    g.lineWidth = 4; g.strokeStyle = 'rgba(255,255,255,.6)'; g.strokeRect(x0, y0, w, h);
    hits.push({ x: x0, y: y0, w, h, area: { x0, y0, w, h } });
    const cur = picker.get();
    g.beginPath(); g.arc(CW / 2 - 200, CH - 70, 44, 0, 7); g.fillStyle = cur || '#888'; g.fill(); g.lineWidth = 5; g.strokeStyle = '#fff'; g.stroke();
    const bx = CW / 2 - 100, by = CH - 108, bw = 300, bh = 76;
    rr(g, bx, by, bw, bh, 38); g.fillStyle = ACC; g.fill();
    g.fillStyle = '#04222a'; g.font = `800 40px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('C’est bon ✓', bx + bw / 2, by + bh / 2 + 2);
    hits.push({ x: bx, y: by, w: bw, h: bh, pick: () => { picker = null; }, nav: true });
  }
  function pickAt(p) {
    const fx = Math.min(.999, Math.max(0, (p.x - area.x0) / area.w)), fy = Math.min(1, Math.max(0, (p.y - area.y0) / area.h));
    picker.set(hsl(fx * 360, .9, 1 - fy)); dirty = true; changed();
  }
  function current(slot) { return slot === 'hair' ? recipe.hair.style : recipe[slot]; }
  function setSlot(slot, id) {
    if (slot === 'hair') recipe.hair.style = id;
    else recipe[slot] = id;
    if (slot === 'outfit' && id) { recipe.top = null; recipe.bottom = null; }
    if ((slot === 'top' || slot === 'bottom') && id) {
      recipe.outfit = null;
      recipe.top ??= base.index.categories.top.items[0].id;
      recipe.bottom ??= base.index.categories.bottom.items[0].id;
    }
  }
  function tiles(g, list, y0) {
    const cols = 4, rows = y0 > 200 ? 2 : 3, per = cols * rows, pages = Math.max(1, Math.ceil(list.length / per));
    page = Math.min(page, pages - 1);
    const tw = (CW - 88 - (cols - 1) * 20) / cols, th = Math.min(250, (CH - y0 - 130 - (rows - 1) * 18) / rows);
    list.slice(page * per, page * per + per).forEach((it, i) => {
      const x = 44 + (i % cols) * (tw + 20), y = y0 + Math.floor(i / cols) * (th + 18);
      rr(g, x, y, tw, th, 22); g.fillStyle = it.on ? 'rgba(79,214,255,.22)' : 'rgba(255,255,255,.06)'; g.fill();
      g.lineWidth = it.on ? 7 : 2; g.strokeStyle = it.on ? ACC : 'rgba(160,230,255,.25)'; g.stroke();
      const im = it.img ? thumb(it.img) : null;
      if (im) {
        const s = Math.min((tw - 20) / im.naturalWidth, (th - 58) / im.naturalHeight);
        g.drawImage(im, x + (tw - im.naturalWidth * s) / 2, y + 10, im.naturalWidth * s, im.naturalHeight * s);
      } else if (!it.img) { g.fillStyle = '#6f9aa3'; g.font = `600 64px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(it.id === null ? '∅' : (it.icon || '✦'), x + tw / 2, y + (th - 46) / 2); }
      g.fillStyle = '#e8fbff'; g.font = `600 26px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
      g.fillText(fit(g, it.label, tw - 16), x + tw / 2, y + th - 16);
      hits.push({ x, y, w: tw, h: th, pick: it.pick });
    });
    pager(g, pages);
  }
  function pager(g, pages) {
    if (pages <= 1) return;
    const y = CH - 96, w = 150, h = 68;
    for (const [x, d, label] of [[44, -1, '◀'], [CW - 44 - w, 1, '▶']]) {
      rr(g, x, y, w, h, 34); g.fillStyle = 'rgba(79,214,255,.16)'; g.fill(); g.lineWidth = 3; g.strokeStyle = ACC; g.stroke();
      g.fillStyle = '#fff'; g.font = `700 40px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(label, x + w / 2, y + h / 2 + 2);
      hits.push({ x, y, w, h, pick: () => { page = (page + d + pages) % pages; }, nav: true });
    }
    g.fillStyle = '#9fc4cc'; g.font = `600 32px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText((page + 1) + ' / ' + pages, CW / 2, y + h / 2);
  }
  function sliders(g, rows, y0) {
    let y = y0;
    for (const [label, lo, hi, get, set] of rows) {
      g.fillStyle = '#e8fbff'; g.font = `600 34px ${FONT}`; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillText(label, 44, y + 30);
      const tx = 44, tw = CW - 88, ty = y + 62, v = (get() - lo) / (hi - lo);
      rr(g, tx, ty, tw, 16, 8); g.fillStyle = 'rgba(160,230,255,.18)'; g.fill();
      rr(g, tx, ty, tw * Math.min(1, Math.max(0, v)), 16, 8); g.fillStyle = ACC; g.fill();
      g.beginPath(); g.arc(tx + tw * v, ty + 8, 24, 0, 7); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 5; g.strokeStyle = ACC; g.stroke();
      hits.push({ x: tx - 20, y: ty - 30, w: tw + 40, h: 76, slide: { tx, tw, lo, hi, set } });
      y += 120;
    }
    return y;
  }
  function swatches(g, title, list, y0, r = 40) {
    let y = y0;
    if (title) { g.fillStyle = '#e8fbff'; g.font = `600 34px ${FONT}`; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillText(title, 44, y + 34); y += 50; }
    const step = r * 2 + 18, perRow = Math.floor((CW - 88) / step);
    list.forEach((s, i) => {
      const x = 44 + r + (i % perRow) * step, cy = y + r + Math.floor(i / perRow) * step;
      g.beginPath(); g.arc(x, cy, r, 0, 7);
      if (s.rainbow) { const cg = g.createConicGradient(0, x, cy); for (let k = 0; k <= 6; k++) cg.addColorStop(k / 6, `hsl(${k * 60},90%,55%)`); g.fillStyle = cg; g.fill(); }
      else if (s.c) { g.fillStyle = s.c; g.fill(); } else { g.fillStyle = '#d9b49a'; g.fill(); g.fillStyle = '#5a3a2a'; g.font = `700 ${r}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('N', x, cy + 2); }
      g.lineWidth = s.on ? 8 : 3; g.strokeStyle = s.on ? '#fff' : 'rgba(255,255,255,.3)'; g.stroke();
      hits.push({ x: x - r, y: cy - r, w: 2 * r, h: 2 * r, pick: s.pick, nav: s.rainbow });
    });
    return y + Math.ceil(list.length / perRow) * step;
  }
  const fit = (g, s, w) => { s = String(s ?? ''); if (g.measureText(s).width <= w) return s; while (s.length > 1 && g.measureText(s + '…').width > w) s = s.slice(0, -1); return s + '…'; };

  /* where on the board the pointer is, in canvas pixels */
  let lastRay = null;
  function boardPx(ray) {
    if (!ray) return null;
    const h = ray.intersectObject(board, false)[0];
    if (!h || !h.uv) return null;
    return { x: h.uv.x * CW, y: (1 - h.uv.y) * CH };
  }
  let pressedAt = 0;
  function press() {
    const now = performance.now(); if (now - pressedAt < 250) return;   /* one press, however it reached us */
    const p = boardPx(lastRay); if (!p) return;
    pressedAt = now;
    const h = hits.find(b => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
    if (!h) return;
    click();
    if (h.area) { area = h.area; pickAt(p); return; }
    if (h.slide) { slider = h.slide; slideTo(p.x); return; }
    h.pick();
    dirty = true;
    if (!h.nav) changed();
  }
  function slideTo(x) {
    const v = Math.min(1, Math.max(0, (x - slider.tx) / slider.tw));
    slider.set(slider.lo + v * (slider.hi - slider.lo));
    dirty = true; changed();
  }
  async function wearAstronaut() {
    if (!isRay()) return;
    const p = (await loadPresets({ ray: true })).find(x => x.id === 'astronaut');
    if (p) { pickPreset(p); dirty = true; changed(); }
  }
  function pickPreset(p) {
    const keepHeight = recipe.height;
    recipe = structuredClone(p.recipe); recipe.height = keepHeight ?? 1;
  }

  /* ---------------- you (in the mirror) and your double ---------------- */
  const selfG = new THREE.Group(); group.add(selfG);
  const twinPed = new THREE.Group(); twinPed.position.set(S - 1.0, 0, -S + 1.0); group.add(twinPed);
  add(new THREE.CylinderGeometry(.42, .48, .32, 40), std('#0e2f33', { roughness: .25, metalness: .4 }), 0, .16, 0, twinPed);
  add(new THREE.TorusGeometry(.44, .012, 8, 60), new THREE.MeshBasicMaterial({ color: ACC, toneMapped: false }), 0, .32, 0, twinPed).rotation.x = Math.PI / 2;
  const twinG = new THREE.Group(); twinG.position.y = .32; twinPed.add(twinG);
  let me = null, twin = null, job = 0, buildTimer = 0;
  const relax = vrm => {
    for (const [b, r] of Object.entries({ leftUpperArm: [0, 0, -1.2], rightUpperArm: [0, 0, 1.2], leftLowerArm: [0, -.15, 0], rightLowerArm: [0, .15, 0] }))
      vrm.humanoid.getNormalizedBoneNode(b)?.rotation.set(...r);
  };
  async function rebuild() {
    const my = ++job;
    building = true; dirty = true;
    try {
      const clean = await cleanRecipe(recipe, { ray: isRay() });
      const opts = { ray: isRay(), texSize: low ? 512 : 1024 };
      const [a, b] = await Promise.all([makePerson(clean, opts), low ? null : makePerson(clean, opts)]);   /* no double on Quest 2 */
      if (my !== job) { disposePerson(a); if (b) disposePerson(b); return; }
      if (me) { selfG.remove(me.scene); disposePerson(me); }
      if (twin) { twinG.remove(twin.scene); disposePerson(twin); }
      me = a; twin = b;
      if (twin) relax(twin);
      me.scene.traverse(o => o.layers.set(SELF));
      if (low) twinPed.visible = false;
      selfG.add(me.scene); if (twin) twinG.add(twin.scene);
    } catch (e) { console.warn('cabine: could not build', e); }
    if (my === job) { building = false; dirty = true; }
  }
  function changed() {
    saveRecipe(recipe); onRecipe(recipe);
    clearTimeout(buildTimer); buildTimer = setTimeout(rebuild, 450);
  }

  /* your body stands where you stand, turns with you, looks where you look, and its arms follow your hands */
  const _hp = new THREE.Vector3(), _hq = new THREE.Quaternion(), _gq = new THREE.Quaternion(), _gi = new THREE.Matrix4();
  let puppet = null;
  function follow(dt) {
    if (!me) return;
    if (!puppet || puppet.vrm !== me) puppet = makePuppet(me);
    camera.updateMatrixWorld(); camera.getWorldPosition(_hp); camera.getWorldQuaternion(_hq);
    group.updateMatrixWorld(); _gi.copy(group.matrixWorld).invert(); _hp.applyMatrix4(_gi);
    group.getWorldQuaternion(_gq); _hq.premultiply(_gq.invert());
    const w = ownHands().map(h => h && h.visible ? h.localToWorld(new THREE.Vector3(0, 0, .09)) : null);
    puppet.drive(_hp, _hq, w[0], w[1], dt);
  }

  /* ---------------- the others, each in a dressing room of their own ----------------
     Nobody else ever stands in your room. Framed on the left wall hangs a picture
     of each friend who is in their own dressing room right now, wearing what they
     have on at this moment (you still hear and talk to each other). */
  const pScene = new THREE.Scene(); pScene.background = new THREE.Color('#1d6b72');
  pScene.add(new THREE.HemisphereLight(0xffffff, 0x35555a, 1.7));
  { const l = new THREE.DirectionalLight(0xffffff, 2.2); l.position.set(1, 3, 2.5); pScene.add(l); }
  const pCam = new THREE.PerspectiveCamera(30, .6, .05, 20); pCam.position.set(0, 1.0, 3.9); pCam.lookAt(0, .92, 0);
  const frames = [0, 1, 2, 3].map(i => {
    const g = new THREE.Group();
    const rt = new THREE.WebGLRenderTarget(low ? 192 : 384, low ? 320 : 640);
    add(new THREE.BoxGeometry(.98, 1.78, .04), std('#e4e7ec', { metalness: .45, roughness: .25 }), 0, 0, -.02, g);
    add(new THREE.PlaneGeometry(.9, 1.5), new THREE.MeshBasicMaterial({ map: rt.texture, toneMapped: false }), 0, .1, .003, g);
    const cv = document.createElement('canvas'); cv.width = 450; cv.height = 90;
    const lt = new THREE.CanvasTexture(cv); lt.colorSpace = THREE.SRGBColorSpace;
    add(new THREE.PlaneGeometry(.9, .18), new THREE.MeshBasicMaterial({ map: lt, toneMapped: false }), 0, -.76, .003, g);
    g.visible = false;
    onWall(3, -2.5 + i * 1.15, 1.5, g, .05);
    return { g, rt, cv, lt, key: '', job: 0, ready: null };
  });
  let peerClock = 0;
  function syncPeers() {
    const list = peers().slice(0, frames.length);
    frames.forEach((f, i) => {
      const p = list[i];
      f.g.visible = !!p;
      if (!p) { f.key = ''; return; }
      const rec = p.look && p.look.person, key = p.id + '|' + p.name + '|' + (rec ? JSON.stringify(rec) : '');
      if (key === f.key) return;
      f.key = key;
      const c = f.cv.getContext('2d'); c.fillStyle = '#0a2427'; c.fillRect(0, 0, 450, 90);
      c.fillStyle = '#e8fbff'; c.font = `700 44px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(fit(c, p.name || '…', 420), 225, 48); f.lt.needsUpdate = true;
      const my = ++f.job;
      makePerson(rec || DEFAULT_RECIPE, { ray: /^ray$/i.test(String(p.name || '').trim()), texSize: 512 })
        .then(v => { if (my === f.job) f.ready = v; else disposePerson(v); }).catch(() => {});
    });
  }
  function paintPortraits() {
    for (const f of frames) {
      if (!f.ready) continue;
      const v = f.ready; f.ready = null;
      relax(v); v.update(0); pScene.add(v.scene);
      const prevRT = renderer.getRenderTarget(), prevXR = renderer.xr.enabled;
      renderer.xr.enabled = false; renderer.setRenderTarget(f.rt); renderer.clear(); renderer.render(pScene, pCam);
      renderer.xr.enabled = prevXR; renderer.setRenderTarget(prevRT);
      pScene.remove(v.scene); disposePerson(v);
    }
  }

  /* ---------------- each frame ---------------- */
  const muzak = makeMuzak();
  let blinkAt = 2, blink = -1, tt = 0, wasHeld = false;
  function update(t, dt, hovered, ray, held) {
    lastRay = ray || lastRay;
    tt += dt;
    /* a finger on a phone is a pen here: its touch lands as 'held' with no select, so a press starts on the rising edge */
    if (held && !wasHeld && boardPx(ray)) press();
    wasHeld = held;
    if (area) { if (!held || !picker) area = null; else { const p = boardPx(ray); if (p) pickAt(p); } }
    if (slider) { if (!held) slider = null; else { const p = boardPx(ray); if (p) slideTo(p.x); } }
    follow(dt);
    if ((peerClock += dt) > 1) { peerClock = 0; syncPeers(); }
    paintPortraits();
    if (twin) twinG.rotation.y += dt * .35;
    for (const v of [twin]) {
      if (!v) continue;
      const em = v.expressionManager;
      if (em) { if (tt > blinkAt) { blink = tt; blinkAt = tt + 2 + Math.random() * 4; } em.setValue('blink', blink >= 0 && tt - blink < .15 ? 1 : 0); }
      v.update(dt);
    }
    if (dirty) { dirty = false; draw(); }
    const k = Math.min(1, dt * 12);
    for (const m of keys) {
      const u = m.userData;
      u.hover += ((hovered === m ? 1 : 0) - u.hover) * k;
      u.down = Math.max(0, u.down - dt * 6);
      if (u.rayOnly) u.rayOnly.visible = isRay();
      if (u.icon) {
        const on = iconKeys[sec] === m;
        m.scale.setScalar(1 + u.hover * .12 - u.down * .08 + (on ? .1 : 0));
        m.position.z = .02 + u.hover * .02 + (on ? .02 : 0);
        m.material.emissive.set(on ? 0x0c4a55 : 0x000000);
      } else if (u.door) u.door.material.emissive.setRGB(u.hover * .12, u.hover * .09, u.hover * .05);
    }
  }

  /* the catalogue arrives in the background */
  (async () => {
    base = await loadPeople();
    presets = await loadPresets({ ray: isRay() });
    recipe = await cleanRecipe(recipe, { ray: isRay() });
    dirty = true;
    rebuild();
  })().catch(e => console.warn('cabine: catalogue', e));

  return {
    group,
    console: keys,
    update,
    arm: async () => {
      muzak.start();
      bodyYaw = null;
      if (base) { presets = await loadPresets({ ray: isRay() }); const c = await cleanRecipe(recipe, { ray: isRay() }); if (JSON.stringify(c) !== JSON.stringify(recipe)) { recipe = c; rebuild(); } dirty = true; }
    },
    allOff: () => { muzak.stop(); slider = null; },
    hud: 'Choisis une icône près du miroir · la porte verte pour sortir',
    start: { x: 0, z: -1.0, yaw: 0 },
    floor: { w: 2 * S, d: 2 * S, margin: .35 },
    /* the board takes the trigger: sliders drag, nothing teleports */
    drawsAt: r => !!boardPx(r),
    /* for tests */
    get _recipe() { return recipe; }, _sec: i => { sec = i; page = 0; dirty = true; }, get _me() { return me; }, get _twin() { return twin; }, _board: board, _hits: () => hits,
    _pick: (i) => { const h = hits[i]; if (h && h.pick) { h.pick(); dirty = true; changed(); } }, get _building() { return building; },
  };
}
