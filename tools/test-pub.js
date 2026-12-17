// The Irish pub: enters, looks round, presses the music sign, a dart, the door. Shots /tmp/pub-*.png
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox'] });
  const errs = [];
  const p = await (await b.newContext({ viewport: { width: 1280, height: 760 } })).newPage();
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && !/WebSocket|vrlab\.raymalone|ERR_/.test(m.text()) && errs.push(m.text()));
  await p.goto('http://127.0.0.1:8777/index.html'); await p.waitForFunction(() => window.LAB && LAB.plinths.length > 5, null, { timeout: 30000 });
  await p.click('#btn-desk'); await p.waitForTimeout(500); await p.evaluate(() => document.exitPointerLock());
  // the door key on the lab wall
  const key = await p.evaluate(() => { let k = null; LAB.room.traverse(o => { if (o.name === 'pub-door-key') k = o; }); if (!k) return null; const v = new LAB.THREE.Vector3(); k.getWorldPosition(v);
    const q = new LAB.THREE.Quaternion(); k.getWorldQuaternion(q); const n = new LAB.THREE.Vector3(0, 0, 1).applyQuaternion(q); LAB.look(v.x + n.x * 2.6, 1.6, v.z + n.z * 2.6, v.x, v.y - .3, v.z); return true; });
  await p.waitForTimeout(700); await p.screenshot({ path: '/tmp/pub-key.png' });
  console.log('door key on the wall:', key);
  await p.evaluate(() => LAB.enterSpace('pub')); await p.waitForTimeout(2500);
  const shots = [['in', 0, 1.6, 5.0, 0, 1.4, 0], ['bar', -2.2, 1.6, -.2, -2.2, 1.5, -6.5], ['fire', 2.2, 1.6, .9, 6.5, 1.5, .6], ['stage', 2.0, 1.6, -1.0, 4.6, 1.3, -5.0], ['snugs', -1.6, 1.6, 1.6, -6.5, 1.3, 1.0], ['darts', 3.4, 1.6, 4.5, 6.5, 1.7, 4.5], ['south', 0, 1.6, .5, 0, 1.6, 6.5], ['wide', 5.6, 3.1, 5.6, -1.5, .8, -1.5], ['wide2', -5.6, 3.1, 5.6, 2, .8, -2]];
  for (const [n, ...a] of shots) { await p.evaluate(a => LAB.look(...a), a); await p.waitForTimeout(600); await p.screenshot({ path: '/tmp/pub-' + n + '.png' }); }
  console.log('keys', await p.evaluate(() => LAB.space.console.map(k => k.name)));
  console.log('music on at arrival:', await p.evaluate(() => LAB.space._jig.on));
  await p.evaluate(() => { const k = LAB.space.console.find(k => k.name === 'pub-music'); k.userData.onSelect(); });
  console.log('music after the sign:', await p.evaluate(() => LAB.space._jig.on));
  console.log('errors', errs); await b.close();
})();
