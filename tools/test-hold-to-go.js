const { chromium } = require('playwright');
const F = '/tmp/claude-0/s/949994494824/scratchpad/shots/';
const ok = [], bad = [];
const check = (c, n, x = '') => (c ? ok : bad).push(n + (x ? ' — ' + x : ''));
const DEG = 180 / Math.PI;

(async () => {
  const browser = await chromium.launch({ args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox'] });
  const ctx = await browser.newContext({ viewport:{width:390,height:844}, deviceScaleFactor:2, isMobile:true, hasTouch:true });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  const cdp = await ctx.newCDPSession(page);
  /* Timestamps are given explicitly. Without them a synthetic touch is
     stamped when the browser gets to it, and this software renderer stalls
     for hundreds of milliseconds, so a press meant as a 40 ms tap arrives
     looking like a half-second hold. Stating the time says what the finger
     DID, independently of when the page noticed. */
  const T = () => Date.now() / 1000;
  const down = (x,y,id=1,at=T()) => cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id}],timestamp:at});
  const move = (x,y,id=1,at=T()) => cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y,id}],timestamp:at});
  const up   = (at=T()) => cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[],timestamp:at});
  const press = async (x, y, ms) => {            /* a press of a stated length */
    const t = T();
    await down(x, y, 1, t);
    await page.waitForTimeout(Math.min(ms, 1400));
    await up(t + ms / 1000);
  };
  const tap  = (x,y) => press(x, y, 40);
  const wait = ms => page.waitForTimeout(ms);
  const where = () => page.evaluate(() => [LAB.rig.position.x, LAB.rig.position.z]);
  const facing = () => page.evaluate(() => { const v=new LAB.THREE.Vector3(); LAB.camera.getWorldDirection(v); v.y=0; v.normalize(); return [v.x,v.z]; });
  const ring = () => page.evaluate(() => document.getElementById('go').classList.contains('on'));

  await page.addInitScript(() => Object.defineProperty(DeviceOrientationEvent, 'requestPermission',
    { configurable:true, writable:true, value: async () => 'granted' }));
  await page.goto('http://127.0.0.1:8777/index.html', { waitUntil:'load' });
  await page.waitForFunction(() => window.LAB && window.LAB.plinths.length === 13, { timeout:30000 });
  await wait(800);
  const b = await page.locator('#btn-desk').boundingBox();
  await tap(b.x + b.width/2, b.y + b.height/2);
  await wait(800);
  const BASE = await page.evaluate(() => LAB.interactive.length);   /* nothing open */

  /* ---- 1. hold walks you the way you face ---- */
  await page.evaluate(() => { LAB.rig.position.set(0,0,3.2); LAB.rig.rotation.y = 0; });
  await wait(300);
  const dir0 = await facing(), p0 = await where();
  await down(195, 430);
  /* the software renderer here stalls for whole seconds at a time, so wait
     on the state rather than on the clock */
  let engaged = true;
  await page.waitForFunction(() => LAB.hold.on, { timeout: 9000 }).catch(() => { engaged = false; });
  const r1 = await ring();
  check(r1 && engaged, 'holding past a third of a second starts you walking');
  await page.screenshot({ path: F + 'go-1-holding.png' });
  await wait(900);
  await up(); await wait(100);
  const p1 = await where();
  const dx = p1[0]-p0[0], dz = p1[1]-p0[1], len = Math.hypot(dx,dz);
  const dot = len ? (dx/len)*dir0[0] + (dz/len)*dir0[1] : 0;
  check(len > 0.6, 'and it covers ground', len.toFixed(2) + ' m');
  check(dot > 0.99, 'exactly the way you were facing', (Math.acos(Math.min(1,dot))*DEG).toFixed(1) + '° off');
  check(!(await ring()) && !(await page.evaluate(() => LAB.hold.on)), 'letting go stops you');
  await wait(600);
  const p2 = await where();
  check(Math.hypot(p2[0]-p1[0], p2[1]-p1[1]) < 0.25, 'and you coast to a stop rather than stopping dead',
        Math.hypot(p2[0]-p1[0], p2[1]-p1[1]).toFixed(2) + ' m');

  /* ---- 2. a hold must not open a plinth ---- */
  await page.evaluate(() => { LAB.closePanel(); LAB.rig.position.set(0,0,3.2); LAB.rig.rotation.y = 0; });
  await wait(400);
  const t = await page.evaluate(() => {
    const v = new LAB.THREE.Vector3();
    for (const q of LAB.plinths) {
      q.body.getWorldPosition(v); v.y += 0.6;
      const p = v.clone().project(LAB.camera);
      if (Math.abs(p.x) > 0.7 || Math.abs(p.y) > 0.7 || p.z > 1) continue;
      const x = (p.x*0.5+0.5)*innerWidth, y = (-p.y*0.5+0.5)*innerHeight;
      if (LAB.pickAt(x,y) === q.body) return { name:q.p.name, x:Math.round(x), y:Math.round(y) };
    }
    return null;
  });
  check(!!t, 'a plinth is in view to press', t && t.name);
  if (t) {
    await down(t.x, t.y);
    await page.waitForFunction(() => LAB.hold.on, { timeout: 9000 }).catch(() => {});
    await wait(120); await up(); await wait(500);
    check(await page.evaluate(b => LAB.interactive.length === b, BASE), 'holding on a plinth walks, it does not open it');
    /* you coast to a stop, so let the glide finish before aiming at
       anything: otherwise the camera has moved by the time the tap lands */
    await page.waitForFunction(() => LAB.hold.v < 0.02, { timeout: 9000 }).catch(() => {});
    await page.evaluate(() => { LAB.rig.position.set(0,0,3.2); LAB.rig.rotation.y = 0; });
    await wait(400);
    const t2 = await page.evaluate(() => {
      const v = new LAB.THREE.Vector3();
      for (const q of LAB.plinths) {
        q.body.getWorldPosition(v); v.y += 0.6;
        const p = v.clone().project(LAB.camera);
        if (Math.abs(p.x) > 0.7 || Math.abs(p.y) > 0.7 || p.z > 1) continue;
        const x = (p.x*0.5+0.5)*innerWidth, y = (-p.y*0.5+0.5)*innerHeight;
        if (LAB.pickAt(x,y) === q.body) return { x:Math.round(x), y:Math.round(y) };
      }
      return null;
    });
    if (t2) { await tap(t2.x, t2.y); await wait(600);
      check(await page.evaluate(b => LAB.interactive.length > b, BASE), 'but a quick tap still opens it'); }
    else check(false, 'but a quick tap still opens it', 'walked out of view');
    await page.evaluate(() => LAB.closePanel());
    await wait(400);

    /* the boundary itself: 330 ms decides, and it is the finger's own
       duration that counts, not how long the page took to notice */
    const t3 = await page.evaluate(() => {
      const v = new LAB.THREE.Vector3();
      for (const q of LAB.plinths) {
        q.body.getWorldPosition(v); v.y += 0.6;
        const p = v.clone().project(LAB.camera);
        if (Math.abs(p.x) > 0.7 || Math.abs(p.y) > 0.7 || p.z > 1) continue;
        const x = (p.x*0.5+0.5)*innerWidth, y = (-p.y*0.5+0.5)*innerHeight;
        if (LAB.pickAt(x,y) === q.body) return { x:Math.round(x), y:Math.round(y) };
      }
      return null;
    });
    if (t3) {
      await press(t3.x, t3.y, 200); await wait(600);
      check(await page.evaluate(b => LAB.interactive.length > b, BASE), 'a 200 ms press is still an open');
      await page.evaluate(() => LAB.closePanel()); await wait(400);
      await press(t3.x, t3.y, 1200); await wait(600);
      check(await page.evaluate(b => LAB.interactive.length === b, BASE), 'a 1200 ms press is a walk, not an open');
    } else { check(false, 'a 200 ms press is still an open', 'none in view'); }
  }

  /* ---- 3. steer while you go ---- */
  await page.evaluate(() => { LAB.rig.position.set(0,0,3.2); LAB.rig.rotation.y = 0; });
  await wait(300);
  const before = await facing();
  await down(195, 430);
  let again = true;
  await page.waitForFunction(() => LAB.hold.on, { timeout: 9000 }).catch(() => { again = false; });
  check(again, 'holding again');
  for (let i=1;i<=8;i++){ await move(195 - i*12, 430); await wait(20); }
  const stillGoing = await page.evaluate(() => LAB.hold.on);
  await wait(500);
  const after = await facing();
  await up(); await wait(100);
  const turned = Math.abs(Math.acos(Math.max(-1, Math.min(1, before[0]*after[0] + before[1]*after[1]))) * DEG);
  check(stillGoing, 'a finger that is already walking you can wander without stopping');
  check(turned > 15, 'and steers you as it goes', turned.toFixed(1) + '°');
  const p3 = await where();
  const d3 = await facing();
  check(Math.hypot(p3[0]-0, p3[1]-3.2) > 0.4, 'you moved while steering');

  /* ---- 4. the phone steers the walk ---- */
  const gb = await page.locator('#btn-gyro').boundingBox();
  await tap(gb.x + gb.width/2, gb.y + gb.height/2);
  await wait(120);
  await page.evaluate(() => window.dispatchEvent(new DeviceOrientationEvent('deviceorientation',{alpha:0,beta:90,gamma:0,absolute:true})));
  await wait(300);
  await page.evaluate(() => { LAB.rig.position.set(0,0,3.2); });
  await page.evaluate(() => window.dispatchEvent(new DeviceOrientationEvent('deviceorientation',{alpha:70,beta:90,gamma:0,absolute:true})));
  await wait(300);
  const dirG = await facing(), pg0 = await where();
  await down(195, 430);
  await page.waitForFunction(() => LAB.hold.on, { timeout: 9000 }).catch(() => {});
  await wait(1200); await up(); await wait(150);
  const pg1 = await where();
  const gdx = pg1[0]-pg0[0], gdz = pg1[1]-pg0[1], glen = Math.hypot(gdx,gdz);
  const gdot = glen ? (gdx/glen)*dirG[0] + (gdz/glen)*dirG[1] : 0;
  /* distance depends on how many frames this software renderer managed;
     the direction is the assertion that matters */
  check(glen > 0.15 && gdot > 0.99, 'with the phone steering, you walk where you point it',
        glen.toFixed(2) + ' m, ' + (Math.acos(Math.min(1,gdot))*DEG).toFixed(1) + '° off');
  await page.screenshot({ path: F + 'go-2-gyro-walk.png' });

  /* ---- 5. the walls still hold ---- */
  await page.evaluate(() => { LAB.rig.position.set(0,0,0); LAB.rig.rotation.y = 0; });
  await page.evaluate(() => window.dispatchEvent(new DeviceOrientationEvent('deviceorientation',{alpha:0,beta:90,gamma:0,absolute:true})));
  await wait(300);
  await down(195, 430);
  await page.waitForFunction(() => LAB.hold.on, { timeout: 9000 }).catch(() => {});
  await wait(6000); await up(); await wait(400);
  const edge = await where();
  const lim = await page.evaluate(() => [LAB.ROOM.w/2 - LAB.ROOM.margin, LAB.ROOM.d/2 - LAB.ROOM.margin]);
  check(Math.abs(edge[0]) <= lim[0] + 0.01 && Math.abs(edge[1]) <= lim[1] + 0.01,
        'walking into the wall stops at it', edge.map(n=>n.toFixed(2)).join(',') + ' within ' + lim.join(','));

  console.log('\nPASS (' + ok.length + ')'); ok.forEach(s => console.log('  + ' + s));
  if (bad.length) { console.log('\nFAIL (' + bad.length + ')'); bad.forEach(s => console.log('  - ' + s)); }
  console.log('\npage errors: ' + (errs.length ? '\n  ' + errs.join('\n  ') : 'none'));
  await browser.close();
})();
