/* Who is here, for Ray only: a floating list of everybody connected right now and the room each is
   in, with a key to go and join them. Opened by the VISITEURS key on the lab wall; it comes up on
   your left (the Mac mini window comes up on your right). The list is the Mac mini's own
   (the status page's visitors, asked with Ray's pass).

     const who = makeRayUsers({ THREE, parent, wall, x, y, camera, interactive, ray, click, pass, go, mono, face })
     who.update(dt, hovered, allowed)                                                             */
const SERVER = 'https://vrlab.raymalone.com/mini';
const W = 900, H = 640, PW = 1.25, PH = PW * H / W, G = '#38f59a';
const ROOMS = { lab: 'Le lab', pluuume: 'Pluuume', cabine: 'Cabine d’essayage', pub: 'Malone’s', rack: 'Le rack', ville: 'Centre-ville', arcade: 'L’arcade', cinema: 'Le cinéma', cafe: 'Le café', gallery: 'La galerie', gym: 'Le gym', diner: 'Le diner', pizza: 'La pizzeria', books: 'La librairie', records: 'Le disquaire', flowers: 'Le fleuriste', barber: 'Le barbier', hotel: 'L’hôtel', toys: 'Les jouets', sweets: 'Glaces', museum: 'Le musée', flash: 'La Salle des 6e', deux: 'La Salle des 2e', premiere: 'La Salle de 1re', trois: 'La Salle des 3e', cinq: 'La Salle des 5e', roll: 'Bassliner 303', synapse: 'Synapse', voix: 'Studio de voix' };
function rr(c, x, y, w, h, r) { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); }

