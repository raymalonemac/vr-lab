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

import { makeProps } from './pluuume-props.js';

/* ---------------- the app's own data ---------------- */
const STORE = 'etincelle_v1';
const GAME_MAX = { compte: 3, calcul: 4, lettres: 3, syllabes: 2, mots: 3 };
const GAMES = [
  ['compte',   'Compter',  '🎁', '#fda4af'],
  ['calcul',   'Calculer', '➕', '#c4b5fd'],
  ['lettres',  'b ou d ?', '🔎', '#a7f3d0'],
  ['syllabes', 'Syllabes', '🧩', '#fde68a'],
  ['mots',     'Mots',     '📖', '#f9a8d4']
];
const ITEMS = [['🎁', 'cadeaux'], ['🎄', 'sapins'], ['⭐', 'étoiles'], ['🍪', 'biscuits'], ['🦌', 'rennes'], ['🔔', 'cloches'], ['🍬', 'bonbons'], ['❄️', 'flocons'], ['🧦', 'chaussettes'], ['⛄', 'bonshommes de neige']];
const PRAISE = ['Bravo {n} !', 'Super, {n} !', 'Tu es magique, {n} !', 'Wouah {n}, quelle championne !', 'Génial, {n} !',
  'Tu brilles comme une étoile, {n} !', 'Excellent, {n} !', 'Les lutins applaudissent, {n} !', 'Hourra pour {n} !', 'Parfait, {n} !',
  'Quelle bonne réponse, {n} !', 'Le père Noël est fier de toi, {n} !'];
const ENCOURAGE = ['Presque, {n} ! Essaie encore.', 'Pas grave, {n}, on réessaie !', 'Tu peux le faire, {n} !',
  'Regarde bien, {n}, je crois en toi !', 'Oups ! Encore un petit essai, {n} ?'];
const HINT = ['Regarde, {n}, la bonne réponse brille !', 'Je t’aide un peu, {n} : regarde ce qui brille !'];
const TICKLE = ['Hi hi ! Tu me chatouilles, {n} !', 'Je t’aime bien, {n} !', 'Tu sais quoi, {n} ? Tu apprends super vite !',
  'Abby veut jouer avec toi, {n} !', 'Pouf ! De la poudre de fée pour {n} !', 'Je suis lent, mais toi, tu es rapide, {n} !', 'Ho ho ho ! Joyeux Noël, {n} !'];
const ABBY_LINES = ['Wouf ! Abby dit bravo, {n} !', 'Wouf wouf ! Abby est venue te voir, {n} !', 'Abby remue la queue pour toi, {n} !', 'Wouf ! Tu es la meilleure, {n} !'];
const MNEMO = { b: ['🍬', 'bonbon', 'b'], d: ['🦃', 'dinde', 'd'], p: ['🎅', 'père Noël', 'p'], q: ['4️⃣', 'quatre', 'q'], m: ['🧤', 'mitaine', 'm'], n: ['❄️', 'neige', 'n'] };
const SYL1 = [['sapin', 'sa|pin', '🎄'], ['lutin', 'lu|tin', '🧝'], ['cadeau', 'ca|deau', '🎁'], ['bougie', 'bou|gie', '🕯️'], ['renne', 'ren|ne', '🦌'],
  ['neige', 'nei|ge', '❄️'], ['cloche', 'clo|che', '🔔'], ['bonbon', 'bon|bon', '🍬'], ['gâteau', 'gâ|teau', '🎂'], ['chapeau', 'cha|peau', '🎩'],
  ['biscuit', 'bis|cuit', '🍪'], ['traîneau', 'traî|neau', '🛷'], ['bûche', 'bû|che', '🪵'], ['lune', 'lu|ne', '🌙']];
const SYL2 = [['étoile', 'é|toi|le', '⭐'], ['chocolat', 'cho|co|lat', '🍫'], ['mitaine', 'mi|tai|ne', '🧤'], ['chaussette', 'chaus|set|te', '🧦'],
  ['bonhomme', 'bon|hom|me', '⛄'], ['écureuil', 'é|cu|reuil', '🐿️'], ['papillote', 'pa|pil|lo|te', '🍬'], ['guirlande', 'guir|lan|de', '✨']];
