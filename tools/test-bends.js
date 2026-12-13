const { chromium } = require('playwright');
const ok = [], bad = [];
const t = (c, m) => (c ? ok : bad).push(m);
(async () => {
  const b = await chromium.launch({ args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox'] });
  const page = await (await b.newContext({ viewport:{width:1000,height:650} })).newPage();
  const errs=[]; page.on('pageerror', e=>errs.push(e.message));
  await page.goto('http://127.0.0.1:8777/index.html', { waitUntil:'load' });
  await page.waitForFunction(()=>window.LAB&&window.LAB.plinths.length===13,{timeout:40000});
  await page.locator('#btn-desk').click();
  await page.waitForTimeout(1800);
  await page.evaluate(()=>LAB.enterSpace('synapse'));
  await page.waitForTimeout(3500);
  await page.evaluate(() => document.exitPointerLock());
  await page.waitForTimeout(800);
  const settle = (ms=1500) => page.waitForTimeout(ms);

  /* the clock has the app's shape */
  const shape = await page.evaluate(() => {
    const c = LAB.synapse.clock;
    const fills = c.children.filter(o => o.type === 'Mesh');
    const g = fills[0].geometry.parameters;
    return { slices: fills.length, inner: +g.innerRadius.toFixed(4), outer: +g.outerRadius.toFixed(4),
             span: +(g.thetaLength * 180 / Math.PI).toFixed(1),
             start: +(g.thetaStart * 180 / Math.PI).toFixed(1),
             orb: LAB.synapse.R0 };
  });
  t(shape.slices === 12, 'the clock has twelve slices — ' + shape.slices);
  t(Math.abs(shape.inner / shape.orb - 0.85) < 0.001, 'it starts at 0.85 of the heart, as the app does — ' + (shape.inner/shape.orb).toFixed(2));
  t(Math.abs(shape.outer / shape.orb - 3.0) < 0.001, 'and reaches 3 of it — ' + (shape.outer/shape.orb).toFixed(2));
  t(Math.abs(shape.span - 26) < 0.2, 'each slice is 30 degrees less the app’s gap — ' + shape.span + '°');
  t(Math.abs(shape.start - 77) < 0.2, 'the first is centred on twelve o’clock — starts at ' + shape.start + '°');

  /* holding opens it on the neuron you hold */
  const aim = await page.evaluate(() => {
    const n = LAB.synapse.neurons.find(n => n.deg === 0);
    const v = new LAB.THREE.Vector3(); n.mesh.getWorldPosition(v);
    const p = v.clone().project(LAB.camera);
    return { x: Math.round((p.x*0.5+0.5)*innerWidth), y: Math.round((-p.y*0.5+0.5)*innerHeight),
             world: [+v.x.toFixed(3), +v.y.toFixed(3), +v.z.toFixed(3)] };
  });
  await page.mouse.move(aim.x, aim.y);
  await settle(1200);
  await page.mouse.down();
  await settle(1600);
  const open = await page.evaluate(() => ({
    visible: LAB.synapse.clock.visible,
    at: LAB.synapse.clock.position.toArray().map(v => +v.toFixed(3)),
    ringing: LAB.synapse.ringing,
    facing: Math.abs(LAB.synapse.clock.quaternion.angleTo(LAB.camera.quaternion)) < 0.001
  }));
  t(open.visible, 'holding a neuron opens its clock');
  t(open.at.join(',') === aim.world.join(','), 'on that neuron — ' + open.at);
  t(open.facing, 'and it faces you, as it is painted flat in the app');
  t(!!open.ringing && open.ringing.bend === null, 'the plain chord sounds first, no bend');

  /* drifting outward onto a slice bends it */
  const before = open.ringing.notes.join(',');
  const up = { x: aim.x, y: aim.y - 90 };          /* straight up: twelve o'clock */
  await page.mouse.move(up.x, up.y);
  await settle(1600);
  const bent = await page.evaluate(() => {
    const r = LAB.synapse.ringing;
    const H = LAB.synapse.engine.Harmony;
    const plain = H.chord(7, 'major', r.deg);
    return { bend: r.bend, notes: r.notes, mod: H.MODS[r.bend],
             want: H.voice(H.blend(plain, r.bend), 0, 0).notes };
  });
  t(bent.bend === 0, 'sliding up puts you on the first bend, at twelve o’clock — ' + bent.bend + ' (' + bent.mod + ')');
  t(bent.notes.join(',') === bent.want.join(','), 'and the chord becomes what the engine blends — ' + bent.notes.join(' '));
  t(bent.notes.join(',') !== before, 'which is not the chord you started on — was ' + before);

  /* the slice you are on is the one that pops out */
  const lookOfSlices = await page.evaluate(() => {
    const c = LAB.synapse.clock, fills = c.children.filter(o => o.type === 'Mesh');
    return fills.map(f => ({ r: +f.geometry.parameters.outerRadius.toFixed(4), a: +f.material.opacity.toFixed(2) }));
  });
  const popped = lookOfSlices.filter(s => s.r > shape.outer + 1e-6);
  t(popped.length === 1, 'exactly one slice is pushed out — ' + popped.length);
  t(popped[0] && popped[0].a === 0.5, 'and it is the bright one — opacity ' + (popped[0]||{}).a);
  t(lookOfSlices.filter(s => s.a === 0.1).length === 11, 'the other eleven stay faint');

  /* three o'clock is the fourth bend round */
  await page.mouse.move(aim.x + 90, aim.y);
  await settle(1600);
  t(await page.evaluate(() => LAB.synapse.ringing.bend) === 3,
    'sliding right lands on the bend a quarter turn round — ' + await page.evaluate(() => LAB.synapse.ringing.bend));

  /* back into the heart is the plain chord again */
  await page.mouse.move(aim.x, aim.y);
  await settle(1600);
  const home = await page.evaluate(() => ({ bend: LAB.synapse.ringing.bend, notes: LAB.synapse.ringing.notes.join(',') }));
  t(home.bend === null, 'coming back to the heart drops the bend');
  t(home.notes === before, 'and the plain chord is sounding again — ' + home.notes);

  /* letting go stops everything */
  await page.mouse.up();
  await settle(1400);
  const done = await page.evaluate(() => ({ ringing: LAB.synapse.ringing, clock: LAB.synapse.clock.visible }));
  t(done.ringing === null, 'letting go stops the chord');
  t(!done.clock, 'and closes the clock');

  /* ---- key modulation: the app's state.keyMod ----
     On a keyboard it is a number key held down over everything; here it
     latches, from the twelve beads inside the key ring. */
  const km = await page.evaluate(() => {
    const s = LAB.synapse, H = s.engine.Harmony, out = {};
    s.press('key');
    out.beads = s.hotIds().filter(i => /^mod:/.test(i)).length;
    out.start = s.keyMod;
    s.hold(s.neurons.find(n => n.deg === 0));
    out.plain = s.ringing.notes.slice();
    s.press('mod:1');                                   /* maj7 */
    out.on = s.keyMod;
    out.blended = s.ringing.notes.slice();
    out.want = H.voice(H.blend(s.neurons.find(n => n.deg === 0).chord, 1), s.oct, s.inv).notes;
    /* while it is latched the clock cannot talk over it */
    s.setBend(6);
    out.overridden = s.ringing.notes.slice();
    s.press('mod:1');                                   /* the same bead takes it off */
    out.off = s.keyMod;
    out.afterOff = s.ringing.notes.slice();
    s.setBend(null);
    out.home = s.ringing.notes.slice();
    s.letGo();
    /* and it reaches the loop, not only the hand */
    s.weaving = true;
    s.hold(s.neurons.find(n => n.deg === 0)); s.letGo();
    s.weaving = false;
    s.press('mod:2');
    out.loopStep = s.steps[0].bead;
    s.press('mod:2'); s.press('close');
    return out;
  });
  t(km.beads === 12, 'the key chamber holds the app\u2019s twelve modulations — ' + km.beads);
  t(km.start === null, 'and the room starts in none of them');
  t(km.on === 1 && String(km.blended) === String(km.want),
    'latching one blends every chord the room sounds — ' + km.plain + ' to ' + km.blended);
  t(String(km.overridden) === String(km.blended),
    'and it wins over the bend clock, as the app\u2019s keyMod ?? bead does — ' + km.overridden);
  t(km.off === null && String(km.home) === String(km.plain),
    'touching the lit bead again comes back out of it — ' + km.home);
  t(km.loopStep === null,
    'what it does not do is write itself into the loop: the chord woven under it kept its own bead — ' + km.loopStep);

  console.log('PASS (' + ok.length + ')'); ok.forEach(m => console.log('  + ' + m));
  if (bad.length) { console.log('FAIL (' + bad.length + ')'); bad.forEach(m => console.log('  - ' + m)); }
  console.log('page errors:', errs.length ? errs : 'none');
  await b.close();
})();
