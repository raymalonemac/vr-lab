/* On a phone, a finger on something you draw on (Abby's maze, the mirror
   page) draws: the view must not turn, and the mirror must not end while
   the drawing is still going. */
const { chromium } = require('playwright');
const ok = [], bad = [];
const check = (c, name, extra = '') => (c ? ok : bad).push(name + (extra ? ' — ' + extra : ''));
(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'] });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true,
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1' });
  const page = await ctx.newPage();
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  const cdp = await ctx.newCDPSession(page);
  const CLOCK = () => Date.now() / 1000;
  const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }], timestamp: CLOCK() });
  const drag = async pts => { await touch('touchStart', ...pts[0]); for (const p of pts.slice(1)) { await touch('touchMove', ...p); await page.waitForTimeout(250); } await touch('touchEnd'); };
  await page.goto('http://127.0.0.1:8777/index.html', { waitUntil: 'load' });
  await page.waitForFunction(() => window.LAB && LAB.plinths.length > 5, { timeout: 30000 });
  const b = await page.locator('#btn-desk').boundingBox();
  await touch('touchStart', b.x + b.width / 2, b.y + b.height / 2); await touch('touchEnd'); await page.waitForTimeout(800);
  await page.evaluate(() => LAB.enterSpace('pluuume')); await page.waitForFunction(() => LAB.inSpace, null, { timeout: 90000 }); await page.waitForTimeout(1500);
  /* screen point of a spot on a mesh, in its own plane coordinates */
  const at = (which, u, v) => page.evaluate(([which, u, v]) => {
    const P = LAB.pluuume, m = which === 'maze' ? P._maze.children[0] : P._pane;
    const w = m.localToWorld(new LAB.THREE.Vector3(u, v, 0)).project(LAB.camera);
    return [(w.x + 1) / 2 * innerWidth, (1 - w.y) / 2 * innerHeight];
  }, [which, u, v]);

  /* the maze */
  await page.evaluate(() => { LAB.pluuume._start('laby'); });
  await page.waitForFunction(() => LAB.pluuume._maze.visible, null, { timeout: 20000 });
  await page.evaluate(() => { const p = LAB.pluuume._maze.getWorldPosition(new LAB.THREE.Vector3()); const V = LAB.THREE.Vector3, q = new LAB.THREE.Quaternion(); LAB.pluuume._maze.getWorldQuaternion(q); const n = new V(0, 0, 1).applyQuaternion(q); n.y = 0; n.normalize(); LAB.rig.position.set(p.x + n.x * 1.8, 0, p.z + n.z * 1.8); LAB.setYaw(Math.atan2(n.x, n.z)); LAB.setPitch(-Math.atan2(LAB.camera.getWorldPosition(new V()).y - p.y, 1.8)); });
  await page.waitForTimeout(600);
  const tok0 = await page.evaluate(() => LAB.pluuume._maze.children.find(c => c.geometry && c.geometry.type === 'PlaneGeometry' && c !== LAB.pluuume._maze.children[0]).position.toArray());
  const yaw0 = await page.evaluate(() => [LAB.rig.rotation.y, LAB.camera.rotation.x]);
  const pts = []; for (let i = 0; i <= 12; i++) pts.push(await at('maze', -.5 + .55 / 6 * .5 + i * .03, .5 - .55 / 6 * .5));
  const pts2 = []; for (let i = 0; i <= 12; i++) pts2.push(await at('maze', -.5 + .55 / 6 * .5, .5 - .55 / 6 * .5 - i * .03));
  /* cell 0 opens either right or down: try right, and if Abby did not move, down */
  const tokAt = () => page.evaluate(() => LAB.pluuume._maze.children.find(c => c.geometry && c.geometry.type === 'PlaneGeometry' && c !== LAB.pluuume._maze.children[0]).position.toArray());
  await drag(pts);
  if (Math.hypot(...(await tokAt()).map((v, i) => v - tok0[i])) < .05) await drag(pts2);

  const yaw1 = await page.evaluate(() => [LAB.rig.rotation.y, LAB.camera.rotation.x]);
  const tok1 = await tokAt();
  check(Math.abs(yaw1[0] - yaw0[0]) < 1e-6 && Math.abs(yaw1[1] - yaw0[1]) < 1e-6, 'dragging in the maze does not turn the view');
  check(Math.hypot(tok1[0] - tok0[0], tok1[1] - tok0[1]) > .05, 'and Abby follows the finger', tok0.map(v => v.toFixed(2)) + ' -> ' + tok1.map(v => v.toFixed(2)));

  /* the mirror */
  await page.evaluate(() => { LAB.pluuume._quit && LAB.pluuume._quit(); LAB.pluuume._start('miroir'); });
  await page.waitForFunction(() => LAB.pluuume._pane.visible && LAB.pluuume._active, null, { timeout: 20000 });
  await page.evaluate(() => { const p = LAB.pluuume._pane.getWorldPosition(new LAB.THREE.Vector3()); const V = LAB.THREE.Vector3, q = new LAB.THREE.Quaternion(); LAB.pluuume._pane.getWorldQuaternion(q); const n = new V(0, 0, 1).applyQuaternion(q); n.y = 0; n.normalize(); LAB.rig.position.set(p.x + n.x * 1.6, 0, p.z + n.z * 1.6); LAB.setYaw(Math.atan2(n.x, n.z)); LAB.setPitch(-Math.atan2(LAB.camera.getWorldPosition(new V()).y - p.y, 1.6)); });
  await page.waitForTimeout(600);
  const y2 = await page.evaluate(() => LAB.rig.rotation.y);
  const line = []; for (let i = 0; i <= 10; i++) line.push(await at('pane', .1 + i * .03, .3 - i * .04));
  await drag(line);
  await page.waitForTimeout(1500);
  check(Math.abs(await page.evaluate(() => LAB.rig.rotation.y) - y2) < 1e-6, 'drawing on the mirror page does not turn the view');
  check(await page.evaluate(() => LAB.pluuume._active), 'and lifting the finger part-way does not end the drawing');
  check(!errs.length, 'no page errors', errs.join(' | '));
  ok.forEach(s => console.log('  ok   ' + s)); bad.forEach(s => console.log('  FAIL ' + s));
  console.log(bad.length ? `FAIL  ${ok.length} passed, ${bad.length} failed` : `${ok.length} passed, 0 failed`);
  await browser.close(); process.exit(bad.length ? 1 : 0);
})();