const W_SHORT = [['lune', '🌙'], ['ange', '👼'], ['ours', '🧸'], ['nez', '👃'], ['roi', '👑'], ['lait', '🥛'], ['bol', '🥣'], ['dinde', '🦃'], ['botte', '👢'], ['pain', '🍞'], ['pomme', '🍎'], ['sapin', '🎄'], ['neige', '❄️'], ['fée', '🧚']];
const W_LONG = [['lutin', '🧝'], ['renne', '🦌'], ['cadeau', '🎁'], ['étoile', '⭐'], ['bougie', '🕯️'], ['cloche', '🔔'], ['bûche', '🪵'], ['biscuit', '🍪'],
  ['chapeau', '🎩'], ['mitaine', '🧤'], ['traîneau', '🛷'], ['chocolat', '🍫'], ['bonbon', '🍬'], ['bonhomme', '⛄']];
const CONF = { b: ['d', 'p'], d: ['b', 'q'], p: ['q', 'b'], q: ['p', 'd'], m: ['n', 'u'], n: ['m', 'u'], u: ['n', 'v'], e: ['a', 'é'], é: ['è', 'e'], a: ['o', 'e'], o: ['a', 'u'], i: ['l', 'j'], l: ['i', 't'], t: ['f', 'l'], s: ['z', 'c'], c: ['s', 'k'], r: ['n', 'l'], f: ['t', 'v'], g: ['j', 'q'], h: ['n', 'k'], z: ['s', 'n'], è: ['é', 'e'], û: ['u', 'ü'], î: ['i', 'ï'], x: ['s', 'z'], v: ['f', 'u'] };

/* French small words: « d’étoiles », « toutes les cloches » */
const FEM = new Set(['étoiles', 'cloches', 'chaussettes']);
const de = pl => (/^[aeiouéèêh]/i.test(pl) ? 'd’' : 'de ') + pl;
const tous = pl => (FEM.has(pl) ? 'toutes' : 'tous') + ' les ' + pl;
const rand = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function near(n, k, lo, hi) {
  const s = new Set([n]);
  let g = 0;
  while (s.size < k && g++ < 50) { const v = n + pick([-2, -1, 1, 2, 3]); if (v >= lo && v <= hi) s.add(v); }
  return shuffle([...s]);
}

const FONT = '"Andika", "Lexend", "Chalkboard SE", "Comic Sans MS", "Arial Rounded MT Bold", "Avenir Next", system-ui, sans-serif';
const INK = '#5b2a86';

