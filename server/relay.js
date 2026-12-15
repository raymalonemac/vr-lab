#!/usr/bin/env node
// VR LAB relay — presence, shared app state and voice signalling.
//
// It keeps no accounts and stores no audio. Voice travels peer to peer over
// WebRTC; the relay only passes the handshake. What it does hold is the guest
// list, and that is the whole point: nobody gets in without a code Ray issued.
//
//   node relay.js serve            start it
//   node relay.js invite "Dave"    make Dave a code and print his link
//   node relay.js list             who can get in, and when they last did
//   node relay.js revoke "Dave"    shut that one code off
//   node relay.js host vr.ray.dev  remember the tunnel hostname for links

import { createServer } from 'node:http';
import { WebSocketServer } from 'ws';
import * as Inv from './invites.js';

const PORT = Number(process.env.PORT || 8787);
const DEV = process.argv.includes('--dev');

// Only the room itself may open a socket. A WebSocket is exempt from CORS, so
// without this check any page on the internet could drive the relay.
const ORIGINS = new Set([
  'https://raymalonemac.github.io',
]);
const DEV_ORIGINS = [/^http:\/\/localhost(:\d+)?$/, /^http:\/\/127\.0\.0\.1(:\d+)?$/];

const okOrigin = o => {
  if (!o) return DEV;                                   // curl and native clients
  if (ORIGINS.has(o)) return true;
  return DEV && DEV_ORIGINS.some(re => re.test(o));
};

// ---- limits ---------------------------------------------------------------
const MAX_CLIENTS   = 16;      // a mesh of voices stops being pleasant long before this
const MAX_ROOM      = 8;
const HELLO_MS      = 6000;    // say who you are, quickly
const MAX_MSG       = 16 * 1024;
const MAX_RATE      = 120;     // messages a second, averaged over a second
const PING_MS       = 15000;
const POSE_HZ       = 20;
const NAME_MAX      = 18;
/* Any space the page has: lower-case letters, digits and dashes. A fixed
   list here once missed Pluuume, and the relay quietly kept everybody who
   walked into it standing in the lab, voice and all. */
const SPACES        = { has: s => typeof s === 'string' && /^[a-z][a-z0-9-]{0,23}$/.test(s) };

// ---- state ----------------------------------------------------------------
let nextId = 1;
const clients = new Map();     // id -> client
const rooms = new Map();       // space -> { members:Set<id>, state:any, by:string, at:number }

const room = s => {
  if (!rooms.has(s)) rooms.set(s, { members: new Set(), state: null, by: '', at: 0, lead: null });
  return rooms.get(s);
};

const send = (c, obj) => {
  if (c.ws.readyState !== 1) return;
  try { c.ws.send(JSON.stringify(obj)); } catch {}
};

const toRoom = (space, obj, except) => {
  for (const id of room(space).members) {
    if (id === except) continue;
    const c = clients.get(id);
    if (c) send(c, obj);
  }
};

const seat = c => ({ id: c.id, name: c.name, space: c.space, lead: room(c.space).lead === c.id });

function enter(c, space) {
  const was = c.space;
  if (was && rooms.has(was)) {
    const r = rooms.get(was);
    r.members.delete(c.id);
    if (r.lead === c.id) r.lead = r.members.values().next().value || null;
    toRoom(was, { t: 'left', id: c.id });
    if (!r.members.size) { r.state = null; r.by = ''; r.lead = null; }
  }
  c.space = space;
  const r = room(space);
  if (!r.lead) r.lead = c.id;
  r.members.add(c.id);

  // Who is already here, and what they are looking at.
  send(c, {
    t: 'here',
    space,
    lead: r.lead,
    peers: [...r.members].filter(id => id !== c.id).map(id => seat(clients.get(id))).filter(Boolean),
    state: r.state,
    by: r.by,
  });
  toRoom(space, { t: 'join', ...seat(c) }, c.id);
}

function drop(c, why) {
  if (!clients.has(c.id)) return;
  clients.delete(c.id);
  if (c.space && rooms.has(c.space)) {
    const r = rooms.get(c.space);
    r.members.delete(c.id);
    if (r.lead === c.id) r.lead = r.members.values().next().value || null;
    toRoom(c.space, { t: 'left', id: c.id });
    if (!r.members.size) { r.state = null; r.by = ''; r.lead = null; }
  }
  clearTimeout(c.helloTimer);
  try { c.ws.close(1000, why || 'bye'); } catch {}
  log(c.name ? `${c.name} left (${why || 'closed'})` : `socket ${c.id} closed (${why || ''})`);
}

const clean = s => String(s || '').replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, NAME_MAX) || 'someone';
const num = v => (typeof v === 'number' && Number.isFinite(v) ? Math.round(v * 1000) / 1000 : 0);
const vec = (a, n) => (Array.isArray(a) && a.length === n ? a.map(num) : null);

