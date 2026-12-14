/* The four drop zones: dragging a line into one, pulling it back up, and
 * the two file doors on each.
 *
 *   node tools/test-slots.js
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.PORT || 8777);
const URL = `http://127.0.0.1:${PORT}/index.html`;

let pass = 0, fail = 0;
const ok = (b, w) => { if (b) { pass++; console.log('  ok   ' + w); } else { fail++; console.log('  FAIL ' + w); } };
const eq = (a, b, w) => ok(a === b, w + (a === b ? '' : `  (got ${JSON.stringify(a)}, wanted ${JSON.stringify(b)})`));

/* the helpers the page gets, so a test can aim a real ray at a real pixel */
const HELPERS = () => {
  const L = window.LAB, THREE = L.THREE;
  window.__aim = (face, cu, cv, px, py) => {
    const W = face.pick.geometry.parameters.width, H = face.pick.geometry.parameters.height;
    const p = face.pick.localToWorld(new THREE.Vector3((cu / px - 0.5) * W, (0.5 - cv / py) * H, 0));
    const eye = L.camera.getWorldPosition(new THREE.Vector3());
    const ray = new THREE.Raycaster();
    ray.set(eye, p.clone().sub(eye).normalize());
    return ray;
  };
  window.__slotBox = i => ({ x: 22 + (i % 2) * 400, y: 62 + ((i / 2) | 0) * 320, w: 376, h: 296 });
  window.__rackAim = (i, dx = 0.5, dy = 0.5) => {
    const b = window.__slotBox(i);
    return window.__aim(L.space.surfaces.rack, b.x + b.w * dx, b.y + b.h * dy, 820, 700);
  };
  /* a whole drag: press on the roll, move to a slot, let go */
  window.__dragInto = i => {
    const s = L.space;
    const roll = s.surfaces.roll;
    const start = window.__aim(roll, 1024, 240, 2048, 480);
    const took = s.grabConsole(roll.pick, start);
    s.aim(window.__rackAim(i));
    const over = s.surfaces.rack;
    s.releaseConsole();
    return took;
  };
  window.__press = (i, dx, dy) => {
    const s = L.space;
    const ray = window.__rackAim(i, dx, dy);
    s.update(0, 0.016, s.surfaces.rack.pick, ray);
    s.grabConsole(s.surfaces.rack.pick, ray);
    s.releaseConsole();
    s.surfaces.rack.pick.userData.onSelect();
  };
};

const sig = () => {
  const p = window.LAB.space.pattern;
  return p.length + ':' + p.map(s => (s.a ? s.p + (s.x ? 'A' : '') : '.')).join(',');
};

