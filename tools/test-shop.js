// The dressing room: square room, a flat mirror on each wall, sections with ◀ ▶. Screenshots /tmp/s-*.png
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox'] });
  const p = await (await b.newContext({ viewport: { width: 1000, height: 640 } })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8777/index.html'); await p.waitForFunction(() => window.LAB && LAB.plinths.length > 5, null, { timeout: 30000 });
  await p.click('#btn-desk'); await p.waitForTimeout(500);
  await p.evaluate(() => { document.exitPointerLock(); document.getElementById('gate').style.display = 'none'; LAB.enterSpace('cabine'); });
  await p.waitForFunction(() => LAB.inSpace && LAB.spaceId === 'cabine', null, { timeout: 30000 });
  for (const [yaw, name] of [[0, 'front'], [Math.PI / 2, 'left']]) {
    await p.evaluate(y => { LAB.setYaw(y); LAB.setPitch(-.05); }, yaw);
    await p.waitForTimeout(1500); await p.screenshot({ path: `/tmp/s-${name}.png` });
  }
  /* the ▶ of the first line on the hair board, through the pointer: is it a real target? */
  await p.evaluate(() => { const ic = LAB.space._keys.find(k => k.userData.icon && k.userData.it.title.includes('Vêtements')); ic.userData.onSelect(); LAB.setYaw(0); LAB.setPitch(-.12); });
  await p.waitForTimeout(1500); await p.screenshot({ path: '/tmp/s-clothes.png' });
  const r = await p.evaluate(() => {
    LAB.space._keys.find(k => k.userData.icon && k.userData.it.title.includes('Coiffure')).userData.onSelect();
    LAB.setYaw(0);
    const k = LAB.space._keys.find(k => k.userData.sec && k.userData.sec.title.includes('Coiffure'));
    const inLab = LAB.interactive ? LAB.interactive.includes(k) : 'n/a';
    const before = LAB.space._look.hair.s; k.parent.children.filter(c => c.userData && c.userData.sec)[1].userData.onSelect();
    return [inLab, before, LAB.space._look.hair.s];
  });
  console.log('press', r);
  console.log('errors', errs); await b.close();
})();
