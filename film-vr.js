/* ---------------------------------------------------------------------------
   THE CHAIR, behind the pub. A bare room: four concrete walls, a bulb, one
   chair. Sit down and the room goes out: seven thousand years go by around you,
   the film « Ce qu’on a fait ensuite », five minutes, and you fly through it
   without leaving the chair (the worlds are film-world.js, the data is film/).

   Nothing tilts: the flight only moves and turns, slowly, and each change of
   age passes through the dark. Press anything and a key to stop comes up; when
   it is over the room comes back. Everybody sees it alone.
   --------------------------------------------------------------------------- */
import { roomKit } from './room-kit.js';
import { lang } from './lang.js';
import { PHONE, HEADSET2 } from './lean.js';
const AT = new URL('./film/', import.meta.url).href, FONT = '"Avenir Next", "Helvetica Neue", Arial, sans-serif', P = Math.PI, END = 300;
const CUT = [27, 50, 67, 88, 104.2, 136, 161, 173.6, 194.4, 204, 217, 277, 286.6], NEAR = .55, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), sm = x => { x = cl(x); return x * x * (3 - 2 * x); };
const sceneAt = t => { let n = 0; while (n < CUT.length && t >= CUT[n]) n++; return n; };

export function mount(ctx) {
  const W = 4.4, D = 5, H = 2.9, hw = W / 2, hd = D / 2, R = roomKit(ctx, 811), { THREE, group, tex, plane } = R, { camera, renderer } = ctx, lite = !!ctx.low || PHONE || HEADSET2;
  /* ---- the room: poured concrete, the marks of its boards, a drain, a bulb, a chair ---- */
  const bare = new THREE.Group(); group.add(bare);
  const concrete = (c, boards, w = 512, h = 512) => tex(w, h, g => { g.fillStyle = c; g.fillRect(0, 0, w, h); for (let i = 0; i < 1500; i++) { const v = R.rnd(); g.fillStyle = v < .5 ? `rgba(0,0,0,${R.rnd() * .05})` : `rgba(255,255,255,${R.rnd() * .045})`; const r = 2 + R.rnd() * 26; g.beginPath(); g.ellipse(R.rnd() * w, R.rnd() * h, r, r * (.4 + R.rnd() * .6), R.rnd() * 3, 0, 7); g.fill(); }
    if (boards) { for (let y = 0; y < h; y += h / 7) { g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(0, y, w, 2); g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(0, y + 2, w, 2); } for (let i = 0; i < 9; i++) { g.fillStyle = 'rgba(0,0,0,.30)'; g.beginPath(); g.arc((i % 3 + .5) * w / 3, (Math.floor(i / 3) + .5) * h / 3, 4, 0, 7); g.fill(); } }
    for (let i = 0; i < 5; i++) { const x = R.rnd() * w, l = g.createLinearGradient(0, 0, 0, h); l.addColorStop(0, 'rgba(20,18,14,.16)'); l.addColorStop(1, 'rgba(20,18,14,0)'); g.fillStyle = l; g.fillRect(x, 0, 6 + R.rnd() * 26, h * (.4 + R.rnd() * .6)); } });
  const M = (map, r = .92) => new THREE.MeshStandardMaterial({ map, roughness: r }), wall = M(concrete('#8d8b86', true)), back = M(concrete('#86847f', true)), into = m => { group.remove(m); bare.add(m); return m; };
  into(plane(W, H, wall, 0, H / 2, -hd)); into(plane(W, H, back, 0, H / 2, hd, P)); into(plane(D, H, back, -hw, H / 2, 0, P / 2)); into(plane(D, H, wall, hw, H / 2, 0, -P / 2));
  into(plane(W, D, M(concrete('#74726d', false, 1024, 1024), .8), 0, 0, 0, 0, -P / 2)); into(plane(W, D, M(concrete('#7c7a75', false)), 0, H, 0, 0, P / 2));
  const grey = new THREE.MeshStandardMaterial({ color: '#5d5b57', roughness: .9 }), iron = new THREE.MeshStandardMaterial({ color: '#23252a', roughness: .45, metalness: .8, envMap: R.ENV, envMapIntensity: .5 }), wood = new THREE.MeshStandardMaterial({ map: tex(512, 256, (g, w, h) => { g.fillStyle = '#8a5f3a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 150; i++) { g.strokeStyle = `rgba(50,26,10,${.05 + R.rnd() * .16})`; g.lineWidth = .6 + R.rnd() * 2; const y = R.rnd() * h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + R.rnd() * 14 - 7, w * .7, y + R.rnd() * 14 - 7, w, y); g.stroke(); } }), roughness: .5, envMap: R.ENV, envMapIntensity: .35 });
  const add = (g, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, to = bare) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.raycast = () => {}; to.add(o); return o; };
  add(new THREE.CircleGeometry(.09, 24), iron, 1.1, .004, .6, -P / 2); add(new THREE.CylinderGeometry(.045, .045, H, 16), grey, -hw + .10, H / 2, -hd + .10); add(new THREE.CylinderGeometry(.045, .045, W, 16), grey, 0, H - .10, -hd + .10, 0, 0, P / 2);
  /* the chair: bent wood on a round-tube frame, turned toward the empty wall */
  { const c = new THREE.Group(); c.position.set(0, 0, -.55); bare.add(c); const tube = (pts, r = .013) => add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(q => new THREE.Vector3(...q)), false, 'catmullrom', .2), 40, r, 10), iron, 0, 0, 0, 0, 0, 0, c);
    for (const e of [-1, 1]) { tube([[e * .20, 0, -.21], [e * .19, .43, -.18], [e * .19, .455, -.10], [e * .19, .455, .14], [e * .19, .50, .185], [e * .185, .86, .265]]); tube([[e * .20, 0, .27], [e * .19, .25, .20], [e * .19, .445, .13]]); for (const z of [-.21, .27]) add(new THREE.CylinderGeometry(.018, .02, .02, 14), grey, e * .20, .01, z, 0, 0, 0, c); } tube([[-.19, .25, .20], [.19, .25, .20]], .009);
    const bent = (w, d, f) => { const g = new THREE.BoxGeometry(w, .014, d, 24, 1, 24), p = g.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i), z = p.getZ(i); const u = x / (w / 2), v = z / (d / 2), k = 1 - .10 * Math.pow(Math.abs(u), 5) * Math.pow(Math.abs(v), 5); p.setX(i, x * k); p.setZ(i, z * k); p.setY(i, p.getY(i) + f(u, v)); } g.computeVertexNormals(); return g; };
    add(bent(.43, .41, (u, v) => .012 * u * u - .02 * Math.max(0, -v - .55) ** 2 * 5), wood, 0, .474, -.01, 0, 0, 0, c); add(bent(.42, .21, u => -.035 * u * u), wood, 0, .775, .238, -P / 2 + .2, 0, 0, c); }
  /* the bulb, on its wire */
  add(new THREE.CylinderGeometry(.004, .004, .72, 8), iron, 0, H - .36, -.9); add(new THREE.CylinderGeometry(.019, .022, .06, 16), iron, 0, H - .74, -.9);
  const glow = new THREE.MeshBasicMaterial({ color: '#ffe2b0', toneMapped: false }), bulb = add(new THREE.SphereGeometry(.036, 20, 16), glow, 0, H - .80, -.9); bulb.scale.y = 1.25;
  const lamp = new THREE.PointLight(0xffdcae, 9, 12, 1.6), soft = new THREE.HemisphereLight(0xcfd6e2, 0x4a443c, .55); lamp.position.set(0, H - .84, -.9); bare.add(lamp, soft);
  { const s = tex(256, 256, (g, w) => { const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); r.addColorStop(0, 'rgba(0,0,0,.62)'); r.addColorStop(.5, 'rgba(0,0,0,.28)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); }), m = add(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: s, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 }), 0, .006, -.50, -P / 2); m.renderOrder = 1; }
  { const before = new Set(group.children); R.exitDoor(0, hd - .06, P, { color: '#2b2622', label: 'Le pub' }); for (const o of [...group.children]) if (!before.has(o)) bare.attach(o); }
  const chair = R.seat(0, -.55, 0, .40, 0, .62), before = new Set(group.children); R.build(); for (const o of [...group.children]) if (!before.has(o)) bare.attach(o);

  /* ---- words: the ages, in the visitor's language; the sentences too, when no voice speaks it ---- */
  let words = null; const L = () => lang(), VO = () => ['fr', 'en', 'es', 'zh', 'ja'].includes(L()) ? L() : 'en', t8 = o => !o ? '' : typeof o === 'string' ? o : (o[L()] ?? o.en ?? o.fr ?? '');
  const face = new THREE.Group(); group.add(face); face.visible = false;
  const card = (w, h, cw, ch) => { const cv = document.createElement('canvas'); cv.width = cw; cv.height = ch; const map = new THREE.CanvasTexture(cv); map.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, transparent: true, opacity: 0, depthTest: false, depthWrite: false, toneMapped: false, fog: false })); m.renderOrder = 60; m.raycast = () => {}; face.add(m); let was = null;
    return { m, say(a, b, big) { const k = a + '|' + b; if (k === was) return; was = k; const g = cv.getContext('2d'); g.clearRect(0, 0, cw, ch); if (!big) { g.save(); g.translate(cw * .36, ch * .5); g.scale(cw * .36 / (ch * .5), 1); const s = g.createRadialGradient(0, 0, 0, 0, 0, ch * .5); s.addColorStop(0, 'rgba(6,8,14,.62)'); s.addColorStop(.6, 'rgba(6,8,14,.42)'); s.addColorStop(1, 'rgba(6,8,14,0)'); g.fillStyle = s; g.fillRect(-ch, -ch, ch * 2, ch * 2); g.restore(); } g.shadowColor = 'rgba(0,0,0,.95)'; g.shadowBlur = 16; g.fillStyle = '#f7f5f0'; g.textAlign = big ? 'center' : 'left'; g.textBaseline = 'middle';
        if (big) { g.font = `300 ${Math.round(ch * .36)}px ${FONT}`; try { g.letterSpacing = '14px'; } catch (_) {} g.fillText(a, cw / 2, ch / 2, cw - 60); try { g.letterSpacing = '0px'; } catch (_) {} }
        else { if (a) { g.font = `300 ${Math.round(ch * .36)}px ${FONT}`; g.fillText(a, 24, ch * .32, cw - 48); } g.font = `400 ${Math.round(ch * .20)}px ${FONT}`; g.fillText(b, 26, a ? ch * .72 : ch * .5, cw - 52); } map.needsUpdate = true; } }; };
  const chip = card(1.10, .275, 1024, 256), sub = card(1.9, .238, 1536, 192), big = card(2.2, .37, 1536, 256); chip.m.position.set(-.52, -.52, -2.1); chip.m.rotation.set(-.2, .2, 0); sub.m.position.set(0, -.80, -2.1); sub.m.rotation.x = -.32; big.m.position.set(0, .10, -2.6);
  /* the key to stop: comes up when you press anything, and goes again */
  const keyT = tex(768, 144, (g, w, h) => { g.clearRect(0, 0, w, h); g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, 66); g.fillStyle = 'rgba(14,16,22,.92)'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#e9d3a4'; g.stroke(); g.fillStyle = '#f7f1e4'; g.font = `600 48px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Revenir dans la pièce', w / 2, h / 2 + 2, w - 70); });
  const stopKey = new THREE.Mesh(new THREE.PlaneGeometry(.8, .15), new THREE.MeshBasicMaterial({ map: keyT, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, side: THREE.DoubleSide })); stopKey.name = 'film-stop'; stopKey.renderOrder = 61; stopKey.visible = false; group.add(stopKey); R.keys.push(stopKey); stopKey.userData = { hover: 0, onSelect: () => { ctx.click(); quit(); } };
  /* a line on the wall before you, while it is not ready */
  const wait = new THREE.Mesh(new THREE.PlaneGeometry(1.5, .1875), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthTest: false, depthWrite: false, toneMapped: false, map: tex(1024, 128, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#f4ead6'; g.font = `400 52px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Un instant…', w / 2, h / 2, w - 20); }) })); wait.position.set(0, 1.45, -hd + .5); wait.renderOrder = 59; wait.raycast = () => {}; group.add(wait);

  /* ---- the film: its worlds, its way through them, its sound ---- */
  let film = null, way = null, coming = null, broken = false, gone = false; const held = new Set();
  const get = () => coming ??= (async () => { const [{ makeFilm }, v, w] = await Promise.all([import('./film-world.js'), fetch(AT + 'vol.json').then(r => r.json()), fetch(AT + 'words.json').then(r => r.json())]); way = v; words = w; const f = await makeFilm({ THREE, renderer, lite, base: AT }); if (gone) { f.dispose(); return; } film = f; group.add(f.group); f.group.visible = false; await want(0); })().catch(e => { console.warn('film', e); broken = true; coming = null; });
  const ready = new Set(), want = async n => { if (n > 13 || held.has(n) || !film) return; held.add(n); try { await film.load(n); ready.add(n); } catch (e) { held.delete(n); throw e; } }, let_ = n => { if (held.has(n) && film) { held.delete(n); ready.delete(n); film.drop(n); } };
  const eyeAt = (t, o) => { const p = way.p, N = p.length / 4 - 1, x = cl(t / way.step, 0, N - .001), i = Math.floor(x), k = x - i, a = i * 4; for (let j = 0; j < 4; j++) o[j] = p[a + j] + (p[a + 4 + j] - p[a + j]) * k; return o; };
  let music = null, duck = null, voices = new Map(), playing = [], said = new Set();
  const sound = () => { const A = R.audio(); if (!A || music) return; music = new Audio(AT + 'music.m4a'); music.preload = 'auto'; music.crossOrigin = 'anonymous'; duck = A.ac.createGain(); try { A.ac.createMediaElementSource(music).connect(duck); duck.connect(A.out); } catch (e) { console.warn('film son', e); } };
  const voice = id => { const A = R.audio(); if (!A) return Promise.resolve(null); const k = VO() + '/' + id; if (!voices.has(k)) voices.set(k, fetch(AT + 'voix/' + k + '.m4a').then(r => r.ok ? r : fetch(AT + 'voix/en/' + id + '.m4a')).then(r => r.arrayBuffer()).then(b => A.ac.decodeAudioData(b)).catch(() => null)); return voices.get(k); };
  const hush = () => { for (const s of playing) try { s.stop(); } catch (_) {} playing = []; if (music) music.pause(); };
  const speak = (l, late) => voice(l.id).then(b => { const A = R.audio(); if (!b || !on || !A) return; const s = A.ac.createBufferSource(); s.buffer = b; s.connect(A.out); const off = Math.max(0, clock - l.at); if (off < b.duration) { s.start(0, off); playing.push(s); } });

  /* ---- sitting down, flying, coming back ---- */
  let on = false, clock = 0, dark = 0, showKey = 0, kept = null, sat = null, since = 0, stall = 0; const q = [0, 0, 0, 0], eye = new THREE.Vector3(), seatAt = new THREE.Vector3(), _v = new THREE.Vector3(), _d = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0); let yaw0 = 0;
  const hud = v => { const h = document.getElementById('hud'); if (h) h.style.opacity = v ? '' : '0'; };
  const begin = () => { if (on || !film || !ready.has(0)) return; on = true; hud(0); clock = 0; since = 0; said.clear(); camera.getWorldPosition(seatAt); group.worldToLocal(seatAt); yaw0 = sat.yaw; const f = ctx.scene.fog; kept = { near: camera.near, far: camera.far, a: f && f.near, b: f && f.far, bg: ctx.scene.background }; camera.near = .05; camera.far = 4000; camera.updateProjectionMatrix(); bare.visible = false; wait.visible = false; film.group.visible = face.visible = true; if (music) { try { music.currentTime = 0; } catch (_) {} music.play().catch(() => {}); } };
  const over = () => { if (!on) return; on = false; hud(1); hush(); film.fade = 0; film.group.visible = face.visible = stopKey.visible = false; bare.visible = true; camera.near = kept.near; camera.far = kept.far; camera.updateProjectionMatrix(); lamp.intensity = 0; dark = 1; for (const n of [...held]) if (n) let_(n); want(0).catch(() => {}); };
  const quit = () => { const was = on; over(); if (was || sat) R.riseHere(); };
  R.setAdrift(() => on);
  { const old = chairKey(); function chairKey() { const k = R.keys.find(m => m.name === 'room-seat'), f = k.userData.onSelect; k.userData.onSelect = () => { if (on) return; sound(); if (music) music.play().then(() => { if (!on) music.pause(); }).catch(() => {}); if (broken) { broken = false; get(); } f(); }; return k; } void old; }   /* the press itself is what lets the sound start */
  const press = () => { if (on && since > 1.5) showKey = 4.5; }, pads = [0, 1].map(i => renderer.xr.getController(i));
  R.starts.push(() => { gone = false; get(); addEventListener('pointerdown', press); for (const p of pads) p.addEventListener('selectstart', press); });
  R.stops.push(() => { over(); hush(); gone = true; removeEventListener('pointerdown', press); for (const p of pads) p.removeEventListener('selectstart', press); if (film) { group.remove(film.group); film.dispose(); film = null; } coming = null; held.clear(); ready.clear(); voices.clear(); if (music) { music.removeAttribute('src'); music.load(); music = null; } });
  R.ticks.push((t, dt) => { dt = Math.min(dt, .1); const st = R.sitting;
    if (!st) { if (on) over(); sat = null; }
    else if (!on && sat !== st) { sat = st; dark = 0; }
    else if (!on && sat && !broken) { dark = Math.min(1.6, dark + dt); if (dark >= 1.5) begin(); }   /* the bulb goes down first */
    if (!on) { const k = sat && !broken ? 1 - sm(dark / 1.4) : 1, want_ = (sat ? 9 : 9) * k; lamp.intensity += (want_ - lamp.intensity) * Math.min(1, dt * 4); soft.intensity = .55 * (.12 + .88 * k); glow.color.setRGB(1 * (.08 + .92 * k), .886 * (.06 + .94 * k), .69 * (.04 + .96 * k)); wait.material.opacity += ((sat && dark > 1.4 && !on ? .85 : 0) - wait.material.opacity) * Math.min(1, dt * 3); wait.visible = wait.material.opacity > .02; return; }
    /* the clock is the music's, when it runs */
    since += dt; const n = sceneAt(clock), next = CUT[n] ?? END; let go = clock + dt;
    if (music && !music.paused && music.readyState > 2) { const m = music.currentTime, e = m - go; if (Math.abs(e) > .35) go = m; else go += e * Math.min(1, dt * 2); }
    /* the next age is not in yet: it waits in the dark, and the music with it */
    if (go >= next && n < 13 && !ready.has(n + 1)) { go = next - .001; stall += dt; if (music && !music.paused) music.pause(); if (!held.has(n + 1)) want(n + 1).catch(() => {}); } else if (stall) { stall = 0; if (music) { try { music.currentTime = go; } catch (_) {} music.play().catch(() => {}); } }
    clock = go; if (clock >= END) return quit();
    const N = sceneAt(clock); if (clock > (N ? CUT[N - 1] : 0) + 1.5) { want(N + 1).catch(() => {}); for (const k of [...held]) if (k < N) let_(k); }
    let f = Math.min(sm(clock / 3), 1 - sm((clock - 297) / 2.6)); for (const c of CUT) if (c !== 194.4) f = Math.min(f, sm(Math.abs(clock - c) / NEAR)); film.fade = f;
    eyeAt(clock, q); eye.set(q[0], q[1], q[2]); const a = yaw0 - q[3]; film.group.rotation.y = a; film.group.position.copy(_v.copy(eye).applyAxisAngle(Y, a).negate()).add(seatAt); film.update(clock, eye, dt);
    if (renderer.xr.isPresenting === false && camera.parent && sat) { camera.parent.position.x = sat.x; camera.parent.position.z = sat.z; }
    /* voices, and the music that steps back for them */
    let talk = 0; for (const l of words.lines) { if (clock > l.at - 6 && clock < l.at && !said.has('p' + l.id)) { said.add('p' + l.id); voice(l.id); } if (clock >= l.at && clock < l.end && !said.has(l.id)) { said.add(l.id); speak(l); } if (clock > l.at - .35 && clock < l.end + .3) talk = 1; }
    if (duck) duck.gain.value += ((talk ? .40 : 1) - duck.gain.value) * Math.min(1, dt * 4);
    /* words: they stay before the chair, and come round gently if you turn far away */
    camera.getWorldPosition(_v); group.worldToLocal(_v); camera.getWorldDirection(_d); const look = Math.atan2(-_d.x, -_d.z); let off = ((look - face.rotation.y + P * 3) % (P * 2)) - P; if (since < .2) face.rotation.y = look; else if (Math.abs(off) > .55) face.rotation.y += (off - Math.sign(off) * .5) * Math.min(1, dt * 1.6); face.position.copy(_v);
    const between = (x, i, o) => cl(Math.min((clock - x.at) / i, (x.end - clock) / o)); let c = null, s = null; for (const x of words.chips) if (clock >= x.at && clock <= x.end) c = x; if (VO() !== L()) for (const x of words.lines) if (clock >= x.at && clock <= x.end) s = x;
    if (c) chip.say(t8(c.y), t8(c.l)); chip.m.material.opacity = c ? .95 * between(c, .7, .6) : 0; if (s) sub.say('', t8(s.t)); sub.m.material.opacity = s ? .95 * between(s, .3, .3) : 0;
    const T = words.title; if (T && clock >= T.at && clock <= T.end) { big.say(t8(T.t ?? T), '', true); big.m.material.opacity = between(T, 1.2, 1); } else big.m.material.opacity = 0; for (const x of [chip, sub, big]) x.m.visible = x.m.material.opacity > .01;
    showKey -= dt; const up = showKey > 0; if (up && !stopKey.visible) { _d.y = 0; _d.normalize(); stopKey.position.copy(_v).addScaledVector(_d, 1.5); stopKey.position.y = _v.y - .42; stopKey.rotation.set(-.28, Math.atan2(-_d.x, -_d.z), 0, 'YXZ'); } stopKey.visible = up; });
  const A = R.api({ hud: 'Une pièce vide, une chaise', start: { x: 0, z: hd - .75, yaw: 0 }, margin: .4 });
  Object.defineProperty(A, 'alone', { get: () => on }); Object.defineProperty(A, 'gaming', { get: () => on });   /* the lab hides its own things; and nobody is let go for sitting through a five-minute film */
  A._film = { get clock() { return clock; }, seek: s => { clock = s; said.clear(); hush(); if (music) { music.currentTime = s; } const n = sceneAt(s); want(n); }, get on() { return on; }, get film() { return film; }, ready, sit: () => R.keys.find(m => m.name === 'room-seat').userData.onSelect() };
  void chair; return A;
}
