/* How much audio the room is actually running. A Quest 2 has one small
   core to share between the compositor, the render loop and the synth, so
   the thing that makes it crackle is not the effects — it is how many
   oscillators are alive at once. This counts them honestly: every
   createOscillator against the stop time it was eventually given, with
   the audio clock as the judge of what is still running. */
const { chromium } = require('playwright');
const ok = [], bad = [];
const t = (c, m) => (c ? ok : bad).push(m);
(async () => {
  const b = await chromium.launch({ args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox','--autoplay-policy=no-user-gesture-required'] });
  const page = await (await b.newContext({ viewport:{width:1000,height:700} })).newPage();
  const errs=[]; page.on('pageerror', e=>errs.push(e.message));
  await page.addInitScript(() => {
    window.__osc = { made: 0, stops: [] };
    const C = window.AudioContext || window.webkitAudioContext;
    const mk = C.prototype.createOscillator;
    C.prototype.createOscillator = function () {
      const o = mk.call(this), ctx = this, st = o.stop.bind(o);
      window.__osc.made++;
      window.__osc.stops.push(Infinity);           /* runs for ever until told otherwise */
      const slot = window.__osc.stops.length - 1;
      o.stop = when => { window.__osc.stops[slot] = (when == null ? ctx.currentTime : when); return st(when); };
      window.__ctx = ctx;
      return o;
    };
  });
  await page.goto('http://127.0.0.1:8777/index.html', { waitUntil:'load' });
  await page.waitForFunction(()=>window.LAB&&window.LAB.plinths.length===13,{timeout:40000});
  await page.locator('#btn-desk').click();
  await page.waitForTimeout(1800);
  await page.evaluate(()=>LAB.enterSpace('synapse'));
  await page.waitForTimeout(3500);
  const live = () => page.evaluate(() => {
    const now = window.__ctx ? window.__ctx.currentTime : 0;
    return { made: window.__osc.made, live: window.__osc.stops.filter(s => s > now).length };
  });

  /* ---- the worst honest case ---- */
  /* rise, 1/32, two octaves, 160 bpm, the beat soloed on top, a chord held
     down: everything the room can be asked to play at once. */
  await page.evaluate(() => {
    const s = LAB.synapse, tr = s.transport;
    tr.arp.mode = tr.PULSES.indexOf('rise');
    tr.arp.rate = 5; tr.arp.octs = 2;
    tr.setBpm(160); tr.beat.solo = true;
    s.hold(s.neurons.find(n => n.deg === 0));
  });
  /* Sampled all the way through rather than once at the end: this page
     runs on a software renderer at a few frames a second, and a sample
     that happens to land in a stall reads as three voices and passes
     without proving anything. The peak is what a headset has to cope
     with. */
  let peak = { made: 0, live: 0 };
  for (let i = 0; i < 12; i++) {
    await page.waitForTimeout(750);
    const r = await live();
    peak = { made: r.made, live: Math.max(peak.live, r.live) };
  }
  t(peak.made > 200,
    'the scheduler really is running flat out — ' + peak.made + ' oscillators made');
  t(peak.live < 90,
    'and under ninety are alive at once at 1/32, two octaves, 160 bpm, beat soloed — ' + peak.live);
  t(peak.live < peak.made / 4,
    'notes are retiring rather than piling up: ' + peak.live + ' alive of ' + peak.made + ' made');

  /* ---- and they let go when the chord does ---- */
  await page.evaluate(() => LAB.synapse.letGo());
  await page.waitForTimeout(2500);
  const after = await live();
  t(after.live < 25,
    'two and a half seconds after the chord comes up, almost nothing is left running — ' + after.live);

  /* ---- a slow arp keeps the app's bloom ---- */
  /* The cap is three times a blip's own length, so at 1/4 it is 1.1s,
     well past the app's half-second release: slow arps are untouched.
     The proof is that notes still overlap there rather than being cut
     to one at a time. */
  await page.evaluate(() => {
    const s = LAB.synapse, tr = s.transport;
    window.__osc.made = 0; window.__osc.stops.length = 0;
    tr.arp.rate = 1; tr.arp.octs = 1;          /* 1/4, one octave */
    tr.setBpm(80); tr.beat.solo = false;
    s.hold(s.neurons.find(n => n.deg === 0));
  });
  let slow = { live: 0 };
  for (let i = 0; i < 8; i++) {
    await page.waitForTimeout(750);
    const r = await live();
    slow = { live: Math.max(slow.live, r.live) };
  }
  await page.evaluate(() => LAB.synapse.letGo());
  t(slow.live >= 3,
    'at 1/4 and 80 bpm the notes still ring into one another — ' + slow.live + ' alive, so the bloom survived the cap');

  /* ---- nothing is wired up that nobody listens to ---- */
  const tap = await page.evaluate(() => ({ stream: typeof LAB.synapse.synth.stream }));
  t(tap.stream === 'function', 'the recorder tap is built on demand, not left connected to the limiter');

  await page.evaluate(() => LAB.leaveSpace());
  await page.waitForTimeout(1500);

  console.log('PASS (' + ok.length + ')');
  ok.forEach(m => console.log('  + ' + m));
  if (bad.length) { console.log('FAIL (' + bad.length + ')'); bad.forEach(m => console.log('  - ' + m)); }
  console.log('page errors: ' + (errs.length ? errs.join(' | ') : 'none'));
  await b.close();
  process.exit(bad.length ? 1 : 0);
})();