function log(...a) {
  console.log(new Date().toISOString().slice(11, 19), ...a);
}

// ---- the server -----------------------------------------------------------
function serve() {
  const store = Inv.load();
  const live = store.invites.filter(i => !i.revoked).length;
  if (!live) {
    console.log('\nNobody can get in yet. Make the first invite:\n');
    console.log('    node relay.js invite "Dave"\n');
  }

  const http = createServer((req, res) => {
    if (req.url === '/health') {
      res.writeHead(200, { 'content-type': 'text/plain' });
      return res.end('ok ' + clients.size + '\n');
    }
    res.writeHead(404, { 'content-type': 'text/plain' });
    res.end('nothing here\n');
  });

  const wss = new WebSocketServer({ noServer: true, maxPayload: MAX_MSG });

  http.on('upgrade', (req, socket, head) => {
    const url = new URL(req.url, 'http://x');
    if (url.pathname !== '/ws') return socket.destroy();
    if (!okOrigin(req.headers.origin)) {
      log('refused an upgrade from origin', req.headers.origin || '(none)');
      socket.write('HTTP/1.1 403 Forbidden\r\n\r\n');
      return socket.destroy();
    }
    if (clients.size >= MAX_CLIENTS) {
      socket.write('HTTP/1.1 503 Service Unavailable\r\n\r\n');
      return socket.destroy();
    }
    wss.handleUpgrade(req, socket, head, ws => wss.emit('connection', ws, req));
  });

  wss.on('connection', (ws, req) => {
    const c = {
      id: 'p' + (nextId++),
      ws,
      name: '',
      space: null,
      ok: false,
      pose: null,
      alive: true,
      msgs: 0,
      window: Date.now(),
      ip: (req.socket.remoteAddress || '').replace(/^::ffff:/, ''),
    };
    clients.set(c.id, c);

    c.helloTimer = setTimeout(() => { if (!c.ok) drop(c, 'no hello'); }, HELLO_MS);

    ws.on('pong', () => { c.alive = true; });

    ws.on('message', raw => {
      // Rate limit before anything is parsed.
      const now = Date.now();
      if (now - c.window > 1000) { c.window = now; c.msgs = 0; }
      if (++c.msgs > MAX_RATE) return drop(c, 'too fast');

      let m;
      try { m = JSON.parse(raw); } catch { return drop(c, 'not json'); }
      if (!m || typeof m !== 'object') return drop(c, 'not an object');

      if (!c.ok) {
        if (m.t !== 'hello') return drop(c, 'hello first');
        // The code is read either way: with the door open it still carries a
        // friend's name, which is better than the one they typed or none.
        const open = Inv.isOpen();
        const inv = Inv.check(m.code);
        if (!inv && !open) {
          send(c, { t: 'denied', why: 'That invite is not on the list. Ask Ray for a fresh link.' });
          log('turned away a socket from', c.ip, '— bad code');
          return setTimeout(() => drop(c, 'denied'), 50);
        }
        c.ok = true;
        c.invite = inv ? inv.name : null;
        c.name = inv && clean(m.name) === 'someone' ? inv.name : clean(m.name);
        clearTimeout(c.helloTimer);
        if (inv) { try { Inv.touch(inv.code); } catch (e) { log('could not record the visit:', e.message); } }
        send(c, { t: 'welcome', id: c.id, name: c.name });
        log(inv
          ? `${c.name} is in, on ${inv.name}'s invite, from ${c.ip}`
          : `${c.name} is in, through the open door, from ${c.ip}`);
        enter(c, SPACES.has(m.space) ? m.space : 'lab');
        return;
      }

      switch (m.t) {
        case 'pose': {
          // Everything the body does, in one small packet.
          c.pose = { h: vec(m.h, 7), l: vec(m.l, 7), r: vec(m.r, 7), t: num(m.tk) };
          break;
        }
        case 'space': {
          if (!SPACES.has(m.space) || m.space === c.space) break;
          if (room(m.space).members.size >= MAX_ROOM) { send(c, { t: 'full', space: m.space }); break; }
          enter(c, m.space);
          break;
        }
        case 'state': {
          // The relay does not read this, it only remembers and repeats it, so
          // somebody arriving late sees the same thing as everybody else.
          const r = room(c.space);
          r.state = m.v ?? null; r.by = c.id; r.at = Date.now();
          toRoom(c.space, { t: 'state', from: c.id, v: r.state, k: m.k || '' }, c.id);
          break;
        }
        case 'act': {
          // A one-off, not part of the state: a key lighting up, a nudge.
          toRoom(c.space, { t: 'act', from: c.id, a: m.a, v: m.v ?? null }, c.id);
          break;
        }
        case 'sig': {
          // WebRTC handshake, handed to exactly one peer.
          const to = clients.get(String(m.to));
          if (!to || !to.ok || to.space !== c.space) break;
          send(to, { t: 'sig', from: c.id, d: m.d });
          break;
        }
        case 'name': {
          c.name = clean(m.name);
          toRoom(c.space, { t: 'renamed', id: c.id, name: c.name });
          break;
        }
        case 'ping': send(c, { t: 'pong', s: m.s }); break;
        case 'bye': drop(c, 'said bye'); break;
      }
    });

    ws.on('close', () => drop(c, 'closed'));
    ws.on('error', () => drop(c, 'socket error'));
  });

  // Bodies, twenty times a second, one packet per person per room.
  const poseTimer = setInterval(() => {
    for (const [space, r] of rooms) {
      if (r.members.size < 2) continue;
      const all = [];
      for (const id of r.members) {
        const c = clients.get(id);
        if (c && c.pose) all.push({ id, ...c.pose });
      }
      if (!all.length) continue;
      for (const id of r.members) {
        const c = clients.get(id);
        if (!c) continue;
        const mine = all.filter(p => p.id !== id);
        if (mine.length) send(c, { t: 'poses', p: mine });
      }
    }
  }, Math.round(1000 / POSE_HZ));

  const pingTimer = setInterval(() => {
    for (const c of [...clients.values()]) {
      if (!c.alive) { drop(c, 'went quiet'); continue; }
      c.alive = false;
      try { c.ws.ping(); } catch {}
    }
  }, PING_MS);

  http.listen(PORT, '127.0.0.1', () => {
    log(`relay listening on 127.0.0.1:${PORT}${DEV ? '  (dev: localhost pages allowed)' : ''}`);
    if (Inv.isOpen()) log('the door is OPEN — anybody with the address can walk in');
    log(`${live} invite${live === 1 ? '' : 's'} live`);
    if (!DEV) log('it only answers the loopback — cloudflared is what puts it on the internet');
  });

  const bye = () => {
    log('shutting down');
    clearInterval(poseTimer); clearInterval(pingTimer);
    for (const c of [...clients.values()]) drop(c, 'server stopping');
    http.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 1500).unref();
  };
  process.on('SIGINT', bye);
  process.on('SIGTERM', bye);

  return { http, wss, stop: bye, clients, rooms };
}

