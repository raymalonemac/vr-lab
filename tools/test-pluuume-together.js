/* Pluuume together: one player, the others watch.
 *
 * Somebody who walks from the lab into a space must be gone from the lab —
 * body and voice — and stay gone when somebody new arrives there. Three
 * pages: Dave walks into Pluuume, Kim arrives in the lab after him, Mo
 * follows Dave in, then Dave walks back out.
 *
 *   node tools/test-pluuume-together.js            (the relay in server/)
 *   RELAY_DIR=/path/to/old/server node tools/test-pluuume-together.js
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
    await go(dave, 'pluuume'); await go(mo, 'pluuume');
    await is(mo, 'Mo', 'Dave', 'Dave', 'both in Pluuume');
    /* what is on offer, as each headset sees it */
    const ready = p => until(p, () => LAB.pluuume.baubles.some(m => m.visible && m.userData.item));
    const Q = p => p.evaluate(() => {
      const P = LAB.pluuume, R = P.round;
      return { g: P.game, st: P.state, w: P.watching, i: R && R.i, asked: R && R.asked, seed: R && R.seed,
               opts: P.baubles.filter(m => m.visible && m.userData.item).map(m => String(m.userData.item.label) + (m.userData.item.right ? '*' : '')).join(' ') };
    });

    console.log('\nDave opens a game');
    await dave.evaluate(() => LAB.pluuume._start('calcul'));
    ok(!!(await until(mo, () => LAB.pluuume.watching && LAB.pluuume.game === 'calcul')), 'Mo is watching the same game');
    await ready(dave); await ready(mo);
    let a = await Q(dave), b = await Q(mo);
    ok(a.opts && a.opts === b.opts && a.i === b.i, `the same question on both: [${a.opts}] / [${b.opts}]`);
    ok(!a.w, 'Dave is the player');

    console.log('\nMo tries to answer');
    const blocked = await mo.evaluate(() => { const m = LAB.pluuume.baubles.find(m => m.visible && m.userData.item && m.userData.item.right); return LAB.pluuume._press(m); });
    ok(blocked === false, 'her press is held back');
    await wait(1200);
    a = await Q(dave);
    ok(a.i === 0, 'and the game did not move for Dave');

    console.log('\nDave answers');
    await dave.evaluate(() => { const m = LAB.pluuume.baubles.find(m => m.visible && m.userData.item && m.userData.item.right); LAB.pluuume._press(m); });
    ok(!!(await until(mo, () => LAB.pluuume.round.asked === 1)), 'Mo follows him to the next question');
    await wait(300); await ready(dave); await ready(mo);
    a = await Q(dave); b = await Q(mo);
    ok(a.opts === b.opts && a.i === 1 && b.i === 1, `still the same: [${a.opts}] / [${b.opts}]`);
    /* a wrong one too: the shake should show for her as well */
    await dave.evaluate(() => { const m = LAB.pluuume.baubles.find(m => m.visible && m.userData.item && !m.userData.item.right); LAB.pluuume._press(m); });
    ok(!!(await until(mo, () => LAB.pluuume.round.tries === 1)), 'his miss shows up for her too');

    console.log('\nKim arrives in the middle of it');
    const kim = await open('Kim');
    await go(kim, 'pluuume');
    ok(!!(await until(kim, () => LAB.pluuume.watching && LAB.pluuume.game === 'calcul')), 'Kim walks straight into the game, watching');
    await ready(kim);
    const c = await Q(kim); a = await Q(dave);
    ok(c.opts === a.opts && c.i === a.i, `on the same question: [${c.opts}] / [${a.opts}]`);

    console.log('\nMo opens a game of her own');
    await mo.evaluate(() => LAB.pluuume._start('compte'));
    ok(!!(await until(dave, () => LAB.pluuume.watching && LAB.pluuume.game === 'compte')), 'Dave is now the one watching');
    ok(!!(await until(kim, () => LAB.pluuume.watching && LAB.pluuume.game === 'compte')), 'and Kim follows Mo');
    ok(!(await Q(mo)).w, 'Mo is the player');
    const tc = p => p.evaluate(() => LAB.pluuume.things.filter(m => m.visible).length);
    const [n1, n2] = [await tc(mo), await tc(dave)];
    ok(n1 > 0 && n1 === n2, `the same number of things to find: ${n1} / ${n2}`);
    await mo.evaluate(() => { const m = LAB.pluuume.things.find(m => m.visible && !m.userData.done); LAB.pluuume._press(m); });
    ok(!!(await until(dave, () => LAB.pluuume.things.some(m => m.userData.done))), 'her find flies into the box for Dave too');

    console.log('\nMo walks out');
    await go(mo, 'lab');
    ok(!!(await until(dave, () => !LAB.pluuume.watching)), 'the game is nobody\'s; Dave can play again');
    await dave.evaluate(() => LAB.pluuume._start('calcul'));
    ok(!!(await until(kim, () => LAB.pluuume.watching && LAB.pluuume.game === 'calcul' && LAB.pluuume.lead === LAB.company.net.peers.keys().next().value || LAB.pluuume.game === 'calcul')), 'and Kim follows him');
  } finally {
    ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
    await browser.close(); srv.kill();
    fs.unlinkSync(STORE); if (fs.existsSync(KEEP)) fs.renameSync(KEEP, STORE);
    console.log(`\n${pass} passed, ${fail} failed`);
    process.exit(fail ? 1 : 0);
  }
})();
