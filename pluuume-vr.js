/* La Magie de Pluuume as a place.

   Not the app's cards on baubles: a VR game built for a child standing in
   a room. The room is the family's living room at Christmas, after their
   own things: the tree in its wicker basket with warm lights and rose,
   burgundy, pearl and champagne baubles, the plywood dodos box counting
   the real sleeps to Christmas, the blow-mold Santa and his candle, the
   lantern snow globe, the white ceramic tree, the snow-globe locomotive,
   the garland on the railing, the guitar on the wall (pluuume-props.js).

   The games happen around her, in the things of the room:
   - Compter: the things are hidden all around her. She finds and touches
     each one, it flies into the dodos box and Pluuume counts out loud.
     Then: how many did you put in the box?
   - Calculer: two groups fly together for a plus; for a minus Abby comes
     and eats some. Then: how many now?
   - b ou d: the letters swirl inside a giant snow globe like glitter, and
     she catches the right ones.
   - Syllabes, Mots: the locomotive pulls in with empty wagons, the pieces
     float around her as paper lanterns, she sends them into the wagons in
     order, and the train toots away with the word.
   Presents are the menu: she opens one to play. Every round hangs a new
   bauble on the tree, flown there in front of her.

   Same words, same rules as the app: rounds of five, no timers, no
   penalties, the right answer glows after two misses, levels move at 80 %
   and 25 %. Same save: the app and this room share the GitHub Pages origin,
   so her name, stars and baubles are the ones she has in the app. */

import { familyThings } from './pluuume-family.js';
import { block, softBox, soften } from './soft.js';
import { dogs } from './beasts.js';
import { PHONE as ON_PHONE, OLD } from './lean.js';
import { envData, envTexture } from './photo.js';
import { lineBag, LINES } from './pluuume-lines.js';
import { pluuumeIn, allOf } from './pluuume-langues.js';
import { lang, tr } from './lang.js';
import { sayAll, hush } from './voix-lab.js';
import { makeProps } from './pluuume-props.js';
import { makeDeco } from './pluuume-deco.js';
import { makeHome } from './pluuume-home.js';
import { makeColoring } from './pluuume-color.js';

/* ---------------- the app's own data ---------------- */
const STORE = 'etincelle_v1';
const GAME_MAX = { compte: 3, calcul: 4, dictee: 3, parts: 3, chiffres: 3, ecrire: 3, lettres: 3, syllabes: 2, mots: 3, laby: 3, miroir: 2 };
const ROUND_N = { chiffres: 4, ecrire: 4, laby: 3, miroir: 3 };
/* all eleven of the app's games, in the app's order */
const GAMES = [
  ['compte',   'Compter',    '🎁', '#fda4af'],
  ['calcul',   'Calculer',   '➕', '#c4b5fd'],
  ['dictee',   'Dictée',     '🎧', '#a5b4fc'],
  ['parts',    'Les parts',  '🍰', '#fdba74'],
  ['chiffres', 'Chiffres',   '✍️', '#93c5fd'],
  ['ecrire',   'Lettres',    '🖍️', '#99f6e4'],
  ['lettres',  'b ou d ?',   '🔎', '#a7f3d0'],
  ['syllabes', 'Syllabes',   '🧩', '#fde68a'],
  ['mots',     'Mots',       '📖', '#f9a8d4'],
  ['laby',     'Labyrinthe', '🌀', '#bef264'],
  ['miroir',   'Miroir',     '🦋', '#fbcfe8']
];
const ITEMS = [['mug', 'tasses'], ['🎁', 'cadeaux'], ['🎄', 'sapins'], ['⭐', 'étoiles'], ['🍪', 'biscuits'], ['🦌', 'rennes'], ['🔔', 'cloches'], ['🍬', 'bonbons'], ['❄️', 'flocons'], ['🧦', 'chaussettes'], ['⛄', 'bonshommes de neige']];
/* What Pluuume and Abby say: 1500 lines in pluuume-lines.js, each kind a
   shuffled bag that never repeats a line until it has used them all. The
   kind of praise follows the moment (see praiseKind, set in mount). */
/* in another language: its own lines, questions and words (pluuume-langues.js); null in French */
const LG = pluuumeIn(lang()), KNOWN = LG ? new Set(allOf(LG.l)) : null;
const BAG = lineBag(LG ? LG.lines : LINES);
let praiseKind = () => 'praise';
const PRAISE = () => BAG.next(praiseKind());
const ENCOURAGE = () => BAG.next('encourage');
const HINT = () => BAG.next('hint');
const TICKLE = () => BAG.next('tickle');
const ABBY_LINES = () => BAG.next('abby');
const MNEMO = LG ? LG.W.mnemo : { b: ['🍬', 'bonbon', 'b'], d: ['🦃', 'dinde', 'd'], p: ['🎅', 'père Noël', 'p'], q: ['4️⃣', 'quatre', 'q'], m: ['🧤', 'mitaine', 'm'], n: ['❄️', 'neige', 'n'] };
const SYL1 = LG ? LG.W.syl1 : [['sapin', 'sa|pin', '🎄'], ['lutin', 'lu|tin', '🧝'], ['cadeau', 'ca|deau', '🎁'], ['bougie', 'bou|gie', '🕯️'], ['renne', 'ren|ne', '🦌'],
  ['neige', 'nei|ge', '❄️'], ['cloche', 'clo|che', '🔔'], ['bonbon', 'bon|bon', '🍬'], ['gâteau', 'gâ|teau', '🎂'], ['chapeau', 'cha|peau', '🎩'],
  ['biscuit', 'bis|cuit', '🍪'], ['traîneau', 'traî|neau', '🛷'], ['bûche', 'bû|che', '🪵'], ['lune', 'lu|ne', '🌙']];
const SYL2 = LG ? LG.W.syl2 : [['étoile', 'é|toi|le', '⭐'], ['chocolat', 'cho|co|lat', '🍫'], ['mitaine', 'mi|tai|ne', '🧤'], ['chaussette', 'chaus|set|te', '🧦'],
  ['bonhomme', 'bon|hom|me', '⛄'], ['écureuil', 'é|cu|reuil', '🐿️'], ['papillote', 'pa|pil|lo|te', '🍬'], ['guirlande', 'guir|lan|de', '✨']];
const W_SHORT = LG ? LG.W.short : [['lune', '🌙'], ['ange', '👼'], ['ours', '🧸'], ['nez', '👃'], ['roi', '👑'], ['lait', '🥛'], ['bol', '🥣'], ['dinde', '🦃'], ['botte', '👢'], ['pain', '🍞'], ['pomme', '🍎'], ['sapin', '🎄'], ['neige', '❄️'], ['fée', '🧚']];
const W_LONG = LG ? LG.W.long : [['lutin', '🧝'], ['renne', '🦌'], ['cadeau', '🎁'], ['étoile', '⭐'], ['bougie', '🕯️'], ['cloche', '🔔'], ['bûche', '🪵'], ['biscuit', '🍪'],
  ['chapeau', '🎩'], ['mitaine', '🧤'], ['traîneau', '🛷'], ['chocolat', '🍫'], ['bonbon', '🍬'], ['bonhomme', '⛄']];
const CONF = LG ? {} : { b: ['d', 'p'], d: ['b', 'q'], p: ['q', 'b'], q: ['p', 'd'], m: ['n', 'u'], n: ['m', 'u'], u: ['n', 'v'], e: ['a', 'é'], é: ['è', 'e'], a: ['o', 'e'], o: ['a', 'u'], i: ['l', 'j'], l: ['i', 't'], t: ['f', 'l'], s: ['z', 'c'], c: ['s', 'k'], r: ['n', 'l'], f: ['t', 'v'], g: ['j', 'q'], h: ['n', 'k'], z: ['s', 'n'], è: ['é', 'e'], û: ['u', 'ü'], î: ['i', 'ï'], x: ['s', 'z'], v: ['f', 'u'] };

/* French small words: « d’étoiles », « toutes les cloches » */
const FEM = new Set(['étoiles', 'cloches', 'chaussettes']);
const de = pl => (/^[aeiouéèêh]/i.test(pl) ? 'd’' : 'de ') + pl;
const tous = pl => (FEM.has(pl) ? 'toutes' : 'tous') + ' les ' + pl;
/* The dice. During a question they are seeded, so a friend watching from
   another headset rolls exactly what the player rolled and sees the same
   question; the rest of the time they are just Math.random. */
