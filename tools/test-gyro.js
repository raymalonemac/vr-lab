const { chromium } = require('playwright');
const F = '/tmp/claude-0/s/949994494824/scratchpad/shots/';
const ok = [], bad = [];
const check = (c, name, extra = '') => (c ? ok : bad).push(name + (extra ? ' — ' + extra : ''));
const DEG = 180 / Math.PI;

(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox'] });
  const ctx = await browser.newContext({ viewport:{width:390,height:844}, deviceScaleFactor:2, isMobile:true, hasTouch:true });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  const cdp = await ctx.newCDPSession(page);
  /* stamped explicitly: see go.js */
  const CLOCK = () => Date.now() / 1000;
  const down = (x,y,id=1,at=CLOCK()) => cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id}],timestamp:at});
  const move = (x,y,id=1) => cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y,id}],timestamp:CLOCK()});
  const up   = (at=CLOCK()) => cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[],timestamp:at});
  const tap  = async (x,y) => { const t = CLOCK(); await down(x,y,1,t); await page.waitForTimeout(40); await up(t + 0.04); };
  const wait = ms => page.waitForTimeout(ms);

  /* which way the camera is actually facing, in degrees */
  const heading = () => page.evaluate(() => {
    const v = new LAB.THREE.Vector3(); LAB.camera.getWorldDirection(v);
    return { yaw: Math.atan2(v.x, v.z) * 180 / Math.PI, pitch: Math.asin(Math.max(-1, Math.min(1, v.y))) * 180 / Math.PI };
  });
  const tilt = (alpha, beta, gamma = 0) => page.evaluate(([a,b,g]) => {
    window.dispatchEvent(new DeviceOrientationEvent('deviceorientation', { alpha:a, beta:b, gamma:g, absolute:true }));
  }, [alpha, beta, gamma]);
  const state = () => page.evaluate(() => ({
    on: LAB.gyro.on, live: LAB.gyro.live,
    btn: document.getElementById('btn-gyro').classList.contains('on'),
    pressed: document.getElementById('btn-gyro').getAttribute('aria-pressed'),
    hud: document.getElementById('t-hud').textContent,
    modal: document.getElementById('modal').classList.contains('on'),
    mbody: document.getElementById('m-body').textContent.slice(0, 46)
  }));

  await page.addInitScript(() => {
    /* this browser answers 'prompt' and has no sensors; stand in for a phone that allows */
    Object.defineProperty(DeviceOrientationEvent, 'requestPermission',
      { configurable: true, writable: true, value: async () => 'granted' });
  });
  await page.goto('http://127.0.0.1:8777/index.html', { waitUntil:'load' });
  await page.waitForFunction(() => window.LAB && window.LAB.plinths.length === 13, { timeout:30000 });
  await wait(800);
  const b = await page.locator('#btn-desk').boundingBox();
  await tap(b.x + b.width/2, b.y + b.height/2);
  await wait(800);
  const BASE = await page.evaluate(() => LAB.interactive.length);

  /* ---- 1. the button is there ---- */
  const btn = await page.locator('#btn-gyro').boundingBox();
  check(!!btn && btn.width === 56, 'the gyro button is on screen next to recentre');
  const label = await page.evaluate(() => document.getElementById('btn-gyro').getAttribute('aria-label'));
  check(/turning the phone/.test(label), 'and says what it does', JSON.stringify(label));

  /* ---- 2. switching it on does not throw the view ---- */
  await page.evaluate(() => { LAB.rig.rotation.y = 0.9; });
  await wait(200);
  const h0 = await heading();
  await tap(btn.x + btn.width/2, btn.y + btn.height/2);
  await wait(80);
  await tilt(215, 90, 0);                       /* phone held upright, facing somewhere */
  await wait(250);
  const s1 = await state(), h1 = await heading();
  check(s1.on && s1.live, 'the phone takes over the view');
  check(s1.btn && s1.pressed === 'true', 'the button shows it is on');
  check(/Turn your body to look/.test(s1.hud), 'the hint changes to match', JSON.stringify(s1.hud));
  const jump = Math.abs(((h1.yaw - h0.yaw + 540) % 360) - 180);
  check(jump < 4, 'and the view does not jump when it starts',
        'moved ' + jump.toFixed(1) + '°, pitch ' + h1.pitch.toFixed(1) + '°');
  check(Math.abs(h1.pitch) < 4, 'an upright phone looks at the horizon', h1.pitch.toFixed(1) + '°');
  await page.screenshot({ path: F + 'gyro-1-on.png' });

  /* ---- 3. turning the phone turns the room ---- */
  await tilt(215 + 35, 90, 0); await wait(220);
  const h2 = await heading();
  const turned = Math.abs(((h2.yaw - h1.yaw + 540) % 360) - 180);
  check(Math.abs(turned - 35) < 3, 'turning 35° turns the view 35°', 'turned ' + turned.toFixed(1) + '°');

  await tilt(215 + 35, 65, 0); await wait(220);
  const h3 = await heading();
  check(Math.abs(Math.abs(h3.pitch - h2.pitch) - 25) < 4, 'tipping the phone 25° looks up or down by 25°',
        h2.pitch.toFixed(1) + '° -> ' + h3.pitch.toFixed(1) + '°');
  await page.screenshot({ path: F + 'gyro-2-turned.png' });

  /* ---- 4. the thumb still has its jobs ---- */
  const before = await heading();
  await down(195, 300); for (let i=1;i<=6;i++){ await move(195, 300 + i*18); await wait(16); } await up();
  await wait(200);
  const afterV = await heading();
  check(Math.abs(afterV.pitch - before.pitch) < 1.5, 'a drag up and down no longer fights the phone',
        before.pitch.toFixed(1) + '° -> ' + afterV.pitch.toFixed(1) + '°');
  await down(195, 420); for (let i=1;i<=8;i++){ await move(195 - i*14, 420); await wait(16); } await up();
  await wait(200);
  const afterH = await heading();
  const nudged = Math.abs(((afterH.yaw - afterV.yaw + 540) % 360) - 180);
  check(nudged > 15, 'but a sideways drag still re-aims you', nudged.toFixed(1) + '°');

  /* ---- 5. walking goes where the phone points ---- */
  await page.evaluate(() => { LAB.rig.position.set(0,0,3.2); });
  await tilt(215, 90, 0); await wait(200);
  const dir = await page.evaluate(() => { const v=new LAB.THREE.Vector3(); LAB.camera.getWorldDirection(v); v.y=0; v.normalize(); return [v.x,v.z]; });
  const p0 = await page.evaluate(() => [LAB.rig.position.x, LAB.rig.position.z]);
  const r = await page.locator('#stick').boundingBox();
  await down(r.x+r.width/2, r.y+r.height/2, 7);
  await move(r.x+r.width/2, r.y+r.height/2-48, 7);
  await wait(1100); await up(); await wait(200);
  const p1 = await page.evaluate(() => [LAB.rig.position.x, LAB.rig.position.z]);
  const dx = p1[0]-p0[0], dz = p1[1]-p0[1], len = Math.hypot(dx,dz);
  const dot = len ? (dx/len)*dir[0] + (dz/len)*dir[1] : 0;
  check(len > 0.3 && dot > 0.97, 'the pad walks you where the phone is pointing',
        len.toFixed(2) + ' m, ' + (Math.acos(Math.min(1,dot))*DEG).toFixed(1) + '° off');

  /* ---- 6. tapping a plinth still works with the phone steering ---- */
  await page.evaluate(() => { LAB.rig.position.set(0,0,3.2); });
  await wait(300);
  const target = await page.evaluate(() => {
    const v = new LAB.THREE.Vector3();
    for (const q of LAB.plinths) {
      q.body.getWorldPosition(v); v.y += 0.6;
      const p = v.clone().project(LAB.camera);
      if (Math.abs(p.x) > 0.7 || Math.abs(p.y) > 0.7 || p.z > 1) continue;
      const x = (p.x*0.5+0.5)*innerWidth, y = (-p.y*0.5+0.5)*innerHeight;
      if (LAB.pickAt(x,y) === q.body) return { name: q.p.name, x: Math.round(x), y: Math.round(y) };
    }
    return null;
  });
  if (target) {
    await tap(target.x, target.y); await wait(700);
    check(await page.evaluate(b => LAB.interactive.length > b, BASE), 'a plinth still opens with a tap', target.name);
    await page.evaluate(() => LAB.closePanel());
  } else check(false, 'a plinth still opens with a tap', 'none in view');

  /* ---- 7. switching it off hands the view back, where it was ---- */
  const hOn = await heading();
  await tap(btn.x + btn.width/2, btn.y + btn.height/2);
  await wait(300);
  const hOff = await heading(), s2 = await state();
  const drift = Math.abs(((hOff.yaw - hOn.yaw + 540) % 360) - 180);
  check(!s2.on && !s2.btn && s2.pressed === 'false', 'tapping again gives the view back to the thumb');
  check(drift < 2 && Math.abs(hOff.pitch - hOn.pitch) < 2, 'and it does not jump on the way out',
        'yaw ' + drift.toFixed(1) + '°, pitch ' + Math.abs(hOff.pitch - hOn.pitch).toFixed(1) + '°');
  check(/hold to go/.test(s2.hud), 'the hint goes back', JSON.stringify(s2.hud));
  const pv = await heading();
  await down(195, 300); for (let i=1;i<=6;i++){ await move(195, 300 + i*18); await wait(16); } await up();
  await wait(200);
  check(Math.abs((await heading()).pitch - pv.pitch) > 3, 'and dragging up and down works again');

  /* ---- 8. a phone with no sensors says so ---- */
  await page.evaluate(() => { document.getElementById('modal').classList.remove('on'); });
  await tap(btn.x + btn.width/2, btn.y + btn.height/2);
  /* nothing is dispatched, so the silence timer should give up. How long
     that takes depends on when this stalled renderer next runs a timer, so
     wait for the outcome rather than for a deadline. */
  await page.waitForFunction(
    () => !LAB.gyro.on && document.getElementById('modal').classList.contains('on'),
    { timeout: 20000 }).catch(() => {});
  const s3 = await state();
  check(!s3.on && !s3.btn, 'a silent sensor turns itself back off');
  check(s3.modal && /did not|Nothing came back/.test(s3.mbody), 'and says what happened', JSON.stringify(s3.mbody));
  await page.screenshot({ path: F + 'gyro-3-none.png' });
  await (async () => { const c = await page.locator('#m-close').boundingBox();
    await tap(c.x + c.width/2, c.y + c.height/2); })(); await wait(300);

  /* ---- 9. the iOS permission prompt, both answers ---- */
  await page.evaluate(() => { DeviceOrientationEvent.requestPermission = async () => 'denied'; });
  await tap(btn.x + btn.width/2, btn.y + btn.height/2);
  await wait(500);
  const s4 = await state();
  check(!s4.on && s4.modal && /turned down/.test(s4.mbody), 'a refused motion prompt is explained, not swallowed',
        JSON.stringify(s4.mbody));
  await (async () => { const c = await page.locator('#m-close').boundingBox();
    await tap(c.x + c.width/2, c.y + c.height/2); })(); await wait(300);

  await page.evaluate(() => { DeviceOrientationEvent.requestPermission = async () => 'granted'; });
  await tap(btn.x + btn.width/2, btn.y + btn.height/2);
  await wait(200); await tilt(10, 90, 0); await wait(300);
  const s5 = await state();
  check(s5.on && s5.live && !s5.modal, 'an allowed one starts straight away');
  await page.evaluate(() => { DeviceOrientationEvent.requestPermission = async () => 'granted'; });

  /* ---- 10. landscape: the screen rotation is accounted for ---- */
  await page.setViewportSize({ width: 844, height: 390 });
  await wait(600);
  await tilt(10, 90, 0); await wait(250);
  const land = await heading();
  check(Math.abs(land.pitch) < 12, 'upright in landscape still looks at the horizon', land.pitch.toFixed(1) + '°');
  await page.screenshot({ path: F + 'gyro-4-landscape.png' });

  console.log('\nPASS (' + ok.length + ')'); ok.forEach(s => console.log('  + ' + s));
  if (bad.length) { console.log('\nFAIL (' + bad.length + ')'); bad.forEach(s => console.log('  - ' + s)); }
  console.log('\npage errors: ' + (errs.length ? '\n  ' + errs.join('\n  ') : 'none'));
  await browser.close();
})();
