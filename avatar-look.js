/* =========================================================================
   AVATAR LOOK — what a visitor looks like, and the figure built from it.
   =========================================================================

   A look is a small plain object (about 1 KB as JSON) that travels once
   when somebody joins or changes it, and is saved on the Mac mini behind
   a secret code. Everything in it is checked by normalizeLook(), because
   it arrives from other people: unknown keys are dropped, numbers are
   clamped, colours must be #rrggbb.

   buildFigure() turns a look into two groups:
     head  rides the headset (origin = the centre of the head, face to -Z)
     body  hangs under it, upright (origin = the top of the chest)
   Upper body only, like Meta's own avatars. Hands stay the Quest-style
   hands from avatars.js.

   Everything is made from simple shapes in code: nothing to download.
   ========================================================================= */

/* ---------------------------------------------------------------- catalog
   Each option: [id, French label, params]. The dressing room shows the
   labels; the builder reads the params. Index 0 is the default.          */

export const SKINS = ['#f6d5c0', '#f1c6a6', '#e9b690', '#dfa57c', '#d3956a', '#c4845a', '#b4744c', '#a06341',
  '#8c5537', '#78482e', '#653c26', '#53311f', '#442818', '#382013', '#f9dccf', '#e7b4a0'];
export const FANTASY_SKINS = ['#8fb8ff', '#8fdcae', '#c7a6ff', '#c9d1d9'];
export const EYE_COLOURS = ['#3b2416', '#6b4226', '#8a6a2e', '#b5762a', '#4f7d3a', '#6f8a6a', '#3f74b8',
  '#7fb0e0', '#8d97a3', '#7b5aa6', '#151515', '#2f8f8a', '#c0392b', '#d4a72c'];
export const HAIR_COLOURS = ['#2a1a12', '#3d2618', '#5a3a22', '#7a5030', '#a0703e', '#c89a5a', '#e2c27e', '#f2dfa6',
  '#b0402a', '#d2693a', '#e8e4dc', '#8a8a8a', '#151515', '#3f7fe0', '#e05a9a', '#8b5cf6', '#2fb3a0', '#f0c419'];
export const CLOTH_COLOURS = ['#e0453a', '#f08a24', '#f2c33a', '#7cc35a', '#2e9e6a', '#2fb3c8', '#3a7be0', '#5a4fd8',
  '#9b5ad6', '#e05a9a', '#f4f1ea', '#c9c4ba', '#7a7f88', '#33373e', '#16181c', '#8a5a3a', '#c8a27a', '#1f3a68'];

export const FACES = [
  ['rond', 'Rond', { sx: 1, sy: 1.02, jaw: 0, top: 0, chin: 0 }],
  ['ovale', 'Ovale', { sx: .95, sy: 1.08, jaw: .06, top: 0, chin: .04 }],
  ['long', 'Long', { sx: .92, sy: 1.14, jaw: .05, top: 0, chin: .02 }],
  ['carre', 'Carré', { sx: 1.04, sy: 1.0, jaw: -.08, top: -.04, chin: 0 }],
  ['coeur', 'Cœur', { sx: 1.0, sy: 1.04, jaw: .16, top: -.04, chin: .08 }],
  ['large', 'Large', { sx: 1.09, sy: .98, jaw: .02, top: 0, chin: 0 }],
  ['diamant', 'Diamant', { sx: 1.0, sy: 1.06, jaw: .12, top: .1, chin: .06 }],
  ['poire', 'Poire', { sx: 1.0, sy: 1.02, jaw: -.1, top: .1, chin: 0 }],
];
export const EYES = [
  ['rond', 'Ronds', { w: 1, h: 1, lid: 0, tilt: 0 }],
  ['amande', 'Amande', { w: 1.15, h: .8, lid: .18, tilt: .12 }],
  ['grands', 'Grands', { w: 1.2, h: 1.25, lid: 0, tilt: 0, glint: 1.4 }],
  ['petits', 'Petits', { w: .8, h: .8, lid: 0, tilt: 0 }],
  ['endormis', 'Endormis', { w: 1.05, h: .9, lid: .5, tilt: 0 }],
  ['joyeux', 'Joyeux', { happy: 1 }],
  ['coquins', 'Coquins', { w: 1, h: 1, lid: .32, tilt: -.1 }],
  ['petillants', 'Pétillants', { w: 1.1, h: 1.1, lid: 0, tilt: 0, glint: 2 }],
  ['tombants', 'Tombants', { w: 1.05, h: .95, lid: .2, tilt: -.25 }],
  ['chat', 'De chat', { w: 1.15, h: .85, lid: .12, tilt: .32 }],
];
export const BROWS = [
  ['doux', 'Doux', { len: 1, th: 1, arch: .35, tilt: 0 }],
  ['fins', 'Fins', { len: 1, th: .6, arch: .3, tilt: 0 }],
  ['epais', 'Épais', { len: 1.05, th: 1.6, arch: .2, tilt: 0 }],
  ['arques', 'Arqués', { len: 1, th: 1, arch: .8, tilt: .05 }],
  ['droits', 'Droits', { len: 1.05, th: 1.1, arch: 0, tilt: 0 }],
  ['fronces', 'Froncés', { len: .95, th: 1.2, arch: .1, tilt: -.35 }],
  ['surpris', 'Surpris', { len: .95, th: 1, arch: .9, tilt: .1, up: .008 }],
  ['touffus', 'Touffus', { len: .85, th: 2, arch: .15, tilt: 0 }],
  ['pointe', 'En pointe', { len: 1, th: 1, arch: 1.2, tilt: .15 }],
  ['aucun', 'Aucun', { none: 1 }],
];
export const NOSES = [
  ['bouton', 'Bouton', { k: 'ball', s: 1 }],
  ['petit', 'Petit', { k: 'ball', s: .75 }],
  ['rond', 'Rond', { k: 'ball', s: 1.35 }],
  ['long', 'Long', { k: 'long', s: 1 }],
  ['large', 'Large', { k: 'wide', s: 1 }],
  ['pointu', 'Pointu', { k: 'cone', s: 1 }],
  ['retrousse', 'Retroussé', { k: 'snub', s: 1 }],
  ['fin', 'Fin', { k: 'long', s: .75 }],
];
export const MOUTHS = [
  ['normale', 'Normale', { w: 1, th: 1 }],
  ['fine', 'Fine', { w: 1, th: .6 }],
  ['pleine', 'Pleine', { w: 1, th: 1.7 }],
  ['large', 'Large', { w: 1.3, th: 1 }],
  ['petite', 'Petite', { w: .7, th: 1 }],
  ['coeur', 'Cœur', { w: .85, th: 1.5 }],
  ['douce', 'Douce', { w: .9, th: 1.2 }],
  ['grande', 'Grande', { w: 1.45, th: 1.2 }],
];
export const EXPRESSIONS = [
  ['sourire', 'Sourire'], ['rire', 'Grand sourire'], ['calme', 'Calme'],
  ['surpris', 'Surpris'], ['coquin', 'Coquin'], ['endormi', 'Endormi'],
];
export const HAIRS = [
  ['court', 'Court', { cap: .34, back: .7, side: .5, r: 1.075 }],
  ['ras', 'Rasé', { cap: .3, back: .58, side: .48, r: 1.03 }],
  ['raie', 'Raie de côté', { cap: .32, back: .7, side: .52, r: 1.08, fringe: 'side' }],
  ['frange', 'Frange', { cap: .3, back: .64, side: .56, r: 1.08, fringe: 'full' }],
  ['bouclé', 'Bouclé', { cap: .33, back: .64, side: .55, r: 1.07, curls: 1 }],
  ['afro', 'Afro', { cap: .33, back: .64, side: .55, r: 1.07, puff: 1 }],
  ['carre', 'Carré', { cap: .3, back: .78, side: .74, r: 1.1, fringe: 'full' }],
  ['long', 'Long', { cap: .32, back: .8, side: .74, r: 1.09, long: 1 }],
  ['queue', 'Queue de cheval', { cap: .32, back: .72, side: .55, r: 1.075, tail: 1 }],
  ['couettes', 'Couettes', { cap: .32, back: .72, side: .55, r: 1.075, pig: 1 }],
  ['chignon', 'Chignon', { cap: .32, back: .72, side: .55, r: 1.075, bun: 1 }],
  ['deux-chignons', 'Deux chignons', { cap: .32, back: .72, side: .55, r: 1.075, buns: 1 }],
  ['tresses', 'Tresses', { cap: .32, back: .68, side: .58, r: 1.075, braids: 1 }],
  ['herisse', 'Hérissé', { cap: .34, back: .62, side: .5, r: 1.06, spikes: 1 }],
  ['iroquois', 'Iroquois', { cap: 0, back: 0, side: 0, r: 1.02, mohawk: 1 }],
  ['ondule', 'Ondulé', { cap: .31, back: .76, side: .7, r: 1.1, waves: 1 }],
  ['chauve', 'Chauve', { none: 1 }],
];
export const TOPS = [
  ['tshirt', 'T-shirt', { sleeves: 'short', collar: 'round' }],
  ['coton-ouate', 'Coton ouaté', { sleeves: 'long', hood: 1, pocket: 1 }],
  ['chandail', 'Chandail', { sleeves: 'long', collar: 'rib' }],
  ['noel', 'Chandail de Noël', { sleeves: 'long', collar: 'rib', pattern: 'noel' }],
  ['veste', 'Veste', { sleeves: 'long', zip: 1, collar: 'high' }],
  ['chandail-hockey', 'Chandail de hockey', { sleeves: 'long', collar: 'v', number: 1, stripes: 1 }],
  ['camisole', 'Camisole', { sleeves: 'none', collar: 'scoop' }],
  ['chemise', 'Chemise', { sleeves: 'long', collar: 'shirt', buttons: 1 }],
  ['sarrau', 'Sarrau de labo', { sleeves: 'long', collar: 'shirt', buttons: 1, coat: 1 }],
  ['smoking', 'Smoking', { sleeves: 'long', collar: 'shirt', tux: 1 }],
  ['salopette', 'Salopette', { sleeves: 'short', collar: 'round', bib: 1 }],
  ['robe', 'Robe', { sleeves: 'short', collar: 'scoop', skirt: 1 }],
  ['manteau', 'Manteau d’hiver', { sleeves: 'long', collar: 'high', puffy: 1, zip: 1 }],
  ['kimono', 'Kimono', { sleeves: 'long', wrap: 1 }],
  ['princesse', 'Robe de princesse', { sleeves: 'short', collar: 'scoop', gown: 1, puff: 1, g: 'g' }],
  ['fee', 'Robe de fée', { sleeves: 'none', collar: 'scoop', fairy: 1, g: 'g' }],
  ['tutu', 'Tutu de ballerine', { sleeves: 'none', collar: 'scoop', tutu: 1, g: 'g' }],
  ['danse', 'Haut de danse', { sleeves: 'none', collar: 'scoop', crop: 1, g: 'g' }],
  ['paillettes', 'Haut à paillettes', { sleeves: 'short', collar: 'scoop', sequins: 1 }],
  ['survet', 'Veste de survêtement', { sleeves: 'long', collar: 'high', zip: 1, track: 1 }],
  ['coton-court', 'Coton ouaté court', { sleeves: 'long', hood: 1, crop: 1, g: 'g' }],
  ['veston', 'Veston et cravate', { sleeves: 'long', collar: 'shirt', blazer: 1, tie: 1, g: 'b' }],
  ['tailleur', 'Tailleur chic', { sleeves: 'long', collar: 'scoop', blazer: 1, g: 'g' }],
  ['flanelle', 'Chemise à carreaux (grunge)', { sleeves: 'long', collar: 'shirt', open: 1, plaid: 1, print: 'eclair' }],
  ['groupe', 'T-shirt de groupe', { sleeves: 'short', collar: 'round', print: 'groupe' }],
  ['synthe', 'T-shirt synthé', { sleeves: 'short', collar: 'round', print: 'synthe' }],
  ['cardigan', 'Cardigan de nerd', { sleeves: 'long', collar: 'v', open: 1, buttons: 1, print: 'onde' }],
  ['licorne', 'T-shirt licorne', { sleeves: 'short', collar: 'round', print: 'licorne', g: 'g' }],
  ['dino', 'T-shirt dinosaure', { sleeves: 'short', collar: 'round', print: 'dino', g: 'b' }],
];
export const BOTTOMS = [['aucun', 'Comme le haut'], ['jean', 'Jean', { c: '#3b5a8a', jeans: 1 }], ['jean-dechire', 'Jean déchiré', { c: '#5a7aa8', jeans: 1, rips: 1 }],
  ['survet', 'Pantalon de survêtement', { c: null, track: 1 }], ['jupe', 'Jupe', { c: null, skirt: 1 }], ['chic', 'Pantalon chic', { c: '#22252b', belt: 1 }],
  ['salopette', 'Short', { c: '#c8a27a', belt: 1 }]];
/* boy ↔ girl: five steps of a fader. It narrows or broadens the shoulders
   and chooses which clothes the dressing room offers first; every piece of
   clothing can still be worn by anyone. */
