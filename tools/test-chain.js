/* BASSLINER303: eight slots, and the chain under them.
 *   node tools/test-chain.js     (page served on :8777)
 */
const { chromium } = require('playwright');
let pass = 0, fail = 0;
const ok = (b, w) => { if (b) { pass++; console.log('  ok   ' + w); } else { fail++; console.log('  FAIL ' + w); } };
(async () => {
  const b = await chromium.launch({ args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8777/index.html', { waitUntil: 'networkidle' });
  await p.evaluate(() => { localStorage.removeItem('b303slots'); localStorage.removeItem('b303chain'); localStorage.removeItem('b303vrlayout'); });
  await p.reload({ waitUntil: 'networkidle' });
  await p.getByText('Walk through it here instead').click();
  await p.evaluate(() => LAB.enterSpace('roll'));
  await p.waitForFunction(() => LAB.inSpace, null, { timeout: 90000 });
  await p.waitForTimeout(800);
  const r = await p.evaluate(() => ({ n: LAB.bass.slots.length }));
  ok(r.n === 8, 'eight slots');
  const s = await p.evaluate(() => {
    const B = LAB.bass;
    B.generate(true); const la = B.pattern.length;
    /* lift off the roll and drop on slot 6 */
    B._carry(-1, 0);                     /* the roll straight into link 1 */
    B.generate(true); const lb = B.pattern.length;
    return { la, lb, link1: !!B.chain[0] };
  });
  ok(s.link1, 'a line dragged off the roll lands in the chain');
  const t = await p.evaluate(() => {
    const B = LAB.bass;
    B.dropInto(5, { key: 12345, root: 45, scale: 0, bars: 2, bpm: 130, p: { bars: 2 } });
    const ok1 = B._carry(5, 1);
    return { ok1, two: B.chain.filter(Boolean).length, kept: B.slots[5] && B.slots[5].key };
  });
  ok(t.ok1 && t.two === 2, 'a slot dragged into the chain: two links');
  ok(t.kept === 12345, 'and the slot keeps its line');
  const u = await p.evaluate(() => {
    const B = LAB.bass;
    const on = B.playChain(true);
    return { on, len: B.pattern.length, playing: B.transport.playing };
  });
  ok(u.on && u.playing, 'PLAY CHAIN plays it');
  ok(u.len > 0, 'one loop, ' + u.len + ' steps long');
  /* tap on a slot is still recall: pick it up and put it back */
  const v = await p.evaluate(() => { LAB.bass.playChain(false); return LAB.bass.chainOn; });
  ok(v === false, 'STOP CHAIN goes back to the one line');
  await p.evaluate(() => LAB.bass.playChain(true));
  await p.evaluate(() => LAB.look(0.4, 1.4, -0.1, 1.62, 1.30, -1.02));
  await p.waitForTimeout(1200);
  await p.screenshot({ path: '/tmp/chain.png' });
  await p.reload({ waitUntil: 'networkidle' });
  const kept = await p.evaluate(() => JSON.parse(localStorage.getItem('b303chain') || '[]').filter(Boolean).length);
  ok(kept === 2, 'the chain is kept in this browser');
  ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.join(' | ') : ''));
  await b.close();
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
