/* ---------------------------------------------------------------------------
   Take the screenshot that each plinth's sign shows.

   These are real pictures of the real apps: the script opens each live URL
   in a browser, gets past whatever front door it has, lets it run for a
   moment so it is doing something, and shoots it.

       node tools/capture.js            all of them
       node tools/capture.js chords     just one, by its shot name

   Needs playwright and Pillow:  npm i -D playwright  &&  pip install pillow
   The PNGs land in shots/ and are then squeezed to JPEG by tools/shrink.py.

   GATES. Most of the apps open straight into themselves. Three do not, and
   guessing wrongly is worse than not guessing: SYNAPSE sits behind a splash
   whose ENTER is below the middle of the page, TERRA has two cards in a row,
   and a generic "click anything that says play" rule picked the toolbar's
   play button instead of the splash. So the exceptions are written down
   rather than inferred, and anything not listed gets the generic rule.
   --------------------------------------------------------------------------- */
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const ROOT = path.join(__dirname, '..');
const OUT = process.env.OUT || path.join(ROOT, 'shots');

/* Which button opens each app, in the order they must be pressed. A real
   mouse click, not element.click(): TERRA's card ignores an untrusted one. */
const GATES = {
  'chords': [/^enter$/i],
  'terra-editor-web': [/enter the workshop/i, /begin with the 96/i]
};

/* How long to let it run before the shutter, where the default is not enough. */
const SETTLE = { 'chords': 4000 };

const GENERIC = /^(start|enter|play|begin|launch|new|continue|got it)/i;

async function shoot(browser, app) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  const notes = [];
  try {
    /* BASE=http://127.0.0.1:8790/ shoots local clones of the apps instead of the live sites */
    const url = process.env.BASE ? app.live.replace('https://raymalonemac.github.io/', process.env.BASE) : app.live;
    const res = await page.goto(url, { waitUntil: 'load', timeout: 45000 });
    notes.push('HTTP ' + (res ? res.status() : '?'));
    await page.waitForTimeout(2200);

    const gates = GATES[app.file];
    if (gates) {
      for (const g of gates) {
        const box = await page.getByRole('button', { name: g }).first().boundingBox().catch(() => null);
        if (box) { await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2); notes.push('pressed ' + g); }
        else notes.push('no button for ' + g);
        await page.waitForTimeout(1800);
      }
    } else {
      const pressed = await page.evaluate(w => {
        const re = new RegExp(w, 'i');
        const el = Array.from(document.querySelectorAll('button, [role=button], .btn')).find(e => {
          const r = e.getBoundingClientRect();
          return r.width > 20 && r.height > 14 && re.test((e.textContent || '').trim());
        });
        if (!el) return null;
        el.click();
        return (el.textContent || '').trim().slice(0, 24);
      }, GENERIC.source);
      notes.push(pressed ? 'pressed "' + pressed + '"' : 'no gate');
      if (pressed) await page.waitForTimeout(1200);
    }

    await page.waitForTimeout(SETTLE[app.file] || 2400);
    await page.screenshot({ path: path.join(OUT, app.file + '.png') });
    notes.push('shot');
  } catch (e) {
    notes.push('FAILED ' + e.message.slice(0, 80));
  }
  await ctx.close();
  console.log(app.name.padEnd(11), notes.join(' · '));
}

(async () => {
  const { PROJECTS } = await import(path.join(ROOT, 'projects.js'));
  const only = process.argv[2];
  const apps = PROJECTS
    .map(p => ({ name: p.name, live: p.live, file: path.basename(p.shot, '.jpg') }))
    .filter(a => !only || a.file === only);
  if (!apps.length) { console.error('no app called ' + only); process.exit(1); }
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({
    args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required',
           '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']
  });
  for (const a of apps) await shoot(browser, a);
  await browser.close();
  console.log('\nnow run:  python3 tools/shrink.py');
})();
