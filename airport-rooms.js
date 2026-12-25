/* ---------------------------------------------------------------------------
   THE AIRPORT, INSIDE (Dec 2026)
     aerogare   the hall of the Aéroport des Petites Ailes: check-in desks, rows
                of seats, tall windows on the apron, the departures board, and a
                great world map on the wall. Touch a city: a plane flies there
                from Montréal along its great circle, and the map tells you how
                far, how long, what time it is there and something about it.
     tour       the cab of the control tower: glass all round, desks, and the
                radar table where you run the skies yourself. Planes come in from
                the edges; touch one, then touch where it should go, or the
                runway to bring it in; touch a plane waiting at the gate, then the
                runway, to send it up. Keep them apart.
   AIRPORT(H) -> room definitions for town-rooms2.js (H: its helpers key, bench)
   --------------------------------------------------------------------------- */
const P = Math.PI, SANS = '"Avenir Next", "Helvetica Neue", Arial, sans-serif';

/* ---- the world, roughly: [lon, lat] outlines, enough for a map on a wall ---- */
const LAND = [
  [[-168, 66], [-156, 71], [-140, 70], [-125, 70], [-95, 72], [-80, 73], [-65, 62], [-60, 55], [-56, 52], [-66, 45], [-70, 42], [-76, 35], [-81, 31], [-80, 25], [-82, 27], [-84, 30], [-90, 29], [-97, 27], [-97, 22], [-92, 18], [-87, 21], [-88, 16], [-83, 10], [-79, 9], [-86, 12], [-92, 15], [-105, 20], [-110, 24], [-112, 29], [-117, 32], [-122, 37], [-124, 42], [-124, 48], [-130, 55], [-140, 60], [-150, 60], [-158, 57], [-165, 60]],
  [[-73, 78], [-60, 82], [-30, 83], [-20, 75], [-22, 70], [-40, 64], [-50, 62], [-55, 68], [-60, 75]],
  [[-79, 9], [-75, 11], [-62, 11], [-52, 5], [-35, -5], [-38, -13], [-40, -22], [-48, -26], [-53, -34], [-58, -38], [-65, -41], [-66, -48], [-68, -55], [-73, -50], [-74, -42], [-71, -30], [-70, -18], [-76, -14], [-81, -5], [-80, 1], [-77, 4]],
  [[-10, 36], [-9, 43], [-2, 44], [-5, 48], [2, 51], [5, 53], [8, 57], [5, 58], [5, 62], [14, 68], [20, 70], [30, 70], [40, 67], [42, 62], [30, 60], [28, 55], [40, 50], [36, 46], [30, 45], [28, 41], [24, 38], [20, 40], [18, 42], [13, 45], [16, 41], [15, 38], [12, 42], [8, 44], [3, 43], [0, 39], [-6, 36]],
  [[10, 54], [14, 54], [20, 55], [21, 60], [25, 65], [22, 66], [18, 62], [18, 58], [12, 56]],
  [[-17, 21], [-16, 12], [-12, 7], [-4, 5], [5, 4], [9, 4], [9, -1], [12, -6], [13, -12], [12, -17], [15, -27], [18, -34], [20, -35], [26, -34], [32, -29], [35, -24], [40, -16], [40, -10], [39, -4], [42, 1], [51, 11], [43, 12], [39, 17], [35, 26], [33, 31], [25, 32], [20, 31], [10, 34], [10, 37], [0, 36], [-6, 36], [-10, 30]],
  [[26, 40], [36, 36], [35, 32], [43, 13], [52, 16], [58, 22], [56, 26], [50, 30], [57, 25], [62, 25], [67, 24], [73, 20], [77, 8], [80, 15], [88, 22], [92, 21], [98, 16], [100, 13], [104, 1], [101, 7], [105, 9], [109, 12], [108, 21], [117, 23], [122, 30], [121, 37], [122, 40], [126, 38], [129, 35], [129, 42], [135, 43], [141, 47], [142, 53], [137, 54], [140, 60], [155, 60], [163, 62], [170, 60], [180, 65], [180, 70], [160, 70], [140, 72], [115, 74], [100, 78], [80, 73], [68, 70], [60, 69], [50, 68], [42, 67], [30, 70], [28, 62], [30, 60], [28, 55], [40, 50], [36, 46], [42, 42], [40, 40]],
  [[114, -22], [114, -34], [118, -35], [124, -33], [130, -31], [138, -35], [141, -38], [147, -38], [150, -37], [153, -30], [153, -25], [146, -19], [142, -11], [136, -12], [131, -11], [126, -14], [122, -18]],
  [[130, 31], [135, 34], [140, 36], [142, 40], [141, 45], [140, 41], [136, 36], [130, 34]],
  [[-5, 50], [1, 51], [2, 53], [-2, 56], [-3, 58], [-6, 58], [-5, 55], [-3, 54], [-5, 52]],
  [[44, -25], [47, -25], [50, -15], [49, -12], [44, -17]], [[172, -34], [178, -38], [174, -41], [170, -46], [167, -46], [172, -41]],
  [[109, 2], [118, 7], [119, 1], [116, -4], [110, -3]], [[95, 5], [106, -6], [103, -5]], [[106, -6], [115, -8], [114, -7]], [[131, -1], [141, -3], [150, -10], [142, -9], [136, -4]],
  [[-180, -72], [180, -72], [180, -90], [-180, -90]], [[-24, 64], [-14, 64], [-14, 66], [-22, 66]], [[-85, 23], [-75, 20], [-82, 21]], [[80, 9], [82, 7], [81, 6]],
];
/* where you can fly, and a word about each: [name, lon, lat, utc offset, what to know] */
const CITIES = [
  ['Montréal', -73.6, 45.5, -5, 'Tu es ici !'], ['Paris', 2.35, 48.85, 1, 'La tour Eiffel brille toutes les heures, le soir.'], ['Londres', -.1, 51.5, 0, 'Les bus sont rouges et à deux étages.'], ['New York', -74, 40.7, -5, 'Huit millions de personnes, et des gratte-ciel.'],
  ['Tokyo', 139.7, 35.7, 9, 'Les trains arrivent à la seconde près.'], ['Rio de Janeiro', -43.2, -22.9, -3, 'C’est l’été là-bas en décembre !'], ['Le Caire', 31.2, 30, 2, 'Les pyramides sont juste à côté.'], ['Sydney', 151.2, -33.9, 11, 'Noël à la plage, en maillot.'],
  ['Rome', 12.5, 41.9, 1, 'Le Colisée a près de 2000 ans.'], ['Mexico', -99.1, 19.4, -6, 'Une ville très haute : 2240 m d’altitude.'], ['Vancouver', -123.1, 49.3, -8, 'La mer et les montagnes au même endroit.'], ['Reykjavik', -21.9, 64.1, 0, 'Des volcans, des geysers, et des aurores.'],
  ['Nairobi', 36.8, -1.3, 3, 'Des girafes dans un parc, au bord de la ville.'], ['Dubaï', 55.3, 25.2, 4, 'La plus haute tour du monde : 828 m.'], ['Bangkok', 100.5, 13.7, 7, 'Des marchés qui flottent sur l’eau.'], ['Pékin', 116.4, 39.9, 8, 'La Grande Muraille n’est pas loin.'],
  ['Le Cap', 18.4, -33.9, 2, 'Des manchots sur la plage !'], ['Lima', -77, -12, -5, 'Le Machu Picchu, dans les Andes.'], ['Honolulu', -157.8, 21.3, -10, 'Des volcans et du surf.'], ['Moscou', 37.6, 55.75, 3, 'Des dômes en forme d’oignon.'], ['Iqaluit', -68.5, 63.7, -5, 'La capitale du Nunavut, au bord de l’Arctique.'],
];
const rad = d => d * P / 180, km = (a, b) => { const [l1, p1] = [rad(a[1]), rad(a[2])], [l2, p2] = [rad(b[1]), rad(b[2])], h = Math.sin((p2 - p1) / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin((l2 - l1) / 2) ** 2; return 6371 * 2 * Math.asin(Math.sqrt(h)); };
/* the great circle, as points */
const arc = (a, b, n = 64) => { const v = c => [Math.cos(rad(c[2])) * Math.cos(rad(c[1])), Math.cos(rad(c[2])) * Math.sin(rad(c[1])), Math.sin(rad(c[2]))], A = v(a), B = v(b), d = Math.acos(Math.min(1, A[0] * B[0] + A[1] * B[1] + A[2] * B[2])) || 1e-6, out = [];
  for (let i = 0; i <= n; i++) { const t = i / n, s1 = Math.sin((1 - t) * d) / Math.sin(d), s2 = Math.sin(t * d) / Math.sin(d), x = A[0] * s1 + B[0] * s2, y = A[1] * s1 + B[1] * s2, z = A[2] * s1 + B[2] * s2; out.push([Math.atan2(y, x) * 180 / P, Math.atan2(z, Math.hypot(x, y)) * 180 / P]); } return out; };

/* a surface you touch: a canvas on a plane, and where the pointer met it */
const surface = (T, w, h, cw, ch, onTap) => { const X = T.THREE, cv = document.createElement('canvas'); cv.width = cw; cv.height = ch; const tx = new X.CanvasTexture(cv); tx.colorSpace = X.SRGBColorSpace; tx.anisotropy = 4;
  const m = new X.Mesh(new X.PlaneGeometry(w, h), new X.MeshBasicMaterial({ map: tx, toneMapped: false })); let ray = null; T.ticks.push((t, dt, hov, r) => { if (r) ray = r; });
  m.userData = { hover: 0, label: '', onSelect: () => { const hit = ray && ray.intersectObject(m, false)[0]; if (hit && hit.uv) onTap(hit.uv.x * cw, (1 - hit.uv.y) * ch); } }; T.R.keys.push(m); return { m, g: cv.getContext('2d'), tx, cw, ch }; };

const beep = (f, d = .09, v = .05, type = 'sine') => { try { const ac = globalThis.__vrlabAC; if (!ac || ac.state !== 'running') return; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d + .02); } catch (_) {} };