export const AGES = ['Enfant', 'Adulte'];   /* adults stand bigger; later, they will be the rooms' moderators */
export const STYLES = ['Garçon', 'Plutôt garçon', 'Entre les deux', 'Plutôt fille', 'Fille'];
export const PATTERNS = [
  ['uni', 'Uni'], ['rayures', 'Rayures'], ['carreaux', 'Carreaux'], ['pois', 'Pois'], ['flocons', 'Flocons'],
  ['etoiles', 'Étoiles'], ['camo', 'Camouflage'], ['arcenciel', 'Arc-en-ciel'], ['coeurs', 'Cœurs'],
  ['zigzag', 'Zigzag'], ['noel', 'Noël'], ['galaxie', 'Galaxie'],
  ['paillettes', 'Paillettes'], ['licornes', 'Licornes'], ['touches', 'Touches de piano'], ['fleurs', 'Fleurs'],
];
export const HATS = [['aucun', 'Aucun'], ['tuque-pompon', 'Tuque à pompon'], ['tuque', 'Tuque'], ['noel', 'Bonnet de Noël'],
  ['casquette', 'Casquette'], ['casquette-envers', 'Casquette à l’envers'], ['cowboy', 'Chapeau de cowboy'], ['beret', 'Béret'],
  ['couronne', 'Couronne'], ['sorcier', 'Chapeau de sorcier'], ['haut-de-forme', 'Haut-de-forme'], ['casque', 'Casque de hockey'],
  ['pirate', 'Chapeau de pirate'], ['paille', 'Chapeau de paille'], ['melon', 'Chapeau melon'], ['bob', 'Bob'],
  ['chef', 'Toque de chef'], ['diademe', 'Diadème'], ['astronaute', 'Casque d’astronaute'], ['licorne', 'Corne de licorne'], ['tiare', 'Couronne de fée']];
export const PHONES = [['aucun', 'Aucun'], ['casque', 'Casque d’écoute'], ['chat', 'Casque à oreilles de chat'], ['gros', 'Gros casque DJ']];
export const EARS = [['aucunes', 'Aucunes'], ['lapin', 'Lapin'], ['chat', 'Chat'], ['renne', 'Bois de renne'], ['ours', 'Ours'], ['souris', 'Souris']];
export const BANDS = [['aucun', 'Aucun'], ['bandeau', 'Bandeau'], ['noeud', 'Nœud'], ['fleurs', 'Couronne de fleurs'], ['sport', 'Bandeau sport'], ['etoiles', 'Étoiles']];
export const GLASSES = [['aucunes', 'Aucunes'], ['rondes', 'Rondes', { k: 'round' }], ['carrees', 'Carrées', { k: 'square' }], ['chat', 'Œil de chat', { k: 'cat' }],
  ['aviateur', 'Aviateur', { k: 'aviator' }], ['etoiles', 'Étoiles', { k: 'star' }], ['coeurs', 'Cœurs', { k: 'heart' }], ['rectangles', 'Rectangles', { k: 'rect' }],
  ['grosses', 'Grosses', { k: 'big' }], ['demi-lune', 'Demi-lune', { k: 'half' }], ['fines', 'Fines', { k: 'thin' }], ['sport', 'Sport', { k: 'sport' }], ['soleil', 'Soleil', { k: 'sun' }]];
export const TINTS = [['claires', 'Claires', null], ['foncees', 'Foncées', '#1c1f26'], ['roses', 'Roses', '#ff8fb3'], ['bleues', 'Bleues', '#6fb7ff'], ['dorees', 'Dorées', '#f2c33a'], ['vertes', 'Vertes', '#6fdc9a']];
export const EYEWEAR = [['aucun', 'Aucun'], ['vr', 'Lunettes VR'], ['monocle', 'Monocle'], ['pirate', 'Bandeau de pirate'], ['ski', 'Lunettes de ski']];
export const NECKS = [['aucun', 'Aucun'], ['foulard', 'Foulard'], ['collier', 'Collier de perles'], ['noeud', 'Nœud papillon'], ['cravate', 'Cravate'], ['medaille', 'Médaille d’or'], ['cache-cou', 'Cache-cou'], ['cables', 'Câbles de synthé'], ['chaine', 'Chaîne (grunge)']];
export const BACKS = [['aucun', 'Aucun'], ['sac', 'Sac à dos'], ['cape', 'Cape'], ['ange', 'Ailes d’ange'], ['fee', 'Ailes de fée'], ['guitare', 'Guitare'], ['papillon', 'Ailes de papillon']];
export const BUDDIES = [['aucun', 'Aucun'], ['abby', 'Mini Abby'], ['etoile', 'Petite étoile'], ['flocon', 'Flocon'], ['drone', 'Petit drone'], ['papillon', 'Papillon'], ['coeur', 'Petit cœur']];
export const HANDS = [['peau', 'Mains nues'], ['gants', 'Gants'], ['mitaines', 'Mitaines'], ['robot', 'Robot'], ['fantome', 'Transparentes']];
export const PLATES = [['classique', 'Classique'], ['bulle', 'Bulle'], ['neon', 'Néon'], ['ruban', 'Ruban'], ['etiquette', 'Étiquette'], ['nuage', 'Nuage']];
export const EMOJIS = ['', '⭐', '❤️', '🎄', '❄️', '🌈', '🎵', '🐶', '🐱', '🦄', '🚀', '🍕', '⚽', '🏒', '👑', '🎮'];
export const AURAS = [['aucune', 'Aucune'], ['etincelles', 'Étincelles'], ['neige', 'Neige'], ['coeurs', 'Cœurs'], ['notes', 'Notes de musique'], ['lueur', 'Lueur']];
export const BEARDS = [['aucune', 'Aucune'], ['trois-jours', 'Barbe de 3 jours'], ['bouc', 'Bouc'], ['courte', 'Barbe courte'],
  ['grande', 'Grande barbe'], ['moustache', 'Moustache'], ['guidon', 'Moustache en guidon'], ['favoris', 'Favoris'],
  ['collier', 'Collier'], ['noel', 'Barbe de Noël']];
export const LIPS = ['#c8686e', '#e0453a', '#b0204a', '#e86a92', '#f29bb0', '#9b5ad6', '#8a4a3a', '#f08a24'];
export const BUILDS = ['Mince', 'Moyenne', 'Costaude', 'Large'];
export const SHOULDERS = ['Étroites', 'Normales', 'Larges'];
export const TORSOS = ['Très court', 'Court', 'Moyen', 'Long', 'Très long'];
export const EYE_SIZES = ['Petits', 'Moyens', 'Grands', 'Très grands'];
export const PAINTS = [['aucune', 'Aucune'], ['etoile', 'Étoile'], ['flocon', 'Flocon'], ['moustaches', 'Moustaches de chat'],
  ['coeur', 'Cœur'], ['arcenciel', 'Arc-en-ciel']];

/* ---------------------------------------------------------------- the look */

const LOOK_V = 1;
const HEX = /^#[0-9a-f]{6}$/i;

/* A pleasant look for somebody who never dressed up: their visitor colour
   on the top, the rest picked from a seed so a room of strangers varies. */
export function defaultLook(hue = 200, seed = 0) { return normalizeLook(rawDefault(hue, seed), rawDefault(hue, seed)); }
function rawDefault(hue, seed) {
  let s = seed >>> 0;
  const r = n => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) % n; };
  return {
    v: LOOK_V,
    skin: SKINS[r(14)], face: r(4), build: 1, shoulders: 1, height: 2,
    eyes: { s: r(3), c: EYE_COLOURS[r(9)], lash: 0, size: 1 },
    brow: { s: r(5), c: null },
    nose: r(3), mouth: { s: 0, e: 0, c: null },
    extra: { freckles: 0, blush: 0, dimples: 0, paint: 0, mark: 0 },
    hair: { s: [0, 2, 4, 6, 7, 8, 10, 15][r(8)], c: HAIR_COLOURS[r(8)], c2: null },
    beard: { s: 0, c: null },
    top: { s: [0, 1, 2][r(3)], c: hslHex(hue, .52, .55), c2: '#f4f1ea', p: 0, num: 7 },
  };
}

function hslHex(h, s, l) {
  const f = n => { const k = (n + h / 30) % 12, a = s * Math.min(l, 1 - l); return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); };
  return '#' + [f(0), f(8), f(4)].map(v => Math.round(v * 255).toString(16).padStart(2, '0')).join('');
}

/* Everything that comes in from the wire or the Mac mini goes through here. */
export function normalizeLook(x, fallback = defaultLook()) {
  const d = fallback, o = x && typeof x === 'object' ? x : {};
  const col = (v, def) => (typeof v === 'string' && HEX.test(v)) ? v.toLowerCase() : def;
  const ncol = (v, def = null) => v === null ? null : col(v, def);
  const int = (v, n, def) => Number.isInteger(v) && v >= 0 && v < n ? v : def;
  const num = (v, lo, hi, def) => typeof v === 'number' && isFinite(v) ? Math.min(hi, Math.max(lo, v)) : def;
  const sub = k => (o[k] && typeof o[k] === 'object') ? o[k] : {};
  const e = sub('eyes'), b = sub('brow'), m = sub('mouth'), x2 = sub('extra'), h = sub('hair'), bd = sub('beard'), t = sub('top');
  return {
    v: LOOK_V,
    skin: col(o.skin, d.skin), face: int(o.face, FACES.length, d.face),
    build: int(o.build, 4, d.build), shoulders: int(o.shoulders, 3, d.shoulders), height: int(o.height, 5, d.height),
    eyes: { s: int(e.s, EYES.length, d.eyes.s), c: col(e.c, d.eyes.c), lash: int(e.lash, 2, 0), size: int(e.size, 4, 1) },
    brow: { s: int(b.s, BROWS.length, d.brow.s), c: ncol(b.c) },
    nose: int(o.nose, NOSES.length, d.nose),
    mouth: { s: int(m.s, MOUTHS.length, d.mouth.s), e: int(m.e, EXPRESSIONS.length, d.mouth.e), c: ncol(m.c) },
    extra: { freckles: int(x2.freckles, 2, 0), blush: int(x2.blush, 2, 0), dimples: int(x2.dimples, 2, 0),
      paint: int(x2.paint, PAINTS.length, 0), mark: int(x2.mark, 2, 0) },
    hair: { s: int(h.s, HAIRS.length, d.hair.s), c: col(h.c, d.hair.c), c2: ncol(h.c2) },
    beard: { s: int(bd.s, BEARDS.length, 0), c: ncol(bd.c) },
    hat: { s: int(sub('hat').s, HATS.length, 0), c: col(sub('hat').c, '#e0453a') },
    phones: { s: int(sub('phones').s, PHONES.length, 0), c: col(sub('phones').c, '#33373e') },
    ears: int(o.ears, EARS.length, 0),
    band: { s: int(sub('band').s, BANDS.length, 0), c: col(sub('band').c, '#e05a9a') },
    glasses: { s: int(sub('glasses').s, GLASSES.length, 0), c: col(sub('glasses').c, '#33373e'), tint: int(sub('glasses').tint, TINTS.length, 0) },
    eyewear: int(o.eyewear, EYEWEAR.length, 0),
    neck: { s: int(sub('neck').s, NECKS.length, 0), c: col(sub('neck').c, '#e0453a') },
    back: { s: int(sub('back').s, BACKS.length, 0), c: col(sub('back').c, '#3a7be0') },
    buddy: int(o.buddy, BUDDIES.length, 0),
    hands: { s: int(sub('hands').s, HANDS.length, 0), c: col(sub('hands').c, '#3a7be0') },
    plate: { s: int(sub('plate').s, PLATES.length, 0), c: ncol(sub('plate').c), emoji: int(sub('plate').emoji, EMOJIS.length, 0) },
    aura: int(o.aura, AURAS.length, 0),
    style: int(o.style, STYLES.length, 2),
    age: int(o.age, AGES.length, 1),
    bottom: { s: int(sub('bottom').s, BOTTOMS.length, 0), c: ncol(sub('bottom').c) },
    top: { s: int(t.s, TOPS.length, d.top.s), c: col(t.c, d.top.c), c2: col(t.c2, d.top.c2),
      p: int(t.p, PATTERNS.length, 0), num: int(t.num, 100, 7) },
  };
}

/* --------------------------------------------------------------- building */

const R = 0.108;              /* head radius, as before */

const shade = (hex, k) => {   /* lighten (k>0) or darken (k<0) a #rrggbb */
  const n = parseInt(hex.slice(1), 16), c = [n >> 16, n >> 8 & 255, n & 255];
  return '#' + c.map(v => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k).toString(16).padStart(2, '0')).join('');
};