export function makeRayUsers({ THREE, parent, wall, x, y, camera, interactive, ray, click, pass, go, mono, face }) {
  const g = new THREE.Group(); g.visible = false; parent.add(g);
  const cv = document.createElement('canvas'); cv.width = cv.height = 1;   /* Dec 2026: no canvas until it is opened, none once closed */
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, depthWrite: false }));
  screen.name = 'ray-users'; screen.userData.hover = 0; g.add(screen);
  let open = false, shown = false, allowedNow = false, list = [], err = '', hits = [], next = 0, busy = false;

  function draw() {
    if (!open) return; if (cv.width !== W) { cv.width = W; cv.height = H; }
    const c = cv.getContext('2d'); hits = [];
    c.clearRect(0, 0, W, H);
    rr(c, 4, 4, W - 8, H - 8, 8); c.fillStyle = 'rgba(2,6,4,.78)'; c.fill(); c.lineWidth = 3; c.strokeStyle = 'rgba(56,245,154,.5)'; c.stroke();
    c.fillStyle = G; c.font = '700 34px ' + mono; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('// QUI EST LÀ', 34, 50);
    rr(c, W - 84, 22, 56, 56, 28); c.fillStyle = 'rgba(56,245,154,.12)'; c.fill(); c.stroke(); c.fillStyle = '#e8fff2'; c.font = '700 34px ' + face; c.textAlign = 'center'; c.fillText('✕', W - 56, 52);
    hits.push({ x: W - 84, y: 22, w: 56, h: 56, on: () => { open = false; } });
    c.textAlign = 'left';
    if (err) { c.fillStyle = '#ff8a8a'; c.font = '500 24px ' + mono; c.fillText(err.slice(0, 60), 34, H - 34); }
    if (!list.length && !err) { c.fillStyle = '#6f9483'; c.font = '500 26px ' + mono; c.fillText('Personne d’autre pour le moment.', 34, 130); }
    list.slice(0, 9).forEach((v, i) => {
      const yy = 100 + i * 58;
      c.fillStyle = 'rgba(56,245,154,.06)'; c.fillRect(24, yy, W - 48, 50);
      c.fillStyle = '#e8fff2'; c.font = '700 28px ' + mono; c.fillText(String(v.name || '?').slice(0, 14), 40, yy + 26);
      c.fillStyle = '#bfe9d2'; c.font = '500 24px ' + mono; c.fillText(String(ROOMS[v.space] || v.space || '?').slice(0, 15), 290, yy + 26);
      rr(c, W - 360, yy + 4, 170, 42, 21); c.fillStyle = G; c.fill(); c.fillStyle = '#021008'; c.font = '700 22px ' + mono; c.textAlign = 'center'; c.fillText('Y ALLER ➜', W - 275, yy + 26);
      hits.push({ x: W - 360, y: yy + 4, w: 170, h: 42, on: () => { open = false; go(v.space || 'lab'); } });
      const key = v.name + '|' + v.ip, sure = kickSure === key && performance.now() - kickAt < 3000;
      rr(c, W - 180, yy + 4, 146, 42, 21); c.fillStyle = sure ? '#e0565a' : 'rgba(224,86,90,.18)'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#e0565a'; c.stroke();
      c.fillStyle = '#ffe9e9'; c.fillText(sure ? 'SÛR ?' : 'SORTIR', W - 107, yy + 26); c.textAlign = 'left';
      hits.push({ x: W - 180, y: yy + 4, w: 146, h: 42, on: () => { if (sure) { kickSure = null; kick(v); } else { kickSure = key; kickAt = performance.now(); } } });
    });
    tex.needsUpdate = true;
  }
  screen.userData.onSelect = () => {
    const h = ray().intersectObject(screen, false)[0]; if (!h || !h.uv) return;
    const px = h.uv.x * W, py = (1 - h.uv.y) * H, b = hits.find(b => px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h);
    if (b) { click(); b.on(); draw(); }
  };
  let kickSure = null, kickAt = 0;
  async function kick(v) {   /* shows them the door: they land back on the front page */
    try { const r = await fetch(SERVER.replace(/\/mini$/, '/kick'), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ray: pass(), name: v.name, ip: v.ip }) });
      const j = await r.json(); err = r.ok ? (j.ok ? v.name + ' est sorti.' : 'Introuvable.') : (j.error || 'Erreur'); } catch (e) { err = 'Le relais ne répond pas.'; }
    next = 0; draw();
  }
  async function refresh() {
    if (busy) return; busy = true;
    try {
      const r = await fetch(SERVER + '/status', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ray: pass() }) });
      const j = await r.json(); if (!r.ok) throw new Error(j.error || 'Erreur ' + r.status);
      list = ((j.visitors && j.visitors.now) || []).filter(v => !/^ray$/i.test(String(v.name || '').trim())); err = '';
    } catch (e) { err = e.message || 'Le Mac mini ne répond pas.'; }
    busy = false; draw();
  }
  /* the key on the wall */
  const w = .56, h = .16, r = h / 2, sh = new THREE.Shape();
  sh.moveTo(-w / 2 + r, -h / 2); sh.lineTo(w / 2 - r, -h / 2); sh.absarc(w / 2 - r, 0, r, -Math.PI / 2, Math.PI / 2); sh.lineTo(-w / 2 + r, h / 2); sh.absarc(-w / 2 + r, 0, r, Math.PI / 2, Math.PI * 1.5);
  const slabM = new THREE.MeshStandardMaterial({ color: 0x0c1610, roughness: .45, metalness: .2, emissive: new THREE.Color(G), emissiveIntensity: .08 });
  const slab = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .03, bevelEnabled: true, bevelThickness: .004, bevelSize: .004, bevelSegments: 2, curveSegments: 12 }), slabM);
  const kc = document.createElement('canvas'); kc.width = 512; kc.height = 146; { const k = kc.getContext('2d'); rr(k, 3, 3, 506, 140, 70); k.fillStyle = 'rgba(10,26,18,.96)'; k.fill(); k.lineWidth = 5; k.strokeStyle = G; k.stroke();
    k.fillStyle = '#e8fff2'; k.font = '700 46px ' + mono; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText('VISITEURS', 256, 76); }
  const kt = new THREE.CanvasTexture(kc); kt.colorSpace = THREE.SRGBColorSpace;
  const top = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: kt, transparent: true, toneMapped: false, depthWrite: false })); top.position.z = .0345;
  const kg = new THREE.Group(); kg.add(slab, top); kg.position.set(x, y, .02); kg.visible = false; wall.add(kg);
  slab.name = 'ray-users-key'; slab.userData = { hover: 0, press: 0, onSelect: () => { slab.userData.press = 1; click(); setOpen(!open); } };
  const _p = new THREE.Vector3(), _n = new THREE.Vector3(), _c = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
  function setOpen(on) {
    open = on;
    if (on) {   /* up on your left */
      camera.getWorldPosition(_c); camera.getWorldDirection(_n); _n.y = 0; if (_n.lengthSq() < 1e-6) _n.set(0, 0, -1); _n.normalize().applyAxisAngle(UP, .55);
      _p.copy(_c).addScaledVector(_n, 1.5); _p.y = _c.y - .05; g.parent.worldToLocal(_p); g.position.copy(_p);
      g.getWorldPosition(_p); g.lookAt(_n.set(_c.x, _p.y, _c.z));
      next = 0; draw();
    }
  }
  const inList = (m, on) => { const i = interactive.indexOf(m); if (on && i === -1) interactive.push(m); if (!on && i !== -1) interactive.splice(i, 1); };
  function update(dt, hovered, allowed) {
    if (!!allowed !== allowedNow) { allowedNow = !!allowed; kg.visible = allowedNow; inList(slab, allowedNow); if (!allowedNow) open = false; }
    if (allowedNow) { const u = slab.userData, k = 1 - Math.pow(.0015, dt); u.hover += ((hovered === slab ? 1 : 0) - u.hover) * k; u.press = Math.max(0, u.press - dt * 5);
      kg.position.z = .02 + u.hover * .015 - u.press * .018; slabM.emissiveIntensity = (open ? .3 : .08) + u.hover * .3; }
    const want = allowedNow && open;
    if (want !== shown) { shown = want; g.visible = want; inList(screen, want); if (!want) { cv.width = cv.height = 1; tex.dispose(); } else draw(); }
    if (!shown) return;
    const now = performance.now(); if (now >= next) { next = now + 4000; refresh(); }
  }
  return { group: g, screen, wallKey: slab, update, setOpen, get visible() { return shown; }, _set: l => { list = l; draw(); } };
}
