/* One place at a time.
 *
 * Somebody who walks from the lab into a space must be gone from the lab —
 * body and voice — and stay gone when somebody new arrives there. Three
 * pages: Dave walks into Pluuume, Kim arrives in the lab after him, Mo
 * follows Dave in, then Dave walks back out.
 *
 *   node tools/test-one-space.js            (the relay in server/)
 *   RELAY_DIR=/path/to/old/server node tools/test-one-space.js
 *                                           (an older relay that does not know the space)
 */
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DIR = process.env.RELAY_DIR || path.join(ROOT, 'server');
const STORE = path.join(DIR, 'invites.json');
const KEEP = STORE + '.kept-by-test';
const RELAY = 8794;
const PAGE = Number(process.env.PORT || 8777);
const CODES = { Dave: 'AAAABBBBCCCCDDDDEEEE', Mo: 'ZZZZYYYYXXXXWWWWVVVV', Kim: 'KKKKLLLLMMMMNNNNPPPP' };

let pass = 0, fail = 0;
const ok = (b, w) => { if (b) { pass++; console.log('  ok   ' + w); } else { fail++; console.log('  FAIL ' + w); } };
const wait = ms => new Promise(r => setTimeout(r, ms));
const linkFor = code => `http://127.0.0.1:${PAGE}/index.html#join=` +
  Buffer.from(JSON.stringify({ h: '127.0.0.1:' + RELAY, c: code })).toString('base64')
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
/* walk somewhere and wait for the fade to finish (slow on a software GPU) */
const go = async (p, id) => {
  await p.evaluate(id => id === 'lab' ? LAB.leaveSpace() : LAB.enterSpace(id), id);
  await until(p, id => LAB.company.net.space === id, id, 60000);
};
async function until(p, fn, arg, ms = 15000) {
  const t0 = Date.now();
  for (;;) {
    let v; try { v = await p.evaluate(fn, arg); } catch { v = null; }
    if (v) return v;
    if (Date.now() - t0 > ms) return null;
    await wait(150);
  }
}
/* who a page draws, and who it has a voice line to, by name */
const sees = p => p.evaluate(() => {
  const n = LAB.company.net, names = id => (n.peers.get(id) || {}).name;
  return { names: LAB.company.names().slice().sort().join(','),
           voice: LAB.company.voice.peers().map(names).sort().join(','),
           peers: LAB.company.peers, space: n.space };
});
const is = async (p, who, names, voice, label) => {
  const got = await until(p, ([n, v]) => {
    const c = LAB.company, net = c.net, nm = id => (net.peers.get(id) || {}).name;
    const a = c.names().slice().sort().join(','), b = c.voice.peers().map(nm).sort().join(',');
    return a === n && b === v ? true : null;
  }, [names, voice]);
  const s = got ? null : await sees(p);
  ok(!!got, `${label}${s ? `  (${who} sees [${s.names}], hears [${s.voice}])` : ''}`);
};

(async () => {
  if (fs.existsSync(STORE)) fs.renameSync(STORE, KEEP);
  fs.writeFileSync(STORE, JSON.stringify({ host: '127.0.0.1:' + RELAY,
    invites: Object.entries(CODES).map(([name, code]) => ({ name, code, made: '2026-01-01T00:00:00Z', used: 0, last: null, revoked: false })) }));
  const srv = spawn(process.execPath, ['relay.js', 'serve', '--dev'],
    { cwd: DIR, env: { ...process.env, PORT: String(RELAY) }, stdio: 'ignore' });
  await wait(800);
  const browser = await chromium.launch({ args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader',
    '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--autoplay-policy=no-user-gesture-required',
    '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
  const errs = [];
  const open = async who => {
    const ctx = await browser.newContext({ permissions: ['microphone'] });
    const p = await ctx.newPage();
    p.on('pageerror', e => errs.push(who + ' ' + e.message));
    await p.goto(linkFor(CODES[who]), { waitUntil: 'networkidle' });
    await until(p, () => LAB.company.status === 'in');
    await p.evaluate(() => LAB.company.startVoice());
    return p;
  };
  try {
    const dave = await open("Dave"), mo = await open("Mo");
    console.log('\nboth in the lab');
    await is(dave, 'Dave', 'Mo', 'Mo', 'Dave sees and hears Mo');
    await is(mo, 'Mo', 'Dave', 'Dave', 'and Mo him');

    console.log('\nDave walks into Pluuume');
    await go(dave, 'pluuume');
    await is(mo, 'Mo', '', '', 'Mo no longer sees or hears him in the lab');
    await is(dave, 'Dave', '', '', 'and Dave, in Pluuume, is on his own');

    console.log('\nKim arrives in the lab');
    const kim = await open('Kim');
    await is(kim, 'Kim', 'Mo', 'Mo', 'Kim finds Mo, and only Mo');
    await is(mo, 'Mo', 'Kim', 'Kim', 'Mo has Kim, and still not Dave');
    await is(dave, 'Dave', '', '', 'Dave still hears nobody from the lab');

    console.log('\nMo follows Dave into Pluuume');
    await go(mo, 'pluuume');
    await is(mo, 'Mo', 'Dave', 'Dave', 'Mo finds Dave in Pluuume');
    await is(dave, 'Dave', 'Mo', 'Mo', 'and he her');
    await is(kim, 'Kim', '', '', 'Kim, in the lab, has nobody');

    console.log('\nDave walks back out');
    await go(dave, 'lab');
    await is(dave, 'Dave', 'Kim', 'Kim', 'Dave is back with Kim');
    await is(kim, 'Kim', 'Dave', 'Dave', 'and Kim with him');
    await is(mo, 'Mo', '', '', 'and Mo is alone in Pluuume');
  } finally {
    ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
    await browser.close(); srv.kill();
    fs.unlinkSync(STORE); if (fs.existsSync(KEEP)) fs.renameSync(KEEP, STORE);
    console.log(`\n${pass} passed, ${fail} failed`);
    process.exit(fail ? 1 : 0);
  }
})();
