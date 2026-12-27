/* The Mac mini's own screen in the lab, for Ray: a floating 16:9 window with a
   keyboard under it. The picture and the mouse and keys travel through the lab
   relay to the Mac's Screen Sharing (noVNC, vendored in lib/novnc).
   Three locks: Ray's code (the pass), being on the house's own network or on
   the one he allowed for a day on raymalone.com/mini (the relay checks), and then the Mac
   asks for its own account, typed on the keyboard here.

     const remote = makeMiniRemote({ THREE, parent, wall, x, y, camera, interactive, ray, click, pass, mono })
     remote.update(dt, hovered, allowed, held)     remote.wheel(dy)                                */

const URL_ = 'wss://vrlab.raymalone.com/vnc';
const W = 1280, H = 720, PW = 2.4, PH = PW * H / W, KH = 440, KPH = PW * KH / W;
const G = '#38f59a';
function rr(c, x, y, w, h, r) { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); }

const ROWS = [
  ['esc', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '=', '⌫'],
  ['tab', 'q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p', '[', ']', '\\'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';', "'", '⏎'],
  ['⇧', 'z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.', '/', '↑', '@'],
  ['ctrl', 'opt', 'cmd', 'espace', '←', '↓', '→', 'clic droit'],
];
const WIDE = { '⌫': 1.6, tab: 1.4, '⏎': 2.2, '⇧': 1.6, ctrl: 1.4, opt: 1.4, cmd: 1.4, espace: 5, 'clic droit': 2.4 };
const SHIFT = { '1': '!', '2': '@', '3': '#', '4': '$', '5': '%', '6': '^', '7': '&', '8': '*', '9': '(', '0': ')', '-': '_', '=': '+', '[': '{', ']': '}', '\\': '|', ';': ':', "'": '"', ',': '<', '.': '>', '/': '?' };
const SYM = { esc: 0xff1b, '⌫': 0xff08, tab: 0xff09, '⏎': 0xff0d, '↑': 0xff52, '↓': 0xff54, '←': 0xff51, '→': 0xff53, espace: 0x20 };
const MOD = { ctrl: 0xffe3, opt: 0xffe9, cmd: 0xffeb };

