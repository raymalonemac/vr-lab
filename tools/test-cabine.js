// The dressing room: opens from the avatar button, the panel changes the look, the look is kept. Screenshots in /tmp/c3-*.png
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox'] });
  const errs = [];
  const ctx = await b.newContext({ viewport: { width: 1000, height: 640 } }), p = await ctx.newPage();
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('http://127.0.0.1:8777/index.html'); await p.waitForFunction(() => window.LAB && LAB.plinths.length > 5, null, { timeout: 30000 });
  await p.click('#btn-desk'); await p.waitForTimeout(600);
  await p.evaluate(() => document.exitPointerLock()); await p.waitForTimeout(200); await p.mouse.click(956, 42); await p.waitForTimeout(300); console.log('after click', errs);
  await p.waitForFunction(() => LAB.inSpace && LAB.spaceId === 'cabine', null, { timeout: 30000 });
  await p.waitForTimeout(1500);
  await p.evaluate(() => { LAB.setYaw(0); LAB.setPitch(-0.15); });
  await p.waitForTimeout(1200); await p.screenshot({ path: '/tmp/c4-front.png' });
  const r = await p.evaluate(() => { const S = LAB.space; S._cat(11); S._set(11, 0, 4); S._set(11, 1, 14); S._set(11, 2, 1); return JSON.stringify([S._look.style, S._look.top.s, S._look.bottom.s]); });
  console.log('look', r);
  await p.evaluate(() => { const a = 11 * Math.PI * 2 / 19; LAB.setYaw(-a); LAB.setPitch(-0.2); });
  await p.waitForTimeout(1500); await p.screenshot({ path: '/tmp/c4-dress.png' });
  await p.evaluate(() => { LAB.space._cat(2); const a = 2 * Math.PI * 2 / 19; LAB.setYaw(-a); LAB.setPitch(0.12); });
  await p.waitForTimeout(1500); await p.screenshot({ path: '/tmp/c4-face.png' });
  await p.evaluate(() => { LAB.space._cat(16); const a = 16 * Math.PI * 2 / 19; LAB.setYaw(-a); LAB.setPitch(0.25); });
  await p.waitForTimeout(1200); await p.screenshot({ path: '/tmp/c4-up.png' });
  console.log('errors', errs); await b.close();
})();
