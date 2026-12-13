/* BASSLINER in the room: does the thing actually run?
   Headless Chromium has no speakers, but Web Audio still builds its
   graph and still runs its clock, so everything here is real except the
   sound itself: the scheduler advances, the dice are the dice, the
   faders re-read them, and the console answers a ray.

     node tools/test-road.js            (expects a server on 8777)
*/
const { chromium } = require('playwright');

const URL = process.env.URL || 'http://127.0.0.1:8777/index.html';
let pass = 0, fail = 0;
const t = (ok, what) => { ok ? pass++ : fail++; console.log((ok ? '  ok   ' : '  FAIL ') + what); };

(async () => {
  const b = await chromium.launch({
    args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader',
           '--autoplay-policy=no-user-gesture-required']
  });
  const pg = await b.newPage({ viewport: { width: 1280, height: 800 } });
  const errs = [];
  pg.on('pageerror', e => errs.push(String(e.message)));
  pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });

  await pg.goto(URL, { waitUntil: 'load' });
  await pg.waitForFunction(() => window.LAB, null, { timeout: 25000 });
  await pg.click('#btn-desk');
  await pg.waitForTimeout(600);

  /* ---- getting there ------------------------------------------------ */
  const entry = await pg.evaluate(() => {
    const L = window.LAB;
    const p = L.PROJECTS.find(x => x.vis === 'roll');
    return { vr: !!p.vr, name: p.name, inSpace: L.inSpace };
  });
  t(entry.vr, 'BASSLINER is marked as built into the room');
  t(entry.name === 'BASSLINER', 'and it is the project it says it is');

  /* In through the front door, the way a visitor does it: open the
     BASSLINER plinth's card and press its third button. enterSpace
     takes a vis now, so this is where a wrong one would show up. */
  const door = await pg.evaluate(async () => {
    const L = window.LAB;
    const i = L.plinths.findIndex(q => q.p.vis === 'roll');
    L.openPanel(i);
    await new Promise(r => setTimeout(r, 400));
    const btn = L.interactive.find(m => m.userData && m.userData.onSelect &&
      String(m.userData.onSelect).includes('enterSpace'));
    if (btn) btn.userData.onSelect();
    await new Promise(r => setTimeout(r, 1600));
    return { offered: !!btn, inSpace: L.inSpace, id: L.spaceId };
  });
  t(door.offered, 'the BASSLINER plinth offers a way in');
  t(door.inSpace && door.id === 'roll', 'and it is the road it lets you into');

  const inside = await pg.evaluate(() => {
    const L = window.LAB, s = L.space;
    return {
      inSpace: L.inSpace, id: L.spaceId, vis: s.group.visible,
      steps: s.pattern.length, bars: s.pattern.length / 16,
      hud: document.getElementById('t-hud').textContent,
      labHidden: !L.room.visible
    };
  });
  t(inside.inSpace && inside.id === 'roll', 'the lab teleports you to the road');
  t(inside.vis, 'and the road is drawn');
  t(inside.labHidden, 'and the lab itself is not');
  t(inside.steps > 0 && inside.steps % 16 === 0, 'a line is waiting, a whole number of bars — ' + inside.bars);
  t(/GENERATE/.test(inside.hud), 'the hint bar is the road\'s own, not the neurons\'');

  /* ---- the dice ------------------------------------------------------ */
  const dice = await pg.evaluate(async () => {
    const s = window.LAB.space;
    const before = s.pattern.map(x => x.p + ':' + (x.a ? 1 : 0)).join(',');
    const sky0 = s.sky.name;
    s.generate(true);
    const after = s.pattern.map(x => x.p + ':' + (x.a ? 1 : 0)).join(',');
    return { changed: before !== after, sky0, sky1: s.sky.name, takes: s.takes };
  });
  t(dice.changed, 'GENERATE rolls a different line');
  t(dice.sky0 !== dice.sky1, 'and the weather changes with it — ' + dice.sky0 + ' to ' + dice.sky1);
  t(dice.takes >= 2, 'and the take is kept — ' + dice.takes + ' in the history');

  /* Tweaker mode: a fader must RESHAPE the line it already has, not roll
     a new one. Same seed in, same seed out, different notes. */
  const tweak = await pg.evaluate(() => {
    const s = window.LAB.space;
    const seedBefore = s.seed;
    const before = s.pattern.map(x => x.p).join(',');
    s.setParam('notes', 0.95);
    const after = s.pattern.map(x => x.p).join(',');
    return { same: seedBefore === s.seed, moved: before !== after, takes: s.takes };
  });
  t(tweak.same, 'a fader does not touch the dice');
  t(tweak.moved, 'but it does reshape the line');
  t(tweak.takes === dice.takes, 'and it does not start a new take');

  /* ---- going back ---------------------------------------------------- */
  const back = await pg.evaluate(() => {
    const s = window.LAB.space;
    const now = s.pattern.map(x => x.p).join(',');
    const hp = s.at;
    s.generate(true);
    const fresh = s.pattern.map(x => x.p).join(',');
    s.goHistory(hp);
    const went = s.pattern.map(x => x.p).join(',');
    s.goHistory(s.takes - 1);
    return { fresh: fresh !== now, back: went === now, at: s.at };
  });
  t(back.fresh, 'generating again gives another line again');
  t(back.back, 'and PREVIOUS brings the one before it back whole');

  /* ---- the clock ----------------------------------------------------- */
  const clock = await pg.evaluate(async () => {
    const s = window.LAB.space;
    s.transport.play();
    const a = s.transport.view.pos;
    await new Promise(r => setTimeout(r, 1400));
    const bmid = s.transport.view.pos;
    const cur = s.transport.view.cur;
    s.transport.stop();
    await new Promise(r => setTimeout(r, 200));
    const c = s.transport.view.pos;
    await new Promise(r => setTimeout(r, 300));
    return { a, bmid, c, still: Math.abs(s.transport.view.pos - c) < 0.001, cur,
             playing: s.transport.playing };
  });
  t(clock.bmid > clock.a, 'play moves the road — ' + clock.a.toFixed(2) + ' to ' + clock.bmid.toFixed(2));
  t(clock.cur >= 0, 'and the step under the now-line is a real step — ' + clock.cur);
  t(!clock.playing && clock.still, 'stop stops it, and it stays stopped');

  /* ---- the console answers a ray ------------------------------------- */
  const hit = await pg.evaluate(() => {
    const L = window.LAB, s = L.space;
    const THREE = L.THREE;
    const ray = new THREE.Raycaster();
    const out = {};
    /* aim at the middle of the GENERATE key, in the bar's own plane */
    const bar = s.surfaces.bar.pick;
    const p = bar.localToWorld(new THREE.Vector3(-bar.geometry.parameters.width * 0.33, 0, 0));
    const eye = L.camera.getWorldPosition(new THREE.Vector3());
    ray.set(eye, p.clone().sub(eye).normalize());
    out.pages = ['GENERATOR', 'SYNTH', 'MIXER', 'SETUP'].every(n => {
      s.openPage(n);
      const ok = s.page === n;
      return ok;
    });
    s.closePage();
    out.closed = s.page === null;
    out.onBar = L.interactive.includes(bar);
    return out;
  });
  t(hit.onBar, 'the console is something the lab lets you point at');

  /* a real drag, through the same grabConsole / aim / releaseConsole the
     mouse, the finger and a controller all go through */
  const drag = await pg.evaluate(async () => {
    const L = window.LAB, s = L.space, THREE = L.THREE;
    s.openPage('SETUP');
    await new Promise(r => setTimeout(r, 300));
    const face = s.surfaces.sheet.pick;
    const W = face.geometry.parameters.width, H = face.geometry.parameters.height;
    const aim = (cu, cv) => {
      const p = face.localToWorld(new THREE.Vector3((cu / 1792 - 0.5) * W, (0.5 - cv / 860) * H, 0));
      const eye = L.camera.getWorldPosition(new THREE.Vector3());
      const ray = new THREE.Raycaster();
      ray.set(eye, p.clone().sub(eye).normalize());
      return ray;
    };
    s.update(0, 0.016, face, aim(200, 525));     /* BPM, near its left end */
    const took = s.grabConsole(face);
    const low = s.P.tempo;
    s.aim(aim(950, 525));                        /* ...dragged to its right */
    const high = s.P.tempo;
    s.releaseConsole();
    s.aim(aim(500, 525));                        /* let go: nothing follows */
    const after = s.P.tempo;
    s.setParam('tempo', 0.5);
    s.closePage();
    return { took, low, high, after };
  });
  t(drag.took, 'the console takes a press for a drag');
  t(drag.low < 100 && drag.high > 170, 'and a fader follows the ray end to end — ' + drag.low + ' to ' + drag.high + ' bpm');
  t(drag.after === drag.high, 'and stops following it when you let go');
  t(hit.pages, 'all four pages open');
  t(hit.closed, 'and close again');

  /* ---- and back out --------------------------------------------------- */
  const out = await pg.evaluate(async () => {
    const L = window.LAB;
    L.space.transport.play();
    await new Promise(r => setTimeout(r, 300));
    L.leaveSpace();
    await new Promise(r => setTimeout(r, 1400));
    return { inSpace: L.inSpace, lab: L.room.visible, playing: !!(L.bass && L.bass.transport.playing) };
  });
  t(!out.inSpace && out.lab, 'the red bead puts you back in the lab');
  t(!out.playing, 'and nothing is left playing behind you');

  /* going back in must find the same line, not a fresh one */
  const again = await pg.evaluate(async () => {
    const L = window.LAB;
    const was = L.bass.pattern.map(x => x.p).join(',');
    L.enterSpace('roll');
    await new Promise(r => setTimeout(r, 1400));
    return { same: L.space.pattern.map(x => x.p).join(',') === was, takes: L.space.takes };
  });
  t(again.same, 'and your line is still there when you go back');
  t(again.takes >= 3, 'with every take you made — ' + again.takes);

  t(errs.length === 0, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));

  console.log('\n' + (fail ? 'FAIL' : 'PASS') + '(' + pass + '/' + (pass + fail) + ')');
  await b.close();
  process.exit(fail ? 1 : 0);
})();
