/* Your layout kept, and the shelf the headset opens MIDI from.
   node tools/test-layout.js   (with the folder served on :8777) */
const { chromium } = require('playwright');
const URL = 'http://localhost:8777/';
let pass = 0, fail = 0;
const ok = (c, m) => { console.log((c ? '  ok   ' : '  FAIL ') + m); c ? pass++ : fail++; };

(async () => {
  const browser = await chromium.launch({ args: ['--no-sandbox'] });
  const pg = await (await browser.newContext({ acceptDownloads: true })).newPage();
  const errs = [];
  pg.on('pageerror', e => errs.push(e.message));
  const enter = async () => {
    await pg.click('#btn-desk');
    await pg.evaluate(() => LAB.enterSpace('roll'));
    await pg.waitForTimeout(1600);
  };
  try {
    await pg.goto(URL, { waitUntil: 'networkidle' });
    await pg.evaluate(() => { for (const k of ['b303slots', 'b303vrlayout', 'b303vrshelf']) localStorage.removeItem(k); });
    await pg.reload({ waitUntil: 'networkidle' });
    await enter();

    console.log('\nsaving a layout');
    await pg.evaluate(() => {
      const s = LAB.space;
      s.openPage('MIXER'); s.openPage('SETUP');
      const m = s.surfaces.panes.MIXER.grp;
      m.position.set(-1.1, 1.9, -0.8); m.rotation.set(0.3, 0.6, 0, 'YXZ'); m.scale.setScalar(1.4);
      s.surfaces.roll.grp.position.set(0.2, 2.2, -2.6);
      s.setBacking(0.25);
      s.setParam('kdrive', 0.7); s.setParam('hdecay', 0.9);
      s.saveLayout();
      s.setBacking(0.9);
    });
    ok(await pg.evaluate(() => !!localStorage.getItem('b303vrlayout')), 'SAVE writes it to the browser right away');

    await pg.reload({ waitUntil: 'networkidle' });
    await enter();
    const before = await pg.evaluate(() => LAB.space.surfaces.panes.MIXER.grp.position.toArray());
    ok(Math.abs(before[0] + 1.1) > 0.01, 'a fresh visit starts from the default places');
    const after = await pg.evaluate(() => {
      const s = LAB.space; s.openPage('SETUP'); s.loadLayout();
      const m = s.surfaces.panes.MIXER;
      return { p: m.grp.position.toArray(), s: m.grp.scale.x, roll: s.surfaces.roll.grp.position.toArray(),
               pages: s.pages, tilt: m.mv.tilt, backing: s.backing, kdrive: s.Bass.P.kdrive, hdecay: s.P.hdecay };
    });
    ok(Math.abs(after.p[0] + 1.1) < 1e-6 && Math.abs(after.p[1] - 1.9) < 1e-6, 'LOAD puts the mixer back where it was');
    ok(Math.abs(after.s - 1.4) < 1e-6, 'at the size you made it');
    ok(Math.abs(after.tilt - 0.3) < 1e-4, 'with its tilt, so the next grab does not snap');
    ok(Math.abs(after.roll[2] + 2.6) < 1e-6, 'and the roll too');
    ok(after.pages.includes('MIXER') && after.pages.includes('SETUP'), 'with the same pages open — ' + after.pages);

    ok(Math.abs(after.backing - 0.25) < 1e-3, 'and the panel backing as it was saved — ' + after.backing);

    ok(Math.abs(after.kdrive - 0.7) < 1e-3, 'and the kick drive as it was saved — ' + after.kdrive);
    ok(after.hdecay > 0.06, 'and the hat decay too — ' + after.hdecay.toFixed(3));

    console.log('\nthe shelf');
    await pg.evaluate(() => { LAB.space.generate(true); });
    await pg.evaluate(() => {
      const s = LAB.space;
      /* drop the take on the roll straight into slot 1 */
      s.dropInto(0, { ...s.snapshot(), bars: 4, bpm: s.P.tempo, when: Date.now() });
    });
    await pg.waitForTimeout(200);
    const filled = await pg.evaluate(() => !!LAB.space.slots[0]);
    if (filled) {
      await pg.evaluate(() => LAB.space.saveSlot(0));
      const shelf = await pg.evaluate(() => LAB.space.shelf());
      ok(shelf.length === 1, 'SAVE puts the line on the shelf at once — ' + (shelf[0] && shelf[0].name));
      await pg.evaluate(() => { LAB.space.openShelf(2); });
      ok(await pg.evaluate(() => LAB.space.picking === 2), 'OPEN in the headset shows the shelf on the rack');
      await pg.evaluate(() => LAB.space.shelfPick(0));
      const got = await pg.evaluate(() => ({ s: LAB.space.slots[2], p: LAB.space.picking }));
      ok(!!got.s && got.s.kind === 'file', 'picking a file fills the slot, no exit needed');
      ok(got.p === -1, 'and the rack goes back to the slots');
    } else ok(false, 'could not fill a slot to test with');

    ok(!errs.length, 'page errors: ' + (errs.join(' | ') || 'none'));
  } catch (e) { ok(false, 'threw: ' + e.message); }
  await browser.close();
  console.log('\n' + (fail ? 'FAIL  ' + pass + ' passed, ' + fail + ' failed' : 'PASS  ' + pass + ' assertions'));
  process.exit(fail ? 1 : 0);
})();
