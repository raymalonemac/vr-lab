/* The Mac mini's status page (raymalone.com/mini) on the lab wall, for Ray only.
   Shown when the name is Ray and Ray's code has been given: the relay checks
   that pass and lets the page's server answer it (no passkey needed in VR).
   The whole page is drawn on a tall canvas; the wall shows a window of it that
   scrolls with ▲ ▼, the thumbstick while pointing at it, or the mouse wheel.
   Buttons work like the page: press once, "Sûr ?", press again.

     const mini = makeMiniPanel({ THREE, parent, x, y, interactive, ray, click, pass, face, mono, accent, anisotropy })
     mini.update(dt, hovered, allowed)   every frame
     mini.scroll(px)                     positive = down                                         */

const SERVER = 'https://vrlab.raymalone.com/mini';
const W = 1280, VIEW = 720, PW = 2.4, PH = PW * VIEW / W;   /* 16:9 */

function rr(c, x, y, w, h, r) { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); }

export function makeMiniPanel({ THREE, parent, wall, x, y, interactive, ray, click, pass, face, mono, accent, anisotropy = 4, camera }) {
  /* the window: floats where you open it, faces you, drag it by its top bar,
     resize it by the corner grip, close it with ✕ */
  /* the look: a dark ops console — matte black, phosphor green, amber and red for trouble, all monospace */
  accent = '#38f59a'; face = mono;
  const g = new THREE.Group();
  g.visible = false;
  parent.add(g);
  let open = false;

  /* Dec 2026: no canvas until it is opened, and none once it is closed (ten megabytes, held by every visitor for a tool only Ray has) */
  const view = document.createElement('canvas'); view.width = view.height = 1;
  const page = document.createElement('canvas'); page.width = page.height = 1;
  const room = on => { if (on) { if (view.width !== W) { view.width = W; view.height = VIEW; } if (page.width !== W) page.width = W; } else { view.width = view.height = 1; page.width = page.height = 1; tex.dispose(); } };
  const tex = new THREE.CanvasTexture(view);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = anisotropy;
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, depthWrite: false }));
  screen.name = 'mini-panel';
  screen.renderOrder = 2;
  g.add(screen);

  /* ▲ ▼ keys on the right edge */
  const keyTex = up => {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const k = c.getContext('2d');
    k.beginPath(); k.arc(128, 128, 118, 0, 7); k.fillStyle = 'rgba(2,8,5,0.9)'; k.fill();
    k.lineWidth = 8; k.strokeStyle = accent; k.stroke();
    k.fillStyle = '#e8fff2'; k.beginPath();
    if (up) { k.moveTo(128, 70); k.lineTo(190, 160); k.lineTo(66, 160); } else { k.moveTo(128, 186); k.lineTo(190, 96); k.lineTo(66, 96); }
    k.closePath(); k.fill();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  };
  const keys = [];
  const mkKey = (up, ky) => {
    const m = new THREE.Mesh(new THREE.CircleGeometry(0.11, 40),
      new THREE.MeshBasicMaterial({ map: keyTex(up), transparent: true, toneMapped: false, depthWrite: false }));
    m.position.set(PW / 2 + 0.17, ky, 0.05); m.renderOrder = 3;
    m.userData.hover = 0; m.userData.press = 0;
    m.userData.onSelect = () => { m.userData.press = 1; click(); scroll(up ? -VIEW * 0.6 : VIEW * 0.6); };
    g.add(m); keys.push(m); return m;
  };
  mkKey(true, PH / 2 - 0.16); mkKey(false, -PH / 2 + 0.16);
  screen.userData.hover = 0;
  screen.userData.onSelect = () => {};

  /* top bar: the handle you move it by, with its title and ✕ */
  const BAR = 0.13;
  const barTex = (() => {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 60;
    const k = c.getContext('2d');
    rr(k, 2, 2, 1020, 56, 28); k.fillStyle = 'rgba(6,18,12,0.85)'; k.fill();
    k.lineWidth = 3; k.strokeStyle = accent; k.stroke();
    k.fillStyle = accent; k.font = '700 30px ' + mono; k.textBaseline = 'middle'; k.textAlign = 'left';
    try { k.letterSpacing = '6px'; } catch (_) {}
    k.fillText('MAC MINI', 34, 31);
    k.fillStyle = 'rgba(200,230,255,0.55)'; k.textAlign = 'center';
    for (let i = 0; i < 3; i++) k.fillRect(470 + i * 0, 0, 0, 0);
    k.font = '500 22px ' + mono; k.fillText('⇕ ⇔  tiens et bouge', 512, 31);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const bar = new THREE.Mesh(new THREE.PlaneGeometry(PW - 0.2, BAR * 0.6),
    new THREE.MeshBasicMaterial({ map: barTex, transparent: true, toneMapped: false, depthWrite: false }));
  bar.position.set(-0.1, PH / 2 + BAR * 0.45, 0.01); bar.renderOrder = 3; bar.name = 'mini-bar';
  bar.userData.onPress = rc => startDrag('move', rc);   /* taken on the press and held, not clicked */
  g.add(bar);
  const roundTex = draw => {
    const c = document.createElement('canvas'); c.width = c.height = 256; const k = c.getContext('2d');
    k.beginPath(); k.arc(128, 128, 118, 0, 7); k.fillStyle = 'rgba(2,8,5,0.9)'; k.fill(); k.lineWidth = 8; k.strokeStyle = accent; k.stroke();
    k.strokeStyle = '#e8fff2'; k.fillStyle = '#e8fff2'; k.lineWidth = 18; k.lineCap = 'round'; draw(k);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  };
  const closeKey = new THREE.Mesh(new THREE.CircleGeometry(0.075, 36), new THREE.MeshBasicMaterial({ map: roundTex(k => { k.beginPath(); k.moveTo(86, 86); k.lineTo(170, 170); k.moveTo(170, 86); k.lineTo(86, 170); k.stroke(); }), transparent: true, toneMapped: false, depthWrite: false }));
  closeKey.position.set(PW / 2 - 0.08, PH / 2 + BAR * 0.45, 0.03); closeKey.renderOrder = 3;
  closeKey.userData.hover = 0; closeKey.userData.press = 0;
  closeKey.userData.onSelect = () => { click(); setOpen(false); };
  g.add(closeKey); keys.push(closeKey);
  const grip = new THREE.Mesh(new THREE.CircleGeometry(0.075, 36), new THREE.MeshBasicMaterial({ map: roundTex(k => { k.beginPath(); k.moveTo(80, 176); k.lineTo(176, 80); k.moveTo(176, 80); k.lineTo(176, 130); k.moveTo(176, 80); k.lineTo(126, 80); k.moveTo(80, 176); k.lineTo(80, 126); k.moveTo(80, 176); k.lineTo(130, 176); k.stroke(); }), transparent: true, toneMapped: false, depthWrite: false }));
  grip.position.set(PW / 2 + 0.02, -PH / 2 - 0.02, 0.03); grip.renderOrder = 3; grip.name = 'mini-grip';
  grip.userData.hover = 0; grip.userData.press = 0;
  grip.userData.onPress = rc => startDrag('size', rc);
  g.add(grip); keys.push(grip);
  const meshes = [screen, bar, ...keys];

  /* dragging: while the trigger / button / finger stays held */
  let drag = null;
  const _p = new THREE.Vector3(), _q = new THREE.Vector3(), _n = new THREE.Vector3(), _c = new THREE.Vector3();
  /* taken on the press; measured on the next frame, when the ray is this frame's own */
  function startDrag(kind, rc) { drag = { kind, rc: rc || ray(), fresh: true }; click(); }
  function measure() {
    const r = drag.rc.ray; drag.fresh = false;
    if (drag.kind === 'move') {
      g.getWorldPosition(_p);
      drag.d = _p.distanceTo(r.origin); r.at(drag.d, _q); drag.off = _p.clone().sub(_q);
    } else {
      g.getWorldPosition(_c);
      drag.plane = new THREE.Plane().setFromNormalAndCoplanarPoint(new THREE.Vector3(0, 0, 1).applyQuaternion(g.getWorldQuaternion(new THREE.Quaternion())), _c);
      if (!r.intersectPlane(drag.plane, _q)) { drag = null; return; }
      drag.d0 = Math.max(0.05, _q.distanceTo(_c)); drag.s0 = g.scale.x;
    }
  }
  function faceCamera() {
    if (!camera) return;
    camera.getWorldPosition(_c);
    g.getWorldPosition(_p);
    _n.set(_c.x, _p.y, _c.z);
    g.lookAt(_n);
  }
  function stepDrag(held) {
    if (!drag) return;
    if (!held) { drag = null; return; }
    if (drag.fresh) { measure(); return; }
    const r = drag.rc.ray;                 /* the hand that took it, whatever the other one points at */
    if (drag.kind === 'move') {
      r.at(drag.d, _q).add(drag.off);
      if (g.parent) g.parent.worldToLocal(_q);
      g.position.copy(_q);
      faceCamera();
    } else {
      g.getWorldPosition(_c);
      if (r.intersectPlane(drag.plane, _q)) g.scale.setScalar(Math.min(4, Math.max(0.3, drag.s0 * _q.distanceTo(_c) / drag.d0)));
    }
  }
  /* open: about an arm's length in front of you, at eye height, facing you */
  function setOpen(on) {
    open = on;
    if (on && camera) {
      camera.getWorldPosition(_c);
      camera.getWorldDirection(_n); _n.y = 0; if (_n.lengthSq() < 1e-6) _n.set(0, 0, -1); _n.normalize().applyAxisAngle(new THREE.Vector3(0, 1, 0), -.5);   /* on your right; the visitors list comes up on your left */
      _p.copy(_c).addScaledVector(_n, 1.6); _p.y = _c.y - 0.05;
      if (g.parent) g.parent.worldToLocal(_p);
      g.position.copy(_p);
      faceCamera();
    }
  }

  /* the key on the wall that opens it */
  const wallKey = (() => {
    const w = 0.56, h = 0.16, r = h / 2, sh = new THREE.Shape();
    sh.moveTo(-w / 2 + r, -h / 2); sh.lineTo(w / 2 - r, -h / 2); sh.absarc(w / 2 - r, 0, r, -Math.PI / 2, Math.PI / 2);
    sh.lineTo(-w / 2 + r, h / 2); sh.absarc(-w / 2 + r, 0, r, Math.PI / 2, Math.PI * 1.5);
    const mat = new THREE.MeshStandardMaterial({ color: 0x0c1610, roughness: 0.45, metalness: 0.2, emissive: new THREE.Color(accent), emissiveIntensity: 0.08 });
    const slab = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2, curveSegments: 12 }), mat);
    const c = document.createElement('canvas'); c.width = 512; c.height = 146; const k = c.getContext('2d');
    rr(k, 3, 3, 506, 140, 70); k.fillStyle = 'rgba(10,26,18,0.96)'; k.fill(); k.lineWidth = 5; k.strokeStyle = accent; k.stroke();
    k.fillStyle = '#e8fff2'; k.font = '700 52px ' + face; k.textAlign = 'center'; k.textBaseline = 'middle';
    try { k.letterSpacing = '4px'; } catch (_) {} k.fillText('MAC MINI', 258, 76);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const topFace = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false, depthWrite: false }));
    topFace.position.z = 0.0345;
    const kg = new THREE.Group(); kg.add(slab, topFace); kg.position.set(x, y, 0.02); kg.visible = false;
    wall.add(kg);
    slab.name = 'mini-key'; slab.userData.hover = 0; slab.userData.press = 0;
    slab.userData.onSelect = () => { slab.userData.press = 1; click(); setOpen(!open); };
    return { kg, slab, mat };
  })();

  /* the page's buttons are real keys standing proud of the screen, placed over
     where each button sits in the page and following it as it scrolls */
  const S = PW / W, DEPTH = 0.018;
  const slabGeo = new Map();
  const slabOf = (w, h) => {
    const k = w.toFixed(3) + 'x' + h.toFixed(3);
    if (!slabGeo.has(k)) {
      const r = h / 2, sh = new THREE.Shape();
      sh.moveTo(-w / 2 + r, -h / 2); sh.lineTo(w / 2 - r, -h / 2); sh.absarc(w / 2 - r, 0, r, -Math.PI / 2, Math.PI / 2);
      sh.lineTo(-w / 2 + r, h / 2); sh.absarc(-w / 2 + r, 0, r, Math.PI / 2, Math.PI * 1.5);
      slabGeo.set(k, new THREE.ExtrudeGeometry(sh, { depth: DEPTH, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 2, curveSegments: 10 }));
    }
    return slabGeo.get(k);
  };
  const pool = [];
  function poolKey(i) {
    if (pool[i]) return pool[i];
    const k = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color: 0x0c1610, roughness: 0.45, metalness: 0.2, emissive: new THREE.Color(accent), emissiveIntensity: 0.05 });
    const slab = new THREE.Mesh(slabOf(0.2, 0.09), mat);
    slab.renderOrder = 3;
    const cv = document.createElement('canvas'); cv.width = 384; cv.height = 96;
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = anisotropy;
    const top = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false, depthWrite: false }));
    top.position.z = DEPTH + 0.0045; top.renderOrder = 4;
    k.add(slab, top); g.add(k);
    slab.userData.hover = 0; slab.userData.press = 0;
    const entry = { k, slab, top, cv, t, mat, sig: '' };
    slab.userData.onSelect = () => { if (!entry.b) return; slab.userData.press = 1; click(); entry.b.press(); };
    pool[i] = entry; return entry;
  }
  function placeKeys() {
    let n = 0;
    for (const b of buttons) {
      if (b.y < top + 6 || b.y + b.h > top + VIEW - 6) continue;
      const e = poolKey(n++), w = b.w * S, h = b.h * S;
      e.b = b;
      const sig = b.label + '|' + b.on + '|' + b.active + '|' + w.toFixed(3);
      if (sig !== e.sig) {
        e.sig = sig;
        e.slab.geometry = slabOf(w, h);
        e.top.scale.set(w, h, 1);
        const c = e.cv.getContext('2d'), CW = e.cv.width, CH = e.cv.height;
        c.clearRect(0, 0, CW, CH);
        rr(c, 3, 3, CW - 6, CH - 6, (CH - 6) / 2);
        c.fillStyle = b.on ? '#e0565a' : b.active ? accent : 'rgba(10,26,18,0.96)'; c.fill();
        c.lineWidth = 4; c.strokeStyle = b.on ? '#ff9a9c' : accent; c.stroke();
        c.fillStyle = b.active ? '#021008' : '#e8fff2'; c.textAlign = 'center'; c.textBaseline = 'middle';
        /* the canvas is stretched to the key's own shape: draw the letters
           pre-squeezed the other way so they come out with their true shape */
        const f = (w / h) / (CW / CH);
        let fs = Math.round(CH * 0.46);
        c.font = '700 ' + fs + 'px ' + face;
        const room = (CW - CH * 0.6) * f;   /* usable width in letter units */
        if (c.measureText(b.label).width > room) { fs = Math.floor(fs * room / c.measureText(b.label).width); c.font = '700 ' + fs + 'px ' + face; }
        c.save(); c.scale(1 / f, 1);
        c.fillText(b.label, CW / 2 * f, CH / 2 + 2); c.restore();
        e.t.needsUpdate = true;
        e.mat.color.set(b.on ? 0x5a1c1e : 0x0c1610);
      }
      e.k.position.set((b.x + b.w / 2) * S - PW / 2, PH / 2 - (b.y - top + b.h / 2) * S, 0.006);
      if (!e.k.visible || interactive.indexOf(e.slab) === -1) { e.k.visible = true; if (shown && interactive.indexOf(e.slab) === -1) interactive.push(e.slab); }
    }
    for (let i = n; i < pool.length; i++) {
      pool[i].k.visible = false; pool[i].b = null;
      const at = interactive.indexOf(pool[i].slab); if (at !== -1) interactive.splice(at, 1);
    }
  }


  let data = null, err = '', top = 0, height = VIEW, buttons = [], logTab = null, sure = null, sureAt = 0, toast = '', toastAt = 0;
  let busy = false, next = 0, shown = false, dirty = true;

  async function call(path, body = {}) {
    const r = await fetch(SERVER + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...body, ray: pass() }) });
    const j = await r.json().catch(() => ({ error: 'Réponse illisible.' }));
    if (r.status === 403) throw new Error('Le Mac mini ne reconnaît pas encore le code Ray (relais ou page à mettre à jour).');
    if (!r.ok) throw new Error(j.error || ('Erreur ' + r.status));
    return j;
  }
  async function refresh() {
    if (busy) return; busy = true;
    try { data = await call('/status'); err = ''; }
    catch (e) { err = e.message || 'Le Mac mini ne répond pas.'; }
    busy = false; dirty = true;
  }
  async function act(body) {
    try { const j = await call('/act', body); toast = j.ok || 'Fait.'; }
    catch (e) { toast = e.message; }
    toastAt = performance.now(); dirty = true;
    setTimeout(refresh, 800);
  }
  /* press twice to be sure, like the page */
  const twice = (key, run) => () => {
    if (sure === key && performance.now() - sureAt < 3000) { sure = null; run(); }
    else { sure = key; sureAt = performance.now(); }
    dirty = true;
  };

  function scroll(px) { top = Math.max(0, Math.min(height - VIEW, top + px)); dirty = true; }

  /* ---- drawing the page ---- */
  const GB = b => (b / 1073741824).toFixed(1) + ' Go';
  const MB = b => b >= 1073741824 ? GB(b) : (b / 1048576).toFixed(0) + ' Mo';
  const dur = s => { s = Math.max(0, Math.round(s)); const d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60);
    return d ? `${d} j ${h} h` : h ? `${h} h ${m} min` : m ? `${m} min` : `${s} s`; };
  const when = ms => { if (!ms) return ''; const d = new Date(ms), now = new Date();
    const t = d.toLocaleTimeString('fr-CA', { hour: '2-digit', minute: '2-digit' });
    return d.toDateString() === now.toDateString() ? t : d.toLocaleDateString('fr-CA', { day: 'numeric', month: 'short' }) + ' ' + t; };
  const place = v => [v.city, v.region, v.country].filter(Boolean).join(', ') || v.cc || '—';
  const fit = (c, s, w) => { s = String(s ?? ''); if (c.measureText(s).width <= w) return s; while (s.length > 1 && c.measureText(s + '…').width > w) s = s.slice(0, -1); return s + '…'; };

  function draw() {
    if (!shown) return; room(true);
    const need = layout(null);
    if (page.height !== need) page.height = need;
    const c = page.getContext('2d');
    buttons = [];
    layout(c);
    height = Math.max(VIEW, need);
    top = Math.max(0, Math.min(height - VIEW, top));
    const v = view.getContext('2d');
    v.clearRect(0, 0, W, VIEW);
    rr(v, 4, 4, W - 8, VIEW - 8, 6); v.fillStyle = 'rgba(2,6,4,0.72)'; v.fill();
    v.save(); rr(v, 4, 4, W - 8, VIEW - 8, 6); v.clip();
    /* faint grid behind the page */
    v.strokeStyle = 'rgba(56,245,154,0.045)'; v.lineWidth = 1;
    for (let gx = 0; gx < W; gx += 40) { v.beginPath(); v.moveTo(gx + 0.5, 0); v.lineTo(gx + 0.5, VIEW); v.stroke(); }
    for (let gy = 0; gy < VIEW; gy += 40) { v.beginPath(); v.moveTo(0, gy + 0.5); v.lineTo(W, gy + 0.5); v.stroke(); }
    v.drawImage(page, 0, top, W, VIEW, 0, 0, W, VIEW);
    /* scan lines */
    v.fillStyle = 'rgba(0,0,0,0.16)';
    for (let sy = 0; sy < VIEW; sy += 3) v.fillRect(0, sy, W, 1);
    /* scroll bar */
    if (height > VIEW) {
      const bh = Math.max(60, VIEW * VIEW / height), by = (VIEW - bh) * top / (height - VIEW);
      rr(v, W - 16, by + 6, 8, bh - 12, 4); v.fillStyle = 'rgba(56,245,154,0.35)'; v.fill();
    }
    if (toast && performance.now() - toastAt < 3500) {
      v.font = '600 26px ' + face; const tw = Math.min(W - 80, v.measureText(toast).width + 48);
      rr(v, (W - tw) / 2, VIEW - 74, tw, 52, 26); v.fillStyle = accent; v.fill();
      v.fillStyle = '#021008'; v.textAlign = 'center'; v.textBaseline = 'middle'; v.fillText(fit(v, toast, tw - 40), W / 2, VIEW - 48);
    }
    v.restore();
    v.lineWidth = 2; v.strokeStyle = 'rgba(56,245,154,0.35)'; rr(v, 4, 4, W - 8, VIEW - 8, 6); v.stroke();
    /* corner brackets */
    v.strokeStyle = accent; v.lineWidth = 5; const L = 46, o = 10;
    for (const [cx, cy, sx, sy] of [[o, o, 1, 1], [W - o, o, -1, 1], [o, VIEW - o, 1, -1], [W - o, VIEW - o, -1, -1]]) {
      v.beginPath(); v.moveTo(cx, cy + sy * L); v.lineTo(cx, cy); v.lineTo(cx + sx * L, cy); v.stroke();
    }
    tex.needsUpdate = true;
    placeKeys();
  }

  /* lays the page out; with c = null only measures (returns the height) */
  function layout(c) {
    let y = 28;
    const P = 32, IW = W - P * 2;
    const text = (s, x, yy, font, color, align = 'left', maxW = 9999) => {
      if (!c) return; c.font = font; c.fillStyle = color; c.textAlign = align; c.textBaseline = 'alphabetic'; c.fillText(fit(c, s, maxW), x, yy);
    };
    const btn = (label, x, yy, key, run, w, active) => {
      if (c) {
        c.font = '600 22px ' + face;
        const on = !!key && sure === key && performance.now() - sureAt < 3000, l = on ? 'Sûr ?' : label;
        w = w || Math.max(c.measureText(label).width, c.measureText('Sûr ?').width) + 40;
        buttons.push({ x: x - w, y: yy, w, h: 42, label: l, on, active: !!active, press: key ? twice(key, run) : run });
      }
      return (w || 120) + 10;
    };
    const head = (s) => { y += 22; text('// ' + s.toUpperCase(), P, y + 24, '700 22px ' + mono, accent); y += 44; if (c) { c.fillStyle = 'rgba(56,245,154,0.18)'; c.fillRect(P, y - 10, IW, 2); } };
    const bg = c ? c : null;
    if (bg) { bg.clearRect(0, 0, W, page.height); }

    /* header */
    if (c) { c.fillStyle = 'rgba(255,176,0,0.12)'; c.fillRect(0, 0, W, 30); }
    text('ACCÈS RESTREINT  ·  NŒUD MAC-MINI  ·  SURVEILLANCE EN DIRECT', W / 2, 21, '700 17px ' + mono, '#ffb000', 'center');
    y += 22;
    text('▮ ' + (data ? (data.machine.name || 'Mac mini') : 'Mac mini').toUpperCase(), P, y + 44, '700 40px ' + face, '#e8fff2');
    text(data ? 'mis à jour ' + new Date().toLocaleTimeString('fr-CA') : '', W - P, y + 40, '500 22px ' + mono, '#6f9483', 'right');
    y += 62;
    if (data) { const m = data.machine; text([m.chip, 'macOS ' + m.macos, m.ip].filter(Boolean).join(' · '), P, y + 26, '500 24px ' + mono, '#6f9483', 'left', IW); }
    y += 40;
    if (err) { text(err, P, y + 30, '600 26px ' + face, '#ff8a8a', 'left', IW); y += 50; }
    if (!data) { text(err ? '' : 'Je demande au Mac mini…', P, y + 30, '500 28px ' + face, '#bfe9d2'); return y + 80; }

    /* stats: two columns of three */
    const m = data.machine;
    const memP = m.mem.total ? m.mem.used / m.mem.total * 100 : 0, diskP = m.disk.total ? m.disk.used / m.disk.total * 100 : 0;
    const stats = [
      ['Processeur', (m.cpu ?? '?') + ' %', `charge ${(m.load || []).map(x => x.toFixed(2)).join(' · ')} · ${m.cores} cœurs`, m.cpu],
      ['Mémoire', GB(m.mem.used) + ' / ' + GB(m.mem.total), `compressée ${GB(m.mem.compressed || 0)} · échange ${MB(m.swap_used || 0)}`, memP],
      ['Puce graphique', ((m.gpu && m.gpu.busy) ?? '?') + ' %', m.gpu && m.gpu.mem ? 'mémoire ' + GB(m.gpu.mem) : '', m.gpu && m.gpu.busy],
      ['Disque', GB(m.disk.free) + ' libres', 'sur ' + GB(m.disk.total), diskP],
      ['Allumé depuis', m.uptime_s ? dur(m.uptime_s) : '?', 'température : ' + (m.thermal || '?'), null],
      ['Processus', String(data.process_count), (data.services || []).filter(s => s.running).length + ' services actifs', null],
    ];
    const cw = (IW - 32) / 3, ch = 124;
    stats.forEach(([k, v, s, p], i) => {
      const sx = P + (i % 3) * (cw + 16), sy = y + Math.floor(i / 3) * (ch + 14);
      if (!c) return;
      rr(c, sx, sy, cw, ch, 4); c.fillStyle = 'rgba(56,245,154,0.06)'; c.fill(); c.fillStyle = accent; c.fillRect(sx, sy, 4, ch);
      text(k.toUpperCase(), sx + 18, sy + 32, '600 19px ' + mono, '#6f9483');
      text(v, sx + 18, sy + 72, '700 34px ' + face, '#e8fff2', 'left', cw - 36);
      text(s, sx + 18, sy + 100, '500 18px ' + mono, '#6f9483', 'left', cw - 36);
      if (p != null) {
        rr(c, sx + 18, sy + 110, cw - 36, 8, 4); c.fillStyle = 'rgba(56,245,154,0.15)'; c.fill();
        rr(c, sx + 18, sy + 110, (cw - 36) * Math.min(1, Math.max(0, p / 100)), 8, 4);
        c.fillStyle = p > 85 ? '#e0565a' : p > 65 ? '#ffb000' : accent; c.fill();
      }
    });
    y += 2 * (ch + 14);

    /* services */
    head('Services');
    for (const s of data.services || []) {
      if (c) {
        c.beginPath(); c.arc(P + 9, y + 20, 8, 0, 7); c.fillStyle = s.running ? '#38f59a' : s.loaded ? '#ffb000' : '#5a6472'; c.fill();
        const state = s.running ? 'tourne' + (s.pid ? ' · ' + s.pid : '') : s.loaded ? (s.every ? 'attend (toutes les ' + s.every + ' s)' : 'arrêté' + (s.last_exit && s.last_exit !== '0' ? ' · sortie ' + s.last_exit : '')) : 'pas chargé';
        text(s.name, P + 28, y + 28, '600 25px ' + face, '#e8fff2', 'left', 330);
        text(state, P + 370, y + 28, '500 21px ' + mono, '#6f9483', 'left', 260);
      }
      let bx = W - P;
      const id = s.kind + ':' + s.id;
      if (s.running || (s.loaded && s.kind === 'agent')) bx -= btn('Arrêter', bx, y + 2, 'stop ' + id, () => act({ do: 'stop', kind: s.kind, id: s.id }));
      else bx -= btn('Démarrer', bx, y + 2, 'start ' + id, () => act({ do: 'start', kind: s.kind, id: s.id }));
      if (s.loaded || s.kind === 'pm2') btn('Redémarrer', bx, y + 2, 'restart ' + id, () => act({ do: 'restart', kind: s.kind, id: s.id }));
      y += 50;
    }

    /* visitors */
    head('Visiteurs du VR Lab');
    const V = data.visitors || { now: [], past: [] };
    if (V.now && V.now.length) { for (const v of V.now) { text('● ' + v.name + '  ·  ' + (v.space || '') + '  ·  ' + place(v) + '  ·  ' + v.ip, P, y + 28, '600 23px ' + face, '#38f59a', 'left', IW); y += 38; } }
    else { text('Personne dans le lab en ce moment.', P, y + 28, '500 23px ' + face, '#6f9483'); y += 38; }
    for (const v of (V.past || []).slice(0, 25)) {
      text(v.name, P, y + 28, '600 22px ' + face, '#e8fff2', 'left', 170);
      text(when(v.in) + (v.out ? ' · ' + dur((v.out - v.in) / 1000) : ''), P + 180, y + 28, '500 20px ' + mono, '#6f9483', 'left', 250);
      text(place(v), P + 440, y + 28, '500 21px ' + face, '#bfe9d2', 'left', 300);
      text(v.ip, W - P, y + 28, '500 19px ' + mono, '#6f9483', 'right', 210);
      y += 34;
    }
    y += 8;
    text((V.total ? V.total + ' visites gardées sur le Mac mini.' : '') + (V.relay === false ? ' Le relais ne répond pas.' : ''), P, y + 28, '500 20px ' + mono, '#6f9483', 'left', IW - 260);
    btn('Effacer la liste', W - P, y, 'clear-visitors', () => act({ do: 'clear-visitors' }));
    y += 52;

    /* processes */
    head(`Processus · les ${(data.processes || []).length} plus actifs sur ${data.process_count}`);
    for (const p of (data.processes || []).slice(0, 40)) {
      text(p.name + (p.mine ? '' : ' · système'), P, y + 28, '600 22px ' + face, p.mine ? '#e8fff2' : '#6f9483', 'left', 360);
      text(String(p.pid), P + 380, y + 28, '500 20px ' + mono, '#6f9483');
      text(p.cpu.toFixed(1) + ' %', P + 510, y + 28, '500 20px ' + mono, '#bfe9d2');
      text(MB(p.mem), P + 630, y + 28, '500 20px ' + mono, '#bfe9d2');
      if (p.mine) btn('Arrêter', W - P, y + 2, 'kill ' + p.pid, () => act({ do: 'kill', id: String(p.pid) }));
      y += 46;
    }

    /* ports */
    head('Ports ouverts');
    for (const p of data.ports || []) {
      text(p.name, P, y + 26, '600 22px ' + face, '#e8fff2', 'left', 340);
      text(String(p.pid), P + 360, y + 26, '500 20px ' + mono, '#6f9483');
      text(p.addr, P + 480, y + 26, '500 20px ' + mono, '#bfe9d2', 'left', IW - 480);
      y += 34;
    }

    /* logs */
    head('Journaux');
    const names = Object.keys(data.logs || {});
    if (!logTab || !names.includes(logTab)) logTab = names[0];
    let lx = P;
    for (const n of names) {
      if (c) {
        c.font = '600 22px ' + face; const w = c.measureText(n).width + 40, tab = n;
        btn(n, lx + w, y, null, () => { logTab = tab; dirty = true; }, w, n === logTab);
        lx += w + 10;
      }
    }
    y += 52;
    const lines = ((data.logs || {})[logTab] || []).slice(-30);
    if (!lines.length) { text('(vide)', P, y + 24, '500 19px ' + mono, '#6f9483'); y += 30; }
    for (const l of lines) { text(l, P, y + 22, '500 17px ' + mono, '#9fd3b8', 'left', IW); y += 25; }
    return y + 40;
  }

  let allowedNow = false;
  function update(dt, hovered, allowed, held = false) {
    if (!!allowed !== allowedNow) {
      allowedNow = !!allowed;
      wallKey.kg.visible = allowedNow;
      const i = interactive.indexOf(wallKey.slab);
      if (allowedNow && i === -1) interactive.push(wallKey.slab);
      if (!allowedNow && i !== -1) interactive.splice(i, 1);
      if (!allowedNow) { open = false; drag = null; }
    }
    if (allowedNow) {
      const u = wallKey.slab.userData, kk = 1 - Math.pow(0.0015, dt);
      u.hover += ((hovered === wallKey.slab ? 1 : 0) - u.hover) * kk;
      u.press = Math.max(0, u.press - dt * 5);
      wallKey.kg.position.z = 0.02 + u.hover * 0.015 - u.press * 0.018;
      wallKey.mat.emissiveIntensity = (open ? 0.3 : 0.08) + u.hover * 0.3;
    }
    stepDrag(held);
    const want = allowedNow && open;
    if (want !== shown) {
      shown = want; g.visible = want; room(want);
      for (const m of meshes) { const i = interactive.indexOf(m); if (want && i === -1) interactive.push(m); if (!want && i !== -1) interactive.splice(i, 1); }
      if (want) { next = 0; top = 0; dirty = true; } else { data = null; err = ''; buttons = []; placeKeys(); }
    }
    if (!shown) return;
    const now = performance.now();
    if (now >= next) { next = now + 5000; refresh(); }
    if (sure && now - sureAt > 3000) { sure = null; dirty = true; }
    if (toast && now - toastAt > 3500 && now - toastAt < 3700) dirty = true;
    const k = 1 - Math.pow(0.0015, dt);
    for (const m of keys) {
      m.userData.hover += ((hovered === m ? 1 : 0) - m.userData.hover) * k;
      m.userData.press = Math.max(0, m.userData.press - dt * 5);
      m.scale.setScalar(1 + m.userData.hover * 0.12 - m.userData.press * 0.1);
      m.position.z = 0.05 + m.userData.hover * 0.02 - m.userData.press * 0.02;
    }
    for (const e of pool) {
      if (!e.k.visible) continue;
      const u = e.slab.userData;
      u.hover += ((hovered === e.slab ? 1 : 0) - u.hover) * k;
      u.press = Math.max(0, u.press - dt * 5);
      e.k.position.z = 0.006 + u.hover * 0.012 - u.press * 0.014;
      e.mat.emissiveIntensity = 0.05 + u.hover * 0.35;
    }
    if (dirty) { dirty = false; draw(); }
  }

  return { group: g, screen, bar, grip, wallKey: wallKey.slab, meshes, update, scroll, setOpen, get open() { return open; }, get visible() { return shown; }, get keys() { return pool.filter(e => e.k.visible).map(e => ({ mesh: e.slab, label: e.b && e.b.label })); }, _state: () => ({ data, err, top, height, buttons: buttons.length }) };
}
