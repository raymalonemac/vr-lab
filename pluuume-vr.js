/* La Magie de Pluuume as a place.

   The app is a page of cards a child taps; here it is a snowy glade at
   dusk, pink and violet, with the Christmas tree she has been decorating
   standing in it, every bauble she earned hanging on it. Pluuume floats
   beside the board with his wand and talks (he never writes, as in the
   app); Abby pokes her head up from the bottom after good answers. The
   answers are baubles hanging in the air in front of her: she points and
   presses, or taps them on a phone.

   Same games, same words, same rules as the app: rounds of five, no
   timers, no penalties, the right answer glows after two misses, the level
   moves up at 80 % first-try and down at 25 %. Same save, too. The app and
   this room live on the same GitHub Pages origin, so her name, her stars
   and her baubles are the ones she has in the app, and what she earns here
   counts there. */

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

  /* ---------------- the glade ---------------- */
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: {},
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `varying vec3 vP;
      void main(){
        float h = clamp(vP.y * .5 + .5, 0., 1.);
        vec3 lo = vec3(1.0, .72, .86), mid = vec3(.80, .55, .95), hi = vec3(.22, .16, .48);
        vec3 c = h < .52 ? mix(lo, mid, smoothstep(.40, .52, h)) : mix(mid, hi, smoothstep(.52, .85, h));
        float st = step(.9975, fract(sin(dot(floor(vP.xz * 260. + vP.y * 90.), vec2(12.9898, 78.233))) * 43758.5453)) * smoothstep(.6, .8, h);
        gl_FragColor = vec4(c + st * .8, 1.);
      }`
  });
  group.add(new THREE.Mesh(new THREE.SphereGeometry(45, 32, 16), skyMat));

  const ground = new THREE.Mesh(new THREE.CircleGeometry(36, 64), new THREE.MeshStandardMaterial({ color: 0xfbeef7, roughness: .9 }));
  ground.rotation.x = -Math.PI / 2;
  group.add(ground);
  /* soft snow drifts on the horizon */
  const drifts = new THREE.MeshStandardMaterial({ color: 0xf6e6f6, roughness: 1 });
  for (let i = 0; i < 26; i++) {
    const a = i / 26 * Math.PI * 2 + Math.random() * .2, r = rand(14, 22);
    const m = new THREE.Mesh(new THREE.SphereGeometry(rand(3, 6), 20, 12), drifts);
    m.scale.y = .35; m.position.set(Math.cos(a) * r, -.4, Math.sin(a) * r);
    group.add(m);
  }
  /* pines around the edge, dark violet against the pink sky */
  const pineMat = new THREE.MeshStandardMaterial({ color: 0x3d2a63, roughness: .9 });
  const pineSnow = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .8 });
  const pine = (x, z, s) => {
    const g = new THREE.Group();
    for (let k = 0; k < 3; k++) {
      const c = new THREE.Mesh(new THREE.ConeGeometry(1.2 - k * .3, 1.6, 10), pineMat);
      c.position.y = 1 + k * .9; g.add(c);
      const t = new THREE.Mesh(new THREE.ConeGeometry(.5 - k * .12, .5, 10), pineSnow);
      t.position.y = 1.55 + k * .9; g.add(t);
    }
    g.position.set(x, 0, z); g.scale.setScalar(s); group.add(g);
  };
  for (let i = 0; i < 22; i++) { const a = (i / 22) * Math.PI * 2 + .1, r = 9 + Math.random() * 5; pine(Math.cos(a) * r, Math.sin(a) * r, .8 + Math.random() * 1.2); }

  group.add(new THREE.HemisphereLight(0xffe4f4, 0x9a7cc4, 1.6));
  const sun = new THREE.DirectionalLight(0xfff0f8, 1.4); sun.position.set(3, 6, 2); group.add(sun);

  /* ---------------- her tree: the baubles she has earned ---------------- */
  const tree = new THREE.Group();
  tree.position.set(-3.0, 0, -2.6);
  group.add(tree);
  const fir = new THREE.MeshStandardMaterial({ color: 0x1f7a5a, roughness: .7 });
  [[1.0, 1.3, .9], [.8, 1.1, 1.6], [.58, .95, 2.25], [.36, .75, 2.8]].forEach(([r, h, y]) => {
    const c = new THREE.Mesh(new THREE.ConeGeometry(r, h, 14), fir); c.position.y = y; tree.add(c);
  });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(.14, .18, .5, 10), new THREE.MeshStandardMaterial({ color: 0x6b3f2a }));
  trunk.position.y = .25; tree.add(trunk);
  const starMat = new THREE.MeshBasicMaterial({ color: 0xffd34d });
  const starShape = new THREE.Shape();
  for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? .1 : .24; i ? starShape.lineTo(Math.cos(a) * r, Math.sin(a) * r) : starShape.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
  const topStar = new THREE.Mesh(new THREE.ExtrudeGeometry(starShape, { depth: .05, bevelEnabled: false }), starMat);
  topStar.position.y = 3.35; tree.add(topStar);
  const BAUBLE_COLS = [0xff5fa2, 0xb46bff, 0x35d6c4, 0xffc94d, 0xff8a5c, 0x7aa8ff];
  const ornaments = [];
  for (let i = 0; i < 24; i++) {
    const t = i / 24, y = .75 + t * 2.1, r = (1 - t) * .95 + .12, a = i * 2.4;
    const m = new THREE.Mesh(new THREE.SphereGeometry(.075, 14, 10), new THREE.MeshStandardMaterial({ color: BAUBLE_COLS[i % 6], roughness: .15, metalness: .3, emissive: BAUBLE_COLS[i % 6], emissiveIntensity: .25 }));
    m.position.set(Math.cos(a) * r * .92, y, Math.sin(a) * r * .92);
    m.visible = false; tree.add(m); ornaments.push(m);
  }
  const treeLight = new THREE.PointLight(0xffb3e0, 4, 6); treeLight.position.set(0, 2, 1); tree.add(treeLight);
  function dressTree() {
    const n = P ? Math.min(24, P.ornaments || 0) : 0;
    ornaments.forEach((m, i) => { m.visible = i < n; });
    starMat.color.set(n >= 24 ? 0xfff07a : 0xd9b54a);
  }

  /* ---------------- snow and fairy dust ---------------- */
  const dotTex = (() => { const { cv, ctx, tex } = canvasTex(64, 64); const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.4, 'rgba(255,255,255,.7)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 64); tex.needsUpdate = true; return tex; })();
  const NS = 700, snowPos = new Float32Array(NS * 3), snowV = new Float32Array(NS);
  for (let i = 0; i < NS; i++) { snowPos[i * 3] = (Math.random() - .5) * 18; snowPos[i * 3 + 1] = Math.random() * 7; snowPos[i * 3 + 2] = (Math.random() - .5) * 18; snowV[i] = .25 + Math.random() * .4; }
  const snowGeo = new THREE.BufferGeometry(); snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
  group.add(new THREE.Points(snowGeo, new THREE.PointsMaterial({ map: dotTex, size: .06, transparent: true, depthWrite: false, color: 0xffffff })));

  const NB = 160, dustPos = new Float32Array(NB * 3), dustCol = new Float32Array(NB * 3), dustVel = [], dustLife = new Float32Array(NB);
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  dustGeo.setAttribute('color', new THREE.BufferAttribute(dustCol, 3));
  for (let i = 0; i < NB; i++) { dustVel.push(new THREE.Vector3()); dustPos[i * 3 + 1] = -99; }
  group.add(new THREE.Points(dustGeo, new THREE.PointsMaterial({ map: dotTex, size: .07, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })));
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

  /* ---------------- Pluuume and Abby, the app's own drawings ---------------- */
  const plu = new THREE.Mesh(new THREE.PlaneGeometry(.78, 1.0), new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false, depthWrite: false, alphaTest: .05 }));
  plu.position.set(2.25, 1.5, -2.5);
  plu.userData.onSelect = () => { sfx.tap(); burst(plu.position, 40); speak(pick(TICKLE)); };
  group.add(plu);
  loadTex('pluuume/pluuume.png', t => { plu.material.map = t; plu.material.needsUpdate = true; });

  const abby = new THREE.Mesh(new THREE.PlaneGeometry(.82, .9), new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false, depthWrite: false, alphaTest: .05 }));
  abby.position.set(-.9, -1, -1.9);
  abby.userData.onSelect = () => { sfx.bark(); burst(abby.position.clone().add(new THREE.Vector3(0, .4, 0)), 30); speak(pick(ABBY_LINES)); };
  group.add(abby);
  loadTex('pluuume/abby.png', t => { abby.material.map = t; abby.material.needsUpdate = true; });
  let abbyUp = 0, abbyUntil = 0;
  const abbyPop = (now, line) => { abbyUntil = now + 4.5; abby.position.x = pick([-1.1, -.6, .7, 1.1]); sfx.bark(); if (line) setTimeout(() => speak(pick(ABBY_LINES)), 500); };

  /* ---------------- the board ---------------- */
  const BW = 3.0, BH = 1.875;
  const board = canvasTex(1280, 800);
  const boardMesh = new THREE.Mesh(new THREE.PlaneGeometry(BW, BH), new THREE.MeshBasicMaterial({ map: board.tex, transparent: true, toneMapped: false }));
  boardMesh.position.set(0, 1.9, -3.3);
  boardMesh.userData.onSelect = () => { if (lastLine) speak(lastLine); };
  group.add(boardMesh);
  function paintBoard(draw) {
    const c = board.ctx, w = 1280, h = 800;
    c.clearRect(0, 0, w, h);
    rr(c, 8, 8, w - 16, h - 16, 64);
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,250,244,.96)'); g.addColorStop(1, 'rgba(255,238,248,.96)');
    c.fillStyle = g; c.fill();
    c.lineWidth = 10; c.strokeStyle = '#e9a8d6'; c.stroke();
    c.textAlign = 'center'; c.textBaseline = 'middle';
    draw(c, w, h);
    board.tex.needsUpdate = true;
  }
  const title = (c, text, y = 110, size = 70) => { c.font = `700 ${size}px ${FONT}`; c.fillStyle = INK; c.fillText(text, 640, y); };

  /* ---------------- baubles: the answers ----------------
     A fixed set, repainted for each question. Placed on an arc in front of
     her at arm's length, facing her. */
  const NBAUB = 12;
  const baubles = [];
  for (let i = 0; i < NBAUB; i++) {
    const t = canvasTex(256, 300);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(.46, .54), new THREE.MeshBasicMaterial({ map: t.tex, transparent: true, toneMapped: false, depthWrite: false }));
    m.userData.t = t; m.userData.hover = 0; m.userData.wob = 0; m.userData.glow = 0;
    show(m, false);
    group.add(m);
    baubles.push(m);
  }
  function paintBauble(m, label, col, opts = {}) {
    const { ctx: c, tex } = m.userData.t, w = 256;
    c.clearRect(0, 0, 256, 300);
    /* cap and loop */
    c.fillStyle = '#d9b54a'; rr(c, 104, 18, 48, 34, 8); c.fill();
    c.strokeStyle = '#d9b54a'; c.lineWidth = 6; c.beginPath(); c.arc(128, 14, 10, 0, Math.PI * 2); c.stroke();
    /* the ball */
    const g = c.createRadialGradient(96, 120, 10, 128, 170, 130);
    g.addColorStop(0, '#ffffff'); g.addColorStop(.25, col); g.addColorStop(1, shade(col, -.35));
    c.fillStyle = g; c.beginPath(); c.arc(128, 172, 118, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(86, 118, 26, 16, -.6, 0, Math.PI * 2); c.fill();
    if (opts.done) { c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.arc(128, 172, 118, 0, Math.PI * 2); c.fill(); }
    c.textAlign = 'center'; c.textBaseline = 'middle';
    const L = String(label);
    const size = opts.size || (L.length <= 2 ? 120 : L.length <= 4 ? 84 : L.length <= 6 ? 60 : 46);
    c.font = `700 ${size}px ${opts.font || FONT}`;
    c.lineWidth = 10; c.strokeStyle = 'rgba(255,255,255,.85)'; c.strokeText(L, 128, 180);
    c.fillStyle = INK; c.fillText(L, 128, 180);
    if (opts.sub) { c.font = `600 30px ${FONT}`; c.fillStyle = '#fff'; c.fillText(opts.sub, 128, 262); }
    tex.needsUpdate = true;
  }
  function shade(hex, k) {
    const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    const f = v => Math.max(0, Math.min(255, Math.round(v + (k < 0 ? v * k : (255 - v) * k))));
    return `rgb(${f(r)},${f(g)},${f(b)})`;
  }
  const BCOLS = ['#ff7eb6', '#b98bff', '#4fd6c8', '#ffc95c', '#ff9a6b', '#8fb2ff'];
  /* lay out k baubles: one row on an arc, or two rows for many */
  function layout(k) {
    const rows = k > 6 ? 2 : 1, per = Math.ceil(k / rows), out = [];
    for (let i = 0; i < k; i++) {
      const row = Math.floor(i / per), col = i % per, n = Math.min(per, k - row * per);
      const spread = Math.min(1.35, .32 * (n - 1));
      const a = n === 1 ? 0 : -spread / 2 + spread * col / (n - 1);
      const R = 1.85;
      out.push(new THREE.Vector3(Math.sin(a) * R, rows === 1 ? 1.12 : 1.42 - row * .58, -Math.cos(a) * R));
    }
    return out;
  }
  function setBaubles(items) {
    const pos = layout(items.length);
    baubles.forEach((m, i) => {
      const it = items[i];
      if (!it) { show(m, false); m.userData.onSelect = null; return; }
      paintBauble(m, it.label, it.col || BCOLS[i % BCOLS.length], it);
      m.position.copy(pos[i]); m.userData.home = pos[i].clone();
      m.lookAt(0, 1.4, 0);
      m.userData.glow = 0; m.userData.wob = 0; m.userData.item = it;
      m.userData.onSelect = () => it.on(m);
      show(m, true);
    });
  }
  const glowRight = () => baubles.forEach(m => { if (m.visible && m.userData.item && m.userData.item.right && !m.userData.item.done) m.userData.glow = 1; });

  /* ---------------- the game ---------------- */
  let state = 'who', game = null, R = null, lastLine = '', now = 0;
  const say = s => { lastLine = s; speak(s); };

  function startWho() {
    load();
    state = 'who';
    const names = Object.keys(DB.players).sort((a, b) => (DB.players[b].last || 0) - (DB.players[a].last || 0)).slice(0, 8);
    if (!names.length) { usePlayer(''); return menu(true); }
    paintBoard((c) => {
      title(c, 'Qui joue avec Pluuume ?', 150, 76);
      c.font = `400 44px ${FONT}`; c.fillStyle = '#8a4fb5';
      c.fillText('Touche ton prénom', 640, 260);
      c.font = '160px serif'; c.fillText('🎄✨', 640, 500);
    });
    setBaubles([...names.map((n, i) => ({ label: n, col: BCOLS[i % 6], on: () => { sfx.ding(); usePlayer(n); dressTree(); menu(true); } })),
                { label: '🙂', sub: 'invitée', col: '#cfd6e6', on: () => { sfx.ding(); usePlayer(''); dressTree(); menu(true); } }]);
    say('Coucou ! Qui joue avec moi aujourd’hui ?');
  }

  function menu(hello) {
    state = 'menu'; game = null;
    dressTree();
    paintBoard((c) => {
      title(c, 'La Magie de Pluuume', 130, 84);
      c.font = `400 46px ${FONT}`; c.fillStyle = '#8a4fb5';
      c.fillText(NAME ? `À quoi on joue, ${NAME} ?` : 'À quoi on joue ?', 640, 240);
      if (P) { c.font = `600 52px ${FONT}`; c.fillStyle = '#c0398a'; c.fillText(`⭐ ${P.stars || 0}    🎄 ${P.ornaments || 0} boules`, 640, 400); }
      c.font = '120px serif'; c.fillText('❄️ 🎁 ❄️', 640, 590);
    });
    setBaubles([...GAMES.map(([id, name, emoji, col]) => ({ label: emoji, sub: name, col, size: 96, on: () => { sfx.ding(); startGame(id); } })),
                { label: '🎲', sub: 'au hasard', col: '#ffffff', size: 96, on: () => { sfx.ding(); startGame(pick(GAMES)[0]); } }]);
    if (hello) say(NAME ? 'Coucou {n} ! Moi, c’est Pluuume. Choisis un jeu !' : 'Coucou ! Moi, c’est Pluuume, ton ami magique. Choisis un jeu !');
  }

  const levelOf = id => (P && P.games && P.games[id] && P.games[id].level) || 1;
  function startGame(id) {
    game = id;
    R = { i: 0, n: 5, first: 0, tries: 0, used: [], lv: Math.min(GAME_MAX[id], levelOf(id)) };
    nextQ();
  }
  function nextQ() {
    if (R.i >= R.n) return endRound();
    R.tries = 0; R.locked = false;
    state = 'play';
    ASK[game](R.lv);
  }
  /* a miss: shake, encourage, and after two the right one glows */
  function miss(m) {
    R.tries++; sfx.bad();
    if (m) m.userData.wob = 1;
    if (R.tries >= 2) { glowRight(); say(pick(HINT)); } else say(pick(ENCOURAGE));
  }
  function answered(m) {
    R.locked = true;
    if (R.tries === 0) R.first++;
    sfx.good(); burst(m ? m.getWorldPosition(new THREE.Vector3()) : boardMesh.position, 50);
    if (Math.random() < .3) abbyPop(now, false);
    R.i++;
    setTimeout(nextQ, 1900);
  }
  /* answer baubles for a one-choice question */
  function choices(opts, right, sayRight) {
    setBaubles(opts.map(o => ({
      label: o, right: o === right,
      on: m => {
        if (R.locked) return;
        if (o === right) { m.userData.item.done = true; say(sayRight ? sayRight(o) : pick(PRAISE)); answered(m); }
        else miss(m);
      }
    })));
  }
  function emojiRows(c, e, n, y0, size = 92, gone = 0) {
    for (let r = 0; r < Math.ceil(n / 5); r++) {
      const k = Math.min(5, n - r * 5);
      for (let i = 0; i < k; i++) {
        const idx = r * 5 + i;
        c.globalAlpha = idx >= n - gone ? .22 : 1;
        c.font = `${size}px serif`; c.fillText(e, 640 + (i - (k - 1) / 2) * (size * 1.25), y0 + r * size * 1.2);
      }
    }
    c.globalAlpha = 1;
  }

  const ASK = {};
  ASK.compte = lv => {
    const [e, pl] = pick(ITEMS);
    const n = lv === 1 ? rand(1, 5) : lv === 2 ? rand(3, 10) : rand(8, 15);
    paintBoard(c => { title(c, `Combien de ${pl} ?`); emojiRows(c, e, n, n > 10 ? 260 : n > 5 ? 290 : 380, n > 10 ? 120 : 150); });
    choices(near(n, 3, 1, 20), n);
    say(R.i === 0 ? `Combien de ${pl} vois-tu, {n} ?` : `Compte les ${pl}, {n} !`);
  };
  ASK.calcul = lv => {
    const [e] = pick(ITEMS.slice(0, 8));
    let a, b, op = '+';
    if (lv === 1) { a = rand(1, 4); b = rand(1, 5 - a); }
    else if (lv === 2) { a = rand(1, 9); b = rand(1, 10 - a); }
    else if (lv === 3) { if (Math.random() < .5) { a = rand(2, 9); b = rand(1, 10 - a); } else { op = '−'; a = rand(3, 10); b = rand(1, a - 1); } }
    else { if (Math.random() < .5) { a = rand(5, 15); b = rand(2, 20 - a); } else { op = '−'; a = rand(8, 20); b = rand(2, Math.min(9, a - 1)); } }
    const res = op === '+' ? a + b : a - b;
    paintBoard(c => {
      c.font = `700 110px ${FONT}`; c.fillStyle = INK; c.fillText(`${a} ${op} ${b} = ?`, 640, 140);
      const sz = Math.max(a, b) > 10 ? 64 : 92;
      if (op === '+') {
        const row = (n, x) => {
          const rows = Math.ceil(n / 5), y0 = 420 - (rows - 1) * sz * 1.15 / 2;
          for (let i = 0; i < n; i++) {
            const inRow = Math.min(5, n - Math.floor(i / 5) * 5);
            c.font = `${sz}px serif`;
            c.fillText(e, x + (i % 5 - (inRow - 1) / 2) * sz * 1.15, y0 + Math.floor(i / 5) * sz * 1.15);
          }
        };
        row(a, 340); c.font = `700 110px ${FONT}`; c.fillStyle = '#c0398a'; c.fillText('+', 640, 420); c.fillStyle = INK; row(b, 940);
      } else emojiRows(c, e, a, 320, sz, b);
    });
    choices(near(res, lv >= 3 ? 4 : 3, 0, 30), res);
    say(op === '+' ? `Combien font ${a} plus ${b}, {n} ?` : `Combien font ${a} moins ${b}, {n} ?`);
  };
  ASK.lettres = lv => {
    const set = lv === 3 ? ['b', 'd', 'p', 'q', 'm', 'n'] : ['b', 'd', 'p', 'q'];
    const tg = lv === 1 ? pick(['b', 'd', 'b', 'd', 'p', 'q']) : pick(set), size = lv === 1 ? 8 : 12, nt = rand(2, lv === 1 ? 3 : 4);
    const others = lv === 1 ? ['b', 'd', 'b', 'd', 'p', 'q'].filter(x => x !== tg) : set.filter(x => x !== tg);
    const grid = shuffle([...Array(nt).fill(tg), ...Array.from({ length: size - nt }, () => pick(others))]);
    const [me, mw, mname] = MNEMO[tg];
    let found = 0;
    const draw = () => paintBoard(c => {
      title(c, 'Touche toutes les lettres :', 100, 60);
      c.font = `700 260px ${FONT}`; c.fillStyle = '#c0398a'; c.fillText(tg, 470, 360);
      c.font = `600 62px ${FONT}`; c.fillStyle = INK; c.textAlign = 'left'; c.fillText(`comme ${me} ${mw}`, 600, 370); c.textAlign = 'center';
      c.font = `600 64px ${FONT}`; c.fillStyle = '#2a9d8f'; c.fillText(`${found} / ${nt} trouvées ✨`, 640, 640);
    });
    draw();
    setBaubles(grid.map(l => ({
      label: l, right: l === tg, font: '"Andika", ' + FONT,
      on: m => {
        if (R.locked || m.userData.item.done) return;
        if (l === tg) {
          m.userData.item.done = true; found++; sfx.ding(); burst(m.getWorldPosition(new THREE.Vector3()), 25);
          paintBauble(m, l, '#7be0a8', { done: true, font: '"Andika", ' + FONT }); draw();
          if (found === nt) { say(pick(PRAISE)); answered(m); }
        } else {
          const [, ow, oname] = MNEMO[l];
          R.tries++; sfx.bad(); m.userData.wob = 1;
          say(`Attention {n}, ça, c’est un ${oname}, comme ${ow}. Cherche le ${mname} de ${mw} !`);
          if (R.tries >= 2) glowRight();
        }
      }
    })));
    say(`Trouve toutes les lettres ${mname}, comme ${mw}, {n} !`);
  };
  function fresh(list) { const avail = list.filter(w => !R.used.includes(w[0])); const w = pick(avail.length ? avail : list); R.used.push(w[0]); return w; }
  /* put the pieces in order: syllables, or the letters of a word */
  function builder(word, pieces, emoji, kind) {
    let idx = 0;
    const SYLC = ['#e0457b', '#3b7dd8', '#2a9d8f'];
    const draw = () => paintBoard(c => {
      c.font = '170px serif'; c.fillText(emoji, 640, 175);
      const sw = Math.min(220, 1100 / pieces.length), x0 = 640 - (pieces.length - 1) * sw / 2;
      pieces.forEach((p, i) => {
        const x = x0 + i * sw;
        rr(c, x - sw / 2 + 8, 360, sw - 16, 150, 28);
        c.fillStyle = i < idx ? '#fff3fb' : 'rgba(233,168,214,.25)'; c.fill();
        c.lineWidth = 6; c.strokeStyle = '#e9a8d6'; c.stroke();
        if (i < idx) { c.font = `700 ${pieces.length > 5 ? 70 : 88}px ${FONT}`; c.fillStyle = kind === 'syl' ? SYLC[i % 2] : SYLC[i % 3 === 2 ? 2 : i % 2]; c.fillText(p, x, 440); }
      });
      c.font = `500 46px ${FONT}`; c.fillStyle = '#8a4fb5';
      c.fillText(`Touche les ${kind === 'syl' ? 'syllabes' : 'lettres'} dans le bon ordre`, 640, 640);
    });
    draw();
    let order = shuffle(pieces.map((p, i) => ({ p, i }))), g = 0;
    while (pieces.length > 1 && order.every((o, i) => o.p === pieces[i]) && g++ < 20) order = shuffle(order);
    setBaubles(order.map(o => ({
      label: o.p, right: false,
      on: m => {
        if (R.locked || m.userData.item.done) return;
        if (o.p === pieces[idx]) {
          m.userData.item.done = true; show(m, false);
          idx++; sfx.ding(); draw();
          baubles.forEach(b => { if (b.userData.item) b.userData.item.right = b.visible && b.userData.item.label === pieces[idx]; b.userData.glow = 0; });
          if (kind === 'syl') speak(o.p);
          if (idx === pieces.length) { setTimeout(() => say(`${word} ! ${pick(PRAISE)}`), 400); answered(null); }
        } else {
          R.tries++; sfx.bad(); m.userData.wob = 1;
          if (R.tries >= 2) glowRight();
        }
      }
    })));
    baubles.forEach(b => { if (b.userData.item) b.userData.item.right = b.userData.item.label === pieces[0]; });
  }
  ASK.syllabes = lv => {
    const [word, syl, e] = fresh(lv === 1 ? SYL1 : SYL2);
    builder(word, syl.split('|'), e, 'syl');
    say(`Écoute bien, {n} : ${word}. Remets les syllabes dans l’ordre !`);
  };
  ASK.mots = lv => {
    if (lv === 3) {
      const [word, e] = fresh(W_SHORT.filter(w => w[0].length <= 5));
      builder(word, [...word], e, 'let');
      say(`Écris le mot ${word}, {n}. Touche les lettres dans l’ordre !`);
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
    const draw = filled => paintBoard(c => {
      c.font = '170px serif'; c.fillText(e, 640, 190);
      const sw = Math.min(150, 1000 / L.length), x0 = 640 - (L.length - 1) * sw / 2;
      L.forEach((ch, i) => {
        const x = x0 + i * sw;
        if (i === hi && !filled) {
          rr(c, x - sw / 2 + 10, 360, sw - 20, 150, 24); c.lineWidth = 6; c.strokeStyle = '#c0398a'; c.setLineDash([14, 10]); c.stroke(); c.setLineDash([]);
          c.font = `700 90px ${FONT}`; c.fillStyle = '#c0398a'; c.fillText('?', x, 440);
        } else { c.font = `700 110px "Andika", ${FONT}`; c.fillStyle = i === hi ? '#2a9d8f' : INK; c.fillText(ch, x, 440); }
      });
      c.font = `500 46px ${FONT}`; c.fillStyle = '#8a4fb5'; c.fillText('Quelle lettre manque ?', 640, 650);
    });
    draw(false);
    choices(opts, ok, () => { draw(true); setTimeout(() => speak(word), 1200); return pick(PRAISE); });
    say(`Quelle lettre manque dans le mot ${word}, {n} ?`);
  };

  function endRound() {
    state = 'result';
    const pct = R.first / R.n;
    const stars = pct === 1 ? 3 : pct >= .6 ? 2 : 1;
    let up = false;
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
    }
    dressTree();
    burst(new THREE.Vector3(-3.0, 2.2, -2.2), 80);
    sfx.star(); abbyPop(now, false);
    paintBoard(c => {
      title(c, 'Bravo ! ✨', 150, 100);
      c.font = '170px serif'; c.fillText('⭐'.repeat(stars) + '☆'.repeat(3 - stars), 640, 360);
      c.font = `500 52px ${FONT}`; c.fillStyle = '#8a4fb5';
      c.fillText(P ? 'Une nouvelle boule pour ton sapin ! 🎄' : 'Une boule magique pour le sapin ! 🎄', 640, 540);
      if (up) { c.fillStyle = '#2a9d8f'; c.fillText('Niveau suivant débloqué !', 640, 640); }
    });
    setBaubles([
      { label: '🔁', sub: 'encore', col: '#7be0a8', size: 96, on: () => { sfx.ding(); startGame(game); } },
      { label: '🎲', sub: 'autre jeu', col: '#ffc95c', size: 96, on: () => { sfx.ding(); startGame(pick(GAMES.filter(x => x[0] !== game))[0]); } },
      { label: '🏠', sub: 'menu', col: '#b98bff', size: 96, on: () => { sfx.ding(); menu(false); } }
    ]);
    say(`${pick(PRAISE)} Tu as gagné ${stars} étoile${stars > 1 ? 's' : ''} et une boule pour le sapin !`);
  }

  /* ---------------- each frame ---------------- */
  const _v = new THREE.Vector3();
  function update(t, dt, hovered) {
    now = t;
    /* snow */
    for (let i = 0; i < NS; i++) {
      snowPos[i * 3 + 1] -= snowV[i] * dt;
      snowPos[i * 3] += Math.sin(t * .6 + i) * .08 * dt;
      if (snowPos[i * 3 + 1] < 0) snowPos[i * 3 + 1] = 7;
    }
    snowGeo.attributes.position.needsUpdate = true;
    /* fairy dust */
    for (let i = 0; i < NB; i++) {
      if (dustLife[i] <= 0) continue;
      dustLife[i] -= dt * .7;
      dustVel[i].y -= dt * 1.2;
      dustPos[i * 3] += dustVel[i].x * dt; dustPos[i * 3 + 1] += dustVel[i].y * dt; dustPos[i * 3 + 2] += dustVel[i].z * dt;
      const k = Math.max(0, dustLife[i]);
      dustCol[i * 3] *= .985; dustCol[i * 3 + 1] *= .985; dustCol[i * 3 + 2] *= .985;
      if (k <= 0) dustPos[i * 3 + 1] = -99;
    }
    dustGeo.attributes.position.needsUpdate = true; dustGeo.attributes.color.needsUpdate = true;
    if (Math.random() < dt * 3) { _v.set(plu.position.x + .32, plu.position.y + .4, plu.position.z + .05); burst(_v, 2); }

    /* Pluuume floats, turns to her, and bobs while he talks */
    camera.getWorldPosition(_v);
    plu.position.y = 1.5 + Math.sin(t * 1.1) * .06;
    plu.lookAt(_v.x, plu.position.y, _v.z);
    const talk = talking ? Math.abs(Math.sin(t * 11)) * .05 : 0;
    plu.scale.set(1 - talk * .4, 1 + talk, 1);
    plu.rotation.z = Math.sin(t * .7) * .05;
    boardMesh.lookAt(_v.x, boardMesh.position.y, _v.z);

    /* Abby pops up from the bottom, then ducks away */
    const wantAbby = t < abbyUntil ? 1 : 0;
    abbyUp += (wantAbby - abbyUp) * Math.min(1, dt * 4);
    abby.position.y = -0.55 + abbyUp * 0.95;
    abby.lookAt(_v.x, abby.position.y, _v.z);
    show(abby, abbyUp > .05);

    /* baubles sway, swell under the pointer, shake when wrong, glow when they are the answer */
    baubles.forEach((m, i) => {
      if (!m.visible) return;
      const u = m.userData;
      u.hover += ((hovered === m ? 1 : 0) - u.hover) * Math.min(1, dt * 10);
      u.wob = Math.max(0, u.wob - dt * 2.2);
      const glow = u.glow ? .12 * (1 + Math.sin(t * 6)) : 0;
      m.scale.setScalar(1 + u.hover * .14 + glow);
      if (u.home) {
        m.position.set(u.home.x + Math.sin(t * 30) * u.wob * .04, u.home.y + Math.sin(t * 1.3 + i) * .025, u.home.z);
      }
      m.rotation.z = Math.sin(t * .9 + i * 1.7) * .05;
      if (u.glow && Math.random() < dt * 8) burst(m.position, 1);
    });
    topStar.rotation.y = t * .6;
  }

  /* ---------------- the room's handles ---------------- */
  const pickables = [plu, abby, boardMesh, ...baubles];
  return {
    group,
    console: pickables,
    update,
    arm: async () => {
      try { if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') await ac.resume(); } catch (_) {}
      /* a silent play inside the press unlocks the voice on iOS */
      try { GA.src = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA='; GA.play().catch(() => {}); } catch (_) {}
      quietReferrer(true);
      startWho();
    },
    allOff: () => {
      GA.pause(); gQueue = []; talking = false;
      try { speechSynthesis.cancel(); } catch (_) {}
      quietReferrer(false);
    },
    /* what a test can see */
    get state() { return state; }, get game() { return game; }, get round() { return R; },
    get player() { return NAME; }, baubles
  };
}
