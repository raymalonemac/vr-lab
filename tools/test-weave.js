/* The weave: the app's progression, rebuilt for a room.
   Plus the two voicing knobs it leans on — octave and inversion — and
   the one control on the desk that is dragged rather than pressed. */
const { chromium } = require('playwright');
const ok = [], bad = [];
const t = (c, m) => { (c ? ok : bad).push(m); if (process.env.TRACE) console.log((c?'  + ':'  - ')+m); };
const mark = m => { if (process.env.TRACE) console.log('.. ' + m); };
(async () => {
  const b = await chromium.launch({ args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox'] });
  const page = await (await b.newContext({ viewport:{width:1280,height:1000} })).newPage();
  const errs=[]; page.on('pageerror', e=>errs.push(e.message));
  await page.goto('http://127.0.0.1:8777/index.html', { waitUntil:'load' });
  await page.waitForFunction(()=>window.LAB&&window.LAB.plinths.length===13,{timeout:40000});
  await page.locator('#btn-desk').click();
  await page.waitForTimeout(1800);
  await page.evaluate(()=>LAB.enterSpace());
  await page.waitForTimeout(3500);
  await page.evaluate(() => document.exitPointerLock());
  await page.waitForTimeout(800);
  const settle = (ms=900) => page.waitForTimeout(ms);
  const ev = (fn, a) => page.evaluate(fn, a);

  /* where a point of a control lands on the screen, so a test can use a
     real pointer on it rather than reaching behind the glass */
  const screenAt = (id, fu=.5, fv=.5) => ev(({id,fu,fv}) => {
    const s = LAB.synapse, P = s.panelPx(id, fu, fv);
    if (!P) return null;
    const l = new LAB.THREE.Vector3((P.u - .5) * s.panelSize.w, (.5 - P.v) * s.panelSize.h, 0);
    s.panel.localToWorld(l);
    const q = l.project(LAB.camera);
    return { x: Math.round((q.x*.5+.5)*innerWidth), y: Math.round((-q.y*.5+.5)*innerHeight) };
  }, {id,fu,fv});

  /* play a chord: take the neuron, bend it if asked, let it go */
  const play = (deg, bead) => ev(({deg,bead}) => {
    const s = LAB.synapse;
    s.hold(s.neurons.find(n => n.deg === deg));
    if (bead != null) s.setBend(bead);
    s.letGo();
  }, {deg,bead});

  mark('in the expanse');
  /* ---- the loop starts empty ---- */
  let r = await ev(() => ({ steps: LAB.synapse.steps.length, rib: LAB.synapse.ribbon(), weaving: LAB.synapse.weaving }));
  t(r.steps === 0 && !r.rib.visible, 'the loop starts with nothing in it, and nothing drawn');
  t(!r.weaving, 'and with the weave switched off');

  /* ---- with the weave off, playing is just playing ---- */
  await play(0, null);
  await settle(500);
  t(await ev(() => LAB.synapse.steps.length === 0), 'playing a chord with the weave off writes nothing down');

  /* ---- switching it on through the glass, with a real click ---- */
  let p = await screenAt('weave');
  await page.mouse.move(p.x, p.y); await settle(600);
  await page.mouse.click(p.x, p.y); await settle(600);
  t(await ev(() => LAB.synapse.weaving), 'a click on WEAVE turns it on');

  /* ---- four chords go in, in the order they were played ---- */
  for (const [d, bend] of [[0,null],[3,null],[4,2],[5,null]]) { await play(d, bend); await settle(350); }
  r = await ev(() => ({ steps: LAB.synapse.steps, rib: LAB.synapse.ribbon(), bars: LAB.synapse.transport.totalBars() }));
  t(r.steps.length === 4, 'four chords played while weaving are four steps — ' + r.steps.length);
  t(r.steps.map(s=>s.deg).join(',') === '0,3,4,5', 'in the order they were played — ' + r.steps.map(s=>s.deg).join(','));
  t(r.steps.every(s => s.bars === 1) && r.bars === 4, 'each a bar long — ' + r.bars + ' bars in all');
  t(r.steps[2].bead === 2, 'and a chord let go on a bend keeps the bend — bead ' + r.steps[2].bead);
  t(r.rib.visible && r.rib.knots === 4, 'the loop appears round the neurons with a knot per chord — ' + r.rib.knots);

  mark('track');
  /* ---- picking a step out of the track, with the pointer ---- */
  p = await screenAt('track', 5/8, .5);               /* middle of the third of four */
  await page.mouse.move(p.x, p.y); await settle(600);
  await page.mouse.click(p.x, p.y); await settle(600);
  t(await ev(() => LAB.synapse.selected === 2), 'clicking a third of the way along the track picks the third step — ' + await ev(()=>LAB.synapse.selected));
  await page.mouse.click(p.x, p.y); await settle(600);
  t(await ev(() => LAB.synapse.selected === null), 'and clicking it again lets it go');
  await page.mouse.click(p.x, p.y); await settle(600);

  /* ---- re-ordering ---- */
  r = await ev(() => { const s = LAB.synapse;
    s.press('step-'); const back = s.steps.map(x=>x.deg).join(',') + '/' + s.selected;
    s.press('step+'); const fwd  = s.steps.map(x=>x.deg).join(',') + '/' + s.selected;
    return { back, fwd }; });
  t(r.back === '0,4,3,5/1', 'STEP ◀ walks the picked chord back down the loop — ' + r.back);
  t(r.fwd  === '0,3,4,5/2', 'and STEP ▶ walks it up again — ' + r.fwd);

  /* ---- re-lengthening ---- */
  r = await ev(() => { const s = LAB.synapse, out = {};
    s.press('bars+'); out.up = s.steps[2].bars;
    s.press('bars-'); s.press('bars-'); out.down = s.steps[2].bars;
    for (let i = 0; i < 8; i++) s.press('bars-'); out.floor = s.steps[2].bars;
    out.tot = s.transport.totalBars();
    return out; });
  t(r.up === 1.25 && r.down === 0.75, 'BARS moves a chord a quarter-bar at a time — ' + r.up + ', ' + r.down);
  t(r.floor === 0.25, 'and will not shrink it past a quarter — ' + r.floor);
  t(Math.abs(r.tot - 3.25) < 1e-9, 'which shortens the loop itself — ' + r.tot + ' bars');

  /* ---- replacing: a picked step takes the next chord you play ---- */
  await play(6, 1);
  await settle(500);
  r = await ev(() => ({ steps: LAB.synapse.steps, sel: LAB.synapse.selected }));
  t(r.steps.length === 4, 'playing a chord with a step picked out replaces it rather than adding — still ' + r.steps.length);
  t(r.steps[2].deg === 6 && r.steps[2].bead === 1, 'the picked step becomes that chord — degree ' + r.steps[2].deg + ', bead ' + r.steps[2].bead);
  t(r.steps[2].bars === 0.25, 'and keeps the length it had — ' + r.steps[2].bars);

  /* ---- removing, and taking it back ---- */
  r = await ev(() => { const s = LAB.synapse, out = {};
    out.depth0 = s.undoDepth();
    s.press('remove'); out.after = s.steps.map(x=>x.deg).join(','); out.sel = s.selected;
    s.press('undo');   out.back = s.steps.map(x=>x.deg).join(',');
    return out; });
  t(r.after === '0,3,5', 'REMOVE takes the picked chord out — ' + r.after);
  t(r.sel === 2, 'and leaves the pick on what fell into its place — ' + r.sel);
  t(r.back === '0,3,6,5', 'UNDO puts it back exactly as it was — ' + r.back);

  mark('play');
  /* ---- playing the loop ---- */
  await ev(() => { const s = LAB.synapse;
    while (s.selected !== null) s.press('track', 0);   /* drop the pick */
    s.press('play'); });
  await settle(1800);
  r = await ev(() => { const s = LAB.synapse;
    return { playing: s.transport.prog.playing, idx: s.transport.prog.idx,
             seq: s.seq, src: s.transport.drum.src, bead: s.ribbon().bead }; });
  t(r.playing, 'PLAY starts the loop running');
  t(r.idx >= 0, 'something in it is sounding — step ' + r.idx);
  t(r.seq && r.seq.notes.length >= 3, 'and it is the loop playing, not a hand — ' + (r.seq ? r.seq.notes.join(' ') : 'nothing'));
  t(r.src === 'string', 'the drums fall in behind the loop — ' + r.src);
  t(r.bead, 'and the bead runs round the picture');
  const moved = await ev(async () => {
    const a = LAB.synapse.transport.prog.idx;
    for (let i = 0; i < 60; i++) { await new Promise(r=>setTimeout(r,100));
      if (LAB.synapse.transport.prog.idx !== a) return true; }
    return false; });
  t(moved, 'the loop moves on from one chord to the next by itself');

  /* ---- and stopping ---- */
  await ev(() => LAB.synapse.press('play'));
  await settle(900);
  r = await ev(() => ({ playing: LAB.synapse.transport.prog.playing, seq: LAB.synapse.seq,
                        src: LAB.synapse.transport.drum.src, bead: LAB.synapse.ribbon().bead }));
  t(!r.playing && !r.seq, 'pressing it again stops the loop and silences it');
  t(r.src === null && !r.bead, 'and the drums and the bead stop with it');

  mark('ceiling');
  /* ---- the loop has a ceiling, as the app's has ---- */
  r = await ev(() => { const s = LAB.synapse, M = s.transport.MAX_BARS;
    const n0 = s.steps.length;
    for (let i = 0; i < M + 8; i++) { s.weaving = true; s.hold(s.neurons[i % 7]); s.letGo(); }
    return { n0, tot: s.transport.totalBars(), max: M, steps: s.steps.length }; });
  t(r.tot <= r.max, 'however many chords you play, the loop stops at ' + r.max + ' bars — ' + r.tot);

  /* ---- clearing it out again ---- */
  await ev(() => { const s = LAB.synapse;
    while (s.undoDepth()) s.press('undo');
    s.weaving = false; });
  r = await ev(() => ({ steps: LAB.synapse.steps.length, rib: LAB.synapse.ribbon().visible }));
  t(r.steps === 0 && !r.rib, 'undo walks all the way back to an empty loop');

  mark('oct/inv');
  /* ---- octave and inversion: the two knobs the voicing hangs on ---- */
  r = await ev(() => { const s = LAB.synapse, H = s.engine.Harmony, out = {};
    const c = s.neurons.find(n => n.deg === 0).chord;
    out.oct0 = s.oct; out.inv0 = s.inv;
    out.v0 = H.voice(c, 0, 0).notes.slice();
    s.press('oct+'); out.oct1 = s.oct; out.v1 = H.voice(c, s.oct, s.inv).notes.slice();
    s.press('oct-'); s.press('oct-'); out.octm = s.oct;
    for (let i = 0; i < 9; i++) s.press('oct-'); out.octMin = s.oct;
    for (let i = 0; i < 9; i++) s.press('oct+'); out.octMax = s.oct;
    for (let i = 0; i < 9; i++) s.press('oct-'); s.press('oct+'); s.press('oct+');
    out.octBack = s.oct;
    s.press('inv+'); out.inv1 = s.inv; out.i1 = H.voice(c, 0, 1).notes.slice();
    for (let i = 0; i < 9; i++) s.press('inv+'); out.invMax = s.inv;
    for (let i = 0; i < 9; i++) s.press('inv-'); out.invMin = s.inv;
    return out; });
  t(r.oct0 === 0 && r.inv0 === 0, 'the room opens at the middle octave, root position');
  t(String(r.v1) === String(r.v0.map(n => n + 12)), 'OCT ▶ lifts the whole chord an octave — ' + r.v0 + ' to ' + r.v1);
  t(r.octMin === -2 && r.octMax === 2, 'and the octave stops where the app stops it — ' + r.octMin + ' to ' + r.octMax);
  t(r.invMin === 0 && r.invMax === 2, 'the inversion runs the app’s nought to two — ' + r.invMin + ' to ' + r.invMax);
  t(String(r.i1) !== String(r.v0), 'an inversion re-stacks the chord — ' + r.v0 + ' to ' + r.i1);
  t(String(r.i1.map(n=>((n%12)+12)%12).sort()) === String(r.v0.map(n=>((n%12)+12)%12).sort()),
    'without changing a single note of it — ' + r.i1.map(n=>((n%12)+12)%12).sort().join(' '));

  /* they reach the sound, not only the number */
  r = await ev(async () => { const s = LAB.synapse;
    s.press('oct+'); s.hold(s.neurons.find(n => n.deg === 0));
    await new Promise(r => setTimeout(r, 200));
    const hi = s.ringing.notes.slice();
    s.letGo(); s.press('oct-'); s.press('oct-');
    s.hold(s.neurons.find(n => n.deg === 0));
    await new Promise(r => setTimeout(r, 200));
    const lo = s.ringing.notes.slice();
    s.letGo(); s.press('oct+');
    return { hi, lo }; });
  t(r.hi[0] - r.lo[0] === 24, 'and a chord held two octaves apart really is two octaves apart — ' + r.lo[0] + ' and ' + r.hi[0]);

  mark('filter');
  /* ---- the filter pad: the one control you drag ---- */
  const corner = await screenAt('filter', .88, .88);   /* bottom right of the pad */
  const start = await screenAt('filter', .12, .12);    /* top left */
  const before = await ev(() => ({ ...LAB.synapse.engine.Synth.filt }));
  await page.mouse.move(start.x, start.y); await settle(600);
  await page.mouse.down(); await settle(600);
  const grabbed = await ev(() => ({ ...LAB.synapse.engine.Synth.filt }));
  t(Math.abs(grabbed.x - .12) < .06 && Math.abs(grabbed.y - .88) < .06,
    'pressing the pad puts the filter where you pressed, and the right way up — '
    + grabbed.x.toFixed(2) + ',' + grabbed.y.toFixed(2) + ' from its top left corner');
  const mid = await screenAt('filter', .5, .5);
  await page.mouse.move(mid.x, mid.y); await settle(700);
  await page.mouse.move(corner.x, corner.y); await settle(700);
  const dragged = await ev(() => ({ ...LAB.synapse.engine.Synth.filt }));
  t(Math.abs(dragged.x - .88) < .06 && Math.abs(dragged.y - .12) < .06,
    'and it follows the pointer across the pad — ' + dragged.x.toFixed(2) + ',' + dragged.y.toFixed(2));
  t(dragged.x !== before.x || dragged.y !== before.y, 'which is a real move from where it started');
  await page.mouse.up(); await settle(600);
  const away = await screenAt('filter', .12, .5);
  await page.mouse.move(away.x, away.y); await settle(700);
  const let_go = await ev(() => ({ ...LAB.synapse.engine.Synth.filt }));
  t(Math.abs(let_go.x - dragged.x) < 1e-6 && Math.abs(let_go.y - dragged.y) < 1e-6,
    'letting go leaves it where you left it, rather than following the ray about — '
    + let_go.x.toFixed(2) + ',' + let_go.y.toFixed(2));
  /* a drag that happens to finish over a button must not press it */
  const wSpot = await screenAt('weave');
  const wasOn = await ev(() => LAB.synapse.weaving);
  await page.mouse.move(mid.x, mid.y); await settle(600);
  await page.mouse.down(); await settle(600);
  await page.mouse.move(wSpot.x, wSpot.y); await settle(700);
  await page.mouse.up(); await settle(700);
  t(await ev(() => LAB.synapse.weaving) === wasOn,
    'a drag that ends over a button does not press it');

  mark('leaving');
  /* ---- leaving takes the loop with it ---- */
  await ev(() => { const s = LAB.synapse;
    s.weaving = true; s.hold(s.neurons[0]); s.letGo(); s.hold(s.neurons[3]); s.letGo();
    s.press('play'); });
  await settle(1200);
  t(await ev(() => LAB.synapse.transport.prog.playing), 'a loop left running is running');
  await ev(() => LAB.leaveSpace());
  await settle(2500);
  r = await ev(() => ({ playing: LAB.synapse.transport.prog.playing,
                        weaving: LAB.synapse.weaving, seq: LAB.synapse.seq,
                        src: LAB.synapse.transport.drum.src }));
  t(!r.playing && !r.seq, 'walking out of the room stops it');
  t(r.src === null, 'and does not leave the drums going in an empty room');

  console.log('PASS (' + ok.length + ')');
  ok.forEach(m => console.log('  + ' + m));
  if (bad.length) { console.log('FAIL (' + bad.length + ')'); bad.forEach(m => console.log('  - ' + m)); }
  console.log('page errors: ' + (errs.length ? errs.join(' | ') : 'none'));
  await b.close();
  process.exit(bad.length ? 1 : 0);
})();
