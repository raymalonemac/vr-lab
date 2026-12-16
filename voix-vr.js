/* ---------------------------------------------------------------------------
   VOIX — the voice studio, as a room. Not on any plinth: it opens from the
   little microphone in a corner of the lab (three quick presses), and does
   nothing at all without the studio's code.

   Everything is made on the Mac mini by studio.py (~/voice-engine), reached
   through the relay's tunnel at vrlab.raymalone.com/voix. Type a phrase on
   the keyboard, tweak the voice, press Écouter; Sauver keeps the voice on
   the mini under a name.
   --------------------------------------------------------------------------- */

const DEFAULT_SRV = 'https://vrlab.raymalone.com/voix';
const store = {
  get: k => { try { return localStorage.getItem(k) || ''; } catch (_) { return ''; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch (_) {} },
};
/* a link from studio.py can carry the code: #voixcode=123456 (and #voixsrv=) */
(() => {
  try {
    const h = new URLSearchParams(location.hash.slice(1));
    let changed = false;
    for (const [k, s] of [['voixcode', 'voix_code'], ['voixsrv', 'voix_srv']]) {
      if (h.has(k)) { store.set(s, h.get(k)); h.delete(k); changed = true; }
    }
    if (changed) history.replaceState(null, '', location.pathname + location.search + (h.toString() ? '#' + h : ''));
  } catch (_) {}
})();
export const voixReady = () => !!store.get('voix_code');

/* she can speak three languages; the presets and the accent row follow */
const LANGS = [
  { id: 'fr', name: 'Français', accents: 'éèêàçùô!?', presets: ['Bonjour ! On joue ensemble ?', 'Combien font trois plus quatre ?', 'Bravo ! Tu as trouvé la bonne réponse.', 'Il était une fois, dans une forêt enneigée…'] },
  { id: 'en', name: 'English', accents: '!?"():;&', presets: ['Hello! Shall we play together?', 'How much is three plus four?', 'Well done! That is the right answer.', 'Once upon a time, in a snowy forest…'] },
  { id: 'es', name: 'Español', accents: 'áéíóúñü¡¿', presets: ['¡Hola! ¿Jugamos juntos?', '¿Cuánto es tres más cuatro?', '¡Bravo! Es la respuesta correcta.', 'Había una vez, en un bosque nevado…'] },
];
const PRESETS = LANGS[0].presets;
const STYLES = [['douce', 'Douce'], ['claire', 'Claire'], ['grave', 'Grave'], ['rieuse', 'Rieuse'], ['conteuse', 'Conteuse']];
const ROWS = ['1234567890', 'azertyuiop', 'qsdfghjklm', "wxcvbn'-,.", 'éèêàçùô!?'];   /* the last row changes with the language */
const C = { bg: '#050203', panel: '#120709', line: '#2a1013', ink: '#f3e9ea', dim: '#9c8587', red: '#e0283a', red2: '#ff5a68', key: '#1b0b0e' };
const FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, sans-serif';

export function mount({ THREE, scene, camera, low = false, click = () => {} }) {
  const group = new THREE.Group();
  group.visible = false;
  scene.add(group);
  const keys = [];

  /* ---------------- the booth: dark, one red glow ---------------- */
  const R = 3.4;
  const wallTex = (() => {
    const cv = document.createElement('canvas'); cv.width = 16; cv.height = 256;
    const g = cv.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, '#040102'); gr.addColorStop(.62, '#1c0508'); gr.addColorStop(.8, '#3a0a10'); gr.addColorStop(1, '#0a0203');
    g.fillStyle = gr; g.fillRect(0, 0, 16, 256);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const walls = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 3.2, 64, 1, true),
    new THREE.MeshBasicMaterial({ map: wallTex, side: THREE.BackSide, fog: false }));
  walls.position.y = 1.6;
  const floorM = new THREE.Mesh(new THREE.CircleGeometry(R, 64),
    new THREE.MeshStandardMaterial({ color: 0x0b0405, roughness: .55, metalness: .2 }));
  floorM.rotation.x = -Math.PI / 2;
  const ring = new THREE.Mesh(new THREE.RingGeometry(1.55, 1.58, 128),
    new THREE.MeshBasicMaterial({ color: C.red, toneMapped: false, fog: false }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = .003;
  group.add(walls, floorM, ring);
  group.add(new THREE.HemisphereLight(0xffe9ec, 0x1a0306, 1.1));
  const key = new THREE.DirectionalLight(0xffffff, 1.4); key.position.set(.6, 3, 1.5); group.add(key);
  if (!low) { const glow = new THREE.PointLight(0xff3344, 3, 5, 2); glow.position.set(0, 2.4, -1.6); group.add(glow); }

  /* ---------------- drawing helpers ---------------- */
  function canvasTex(w, h) {
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    return { cv, g: cv.getContext('2d'), tex };
  }
  const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  function panel(w, h, px = 1024) {
    const ph = Math.round(px * h / w), c = canvasTex(px, ph);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: c.tex, toneMapped: false }));
    m.renderOrder = 1;
    return { m, ...c, W: px, H: ph };
  }
  function framePanel(P, title) {
    const { g, W, H } = P;
    g.clearRect(0, 0, W, H);
    g.fillStyle = C.panel; rr(g, 0, 0, W, H, 28); g.fill();
    g.strokeStyle = C.line; g.lineWidth = 4; rr(g, 2, 2, W - 4, H - 4, 26); g.stroke();
    if (title) { g.fillStyle = C.red2; g.font = `600 26px ${FONT}`; try { g.letterSpacing = '6px'; } catch (_) {} g.fillText(title.toUpperCase(), 34, 52); try { g.letterSpacing = '0px'; } catch (_) {} }
  }

  /* A key: a slab standing proud of its panel, its face drawn on a canvas.
     It rises under the pointer and sinks when pressed. */
  function makeKey(parent, x, y, w, h, label, onPress, { accent = false, size = 1 } = {}) {
    const px = 140, c = canvasTex(Math.round(px * w / h), px);
    const face = new THREE.MeshBasicMaterial({ map: c.tex, toneMapped: false });
    const side = new THREE.MeshStandardMaterial({ color: accent ? 0x8a1420 : 0x0a0405, roughness: .6 });
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, .022), [side, side, side, side, face, side]);
    m.renderOrder = 2;
    m.position.set(x, y, .016);
    m.userData = { hover: 0, down: 0, base: .016, label, accent, size, c, onSelect: () => { m.userData.down = 1; click(); onPress(); } };
    parent.add(m);
    keys.push(m);
    drawKey(m);
    return m;
  }
  function drawKey(m, label = m.userData.label) {
    const { c, accent, size } = m.userData, { g, cv } = c;
    m.userData.label = label;
    g.fillStyle = accent ? C.red : C.key; g.fillRect(0, 0, cv.width, cv.height);
    g.strokeStyle = accent ? C.red2 : '#3a1419'; g.lineWidth = 6; g.strokeRect(3, 3, cv.width - 6, cv.height - 6);
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    let fs = 64 * size;
    g.font = `600 ${fs}px ${FONT}`;
    while (g.measureText(label).width > cv.width - 24 && fs > 18) { fs -= 2; g.font = `600 ${fs}px ${FONT}`; }
    g.fillText(label, cv.width / 2, cv.height / 2 + 3);
    c.tex.needsUpdate = true;
  }

  /* ---------------- state ---------------- */
  const S = {
    srv: store.get('voix_srv') || DEFAULT_SRV,
    code: store.get('voix_code'),
    mode: store.get('voix_code') ? 'phrase' : 'code',   /* what the keyboard types into */
    text: (LANGS.find(l => l.id === store.get('voix_lang')) || LANGS[0]).presets[0], name: '', codeIn: '',
    voices: [{ id: 'a13', name: 'Sa voix (A13)' }], vi: 0,
    lang: Math.max(0, LANGS.findIndex(l => l.id === store.get('voix_lang'))),
    age: 17, style: 0, seed: +store.get('voix_seed') || 1, speed: 1, pitch: 0, take: 1,
    status: '', busy: false,
  };
  const voiceList = () => [...S.voices, { id: 'new', name: '✨ Nouvelle voix' }];
  const curVoice = () => voiceList()[S.vi] || voiceList()[0];

  /* ---------------- the screen ---------------- */
  const screen = panel(1.7, .74, 1400);
  screen.m.position.set(0, 1.66, -1.18);
  screen.m.rotation.x = .08;
  group.add(screen.m);
  function wrap(g, text, maxW) {
    const out = []; let line = '';
    for (const w of text.split(' ')) {
      const t = line ? line + ' ' + w : w;
      if (g.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t;
    }
    out.push(line); return out;
  }
  function drawScreen() {
    const P = screen, { g, W, H } = P;
    framePanel(P, 'Studio de voix');
    const label = S.mode === 'code' ? 'Code du studio' : S.mode === 'name' ? 'Nom de la nouvelle voix' : 'Phrase';
    g.fillStyle = C.dim; g.font = `500 28px ${FONT}`; g.fillText(label, 34, 104);
    g.fillStyle = '#000'; rr(g, 30, 122, W - 60, 300, 20); g.fill();
    g.strokeStyle = S.mode === 'phrase' ? C.line : C.red; g.lineWidth = 3; rr(g, 30, 122, W - 60, 300, 20); g.stroke();
    const shown = S.mode === 'code' ? '•'.repeat(S.codeIn.length) : S.mode === 'name' ? S.name : S.text;
    g.fillStyle = C.ink; g.font = `500 50px ${FONT}`;
    const lines = wrap(g, shown + '▏', W - 110).slice(-4);
    lines.forEach((l, i) => g.fillText(l, 56, 190 + i * 64));
    const v = curVoice();
    g.font = `500 32px ${FONT}`; g.fillStyle = C.ink;
    let info = `${LANGS[S.lang].name}   ·   ${v.name}   ·   Vitesse ×${S.speed.toFixed(2)}   ·   Hauteur ${S.pitch > 0 ? '+' : ''}${S.pitch}`;
    g.fillText(info, 34, 480);
    if (v.id === 'new') { g.fillStyle = C.red2; g.fillText(`Âge ${S.age} ans   ·   ${STYLES[S.style][1]}   ·   voix n° ${S.seed}`, 34, 528); }
    g.fillStyle = S.status.startsWith('!') ? C.red2 : C.dim; g.font = `500 30px ${FONT}`;
    g.fillText(S.status.replace(/^!/, ''), 34, H - 40);
    P.tex.needsUpdate = true;
  }

  /* ---------------- the desk: presets and the keyboard ---------------- */
  const desk = panel(1.62, .78, 1200);
  const deskG = new THREE.Group();
  deskG.position.set(0, 1.0, -.62);
  deskG.rotation.x = -.62;
  deskG.add(desk.m);
  group.add(deskG);
  framePanel(desk, ''); desk.tex.needsUpdate = true;
  const KW = .118, KH = .088, GAP = .012;
  const short = p => p.length > 26 ? p.slice(0, 25) + '…' : p;
  const presetKeys = PRESETS.map((p, i) => makeKey(deskG, -.585 + i * .39, .31, .375, .085, short(p), () => {
    if (S.mode !== 'phrase') S.mode = 'phrase';
    S.text = LANGS[S.lang].presets[i]; S.take = 1; drawScreen();
  }, { size: .62 }));
  let shift = false;
  const type = ch => {
    if (shift && ch !== ' ') { ch = ch.toUpperCase(); shift = false; }
    if (S.mode === 'code') { if (/\d/.test(ch) && S.codeIn.length < 8) S.codeIn += ch; }
    else if (S.mode === 'name') { if (S.name.length < 30) S.name += ch; }
    else if (S.text.length < 300) S.text += ch;
    S.take = 1; drawScreen();
  };
  const accentKeys = [];
  ROWS.forEach((row, r) => {
    const n = r === 4 ? 9 : row.length, x0 = -((n - 1) * (KW + GAP)) / 2 - (r === 4 ? .1 : 0);
    for (let i = 0; i < n; i++) {
      const k = makeKey(deskG, x0 + i * (KW + GAP), .2 - r * (KH + GAP), KW, KH, row[i], () => { if (k.userData.label) type(k.userData.label); });
      if (r === 4) accentKeys.push(k);
    }
  });
  const yLast = .2 - 5 * (KH + GAP);
  const shiftKey = makeKey(deskG, .64, .2 - 4 * (KH + GAP), .22, KH, '⇧ Maj', () => { shift = !shift; }, { size: .8 });
  makeKey(deskG, -.29, yLast, .38, KH, 'espace', () => type(' '), { size: .7 });
  const micKey = makeKey(deskG, .03, yLast, .22, KH, '🎤 Dicter', () => rec.on ? micStop() : micStart(), { size: .62 });
  makeKey(deskG, .3, yLast, .28, KH, '⌫', () => {
    if (S.mode === 'code') S.codeIn = S.codeIn.slice(0, -1);
    else if (S.mode === 'name') S.name = S.name.slice(0, -1);
    else S.text = S.text.slice(0, -1);
    drawScreen();
  });
  makeKey(deskG, .6, yLast, .26, KH, 'Effacer', () => {
    if (S.mode === 'code') S.codeIn = ''; else if (S.mode === 'name') S.name = ''; else S.text = '';
    drawScreen();
  }, { size: .7 });
  makeKey(deskG, -.64, yLast, .26, KH, '🔑 Code', () => { S.mode = 'code'; S.codeIn = ''; S.status = 'Tape le code du studio, puis ✓.'; drawScreen(); }, { size: .7 });

  /* ---------------- side consoles: the voice, and listen / save ---------------- */
  function side(x, ry) {
    const P = panel(.62, .8, 620);
    const G = new THREE.Group();
    G.position.set(x, 1.28, -.82); G.rotation.set(-.18, ry, 0);
    G.add(P.m); group.add(G);
    return { P, G };
  }
  const L = side(-1.2, .62), Rt = side(1.2, -.62);
  function drawSides() {
    framePanel(L.P, 'La voix'); framePanel(Rt.P, 'Réglages');
    const lab = (P, t, y) => { P.g.fillStyle = C.dim; P.g.font = `500 24px ${FONT}`; P.g.fillText(t, 34, y); };
    lab(L.P, 'Voix', 112); lab(L.P, 'Âge (nouvelle voix)', 300); lab(L.P, 'Timbre (nouvelle voix)', 452); lab(L.P, 'Autre voix au hasard', 604);
    lab(Rt.P, 'Langue', 92); lab(Rt.P, 'Vitesse', 232); lab(Rt.P, 'Hauteur', 372);
    L.P.tex.needsUpdate = Rt.P.tex.needsUpdate = true;
  }
  drawSides();
  const row = (G, y, items) => items.forEach(([x, w, label, fn, o]) => makeKey(G, x, y, w, .09, label, fn, o));
  const changed = () => { S.take = 1; drawScreen(); };
  row(L.G, .19, [[-.2, .1, '◀', () => { S.vi = (S.vi - 1 + voiceList().length) % voiceList().length; changed(); }], [.2, .1, '▶', () => { S.vi = (S.vi + 1) % voiceList().length; changed(); }]]);
  const voiceKey = makeKey(L.G, 0, .19, .26, .09, 'Voix', () => { S.vi = (S.vi + 1) % voiceList().length; changed(); }, { size: .55 });
  row(L.G, .0, [[-.2, .1, '−', () => { S.age = Math.max(6, S.age - 1); changed(); }], [.2, .1, '+', () => { S.age = Math.min(70, S.age + 1); changed(); }]]);
  const ageKey = makeKey(L.G, 0, .0, .26, .09, '17 ans', () => {}, { size: .7 });
  row(L.G, -.19, [[-.2, .1, '◀', () => { S.style = (S.style + STYLES.length - 1) % STYLES.length; changed(); }], [.2, .1, '▶', () => { S.style = (S.style + 1) % STYLES.length; changed(); }]]);
  const styleKey = makeKey(L.G, 0, -.19, .26, .09, 'Douce', () => { S.style = (S.style + 1) % STYLES.length; changed(); }, { size: .7 });
  row(Rt.G, .25, [[-.2, .1, '◀', () => setLang(-1)], [.2, .1, '▶', () => setLang(1)]]);
  const langKey = makeKey(Rt.G, 0, .25, .26, .09, 'Français', () => setLang(1), { size: .6 });
  function setLang(d) {
    const was = LANGS[S.lang];
    S.lang = (S.lang + d + LANGS.length) % LANGS.length; store.set('voix_lang', LANGS[S.lang].id);
    if (S.mode === 'phrase' && was.presets.includes(S.text)) S.text = LANGS[S.lang].presets[was.presets.indexOf(S.text)];
    changed();
  }
  makeKey(L.G, 0, -.33, .5, .09, '🎲 Une autre voix', () => {
    S.seed = 1 + Math.floor(Math.random() * 99999); store.set('voix_seed', S.seed);
    S.vi = voiceList().length - 1; S.status = 'Nouvelle voix tirée au sort. Appuie sur Écouter.'; changed();
  }, { size: .6 });
  row(Rt.G, .11, [[-.2, .1, '−', () => { S.speed = Math.max(.7, +(S.speed - .05).toFixed(2)); changed(); }], [.2, .1, '+', () => { S.speed = Math.min(1.4, +(S.speed + .05).toFixed(2)); changed(); }]]);
  const speedKey = makeKey(Rt.G, 0, .11, .26, .09, '×1.00', () => { S.speed = 1; changed(); }, { size: .7 });
  row(Rt.G, -.03, [[-.2, .1, '−', () => { S.pitch = Math.max(-6, S.pitch - .5); changed(); }], [.2, .1, '+', () => { S.pitch = Math.min(6, S.pitch + .5); changed(); }]]);
  const pitchKey = makeKey(Rt.G, 0, -.03, .26, .09, '0', () => { S.pitch = 0; changed(); }, { size: .7 });
  makeKey(Rt.G, 0, -.17, .5, .12, '▶ Écouter', () => listen(), { accent: true, size: .8 });
  const saveKey = makeKey(Rt.G, 0, -.32, .5, .09, '💾 Sauver la voix', () => saveFlow(), { size: .6 });

  function refreshLabels() {
    const v = curVoice();
    if (voiceKey.userData.label !== v.name) drawKey(voiceKey, v.name);
    const a = `${S.age} ans`; if (ageKey.userData.label !== a) drawKey(ageKey, a);
    const st = STYLES[S.style][1]; if (styleKey.userData.label !== st) drawKey(styleKey, st);
    const sp = '×' + S.speed.toFixed(2); if (speedKey.userData.label !== sp) drawKey(speedKey, sp);
    const pt = (S.pitch > 0 ? '+' : '') + S.pitch; if (pitchKey.userData.label !== pt) drawKey(pitchKey, pt);
    const sv = S.mode === 'name' ? '✓ Garder sous ce nom' : S.mode === 'code' ? '✓ Valider le code' : '💾 Sauver la voix';
    if (saveKey.userData.label !== sv) drawKey(saveKey, sv);
    const L0 = LANGS[S.lang];
    if (langKey.userData.label !== L0.name) {
      drawKey(langKey, L0.name);
      accentKeys.forEach((k, i) => drawKey(k, L0.accents[i] || ''));
      presetKeys.forEach((k, i) => drawKey(k, short(L0.presets[i])));
    }
    const sh = shift ? '⇧ MAJ' : '⇧ Maj'; if (shiftKey.userData.label !== sh) { shiftKey.userData.accent = shift; drawKey(shiftKey, sh); }
  }

  /* ---------------- talking to the mini ---------------- */
  const audio = new Audio();
  let lastUrl = null;
  function body(extra) {
    const v = curVoice();
    return JSON.stringify(Object.assign({ code: S.code, voice: v.id, age: S.age, style: STYLES[S.style][0], seed: S.seed,
      speed: S.speed, pitch: S.pitch, take: S.take, lang: LANGS[S.lang].id }, extra));
  }
  async function call(path, extra) {
    let r;
    try { r = await fetch(S.srv.replace(/\/+$/, '') + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: body(extra) }); }
    catch (_) { throw new Error('Le Mac mini ne répond pas. studio.py tourne-t-il ?'); }
    if (r.status === 403) { S.mode = 'code'; S.codeIn = ''; throw new Error('Mauvais code. Tape le code du studio.'); }
    if (!r.ok) { let m = 'Erreur ' + r.status; try { m = (await r.json()).error || m; } catch (_) {} throw new Error(m); }
    return r;
  }
  const say = (t, err) => { S.status = (err ? '!' : '') + t; drawScreen(); };
  async function loadVoices() {
    if (!S.code) return;
    try {
      const j = await (await call('/voices')).json();
      const keep = curVoice().id;
      S.voices = j.voices.map(v => ({ id: v.id, name: v.id === 'a13' ? 'Sa voix (A13)' : v.name }));
      S.vi = Math.max(0, voiceList().findIndex(v => v.id === keep));
      say('Connecté au Mac mini.');
    } catch (e) { say(e.message, true); }
  }
  async function listen() {
    if (S.mode === 'code') return saveFlow();
    if (S.busy) return;
    if (!S.text.trim()) return say('Écris une phrase.', true);
    S.busy = true; say(curVoice().id === 'new' ? 'Je crée la voix, puis je lis…' : 'Je lis…');
    const t0 = performance.now();
    try {
      const r = await call('/say', { text: S.text });
      if (lastUrl) URL.revokeObjectURL(lastUrl);
      lastUrl = URL.createObjectURL(await r.blob());
      audio.src = lastUrl; audio.play().catch(() => {});
      say(`Prête en ${((performance.now() - t0) / 1000).toFixed(1)} s. Encore pour une autre prise.`);
      S.take++;
    } catch (e) { say(e.message, true); }
    S.busy = false;
  }
  async function saveFlow() {
    if (S.mode === 'code') {
      if (S.codeIn.length < 4) return say('Tape le code du studio.', true);
      S.code = S.codeIn; store.set('voix_code', S.code); S.mode = 'phrase';
      say('Code gardé. Je me connecte…'); return loadVoices();
    }
    if (S.mode !== 'name') { S.mode = 'name'; S.name = ''; return say('Tape un nom pour cette voix, puis ✓.'); }
    if (!S.name.trim()) return say('Donne un nom à la voix.', true);
    try {
      const j = await (await call('/save', { name: S.name.trim() })).json();
      S.voices = j.voices.map(v => ({ id: v.id, name: v.id === 'a13' ? 'Sa voix (A13)' : v.name }));
      S.vi = Math.max(0, voiceList().findIndex(v => v.id === j.id));
      S.speed = 1; S.pitch = 0; S.mode = 'phrase';
      say(`Voix « ${S.name.trim()} » gardée sur le Mac mini.`);
    } catch (e) { say(e.message, true); }
  }
  /* ---------------- dictation: recorded here, written out on the mini ---------------- */
  const rec = { on: false, ctx: null, stream: null, node: null, bufs: [], sr: 48000, timer: null };
  function wavBase64(chunks, sr) {
    const n = chunks.reduce((a, c) => a + c.length, 0), all = new Float32Array(n);
    let o = 0; for (const c of chunks) { all.set(c, o); o += c.length; }
    const step = sr / 16000, m = Math.floor(n / step), b = new DataView(new ArrayBuffer(44 + m * 2));
    const w = (o, s) => [...s].forEach((ch, i) => b.setUint8(o + i, ch.charCodeAt(0)));
    w(0, 'RIFF'); b.setUint32(4, 36 + m * 2, true); w(8, 'WAVEfmt '); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true);
    b.setUint32(24, 16000, true); b.setUint32(28, 32000, true); b.setUint16(32, 2, true); b.setUint16(34, 16, true); w(36, 'data'); b.setUint32(40, m * 2, true);
    for (let i = 0; i < m; i++) b.setInt16(44 + i * 2, Math.max(-1, Math.min(1, all[Math.floor(i * step)])) * 32767, true);
    let s = ''; const u = new Uint8Array(b.buffer);
    for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
    return btoa(s);
  }
  async function micStart() {
    if (S.mode === 'code') return say('Le code se tape au clavier.', true);
    try { rec.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); }
    catch (_) { return say('Le micro est refusé. Autorise-le dans le navigateur du casque.', true); }
    rec.ctx = new (window.AudioContext || window.webkitAudioContext)(); rec.sr = rec.ctx.sampleRate; rec.bufs = [];
    const src = rec.ctx.createMediaStreamSource(rec.stream);
    rec.node = rec.ctx.createScriptProcessor(4096, 1, 1);
    rec.node.onaudioprocess = e => rec.bufs.push(new Float32Array(e.inputBuffer.getChannelData(0)));
    src.connect(rec.node); rec.node.connect(rec.ctx.destination);
    rec.on = true; micKey.userData.accent = true; drawKey(micKey, '⏹ Arrêter');
    say('Je t’écoute… appuie sur Arrêter quand tu as fini.');
    rec.timer = setTimeout(micStop, 20000);
  }
  async function micStop() {
    if (!rec.on) return;
    rec.on = false; clearTimeout(rec.timer);
    micKey.userData.accent = false; drawKey(micKey, '🎤 Dicter');
    try { rec.node.disconnect(); rec.stream.getTracks().forEach(t => t.stop()); rec.ctx.close(); } catch (_) {}
    say('J’écris ce que tu as dit…');
    try {
      const j = await (await call('/listen', { wav: wavBase64(rec.bufs, rec.sr) })).json();
      if (!j.text) return say('Je n’ai rien entendu.', true);
      if (S.mode === 'name') S.name = j.text.slice(0, 30); else { S.text = j.text.slice(0, 300); S.take = 1; }
      say('Voilà. Appuie sur Écouter.');
    } catch (e) { say(e.message, true); }
  }

  if (!S.code) S.status = 'Tape le code du studio sur le clavier, puis ✓ Valider.';
  drawScreen();

  /* ---------------- the frame loop ---------------- */
  function update(t, dt, hovered) {
    const k = Math.min(1, dt * 12);
    for (const m of keys) {
      const u = m.userData;
      u.hover += ((hovered === m ? 1 : 0) - u.hover) * k;
      u.down = Math.max(0, u.down - dt * 6);
      m.position.z = u.base + u.hover * .008 - u.down * .012;
    }
    refreshLabels();
  }

  return {
    group,
    console: keys,
    update,
    arm: async () => { loadVoices(); },
    allOff: () => { audio.pause(); if (rec.on) { rec.on = false; clearTimeout(rec.timer); try { rec.node.disconnect(); rec.stream.getTracks().forEach(t => t.stop()); rec.ctx.close(); } catch (_) {} micKey.userData.accent = false; drawKey(micKey, '🎤 Dicter'); } },
    start: { x: 0, z: 0, yaw: 0 },
    floor: { w: 4.4, d: 4.4, margin: .4 },
    /* for a test */
    _state: S, _keys: keys, _type: s => { for (const ch of s) type(ch); }, _listen: listen, _save: saveFlow,
  };
}
