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
const W = 1024, VIEW = 880, PW = 2.2, PH = PW * VIEW / W;

export function makeMiniPanel({ THREE, parent, x, y, interactive, ray, click, pass, face, mono, accent, anisotropy = 4 }) {
  const g = new THREE.Group();
  g.position.set(x, y, 0.03);
  g.visible = false;
  parent.add(g);

  const view = document.createElement('canvas'); view.width = W; view.height = VIEW;
  const page = document.createElement('canvas'); page.width = W; page.height = 1200;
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
    k.beginPath(); k.arc(128, 128, 118, 0, 7); k.fillStyle = 'rgba(5,8,13,0.88)'; k.fill();
    k.lineWidth = 8; k.strokeStyle = accent; k.stroke();
    k.fillStyle = '#f2f7ff'; k.beginPath();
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
  screen.userData.onSelect = () => {
    const h = ray().intersectObject(screen, false)[0];
    if (!h || !h.uv) return;
    const px = h.uv.x * W, py = (1 - h.uv.y) * VIEW + top;
    const b = buttons.find(b => px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h);
    if (b) { click(); b.press(); }
  };
  const meshes = [screen, ...keys];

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
  const rr = (c, x, y, w, h, r) => { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); };
  const fit = (c, s, w) => { s = String(s ?? ''); if (c.measureText(s).width <= w) return s; while (s.length > 1 && c.measureText(s + '…').width > w) s = s.slice(0, -1); return s + '…'; };

  function draw() {
    const need = layout(null);
    if (page.height !== need) page.height = need;
    const c = page.getContext('2d');
    buttons = [];
    layout(c);
    height = Math.max(VIEW, need);
    top = Math.max(0, Math.min(height - VIEW, top));
    const v = view.getContext('2d');
    v.clearRect(0, 0, W, VIEW);
    rr(v, 4, 4, W - 8, VIEW - 8, 28); v.fillStyle = 'rgba(5,8,13,0.93)'; v.fill();
    v.save(); rr(v, 4, 4, W - 8, VIEW - 8, 28); v.clip();
    v.drawImage(page, 0, top, W, VIEW, 0, 0, W, VIEW);
    /* scroll bar */
    if (height > VIEW) {
      const bh = Math.max(60, VIEW * VIEW / height), by = (VIEW - bh) * top / (height - VIEW);
      rr(v, W - 16, by + 6, 8, bh - 12, 4); v.fillStyle = 'rgba(160,215,255,0.35)'; v.fill();
    }
    if (toast && performance.now() - toastAt < 3500) {
      v.font = '600 26px ' + face; const tw = Math.min(W - 80, v.measureText(toast).width + 48);
      rr(v, (W - tw) / 2, VIEW - 74, tw, 52, 26); v.fillStyle = accent; v.fill();
      v.fillStyle = '#04121a'; v.textAlign = 'center'; v.textBaseline = 'middle'; v.fillText(fit(v, toast, tw - 40), W / 2, VIEW - 48);
    }
    v.restore();
    v.lineWidth = 4; v.strokeStyle = 'rgba(160,215,255,0.35)'; rr(v, 4, 4, W - 8, VIEW - 8, 28); v.stroke();
    tex.needsUpdate = true;
  }

  /* lays the page out; with c = null only measures (returns the height) */
  function layout(c) {
    let y = 28;
    const P = 32, IW = W - P * 2;
    const text = (s, x, yy, font, color, align = 'left', maxW = 9999) => {
      if (!c) return; c.font = font; c.fillStyle = color; c.textAlign = align; c.textBaseline = 'alphabetic'; c.fillText(fit(c, s, maxW), x, yy);
    };
    const btn = (label, x, yy, key, run, w) => {
      if (c) {
        c.font = '600 22px ' + face;
        const on = sure === key && performance.now() - sureAt < 3000, l = on ? 'Sûr ?' : label;
        w = w || c.measureText(l).width + 34;
        rr(c, x - w, yy, w, 38, 19); c.fillStyle = on ? '#e0565a' : 'rgba(160,215,255,0.12)'; c.fill();
        c.lineWidth = 2; c.strokeStyle = on ? '#e0565a' : 'rgba(160,215,255,0.45)'; c.stroke();
        c.fillStyle = '#f2f7ff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(l, x - w / 2, yy + 20);
        buttons.push({ x: x - w, y: yy, w, h: 38, press: key ? twice(key, run) : run });
      }
      return (w || 120) + 10;
    };
    const head = (s) => { y += 22; text(s.toUpperCase(), P, y + 24, '700 24px ' + mono, accent); y += 44; if (c) { c.fillStyle = 'rgba(160,215,255,0.18)'; c.fillRect(P, y - 10, IW, 2); } };
    const bg = c ? c : null;
    if (bg) { bg.clearRect(0, 0, W, page.height); }

    /* header */
    text(data ? (data.machine.name || 'Mac mini') : 'Mac mini', P, y + 44, '700 44px ' + face, '#f2f7ff');
    text(data ? 'mis à jour ' + new Date().toLocaleTimeString('fr-CA') : '', W - P, y + 40, '500 22px ' + mono, '#8a98ab', 'right');
    y += 62;
    if (data) { const m = data.machine; text([m.chip, 'macOS ' + m.macos, m.ip].filter(Boolean).join(' · '), P, y + 26, '500 24px ' + mono, '#8a98ab', 'left', IW); }
    y += 40;
    if (err) { text(err, P, y + 30, '600 26px ' + face, '#ff8a8a', 'left', IW); y += 50; }
    if (!data) { text(err ? '' : 'Je demande au Mac mini…', P, y + 30, '500 28px ' + face, '#cfdbe9'); return y + 80; }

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
    const cw = (IW - 16) / 2, ch = 128;
    stats.forEach(([k, v, s, p], i) => {
      const sx = P + (i % 2) * (cw + 16), sy = y + Math.floor(i / 2) * (ch + 14);
      if (!c) return;
      rr(c, sx, sy, cw, ch, 16); c.fillStyle = 'rgba(160,215,255,0.07)'; c.fill();
      text(k.toUpperCase(), sx + 18, sy + 32, '600 19px ' + mono, '#8a98ab');
      text(v, sx + 18, sy + 72, '700 34px ' + face, '#f2f7ff', 'left', cw - 36);
      text(s, sx + 18, sy + 100, '500 18px ' + mono, '#8a98ab', 'left', cw - 36);
      if (p != null) {
        rr(c, sx + 18, sy + 110, cw - 36, 8, 4); c.fillStyle = 'rgba(160,215,255,0.15)'; c.fill();
        rr(c, sx + 18, sy + 110, (cw - 36) * Math.min(1, Math.max(0, p / 100)), 8, 4);
        c.fillStyle = p > 85 ? '#e0565a' : p > 65 ? '#e0b456' : accent; c.fill();
      }
    });
    y += 3 * (ch + 14);

    /* services */
    head('Services');
    for (const s of data.services || []) {
      if (c) {
        c.beginPath(); c.arc(P + 9, y + 20, 8, 0, 7); c.fillStyle = s.running ? '#4ad38a' : s.loaded ? '#e0b456' : '#5a6472'; c.fill();
        const state = s.running ? 'tourne' + (s.pid ? ' · ' + s.pid : '') : s.loaded ? (s.every ? 'attend (toutes les ' + s.every + ' s)' : 'arrêté' + (s.last_exit && s.last_exit !== '0' ? ' · sortie ' + s.last_exit : '')) : 'pas chargé';
        text(s.name, P + 28, y + 28, '600 25px ' + face, '#f2f7ff', 'left', 330);
        text(state, P + 370, y + 28, '500 21px ' + mono, '#8a98ab', 'left', 260);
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
    if (V.now && V.now.length) { for (const v of V.now) { text('● ' + v.name + '  ·  ' + (v.space || '') + '  ·  ' + place(v) + '  ·  ' + v.ip, P, y + 28, '600 23px ' + face, '#4ad38a', 'left', IW); y += 38; } }
    else { text('Personne dans le lab en ce moment.', P, y + 28, '500 23px ' + face, '#8a98ab'); y += 38; }
    for (const v of (V.past || []).slice(0, 25)) {
      text(v.name, P, y + 28, '600 22px ' + face, '#f2f7ff', 'left', 170);
      text(when(v.in) + (v.out ? ' · ' + dur((v.out - v.in) / 1000) : ''), P + 180, y + 28, '500 20px ' + mono, '#8a98ab', 'left', 250);
      text(place(v), P + 440, y + 28, '500 21px ' + face, '#cfdbe9', 'left', 300);
      text(v.ip, W - P, y + 28, '500 19px ' + mono, '#8a98ab', 'right', 210);
      y += 34;
    }
    y += 8;
    text((V.total ? V.total + ' visites gardées sur le Mac mini.' : '') + (V.relay === false ? ' Le relais ne répond pas.' : ''), P, y + 28, '500 20px ' + mono, '#8a98ab', 'left', IW - 260);
    btn('Effacer la liste', W - P, y, 'clear-visitors', () => act({ do: 'clear-visitors' }));
    y += 52;

    /* processes */
    head(`Processus · les ${(data.processes || []).length} plus actifs sur ${data.process_count}`);
    for (const p of (data.processes || []).slice(0, 40)) {
      text(p.name + (p.mine ? '' : ' · système'), P, y + 28, '600 22px ' + face, p.mine ? '#f2f7ff' : '#8a98ab', 'left', 360);
      text(String(p.pid), P + 380, y + 28, '500 20px ' + mono, '#8a98ab');
      text(p.cpu.toFixed(1) + ' %', P + 510, y + 28, '500 20px ' + mono, '#cfdbe9');
      text(MB(p.mem), P + 630, y + 28, '500 20px ' + mono, '#cfdbe9');
      if (p.mine) btn('Arrêter', W - P, y + 2, 'kill ' + p.pid, () => act({ do: 'kill', id: String(p.pid) }));
      y += 46;
    }

    /* ports */
    head('Ports ouverts');
    for (const p of data.ports || []) {
      text(p.name, P, y + 26, '600 22px ' + face, '#f2f7ff', 'left', 340);
      text(String(p.pid), P + 360, y + 26, '500 20px ' + mono, '#8a98ab');
      text(p.addr, P + 480, y + 26, '500 20px ' + mono, '#cfdbe9', 'left', IW - 480);
      y += 34;
    }

    /* logs */
    head('Journaux');
    const names = Object.keys(data.logs || {});
    if (!logTab || !names.includes(logTab)) logTab = names[0];
    let lx = P;
    for (const n of names) {
      if (c) {
        c.font = '600 22px ' + face; const w = c.measureText(n).width + 34;
        rr(c, lx, y, w, 38, 19); c.fillStyle = n === logTab ? accent : 'rgba(160,215,255,0.12)'; c.fill();
        c.fillStyle = n === logTab ? '#04121a' : '#f2f7ff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n, lx + w / 2, y + 20);
        const tab = n; buttons.push({ x: lx, y, w, h: 38, press: () => { logTab = tab; dirty = true; } });
        lx += w + 10;
      }
    }
    y += 52;
    const lines = ((data.logs || {})[logTab] || []).slice(-30);
    if (!lines.length) { text('(vide)', P, y + 24, '500 19px ' + mono, '#8a98ab'); y += 30; }
    for (const l of lines) { text(l, P, y + 22, '500 17px ' + mono, '#b9c6d6', 'left', IW); y += 25; }
    return y + 40;
  }

  function update(dt, hovered, allowed) {
    const want = !!allowed;
    if (want !== shown) {
      shown = want; g.visible = want;
      for (const m of meshes) { const i = interactive.indexOf(m); if (want && i === -1) interactive.push(m); if (!want && i !== -1) interactive.splice(i, 1); }
      if (want) { next = 0; top = 0; } else { data = null; err = ''; }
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
    if (dirty) { dirty = false; draw(); }
  }

  return { group: g, screen, meshes, update, scroll, get visible() { return shown; }, _state: () => ({ data, err, top, height, buttons: buttons.length }) };
}
