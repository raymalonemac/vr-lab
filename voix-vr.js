import { block } from './soft.js';
/* ---------------------------------------------------------------------------
   VOIX — the voice studio, as a room. Not on any plinth: it opens from the
   little microphone in a corner of the lab (three quick presses), and that
   microphone is only there when the name given at the door is Ray.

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
/* a link can point the room at another studio: #voixsrv=https://… */
(() => {
  try {
    const h = new URLSearchParams(location.hash.slice(1));
    let changed = false;
    for (const [k, s] of [['voixsrv', 'voix_srv']]) {
      if (h.has(k)) { store.set(s, h.get(k)); h.delete(k); changed = true; }
    }
    if (changed) history.replaceState(null, '', location.pathname + location.search + (h.toString() ? '#' + h : ''));
  } catch (_) {}
})();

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
    const m = new THREE.Mesh(block(THREE, w, h, .022), [side, side, side, side, face, side]);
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
    mode: 'phrase',   /* what the keyboard types into: the phrase, or a name */
    text: (LANGS.find(l => l.id === store.get('voix_lang')) || LANGS[0]).presets[0], name: '',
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
    const label = S.mode === 'name' ? 'Nom de la nouvelle voix' : 'Phrase';
    g.fillStyle = C.dim; g.font = `500 28px ${FONT}`; g.fillText(label, 34, 104);
    const tr = S.mode === 'phrase' && S.tr && (S.tr.wait || (S.tr.key === trKey() && !S.tr.same && S.tr.text));
    const boxH = tr ? 140 : 300;
    g.fillStyle = '#000'; rr(g, 30, 122, W - 60, boxH, 20); g.fill();
    g.strokeStyle = S.mode === 'phrase' ? C.line : C.red; g.lineWidth = 3; rr(g, 30, 122, W - 60, boxH, 20); g.stroke();
    const shown = S.mode === 'name' ? S.name : S.text;
    g.fillStyle = C.ink; g.font = `500 ${tr ? 42 : 50}px ${FONT}`;
    const lines = wrap(g, shown + '▏', W - 110).slice(tr ? -2 : -4);
    lines.forEach((l, i) => g.fillText(l, 56, (tr ? 176 : 190) + i * (tr ? 54 : 64)));
    if (tr) {   /* the translation, which is what she will say */
      g.fillStyle = '#000'; rr(g, 30, 278, W - 60, 144, 20); g.fill();
      g.strokeStyle = C.red; g.lineWidth = 3; rr(g, 30, 278, W - 60, 144, 20); g.stroke();
      g.fillStyle = C.red2; g.font = `600 22px ${FONT}`; g.fillText('TRADUCTION · ' + LANGS[S.lang].name.toUpperCase() + ' · C’EST ELLE QUE TU ENTENDS', 50, 270);
      g.fillStyle = S.tr.wait ? C.dim : C.ink; g.font = `500 42px ${FONT}`;
      wrap(g, S.tr.wait ? 'Je traduis…' : S.tr.text, W - 110).slice(0, 2).forEach((l, i) => g.fillText(l, 56, 332 + i * 54));
    }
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
    S.text = LANGS[S.lang].presets[i]; S.take = 1; drawScreen(); translateNow();
  }, { size: .62 }));
  let shift = false;
  const type = ch => {
    if (shift && ch !== ' ') { ch = ch.toUpperCase(); shift = false; }
    if (S.mode === 'name') { if (S.name.length < 30) S.name += ch; }
    else if (S.text.length < 300) { S.text += ch; translateSoon(); }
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
    if (S.mode === 'name') S.name = S.name.slice(0, -1);
    else { S.text = S.text.slice(0, -1); translateSoon(); }
    drawScreen();
  });
  makeKey(deskG, .6, yLast, .26, KH, 'Effacer', () => {
    if (S.mode === 'name') S.name = ''; else { S.text = ''; translateNow(); }
    drawScreen();
  }, { size: .7 });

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
  /* a little ✕ beside the voice: press twice to delete a saved one */
  let delArmed = 0;
  const delKey = makeKey(L.G, .22, .3, .12, .06, '✕', async () => {
    const v = curVoice();
    if (v.id === 'a13' || v.id === 'new') return say('Seules les voix sauvées se suppriment.', true);
    if (performance.now() - delArmed > 3500) { delArmed = performance.now(); return say(`Supprimer « ${v.name} » ? Appuie encore sur ✕.`); }
    delArmed = 0;
    try {
      const j = await (await call('/delete', { id: v.id })).json();
      S.voices = j.voices.map(x => ({ id: x.id, name: x.id === 'a13' ? 'Sa voix (A13)' : x.name }));
      S.vi = 0; changed(); say(`Voix « ${v.name} » supprimée.`);
    } catch (e) { say(e.message, true); }
  }, { size: .7 });
  row(L.G, .0, [[-.2, .1, '−', () => { S.age = Math.max(6, S.age - 1); changed(); }], [.2, .1, '+', () => { S.age = Math.min(70, S.age + 1); changed(); }]]);
  const ageKey = makeKey(L.G, 0, .0, .26, .09, '17 ans', () => {}, { size: .7 });
  row(L.G, -.19, [[-.2, .1, '◀', () => { S.style = (S.style + STYLES.length - 1) % STYLES.length; changed(); }], [.2, .1, '▶', () => { S.style = (S.style + 1) % STYLES.length; changed(); }]]);
  const styleKey = makeKey(L.G, 0, -.19, .26, .09, 'Douce', () => { S.style = (S.style + 1) % STYLES.length; changed(); }, { size: .7 });
  row(Rt.G, .25, [[-.2, .1, '◀', () => setLang(-1)], [.2, .1, '▶', () => setLang(1)]]);
  const langKey = makeKey(Rt.G, 0, .25, .26, .09, 'Français', () => setLang(1), { size: .6 });
  /* The phrase stays as typed. When it is not in the chosen language, its
     translation (made on the Mac mini) shows under it, and that is what she says. */
  let pendingTr = null, trTimer = null;
  S.tr = { key: '', text: '', same: true, wait: false };
  const trKey = () => LANGS[S.lang].id + '|' + S.text.trim();
  async function doTr() {
    const key = trKey(), text = S.text.trim();
    if (key === S.tr.key) return;
    if (!text) { S.tr = { key, text: '', same: true, wait: false }; return drawScreen(); }
    S.tr.wait = true; drawScreen();
    try {
      const j = await (await call('/translate', { text })).json();
      if (key !== trKey()) return;
      S.tr = { key, text: j.text || '', same: !!j.same, wait: false };
    } catch (e) { S.tr = { key: '', text: '', same: true, wait: false }; say('La traduction a échoué : ' + e.message, true); }
    drawScreen();
  }
  function translateNow() { clearTimeout(trTimer); pendingTr = doTr().finally(() => { pendingTr = null; }); return pendingTr; }
  const translateSoon = () => { clearTimeout(trTimer); trTimer = setTimeout(translateNow, 900); };
  function setLang(d) {
    S.lang = (S.lang + d + LANGS.length) % LANGS.length; store.set('voix_lang', LANGS[S.lang].id);
    changed(); translateNow();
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
    const dl = v.id === 'a13' || v.id === 'new' ? '' : (delArmed ? 'Sûr ?' : '✕');
    if (delKey.userData.label !== dl) { delKey.userData.accent = !!delArmed; drawKey(delKey, dl); }
    delKey.visible = !!dl;
    if (delArmed && performance.now() - delArmed > 3500) delArmed = 0;
    const a = `${S.age} ans`; if (ageKey.userData.label !== a) drawKey(ageKey, a);
    const st = STYLES[S.style][1]; if (styleKey.userData.label !== st) drawKey(styleKey, st);
    const sp = '×' + S.speed.toFixed(2); if (speedKey.userData.label !== sp) drawKey(speedKey, sp);
    const pt = (S.pitch > 0 ? '+' : '') + S.pitch; if (pitchKey.userData.label !== pt) drawKey(pitchKey, pt);
    const sv = S.mode === 'name' ? '✓ Garder sous ce nom' : '💾 Sauver la voix';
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
  /* her voice as it is made: raw 16-bit PCM read as it arrives and played
     back to back at her speed, so she starts within a moment */
  const STREAM = { ac: null, sources: [] };
  /* iPhone: play even with the silent switch on (Safari 17+), and start a fresh
     sound context when iOS has suspended or interrupted the old one */
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (_) {}
  function streamCtx() {
    const a = STREAM.ac;
    if (a && (a.state === 'closed' || a.state === 'interrupted')) { try { a.close(); } catch (_) {} STREAM.ac = null; }
    if (!STREAM.ac) STREAM.ac = new (window.AudioContext || window.webkitAudioContext)();
    if (STREAM.ac.state !== 'running') STREAM.ac.resume().catch(() => {});
    return STREAM.ac;
  }
  function streamStop() { for (const s of STREAM.sources) { try { s.stop(); } catch (_) {} } STREAM.sources = []; }
  async function playStream(resp, onFirst) {
    const rate = +resp.headers.get('X-Rate') || 1, sr = +resp.headers.get('X-Sample-Rate') || 24000;
    const ctx = streamCtx(), reader = resp.body.getReader(), all = [];
    let left = null, pend = [], pendLen = 0, t = 0, first = true;
    const flush = force => {
      if (!pendLen || (!force && pendLen < sr * 0.2)) return;
      const f = new Float32Array(pendLen); let o = 0;
      for (const p of pend) { f.set(p, o); o += p.length; }
      pend = []; pendLen = 0;
      const buf = ctx.createBuffer(1, f.length, sr); buf.copyToChannel(f, 0);
      const src = ctx.createBufferSource(); src.buffer = buf; src.playbackRate.value = rate; src.connect(ctx.destination);
      t = Math.max(t, ctx.currentTime + 0.05); src.start(t); t += f.length / sr / rate;
      STREAM.sources.push(src);
      if (first) { first = false; if (onFirst) onFirst(); }
    };
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      let b = value;
      if (left) { const m = new Uint8Array(left.length + b.length); m.set(left); m.set(b, left.length); b = m; left = null; }
      const n = b.length >> 1;
      if (b.length & 1) left = b.slice(b.length - 1);
      const i16 = new Int16Array(b.buffer.slice(b.byteOffset, b.byteOffset + n * 2)), f = new Float32Array(n);
      for (let i = 0; i < n; i++) f[i] = i16[i] / 32768;
      pend.push(f); pendLen += n; all.push(f); flush(false);
    }
    flush(true);
    return { all, sr, rate };
  }

  function body(extra) {
    const v = curVoice();
    return JSON.stringify(Object.assign({ voice: v.id, age: S.age, style: STYLES[S.style][0], seed: S.seed,
      speed: S.speed, pitch: S.pitch, take: S.take, lang: LANGS[S.lang].id }, extra));
  }
  async function call(path, extra) {
    let r;
    try { r = await fetch(S.srv.replace(/\/+$/, '') + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: body(extra) }); }
    catch (_) { throw new Error('Le Mac mini ne répond pas. studio.py tourne-t-il ?'); }
    if (!r.ok) { let m = 'Erreur ' + r.status; try { m = (await r.json()).error || m; } catch (_) {} throw new Error(m); }
    return r;
  }
  const say = (t, err) => { S.status = (err ? '!' : '') + t; drawScreen(); };
  async function loadVoices() {
    try {
      const j = await (await call('/voices')).json();
      const keep = curVoice().id;
      S.voices = j.voices.map(v => ({ id: v.id, name: v.id === 'a13' ? 'Sa voix (A13)' : v.name }));
      S.vi = Math.max(0, voiceList().findIndex(v => v.id === keep));
      say('Connecté au Mac mini.');
    } catch (e) { say(e.message, true); }
  }
  async function listen() {
    if (S.busy) return;
    if (trKey() !== S.tr.key) translateNow();   /* never read the phrase before its translation */
    if (pendingTr) { say('J’attends la traduction…'); await pendingTr; }
    const spoken = S.tr.key === trKey() && !S.tr.same && S.tr.text ? S.tr.text : S.text;
    if (!S.text.trim()) return say('Écris une phrase.', true);
    streamCtx(); streamStop();
    S.busy = true; say(curVoice().id === 'new' ? 'Je crée la voix, puis elle parle…' : 'Elle commence…');
    const t0 = performance.now();
    let firstAt = 0;
    try {
      const r = await call('/say', { text: spoken, stream: true });
      await playStream(r, () => { firstAt = performance.now(); say(`Elle parle (premier son en ${((firstAt - t0) / 1000).toFixed(1)} s).`); });
      say(firstAt ? `Premier son en ${((firstAt - t0) / 1000).toFixed(1)} s. Encore pour une autre prise.` : 'Je n’ai rien reçu.', !firstAt);
      S.take++;
    } catch (e) { say(e.message, true); }
    S.busy = false;
  }
  async function saveFlow() {
    if (S.mode !== 'name') { S.mode = 'name'; S.name = ''; return say('Tape un nom pour cette voix, puis ✓.'); }
    if (!S.name.trim()) return say('Donne un nom à la voix.', true);
    const baking = Math.abs(S.pitch) >= 0.25;
    say(baking ? 'Je refais une voix propre à cette hauteur… (quelques secondes)' : 'Je sauve…');
    try {
      const j = await (await call('/save', { name: S.name.trim() })).json();
      S.voices = j.voices.map(v => ({ id: v.id, name: v.id === 'a13' ? 'Sa voix (A13)' : v.name }));
      S.vi = Math.max(0, voiceList().findIndex(v => v.id === j.id));
      S.speed = 1; S.pitch = 0; S.mode = 'phrase';
      say(`Voix « ${S.name.trim()} » gardée${baking ? ', refaite à sa hauteur, sans artefacts' : ''}.`);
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
      const j = await (await call('/listen', { wav: wavBase64(rec.bufs, rec.sr), translate: false })).json();
      if (!j.text) return say('Je n’ai rien entendu.', true);
      if (S.mode === 'name') S.name = j.text.slice(0, 30); else { S.text = j.text.slice(0, 300); S.take = 1; translateNow(); }
      say('Voilà. Appuie sur Écouter.');
    } catch (e) { say(e.message, true); }
  }

  S.status = 'Je me connecte au Mac mini…';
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
    arm: async () => { await loadVoices(); translateNow(); },
    allOff: () => { streamStop(); if (rec.on) { rec.on = false; clearTimeout(rec.timer); try { rec.node.disconnect(); rec.stream.getTracks().forEach(t => t.stop()); rec.ctx.close(); } catch (_) {} micKey.userData.accent = false; drawKey(micKey, '🎤 Dicter'); } },
    start: { x: 0, z: 0, yaw: 0 },
    floor: { w: 4.4, d: 4.4, margin: .4 },
    /* for a test */
    _state: S, _keys: keys, _type: s => { for (const ch of s) type(ch); }, _listen: listen, _save: saveFlow,
  };
}
