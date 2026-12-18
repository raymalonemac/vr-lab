import { block } from './soft.js';
/* Le livre à colorier — a giant colouring book, just for fun.

   Not a game: no score, no stars. A big book on a stand opens in front of
   her; the left page holds the paint pots and the tools, the right page is
   the picture. Twenty Christmas pictures. Paint goes on only while the
   trigger (or the mouse button, or a finger) is held. The bucket fills a
   shape inside its lines; the brushes paint freely; the eraser takes paint
   off; special pots are gold, silver, rainbow and glitter.

   Every page is kept, per child, in this browser's own database, so when
   she comes back her pictures are as she left them. Each page has its own
   bin to start it again (touch it twice). */

const PW = 768, PH = 1000;   /* a page, in pixels */

export function makeColoring(THREE, { group, camera, sfx, burst, say, player, onExit }) {
  const root = new THREE.Group(); root.position.set(0, 0, -1.55); root.visible = false; group.add(root);
  const show = (m, on) => { m.visible = on; if (on) m.layers.enable(0); else m.layers.disable(0); };

  /* ---------------- the book and its stand ---------------- */
  const wood = new THREE.MeshStandardMaterial({ color: 0xc9a06a, roughness: .55 });
  /* the legs stand behind the book, not through it */
  [-0.7, .7].forEach(x => { const leg = new THREE.Mesh(new THREE.CylinderGeometry(.03, .035, 1.3, 10), wood); leg.position.set(x, .6, -.24); leg.rotation.x = .1; root.add(leg); });
  const back = new THREE.Mesh(new THREE.CylinderGeometry(.03, .035, 1.45, 10), wood); back.position.set(0, .66, -.45); back.rotation.x = -.35; root.add(back);
  const ledge = new THREE.Mesh(block(THREE, 2.05, .05, .3), wood); ledge.position.set(0, .7, -.06); root.add(ledge);
  const book = new THREE.Group(); book.position.set(0, 1.33, -.05); book.rotation.x = -.18; root.add(book);
  const coverMat = new THREE.MeshStandardMaterial({ color: 0xc2185b, roughness: .45 });
  const board = new THREE.Mesh(block(THREE, 2.0, 1.28, .03), coverMat); board.position.z = -.02; book.add(board);
  const spine = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, 1.28, 12), new THREE.MeshStandardMaterial({ color: 0x9d1450, roughness: .4 })); spine.position.z = 0; book.add(spine);
  const tex = (w, h) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return { cv, c: cv.getContext('2d'), t }; };
  /* left page: plain paper under the buttons; right page: the picture */
  const leftT = tex(512, 666);
  { const c = leftT.c; c.fillStyle = '#fffaf2'; c.fillRect(0, 0, 512, 666); c.fillStyle = '#c2185b'; c.font = '700 40px "Andika", "Comic Sans MS", sans-serif'; c.textAlign = 'center'; c.fillText('Mes couleurs', 256, 58); c.fillStyle = '#8a4fb5'; c.font = '600 30px "Andika", "Comic Sans MS", sans-serif'; c.fillText('Mes outils', 256, 392); leftT.t.needsUpdate = true; }
  const leftPage = new THREE.Mesh(new THREE.PlaneGeometry(.96, 1.25), new THREE.MeshBasicMaterial({ map: leftT.t, toneMapped: false }));
  leftPage.position.set(-.5, 0, .003); book.add(leftPage);
  const pageT = tex(PW, PH);
  const rightPage = new THREE.Mesh(new THREE.PlaneGeometry(.96, 1.25), new THREE.MeshBasicMaterial({ map: pageT.t, toneMapped: false }));
  rightPage.position.set(.5, 0, .003); book.add(rightPage);
  /* the front cover, hinged at the spine; it swings open when the book opens */
  const hinge = new THREE.Group(); book.add(hinge);
  const coverT = tex(512, 666);
  { const c = coverT.c; const g = c.createLinearGradient(0, 0, 512, 666); g.addColorStop(0, '#e0457b'); g.addColorStop(1, '#9d1450'); c.fillStyle = g; c.fillRect(0, 0, 512, 666);
    c.strokeStyle = '#ffd36e'; c.lineWidth = 10; c.strokeRect(24, 24, 464, 618);
    c.fillStyle = '#fff6dc'; c.textAlign = 'center'; c.font = '700 52px "Andika", "Comic Sans MS", sans-serif'; c.fillText('Mon livre', 256, 200); c.fillText('à colorier', 256, 262);
    c.font = '150px serif'; c.fillText('🎄', 256, 470); c.font = '600 30px "Andika", "Comic Sans MS", sans-serif'; c.fillText('20 images de Noël', 256, 590); coverT.t.needsUpdate = true; }
  const cover = new THREE.Mesh(block(THREE, .99, 1.28, .025), [coverMat, coverMat, coverMat, coverMat, new THREE.MeshStandardMaterial({ map: coverT.t, roughness: .4 }), coverMat]);
  cover.position.set(.5, 0, .016); hinge.add(cover);
  let coverOpen = 0, coverWant = 0;

  /* ---------------- the paint ---------------- */
  const PAINTS = [
    ['#ff4f9a', 'rose'], ['#ff8fc1', 'rose pâle'], ['#e0263c', 'rouge'], ['#ff8a3a', 'orange'],
    ['#ffd23a', 'jaune'], ['#7ed957', 'vert clair'], ['#1f8a4c', 'vert sapin'], ['#35c8d6', 'turquoise'],
    ['#2f6bff', 'bleu'], ['#9a5cff', 'violet'], ['#8b5a2b', 'brun'], ['#ffffff', 'blanc'],
    ['#2a2a2a', 'noir'], ['gold', 'or'], ['silver', 'argent'], ['rainbow', 'arc-en-ciel'],
    ['glitter', 'paillettes roses'], ['glitterb', 'paillettes bleues']
  ];
  let paint = '#ff4f9a', tool = 'fill';
  const TOOLS = [['fill', '🪣', 'remplir'], ['big', '🖌️', 'gros pinceau'], ['small', '🖍️', 'crayon fin'], ['erase', '🧽', 'gomme']];
  /* a colour as something canvas can paint with: plain, or a pattern */
  const tile = draw => { const cv = document.createElement('canvas'); cv.width = cv.height = 64; draw(cv.getContext('2d')); return cv; };
  const PATS = {
    gold: tile(c => { const g = c.createLinearGradient(0, 0, 64, 64); g.addColorStop(0, '#fff3b0'); g.addColorStop(.35, '#e6b422'); g.addColorStop(.6, '#b8860b'); g.addColorStop(1, '#ffe680'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); for (let i = 0; i < 30; i++) { c.fillStyle = 'rgba(255,255,230,.8)'; c.fillRect(Math.random() * 64, Math.random() * 64, 2, 2); } }),
    silver: tile(c => { const g = c.createLinearGradient(0, 0, 64, 64); g.addColorStop(0, '#ffffff'); g.addColorStop(.4, '#b8bcc6'); g.addColorStop(.7, '#8e939e'); g.addColorStop(1, '#eef0f5'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); for (let i = 0; i < 30; i++) { c.fillStyle = 'rgba(255,255,255,.9)'; c.fillRect(Math.random() * 64, Math.random() * 64, 2, 2); } }),
    glitter: tile(c => { c.fillStyle = '#ff6fb5'; c.fillRect(0, 0, 64, 64); for (let i = 0; i < 90; i++) { c.fillStyle = ['#fff', '#ffd1ea', '#ffe680'][i % 3]; c.fillRect(Math.random() * 64, Math.random() * 64, 2, 2); } }),
    glitterb: tile(c => { c.fillStyle = '#4aa8ff'; c.fillRect(0, 0, 64, 64); for (let i = 0; i < 90; i++) { c.fillStyle = ['#fff', '#cfe8ff', '#b8f0ff'][i % 3]; c.fillRect(Math.random() * 64, Math.random() * 64, 2, 2); } })
  };
  const styleFor = (c, col) => {
    if (col === 'rainbow') { const g = c.createLinearGradient(0, 0, PW, PH); ['#ff4f4f', '#ff9f3a', '#ffe14a', '#5ad16a', '#3ab0ff', '#7a5cff', '#ff4fd1'].forEach((k, i) => g.addColorStop(i / 6, k)); return g; }
    if (PATS[col]) return c.createPattern(PATS[col], 'repeat');
    return col;
  };
  const swatch = (col, size) => tile(c => { c.clearRect(0, 0, 64, 64); c.beginPath(); c.arc(32, 32, 28, 0, 7); c.fillStyle = col.startsWith('#') ? col : c.createPattern(PATS[col] || tile(cc => { const g = cc.createLinearGradient(0, 0, 64, 0); ['#ff4f4f', '#ffe14a', '#5ad16a', '#3ab0ff', '#ff4fd1'].forEach((k, i) => g.addColorStop(i / 4, k)); cc.fillStyle = g; cc.fillRect(0, 0, 64, 64); }), 'repeat'); c.fill(); c.lineWidth = 3; c.strokeStyle = 'rgba(0,0,0,.25)'; c.stroke(); });

  /* ---------------- the buttons on the left page ---------------- */
  const buttons = [];
  function button(x, y, s, drawCv, on) {
    const t = new THREE.CanvasTexture(drawCv); t.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false, depthWrite: false }));
    m.position.set(x, y, .012); m.userData.onSelect = on; m.userData.hover = 0; m.userData.base = s;
    book.add(m); show(m, false); buttons.push(m); return m;
  }
  const pickRing = new THREE.Mesh(new THREE.RingGeometry(.05, .062, 32), new THREE.MeshBasicMaterial({ color: 0xc2185b, toneMapped: false })); pickRing.position.z = .014; book.add(pickRing);
  const toolRing = pickRing.clone(); toolRing.material = new THREE.MeshBasicMaterial({ color: 0x8a4fb5, toneMapped: false }); book.add(toolRing);
  PAINTS.forEach(([col, name], i) => {
    const r = Math.floor(i / 5), k = i % 5, x = -.86 + k * .17, y = .47 - r * .17;
    const b = button(x, y, .13, swatch(col), () => { paint = col; if (tool === 'erase') { tool = 'fill'; placeRings(); } placeRings(); sfx.tap(); say(name); });
    b.userData.col = col;
  });
  const emojiCv = (e, bg) => tile(c => { c.beginPath(); c.arc(32, 32, 30, 0, 7); c.fillStyle = bg || '#fff3fb'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#e9a8d6'; c.stroke(); c.font = '34px serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(e, 32, 35); });
  TOOLS.forEach(([id, e, name], i) => { const b = button(-.78 + i * .19, -.16, .15, emojiCv(e), () => { tool = id; placeRings(); sfx.tap(); say(name); }); b.userData.tool = id; });
  /* pages, the bin, and the way out */
  button(-.84, -.42, .14, emojiCv('◀️'), () => turn(-1));
  const pageLabel = tex(256, 96); const pageLabelMesh = new THREE.Mesh(new THREE.PlaneGeometry(.3, .11), new THREE.MeshBasicMaterial({ map: pageLabel.t, transparent: true, toneMapped: false })); pageLabelMesh.position.set(-.62, -.42, .012); book.add(pageLabelMesh);
  button(-.4, -.42, .14, emojiCv('▶️'), () => turn(1));
  let binArmed = 0;
  const bin = button(-.2, -.42, .14, emojiCv('🗑️'), () => {
    if (binArmed > 0) { binArmed = 0; resetPage(); sfx.bad(); say('Page effacée. On recommence !'); }
    else { binArmed = 2.5; sfx.tap(); say('Touche encore la poubelle pour effacer cette page.'); }
  });
  button(-.84, -.57, .12, emojiCv('🏠', '#efe6ff'), () => onExit && onExit());
  function placeRings() {
    const pb = buttons.find(b => b.userData.col === paint), tb = buttons.find(b => b.userData.tool === tool);
    if (pb) pickRing.position.set(pb.position.x, pb.position.y, .014); pickRing.visible = !!pb && tool !== 'erase';
    if (tb) { toolRing.position.set(tb.position.x, tb.position.y, .014); toolRing.scale.setScalar(1.25); }
  }

  /* ---------------- the twenty pictures ---------------- */
  const PAGES = makePages();
  const lineCv = document.createElement('canvas'); lineCv.width = PW; lineCv.height = PH;
  const paintCv = document.createElement('canvas'); paintCv.width = PW; paintCv.height = PH;
  const lc = lineCv.getContext('2d'), pc = paintCv.getContext('2d');
  let page = 0, lineMask = null, dirty = true;
  function drawLines() {
    lc.clearRect(0, 0, PW, PH);
    lc.save(); lc.strokeStyle = '#2a2230'; lc.fillStyle = '#2a2230'; lc.lineWidth = 9; lc.lineJoin = lc.lineCap = 'round';
    PAGES[page][1](lc);
    lc.restore();
    lc.fillStyle = '#8a4fb5'; lc.font = '600 40px "Andika", "Comic Sans MS", sans-serif'; lc.textAlign = 'center'; lc.fillText(PAGES[page][0], PW / 2, PH - 34);
    const d = lc.getImageData(0, 0, PW, PH).data; lineMask = new Uint8Array(PW * PH);
    for (let i = 0; i < PW * PH; i++) lineMask[i] = d[i * 4 + 3] > 90 ? 1 : 0;
  }
  function compose() {
    const c = pageT.c;
    c.fillStyle = '#fffdf8'; c.fillRect(0, 0, PW, PH);
    c.drawImage(paintCv, 0, 0); c.drawImage(lineCv, 0, 0);
    pageT.t.needsUpdate = true;
    const l = pageLabel.c; l.clearRect(0, 0, 256, 96); l.fillStyle = '#5b2a86'; l.font = '700 44px "Andika", "Comic Sans MS", sans-serif'; l.textAlign = 'center'; l.textBaseline = 'middle'; l.fillText(`${page + 1} / ${PAGES.length}`, 128, 50); pageLabel.t.needsUpdate = true;
  }

  /* bucket: fill the shape under the point, inside its lines */
  function fillAt(x, y) {
    x |= 0; y |= 0; if (x < 0 || y < 0 || x >= PW || y >= PH || lineMask[y * PW + x]) return;
    const img = pc.getImageData(0, 0, PW, PH), d = img.data, seed = (y * PW + x) * 4;
    const sr = d[seed], sg = d[seed + 1], sb = d[seed + 2], sa = d[seed + 3];
    const same = i => !lineMask[i] && Math.abs(d[i * 4] - sr) < 40 && Math.abs(d[i * 4 + 1] - sg) < 40 && Math.abs(d[i * 4 + 2] - sb) < 40 && Math.abs(d[i * 4 + 3] - sa) < 60;
    const mask = new Uint8Array(PW * PH), stack = [y * PW + x];
    let n = 0;
    while (stack.length) {
      let i = stack.pop(); const row = Math.floor(i / PW);
      while (i % PW > 0 && !mask[i - 1] && same(i - 1)) i--;
      let up = false, dn = false;
      while (Math.floor(i / PW) === row && !mask[i] && same(i)) {
        mask[i] = 1; n++;
        if (row > 0) { const u = i - PW; if (!mask[u] && same(u)) { if (!up) { stack.push(u); up = true; } } else up = false; }
        if (row < PH - 1) { const v = i + PW; if (!mask[v] && same(v)) { if (!dn) { stack.push(v); dn = true; } } else dn = false; }
        i++;
      }
    }
    if (!n) return;
    /* grow the shape a pixel under its lines so no white halo shows at the edge */
    const grow = new Uint8Array(mask);
    for (let i = PW; i < PW * PH - PW; i++) if (!mask[i] && lineMask[i] && (mask[i - 1] || mask[i + 1] || mask[i - PW] || mask[i + PW])) grow[i] = 1;
    const fillCv = document.createElement('canvas'); fillCv.width = PW; fillCv.height = PH; const fc = fillCv.getContext('2d');
    fc.fillStyle = styleFor(fc, paint); fc.fillRect(0, 0, PW, PH);
    const fd = fc.getImageData(0, 0, PW, PH).data;
    for (let i = 0; i < PW * PH; i++) if (grow[i]) { const k = i * 4; d[k] = fd[k]; d[k + 1] = fd[k + 1]; d[k + 2] = fd[k + 2]; d[k + 3] = 255; }
    pc.putImageData(img, 0, 0);
    sfx.ding(); saveSoon(); compose();
  }
  /* brushes: a stroke from the last point */
  let last = null;
  function brushTo(x, y) {
    const w = tool === 'big' ? 34 : tool === 'small' ? 11 : 40;
    pc.save();
    pc.globalCompositeOperation = tool === 'erase' ? 'destination-out' : 'source-over';
    pc.strokeStyle = styleFor(pc, tool === 'erase' ? '#000' : paint); pc.lineWidth = w; pc.lineCap = pc.lineJoin = 'round';
    pc.beginPath(); if (last) pc.moveTo(last.x, last.y); else pc.moveTo(x - .1, y); pc.lineTo(x, y); pc.stroke();
    pc.restore();
    last = { x, y };
    dirty = true;
  }

  /* ---------------- keeping her pages ---------------- */
  let dbp = null;
  const db = () => dbp || (dbp = new Promise((ok, no) => { try { const r = indexedDB.open('pluuume-vr', 1); r.onupgradeneeded = () => r.result.createObjectStore('coloring'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); } catch (e) { no(e); } }));
  const key = () => `${player() || 'invitée'}|${page}`;
  function savePage() {
    const k = key();
    paintCv.toBlob(b => { db().then(d => { const tx = d.transaction('coloring', 'readwrite'); tx.objectStore('coloring').put(b, k); }).catch(() => {}); }, 'image/png');
  }
  let saveT = 0;
  const saveSoon = () => { clearTimeout(saveT); saveT = setTimeout(savePage, 700); };
  function loadPage() {
    pc.clearRect(0, 0, PW, PH); drawLines(); compose();
    const k = key();
    db().then(d => new Promise(ok => { const r = d.transaction('coloring').objectStore('coloring').get(k); r.onsuccess = () => ok(r.result); r.onerror = () => ok(null); }))
      .then(b => { if (!b || key() !== k) return; const img = new Image(); img.onload = () => { pc.drawImage(img, 0, 0); compose(); URL.revokeObjectURL(img.src); }; img.src = URL.createObjectURL(b); })
      .catch(() => {});
  }
  function resetPage() { pc.clearRect(0, 0, PW, PH); compose(); savePage(); burst(rightPage.getWorldPosition(new THREE.Vector3()), 40); }
  function turn(d) { clearTimeout(saveT); savePage(); page = (page + d + PAGES.length) % PAGES.length; binArmed = 0; sfx.tap(); loadPage(); say(PAGES[page][0]); }

  /* ---------------- open, close, each frame ---------------- */
  let isOpen = false, wasHeld = false;
  function open() {
    isOpen = true; root.visible = true; coverWant = 1; coverOpen = 0;
    buttons.forEach(b => show(b, true)); placeRings(); loadPage();
    say('Voici ton livre à colorier ! Choisis une couleur, puis appuie pour colorier. Le seau remplit une forme d’un coup.');
  }
  function close() { if (!isOpen) return; clearTimeout(saveT); savePage(); isOpen = false; root.visible = false; buttons.forEach(b => show(b, false)); }
  const _v = new THREE.Vector3();
  function update(t, dt, hovered, ray, held) {
    if (!isOpen) return;
    coverOpen = Math.min(1, coverOpen + dt * .9);
    const e = coverOpen * coverOpen * (3 - 2 * coverOpen);
    hinge.rotation.y = -Math.PI * e;
    /* once it lies open it would sit over the paint pots: it goes away */
    cover.visible = coverOpen < .97;
    binArmed = Math.max(0, binArmed - dt);
    bin.scale.setScalar(binArmed > 0 ? 1.15 + .1 * Math.sin(t * 12) : 1);
    buttons.forEach(b => { b.userData.hover += ((hovered === b ? 1 : 0) - b.userData.hover) * Math.min(1, dt * 12); if (b !== bin || !binArmed) b.scale.setScalar(1 + b.userData.hover * .18); });
    /* paint: only while held, only on the right page */
    const h = ray && held && coverOpen > .9 ? ray.intersectObject(rightPage, false)[0] : null;
    if (h) {
      const l = rightPage.worldToLocal(h.point.clone());
      const x = (l.x / .96 + .5) * PW, y = (.5 - l.y / 1.25) * PH;
      if (tool === 'fill') { if (!wasHeld) fillAt(x, y); }
      else { brushTo(x, y); if (Math.random() < .3) burst(h.point, 1); }
    } else if (last) { last = null; saveSoon(); }
    if (!held) last = null;
    wasHeld = !!held && !!h;
    if (dirty) { compose(); dirty = false; }
  }
  const drawsAt = ray => !!(isOpen && coverOpen > .9 && ray && ray.intersectObject(rightPage, false)[0]);
  return { open, close, update, drawsAt, get isOpen() { return isOpen; }, pickables: [...buttons], root };
}

/* ---------------- the pictures: Christmas line drawings ---------------- */
function makePages() {
  const C = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.stroke(); };
  const E = (c, x, y, rx, ry, rot = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); c.stroke(); };
  const P = (c, pts, close = true) => { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); if (close) c.closePath(); c.stroke(); };
  const L = (c, x1, y1, x2, y2) => { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); };
  const D = (c, x, y, r = 9) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
  const S = (c, x, y, r1, r2, n = 5, rot = -Math.PI / 2) => { const pts = []; for (let i = 0; i < n * 2; i++) { const a = rot + i * Math.PI / n, r = i % 2 ? r2 : r1; pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); } P(c, pts); };
  const R = (c, x, y, w, h, r = 0) => { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); c.stroke(); };
  const H = (c, x, y, s) => { c.beginPath(); c.moveTo(x, y + s * .35); c.bezierCurveTo(x - s, y - s * .35, x - s * .45, y - s, x, y - s * .45); c.bezierCurveTo(x + s * .45, y - s, x + s, y - s * .35, x, y + s * .35); c.stroke(); };
  const holly = (c, x, y, s = 1) => { [[-1, -.3], [1, -.3]].forEach(([d]) => { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + d * 40 * s, y - 34 * s, x + d * 80 * s, y - 8 * s); c.quadraticCurveTo(x + d * 42 * s, y + 18 * s, x, y); c.stroke(); }); C(c, x - 10 * s, y + 8 * s, 12 * s); C(c, x + 12 * s, y + 10 * s, 12 * s); C(c, x, y - 8 * s, 12 * s); };
  return [
    ['Le sapin', c => {
      P(c, [[384, 110], [250, 330], [310, 330], [200, 540], [280, 540], [150, 760], [618, 760], [488, 540], [568, 540], [458, 330], [518, 330]]);
      R(c, 340, 760, 88, 90, 6); S(c, 384, 100, 52, 22);
      [[330, 420], [440, 470], [300, 620], [400, 650], [500, 660], [260, 700], [380, 300]].forEach(([x, y]) => C(c, x, y, 22));
      c.beginPath(); c.moveTo(270, 500); c.quadraticCurveTo(384, 560, 500, 490); c.stroke();
      c.beginPath(); c.moveTo(215, 700); c.quadraticCurveTo(384, 760, 555, 690); c.stroke();
    }],
    ['Le bonhomme de neige', c => {
      C(c, 384, 690, 170); C(c, 384, 430, 125); C(c, 384, 240, 92);
      R(c, 304, 90, 160, 80, 8); L(c, 270, 170, 498, 170);
      D(c, 350, 225); D(c, 418, 225); P(c, [[384, 250], [450, 268], [384, 276]]);
      [[384, 400], [384, 460], [384, 640], [384, 720]].forEach(([x, y]) => C(c, x, y, 14));
      c.beginPath(); c.moveTo(290, 320); c.quadraticCurveTo(384, 350, 478, 320); c.lineTo(470, 350); c.quadraticCurveTo(384, 380, 298, 350); c.closePath(); c.stroke();
      P(c, [[440, 350], [470, 450], [430, 455], [418, 360]]);
      L(c, 262, 420, 140, 330); L(c, 160, 345, 130, 300); L(c, 506, 420, 630, 330); L(c, 610, 345, 640, 300);
    }],
    ['Le cadeau', c => {
      R(c, 170, 400, 428, 420, 10); R(c, 140, 320, 488, 90, 10);
      L(c, 360, 320, 360, 820); L(c, 408, 320, 408, 820);
      E(c, 320, 270, 70, 42, -.4); E(c, 448, 270, 70, 42, .4); C(c, 384, 300, 26);
      [[230, 480], [530, 500], [250, 700], [520, 720], [300, 600], [470, 620]].forEach(([x, y]) => S(c, x, y, 26, 11));
    }],
    ['Les étoiles', c => { S(c, 384, 450, 260, 110); S(c, 384, 450, 120, 52); S(c, 150, 180, 60, 26); S(c, 620, 200, 70, 30); S(c, 140, 780, 66, 28); S(c, 630, 790, 56, 24); }],
    ['Les clochettes', c => {
      const bell = (x, y, s) => { c.beginPath(); c.moveTo(x - 30 * s, y); c.bezierCurveTo(x - 40 * s, y + 120 * s, x - 110 * s, y + 190 * s, x - 130 * s, y + 230 * s); c.lineTo(x + 130 * s, y + 230 * s); c.bezierCurveTo(x + 110 * s, y + 190 * s, x + 40 * s, y + 120 * s, x + 30 * s, y); c.closePath(); c.stroke(); C(c, x, y + 255 * s, 26 * s); L(c, x - 130 * s, y + 200 * s, x + 130 * s, y + 200 * s); };
      bell(270, 300, 1); bell(500, 330, .95);
      E(c, 330, 250, 80, 40, -.3); E(c, 450, 250, 80, 40, .3); C(c, 390, 260, 26); holly(390, 200, 1);
    }],
    ['Le sucre d’orge', c => {
      c.lineWidth = 9; c.beginPath(); c.moveTo(310, 860); c.lineTo(310, 330); c.arc(410, 330, 100, Math.PI, 0); c.lineTo(510, 420); c.lineTo(450, 420); c.lineTo(450, 330); c.arc(410, 330, 40, 0, Math.PI, true); c.lineTo(370, 860); c.closePath(); c.stroke();
      for (let y = 380; y < 860; y += 70) L(c, 310, y + 30, 370, y);
      E(c, 300, 560, 70, 36, -.5); E(c, 400, 560, 70, 36, .5); C(c, 350, 570, 22);
    }],
    ['La chaussette', c => {
      c.beginPath(); c.moveTo(270, 240); c.lineTo(470, 240); c.lineTo(470, 600); c.quadraticCurveTo(470, 660, 560, 700); c.quadraticCurveTo(640, 740, 610, 820); c.quadraticCurveTo(580, 880, 470, 860); c.lineTo(330, 820); c.quadraticCurveTo(250, 790, 270, 700); c.closePath(); c.stroke();
      R(c, 240, 150, 260, 110, 30); c.beginPath(); c.moveTo(520, 860); c.quadraticCurveTo(600, 830, 600, 760); c.stroke(); L(c, 270, 650, 330, 690);
      holly(370, 450, 1.1); S(c, 330, 560, 26, 11); S(c, 420, 600, 22, 9);
    }],
    ['La boule de Noël', c => {
      C(c, 384, 520, 250); R(c, 330, 230, 108, 60, 10); C(c, 384, 200, 30);
      c.beginPath(); for (let x = 140; x <= 628; x += 40) c.lineTo(x, 470 + ((x / 40) % 2 ? -30 : 30)); c.stroke();
      c.beginPath(); for (let x = 150; x <= 620; x += 40) c.lineTo(x, 600 + ((x / 40) % 2 ? 30 : -30)); c.stroke();
      [[280, 380], [384, 350], [490, 380], [300, 700], [470, 700], [384, 740]].forEach(([x, y]) => C(c, x, y, 16));
      S(c, 384, 535, 40, 17);
    }],
    ['Le bonhomme en pain d’épice', c => {
      c.beginPath(); c.arc(384, 230, 110, 0, Math.PI * 2); c.stroke();
      c.beginPath(); c.moveTo(310, 330); c.quadraticCurveTo(180, 340, 150, 420); c.quadraticCurveTo(140, 480, 200, 480); c.lineTo(300, 450); c.lineTo(290, 600); c.lineTo(220, 790); c.quadraticCurveTo(210, 860, 280, 860); c.lineTo(384, 690); c.lineTo(488, 860); c.quadraticCurveTo(558, 860, 548, 790); c.lineTo(478, 600); c.lineTo(468, 450); c.lineTo(568, 480); c.quadraticCurveTo(628, 480, 618, 420); c.quadraticCurveTo(588, 340, 458, 330); c.closePath(); c.stroke();
      D(c, 345, 210); D(c, 423, 210); c.beginPath(); c.arc(384, 255, 40, .2, Math.PI - .2); c.stroke();
      [[384, 420], [384, 500], [384, 580]].forEach(([x, y]) => C(c, x, y, 16));
      c.beginPath(); for (let i = 0; i < 6; i++) c.lineTo(165 + i * 8, 400 + (i % 2) * 20); c.stroke(); c.beginPath(); for (let i = 0; i < 6; i++) c.lineTo(560 + i * 8, 400 + (i % 2) * 20); c.stroke();
    }],
    ['Le renne', c => {
      E(c, 384, 520, 170, 210); E(c, 384, 690, 110, 80); D(c, 384, 640, 30);
      D(c, 320, 470, 14); D(c, 448, 470, 14); E(c, 200, 380, 70, 34, -.6); E(c, 568, 380, 70, 34, .6);
      const ant = s => { c.beginPath(); c.moveTo(384 + s * 70, 330); c.lineTo(384 + s * 150, 150); c.moveTo(384 + s * 120, 220); c.lineTo(384 + s * 220, 200); c.moveTo(384 + s * 140, 170); c.lineTo(384 + s * 110, 90); c.moveTo(384 + s * 180, 210); c.lineTo(384 + s * 230, 140); c.stroke(); };
      ant(-1); ant(1); c.beginPath(); c.arc(384, 720, 40, .3, Math.PI - .3); c.stroke();
    }],
    ['Le père Noël', c => {
      C(c, 384, 470, 150);
      c.beginPath(); c.moveTo(240, 480); for (let a = 0; a <= 10; a++) { const t = Math.PI * a / 10; c.quadraticCurveTo(384 - Math.cos(t - .15) * 190, 540 + Math.sin(t - .15) * 260, 384 - Math.cos(t) * 160, 520 + Math.sin(t) * 240); } c.stroke();
      c.beginPath(); c.moveTo(220, 380); c.quadraticCurveTo(384, 60, 560, 250); c.lineTo(600, 330); c.stroke(); C(c, 610, 350, 40);
      R(c, 200, 350, 370, 70, 35); D(c, 330, 460); D(c, 438, 460); C(c, 384, 510, 26);
      E(c, 330, 560, 60, 26, .2); E(c, 438, 560, 60, 26, -.2);
    }],
    ['La maison enneigée', c => {
      R(c, 170, 420, 428, 380, 6); P(c, [[130, 430], [384, 200], [638, 430]]);
      c.beginPath(); c.moveTo(130, 430); for (let x = 150; x <= 640; x += 50) c.quadraticCurveTo(x - 25, 470, x, 440); c.stroke();
      R(c, 330, 600, 110, 200, 50); D(c, 420, 700, 8);
      R(c, 210, 500, 90, 90, 6); L(c, 255, 500, 255, 590); L(c, 210, 545, 300, 545); R(c, 470, 500, 90, 90, 6); L(c, 515, 500, 515, 590); L(c, 470, 545, 560, 545);
      R(c, 470, 220, 60, 110, 4); [[500, 190], [530, 150], [500, 110]].forEach(([x, y], i) => C(c, x, y, 18 + i * 6));
      c.beginPath(); c.moveTo(60, 860); c.quadraticCurveTo(384, 790, 708, 860); c.stroke();
    }],
    ['Les bougies', c => {
      R(c, 210, 420, 100, 400, 10); R(c, 334, 330, 100, 490, 10); R(c, 458, 470, 100, 350, 10);
      [[260, 420], [384, 330], [508, 470]].forEach(([x, y]) => { c.beginPath(); c.moveTo(x, y - 10); c.quadraticCurveTo(x - 40, y - 70, x, y - 140); c.quadraticCurveTo(x + 40, y - 70, x, y - 10); c.stroke(); E(c, x, y - 55, 12, 26); });
      holly(384, 830, 1.3); L(c, 160, 840, 608, 840);
    }],
    ['Le flocon de neige', c => {
      for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; c.save(); c.translate(384, 470); c.rotate(a);
        L(c, 0, 0, 0, -320); L(c, 0, -120, -70, -190); L(c, 0, -120, 70, -190); L(c, 0, -220, -50, -270); L(c, 0, -220, 50, -270); S(c, 0, -330, 26, 11, 6, 0); c.restore(); }
      C(c, 384, 470, 60); S(c, 384, 470, 34, 15, 6, 0);
    }],
    ['Les mitaines', c => {
      const mit = (x, s) => { c.beginPath(); c.moveTo(x - 90 * s, 700); c.lineTo(x - 100 * s, 420); c.quadraticCurveTo(x - 100 * s, 270, x, 270); c.quadraticCurveTo(x + 100 * s, 270, x + 95 * s, 420); c.lineTo(x + 90 * s, 700); c.closePath(); c.stroke();
        c.beginPath(); c.moveTo(x - 98 * s, 470); c.quadraticCurveTo(x - 190 * s, 450, x - 170 * s, 380); c.quadraticCurveTo(x - 150 * s, 330, x - 100 * s, 380); c.stroke();
        R(c, x - 105, 690, 210, 90, 20); H(c, x, 470, 60); };
      mit(230, 1); mit(540, -1);
      c.beginPath(); c.moveTo(230, 780); c.bezierCurveTo(260, 900, 510, 900, 540, 780); c.stroke();
    }],
    ['La couronne', c => {
      C(c, 384, 470, 270); C(c, 384, 470, 150);
      for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; E(c, 384 + Math.cos(a) * 210, 470 + Math.sin(a) * 210, 48, 22, a + Math.PI / 2); }
      E(c, 320, 740, 70, 40, .4); E(c, 448, 740, 70, 40, -.4); C(c, 384, 730, 26); P(c, [[360, 750], [320, 860], [360, 840], [380, 760]], true); P(c, [[408, 750], [448, 860], [408, 840], [388, 760]], true);
      [[300, 270], [470, 280], [190, 470], [580, 470]].forEach(([x, y]) => C(c, x, y, 16));
    }],
    ['Le pingouin', c => {
      E(c, 384, 560, 200, 280); E(c, 384, 600, 130, 210); C(c, 384, 300, 120);
      D(c, 340, 290, 12); D(c, 428, 290, 12); P(c, [[360, 330], [408, 330], [384, 370]]);
      E(c, 300, 850, 70, 26); E(c, 468, 850, 70, 26);
      E(c, 175, 560, 40, 130, .3); E(c, 593, 560, 40, 130, -.3);
      R(c, 270, 380, 228, 50, 25); R(c, 400, 420, 50, 120, 10);
      c.beginPath(); c.moveTo(280, 210); c.quadraticCurveTo(384, 60, 500, 220); c.stroke(); C(c, 384, 110, 24);
    }],
    ['La tasse ours polaire', c => {
      c.beginPath(); c.moveTo(170, 300); c.lineTo(170, 640); c.quadraticCurveTo(170, 820, 384, 820); c.quadraticCurveTo(598, 820, 598, 640); c.lineTo(598, 300); c.stroke();
      E(c, 384, 300, 214, 40);
      c.beginPath(); c.arc(225, 285, 36, Math.PI, 0); c.stroke(); c.beginPath(); c.arc(543, 285, 36, Math.PI, 0); c.stroke();
      D(c, 290, 430, 10); D(c, 478, 430, 10); C(c, 250, 500, 24); C(c, 518, 500, 24);
      E(c, 384, 510, 66, 90); D(c, 384, 460, 14); L(c, 384, 470, 384, 540);
      c.beginPath(); c.moveTo(170, 640); c.quadraticCurveTo(384, 700, 598, 640); c.lineTo(598, 700); c.quadraticCurveTo(384, 760, 170, 700); c.closePath(); c.stroke();
      for (let x = 200; x < 590; x += 40) L(c, x, 660 + Math.sin(x) * 4, x, 710);
      c.beginPath(); c.moveTo(598, 380); c.bezierCurveTo(720, 380, 720, 620, 598, 600); c.stroke(); c.beginPath(); c.moveTo(598, 420); c.bezierCurveTo(670, 430, 670, 570, 598, 560); c.stroke();
    }],
    ['Salem le chat', c => {
      c.beginPath(); c.moveTo(270, 860); c.quadraticCurveTo(220, 600, 300, 470); c.lineTo(468, 470); c.quadraticCurveTo(548, 600, 498, 860); c.closePath(); c.stroke();
      C(c, 384, 360, 130); P(c, [[290, 280], [280, 160], [350, 240]], false); P(c, [[478, 280], [488, 160], [418, 240]], false);
      E(c, 335, 350, 26, 18); E(c, 433, 350, 26, 18); D(c, 335, 350, 8); D(c, 433, 350, 8);
      P(c, [[372, 395], [396, 395], [384, 410]]); c.beginPath(); c.arc(370, 420, 14, 0, Math.PI); c.arc(398, 420, 14, 0, Math.PI); c.stroke();
      [[-1], [1]].forEach(([d]) => { L(c, 384 + d * 40, 410, 384 + d * 140, 390); L(c, 384 + d * 40, 420, 384 + d * 140, 430); });
      H(c, 384, 560, 50);
      c.beginPath(); c.moveTo(498, 820); c.bezierCurveTo(640, 820, 680, 640, 600, 600); c.stroke();
      c.beginPath(); c.moveTo(270, 250); c.quadraticCurveTo(384, 70, 520, 200); c.lineTo(560, 290); c.stroke(); C(c, 572, 305, 28); R(c, 250, 240, 268, 44, 22);
    }],
    ['Pluuume', c => {
      E(c, 384, 640, 190, 230); E(c, 384, 660, 120, 160); C(c, 384, 330, 170); E(c, 384, 350, 130, 105);
      E(c, 320, 330, 60, 40, -.35); E(c, 448, 330, 60, 40, .35); C(c, 320, 335, 28); C(c, 448, 335, 28); D(c, 320, 335, 12); D(c, 448, 335, 12);
      E(c, 384, 395, 26, 18); c.beginPath(); c.arc(384, 410, 34, .3, Math.PI - .3); c.stroke(); C(c, 290, 400, 18); C(c, 478, 400, 18);
      c.beginPath(); c.moveTo(540, 560); c.quadraticCurveTo(640, 500, 620, 400); c.stroke(); L(c, 620, 400, 650, 230); S(c, 655, 200, 50, 22);
      c.beginPath(); c.moveTo(228, 560); c.quadraticCurveTo(150, 650, 200, 740); c.stroke();
      E(c, 300, 860, 70, 30); E(c, 468, 860, 70, 30);
    }]
  ];
}
