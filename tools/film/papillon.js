/* ---------------------------------------------------------------------------
   THE BUTTERFLY FILM for the front page (accueil/papillon.mp4, frames in
   /tmp/film/papillon for collage.py). In the winter garden a hand points one
   finger and keeps still; a butterfly comes and lands on it; the other hand's
   finger touches it, three times slowly (a new colour each time), then quickly,
   and it turns to rainbow. The world is stepped by hand, one picture at a time.
     python3 -m http.server 8777 &   FILM_W=1920 FILM_H=1080 NODE_PATH=$(npm root -g) node tools/film/papillon.js
   --------------------------------------------------------------------------- */
const { chromium } = require('playwright'), { execSync } = require('child_process'), fs = require('fs'), path = require('path');
const W = +process.env.FILM_W || 960, H = +process.env.FILM_H || 540, FPS = 20, OUT = path.join(__dirname, '../../accueil'), dir = '/tmp/film/papillon';
(async () => { fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'] }), p = await b.newPage({ viewport: { width: W, height: H } }); p.setDefaultTimeout(180000); p.on('pageerror', e => console.log('ERR', e.message));
  await p.addInitScript(() => { for (const C of [CanvasRenderingContext2D, window.OffscreenCanvasRenderingContext2D]) if (C) { C.prototype.fillText = C.prototype.strokeText = function () {}; } });
  await p.goto('http://localhost:8777/?fusee=0'); await p.waitForFunction(() => window.LAB); await p.evaluate(() => LAB.enterSpace('serre')); await p.waitForFunction(() => LAB.inSpace && LAB.spaceId === 'serre'); await p.waitForTimeout(9000);
  await p.evaluate(async ([W, H]) => { const T = LAB.THREE, R = LAB.renderer, A = await import('/avatars.js'); R.setAnimationLoop(null);
    const h = A.makeHand(T, { side: 'r' }), h2 = A.makeHand(T, { side: 'l' }); LAB.scene.add(h, h2);
    const cp = LAB.camera.getWorldPosition(new T.Vector3()), fw = LAB.camera.getWorldDirection(new T.Vector3()); fw.y = 0; fw.normalize(); const side = new T.Vector3(-fw.z, 0, fw.x), back = fw.clone().negate(), UP = new T.Vector3(0, 1, 0);
    h.position.copy(cp).addScaledVector(fw, .45); h.position.y = cp.y - .28; h.rotation.set(.5, Math.atan2(-fw.x, -fw.z) + .5, 0, 'YXZ'); for (let i = 0; i < 40; i++) { h.curl(1, 0, 1); h2.curl(1, 0, 1); } h2.rotation.set(.2, Math.atan2(-fw.x, -fw.z) - 1.1, 0, 'YXZ'); h2.position.set(0, -50, 0);
    const at = new T.Vector3(), way = new T.Vector3(), at2 = new T.Vector3(), way2 = new T.Vector3();
    globalThis.vrFingers = () => { h.updateMatrixWorld(true); h.finger(at, way); h2.updateMatrixWorld(true); h2.finger(at2, way2); return [{ id: 1, at, way, point: true, sure: true, bent: false }, { id: 0, at: at2, way: way2, point: false }]; };
    globalThis.vrFingers(); const G = LAB.space.group, bf = new T.Vector3(), M = new T.Matrix4(), hero = () => { let o = null; G.traverse(m => { if (m.name === 'insects' && m.count && m.instanceMatrix.count === 4) o = m; }); if (!o) return null; o.getMatrixAt(0, M); bf.setFromMatrixPosition(M); o.localToWorld(bf); return bf; }, free = new T.Vector3(), far = () => { let d = 9; G.traverse(m => { if (m.name === 'insects' && m.isInstancedMesh && m.instanceMatrix.count > 4) for (let i = 0; i < m.count; i++) { m.getMatrixAt(i, M); free.setFromMatrixPosition(M); m.localToWorld(free); d = Math.min(d, free.distanceTo(at)); } }); return d; };
    let t = 50; const run = n => { for (let i = 0; i < n; i++) { t += 1 / 60; LAB.space.update(t, 1 / 60, null, LAB.raycaster, false); } };
    for (let i = 0; i < 2400 && far() > .5 && !hero(); i++) run(1);   /* until one is on its way */
    const q = new T.PerspectiveCamera(38, W / H, .01, 300); q.layers.mask = LAB.camera.layers.mask; window.__film = { T, R, h2, at, at2, side, back, UP, q, run, hero, get t() { return t; } }; }, [W, H]);
  /* the film: f is the frame; the taps are planned in seconds from the landing */
  let landed = -1, i = 0; const taps = [1.7, 2.7, 3.7, 4.4, 4.95, 5.5], LEN = 10.5;   /* four colours, and the fifth touch in a row turns it to rainbow */
  for (; i < FPS * 16; i++) { const s = i / FPS; const r = await p.evaluate(([s, landed, taps, LEN]) => { const { T, R, h2, at, at2, side, back, UP, q, run, hero } = window.__film; run(3);
      const b = hero(); let near = b ? b.distanceTo(at) : 9;
      /* the other hand: away, unless a touch is under way; then its fingertip goes to the butterfly's back and away again */
      const u = landed < 0 ? -1 : s - landed; let k = 0; for (const a of taps) { const d = u - a; if (d > -.24 && d < .24) k = Math.max(k, Math.cos(d / .24 * Math.PI / 2) ** 2); } const near2 = landed >= 0 && u > 1.2 && u < 6.2;
      if (b && near2) { const tg = b.clone().add(new T.Vector3(0, .028, 0)), from = tg.clone().addScaledVector(side, -.2).addScaledVector(back, -.02).add(new T.Vector3(0, .06, 0)), want = from.lerp(tg, k); h2.updateMatrixWorld(true); h2.finger(at2, new T.Vector3()); h2.position.add(want.sub(at2)); } else h2.position.set(0, -50, 0);
      /* the camera: wide while it comes, then close, slowly round */
      const z = Math.min(1, Math.max(0, (landed < 0 ? 0 : u + 1) / 3)), e = z * z * (3 - 2 * z), sp = s / LEN; const off = back.clone().multiplyScalar(.5 - .26 * e).addScaledVector(side, .2 - .26 * sp).addScaledVector(UP, .14 - .07 * e);
      q.position.copy(at).add(off); q.lookAt(at.clone().add(new T.Vector3(0, .03 + (1 - e) * .05, 0))); q.updateMatrixWorld(); R.render(LAB.scene, q); return { near, img: R.domElement.toDataURL('image/jpeg', .9) }; }, [s, landed, taps, LEN]);
    if (landed < 0 && r.near < .03) landed = s; fs.writeFileSync(`${dir}/${String(i).padStart(4, '0')}.jpg`, Buffer.from(r.img.split(',')[1], 'base64')); if (landed >= 0 && s - landed > 8.6) break; if (i % 20 === 0) console.log('papillon', i, r.near.toFixed(3)); }
  const N = i + 1; console.log('papillon frames', N, 'landed at', landed);
  execSync(`ffmpeg -v error -y -framerate ${FPS} -i ${dir}/%04d.jpg -vf format=yuv420p -c:v libx264 -crf 24 -preset slow -movflags +faststart ${OUT}/papillon.mp4`);
  execSync(`ffmpeg -v error -y -i ${dir}/${String(N - 12).padStart(4, '0')}.jpg -vf scale=1920:-2 -q:v 3 ${OUT}/papillon.jpg`);
  fs.writeFileSync('/tmp/film/papillon.landed', String(Math.round(landed * FPS))); await b.close(); })();
