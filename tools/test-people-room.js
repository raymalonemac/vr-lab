// The dressing room with realistic people: builds you, the mirror shows you, the board changes the look. Shots /tmp/pr-*.png
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox'] });
  const errs = [];
  const p = await (await b.newContext({ viewport: { width: 1200, height: 760 } })).newPage();
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && !/WebSocket|vrlab\.raymalone/.test(m.text()) && errs.push(m.text()));
  await p.goto('http://127.0.0.1:8777/index.html'); await p.waitForFunction(() => window.LAB && LAB.plinths.length > 5, null, { timeout: 30000 });
  await p.click('#btn-desk'); await p.waitForTimeout(500); await p.evaluate(() => document.exitPointerLock());
  await p.evaluate(() => LAB.enterSpace('cabine'));
  await p.waitForFunction(() => LAB.space && LAB.space._me && !LAB.space._building, null, { timeout: 90000 });
  await p.waitForTimeout(800);
  await p.evaluate(() => { LAB.setYaw(0); LAB.setPitch(-0.05); });
  await p.waitForTimeout(800); await p.screenshot({ path: '/tmp/pr-mirror.png' });
  await p.evaluate(() => { LAB.setYaw(-0.75); LAB.setPitch(-0.05); });
  await p.waitForTimeout(800); await p.screenshot({ path: '/tmp/pr-board.png' });
  // pick a preset (the 3rd tile), wait for the rebuild
  const before = await p.evaluate(() => JSON.stringify(LAB.space._recipe));
  await p.evaluate(() => LAB.space._pick(2));
  await p.waitForTimeout(800);
  await p.waitForFunction(() => !LAB.space._building, null, { timeout: 90000 });
  const after = await p.evaluate(() => JSON.stringify(LAB.space._recipe));
  console.log('preset changed the recipe:', before !== after);
  await p.evaluate(() => { LAB.space._sec(1); LAB.setYaw(0); });
  await p.waitForTimeout(1200); await p.screenshot({ path: '/tmp/pr-mirror2.png' });
  await p.evaluate(() => { LAB.setYaw(-0.75); });
  await p.waitForTimeout(600); await p.screenshot({ path: '/tmp/pr-body.png' });
  await p.evaluate(() => { LAB.setYaw(-2.3); LAB.setPitch(-0.1); });
  await p.waitForTimeout(600); await p.screenshot({ path: '/tmp/pr-twin.png' });
  console.log('errors', errs); await b.close();
})();
