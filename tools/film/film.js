/* ---------------------------------------------------------------------------
   THE LITTLE FILMS BEHIND THE FRONT PAGE (accueil/*.mp4). Each place is opened
   in a headless browser whose clock is stepped by hand, one picture at a time,
   so a slow computer makes a smooth film.
     python3 -m http.server 8777 &   NODE_PATH=$(npm root -g) node tools/film/film.js [names…]
   Needs ffmpeg. A scene: { room, season?, night?, from, to, before, go? }
   from/to: camera x,y,z then what it looks at; before: seconds run first.
   --------------------------------------------------------------------------- */
const { chromium } = require('playwright'), { execSync } = require('child_process'), fs = require('fs'), path = require('path');
const W = 960, H = 540, FPS = 20, SECS = 7, OUT = path.join(__dirname, '../../accueil'); fs.mkdirSync(OUT, { recursive: true });
const S = {
  patinoire: { room: 'ville', season: 'noel', night: 1, from: [-238, 2.0, -190, -230, 2.6, -218], to: [-229, 1.7, -192, -231, 2.4, -218], before: 4 },
  danse: { room: 'roll', from: null, before: 6 },
  trampoline: { room: 'trampo', from: null, before: 5 },
  cabine: { room: 'cabine', from: null, before: 4 },
  espace: { room: 'orbite', from: [0, 1.5, .4, .3, 1.75, -3], to: [0, 1.5, .1, .3, 1.8, -3], before: 2, go: 'LAB.space._ride.jump(99)' },
  decollage: { room: 'orbite', from: [0, 1.5, .2, 1.6, .9, -3], to: [0, 1.5, .1, 1.4, .5, -3], before: 2, go: 'LAB.space._ride.jump(12)' },
  rue: { room: 'ville', season: 'automne', from: [11, 1.75, 9.2, 34, 2.4, 1], to: [14.5, 1.75, 9.2, 38, 2.4, 1], before: 1 },
  centre: { room: 'ville', season: 'ete', from: [-34, 13, 0, 20, 5, 0], to: [-22, 12, 0, 30, 5, 0], before: 1 },
  noel: { room: 'ville', season: 'noel', from: [10, 1.8, 7.2, -14, 3.4, -3], to: [6, 1.8, 7.2, -18, 3.4, -3], before: 1 },
  fusee: { room: 'ville', season: 'ete', clock: 10, before: 2, late: '__at(28.5)', view: 'const a = LAB.space._K.baseAt, y = a.h; return [[a.x + 12, y + 6, a.z + 52, a.x, y + 42, a.z - 42], [a.x + 12, y + 6, a.z + 54, a.x, y + 130, a.z - 42]]' },
  attrape: { room: 'ville', season: 'hiver', clock: 10, before: 1, late: '__at(122)', view: 'const a = LAB.space._K.baseAt, y = a.h; return [[a.x + 12, y + 8, a.z + 52, a.x, y + 115, a.z - 42], [a.x + 12, y + 8, a.z + 52, a.x, y + 58, a.z - 42]]' },
  montagnes: { room: 'ville', season: 'automne', before: 2, view: 'return [[0, 2, 0, 1, 2, 0], null]', each: 'const k = LAB.space._parts.coaster.track, { x: OX, z: OZ } = LAB.space._K.coasterAt, OY = LAB.space._K.C.RY; if (!window.__m) { let m = 0; k.P.forEach((p, i) => { if (p[1] > k.P[m][1]) m = i; }); window.__m = k.S[m] - 6; } const f = u * 7, s = __m + 5 * f + 2.6 * f * f, at = q => { let i = 0; while (i < k.P.length - 2 && k.S[i + 1] < q) i++; const g = Math.max(0, Math.min(1, (q - k.S[i]) / (k.S[i + 1] - k.S[i]))), A = k.P[i], B = k.P[i + 1]; return { x: A[0] + (B[0] - A[0]) * g, y: A[1] + (B[1] - A[1]) * g, z: A[2] + (B[2] - A[2]) * g }; }, a = at(s), b = at(s + 9); LAB.look(OX + a.x, OY + a.y + 1.5, OZ + a.z, OX + b.x, OY + b.y + .9, OZ + b.z)' },
  musee: { room: 'museum', before: 3, secs: 10, late: "LAB.space.console.find(k => k.name === 'musee-dino').userData.onSelect()" },
  dinos: { room: 'ville', season: 'ete', before: 3, secs: 8, view: 'const h = LAB.space._parts.dino.herd, p = h[0], q = p.g ? p.g.position : p.o ? p.o.position : p; const y = LAB.space._K.heightAt(q.x + 11, q.z + 11); return [[q.x + 13, y + 2.4, q.z + 13, q.x, q.y + 2.6, q.z], [q.x + 11, y + 2.2, q.z + 13.5, q.x, q.y + 2.8, q.z]]' },
  aquarium: { room: 'aquarium', from: null, before: 4 }, piscine: { room: 'pool', from: [-3, 2, 5, 0, .6, -5], to: [-1.5, 2.2, 4, .6, .7, -5], before: 6 },
  trains: { room: 'trains', from: [2.6, 1.75, 2.8, -.2, .9, -2.4], to: [1.4, 1.6, 3.2, -.4, .9, -2.4], before: 4 },
  arcade: { room: 'arcade', from: null, before: 4 }, planetes: { room: 'planet', from: null, before: 4 },
};
(async () => { for (const n of process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(S)) { const s = S[n], t0 = Date.now(), dir = '/tmp/film/' + n; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'] }); try { const p = await b.newPage({ viewport: { width: W, height: H } }); p.setDefaultTimeout(120000); p.on('pageerror', e => console.log(n, 'ERR', e.message));
    /* no words in a film: it is the same one for every language. Signs stay, blank */
    await p.addInitScript(() => { for (const C of [CanvasRenderingContext2D, window.OffscreenCanvasRenderingContext2D]) if (C) { C.prototype.fillText = C.prototype.strokeText = function () {}; } });
    await p.addInitScript(([sea, day]) => { try { localStorage.setItem('vrlab.saison', sea); localStorage.setItem('vrlab.ville.light', day); } catch (_) {}
      const real = performance.now.bind(performance), raf = requestAnimationFrame.bind(window); let step = false, now = 0, q = new Map(), id = 1; performance.now = () => step ? now : real(); const D0 = Date.now.bind(Date); let dz = 0; Date.now = () => step && dz ? dz + now : D0(); window.__at = u => { dz += (u - LAB.space._parts.base.now()) * 1000; }; window.__clock = u => { dz = Math.floor(D0() / 180000) * 180000 + u * 1000 - now; };
      window.requestAnimationFrame = f => { if (!step) return raf(f); q.set(++id, f); return id; }; const caf = window.cancelAnimationFrame.bind(window); window.cancelAnimationFrame = i => { q.delete(i); caf(i); };
      window.__hold = () => new Promise(ok => raf(() => { now = real(); step = true; setTimeout(ok, 200); })); window.__step = ms => { now += ms; const l = [...q.values()]; q.clear(); for (const f of l) f(now); }; }, [s.season || 'noel', s.night ? '0' : '1']);
    await p.goto('http://localhost:8777/' + (s.fusee ? '' : '?fusee=0')); await p.waitForFunction(() => window.LAB); await p.evaluate(r => LAB.enterSpace(r), s.room); await p.waitForFunction(r => LAB.inSpace && LAB.spaceId === r, s.room);
    const look = v => p.evaluate(v => LAB.look(...v), v); if (s.view) { const v = await p.evaluate('(() => {' + s.view + '})()'); [s.from, s.to] = v; s.to ||= s.from; console.log(n, JSON.stringify(v[0].map(x => +x.toFixed(1)))); } if (!s.from && !s.free) { const q = await p.evaluate(() => LAB.space.start || { x: 0, z: 0, yaw: 0 }), fx = -Math.sin(q.yaw || 0), fz = -Math.cos(q.yaw || 0), y = s.y || 1.65, d = s.d || 0; s.from = [q.x + fx * d, y, q.z + fz * d, q.x + fx * 8, y - .1, q.z + fz * 8]; s.to = [q.x + fx * (d + .8), y, q.z + fz * (d + .8), q.x + fx * 8, y - .1, q.z + fz * 8]; } if (s.from) await look(s.from); await p.waitForTimeout(9000); if (s.go) await p.evaluate(s.go);
    await p.evaluate(() => window.__hold()); if (s.clock) await p.evaluate(u => window.__clock(u), s.clock); const SECS = s.secs || 7; for (let i = 0; i < s.before * 10; i++) await p.evaluate(() => window.__step(100)); if (s.late) { await p.evaluate(s.late); for (let i = 0; i < 4; i++) await p.evaluate(() => window.__step(50)); }
    for (let i = 0; i < FPS * SECS; i++) { if (s.each) await p.evaluate('((u) => {' + s.each + '})(' + i / (FPS * SECS) + ')'); else if (s.from) { const u = i / (FPS * SECS); await look(s.from.map((a, k) => a + ((s.to || s.from)[k] - a) * u)); } const d = await p.evaluate(() => { window.__step(50); return document.getElementById('gl').toDataURL('image/jpeg', .9); }); fs.writeFileSync(`${dir}/${String(i).padStart(4, '0')}.jpg`, Buffer.from(d.split(',')[1], 'base64')); if (i === 0) console.log(n, 'first picture'); }
    /* the end melts into the beginning, so that it can go round */ const F = 14, N = FPS * SECS;
    execSync(`ffmpeg -v error -y -framerate ${FPS} -i ${dir}/%04d.jpg -filter_complex "[0:v]split[a][b];[a]trim=start_frame=${F}:end_frame=${N},setpts=PTS-STARTPTS[m];[b]trim=end_frame=${F},setpts=PTS-STARTPTS[h];[m][h]xfade=transition=fade:duration=${F / FPS}:offset=${(N - 2 * F) / FPS},format=yuv420p" -c:v libx264 -crf 27 -preset slow -movflags +faststart ${OUT}/${n}.mp4`); execSync(`ffmpeg -v error -y -i ${OUT}/${n}.mp4 -frames:v 1 -vf scale=640:-2 ${OUT}/${n}.jpg`); console.log(n, 'made in', Math.round((Date.now() - t0) / 1000), 's', fs.statSync(`${OUT}/${n}.mp4`).size); } catch (e) { console.log(n, 'failed', e.message.slice(0, 200)); } await b.close(); } })();