export function buildFigure(THREE, look, { low = false, parts = null, mannequin = false } = {}) {
  const L = normalizeLook(look);
  const seg = low ? 18 : 28;
  const mats = [], geos = [];
  const mat = (color, o = {}) => {
    const m = new THREE.MeshStandardMaterial({ color, roughness: .6, metalness: 0, envMapIntensity: .8, ...o });
    mats.push(m); return m;
  };
  const basic = (color, o = {}) => { const m = new THREE.MeshBasicMaterial({ color, ...o }); mats.push(m); return m; };
  const G = g => (geos.push(g), g);
  const mesh = (g, m, p, parent) => { const x = new THREE.Mesh(G(g), m); if (p) x.position.set(p[0], p[1], p[2]); parent.add(x); return x; };

  const fig_flaps = [];
  const head = new THREE.Group(); head.name = 'avatar-head';
  const body = new THREE.Group(); body.name = 'avatar-body';

  /* each part notes where its pieces start, so a shop display can keep only one */
  const marks = [], mark = k => marks.push([k, 0, 0]);
  /* --- the head: a sphere pushed into the chosen face shape ------------ */
  const F = FACES[L.face][2];
  const skinM = mat(mannequin ? '#e8e2d8' : L.skin, { roughness: mannequin ? .35 : .52 });
  const skinDark = shade(L.skin, -.18);
  const wAt = y => 1 - (y < 0 ? F.jaw * (-y / R) * 1.4 : F.top * (y / R)) - (y < -.5 * R ? F.chin * ((-y / R) - .5) * 2 : 0);
  const sx = F.sx, sy = F.sy * 1.0, sz = 1.04;
  const headGeo = new THREE.SphereGeometry(R, seg + 4, seg);
  {
    const p = headGeo.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const w = wAt(v.y);
      /* square faces keep their cheeks: push sideways where it is flat */
      const sq = F.jaw < 0 ? 1 + (-F.jaw) * Math.max(0, 1 - Math.abs(v.y / R) * 1.6) : 1;
      p.setXYZ(i, v.x * sx * w * sq, v.y * sy, v.z * sz);
    }
    headGeo.computeVertexNormals();
  }
  marks.push(['skull', head.children.length, body.children.length]);
  mesh(headGeo, skinM, null, head);

  /* a point on the face's surface, nudged out by `out` */
  const surf = (x, y, out = 0) => {
    const w = sx * wAt(y), u = x / (R * w), t = y / (R * sy);
    const z = -sz * R * Math.sqrt(Math.max(0.02, 1 - u * u - t * t));
    return new THREE.Vector3(x, y, z - out);
  };
  /* turn a feature so it lies flat on the face at that point */
  const facing = (o, x, y) => {
    const n = new THREE.Vector3(x / (sx * sx), y / (sy * sy), surf(x, y).z / (sz * sz)).normalize();
    o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, -1), n);
  };

  marks.push(['face', head.children.length, body.children.length]);
  /* ears */
  for (const s of [-1, 1]) {
    const ear = mesh(new THREE.SphereGeometry(.028, 14, 10), skinM, [s * R * sx * wAt(0) * .98, -.006, .006], head);
    ear.scale.set(.45, 1, .75);
  }

  /* eyes */
  const E = EYES[L.eyes.s][2], esz = [.85, 1, 1.15, 1.3][L.eyes.size];
  const eyeY = .008, eyeX = .037;
  for (const s of [-1, 1]) {
    const eg = new THREE.Group();
    eg.position.copy(surf(s * eyeX, eyeY, -.004)); facing(eg, s * eyeX, eyeY);
    head.add(eg);
    if (E.happy) {        /* closed, smiling eyes: little arches */
      const c = new THREE.EllipseCurve(0, -.004, .014 * esz, .011 * esz, .15, Math.PI - .15, false);
      const pts = c.getPoints(14).map(p => new THREE.Vector3(p.x, p.y, 0));
      mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, .0028, 6, false), mat('#24170f', { roughness: .4 }), [0, 0, -.004], eg);
      continue;
    }
    const w = .0165 * E.w * esz, h = .0175 * E.h * esz;
    const white = mesh(new THREE.SphereGeometry(1, 20, 14), mat('#fbfbf8', { roughness: .25 }), [0, 0, 0], eg);
    white.scale.set(w, h, .008);
    const iris = mesh(new THREE.CircleGeometry(1, 24), mat(L.eyes.c, { roughness: .3 }), [0, -.001, -.0082], eg);
    iris.scale.set(.0105 * esz, .0105 * esz * Math.min(1, E.h + .1), 1); iris.rotation.y = Math.PI;
    const pupil = mesh(new THREE.CircleGeometry(.0052 * esz, 18), basic('#0d0d0f'), [0, -.001, -.0084], eg); pupil.rotation.y = Math.PI;
    const glint = mesh(new THREE.CircleGeometry(.0024 * esz * (E.glint || 1), 10), basic('#ffffff'), [s * -.0035, .0035, -.0086], eg); glint.rotation.y = Math.PI;
    if (E.glint > 1.5) { const g2 = mesh(new THREE.CircleGeometry(.0013 * esz, 8), basic('#ffffff'), [s * .003, -.004, -.0086], eg); g2.rotation.y = Math.PI; }
    eg.rotation.z += s * (E.tilt || 0) * -1;
    /* an upper lid of skin makes almond, sleepy and cheeky eyes */
    const lid = E.lid + (L.mouth.e === 5 ? .35 : 0);
    if (lid > 0) {
      const lg = new THREE.SphereGeometry(1, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2);
      const l = mesh(lg, skinM, [0, h * (1 - lid * 1.6), -.0006], eg);
      l.scale.set(w * 1.12, h * 1.1, .0094); l.rotation.x = -Math.PI / 2 + .25;
      /* the lid line */
      const lc = new THREE.EllipseCurve(0, 0, w * 1.05, w * .3, .05, Math.PI - .05, false);
      mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(lc.getPoints(12).map(p => new THREE.Vector3(p.x, p.y + h * (1 - lid * 1.6) - h * .05, -.0095))), 14, .0011, 5, false), mat(skinDark), null, eg);
    }
    if (L.eyes.lash) {
      for (let i = 0; i < 3; i++) {
        const a = .5 + i * .35;
        const lash = mesh(new THREE.CylinderGeometry(.0007, .0005, .006, 4), basic('#1a1310'), [s * (w * Math.cos(a) * (s > 0 ? 1 : -1)) * .9, h * Math.sin(a) * .95 + .002, -.008], eg);
        lash.rotation.z = (a - Math.PI / 2) * -1 * s; lash.position.x = Math.cos(a) * w * .95 * (s > 0 ? 1 : -1);
      }
    }
  }

  /* brows */
  const B = BROWS[L.brow.s][2];
  if (!B.none) {
    const bc = L.brow.c || shade(L.hair.c, -.1);
    for (const s of [-1, 1]) {
      const by = .044 + (B.up || 0) + (L.mouth.e === 3 ? .006 : 0), bx = .036;
      const len = .03 * B.len, pts = [];
      for (let i = 0; i <= 8; i++) {
        const u = i / 8 - .5;
        const x = bx * s + u * len * s, y = by + (1 - 4 * u * u) * .006 * B.arch + u * B.tilt * .02;
        pts.push(surf(x, y, .0035));
      }
      mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, .0026 * B.th, 6, false), mat(bc, { roughness: .9 }), null, head);
    }
  }

  /* nose */
  const N = NOSES[L.nose][2], noseM = mat(shade(L.skin, -.04), { roughness: .5 });
  {
    const p = surf(0, -.014, -.004), n = N.s;
    if (N.k === 'ball' || N.k === 'snub') {
      const b = mesh(new THREE.SphereGeometry(.0105 * n, 16, 12), noseM, [p.x, p.y + (N.k === 'snub' ? .003 : 0), p.z - .004], head);
      b.scale.set(1.1, .9, 1);
    } else if (N.k === 'wide') {
      const b = mesh(new THREE.SphereGeometry(.0105, 16, 12), noseM, [p.x, p.y, p.z - .004], head); b.scale.set(1.6, .85, 1);
    } else if (N.k === 'long') {
      const b = mesh(new THREE.CapsuleGeometry(.0065 * n, .018, 6, 12), noseM, [p.x, p.y + .006, p.z - .006], head); b.rotation.x = -.45;
    } else {
      const b = mesh(new THREE.ConeGeometry(.0095, .024, 14), noseM, [p.x, p.y + .002, p.z - .009], head); b.rotation.x = -Math.PI / 2 + .35;
    }
  }

  /* mouth: a curve set by the expression, a thickness set by the shape */
  {
    const M = MOUTHS[L.mouth.s][2], ex = EXPRESSIONS[L.mouth.e][0];
    const lip = L.mouth.c || shade(L.skin, -.38);
    const my = -.05, w = .02 * M.w;
    const curve = (bend, half = 1, skew = 0) => {
      const pts = [];
      for (let i = 0; i <= 12; i++) {
        const u = (i / 12 - .5) * 2;
        const x = u * w * half, y = my + bend * (1 - u * u) * -1 + bend + skew * u * .006;
        pts.push(surf(x, y - bend, .0025));
      }
      return new THREE.CatmullRomCurve3(pts);
    };
    const lipM = mat(lip, { roughness: .45 });
    if (ex === 'rire') {       /* open grin: a dark half-moon with teeth */
      const sh = new THREE.Shape();
      sh.moveTo(-w * 1.05, 0); sh.quadraticCurveTo(0, -.03 * M.w, w * 1.05, 0); sh.quadraticCurveTo(0, -.003, -w * 1.05, 0);
      const g = new THREE.Group(); g.position.copy(surf(0, my + .004, .0016)); facing(g, 0, my); head.add(g);
      const m = mesh(new THREE.ShapeGeometry(sh, 16), basic('#4a1c1c', { side: THREE.DoubleSide }), null, g); m.rotation.y = Math.PI;
      const teeth = mesh(new THREE.PlaneGeometry(w * 1.5, .0045), basic('#fdfcf7', { side: THREE.DoubleSide }), [0, -.0035, -.0004], g); teeth.rotation.y = Math.PI;
      const tongue = mesh(new THREE.CircleGeometry(.0065, 14), basic('#d9606a', { side: THREE.DoubleSide }), [0, -.0135 * M.w, -.0003], g); tongue.rotation.y = Math.PI; tongue.scale.y = .6;
    } else if (ex === 'surpris') {
      const g = new THREE.Group(); g.position.copy(surf(0, my - .002, .0018)); facing(g, 0, my); head.add(g);
      const o = mesh(new THREE.CircleGeometry(.0075, 18), basic('#4a1c1c', { side: THREE.DoubleSide }), null, g); o.scale.y = 1.25; o.rotation.y = Math.PI;
      const ring = mesh(new THREE.TorusGeometry(.0078, .0022 * M.th, 6, 20), lipM, null, g); ring.scale.y = 1.25;
    } else {
      const bend = { sourire: .006, calme: .0012, coquin: .004, endormi: .002 }[ex] ?? .005;
      const half = ex === 'calme' || ex === 'endormi' ? .75 : 1;
      mesh(new THREE.TubeGeometry(curve(bend, half, ex === 'coquin' ? 1 : 0), 16, .0022 * M.th, 6, false), lipM, null, head);
      if (M.th > 1.3) mesh(new THREE.TubeGeometry(curve(bend * .6, half * .8), 14, .0016 * M.th, 6, false), mat(shade(lip, .12), { roughness: .4 }), [0, -.003, 0], head);
    }
    if (L.extra.dimples) for (const s of [-1, 1]) {
      const d = mesh(new THREE.CircleGeometry(.0022, 10), basic(shade(L.skin, -.22)), null, head);
      d.position.copy(surf(s * w * 1.25, my + .003, .0012)); facing(d, s * w * 1.25, my); d.rotateY(Math.PI);
    }
  }

  /* cheeks: blush, freckles, a beauty mark, face paint */
  const onFace = (g, x, y, out = .0012) => { g.position.copy(surf(x, y, out)); facing(g, x, y); g.rotateY(Math.PI); head.add(g); return g; };
  if (L.extra.blush) for (const s of [-1, 1]) {
    const m = new THREE.Mesh(G(new THREE.CircleGeometry(.012, 20)), basic('#ff7a8a', { transparent: true, opacity: .32, depthWrite: false }));
    onFace(m, s * .05, -.024).scale.y = .7;
  }
  if (L.extra.freckles) {
    const fm = basic(shade(L.skin, -.3));
    for (const [x, y] of [[.03, -.02], [.042, -.014], [.05, -.026], [.036, -.03], [.058, -.018], [.014, -.008]])
      for (const s of [-1, 1]) onFace(new THREE.Mesh(G(new THREE.CircleGeometry(.0017, 8)), fm), s * x, y);
  }
  if (L.extra.mark) onFace(new THREE.Mesh(G(new THREE.CircleGeometry(.0021, 10)), basic('#3a2418')), .03, -.046);
  if (L.extra.paint) paint(PAINTS[L.extra.paint][0]);
  function paint(k) {
    const g = new THREE.Group();
    if (k === 'etoile' || k === 'coeur') {
      const sh = new THREE.Shape();
      if (k === 'etoile') for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? .0055 : .012; i ? sh.lineTo(Math.cos(a) * r, Math.sin(a) * r) : sh.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
      else { sh.moveTo(0, -.009); sh.bezierCurveTo(-.016, .002, -.006, .012, 0, .004); sh.bezierCurveTo(.006, .012, .016, .002, 0, -.009); }
      mesh(new THREE.ShapeGeometry(sh), basic(k === 'etoile' ? '#f5c518' : '#e8456b', { side: THREE.DoubleSide }), null, g);
      onFace(g, .05, -.02);
    } else if (k === 'flocon') {
      const m = basic('#7fc8ff');
      for (let i = 0; i < 3; i++) { const b = mesh(new THREE.PlaneGeometry(.022, .0028), m, null, g); b.rotation.z = i * Math.PI / 3; }
      onFace(g, .05, -.02);
    } else if (k === 'moustaches') {
      const m = basic('#2a2a2a');
      for (const s of [-1, 1]) {
        const w = new THREE.Group();
        for (let i = 0; i < 3; i++) { const b = mesh(new THREE.PlaneGeometry(.026, .0016), m, [s * .008, (i - 1) * .006, 0], w); b.rotation.z = s * (i - 1) * .22; }
        onFace(w, s * .046, -.03);
      }
      const tip = new THREE.Mesh(G(new THREE.CircleGeometry(.006, 12)), basic('#2a2a2a')); onFace(tip, 0, -.018, .009);
    } else if (k === 'arcenciel') {
      const cols = ['#e0453a', '#f2c33a', '#2fb3a0', '#3a7be0'];
      cols.forEach((c, i) => { const a = mesh(new THREE.RingGeometry(.006 + i * .0026, .0084 + i * .0026, 18, 1, 0, Math.PI), basic(c, { side: THREE.DoubleSide }), null, g); });
      onFace(g, .05, -.025);
    }
  }

  marks.push(['hair', head.children.length, body.children.length]);
  /* hair */
  const H = HAIRS[L.hair.s][2];
  if (!H.none) hair(H, mat(L.hair.c, { roughness: .82, side: THREE.DoubleSide }), L.hair.c2 ? mat(L.hair.c2, { roughness: .82 }) : null);
  function hair(H, hm, hm2) {
    const r = R * H.r;
    /* a shell over the skull whose edge dips from the hairline at the front
       to the nape at the back, so the face stays clear */
    if (H.cap || H.back) {
      const U = 40, V = 16, pos = [], idx = [];
      for (let i = 0; i <= U; i++) {
        const phi = i / U * Math.PI * 2;           /* 0 = +X, π/2 = back (+Z), 3π/2 = front (-Z) */
        const sz2 = Math.sin(phi), back = (sz2 + 1) / 2, side = 1 - Math.abs(sz2);
        let tmax = (H.cap + (H.back - H.cap) * back) * Math.PI;
        tmax = Math.max(tmax, H.side * Math.PI * side * (sz2 < 0 ? .9 : 1));
        for (let j = 0; j <= V; j++) {
          const th = j / V * tmax;
          const y = Math.cos(th) * r, rr = Math.sin(th) * r;
          const w = sx * wAt(y) * 1.0;
          pos.push(Math.cos(phi) * rr * w, y * sy, Math.sin(phi) * rr * sz);
        }
      }
      for (let i = 0; i < U; i++) for (let j = 0; j < V; j++) {
        const a = i * (V + 1) + j, b = a + V + 1;
        idx.push(a, b, a + 1, b, b + 1, a + 1);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
      mesh(g, hm, null, head);
    }
    const ball = (rad, p, m = hm, sc) => { const b = mesh(new THREE.SphereGeometry(rad, 16, 12), m, p, head); if (sc) b.scale.set(...sc); return b; };
    if (H.fringe === 'full') ball(.07, [0, .066, -.06], hm, [1.35, .45, .55]);
    if (H.fringe === 'side') { const f = ball(.06, [-.03, .07, -.062], hm, [1.25, .4, .5]); f.rotation.z = .35; }
    if (H.curls) for (let i = 0; i < 46; i++) {
      const a = i * 2.399, t = Math.acos(1 - (i / 46) * 1.15);
      if (Math.sin(a) < -.4 && t > .95) continue;
      const v = new THREE.Vector3(Math.sin(t) * Math.cos(a), Math.cos(t), Math.sin(t) * Math.sin(a)).multiplyScalar(r * 1.02);
      ball(.022, [v.x * sx, v.y * sy, v.z * sz], i % 5 === 0 && hm2 ? hm2 : hm);
    }
    if (H.puff) ball(.15, [0, .05, .025], hm, [1.12, 1, 1.05]);
    if (H.long || H.waves) {
      const back = mesh(new THREE.CapsuleGeometry(.085, .12, 6, 18), hm, [0, -.07, .045], head); back.scale.set(1.15, 1, .55);
      if (H.waves) for (const s of [-1, 1]) { const w = mesh(new THREE.CapsuleGeometry(.03, .1, 6, 12), hm, [s * .095, -.06, -.005], head); w.rotation.z = s * .12; }
      else for (const s of [-1, 1]) { const w = mesh(new THREE.CapsuleGeometry(.024, .11, 6, 12), hm, [s * .1, -.05, .0], head); w.scale.z = .8; }
    }
    if (H.tail) { const t = mesh(new THREE.CapsuleGeometry(.03, .14, 6, 14), hm2 || hm, [0, -.06, .14], head); t.rotation.x = -.3; ball(.022, [0, .03, .118], mat('#e0453a', { roughness: .5 })); }
    if (H.pig) for (const s of [-1, 1]) { const t = mesh(new THREE.CapsuleGeometry(.026, .1, 6, 14), hm2 || hm, [s * .125, -.03, .05], head); t.rotation.z = s * .5; }
    if (H.bun) ball(.048, [0, .1, .07], hm2 || hm);
    if (H.buns) for (const s of [-1, 1]) ball(.04, [s * .075, .095, .02], hm2 || hm);
    if (H.braids) for (const s of [-1, 1]) for (let i = 0; i < 6; i++) ball(.017 - i * .0008, [s * (.092 - i * .006), -.02 - i * .026, .045 + i * .008], (i % 2 && hm2) ? hm2 : hm);
    if (H.spikes) for (let i = 0; i < 16; i++) {
      const a = i * 2.399, t = .25 + (i / 16) * .75;
      if (Math.sin(a) < -.5 && t > .6) continue;
      const n = new THREE.Vector3(Math.sin(t) * Math.cos(a), Math.cos(t), Math.sin(t) * Math.sin(a));
      const c = mesh(new THREE.ConeGeometry(.018, .06, 8), i % 3 === 0 && hm2 ? hm2 : hm, [n.x * r * sx, n.y * r * sy, n.z * r * sz], head);
      c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n);
    }
    if (H.mohawk) for (let i = 0; i < 8; i++) {
      const t = -.35 + i * .3, n = new THREE.Vector3(0, Math.cos(t), Math.sin(t));
      const c = mesh(new THREE.ConeGeometry(.018, .07, 8), i % 2 && hm2 ? hm2 : hm, [0, n.y * r * sy, n.z * r * sz], head);
      c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n); c.scale.z = .45;
    }
  }

  marks.push(['beard', head.children.length, body.children.length]);
  /* facial hair */
  if (L.beard.s) beard(BEARDS[L.beard.s][0], L.beard.c || (BEARDS[L.beard.s][0] === 'noel' ? '#f4f2ee' : L.hair.c));
  function beard(k, col) {
    const bm = mat(col, { roughness: .9, side: THREE.DoubleSide });
    /* a shell over the lower face, from cheek to cheek under the mouth */
    const shell = (y0, y1, wide, out, op = 1) => {
      const U = 24, V = 8, pos = [], idx = [];
      for (let i = 0; i <= U; i++) {
        const a = (-wide / 2 + i / U * wide) * Math.PI;
        for (let j = 0; j <= V; j++) {
          const y = y0 + (y1 - y0) * j / V, x = Math.sin(a) * R * sx * wAt(y) * 1.0, p = surf(x, y, out);
          pos.push(p.x, p.y, p.z);
        }
      }
      for (let i = 0; i < U; i++) for (let j = 0; j < V; j++) { const a = i * (V + 1) + j, b = a + V + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
      const m = op < 1 ? mat(col, { roughness: 1, transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide }) : bm;
      return mesh(g, m, null, head);
    };
    const tube = (pts, r) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, r, 8, false), bm, null, head);
    const stache = (curl = 0) => tube([[-.026, -.04 + curl], [-.012, -.034], [0, -.035], [.012, -.034], [.026, -.04 + curl]].map(([x, y]) => surf(x, y, .004)), .0045);
    if (k === 'trois-jours') shell(-.105, -.02, .62, .0015, .35);
    if (k === 'bouc') { const g = mesh(new THREE.SphereGeometry(.022, 14, 10), bm, null, head); g.position.copy(surf(0, -.075, .006)); g.scale.set(1, 1.3, .7); stache(); }
    if (k === 'courte') { shell(-.108, -.045, .58, .004); stache(); }
    if (k === 'grande' || k === 'noel') {
      shell(-.11, -.04, .62, .005); stache(k === 'noel' ? -.004 : 0);
      const b = mesh(new THREE.SphereGeometry(.06, 18, 12), bm, null, head); b.position.copy(surf(0, -.1, .012)); b.scale.set(1.15, k === 'noel' ? 1.5 : 1.15, .7);
    }
    if (k === 'moustache') stache();
    if (k === 'guidon') { stache(); for (const s of [-1, 1]) tube([surf(s * .026, -.04, .004), surf(s * .036, -.034, .004), surf(s * .038, -.024, .004)], .0035); }
    if (k === 'favoris') for (const s of [-1, 1]) { const f = mesh(new THREE.BoxGeometry(.012, .05, .025), bm, [s * R * sx * wAt(-.01) * .98, -.012, -.035], head); f.rotation.y = s * .5; }
    if (k === 'collier') shell(-.108, -.07, .62, .004);
  }

  marks.push(['body', head.children.length, body.children.length]);
  /* --- the body: neck, chest, shoulders, the top ----------------------- */
  const st = L.style / 4;                         /* 0 boy … 1 girl */
  const build = [.88, 1, 1.12, 1.26][L.build], shw = [.9, 1, 1.12][L.shoulders] * (1.06 - st * .12), tall = [.82, .9, 1, 1.08, 1.16][L.height];
  const T = TOPS[L.top.s][2];
  const topTex = pattern(THREE, T.plaid && !L.top.p ? 'carreaux' : PATTERNS[T.pattern === 'noel' && !L.top.p ? 10 : L.top.p][0], L.top.c, L.top.c2, T.number ? L.top.num : null, T.stripes, { print: T.open ? null : T.print, crop: T.crop ? L.skin : null });
  const topM = mat(topTex ? '#ffffff' : L.top.c, { roughness: T.sequins ? .25 : .78, metalness: T.sequins ? .55 : 0, map: topTex });
  const trimM = mat(L.top.c2, { roughness: .7 });
  /* shoulders get the pattern without the jersey number */
  const shTex = T.number ? pattern(THREE, PATTERNS[L.top.p][0], L.top.c, L.top.c2, null, false) : topTex;
  const shM = T.number ? mat(shTex ? '#ffffff' : L.top.c, { roughness: .78, map: shTex }) : topM;
  mesh(new THREE.CylinderGeometry(.034, .04, .09, 16), skinM, [0, .02, 0], body);
  const torso = mesh(new THREE.CapsuleGeometry(.15, .2 * tall, 6, seg), topM, [0, -.2 - .05 * tall, 0], body);
  torso.scale.set(build * (1.03 - st * .06), 1, .72 * (.6 + .4 * build));
  for (const s of [-1, 1]) {
    const sh = mesh(new THREE.SphereGeometry(.075, 18, 12), shM, [s * .155 * shw * build, -.075, 0], body);
    sh.scale.set(1, .8, .85);
    /* no arms: like Meta's avatars, the hands float where the controllers are.
       A sleeve shows as a short cap on the shoulder; a tank top shows skin. */
    if (T.sleeves === 'none') { sh.material = skinM; sh.scale.set(.8, .7, .75); }
    else { const cap = mesh(new THREE.SphereGeometry(.06, 16, 10, 0, Math.PI * 2, Math.PI * .45, Math.PI * .55), shM, [s * .165 * shw * build, -.1, 0], body); cap.scale.set(1, .9, .9); }
  }
  /* collars and trims */
  if (T.collar === 'rib' || T.collar === 'round') { const c = mesh(new THREE.TorusGeometry(.046, .011, 8, 22), T.collar === 'rib' ? trimM : topM, [0, -.03, 0], body); c.rotation.x = Math.PI / 2; }
  if (T.collar === 'high') { mesh(new THREE.CylinderGeometry(.052, .058, .05, 20, 1, true), topM, [0, -.01, 0], body); }
  if (T.collar === 'v' || T.collar === 'scoop' || T.collar === 'shirt') {
    const g = new THREE.Group(); g.position.set(0, -.07, -.1 * .72 * (.6 + .4 * build) - .006); body.add(g);
    if (T.collar === 'shirt') for (const s of [-1, 1]) { const f = mesh(new THREE.PlaneGeometry(.045, .03), mat(L.top.c2, { side: THREE.DoubleSide }), [s * .022, .03, 0], g); f.rotation.z = s * .55; f.rotation.y = Math.PI; }
    else { const v = mesh(new THREE.CircleGeometry(.03, 3), mat(L.skin, { side: THREE.DoubleSide }), [0, .028, 0], g); v.rotation.z = -Math.PI / 2; v.rotation.y = Math.PI; v.scale.set(.9, T.collar === 'scoop' ? 1.4 : 1, 1); }
  }
  const front = -.15 * .72 * (.6 + .4 * build);
  if (T.hood) { const h = mesh(new THREE.TorusGeometry(.075, .028, 10, 24, Math.PI * 1.25), topM, [0, -.035, .055], body); h.rotation.set(Math.PI / 2 + .25, 0, -Math.PI * .125 + Math.PI); }
  if (T.hood) for (const s of [-1, 1]) mesh(new THREE.CylinderGeometry(.003, .003, .09, 6), trimM, [s * .025, -.1, front + .012], body);
  if (T.pocket) { const p = mesh(new THREE.BoxGeometry(.14 * build, .06, .01), topM, [0, -.3 * tall, front + .02], body); }
  if (T.zip) mesh(new THREE.BoxGeometry(.006, .3 * tall, .006), mat('#c9c4ba', { metalness: .6, roughness: .3 }), [0, -.2 * tall, front + .004], body);
  if (T.buttons) for (let i = 0; i < 4; i++) mesh(new THREE.SphereGeometry(.0065, 8, 6), trimM, [0, -.11 - i * .07 * tall, front + .006], body);

  /* --- the new tops' extras -------------------------------------------- */
  const bodyD = .15 * .72 * (.6 + .4 * build);          /* half-depth of the chest */
  if (T.coat) for (const s of [-1, 1]) { const f = mesh(new THREE.BoxGeometry(.11 * build, .34 * tall, .01), mat('#f7f7f4', { roughness: .8 }), [s * .07 * build, -.24 * tall, -bodyD - .006], body); f.rotation.y = s * -.15; }
  if (T.tux) {
    mesh(new THREE.BoxGeometry(.08, .26 * tall, .008), mat('#f7f7f4'), [0, -.2 * tall, -bodyD - .004], body);
    for (const s of [-1, 1]) { const b = mesh(new THREE.ConeGeometry(.018, .035, 4), mat('#111'), [s * .018, -.065, -bodyD - .012], body); b.rotation.z = s * Math.PI / 2; }
  }
  if (T.bib) {
    mesh(new THREE.BoxGeometry(.16 * build, .14, .012), trimM, [0, -.3 * tall, -bodyD - .004], body);
    for (const s of [-1, 1]) mesh(new THREE.BoxGeometry(.03, .2, .012), trimM, [s * .065 * build, -.13, -bodyD + .01], body).rotation.x = .2;
  }
  if (T.skirt) { const k = mesh(new THREE.CylinderGeometry(.15 * build, .26 * build, .16, 24, 1, true), mat(topTex ? '#ffffff' : L.top.c, { map: topTex, side: THREE.DoubleSide, roughness: .8 }), [0, -.48 * tall, 0], body); k.scale.z = .8; }
  if (T.puffy) for (let i = 0; i < 4; i++) { const r = mesh(new THREE.TorusGeometry(.15 * build, .018, 8, 28), topM, [0, -.14 - i * .085 * tall, 0], body); r.rotation.x = Math.PI / 2; r.scale.set(1, .74 * (.6 + .4 * build), 1); }
  if (T.wrap) { const w = mesh(new THREE.BoxGeometry(.035, .34 * tall, .01), trimM, [0, -.2 * tall, -bodyD - .005], body); w.rotation.z = .5; mesh(new THREE.BoxGeometry(.3 * build, .045, .012), trimM, [0, -.33 * tall, -bodyD - .003], body); }
  const torsoW = .15 * build * (1.03 - st * .06), waistY = -.2 - .05 * tall - (.1 * tall + .15) * .62;
  if (T.gown || T.fairy || T.tutu) {
    const sk = T.gown ? mesh(new THREE.CylinderGeometry(torsoW * .95, .36, .3, 32, 1, true), mat(L.top.c, { side: THREE.DoubleSide, roughness: .6, map: topTex }), [0, waistY - .13, 0], body) : null;
    if (T.gown) { mesh(new THREE.TorusGeometry(torsoW * .98, .014, 8, 30), trimM, [0, waistY + .02, 0], body).rotation.x = Math.PI / 2; }
    if (T.fairy) for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; const pt = mesh(new THREE.CircleGeometry(.1, 3), mat(i % 2 ? L.top.c : L.top.c2, { side: THREE.DoubleSide, transparent: true, opacity: .8, roughness: .3, depthWrite: false }), [Math.sin(a) * torsoW * 1.1, waistY - .07, Math.cos(a) * torsoW * .8], body); pt.rotation.set(-.4, a, Math.PI / 2); }
    if (T.tutu) for (let k = 0; k < 3; k++) { const r = mesh(new THREE.TorusGeometry(torsoW + .05 + k * .025, .03, 6, 26), mat(k % 2 ? L.top.c2 : L.top.c, { roughness: .9, transparent: true, opacity: .85 }), [0, waistY - .02 - k * .02, 0], body); r.rotation.x = Math.PI / 2; r.scale.z = .75; }
  }
  if (T.puff) for (const s2 of [-1, 1]) { const p = mesh(new THREE.SphereGeometry(.065, 14, 10), trimM, [s2 * .19 * shw * build, -.1, 0], body); p.scale.set(1, .85, .9); }
  if (T.track) for (const s2 of [-1, 1]) mesh(new THREE.BoxGeometry(.01, .22, .012), trimM, [s2 * .2 * shw * build, -.18, -.04], body).rotation.z = s2 * .18;
  if (T.blazer) {
    for (const s2 of [-1, 1]) { const l = mesh(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(s2 * .05, -.02), new THREE.Vector2(s2 * .01, -.16)])), mat(shade(L.top.c, -.18), { side: THREE.DoubleSide }), [s2 * .012, -.06, -bodyD - .006], body); l.rotation.y = Math.PI; }
    mesh(new THREE.BoxGeometry(.05, .16, .006), mat(T.tie ? '#f7f7f4' : L.top.c2), [0, -.13, -bodyD - .003], body);
    if (T.tie) { mesh(new THREE.BoxGeometry(.024, .02, .01), mat(L.top.c2), [0, -.07, -bodyD - .009], body); mesh(new THREE.BoxGeometry(.028, .13, .005), mat(L.top.c2), [0, -.145, -bodyD - .008], body); }
    mesh(new THREE.SphereGeometry(.007, 8, 6), mat('#c9a227', { metalness: .7 }), [0, -.27 * tall, -bodyD - .004], body);
  }
  if (T.open) {
    /* an open shirt or cardigan: the tee underneath shows down the middle */
    const tee = mesh(new THREE.PlaneGeometry(.09, .3 * tall), mat('#ffffff', { map: pattern(THREE, 'uni', L.top.c2, '#16181c', null, false, { print: T.print, force: 1 }), roughness: .8 }), [0, -.21 * tall, -bodyD - .006], body);
    tee.rotation.y = Math.PI;
  }
  /* the bottom: a waistband (jeans, track pants, a skirt…) where the body ends */
  marks.push(['bottom', head.children.length, body.children.length]);
  const BT = BOTTOMS[L.bottom.s][2];
  if (BT && !(T.gown || T.tutu)) {
    const bc = L.bottom.c || BT.c || shade(L.top.c, -.3);
    const bm = mat(bc, { roughness: .85 });
    const band = mesh(new THREE.CylinderGeometry(torsoW * 1.02, torsoW * (BT.skirt ? 1.6 : 1.05), BT.skirt ? .16 : .14, 26, 1, BT.skirt), BT.skirt ? mat(bc, { roughness: .8, side: THREE.DoubleSide }) : bm, [0, waistY - (BT.skirt ? .06 : .05), 0], body);
    band.scale.z = .72 * (.6 + .4 * build) / 1;
    if (!BT.skirt) { const cap = mesh(new THREE.SphereGeometry(torsoW * 1.04, 22, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), bm, [0, waistY - .12, 0], body); cap.scale.set(1, .8, .72 * (.6 + .4 * build)); }
    if (BT.jeans || BT.belt) mesh(new THREE.TorusGeometry(torsoW * 1.03, .009, 6, 28), mat(BT.jeans ? '#5a3a22' : '#16181c', { roughness: .5 }), [0, waistY + .015, 0], body).rotation.x = Math.PI / 2;
    if (BT.jeans || BT.belt) mesh(new THREE.BoxGeometry(.03, .022, .01), mat('#c9a227', { metalness: .7, roughness: .3 }), [0, waistY + .015, -torsoW * .72 * (.6 + .4 * build) - .008], body);
    if (BT.rips) for (const [x, y] of [[-.06, -.08], [.05, -.1]]) mesh(new THREE.CircleGeometry(.018, 10), mat('#cfd8e6'), [x, waistY + y, -torsoW * .72 * (.6 + .4 * build) - .004], body).rotation.y = Math.PI;
    if (BT.track) for (const s2 of [-1, 1]) mesh(new THREE.BoxGeometry(.008, .14, .008), mat('#f4f1ea'), [s2 * torsoW * 1.02, waistY - .05, 0], body);
  }

  marks.push(['hat', head.children.length, body.children.length]);
  /* --- on the head ------------------------------------------------------ */
  const top = R * sy;                                  /* the crown of the head */
  const hatM = (c = L.hat.c, o) => mat(c, { roughness: .75, ...o });
  const hat = HATS[L.hat.s][0];
  const hg = new THREE.Group(); hg.position.y = top * .5; head.add(hg);
  const brim = (r, c, y = 0, z = 0) => mesh(new THREE.CylinderGeometry(r, r, .008, 32), hatM(c), [0, y, z], hg);
  if (hat === 'tuque-pompon' || hat === 'tuque' || hat === 'noel') {
    const cap = mesh(new THREE.SphereGeometry(.122, 24, 14, 0, Math.PI * 2, 0, Math.PI * .5), hatM(hat === 'noel' ? '#d42a2a' : L.hat.c), [0, -.018, .004], hg); cap.scale.set(sx * 1.02, 1.05, sz * 1.02);
    const cuff = mesh(new THREE.TorusGeometry(.118, .02, 10, 32), hatM(hat === 'noel' ? '#ffffff' : shade(L.hat.c, -.15)), [0, -.016, .004], hg); cuff.rotation.x = Math.PI / 2; cuff.scale.set(sx * 1.02, sz * 1.02, 1);
    if (hat === 'tuque-pompon') mesh(new THREE.SphereGeometry(.035, 14, 10), hatM('#ffffff', { roughness: 1 }), [0, .112, 0], hg);
    if (hat === 'noel') { const tip = mesh(new THREE.ConeGeometry(.08, .17, 18), hatM('#d42a2a'), [.05, .13, .03], hg); tip.rotation.z = -.7; mesh(new THREE.SphereGeometry(.03, 12, 10), hatM('#ffffff', { roughness: 1 }), [.13, .17, .04], hg); }
  }
  if (hat === 'casquette' || hat === 'casquette-envers') {
    const back = hat === 'casquette-envers';
    const cap = mesh(new THREE.SphereGeometry(.118, 24, 14, 0, Math.PI * 2, 0, Math.PI * .5), hatM(), [0, -.012, .006], hg); cap.scale.set(sx * 1.02, .9, sz * 1.02);
    const v = mesh(new THREE.CylinderGeometry(.08, .08, .008, 24, 1, false, 0, Math.PI), hatM(shade(L.hat.c, -.12)), [0, -.01, back ? .09 : -.09], hg);
    v.rotation.y = back ? 0 : Math.PI; v.scale.x = 1.1;
    mesh(new THREE.SphereGeometry(.012, 8, 6), hatM(), [0, .093, 0], hg);
  }
  if (hat === 'cowboy') { brim(.2, L.hat.c, -.005).scale.set(1, 1, .85); const c = mesh(new THREE.CylinderGeometry(.08, .1, .12, 20), hatM(), [0, .05, 0], hg); c.scale.z = .85; }
  if (hat === 'beret') { const b = mesh(new THREE.SphereGeometry(.13, 22, 12), hatM(), [-.02, .01, .01], hg); b.scale.set(1.05, .32, 1.05); b.rotation.z = .2; }
  if (hat === 'couronne') {
    const gold = mat('#f2c33a', { metalness: .7, roughness: .25 });
    mesh(new THREE.CylinderGeometry(.088, .09, .05, 24, 1, true), gold, [0, .02, 0], hg).material.side = THREE.DoubleSide;
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; const p = mesh(new THREE.ConeGeometry(.014, .045, 6), gold, [Math.cos(a) * .088, .065, Math.sin(a) * .088], hg); mesh(new THREE.SphereGeometry(.008, 8, 6), mat(['#e0453a', '#3a7be0', '#2fb3a0'][i % 3], { metalness: .3, roughness: .2 }), [Math.cos(a) * .089, .09, Math.sin(a) * .089], hg); }
  }
  if (hat === 'sorcier') { brim(.2, L.hat.c, -.01); const c = mesh(new THREE.ConeGeometry(.11, .3, 22), hatM(), [0, .14, 0], hg); c.rotation.z = .12; mesh(new THREE.TorusGeometry(.105, .012, 8, 24), mat('#f2c33a'), [0, .0, 0], hg).rotation.x = Math.PI / 2; }
  if (hat === 'haut-de-forme') { brim(.15, L.hat.c, -.008); mesh(new THREE.CylinderGeometry(.095, .095, .2, 24), hatM(), [0, .095, 0], hg); mesh(new THREE.CylinderGeometry(.097, .097, .03, 24), mat('#e0453a'), [0, .02, 0], hg); }
  if (hat === 'casque') { const c = mesh(new THREE.SphereGeometry(.128, 24, 14, 0, Math.PI * 2, 0, Math.PI * .56), hatM(L.hat.c, { roughness: .3 }), [0, -.03, .01], hg); c.scale.set(sx, 1, sz * 1.05); const cage = mat('#c9c4ba', { metalness: .7, roughness: .3 }); for (let i = 0; i < 4; i++) mesh(new THREE.TorusGeometry(.115, .003, 4, 24, Math.PI), cage, [0, -.08 - i * .02, -.02], hg).rotation.set(0, 0, 0); }
  if (hat === 'pirate') { const t = mesh(new THREE.CylinderGeometry(.16, .16, .06, 3), hatM('#1c1c1c'), [0, .02, 0], hg); t.rotation.y = Math.PI / 6; mesh(new THREE.CircleGeometry(.025, 12), basic('#ffffff'), [0, .03, -.081], hg).rotation.y = Math.PI; }
  if (hat === 'paille') { brim(.2, '#e8cf8a', -.005); mesh(new THREE.CylinderGeometry(.085, .1, .08, 20), hatM('#e8cf8a'), [0, .035, 0], hg); mesh(new THREE.CylinderGeometry(.101, .101, .02, 20), hatM(L.hat.c), [0, .01, 0], hg); }
  if (hat === 'melon') { brim(.14, L.hat.c, -.008); const d = mesh(new THREE.SphereGeometry(.1, 22, 12, 0, Math.PI * 2, 0, Math.PI / 2), hatM(), [0, 0, 0], hg); d.scale.y = 1.1; }
  if (hat === 'bob') { const c = mesh(new THREE.CylinderGeometry(.095, .16, .07, 24, 1, true), hatM(L.hat.c, { side: THREE.DoubleSide }), [0, -.01, 0], hg); mesh(new THREE.CylinderGeometry(.095, .095, .03, 24), hatM(), [0, .035, 0], hg); }
  if (hat === 'chef') { mesh(new THREE.CylinderGeometry(.1, .1, .1, 22), hatM('#ffffff'), [0, .035, 0], hg); const p = mesh(new THREE.SphereGeometry(.12, 18, 12), hatM('#ffffff', { roughness: 1 }), [0, .12, 0], hg); p.scale.y = .7; }
  if (hat === 'diademe') { const d = mesh(new THREE.TorusGeometry(.1, .006, 6, 30, Math.PI), mat('#e8e4dc', { metalness: .8, roughness: .2 }), [0, -.02, .0], hg); d.rotation.set(-1.25, 0, 0); for (let i = 0; i < 5; i++) mesh(new THREE.OctahedronGeometry(.012), mat(['#e05a9a', '#6fb7ff', '#ffffff'][i % 3], { metalness: .4, roughness: .1 }), [(i - 2) * .035, .012 + (i === 2 ? .01 : 0), -.085 + Math.abs(i - 2) * .012], hg); }
  if (hat === 'licorne') {
    const horn = mesh(new THREE.ConeGeometry(.022, .13, 14), mat('#f6e7a8', { metalness: .4, roughness: .3, emissive: '#5a4a10' }), [0, .085, -.06], hg); horn.rotation.x = -.35;
    for (let i = 0; i < 4; i++) mesh(new THREE.TorusGeometry(.02 - i * .004, .003, 4, 14), mat(['#e05a9a', '#6fb7ff', '#9b5ad6', '#7cc35a'][i]), [0, .045 + i * .025, -.045 - i * .008], hg).rotation.x = Math.PI / 2 - .35;
    for (const s2 of [-1, 1]) { const e = mesh(new THREE.ConeGeometry(.025, .05, 4), mat('#f4f1ea'), [s2 * .07, .02, .01], hg); e.rotation.z = s2 * -.4; }
  }
  if (hat === 'tiare') for (let i = 0; i < 7; i++) { const a = Math.PI * (.2 + i * .1); mesh(new THREE.OctahedronGeometry(.016 + (i === 3 ? .01 : 0)), mat(['#f2c33a', '#e05a9a', '#6fb7ff'][i % 3], { metalness: .5, roughness: .15, emissive: '#3a2a40' }), [-Math.cos(a) * .1, .015 + Math.sin(a) * .03, -Math.sin(a) * .06], hg); }
  if (hat === 'astronaute') {
    const glass = mesh(new THREE.SphereGeometry(.17, 26, 18), mat('#bfe3ff', { transparent: true, opacity: .25, roughness: .05, metalness: .2, depthWrite: false }), [0, -.06, 0], hg);
    const ring = mesh(new THREE.TorusGeometry(.13, .025, 10, 30), mat('#e8e8e8', { roughness: .4 }), [0, -.2, 0], hg); ring.rotation.x = Math.PI / 2;
  }

  marks.push(['phones', head.children.length, body.children.length]);
  /* headphones, animal ears, headbands */
  const ph = PHONES[L.phones.s][0];
  if (ph !== 'aucun') {
    const pm = mat(L.phones.c, { roughness: .4 }), cushion = mat('#2a2a2a', { roughness: .9 });
    const arc = mesh(new THREE.TorusGeometry(R * sx * 1.12, .009, 8, 30, Math.PI), pm, [0, 0, .005], head);
    for (const s of [-1, 1]) {
      const cup = mesh(new THREE.CylinderGeometry(ph === 'gros' ? .05 : .038, ph === 'gros' ? .05 : .038, .03, 20), pm, [s * R * sx * 1.12, -.005, .005], head); cup.rotation.z = Math.PI / 2;
      mesh(new THREE.TorusGeometry(ph === 'gros' ? .04 : .03, .01, 8, 18), cushion, [s * (R * sx * 1.12 - .016), -.005, .005], head).rotation.y = Math.PI / 2;
      if (ph === 'chat') { const e = mesh(new THREE.ConeGeometry(.03, .05, 4), pm, [s * .075, top * .95, 0], head); e.rotation.z = s * -.35; }
    }
  }
  marks.push(['ears', head.children.length, body.children.length]);
  const ear = EARS[L.ears][0];
  if (ear !== 'aucunes') {
    for (const s of [-1, 1]) {
      if (ear === 'lapin') { const e = mesh(new THREE.CapsuleGeometry(.022, .12, 6, 12), mat('#f4f1ea'), [s * .045, top + .07, .01], head); e.rotation.z = s * -.18; e.scale.z = .5; const i = mesh(new THREE.CapsuleGeometry(.012, .09, 6, 10), mat('#f6b6c8'), [s * .045, top + .07, -.002], head); i.rotation.z = s * -.18; i.scale.z = .3; }
      if (ear === 'chat') { const e = mesh(new THREE.ConeGeometry(.035, .06, 4), mat(L.hair.c), [s * .065, top + .01, 0], head); e.rotation.z = s * -.4; e.scale.z = .5; }
      if (ear === 'ours' || ear === 'souris') { const r = ear === 'souris' ? .045 : .033; const e = mesh(new THREE.CylinderGeometry(r, r, .015, 20), mat(ear === 'souris' ? '#9aa0a8' : '#7a5030'), [s * .075, top + .005, .005], head); e.rotation.x = Math.PI / 2; }
      if (ear === 'renne') { const am = mat('#8a5a3a'); const a = mesh(new THREE.CylinderGeometry(.007, .009, .12, 6), am, [s * .055, top + .05, .01], head); a.rotation.z = s * -.35; for (const [dy, dz] of [[.03, .3], [.06, .5]]) { const b = mesh(new THREE.CylinderGeometry(.005, .006, .05, 6), am, [s * (.07 + dy * .25), top + .04 + dy, .01], head); b.rotation.z = s * (dz + .4); } }
    }
  }
  marks.push(['band', head.children.length, body.children.length]);
  const band = BANDS[L.band.s][0];
  if (band !== 'aucun') {
    const bm = mat(L.band.c, { roughness: .6 });
    if (band !== 'etoiles') { const b = mesh(new THREE.TorusGeometry(R * 1.04, band === 'sport' ? .014 : .007, 8, 36), band === 'fleurs' ? mat('#7cc35a') : bm, [0, top * .5, 0], head); b.rotation.x = Math.PI / 2 - .35; b.scale.set(sx, sz, 1); }
    if (band === 'noeud') for (const s of [-1, 1]) { const k = mesh(new THREE.ConeGeometry(.03, .05, 4), bm, [s * .03 + .04, top * .78, -.04], head); k.rotation.z = s * Math.PI / 2; }
    if (band === 'fleurs') for (let i = 0; i < 9; i++) { const a = Math.PI + i / 8 * Math.PI; mesh(new THREE.SphereGeometry(.014, 8, 6), mat(['#e05a9a', '#f2c33a', '#ffffff', '#9b5ad6'][i % 4]), [Math.cos(a) * R * 1.04 * sx, top * .5 + Math.sin(-a) * .03, Math.sin(a) * R * 1.04 * .95], head); }
    if (band === 'etoiles') for (const s of [-1, 0, 1]) { const st = mesh(new THREE.OctahedronGeometry(.02), mat('#f2c33a', { metalness: .5, roughness: .3, emissive: '#6a4a00' }), [s * .05, top + .045 - Math.abs(s) * .02, -.01], head); mesh(new THREE.CylinderGeometry(.002, .002, .05, 4), mat('#333'), [s * .05, top + .015 - Math.abs(s) * .02, -.01], head); }
  }

  marks.push(['glasses', head.children.length, body.children.length]);
  /* glasses and eyewear */
  const GL = GLASSES[L.glasses.s][2];
  if (GL) {
    const fm = mat(L.glasses.c, { roughness: .3, metalness: GL.k === 'thin' || GL.k === 'aviator' ? .7 : .1 });
    const tintC = TINTS[L.glasses.tint][2] || (GL.k === 'sun' ? '#1c1f26' : null);
    const lens = tintC ? mat(tintC, { transparent: true, opacity: .75, roughness: .1, metalness: .3 }) : mat('#dfefff', { transparent: true, opacity: .18, roughness: .05, depthWrite: false });
    const gg = new THREE.Group(); gg.position.copy(surf(0, eyeY, -.004)); gg.position.z -= .012; head.add(gg);
    const th = GL.k === 'thin' ? .0018 : GL.k === 'big' ? .005 : .0035;
    for (const s of [-1, 1]) {
      const g2 = new THREE.Group(); g2.position.x = s * eyeX; gg.add(g2);
      if (GL.k === 'star' || GL.k === 'heart') {
        const sh = new THREE.Shape();
        if (GL.k === 'star') for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? .012 : .026; i ? sh.lineTo(Math.cos(a) * r, Math.sin(a) * r) : sh.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
        else { sh.moveTo(0, -.02); sh.bezierCurveTo(-.034, .004, -.014, .026, 0, .01); sh.bezierCurveTo(.014, .026, .034, .004, 0, -.02); }
        const m = mesh(new THREE.ShapeGeometry(sh), mat(L.glasses.c, { transparent: true, opacity: .55, side: THREE.DoubleSide }), null, g2); m.rotation.y = Math.PI;
        const e = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sh.getPoints(30).map(p => new THREE.Vector3(p.x, p.y, 0)), true), 40, th, 5, true), fm, null, g2);
        continue;
      }
      const w = { round: .021, square: .022, cat: .024, aviator: .023, rect: .025, big: .028, half: .022, thin: .02, sport: .027, sun: .024 }[GL.k];
      const h = { round: .021, square: .018, cat: .016, aviator: .021, rect: .014, big: .026, half: .012, thin: .02, sport: .015, sun: .02 }[GL.k];
      const ring = mesh(new THREE.TorusGeometry(1, th / Math.min(w, h), 6, 30, GL.k === 'half' ? Math.PI : Math.PI * 2), fm, null, g2);
      ring.scale.set(w, h, 1); if (GL.k === 'half') ring.rotation.z = Math.PI;
      if (GL.k === 'square' || GL.k === 'rect') ring.geometry.dispose(), ring.geometry = G(new THREE.TorusGeometry(1, th / Math.min(w, h), 4, 4)), ring.rotation.z = Math.PI / 4, ring.scale.set(w * 1.35, h * 1.35, 1);
      if (GL.k === 'cat') ring.rotation.z = s * .25;
      const ln = mesh(new THREE.CircleGeometry(1, 24), lens, [0, 0, .001], g2); ln.scale.set(w * .95, h * .95, 1); ln.rotation.y = Math.PI;
      if (GL.k === 'aviator') ln.scale.y *= 1.1, ln.position.y = -.003;
    }
    mesh(new THREE.CylinderGeometry(th, th, eyeX * 2 - .04, 6), fm, [0, .004, 0], gg).rotation.z = Math.PI / 2;
    for (const s of [-1, 1]) { const arm = mesh(new THREE.BoxGeometry(th * 1.6, th * 1.6, .1), fm, [s * (R * sx * wAt(eyeY) * .98), .004, .05], gg); }
  }
  const ew = EYEWEAR[L.eyewear][0];
  if (ew === 'vr') { const v = mesh(new THREE.BoxGeometry(.16, .07, .06), mat('#f4f4f2', { roughness: .4 }), [0, eyeY, -R * sz - .01], head); mesh(new THREE.PlaneGeometry(.15, .06), mat('#1b1d22', { roughness: .1, metalness: .5 }), [0, eyeY, -R * sz - .041], head).rotation.y = Math.PI; mesh(new THREE.TorusGeometry(R * 1.05, .008, 6, 30), mat('#2a2a2a'), [0, eyeY, .0], head).rotation.x = Math.PI / 2; }
  if (ew === 'monocle') { const g = new THREE.Group(); g.position.copy(surf(eyeX, eyeY, .012)); head.add(g); mesh(new THREE.TorusGeometry(.022, .0028, 6, 24), mat('#d4a72c', { metalness: .8, roughness: .2 }), null, g); mesh(new THREE.CylinderGeometry(.0008, .0008, .08, 4), mat('#d4a72c'), [.02, -.045, 0], g); }
  if (ew === 'pirate') { const g = new THREE.Group(); g.position.copy(surf(eyeX, eyeY, .006)); facing(g, eyeX, eyeY); head.add(g); const p = mesh(new THREE.CircleGeometry(.026, 18), basic('#111', { side: THREE.DoubleSide }), null, g); p.scale.y = .85; const st = mesh(new THREE.TorusGeometry(R * 1.03, .003, 4, 30), mat('#111'), [0, eyeY + .02, 0], head); st.rotation.set(Math.PI / 2, -.3, 0); }
  if (ew === 'ski') { const v = mesh(new THREE.CapsuleGeometry(.032, .08, 6, 16), mat(L.glasses.c === '#33373e' ? '#f08a24' : L.glasses.c, { roughness: .1, metalness: .6 }), [0, eyeY + .006, -R * sz - .004], head); v.rotation.z = Math.PI / 2; v.scale.z = .5; mesh(new THREE.TorusGeometry(R * 1.05, .01, 6, 30), mat('#2a2a2a'), [0, eyeY + .006, 0], head).rotation.x = Math.PI / 2; }

  marks.push(['neck', head.children.length, body.children.length]);
  /* --- around the neck and on the back ----------------------------------- */
  const nk = NECKS[L.neck.s][0], nm = mat(L.neck.c, { roughness: .8 });
  if (nk === 'foulard' || nk === 'cache-cou') { const r = mesh(new THREE.TorusGeometry(.058, nk === 'cache-cou' ? .03 : .022, 10, 24), nm, [0, -.02, 0], body); r.rotation.x = Math.PI / 2; if (nk === 'foulard') { const t = mesh(new THREE.BoxGeometry(.05, .16, .015), nm, [.035, -.11, -bodyD - .01], body); t.rotation.z = .12; } }
  if (nk === 'cables') ['#e0453a', '#f2c33a', '#2fb3c8', '#7cc35a'].forEach((c, i) => { const pts = []; for (let k = 0; k <= 10; k++) { const a = Math.PI + k / 10 * Math.PI; pts.push(new THREE.Vector3(Math.cos(a) * (.075 + i * .012), -.04 - Math.sin(k / 10 * Math.PI) * (.06 + i * .03), -bodyD * .5 - Math.sin(k / 10 * Math.PI) * bodyD * .55)); } mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, .005, 6, false), mat(c, { roughness: .4 }), null, body); });
  if (nk === 'chaine') for (let k = 0; k < 16; k++) { const a = Math.PI + (k / 15) * Math.PI; const l = mesh(new THREE.TorusGeometry(.008, .0025, 4, 8), mat('#b8bcc4', { metalness: .9, roughness: .3 }), [Math.cos(a) * .072, -.05 - Math.sin((k / 15) * Math.PI) * .07, -bodyD * .55 - Math.sin((k / 15) * Math.PI) * bodyD * .45], body); l.rotation.y = k % 2 ? Math.PI / 2 : 0; }
  if (nk === 'collier') for (let i = 0; i < 18; i++) { const a = Math.PI + (i / 17) * Math.PI; mesh(new THREE.SphereGeometry(.007, 8, 6), mat('#f6f2ea', { roughness: .2, metalness: .2 }), [Math.cos(a) * .07, -.05 + Math.sin(a) * .045 * -1 - .02 * Math.sin((i / 17) * Math.PI), -bodyD * .55 + Math.sin(a) * .02], body); }
  if (nk === 'noeud') for (const s of [-1, 1]) { const b = mesh(new THREE.ConeGeometry(.02, .04, 4), nm, [s * .019, -.06, -bodyD - .008], body); b.rotation.z = s * Math.PI / 2; }
  if (nk === 'cravate') { mesh(new THREE.BoxGeometry(.03, .025, .01), nm, [0, -.06, -bodyD - .008], body); const t = mesh(new THREE.BoxGeometry(.035, .18, .006), nm, [0, -.16, -bodyD - .006], body); }
  if (nk === 'medaille') { const r = mesh(new THREE.TorusGeometry(.07, .004, 6, 24, Math.PI), nm, [0, -.04, -bodyD * .6], body); r.rotation.set(Math.PI / 2 + .9, 0, Math.PI); const m = mesh(new THREE.CylinderGeometry(.025, .025, .006, 20), mat('#f2c33a', { metalness: .8, roughness: .25 }), [0, -.13, -bodyD - .01], body); m.rotation.x = Math.PI / 2; }
  marks.push(['back', head.children.length, body.children.length]);
  const bk = BACKS[L.back.s][0], km = mat(L.back.c, { roughness: .7 });
  const backZ = bodyD + .01;
  if (bk === 'sac') { const b = mesh(new THREE.BoxGeometry(.22 * build, .26, .09), km, [0, -.24, backZ + .045], body); mesh(new THREE.BoxGeometry(.18, .1, .02), mat(shade(L.back.c, -.15)), [0, -.3, backZ + .1], body); for (const s of [-1, 1]) mesh(new THREE.BoxGeometry(.025, .28, .012), mat('#33373e'), [s * .07, -.2, -bodyD - .002], body); }
  if (bk === 'cape') { const c = mesh(new THREE.CylinderGeometry(.13, .27, .55, 24, 1, true, Math.PI / 2 + .3, Math.PI - .6), mat(L.back.c, { side: THREE.DoubleSide, roughness: .7 }), [0, -.33, .02], body); c.scale.z = 1.1; }
  if (bk === 'ange' || bk === 'fee' || bk === 'papillon') {
    const wm = bk === 'ange' ? mat('#ffffff', { roughness: .9, side: THREE.DoubleSide }) : mat(bk === 'fee' ? '#bfe8ff' : L.back.c, { transparent: true, opacity: bk === 'fee' ? .55 : .85, side: THREE.DoubleSide, roughness: .3, depthWrite: false });
    for (const s of [-1, 1]) {
      const wg = new THREE.Group(); wg.position.set(s * .05, -.16, backZ + .02); wg.rotation.y = s * -.5; body.add(wg);
      if (bk === 'ange') for (let i = 0; i < 4; i++) { const f = mesh(new THREE.SphereGeometry(.1 - i * .015, 14, 10), wm, [s * (.1 + i * .05), .05 - i * .03, 0], wg); f.scale.set(1, .45, .15); f.rotation.z = s * (.5 + i * .15); }
      else { const up = mesh(new THREE.CircleGeometry(.13, 24), wm, [s * .12, .06, 0], wg); up.scale.set(1, .7, 1); const lo = mesh(new THREE.CircleGeometry(.08, 20), wm, [s * .09, -.08, 0], wg); }
      wg.userData.flap = s; (fig_flaps).push(wg);
    }
  }
  if (bk === 'guitare') { const g = new THREE.Group(); g.position.set(0, -.25, backZ + .05); g.rotation.z = .7; body.add(g); mesh(new THREE.SphereGeometry(.11, 18, 12), km, [0, -.06, 0], g).scale.z = .35; mesh(new THREE.SphereGeometry(.085, 18, 12), km, [0, .07, 0], g).scale.z = .35; mesh(new THREE.BoxGeometry(.03, .3, .02), mat('#5a3a22'), [0, .27, 0], g); mesh(new THREE.CircleGeometry(.03, 16), basic('#1a1a1a'), [0, 0, .04], g); }

  marks.push(['buddy', head.children.length, body.children.length]);
  /* --- a little friend floating by your shoulder ------------------------ */
  const bud = BUDDIES[L.buddy][0];
  let buddy = null;
  if (bud !== 'aucun') {
    buddy = new THREE.Group(); buddy.position.set(.28, .02, .05); body.add(buddy);
    if (bud === 'abby') {
      const fur = mat('#d9a55a', { roughness: .9 });
      mesh(new THREE.SphereGeometry(.045, 16, 12), fur, null, buddy);
      for (const s of [-1, 1]) { const e = mesh(new THREE.SphereGeometry(.02, 10, 8), mat('#b9803e'), [s * .04, -.005, .005], buddy); e.scale.set(.6, 1.4, .8); mesh(new THREE.SphereGeometry(.006, 8, 6), basic('#1a1a1a'), [s * .016, .01, -.04], buddy); }
      const snout = mesh(new THREE.SphereGeometry(.022, 12, 8), mat('#f0d2a0'), [0, -.012, -.035], buddy); mesh(new THREE.SphereGeometry(.008, 8, 6), basic('#1a1a1a'), [0, -.006, -.056], buddy);
    }
    if (bud === 'etoile' || bud === 'coeur') {
      const sh = new THREE.Shape();
      if (bud === 'etoile') for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? .02 : .045; i ? sh.lineTo(Math.cos(a) * r, Math.sin(a) * r) : sh.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
      else { sh.moveTo(0, -.035); sh.bezierCurveTo(-.06, .006, -.025, .045, 0, .018); sh.bezierCurveTo(.025, .045, .06, .006, 0, -.035); }
      mesh(new THREE.ExtrudeGeometry(sh, { depth: .015, bevelEnabled: true, bevelSize: .004, bevelThickness: .004, bevelSegments: 2 }), mat(bud === 'etoile' ? '#f5c518' : '#e8456b', { emissive: bud === 'etoile' ? '#7a5a00' : '#5a0a20', roughness: .3 }), [0, 0, -.007], buddy);
    }
    if (bud === 'flocon') { const fm = mat('#cfeaff', { emissive: '#2a5a8a', roughness: .2 }); for (let i = 0; i < 3; i++) { const b = mesh(new THREE.BoxGeometry(.09, .008, .008), fm, null, buddy); b.rotation.z = i * Math.PI / 3; } }
    if (bud === 'drone') { mesh(new THREE.BoxGeometry(.06, .015, .06), mat('#33373e', { roughness: .4 }), null, buddy); for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) mesh(new THREE.CylinderGeometry(.022, .022, .003, 14), mat('#9aa3ad', { transparent: true, opacity: .6 }), [x * .04, .012, z * .04], buddy); mesh(new THREE.SphereGeometry(.006, 8, 6), basic('#2fe07a'), [0, 0, -.032], buddy); }
    if (bud === 'papillon') { const wm = mat('#9b5ad6', { side: THREE.DoubleSide, roughness: .4 }); for (const s of [-1, 1]) { const w = mesh(new THREE.CircleGeometry(.03, 16), wm, [s * .025, 0, 0], buddy); w.rotation.y = s * .6; fig_flaps.push(w); w.userData.flap = s; w.userData.small = 1; } mesh(new THREE.CapsuleGeometry(.004, .03, 4, 6), mat('#2a2a2a'), null, buddy); }
  }

  marks.push(['aura', head.children.length, body.children.length]);
  /* --- an aura: a few drifting sparkles around you (never on Quest 2) --- */
  let aura = null;
  const au = AURAS[L.aura][0];
  if (au !== 'aucune' && !low) {
    const N = 26, cv = document.createElement('canvas'); cv.width = cv.height = 64;
    const g = cv.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle';
    if (au === 'etincelles' || au === 'lueur') { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, au === 'lueur' ? 'rgba(255,240,180,.9)' : '#fff'); gr.addColorStop(.25, au === 'lueur' ? 'rgba(255,200,120,.5)' : 'rgba(255,230,120,.9)'); gr.addColorStop(1, 'rgba(255,200,80,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); }
    else { g.font = '48px sans-serif'; g.fillStyle = au === 'coeurs' ? '#ff4f7f' : au === 'notes' ? '#7a5cff' : '#ffffff'; g.fillText(au === 'coeurs' ? '♥' : au === 'notes' ? '♪' : '❄', 32, 34); }
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
    const pos = new Float32Array(N * 3), seed = Array.from({ length: N }, () => [Math.random() * Math.PI * 2, Math.random(), .18 + Math.random() * .14, .3 + Math.random() * .6]);
    const geo = G(new THREE.BufferGeometry()); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pm = new THREE.PointsMaterial({ map: t, size: au === 'lueur' ? .09 : .04, transparent: true, depthWrite: false, blending: au === 'etincelles' || au === 'lueur' ? THREE.AdditiveBlending : THREE.NormalBlending });
    mats.push(pm);
    aura = new THREE.Points(geo, pm); aura.frustumCulled = false; body.add(aura);
    aura.userData = { seed, pos, rise: au === 'neige' ? -1 : 1 };
  }

  function tick(t) {
    if (buddy) { buddy.position.y = .04 + Math.sin(t * 1.8) * .025; buddy.rotation.y = Math.sin(t * .7) * .5; }
    for (const w of fig_flaps) w.rotation.y = w.userData.flap * ((w.userData.small ? .6 : -.5) + Math.sin(t * (w.userData.small ? 9 : 2.2)) * (w.userData.small ? .7 : .12));
    if (aura) {
      const { seed, pos, rise } = aura.userData;
      seed.forEach(([a, ph, r, sp], i) => {
        const k = ((t * sp * .25 + ph) % 1);
        pos[i * 3] = Math.cos(a + t * .4 * sp) * r; pos[i * 3 + 2] = Math.sin(a + t * .4 * sp) * r;
        pos[i * 3 + 1] = rise > 0 ? -.5 + k * .75 : .25 - k * .75;
      });
      aura.geometry.attributes.position.needsUpdate = true;
    }
  }

  marks.push(['arms', head.children.length, body.children.length]);
  /* --- arms: shoulder to elbow to wrist, bent toward wherever the hand is --
     Each frame the caller gives the wrists (world positions, or null for a
     hand that is not there, which then hangs). Elbows bend down, back and out. */
  const armG = new THREE.Group(); body.add(armG);
  const longSleeve = T.sleeves === 'long', bare = T.sleeves === 'none';
  const upperM = bare ? skinM : shM, foreM = longSleeve ? shM : skinM;
  const UA = .27, FA = .25;
  const arm = [-1, 1].map(side => {
    const up = mesh(new THREE.CapsuleGeometry(.036 * (.85 + .15 * build), 1, 4, 12), upperM, null, armG);
    const fo = mesh(new THREE.CapsuleGeometry(.03 * (.85 + .15 * build), 1, 4, 12), foreM, null, armG);
    const el = mesh(new THREE.SphereGeometry(.034 * (.85 + .15 * build), 12, 8), longSleeve ? shM : bare ? skinM : skinM, null, armG);
    return { side, up, fo, el, S: new THREE.Vector3(side * .19 * shw * build, -.085, 0), W: new THREE.Vector3(), E: new THREE.Vector3() };
  });
  const _d = new THREE.Vector3(), _p = new THREE.Vector3(), _y = new THREE.Vector3(0, 1, 0), _m = new THREE.Vector3();
  const limb = (m, a, b) => {
    _d.subVectors(b, a); const len = _d.length();
    m.position.copy(a).add(b).multiplyScalar(.5);
    m.scale.set(1, Math.max(.01, len - .05), 1);
    m.quaternion.setFromUnitVectors(_y, _d.normalize());
  };
  function arms(lw, rw) {
    body.updateMatrixWorld();
    for (const a of arm) {
      const w = a.side < 0 ? lw : rw;
      if (w) { a.W.copy(w); body.worldToLocal(a.W); }
      else a.W.set(a.side * .22 * shw * build, -.58, .04);          /* a hand that is not there: hanging */
      _d.subVectors(a.W, a.S);
      let d = _d.length(); const max = UA + FA - .002;
      if (d > max) { _d.setLength(max); a.W.copy(a.S).add(_d); d = max; }
      d = Math.max(d, .06);
      const dir = _d.normalize();
      const x = (UA * UA - FA * FA + d * d) / (2 * d), h = Math.sqrt(Math.max(0, UA * UA - x * x));
      _p.set(a.side * .45, -1, .55);                                     /* elbows: down, back, out */
      _p.addScaledVector(dir, -_p.dot(dir)).normalize();
      a.E.copy(a.S).addScaledVector(dir, x).addScaledVector(_p, h);
      limb(a.up, a.S, a.E); limb(a.fo, a.E, a.W); a.el.position.copy(a.E);
    }
  }
  arms(null, null);

  /* the hands' colour, for the Quest-style hands avatars.js draws */
  const handLook = { s: L.hands.s, color: L.hands.s === 0 ? L.skin : L.hands.s === 3 ? '#aab4c0' : L.hands.c, ghost: L.hands.s === 4 };

  /* a shop display keeps only the parts it shows */
  if (parts) {
    marks.push(['end', head.children.length, body.children.length]);
    const drop = [];
    for (let i = 0; i < marks.length - 1; i++) {
      const [k, h0, b0] = marks[i], [, h1, b1] = marks[i + 1];
      if (parts.has(k)) continue;
      drop.push(...head.children.slice(h0, h1), ...body.children.slice(b0, b1));
    }
    for (const o of drop) o.parent.remove(o);
    if (!parts.has('skull')) head.children.slice(0, marks[0] ? marks[0][1] : 0).forEach(o => head.remove(o));
  }
  /* a child is a smaller figure, an adult a larger one (head stays at the headset) */
  { const k = L.age ? 1.12 : .84; head.scale.multiplyScalar(k); body.scale.multiplyScalar(k); }
  return {
    head, body, look: L, tick, handLook, arms,
    dispose() { for (const g of geos) g.dispose(); for (const m of mats) { if (m.map) m.map.dispose(); m.dispose(); } },
  };
}

