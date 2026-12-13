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
  await page.waitForTimeout(2000);
  const settle = (ms=2600) => page.waitForTimeout(ms);

  const BASE = await page.evaluate(() => LAB.interactive.length);

  /* the card of a project that lives in here offers a third button */
  await page.evaluate(() => LAB.openPanel(0));
  await settle(1400);
  const card = await page.evaluate(() => ({
    n: LAB.interactive.length,
    enter: LAB.interactive.some(o => o.userData.onSelect && /enterSpace/.test(o.userData.onSelect.toString()))
  }));
  t(card.n === BASE + 4, 'SYNAPSE’s card has four buttons, not three — ' + card.n + ' interactive');
  t(card.enter, 'and one of them steps inside');

  /* a project that does not live in here is unchanged */
  await page.evaluate(() => { LAB.closePanel(); LAB.openPanel(5); });
  await settle(1400);
  t(await page.evaluate(() => LAB.interactive.length) === BASE + 3,
    'a project that only lives on the web still has three');
  await page.evaluate(() => LAB.closePanel());

  /* press the button itself, the way a visitor would */
  const stood = await page.evaluate(() => {
    const v = new LAB.THREE.Vector3();
    LAB.plinths[0].root.getWorldPosition(v);
    const d = v.clone().normalize();                 /* out from the middle */
    LAB.rig.position.set(v.x - d.x * 2.2, 0, v.z - d.z * 2.2);
    LAB.setYaw(Math.atan2(-d.x, -d.z));              /* turn to face it */
    LAB.openPanel(0);
    return [+LAB.rig.position.x.toFixed(2), +LAB.rig.position.z.toFixed(2)];
  });
  /* the walkthrough grabs the pointer, and a locked pointer aims with the
     crosshair, not the cursor; the free cursor is what we want to test */
  await page.evaluate(() => document.exitPointerLock());
  await settle(1200);
  await settle();
  const aim = await page.evaluate(() => {
    const btn = LAB.interactive.find(o => o.userData.onSelect && /enterSpace/.test(o.userData.onSelect.toString()));
    const v = new LAB.THREE.Vector3(); btn.getWorldPosition(v);
    const p = v.project(LAB.camera);
    return { x: Math.round((p.x*0.5+0.5)*innerWidth), y: Math.round((-p.y*0.5+0.5)*innerHeight) };
  });
  await page.mouse.move(aim.x, aim.y);
  await settle(1200);
  await page.mouse.click(aim.x, aim.y);
  await settle(3000);

  const inside = await page.evaluate(() => ({
    inSpace: LAB.inSpace,
    orbs: LAB.synapse ? LAB.synapse.neurons.length : 0,
    calls: LAB.renderer.info.render.calls,
    bg: '#' + LAB.scene.background.getHexString(),
    labHidden: !LAB.room.visible && LAB.plinths.every(q => !q.root.visible),
    hud: document.getElementById('t-hud').textContent,
    rig: [+LAB.rig.position.x.toFixed(2), +LAB.rig.position.z.toFixed(2)]
  }));
  t(inside.inSpace, 'pressing it takes you there');
  t(inside.orbs === 7, 'seven neurons are floating in it — ' + inside.orbs);
  t(inside.bg === '#05060a', 'the expanse is black — ' + inside.bg);
  t(inside.labHidden, 'and the lab is gone, not merely behind you');
  /* ten objects a neuron (core, halo, filaments, their glow, tips,
     orbits, two for the electrons, the halo ring, the beads) plus the sky,
     two starfields, the dust, the threads and the sparks: fewer calls than
     the lab itself, which runs at 110. */
  t(inside.calls < 90, 'so it costs less to draw than the lab — ' + inside.calls + ' draw calls');
  t(/hold an orb/.test(inside.hud), 'the hint tells you what to do in here — "' + inside.hud + '"');

  /* the colours come from the engine, not from a guess */
  const cols = inside.inSpace ? await page.evaluate(() => LAB.synapse.neurons.map(n => ({
    deg: n.deg, q: n.chord.quality, iv: n.chord.intervals.join(',')
  }))) : [];
  const majors = cols.filter(c => c.q === 'maj').map(c => c.deg).sort().join(',');
  const minors = cols.filter(c => c.q === 'min').map(c => c.deg).sort().join(',');
  const dim    = cols.filter(c => c.q === 'dim').map(c => c.deg).join(',');
  t(majors === '0,3,4', 'I, IV and V are major — degrees ' + majors);
  t(minors === '1,2,5', 'ii, iii and vi are minor — degrees ' + minors);
  t(dim === '6', 'and vii is diminished — degree ' + dim);


  /* ---- sound ------------------------------------------------------- */
  if (inside.inSpace) {
    const audio = await page.evaluate(async () => {
      const S = LAB.synapse.engine.Synth;
      const a = S.now;
      await new Promise(r => setTimeout(r, 300));
      return { ready: S.ready, moved: +(S.now - a).toFixed(3) };
    });
    t(audio.ready, 'the engine has an audio context, started by the press that brought you in');
    t(audio.moved > 0.05, 'and its clock is running, not suspended \u2014 ' + audio.moved + ' s in 0.3');

    /* press a neuron by pointing at it, as a visitor would */
    const orb = await page.evaluate(() => {
      const n = LAB.synapse.neurons.find(n => n.deg === 0);
      const v = new LAB.THREE.Vector3(); n.mesh.getWorldPosition(v);
      const p = v.project(LAB.camera);
      return { deg: n.deg, x: Math.round((p.x*0.5+0.5)*innerWidth), y: Math.round((-p.y*0.5+0.5)*innerHeight) };
    });
    await page.mouse.move(orb.x, orb.y);
    await settle(1400);
    const litUnderPointer = await page.evaluate(() => LAB.synapse.neurons.find(n => n.deg === 0).lit > 0.15);
    t(litUnderPointer, 'an orb lights up when you point at it');

    await page.mouse.down();
    await settle(1600);
    const rang = await page.evaluate(() => {
      const r = LAB.synapse.ringing;
      if (!r) return null;
      const want = LAB.synapse.engine.Harmony.voice(LAB.synapse.engine.Harmony.chord(7, 'major', r.deg), 0, 0);
      return { deg: r.deg, notes: r.notes, want: want.notes, on: LAB.synapse.neurons.find(n => n.deg === r.deg).on };
    });
    t(!!rang, 'holding an orb sounds a chord');
    if (rang) {
      t(rang.deg === 0, 'the one you are holding \u2014 degree ' + rang.deg);
      t(rang.notes.join(',') === rang.want.join(','),
        'and its notes are the engine\u2019s own voicing \u2014 ' + rang.notes.join(' '));
      t(rang.on, 'the orb stays lit while it rings');
    }

    await page.mouse.up();
    await settle(1400);
    t(await page.evaluate(() => LAB.synapse.ringing === null), 'letting go stops it, as the app does');

    /* a second neuron, held in turn, replaces the first */
    const other = await page.evaluate(() => {
      const n = LAB.synapse.neurons.find(n => n.deg === 4);
      const v = new LAB.THREE.Vector3(); n.mesh.getWorldPosition(v);
      const p = v.project(LAB.camera);
      return { x: Math.round((p.x*0.5+0.5)*innerWidth), y: Math.round((-p.y*0.5+0.5)*innerHeight) };
    });
    await page.mouse.move(other.x, other.y); await settle(900);
    await page.mouse.down(); await settle(1400);
    const sw = await page.evaluate(() => ({
      ringing: LAB.synapse.ringing ? LAB.synapse.ringing.deg : null,
      lit: LAB.synapse.neurons.filter(n => n.on).map(n => n.deg)
    }));
    t(sw.ringing === 4, 'holding another sounds that one \u2014 degree ' + sw.ringing);
    t(sw.lit.length === 1, 'and only one sounds at a time \u2014 ' + sw.lit.length);
    await page.mouse.up(); await settle(1000);
  }

  /* out again, back where you stood */
  const exitAim = await page.evaluate(() => {
    const bead = LAB.exit;
    if (!bead || !bead.visible || !LAB.interactive.includes(bead)) return null;
    const v = new LAB.THREE.Vector3(); bead.getWorldPosition(v);
    const p = v.project(LAB.camera);
    return { x: Math.round((p.x*0.5+0.5)*innerWidth), y: Math.round((-p.y*0.5+0.5)*innerHeight),
             w: +bead.geometry.parameters.width.toFixed(3) };
  });
  t(!!exitAim, 'the way out is on screen');
  t(exitAim && exitAim.w <= 0.2,
    'and it is a bead rather than a plate — ' + (exitAim ? exitAim.w : '?') + ' m across');
  t(exitAim && exitAim.x > 0 && exitAim.x < 1000 && exitAim.y > 0 && exitAim.y < 650,
    'out to one side, inside the view — ' + (exitAim ? exitAim.x + ',' + exitAim.y : '?'));
  if (exitAim) {
    await page.mouse.move(exitAim.x, exitAim.y);
    await settle(1200);
    await page.mouse.click(exitAim.x, exitAim.y);
    await settle(3000);
  }
  const back = await page.evaluate(() => ({
    inSpace: LAB.inSpace, bg: '#' + LAB.scene.background.getHexString(),
    lab: LAB.room.visible && LAB.plinths.every(q => q.root.visible),
    rig: [+LAB.rig.position.x.toFixed(2), +LAB.rig.position.z.toFixed(2)]
  }));
  t(!back.inSpace, 'pressing it brings you back');
  t(await page.evaluate(() => LAB.synapse.ringing === null), 'and nothing is left ringing behind you');
  t(back.lab, 'the lab is all there again');
  t(back.bg !== '#05060a', 'and lit again — ' + back.bg);
  t(Math.abs(back.rig[0] - stood[0]) < 0.01 && Math.abs(back.rig[1] - stood[1]) < 0.01,
    'you are put back on the spot you left from — ' + back.rig + ' vs ' + stood);

  console.log('PASS (' + ok.length + ')'); ok.forEach(m => console.log('  + ' + m));
  if (bad.length) { console.log('FAIL (' + bad.length + ')'); bad.forEach(m => console.log('  - ' + m)); }
  console.log('page errors:', errs.length ? errs : 'none');
  await b.close();
})();
