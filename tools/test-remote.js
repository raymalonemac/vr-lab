// ÉCRAN (the Mac mini's screen, for Ray): the door message and quiet retry, a fake Mac at 2560x1440 shown pixel for pixel,
// the mouse landing where it points, and the bar / corner held to move and size. Shots in /tmp/remote-*.png
// usage: node tools/test-remote.js [low]
const { chromium } = require('playwright');
const FW = 2560, FH = 1440, LOW = process.argv[2] === 'low';
const out = [], bad = [];
const check = (c, n, x = '') => { (c ? out : bad).push(n + (x ? ' — ' + x : '')); };
/* the smallest Mac that speaks RFB 3.8: no password, one raw picture, and it writes down where the mouse went */
function fakeMac(ws, seen) {
  let buf = Buffer.alloc(0), step = 0, sent = false;
  const u16 = n => { const b = Buffer.alloc(2); b.writeUInt16BE(n); return b; }, u32 = n => { const b = Buffer.alloc(4); b.writeUInt32BE(n >>> 0); return b; };
  ws.send(Buffer.from('RFB 003.008\n'));
  const picture = () => {                    /* in strips, the way a real Mac sends it */
    const w = FW, SH = 90, n = FH / SH;
    ws.send(Buffer.concat([Buffer.from([0, 0]), u16(n)]));
    for (let r = 0; r < n; r++) { const px = Buffer.alloc(w * SH * 4);
      for (let yy = 0; yy < SH; yy++) for (let x = 0; x < w; x++) { const y = r * SH + yy, i = (yy * w + x) * 4, on = ((x >> 5) + (y >> 5)) & 1; px[i] = on ? 40 : 10; px[i + 1] = on ? 200 : 30; px[i + 2] = (x & 1) ? 255 : 0; px[i + 3] = 255; }
      ws.send(Buffer.concat([u16(0), u16(r * SH), u16(w), u16(SH), u32(0), px])); }
  };
  ws.onMessage(m => {
    buf = Buffer.concat([buf, Buffer.from(m)]);
    for (;;) {
      if (step === 0) { if (buf.length < 12) return; buf = buf.subarray(12); ws.send(Buffer.from([1, 1])); step = 1; }
      else if (step === 1) { if (buf.length < 1) return; buf = buf.subarray(1); ws.send(u32(0)); step = 2; }
      else if (step === 2) { if (buf.length < 1) return; buf = buf.subarray(1);
        ws.send(Buffer.concat([u16(FW), u16(FH), Buffer.from([32, 24, 0, 1]), u16(255), u16(255), u16(255), Buffer.from([16, 8, 0, 0, 0, 0]), u32(4), Buffer.from('fake')])); step = 3; }
      else { if (!buf.length) return; const t = buf[0];
        const need = t === 0 ? 20 : t === 2 ? (buf.length >= 4 ? 4 + buf.readUInt16BE(2) * 4 : 1e9) : t === 3 ? 10 : t === 4 ? 8 : t === 5 ? 6 : t === 6 ? (buf.length >= 8 ? 8 + buf.readUInt32BE(4) : 1e9) : 1;
        if (buf.length < need) return;
        if (t === 5) seen.ptr.push([buf[1], buf.readUInt16BE(2), buf.readUInt16BE(4)]);
        if (t === 4) seen.keys.push(buf.readUInt32BE(4));
        if (t === 3 && !sent) { sent = true; picture(); }
        buf = buf.subarray(need); }
    }
  });
}
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'] });
  const errs = [], seen = { ptr: [], keys: [] }; let door = 'shut', knocks = 0;
  const ctx = await b.newContext({ viewport: { width: 1400, height: 900 } }), p = await ctx.newPage();
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && !/vrlab\.raymalone|ERR_|WebSocket|Failed to load resource|Failed when connecting|disconnected RFB/.test(m.text()) && errs.push(m.text()));
  await p.route('https://vrlab.raymalone.com/mini/**', r => r.fulfill({ status: 403, json: { error: 'login' } }));
  /* a real socket server stands in for the relay's /vnc (a mocked socket is refused by noVNC) */
  const { WebSocketServer } = require('ws');
  const wss = new WebSocketServer({ port: 8791, handleProtocols: () => 'binary' });
  wss.on('connection', ws => { knocks++; if (door === 'shut') return ws.close(4403, 'no passkey approval'); if (door === 'pass') return ws.close(4401, 'no Ray pass');
    fakeMac({ send: d => ws.send(d), onMessage: f => ws.on('message', f) }, seen); });
  await p.addInitScript(() => { globalThis.__VNC_URL = 'ws://127.0.0.1:8791/vnc'; });
  await p.goto('http://127.0.0.1:8777/index.html' + (LOW ? '?quality=low' : '')); await p.waitForFunction(() => window.LAB && LAB.plinths.length > 5, null, { timeout: 30000 });
  await p.click('#btn-desk'); await p.waitForTimeout(800); await p.evaluate(() => document.exitPointerLock());
  await p.evaluate(async () => { localStorage.setItem('vrlab.name', 'Ray'); globalThis.__rayPass = { t: '9999999999999.sig', exp: Date.now() + 3600e3 }; const n = await import('./net.js'); n.setMyName('Ray'); });
  await p.waitForTimeout(1200);
  await p.evaluate(() => LAB.remote.setOpen(true)); await p.waitForFunction(() => LAB.remote.state === 'fail', null, { timeout: 30000 });
  await p.evaluate(() => LAB.setPitch(.3)); await p.waitForTimeout(500);   /* look up at it (LAB.look would leave desktop mode) */
  check(await p.evaluate(() => LAB.remote.visible && LAB.remote.state === 'fail'), 'door shut: the window says so');
  const k0 = knocks; await p.waitForTimeout(14000);
  check(knocks >= k0 + 1, 'it keeps knocking on its own', knocks + ' knocks');
  await p.screenshot({ path: '/tmp/remote-door.png' });
  /* ---- hold the bar and move; hold the corner and size (mouse) ---- */
  const at = src => p.evaluate(s => { const m = eval(s), v = new LAB.THREE.Vector3(); m.getWorldPosition(v); v.project(LAB.camera); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; }, src);
  const pos = () => p.evaluate(() => { const g = LAB.remote.group, v = new LAB.THREE.Vector3(), c = new LAB.THREE.Vector3(); g.getWorldPosition(v); LAB.camera.getWorldPosition(c); return [v.x, v.y, v.z, g.scale.x, v.distanceTo(c)]; });
  let a = await at('LAB.remote.bar'), g0 = await pos();
  await p.mouse.move(a[0], a[1]); await p.waitForTimeout(250); await p.mouse.down(); await p.waitForTimeout(120);
  await p.mouse.move(a[0] - 220, a[1] + 60, { steps: 8 }); await p.waitForTimeout(250); await p.mouse.up(); await p.waitForTimeout(200);
  let g1 = await pos(); await p.screenshot({ path: '/tmp/remote-moved.png' });
  check(Math.hypot(g1[0] - g0[0], g1[1] - g0[1], g1[2] - g0[2]) > .2, 'bar held with the mouse moves the window', JSON.stringify(g1.map(v => +v.toFixed(2))));
  await p.mouse.move(a[0] - 400, a[1] + 300, { steps: 4 }); await p.waitForTimeout(200);
  let g2 = await pos(); check(Math.abs(g2[0] - g1[0]) < 1e-6, 'let go: it stays put');
  await p.evaluate(() => LAB.setPitch(-.05)); await p.waitForTimeout(500);
  a = await at('LAB.remote.grip');
  await p.mouse.move(a[0], a[1]); await p.waitForTimeout(250); await p.mouse.down(); await p.waitForTimeout(120);
  await p.mouse.move(a[0] + 160, a[1] + 110, { steps: 8 }); await p.waitForTimeout(250); await p.mouse.up(); await p.waitForTimeout(200);
  let g3 = await pos(); check(g3[3] > g2[3] * 1.15, 'corner held makes it bigger', g2[3].toFixed(2) + ' -> ' + g3[3].toFixed(2));
  await p.screenshot({ path: '/tmp/remote-big.png' }); await p.evaluate(() => { LAB.remote.group.scale.setScalar(1); LAB.setPitch(.3); }); await p.waitForTimeout(500);
  /* ---- same two with a finger ---- */
  const cdp = await ctx.newCDPSession(p), T = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts });
  a = await at('LAB.remote.bar'); g0 = await pos();
  await T('touchStart', [{ x: a[0], y: a[1], id: 1 }]); await p.waitForTimeout(150);
  for (let i = 1; i <= 6; i++) { await T('touchMove', [{ x: a[0] + i * 30, y: a[1] - i * 8, id: 1 }]); await p.waitForTimeout(40); }
  await p.waitForTimeout(200); await T('touchEnd', []); await p.waitForTimeout(300);
  g1 = await pos(); check(Math.hypot(g1[0] - g0[0], g1[1] - g0[1], g1[2] - g0[2]) > .12, 'bar held with a finger moves the window');
  /* ---- the door opens: the next knock gets in, no key pressed ---- */
  door = 'open'; await p.waitForFunction(() => LAB.remote.state === 'live', null, { timeout: 30000 }); await p.waitForTimeout(2500);
  const size = await p.evaluate(() => LAB.remote.size);
  const want = LOW ? [1920, 1080] : [FW, FH];
  check(size[0] === want[0] && size[1] === want[1], 'the Mac’s picture at ' + want.join('x'), size.join('x'));
  await p.evaluate(() => { LAB.remote.setOpen(false); }); await p.waitForTimeout(400); door = 'open'; await p.evaluate(() => LAB.remote.setOpen(true)); await p.waitForFunction(() => LAB.remote.state === 'live', null, { timeout: 30000 }); await p.waitForTimeout(2500);
  /* the software renderer lets the socket through slowly: give the picture time to land */
  const probe = () => p.evaluate(() => { const im = LAB.remote.screen.material.map.image, c = document.createElement('canvas'); c.width = c.height = 64; const k = c.getContext('2d'); k.drawImage(im, 1200, 1300, 64, 64, 0, 0, 64, 64); const d = k.getImageData(40, 40, 1, 1).data; return [d[0], d[1], d[2], im.width]; });
  let lit = [0, 0, 0]; for (let i = 0; i < 40 && lit[0] + lit[1] + lit[2] <= 60; i++) { await p.waitForTimeout(2000); lit = await probe(); }
  await p.waitForTimeout(1500);
  check(lit[0] + lit[1] + lit[2] > 60, 'the picture has the Mac’s pixels in it', lit.join(','));
  await p.screenshot({ path: '/tmp/remote-live.png' });
  /* point three quarters across, a quarter down, and click */
  const sp = await p.evaluate(() => { const m = LAB.remote.screen, v = new LAB.THREE.Vector3(.25 * 2.4 * m.scale.x, .25 * 1.35 * m.scale.y, 0); m.localToWorld(v); v.project(LAB.camera); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; });
  await p.mouse.move(sp[0], sp[1]); await p.waitForTimeout(300); await p.mouse.down(); await p.waitForTimeout(150); await p.mouse.up(); await p.waitForTimeout(300);
  const last = seen.ptr.filter(q => q[0] === 1).pop() || [0, 0, 0];
  check(Math.abs(last[1] - FW * .75) < 12 && Math.abs(last[2] - FH * .25) < 12, 'a click lands where it points, in the Mac’s own pixels', last.join(','));
  await p.evaluate(() => LAB.remote._type('a')); await p.waitForTimeout(200);
  check(seen.keys.includes(97), 'keys reach the Mac');
  /* ---- an expired pass is named, not blamed on the door ---- */
  door = 'pass'; await p.evaluate(() => { LAB.remote.setOpen(false); }); await p.waitForTimeout(300); await p.evaluate(() => LAB.remote.setOpen(true)); await p.waitForTimeout(2500);
  const kk = knocks; await p.waitForTimeout(6000); check(knocks === kk, 'expired pass: no knocking');
  await p.screenshot({ path: '/tmp/remote-pass.png' });
  check(!errs.length, 'no page errors', errs.join(' | '));
  console.log(out.map(x => 'ok   ' + x).join('\n')); if (bad.length) console.log(bad.map(x => 'FAIL ' + x).join('\n'));
  wss.close(); await b.close(); process.exit(bad.length ? 1 : 0);
})();
