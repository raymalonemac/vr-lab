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
  await p.screenshot({ path: '/tmp/c3-a.png' });
  const S = () => LAB.space;
  /* look at the panel */
  await p.evaluate(() => { LAB.setYaw(-1.0); LAB.setPitch(-0.15); });
  await p.waitForTimeout(500); await p.screenshot({ path: '/tmp/c3-panel.png' });
  /* press: hair tab, a hairstyle, a colour */
  const r = await p.evaluate(() => {
    const sp = LAB.space, out = {};
    const before = JSON.stringify(sp._look);
    sp._set(6, 0, 8); sp._set(6, 1, '#b0402a'); sp._set(5, 0, 1); sp._set(5, 1, 1); sp._set(7, 0, 5); sp._set(2, 0, 5);
    out.hair = sp._look.hair; out.beard = sp._look.beard.s; out.freckles = sp._look.extra.freckles;
    sp._undo(); out.undone = sp._look.eyes.s;
    out.saved = !!localStorage.getItem('vrlab.look');
    out.selfMeshes = 0; sp._self().head.traverse(o => { if (o.isMesh) out.selfMeshes++; });
    out.layer = sp._self().head.children[0].layers.mask;
    return out;
  });
  console.log(r);
  await p.evaluate(() => { LAB.setYaw(0); LAB.setPitch(-0.05); });
  await p.waitForTimeout(800); await p.screenshot({ path: '/tmp/c3-mirror.png' });
  for (let i = 0; i < 8; i++) { await p.evaluate(i => { LAB.space._cat(i); }, i); }
  await p.evaluate(() => { LAB.setYaw(-1.0); LAB.setPitch(-0.15); LAB.space._cat(5); });
  await p.waitForTimeout(500); await p.screenshot({ path: '/tmp/c3-hair.png' });
  await p.evaluate(() => { LAB.setYaw(0); LAB.setPitch(0.02); LAB.camera.fov = 40; LAB.camera.updateProjectionMatrix(); }); await p.waitForTimeout(600); await p.screenshot({ path: '/tmp/c3-face.png' });
  console.log('errors', errs); await b.close();
})();
