/* Turning the phone: the picture must follow even when the resize events come too early (or never), as on iPhone. */
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'] });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  /* swallow the events before the page can hear them */
  await p.addInitScript(() => { for (const n of ['resize', 'orientationchange']) window.addEventListener(n, e => e.stopImmediatePropagation(), true); });
  await p.goto(process.env.URL || 'http://localhost:8777/');
  await p.waitForFunction(() => window.LAB, null, { timeout: 90000 });
  let bad = 0;
  for (const [w, h] of [[844, 390], [390, 844], [844, 390]]) {
    await p.setViewportSize({ width: w, height: h });
    let ok = true;
    await p.waitForFunction(() => { const c = LAB.renderer.domElement, a = c.clientWidth / c.clientHeight;
      return Math.abs(a - innerWidth / innerHeight) < .02 && Math.abs(LAB.camera.aspect - a) < .01 && Math.abs(c.width / c.height - a) < .02; }, null, { timeout: 30000 }).catch(() => { ok = false; });
    console.log(ok ? 'ok  ' : 'FAIL', w + 'x' + h, await p.evaluate(() => LAB.camera.aspect.toFixed(3))); if (!ok) bad++;
  }
  if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT, timeout: 90000 });
  console.log('page errors:', errs.length, errs.slice(0, 3).join(' | '));
  await b.close(); process.exit(bad || errs.length ? 1 : 0);
})();
