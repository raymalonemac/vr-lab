/* Screenshots of the room in each style, for picking one.
     node tools/style-shots.js OUTDIR [id id ...]      (expects a server on 8777) */
const { chromium } = require('playwright');
const { STYLES } = require('./styles-list.json');
const OUT = process.argv[2];
const only = process.argv.slice(3);
(async () => {
  const b = await chromium.launch({ args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const id of (only.length ? only : STYLES)) {
    const pg = await b.newPage({ viewport: { width: 1280, height: 760 }, deviceScaleFactor: +(process.env.DPR || 1) });
    const errs = [];
    pg.on('pageerror', e => errs.push(e.message));
    await pg.goto('http://127.0.0.1:8777/index.html?style=' + id, { waitUntil: 'load' });
    await pg.waitForFunction(() => window.LAB, null, { timeout: 40000 });
    await pg.click('#btn-desk');
    await pg.evaluate(() => document.getElementById('hud') && (document.getElementById('hud').style.display = 'none'));
    await pg.waitForTimeout(3500);
    const views = { a: [0, 1.62, 2.2, 0, 1.6, -6.5], b: [-4.2, 1.62, 4.2, 3.5, 1.7, -3.5], c: [0, 1.62, -3.5, 0, 1.75, 6.5] };
    for (const [k, v] of Object.entries(views)) {
      await pg.evaluate(v => window.LAB.look(...v), v);
      await pg.waitForTimeout(700);
      await pg.screenshot({ path: `${OUT}/${id}-${k}.jpg`, type: 'jpeg', quality: 82 });
    }
    console.log(id, errs.length ? 'ERR ' + errs[0] : 'ok');
    await pg.close();
  }
  await b.close();
})();
