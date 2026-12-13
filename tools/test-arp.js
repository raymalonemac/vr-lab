/* The arp, the drums and the console: the app's rhythm engine in the
   room, and the chain of organelles you work it with. */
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
  await page.evaluate(()=>LAB.enterSpace('synapse'));
  await page.waitForTimeout(3500);
  await page.evaluate(() => document.exitPointerLock());
  await page.waitForTimeout(800);
  const settle = (ms=1200) => page.waitForTimeout(ms);
  const ev = fn => page.evaluate(fn);
  /* where a named control is on the screen, whichever surface it is on */
  const at = (id, fu=0.5, fv=0.5) => page.evaluate(([id,fu,fv]) => {
    const s = LAB.synapse, P = s.panelPx(id, fu, fv);
    if (!P) return null;
    const l = new LAB.THREE.Vector3((P.u - .5) * P.size.w, (.5 - P.v) * P.size.h, 0);
    P.obj.localToWorld(l);
    const q = l.project(LAB.camera);
    return { x: Math.round((q.x*.5+.5)*innerWidth), y: Math.round((-q.y*.5+.5)*innerHeight), on: P.on };
  }, [id,fu,fv]);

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

  /* ---- the chain: the app's hud, hung in the room ---- */
  const wired = await ev(() => {
    const s = LAB.synapse;
    return { listed: s.console.every(o => LAB.interactive.includes(o)),
             faces: s.console.length,
             ids: s.hotIds(), chamber: s.chamber };
  });
  /* four, not two: each surface and the white bar under it */
  t(wired.listed && wired.faces === 4, 'both surfaces and both grab bars are in the room’s interactive list — ' + wired.faces);
  t(wired.chamber === null, 'and nothing is open over the constellation to start with');
  t(wired.ids.length === 11, 'the chain holds eleven things to touch — ' + wired.ids.length);
  t(['key','height','spread','voice','pulse','filter','beat','mix','loop','play','weave']
      .join(' ') === wired.ids.join(' '),
    'in the app’s own order — ' + wired.ids.join(' '));
  t(!wired.ids.includes('tempo'),
    'and no tempo beam among them: a tempo belongs with the beat, and the chain is organelles');

  /* ---- an organelle opens its chamber, and shuts it again ---- */
  const ch = await ev(() => {
    const s = LAB.synapse, out = {};
    s.press('key'); out.open = s.chamber; out.hots = s.hotIds().length;
    out.hasRing = s.hotIds().filter(i => i.startsWith('key:')).length;
    out.hasMods = s.hotIds().filter(i => i.startsWith('mod:')).length;
    s.press('key'); out.toggled = s.chamber;
    s.press('key'); s.press('close'); out.closed = s.chamber;
    return out;
  });
  t(ch.open === 'key', 'touching one opens its chamber — ' + ch.open);
  t(ch.hasRing === 12, 'the key chamber is the app’s twelve-colour ring — ' + ch.hasRing);
  t(ch.hasMods === 12, 'with the app’s twelve key modulations inside it — ' + ch.hasMods);
  /* the ring, the modulations, the eleven organelles of the chain still
     under it, the two moods, and the bead that closes it */
  t(ch.hots === 12 + 12 + 11 + 2 + 1, 'and its own things to press come with it — ' + ch.hots);
  t(ch.toggled === null, 'touching the same one again shuts it');
  t(ch.closed === null, 'and so does the red bead in the corner');

  /* ---- the key, the mood, the height, the spread and the voice ---- */
  const tune = await ev(() => {
    const s = LAB.synapse, out = {};
    out.key0 = s.key; out.mode0 = s.mode;
    out.rgb0 = s.neurons.find(n => n.deg === 0).rgb.join(',');
    s.press('key'); s.press('key:2'); out.key1 = s.key;
    out.rgb1 = s.neurons.find(n => n.deg === 0).rgb.join(',');
    s.press('mood:minor'); out.mode1 = s.mode;
    out.qual = s.neurons.find(n => n.deg === 0).chord.quality;
    s.press('mood:major'); s.press('close');
    s.press('height'); out.oct0 = s.oct; s.press('oct:1'); out.oct1 = s.oct; s.press('close');
    s.press('spread'); out.inv0 = s.inv; s.press('inv:2'); out.inv1 = s.inv; s.press('close');
    s.press('voice'); out.voice0 = s.engine.Synth.voice;
    s.press('voice:5'); out.voice1 = s.engine.Synth.voice; s.press('close');
    return out;
  });
  t(tune.key0 === 7, 'it opens in G, as the app does — key ' + tune.key0);
  t(tune.key1 === 2, 'a colour on the ring is the key — ' + tune.key1);
  t(tune.rgb1 !== tune.rgb0, 'and changing it re-colours the constellation — ' + tune.rgb0 + ' to ' + tune.rgb1);
  t(tune.mode1 === 'minor' && tune.qual === 'min', 'the mood in the middle makes the tonic minor — ' + tune.qual);
  t(tune.oct0 === 0 && tune.oct1 === 1, 'height picks an octave — ' + tune.oct1);
  t(tune.inv1 === 2, 'spread picks a voicing — ' + tune.inv1);
  t(tune.voice1 === 5 && tune.voice0 !== 5, 'and the voice is one of the app’s eighteen creatures — ' + tune.voice0 + ' to ' + tune.voice1);

  /* ---- the pulse chamber: fourteen shapes and the four knobs ---- */
  const pc = await ev(() => {
    const s = LAB.synapse, a = s.transport.arp, out = {};
    s.press('pulse');
    out.shapes = s.hotIds().filter(i => /^pulse:/.test(i)).length;
    out.mode0 = s.transport.PULSES[a.mode];
    s.press('pulse:1'); out.mode1 = s.transport.PULSES[a.mode];
    out.rate0 = a.rate; s.press('rate:4'); out.rate1 = a.rate;
    out.octs0 = a.octs; s.press('octs:3'); out.octs1 = a.octs;
    s.slide('gate', 1, .5); out.gateHi = a.gate;
    s.slide('gate', 0, .5); out.gateLo = a.gate;
    s.slide('chance', 1, .5); out.chanceHi = a.chance;
    s.press('close');
    return out;
  });
  t(pc.shapes === 14, 'the pulse chamber lays out all fourteen — ' + pc.shapes);
  t(pc.mode0 === 'hold' && pc.mode1 === 'strum', 'and one of them is the pulse — ' + pc.mode0 + ' to ' + pc.mode1);
  t(pc.rate1 === 4, 'the rate is a cell, not a stepper — ' + pc.rate0 + ' to ' + pc.rate1);
  t(pc.octs1 === 3, 'and so is the octave count — ' + pc.octs1);
  t(pc.gateHi === 1 && Math.abs(pc.gateLo - .08) < 1e-9, 'gate slides the app’s whole range — ' + pc.gateLo + ' to ' + pc.gateHi);
  t(pc.chanceHi === 1, 'and so does chance — ' + pc.chanceHi);

  /* ---- a chamber shows the choice you just made, not the one it
          opened on: the cells are drawn from the live state ---- */
  const live = await ev(() => {
    const s = LAB.synapse, out = {};
    s.press('voice');
    out.first = s.lit().filter(i => /^voice:/.test(i));
    s.press('voice:11');
    out.after = s.lit().filter(i => /^voice:/.test(i));
    s.press('close');
    s.press('pulse');
    s.press('pulse:9'); s.press('rate:0'); s.press('octs:4');
    out.pulse = s.lit().filter(i => /^(pulse|rate|octs):/.test(i)).sort();
    s.press('close');
    s.press('height'); s.press('oct:-2');
    out.height = s.lit().filter(i => /^oct:/.test(i));
    s.press('oct:0'); s.press('close');
    return out;
  });
  t(String(live.after) === 'voice:11', 'choosing a voice lights that voice while the chamber stays open — ' + live.after);
  t(String(live.first) !== String(live.after), 'where it had been lighting the one before — ' + live.first);
  t(String(live.pulse) === 'octs:4,pulse:9,rate:0',
    'and the pulse chamber lights all four of its own choices live — ' + live.pulse.join(' '));
  t(String(live.height) === 'oct:-2', 'as does height — ' + live.height);

  /* ---- the tempo: in the beat chamber, where a tempo belongs ---- */
  const tempo = await ev(() => {
    const s = LAB.synapse, a = s.transport.arp, out = {};
    out.noChamber = !s.openChamber('tempo') && s.chamber;
    s.press('beat'); out.where = s.chamber;
    s.slide('bpm', .5, .5); out.mid = a.bpm;
    s.slide('bpm', 1, .5); out.hi = a.bpm;
    s.slide('bpm', 0, .5); out.lo = a.bpm;
    s.press('close');
    return out;
  });
  t(tempo.noChamber === null, 'there is no tempo chamber of its own any more');
  t(tempo.where === 'beat', 'the beam is in the beat chamber — ' + tempo.where);
  t(tempo.mid > 110 && tempo.mid < 130, 'sliding it lands in the middle of the range — ' + tempo.mid);
  t(tempo.hi === 180 && tempo.lo === 60, 'and it stops at the app’s 60 and 180 — ' + tempo.lo + '/' + tempo.hi);

  /* ---- the mixer: five pillars of light ---- */
  const mix = await ev(() => {
    const s = LAB.synapse, M = s.engine.Synth.mix, out = {};
    s.press('mix');
    out.rows = s.hotIds().filter(i => /^mix:/.test(i)).length;
    s.slide('mix:reverb', .5, 0); out.hi = M.reverb;
    s.slide('mix:reverb', .5, 1); out.lo = M.reverb;
    s.slide('mix:reverb', .5, .5); out.mid = M.reverb;
    s.press('mute:reverb'); out.muted = M.reverb;
    s.press('mute:reverb'); out.back = M.reverb;
    s.press('div:0.5'); out.div = M.div;
    s.press('close');
    return out;
  });
  t(mix.rows === 5, 'the mixer is five pillars — ' + mix.rows);
  t(mix.hi === 1 && mix.lo === 0, 'each runs the whole way — ' + mix.lo + ' to ' + mix.hi);
  t(Math.abs(mix.mid - .5) < .05, 'and halfway up is half — ' + mix.mid.toFixed(2));
  t(mix.muted === 0 && Math.abs(mix.back - mix.mid) < .05, 'its creature mutes it and gives it back — ' + mix.back.toFixed(2));
  t(mix.div === .5, 'and the delay keeps the app’s three divisions — ' + mix.div);

  /* ---- the beat chamber: the app's three orbits ---- */
  const bt = await ev(() => {
    const s = LAB.synapse, B = s.transport.beat, out = {};
    s.press('beat'); out.open = s.chamber;
    /* the plate is one region: the core in the middle of it, and the
       first station of the kick orbit straight above the core */
    out.g0 = B.grid[0][0];
    s.press('plate', .5, (0.80 - 0.38 * 0.5) / 1.72); out.g1 = B.grid[0][0];
    out.solo0 = B.solo;
    s.press('plate', .5, 0.80 / 1.72); out.solo1 = B.solo;
    s.press('plate', .5, 0.80 / 1.72); out.solo2 = B.solo;
    s.slide('drum:kick', .5, .5); out.kick = s.engine.Synth.drumLv.kick;
    s.press('dmute:kick'); out.kickMute = s.engine.Synth.drumLv.kick;
    s.press('dmute:kick');
    /* the swing arc runs round the front of the plate at 1.13 of its
       radius; straight below the core is the middle of its travel */
    s.slide('plate', .5, (0.80 + 1.13 * 0.5) / 1.72);
    out.swing = B.swing;
    s.press('close');
    return out;
  });
  t(bt.open === 'beat', 'the beat chamber opens — ' + bt.open);
  t(bt.g1 !== bt.g0, 'a station on the kick orbit flips when you touch it — ' + bt.g0 + ' to ' + bt.g1);
  t(bt.solo1 === !bt.solo0 && bt.solo2 === bt.solo0, 'and the core in the middle starts and stops the beat');
  t(Math.abs(bt.kick - .5) < .05, 'the drum levels are pillars like the mixer’s — kick ' + bt.kick.toFixed(2));
  t(bt.kickMute === 0, 'with a creature under each that mutes it');
  t(Math.abs(bt.swing - .5) < .05, 'and the swing arc sets the swing, half of it at the front — ' + bt.swing.toFixed(2));

  /* ---- pressing it through the room's own input, not a back door ---- */
  const hit = await at('pulse');
  await page.mouse.move(hit.x, hit.y);
  await settle(900);
  t(await ev(() => LAB.synapse.hot === 'pulse'), 'pointing at an organelle lights that one under the ray — ' + await ev(()=>LAB.synapse.hot));
  await page.mouse.move(5, 5);
  await settle(900);
  t(await ev(() => LAB.synapse.hot === null), 'and looking away puts it out again');

  /* the room works out what is under the ray on its own clock, so the
     pointer is put back and given a frame before the button goes down */
  await page.mouse.move(hit.x, hit.y);
  await settle(900);
  await page.mouse.click(hit.x, hit.y);
  await settle(900);
  t(await ev(() => LAB.synapse.chamber === 'pulse'), 'a real click opens the chamber — ' + await ev(()=>LAB.synapse.chamber));
  const cell = await at('pulse:3');
  t(cell && cell.on === 'chamber', 'and its cells are on the second surface, over the constellation');
  if (cell) {
    await page.mouse.move(cell.x, cell.y);
    await settle(700);
    await page.mouse.click(cell.x, cell.y);
    await settle(900);
  }
  t(await ev(() => LAB.synapse.transport.arp.mode === 3),
    'clicking one of them is the pulse — ' + await ev(()=>LAB.synapse.transport.PULSES[LAB.synapse.transport.arp.mode]));
  await ev(() => LAB.synapse.closeChamber());
  await settle(400);

  /* ---- a held chord with a pulse on it ---- */
  await ev(() => {
    const s = LAB.synapse, tr = s.transport;
    while (tr.PULSES[tr.arp.mode] !== 'rise') tr.arp.mode = (tr.arp.mode + 1) % tr.PULSES.length;
    tr.arp.rate = 3;                                   /* sixteenths */
    tr.setBpm(120);                                    /* the app's own tempo */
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
  await ev(() => { const s = LAB.synapse; s.press('beat'); s.press('plate', .5, 0.80 / 1.72); s.press('close'); });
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
                                 listed: LAB.synapse.console.some(o => LAB.interactive.includes(o)) }));
  t(!gone.inSpace && !gone.ringing, 'leaving stops the chord');
  t(!gone.solo && gone.src === null, 'and the beat, rather than leaving it running in an empty room');
  t(!gone.listed, 'and neither surface is something you can press any more');

  console.log('PASS (' + ok.length + ')');
  ok.forEach(m => console.log('  + ' + m));
  if (bad.length) { console.log('FAIL (' + bad.length + ')'); bad.forEach(m => console.log('  - ' + m)); }
  console.log('page errors: ' + (errs.length ? errs.join(' | ') : 'none'));
  await b.close();
  process.exit(bad.length ? 1 : 0);
})();
