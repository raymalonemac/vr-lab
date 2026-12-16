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
  console.log('window before the key:', await p.evaluate(() => LAB.mini.visible));
  // look at the MAC MINI key on the wall and press it
  const kp = await p.evaluate(() => { const m = LAB.mini.wallKey; const v = new LAB.THREE.Vector3(); m.getWorldPosition(v);
    const q = new LAB.THREE.Quaternion(); m.getWorldQuaternion(q); const n = new LAB.THREE.Vector3(0, 0, 1).applyQuaternion(q); return { x: v.x, y: v.y, z: v.z, nx: n.x, nz: n.z }; });
  await p.evaluate(s => LAB.look(s.x + s.nx * 2.2, 1.6, s.z + s.nz * 2.2, s.x + 0.6 * s.nz, 1.2, s.z - 0.6 * s.nx), kp);
  await p.waitForTimeout(600); await p.screenshot({ path: '/tmp/mini-key.png' });
  const pressAt = (getMesh) => p.evaluate(src => { const m = eval(src); const v = new LAB.THREE.Vector3(); m.getWorldPosition(v); v.project(LAB.camera);
    const x = (v.x + 1) / 2 * innerWidth, y = (1 - v.y) / 2 * innerHeight; const o = LAB.pickAt(x, y); if (o && o.userData.onSelect) o.userData.onSelect(); return o === m; }, getMesh);
  console.log('wall key hit:', await pressAt('LAB.mini.wallKey'));
  await p.waitForTimeout(2000);
  console.log('window open:', await p.evaluate(() => LAB.mini.visible), await p.evaluate(() => { const s = LAB.mini._state(); return JSON.stringify({ err: s.err, height: s.height, buttons: s.buttons }); }));
  await p.screenshot({ path: '/tmp/mini-1.png' });
  const tap = () => p.evaluate(() => { const k = LAB.mini.keys.find(k => k.label === 'Arrêter' || k.label === 'Sûr ?'); const v = new LAB.THREE.Vector3(); k.mesh.getWorldPosition(v); v.project(LAB.camera);
    const x = (v.x + 1) / 2 * innerWidth, y = (1 - v.y) / 2 * innerHeight; const o = LAB.pickAt(x, y); if (o && o.userData.onSelect) o.userData.onSelect(); return o === k.mesh; });
  console.log('tap 1', await tap()); await p.waitForTimeout(400); await p.screenshot({ path: '/tmp/mini-sure.png' });
  console.log('tap 2', await tap()); await p.waitForTimeout(900);
  // resize via the grip: simulate a drag by setting the ray
  const sc0 = await p.evaluate(() => LAB.mini.group.scale.x);
  await p.evaluate(() => LAB.mini.scroll(500)); await p.waitForTimeout(400);
  await p.evaluate(() => LAB.mini.group.scale.setScalar(0.7)); await p.waitForTimeout(300);
  await p.screenshot({ path: '/tmp/mini-small.png' });
  console.log('scale', sc0);
  console.log('acts', JSON.stringify(acts), 'errors', errs); await b.close();
})();