export function AIRPORT(H) { return {
  /* ------------------------------------------------ L'AÉROGARE ------------------------------------------------ */
  aerogare: { W: 22, D: 26, H: 7.5, seed: 611, door: '#2a3a4a', sky: [0xbfe0ff, 0x6a8aa8, 1.25], hud: 'Aéroport des Petites Ailes · l’aérogare · touche une ville sur la carte du monde : un avion s’y envole',
    shell: T => ({ floor: T.floor('tile', '#e8e6e0', '#d6d2ca', 1.2), ceil: '#f4f4f2', wall: T.wall('#eef0f2', '#c8ccd0', '#dfe2e6') }),
    make(T) { const { put, at, hw, hd, halo } = T, X = T.THREE, low = T.low;
      /* the great map on the back wall */
      const MW = 12, MH = 6, S = surface(T, MW, MH, low ? 1536 : 2048, low ? 768 : 1024, (x, y) => tap(x, y)); S.m.position.set(0, 3.7, -hd + .08); T.group.add(S.m);
      put('box', 'metal', MW + .3, MH + .3, .08, 0, 3.7, -hd + .03, '#20262e');
      const { g, cw, ch } = S, px = lon => (lon + 180) / 360 * cw, py = lat => (90 - lat) / 180 * ch;
      const base = document.createElement('canvas'); base.width = cw; base.height = ch; { const b = base.getContext('2d'), gr = b.createLinearGradient(0, 0, 0, ch); gr.addColorStop(0, '#0a2a4a'); gr.addColorStop(1, '#061a30'); b.fillStyle = gr; b.fillRect(0, 0, cw, ch);
        const mask = document.createElement('canvas'); mask.width = cw; mask.height = ch; const m = mask.getContext('2d'); m.fillStyle = '#fff'; for (const L of LAND) { m.beginPath(); L.forEach(([lo, la], i) => i ? m.lineTo(px(lo), py(la)) : m.moveTo(px(lo), py(la))); m.closePath(); m.fill(); } const md = m.getImageData(0, 0, cw, ch).data;
        b.strokeStyle = 'rgba(120,180,255,.12)'; b.lineWidth = 1; for (let lo = -180; lo <= 180; lo += 30) { b.beginPath(); b.moveTo(px(lo), 0); b.lineTo(px(lo), ch); b.stroke(); } for (let la = -60; la <= 60; la += 30) { b.beginPath(); b.moveTo(0, py(la)); b.lineTo(cw, py(la)); b.stroke(); }
        const st = Math.round(cw / 170); for (let y = st / 2; y < ch; y += st) for (let x = st / 2; x < cw; x += st) { const i = (Math.floor(y) * cw + Math.floor(x)) * 4; if (md[i] > 128) { const lat = 90 - y / ch * 180, hue = lat > 60 || lat < -60 ? '#cfe6ff' : Math.abs(lat) < 23 ? '#5ad08a' : '#7ad0a8'; b.fillStyle = hue; b.beginPath(); b.arc(x, y, st * .36, 0, 7); b.fill(); } }
        b.fillStyle = '#e9f2ff'; b.font = `700 ${Math.round(ch / 22)}px ${SANS}`; b.textAlign = 'left'; b.fillText('LE MONDE · touche une ville', ch / 30, ch / 16); }
      const home = CITIES[0]; let pick = null, flight = null, shown = -1;
      const tap = (x, y) => { let best = null, bd = 1e9; for (const c of CITIES) { const d = Math.hypot(px(c[1]) - x, py(c[2]) - y); if (d < bd) { bd = d; best = c; } } if (!best || bd > cw / 18 || best === home) return; pick = best; flight = { pts: arc(home, best), t0: performance.now(), dur: 2600 + km(home, best) / 3 }; beep(880); beep(1320, .12, .04); board(best); };
      const draw = now => { g.drawImage(base, 0, 0); const sz = ch / 60;
        if (flight) { const k = Math.min(1, (now - flight.t0) / flight.dur), n = Math.max(1, Math.floor(k * (flight.pts.length - 1))); g.lineWidth = sz * .5; g.strokeStyle = '#ffd23a'; g.setLineDash([sz * 1.4, sz]); g.beginPath(); let last = null; for (let i = 0; i <= n; i++) { const [lo, la] = flight.pts[i], X0 = px(lo), Y0 = py(la); if (!i || (last && Math.abs(X0 - last) > cw / 2)) g.moveTo(X0, Y0); else g.lineTo(X0, Y0); last = X0; } g.stroke(); g.setLineDash([]);
          const [lo, la] = flight.pts[n], [lo2, la2] = flight.pts[Math.min(flight.pts.length - 1, n + 1)], a = Math.atan2(py(la2) - py(la), px(lo2) - px(lo)); g.save(); g.translate(px(lo), py(la)); g.rotate(a); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(sz * 2.2, 0); g.lineTo(-sz * 1.6, -sz * 1.8); g.lineTo(-sz * .9, 0); g.lineTo(-sz * 1.6, sz * 1.8); g.closePath(); g.fill(); g.restore(); if (k >= 1 && !flight.done) { flight.done = true; beep(660, .2); beep(990, .3, .04); } }
        for (const c of CITIES) { const x = px(c[1]), y = py(c[2]), on = c === pick, me = c === home; g.fillStyle = me ? '#ff5a5a' : on ? '#ffd23a' : '#ffffff'; g.beginPath(); g.arc(x, y, sz * (on || me ? 1.1 : .7), 0, 7); g.fill(); g.strokeStyle = g.fillStyle; g.lineWidth = sz * .25; g.beginPath(); g.arc(x, y, sz * (1.6 + .4 * Math.sin(now / 300)), 0, 7); g.stroke(); g.font = `${on || me ? 800 : 600} ${Math.round(sz * (on ? 2.2 : 1.6))}px ${SANS}`; g.textAlign = 'left'; g.fillStyle = 'rgba(255,255,255,.9)'; g.fillText(c[0], x + sz * 1.6, y - sz * .8); }
        if (pick) { const d = Math.round(km(home, pick)), hrs = d / 850 + .5, loc = new Date(Date.now() + (pick[3] * 3600 + new Date().getTimezoneOffset() * 60) * 1000), W = cw * .3, H2 = ch * .2, x0 = cw - W - ch / 30, y0 = ch - H2 - ch / 30;
          g.fillStyle = 'rgba(6,14,28,.86)'; g.beginPath(); g.roundRect(x0, y0, W, H2, sz * 2); g.fill(); g.strokeStyle = '#ffd23a'; g.lineWidth = sz * .3; g.stroke(); g.fillStyle = '#ffd23a'; g.font = `800 ${Math.round(sz * 2.6)}px ${SANS}`; g.fillText('✈ ' + pick[0], x0 + sz * 2, y0 + sz * 3.6);
          g.fillStyle = '#e9f2ff'; g.font = `600 ${Math.round(sz * 1.6)}px ${SANS}`; g.fillText(`${d.toLocaleString('fr-CA')} km · ${Math.floor(hrs)} h ${String(Math.round(hrs % 1 * 60)).padStart(2, '0')} de vol`, x0 + sz * 2, y0 + sz * 6.2); g.fillText(`Là-bas, il est ${String(loc.getHours()).padStart(2, '0')} h ${String(loc.getMinutes()).padStart(2, '0')}`, x0 + sz * 2, y0 + sz * 8.4); g.fillStyle = '#9ad0ff'; g.fillText(pick[4], x0 + sz * 2, y0 + sz * 10.6, W - sz * 4); }
        S.tx.needsUpdate = true; };
      let acc = 0; T.ticks.push((t, dt) => { acc += dt; const busy = flight && !flight.done; if (acc < (busy ? (low ? .06 : .033) : .5)) return; acc = 0; draw(performance.now()); }); draw(performance.now());
      /* the departures board, flaps of yellow on black */
      const B = surface(T, 4.2, 2.2, 1024, 536, () => {}); B.m.position.set(hw - .08, 3.2, -2); B.m.rotation.y = -P / 2; T.group.add(B.m); put('box', 'metal', .1, 2.4, 4.4, hw - .03, 3.2, -2, '#14181e');
      const FL = [['10:15', 'Paris', 'PA 101', 'À L’HEURE'], ['10:40', 'Tokyo', 'PA 214', 'À L’HEURE'], ['11:05', 'Iqaluit', 'PA 33', 'EMBARQUEMENT'], ['11:30', 'Rio de Janeiro', 'PA 72', 'RETARDÉ'], ['12:00', 'Sydney', 'PA 7', 'À L’HEURE'], ['12:25', 'Reykjavik', 'PA 48', 'À L’HEURE']];
      const board = c => { if (c) { FL.unshift(['MAINT.', c[0], 'PA ' + (100 + Math.floor(Math.random() * 800)), 'DÉCOLLE']); FL.length = 6; } const q = B.g, W = B.cw, Hh = B.ch; q.fillStyle = '#0c0e12'; q.fillRect(0, 0, W, Hh); q.fillStyle = '#ffd23a'; q.font = `800 40px ${SANS}`; q.textAlign = 'left'; q.fillText('DÉPARTS', 30, 56); q.fillStyle = '#8a8f98'; q.font = `600 24px ${SANS}`; q.fillText('HEURE', 34, 96); q.fillText('DESTINATION', 200, 96); q.fillText('VOL', 620, 96); q.fillText('ÉTAT', 780, 96);
        FL.forEach((f, i) => { const y = 150 + i * 64; q.fillStyle = '#1a1e26'; q.fillRect(20, y - 40, W - 40, 56); q.font = `700 32px ui-monospace, Menlo, monospace`; q.fillStyle = '#ffe680'; q.fillText(f[0], 34, y); q.fillText(f[1].toUpperCase().slice(0, 16), 200, y); q.fillText(f[2], 620, y); q.fillStyle = f[3] === 'RETARDÉ' ? '#ff6a5a' : f[3] === 'DÉCOLLE' || f[3] === 'EMBARQUEMENT' ? '#5aff9a' : '#ffe680'; q.fillText(f[3], 780, y); }); B.tx.needsUpdate = true; }; board();
      /* check-in desks along the left */
      for (let i = 0; i < 4; i++) at(-hw + 1.4, -6 + i * 3, P / 2, () => { put('box', 'plain', 2.2, 1.05, .7, 0, .52, 0, '#f4f6f8'); put('box', 'glow', 2.2, .06, .04, 0, .9, .36, '#4ad8ff'); put('box', 'plain', 2.4, .05, .8, 0, 1.08, 0, '#2a3a4a'); put('box', 'metal', .6, .3, .5, -.7, .2, -.6, '#3a3e44'); put('box', 'glow', .6, .32, .04, .3, 1.7, -.38, '#1a6aa0'); });
      /* seats in rows, facing the windows */
      for (let r = 0; r < 3; r++) for (const sx of [-1, 1]) H.bench(T, sx * 4.2, 3 + r * 2.4, 0, 3.6, '#1f6ad8');
      /* tall windows on the apron: the right wall's far part, glowing sky */
      for (let i = 0; i < 4; i++) { put('box', 'glow', .04, 4.8, 2.6, hw - .05, 3, 3.5 + i * 2.9, '#bfe4ff'); put('box', 'metal', .1, 5, .12, hw - .06, 3, 2.1 + i * 2.9, '#2a3036'); }
      T.neon('Aéroport des Petites Ailes', '#4ad8ff', 4.6, 0, 6.8, hd, P);
      T.guy(-hw + 1.4 - .6, -3, P / 2, { top: '#1f4a8a', hat: '#1f4a8a' }); T.guy(3, 5.4, 0, { sit: .46, top: '#c8201c' }); T.guy(-4.6, 7.8, 0, { sit: .46, top: '#2aa05a', s: .7 });
    } },

  /* ------------------------------------------------ LA TOUR DE CONTRÔLE ------------------------------------------------ */
  tour: { W: 11, D: 11, H: 4.2, seed: 613, door: '#3a4048', sky: [0x9fd0ff, 0x3a5a7a, 1.3], hud: 'La tour de contrôle · le ciel est à toi · touche un avion, puis où il doit aller, ou la piste pour qu’il atterrisse · garde-les loin les uns des autres',
    shell: T => ({ floor: T.floor('check', '#2a3036', '#22282e', .8), ceil: '#20262c', wall: T.wall('#9fd8ff', '#2a3036', '#8ac8f0') }),
    make(T) { const { put, at, hw, hd, halo } = T, low = T.low;
      /* windows all round: sky, and the desks under them */
      for (const [x, z, ry] of [[0, -hd + .06, 0], [-hw + .06, 0, P / 2], [hw - .06, 0, -P / 2]]) at(x, z, ry, () => { put('box', 'glow', 10, 2.2, .04, 0, 2.3, 0, '#bfe6ff'); put('box', 'plain', 10, .9, .8, 0, .45, .5, '#3a4048'); put('box', 'plain', 10.2, .06, .9, 0, .92, .5, '#22262c'); for (let k = -4; k <= 4; k += 2) put('box', 'glow', .7, .4, .04, k, 1.2, .2, ['#4ad8ff', '#7dffb0', '#ffc860'][(k + 4) / 2 % 3]); });
      /* the radar table: a big tilted screen in the middle of the room */
      const RW = 3.2, RH = 2, S = surface(T, RW, RH, low ? 1024 : 1280, low ? 640 : 800, (x, y) => tap(x, y)); S.m.position.set(0, 1.25, -.4); S.m.rotation.x = -.95; T.group.add(S.m);
      at(0, -.4, 0, () => { put('box', 'plain', RW + .3, .95, 1.5, 0, .47, -.12, '#2a3036'); put('box', 'metal', RW + .36, .08, RH * .62, 0, .98, -.05, '#14181e'); });
      const { g, cw, ch } = S, k = cw / 1280, RX = cw * .5, RY = ch * .56, RLEN = cw * .26;   /* the runway, across the middle */
      const CALLS = ['PA', 'AC', 'QB', 'MTL', 'NOR', 'ÉTÉ', 'LYN', 'ZIP']; const COLS = ['#ffd23a', '#5aff9a', '#4ad8ff', '#ff7ab8', '#ffa64a', '#c8a0ff'];
      let planes = [], sel = null, score = 0, landed = 0, gone = 0, alert = 0, spawnT = 2, msg = 'Touche un avion, puis la piste', msgT = 0, id = 1;
      const say = s => { msg = s; msgT = 3.5; };
      const spawn = () => { const side = Math.floor(Math.random() * 4), u = .15 + Math.random() * .7, x = side === 0 ? -20 : side === 1 ? cw + 20 : u * cw, y = side === 2 ? -20 : side === 3 ? ch + 20 : u * ch * .9; planes.push({ id: id++, x, y, tx: RX + (Math.random() - .5) * cw * .5, ty: RY + (Math.random() - .5) * ch * .5, h: Math.atan2(RY - y, RX - x), v: 22 + Math.random() * 14, st: 'in', call: CALLS[Math.floor(Math.random() * CALLS.length)] + ' ' + (10 + Math.floor(Math.random() * 89)), c: COLS[Math.floor(Math.random() * COLS.length)], alt: 3000 + Math.floor(Math.random() * 6) * 500 }); beep(1200, .05, .03, 'square'); };
      const gate = () => { if (planes.filter(p => p.st === 'gate').length < 2) planes.push({ id: id++, x: RX - RLEN * .62 + planes.filter(p => p.st === 'gate').length * 70 * k, y: RY + 70 * k, tx: 0, ty: 0, h: -P / 2, v: 0, st: 'gate', call: CALLS[Math.floor(Math.random() * CALLS.length)] + ' ' + (10 + Math.floor(Math.random() * 89)), c: '#ffffff', alt: 0 }); };
      const onRunway = (x, y) => Math.abs(y - RY) < 28 * k && Math.abs(x - RX) < RLEN + 30 * k;
      const tap = (x, y) => { let hit = null, bd = 46 * k; for (const p of planes) { const d = Math.hypot(p.x - x, p.y - y); if (d < bd) { bd = d; hit = p; } }
        if (hit && hit !== sel) { sel = hit; beep(1500, .05); say(hit.st === 'gate' ? hit.call + ' : prêt au décollage. Touche la piste' : hit.call + ' : où dois-je aller ?'); return; }
        if (!sel) return; const p = sel;
        if (onRunway(x, y)) { if (p.st === 'gate') { if (planes.some(q => q.st === 'final' || q.st === 'roll' || q.st === 'up')) { say('Piste occupée, attends !'); beep(300, .2, .04, 'square'); return; } p.st = 'up'; p.x = RX - RLEN; p.y = RY; p.h = 0; p.v = 8; say(p.call + ' : décollage autorisé'); beep(880, .1); sel = null; return; }
          p.st = 'final'; p.tx = RX - RLEN - 90 * k; p.ty = RY; say(p.call + ' : autorisé à atterrir'); beep(990, .1); beep(1320, .1, .03); sel = null; return; }
        if (p.st === 'gate') return; p.st = 'go'; p.tx = x; p.ty = y; beep(700, .06); say(p.call + ' : en route'); sel = null; };
      const step = dt => { spawnT -= dt; if (spawnT < 0) { spawnT = Math.max(5, 12 - landed * .3) + Math.random() * 5; if (planes.filter(p => p.st !== 'gate').length < 7) spawn(); if (Math.random() < .5) gate(); } if (msgT > 0) msgT -= dt;
        for (const p of planes) { if (p.st === 'gate') continue;
          if (p.st === 'up') { p.v = Math.min(70, p.v + dt * 20); p.x += p.v * k * dt; if (p.x > RX + RLEN * .3) p.alt += dt * 900; if (p.x > cw + 30) { p.dead = true; score += 5; gone++; say(p.call + ' : bon vol !'); beep(660, .15); } continue; }
          if (p.st === 'roll') { p.v = Math.max(4, p.v - dt * 14); p.x += p.v * k * dt; p.alt = 0; if (p.x > RX + RLEN * .5) { p.dead = true; score += 10; landed++; say(p.call + ' : posé ! +10'); beep(523, .12); setTimeout(() => beep(659, .12), 120); setTimeout(() => beep(784, .2), 240); } continue; }
          let tx = p.tx, ty = p.ty; if (p.st === 'final' && Math.hypot(p.x - tx, p.y - ty) < 14 * k) { p.st = 'land'; } if (p.st === 'land') { tx = RX + RLEN; ty = RY; p.alt = Math.max(0, p.alt - dt * 700); if (p.x > RX - RLEN * .7 && Math.abs(p.y - RY) < 8 * k) { p.st = 'roll'; continue; } }
          if (p.st === 'in' || p.st === 'go') { if (Math.hypot(p.x - tx, p.y - ty) < 12 * k) { p.st = 'hold'; p.cx = p.x; p.cy = p.y; } }
          let want = Math.atan2(ty - p.y, tx - p.x); if (p.st === 'hold') { want = p.h + 1; }
          const dh = Math.atan2(Math.sin(want - p.h), Math.cos(want - p.h)); p.h += Math.max(-1.4 * dt, Math.min(1.4 * dt, dh)); p.x += Math.cos(p.h) * p.v * k * dt; p.y += Math.sin(p.h) * p.v * k * dt; }
        /* too close? */ alert = Math.max(0, alert - dt); for (const a of planes) a.warn = false; for (let i = 0; i < planes.length; i++) for (let j = i + 1; j < planes.length; j++) { const a = planes[i], b = planes[j]; if (a.st === 'gate' || b.st === 'gate' || a.st === 'roll' || b.st === 'roll') continue; const d = Math.hypot(a.x - b.x, a.y - b.y); if (d < 60 * k) { a.warn = b.warn = true; if (alert <= 0) { alert = 1.2; beep(440, .15, .05, 'square'); } } if (d < 18 * k && !a.bump && !b.bump) { a.bump = b.bump = 2; score = Math.max(0, score - 15); say('Oups ! Trop près ! −15'); a.h += 1.2; b.h -= 1.2; } }
        for (const a of planes) if (a.bump) a.bump = Math.max(0, a.bump - dt); planes = planes.filter(p => !p.dead); if (sel && sel.dead) sel = null; };
      const draw = t => { g.fillStyle = '#04140e'; g.fillRect(0, 0, cw, ch); g.strokeStyle = 'rgba(80,255,160,.13)'; g.lineWidth = 2 * k; for (let r = 1; r < 6; r++) { g.beginPath(); g.arc(RX, RY, r * 120 * k, 0, 7); g.stroke(); } const sw = t * 1.2; g.fillStyle = 'rgba(80,255,160,.07)'; g.beginPath(); g.moveTo(RX, RY); g.arc(RX, RY, cw, sw, sw + .5); g.closePath(); g.fill();
        g.fillStyle = '#2a3036'; g.fillRect(RX - RLEN, RY - 18 * k, RLEN * 2, 36 * k); g.strokeStyle = '#ffffff'; g.setLineDash([22 * k, 18 * k]); g.lineWidth = 3 * k; g.beginPath(); g.moveTo(RX - RLEN + 20 * k, RY); g.lineTo(RX + RLEN - 20 * k, RY); g.stroke(); g.setLineDash([]); g.fillStyle = sel && sel.st !== 'gate' || sel && sel.st === 'gate' ? `rgba(255,210,58,${.25 + .2 * Math.sin(t * 6)})` : 'rgba(0,0,0,0)'; g.fillRect(RX - RLEN, RY - 18 * k, RLEN * 2, 36 * k);
        g.fillStyle = '#3a4048'; g.fillRect(RX - RLEN * .7, RY + 50 * k, RLEN * .6, 40 * k); g.fillStyle = '#9aa0a8'; g.font = `600 ${18 * k}px ${SANS}`; g.textAlign = 'left'; g.fillText('PORTES', RX - RLEN * .7, RY + 108 * k);
        for (const p of planes) { const s = (p.st === 'gate' || p.st === 'roll' ? 9 : 13) * k; if (p.st === 'final' || p.st === 'go') { g.strokeStyle = 'rgba(255,255,255,.25)'; g.setLineDash([6 * k, 8 * k]); g.lineWidth = 2 * k; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.tx, p.ty); g.stroke(); g.setLineDash([]); }
          g.save(); g.translate(p.x, p.y); g.rotate(p.h); g.fillStyle = p.warn ? (Math.sin(t * 14) > 0 ? '#ff3a3a' : '#fff') : p.c; g.beginPath(); g.moveTo(s * 1.4, 0); g.lineTo(-s, -s * 1.1); g.lineTo(-s * .5, 0); g.lineTo(-s, s * 1.1); g.closePath(); g.fill(); g.restore();
          if (p === sel) { g.strokeStyle = '#ffd23a'; g.lineWidth = 3 * k; g.beginPath(); g.arc(p.x, p.y, 26 * k + 3 * k * Math.sin(t * 8), 0, 7); g.stroke(); }
          g.fillStyle = p.warn ? '#ff8a8a' : 'rgba(220,255,235,.9)'; g.font = `700 ${16 * k}px ${SANS}`; g.fillText(p.call, p.x + 16 * k, p.y - 10 * k); if (p.st !== 'gate') { g.font = `500 ${13 * k}px ${SANS}`; g.fillText(Math.round(p.alt) + ' pi', p.x + 16 * k, p.y + 8 * k); } }
        g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(0, 0, cw, 54 * k); g.fillStyle = '#7dffb0'; g.font = `800 ${28 * k}px ${SANS}`; g.fillText(`POINTS ${score}`, 20 * k, 38 * k); g.fillStyle = '#e9f2ff'; g.font = `600 ${20 * k}px ${SANS}`; g.fillText(`posés ${landed} · partis ${gone}`, 230 * k, 37 * k); g.textAlign = 'right'; g.fillStyle = msgT > 0 ? '#ffd23a' : 'rgba(233,242,255,.6)'; g.fillText(msgT > 0 ? msg : 'Touche un avion, puis où il va · la piste pour atterrir', cw - 20 * k, 37 * k); g.textAlign = 'left';
        S.tx.needsUpdate = true; };
      let acc = 0; T.ticks.push((t, dt) => { const d = Math.min(.1, dt); step(d); acc += dt; if (acc < (low ? .066 : .033)) return; acc = 0; draw(t); }); spawn(); gate(); draw(0);
      T.neon('TOUR DE CONTRÔLE', '#7dffb0', 3.2, 0, 3.6, hd, P);
      T.guy(-3, -hd + 1.4, P, { sit: .46, top: '#f4f6f8' }); } },
}; }
