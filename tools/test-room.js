const { chromium } = require('playwright');
const OUT = '/tmp/claude-0/s/949994494824/scratchpad/shots';
let fails = 0;
const ok = (c, m) => { if (!c) fails++; console.log((c ? 'PASS  ' : 'FAIL  ') + m); };

(async () => {
  const b = await chromium.launch({ args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox'] });
  const page = await b.newPage({ viewport:{width:1440,height:900}, deviceScaleFactor:2 });
  const errs=[]; page.on('pageerror',e=>errs.push('PAGEERROR: '+e.message));
  page.on('console',m=>{ if(m.type()==='error' && !/ReadPixels|GL Driver/.test(m.text())) errs.push('console.error: '+m.text()); });
  await page.goto('http://127.0.0.1:8777/index.html',{waitUntil:'load'});
  await page.waitForTimeout(3500);
  const BASE = await page.evaluate(() => window.LAB.interactive.length);  /* plinths and signs, nothing open */

  await page.evaluate(() => { window.__opened = []; window.open = url => { window.__opened.push(url); return {closed:false}; }; });

  await page.click('#btn-desk');
  await page.waitForTimeout(500);
  ok(await page.evaluate(()=>document.getElementById('hud').classList.contains('on')), 'walkthrough entered');

  // ---- A. crosshair path. The crosshair sits at eye height, 1.62 m, and a
  //         plinth is 1.08 m tall, so you have to look down at it. Nudge the
  //         pitch the way a real mouse would, then check. ----
  ok(await page.evaluate(()=>document.pointerLockElement!==null), 'the canvas took pointer lock');
  await page.evaluate(() => {
    const L = window.LAB;
    // the plinth dead ahead, and how far down from eye height it sits
    const cam = new L.THREE.Vector3(); L.camera.getWorldPosition(cam);
    let best = null, bestD = 1e9;
    for (const q of L.plinths) {
      const w = q.root.position;
      const off = Math.abs(w.x - cam.x);
      if (off < 0.5) { const d = Math.hypot(w.x-cam.x, w.z-cam.z); if (d < bestD) { bestD = d; best = q; } }
    }
    const drop = Math.atan2(cam.y - 0.55, bestD);          // radians to look down
    const px = Math.round(drop / 0.0022);                   // the handler's sensitivity
    window.dispatchEvent(new MouseEvent('mousemove', { movementX: 0, movementY: px }));
  });
  await page.waitForTimeout(1500);
  const centreHover = await page.evaluate(() => {
    const q = window.LAB.plinths.find(q => q.hover > 0.3);
    return q ? q.p.name : null;
  });
  ok(!!centreHover, 'looking down, the crosshair hovers the plinth ahead (' + centreHover + ')');

  // ---- B. free cursor path ----
  await page.evaluate(() => document.exitPointerLock());
  await page.waitForTimeout(300);
  const pt = await page.evaluate(() => {
    const L = window.LAB;
    for (const q of L.plinths) {
      const v = new L.THREE.Vector3(0, 0.6, 0.2); q.body.localToWorld(v); v.project(L.camera);
      if (v.z < 1 && Math.abs(v.x) < 0.5 && Math.abs(v.y) < 0.5)
        return { x:(v.x*0.5+0.5)*1440, y:(-v.y*0.5+0.5)*900, name:q.p.name };
    }
    return null;
  });
  ok(!!pt, 'a plinth is in view from the arrival spot (' + (pt && pt.name) + ')');

  await page.mouse.move(pt.x, pt.y);
  await page.waitForTimeout(1500);
  ok(await page.evaluate(()=>window.LAB.plinths.some(q=>q.hover>0.3)), 'free cursor hovers it');
  ok(await page.evaluate(()=>document.body.style.cursor==='pointer'), 'the cursor turns to a pointer');

  await page.mouse.click(pt.x, pt.y);
  await page.waitForTimeout(500);
  const n = await page.evaluate(()=>window.LAB.interactive.length);
  ok(n === BASE + 3, 'clicking opened the card and registered its 3 buttons (' + n + ' interactive)');
  await page.screenshot({ path: OUT + '/40-panel.png' });

  // ---- C. the card's Open button ----
  const btn = await page.evaluate(() => {
    const L = window.LAB, b0 = L.interactive[L.interactive.length - 3];
    const v = new L.THREE.Vector3(); b0.localToWorld(v); v.project(L.camera);
    return { x:(v.x*0.5+0.5)*1440, y:(-v.y*0.5+0.5)*900 };
  });
  await page.mouse.move(btn.x, btn.y);
  await page.waitForTimeout(1500);
  ok(await page.evaluate(()=>window.LAB.interactive[window.LAB.interactive.length-3].userData.hover>0.3), 'the Open button highlights under the cursor');
  await page.mouse.click(btn.x, btn.y);
  await page.waitForTimeout(400);

  const m = await page.evaluate(() => ({
    on: document.getElementById('modal').classList.contains('on'),
    title: document.getElementById('m-title').textContent,
    hidden: document.getElementById('m-action').hidden,
    action: document.getElementById('m-action').textContent,
    cancel: document.getElementById('m-close').textContent
  }));
  ok(m.on, 'the leave notice opened: "' + m.title + '"');
  ok(!m.hidden && m.action === 'Open' && m.cancel === 'Stay here', 'it offers Open / Stay here');
  await page.screenshot({ path: OUT + '/41-leave.png' });

  // ---- D. the action really asks for the project url ----
  await page.click('#m-action');
  await page.waitForTimeout(300);
  const urls = await page.evaluate(()=>window.__opened);
  ok(urls.length===1 && /^https:\/\/raymalonemac\.github\.io\//.test(urls[0]), 'it opened ' + urls[0]);
  ok(await page.evaluate(()=>!document.getElementById('modal').classList.contains('on')), 'the notice closed');

  // ---- E. cancelling opens nothing and clears the pending url ----
  await page.evaluate(() => { window.LAB.openPanel(3); window.LAB.interactive[window.LAB.interactive.length-3].userData.onSelect(); });
  await page.waitForTimeout(300);
  await page.click('#m-close');
  await page.waitForTimeout(200);
  const after = await page.evaluate(()=>({ on: document.getElementById('modal').classList.contains('on'), opened: window.__opened.length }));
  ok(!after.on && after.opened===1, 'cancelling leaves you in the room and opens nothing');

  // ---- F. Source opens the repo, not the app ----
  await page.evaluate(() => { window.LAB.openPanel(0); window.LAB.interactive[window.LAB.interactive.length-2].userData.onSelect(); });
  await page.waitForTimeout(250);
  await page.click('#m-action');
  await page.waitForTimeout(250);
  const urls2 = await page.evaluate(()=>window.__opened);
  ok(/^https:\/\/github\.com\/raymalonemac\//.test(urls2[1]||''), 'Source opened ' + urls2[1]);

  // ---- G. Escape closes the card ----
  await page.evaluate(() => window.LAB.openPanel(5));
  await page.waitForTimeout(200);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(250);
  ok(await page.evaluate(b=>window.LAB.interactive.length===b, BASE), 'Escape closes the card and unregisters its buttons');

  console.log(errs.length ? '\n' + errs.join('\n') : '\nno page errors');
  console.log(fails ? '\n' + fails + ' FAILED' : '\nall passed');
  await b.close();
})();
