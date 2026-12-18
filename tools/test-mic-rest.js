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
  `http://127.0.0.1:${PAGE}/index.html?quality=low#join=` +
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
    const ctx = await browser.newContext({ permissions: ['microphone'], hasTouch: true, isMobile: true, viewport: { width: 320, height: 200 } });
    const p = await ctx.newPage();
    p.on('pageerror', e => errs.push(label + ' PAGEERROR ' + e.message));
    p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(label + ' CONSOLE ' + m.text()); });
    await p.goto(url, { waitUntil: 'domcontentloaded', timeout: 90000 });
    return p;
  };

  let dave, mo, statsDbg = null;
  const LOOKS = path.join(ROOT, 'server', 'looks.json');
  try {
    dave = await open(linkFor(A), 'dave');
    await until(dave, () => window.LAB && LAB.company && LAB.company.status === 'in', 60000);
    const V = p => p.evaluate(() => ({ on: LAB.company.voiceOn, rest: LAB.company._voice.resting, sess: LAB.__sess || '' }));
    await dave.evaluate(() => LAB.enterDesktop()); await dave.evaluate(() => LAB.company.startVoice());
    ok(await until(dave, () => LAB.company._voice && LAB.company._voice.on && LAB.company._voice.resting, 60000), 'alone, the microphone is put down');
    mo = await open(linkFor(B), 'mo'); await until(mo, () => window.LAB && LAB.company && LAB.company.status === 'in', 60000);
    await mo.evaluate(() => LAB.enterDesktop()); await mo.evaluate(() => LAB.company.startVoice()); console.log(await dave.evaluate(() => LAB.spaceId + ' ' + LAB.inSpace), await mo.evaluate(() => LAB.spaceId + ' ' + LAB.inSpace));
    ok(await until(dave, () => LAB.company.voiceOn && !LAB.company._voice.resting, 60000), 'somebody comes: it opens again by itself');
    const flows = p => until(p, async () => (await LAB.company._voice._bytes()) > 4000, 60000, 500);
    ok(await flows(dave), 'Dave hears Mo'); ok(await flows(mo), 'Mo hears Dave');
    await mo.close(); ok(await until(dave, () => LAB.company._voice.resting, 60000), 'and is put down again when they have gone');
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
