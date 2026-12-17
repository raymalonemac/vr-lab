const { chromium } = require('playwright');
const F = '/tmp/claude-0/s/949994494824/scratchpad/shots/';
const ok = [], bad = [];
const check = (c, name, extra = '') => (c ? ok : bad).push(name + (extra ? ' — ' + extra : ''));

(async () => {
  const browser = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox']
  });
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 }, deviceScaleFactor: 3,
    isMobile: true, hasTouch: true,
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'
  });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });

  const cdp = await ctx.newCDPSession(page);
  const T = async (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts });
  /* stamped explicitly: see go.js — a stalled renderer would otherwise
     make a 40 ms tap look like a hold */
  const CLOCK = () => Date.now() / 1000;
  const down = (x, y, id = 1, at = CLOCK()) => cdp.send('Input.dispatchTouchEvent', { type:'touchStart', touchPoints:[{x,y,id}], timestamp: at });
  const move = (x, y, id = 1) => cdp.send('Input.dispatchTouchEvent', { type:'touchMove', touchPoints:[{x,y,id}], timestamp: CLOCK() });
  const up   = (at = CLOCK()) => cdp.send('Input.dispatchTouchEvent', { type:'touchEnd', touchPoints:[], timestamp: at });
  const tap  = async (x, y) => { const t = CLOCK(); await down(x, y, 1, t); await page.waitForTimeout(40); await up(t + 0.04); };
  const settle = (ms = 700) => page.waitForTimeout(ms);

  await page.goto('http://127.0.0.1:8777/index.html?lab', { waitUntil: 'load' });
  await page.waitForFunction(() => window.LAB && window.LAB.plinths.length === 13, { timeout: 30000 });
  await settle(900);
  const BASE = await page.evaluate(() => LAB.interactive.length);   /* nothing open */

  /* ---- 1. the page knows it is on a phone ---- */
  const env = await page.evaluate(() => ({
    coarse: matchMedia('(pointer: coarse)').matches,
    dpr: window.devicePixelRatio,
    pr: LAB.renderer.getPixelRatio(),
    fov: +LAB.camera.fov.toFixed(2),
    aspect: +LAB.camera.aspect.toFixed(3),
    deskBtn: document.getElementById('btn-desk').textContent,
    note: document.getElementById('t-note').textContent.slice(0, 40),
    padOn: document.getElementById('pad').classList.contains('on')
  }));
  check(env.coarse, 'phone detected as a touch device');
  check(env.pr === 1.75, 'pixel ratio capped for a phone', 'dpr ' + env.dpr + ' -> ' + env.pr);
  check(env.fov === 74, 'portrait widens the camera', env.aspect + ' aspect, fov ' + env.fov);
  check(/phone/i.test(env.deskBtn), 'gate offers the phone', JSON.stringify(env.deskBtn));
  check(/No headset here, so the room opens/.test(env.note), 'gate note is written for a phone');
  check(!env.padOn, 'controls stay hidden behind the gate');

  /* ---- 2. step inside ---- */
  const b = await page.locator('#btn-desk').boundingBox();
  await tap(b.x + b.width / 2, b.y + b.height / 2);
  await settle(900);
  const inside = await page.evaluate(() => ({
    mode: LAB.renderer.xr.isPresenting ? 'vr' : document.body.classList.contains('touch') ? 'touch' : '?',
    padOn: document.getElementById('pad').classList.contains('on'),
    stick: !!document.getElementById('stick').getBoundingClientRect().width,
    hud: document.getElementById('t-hud').textContent,
    keysHidden: getComputedStyle(document.getElementById('hud-keys')).display === 'none',
    pos: [+LAB.rig.position.x.toFixed(2), +LAB.rig.position.z.toFixed(2)]
  }));
  check(inside.padOn && inside.stick, 'the thumb pad is on screen');
  check(inside.keysHidden, 'the WASD keys are hidden on a phone');
  check(/Drag to look/.test(inside.hud) && /turn sideways/.test(inside.hud),
        'hint reads for thumbs, in portrait', JSON.stringify(inside.hud));
  check(inside.pos[1] === 3.2, 'standing inside the ring', inside.pos.join(','));
  await page.screenshot({ path: F + 'phone-1-inside.png' });

  /* ---- 3. drag to look ---- */
  const yaw0 = await page.evaluate(() => LAB.rig.rotation.y);
  await down(195, 420);
  for (let i = 1; i <= 8; i++) { await move(195 - i * 14, 420); await page.waitForTimeout(16); }
  await T('touchEnd', []);
  await settle(400);
  const yaw1 = await page.evaluate(() => LAB.rig.rotation.y);
  check(Math.abs(yaw1 - yaw0) > 0.3, 'dragging turns the view',
        (yaw0).toFixed(2) + ' -> ' + (yaw1).toFixed(2) + ' rad');
  const cardAfterDrag = await page.evaluate(() => LAB.plinths && document.querySelector('#modal.on') ? 'modal' : 'none');
  check(cardAfterDrag === 'none', 'a look drag opens nothing');
  await page.screenshot({ path: F + 'phone-2-looked.png' });

  /* ---- 4. the pad walks you ---- */
  const r = await page.locator('#stick').boundingBox();
  const sx = r.x + r.width / 2, sy = r.y + r.height / 2;
  const before = await page.evaluate(() => [LAB.rig.position.x, LAB.rig.position.z]);
  await down(sx, sy, 7);
  await move(sx, sy - 48, 7);
  const live = await page.evaluate(() => ({
    live: document.getElementById('stick').classList.contains('live'),
    pad: [+LAB.pad.x.toFixed(2), +LAB.pad.y.toFixed(2)],
    knob: document.getElementById('knob').style.transform
  }));
  check(live.live && live.pad[1] < -0.5, 'pad reads a thumb pushed forward', JSON.stringify(live.pad));
  check(/translate/.test(live.knob), 'the knob follows the thumb', live.knob);
  await settle(1200);
  const after = await page.evaluate(() => [LAB.rig.position.x, LAB.rig.position.z]);
  const moved = Math.hypot(after[0] - before[0], after[1] - before[1]);
  check(moved > 0.3, 'the pad walks you across the room', moved.toFixed(2) + ' m');
  await T('touchEnd', []);
  await settle(500);
  const stopped = await page.evaluate(() => ({
    pad: [LAB.pad.x, LAB.pad.y],
    knob: document.getElementById('knob').style.transform,
    live: document.getElementById('stick').classList.contains('live')
  }));
  check(stopped.pad[0] === 0 && stopped.pad[1] === 0 && !stopped.live && !stopped.knob,
        'lifting the thumb stops you and re-centres the knob');
  const held = await page.evaluate(() => [LAB.rig.position.x, LAB.rig.position.z]);
  await settle(500);
  const still = await page.evaluate(() => [LAB.rig.position.x, LAB.rig.position.z]);
  check(Math.hypot(still[0] - held[0], still[1] - held[1]) < 0.01, 'and you stay put');
  await page.screenshot({ path: F + 'phone-3-walked.png' });

  /* ---- 5. tap a plinth ---- */
  await page.evaluate(() => { LAB.closePanel(); LAB.rig.position.set(0, 0, 3.2); LAB.rig.rotation.y = 0; });
  await settle(500);
  const targets = await page.evaluate(() => {
    const v = new LAB.THREE.Vector3(), out = [];
    LAB.plinths.forEach((q, i) => {
      q.body.getWorldPosition(v); v.y += 0.6;
      const p = v.clone().project(LAB.camera);
      if (Math.abs(p.x) > 0.75 || Math.abs(p.y) > 0.75 || p.z > 1) return;
      const x = (p.x * 0.5 + 0.5) * innerWidth, y = (-p.y * 0.5 + 0.5) * innerHeight;
      if (LAB.pickAt(x, y) === q.body) out.push({ i, name: q.p.name, x: Math.round(x), y: Math.round(y) });
    });
    return out;
  });
  check(targets.length > 0, 'a plinth is tappable from where you arrive',
        targets.map(t => t.name).join(', '));
  if (targets.length) {
    const t = targets[0];
    await tap(t.x, t.y);
    await settle(800);
    /* a tap turns the screen over: its info and its VR / App buttons */
    const card = await page.evaluate(() => ({
      pinned: LAB.pinned === -1 ? null : LAB.plinths[LAB.pinned].p.name,
      btns: LAB.pinned === -1 ? 0 : LAB.plinths[LAB.pinned].btns.filter(b => LAB.interactive.includes(b)).length,
      name: document.title
    }));
    check(card.pinned === t.name && card.btns >= 1, 'tapping a window turns it over to its info and buttons', t.name + ', ' + card.btns + ' buttons live');
    await page.screenshot({ path: F + 'phone-4-card.png' });

    /* the card's own buttons answer a finger */
    const btn = await page.evaluate(() => {
      const v = new LAB.THREE.Vector3(), out = [];
      LAB.interactive.slice(-3).forEach(o => {
        o.getWorldPosition(v);
        const p = v.clone().project(LAB.camera);
        const x = (p.x * 0.5 + 0.5) * innerWidth, y = (-p.y * 0.5 + 0.5) * innerHeight;
        if (LAB.pickAt(x, y) === o) out.push({ x: Math.round(x), y: Math.round(y) });
      });
      return out;
    });
    check(btn.length >= 2, 'the card buttons are reachable by finger', btn.length + ' of 3');
    if (btn.length) {
      await tap(btn[0].x, btn[0].y);
      await settle(600);
      const m = await page.evaluate(() => ({
        on: document.getElementById('modal').classList.contains('on'),
        title: document.getElementById('m-title').textContent
      }));
      check(m.on, 'and a tap on Open raises the leave notice', JSON.stringify(m.title));
      await page.screenshot({ path: F + 'phone-5-leave.png' });
      const stay = await page.locator('#m-close').boundingBox();
      await tap(stay.x + stay.width / 2, stay.y + stay.height / 2);
      await settle(400);
      check(!(await page.evaluate(() => document.getElementById('modal').classList.contains('on'))),
            'Stay here closes it');
    }
  }

  /* ---- 6. the recentre button ---- */
  await page.evaluate(() => { LAB.rig.position.set(2.4, 0, -1.1); LAB.rig.rotation.y = 2; });
  await settle(300);
  const hb = await page.locator('#btn-home').boundingBox();
  await tap(hb.x + hb.width / 2, hb.y + hb.height / 2);
  await settle(500);
  const home = await page.evaluate(() => [
    +LAB.rig.position.x.toFixed(2), +LAB.rig.position.z.toFixed(2), +LAB.rig.rotation.y.toFixed(2)
  ]);
  check(home[0] === 0 && home[1] === 3.2 && home[2] === 0, 'recentre puts you back on the spot', home.join(','));

  /* ---- 7. landscape ---- */
  await page.setViewportSize({ width: 844, height: 390 });
  await settle(700);
  const land = await page.evaluate(() => ({
    fov: +LAB.camera.fov.toFixed(1),
    hud: document.getElementById('t-hud').textContent,
    stickBottom: innerHeight - document.getElementById('stick').getBoundingClientRect().bottom
  }));
  check(land.fov === 62, 'landscape goes back to the normal lens', 'fov ' + land.fov);
  check(!/turn sideways/.test(land.hud), 'and drops the turn-sideways hint');
  check(land.stickBottom >= 20 && land.stickBottom < 40, 'the pad keeps its margin', land.stickBottom + 'px');
  await page.screenshot({ path: F + 'phone-6-landscape.png' });

  console.log('\nPASS (' + ok.length + ')');
  ok.forEach(s => console.log('  + ' + s));
  if (bad.length) { console.log('\nFAIL (' + bad.length + ')'); bad.forEach(s => console.log('  - ' + s)); }
  console.log('\npage errors: ' + (errs.length ? '\n  ' + errs.join('\n  ') : 'none'));
  await browser.close();
})();