/* ---------------------------------------------------------------- patterns
   Painted once on a canvas and wrapped round the chest. */
function pattern(THREE, kind, c1, c2, num, stripes, ex = {}) {
  if ((kind === 'uni' || !kind) && num == null && !stripes && !ex.print && !ex.crop && !ex.force) return null;
  const W = 512, H = 256, cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  g.fillStyle = c1; g.fillRect(0, 0, W, H);
  g.fillStyle = c2; g.strokeStyle = c2;
  const star = (x, y, r) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); };
  const flake = (x, y, r) => { g.lineWidth = 3; for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; g.beginPath(); g.moveTo(x - Math.cos(a) * r, y - Math.sin(a) * r); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); g.stroke(); } };
  const heart = (x, y, r) => { g.beginPath(); g.moveTo(x, y + r); g.bezierCurveTo(x - r * 1.6, y - r * .2, x - r * .6, y - r * 1.3, x, y - r * .4); g.bezierCurveTo(x + r * .6, y - r * 1.3, x + r * 1.6, y - r * .2, x, y + r); g.fill(); };
  if (kind === 'rayures') for (let y = 0; y < H; y += 40) g.fillRect(0, y, W, 18);
  if (kind === 'carreaux') { g.globalAlpha = .45; for (let i = 0; i < W; i += 48) { g.fillRect(i, 0, 20, H); } for (let j = 0; j < H; j += 48) g.fillRect(0, j, W, 20); g.globalAlpha = 1; }
  if (kind === 'pois') for (let y = 16; y < H; y += 36) for (let x = (y / 36 % 2) * 18 + 16; x < W; x += 36) { g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); }
  if (kind === 'flocons') for (let y = 24; y < H; y += 56) for (let x = (y / 56 % 2) * 32 + 24; x < W; x += 64) flake(x, y, 14);
  if (kind === 'etoiles') for (let y = 24; y < H; y += 52) for (let x = (y / 52 % 2) * 30 + 24; x < W; x += 60) star(x, y, 13);
  if (kind === 'coeurs') for (let y = 26; y < H; y += 52) for (let x = (y / 52 % 2) * 30 + 24; x < W; x += 60) heart(x, y, 11);
  if (kind === 'zigzag') { g.lineWidth = 12; for (let y = 20; y < H; y += 50) { g.beginPath(); for (let x = 0; x <= W; x += 24) g.lineTo(x, y + (x / 24 % 2) * 20); g.stroke(); } }
  if (kind === 'camo') { const cs = [c2, shade(c1, -.3), shade(c1, .25)]; for (let i = 0; i < 70; i++) { g.fillStyle = cs[i % 3]; g.beginPath(); g.ellipse((i * 97) % W, (i * 53) % H, 22 + i % 17, 12 + i % 9, i, 0, 7); g.fill(); } }
  if (kind === 'arcenciel') { const cs = ['#e0453a', '#f08a24', '#f2c33a', '#7cc35a', '#2fb3c8', '#3a7be0', '#9b5ad6']; cs.forEach((c, i) => { g.fillStyle = c; g.fillRect(0, i * H / 7, W, H / 7 + 1); }); }
  if (kind === 'galaxie') { const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#1b1446'); gr.addColorStop(.5, '#4a1f7a'); gr.addColorStop(1, '#0e2a5a'); g.fillStyle = gr; g.fillRect(0, 0, W, H); g.fillStyle = '#fff'; for (let i = 0; i < 160; i++) { g.globalAlpha = .4 + (i % 5) / 8; g.fillRect((i * 131) % W, (i * 71) % H, 2, 2); } g.globalAlpha = 1; star(130, 90, 10); star(380, 170, 8); }
  if (kind === 'noel') {
    g.fillRect(0, 34, W, 14); g.fillRect(0, H - 48, W, 14);
    for (let x = 16; x < W; x += 40) { g.beginPath(); g.moveTo(x, 70); g.lineTo(x + 12, 90); g.lineTo(x, 110); g.lineTo(x - 12, 90); g.fill(); }
    for (let x = 30; x < W; x += 80) { g.beginPath(); g.moveTo(x, 120); g.lineTo(x + 22, 170); g.lineTo(x - 22, 170); g.fill(); g.fillRect(x - 4, 170, 8, 10); }
    for (let x = 70; x < W; x += 80) flake(x, 150, 14);
  }
  if (kind === 'paillettes') for (let i = 0; i < 900; i++) { g.fillStyle = i % 3 ? c2 : '#ffffff'; g.globalAlpha = .5 + (i % 5) / 10; g.beginPath(); g.arc((i * 137) % W, (i * 71) % H, 3 + i % 3, 0, 7); g.fill(); g.globalAlpha = 1; }
  if (kind === 'licornes' || kind === 'fleurs') { g.font = '40px "Apple Color Emoji","Noto Color Emoji",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let y = 30; y < H; y += 64) for (let x = (y / 64 % 2) * 40 + 30; x < W; x += 80) g.fillText(kind === 'licornes' ? '🦄' : '🌸', x, y); }
  if (kind === 'touches') { g.fillStyle = '#f7f7f4'; g.fillRect(0, H * .55, W, H * .35); g.fillStyle = '#16181c'; for (let x = 0; x < W; x += 28) { g.fillRect(x, H * .55, 2, H * .35); if ([0, 1, 3, 4, 5].includes((x / 28) % 7)) g.fillRect(x + 18, H * .55, 16, H * .2); } }
  /* a print on the chest */
  if (ex.print) {
    const cx = ex.force ? W / 2 : W * .75, cy = ex.force ? H * .5 : H * .45;
    g.save(); g.translate(cx, cy); if (ex.force) g.scale(1.6, 1.6);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    if (ex.print === 'synthe') {
      g.strokeStyle = '#2fe0c0'; g.lineWidth = 5; g.beginPath(); for (let x = -50; x <= 50; x += 2) g.lineTo(x, -22 + Math.sin(x / 8) * 12 * (x < 0 ? 1 : Math.sign(Math.sin(x / 8)))); g.stroke();
      g.fillStyle = '#f7f7f4'; g.fillRect(-50, 0, 100, 30); g.fillStyle = '#16181c'; for (let k = 0; k < 7; k++) { g.fillRect(-50 + k * 14.3, 0, 1.5, 30); if (k % 7 !== 2 && k % 7 !== 6) g.fillRect(-41 + k * 14.3, 0, 9, 17); }
      g.font = '800 14px Arial'; g.fillStyle = '#2fe0c0'; g.fillText('MOOG-ISH', 0, 44);
    } else if (ex.print === 'onde') { g.strokeStyle = '#f2c33a'; g.lineWidth = 5; g.beginPath(); for (let x = -50; x <= 50; x += 2) g.lineTo(x, ((x + 50) % 25) - 12); g.stroke(); }
    else if (ex.print === 'groupe' || ex.print === 'eclair') {
      g.fillStyle = '#f7f7f4'; g.font = '900 26px Impact, Arial Black, sans-serif'; g.fillText(ex.print === 'groupe' ? 'LES CHATS' : 'GRUNGE', 0, -28); g.fillText(ex.print === 'groupe' ? 'SAUVAGES' : '', 0, 34);
      g.fillStyle = '#f2c33a'; g.beginPath(); g.moveTo(6, -16); g.lineTo(-14, 6); g.lineTo(0, 6); g.lineTo(-6, 26); g.lineTo(14, 0); g.lineTo(0, 0); g.closePath(); g.fill();
    } else { g.font = '70px "Apple Color Emoji","Noto Color Emoji",sans-serif'; g.fillText(ex.print === 'licorne' ? '🦄' : '🦖', 0, 0); if (ex.print === 'licorne') { const cs = ['#e0453a', '#f2c33a', '#7cc35a', '#3a7be0', '#9b5ad6']; cs.forEach((c, i) => { g.strokeStyle = c; g.lineWidth = 4; g.beginPath(); g.arc(0, 50, 58 - i * 5, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); }); } }
    g.restore();
  }
  /* a crop top: skin shows at the bottom */
  if (ex.crop) { g.fillStyle = ex.crop; g.fillRect(0, H * .72, W, H * .28); }
  if (stripes) { g.fillStyle = c2; g.fillRect(0, H * .66, W, 18); g.fillRect(0, H * .66 + 30, W, 10); }
  if (num != null) {
    g.fillStyle = c2; g.font = '800 92px "Avenir Next", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(String(num), W * .75, H * .42);   /* the front of the capsule faces -Z, which lands on the right three-quarters */
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4;
  return t;
}