let RNG = Math.random;
const seeded = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const rand = (a, b) => Math.floor(RNG() * (b - a + 1)) + a;
const pick = a => typeof a === 'function' ? a() : a[Math.floor(RNG() * a.length)];
/* for what happens on its own clock (Pluuume wandering, a tickle): never the seeded dice */
const pickRaw = a => typeof a === 'function' ? a() : a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(RNG() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function near(n, k, lo, hi) {
  const s = new Set([n]);
  let g = 0;
  while (s.size < k && g++ < 50) { const v = n + pick([-2, -1, 1, 2, 3]); if (v >= lo && v <= hi) s.add(v); }
  return shuffle([...s]);
}

const FONT = '"Andika", "Lexend", "Chalkboard SE", "Comic Sans MS", "Arial Rounded MT Bold", "Avenir Next", system-ui, sans-serif';
const INK = '#5b2a86';

import { makeMirror } from './avatar-room.js';
import { makePersonSelf } from './people/self.js';

export function mount({ THREE, scene, camera, leave, low = false, net = null, standAt = null, renderer = null, goCabine = null, goStreet = null, ownHands = () => [null, null], isRay = () => false }) {
  const group = new THREE.Group();
  group.visible = false;
  scene.add(group);

  /* ---------------- save: the app's own ---------------- */
  let DB;
  const load = () => {
    try { DB = JSON.parse(localStorage.getItem(STORE)) || null; } catch (e) { DB = null; }
    if (!DB) DB = { players: {}, current: null, settings: {} };
    if (!DB.players) DB.players = {};
  };
  const save = () => { try { localStorage.setItem(STORE, JSON.stringify(DB)); } catch (e) {} };
  load();
  let P = null, NAME = '';
  const usePlayer = name => {
    P = name ? DB.players[name] : null;
    NAME = name || '';
    if (P) { DB.current = name; P.last = Date.now(); save(); }
  };

  let sinceName = 99;
  const useName = () => { const u = sinceName >= 4 || (sinceName >= 2 && Math.random() < .35); sinceName = u ? 0 : sinceName + 1; return u; };
  function fmt(s) {
    if (!s.includes('{n}')) return s;
    const spoken = (watching ? leadName : NAME).replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}\u{20E3}]/gu, '').trim();
    if (useName() && spoken) return s.replace(/\{n\}/g, spoken);
    return s.replace(/\b(pour|de|avec) \{n\}/g, '$1 toi').replace(/\s*,\s*\{n\}/g, '').replace(/\s*\{n\}\s*,/g, ',')
            .replace(/\s*\{n\}/g, '').replace(/\s+([!?.])/g, ' $1').replace(/^\s+/, '');
  }

  /* ---------------- voice: hers only ----------------
     Every sentence is a recording made on the Mac mini by the local voice
     engine (~/voice-engine), served from the Pluuume app's site. No Google
     voice and no device voice. A sentence is looked up whole, then in pieces,
     then word by word. Names are never said: they are not in the recordings. */
  const PV_BASE = 'https://raymalonemac.github.io/pluuume/voice/';
  const PV_NU = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize'];
  const PV_NT = { 2: 'vingt', 3: 'trente', 4: 'quarante', 5: 'cinquante', 6: 'soixante' };
  function pvU99(n) {
    if (n < 17) return PV_NU[n];
    if (n < 20) return 'dix-' + PV_NU[n - 10];
    const t = Math.floor(n / 10), u = n % 10;
    if (t === 7) return u === 1 ? 'soixante et onze' : 'soixante-' + pvU99(10 + u);
    if (t === 8) return u === 0 ? 'quatre-vingts' : 'quatre-vingt-' + PV_NU[u];
    if (t === 9) return 'quatre-vingt-' + pvU99(10 + u);
    return PV_NT[t] + (u === 0 ? '' : u === 1 ? ' et un' : '-' + PV_NU[u]);
  }
  function pvNombre(n) {
    const h = Math.floor(n / 100), r = n % 100;
    if (!h) return pvU99(r);
    const c = h === 1 ? 'cent' : PV_NU[h] + ' cent' + (r === 0 ? 's' : '');
    return r ? c + ' ' + pvU99(r) : c;
  }
  /* the same sentence always gives the same key: no emoji, no quotes, numbers in words */
  const pvNorm = s => String(s).normalize('NFC')
    .replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}\u{20E3}]/gu, '')
    .replace(/[«»“”"]/g, '').replace(/[’‘`]/g, "'").replace(/…/g, '...')
    .replace(/\d+/g, d => +d < 1000 ? pvNombre(+d) : d)
    .replace(/\s+([!?.,;:])/g, '$1').replace(/\s+/g, ' ').trim();
  const pvKey = s => pvNorm(s).toLowerCase();
  const pvSents = k => k.split(/(?<=[.!?])\s+/).filter(Boolean);
  const pvWords = s => s.replace(/[!?.,;:()]/g, ' ').split(/\s+/).filter(Boolean);
  let PV = null, PVB = null, pvPending = null;
  fetch(PV_BASE + 'lines.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : null).then(j => {
    if (!j || !j.lines) return;
    PV = j.lines; PVB = {};
    for (const k in PV) { const b = k.replace(/[.!?]+$/, ''); if (!(b in PVB)) PVB[b] = PV[k]; }
    if (pvPending) { const t = pvPending; pvPending = null; speak(t); }
  }).catch(() => {});
  const pvLook = k => PV[k] || PVB[k] || PVB[k.replace(/[.!?]+$/, '')] || null;
  /* the clips for a sentence: whole sentences first, then pieces (at : and ;, then at commas), and last word by word */
  function pvPlan(text) {
    const out = [], s = pvSents(pvKey(text));
    for (let i = 0; i < s.length;) {
      let j = s.length, f = null;
      for (; j > i; j--) if ((f = pvLook(s.slice(i, j).join(' ')))) break;
      if (f) { out.push({ f, gap: 220 }); i = j; continue; }
      for (const part of s[i].split(/(?<=[:;])\s+/)) {
        const g = pvLook(part);
        if (g) { out.push({ f: g, gap: 120 }); continue; }
        for (const bit of part.split(/(?<=,)\s+/)) {
          const h = pvLook(bit);
          if (h) { out.push({ f: h, gap: 120 }); continue; }
          pvWords(bit).forEach((w, n) => { const x = PV['w:' + w]; if (x) out.push({ f: x, gap: n ? 40 : 120, w: 1 }); });
        }
      }
      i++;
    }
    return out;
  }
  const noName = s => s.replace(/\b(pour|de|avec) \{n\}/g, '$1 toi').replace(/\s*,\s*\{n\}/g, '').replace(/\s*\{n\}\s*,/g, ',')
    .replace(/\s*\{n\}/g, '').replace(/\s+([!?.])/g, ' $1').replace(/^\s+/, '');
  /* the app's own settings, shared through the same save */
  const SET = () => Object.assign({ voice: 1, slow: 0, sfx: 1, abby: 1 }, DB.settings || {});
  const on = v => !!+v;
  const GA = new Audio();
  let talking = false, pvQ = [], pvT = null;
  /* On a phone or a tablet an Audio element may only speak if it was started at the very moment of a touch, and by the time the room is made that
     moment is gone: the mouth moved and nothing was heard. There the clips go through the lab's one sound engine, awake since the first touch. */
  const clips = new Map(); let pvS = null, pvMe = 0;
  const engine = () => ac = globalThis.__vrlabAC || (globalThis.__vrlabAC = new (window.AudioContext || window.webkitAudioContext)());
  const clip = f => { if (!clips.has(f)) { const A = engine(); clips.set(f, fetch(PV_BASE + f).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => new Promise((ok, no) => A.decodeAudioData(b, ok, no))).catch(e => { clips.delete(f); throw e; })); if (clips.size > 40) clips.delete(clips.keys().next().value); } return clips.get(f); };
  const hushClip = () => { pvMe++; const s = pvS; pvS = null; if (s) { s.onended = null; try { s.stop(); } catch (_) {} } };
  function viaEngine(it, orElse) { hushClip(); const me = pvMe, A = engine(); if (A.state !== 'running') A.resume().catch(() => {}); if (pvQ[0]) clip(pvQ[0].f).catch(() => {});
    clip(it.f).then(b => { if (me !== pvMe) return; const s = A.createBufferSource(); s.buffer = b; s.connect(A.destination); s.onended = () => { if (pvS === s) { pvS = null; pvAfter(); } }; s.start(); pvS = s;
      if (A.state === 'running') talking = true; else A.addEventListener('statechange', () => { if (pvS === s) talking = true; }, { once: true }); }).catch(() => { if (me === pvMe) orElse(); }); }
  GA.onplaying = () => { talking = true; };
  function pvNext() {
    const it = pvQ.shift();
    if (!it) { talking = false; return; }
    if (ON_PHONE && !on(SET().slow)) return viaEngine(it, () => byElement(it));
    byElement(it);
  }
  function byElement(it) {
    GA.src = PV_BASE + it.f;
    GA.defaultPlaybackRate = GA.playbackRate = on(SET().slow) ? .85 : 1;
    try { GA.preservesPitch = true; GA.webkitPreservesPitch = true; } catch (_) {}
    talking = true;
    const p = GA.play(); if (p && p.catch) p.catch(pvAfter);
  }
  function pvAfter() {
    clearTimeout(pvT);
    if (!pvQ.length) { talking = false; return; }
    pvT = setTimeout(pvNext, pvQ[0].gap);
  }
  GA.onended = pvAfter; GA.onerror = pvAfter;
  function pvStop() { if (LG) hush(); pvQ = []; clearTimeout(pvT); hushClip(); GA.pause(); talking = false; }
  /* in another language: the sentence as it is if it is one of the game's own, else translated, whole or sentence by sentence */
  const elsewhere = t => { t = noName(String(t)).trim(); if (!t) return []; if (KNOWN.has(t)) return [t]; const w = tr(t); if (w !== t) return [w]; const p = t.split(/(?<=[.!?…])\s+(?=[A-ZÀ-Ý])|(?<=[。！？])/).map(x => x.trim()).filter(Boolean); return p.length > 1 ? p.map(x => KNOWN.has(x) ? x : tr(x)) : [t]; };
  function speak(text) {
    if (LG) { hush(); talking = false; if (!on(SET().voice) || !text) return; sayAll([].concat(text).flatMap(elsewhere), { rate: on(SET().slow) ? .85 : 1, on: v => { talking = v; } }); return; }
    pvStop();
    if (!on(SET().voice) || !text) return;
    if (!PV) { pvPending = text; return; }
    pvQ = pvPlan(noName(String(text))); pvNext();
  }
  const quietReferrer = () => {};

  /* ---------------- little sounds ---------------- */
  let ac = null;
  const tone = (f, d = .15, type = 'sine', vol = .18, at = 0, slide = 0) => {
    if (!ac || !on(SET().sfx)) return;
    const t0 = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t0); if (slide) o.frequency.exponentialRampToValueAtTime(f * slide, t0 + d);
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + .01); g.gain.exponentialRampToValueAtTime(.0001, t0 + d);
    o.connect(g).connect(ac.destination); o.start(t0); o.stop(t0 + d + .05);
  };
  const sfx = {
    tap:  () => tone(880, .08, 'triangle', .12),
    ding: () => { tone(1046, .25, 'sine', .16); tone(1568, .3, 'sine', .1, .06); },
    good: () => [784, 988, 1175, 1568].forEach((f, i) => tone(f, .3, 'triangle', .12, i * .08)),
    bad:  () => tone(220, .22, 'sine', .14, 0, .7),
    star: () => [1046, 1318, 1568, 2093, 2637].forEach((f, i) => tone(f, .4, 'sine', .1, i * .1)),
    bark: () => { tone(420, .12, 'sawtooth', .12, 0, .55); tone(380, .14, 'sawtooth', .1, .2, .5); }
  };

  /* ---------------- canvas helpers ---------------- */
  function canvasTex(w, h) {
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    return { cv, ctx: cv.getContext('2d'), tex };
  }
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
  const loadTex = (url, done) => {
    const img = new Image(); img.crossOrigin = 'anonymous';
    img.onload = () => { const t = new THREE.Texture(img); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true; done(t, img); };
    img.src = url;
  };
  /* hidden things must not catch the pointer: the raycaster only skips
     what is off its layer, not what is invisible */
  const show = (m, on) => { m.visible = on; if (on) m.layers.enable(0); else m.layers.disable(0); };


  /* ================= the living room ================= */
  const PR = makeProps(THREE);
  const ROOMP = PR.room(); group.add(ROOMP.group);
  const hemi = new THREE.HemisphereLight(0xfff1e0, 0x5a4030, 1.15); group.add(hemi);
  const amb = new THREE.AmbientLight(0xffe8d0, .35); group.add(amb);
  const winLight = new THREE.DirectionalLight(0xc8d4ff, .55); winLight.position.set(-3, 2.5, -4); group.add(winLight);
  const ceilLight = new THREE.PointLight(0xffe2b8, 2.2, 14, 1.2); ceilLight.position.set(0, 2.6, -.5); group.add(ceilLight);

  const TREE = PR.tree(); TREE.group.position.set(-2.25, 0, -2.55); group.add(TREE.group);
  const DECO = makeDeco(THREE, { W: ROOMP.W, D: ROOMP.D, H: ROOMP.H, dotTex: PR.dotTex, garlandPts: ROOMP.garlandPts, tree: TREE.group.position, window: new THREE.Vector3(-2.3, 0, -ROOMP.D / 2), low });
  group.add(DECO.group);

  /* the family's own things (pluuume-home.js) and the ways round them */
  const HOME = makeHome(THREE, { group, camera, sfx: { tap: () => sfx.tap(), ding: () => sfx.ding() }, say: s => say(s), speak: s => speak(s), burst: (p, n) => burst(p, n), show, loadTex, light: DECO.light, tone: (...a) => tone(...a), leave });
  /* round tables and stands, and where Pluuume and Salem must walk round */
  const woodStd = new THREE.MeshStandardMaterial({ color: 0x5a3a26, roughness: .5 });
  const stand = new THREE.Group(); stand.position.set(5.1, 0, 1.2); group.add(stand);
  { const top = new THREE.Mesh(new THREE.CylinderGeometry(.22, .22, .04, 28), woodStd); top.position.y = .7; stand.add(top);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(.05, .07, .68, 12), woodStd); col.position.y = .35; stand.add(col);
    const ft = new THREE.Mesh(new THREE.CylinderGeometry(.18, .2, .03, 24), woodStd); ft.position.y = .015; stand.add(ft); }
  HOME.bouquet.position.set(5.1, .72, 1.2); HOME.bouquet.rotation.y = -2.2; group.add(HOME.bouquet);
  [[-2.25, -2.55, 1.0], [-4.6, .6, .45], [4.6, -4.6, .5], [-3.0, 5.2, .55], [-5.0, 4.8, .4], [5.1, 1.2, .3], [-1.6, 3.6, .2], [1.6, 3.6, .2]].forEach(a => HOME.ob(...a));
  for (let z = -3; z <= 3.4; z += .5) HOME.ob(5.8, z, .14);
  HOME.ob(5.95, 5.95, .32);   /* the light lectern */
  const EARN_COLS = [0xff6fae, 0xffd36e, 0xc58bff, 0x66e0d0, 0xff9a7a, 0xfff0f6];
  const earned = TREE.earnSpots.map((p, i) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(.06, 18, 12), new THREE.MeshStandardMaterial({ color: EARN_COLS[i % 6], metalness: .55, roughness: .2, emissive: EARN_COLS[i % 6], emissiveIntensity: .35 }));
    m.position.copy(p); m.visible = false; TREE.group.add(m); return m;
  });
  function dressTree() {
    const n = P ? Math.min(24, P.ornaments || 0) : Math.min(24, guestOrn);
    earned.forEach((m, i) => { m.visible = i < n; });
    TREE.star.material.emissiveIntensity = n >= 24 ? 1.4 : .4;
  }
  let guestOrn = 0;

  /* the dodos box: the real count of sleeps to Christmas */
  const BOX = PR.dodosBox(); BOX.group.position.set(-4.6, 0, .6); BOX.group.lookAt(0, 0, 0); group.add(BOX.group);
  const dodos = () => {
    const n = new Date(), t0 = new Date(n.getFullYear(), n.getMonth(), n.getDate());
    let x = new Date(n.getFullYear(), 11, 25); if (t0 > x) x = new Date(n.getFullYear() + 1, 11, 25);
    return Math.round((x - t0) / 864e5);
  };
  BOX.paintLabel(dodos());
  const SURPRISES = [['🍪', 'Un biscuit pour le père Noël !'], ['⛄', 'Un petit bonhomme de neige !'], ['🦌', 'Un renne magique !'], ['🎶', 'Une chanson de Noël !'],
    ['🧸', 'Un ourson tout doux !'], ['🍬', 'Un bonbon à la menthe !'], ['🌟', 'Une étoile filante !'], ['🧦', 'Une chaussette rigolote !'], ['🔔', 'Une clochette qui sonne !'],
    ['🎀', 'Un beau ruban rose !'], ['🦉', 'Un hibou des neiges !'], ['🍫', 'Un chocolat chaud !']];
  let boxOpen = 0, boxWant = 0;
  const boxTop = () => BOX.group.localToWorld(BOX.top.clone());
  function openBox() {
    const n = dodos();
    boxWant = 1; sfx.star(); burst(boxTop(), 50);
    const [e, line] = SURPRISES[(new Date().getDate()) % SURPRISES.length];
    popThing(e, boxTop(), 1.4);
    say(LG ? (n === 0 ? [LG.S.xmas, line] : [...LG.num(n % 1000), LG.S.sleeps, line]) : n === 0 ? `C’est Noël, {n} ! ${line}` : `Encore ${n} dodo${n > 1 ? 's' : ''} avant Noël, {n} ! ${line}`);
    setTimeout(() => { if (state !== 'compte-find') boxWant = 0; }, 4500);
  }
  BOX.pick.forEach(m => { m.userData.onSelect = openBox; });

  /* the blow-mold Santa and his candle, over by the front wall on the left,
     out of the start corner, looking into the room */
  const SANTA = PR.santa(); SANTA.group.scale.setScalar(1.15); SANTA.group.position.set(-3.0, 0, 5.2); SANTA.group.lookAt(0, 0, 0); group.add(SANTA.group);
  /* the sideboard things */
  /* the little things, spread round the room: the lantern on the side
     table, the ceramic tree by the railing, and the locomotive running
     round the tree on its own little track */
  const smallLantern = PR.lantern(1.3); smallLantern.group.position.copy(ROOMP.tableTop); group.add(smallLantern.group);
  const ceramic = PR.ceramicTree(); ceramic.group.scale.setScalar(1.8); ceramic.group.position.set(4.6, 0, -4.6); ceramic.group.lookAt(0, 0, 0); group.add(ceramic.group);
  /* The track: round the whole room by the walls, and a figure 8 with a
     loop round the tree. Where it crosses itself, one pass climbs over the
     other on a little bridge. The locomotive and two wagons follow it,
     always facing along the rails. */
  const TRACK_PTS = [[6.6, -6.6], [3.9, -6.6], [3.0, -6.0], [1.0, -5.55], [-.9, -5.9], [-1.7, -6.5], [-2.3, -6.3], [-3.0, -5.2],   /* out round the hearth */ [-2.2, -3.9], [-1.15, -3.0], [-1.2, -1.9], [-2.2, -1.35], [-3.25, -1.9], [-3.4, -3.0], [-2.7, -3.9], [-2.4, -5.0], [-3.6, -6.0], [-6.6, -5.6], [-6.7, 0], [-6.6, 6.6], [0, 6.7], [6.6, 6.6], [6.7, 0]];
  const flat = new THREE.CatmullRomCurve3(TRACK_PTS.map(([x, z]) => new THREE.Vector3(x, 0, z)), true, 'catmullrom', .5);
  const NS_ = 1400, samp = flat.getSpacedPoints(NS_).slice(0, NS_);
  /* find where it crosses itself and lift one pass over the other */
  const segX = (a, b, c, d) => { const den = (b.x - a.x) * (d.z - c.z) - (b.z - a.z) * (d.x - c.x); if (Math.abs(den) < 1e-9) return false; const u = ((c.x - a.x) * (d.z - c.z) - (c.z - a.z) * (d.x - c.x)) / den, v = ((c.x - a.x) * (b.z - a.z) - (c.z - a.z) * (b.x - a.x)) / den; return u >= 0 && u <= 1 && v >= 0 && v <= 1; };
  let cross = -1;
  for (let i = 0; i < NS_ && cross < 0; i += 2) for (let j = i + 60; j < NS_ - 2; j += 2) { if (j - i > NS_ - 60) break; if (segX(samp[i], samp[i + 2], samp[j], samp[j + 2])) { cross = j; break; } }
  const BR = 90, BRIDGE_H = .22;
  const lifted = samp.map((p, i) => { const d = cross < 0 ? 999 : Math.min(Math.abs(i - cross), NS_ - Math.abs(i - cross)); const k = d < BR ? (1 + Math.cos(Math.PI * d / BR)) / 2 : 0; return new THREE.Vector3(p.x, .012 + BRIDGE_H * k, p.z); });
  const trackCurve = new THREE.CatmullRomCurve3(lifted, true);
  const railMat = new THREE.MeshStandardMaterial({ color: 0x9a8a70, metalness: .8, roughness: .3 });
  const sleeperMat = new THREE.MeshStandardMaterial({ color: 0x5a3a22, roughness: .8 });
  const RS = trackCurve.getSpacedPoints(2400), _t = new THREE.Vector3(), _n = new THREE.Vector3();
  [-1, 1].forEach(side => {
    const off = RS.map((p, i) => { trackCurve.getTangentAt(i / 2400, _t); _n.set(-_t.z, 0, _t.x).normalize(); return p.clone().addScaledVector(_n, side * .045).setY(p.y + .02); });
    group.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(off, true), 2400, .008, 5, true), railMat));
  });
  const nSl = Math.floor(trackCurve.getLength() / .1);
  const sleepers = new THREE.InstancedMesh(block(THREE, .16, .015, .035), sleeperMat, nSl);
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), X = new THREE.Vector3(1, 0, 0);
  for (let i = 0; i < nSl; i++) {
    const u = i / nSl, p = trackCurve.getPointAt(u); trackCurve.getTangentAt(u, _t);
    _q.setFromUnitVectors(X, new THREE.Vector3(-_t.z, 0, _t.x).normalize());
    _m.compose(p.clone().setY(p.y + .008), _q, new THREE.Vector3(1, 1, 1)); sleepers.setMatrixAt(i, _m);
  }
  group.add(sleepers);
  /* posts under the bridge */
  if (cross >= 0) for (let k = -BR + 15; k <= BR - 15; k += 15) {
    const p = lifted[(cross + k + NS_) % NS_]; if (p.y < .06) continue;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(.015, .015, p.y, 6), sleeperMat); post.position.set(p.x, p.y / 2, p.z); group.add(post);
  }
  const smallLoco = PR.locomotive(); smallLoco.group.scale.setScalar(1.1); group.add(smallLoco.group);
  const TRAIN_CARS = [0, 1].map(() => { const w = PR.wagon(); w.group.scale.setScalar(.7); w.sign.visible = false; group.add(w.group); return w.group; });
  const TRACK_LEN = trackCurve.getLength();
  /* smoke from the chimney: soft puffs that rise, swell and fade */
  const puffTex = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const c = cv.getContext('2d'); const r = c.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,.95)'); r.addColorStop(.6, 'rgba(240,240,245,.5)'); r.addColorStop(1, 'rgba(240,240,245,0)'); c.fillStyle = r; c.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(cv); })();
  const puffs = [...Array(28)].map(() => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, transparent: true, depthWrite: false, opacity: 0 })); sp.visible = false; sp.userData.life = 0; group.add(sp); return sp; });
  let puffAt = 0, puffClock = 0, nearTree = false;
  const chimney = new THREE.Vector3(.2, .38, 0);   /* in the locomotive's own frame */
  function choo() {
    /* a steam whistle: two notes a third apart, breathy, twice — choo choo! */
    [0, .55].forEach(at => { tone(587, .38, 'sawtooth', .05, at); tone(740, .38, 'sawtooth', .04, at); tone(880, .38, 'triangle', .04, at); });
    if (ac && on(SET().sfx)) { const n = ac.createBufferSource(), b = ac.createBuffer(1, ac.sampleRate * .9, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * .2 * (1 - i / d.length); n.buffer = b; const f = ac.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 2000; const gn = ac.createGain(); gn.gain.value = .5; n.connect(f).connect(gn).connect(ac.destination); n.start(); }
  }
  let trainU = 0;
  const _up = new THREE.Vector3(0, 1, 0), _f = new THREE.Vector3(), _qq = new THREE.Quaternion(), _mm = new THREE.Matrix4();
  function placeOnTrack(obj, u) {
    u = ((u % 1) + 1) % 1;
    const p = trackCurve.getPointAt(u); trackCurve.getTangentAt(u, _f);
    obj.position.copy(p).setY(p.y + .02);
    /* the models face +x: turn +x onto the direction of travel, keeping upright-ish on the ramps */
    const side = new THREE.Vector3().crossVectors(_up, _f).normalize();
    const up = new THREE.Vector3().crossVectors(_f, side).normalize();
    _mm.makeBasis(_f.clone().normalize(), up, side.negate());
    obj.quaternion.setFromRotationMatrix(_mm);
  }

  /* the giant snow globe for the letters, and the big train for words */
  const GIANT = 3.2;
  const GLOBE = PR.lantern(GIANT); GLOBE.group.position.set(0, 0, -1.95); GLOBE.inner.visible = false; GLOBE.group.visible = false; group.add(GLOBE.group);
  const globeC = () => GLOBE.group.position.clone().add(new THREE.Vector3(0, GLOBE.center.y, 0));
  const TRAIN = new THREE.Group(); TRAIN.visible = false; group.add(TRAIN);
  const LOCO = PR.locomotive(); LOCO.group.scale.setScalar(1.6); TRAIN.add(LOCO.group);
  const WAGONS = [];
  for (let i = 0; i < 7; i++) { const w = PR.wagon(); w.group.scale.setScalar(1.35); TRAIN.add(w.group); WAGONS.push(w); }
  let trainX = 0, trainTo = 0;
  function setTrain(k) {
    const gap = .62, total = .9 + k * gap;
    LOCO.group.position.set(total / 2 - .45, 0, 0);
    WAGONS.forEach((w, i) => { w.group.visible = i < k; w.group.position.set(total / 2 - .9 - gap * (i + .5) - .05, 0, 0); });
    TRAIN.position.set(-6, 0, -1.75); trainX = -6; trainTo = 0; TRAIN.visible = true;
  }
  function paintWagon(w, text, col, dashed) {
    const c = w.tex.userData.c;
    c.clearRect(0, 0, 256, 160);
    PR.rr(c, 6, 6, 244, 148, 26); c.fillStyle = 'rgba(255,250,240,.96)'; c.fill();
    c.lineWidth = 6; c.strokeStyle = dashed ? '#c0398a' : '#d9b54a'; if (dashed) c.setLineDash([14, 10]); c.stroke(); c.setLineDash([]);
    if (text) { c.font = `700 ${String(text).length > 3 ? 64 : 92}px "Andika", ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col || INK; c.fillText(text, 128, 86); }
    w.tex.needsUpdate = true;
  }

  /* ================= Pluuume and Abby ================= */
  /* Pluuume in 3D. He floats round the room on his magic, from one free
     spot to the next (as in the app, every 9 to 16 seconds and at each new
     question), turns to her, waves his wand when he talks, blinks, and
     giggles when she touches him. */
  const PLU = PR.sloth();
  const plu = PLU.group;
  plu.scale.setScalar(1.35);
  /* places on the floor he walks between, round her but off the middle */
  const PLU_SPOTS = [[2.4, -2.2], [-.4, -3.2], [3.4, .4], [-3.2, -.2], [1.8, 1.8], [-1.6, 2.6], [3.8, -3.0], [-4.4, -3.8],
    [.3, 3.6], [-4.8, 2.6], [3.4, 3.2], [-1.2, -.9], [1.4, -.9]].map(([x, z]) => new THREE.Vector3(x, 0, z));
  const PLU_HOME = PLU_SPOTS[0].clone();
  plu.position.copy(PLU_HOME);
  const pluFly = { from: PLU_HOME.clone(), to: PLU_HOME.clone(), t: 1, next: 12, wave: 0, blink: 0, giggle: 0 };
  /* little blue hearts that puff out behind him when he walks away from her */
  const heartTex = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const c = cv.getContext('2d');
    c.fillStyle = '#5ab4ff'; c.beginPath(); c.moveTo(32, 54); c.bezierCurveTo(4, 36, 6, 10, 22, 10); c.bezierCurveTo(28, 10, 32, 16, 32, 20); c.bezierCurveTo(32, 16, 36, 10, 42, 10); c.bezierCurveTo(58, 10, 60, 36, 32, 54); c.fill();
    c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(22, 20, 5, 3, -.6, 0, 7); c.fill(); return new THREE.CanvasTexture(cv); })();
  const hearts = [...Array(18)].map(() => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: heartTex, transparent: true, depthWrite: false })); sp.visible = false; sp.userData.life = 0; group.add(sp); return sp; });
  let heartAt = 0, heartClock = 0;
  function pluGo(spot) {
    /* now and then he wanders off away from her, on purpose */
    const away = Math.random() < .4;
    const her = new THREE.Vector3(); camera.getWorldPosition(her); her.y = 0;
    const far = PLU_SPOTS.filter(p => p.distanceTo(pluFly.to) > .5 && (!away || p.distanceTo(her) > pluFly.to.distanceTo(her) + .4));
    const to = spot || pickRaw(far.length ? far : PLU_SPOTS.filter(p => p.distanceTo(pluFly.to) > .5));
    pluFly.from.copy(plu.position); pluFly.to.copy(to); pluFly.t = 0; pluFly.next = 9 + Math.random() * 7;
    pluWalk.go(to);
  }
  /* what is in the way right now: the room's things, the presents and
     cake tables that are out, the giant globe, her, and each other */
  const _wp = new THREE.Vector3();
  const obstacles = who => {
    const out = HOME.statics.slice();
    PRES.forEach(p => { if (p.group.visible) out.push({ x: p.group.position.x, z: p.group.position.z, r: .28 }); });
    stands.forEach(st => { if (st.visible) { st.getWorldPosition(_wp); out.push({ x: _wp.x, z: _wp.z, r: .35 }); } });
    if (COLOR.isOpen) out.push({ x: 0, z: -1.55, r: 1.05 });
    if (GLOBE.group.visible) out.push({ x: GLOBE.group.position.x, z: GLOBE.group.position.z, r: 1.3 });
    camera.getWorldPosition(_wp); out.push({ x: _wp.x, z: _wp.z, r: .35 });
    if (who !== 'cat') out.push({ x: HOME.cat.position.x, z: HOME.cat.position.z, r: .2 });
    if (who !== 'plu') out.push({ x: plu.position.x, z: plu.position.z, r: .3 });
    return out;
  };
  const pluWalk = HOME.walker(plu, .75, () => obstacles('plu'));
  HOME.startCat([[-1.4, -1.0], [-4.0, 1.7], [3.6, -1.8], [-4.2, 4.0], [.5, 5.2], [4.0, -5.4], [-5.4, -1.0], [2.6, 3.8], [-.5, -5.6]].map(([x, z]) => new THREE.Vector3(x, 0, z)), () => obstacles('cat'));
  PLU.picks.forEach(m => { m.userData.onSelect = () => { sfx.tap(); burst(plu.position.clone().add(new THREE.Vector3(0, .6, 0)), 40); pluFly.giggle = 1; speak(pickRaw(TICKLE)); }; });
  group.add(plu);
  /* Abby herself: a golden retriever who lives in this room. She strolls about and sits down here and there; called, she trots over and sits in front of you */
  const PACK = dogs(THREE, { lite: low || ON_PHONE, env: (() => { const D = envData(THREE, 'room'); return D ? envTexture(THREE, D) : null; })() }), ABBY = PACK.add(group, { x: -2.6, z: 2.4, yaw: .6, mode: 'sit', scale: .96, joy: .5 });
  const SALEM = PACK.add(group, { kind: 'cat', scale: .5, fur: .9, joy: 0, x: HOME.cat.position.x, z: HOME.cat.position.z, onReady: () => { for (const o of HOME.cat.userData.old) o.visible = false; } }); let salX = 0, salZ = 0; const salV = new THREE.Vector3();
  const abby = new THREE.Mesh(block(THREE, .42, .95, .9), new THREE.MeshBasicMaterial({ visible: false })); abby.position.set(ABBY.x, .46, ABBY.z);
  abby.userData.onSelect = () => { sfx.bark(); ABBY.joy = 1; abbyGlad = 4; burst(abby.position.clone().add(new THREE.Vector3(0, .5, 0)), 30); speak(pickRaw(ABBY_LINES)); };
  group.add(abby); let abbyGlad = 0, abbyNext = 5, abbyHere = false; const abbyPic = {}, abbyFeet = new THREE.Object3D(); abbyFeet.position.set(ABBY.x, 0, ABBY.z); const abbyWalk = HOME.walker(abbyFeet, 1, () => obstacles('abby')), ABBY_SPOTS = [[-2.6, 2.4], [2.2, 2.6], [-3.4, -.6], [3.2, .4], [-1.8, 4.2], [1.4, 4.6], [3.4, -3.2]].map(([x, z]) => new THREE.Vector3(x, 0, z));
  loadTex('pluuume/abby.png', t => { abbyPic.map = t; });
  let abbyUntil = 0, abbyX = -.9;
  const abbyPop = (secs = 4.5, x) => {
    if (!on(SET().abby)) return; abbyUntil = now + secs; abbyX = x ?? pickRaw([-1.0, -.55, .6, 1.0]); abbyHere = false; sfx.bark(); };

  /* ================= fairy dust ================= */
  const NB = OLD ? 36 : 220, dustPos = new Float32Array(NB * 3), dustCol = new Float32Array(NB * 3), dustVel = [], dustLife = new Float32Array(NB);
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  dustGeo.setAttribute('color', new THREE.BufferAttribute(dustCol, 3));
  for (let i = 0; i < NB; i++) { dustVel.push(new THREE.Vector3()); dustPos[i * 3 + 1] = -99; }
  group.add(new THREE.Points(dustGeo, new THREE.PointsMaterial({ map: PR.dotTex, size: .06, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })));
  let dustAt = 0;
  const SPARK = [[1, .55, .8], [.75, .5, 1], [.4, .95, .9], [1, .85, .4], [1, 1, 1]];
  function burst(p, n = 30) { if (OLD) n = Math.min(5, n);
    for (let k = 0; k < n; k++) {
      const i = dustAt++ % NB;
      dustPos.set([p.x, p.y, p.z], i * 3);
      dustVel[i].set((Math.random() - .5) * 1.6, Math.random() * 1.4 + .2, (Math.random() - .5) * 1.6);
      dustCol.set(pickRaw(SPARK), i * 3);
      dustLife[i] = 1;
    }
  }

  /* ================= the guitar corner: a door to the dressing room, and a mirror ==== */
  const DOORX = ROOMP.W / 2 - .02, DOORZ = -5.9;
  const DOOR_KEYS = [];
  const self = renderer ? makePersonSelf(THREE, { parent: group, camera, low, ownHands, isRay }) : null;
  {
const aDoor = (dz, dcol, words, go) => {
    const door = new THREE.Group(); door.position.set(DOORX, 0, dz); door.rotation.y = -Math.PI / 2; group.add(door);
    const trimM = new THREE.MeshStandardMaterial({ color: 0xf6f4ef, roughness: .45 });
    for (const [x, y, w, h] of [[-.58, 1.13, .1, 2.3], [.58, 1.13, .1, 2.3], [0, 2.32, 1.26, .12]]) { const b = new THREE.Mesh(block(THREE, w, h, .1), trimM); b.position.set(x, y, 0); door.add(b); }
    const leaf = new THREE.Mesh(block(THREE, 1.06, 2.2, .05), new THREE.MeshStandardMaterial({ color: dcol, roughness: .45 })); leaf.position.set(0, 1.1, -.01); door.add(leaf);
    const knobD = new THREE.Mesh(new THREE.SphereGeometry(.045, 14, 10), new THREE.MeshStandardMaterial({ color: 0xd4b06a, metalness: .7, roughness: .3 })); knobD.position.set(.4, 1.05, .05); door.add(knobD);
    const sign = canvasTex(640, 200);
    (c => { c.fillStyle = '#fff8ef'; c.beginPath(); c.roundRect(6, 6, 628, 188, 40); c.fill(); c.lineWidth = 6; c.strokeStyle = '#d4b06a'; c.stroke();
      c.fillStyle = '#5a3b2a'; c.textAlign = 'center'; c.textBaseline = 'middle'; let fs = 64; const say = words; do c.font = `800 ${fs}px ${FONT}`; while (c.measureText(say).width > 548 && (fs -= 2) > 20); c.fillText(say, 320, 106);   /* as big as fits inside the frame, whatever the device's letters */ })(sign.ctx); sign.tex.needsUpdate = true;
    const sm = new THREE.Mesh(new THREE.PlaneGeometry(1.1, .34), new THREE.MeshBasicMaterial({ map: sign.tex, transparent: true, toneMapped: false })); sm.position.set(0, 2.62, .06); door.add(sm);
    /* the whole door is the button */
    const hit = new THREE.Mesh(block(THREE, 1.2, 2.3, .12), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })); hit.position.set(0, 1.13, .06); door.add(hit);
    hit.userData.onSelect = () => { sfx.tap && sfx.tap(); go(); };
    DOOR_KEYS.push(hit);
    return door; };
    aDoor(DOORZ, 0xe86a92, '👗 Cabine d’essayage', () => goCabine && goCabine());
    /* and the way out, always there: a green door beside it, back to the street */
    { const out = aDoor(DOORZ + 1.75, 0x2f8f5b, '🚪 Sortie · la rue', () => goStreet && goStreet()); const pane = new THREE.Mesh(block(THREE, .62, .7, .02), new THREE.MeshBasicMaterial({ color: 0xffe9b8, toneMapped: false })); pane.position.set(0, 1.62, .02); out.add(pane); for (const [w, h] of [[.03, .7], [.62, .03]]) { const b = new THREE.Mesh(block(THREE, w, h, .03), new THREE.MeshStandardMaterial({ color: 0xf6f4ef, roughness: .5 })); b.position.set(0, 1.62, .03); out.add(b); } }
    /* a tall mirror between the door and the guitar: walk past and see yourself */
    if (renderer) {
      const mg = new THREE.Group(); mg.position.set(ROOMP.W / 2 - .78, 0, -ROOMP.D / 2 + .1); group.add(mg);   /* on the back wall, in the corner by the door */
      const fr = new THREE.Mesh(block(THREE, 1.0, 2.0, .05), new THREE.MeshStandardMaterial({ color: 0xd4b06a, metalness: .6, roughness: .3 })); fr.position.set(0, 1.2, -.02); mg.add(fr);
      const glass = makeMirror(THREE, renderer, .88, 1.88, low ? .4 : .7); glass.position.set(0, 1.2, .01); mg.add(glass);
    }
  }

  /* ================= the board, on the wall ================= */
  const BW = 2.6, BH = 1.625, TVX = 1.0, TVZ = -6.8;   /* the fireplace stands against the back wall */
  const board = canvasTex(1280, 800);
  const boardMesh = new THREE.Mesh(new THREE.PlaneGeometry(BW, BH), new THREE.MeshBasicMaterial({ map: board.tex, transparent: true, toneMapped: false }));
  /* No TV: a roaring fireplace with a stone chimney breast, and the board
     hung above the mantel in a gold frame like a big painting. The jars, the
     mugs and the fruit bowl stand on the mantel. */
  /* from home: the knitted dog by the hearth, the bear on the door, the painting (pluuume-family.js) */
  familyThings(THREE, { lite: low || ON_PHONE, env: (() => { const D = envData(THREE, 'room'); return D ? envTexture(THREE, D) : null; })() }).then(F => { F.dog.position.set(TVX + 1.22, .08, TVZ + .46); F.dog.rotation.y = -.95; F.dog.scale.setScalar(1.1); group.add(F.dog); const d = new THREE.Group(); d.position.set(DOORX, 0, DOORZ); d.rotation.y = -Math.PI / 2; F.bear.position.set(0, 1.17, .085); d.add(F.bear); group.add(d); F.painting.position.set(ROOMP.W / 2 - .05, 1.8, 3.3); F.painting.rotation.y = -Math.PI / 2; F.painting.scale.setScalar(1.15); group.add(F.painting); }).catch(e => console.warn('family', e));
  const FIRE = HOME.fireplace(ROOMP.H); FIRE.group.position.set(TVX, 0, TVZ - .05); group.add(FIRE.group);
  const BOARD_Y = 2.35;
  boardMesh.position.set(TVX, BOARD_Y, TVZ + .19);
  boardMesh.userData.onSelect = () => { if (lastLine) speak(lastLine); };
  group.add(boardMesh);
  const frame = new THREE.Mesh(block(THREE, BW + .16, BH + .16, .06), new THREE.MeshStandardMaterial({ color: 0xd4b06a, roughness: .3, metalness: .7 }));
  frame.position.set(TVX, BOARD_Y, TVZ + .155); group.add(frame);
  const MZ = TVZ - .05 + .32, MY = FIRE.mantelY;
  [-.92, -.74, -.56].forEach((dx, i) => { const J = HOME.jars[i]; J.group.position.set(TVX + dx, MY, MZ); J.group.rotation.y = .1 * (i - 1); group.add(J.group); });
  HOME.mugRack.position.set(TVX + .72, MY, MZ - .04); HOME.mugRack.rotation.y = -.35; group.add(HOME.mugRack);
  HOME.fruitBowl.position.set(TVX + 1.08, MY, MZ - .02); group.add(HOME.fruitBowl);
  [-1.0, 0, 1.0].forEach(dx => HOME.ob(TVX + dx, TVZ + .1, .5));
  function paintBoard(draw) {
    const c = board.ctx, w = 1280, h = 800;
    c.clearRect(0, 0, w, h);
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#fffaf4'); g.addColorStop(1, '#ffeef8');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.lineWidth = 14; c.strokeStyle = '#f2c6df'; c.strokeRect(20, 20, w - 40, h - 40);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    draw(c, w, h);
    board.tex.needsUpdate = true;
  }
  const title = (c, text, y = 110, size = 70) => {
    /* shrink a long title until it fits the board */
    c.font = `700 ${size}px ${FONT}`;
    while (size > 30 && c.measureText(text).width > 1160) { size -= 2; c.font = `700 ${size}px ${FONT}`; }
    c.fillStyle = INK; c.fillText(text, 640, y);
  };

  /* ================= tweens: things fly ================= */
  const tweens = [];
  function fly(obj, to, dur, o = {}) {
    for (let i = tweens.length - 1; i >= 0; i--) if (tweens[i].obj === obj) tweens.splice(i, 1);
    obj.userData.flying = true;
    tweens.push({ obj, from: obj.position.clone(), to: to.clone(), dur, t: 0, arc: o.arc ?? .35, s0: obj.scale.x, s1: o.scale ?? obj.scale.x, done: o.done });
  }
  function stepTweens(dt) {
    for (let i = tweens.length - 1; i >= 0; i--) {
      const w = tweens[i]; w.t = Math.min(1, w.t + dt / w.dur);
      const e = w.t < .5 ? 2 * w.t * w.t : 1 - Math.pow(-2 * w.t + 2, 2) / 2;
      w.obj.position.lerpVectors(w.from, w.to, e); w.obj.position.y += Math.sin(Math.PI * e) * w.arc;
      w.obj.scale.setScalar(w.s0 + (w.s1 - w.s0) * e);
      if (w.t >= 1) { tweens.splice(i, 1); w.obj.userData.flying = false; w.obj.userData.home = w.obj.position.clone(); if (w.done) w.done(); }
    }
  }

  /* ================= things: emoji you can touch ================= */
  const NT = 22, things = [];
  for (let i = 0; i < NT; i++) {
    const t = canvasTex(160, 160);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(.3, .3), new THREE.MeshBasicMaterial({ map: t.tex, transparent: true, toneMapped: false, depthWrite: false }));
    m.userData.t = t; m.userData.e = ''; m.userData.hover = 0;
    show(m, false); group.add(m); things.push(m);
  }
  function setThing(m, e, pos, size = .3) {
    if (m.userData.e !== e) { const { ctx: c, tex } = m.userData.t; c.clearRect(0, 0, 160, 160); if (e === 'mug') HOME.drawMug(c, things.indexOf(m) % 4, 80, 84, 150); else { c.font = '128px serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(e, 80, 88); } tex.needsUpdate = true; m.userData.e = e; }
    m.position.copy(pos); m.userData.home = pos.clone(); m.scale.setScalar(size / .3); m.userData.onSelect = null; m.userData.done = false;
    show(m, true); return m;
  }
  const hideThings = () => things.forEach(m => { show(m, false); m.userData.onSelect = null; });
  function popThing(e, from, rise) {
    const m = things.find(x => !x.visible); if (!m) return;
    setThing(m, e, from, .34);
    fly(m, from.clone().add(new THREE.Vector3(0, rise, .3)), 1.2, { arc: 0, scale: .5, done: () => setTimeout(() => { burst(m.position, 25); show(m, false); }, 2200) });
  }

  /* ================= baubles: answers, lanterns, snowflakes ================= */
  const NBAUB = 12;
  const baubles = [];
  for (let i = 0; i < NBAUB; i++) {
    const t = canvasTex(256, 300);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(.46, .54), new THREE.MeshBasicMaterial({ map: t.tex, transparent: true, toneMapped: false, depthWrite: false }));
    m.userData.t = t; m.userData.hover = 0; m.userData.wob = 0; m.userData.glow = 0;
    m.renderOrder = 5;
    show(m, false); group.add(m); baubles.push(m);
  }
  function shade(hex, k) {
    const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    const f = v => Math.max(0, Math.min(255, Math.round(v + (k < 0 ? v * k : (255 - v) * k))));
    return `rgb(${f(r)},${f(g)},${f(b)})`;
  }
  function paintBauble(m, label, col, opts = {}) {
    const { ctx: c, tex } = m.userData.t;
    c.clearRect(0, 0, 256, 300);
    const style = opts.style || 'bauble';
    if (style === 'bauble') {
      c.fillStyle = '#d9b54a'; rr(c, 104, 18, 48, 34, 8); c.fill();
      c.strokeStyle = '#d9b54a'; c.lineWidth = 6; c.beginPath(); c.arc(128, 14, 10, 0, Math.PI * 2); c.stroke();
      const g = c.createRadialGradient(96, 120, 10, 128, 170, 130);
      g.addColorStop(0, '#ffffff'); g.addColorStop(.25, col); g.addColorStop(1, shade(col, -.35));
      c.fillStyle = g; c.beginPath(); c.arc(128, 172, 118, 0, Math.PI * 2); c.fill();
      c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(86, 118, 26, 16, -.6, 0, Math.PI * 2); c.fill();
    } else if (style === 'lantern') {
      /* a paper lantern, lit from inside */
      c.fillStyle = '#5a4426'; c.fillRect(78, 24, 100, 22); c.fillRect(78, 262, 100, 20);
      const g = c.createRadialGradient(128, 150, 10, 128, 150, 130);
      g.addColorStop(0, '#fff6dc'); g.addColorStop(.45, col); g.addColorStop(1, shade(col, -.3));
      c.fillStyle = g; c.beginPath(); c.ellipse(128, 154, 112, 112, 0, 0, Math.PI * 2); c.fill();
      c.strokeStyle = 'rgba(90,60,30,.25)'; c.lineWidth = 3;
      for (let k = -2; k <= 2; k++) { c.beginPath(); c.ellipse(128, 154, Math.abs(k) * 26 + 6, 112, 0, 0, Math.PI * 2); c.stroke(); }
    } else if (style === 'flake') {
      /* a snowflake with the letter at its heart */
      c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineCap = 'round'; c.lineWidth = 12;
      for (let k = 0; k < 6; k++) {
        const a = k * Math.PI / 3; c.save(); c.translate(128, 150); c.rotate(a);
        c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -122); c.moveTo(0, -78); c.lineTo(-26, -102); c.moveTo(0, -78); c.lineTo(26, -102); c.stroke(); c.restore();
      }
      c.fillStyle = 'rgba(255,255,255,.96)'; c.beginPath(); c.arc(128, 150, 66, 0, Math.PI * 2); c.fill();
      c.strokeStyle = col; c.lineWidth = 6; c.stroke();
    }
    if (opts.done) { c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.arc(128, 160, 118, 0, Math.PI * 2); c.fill(); }
    c.textAlign = 'center'; c.textBaseline = 'middle';
    const L = String(label);
    const size = opts.size || (L.length <= 2 ? (style === 'flake' ? 104 : 120) : L.length <= 4 ? 84 : L.length <= 6 ? 60 : 46);
    c.font = `700 ${size}px ${opts.font || FONT}`;
    const ty = style === 'flake' ? 158 : 178;
    c.lineWidth = 10; c.strokeStyle = 'rgba(255,255,255,.85)'; c.strokeText(L, 128, ty);
    c.fillStyle = INK; c.fillText(L, 128, ty);
    if (opts.sub) { c.font = `600 30px ${FONT}`; c.fillStyle = '#fff'; c.fillText(opts.sub, 128, 262); }
    tex.needsUpdate = true;
  }
  const BCOLS = ['#ff7eb6', '#b98bff', '#4fd6c8', '#ffc95c', '#ff9a6b', '#8fb2ff'];
  function arcLayout(k, y = 1.12, R = 1.6) {
    const rows = k > 6 ? 2 : 1, per = Math.ceil(k / rows), out = [];
    for (let i = 0; i < k; i++) {
      const row = Math.floor(i / per), col = i % per, n = Math.min(per, k - row * per);
      const spread = Math.min(1.35, .34 * (n - 1));
      const a = n === 1 ? 0 : -spread / 2 + spread * col / (n - 1);
      out.push(new THREE.Vector3(Math.sin(a) * R, rows === 1 ? y : y + .3 - row * .58, -Math.cos(a) * R));
    }
    return out;
  }
  /* lanterns float around her, wider than the answers, so she turns */
  function ringLayout(k) {
    const out = [], span = Math.min(3.2, .62 * k);
    const off = shuffle([...Array(k).keys()]);
    for (let i = 0; i < k; i++) {
      const a = -span / 2 + span * (off[i] + .5) / k;
      out.push(new THREE.Vector3(Math.sin(a) * 1.35, 1.25 + (i % 2) * .38, -Math.cos(a) * 1.35));
    }
    return out;
  }
  function setBaubles(items, pos, style) {
    pos = pos || arcLayout(items.length);
    baubles.forEach((m, i) => {
      const it = items[i];
      tweens.forEach((w, k) => { if (w.obj === m) tweens.splice(k, 1); });
      m.userData.flying = false; m.userData.orbit = null;
      if (!it) { show(m, false); m.userData.onSelect = null; m.userData.item = null; return; }
      paintBauble(m, it.label, it.col || BCOLS[i % BCOLS.length], Object.assign({ style }, it));
      m.position.copy(pos[i]); m.userData.home = pos[i].clone();
      m.scale.setScalar(it.scale || 1);
      m.userData.base = it.scale || 1;
      m.userData.glow = 0; m.userData.wob = 0; m.userData.item = it;
      m.userData.onSelect = () => it.on(m);
      show(m, true);
    });
  }
  const hideBaubles = () => baubles.forEach(m => { show(m, false); m.userData.onSelect = null; m.userData.item = null; });
  const glowRight = () => baubles.forEach(m => { if (m.visible && m.userData.item && m.userData.item.right && !m.userData.item.done) m.userData.glow = 1; });

  /* ================= presents: the menu ================= */
  const PRES = [];
  for (let i = 0; i < 14; i++) {
    const p = PR.present(i % 12); p.group.visible = false; group.add(p.group);
    p.lidOpen = 0; p.lidWant = 0;
    [p.box, p.lidBox, p.tag].forEach(m => { m.userData.onSelect = () => { if (p.on) p.on(); }; show(m, false); });
    PRES.push(p);
  }
  function paintTag(p, big, small, col) {
    const c = p.tagTex.userData.c;
    c.clearRect(0, 0, 320, 220);
    c.fillStyle = '#fffaf2'; c.beginPath(); c.moveTo(40, 10); c.lineTo(310, 10); c.lineTo(310, 210); c.lineTo(40, 210); c.lineTo(8, 110); c.closePath(); c.fill();
    c.lineWidth = 5; c.strokeStyle = col || '#d9b54a'; c.stroke();
    c.fillStyle = '#d9b54a'; c.beginPath(); c.arc(40, 110, 9, 0, 7); c.fill();
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = `${big.length <= 2 ? 96 : 58}px ${big.length <= 2 ? 'serif' : FONT}`; c.fillStyle = INK; c.fillText(big, 175, small ? 92 : 112);
    if (small) { c.font = `700 40px ${FONT}`; c.fillStyle = '#8a4fb5'; c.fillText(small, 175, 172); }
    p.tagTex.needsUpdate = true;
  }
  function setPresents(list) {
    const k = list.length, span = Math.min(2.2, .45 * (k - 1));
    PRES.forEach((p, i) => {
      const it = list[i];
      const on = !!it;
      p.group.visible = on; [p.box, p.lidBox, p.tag].forEach(m => show(m, on));
      if (!on) { p.on = null; return; }
      /* all in front of her at once: up to seven in one row; more go in two
         rows, the back row further off with its tags held higher */
      const two = k > 7, per = two ? Math.ceil(k / 2) : k, row = two ? Math.floor(i / per) : 0, j = i - row * per, m = two ? (row ? k - per : per) : k;
      const sp = Math.min(2.1, (two ? .36 : .42) * (m - 1)), a = m === 1 ? 0 : -sp / 2 + sp * j / (m - 1);
      const R0 = row ? 1.95 : 1.4, y0 = 0;
      p.group.position.set(Math.sin(a) * R0, y0, -Math.cos(a) * R0);
      p.tagLift = row ? .3 : 0;
      p.group.lookAt(0, 0, 0);
      p.lidOpen = p.lidWant = 0;
      paintTag(p, it.big, it.small, it.col);
      p.on = () => {
        if (p.lidWant) return;
        p.lidWant = 1; sfx.ding(); burst(p.group.position.clone().add(new THREE.Vector3(0, .45, 0)), 50);
        setTimeout(() => it.go(), 750);
      };
    });
  }
  const hidePresents = () => { PRES.forEach(p => { p.group.visible = false; [p.box, p.lidBox, p.tag].forEach(m => show(m, false)); p.on = null; }); };

  /* ================= the game ================= */
  let state = 'who', game = null, R = null, lastLine = '', now = 0;
  /* ---- together: one player, the others watch ----
     Whoever opens a game is the player. Everybody else in Pluuume follows
     the same game, question by question, and sees every touch and every
     stroke, but cannot answer: they help by voice. The next person to open
     a game becomes the player. */
  let lead = null, leadName = '', watching = false;
  /* right after misses: praise the trying; three or more in a row: the streak */
  praiseKind = () => !R ? 'praise' : R.tries > 0 ? 'after_try' : (R.streak || 0) >= 2 && RNG() < .6 ? 'streak' : 'praise';
  const PLAYING = new Set(['play', 'count', 'compte-find']);
  const together = () => !!(net && net.live());
  const say = s => { lastLine = s; speak(s); };
  const NUM = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf', 'vingt'];
  /* the colouring book: just for fun, no stars */
  const COLOR = makeColoring(THREE, { group, camera, sfx, burst, say: s => say(s), player: () => NAME, onExit: () => menu(false) });
  function startColoring() { clearStage(); state = 'color'; game = null;
    /* in front of the book, where she stays until she closes it */
    if (standAt) standAt({ x: 0, z: GAME_Z, yaw: 0 });
    pluGo(new THREE.Vector3(-2.0, 0, -.5));
    paintBoard(c => { title(c, 'Mon livre à colorier', 160, 80); c.font = '200px serif'; c.fillText('🎨', 640, 430); c.font = `500 46px ${FONT}`; c.fillStyle = '#8a4fb5'; c.fillText('Pas de points, juste pour le plaisir !', 640, 650); });
    COLOR.open(); }
  function clearStage() {
    COLOR.close();
    hideBaubles(); hideThings(); hidePresents();
    active = null; paneMesh.visible = paneFrame.visible = false; MAZE.visible = false; clearCakes();
    GLOBE.group.visible = false;
    if (TRAIN.visible && trainTo === 0) trainTo = 7;
    boxWant = 0;
  }

  function startWho(ask = false) {
    load(); clearStage();
    state = 'who';
    const names = Object.keys(DB.players).sort((a, b) => (DB.players[b].last || 0) - (DB.players[a].last || 0)).slice(0, 6);
    if (!names.length) { usePlayer(''); return menu(true); }
    if (!ask) { usePlayer(DB.current && DB.players[DB.current] ? DB.current : names[0]); return menu(true); }   /* the games are there at once, for whoever played last; another child opens 👤 */
    paintBoard((c) => {
      title(c, 'Qui joue avec Pluuume ?', 170, 84);
      c.font = `400 50px ${FONT}`; c.fillStyle = '#8a4fb5';
      c.fillText('Ouvre le cadeau avec ton prénom !', 640, 300);
      c.font = '170px serif'; c.fillText('🎁✨', 640, 520);
    });
    setPresents([...names.map((n, i) => ({ big: n, col: BCOLS[i % 6], go: () => { usePlayer(n); menu(true); } })),
                 { big: '🙂', small: 'invitée', go: () => { usePlayer(''); menu(true); } }]);
    say('Coucou ! Qui joue avec moi aujourd’hui ? Ouvre le cadeau avec ton prénom !');
  }

  function menu(hello) {
    clearStage();
    state = 'menu'; game = null;
    dressTree();
    paintBoard((c) => {
      title(c, 'La Magie de Pluuume', 140, 90);
      c.font = `400 50px ${FONT}`; c.fillStyle = '#8a4fb5';
      c.fillText(NAME ? `Ouvre un cadeau, ${NAME} !` : 'Ouvre un cadeau pour jouer !', 640, 260);
      if (P) { c.font = `600 56px ${FONT}`; c.fillStyle = '#c0398a'; c.fillText(`⭐ ${P.stars || 0}    🎄 ${P.ornaments || 0} boules`, 640, 420); }
      const n = dodos();
      c.font = `500 50px ${FONT}`; c.fillStyle = '#2a9d8f';
      c.fillText(n === 0 ? 'C’est Noël !' : `Encore ${n} dodo${n > 1 ? 's' : ''} avant Noël`, 640, 580);
    });
    setPresents([...GAMES.map(([id, name, emoji, col]) => ({ big: emoji, small: name, col, go: () => startGame(id) })),
                 { big: '🎨', small: 'colorier', col: '#ff9ec4', go: startColoring },
                 { big: '🎲', small: 'au hasard', go: () => startGame(pick(GAMES)[0]) },
                 ...(Object.keys(DB.players).length ? [{ big: '👤', small: 'qui joue ?', col: '#7be0a8', go: () => startWho(true) }] : [])]);
    HOME.setJars(DB.players);
    seenMenu = true;
    if (hello) say(NAME ? BAG.next('greet') : 'Coucou ! Moi, c’est Pluuume, ton ami magique. Ouvre un cadeau pour jouer !');
  }

  const levelOf = id => (P ? (P.games && P.games[id] && P.games[id].level) : (guestLv[id] && guestLv[id].level)) || 1;
  /* Opening a game puts the player where that game is best played: in the
     middle of the room, facing the fireplace and its board. This is the only
     time the room ever moves anybody; after that, only they move themselves. */
  const _me = new THREE.Vector3();
  const GAME_Z = .6;                 /* one step back from the games' centre, so they are all in view */
  function placeForGame() {
    if (!standAt) return;
    camera.getWorldPosition(_me); group.worldToLocal(_me);
    if (Math.hypot(_me.x, _me.z - GAME_Z) < .45) return;          /* already there: no fade */
    standAt({ x: 0, z: GAME_Z, yaw: 0 });
  }
  function startGame(id) {
    placeForGame();
    clearStage();
    game = id;
    watching = false; lead = net ? net.me() : null;
    R = { i: 0, n: ROUND_N[id] || 5, first: 0, tries: 0, used: [], lv: Math.min(GAME_MAX[id], levelOf(id)), seed: (Math.random() * 4294967296) >>> 0 };
    if (id === 'lettres') { GLOBE.group.visible = true; GLOBE.group.scale.setScalar(.01); globeGrow = 0; }
    nextQ();
  }
  let globeGrow = 1;
  function nextQ() {
    if (R.i >= R.n) return endRound();
    R.tries = 0; R.locked = false;
    state = 'play';
    pluGo();
    ask();
  }
  /* the question itself, from the round's seed, so every headset rolls it the same */
  function ask() {
    if (!watching) tell();
    R.pk = 0;
    seededRun(R.seed + R.i * 7919, () => ASK[game](R.lv));
    R.asked = R.i;
  }
  /* Run a step of the game on dice everybody shares: the question, every
     step it schedules for later, and every touch. Each gets its own seed,
     so what happens in between (a tickle, Pluuume wandering) cannot put the
     headsets out of step. */
  function seededRun(key, fn) {
    const realR = Math.random, realT = window.setTimeout, was = RNG;
    let n = 0;
    RNG = seeded(key >>> 0); Math.random = RNG;
    window.setTimeout = (cb, ms, ...a) => {
      const k = (key * 31 + (++n) * 7) >>> 0;
      return realT(() => seededRun(k, () => cb(...a)), ms);
    };
    try { return fn(); } finally { Math.random = realR; window.setTimeout = realT; RNG = was; }
  }
  const pressSeeded = m => seededRun(R.seed + R.i * 7919 + 1000003 * (++R.pk), () => m.userData.onSelect && m.userData.onSelect());
  const where = () => (!watching && R && game && PLAYING.has(state))
    ? { g: game, s: R.seed, lv: R.lv, n: R.n, i: R.i, first: R.first, used: R.used.slice(), name: NAME }
    : null;
  /* the player tells the others which question is up; late arrivals get it too */
  function tell() {
    if (!together()) return;
    const q = where();
    if (q) net.act('plu:q', q);
    net.share();
  }
  /* follow the player into their question */
  function watch(q, from) {
    if (!q || !q.g || !ASK[q.g]) return;
    lead = from; leadName = q.name || ''; watching = true;
    if (game === q.g && R && R.seed === q.s && R.asked >= q.i && PLAYING.has(state)) return;   /* already there */
    const fresh = !(game === q.g && R && R.seed === q.s);
    clearStage();
    game = q.g;
    R = { i: q.i, n: q.n, first: q.first || 0, tries: 0, used: (q.used || []).slice(), lv: q.lv, seed: q.s };
    if (fresh && q.g === 'lettres') { GLOBE.group.visible = true; GLOBE.group.scale.setScalar(.01); globeGrow = 0; }
    else if (q.g === 'lettres') GLOBE.group.visible = true;
    R.tries = 0; R.locked = false;
    state = 'play';
    pluGo();
    ask();
  }
  /* the player's pointer, for the games you play by pointing */
  const farRay = new THREE.Raycaster(); let farHeld = false, farAt = 0, rayAt = 0;
  function miss(m, line) {
    R.tries++; sfx.bad();
    if (m) m.userData.wob = 1;
    if (R.tries >= 2) { glowRight(); say(line || pick(HINT)); } else say(line || pick(ENCOURAGE));
  }
  function answered(m, wait = 1900) {
    R.locked = true;
    if (R.tries === 0) R.first++;
    R.streak = R.tries === 0 ? (R.streak || 0) + 1 : 0;
    sfx.good(); burst(m ? m.getWorldPosition(new THREE.Vector3()) : boardMesh.position, 50);
    if (Math.random() < .3) abbyPop();
    R.i++;
    setTimeout(() => { if (state === 'play' || state === 'count' || state === 'compte-find') nextQ(); }, wait);
  }
  function choices(opts, right, onRight, pos) {
    setBaubles(opts.map(o => ({
      label: o, right: o === right,
      on: m => {
        if (R.locked) return;
        if (o === right) { m.userData.item.done = true; say(onRight ? onRight(o) : pick(PRAISE)); answered(m); }
        else miss(m);
      }
    })), pos);
  }
  /* rows of five, centred on a point, facing her */
  function cluster(n, c, step = .27) {
    const out = [], rows = Math.ceil(n / 5);
    for (let i = 0; i < n; i++) {
      const r = Math.floor(i / 5), k = Math.min(5, n - r * 5), col = i % 5;
      out.push(new THREE.Vector3(c.x + (col - (k - 1) / 2) * step, c.y + ((rows - 1) / 2 - r) * step, c.z));
    }
    return out;
  }

  const ASK = {};
  /* Compter: the things are all around her; each one she touches flies into
     the dodos box while Pluuume counts out loud. Then: how many? */
  ASK.compte = lv => {
    const [e, pl] = pick(ITEMS);
    const n = lv === 1 ? rand(1, 5) : lv === 2 ? rand(3, 10) : rand(8, 15);
    state = 'compte-find';
    boxWant = 1;
    let got = 0;
    /* no picture of the thing on the board: children try to touch it there */
    paintBoard(c => { title(c, LG ? `${LG.thing(pl)}` : `Trouve ${tous(pl)} !`, 200, 76); c.font = '190px serif'; c.fillText('🔍', 640, 430); c.font = `600 52px ${FONT}`; c.fillStyle = '#8a4fb5'; c.fillText('Ils sont cachés autour de toi,', 640, 610); c.fillText('pas sur le tableau !', 640, 680); });
    const angles = shuffle([...Array(n).keys()]).map(k => -2.4 + 4.8 * (k + Math.random() * .6) / n);
    hideThings();
    angles.forEach((a, i) => {
      const r = 1.25 + Math.random() * .7;
      const m = setThing(things[i], e, new THREE.Vector3(Math.sin(a) * r, .7 + Math.random() * 1.1, -Math.cos(a) * r), .3);
      m.userData.onSelect = () => {
        if (m.userData.done) return;
        m.userData.done = true; got++;
        sfx.ding(); burst(m.position, 12);
        speak(LG ? LG.num(got) : NUM[got] || String(got));
        fly(m, boxTop(), .9, { arc: .5, scale: .15, done: () => { show(m, false); burst(boxTop(), 10); } });
        if (got === n) setTimeout(askHowMany, 1100);
      };
    });
    const askHowMany = () => {
      state = 'play';
      paintBoard(c => { title(c, LG ? LG.S.howmany(LG.thing(pl)) : `Combien ${de(pl)} dans la boîte ?`, 160, 68); c.font = '220px serif'; c.fillText('📦', 640, 450); });
      choices(near(n, 3, 1, 20), n, o => LG ? [LG.num(o), pick(PRAISE)].flat() : `Oui ! ${NUM[o] || o} ${pl} ! ${pick(PRAISE)}`);
      say(LG ? LG.S.howmany(LG.thing(pl)) : `Combien ${de(pl)} as-tu mis${FEM.has(pl) ? 'es' : ''} dans la boîte, {n} ?`);
    };
    say(LG ? LG.S.find(LG.thing(pl)) : R.i === 0 ? `Trouve ${tous(pl)} autour de toi, {n}, et touche-les. On compte ensemble !` : `Trouve les ${pl}, {n} !`);
  };

  /* Calculer: the two groups fly together for a plus; for a minus, Abby
     comes and eats some. Then: how many now? */
  ASK.calcul = lv => {
    const [e, pl] = pick(ITEMS.slice(0, 8));
    let a, b, op = '+';
    if (lv === 1) { a = rand(1, 4); b = rand(1, 5 - a); }
    else if (lv === 2) { a = rand(1, 9); b = rand(1, 10 - a); }
    else if (lv === 3) { if (Math.random() < .5) { a = rand(2, 9); b = rand(1, 10 - a); } else { op = '−'; a = rand(3, 10); b = rand(1, a - 1); } }
    else { if (Math.random() < .5) { a = rand(5, 15); b = rand(2, 20 - a); } else { op = '−'; a = rand(8, 20); b = rand(2, Math.min(9, a - 1)); } }
    const res = op === '+' ? a + b : a - b;
    paintBoard(c => { c.font = `700 170px ${FONT}`; c.fillStyle = INK; c.fillText(`${a} ${op} ${b} = ?`, 640, 400); });
    hideThings(); hideBaubles();
    const mid = new THREE.Vector3(0, 1.5, -1.55);
    if (op === '+') {
      const A = cluster(a, new THREE.Vector3(-.8, 1.5, -1.55)), B = cluster(b, new THREE.Vector3(.8, 1.5, -1.55));
      A.forEach((p, i) => setThing(things[i], e, p, .25)); B.forEach((p, i) => setThing(things[a + i], e, p, .25));
      say(LG ? LG.S.look(LG.thing(pl)) : `${NUM[a] || a} ${pl}, plus ${NUM[b] || b} ${pl}. Regarde, {n} !`);
      setTimeout(() => {
        if (state !== 'play') return;
        const all = cluster(a + b, mid);
        for (let i = 0; i < a + b; i++) fly(things[i], all[i], .9, { arc: .15 });
        sfx.tap();
        setTimeout(ask, 1100);
      }, 1600);
    } else {
      const all = cluster(a, mid);
      all.forEach((p, i) => setThing(things[i], e, p, .25));
      say(LG ? LG.S.there(a) : `Il y en a ${NUM[a] || a}. Oh ! Voilà Abby !`);
      setTimeout(() => {
        if (state !== 'play') return;
        abbyPop(4, 1.0);
        for (let k = 0; k < b; k++) { const m = things[a - 1 - k]; setTimeout(() => { fly(m, new THREE.Vector3(1.0, .5, -1.6), .6, { arc: .2, scale: .05, done: () => show(m, false) }); sfx.tap(); }, k * 180); }
        setTimeout(() => speak(LG ? LG.S.ate(b) : `Miam ! Abby en a mangé ${NUM[b] || b} !`), 400);
        setTimeout(ask, 900 + b * 180);
      }, 1700);
    }
    function ask() {
      if (state !== 'play') return;
      choices(near(res, lv >= 3 ? 4 : 3, 0, 30), res, o => LG ? [LG.S.makes(o), pick(PRAISE)] : `${a} ${op === '+' ? 'plus' : 'moins'} ${b}, ça fait ${NUM[o] || o} ! ${pick(PRAISE)}`, arcLayout(lv >= 3 ? 4 : 3, .9, 1.5));
      say(LG ? (op === '+' ? LG.S.plus(a, b) : LG.S.left) : op === '+' ? `Combien font ${a} plus ${b}, {n} ?` : `Combien en reste-t-il, {n} ?`);
    }
  };

  /* b ou d: the letters swirl inside the giant snow globe like glitter.
     Catch the right ones; a wrong one bumps and Pluuume says which it is. */
  ASK.lettres = lv => {
    const set = LG ? LG.W.sets[lv === 3 ? 2 : 1] : lv === 3 ? ['b', 'd', 'p', 'q', 'm', 'n'] : ['b', 'd', 'p', 'q'];
    const tg = lv === 1 ? pick(LG ? LG.W.sets[0] : ['b', 'd', 'b', 'd', 'p', 'q']) : pick(set), size = lv === 1 ? 8 : 12, nt = rand(2, lv === 1 ? 3 : 4);
    const others = lv === 1 ? (LG ? LG.W.sets[0] : ['b', 'd', 'b', 'd', 'p', 'q']).filter(x => x !== tg) : set.filter(x => x !== tg);
    const grid = shuffle([...Array(nt).fill(tg), ...Array.from({ length: size - nt }, () => pick(others))]);
    const [me, mw, mname] = MNEMO[tg];
    let found = 0;
    const draw = () => paintBoard(c => {
      title(c, 'Attrape les lettres :', 110, 64);
      c.font = `700 280px "Andika", ${FONT}`; c.fillStyle = '#c0398a'; c.fillText(tg, 420, 390);
      c.textAlign = 'left'; c.font = `600 66px ${FONT}`; c.fillStyle = INK; c.fillText(LG ? me : `comme ${me}`, 590, 340); c.fillText(mw, 590, 430); c.textAlign = 'center';
      c.font = `600 66px ${FONT}`; c.fillStyle = '#2a9d8f'; c.fillText(`${found} / ${nt} ✨`, 640, 660);
    });
    draw();
    const C = globeC(), RG = GLOBE.R * .7;
    setBaubles(grid.map(l => ({
      label: l, right: l === tg, font: '"Andika", ' + FONT, scale: .62, col: '#9fd8ff',
      on: m => {
        if (R.locked || m.userData.item.done) return;
        if (l === tg) {
          m.userData.item.done = true; found++; sfx.ding();
          m.userData.orbit = null;
          fly(m, new THREE.Vector3(m.position.x * .5, 1.5, -1.0), .7, { arc: .2, scale: .9, done: () => { burst(m.position, 30); show(m, false); } });
          draw();
          if (found === nt) { say(pick(PRAISE)); answered(null, 2100); }
        } else {
          const [, ow, oname] = MNEMO[l];
          miss(m, LG ? LG.S.not : `Attention {n}, ça, c’est un ${oname}, comme ${ow}. Attrape le ${mname} de ${mw} !`);
        }
      }
    })), grid.map(() => C.clone()), 'flake');
    baubles.forEach((m, i) => { if (!m.visible) return; m.userData.orbit = { th: Math.random() * 6.28, ph: .3 + Math.random() * 2.5, r: RG * (.45 + Math.random() * .55), w: (.25 + Math.random() * .35) * (i % 2 ? 1 : -1), c: C }; });
    say(LG ? [LG.S.globe, mname, mw] : R.i === 0 ? `Regarde dans la boule de neige, {n} ! Attrape toutes les lettres ${mname}, comme ${mw} !` : `Attrape les lettres ${mname}, comme ${mw} !`);
  };

  /* Syllabes and Mots: the little train pulls in with empty wagons; the
     pieces float around her as lanterns; she sends them into the wagons in
     order, and the train toots off with the word. */
  function fresh(list) { const avail = list.filter(w => !R.used.includes(w[0])); const w = pick(avail.length ? avail : list); R.used.push(w[0]); return w; }
  const SYLC = ['#e0457b', '#3b7dd8', '#2a9d8f'];
  function toot() { tone(392, .35, 'square', .06); tone(494, .35, 'square', .05, .02); tone(392, .45, 'square', .06, .45); tone(494, .45, 'square', .05, .47); }
  function trainBuilder(word, pieces, emoji, kind, hole) {
    const k = pieces.length;
    setTrain(k);
    let idx = hole === undefined ? 0 : hole;
    const filled = pieces.map((p, i) => hole !== undefined && i !== hole);
    /* wagons are numbered from the engine backwards, so the word reads left to right */
    const wagonFor = i => WAGONS[k - 1 - i];
    pieces.forEach((p, i) => paintWagon(wagonFor(i), filled[i] ? p : '', SYLC[i % 2], hole === i));
    paintBoard(c => { c.font = '240px serif'; c.fillText(emoji, 640, 330); c.font = `500 52px ${FONT}`; c.fillStyle = '#8a4fb5'; c.fillText(hole !== undefined ? 'Quelle lettre manque ?' : `Mets les ${kind === 'syl' ? 'syllabes' : 'lettres'} dans le train !`, 640, 620); });
    return { k, idx: () => idx, put: (i, m) => {
      const w = wagonFor(i);
      const to = w.sign.getWorldPosition(new THREE.Vector3());
      fly(m, to, .8, { arc: .3, scale: .4, done: () => { show(m, false); paintWagon(w, pieces[i], kind === 'syl' ? SYLC[i % 2] : SYLC[i % 3 === 2 ? 2 : i % 2]); burst(to, 20); } });
      idx++;
    }, go: () => { toot(); setTimeout(() => { trainTo = 7; }, 600); } };
  }
  function lanternGame(word, pieces, emoji, kind) {
    const T = trainBuilder(word, pieces, emoji, kind);
    const items = shuffle(pieces.map((p, i) => ({ p, i })));
    setBaubles(items.map((o, j) => ({
      label: o.p, right: o.i === 0, col: ['#ff9ec4', '#ffd07a', '#b9a3ff', '#8ee6d6', '#ffb08a'][j % 5],
      on: m => {
        if (R.locked || m.userData.item.done) return;
        const want = T.idx();
        if (pieces[o.i] === pieces[want] && !m.userData.item.done) {
          m.userData.item.done = true; sfx.ding(); T.put(want, m);
          if (kind === 'syl' && !LG) speak(o.p);
          const nx = T.idx();
          baubles.forEach(b => { if (b.userData.item) { b.userData.item.right = !b.userData.item.done && b.userData.item.label === pieces[nx]; b.userData.glow = 0; } });
          if (nx === pieces.length) { setTimeout(() => { T.go(); say(LG ? [word, pick(PRAISE)] : `${word} ! ${pick(PRAISE)}`); }, 900); answered(null, 3200); }
        } else miss(m);
      }
    })), ringLayout(items.length), 'lantern');
  }
  ASK.syllabes = lv => {
    const [word, syl, e] = fresh(lv === 1 ? SYL1 : SYL2);
    lanternGame(word, syl.split('|'), e, 'syl');
    say(LG ? [LG.S.order, word] : `Écoute bien, {n} : ${word}. Mets les syllabes dans le petit train, dans l’ordre !`);
  };
  ASK.mots = lv => {
    if (lv === 3) {
      const [word, e] = fresh(W_SHORT.filter(w => w[0].length <= 5));
      lanternGame(word, [...word], e, 'let');
      say(LG ? [LG.S.spell, word] : `Écris le mot ${word}, {n}. Mets les lettres dans le train, dans l’ordre !`);
      return;
    }
    const [word, e] = fresh(lv === 1 ? W_SHORT : W_LONG);
    const L = [...word];
    const conf = L.map((c, i) => 'bdpqmn'.includes(c) ? i : -1).filter(i => i >= 0);
    const hi = !LG && conf.length && Math.random() < .7 ? pick(conf) : rand(0, L.length - 1);
    const ok = L[hi];
    const pool = new Set([ok, ...(CONF[ok] || [])]);
    while (pool.size < (lv === 1 ? 3 : 4)) pool.add(pick([...(LG ? LG.W.pool : 'aeioulrstnmbdp')]));
    const opts = shuffle([...pool].slice(0, lv === 1 ? 3 : 4));
    const T = trainBuilder(word, L, e, 'let', hi);
    setBaubles(opts.map((o, j) => ({
      label: o, right: o === ok, font: '"Andika", ' + FONT, col: ['#ff9ec4', '#ffd07a', '#b9a3ff', '#8ee6d6'][j % 4],
      on: m => {
        if (R.locked) return;
        if (o === ok) { m.userData.item.done = true; sfx.ding(); T.put(hi, m); setTimeout(() => { speak(word); T.go(); }, 1000); say(pick(PRAISE)); answered(null, 3200); }
        else miss(m);
      }
    })), ringLayout(opts.length), 'lantern');
    say(LG ? [word, LG.S.missing] : `Quelle lettre manque dans le mot ${word}, {n} ? Mets-la dans le train !`);
  };

  /* ================= the six other games of the app ================= */
  let active = null;               /* a per-frame hook for the games you play by pointing */
  const _ray = new THREE.Raycaster();
  const hitOn = (mesh, ray) => { if (!ray || !mesh.visible) return null; const h = ray.intersectObject(mesh, false)[0]; return h ? h.point : null; };

  /* ---- shapes from the app's SVG paths, sampled into points ---- */
  const svgNS = 'http://www.w3.org/2000/svg';
  const svgHost = document.createElementNS(svgNS, 'svg'); svgHost.setAttribute('width', '0'); svgHost.setAttribute('height', '0');
  svgHost.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
  document.body.appendChild(svgHost);
  function strokesOf(d, list = false) {
    const parts = (Array.isArray(d) ? d : [d]).flatMap(x => x.split(/(?=M)/).map(s => s.trim()).filter(Boolean));
    return parts.map(sd => {
      const p = document.createElementNS(svgNS, 'path'); p.setAttribute('d', sd); svgHost.appendChild(p);
      const L = p.getTotalLength(), n = Math.max(2, Math.ceil(L / 2.2)), out = [];
      for (let i = 0; i <= n; i++) { const q = p.getPointAtLength(L * i / n); out.push({ x: q.x, y: q.y }); }
      p.remove(); return out;
    });
  }

  /* ---- the frosted window pane: trace in the frost with your pointer ---- */
  const PANE = OLD ? 512 : 1024, pane = canvasTex(PANE, PANE);
  const paneMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: pane.tex, transparent: true, toneMapped: false }));
  paneMesh.position.set(0, 1.42, -1.45); paneMesh.visible = false; group.add(paneMesh);
  const paneFrame = new THREE.Mesh(block(THREE, 1, 1, .03), new THREE.MeshStandardMaterial({ color: 0xf5f4f0, roughness: .5 }));
  paneFrame.position.set(0, 1.42, -1.47); paneFrame.visible = false; group.add(paneFrame);
  const frost = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 512; const c = cv.getContext('2d');
    const g = c.createLinearGradient(0, 0, 512, 512); g.addColorStop(0, '#eef6ff'); g.addColorStop(1, '#dde9f8'); c.fillStyle = g; c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 1600; i++) { c.fillStyle = `rgba(255,255,255,${Math.random() * .5})`; const r = Math.random() * 3; c.beginPath(); c.arc(Math.random() * 512, Math.random() * 512, r, 0, 7); c.fill(); }
    c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1.5;
    for (let i = 0; i < 40; i++) { let x = Math.random() * 512, y = Math.random() * 512; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (Math.random() - .5) * 60; y += (Math.random() - .5) * 60; c.lineTo(x, y); } c.stroke(); }
    return cv; })();
  /* box: the app's drawing box in its own units (100 wide); the pane is sized to it */
  let PB = { w: 100, h: 140 }, paneW = 1, paneH = 1;
  function openPane(box) {
    PB = { w: box[0], h: box[1] };
    paneH = 1.3; paneW = paneH * PB.w / PB.h;
    paneMesh.scale.set(paneW, paneH, 1); paneFrame.scale.set(paneW + .08, paneH + .08, 1);
    paneMesh.visible = paneFrame.visible = true;
    const h = Math.round(PANE * PB.h / PB.w);
    if (pane.cv.height !== h) {
      /* a texture cannot change size once on the GPU: give the new shape a new one */
      pane.cv.width = PANE; pane.cv.height = h;
      pane.tex.dispose();
      pane.tex = new THREE.CanvasTexture(pane.cv); pane.tex.colorSpace = THREE.SRGBColorSpace; pane.tex.anisotropy = 8;
      paneMesh.material.map = pane.tex; paneMesh.material.needsUpdate = true;
    }
  }
  const P2C = () => pane.cv.width / PB.w;
  function paneUV(ray) {
    const p = hitOn(paneMesh, ray); if (!p) return null;
    const l = paneMesh.worldToLocal(p.clone());
    return { x: (l.x + .5) * PB.w, y: (.5 - l.y) * PB.h };
  }
  function drawLine(c, pts, k) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p.x * k, p.y * k) : c.moveTo(p.x * k, p.y * k)); c.stroke(); }
  function inkStyle(c, w, h) { const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#ff5fa8'); g.addColorStop(.5, '#b46bff'); g.addColorStop(1, '#35c8d6'); return g; }

  /* tracing: the groove is wiped clear in the frost; pointing along it from
     the green dot fills it with glitter ink, stroke by stroke, in order */
  function trace(box, strokes, guides, done) {
    openPane(box);
    const prog = strokes.map(() => 0); let s = 0, dirty = true, last = 0;
    const TOL = 10;
    const paint = t => {
      const c = pane.cv.getContext('2d'), k = P2C(), w = pane.cv.width, h = pane.cv.height;
      c.drawImage(frost, 0, 0, w, h);
      c.strokeStyle = 'rgba(120,150,200,.35)'; c.lineWidth = 3; c.setLineDash([16, 12]);
      (guides || []).forEach(y => { c.beginPath(); c.moveTo(0, y * k); c.lineTo(w, y * k); c.stroke(); });
      c.setLineDash([]); c.lineCap = c.lineJoin = 'round';
      strokes.forEach(st => { c.strokeStyle = 'rgba(70,90,140,.25)'; c.lineWidth = 15 * k; drawLine(c, st, k); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 11 * k; drawLine(c, st, k); });
      strokes.forEach((st, i) => { if (prog[i] > 0) { c.strokeStyle = inkStyle(c, w, h); c.lineWidth = 9 * k; drawLine(c, st.slice(0, prog[i] + 1), k); } });
      if (s < strokes.length) {
        const st = strokes[s], p = st[prog[s]], q = st[Math.min(st.length - 1, prog[s] + 6)];
        c.fillStyle = '#2ecc71'; c.beginPath(); c.arc(p.x * k, p.y * k, 7 * k, 0, 7); c.fill();
        c.fillStyle = '#fff'; c.font = `700 ${8 * k}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(s + 1), p.x * k, p.y * k + 1);
        const a = Math.atan2(q.y - p.y, q.x - p.x);
        c.fillStyle = '#2ecc71'; c.save(); c.translate((p.x + Math.cos(a) * 12) * k, (p.y + Math.sin(a) * 12) * k); c.rotate(a);
        c.beginPath(); c.moveTo(5 * k, 0); c.lineTo(-3 * k, -4 * k); c.lineTo(-3 * k, 4 * k); c.fill(); c.restore();
      }
      pane.tex.needsUpdate = true;
    };
    paint(0);
    active = (t, dt, ray) => {
      if (s >= strokes.length) return;
      const u = paneUV(ray);
      if (u) {
        const st = strokes[s]; let i = prog[s], moved = false;
        for (let j = i; j < Math.min(st.length, i + 8); j++) {
          if (Math.hypot(st[j].x - u.x, st[j].y - u.y) < TOL) { if (j > prog[s] || (j === 0 && prog[s] === 0)) { prog[s] = Math.max(prog[s], j); moved = true; } }
        }
        if (moved) {
          dirty = true;
          if (t - last > .06) { tone(500 + prog[s] * 6, .06, 'triangle', .04); last = t; }
          if (Math.random() < .5) burst(paneMesh.localToWorld(new THREE.Vector3(u.x / PB.w - .5, .5 - u.y / PB.h, .02)), 2);
          if (prog[s] >= st.length - 2) { prog[s] = st.length - 1; s++; sfx.ding(); if (s >= strokes.length) { paint(t); active = null; done(); return; } }
        }
      }
      if (dirty) { paint(t); dirty = false; }
    };
  }
  const GLYPH = {
    '0': 'M50 20 C26 20 20 52 20 70 C20 98 32 120 50 120 C68 120 80 98 80 70 C80 44 72 20 50 20', '1': 'M30 42 L56 20 L56 120',
    '2': 'M24 44 C24 28 38 20 50 20 C68 20 80 32 78 50 C76 70 44 94 22 120 L82 120', '3': 'M24 30 C38 14 78 16 76 44 C74 64 56 68 44 68 C62 68 82 74 80 96 C78 126 32 126 20 106',
    '4': 'M62 20 L20 90 L84 90 M66 52 L66 120', '5': 'M74 20 L32 20 L27 64 C44 52 82 56 80 90 C78 122 36 126 22 106',
    '6': 'M74 26 C56 14 22 30 22 76 C22 108 36 120 52 120 C70 120 80 106 80 90 C80 70 66 62 52 62 C36 62 24 72 22 86', '7': 'M20 22 L80 22 L40 120',
    '8': 'M50 68 C26 60 26 22 50 22 C74 22 74 60 50 68 C22 76 22 120 50 120 C78 120 78 76 50 68', '9': 'M78 48 C78 30 66 22 50 22 C32 22 22 34 22 48 C22 64 34 74 50 74 C66 74 78 64 78 48 L78 120',
    a: 'M74 72 C68 62 58 60 48 60 C30 60 22 76 22 92 C22 110 34 120 48 120 C62 120 72 108 74 94 M74 60 L74 120',
    b: 'M28 20 L28 120 M28 92 C28 72 40 60 55 60 C72 60 80 76 80 90 C80 108 70 120 55 120 C40 120 28 110 28 92',
    c: 'M74 70 C68 62 58 60 50 60 C32 60 22 76 22 90 C22 108 34 120 50 120 C60 120 70 116 76 108',
    d: 'M72 90 C72 72 62 60 48 60 C30 60 22 76 22 90 C22 108 32 120 48 120 C62 120 72 108 72 90 M72 20 L72 120',
    e: 'M24 90 L76 90 C76 72 64 60 50 60 C32 60 22 76 22 90 C22 108 34 120 50 120 C62 120 70 115 76 106', i: 'M50 62 L50 120 M50 36 L50 44', l: 'M50 20 L50 120',
    m: 'M20 60 L20 120 M20 82 C20 66 30 60 38 60 C46 60 50 68 50 80 L50 120 M50 82 C50 66 60 60 68 60 C76 60 80 68 80 80 L80 120',
    n: 'M26 60 L26 120 M26 82 C26 68 36 60 48 60 C62 60 74 66 74 82 L74 120', o: 'M50 60 C32 60 22 76 22 90 C22 108 34 120 50 120 C66 120 78 108 78 90 C78 74 68 60 50 60',
    p: 'M28 60 L28 155 M28 90 C28 70 40 60 55 60 C72 60 80 75 80 90 C80 108 70 120 55 120 C40 120 28 108 28 90',
    q: 'M72 90 C72 72 62 60 48 60 C30 60 22 76 22 90 C22 108 32 120 48 120 C62 120 72 108 72 90 M72 60 L72 155',
    s: 'M72 68 C64 58 30 56 28 74 C26 92 74 86 74 104 C74 124 36 126 24 112', t: 'M46 28 L46 108 C46 118 54 122 64 118 M28 62 L66 62',
    u: 'M26 60 L26 98 C26 112 36 120 48 120 C62 120 74 112 74 98 M74 60 L74 120'
  };
  const LWORD = LG ? LG.W.letters : { a: ['👼', 'ange'], b: ['🍬', 'bonbon'], c: ['🎁', 'cadeau'], d: ['🦃', 'dinde'], e: ['🧝', 'elfe'], i: ['🏝️', 'île'], l: ['🌙', 'lune'], m: ['🧤', 'mitaine'],
    n: ['❄️', 'neige'], o: ['🧸', 'ours'], p: ['🎅', 'père Noël'], q: ['4️⃣', 'quatre'], s: ['🎄', 'sapin'], t: ['🛷', 'traîneau'], u: ['🌌', 'univers'] };
  const freshOf = list => { const a = list.filter(x => !R.used.includes(x)); const v = pick(a.length ? a : list); R.used.push(v); return v; };
  const traceDone = word => { const pr = pick(PRAISE); say(LG ? [/^\d+$/.test(String(word)) ? LG.num(+word) : [word], pr].flat() : `${word} ! ${pr}`); answered(null, 2200); };

  ASK.chiffres = lv => {
    const ch = freshOf(lv === 1 ? [...'01234'] : lv === 2 ? [...'56789'] : [...'0123456789']);
    const [e] = pick(ITEMS.slice(0, 8));
    paintBoard(c => { title(c, 'Trace le chiffre dans le givre', 130, 62); c.font = `700 300px ${FONT}`; c.fillStyle = '#c0398a'; c.fillText(ch, 640, 420); if (e === 'mug' && +ch) { for (let k = 0; k < +ch; k++) HOME.drawMug(c, k % 4, 640 + (k - (+ch - 1) / 2) * 76, 660, 70); } else { c.font = '70px serif'; c.fillText(+ch ? (e === 'mug' ? '☕' : e).repeat(+ch) : '🫧', 640, 660); } });
    trace([100, 140], strokesOf(GLYPH[ch]), [20, 70, 120], () => traceDone(ch));
    say(LG ? [...LG.num(+ch), LG.S.trace] : R.i === 0 ? `Trace le ${ch} dans le givre de la fenêtre, {n}. Pars du point vert et suis la flèche !` : `Maintenant, trace le ${ch} !`);
  };
  ASK.ecrire = lv => {
    const ch = freshOf(lv === 1 ? [...'lioce'] : lv === 2 ? [...'aunmts'] : [...'bdpq']);
    const [e, w] = LWORD[ch];
    paintBoard(c => { title(c, 'Trace la lettre dans le givre', 130, 62); c.font = `700 300px "Andika", ${FONT}`; c.fillStyle = '#c0398a'; c.fillText(ch, 640, 410); c.font = `600 64px ${FONT}`; c.fillStyle = INK; c.fillText(LG ? `${e} ${w}` : `comme ${e} ${w}`, 640, 660); });
    trace([100, 165], strokesOf(GLYPH[ch]), [20, 60, 120, 155], () => traceDone(LG ? w : `${ch}, comme ${w}`));
    say(LG ? [LG.S.traceL, ch, w] : `Trace la lettre ${ch}, comme ${w}, {n}. Pars du point vert !`);
  };

  /* Miroir: half the picture is drawn; she draws the other half in the
     frost on the far side of the line, over faint guide dots */
  const MIRROR = [
    ['du sapin', '🎄', ['M50 10 L28 48 L40 48 L20 84 L34 84 L12 122 L44 122 L44 146 L50 146']],
    ['de l’étoile', '⭐', ['M50 14 L39 55 L6 58 L32 82 L22 124 L50 102']],
    ['du cœur', '❤️', ['M50 50 C46 30 18 22 12 50 C8 78 36 100 50 128']],
    ['de la cloche', '🔔', ['M50 22 C32 22 28 42 28 64 C28 90 22 104 12 116 L50 116', 'M50 116 C42 118 42 132 50 134']],
    ['du bonhomme de neige', '⛄', ['M50 22 C38 22 32 32 32 44 C32 56 40 64 50 64', 'M50 64 C34 68 22 84 22 104 C22 128 36 144 50 144']],
    ['du papillon', '🦋', ['M50 44 C34 16 6 24 14 58 C18 74 38 76 50 72', 'M50 72 C36 80 20 100 30 116 C38 124 48 108 50 94']],
    ['du cadeau', '🎁', ['M50 56 L14 56 L14 140 L50 140', 'M14 86 L50 86', 'M50 56 C42 34 20 36 28 50 C32 56 44 56 50 56']]
  ];
  ASK.miroir = lv => {
    const [nm, e, ds] = freshOf(MIRROR);
    const left = strokesOf(ds), right = left.map(st => st.map(p => ({ x: 100 - p.x, y: p.y })));
    const dots = right.flat().filter((_, i) => i % 3 === 0);
    const hit = new Set(); const drawn = []; let lastU = null, dirty = true, idleT = 0;
    /* the ink: pick a colour from the pots beside the pane */
    const INKS = [['🌈', 'rainbow'], ['', '#ff4f9a'], ['', '#b46bff'], ['', '#2f8bff'], ['', '#25c2a0'], ['', '#ffd23a'], ['', '#ff8a3a'], ['', '#e0263c'], ['✨', 'gold']];
    let ink = 'rainbow';
    const inkFor = (c, w, h, col) => col === 'rainbow' ? inkStyle(c, w, h) : col === 'gold' ? (() => { const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#fff3b0'); g.addColorStop(.5, '#d4a017'); g.addColorStop(1, '#fff3b0'); return g; })() : col;
    setBaubles(INKS.map(([lab, col], i) => ({ label: lab || '●', col: col.startsWith('#') ? col : col === 'gold' ? '#e8c35a' : '#ff9ec4', size: lab ? 90 : 150, scale: .55,
      on: m => { ink = col; sfx.tap(); baubles.forEach(b => { b.userData.glow = 0; }); m.userData.glow = 1; burst(m.getWorldPosition(new THREE.Vector3()), 10); } })),
      INKS.map((_, i) => new THREE.Vector3(-.72 - (i % 2) * .24, 1.95 - Math.floor(i / 2) * .26, -1.42)));
    baubles[0].userData.glow = 1;
    const need = lv === 1 ? .75 : .8, TOL = lv === 1 ? 10 : 8.5;
    openPane([100, 160]);
    paintBoard(c => { title(c, LG ? 'Dessine l’autre moitié' : `Dessine l’autre moitié ${nm}`, 140, 60); c.font = '260px serif'; c.fillText(e, 640, 440); c.font = `500 46px ${FONT}`; c.fillStyle = '#8a4fb5'; c.fillText('comme dans un miroir !', 640, 660); });
    const paint = () => {
      const c = pane.cv.getContext('2d'), k = P2C(), w = pane.cv.width, h = pane.cv.height;
      c.drawImage(frost, 0, 0, w, h); c.lineCap = c.lineJoin = 'round';
      c.strokeStyle = 'rgba(120,120,200,.5)'; c.lineWidth = 4; c.setLineDash([18, 12]); c.beginPath(); c.moveTo(50 * k, 0); c.lineTo(50 * k, h); c.stroke(); c.setLineDash([]);
      c.strokeStyle = inkStyle(c, w, h); c.lineWidth = 7 * k; left.forEach(st => drawLine(c, st, k));
      dots.forEach((p, i) => { c.fillStyle = hit.has(i) ? '#2ecc71' : 'rgba(150,120,200,.55)'; c.beginPath(); c.arc(p.x * k, p.y * k, (lv === 1 ? 2.6 : 1.8) * k, 0, 7); c.fill(); });
      c.lineWidth = 6 * k; drawn.forEach(seg => { c.strokeStyle = inkFor(c, w, h, seg.col); drawLine(c, seg, k); });
      pane.tex.needsUpdate = true;
    };
    paint();
    active = (t, dt, ray, held) => {
      const u = paneUV(ray);
      /* ink flows only while the trigger (or the mouse, or a finger) is down */
      if (u && u.x > 50 && held) {
        if (lastU && Math.hypot(u.x - lastU.x, u.y - lastU.y) < 14) drawn[drawn.length - 1].push(u); else { const seg = [u]; seg.col = ink; drawn.push(seg); }
        lastU = u;
        dots.forEach((p, i) => { if (!hit.has(i) && Math.hypot(p.x - u.x, p.y - u.y) < TOL) { hit.add(i); if (hit.size % 4 === 0) tone(600 + hit.size * 8, .06, 'triangle', .04); } });
        dirty = true; idleT = 0;
      } else {
        /* finishing waits for the finger to lift: nearly complete ends at
           once, well along ends after a few quiet seconds, so a pause to
           reposition never cuts the drawing short */
        if (lastU) { const f = hit.size / dots.length; if (f >= .95) { paint(); active = null; traceDone('Magnifique'); return; } }
        lastU = null;
        if (hit.size / dots.length >= need && (idleT += dt) > 4) { paint(); active = null; traceDone('Magnifique'); return; }
      }
      if (dirty && Math.random() < .5) { paint(); dirty = false; }
    };
    say(LG ? LG.S.mirror : lv === 1 ? `Comme dans un miroir, {n} ! Choisis ta couleur, puis appuie et dessine l’autre moitié ${nm}, de l’autre côté de la ligne. Passe sur les petits points !` : `Comme dans un miroir ! Choisis ta couleur et dessine l’autre moitié ${nm}, bien pareille.`);
  };

  /* ---- Labyrinthe: a maze of snow walls on a tilted table. Abby follows
     where she points, corridor by corridor: the bones first, then the gift ---- */
  const MAZE = new THREE.Group(); MAZE.position.set(0, 1.0, -1.25); MAZE.rotation.x = -.75; MAZE.visible = false; group.add(MAZE);
  const mazeBoard = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1), new THREE.MeshStandardMaterial({ color: 0xbfe3d0, roughness: .9 }));
  MAZE.add(mazeBoard);
  const mazeRim = new THREE.Mesh(block(THREE, 1.18, 1.18, .04), new THREE.MeshStandardMaterial({ color: 0x8a5a3a, roughness: .6 }));
  mazeRim.position.z = -.025; MAZE.add(mazeRim);
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .7, emissive: 0x506070, emissiveIntensity: .25 });
  let mazeWalls = null;
  const mazeTok = new THREE.Mesh(new THREE.PlaneGeometry(.12, .13), new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false, alphaTest: .05 }));
  MAZE.add(mazeTok);
  const mazeEmo = [];
  const emoMesh = (e, s) => { const t = canvasTex(128, 128); t.ctx.font = '104px serif'; t.ctx.textAlign = 'center'; t.ctx.textBaseline = 'middle'; t.ctx.fillText(e, 64, 72); t.tex.needsUpdate = true; return new THREE.Mesh(new THREE.PlaneGeometry(s, s), new THREE.MeshBasicMaterial({ map: t.tex, transparent: true, toneMapped: false, depthWrite: false })); };
  ASK.laby = lv => {
    const n = [6, 8, 10][lv - 1] || 6, N = n * n, conn = Array.from({ length: N }, () => new Set()), seen = new Set([0]), stack = [0];
    while (stack.length) {
      const c = stack[stack.length - 1], r = Math.floor(c / n), k = c % n;
      const nb = [[r - 1, k], [r + 1, k], [r, k - 1], [r, k + 1]].filter(([a, b]) => a >= 0 && b >= 0 && a < n && b < n).map(([a, b]) => a * n + b).filter(x => !seen.has(x));
      if (!nb.length) { stack.pop(); continue; }
      const x = pick(nb); conn[c].add(x); conn[x].add(c); seen.add(x); stack.push(x);
    }
    const nbones = [2, 3, 4][lv - 1] || 2, goal = N - 1;
    const deadEnds = shuffle([...Array(N).keys()].filter(c => c > n && c !== goal && conn[c].size === 1));
    const others = shuffle([...Array(N).keys()].filter(c => c > n && c !== goal && conn[c].size > 1));
    const bones = new Set([...deadEnds, ...others].slice(0, nbones)), got = new Set();
    const S = 1.1, cs = S / n, ctr = i => new THREE.Vector3(-S / 2 + (i % n + .5) * cs, S / 2 - (Math.floor(i / n) + .5) * cs, 0);
    /* snow walls between cells that are not joined, and round the edge */
    if (mazeWalls) { MAZE.remove(mazeWalls); mazeWalls.geometry.dispose(); }
    const segs = [];
    for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) {
      const c = r * n + k, x0 = -S / 2 + k * cs, y0 = S / 2 - r * cs;
      if (k < n - 1 && !conn[c].has(c + 1)) segs.push([x0 + cs, y0 - cs / 2, .018, cs + .018]);
      if (r < n - 1 && !conn[c].has(c + n)) segs.push([x0 + cs / 2, y0 - cs, cs + .018, .018]);
    }
    segs.push([0, S / 2, S + .02, .02], [0, -S / 2, S + .02, .02], [-S / 2, 0, .02, S + .02], [S / 2, 0, .02, S + .02]);
    mazeWalls = new THREE.InstancedMesh(softBox(THREE), soften([wallMat])[0], segs.length);
    const mtx = new THREE.Matrix4();
    segs.forEach(([x, y, w, h], i) => { mtx.compose(new THREE.Vector3(x, y, .025), new THREE.Quaternion(), new THREE.Vector3(w, h, .05)); mazeWalls.setMatrixAt(i, mtx); });
    MAZE.add(mazeWalls);
    mazeEmo.forEach(m => MAZE.remove(m)); mazeEmo.length = 0;
    const boneMesh = {};
    bones.forEach(c => { const m = emoMesh('🦴', cs * .75); m.position.copy(ctr(c)).setZ(.04); MAZE.add(m); mazeEmo.push(m); boneMesh[c] = m; });
    const gift = emoMesh('🎁', cs * .85); gift.position.copy(ctr(goal)).setZ(.045); MAZE.add(gift); mazeEmo.push(gift);
    mazeTok.material.map = abbyPic.map || null; mazeTok.material.needsUpdate = true;
    mazeTok.scale.setScalar(cs / .12 * .95);
    const path = [0]; let done = false, warned = false, lastC = null;
    const trail = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xff5fa8, linewidth: 3 }));
    MAZE.add(trail); mazeEmo.push(trail);
    const redraw = () => { trail.geometry.setFromPoints(path.map(c => ctr(c).setZ(.03))); mazeTok.position.copy(ctr(path[path.length - 1])).setZ(.06); };
    redraw();
    MAZE.visible = true;
    paintBoard(c => { title(c, 'Le labyrinthe d’Abby', 130, 72); c.font = '150px serif'; c.fillText('🐶 🦴 🎁', 640, 360); c.font = `600 60px ${FONT}`; c.fillStyle = '#2a9d8f'; c.fillText(`Os : ${got.size} / ${nbones}`, 640, 600); });
    const stepTo = c => {
      const top = path[path.length - 1]; if (c < 0 || c === top) return;
      if (path.length > 1 && c === path[path.length - 2]) { path.pop(); redraw(); return; }
      if (!conn[top].has(c)) return;
      path.push(c); redraw(); tone(700 + Math.min(path.length, 40) * 20, .08, 'sine', .04);
      if (bones.has(c) && !got.has(c)) {
        got.add(c); sfx.ding(); sfx.bark(); boneMesh[c].visible = false; burst(MAZE.localToWorld(ctr(c)), 25);
        paintBoard(cc => { title(cc, 'Le labyrinthe d’Abby', 130, 72); cc.font = '150px serif'; cc.fillText('🐶 🦴 🎁', 640, 360); cc.font = `600 60px ${FONT}`; cc.fillStyle = '#2a9d8f'; cc.fillText(`Os : ${got.size} / ${nbones}`, 640, 600); });
      }
      if (c === goal) {
        if (got.size === nbones) { done = true; active = null; burst(MAZE.localToWorld(ctr(goal)), 80); abbyPop(); say(LG ? LG.S.thanks : 'Wouf ! Merci {n}, tu m’as trouvé mon cadeau !'); answered(null, 2600); }
        else if (!warned) { warned = true; say(LG ? LG.S.bones(nbones - got.size) : `Il manque encore ${nbones - got.size} os pour Abby ! Cherche-les dans le labyrinthe.`); }
      }
    };
    const cellAt = l => { const k = Math.floor((l.x + S / 2) / cs), r = Math.floor((S / 2 - l.y) / cs); return k < 0 || r < 0 || k >= n || r >= n ? -1 : r * n + k; };
    active = (t, dt, ray) => {
      if (done) return;
      const p = hitOn(mazeBoard, ray); if (!p) { lastC = null; return; }
      const l = MAZE.worldToLocal(p.clone());
      /* walk the line from the last point so a quick sweep still goes cell by cell */
      if (lastC) { const d = l.distanceTo(lastC), m = Math.max(1, Math.ceil(d / (cs / 4))); for (let i = 1; i <= m && !done; i++) stepTo(cellAt(lastC.clone().lerp(l, i / m))); }
      else stepTo(cellAt(l));
      lastC = l;
    };
    say(LG ? LG.S.maze(nbones) : R.i === 0 ? `Abby a faim ! Avec ton doigt magique, guide Abby dans le labyrinthe : ramasse les ${nbones} os, puis va jusqu’au cadeau, {n} !` : `Encore un labyrinthe ! Trouve les ${nbones} os, puis le cadeau.`);
  };

  /* ---- Les parts: real cakes and chocolate bars on a cake stand ---- */
  const FRAC = { 2: ['la moitié', '½'], 3: ['le tiers', '⅓'], 4: ['le quart', '¼'] };
  const CAKES = new THREE.Group(); CAKES.visible = false; group.add(CAKES);
  const sponge = new THREE.MeshStandardMaterial({ color: 0xe9c48f, roughness: .8 });
  const NSL = 24, slices = [];
  for (let i = 0; i < NSL; i++) {
    const m = new THREE.Mesh(new THREE.BufferGeometry(), [new THREE.MeshStandardMaterial({ color: 0xfff6ee, roughness: .5 }), sponge]);
    m.userData.hover = 0; show(m, false); CAKES.add(m); slices.push(m);
  }
  const stands = [];
  for (let i = 0; i < 3; i++) {
    const s = new THREE.Group();
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(.34, .34, .02, 40), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .2, metalness: .1 }));
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(.05, .12, .16, 20), new THREE.MeshStandardMaterial({ color: 0xf3e8ea, roughness: .3 }));
    foot.position.y = -.09; s.add(plate, foot);
    /* a little wooden table under the cake stand, down to the floor (the plate is at 1 m) */
    const wood = new THREE.MeshStandardMaterial({ color: 0xd9b98a, roughness: .5 });
    const top = new THREE.Mesh(new THREE.CylinderGeometry(.42, .42, .04, 40), wood); top.position.y = -.19; s.add(top);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(.05, .07, .76, 16), wood); leg.position.y = -.59; s.add(leg);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(.25, .28, .03, 32), wood); base.position.y = -.975; s.add(base);
    s.visible = false; CAKES.add(s); stands.push(s);
  }
  const PINK = 0xff7eb6, WHITE = 0xfff6ee, CHOC = 0x6b3a22;
  function setColored(m, on, kind) { m.userData.on = on; m.material[0].color.setHex(on ? PINK : (kind === 'bar' ? CHOC : WHITE)); if (kind === 'bar') m.material[1].color.setHex(on ? 0xff9ec8 : 0x5a2f1a); }
  /* lay out one cake (or bar) of n parts, k of them pink, at a spot; returns its slice meshes */
  let sliceAt = 0;
  function makeCake(kind, n, colored, at, onPick) {
    const out = [];
    if (kind === 'gateau') {
      for (let i = 0; i < n; i++) {
        const m = slices[sliceAt++]; const a0 = i / n * Math.PI * 2, a1 = (i + 1) / n * Math.PI * 2;
        const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.absarc(0, 0, .28, a0, a1, false); sh.lineTo(0, 0);
        m.geometry.dispose(); m.geometry = new THREE.ExtrudeGeometry(sh, { depth: .14, bevelEnabled: false, curveSegments: 20 });
        m.geometry.rotateX(-Math.PI / 2); m.geometry.translate(0, 0, 0);
        const mid = (a0 + a1) / 2;
        m.position.set(at.x + Math.cos(mid) * .012, at.y + .01, at.z - Math.sin(mid) * .012);
        m.material[1] = sponge;
        setColored(m, !!colored[i], 'gateau');
        m.userData.onSelect = () => onPick(m);
        show(m, true); out.push(m);
      }
    } else {
      const cols = n <= 4 ? n : Math.ceil(n / 2), rows = n <= 4 ? 1 : 2, w = .5 / cols, d = rows === 1 ? .22 : .16;
      for (let i = 0; i < n; i++) {
        const m = slices[sliceAt++], r = Math.floor(i / cols), k = i % cols;
        m.geometry.dispose(); m.geometry = block(THREE, w - .012, .05, d - .012);
        m.geometry.groups.forEach((g, gi) => { g.materialIndex = gi === 2 ? 0 : 1; });   /* top in the colour, sides in chocolate */
        m.material[1] = new THREE.MeshStandardMaterial({ color: 0x5a2f1a, roughness: .4 });
        m.position.set(at.x - .25 + (k + .5) * w, at.y + .035, at.z - (rows - 1) * d / 2 + r * d);
        setColored(m, !!colored[i], 'bar');
        m.userData.onSelect = () => onPick(m);
        show(m, true); out.push(m);
      }
    }
    return out;
  }
  function clearCakes() { slices.forEach(m => { show(m, false); m.userData.onSelect = null; m.userData.glowing = 0; m.userData.on = false; }); stands.forEach(s => { s.visible = false; }); sliceAt = 0; CAKES.visible = false; }
  ASK.parts = lv => {
    clearCakes(); CAKES.visible = true;
    const type = lv === 1 ? pick(['total', 'colored']) : lv === 2 ? 'color' : pick(['color', 'which', 'which']);
    const kind = pick(['gateau', 'gateau', 'bar']), nm = kind === 'gateau' ? 'le gâteau' : 'la tablette de chocolat';
    const spot = new THREE.Vector3(0, 1.0, -1.15);
    if (type === 'total' || type === 'colored') {
      const n = rand(2, 6), k = rand(1, n - 1), col = shuffle(Array.from({ length: n }, (_, i) => i < k));
      stands[0].position.set(spot.x, spot.y - .01, spot.z); stands[0].visible = true;
      makeCake(kind, n, col, spot, m => { sfx.tap(); burst(m.getWorldPosition(new THREE.Vector3()), 6); });
      const ans = type === 'total' ? n : k;
      paintBoard(c => { title(c, LG ? (type === 'total' ? LG.S.total[kind === 'gateau' ? 0 : 1] : LG.S.pink) : type === 'total' ? `En combien de parts est coupé ${nm} ?` : 'Combien de parts sont roses ?', 200, 58); c.font = '200px serif'; c.fillText(kind === 'gateau' ? '🎂' : '🍫', 640, 470); });
      /* answers to the right of the cake, clear of the board */
      choices(near(ans, 3, 1, 8), ans, null, [new THREE.Vector3(.85, 1.5, -1.2), new THREE.Vector3(.95, 1.15, -1.1), new THREE.Vector3(1.05, .8, -1.0)]);
      say(LG ? (type === 'total' ? LG.S.total[kind === 'gateau' ? 0 : 1] : LG.S.pink) : type === 'total' ? `En combien de parts est coupé ${nm}, {n} ?` : 'Compte les parts roses, {n} !');
      return;
    }
    if (type === 'color') {
      const den = pick(lv === 2 ? [2, 2, 4] : [2, 3, 4]), n = den * (Math.random() < .4 ? 2 : 1), need = n / den;
      const [fw, fs] = FRAC[den];
      stands[0].position.set(spot.x, spot.y - .01, spot.z); stands[0].visible = true;
      let over = false;
      const mine = makeCake(kind, n, [], spot, m => {
        if (R.locked) return;
        setColored(m, !m.userData.on, kind); sfx.tap(); burst(m.getWorldPosition(new THREE.Vector3()), 10);
        const c = mine.filter(x => x.userData.on).length;
        if (c === need) { say(pick(PRAISE)); answered(m); }
        else if (c > need && !over) { over = true; R.tries++; sfx.bad(); say(LG ? LG.S.over : `Oups, c’est trop ! ${fw.charAt(0).toUpperCase() + fw.slice(1)}, c’est ${need} part${need > 1 ? 's' : ''} sur ${n}. Touche une part pour l’enlever.`); }
      });
      paintBoard(c => { title(c, LG ? LG.S.color[den] : `Colorie ${fw} ${fs}`, 200, 80); c.font = `500 52px ${FONT}`; c.fillStyle = '#8a4fb5'; c.fillText(LG ? fs : kind === 'gateau' ? 'du gâteau' : 'de la tablette', 640, 330); c.fillText('Touche les parts pour les colorier 🍓', 640, 560); });
      say(LG ? LG.S.color[den] : `Colorie ${fw} ${kind === 'gateau' ? 'du gâteau' : 'de la tablette'}, {n} ! ${n === den ? '' : `Il y a ${n} parts.`}`);
      return;
    }
    /* which: three cakes on three stands; touch the one that shows the fraction */
    const den = pick([2, 3, 4]), [fw, fs] = FRAC[den];
    const good = { n: den, k: 1 }, opts = [good];
    const bad = [{ n: den, k: den - 1 }, { n: den + 1, k: 1 }, { n: den === 2 ? 3 : 2, k: 1 }, { n: 4, k: 3 }].filter(o => o.k / o.n !== 1 / den);
    const sig = new Set(); shuffle(bad).filter(o => { const k = o.n + '/' + o.k; if (sig.has(k)) return false; sig.add(k); return true; }).slice(0, 2).forEach(o => opts.push(o));
    paintBoard(c => { title(c, LG ? `${fs} ?` : `Quel gâteau montre ${fw} ${fs} ?`, 220, 66); c.font = `500 52px ${FONT}`; c.fillStyle = '#8a4fb5'; c.fillText(fw === 'la moitié' ? 'Une part sur deux.' : fw === 'le tiers' ? 'Une part sur trois.' : 'Une part sur quatre.', 640, 420); });
    let wrongs = 0;
    shuffle(opts).forEach((o, i) => {
      const a = (i - 1) * .7, at = new THREE.Vector3(Math.sin(a) * 1.35, 1.0, -Math.cos(a) * 1.35);
      stands[i].position.set(at.x, at.y - .01, at.z); stands[i].visible = true;
      const mine = makeCake('gateau', o.n, Array.from({ length: o.n }, (_, j) => j < o.k), at, m => {
        if (R.locked) return;
        if (o === good) { say(pick(PRAISE)); answered(m); }
        else { R.tries++; wrongs++; sfx.bad(); mine.forEach(x => { x.userData.wob = 1; }); say(wrongs >= 2 ? pick(HINT) : pick(ENCOURAGE)); if (wrongs >= 2) goodSet.forEach(x => { x.userData.glowing = 1; }); }
      });
      if (o === good) goodSet = mine;
    });
    say(LG ? LG.S.which[den] : `Quel gâteau montre ${fw}, {n} ? ${fw === 'la moitié' ? 'Une part sur deux.' : fw === 'le tiers' ? 'Une part sur trois.' : 'Une part sur quatre.'}`);
  };
  let goodSet = [];

  /* ---- Dictée: Pluuume says a number; she types it on a pad of baubles
     into the hundreds, tens and units on the board ---- */
  const NUM_U = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize'];
  const NUM_T = { 2: 'vingt', 3: 'trente', 4: 'quarante', 5: 'cinquante', 6: 'soixante' };
  function u99(n) {
    if (n < 17) return NUM_U[n];
    if (n < 20) return 'dix-' + NUM_U[n - 10];
    const t = Math.floor(n / 10), u = n % 10;
    if (t === 7) return u === 1 ? 'soixante et onze' : 'soixante-' + u99(10 + u);
    if (t === 8) return u === 0 ? 'quatre-vingts' : 'quatre-vingt-' + NUM_U[u];
    if (t === 9) return 'quatre-vingt-' + u99(10 + u);
    return NUM_T[t] + (u === 0 ? '' : u === 1 ? ' et un' : '-' + NUM_U[u]);
  }
  function nombre(n) { const h = Math.floor(n / 100), r = n % 100; if (!h) return u99(r); const c = h === 1 ? 'cent' : NUM_U[h] + ' cent' + (r === 0 ? 's' : ''); return r ? c + ' ' + u99(r) : c; }
  ASK.dictee = lv => {
    const three = Math.random() < [0, .45, .55, .75][lv];
    const pick2 = () => lv === 1 ? rand(10, 69) : Math.random() < .5 ? rand(70, 99) : rand(10, 99);
    const pick3 = () => lv === 3 ? rand(100, 999) : lv === 1 ? rand(1, 4) * 100 + rand(0, 69) : rand(100, 499);
    let n = three ? pick3() : pick2();
    for (let g = 0; R.used.includes(n) && g < 10; g++) n = three ? pick3() : pick2();
    if (R.i === 4 && !R.used.some(x => x >= 100)) n = pick3();
    R.used.push(n);
    const s = String(n), L = s.length, words = nombre(n);
    const labels = L === 3 ? [['centaines', '#e0457b'], ['dizaines', '#3b7dd8'], ['unités', '#2a9d8f']] : [['dizaines', '#3b7dd8'], ['unités', '#2a9d8f']];
    const vals = Array(L).fill(null); let hints = false, good = false;
    const draw = () => paintBoard(c => {
      title(c, 'Écoute et écris le nombre 🎧', 110, 62);
      const bw = 230, x0 = 640 - (L - 1) * (bw + 30) / 2;
      labels.forEach(([lab, col], i) => {
        const x = x0 + i * (bw + 30);
        rr(c, x - bw / 2, 210, bw, 280, 30); c.fillStyle = good ? '#e8fff1' : '#fff'; c.fill(); c.lineWidth = 8; c.strokeStyle = col; c.stroke();
        if (vals[i] != null) { c.font = `700 210px ${FONT}`; c.fillStyle = col; c.fillText(vals[i], x, 360); }
        else if (hints) { c.font = `700 60px ${FONT}`; c.fillStyle = 'rgba(0,0,0,.18)'; c.fillText(s[i], x, 360); }
        c.font = `600 40px ${FONT}`; c.fillStyle = col; c.fillText(lab, x, 540);
      });
      if (good) { c.font = `600 44px ${FONT}`; c.fillStyle = INK; c.fillText(labels.map(([lab], i) => `${s[i]} ${+s[i] > 1 ? lab : lab.replace(/s$/, '')}`).join(' · '), 640, 660); }
    });
    draw();
    const sayIt = () => speak(LG ? [LG.S.write, ...LG.num(n)] : `Écris le nombre ${words}, {n} !`);
    const put = d => {
      if (R.locked) return; const i = vals.indexOf(null); if (i < 0) return;
      vals[i] = d; sfx.tap(); draw();
      if (!vals.includes(null)) setTimeout(check, 300);
    };
    const check = () => {
      if (vals.join('') === s) { good = true; draw(); say(LG ? [...LG.num(n), pick(PRAISE)] : `${words} ! ${pick(PRAISE)}`); answered(null, 2600); return; }
      R.tries++; sfx.bad();
      const first = vals.findIndex((v, i) => String(v) !== s[i]);
      setTimeout(() => { for (let i = first; i < L; i++) vals[i] = null; if (R.tries >= 2) hints = true; draw(); }, 700);
      speak(LG ? [LG.S.again, ...LG.num(n)] : R.tries >= 2 ? `Regarde bien les petits chiffres, {n}. ${words}.` : `Presque ! Écoute encore : ${words}.`);
    };
    const keys = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(d => ({ label: String(d), col: BCOLS[d % 6], on: () => put(d) }));
    keys.push({ label: '⌫', col: '#d8dde8', size: 90, on: () => { if (R.locked) return; let i = L - 1; while (i >= 0 && vals[i] == null) i--; if (i >= 0) { vals[i] = null; sfx.tap(); draw(); } } });
    keys.push({ label: '🔊', col: '#d8dde8', size: 90, on: sayIt });
    keys.forEach(k => { k.scale = .72; });
    /* a keypad below the board: three rows of four, at arm's length */
    setBaubles(keys, keys.map((_, i) => new THREE.Vector3((i % 4 - 1.5) * .36, 1.18 - Math.floor(i / 4) * .32, -1.25)));
    say(LG ? [LG.S.write, ...LG.num(n)] : R.i === 0 ? `Écoute bien, {n}, et écris le nombre avec les chiffres : ${words} !` : `Écris le nombre ${words} !`);
  };


  /* ================= settings: a bauble on top of the board =================
     The app's settings, in the app's save: voice on or off, Google's voice
     or the device's, slower speech, sounds, Abby, and each game's level. */
  const gearTex = canvasTex(256, 256);
  { const c = gearTex.ctx; const g = c.createRadialGradient(100, 90, 10, 128, 128, 128); g.addColorStop(0, '#ffffff'); g.addColorStop(.3, '#c9b6ff'); g.addColorStop(1, '#6f4fc4');
    c.fillStyle = g; c.fillRect(0, 0, 256, 256); c.font = '120px serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('⚙️', 128, 136); gearTex.tex.needsUpdate = true; }
  const gear = new THREE.Mesh(new THREE.SphereGeometry(.11, 32, 20), new THREE.MeshStandardMaterial({ map: gearTex.tex, metalness: .3, roughness: .2, emissive: 0x2a1a50, emissiveIntensity: .3 }));
  gear.position.set(TVX - 1.18, FIRE.mantelY + .12, TVZ - .05 + .3);
  gear.rotation.y = -Math.PI / 2;
  const gearCap = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, .03, 12), new THREE.MeshStandardMaterial({ color: 0xd9b54a, metalness: .6, roughness: .3 }));
  gearCap.position.copy(gear.position).add(new THREE.Vector3(0, .12, 0));
  group.add(gear, gearCap);
  gear.userData.hover = 0;
  gear.userData.onSelect = () => { sfx.ding(); burst(gear.position, 30); openSettings('main'); };
  const yes = v => on(v) ? 'oui' : 'non';
  function openSettings(page) {
    clearStage();
    state = 'settings';
    const S = DB.settings = Object.assign({ voice: 1, slow: 0, sfx: 1, abby: 1 }, DB.settings || {});
    const flip = k => () => { S[k] = on(S[k]) ? 0 : 1; save(); sfx.tap(); openSettings('main'); if (k === 'voice' || k === 'slow') speak('Coucou {n} ! Voilà ma voix.'); };
    if (page === 'main') {
      paintBoard(c => {
        title(c, 'Réglages ⚙️', 110, 80);
        c.textAlign = 'left'; c.font = `500 50px ${FONT}`; c.fillStyle = INK;
        [['🔊 Voix de Pluuume', yes(S.voice)], ['🐢 Voix lente', yes(S.slow)], ['🎵 Petits sons', yes(S.sfx)], ['🐶 Abby vient jouer', yes(S.abby)]]
          .forEach(([k, v], i) => { c.fillStyle = INK; c.fillText(k, 170, 240 + i * 92); c.fillStyle = v === 'oui' ? '#2a9d8f' : '#c0398a'; c.fillText(v, 960, 240 + i * 92); });
        c.textAlign = 'center';
      });
      setBaubles([
        { label: '🔊', sub: 'voix ' + yes(S.voice), col: on(S.voice) ? '#7be0a8' : '#d8dde8', size: 90, on: flip('voice') },
        { label: '🐢', sub: 'lente ' + yes(S.slow), col: on(S.slow) ? '#7be0a8' : '#d8dde8', size: 90, on: flip('slow') },
        { label: '🎵', sub: 'sons ' + yes(S.sfx), col: on(S.sfx) ? '#7be0a8' : '#d8dde8', size: 90, on: flip('sfx') },
        { label: '🐶', sub: 'Abby ' + yes(S.abby), col: on(S.abby) ? '#7be0a8' : '#d8dde8', size: 90, on: flip('abby') },
        { label: '📊', sub: 'niveaux', col: '#ffc95c', size: 90, on: () => { sfx.tap(); openSettings('levels'); } },
        { label: '👤', sub: 'joueurs', col: '#ff9ec4', size: 90, on: () => { sfx.tap(); openSettings('players'); } },
        { label: '✅', sub: 'fini', col: '#b98bff', size: 90, on: () => { sfx.ding(); menu(false); } }
      ]);
      say('Voici les réglages. Touche une boule pour changer.');
      return;
    }
    /* players: each name on a ball; touch it, then touch again to delete
       (stars, levels and baubles go with it, here and in the app) */
    if (page === 'players') {
      const names = Object.keys(DB.players).sort();
      let armed = null;
      const draw = () => paintBoard(c => {
        title(c, 'Les joueurs 👤', 110, 76);
        c.font = `500 44px ${FONT}`; c.fillStyle = '#8a4fb5';
        c.fillText(names.length ? (armed ? `Touche encore ${armed} pour l’effacer pour de bon.` : 'Touche un prénom pour l’effacer.') : 'Il n’y a pas encore de joueurs.', 640, 240);
        c.font = `500 36px ${FONT}`; c.fillStyle = INK;
        c.fillText('Ses étoiles, ses niveaux et ses boules partent avec, ici et dans l’app.', 640, 340);
      });
      draw();
      setBaubles([
        ...names.map((n, i) => ({ label: n, sub: `⭐ ${DB.players[n].stars || 0}`, col: BCOLS[i % BCOLS.length], size: n.length > 7 ? 40 : 52, scale: .85, on: m => {
          if (armed !== n) { armed = n; sfx.tap(); baubles.forEach(b => { b.userData.glow = 0; }); m.userData.glow = 1; m.userData.wob = 1; draw(); say(`Touche encore ${n} pour l’effacer.`); return; }
          delete DB.players[n];
          if (DB.current === n) DB.current = null;
          if (NAME === n) usePlayer('');
          save(); HOME.setJars(DB.players); sfx.bad(); burst(m.getWorldPosition(new THREE.Vector3()), 40);
          say(`C’est fait : on a effacé ${n}.`);
          openSettings('players');
        } })),
        { label: '↩', sub: 'retour', col: '#d8dde8', size: 90, scale: .85, on: () => { sfx.tap(); openSettings('main'); } }
      ]);
      say(names.length ? 'Touche un prénom pour l’effacer.' : 'Il n’y a pas encore de joueurs.');
      return;
    }
    /* levels: each game's ball shows its level; a touch moves it up, and round to 1 */
    paintBoard(c => {
      title(c, 'Niveaux des jeux 📊', 110, 72);
      c.font = `500 44px ${FONT}`; c.fillStyle = '#8a4fb5';
      c.fillText(P ? `Les niveaux de ${NAME}. Touche un jeu pour changer son niveau.` : 'En invitée, les niveaux ne sont pas gardés.', 640, 220);
      c.font = `500 40px ${FONT}`; c.fillStyle = INK;
      c.fillText('Le niveau monte tout seul quand elle réussit, et descend si c’est trop dur.', 640, 320);
    });
    const lvls = P ? (P.games = P.games || {}) : (R && R.guestLv) || (guestLv);
    setBaubles([
      ...GAMES.map(([id, name, emoji, col]) => {
        const lv = (lvls[id] && lvls[id].level) || 1;
        return { label: emoji, sub: `${name} ${lv}/${GAME_MAX[id]}`, col, size: 80, scale: .82, on: () => {
          const g = lvls[id] = lvls[id] || { level: 1, rounds: 0, correct: 0, total: 0 };
          g.level = g.level >= GAME_MAX[id] ? 1 : g.level + 1; if (P) save(); sfx.tap(); openSettings('levels');
        } };
      }),
      { label: '↩', sub: 'retour', col: '#d8dde8', size: 90, scale: .82, on: () => { sfx.tap(); openSettings('main'); } }
    ]);
  }
  const guestLv = {};
  /* the new bauble shows itself: it swells and shrinks, wiggles on its
     branch and glows, for long enough that she finds the one Pluuume means */
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: PR.dotTex, color: 0xffe0f0, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
  halo.scale.setScalar(.4); group.add(halo);
  let shown = null;
  function showOff(m) {
    if (shown) { shown.m.scale.setScalar(1); shown.m.position.copy(shown.home); }
    shown = { m, home: m.position.clone(), until: now + 10 };
  }
  function stepShowOff(t, dt) {
    if (!shown) { halo.material.opacity = 0; return; }
    const { m, home } = shown, left = shown.until - t;
    if (left <= 0) { m.scale.setScalar(1); m.position.copy(home); shown = null; halo.material.opacity = 0; return; }
    const fadeOut = Math.min(1, left / 1.5);
    m.scale.setScalar(1 + (1.3 + .7 * Math.sin(t * 6)) * fadeOut);
    m.position.set(home.x + Math.sin(t * 9) * .02 * fadeOut, home.y + Math.abs(Math.sin(t * 4.5)) * .05 * fadeOut, home.z + Math.cos(t * 7) * .015 * fadeOut);
    m.getWorldPosition(halo.position);
    halo.scale.setScalar(.55 + .25 * Math.sin(t * 6));
    halo.material.opacity = (.55 + .35 * Math.sin(t * 6)) * fadeOut;
    if (Math.random() < dt * 14) burst(halo.position, 2);
  }
  /* end of a round: stars, and a new bauble flies onto her tree */
  function endRound() {
    state = 'result';
    clearStage();
    const pct = R.first / R.n;
    const stars = pct === 1 ? 3 : pct >= .6 ? 2 : 1;
    let up = false, down = false, slot = 0;
    const wasWatching = watching;
    if (watching) { watching = false; guestOrn++; slot = Math.min(23, guestOrn - 1); }
    else if (together()) net.share();      /* nobody is playing now */
    if (wasWatching) { /* their stars are theirs: nothing saved here */ }
    else if (P) {
      P.games = P.games || {};
      const g = P.games[game] = P.games[game] || { level: 1, rounds: 0, correct: 0, total: 0 };
      g.rounds = (g.rounds || 0) + 1; g.correct = (g.correct || 0) + R.first; g.total = (g.total || 0) + R.n;
      if (pct >= .8 && g.level < GAME_MAX[game]) { g.level++; up = true; }
      else if (pct <= .25 && g.level > 1) { g.level--; down = true; }
      P.stars = (P.stars || 0) + stars;
      HOME.addCoins(NAME, stars);
      P.ornaments = (P.ornaments || 0) + 1;
      P.last = Date.now();
      DB.players[NAME] = P; save();
      slot = Math.min(23, P.ornaments - 1);
    } else { guestOrn++; slot = Math.min(23, guestOrn - 1); }
    /* the new bauble starts in front of her and flies to its branch */
    const target = earned[slot];
    const flyer = target.clone(); flyer.material = target.material; flyer.visible = true;
    group.add(flyer);
    flyer.position.set(0, 1.4, -.9);
    const dest = TREE.group.localToWorld(target.position.clone());
    setTimeout(() => fly(flyer, dest, 1.6, { arc: .5, done: () => { group.remove(flyer); dressTree(); burst(dest, 40); sfx.star(); showOff(target); } }), 700);
    abbyPop();
    paintBoard(c => {
      title(c, 'Bravo ! ✨', 150, 110);
      c.font = '170px serif'; c.fillText('⭐'.repeat(stars) + '☆'.repeat(3 - stars), 640, 360);
      c.font = `500 54px ${FONT}`; c.fillStyle = '#8a4fb5';
      c.fillText('Une nouvelle boule pour ton sapin ! 🎄', 640, 540);
      if (up) { c.fillStyle = '#2a9d8f'; c.fillText('Niveau suivant débloqué !', 640, 650); }
    });
    setTimeout(() => {
      if (state !== 'result') return;
      setPresents([
        { big: '🔁', small: 'encore', col: '#7be0a8', go: () => startGame(game) },
        { big: '🎲', small: 'autre jeu', col: '#ffc95c', go: () => startGame(pick(GAMES.filter(x => x[0] !== game))[0]) },
        { big: '🏠', small: 'menu', col: '#b98bff', go: () => menu(false) }
      ]);
    }, 2400);
    const roundLine = BAG.next(stars === 3 ? 'round3' : stars === 2 ? 'round2' : 'round1');
    const levelLine = up ? ' ' + BAG.next('levelup') : down ? ' ' + BAG.next('leveldown') : '';
    say(LG ? [roundLine, levelLine, LG.S.stars(stars), ...(levelLine ? [] : [LG.S.ball])] : `${roundLine}${levelLine} Tu as gagné ${stars} étoile${stars > 1 ? 's' : ''} !${levelLine ? '' : ' Regarde ta nouvelle boule sur le sapin !'}`);
  }

  /* ================= each frame ================= */
  const _v = new THREE.Vector3(), _c = new THREE.Vector3();
  const _lc = new THREE.Color(), HEMI0 = hemi.color.clone(), HEMIG0 = hemi.groundColor.clone(), AMB0 = amb.color.clone(), CEIL0 = ceilLight.color.clone();
  let lightMix = 0;
  function update(t, dt, hovered, ray, held) {
    if (self) self.update(t, dt);
    if (watching) { if (active && t - farAt < 1.5) active(t, dt, farRay, farHeld); }
    else if (active) {
      active(t, dt, ray, held);
      /* the others see the strokes as they are drawn */
      if (together() && PLAYING.has(state) && t - rayAt > 1 / 15) {
        rayAt = t;
        const o = ray.ray.origin, d = ray.ray.direction, r3 = v => Math.round(v * 1000) / 1000;
        net.act('plu:ray', [r3(o.x), r3(o.y), r3(o.z), r3(d.x), r3(d.y), r3(d.z), held ? 1 : 0]);
      }
    }
    /* the red ball: out while a game is on, turned to face her */
    const qOn = !!game && (PLAYING.has(state) || state === 'result');
    if (qOn !== quit.visible) { quit.visible = qOn; show(quitBall, qOn); }
    if (qOn) {
      quitHover += ((hovered === quitBall ? 1 : 0) - quitHover) * Math.min(1, dt * 10);
      quit.scale.setScalar(1 + .18 * quitHover + .04 * Math.sin(t * 3));
      quit.lookAt(camera.getWorldPosition(_v));
    }
    /* the player walked off or hung up: the game is nobody's now */
    if (watching && lead && net && !net.sees(lead)) { watching = false; lead = null; menu(false); }
    COLOR.update(t, dt, hovered, ray, held);
    FIRE.update(t, dt, _c);
    HOME.update(t, dt, talking, ray);
    /* the light panel's dimmer reaches the room's own lights too */
    /* and its colour washes the whole room, not just the spots: the sky
       light, the fill and the big ceiling lamp all take it on */
    const lf = .4 + .6 * DECO.light.dim / .7, L = DECO.light;
    if (L.rainbow) _lc.setHSL((t * .05) % 1, .9, .6); else if (L.col) _lc.set(L.col);
    const tint = L.rainbow || L.col ? 1 : 0;
    lightMix += (tint - lightMix) * Math.min(1, dt * 3);
    hemi.color.copy(HEMI0).lerp(_lc, lightMix * .85); hemi.groundColor.copy(HEMIG0).lerp(_lc, lightMix * .6).multiplyScalar(1 - lightMix * .4);
    amb.color.copy(AMB0).lerp(_lc, lightMix * .85);
    ceilLight.color.copy(CEIL0).lerp(_lc, lightMix * .9);
    hemi.intensity = 1.15 * lf * (1 - lightMix * .15); amb.intensity = .35 * lf; ceilLight.intensity = 2.2 * lf * (1 + lightMix * .8);
    now = t;
    camera.getWorldPosition(_c);
    stepTweens(dt);
    stepShowOff(t, dt);

    /* fairy dust */
    for (let i = 0; i < NB; i++) {
      if (dustLife[i] <= 0) continue;
      dustLife[i] -= dt * .7;
      dustVel[i].y -= dt * 1.2;
      dustPos[i * 3] += dustVel[i].x * dt; dustPos[i * 3 + 1] += dustVel[i].y * dt; dustPos[i * 3 + 2] += dustVel[i].z * dt;
      dustCol[i * 3] *= .985; dustCol[i * 3 + 1] *= .985; dustCol[i * 3 + 2] *= .985;
      if (dustLife[i] <= 0) dustPos[i * 3 + 1] = -99;
    }
    dustGeo.attributes.position.needsUpdate = true; dustGeo.attributes.color.needsUpdate = true;
    if (Math.random() < dt * 4) { PLU.star.getWorldPosition(_v); burst(_v, 2); }

    /* the room breathes: tree lights twinkle, the candle flickers, the globes swirl */
    TREE.lightsMat.opacity = .82 + Math.sin(t * 2.3) * .1 + Math.sin(t * 7.1) * .05;
    const fl = 1 + Math.sin(t * 13) * .06 + Math.sin(t * 29) * .04;
    SANTA.flame.scale.set(.8 * fl, 1.6 / fl, .8 * fl); SANTA.cl.intensity = 1.3 * fl;
    smallLantern.glitter.rotation.y += dt * .4;
    GLOBE.glitter.rotation.y += dt * .25;
    ceramic.star.rotation.y += dt * .8;
    TREE.star.rotation.y = Math.sin(t * .5) * .3;

    /* Pluuume floats and bobs as he talks */
    /* Pluuume floats from spot to spot, bobs, turns to her */
    pluFly.next -= dt;
    if (pluFly.next <= 0 && !talking) pluGo();
    /* he walks on the floor: a slow sloth waddle, facing where he goes,
       then turns to her when he gets there */
    let walking = false;
    walking = pluWalk.step(dt);
    pluFly.t = walking ? 0 : 1;
    const step = walking ? Math.abs(Math.sin(t * 6)) : 0;
    plu.position.y = step * .05;
    if (walking) _v.copy(plu.position).add(pluWalk.dir).setY(0); else _v.set(_c.x, 0, _c.z);
    _f.copy(_v).sub(plu.position); _f.y = 0;
    const want = Math.atan2(_f.x, _f.z);
    let dy = want - plu.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
    plu.rotation.set(0, plu.rotation.y + dy * Math.min(1, dt * 4), walking ? Math.sin(t * 6) * .12 : Math.sin(t * .7) * .04);
    PLU.arms[0].rotation.x = walking ? Math.sin(t * 6) * .4 : 0;
    /* walking away from her? then a puff of blue hearts, now and then */
    if (walking) {
      const mv = _f.copy(pluWalk.dir).setY(0).normalize();
      const toHer = new THREE.Vector3(_c.x - plu.position.x, 0, _c.z - plu.position.z).normalize();
      heartClock -= dt;
      if (mv.dot(toHer) < -.3 && heartClock <= 0) {
        heartClock = .9 + Math.random() * 1.4;
        const n = 2 + Math.floor(Math.random() * 3);
        for (let k = 0; k < n; k++) {
          const sp = hearts[heartAt++ % hearts.length];
          sp.position.copy(plu.position).addScaledVector(mv, -.26).add(new THREE.Vector3((Math.random() - .5) * .08, .2 + k * .04, (Math.random() - .5) * .08));
          sp.userData.v = mv.clone().multiplyScalar(-.15).add(new THREE.Vector3((Math.random() - .5) * .1, .25 + Math.random() * .15, (Math.random() - .5) * .1));
          sp.userData.life = 1; sp.visible = true; sp.scale.setScalar(.05);
        }
        tone(95, .16, 'sawtooth', .05, 0, .55); tone(140, .1, 'square', .025, .05, .6);
      }
    }
    hearts.forEach(sp => {
      if (!sp.visible) return;
      sp.userData.life -= dt * .5;
      if (sp.userData.life <= 0) { sp.visible = false; return; }
      sp.position.addScaledVector(sp.userData.v, dt);
      sp.scale.setScalar(.05 + (1 - sp.userData.life) * .09);
      sp.material.opacity = Math.min(1, sp.userData.life * 1.6);
      sp.material.rotation = Math.sin(t * 4 + sp.id) * .3;
    });
    /* the wand arm waves while he talks; the head tilts and nods; he blinks */
    pluFly.wave += ((talking ? 1 : 0) - pluFly.wave) * Math.min(1, dt * 5);
    PLU.arms[1].rotation.z = .35 + .9 * pluFly.wave + Math.sin(t * 7) * .35 * pluFly.wave + Math.sin(t * 1.3) * .08;
    PLU.arms[1].rotation.x = -.3 * pluFly.wave;
    PLU.arms[0].rotation.z = -.35 - Math.sin(t * 1.1) * .1 - pluFly.giggle * .8;
    PLU.headG.rotation.z = Math.sin(t * .8) * .12 + pluFly.giggle * Math.sin(t * 20) * .15;
    PLU.headG.rotation.x = talking ? Math.sin(t * 9) * .06 : 0;
    PLU.mouth.scale.y = talking ? 1 + Math.abs(Math.sin(t * 13)) * 1.2 : 1;
    pluFly.giggle = Math.max(0, pluFly.giggle - dt * .8);
    pluFly.blink -= dt;
    const shut = pluFly.blink < .12 && pluFly.blink > 0;
    PLU.eyes.forEach(e => { e.scale.y = shut ? .1 : 1; });
    if (pluFly.blink <= 0) pluFly.blink = 2.5 + Math.random() * 3;
    PLU.star.rotation.y += dt * 2;
    gear.userData.hover += ((hovered === gear ? 1 : 0) - gear.userData.hover) * Math.min(1, dt * 10);
    gear.rotation.y += dt * (.4 + gear.userData.hover * 2); gear.scale.setScalar(1 + gear.userData.hover * .2);
    /* the little locomotive runs round the tree */
    trainU = (trainU + dt * .55 / TRACK_LEN) % 1;
    placeOnTrack(smallLoco.group, trainU);
    /* puffs of smoke, more of them as it chugs */
    puffClock -= dt;
    if (puffClock <= 0) { puffClock = .22; const sp = puffs[puffAt++ % puffs.length]; sp.position.copy(chimney).applyMatrix4(smallLoco.group.matrixWorld); sp.userData.life = 1; sp.visible = true; sp.scale.setScalar(.06); }
    puffs.forEach(sp => { if (!sp.visible) return; sp.userData.life -= dt * .55; if (sp.userData.life <= 0) { sp.visible = false; return; } sp.position.y += dt * .25; sp.position.x += dt * .05; sp.scale.setScalar(.06 + (1 - sp.userData.life) * .3); sp.material.opacity = sp.userData.life * .7; });
    /* choo choo each time it comes round past the tree */
    const dTree = Math.hypot(smallLoco.group.position.x - TREE.group.position.x, smallLoco.group.position.z - TREE.group.position.z);
    if (dTree < 1.25 && !nearTree) { nearTree = true; choo(); for (let k = 0; k < 6; k++) { const sp = puffs[puffAt++ % puffs.length]; sp.position.copy(chimney).applyMatrix4(smallLoco.group.matrixWorld).add(new THREE.Vector3((Math.random() - .5) * .1, k * .04, 0)); sp.userData.life = 1; sp.visible = true; sp.scale.setScalar(.08); } }
    else if (dTree > 1.8) nearTree = false;
    TRAIN_CARS.forEach((c, i) => placeOnTrack(c, trainU - (.62 + i * .36) / TRACK_LEN));
    DECO.update(t);
    PR.animate(t, dt);

    /* Abby: over to you when she is called, else about her own business */
    { const live = on(SET().abby); ABBY.hide = !live; show(abby, live); abby.material.visible = false; if (live) { const called = t < abbyUntil; if (called && !abbyHere) { abbyHere = true; abbyWalk.go(new THREE.Vector3(abbyX, 0, Math.min(_c.z - 1.35, -.9))); } if (!called && abbyHere) { abbyHere = false; abbyNext = 2; }
      const ox = abbyFeet.position.x, oz = abbyFeet.position.z, moving = abbyWalk.walking(); if (moving) abbyWalk.step(dt * (called ? 1.7 : .75)); else if (!called && (abbyNext -= dt) < 0) { abbyNext = 9 + Math.random() * 16; abbyWalk.go(pickRaw(ABBY_SPOTS)); }
      ABBY.x = abbyFeet.position.x; ABBY.z = abbyFeet.position.z; const sp = Math.hypot(ABBY.x - ox, ABBY.z - oz) / Math.max(dt, .001), near = Math.hypot(_c.x - ABBY.x, _c.z - ABBY.z); ABBY.v = (ABBY.v || 0) + ((moving ? sp : 0) - (ABBY.v || 0)) * Math.min(1, dt * 8); ABBY.mode = moving ? 'walk' : 'sit'; const want = moving ? Math.atan2(abbyWalk.dir.x, abbyWalk.dir.z) : near < 3.4 ? Math.atan2(_c.x - ABBY.x, _c.z - ABBY.z) : ABBY.yaw; ABBY.yaw += Math.atan2(Math.sin(want - ABBY.yaw), Math.cos(want - ABBY.yaw)) * Math.min(1, dt * (moving ? 6 : 2));
      { const c = HOME.cat, d = Math.hypot(c.position.x - salX, c.position.z - salZ); salX = c.position.x; salZ = c.position.z; SALEM.x = salX; SALEM.z = salZ; SALEM.y = c.position.y; SALEM.yaw = c.rotation.y; SALEM.hide = !c.visible; const go = d > dt * .08; SALEM.mode = go ? 'walk' : HOME.CAT.sit > .3 ? 'sit' : 'stand'; SALEM.v = go ? .45 : 0; camera.getWorldPosition(salV); group.worldToLocal(salV); SALEM.look = !go && Math.hypot(salV.x - salX, salV.z - salZ) < 4 ? salV : null; }
      abbyGlad = Math.max(0, abbyGlad - dt); ABBY.joy += ((called || abbyGlad > 0 ? 1 : near < 2.5 ? .6 : .25) - ABBY.joy) * Math.min(1, dt * 2); ABBY.pant = called || abbyGlad > 0 || Math.sin(t * .13) > .3; ABBY.look = near < 5 && !moving ? { x: _c.x, y: _c.y, z: _c.z } : null; abby.position.set(ABBY.x, .46, ABBY.z); abby.rotation.y = ABBY.yaw; } PACK.update(t, dt, camera); }

    /* the dodos box lid */
    boxOpen += (boxWant - boxOpen) * Math.min(1, dt * 5);
    BOX.lidPivot.rotation.x = -boxOpen * 1.9;

    /* presents: lids pop off when opened */
    PRES.forEach(p => {
      if (!p.group.visible) return;
      p.lidOpen += (p.lidWant - p.lidOpen) * Math.min(1, dt * 5);
      p.lid.position.y = p.Hb + p.lidOpen * .35; p.lid.rotation.z = p.lidOpen * .6;
      const hov = (hovered === p.box || hovered === p.lidBox || hovered === p.tag) ? 1 : 0;
      p.tag.scale.setScalar(1 + hov * .1);
      p.tag.position.y = p.Hb + .36 + (p.tagLift || 0) + Math.sin(t * 1.4 + p.group.position.x) * .015;
    });

    /* the train rolls in, and away */
    if (TRAIN.visible) {
      const d = trainTo - trainX;
      trainX += Math.sign(d) * Math.min(Math.abs(d), Math.max(.8, Math.abs(d) * 1.5) * dt);
      if (trainTo === 7 && trainX > 6.5) TRAIN.visible = false;
      TRAIN.position.x = trainX;
    }
    if (GLOBE.group.visible && globeGrow < 1) { globeGrow = Math.min(1, globeGrow + dt * 1.5); GLOBE.group.scale.setScalar(GIANT * (.01 + .99 * (1 - Math.pow(1 - globeGrow, 3)))); }

    /* things bob gently and face her */
    things.forEach((m, i) => {
      if (!m.visible) return;
      m.lookAt(_c);
      const u = m.userData;
      u.hover += ((hovered === m ? 1 : 0) - u.hover) * Math.min(1, dt * 10);
      if (!u.flying && u.home) { m.position.y = u.home.y + Math.sin(t * 1.6 + i) * .02; }
    });

    /* cake slices swell under the pointer, shake when wrong, glow when they are the answer */
    slices.forEach(m => {
      if (!m.visible) return;
      const u = m.userData;
      u.hover += ((hovered === m ? 1 : 0) - u.hover) * Math.min(1, dt * 10);
      u.wob = Math.max(0, (u.wob || 0) - dt * 2.2);
      m.scale.setScalar(1 + u.hover * .06);
      m.rotation.y = Math.sin(t * 30) * u.wob * .05;
      if (u.glowing) { m.material[0].emissive = m.material[0].emissive || new THREE.Color(); m.material[0].emissive.setHex(0xffd36e); m.material[0].emissiveIntensity = .4 + .4 * Math.sin(t * 6); }
      else if (m.material[0].emissiveIntensity) m.material[0].emissiveIntensity = 0;
    });
    /* baubles: sway, swell under the pointer, shake when wrong, glow when they are the answer */
    baubles.forEach((m, i) => {
      if (!m.visible) return;
      const u = m.userData;
      u.hover += ((hovered === m ? 1 : 0) - u.hover) * Math.min(1, dt * 10);
      u.wob = Math.max(0, u.wob - dt * 2.2);
      const glow = u.glow ? .12 * (1 + Math.sin(t * 6)) : 0;
      if (!u.flying) m.scale.setScalar((u.base || 1) * (1 + u.hover * .14 + glow));
      if (u.orbit && !u.flying) {
        const o = u.orbit; o.th += o.w * dt;
        m.position.set(o.c.x + Math.sin(o.ph) * Math.cos(o.th) * o.r, o.c.y + Math.cos(o.ph) * o.r * .8 + Math.sin(t * .8 + i) * .03, o.c.z + Math.sin(o.ph) * Math.sin(o.th) * o.r);
        m.position.x += Math.sin(t * 30) * u.wob * .03;
      } else if (u.home && !u.flying) {
        m.position.set(u.home.x + Math.sin(t * 30) * u.wob * .04, u.home.y + Math.sin(t * 1.3 + i) * .025, u.home.z);
      }
      m.lookAt(_c);
      m.rotateZ(Math.sin(t * .9 + i * 1.7) * .05);
      if (u.glow && Math.random() < dt * 8) burst(m.position, 1);
    });
  }

  /* ---- the way out of a game: a red ball with a white X ----------------
     Floats up to the left of where the games are played, only while one is
     on. Press it and the game stops and the menu comes back (for everyone
     watching too). A friend watching cannot press it: the game is the
     player's. */
  const quit = new THREE.Group(); quit.position.set(-1.25, 2.0, -1.45); quit.visible = false; group.add(quit);
  const quitBall = new THREE.Mesh(new THREE.SphereGeometry(.085, 24, 16),
    new THREE.MeshStandardMaterial({ color: 0xe0202a, emissive: 0x7a0008, emissiveIntensity: .6, roughness: .3, metalness: .1 }));
  quit.add(quitBall);
  const quitX = new THREE.Group(); quitX.position.z = .082; quit.add(quitX);
  [1, -1].forEach(k => { const bar = new THREE.Mesh(block(THREE, .11, .022, .012), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false })); bar.rotation.z = k * Math.PI / 4; quitX.add(bar); });
  show(quitBall, false);
  let quitHover = 0, declined = null;
  function quitGame() {
    if (!game) return;
    sfx.tap(); burst(quit.position, 25);
    pvStop();
    const was = !watching; if (watching) declined = lead;   /* she closed it: that friend's games do not come back by themselves */
    watching = false; lead = null;
    menu(false);
    if (was && together()) { net.act('plu:end', 1); net.share(); }
  }
  quitBall.userData.onSelect = quitGame;

  /* ================= the room's handles ================= */
  const pickables = [quitBall, ...DOOR_KEYS, ...PLU.picks, gear, abby, boardMesh, ...BOX.pick, ...PRES.flatMap(p => [p.box, p.lidBox, p.tag]), ...baubles, ...things, ...slices, ...HOME.picks, ...COLOR.pickables];
  /* what answers a question: the player's alone while a game is on */
  const GAMEPICKS = new Set([quitBall, ...PRES.flatMap(p => [p.box, p.lidBox, p.tag]), ...baubles, ...things, ...slices]);
  /* she starts in the corner by the light lectern, facing the tree in the
     far corner */
  let back = false, backSpot = false, seenMenu = false;
  const START = { x: 2.3, z: 2.3 };   /* on the rug, the presents in front of her */
  START.yaw = Math.atan2(START.x - TREE.group.position.x, START.z - TREE.group.position.z);
  const api = {
    group,
    /* back from the dressing room: the middle of the room, facing the presents */
    get start() { return backSpot ? { x: 0, z: 0, yaw: Math.atan2(-TREE.group.position.x, -TREE.group.position.z) } : START; },
    comingBack() { back = true; backSpot = true; setTimeout(() => { backSpot = false; }, 4000); },
    floor: { w: ROOMP.W, d: ROOMP.D, margin: .45 },   /* the trigger's teleport may land anywhere on it */
    /* colouring: she stays at the book, no teleport and no stick hops */
    get stay() { return state === 'color'; },
    /* while a game is on, the trigger is for answering and drawing, never a
       teleport; the stick still hops you round if you want to move */
    get noTeleport() { return !watching && (state === 'play' || state === 'count' || state === 'compte-find' || state === 'result' || state === 'color'); },
    /* on a phone, a finger that lands on something you draw on is a pen:
       the lab then neither turns the view nor walks while it moves */
    drawsAt: ray => !!((active && (hitOn(paneMesh, ray) || (MAZE.visible && hitOn(mazeBoard, ray)))) || COLOR.drawsAt(ray)),
    console: pickables,
    update,
    arm: async () => {
      try { engine(); if (ac.state !== 'running') await Promise.race([ac.resume(), new Promise(r => setTimeout(r, 400))]); } catch (_) {}
      try { GA.src = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA='; GA.play().catch(() => {}); } catch (_) {}
      quietReferrer(true);
      BOX.paintLabel(dodos());
      if (back) {
        /* popping back in from the dressing room: no welcome speech, just "te revoilà" */
        back = false;
        if (seenMenu) { menu(false); say(NAME ? 'Te revoilà, {n} !' : 'Te revoilà !'); }
        else startWho();
      } else startWho();
      /* the radio waits for its play button, like the lab's */
    },
    allOff: () => {
      pvStop(); if (game && !watching && together()) net.act('plu:end', 1); watching = false; lead = null; clearStage(); state = 'who'; game = null; R = null;   /* nothing of a game stays behind */
      quietReferrer(false);
      HOME.radioOff(); COLOR.close();
    },
    /* what a test can see */
    /* the room asks before a press does anything: a friend watching cannot answer */
    willSelect(m) {
      if (!GAMEPICKS.has(m) || !PLAYING.has(state)) return true;
      if (watching) { tone(220, .08, 'sine', .06); return false; }
      if (together()) { const i = pickables.indexOf(m); if (i >= 0) net.act('plu:pick', i); }
      pressSeeded(m);            /* done here, on the shared dice */
      return false;
    },
    snapshot: () => ({ q: where(), by: net ? net.me() : null }),
    /* arriving: her own games first, never somebody else's, nor what is left of one */
    apply() {},
    follow(what, v, from) {
      if (what === 'plu:q') { if (from !== net.me() && net.sees(from) && (watching ? from === lead : state === 'menu' && from !== declined)) watch(v, from); }
      else if (what === 'plu:end') { if (watching && from === lead) { watching = false; lead = null; menu(false); } }
      else if (what === 'plu:pick') {
        if (!watching || from !== lead) return;
        const m = pickables[v];
        if (m && m.visible && typeof m.userData.onSelect === 'function') pressSeeded(m);
      } else if (what === 'plu:ray') {
        if (!watching || from !== lead || !Array.isArray(v)) return;
        farRay.ray.origin.set(v[0], v[1], v[2]); farRay.ray.direction.set(v[3], v[4], v[5]).normalize();
        farHeld = !!v[6]; farAt = now;
      }
    },
    get watching() { return watching; }, get lead() { return lead; },
    get state() { return state; }, get lastLine() { return lastLine; }, get game() { return game; }, get round() { return R; },
    get player() { return NAME; }, baubles, things, presents: PRES, box: BOX, dodos,
    /* for a test: finish the question in front of her as if she got it */
    get showing() { return shown ? { scale: +shown.m.scale.x.toFixed(2), halo: +halo.material.opacity.toFixed(2), at: halo.position.toArray().map(v => +v.toFixed(2)) } : null; },
    _color: COLOR, _home: HOME, _maze: MAZE, _pane: paneMesh, get _active() { return !!active; },
    /* for a test: open a game, and press something the way the room does */
    _start: id => startGame(id),
    _press: m => { if (api.willSelect(m) === false) return watching ? false : true; if (m.userData.onSelect) m.userData.onSelect(); return true; },
    _win: () => { if (R && !R.locked) { active = null; answered(null, 300); } }
  };
  return api;
}
