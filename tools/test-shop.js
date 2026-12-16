// The dressing-room shop: screenshots /tmp/s-*.png, presses a hairstyle
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox'] });
  const p = await (await b.newContext({ viewport: { width: 1000, height: 640 } })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
  await p.goto('http://127.0.0.1:8777/index.html'); await p.waitForFunction(() => window.LAB && LAB.plinths.length > 5, null, { timeout: 30000 });
  await p.click('#btn-desk'); await p.waitForTimeout(500);
  await p.evaluate(() => { document.exitPointerLock(); document.getElementById('gate').style.display = 'none'; LAB.enterSpace('cabine'); });
  await p.waitForFunction(() => LAB.inSpace && LAB.spaceId === 'cabine', null, { timeout: 30000 });
  const mids = await p.evaluate(() => LAB.space._shop().SECTIONS.map(s => s.mid));
  const shots = [[0, -.25, 'hair', 1.6], [0, .3, 'mirror-face', 0], [6, -.25, 'clothes', 1.6], [6, .3, 'mirror-body', 0], [1, -.25, 'eyes', 1.6]];
  for (const [si, pitch, name, walk] of shots) {
    await p.evaluate(([a, pitch, walk]) => { LAB.rig.position.set(Math.sin(a) * walk, 0, -Math.cos(a) * walk); LAB.setYaw(-a); LAB.setPitch(pitch); }, [mids[si], pitch, walk]);
    await p.waitForTimeout(3500);
    await p.screenshot({ path: `/tmp/s-${name}.png` });
  }
  /* press an item: the first hair on the counter */
  const r = await p.evaluate(() => { const ks = LAB.space._keys.filter(k => k.userData.shop && k.visible); const before = LAB.space._look.hair.s; const k = ks[3]; k.userData.onSelect(); return [ks.length, before, LAB.space._look.hair.s]; });
  console.log('press', r);
  console.log('errors', errs.slice(0, 5)); await b.close();
})();