export function mount({ THREE, scene, camera }) {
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
    const spoken = NAME.replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}\u{20E3}]/gu, '').trim();
    if (useName() && spoken) return s.replace(/\{n\}/g, spoken);
    return s.replace(/\b(pour|de|avec) \{n\}/g, '$1 toi').replace(/\s*,\s*\{n\}/g, '').replace(/\s*\{n\}\s*,/g, ',')
            .replace(/\s*\{n\}/g, '').replace(/\s+([!?.])/g, ' $1').replace(/^\s+/, '');
  }

  /* ---------------- voice: as the app does it ----------------
     Google's free French voice played as audio first (the only good French
     voice an iPhone can play), the device's own voice if that fails. The
     page stops sending its address to Google while you are here, which is
     what the app does to keep that voice answering. */
  const pron = () => (DB.settings && DB.settings.pron) || 'plume';
  const GA = new Audio();
  let talking = false, gQueue = [], gFail = 0, synthVoice = null;
  GA.onplaying = () => { talking = true; };
  GA.onended = () => { if (gQueue.length) gNext(); else talking = false; };
  GA.onerror = () => { gFail++; talking = false; const rest = gQueue.join(' '); gQueue = []; if (rest) synth(rest); };
  function chunks(t) {
    const out = []; let cur = '';
    t.split(/(?<=[.!?,;:])\s+/).forEach(w => { if ((cur + ' ' + w).length > 180) { if (cur) out.push(cur); cur = w; } else cur = cur ? cur + ' ' + w : w; });
    if (cur) out.push(cur);
    return out;
  }
  function gNext() {
    const c = gQueue.shift(); if (!c) { talking = false; return; }
    GA.src = 'https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=fr&q=' + encodeURIComponent(c);
    GA.playbackRate = 1;
    const p = GA.play(); if (p && p.catch) p.catch(() => { gFail++; const rest = [c, ...gQueue].join(' '); gQueue = []; synth(rest); });
  }
  function synth(t) {
    if (!('speechSynthesis' in window)) { talking = false; return; }
    try { speechSynthesis.cancel(); } catch (_) {}
    if (!synthVoice) {
      const vs = speechSynthesis.getVoices().filter(v => /^fr/i.test(v.lang));
      synthVoice = vs.find(v => /fr-CA/i.test(v.lang)) || vs[0] || null;
    }
    const u = new SpeechSynthesisUtterance(t);
    u.lang = synthVoice ? synthVoice.lang : 'fr-CA'; if (synthVoice) u.voice = synthVoice;
    u.rate = .9; u.pitch = 1.05;
    u.onstart = () => { talking = true; }; u.onend = u.onerror = () => { talking = false; };
    speechSynthesis.speak(u);
  }
  function speak(text) {
    const t = fmt(text).replace(/[\p{Extended_Pictographic}\u{FE0F}]/gu, '').replace(/pl+u+m+e?/gi, pron()).trim();
    if (!t) return;
    GA.pause(); gQueue = [];
    try { speechSynthesis.cancel(); } catch (_) {}
    if (gFail < 3 && navigator.onLine !== false) { gQueue = chunks(t); talking = true; gNext(); }
    else synth(t);
  }
  let refMeta = null;
  const quietReferrer = on => {
    if (on && !refMeta) { refMeta = document.createElement('meta'); refMeta.name = 'referrer'; refMeta.content = 'no-referrer'; document.head.appendChild(refMeta); }
    if (!on && refMeta) { refMeta.remove(); refMeta = null; }
  };

  /* ---------------- little sounds ---------------- */
  let ac = null;
  const tone = (f, d = .15, type = 'sine', vol = .18, at = 0, slide = 0) => {
    if (!ac) return;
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
  group.add(new THREE.HemisphereLight(0xfff1e0, 0x5a4030, .95));
  group.add(new THREE.AmbientLight(0xffe8d0, .25));
  const winLight = new THREE.DirectionalLight(0xc8d4ff, .55); winLight.position.set(-3, 2.5, -4); group.add(winLight);
  const ceilLight = new THREE.PointLight(0xffe2b8, 1.4, 8); ceilLight.position.set(0, 2.1, .5); group.add(ceilLight);

  const TREE = PR.tree(); TREE.group.position.set(-2.25, 0, -2.55); group.add(TREE.group);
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
  const BOX = PR.dodosBox(); BOX.group.position.set(-1.2, 0, -2.0); BOX.group.rotation.y = .3; group.add(BOX.group);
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
    say(n === 0 ? `C’est Noël, {n} ! ${line}` : `Encore ${n} dodo${n > 1 ? 's' : ''} avant Noël, {n} ! ${line}`);
    setTimeout(() => { if (state !== 'compte-find') boxWant = 0; }, 4500);
  }
  BOX.pick.forEach(m => { m.userData.onSelect = openBox; });

  /* the blow-mold Santa and his candle, behind her to the right */
  const SANTA = PR.santa(); SANTA.group.position.set(2.3, 0, 2.2); SANTA.group.lookAt(0, 0, 0); group.add(SANTA.group);
  /* the sideboard things */
  const smallLantern = PR.lantern(1); smallLantern.group.position.copy(ROOMP.sideTop).add(new THREE.Vector3(0, 0, .55)); group.add(smallLantern.group);
  const ceramic = PR.ceramicTree(); ceramic.group.position.copy(ROOMP.sideTop).add(new THREE.Vector3(0, 0, -.45)); ceramic.group.rotation.y = Math.PI / 2; group.add(ceramic.group);
  const smallLoco = PR.locomotive(); smallLoco.group.position.copy(ROOMP.sideTop).add(new THREE.Vector3(0, 0, .05)); smallLoco.group.rotation.y = -Math.PI / 2; group.add(smallLoco.group);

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
  const plu = new THREE.Mesh(new THREE.PlaneGeometry(.78, 1.0), new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false, depthWrite: false, alphaTest: .05 }));
  const PLU_HOME = new THREE.Vector3(2.45, 1.5, -2.5);
  plu.position.copy(PLU_HOME);
  plu.userData.onSelect = () => { sfx.tap(); burst(plu.position, 40); speak(pick(TICKLE)); };
  group.add(plu);
  loadTex('pluuume/pluuume.png', t => { plu.material.map = t; plu.material.needsUpdate = true; });
  const abby = new THREE.Mesh(new THREE.PlaneGeometry(.82, .9), new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false, depthWrite: false, alphaTest: .05 }));
  abby.position.set(-.9, -1, -1.6);
  abby.userData.onSelect = () => { sfx.bark(); burst(abby.position.clone().add(new THREE.Vector3(0, .4, 0)), 30); speak(pick(ABBY_LINES)); };
  group.add(abby);
  loadTex('pluuume/abby.png', t => { abby.material.map = t; abby.material.needsUpdate = true; });
  let abbyUp = 0, abbyUntil = 0, abbyX = -.9;
  const abbyPop = (secs = 4.5, x) => { abbyUntil = now + secs; abbyX = x ?? pick([-1.0, -.55, .6, 1.0]); sfx.bark(); };

  /* ================= fairy dust ================= */
  const NB = 220, dustPos = new Float32Array(NB * 3), dustCol = new Float32Array(NB * 3), dustVel = [], dustLife = new Float32Array(NB);
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  dustGeo.setAttribute('color', new THREE.BufferAttribute(dustCol, 3));
  for (let i = 0; i < NB; i++) { dustVel.push(new THREE.Vector3()); dustPos[i * 3 + 1] = -99; }
  group.add(new THREE.Points(dustGeo, new THREE.PointsMaterial({ map: PR.dotTex, size: .06, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })));
  let dustAt = 0;
  const SPARK = [[1, .55, .8], [.75, .5, 1], [.4, .95, .9], [1, .85, .4], [1, 1, 1]];
  function burst(p, n = 30) {
    for (let k = 0; k < n; k++) {
      const i = dustAt++ % NB;
      dustPos.set([p.x, p.y, p.z], i * 3);
      dustVel[i].set((Math.random() - .5) * 1.6, Math.random() * 1.4 + .2, (Math.random() - .5) * 1.6);
      dustCol.set(pick(SPARK), i * 3);
      dustLife[i] = 1;
    }
  }

  /* ================= the board, on the wall ================= */
  const BW = 2.6, BH = 1.625;
  const board = canvasTex(1280, 800);
  const boardMesh = new THREE.Mesh(new THREE.PlaneGeometry(BW, BH), new THREE.MeshBasicMaterial({ map: board.tex, transparent: true, toneMapped: false }));
  boardMesh.position.set(.75, 1.75, -3.55);
  boardMesh.userData.onSelect = () => { if (lastLine) speak(lastLine); };
  group.add(boardMesh);
  const frame = new THREE.Mesh(new THREE.BoxGeometry(BW + .1, BH + .1, .04), new THREE.MeshStandardMaterial({ color: 0xd8b98a, roughness: .5 }));
  frame.position.set(.75, 1.75, -3.585); group.add(frame);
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
  const title = (c, text, y = 110, size = 70) => { c.font = `700 ${size}px ${FONT}`; c.fillStyle = INK; c.fillText(text, 640, y); };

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
    if (m.userData.e !== e) { const { ctx: c, tex } = m.userData.t; c.clearRect(0, 0, 160, 160); c.font = '128px serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(e, 80, 88); tex.needsUpdate = true; m.userData.e = e; }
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
  for (let i = 0; i < 7; i++) {
    const p = PR.present(i); p.group.visible = false; group.add(p.group);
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
      const a = k === 1 ? 0 : -span / 2 + span * i / (k - 1);
      p.group.position.set(Math.sin(a) * 1.45, 0, -Math.cos(a) * 1.45);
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
  const hidePresents = () => PRES.forEach(p => { p.group.visible = false; [p.box, p.lidBox, p.tag].forEach(m => show(m, false)); p.on = null; });

  /* ================= the game ================= */
  let state = 'who', game = null, R = null, lastLine = '', now = 0;
  const say = s => { lastLine = s; speak(s); };
  const NUM = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf', 'vingt'];
  function clearStage() {
    hideBaubles(); hideThings(); hidePresents();
    GLOBE.group.visible = false;
    if (TRAIN.visible && trainTo === 0) trainTo = 7;
    boxWant = 0;
  }

  function startWho() {
    load(); clearStage();
    state = 'who';
    const names = Object.keys(DB.players).sort((a, b) => (DB.players[b].last || 0) - (DB.players[a].last || 0)).slice(0, 6);
    if (!names.length) { usePlayer(''); return menu(true); }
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
                 { big: '🎲', small: 'au hasard', go: () => startGame(pick(GAMES)[0]) }]);
    if (hello) say(NAME ? 'Coucou {n} ! Moi, c’est Pluuume. Ouvre un cadeau pour jouer !' : 'Coucou ! Moi, c’est Pluuume, ton ami magique. Ouvre un cadeau pour jouer !');
  }

  const levelOf = id => (P && P.games && P.games[id] && P.games[id].level) || 1;
  function startGame(id) {
    clearStage();
    game = id;
    R = { i: 0, n: 5, first: 0, tries: 0, used: [], lv: Math.min(GAME_MAX[id], levelOf(id)) };
    if (id === 'lettres') { GLOBE.group.visible = true; GLOBE.group.scale.setScalar(.01); globeGrow = 0; }
    nextQ();
  }
  let globeGrow = 1;
  function nextQ() {
    if (R.i >= R.n) return endRound();
    R.tries = 0; R.locked = false;
    state = 'play';
    ASK[game](R.lv);
  }
  function miss(m, line) {
    R.tries++; sfx.bad();
    if (m) m.userData.wob = 1;
    if (R.tries >= 2) { glowRight(); say(line || pick(HINT)); } else say(line || pick(ENCOURAGE));
  }
  function answered(m, wait = 1900) {
    R.locked = true;
    if (R.tries === 0) R.first++;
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
    paintBoard(c => { title(c, `Trouve ${tous(pl)} !`, 200, 76); c.font = '200px serif'; c.fillText(e, 640, 450); c.font = `500 48px ${FONT}`; c.fillStyle = '#8a4fb5'; c.fillText('Regarde partout autour de toi…', 640, 660); });
    const angles = shuffle([...Array(n).keys()]).map(k => -2.4 + 4.8 * (k + Math.random() * .6) / n);
    hideThings();
    angles.forEach((a, i) => {
      const r = 1.25 + Math.random() * .7;
      const m = setThing(things[i], e, new THREE.Vector3(Math.sin(a) * r, .7 + Math.random() * 1.1, -Math.cos(a) * r), .3);
      m.userData.onSelect = () => {
        if (m.userData.done) return;
        m.userData.done = true; got++;
        sfx.ding(); burst(m.position, 12);
        speak(NUM[got] || String(got));
        fly(m, boxTop(), .9, { arc: .5, scale: .15, done: () => { show(m, false); burst(boxTop(), 10); } });
        if (got === n) setTimeout(askHowMany, 1100);
      };
    });
    const askHowMany = () => {
      state = 'play';
      paintBoard(c => { title(c, `Combien ${de(pl)} dans la boîte ?`, 160, 68); c.font = '220px serif'; c.fillText('📦', 640, 450); });
      choices(near(n, 3, 1, 20), n, o => `Oui ! ${NUM[o] || o} ${pl} ! ${pick(PRAISE)}`);
      say(`Combien ${de(pl)} as-tu mis${FEM.has(pl) ? 'es' : ''} dans la boîte, {n} ?`);
    };
    say(R.i === 0 ? `Trouve ${tous(pl)} autour de toi, {n}, et touche-les. On compte ensemble !` : `Trouve les ${pl}, {n} !`);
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
      say(`${NUM[a] || a} ${pl}, plus ${NUM[b] || b} ${pl}. Regarde, {n} !`);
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
      say(`Il y en a ${NUM[a] || a}. Oh ! Voilà Abby !`);
      setTimeout(() => {
        if (state !== 'play') return;
        abbyPop(4, 1.0);
        for (let k = 0; k < b; k++) { const m = things[a - 1 - k]; setTimeout(() => { fly(m, new THREE.Vector3(1.0, .5, -1.6), .6, { arc: .2, scale: .05, done: () => show(m, false) }); sfx.tap(); }, k * 180); }
        setTimeout(() => speak(`Miam ! Abby en a mangé ${NUM[b] || b} !`), 400);
        setTimeout(ask, 900 + b * 180);
      }, 1700);
    }
    function ask() {
      if (state !== 'play') return;
      choices(near(res, lv >= 3 ? 4 : 3, 0, 30), res, o => `${a} ${op === '+' ? 'plus' : 'moins'} ${b}, ça fait ${NUM[o] || o} ! ${pick(PRAISE)}`, arcLayout(lv >= 3 ? 4 : 3, .9, 1.5));
      say(op === '+' ? `Combien font ${a} plus ${b}, {n} ?` : `Combien en reste-t-il, {n} ?`);
    }
  };

  /* b ou d: the letters swirl inside the giant snow globe like glitter.
     Catch the right ones; a wrong one bumps and Pluuume says which it is. */
  ASK.lettres = lv => {
    const set = lv === 3 ? ['b', 'd', 'p', 'q', 'm', 'n'] : ['b', 'd', 'p', 'q'];
    const tg = lv === 1 ? pick(['b', 'd', 'b', 'd', 'p', 'q']) : pick(set), size = lv === 1 ? 8 : 12, nt = rand(2, lv === 1 ? 3 : 4);
    const others = lv === 1 ? ['b', 'd', 'b', 'd', 'p', 'q'].filter(x => x !== tg) : set.filter(x => x !== tg);
    const grid = shuffle([...Array(nt).fill(tg), ...Array.from({ length: size - nt }, () => pick(others))]);
    const [me, mw, mname] = MNEMO[tg];
    let found = 0;
    const draw = () => paintBoard(c => {
      title(c, 'Attrape les lettres :', 110, 64);
      c.font = `700 280px "Andika", ${FONT}`; c.fillStyle = '#c0398a'; c.fillText(tg, 420, 390);
      c.textAlign = 'left'; c.font = `600 66px ${FONT}`; c.fillStyle = INK; c.fillText(`comme ${me}`, 590, 340); c.fillText(mw, 590, 430); c.textAlign = 'center';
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
          miss(m, `Attention {n}, ça, c’est un ${oname}, comme ${ow}. Attrape le ${mname} de ${mw} !`);
        }
      }
    })), grid.map(() => C.clone()), 'flake');
    baubles.forEach((m, i) => { if (!m.visible) return; m.userData.orbit = { th: Math.random() * 6.28, ph: .3 + Math.random() * 2.5, r: RG * (.45 + Math.random() * .55), w: (.25 + Math.random() * .35) * (i % 2 ? 1 : -1), c: C }; });
    say(R.i === 0 ? `Regarde dans la boule de neige, {n} ! Attrape toutes les lettres ${mname}, comme ${mw} !` : `Attrape les lettres ${mname}, comme ${mw} !`);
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
          if (kind === 'syl') speak(o.p);
          const nx = T.idx();
          baubles.forEach(b => { if (b.userData.item) { b.userData.item.right = !b.userData.item.done && b.userData.item.label === pieces[nx]; b.userData.glow = 0; } });
          if (nx === pieces.length) { setTimeout(() => { T.go(); say(`${word} ! ${pick(PRAISE)}`); }, 900); answered(null, 3200); }
        } else miss(m);
      }
    })), ringLayout(items.length), 'lantern');
  }
  ASK.syllabes = lv => {
    const [word, syl, e] = fresh(lv === 1 ? SYL1 : SYL2);
    lanternGame(word, syl.split('|'), e, 'syl');
    say(`Écoute bien, {n} : ${word}. Mets les syllabes dans le petit train, dans l’ordre !`);
  };
  ASK.mots = lv => {
    if (lv === 3) {
      const [word, e] = fresh(W_SHORT.filter(w => w[0].length <= 5));
      lanternGame(word, [...word], e, 'let');
      say(`Écris le mot ${word}, {n}. Mets les lettres dans le train, dans l’ordre !`);
      return;
    }
    const [word, e] = fresh(lv === 1 ? W_SHORT : W_LONG);
    const L = [...word];
    const conf = L.map((c, i) => 'bdpqmn'.includes(c) ? i : -1).filter(i => i >= 0);
    const hi = conf.length && Math.random() < .7 ? pick(conf) : rand(0, L.length - 1);
    const ok = L[hi];
    const pool = new Set([ok, ...(CONF[ok] || [])]);
    while (pool.size < (lv === 1 ? 3 : 4)) pool.add(pick([...'aeioulrstnmbdp']));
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
    say(`Quelle lettre manque dans le mot ${word}, {n} ? Mets-la dans le train !`);
  };

  /* end of a round: stars, and a new bauble flies onto her tree */
  function endRound() {
    state = 'result';
    clearStage();
    const pct = R.first / R.n;
    const stars = pct === 1 ? 3 : pct >= .6 ? 2 : 1;
    let up = false, slot = 0;
    if (P) {
      P.games = P.games || {};
      const g = P.games[game] = P.games[game] || { level: 1, rounds: 0, correct: 0, total: 0 };
      g.rounds = (g.rounds || 0) + 1; g.correct = (g.correct || 0) + R.first; g.total = (g.total || 0) + R.n;
      if (pct >= .8 && g.level < GAME_MAX[game]) { g.level++; up = true; }
      else if (pct <= .25 && g.level > 1) g.level--;
      P.stars = (P.stars || 0) + stars;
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
    setTimeout(() => fly(flyer, dest, 1.6, { arc: .5, done: () => { group.remove(flyer); dressTree(); burst(dest, 40); sfx.star(); } }), 700);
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
    say(`${pick(PRAISE)} Tu as gagné ${stars} étoile${stars > 1 ? 's' : ''} ! Regarde ta nouvelle boule sur le sapin !`);
  }

  /* ================= each frame ================= */
  const _v = new THREE.Vector3(), _c = new THREE.Vector3();
  function update(t, dt, hovered) {
    now = t;
    camera.getWorldPosition(_c);
    stepTweens(dt);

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
    if (Math.random() < dt * 3) { _v.set(plu.position.x + .32, plu.position.y + .4, plu.position.z + .05); burst(_v, 2); }

    /* the room breathes: tree lights twinkle, the candle flickers, the globes swirl */
    TREE.lightsMat.opacity = .82 + Math.sin(t * 2.3) * .1 + Math.sin(t * 7.1) * .05;
    const fl = 1 + Math.sin(t * 13) * .06 + Math.sin(t * 29) * .04;
    SANTA.flame.scale.set(.8 * fl, 1.6 / fl, .8 * fl); SANTA.cl.intensity = 1.3 * fl;
    smallLantern.glitter.rotation.y += dt * .4;
    GLOBE.glitter.rotation.y += dt * .25;
    ceramic.star.rotation.y += dt * .8;
    TREE.star.rotation.y = Math.sin(t * .5) * .3;

    /* Pluuume floats and bobs as he talks */
    plu.position.y = PLU_HOME.y + Math.sin(t * 1.1) * .06;
    plu.lookAt(_c.x, plu.position.y, _c.z);
    const talk = talking ? Math.abs(Math.sin(t * 11)) * .05 : 0;
    plu.scale.set(1 - talk * .4, 1 + talk, 1);
    plu.rotateZ(Math.sin(t * .7) * .05);

    /* Abby pops up from the bottom, then ducks away */
    abbyUp += ((t < abbyUntil ? 1 : 0) - abbyUp) * Math.min(1, dt * 4);
    abby.position.set(abbyX, -0.55 + abbyUp * 0.95, -1.6);
    abby.lookAt(_c.x, abby.position.y, _c.z);
    show(abby, abbyUp > .05);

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
      p.tag.position.y = p.Hb + .36 + Math.sin(t * 1.4 + p.group.position.x) * .015;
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

  /* ================= the room's handles ================= */
  const pickables = [plu, abby, boardMesh, ...BOX.pick, ...PRES.flatMap(p => [p.box, p.lidBox, p.tag]), ...baubles, ...things];
  return {
    group,
    console: pickables,
    update,
    arm: async () => {
      try { if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') await ac.resume(); } catch (_) {}
      try { GA.src = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA='; GA.play().catch(() => {}); } catch (_) {}
      quietReferrer(true);
      BOX.paintLabel(dodos());
      startWho();
    },
    allOff: () => {
      GA.pause(); gQueue = []; talking = false;
      try { speechSynthesis.cancel(); } catch (_) {}
      quietReferrer(false);
    },
    /* what a test can see */
    get state() { return state; }, get game() { return game; }, get round() { return R; },
    get player() { return NAME; }, baubles, things, presents: PRES, box: BOX, dodos
  };
}
