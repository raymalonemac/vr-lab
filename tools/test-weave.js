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
  await page.evaluate(()=>LAB.enterSpace('synapse'));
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
    const l = new LAB.THREE.Vector3((P.u - .5) * P.size.w, (.5 - P.v) * P.size.h, 0);
    P.obj.localToWorld(l);
    const q = l.project(LAB.camera);
    return { x: Math.round((q.x*.5+.5)*innerWidth), y: Math.round((-q.y*.5+.5)*innerHeight), on: P.on };
  }, {id,fu,fv});
  /* the pointer has to sit still for a frame before the button goes
     down: the room works out what is under the ray on its own clock */
  const clickAt = async (id, fu=.5, fv=.5) => {
    const p = await screenAt(id, fu, fv);
    if (!p) return null;
    await page.mouse.move(p.x, p.y); await settle(700);
    await page.mouse.click(p.x, p.y); await settle(700);
    return p;
  };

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
  let p = await clickAt('weave');
  t(p && p.on === 'chain', 'the weave organelle hangs on the chain with the rest');
  t(await ev(() => LAB.synapse.weaving), 'and a click on it turns the weave on');

  /* ---- four chords go in, in the order they were played ---- */
  for (const [d, bend] of [[0,null],[3,null],[4,2],[5,null]]) { await play(d, bend); await settle(350); }
  r = await ev(() => ({ steps: LAB.synapse.steps, rib: LAB.synapse.ribbon(), bars: LAB.synapse.transport.totalBars() }));
  t(r.steps.length === 4, 'four chords played while weaving are four steps — ' + r.steps.length);
  t(r.steps.map(s=>s.deg).join(',') === '0,3,4,5', 'in the order they were played — ' + r.steps.map(s=>s.deg).join(','));
  t(r.steps.every(s => s.bars === 1) && r.bars === 4, 'each a bar long — ' + r.bars + ' bars in all');
  t(r.steps[2].bead === 2, 'and a chord let go on a bend keeps the bend — bead ' + r.steps[2].bead);
  t(r.rib.visible && r.rib.knots === 4, 'the loop appears round the neurons with a knot per chord — ' + r.rib.knots);

  mark('the loop’s chamber');
  /* ---- the chamber where the loop is worked: a cell per chord ---- */
  p = await clickAt('loop');
  t(await ev(() => LAB.synapse.chamber === 'weave'), 'the loop organelle opens the loop’s own chamber');
  r = await ev(() => ({ cells: LAB.synapse.hotIds().filter(i => /^step:/.test(i)).length,
                        edits: ['back','fwd','bars','remove','undo'].filter(i => LAB.synapse.hotIds().includes(i)) }));
  t(r.cells === 4, 'with one cell for each chord in it — ' + r.cells);
  t(r.edits.length === 5, 'and the app’s whole weavebar along the foot of it — ' + r.edits.join(' '));

  /* ---- picking a chord out of it, with the pointer ---- */
  p = await clickAt('step:2');
  t(p && p.on === 'chamber', 'the chords are on the chamber, over the constellation');
  t(await ev(() => LAB.synapse.selected === 2), 'clicking the third cell picks the third chord — ' + await ev(()=>LAB.synapse.selected));
  await page.mouse.click(p.x, p.y); await settle(700);
  t(await ev(() => LAB.synapse.selected === null), 'and clicking it again lets it go');
  await page.mouse.click(p.x, p.y); await settle(700);

  /* ---- re-ordering ---- */
  r = await ev(() => { const s = LAB.synapse;
    s.press('back'); const back = s.steps.map(x=>x.deg).join(',') + '/' + s.selected;
    s.press('fwd');  const fwd  = s.steps.map(x=>x.deg).join(',') + '/' + s.selected;
    return { back, fwd }; });
  t(r.back === '0,4,3,5/1', '◀ walks the picked chord back down the loop — ' + r.back);
  t(r.fwd  === '0,3,4,5/2', 'and ▶ walks it up again — ' + r.fwd);

  /* ---- re-lengthening: a beam you slide, not a stepper ---- */
  r = await ev(() => { const s = LAB.synapse, out = {};
    s.slide('bars', 1, .5);  out.up = s.steps[2].bars;
    s.slide('bars', 0, .5);  out.floor = s.steps[2].bars;
    s.slide('bars', .5, .5); out.mid = s.steps[2].bars;
    out.tot = s.transport.totalBars();
    out.quarters = [.1,.2,.3,.4,.6,.7,.8,.9].map(u => { s.slide('bars', u, .5); return s.steps[2].bars; });
    s.slide('bars', 0, .5);
    return out; });
  t(r.up === 8, 'the length beam runs to the app’s eight bars — ' + r.up);
  t(r.floor === 0.25, 'and will not shrink a chord past a quarter — ' + r.floor);
  t(r.mid > 3 && r.mid < 5, 'halfway along is about four — ' + r.mid);
  t(r.quarters.every(b => Math.abs(b * 4 - Math.round(b * 4)) < 1e-9),
    'and it lands on quarter-bars the whole way — ' + r.quarters.join(' '));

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
    out.cellsBefore = s.hotIds().filter(i => /^step:/.test(i)).length;
    s.press('remove'); out.after = s.steps.map(x=>x.deg).join(','); out.sel = s.selected;
    out.cellsAfter = s.hotIds().filter(i => /^step:/.test(i)).length;
    s.press('undo');   out.back = s.steps.map(x=>x.deg).join(',');
    return out; });
  t(r.after === '0,3,5', 'the cross takes the picked chord out — ' + r.after);
  t(r.cellsAfter === 3 && r.cellsBefore === 4,
    'and the chamber you did it in loses a cell with it, rather than showing a chord that is gone — '
    + r.cellsBefore + ' to ' + r.cellsAfter);
  t(r.sel === 2, 'and leaves the pick on what fell into its place — ' + r.sel);
  t(r.back === '0,3,6,5', 'and the arrow back puts it exactly as it was — ' + r.back);

  mark('play');
  /* ---- playing the loop: PLAY is on the chain, under the chamber ---- */
  await ev(() => { const s = LAB.synapse;
    if (s.selected !== null) s.press('step:' + s.selected);   /* drop the pick */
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
  /* undo lives in the loop's chamber now, so the chamber has to be open
     for a press to reach it — the same as for a hand */
  await ev(() => { const s = LAB.synapse;
    s.openChamber('weave');
    for (let i = 0; i < 200 && s.undoDepth(); i++) s.press('undo');
    s.weaving = false; s.closeChamber(); });
  r = await ev(() => ({ steps: LAB.synapse.steps.length, rib: LAB.synapse.ribbon().visible }));
  t(r.steps === 0 && !r.rib, 'undo walks all the way back to an empty loop');

  mark('height/spread');
  /* ---- height and spread: the two chambers the voicing hangs on ---- */
  r = await ev(() => { const s = LAB.synapse, H = s.engine.Harmony, out = {};
    const c = s.neurons.find(n => n.deg === 0).chord;
    out.oct0 = s.oct; out.inv0 = s.inv;
    out.v0 = H.voice(c, 0, 0).notes.slice();
    s.press('height');
    out.cells = s.hotIds().filter(i => /^oct:/.test(i)).sort().join(' ');
    s.press('oct:1'); out.oct1 = s.oct; out.v1 = H.voice(c, s.oct, s.inv).notes.slice();
    s.press('oct:-2'); out.octMin = s.oct;
    s.press('oct:2');  out.octMax = s.oct;
    s.press('oct:0');  s.press('close');
    s.press('spread');
    out.spreads = s.hotIds().filter(i => /^inv:/.test(i)).length;
    s.press('inv:1'); out.inv1 = s.inv; out.i1 = H.voice(c, 0, 1).notes.slice();
    s.press('inv:2'); out.invMax = s.inv;
    s.press('inv:0'); out.invMin = s.inv;
    s.press('close');
    return out; });
  t(r.oct0 === 0 && r.inv0 === 0, 'the room opens at the middle octave, root position');
  t(r.cells === 'oct:-1 oct:-2 oct:0 oct:1 oct:2', 'height lays out the app’s five octaves — ' + r.cells);
  t(String(r.v1) === String(r.v0.map(n => n + 12)), 'the one above the middle lifts the whole chord an octave — ' + r.v0 + ' to ' + r.v1);
  t(r.octMin === -2 && r.octMax === 2, 'and they stop where the app stops them — ' + r.octMin + ' to ' + r.octMax);
  t(r.spreads === 3 && r.invMin === 0 && r.invMax === 2, 'spread is the app’s three voicings — ' + r.spreads);
  t(String(r.i1) !== String(r.v0), 'a spread re-stacks the chord — ' + r.v0 + ' to ' + r.i1);
  t(String(r.i1.map(n=>((n%12)+12)%12).sort()) === String(r.v0.map(n=>((n%12)+12)%12).sort()),
    'without changing a single note of it — ' + r.i1.map(n=>((n%12)+12)%12).sort().join(' '));

  /* they reach the sound, not only the number */
  r = await ev(async () => { const s = LAB.synapse;
    s.press('height'); s.press('oct:1'); s.press('close');
    s.hold(s.neurons.find(n => n.deg === 0));
    await new Promise(r => setTimeout(r, 200));
    const hi = s.ringing.notes.slice();
    s.letGo();
    s.press('height'); s.press('oct:-1'); s.press('close');
    s.hold(s.neurons.find(n => n.deg === 0));
    await new Promise(r => setTimeout(r, 200));
    const lo = s.ringing.notes.slice();
    s.letGo();
    s.press('height'); s.press('oct:0'); s.press('close');
    return { hi, lo }; });
  t(r.hi[0] - r.lo[0] === 24, 'and a chord held two octaves apart really is two octaves apart — ' + r.lo[0] + ' and ' + r.hi[0]);

  mark('filter');
  /* ---- the filter: a picture on the chain, a pad in its chamber ----
     The little disc on the chain used to be draggable, which meant you
     could set a cutoff and a resonance inside four centimetres and
     never see the big one. It is a picture and a door now. */
  const before = await ev(() => ({ ...LAB.synapse.engine.Synth.filt }));
  const little = await screenAt('filter');
  t(little && little.on === 'chain', 'the filter organelle is on the chain with the rest');
  await page.mouse.move(little.x, little.y); await settle(700);
  await page.mouse.down(); await settle(500);
  await page.mouse.move(little.x + 28, little.y - 18); await settle(600);
  await page.mouse.up(); await settle(700);
  const smudged = await ev(() => ({ ...LAB.synapse.engine.Synth.filt }));
  t(smudged.x === before.x && smudged.y === before.y,
    'dragging across the little one does not set the filter — still '
    + smudged.x.toFixed(2) + ',' + smudged.y.toFixed(2));

  await clickAt('filter');
  t(await ev(() => LAB.synapse.chamber === 'filter'),
    'touching it opens the big pad instead — ' + await ev(() => LAB.synapse.chamber));

  /* the pad itself: the app's round XY, pressed and dragged */
  const start = await screenAt('pad', .25, .25);       /* top left */
  const mid = await screenAt('pad', .5, .5);
  const corner = await screenAt('pad', .8, .8);        /* bottom right */
  t(start && start.on === 'chamber', 'and the pad is in the chamber, not on the chain');
  await page.mouse.move(start.x, start.y); await settle(600);
  await page.mouse.down(); await settle(600);
  const grabbed = await ev(() => ({ ...LAB.synapse.engine.Synth.filt }));
  t(grabbed.x < .25 && grabbed.y > .75,
    'pressing its top left corner shuts the filter and opens the resonance — '
    + grabbed.x.toFixed(2) + ',' + grabbed.y.toFixed(2));
  await page.mouse.move(mid.x, mid.y); await settle(700);
  const middling = await ev(() => ({ ...LAB.synapse.engine.Synth.filt }));
  t(Math.abs(middling.x - .5) < .06 && Math.abs(middling.y - .5) < .06,
    'the middle of it is the middle of both — ' + middling.x.toFixed(2) + ',' + middling.y.toFixed(2));
  await page.mouse.move(corner.x, corner.y); await settle(700);
  const dragged = await ev(() => ({ ...LAB.synapse.engine.Synth.filt }));
  t(dragged.x > .75 && dragged.y < .25,
    'and it follows the pointer the whole way across — ' + dragged.x.toFixed(2) + ',' + dragged.y.toFixed(2));
  t(dragged.x !== before.x || dragged.y !== before.y, 'which is a real move from where it started');
  await page.mouse.up(); await settle(600);
  const away = await screenAt('pad', .25, .5);
  await page.mouse.move(away.x, away.y); await settle(700);
  const let_go = await ev(() => ({ ...LAB.synapse.engine.Synth.filt }));
  t(Math.abs(let_go.x - dragged.x) < 1e-6 && Math.abs(let_go.y - dragged.y) < 1e-6,
    'letting go leaves it where you left it, rather than following the ray about — '
    + let_go.x.toFixed(2) + ',' + let_go.y.toFixed(2));
  /* a drag that happens to finish over something pressable must not
     press it — here, off the pad and onto the bead that closes the
     chamber you are working in */
  const closeSpot = await screenAt('close');
  await page.mouse.move(mid.x, mid.y); await settle(600);
  await page.mouse.down(); await settle(600);
  await page.mouse.move(closeSpot.x, closeSpot.y); await settle(700);
  await page.mouse.up(); await settle(700);
  t(await ev(() => LAB.synapse.chamber === 'filter'),
    'a drag that ends over the close bead does not close the chamber — '
    + await ev(() => LAB.synapse.chamber));
  await ev(() => LAB.synapse.closeChamber());
  await settle(500);

  mark('the store');
  /* ---- what the room remembers ----
     The room is served from the same origin as the 2D app, so the two
     share one localStorage. The room writes the app's key, in the app's
     shape, so that a loop woven in here is in the app when you open it. */
  await ev(() => { const s = LAB.synapse;
    s.openChamber('weave');
    for (let i = 0; i < 200 && s.undoDepth(); i++) s.press('undo');
    s.closeChamber();
    s.weaving = true;
    s.hold(s.neurons.find(n => n.deg === 0)); s.setBend(4); s.letGo();
    s.hold(s.neurons.find(n => n.deg === 3)); s.letGo();
    s.weaving = false;
    s.press('key'); s.press('key:9'); s.press('mood:minor'); s.press('close');
    s.press('height'); s.press('oct:1'); s.press('close');
    s.press('voice'); s.press('voice:7'); s.press('close');
  });
  await settle(900);
  const store = await ev(() => {
    const raw = localStorage.getItem('synapse');
    return { raw, d: JSON.parse(raw || 'null') };
  });
  t(store.d, 'the room writes to the app\u2019s own key in localStorage');
  t(store.d && String(Object.keys(store.d).sort()) ===
      String(['arpx','beat','bpm','filter','inv','key','mix','mode','oct','pulse','rot','steps','voice'].sort()),
    'with exactly the fields the app writes, and no others — ' + (store.d ? Object.keys(store.d).join(' ') : ''));
  t(store.d && store.d.key === 9 && store.d.mode === 'minor' && store.d.oct === 1 && store.d.voice === 7,
    'carrying the key, the mood, the height and the voice — '
    + (store.d ? [store.d.key, store.d.mode, store.d.oct, store.d.voice].join(' ') : ''));
  t(store.d && store.d.steps.length === 2 && store.d.steps[0].deg === 0 && store.d.steps[0].bead === 4,
    'and the loop with the bend each chord was let go on — '
    + (store.d ? JSON.stringify(store.d.steps) : ''));

  /* reading it back: the room is rebuilt from the string alone */
  const roundTrip = await ev(d => {
    const s = LAB.synapse;
    /* put the room somewhere else entirely, then load the saved state */
    s.press('key'); s.press('key:7'); s.press('mood:major'); s.press('close');
    s.press('height'); s.press('oct:-2'); s.press('close');
    const away = { key: s.key, mode: s.mode, oct: s.oct, steps: s.steps.length };
    localStorage.setItem('synapse', d);
    s.loadSaved();
    return { away, key: s.key, mode: s.mode, oct: s.oct,
             voice: s.engine.Synth.voice, steps: s.steps };
  }, store.raw);
  t(roundTrip.away.key === 7 && roundTrip.away.oct === -2, 'moving the room off that state really moved it');
  t(roundTrip.key === 9 && roundTrip.mode === 'minor' && roundTrip.oct === 1 && roundTrip.voice === 7,
    'and loading the string puts it all back — '
    + [roundTrip.key, roundTrip.mode, roundTrip.oct, roundTrip.voice].join(' '));
  t(roundTrip.steps.length === 2 && roundTrip.steps[0].bead === 4,
    'the loop included — ' + JSON.stringify(roundTrip.steps));

  /* a store that has been mangled must not be able to break the room */
  const junk = await ev(() => {
    const s = LAB.synapse;
    localStorage.setItem('synapse', JSON.stringify({
      steps: [{ deg: 99, bead: 400, bars: 1e9 }, null, { deg: 2, bars: -5 }],
      key: 'G', mode: 'dorian', oct: 77, inv: -3, bpm: 1e6,
      voice: 999, pulse: 999, arpx: { rate: -1, octs: 40 },
      mix: { reverb: 5 }, beat: { grid: 'nope', swing: 9 }
    }));
    s.loadSaved();
    const a = s.transport.arp;
    return { key: s.key, mode: s.mode, oct: s.oct, inv: s.inv, bpm: a.bpm,
             voice: s.engine.Synth.voice, pulse: a.mode, rate: a.rate, octs: a.octs,
             reverb: s.engine.Synth.mix.reverb, swing: s.transport.beat.swing,
             degs: s.steps.map(x => x.deg), beads: s.steps.map(x => x.bead),
             bars: s.steps.map(x => x.bars) };
  });
  t(junk.key >= 0 && junk.key <= 11 && (junk.mode === 'major' || junk.mode === 'minor'),
    'a mangled store cannot put the room in a key that does not exist — ' + junk.key + ' ' + junk.mode);
  t(junk.oct >= -2 && junk.oct <= 2 && junk.inv >= 0 && junk.inv <= 2 &&
    junk.bpm <= 180 && junk.voice <= 17 && junk.pulse <= 13 && junk.rate >= 0 &&
    junk.octs <= 4 && junk.reverb <= 1 && junk.swing <= 1,
    'nor past any of the app\u2019s limits — oct ' + junk.oct + ', bpm ' + junk.bpm
    + ', voice ' + junk.voice + ', reverb ' + junk.reverb);
  t(String(junk.degs) === '2' && String(junk.bars) === '0.25',
    'and a step it cannot read is dropped rather than kept — ' + JSON.stringify(junk.degs));

  await ev(() => { localStorage.removeItem('synapse');
    const s = LAB.synapse;
    s.openChamber('weave');
    for (let i = 0; i < 200 && s.undoDepth(); i++) s.press('undo');
    s.closeChamber(); });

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
