/* Three pints, then the car (and the drone): three police cars, five officers, two minutes in the cell, and out again to drive. On a phone. */
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'] });
  const p = await (await b.newContext({ viewport: { width: 740, height: 360 }, hasTouch: true, isMobile: true, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1' })).newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  let bad = 0; const ok = (c, w) => { if (!c) bad++; console.log((c ? 'ok   ' : 'FAIL ') + w); };
  await p.goto(process.env.URL || 'http://localhost:8777/?quality=low'); await p.waitForFunction(() => window.LAB, null, { timeout: 90000 });
  await p.evaluate(() => { LAB.enterDesktop(); if (!LAB.space) LAB.enterSpace('ville'); }); await p.waitForFunction(() => LAB.space && LAB.space._parts, null, { timeout: 30000 });
  ok(await p.evaluate(() => LAB.jail.time === 120000), 'the sentence is two minutes'); await p.evaluate(() => { LAB.jail.time = 9000; LAB.bar.pints = 3; LAB.bar.until = Date.now() + 9e5; });
  const r = await p.evaluate(() => { const s = LAB.space, c = s.carSpot; LAB.rig.position.set(c.x, 0, c.z); LAB.rig.updateMatrixWorld(true); s._parts.car.board(); return { on: s._parts.car.ride.on, busy: s._parts.police.busy }; }); ok(!r.on && r.busy, 'the car does not start, the police are called');
  await p.evaluate(() => { const s = LAB.space, u = s.update; s.update = (t, dt, ...a) => { for (let i = 0; i < 4; i++) u(t + i * .1, .1, ...a); }; });   /* a slow machine: four steps a frame */
  await p.waitForFunction(() => LAB.space._parts.police._s && LAB.space._parts.police._s.st >= 3, null, { timeout: 80000 });
  const q = await p.evaluate(() => { const S = LAB.space._parts.police._s; return { cars: S.cars.length, cops: S.cops.length, dist: S.cops.map(c => Math.hypot(c.p.x - S.px, c.p.z - S.pz)), title: document.getElementById('talk-title').textContent, shown: !document.getElementById('talk').hidden, keys: [...document.querySelectorAll('#talk-row button')].map(b => b.textContent) }; });
  ok(q.cars === 3 && q.cops === 5 && q.dist.every(d => d < 3.6 && d > 1), '3 cars, 5 officers round you: ' + q.dist.map(d => d.toFixed(1)).join(' ')); ok(q.shown && q.title === 'Police !' && q.keys.length === 1, 'a word: ' + q.keys); await p.screenshot({ path: '/tmp/arrest1.png' });
  await p.evaluate(() => document.querySelector('#talk-row button').click()); await p.waitForFunction(() => LAB.space && LAB.space.floor.also && LAB.space.floor.also.length === 1, null, { timeout: 30000 });
  const j = await p.evaluate(async () => { LAB.rig.position.z += 4; await new Promise(r => setTimeout(r, 900)); const v = LAB.camera.getWorldPosition(new LAB.THREE.Vector3()); const held = LAB.space; LAB.leaveSpace && LAB.leaveSpace(); return { z: v.z, left: LAB.jail.until - Date.now(), same: LAB.space === held }; }); ok(j.z < -2.3 && j.left > 0, 'locked in: the bars hold (z ' + j.z.toFixed(2) + ', ' + Math.round(j.left / 1000) + ' s left)'); await p.screenshot({ path: '/tmp/arrest2.png' });
  await p.waitForFunction(() => LAB.space.floor.also.length === 3, null, { timeout: 40000 }); await p.waitForTimeout(2500); await p.screenshot({ path: '/tmp/arrest3.png' });
  ok(await p.evaluate(() => LAB.bar.until === 0 && LAB.bar.pints === 0 && LAB.mayDrive()), 'free, and sober'); ok(await p.evaluate(() => document.getElementById('talk-title').textContent === 'Tu es libre !'), 'told so'); await p.evaluate(() => { document.querySelector('#talk-row button').click(); let d; LAB.space.group.traverse(o => { if (o.name === 'room-door') d = o; }); d.userData.onSelect(); });
  await p.waitForFunction(() => LAB.space && LAB.space._parts, null, { timeout: 40000 }); ok(true, 'out by the door, to the street');
  const e = await p.evaluate(() => { const s = LAB.space; s._parts.car.board(); const on = s._parts.car.ride.on; return { on, busy: s._parts.police.busy }; }); ok(e.on && !e.busy, 'and the car drives again');
  console.log('page errors: ' + errs.length, errs.slice(0, 3).join(' | ')); await b.close(); process.exit(bad || errs.length ? 1 : 0);
})();