export function makeMiniRemote({ THREE, parent, wall, x, y, camera, interactive, ray, click, pass, mono, low = false, maxTex = 4096, aniso = 1 }) {
  const CAP = Math.min(maxTex || 4096, low ? 1920 : 4096);   /* the widest picture the headset is asked to hold */
  const g = new THREE.Group(); g.visible = false; parent.add(g);
  const cv = document.createElement('canvas'); cv.width = cv.height = 1;   /* Dec 2026: no canvas until it is opened, none once closed */
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  /* the Mac's own pixels, one for one: mip levels and anisotropy keep small type steady from across the room */
  if (low) { tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter; } else { tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.anisotropy = Math.max(1, Math.min(8, aniso)); }
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
  screen.name = 'mini-remote'; screen.userData.onSelect = () => { if (sent) sent = false; else pend = performance.now(); }; g.add(screen);
  const kcv = document.createElement('canvas'); kcv.width = kcv.height = 1;
  const ktex = new THREE.CanvasTexture(kcv); ktex.colorSpace = THREE.SRGBColorSpace;
  const kb = new THREE.Mesh(new THREE.PlaneGeometry(PW, KPH), new THREE.MeshBasicMaterial({ map: ktex, transparent: true, toneMapped: false, depthWrite: false }));
  /* the keyboard hangs just under the screen, tipped toward you, small enough to stay in view with it */
  const KS = .7; kb.scale.setScalar(KS); kb.rotation.x = -.6; kb.renderOrder = 30; kb.material.depthTest = false;
  kb.position.set(0, -PH / 2 - .03 - KPH * KS / 2 * Math.cos(.6), .02 + KPH * KS / 2 * Math.sin(.6)); g.add(kb);
  const round = (draw, r = .075) => {
    const c = document.createElement('canvas'); c.width = c.height = 256; const k = c.getContext('2d');
    k.beginPath(); k.arc(128, 128, 118, 0, 7); k.fillStyle = 'rgba(2,8,5,.9)'; k.fill(); k.lineWidth = 8; k.strokeStyle = G; k.stroke();
    k.strokeStyle = k.fillStyle = '#e8fff2'; k.lineWidth = 18; k.lineCap = 'round'; draw(k);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.CircleGeometry(r, 36), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false, depthWrite: false }));
    g.add(m); return m;
  };
  const bar = new THREE.Mesh(new THREE.PlaneGeometry(PW - .2, .08), new THREE.MeshBasicMaterial({ toneMapped: false, transparent: true, depthWrite: false, map: (() => {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 60; const k = c.getContext('2d');
    rr(k, 2, 2, 1020, 56, 6); k.fillStyle = 'rgba(6,18,12,.9)'; k.fill(); k.lineWidth = 3; k.strokeStyle = G; k.stroke();
    k.fillStyle = G; k.font = '700 28px ' + mono; k.textBaseline = 'middle'; k.fillText('ÉCRAN DU MAC MINI   ·   tiens ici pour le déplacer', 30, 31);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })() }));
  bar.position.set(-.1, PH / 2 + .06, .01); bar.userData.onPress = rc => startDrag('move', rc); bar.renderOrder = 31; g.add(bar);   /* taken on the press and held, not clicked */
  const closeKey = round(k => { k.beginPath(); k.moveTo(86, 86); k.lineTo(170, 170); k.moveTo(170, 86); k.lineTo(86, 170); k.stroke(); });
  closeKey.position.set(PW / 2 - .08, PH / 2 + .06, .03); closeKey.userData.onSelect = () => { click(); setOpen(false); };
  const grip = round(k => { k.beginPath(); k.moveTo(80, 176); k.lineTo(176, 80); k.moveTo(176, 80); k.lineTo(176, 130); k.moveTo(176, 80); k.lineTo(126, 80); k.stroke(); });
  grip.position.set(PW / 2 + .04, -PH / 2 + .02, .03); grip.userData.onPress = rc => startDrag('size', rc); grip.renderOrder = 31; closeKey.renderOrder = 31;
  const meshes = [screen, kb, bar, closeKey, grip];
  for (const m of meshes) m.userData.hover = 0;

  /* ---- the connection ---- */
  let rfb = null, state = 'idle', note = '', open = false, host = null;
  let user = '', pw = '', field = 0, wasLive = false, refused = false, fbDirty = true, closeCode = 0, retryAt = 0, retryUntil = 0;
  const DOOR = 'Porte fermée : tu n’es pas à la maison. Permets ce réseau sur raymalone.com/mini, avec un appareil sur le même Wi-Fi. Je réessaie tout seul.',
    QUIET = 'Le relais du Mac mini ne répond pas, ou il n’a pas encore été redémarré. Je réessaie tout seul.';
  const say = (s, n = '') => { state = s; note = n; kdirty = true; };
  async function connect(quiet) {
    drop();
    if (!quiet) say('wait', 'Je demande l’écran au Mac mini…');
    try {
      const { default: RFB } = await import('./lib/novnc/core/rfb.js');
      if (!open) return;
      host = document.createElement('div');
      host.style.cssText = 'position:fixed;left:-20000px;top:0;width:1280px;height:720px;overflow:hidden';
      document.body.appendChild(host);
      wasLive = false; closeCode = 0; refused = false;
      rfb = new RFB(host, globalThis.__VNC_URL || URL_, { wsProtocols: ['binary', 'ray.' + pass()] });
      rfb.scaleViewport = false; rfb.clipViewport = false; rfb.focusOnClick = false; rfb.showDotCursor = true;
      try { rfb.qualityLevel = 9; } catch (_) {}                       /* the sharpest picture the Mac will send */
      rfb._RFB = RFB;
      /* why the relay hung up (4401 pass, 4403 not at home, 4502 Screen Sharing silent), and when the picture changed */
      try { const sk = rfb._sock, h = sk._eventHandlers.close; sk._eventHandlers.close = e => { closeCode = (e && e.code) || 0; h(e); }; } catch (_) {}
      try { const d = rfb._display, f = d.flip.bind(d); d.flip = q => { f(q); fbDirty = true; }; } catch (_) {}
      rfb.addEventListener('connect', () => { wasLive = true; pw = ''; retryUntil = 0; fbDirty = true; say('live'); });
      rfb.addEventListener('credentialsrequired', () => { field = user ? 1 : 0; say('login'); });
      rfb.addEventListener('securityfailure', e => { pw = ''; refused = true; say('fail', 'Le Mac a refusé : ' + ((e.detail && e.detail.reason) || 'mauvais nom ou mot de passe') + '.'); });
      const mine = rfb;
      rfb.addEventListener('disconnect', () => {
        if (rfb !== mine) return;                    /* an older knock, already given up on */
        rfb = null; if (host) { host.remove(); host = null; }
        if (refused) return;                         /* the Mac said no to the account: that message stays */
        if (wasLive) return say('fail', 'La session est fermée.');
        if (closeCode === 4401) return say('fail', 'Ton passe Ray est expiré : sors du lab et rentre avec ton code.');
        if (closeCode === 4502) return say('fail', 'Le Mac mini ne répond pas : active « Partage d’écran » dans Réglages Système → Général → Partage.');
        /* the door: keep knocking quietly, so approving on the phone is all it takes */
        const now = performance.now(); if (!retryUntil) retryUntil = now + 15 * 60000;
        retryAt = now < retryUntil ? now + 4000 : 0;
        say('fail', closeCode === 4403 ? DOOR : QUIET);
      });
    } catch (e) { say('fail', 'Impossible d’ouvrir l’écran : ' + e.message); }
  }
  function drop() { told = ''; try { if (rfb) rfb.disconnect(); } catch (_) {} rfb = null; if (host) { host.remove(); host = null; } pw = ''; }

  /* ---- keys ---- */
  let shift = false, mods = new Set(), kdirty = true, keyRects = [], lastXY = [0, 0], flash = null, flashAt = 0;
  function drawKeys() {
    const c = kcv.getContext('2d'); c.clearRect(0, 0, W, KH); keyRects = [];
    rr(c, 2, 2, W - 4, KH - 4, 10); c.fillStyle = 'rgba(2,6,4,.82)'; c.fill(); c.lineWidth = 2; c.strokeStyle = 'rgba(56,245,154,.4)'; c.stroke();
    const rh = (KH - 24) / ROWS.length;
    ROWS.forEach((row, r) => {
      const units = row.reduce((s, k) => s + (WIDE[k] || 1), 0), u = (W - 24) / units; let kx = 12;
      for (const k of row) {
        const w = (WIDE[k] || 1) * u, on = (k === '⇧' && shift) || mods.has(k) || (flash === k && performance.now() - flashAt < 160);
        rr(c, kx + 4, 12 + r * rh + 4, w - 8, rh - 8, 8); c.fillStyle = on ? G : 'rgba(10,26,18,.96)'; c.fill(); c.lineWidth = 2; c.strokeStyle = G; c.stroke();
        const label = k.length === 1 && shift ? (SHIFT[k] || k.toUpperCase()) : k;
        c.fillStyle = on ? '#021008' : '#e8fff2'; c.font = '700 ' + (k.length > 1 && !'⌫⏎⇧←↓→↑'.includes(k) ? 24 : 34) + 'px ' + mono; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText(label, kx + w / 2, 12 + r * rh + rh / 2 + 2);
        keyRects.push({ k, x: kx, y: 12 + r * rh, w, h: rh });
        kx += w;
      }
    });
    ktex.needsUpdate = true;
  }
  function typeKey(k) {
    flash = k; flashAt = performance.now(); kdirty = true;
    if (k === '⇧') { shift = !shift; return; }
    if (MOD[k]) { mods.has(k) ? mods.delete(k) : mods.add(k); return; }
    const ch = k.length === 1 ? (shift ? (SHIFT[k] || k.toUpperCase()) : k) : null;
    if (state === 'login') {                         /* typing the Mac's own name and password, here only */
      if (k === '⏎') { if (field === 0) field = 1; else if (rfb) { rfb.sendCredentials({ username: user, password: pw }); pw = ''; say('wait', 'Le Mac vérifie…'); } }
      else if (k === 'tab') field = 1 - field;
      else if (k === '⌫') { if (field) pw = pw.slice(0, -1); else user = user.slice(0, -1); }
      else { const t = ch || (k === 'espace' ? ' ' : ''); if (field) pw += t; else user += t; }
      shift = false; return;
    }
    if (state === 'fail' && k === '⏎') { retryUntil = 0; connect(); return; }
    if (state !== 'live' || !rfb) return;
    if (k === 'clic droit') { ptr(lastXY[0], lastXY[1], 4); ptr(lastXY[0], lastXY[1], 0); return; }
    const sym = ch ? ch.charCodeAt(0) : SYM[k]; if (!sym) return;
    const held = [...mods].map(m => MOD[m]); if (shift && ch) held.push(0xffe1);
    for (const m of held) rfb.sendKey(m, null, true);
    rfb.sendKey(sym, null, true); rfb.sendKey(sym, null, false);
    for (const m of held.reverse()) rfb.sendKey(m, null, false);
    shift = false; mods.clear();
  }
  kb.userData.onSelect = () => {
    const h = ray().intersectObject(kb, false)[0]; if (!h || !h.uv) return;
    const px = h.uv.x * W, py = (1 - h.uv.y) * KH;
    const k = keyRects.find(r => px >= r.x && px < r.x + r.w && py >= r.y && py < r.y + r.h);
    if (k) { click(); typeKey(k.k); }
  };
  /* ---- mouse ---- */
  /* the Mac is told of a move or a button only when it changes, as any mouse does. Until Dec 27, 2026 the same news went out 22 times a second,
     a held button too, and the Mac's arrow followed while its clicks did not take (the likely cause, not proven). */
  let told = '';
  function ptr(fx, fy, mask) { const x = Math.round(fx), y = Math.round(fy), s = x + ',' + y + ',' + mask; if (s === told) return; try { if (rfb && state === 'live') { rfb._RFB.messages.pointerEvent(rfb._sock, x, y, mask); told = s; } } catch (_) {} }
  /* a green ring where a click has just been sent to the Mac */
  const ring = new THREE.Mesh(new THREE.RingGeometry(.011, .016, 28), new THREE.MeshBasicMaterial({ color: G, transparent: true, depthTest: false, depthWrite: false, toneMapped: false })); ring.renderOrder = 9999; ring.visible = false; ring.raycast = () => {}; g.add(ring); let ringAt = 0;
  let view = { x: 0, y: 0, w: W, h: H, fw: W, fh: H }, lastSend = 0, lastMask = 0;
  let pin = null; const trail = [];
  /* a light tap on a trackpad goes down and up between two pictures, so the held button is never seen: the click itself then asks for one (Dec 27, 2026) */
  let sent = false, pend = 0, upAt = 0, keep = 0;
  function mouse(held) {
    const h = ray().intersectObject(screen, false)[0];
    if (!h || !h.uv || state !== 'live') { pend = 0; if (lastMask) { ptr(lastXY[0], lastXY[1], 0); lastMask = 0; } return; }
    const px = h.uv.x * view.w, py = (1 - h.uv.y) * view.h;
    const fx = Math.min(view.fw - 1, Math.max(0, (px - view.x) / view.w * view.fw)), fy = Math.min(view.fh - 1, Math.max(0, (py - view.y) / view.h * view.fh));
    const now = performance.now(); if (now < keep) return;                 /* a press lasts long enough for the Mac to take it */
    if (!held && !lastMask && sent && now - upAt > 400) sent = false;       /* dragged away and let go elsewhere */
    const tap = !held && !lastMask && pend && now - pend > 60, mask = held || tap ? 1 : 0;
    if (held && !lastMask) { if (pend) pend = 0; else sent = true; } if (tap) pend = 0; if (mask) { upAt = now; if (!lastMask) { keep = now + 90; ringAt = now; ring.position.copy(g.worldToLocal(h.point.clone())); ring.position.z += .006; } }
    /* a hand that presses shakes: the arrow stays where it was aimed until you clearly drag, so a click is a click */
    if (mask && !lastMask) { const a = trail.find(q => now - q[2] < 140 && Math.hypot(q[0] - fx, q[1] - fy) < view.fw * .015) || [fx, fy];   /* never where the arrow was before a quick move */ pin = [a[0], a[1], fx, fy]; } if (!mask) { if (lastMask && pin) { ptr(pin[0], pin[1], 0); lastXY = [pin[0], pin[1]]; pin = null; lastMask = 0; lastSend = now; return; } pin = null; trail.push([fx, fy, now]); if (trail.length > 12) trail.shift(); }
    if (pin) { if (Math.hypot(fx - pin[2], fy - pin[3]) > view.fw * .022) pin = null; else { if (mask !== lastMask || now - lastSend > 45) { ptr(pin[0], pin[1], mask); lastSend = now; lastMask = mask; lastXY = [pin[0], pin[1]]; } return; } }
    if (mask !== lastMask || now - lastSend > 45) { ptr(fx, fy, mask); lastSend = now; lastMask = mask; lastXY = [fx, fy]; }
  }
  function wheel(dy) { if (state !== 'live') return; const b = dy < 0 ? 8 : 16; ptr(lastXY[0], lastXY[1], b); ptr(lastXY[0], lastXY[1], 0); }

  /* ---- the picture ---- */
  let lastDraw = 0;
  let tw = 0, th = 0;
  function fit(img, cw, ch) {               /* the texture takes the picture's size; the pane keeps its frame and takes its shape */
    if (tex.image === img && tw === cw && th === ch) return;
    if (img === cv && (cv.width !== cw || cv.height !== ch)) { cv.width = cw; cv.height = ch; }
    tex.image = img; tw = cw; th = ch; tex.dispose();
    const a = cw / ch, sx = Math.min(1, a / (W / H)), sy = Math.min(1, (W / H) / a);
    screen.scale.set(sx, sy, 1);
  }
  function draw() {
    const src = rfb && rfb._canvas;
    if (state === 'live' && src && src.width > 1) {
      if (!fbDirty) return;                 /* nothing moved on the Mac: nothing to send to the headset */
      fbDirty = false;
      const k = Math.min(1, CAP / src.width, CAP / src.height), cw = Math.round(src.width * k), ch = Math.round(src.height * k);
      view = { x: 0, y: 0, w: cw, h: ch, fw: src.width, fh: src.height };
      if (k === 1) fit(src, cw, ch);        /* the Mac's own pixels, straight to the headset */
      else { fit(cv, cw, ch); const c = cv.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(src, 0, 0, cw, ch); }
      tex.needsUpdate = true; return;
    }
    fit(cv, W, H); view = { x: 0, y: 0, w: W, h: H, fw: W, fh: H };
    const c = cv.getContext('2d');
    c.fillStyle = '#020604'; c.fillRect(0, 0, W, H);
    {
      c.fillStyle = G; c.font = '700 40px ' + mono; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText('// ÉCRAN DU MAC MINI', W / 2, 150);
      c.fillStyle = '#bfe9d2'; c.font = '500 28px ' + mono;
      if (state === 'login') {
        c.fillText('Le Mac demande son compte. Tape sur le clavier, ⏎ pour valider.', W / 2, 250);
        [['Nom du compte', user], ['Mot de passe', '•'.repeat(pw.length)]].forEach(([l, v], i) => {
          rr(c, 340, 310 + i * 120, 600, 76, 8); c.fillStyle = 'rgba(56,245,154,.08)'; c.fill(); c.lineWidth = field === i ? 4 : 2; c.strokeStyle = field === i ? G : 'rgba(56,245,154,.4)'; c.stroke();
          c.fillStyle = '#6f9483'; c.font = '500 20px ' + mono; c.textAlign = 'left'; c.fillText(l, 344, 296 + i * 120);
          c.fillStyle = '#e8fff2'; c.font = '600 32px ' + mono; c.fillText(v + (field === i ? '▏' : ''), 360, 350 + i * 120);
        });
      } else {
        const words = note.split(' '); let line = '', yy = 300;
        for (const w of words) { if (c.measureText(line + ' ' + w).width > W - 200) { c.fillText(line, W / 2, yy); yy += 44; line = w; } else line = line ? line + ' ' + w : w; }
        c.fillText(line, W / 2, yy);
        if (state === 'fail') { c.fillStyle = G; c.fillText('⏎ sur le clavier pour réessayer', W / 2, yy + 80); }
      }
    }
    c.strokeStyle = G; c.lineWidth = 5; const L = 46, o = 8;
    for (const [cx, cy, sx, sy] of [[o, o, 1, 1], [W - o, o, -1, 1], [o, H - o, 1, -1], [W - o, H - o, -1, -1]]) { c.beginPath(); c.moveTo(cx, cy + sy * L); c.lineTo(cx, cy); c.lineTo(cx + sx * L, cy); c.stroke(); }
    tex.needsUpdate = true;
  }

  /* ---- moving, sizing, opening ---- */
  let drag = null;
  const _p = new THREE.Vector3(), _q = new THREE.Vector3(), _n = new THREE.Vector3(), _c = new THREE.Vector3();
  function faceCamera() { camera.getWorldPosition(_c); g.getWorldPosition(_p); g.lookAt(_n.set(_c.x, _p.y, _c.z)); }
  /* taken on the press; measured on the next frame, when the ray is this frame's own */
  function startDrag(kind, rc) { drag = { kind, rc: rc || ray(), fresh: true }; click(); }
  function measure() {
    const r = drag.rc.ray; g.getWorldPosition(_p); drag.fresh = false;
    if (drag.kind === 'move') { drag.d = _p.distanceTo(r.origin); r.at(drag.d, _q); drag.off = _p.clone().sub(_q); }
    else { drag.plane = new THREE.Plane().setFromNormalAndCoplanarPoint(new THREE.Vector3(0, 0, 1).applyQuaternion(g.getWorldQuaternion(new THREE.Quaternion())), _p);
      if (!r.intersectPlane(drag.plane, _q)) { drag = null; return; } drag.d0 = Math.max(.05, _q.distanceTo(_p)); drag.s0 = g.scale.x; }
  }
  function setOpen(on) {
    open = on;
    if (on) {
      camera.getWorldPosition(_c); camera.getWorldDirection(_n); _n.y = 0; if (_n.lengthSq() < 1e-6) _n.set(0, 0, -1); _n.normalize();
      _p.copy(_c).addScaledVector(_n, 1.7); _p.y = _c.y + .32;   /* never so low that the keyboard meets the floor, even sitting down */ g.parent.worldToLocal(_p); g.position.copy(_p); faceCamera();
      connect();
    } else { drop(); retryAt = retryUntil = 0; drag = null; say('idle'); }
  }
  /* the key on the wall */
  const w = .56, h = .16, r = h / 2, sh = new THREE.Shape();
  sh.moveTo(-w / 2 + r, -h / 2); sh.lineTo(w / 2 - r, -h / 2); sh.absarc(w / 2 - r, 0, r, -Math.PI / 2, Math.PI / 2); sh.lineTo(-w / 2 + r, h / 2); sh.absarc(-w / 2 + r, 0, r, Math.PI / 2, Math.PI * 1.5);
  const slabM = new THREE.MeshStandardMaterial({ color: 0x0c1610, roughness: .45, metalness: .2, emissive: new THREE.Color(G), emissiveIntensity: .08 });
  const slab = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .03, bevelEnabled: true, bevelThickness: .004, bevelSize: .004, bevelSegments: 2, curveSegments: 12 }), slabM);
  const kc = document.createElement('canvas'); kc.width = 512; kc.height = 146; { const k = kc.getContext('2d'); rr(k, 3, 3, 506, 140, 70); k.fillStyle = 'rgba(10,26,18,.96)'; k.fill(); k.lineWidth = 5; k.strokeStyle = G; k.stroke();
    k.fillStyle = '#e8fff2'; k.font = '700 50px ' + mono; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText('ÉCRAN', 256, 76); }
  const kt = new THREE.CanvasTexture(kc); kt.colorSpace = THREE.SRGBColorSpace;
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: kt, transparent: true, toneMapped: false, depthWrite: false })); face.position.z = .0345;
  const kg = new THREE.Group(); kg.add(slab, face); kg.position.set(x, y, .02); kg.visible = false; wall.add(kg);
  slab.name = 'mini-remote-key'; slab.userData = { hover: 0, press: 0, onSelect: () => { slab.userData.press = 1; click(); setOpen(!open); } };

  let allowedNow = false, shown = false;
  const inList = (m, on) => { const i = interactive.indexOf(m); if (on && i === -1) interactive.push(m); if (!on && i !== -1) interactive.splice(i, 1); };
  function update(dt, hovered, allowed, held) {
    if (!!allowed !== allowedNow) { allowedNow = !!allowed; kg.visible = allowedNow; inList(slab, allowedNow); if (!allowedNow && open) setOpen(false); }
    if (allowedNow) { const u = slab.userData, k = 1 - Math.pow(.0015, dt); u.hover += ((hovered === slab ? 1 : 0) - u.hover) * k; u.press = Math.max(0, u.press - dt * 5);
      kg.position.z = .02 + u.hover * .015 - u.press * .018; slabM.emissiveIntensity = (open ? .3 : .08) + u.hover * .3; }
    const want = allowedNow && open;
    if (want !== shown) { shown = want; g.visible = want; for (const m of meshes) inList(m, want); if (want) { kcv.width = W; kcv.height = KH; kdirty = true; lastDraw = 0; fbDirty = true; } else { kcv.width = kcv.height = 1; ktex.dispose(); tex.image = cv; tw = th = 0; cv.width = cv.height = 1; tex.dispose(); } }
    if (!shown) return;
    if (drag) {
      if (!held) drag = null;
      else if (drag.fresh) measure();
      else { const rr_ = drag.rc.ray;      /* the hand that took it */
        if (drag.kind === 'move') { rr_.at(drag.d, _q).add(drag.off); g.parent.worldToLocal(_q); g.position.copy(_q); faceCamera(); }
        else { g.getWorldPosition(_c); if (rr_.intersectPlane(drag.plane, _q)) g.scale.setScalar(Math.min(5, Math.max(.3, drag.s0 * _q.distanceTo(_c) / drag.d0))); } }
    } else if (hovered === screen || lastMask) mouse(held && hovered === screen);
    const now = performance.now(); { const a = (now - ringAt) / 600; ring.visible = !!ringAt && a < 1; if (ring.visible) { ring.scale.setScalar(1 + a); ring.material.opacity = 1 - a; } }
    if (state === 'fail' && retryAt && now > retryAt) { retryAt = 0; connect(true); }
    if (now - lastDraw > (state === 'live' ? (low ? 140 : 90) : 250)) { lastDraw = now; draw(); }
    if (kdirty || (flash && now - flashAt > 160)) { if (now - flashAt > 160) flash = null; kdirty = false; drawKeys(); }
  }
  return { group: g, screen, wallKey: slab, update, wheel, setOpen, get visible() { return shown; }, get state() { return state; }, get size() { return [tw, th]; }, get note() { return note; }, bar, grip, _type: typeKey };
}
