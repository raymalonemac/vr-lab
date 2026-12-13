const { chromium } = require('playwright');
const ok = [], bad = [];
const t = (c, m) => (c ? ok : bad).push(m);
(async () => {
  const b = await chromium.launch({ args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox'] });
  const ctx = await b.newContext({ viewport:{width:900,height:600}, deviceScaleFactor:1 });
  const page = await ctx.newPage();
  const errs=[]; page.on('pageerror', e=>errs.push(e.message));
  await page.goto('http://127.0.0.1:8777/index.html', { waitUntil:'load' });
  await page.waitForFunction(()=>window.LAB&&window.LAB.plinths.length===13,{timeout:40000});
  await page.locator('#btn-desk').click();
  await page.waitForTimeout(2000);

  const g = await page.evaluate(() => ({
    doorX: +LAB.DOOR.x.toFixed(3),
    cx: +LAB.ALCOVE.cx.toFixed(3), cz: +LAB.ALCOVE.cz.toFixed(3), h: LAB.ALCOVE.h,
    synX: +LAB.plinths[0].root.position.x.toFixed(3),
    parts: LAB.studio.children.length
  }));
  t(Math.abs(g.doorX - g.synX) < 0.001, 'the door lines up with SYNAPSE’s plinth — x ' + g.doorX + ' vs ' + g.synX);
  t(g.parts > 10, 'the studio is built — ' + g.parts + ' parts');
  t(g.h < 3.8, 'its ceiling is lower than the lab’s — ' + g.h + ' m vs 3.8');

  const probes = await page.evaluate(d => ({
    mid:   LAB.confine(0, 0).inside,
    wall:  LAB.confine(0, 7).inside,
    door:  LAB.confine(d.doorX, 6.5).inside,
    in:    LAB.confine(d.cx, d.cz).inside,
    far:   LAB.confine(d.cx, 13.5).inside,
    side:  LAB.confine(d.cx + 4, d.cz).inside
  }), g);
  t(probes.mid,   'you may stand in the middle of the lab');
  t(!probes.wall, 'but not through the far wall away from the door');
  t(probes.door,  'the doorway is open');
  t(probes.in,    'and the studio can be stood in');
  t(!probes.far,  'its far wall stops you');
  t(!probes.side, 'and so does its side wall');

  /* walk it, on real frames, the way a visitor would */
  const march = (x0, z0, yaw, n) => page.evaluate(async ([x0, z0, yaw, n]) => {
    LAB.rig.position.set(x0, 0, z0);
    LAB.setYaw(yaw);
    const frame = () => new Promise(r => requestAnimationFrame(r));
    await frame();
    for (let i = 0; i < n; i++) { LAB.walk(0, -1, 1/18); await frame(); }
    const h = LAB.camera.getWorldPosition(new LAB.THREE.Vector3());
    return { x: +h.x.toFixed(2), z: +h.z.toFixed(2) };
  }, [x0, z0, yaw, n]);

  const inn = await march(g.doorX, 3.0, Math.PI, 90);
  t(inn.z > 7.2, 'walking at the door takes you into the studio — z 3.0 -> ' + inn.z);
  const out = await march(g.cx, g.cz, 0, 90);
  t(out.z < 5.9, 'and you can walk back out again — z ' + g.cz + ' -> ' + out.z);
  const blocked = await march(g.doorX + 3.0, 3.0, Math.PI, 90);
  t(blocked.z < 5.9, 'walking at the wall beside the door stops at it — z ' + blocked.z);

  await page.evaluate(d => { LAB.rig.position.set(d.cx, 0, d.cz + 1.6); LAB.setYaw(Math.PI); }, g);
  await page.waitForTimeout(1500);
  await page.screenshot({ path:'alcove-inside.png' });
  await page.evaluate(d => { LAB.rig.position.set(d.doorX, 0, 2.0); LAB.setYaw(Math.PI); }, g);
  await page.waitForTimeout(1500);
  await page.screenshot({ path:'alcove-door.png' });
  await page.evaluate(d => { LAB.rig.position.set(d.cx, 0, d.cz); LAB.setYaw(0); }, g);
  await page.waitForTimeout(1500);
  await page.screenshot({ path:'alcove-back.png' });

  console.log('PASS (' + ok.length + ')'); ok.forEach(m => console.log('  + ' + m));
  if (bad.length) { console.log('FAIL (' + bad.length + ')'); bad.forEach(m => console.log('  - ' + m)); }
  console.log('page errors:', errs.length ? errs : 'none');
  await b.close();
})();
