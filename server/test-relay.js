// Puts the relay through what it will actually meet: a friend with a good
// code, a stranger with a bad one, two people in a room seeing each other
// move, somebody arriving late, and a voice handshake.
//
//   node test-relay.js

import { WebSocket } from 'ws';
import { spawn } from 'node:child_process';
import { writeFileSync, unlinkSync, existsSync, renameSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join as pathJoin } from 'node:path';

const HERE = dirname(fileURLToPath(import.meta.url));
const STORE = pathJoin(HERE, 'invites.json');
const KEEP = STORE + '.kept-by-test';
const PORT = 8791;
const URL = `ws://127.0.0.1:${PORT}/ws`;
const PAGE = 'https://raymalonemac.github.io';

let pass = 0, fail = 0;
const ok = (b, what) => { if (b) { pass++; console.log('  ok   ' + what); } else { fail++; console.log('  FAIL ' + what); } };
const eq = (a, b, what) => ok(a === b, what + (a === b ? '' : `  (got ${JSON.stringify(a)}, wanted ${JSON.stringify(b)})`));
const wait = ms => new Promise(r => setTimeout(r, ms));

const GOOD = 'AAAABBBBCCCCDDDDEEEE';
const OTHER = 'ZZZZYYYYXXXXWWWWVVVV';
const DEAD = 'QQQQQQQQQQQQQQQQQQQQ';

// A client that remembers everything it was told.
function visitor(code, name, space = 'lab', origin = PAGE) {
  const ws = new WebSocket(URL, { origin });
  const c = { ws, name, got: [], id: null, closed: false, closeCode: 0 };
  c.last = t => [...c.got].reverse().find(m => m.t === t);
  c.all = t => c.got.filter(m => m.t === t);
  c.send = o => { if (ws.readyState === 1) ws.send(JSON.stringify(o)); };
  ws.on('message', raw => {
    const m = JSON.parse(raw);
    c.got.push(m);
    if (m.t === 'welcome') c.id = m.id;
  });
  ws.on('close', (code) => { c.closed = true; c.closeCode = code; });
  ws.on('error', () => {});
  c.open = new Promise(res => {
    ws.on('open', () => { c.send({ t: 'hello', code, name, space }); res(true); });
    ws.on('error', () => res(false));
    ws.on('close', () => res(false));
  });
  return c;
}

