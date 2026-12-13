/* The arp and the drums: the app's rhythm engine, in the room. */
const { chromium } = require('playwright');
const ok = [], bad = [];
const t = (c, m) => (c ? ok : bad).push(m);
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
  const settle = (ms=1200) => page.waitForTimeout(ms);
  const ev = fn => page.evaluate(fn);

  /* ---- the pulse shapes are the app's ---- */
  const shapes = await ev(() => {
    const tr = LAB.synapse.transport, n = [60, 64, 67];
    const by = name => tr.pattern(n, tr.PULSES.indexOf(name), 1);
    return { rise: by('rise'), fall: by('fall'), wave: by('wave'),
             converge: by('converge'), echo: by('echo'),
             twoOct: tr.pattern(n, tr.PULSES.indexOf('rise'), 2),
             names: tr.PULSES.length, rates: tr.RATES.length };
  });
  t(shapes.names === 14, 'the fourteen pulses are all here — ' + shapes.names);
  t(shapes.rates === 6, 'and the six rates — ' + shapes.rates);
  t(String(shapes.rise) === '60,64,67', 'rise climbs the chord — ' + shapes.rise);
  t(String(shapes.fall) === '67,64,60', 'fall comes back down — ' + shapes.fall);
  t(String(shapes.wave) === '60,64,67,64', 'wave turns round at the top — ' + shapes.wave);
  t(String(shapes.converge) === '60,67,64', 'converge works inwards from both ends — ' + shapes.converge);
  t(String(shapes.echo) === '60,60,64,64,67,67', 'echo doubles every note — ' + shapes.echo);
  t(String(shapes.twoOct) === '60,64,67,72,76,79', 'two octaves stacks the chord on itself — ' + shapes.twoOct);

  /* ---- the console is a thing you can point at ---- */
  const wired = await ev(() => ({
    listed: LAB.interactive.includes(LAB.synapse.console),
    hots: LAB.synapse.hotIds().length,
    pads: LAB.synapse.hotIds().filter(i => i.startsWith('pad:')).length
  }));
  t(wired.listed, 'the console is in the room’s interactive list');
  t(wired.pads === 48, 'its grid has three rows of sixteen — ' + wired.pads);
  t(wired.hots === 96, 'and ninety-six things to press in all — ' + wired.hots);

  /* ---- the key, the mode and the voice: the app's other three knobs ---- */
  const tune = await ev(() => {
    const s = LAB.synapse, out = {};
    out.key0 = s.key; out.mode0 = s.mode;
    out.rgb0 = s.neurons.find(n => n.deg === 0).rgb.join(',');
    s.press('key+'); out.key1 = s.key;                  /* round the fifths */
    s.press('key+'); out.key2 = s.key;
    s.press('key-'); out.key3 = s.key;
    out.rgb1 = s.neurons.find(n => n.deg === 0).rgb.join(',');
    s.press('mode'); out.mode1 = s.mode;
    out.qual = s.neurons.find(n => n.deg === 0).chord.quality;
    s.press('mode');
    out.voice0 = s.engine.Synth.voice; s.press('voice+'); out.voice1 = s.engine.Synth.voice;
    return out;
  });
  t(tune.key0 === 7, 'it opens in G, as the app does — key ' + tune.key0);
  t(tune.key1 === 2 && tune.key2 === 9, 'the key steps round the circle of fifths — 7, ' + tune.key1 + ', ' + tune.key2);
  t(tune.key3 === 2, 'and back the other way — ' + tune.key3);
  t(tune.rgb1 !== tune.rgb0, 'changing key re-colours the ring — ' + tune.rgb0 + ' to ' + tune.rgb1);
  t(tune.mode1 === 'minor' && tune.qual === 'min', 'the mode switch makes the tonic minor — ' + tune.qual);
  t(tune.voice1 === tune.voice0 + 1, 'and the voice steps through the synth’s own list — ' + tune.voice0 + ' to ' + tune.voice1);

  /* ---- pressing it through the room’s own input, not a back door ---- */
  const hit = await ev(() => {
    /* a named control rather than the middle of the glass, so the test
       says which thing lit up and not merely that something did */
    const s = LAB.synapse, P = s.panelPx('bpm+');
    const l = new LAB.THREE.Vector3((P.u - .5) * s.panelSize.w, (.5 - P.v) * s.panelSize.h, 0);
    s.panel.localToWorld(l);
    const q = l.project(LAB.camera);
    return { x: Math.round((q.x*.5+.5)*innerWidth), y: Math.round((-q.y*.5+.5)*innerHeight) };
  });
  await page.mouse.move(hit.x, hit.y);
  await settle(900);
  t(await ev(() => LAB.synapse.hot === 'bpm+'), 'pointing at a control lights that control under the ray — ' + await ev(()=>LAB.synapse.hot));
  await page.mouse.move(5, 5);
  await settle(900);
  t(await ev(() => LAB.synapse.hot === null), 'and looking away puts it out again');

  /* a real click on a real pad */
  const pad = await ev(() => {
    /* walk the uv of the panel to the middle of kick step 4 */
    const s = LAB.synapse, P = s.panelPx('pad:0:4');
    const l = new LAB.THREE.Vector3((P.u - .5) * s.panelSize.w, (.5 - P.v) * s.panelSize.h, 0);
    s.panel.localToWorld(l);
    const q = l.project(LAB.camera);
    return { x: Math.round((q.x*.5+.5)*innerWidth), y: Math.round((-q.y*.5+.5)*innerHeight),
             before: s.transport.beat.grid[0][4] };
  });
  await page.mouse.move(pad.x, pad.y);
  await settle(900);
  await page.mouse.click(pad.x, pad.y);
  await settle(700);
  const after = await ev(() => LAB.synapse.transport.beat.grid[0][4]);
  t(after !== pad.before, 'clicking a step of the grid flips it — ' + pad.before + ' to ' + after);

  /* ---- the steppers ---- */
  const st = await ev(() => {
    const s = LAB.synapse, a = s.transport.arp, bt = s.transport.beat, out = {};
    out.pulse0 = s.transport.PULSES[a.mode];
    s.press('pulse+'); s.press('pulse+'); out.pulse2 = s.transport.PULSES[a.mode];
    s.press('pulse-'); out.pulse1 = s.transport.PULSES[a.mode];
    out.rate0 = a.rate; s.press('rate+'); out.rate1 = a.rate;
    out.bpm0 = a.bpm; s.press('bpm+'); s.press('bpm+'); out.bpm2 = a.bpm;
    for (let i = 0; i < 80; i++) s.press('bpm+'); out.bpmMax = a.bpm;
    for (let i = 0; i < 200; i++) s.press('bpm-'); out.bpmMin = a.bpm;
    for (let i = 0; i < 40; i++) s.press('bpm+'); 
    out.octs0 = a.octs; s.press('octs+'); out.octs1 = a.octs;
    for (let i = 0; i < 9; i++) s.press('octs+'); out.octsMax = a.octs;
    out.swing0 = bt.swing; s.press('swing+'); out.swing1 = bt.swing;
    out.mix0 = LAB.synapse.engine.Synth.mix.reverb; s.press('reverb+'); out.mix1 = LAB.synapse.engine.Synth.mix.reverb;
    return out;
  });
  t(st.pulse0 === 'hold' && st.pulse2 === 'rise', 'the pulse steps through the app’s list — hold to ' + st.pulse2);
  t(st.pulse1 === 'strum', 'and back again — ' + st.pulse1);
  t(st.rate1 === st.rate0 + 1, 'the rate steps — ' + st.rate0 + ' to ' + st.rate1);
  t(st.bpm2 === st.bpm0 + 4, 'the tempo steps two beats at a time — ' + st.bpm0 + ' to ' + st.bpm2);
  t(st.bpmMax === 180 && st.bpmMin === 60, 'and stops at the app’s 60 and 180 — ' + st.bpmMin + '/' + st.bpmMax);
  t(st.octsMax === 4, 'octaves stop at four — ' + st.octsMax);
  t(Math.abs(st.swing1 - (st.swing0 + .1)) < 1e-9, 'swing steps a tenth — ' + st.swing1);
  t(Math.abs(st.mix1 - (st.mix0 + .05)) < 1e-9, 'and the mixer moves the real bus — reverb ' + st.mix0 + ' to ' + st.mix1);

  /* ---- a held chord with a pulse on it ---- */
  await ev(() => {
    const s = LAB.synapse, tr = s.transport;
    while (tr.PULSES[tr.arp.mode] !== 'rise') s.press('pulse+');
    tr.arp.rate = 3;                                   /* sixteenths */
    s.hold(s.neurons.find(n => n.deg === 0));
  });
  await settle(1500);
  const run = await ev(() => {
    const s = LAB.synapse, tr = s.transport;
    return { voices: s.ringingVoices, notes: s.ringing.notes, step: tr.arp.step, src: tr.drum.src };
  });
  t(run.voices === 0, 'with a pulse running the chord is not held down — ' + run.voices + ' sustained voices');
  t(run.step > 4, 'the scheduler is stepping through it — ' + run.step + ' steps');
  t(run.src === 'live', 'and the drums lock to the chord, not to themselves — ' + run.src);

  const bent = await ev(() => {
    const before = LAB.synapse.ringing.notes.join(' ');
    LAB.synapse.setBend(0);
    return { before, after: LAB.synapse.ringing.notes.join(' ') };
  });
  t(bent.before !== bent.after, 'bending it while it pulses changes what the pulse plays — ' + bent.before + ' to ' + bent.after);

  await ev(() => LAB.synapse.letGo());
  await settle(700);
  t(await ev(() => LAB.synapse.transport.drum.src === null), 'letting go stops the beat with the chord');

  /* ---- the beat on its own ---- */
  await ev(() => LAB.synapse.press('solo'));
  await settle(1500);
  const solo = await ev(() => ({ on: LAB.synapse.transport.beat.solo,
                                 src: LAB.synapse.transport.drum.src,
                                 now: LAB.synapse.transport.drum.now }));
  t(solo.on && solo.src === 'solo', 'the beat runs on its own when you switch it on — ' + solo.src);
  const moved = await ev(async () => {
    const a = LAB.synapse.transport.drum.beat;
    await new Promise(r => setTimeout(r, 900));
    return LAB.synapse.transport.drum.beat - a;
  });
  t(moved > 2, 'and it keeps time — ' + moved + ' sixteenths in nine tenths of a second');

  /* ---- leaving takes everything with it ---- */
  await ev(() => LAB.leaveSpace());
  await settle(2500);
  const gone = await ev(() => ({ inSpace: LAB.inSpace,
                                 solo: LAB.synapse.transport.beat.solo,
                                 src: LAB.synapse.transport.drum.src,
                                 ringing: !!LAB.synapse.ringing,
                                 listed: LAB.interactive.includes(LAB.synapse.console) }));
  t(!gone.inSpace && !gone.ringing, 'leaving stops the chord');
  t(!gone.solo && gone.src === null, 'and the beat, rather than leaving it running in an empty room');
  t(!gone.listed, 'and the console stops being something you can press');

  console.log('PASS (' + ok.length + ')');
  ok.forEach(m => console.log('  + ' + m));
  if (bad.length) { console.log('FAIL (' + bad.length + ')'); bad.forEach(m => console.log('  - ' + m)); }
  console.log('page errors: ' + (errs.length ? errs.join(' | ') : 'none'));
  await b.close();
  process.exit(bad.length ? 1 : 0);
})();