// ---- the little command line ----------------------------------------------
function cli() {
  const [, , cmd, arg] = process.argv;
  switch (cmd) {
    case 'serve': case undefined: return serve();

    case 'invite': {
      if (!arg) { console.error('who for?  node relay.js invite "Dave"'); process.exit(1); }
      const { inv, host } = Inv.add(arg);
      console.log('\n  ' + inv.name + "'s code:  " + inv.code + '\n');
      if (host) {
        console.log('  Send them this, and nothing else:\n');
        console.log('  ' + Inv.link(host, inv.code) + '\n');
      } else {
        console.log('  Set the tunnel hostname first and this prints a ready-made link:\n');
        console.log('    node relay.js host vrlab.yourdomain.com\n');
      }
      return;
    }

    case 'list': {
      const d = Inv.load();
      console.log('\n  relay host: ' + (d.host || '(not set)'));
      console.log('  the door:   ' + (d.open ? 'OPEN to anybody with the address' : 'invites only'));
      if (!d.invites.length) { console.log('  nobody on the list yet\n'); return; }
      console.log('');
      for (const i of d.invites) {
        const when = i.last ? i.last.slice(0, 16).replace('T', ' ') : 'never';
        console.log('  ' + (i.revoked ? '✗' : '•') + ' ' + i.name.padEnd(16) +
          String(i.used || 0).padStart(4) + ' visits   last ' + when +
          (i.revoked ? '   REVOKED' : ''));
      }
      console.log('');
      return;
    }

    case 'revoke': {
      if (!arg) { console.error('who?  node relay.js revoke "Dave"'); process.exit(1); }
      const n = Inv.revoke(arg);
      console.log(n ? `${arg} can no longer get in.` : `no live invite in the name of ${arg}.`);
      return;
    }

    case 'open': {
      if (!arg) {
        console.log('\n  the door is ' + (Inv.isOpen()
          ? 'OPEN — anybody with the address can walk in'
          : 'shut — a code off the guest list is the only way in') + '\n');
        return;
      }
      const on = /^(on|open|yes|true|1)$/i.test(arg);
      Inv.setOpen(on);
      console.log(on
        ? '\n  The door is open. Anybody with the address can walk in, codes or not.\n  Running relays pick this up at once — no restart.\n'
        : '\n  Invites only again. Anybody already inside stays until they leave.\n');
      return;
    }

    case 'host': {
      if (!arg) { console.log('host is: ' + (Inv.load().host || '(not set)')); return; }
      console.log('links will point at ' + Inv.setHost(arg));
      return;
    }

    default:
      console.log('serve | invite <name> | list | revoke <name> | host [name] | open [on|off]');
      process.exit(1);
  }
}

export { serve };

if (process.argv[1] && process.argv[1].endsWith('relay.js')) cli();
