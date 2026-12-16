// Ray's Mac mini panel: hidden for others, shown for Ray with a pass, scrolls, buttons ask "Sûr ?". Shots in /tmp/mini-*.png
const { chromium } = require('playwright');
const FAKE = { machine: { name: 'Mac mini de Ray', chip: 'Apple M4', macos: '26.2', ip: '192.168.1.20', cpu: 23, load: [1.2, 1.1, 0.9], cores: 10,
  mem: { used: 9.1e9, total: 16e9, compressed: 1.2e9 }, swap_used: 2e8, gpu: { busy: 12, mem: 1e9 }, disk: { free: 120e9, total: 460e9 }, uptime_s: 380000, thermal: 'normale' },
  process_count: 512, services: [{ kind: 'agent', id: 'com.raymalone.vrlab-relay', name: 'vrlab-relay', running: true, loaded: true, pid: 812 },
    { kind: 'agent', id: 'com.raymalone.mini-status', name: 'mini-status', running: true, loaded: true, pid: 900 },
    { kind: 'pm2', id: 'studio', name: 'pm2 · studio', running: false, loaded: true, last_exit: '1' }],
  visitors: { now: [{ name: 'Ray', space: 'lab', city: 'Magog', region: 'Québec', country: 'Canada', ip: '1.2.3.4' }],
    past: Array.from({ length: 12 }, (_, i) => ({ name: 'Visiteur ' + i, in: Date.now() - i * 3600e3, out: Date.now() - i * 3600e3 + 600e3, city: 'Sherbrooke', country: 'Canada', ip: '10.0.0.' + i })), total: 40 },
  processes: Array.from({ length: 30 }, (_, i) => ({ name: 'proc' + i, pid: 1000 + i, cpu: 30 - i, mem: 2e8, time: '1:00', args: 'x', mine: i % 3 !== 0 })),
  ports: [{ name: 'node', pid: 812, addr: '127.0.0.1:8787' }], logs: { 'Cette page': ['ligne 1', 'ligne 2'], 'Studio de voix': ['a'] } };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox'] });
  const errs = [], acts = [];
  const ctx = await b.newContext({ viewport: { width: 1200, height: 800 } }), p = await ctx.newPage();
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && !/vrlab\.raymalone|ERR_|WebSocket/.test(m.text()) && errs.push(m.text()));
  await p.route('https://vrlab.raymalone.com/mini/**', async r => {
    const body = JSON.parse(r.request().postData() || '{}');
    if (r.request().url().endsWith('/act')) { acts.push(body); return r.fulfill({ json: { ok: 'Fait : ' + body.do } }); }
    return r.fulfill({ json: body.ray ? FAKE : { error: 'login' }, status: body.ray ? 200 : 403 });
  });
  await p.goto('http://127.0.0.1:8777/index.html'); await p.waitForFunction(() => window.LAB && LAB.plinths.length > 5, null, { timeout: 30000 });
  const codeShown = () => p.evaluate(() => !document.getElementById('t-code').hidden && getComputedStyle(document.getElementById('t-code')).display !== 'none');
  console.log('code box for a stranger:', await codeShown());
  await p.fill('#t-name', 'Ray'); await p.waitForTimeout(100);
  console.log('code box for Ray:', await codeShown());
  await p.fill('#t-name', 'Mo'); await p.waitForTimeout(100);
  console.log('code box back to Mo:', await codeShown());
  await p.click('#btn-desk'); await p.waitForTimeout(800);
  await p.evaluate(() => document.exitPointerLock());
  console.log('panel for Mo:', await p.evaluate(() => LAB.mini.visible));
  await p.evaluate(() => { localStorage.setItem('vrlab.name', 'Ray'); });
  // become Ray with a pass
  await p.evaluate(() => { globalThis.__rayPass = { t: '9999999999999.sig', exp: Date.now() + 3600e3 }; });
  await p.evaluate(async () => { const n = await import('./net.js'); n.setMyName('Ray'); });
  await p.waitForTimeout(1500);
  console.log('panel for Ray:', await p.evaluate(() => LAB.mini.visible), await p.evaluate(() => JSON.stringify(LAB.mini._state())));
  const s = await p.evaluate(() => { const m = LAB.mini.screen; m.updateMatrixWorld(true); const v = new LAB.THREE.Vector3(); m.getWorldPosition(v);
    const q = new LAB.THREE.Quaternion(); m.getWorldQuaternion(q); const n = new LAB.THREE.Vector3(0, 0, 1).applyQuaternion(q);
    return { x: v.x, y: v.y, z: v.z, nx: n.x, nz: n.z }; });
  await p.evaluate(s => LAB.look(s.x + s.nx * 2.6, s.y, s.z + s.nz * 2.6, s.x, s.y, s.z), s);
  await p.waitForTimeout(800); await p.screenshot({ path: '/tmp/mini-1.png' });
  const tap = () => p.evaluate(() => { const o = LAB.pickAt(834, 511); if (o && o.userData.onSelect) o.userData.onSelect(); return o && o.name; });
  console.log('tap on', await tap()); await p.waitForTimeout(400);
  await p.screenshot({ path: '/tmp/mini-sure.png' });
  await tap(); await p.waitForTimeout(900);
  await p.screenshot({ path: '/tmp/mini-done.png' });
  const st = await p.evaluate(() => LAB.mini._state());
  await p.evaluate(() => LAB.mini.scroll(600)); await p.waitForTimeout(500); await p.screenshot({ path: '/tmp/mini-2.png' });
  await p.evaluate(s => LAB.look(s.x + s.nx * 5, s.y, s.z + s.nz * 5, s.x, s.y, s.z), s);
  await p.waitForTimeout(500); await p.screenshot({ path: '/tmp/mini-wide.png' });
  console.log('acts', JSON.stringify(acts), 'errors', errs); await b.close();
})();