async function main() {
  if (existsSync(STORE)) renameSync(STORE, KEEP);
  writeFileSync(STORE, JSON.stringify({
    host: 'test.invalid',
    invites: [
      { name: 'Dave', code: GOOD, made: '2026-01-01T00:00:00Z', used: 0, last: null, revoked: false },
      { name: 'Mo', code: OTHER, made: '2026-01-01T00:00:00Z', used: 0, last: null, revoked: false },
      { name: 'Gone', code: DEAD, made: '2026-01-01T00:00:00Z', used: 3, last: null, revoked: true },
    ],
  }, null, 2), { mode: 0o600 });

  const srv = spawn(process.execPath, ['relay.js', 'serve', '--dev'],
    { cwd: HERE, env: { ...process.env, PORT: String(PORT) }, stdio: ['ignore', 'pipe', 'pipe'] });
  let srvOut = '';
  srv.stdout.on('data', d => { srvOut += d; });
  srv.stderr.on('data', d => { srvOut += d; });
  await wait(700);

  try {
    console.log('\nthe door');
    const dave = visitor(GOOD, 'Dave');
    ok(await dave.open, 'a good code opens the socket');
    await wait(150);
    ok(!!dave.id, 'the relay names him: ' + dave.id);
    eq(dave.last('welcome').name, 'Dave', 'it greets him by name');
    ok(!!dave.last('here'), 'and tells him what room he is in');
    eq(dave.last('here').space, 'lab', 'the lab, as asked');
    eq(dave.last('here').peers.length, 0, 'nobody else there yet');
    eq(dave.last('here').lead, dave.id, 'first one in keeps the room');

    const nope = visitor('WRONGWRONGWRONGWRONG', 'Chancer');
    await nope.open; await wait(250);
    ok(!!nope.last('denied'), 'a wrong code is turned away');
    ok(nope.last('denied').why.includes('Ask Ray'), 'and told who to ask');
    await wait(200);
    ok(nope.closed, 'then the socket is shut');

    const revoked = visitor(DEAD, 'Gone');
    await revoked.open; await wait(250);
    ok(!!revoked.last('denied'), 'a revoked code is no code at all');

    const quiet = new WebSocket(URL, { origin: PAGE });
    await new Promise(r => quiet.on('open', r));
    ok(quiet.readyState === 1, 'a silent socket is allowed to connect');
    const shut = new Promise(r => quiet.on('close', r));
    await Promise.race([shut, wait(8000)]);
    ok(quiet.readyState === 3, 'but dropped when no hello comes');

    const wrongPage = new WebSocket(URL, { origin: 'https://evil.example.com' });
    const refused = await new Promise(r => {
      wrongPage.on('error', () => r('error'));
      wrongPage.on('open', () => r('open'));
      setTimeout(() => r('hung'), 1500);
    });
    eq(refused, 'error', 'a socket from another page never opens');

    console.log('\ntwo in a room');
    const mo = visitor(OTHER, 'Mo');
    ok(await mo.open, 'Mo gets in on her own code');
    await wait(200);
    eq(mo.last('here').peers.length, 1, 'she can see Dave is already there');
    eq(mo.last('here').peers[0].name, 'Dave', 'by name');
    eq(mo.last('here').lead, dave.id, 'Dave still keeps the room');
    ok(!!dave.last('join'), 'and Dave is told she arrived');
    eq(dave.last('join').name, 'Mo', 'by name');

    console.log('\nbodies');
    const head = [0.1, 1.62, -0.4, 0, 0.3827, 0, 0.9239];
    mo.send({ t: 'pose', h: head, l: [0.2, 1.1, -0.3, 0, 0, 0, 1], r: null, tk: 12 });
    await wait(250);
    const poses = dave.last('poses');
    ok(!!poses, 'Dave is sent her pose');
    eq(poses.p.length, 1, 'one body, not his own');
    eq(poses.p[0].id, mo.id, 'tagged with who it is');
    const back = poses.p[0].h;
    ok(back.every((v, i) => Math.abs(v - head[i]) <= 0.0005), 'the head comes back within half a millimetre');
    eq(back[5 - 1], 0.383, 'trimmed to three places, to keep the packet small');
    ok(poses.p[0].r === null, 'a hand that is not tracked stays null');
    ok(dave.all('poses').length >= 3, 'and it keeps coming — ' + dave.all('poses').length + ' packets');
    const before = mo.all('poses').length;
    await wait(250);
    eq(mo.all('poses').length, before, 'Mo is sent nothing while she alone moves');

    console.log('\nthe same line, for both');
    mo.send({ t: 'state', k: 'roll', v: { seed: 'abc', tempo: 138, playing: true } });
    await wait(150);
    const st = dave.last('state');
    ok(!!st, 'her change reaches Dave');
    eq(st.v.tempo, 138, 'with the tempo in it');
    eq(st.from, mo.id, 'and whose change it was');

    const late = visitor(GOOD, 'Latecomer');
    await late.open; await wait(200);
    ok(!!late.last('here').state, 'somebody arriving late is handed the room as it stands');
    eq(late.last('here').state.tempo, 138, 'the same tempo everybody else has');
    eq(late.last('here').peers.length, 2, 'and sees both of them');

    console.log('\nmoving between spaces');
    mo.send({ t: 'space', space: 'roll' });
    await wait(200);
    ok(!!dave.last('left'), 'Dave is told she went');
    eq(dave.last('left').id, mo.id, 'it was her');
    eq(mo.last('here').space, 'roll', 'and she is in the roll now');
    eq(mo.last('here').peers.length, 0, 'on her own in there');
    eq(mo.last('here').lead, mo.id, 'so the room is hers');
    const n = dave.all('poses').length;
    mo.send({ t: 'pose', h: head });
    await wait(250);
    eq(dave.all('poses').length, n, 'her body no longer shows up in the lab');

    console.log('\nvoice');
    mo.send({ t: 'space', space: 'lab' });
    await wait(200);
    mo.send({ t: 'sig', to: dave.id, d: { kind: 'offer', sdp: 'v=0 pretend' } });
    await wait(150);
    const sig = dave.last('sig');
    ok(!!sig, 'the handshake is handed to the one peer');
    eq(sig.from, mo.id, 'stamped with the sender');
    eq(sig.d.sdp, 'v=0 pretend', 'and not touched on the way');
    const lateSig = late.all('sig').length;
    eq(lateSig, 0, 'nobody else is copied in');
    mo.send({ t: 'sig', to: 'p999', d: { kind: 'offer' } });
    await wait(150);
    ok(!mo.closed, 'signalling at nobody is simply dropped');

    console.log('\nbad manners');
    const rude = visitor(GOOD, 'Rude');
    await rude.open; await wait(150);
    for (let i = 0; i < 400; i++) rude.send({ t: 'ping', s: i });
    await wait(400);
    ok(rude.closed, 'a socket that floods is cut off');
    ok(!dave.closed && !mo.closed, 'and the others are untouched');

    const junk = visitor(GOOD, 'Junk');
    await junk.open; await wait(150);
    junk.ws.send('{not json');
    await wait(200);
    ok(junk.closed, 'so is one that sends rubbish');

    console.log('\nleaving');
    const seen = dave.all('left').length;
    late.ws.close();
    await wait(250);
    ok(dave.all('left').length > seen, 'closing the tab tells the room');

    console.log('\nthe visit was written down');
    const d = JSON.parse((await import('node:fs')).readFileSync(STORE, 'utf8'));
    const dv = d.invites.find(i => i.name === 'Dave');
    ok(dv.used >= 2, "Dave's invite counted the visits — " + dv.used);
    ok(!!dv.last, 'and when he was last in');

    console.log('\nthe door, opened');
    // Flip the store, not the server: a running relay reads the guest list on
    // every hello, so opening the door must not need a restart.
    const store = JSON.parse((await import('node:fs')).readFileSync(STORE, 'utf8'));
    store.open = true;
    writeFileSync(STORE, JSON.stringify(store, null, 2), { mode: 0o600 });

    const stranger = visitor('NOTACODEATALLNOTACODE', 'Jo');
    ok(await stranger.open, 'a socket still opens');
    await wait(200);
    ok(!!stranger.id, 'and now a nonsense code gets in');
    eq(stranger.last('welcome').name, 'Jo', 'under the name they typed');
    ok(!stranger.last('denied'), 'nothing was denied');

    const nameless = visitor('', '');
    await nameless.open;
    await wait(200);
    eq(nameless.last('welcome').name, 'someone', 'and no name at all becomes someone');

    // A code still beats a typed name, so a friend's link keeps naming them.
    const known = visitor(OTHER, '');
    await known.open;
    await wait(200);
    eq(known.last('welcome').name, 'Mo', 'a real code still carries its own name');

    // Shut it again and the guest list rules once more.
    store.open = false;
    writeFileSync(STORE, JSON.stringify(store, null, 2), { mode: 0o600 });
    const turned = visitor('NOTACODEATALLNOTACODE', 'Jo');
    await turned.open;
    await wait(200);
    ok(!!turned.last('denied'), 'shutting it turns strangers away again');

    const foreign = visitor('NOTACODEATALLNOTACODE', 'Jo', 'lab', 'https://elsewhere.example');
    ok(!(await foreign.open), 'and a foreign origin never gets that far');

    for (const c of [dave, mo, late, stranger, nameless, known, turned]) try { c.ws.close(); } catch {}
    await wait(200);
  } finally {
    srv.kill('SIGTERM');
    await wait(400);
    srv.kill('SIGKILL');
    try { unlinkSync(STORE); } catch {}
    if (existsSync(KEEP)) renameSync(KEEP, STORE);
  }

  console.log('\n' + (fail ? `FAIL  ${pass} passed, ${fail} failed` : `PASS  ${pass} assertions`) + '\n');
  if (fail) { console.log('--- server said ---\n' + srvOut); }
  process.exit(fail ? 1 : 0);
}

main();
