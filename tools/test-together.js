/* Two browsers, one room.
 *
 * The relay is tested on its own in server/test-relay.js. This is the other
 * half: two real pages, each holding its own invite, standing in the same
 * space — seeing each other's bodies, hearing each other, and playing the
 * same line off the same key.
 *
 *   node tools/test-together.js
 */
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const STORE = path.join(ROOT, 'server', 'invites.json');
const KEEP = STORE + '.kept-by-test';
const RELAY = 8793;
const PAGE = Number(process.env.PORT || 8777);

const A = 'AAAABBBBCCCCDDDDEEEE';
const B = 'ZZZZYYYYXXXXWWWWVVVV';

let pass = 0, fail = 0;
const ok = (b, w) => { if (b) { pass++; console.log('  ok   ' + w); } else { fail++; console.log('  FAIL ' + w); } };
const eq = (a, b, w) => ok(a === b, w + (a === b ? '' : `  (got ${JSON.stringify(a)}, wanted ${JSON.stringify(b)})`));
const near = (a, b, tol, w) => ok(Math.abs(a - b) <= tol, w + (Math.abs(a - b) <= tol ? '' : `  (got ${a}, wanted ~${b})`));
const wait = ms => new Promise(r => setTimeout(r, ms));

const linkFor = code =>
  `http://127.0.0.1:${PAGE}/index.html#join=` +
  Buffer.from(JSON.stringify({ h: '127.0.0.1:' + RELAY, c: code })).toString('base64')
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

/* wait until a page says yes, or give up */
async function until(p, fn, ms = 6000, step = 120, arg = undefined) {
  const t0 = Date.now();
  for (;;) {
    let v; try { v = await p.evaluate(fn, arg); } catch (e) { v = null; }
    if (v) return v;
    if (Date.now() - t0 > ms) return null;
    await wait(step);
  }
}

