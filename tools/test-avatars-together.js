/* Two browsers, one room.
 *
 * The relay is tested on its own in server/test-relay.js. This is the other
 * half: two real pages, each holding its own invite, standing in the same
 * space — seeing each other's bodies, hearing each other, and playing the
 * same line off the same key.
 *
 *   node tools/test-together.js
 */
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const STORE = path.join(ROOT, 'server', 'invites.json');
const KEEP = STORE + '.kept-by-test';
const RELAY = 8793;
const PAGE = Number(process.env.PORT || 8777);

const A = 'AAAABBBBCCCCDDDDEEEE';
const B = 'ZZZZYYYYXXXXWWWWVVVV';

let pass = 0, fail = 0;
const ok = (b, w) => { if (b) { pass++; console.log('  ok   ' + w); } else { fail++; console.log('  FAIL ' + w); } };
const eq = (a, b, w) => ok(a === b, w + (a === b ? '' : `  (got ${JSON.stringify(a)}, wanted ${JSON.stringify(b)})`));
const near = (a, b, tol, w) => ok(Math.abs(a - b) <= tol, w + (Math.abs(a - b) <= tol ? '' : `  (got ${a}, wanted ~${b})`));
const wait = ms => new Promise(r => setTimeout(r, ms));

const linkFor = code =>
  `http://127.0.0.1:${PAGE}/index.html#join=` +
  Buffer.from(JSON.stringify({ h: '127.0.0.1:' + RELAY, c: code })).toString('base64')
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

/* wait until a page says yes, or give up */
async function until(p, fn, ms = 6000, step = 120, arg = undefined) {
  const t0 = Date.now();
  for (;;) {
    let v; try { v = await p.evaluate(fn, arg); } catch (e) { v = null; }
    if (v) return v;
    if (Date.now() - t0 > ms) return null;
    await wait(step);
  }
}

(async () => {
  if (fs.existsSync(STORE)) fs.renameSync(STORE, KEEP);
  fs.writeFileSync(STORE, JSON.stringify({
    host: '127.0.0.1:' + RELAY,
    invites: [
      { name: 'Dave', code: A, made: '2026-01-01T00:00:00Z', used: 0, last: null, revoked: false },
      { name: 'Mo', code: B, made: '2026-01-01T00:00:00Z', used: 0, last: null, revoked: false },
    ],
  }, null, 2), { mode: 0o600 });

  const srv = spawn(process.execPath, ['relay.js', 'serve', '--dev'],
    { cwd: path.join(ROOT, 'server'), env: { ...process.env, PORT: String(RELAY) }, stdio: ['ignore', 'pipe', 'pipe'] });
  let srvOut = '';
  srv.stdout.on('data', d => { srvOut += d; });
  srv.stderr.on('data', d => { srvOut += d; });
  await wait(800);

  const browser = await chromium.launch({
    args: [
      '--no-sandbox',
      '--use-fake-device-for-media-stream',     /* a tone instead of a microphone */
      '--use-fake-ui-for-media-stream',         /* and no permission dialog */
      '--autoplay-policy=no-user-gesture-required',
      /* Two pages at once, and the one in the background is the one being
         watched. Without these its animation frame is throttled and its
         copy of the other person never catches up — which looks exactly
         like a sync bug and is not one. */
      '--disable-background-timer-throttling',
      '--disable-renderer-backgrounding',
      '--disable-backgrounding-occluded-windows',
    ],
  });

  const errs = [];
  const open = async (url, label) => {
    const ctx = await browser.newContext({ permissions: ['microphone'] });
    const p = await ctx.newPage();
    p.on('pageerror', e => errs.push(label + ' PAGEERROR ' + e.message));
    p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(label + ' CONSOLE ' + m.text()); });
    await p.goto(url, { waitUntil: 'networkidle' });
    return p;
  };

  let dave, mo, statsDbg = null;
  const LOOKS = path.join(ROOT, 'server', 'looks.json');
  try {
    dave = await open(linkFor(A), 'dave');
    await until(dave, () => window.LAB && LAB.company && LAB.company.status === 'in', 15000);
    /* Dave dresses up in the dressing room */
    await dave.evaluate(() => LAB.enterSpace('cabine'));
    await until(dave, () => LAB.inSpace && LAB.spaceId === 'cabine', 20000);
    await dave.evaluate(() => { const S = LAB.space; S._set(8, 0, 1); S._set(10, 0, 4); S._set(13, 0, 1); S._set(6, 0, 5); });
    const daveLook = await dave.evaluate(() => JSON.stringify(LAB.space._look));
    ok(JSON.parse(daveLook).hat.s === 1 && JSON.parse(daveLook).glasses.s === 4, 'Dave picks a tuque and aviators');
    /* saved on the relay, behind a code */
    const saved = await dave.evaluate(() => LAB.company.saveLook(LAB.space._look));
    ok(saved && saved.ok && /^[A-Z]+-[A-Z]+-\d\d$/.test(saved.code), 'saving gives a secret code: ' + (saved && saved.code));
    ok(fs.existsSync(LOOKS) && !fs.readFileSync(LOOKS, 'utf8').includes(saved.code), 'the relay keeps only a hash of the code');
    await dave.evaluate(() => LAB.leaveSpace()); await until(dave, () => !LAB.inSpace, 8000);
    /* Mo arrives: sees Dave's look on Dave */
    mo = await open(linkFor(B), 'mo');
    await until(mo, () => window.LAB && LAB.company && LAB.company.status === 'in', 15000);
    if (await dave.evaluate(() => LAB.inSpace)) { await mo.evaluate(() => LAB.enterSpace('cabine')); await until(mo, () => LAB.inSpace, 20000); }
    const seen = await until(mo, () => { const v = LAB.scene.getObjectByName('visitors'); if (!v || !v.children.length) return null; let hat = 0; v.traverse(o => { if (o.isMesh) hat++; }); const p = LAB.company._peers()[0]; return p && p.look && p.look.hat.s === 1 && hat > 40 ? hat : null; }, 40000);
    if (!seen) console.log('peers', await mo.evaluate(() => JSON.stringify(LAB.company._peers().map(p => [p.name, p.look && p.look.hat]))), await mo.evaluate(() => LAB.company.status));
    ok(!!seen, 'Mo sees Dave dressed up (' + seen + ' pieces)');
    /* a wrong code is refused, the right one brings the look back on Mo's device */
    const bad = await mo.evaluate(() => LAB.company.loadLook('PAS-UN-CODE'));
    ok(bad && !bad.ok, 'a wrong code is refused: ' + (bad && bad.why));
    const good = await mo.evaluate(c => LAB.company.loadLook(c), saved.code.toLowerCase().replace(/-/g, ' '));
    ok(good && good.ok && good.look.hat.s === 1, 'the code (in any case, with spaces) brings the avatar back');
    console.log(errs.filter(e => !/WebSocket|proxy|ERR_/.test(e)).length ? errs : '  no page errors');
  } catch (e) { fail++; console.log('  FAIL ' + e.stack); }
  finally {
    try { await browser.close(); } catch {}
    srv.kill();
    try { fs.unlinkSync(LOOKS); } catch {}
    fs.unlinkSync(STORE); if (fs.existsSync(KEEP)) fs.renameSync(KEEP, STORE);
    console.log(fail ? `FAIL  ${pass} passed, ${fail} failed` : `${pass} passed, 0 failed`);
    if (fail) console.log(srvOut.slice(-1500));
    process.exit(fail ? 1 : 0);
  }
})();
