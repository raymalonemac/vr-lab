/* Every seat in every room: can it be aimed at from where a person stands, does pressing it sit you down ON it,
   at a seated eye height, facing a sensible way, and does walking off stand you up again? */
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'] });
  const p = await (await b.newContext({ viewport: { width: 640, height: 360 } })).newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto(process.env.URL || 'http://localhost:8777/'); await p.waitForFunction(() => window.LAB, null, { timeout: 90000 });
  const ids = process.env.ONLY ? process.env.ONLY.split(',') : await p.evaluate(() => Object.keys(LAB.SPACES));
  await p.evaluate(() => { LAB.renderer.setAnimationLoop(null); });   /* stepped by hand: no need to draw */
  let total = 0, bad = 0;
  for (const id of ids) {
    const r = await p.evaluate(async id => { const T = LAB.THREE;
      try { if (!LAB.built[id]) LAB.built[id] = LAB.SPACES[id](); } catch (e) { return { err: e.message }; }
      const s = LAB.built[id], g = s.group; if (!g) return { n: 0, out: [] }; g.visible = true; g.updateMatrixWorld(true);
      const keys = (s.console || []).map(k => k.mesh || k).filter(o => o && o.isObject3D), seats = []; g.traverse(o => { if (/seat/.test(o.name || '')) seats.push(o); });
      const out = [], rc = new T.Raycaster(), ce = new T.Vector3(), eye = new T.Vector3(), cam = new T.Vector3(); 
      const shown = o => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
      for (const [i, m] of seats.entries()) { const bad = []; if (s._clock) { s._clock(34); for (let k = 0; k < 4; k++) s.update(5 + k * .1, .1, null, rc, false); g.updateMatrixWorld(true); } m.getWorldPosition(ce);
        if (!keys.includes(m)) bad.push('not pressable');
        let seen = 0; for (let k = 0; k < 24; k++) { const a = k / 24 * 6.283, R = k % 2 ? 1.2 : 2; eye.set(ce.x + Math.cos(a) * R, 1.6, ce.z + Math.sin(a) * R); rc.set(eye, ce.clone().sub(eye).normalize()); const h = rc.intersectObjects(keys, false).find(h => shown(h.object)); if (h && h.object === m) seen++; }
        if (!seen) bad.push('cannot be aimed at');
        if (m.userData.onSelect) { LAB.camera.position.set(0, 1.62, 0); LAB.camera.rotation.set(0, 0, 0); LAB.rig.position.set(0, 0, 0); m.userData.onSelect(); LAB.rig.updateMatrixWorld(true); LAB.camera.getWorldPosition(cam);
          if (!seats.some(o => { const w = o.getWorldPosition(new T.Vector3()); return Math.hypot(cam.x - w.x, cam.z - w.z) < .2; })) bad.push('you land ' + Math.hypot(cam.x - ce.x, cam.z - ce.z).toFixed(2) + ' m away'); const h = cam.y - (ce.y - .6); if (Math.hypot(cam.x - ce.x, cam.z - ce.z) < .2 && (cam.y - ce.y > 1.15 || cam.y < ce.y + .05)) bad.push('eyes at ' + cam.y.toFixed(2) + ', seat box at ' + ce.y.toFixed(2));
          if (s.drift) { for (let k = 0; k < 20; k++) s.update(5 + k * .1, .1, null, rc, false); if (s.drift.on) s.drift.back(); } /* among the stars you leave by the button */ LAB.rig.position.x += 2; LAB.rig.updateMatrixWorld(true); try { for (let k = 0; k < 4; k++) s.update(5 + k * .1, .1, null, rc, false); } catch (e) { bad.push('update: ' + e.message); } if (Math.abs(LAB.rig.position.y - (id === 'ville' ? ce.y - .6 : 0)) > (ce.y > 5 ? 1.5 : .02)) bad.push('does not stand up'); LAB.rig.position.y = 0; }
        if (bad.length) out.push(`#${i} (${ce.x.toFixed(1)}, ${ce.z.toFixed(1)}): ` + bad.join('; ')); }
      g.visible = false; return { n: seats.length, out }; }, id);
    total += r.n || 0; bad += r.err ? 1 : r.out.length; console.log(`${r.err || r.out.length ? 'FAIL' : 'ok  '} ${id}: ${r.err || r.n + ' seats'}`); (r.out || []).slice(0, 6).forEach(o => console.log('      ' + o));
  }
  console.log(total + ' seats, ' + bad + ' with a problem; page errors: ' + errs.length, errs.slice(0, 3).join(' | ')); await b.close(); process.exit(bad || errs.length ? 1 : 0);
})();
