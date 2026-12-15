/* Bassliner 303 together: the first to press GENERATE plays, the others watch until stop.
 *
 * Somebody who walks from the lab into a space must be gone from the lab —
 * body and voice — and stay gone when somebody new arrives there. Three
 * pages: Dave walks into Pluuume, Kim arrives in the lab after him, Mo
 * follows Dave in, then Dave walks back out.
 *
 *   node tools/test-303-together.js            (the relay in server/)
 *   RELAY_DIR=/path/to/old/server node tools/test-303-together.js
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
    const dave = await open('Dave'), mo = await open('Mo');
    await go(dave, 'roll'); await go(mo, 'roll');
    await is(mo, 'Mo', 'Dave', 'Dave', 'both in the 303');
    const S = p => p.evaluate(() => { const B = LAB.bass; return { own: B.owner, locked: B.locked, key: B.snapshot().key, playing: B.transport.playing }; });

    console.log('\nDave presses GENERATE');
    const did = await dave.evaluate(() => LAB.bass._pressBar('generate'));
    ok(did, 'it goes');
    ok(!!(await until(mo, () => LAB.bass.locked)), 'Mo is watching');
    ok(!!(await until(mo, k => LAB.bass.snapshot().key === k, (await S(dave)).key)), 'on the same line');

    console.log('\nMo tries');
    const before = (await S(mo)).key;
    ok((await mo.evaluate(() => LAB.bass._pressBar('generate'))) === false, 'her GENERATE is held back');
    ok((await mo.evaluate(() => LAB.bass._pressBar('play'))) === false, 'and so is stop');
    await wait(800);
    ok((await S(dave)).key === before && (await S(dave)).playing, 'Dave\'s line plays on');
    ok((await mo.evaluate(() => LAB.bass._pressBar('page:MIXER'))) === true, 'she can still open her own pages');

    console.log('\nKim arrives while Dave plays');
    const kim = await open('Kim');
    await go(kim, 'roll');
    ok(!!(await until(kim, () => LAB.bass.locked)), 'Kim watches too');

    console.log('\nDave presses stop');
    await dave.evaluate(() => LAB.bass._pressBar('play'));
    ok(!!(await until(mo, () => !LAB.bass.locked && !LAB.bass.owner)), 'open to anyone for Mo');
    ok(!!(await until(kim, () => !LAB.bass.locked)), 'and for Kim');

    console.log('\nMo presses GENERATE');
    ok((await mo.evaluate(() => LAB.bass._pressBar('generate'))) === true, 'Mo is the player now');
    ok(!!(await until(dave, () => LAB.bass.locked)), 'Dave watches');
    ok(!!(await until(kim, () => LAB.bass.locked)), 'Kim watches');
    ok((await dave.evaluate(() => LAB.bass._pressBar('generate'))) === false, 'Dave cannot take it');

    console.log('\nMo walks out without stopping');
    await go(mo, 'lab');
    ok(!!(await until(dave, () => !LAB.bass.locked)), 'it is open again');
  } finally {
    ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
    await browser.close(); srv.kill();
    fs.unlinkSync(STORE); if (fs.existsSync(KEEP)) fs.renameSync(KEEP, STORE);
    console.log(`\n${pass} passed, ${fail} failed`);
    process.exit(fail ? 1 : 0);
  }
})();