(async () => {
  if (fs.existsSync(STORE)) fs.renameSync(STORE, KEEP);
  fs.writeFileSync(STORE, JSON.stringify({
    host: '127.0.0.1:' + RELAY,
    invites: [
      { name: 'Dave', code: A, made: '2026-01-01T00:00:00Z', used: 0, last: null, revoked: false },
      { name: 'Mo', code: B, made: '2026-01-01T00:00:00Z', used: 0, last: null, revoked: false },
    ],
  }, null, 2), { mode: 0o600 });

  const srv = spawn(process.execPath, ['relay.js', 'serve', '--dev'],
    { cwd: path.join(ROOT, 'server'), env: { ...process.env, PORT: String(RELAY) }, stdio: ['ignore', 'pipe', 'pipe'] });
  let srvOut = '';
  srv.stdout.on('data', d => { srvOut += d; });
  srv.stderr.on('data', d => { srvOut += d; });
  await wait(800);

  const browser = await chromium.launch({
    args: [
      '--no-sandbox',
      '--use-fake-device-for-media-stream',     /* a tone instead of a microphone */
      '--use-fake-ui-for-media-stream',         /* and no permission dialog */
      '--autoplay-policy=no-user-gesture-required',
      /* Two pages at once, and the one in the background is the one being
         watched. Without these its animation frame is throttled and its
         copy of the other person never catches up — which looks exactly
         like a sync bug and is not one. */
      '--disable-background-timer-throttling',
      '--disable-renderer-backgrounding',
      '--disable-backgrounding-occluded-windows',
    ],
  });

  const errs = [];
  const open = async (url, label) => {
    const ctx = await browser.newContext({ permissions: ['microphone'] });
    const p = await ctx.newPage();
    p.on('pageerror', e => errs.push(label + ' PAGEERROR ' + e.message));
    p.on('console', m => { if (m.type() === 'error') errs.push(label + ' CONSOLE ' + m.text()); });
    await p.goto(url, { waitUntil: 'networkidle' });
    return p;
  };

  let dave, mo;
  try {
    console.log('\nthe invite');
    dave = await open(linkFor(A), 'dave');
    const inv = await dave.evaluate(() => ({
      live: LAB.company.live,
      host: LAB.company.invite && LAB.company.invite.host,
      hash: location.hash,
      kept: !!localStorage.getItem('vrlab:join'),
    }));
    ok(inv.live, 'a link turns the room into a place with other people in it');
    eq(inv.host, '127.0.0.1:' + RELAY, 'and it knows where to go');
    eq(inv.hash, '', 'the code is taken out of the address bar');
    ok(inv.kept, 'and kept in this browser instead');

    ok(!!(await until(dave, () => LAB.company.status === 'in')), 'the relay lets him in');

    console.log('\nthe second person');
    mo = await open(linkFor(B), 'mo');
    ok(!!(await until(mo, () => LAB.company.status === 'in')), 'and her');
    const greeting = await until(mo, () => {
      const el = document.getElementById('t-who');
      return el && el.classList.contains('on') && /Dave/.test(el.textContent) ? el.textContent : null;
    }, 6000);
    ok(!!greeting, 'and the way in tells her who is already inside — "' + (greeting || '') + '"');
    ok(!!(await until(dave, () => LAB.company.peers === 1)), 'Dave can see somebody arrived');
    const names = await dave.evaluate(() => LAB.company.names());
    eq(names[0], 'Mo', 'by the name on her invite');
    ok(!!(await until(mo, () => LAB.company.peers === 1)), 'and she can see him');

    console.log('\na body in the room');
    const built = await dave.evaluate(() => {
      const g = LAB.scene.getObjectByName('visitors');
      return { group: !!g, bodies: g ? g.children.length : 0 };
    });
    ok(built.group, 'the room has somewhere to put visitors');
    eq(built.bodies, 1, 'with one in it');

    /* Put Mo somewhere specific and watch Dave's copy of her walk over to
       it. Her body is eased rather than placed, so this waits for it to
       arrive instead of guessing how long that takes — a page in the
       background here runs at about nine frames a second, where a headset
       runs at seventy-two. */
    await mo.evaluate(() => { LAB.look(1.4, 1.66, -2.2, 0, 1.3, 0); });
    const head = () => {
      const g = LAB.scene.getObjectByName('visitors');
      const b = g && g.children[0];
      const h = b && b.children[0];
      if (!h) return null;
      const w = new LAB.THREE.Vector3();
      h.getWorldPosition(w);
      return { x: +w.x.toFixed(3), y: +w.y.toFixed(3), z: +w.z.toFixed(3) };
    };
    const seen = await until(dave, () => {
      const g = LAB.scene.getObjectByName('visitors');
      const b = g && g.children[0];
      const h = b && b.children[0];
      if (!h) return null;
      const w = new LAB.THREE.Vector3();
      h.getWorldPosition(w);
      const at = { x: +w.x.toFixed(3), y: +w.y.toFixed(3), z: +w.z.toFixed(3) };
      return Math.abs(at.x - 1.4) < 0.05 && Math.abs(at.y - 1.66) < 0.05 && Math.abs(at.z + 2.2) < 0.05 ? at : null;
    }, 8000);
    ok(!!seen, 'her head arrives where she is standing' + (seen ? ' — ' + [seen.x, seen.y, seen.z].join(', ') : ''));
    const stay = await dave.evaluate(head);
    near(stay.x, 1.4, 0.06, 'and stays there, left to right');
    near(stay.y, 1.66, 0.06, 'at her height');
    near(stay.z, -2.2, 0.06, 'and her distance');

    const tag = await dave.evaluate(() => {
      const g = LAB.scene.getObjectByName('visitors').children[0];
      const s = g.children.find(o => o.isSprite);
      return !!(s && s.material && s.material.map);
    });
    ok(tag, 'with her name written over it');
    const face = await dave.evaluate(() => {
      const g = LAB.scene.getObjectByName('visitors').children[0];
      let n = 0; g.traverse(o => { if (o.isMesh) n++; });
      return n;
    });
    ok(face > 20, 'and a face, hair and clothes on her — ' + face + ' pieces');
    if (process.env.SHOT) {
      await dave.evaluate(() => { document.getElementById('gate').style.display = 'none'; LAB.look(1.4, 1.62, -1.2, 1.4, 1.5, -2.2); });
      await wait(1500);
      await dave.screenshot({ path: process.env.SHOT });
    }

    console.log('\nthe same line');
    await dave.evaluate(() => LAB.enterSpace('roll'));
    await wait(1400);
    eq(await dave.evaluate(() => LAB.spaceId), 'roll', 'Dave walks into BASSLINER');
    ok(!!(await until(mo, () => LAB.company.peers === 0, 4000)),
       'and out of the room Mo is standing in, so she is on her own');

    await mo.evaluate(() => LAB.enterSpace('roll'));
    await wait(1600);
    ok(!!(await until(mo, () => LAB.company.peers === 1, 5000)), 'she follows him in');

    /* Dave rolls a new take; Mo should end up on the same one */
    const key = await dave.evaluate(() => { LAB.bass.generate(true); return LAB.bass.snapshot().key; });
    const got = await until(mo, k => (LAB.bass.snapshot().key === k ? 'yes' : null), 6000, 120, key);
    ok(!!got, 'his new take is her take too — key ' + key);

    const same = await Promise.all([dave, mo].map(p => p.evaluate(() => {
      const pat = LAB.bass.pattern;
      return pat.length + ':' + pat.map(s => (s.a ? 1 : 0) + '' + (s.x ? 1 : 0) + '' + (s.s ? 1 : 0) + (s.a || 0)).join('');
    })));
    ok(same[0] === same[1] && same[0].length > 10, 'and note for note it is the same line');

    /* a fader, not a roll: the dice must not change */
    await dave.evaluate(() => LAB.bass.setParam('tempo', 0.9));
    const bpm = await until(mo, () => {
      const t = LAB.bass.snapshot().p.tempo;
      return t > 180 ? Math.round(t) : null;
    }, 5000);
    ok(!!bpm, 'a fader he moves moves on her machine too — ' + bpm + ' bpm');
    eq(await mo.evaluate(() => LAB.bass.snapshot().key), key, 'without rolling the dice again');

    /* and the other way round */
    await mo.evaluate(() => LAB.bass.setParam('cutoff', 0.2));
    const cut = await until(dave, () => {
      const c = LAB.bass.snapshot().p.cutoff;
      return c < 400 ? Math.round(c) : null;
    }, 5000);
    ok(!!cut, 'and a fader she moves moves on his — cutoff ' + cut + 'Hz');

    const pages = await Promise.all([
      dave.evaluate(() => { LAB.bass.openPage('SYNTH'); return LAB.bass.page; }),
      mo.evaluate(() => LAB.bass.page),
    ]);
    await wait(600);
    eq(pages[0], 'SYNTH', 'he opens a page');
    eq(await mo.evaluate(() => LAB.bass.page), null, 'and it stays his own — a menu is not shared');

    console.log('\nthe same chord');
    await dave.evaluate(() => { LAB.leaveSpace(); });
    await mo.evaluate(() => { LAB.leaveSpace(); });
    await wait(1400);
    await dave.evaluate(() => { LAB.enterSpace('synapse'); });
    await mo.evaluate(() => { LAB.enterSpace('synapse'); });
    await wait(1800);
    ok(!!(await until(mo, () => LAB.company.peers === 1, 6000)), 'both of them walk into SYNAPSE');

    /* a real press on a real control, through the chamber, as a hand would */
    await dave.evaluate(() => {
      LAB.synapse.press('key', 0.5, 0.5);
      LAB.synapse.press('key:2', 0.5, 0.5);
      LAB.synapse.press('mood:minor', 0.5, 0.5);
    });
    const keyed = await until(mo, () => (LAB.synapse.key === 2 && LAB.synapse.mode === 'minor' ? 'yes' : null), 6000);
    ok(!!keyed, 'the key he changes is the key she is in — D minor');

    const chamber = await mo.evaluate(() => LAB.synapse.hotIds().includes('key:2'));
    ok(!chamber, 'and her chamber stayed shut: the change travelled, the menu did not');

    await mo.evaluate(() => { LAB.synapse.weaving = true; });
    const woven = await until(dave, () => (LAB.synapse.snapshot().weaving ? 'yes' : null), 6000);
    ok(!!woven, 'and the weave she starts is running on his');

    await dave.evaluate(() => { LAB.leaveSpace(); });
    await mo.evaluate(() => { LAB.leaveSpace(); });
    await wait(1400);
    ok(!!(await until(dave, () => LAB.company.peers === 1, 6000)), 'and they come back out to the plinths together');

    console.log('\nvoice');
    const spoke = await dave.evaluate(async () => {
      const got = await LAB.company.startVoice();
      return { got, on: LAB.company.voiceOn };
    });
    ok(spoke.got, 'Dave opens his microphone');
    await mo.evaluate(() => LAB.company.startVoice());
    const connected = await until(dave, () => {
      const v = LAB.company.voice;
      return v && v.peers().length === 1 ? 'yes' : null;
    }, 8000);
    ok(!!connected, 'a line opens straight to her headset');

    /* That a connection exists proves nothing. This asks the connection
       itself how much of her voice has actually arrived. */
    const heard = await until(dave, async () => {
      const rows = await LAB.company.voice.stats();
      const r = rows.find(x => x.bytes > 0);
      return r ? { bytes: r.bytes, state: r.state, rtt: r.rtt } : null;
    }, 15000, 500);
    ok(!!heard, heard
      ? 'her voice is arriving — ' + heard.bytes + ' bytes, ' + heard.state +
        (heard.rtt != null ? ', ' + heard.rtt + 'ms round trip' : '')
      : 'her voice is arriving');

    const muted = await dave.evaluate(async () => await LAB.company.mic());
    ok(muted === true, 'pressing it again mutes him');
    const tracks = await dave.evaluate(() => LAB.company.voice.on);
    ok(tracks, 'without dropping the line');

    console.log('\nleaving');
    await mo.close(); mo = null;
    ok(!!(await until(dave, () => LAB.company.peers === 0, 6000)), 'closing her tab empties the room');
    const gone = await dave.evaluate(() => LAB.scene.getObjectByName('visitors').children.length);
    eq(gone, 0, 'and takes her body with it');

    console.log('\nthe page on its own');
    const alone = await open(`http://127.0.0.1:${PAGE}/index.html`, 'alone');
    await wait(900);
    const solo = await alone.evaluate(() => ({ live: LAB.company.live, status: LAB.company.status }));
    ok(!solo.live, 'a visitor with no invite gets the room as it was');
    eq(solo.status, 'solo', 'and nothing reaches for the network');
    await alone.close();
  } finally {
    for (const p of [dave, mo]) if (p) try { await p.close(); } catch {}
    await browser.close();
    srv.kill('SIGTERM'); await wait(300); srv.kill('SIGKILL');
    try { fs.unlinkSync(STORE); } catch {}
    if (fs.existsSync(KEEP)) fs.renameSync(KEEP, STORE);
  }

  console.log('\npage errors: ' + (errs.length ? '\n  ' + errs.join('\n  ') : 'none'));
  console.log('\n' + (fail ? `FAIL  ${pass} passed, ${fail} failed` : `PASS  ${pass} assertions`) + '\n');
  if (fail) console.log('--- relay said ---\n' + srvOut);
  process.exit(fail || errs.length ? 1 : 0);
})();