(async () => {
  const browser = await chromium.launch({ args: ['--no-sandbox'] });
  const ctx = await browser.newContext({ acceptDownloads: true });
  const pg = await ctx.newPage();
  const errs = [];
  pg.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
  pg.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });

  const downloads = [];
  pg.on('download', d => downloads.push(d));

  try {
    await pg.goto(URL, { waitUntil: 'networkidle' });
    await pg.evaluate(() => { try { localStorage.removeItem('b303slots'); } catch (e) {} });
    await pg.reload({ waitUntil: 'networkidle' });
    await pg.click('#btn-desk');
    await pg.evaluate(() => { LAB.enterSpace('roll'); });
    await pg.waitForTimeout(1600);
    await pg.evaluate(HELPERS);

    console.log('\nthe rack is there');
    const there = await pg.evaluate(() => {
      const s = LAB.space;
      return {
        surface: !!s.surfaces.rack,
        pointable: LAB.interactive.includes(s.surfaces.rack.pick),
        hasBar: LAB.interactive.includes(s.surfaces.rack.mv.pick),
        empty: s.slots.filter(Boolean).length,
      };
    });
    ok(there.surface, 'a fourth surface, under the bar');
    ok(there.pointable, 'you can point at it');
    ok(there.hasBar, 'and it wears a white bar like the rest');
    eq(there.empty, 0, 'with nothing in it to start');

    console.log('\ndragging a line into one');
    const keyA = await pg.evaluate(() => { LAB.space.generate(true); return LAB.space.snapshot().key; });
    const sigA = await pg.evaluate(sig);
    const took = await pg.evaluate(() => window.__dragInto(0));
    ok(took, 'the roll gives up its line when you press it');
    await pg.waitForTimeout(200);
    const held = await pg.evaluate(() => {
      const sl = LAB.space.slots[0];
      return sl ? { key: sl.key, bars: sl.bars, bpm: Math.round(sl.bpm), kind: sl.kind } : null;
    });
    ok(!!held, 'and slot 1 is holding something');
    eq(held.key, keyA, 'the take that was on the roll — key ' + keyA);
    eq(held.kind, 'seed', 'kept as a key and its faders, not as notes');
    eq(held.bars, 4, 'four bars of it');

    const others = await pg.evaluate(() => LAB.space.slots.filter(Boolean).length);
    eq(others, 1, 'and the other three are untouched');

    console.log('\npulling it back up');
    const keyB = await pg.evaluate(() => { LAB.space.generate(true); return LAB.space.snapshot().key; });
    ok(keyB !== keyA, 'generate rolls a different take — ' + keyB);
    const sigB = await pg.evaluate(sig);
    ok(sigB !== sigA, 'and a different line');
    await pg.evaluate(() => window.__press(0));
    await pg.waitForTimeout(250);
    const backKey = await pg.evaluate(() => LAB.space.snapshot().key);
    const backSig = await pg.evaluate(sig);
    eq(backKey, keyA, 'tapping the slot brings the first one back');
    eq(backSig, sigA, 'note for note, accent for accent');

    console.log('\nit survives the browser being shut');
    await pg.reload({ waitUntil: 'networkidle' });
    await pg.click('#btn-desk');
    await pg.evaluate(() => { LAB.enterSpace('roll'); });
    await pg.waitForTimeout(1600);
    await pg.evaluate(HELPERS);
    const kept = await pg.evaluate(() => {
      const sl = LAB.space.slots[0];
      return sl ? sl.key : null;
    });
    eq(kept, keyA, 'slot 1 still holds it after a reload');
    await pg.evaluate(() => window.__press(0));
    await pg.waitForTimeout(250);
    eq(await pg.evaluate(sig), sigA, 'and it still plays the same line');

    console.log('\nsaving a file');
    await pg.evaluate(() => window.__press(0, 0.19, 0.87));      /* SAVE */
    await pg.waitForTimeout(900);
    ok(downloads.length === 1, 'pressing SAVE writes a file — ' + downloads.length);
    const dl = downloads[0];
    const name = dl.suggestedFilename();
    ok(/^bassliner-\d+bpm-\d+bar-[\dT]+\.mid$/.test(name), 'named so you can find it again — ' + name);
    const tmp = path.join(require('os').tmpdir(), 'slot-' + Date.now() + '.mid');
    await dl.saveAs(tmp);
    const bytes = fs.readFileSync(tmp);
    ok(bytes.length > 60, 'with a file in it — ' + bytes.length + ' bytes');
    eq(String.fromCharCode(...bytes.slice(0, 4)), 'MThd', 'and it is a MIDI file');

    /* and it is the same line */
    const readBack = await pg.evaluate(async (b64) => {
      const bin = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
      const M = await import('./bass-midi.js');
      const r = M.read(bin);
      return r.steps.map(s => (s.a ? s.p + (s.x ? 'A' : '') : '.')).join(',');
    }, bytes.toString('base64'));
    eq(readBack, sigA.split(':')[1], 'holding the line that was in the slot');

    console.log('\nopening one');
    const made = await pg.evaluate(async () => {
      const M = await import('./bass-midi.js');
      const steps = [];
      for (let i = 0; i < 16; i++) {
        steps.push(i % 3 === 0 ? { a: 1, p: 36 + (i % 5) * 2, x: i % 6 === 0, s: false }
                               : { a: 0, p: 0, x: false, s: false });
      }
      const bytes = M.write(steps, { bpm: 148 });
      window.__file = { name: 'from-the-headset.mid', bytes };
      return steps.filter(s => s.a).length;
    });
    eq(made, 6, 'a six-note file to bring in');

    /* The picker itself is the browser's, so the test hands the file
       straight to the half that reads it — the same call the picker makes
       when somebody has chosen one. */
    await pg.evaluate(() => LAB.space.openFileInto(1, window.__file));
    await pg.waitForTimeout(400);
    const slot2 = await pg.evaluate(() => {
      const sl = LAB.space.slots[1];
      return sl ? { kind: sl.kind, bpm: Math.round(sl.bpm), bars: sl.bars, n: sl.steps.filter(s => s.a).length, name: sl.name } : null;
    });
    ok(!!slot2, 'slot 2 takes the file');
    eq(slot2.kind, 'file', 'and knows it came from one');
    eq(slot2.n, 6, 'with its six notes');
    eq(slot2.bpm, 148, 'at the tempo the file was written at');
    eq(slot2.name, 'from-the-headset', 'under the name of the file');

    await pg.evaluate(() => window.__press(1));
    await pg.waitForTimeout(300);
    const played = await pg.evaluate(() => {
      const p = LAB.space.pattern;
      return { n: p.filter(s => s.a).length, first: p.findIndex(s => s.a), pitch: (p.find(s => s.a) || {}).p };
    });
    eq(played.n, 6, 'pulling it up puts those six notes in the instrument');
    eq(played.first, 0, 'starting where the file starts');
    eq(played.pitch, 36, 'at the pitch the file wrote');

    console.log('\nand the faders still work on it');
    const live = await pg.evaluate(() => {
      const s = LAB.space;
      const before = s.pattern.filter(x => x.a).length;
      s.setParam('notes', 0.05);
      const thin = s.pattern.filter(x => x.a).length;
      s.setParam('notes', 1);
      const fat = s.pattern.filter(x => x.a).length;
      return { before, thin, fat };
    });
    ok(live.thin < live.before, 'NOTES thins an imported line — ' + live.before + ' to ' + live.thin);
    ok(live.fat > live.before, 'and fills it out — up to ' + live.fat);

    /* ---- a slot holds a LINE, not a desk --------------------------- */
    console.log('\na slot keeps the line and leaves the desk alone');
    const desk = await pg.evaluate(() => {
      const s = LAB.space, E = s.Bass;
      /* put the desk in a state nobody would want overwritten */
      E.MUTE.del = true; E.MUTE.rev = true; E.MUTE.kick = false;
      for (const c of E.CHANNELS) E.SOLO[c] = false;
      E.P.cutoff = 0.25; E.setWave('sawtooth'); E.apply();
      const skyWas = s.sky.mode;

      /* drop a take that is carrying a whole desk with it */
      s.dropInto(2, {
        key: 987654, root: 45, scale: 0, bars: 4, bpm: 128, when: Date.now(),
        p: { notes: .7, accents: .4, slides: .3, octave: .2, variation: .5, bars: .5, tempo: 128,
             cutoff: .95, reso: .8, delsend: .7, revsend: .7, volume: .9, kickvol: .8 },
        wave: 'square', quirks: false,
        mute: { del: false, rev: false, kick: true }, solo: { bass: true }, sky: (skyWas + 1) % 3,
      });
      const held = Object.keys(s.slots[2]).filter(k => k[0] !== '_').sort().join(',');
      const heldP = Object.keys(s.slots[2].p).sort().join(',');

      s.recall(2);
      return { held, heldP, skyWas,
               after: { del: E.MUTE.del, rev: E.MUTE.rev, kick: E.MUTE.kick,
                        solo: E.CHANNELS.filter(c => E.SOLO[c]).join(''),
                        cutoff: +E.P.cutoff.toFixed(3), wave: E.waveType, sky: s.sky.mode },
               notes: s.pattern.filter(x => x.a).length };
    });
    eq(desk.heldP, 'accents,bars,notes,octave,slides,tempo,variation',
       'only the faders that change the notes are kept');
    ok(!/mute|solo|wave|quirks|sky/.test(desk.held),
       'no mixer, no synth and no weather in the slot — ' + desk.held);
    ok(desk.after.del === true && desk.after.rev === true,
       'recalling it does NOT switch the delay or the reverb on');
    ok(desk.after.kick === false && desk.after.solo === '',
       'and leaves the mutes and solos where they were');
    ok(desk.after.cutoff === 0.25 && desk.after.wave === 'sawtooth',
       'and the filter and the waveform — ' + desk.after.cutoff + ' ' + desk.after.wave);
    eq(desk.after.sky, desk.skyWas, 'and the weather');
    ok(desk.notes > 0, 'while the line itself came up — ' + desk.notes + ' notes');

    /* ---- solo-safe sends, and the key that clears every solo -------- */
    console.log('\nthe sends survive somebody else’s solo');
    const solo = await pg.evaluate(() => {
      const s = LAB.space, E = s.Bass;
      for (const c of E.CHANNELS) E.SOLO[c] = false;
      E.MUTE.del = false; E.MUTE.rev = false; E.apply();
      E.SOLO.kick = true; E.apply();
      const onKick = { del: E.aud('del'), rev: E.aud('rev'), bass: E.aud('bass') };
      E.SOLO.kick = false; E.SOLO.del = true; E.apply();
      const onDel = { del: E.aud('del'), bass: E.aud('bass') };
      E.SOLO.bass = true; E.SOLO.hat = true;
      s.openPage('MIXER');
      const key = s.surfaces.panes.MIXER.hot.filter(r => r.id === 'soloclear');
      if (key[0]) key[0].act();
      const left = E.CHANNELS.filter(c => E.SOLO[c]);
      s.closePage('MIXER');
      s.clearSlot(2);                 /* put the rack back as it was */
      return { onKick, onDel, key: key.length, left };
    });
    ok(solo.onKick.del && solo.onKick.rev,
       'soloing the kick leaves the delay and the reverb up');
    ok(!solo.onKick.bass, 'while the bass does go quiet, which is what a solo is');
    ok(solo.onDel.del && !solo.onDel.bass, 'and soloing the delay still gives you the wet alone');
    eq(solo.key, 1, 'the mixer has a CLEAR SOLO key');
    eq(solo.left.length, 0, 'and it clears every one of them');

    console.log('\nclearing one');
    await pg.evaluate(() => window.__press(0, 0.91, 0.87));      /* the × */
    await pg.waitForTimeout(250);
    const cleared = await pg.evaluate(() => LAB.space.slots.map(s => (s ? 1 : 0)).join(''));
    eq(cleared, '0100', 'the × empties that slot and leaves the others');

    console.log('\nand nothing of this is in the way when you leave');
    await pg.evaluate(() => { LAB.leaveSpace(); });
    /* the veil runs on frames, and a software renderer is slow to draw them */
    await pg.waitForFunction(() => !LAB.inSpace, null, { timeout: 8000 }).catch(() => {});
    const gone = await pg.evaluate(() => ({
      inSpace: LAB.inSpace,
      armed: LAB.interactive.filter(o => o.name && o.name.indexOf('rack') === 0).length,
    }));
    ok(!gone.inSpace, 'the room takes you back out');
  } finally {
    await browser.close();
  }

  console.log('\npage errors: ' + (errs.length ? '\n  ' + errs.join('\n  ') : 'none'));
  console.log('\n' + (fail ? `FAIL  ${pass} passed, ${fail} failed` : `PASS  ${pass} assertions`) + '\n');
  process.exit(fail || errs.length ? 1 : 0);
})();
