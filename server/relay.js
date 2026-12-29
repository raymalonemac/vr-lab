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

import { createServer, request as httpRequest } from 'node:http';
import { readFileSync, existsSync, mkdirSync, writeFileSync, appendFile, openSync, readSync, fstatSync, closeSync, unlinkSync } from 'node:fs';
import { randomBytes, timingSafeEqual, createHmac, scryptSync, createHash, createPublicKey, verify as verifySig } from 'node:crypto';
import { get as httpsGet } from 'node:https';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import os from 'node:os';
import { connect as tcpConnect, isIP } from 'node:net';
import { execFile } from 'node:child_process';
import { WebSocketServer } from 'ws';
import * as Inv from './invites.js';
import { accounts, keyOf } from './accounts.js';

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
const MAX_MSG       = 48 * 1024;   // a video call's handshake is a long one
const MAX_RATE      = 120;     // messages a second, averaged over a second
const PING_MS       = 15000;
const POSE_HZ       = 20;
const NAME_MAX      = 18;
/* Any space the page has: lower-case letters, digits and dashes. A fixed
   list here once missed Pluuume, and the relay quietly kept everybody who
   walked into it standing in the lab, voice and all. */
const SPACES        = { has: s => typeof s === 'string' && /^[a-z][a-z0-9-]{0,23}$/.test(s) };

// ---- the numbers, for the page on the Mini ----------------------------------
// Kept in memory since the relay started; nothing here is written to disk.
const STATS = {
  started: Date.now(),
  joins: 0, peak: 0, peakAt: 0,
  refused: { code: 0, origin: 0, full: 0, rate: 0, roomFull: 0 },
  msgs: {}, bytesIn: 0, bytesOut: 0,
  spaces: {},                  // space -> times somebody walked in
  sessions: [],                // the last 60 visits, newest first
};
const BOOT = Date.now();       // when the relay started (clearing the stats does not change it)
const LOGS = [];               // the last 600 lines of the log, for the page
const HERE = dirname(fileURLToPath(import.meta.url));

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
  try { const out = JSON.stringify(obj); c.ws.send(out); STATS.bytesOut += out.length; c.bytesOut = (c.bytesOut || 0) + out.length; } catch {}
};

const toRoom = (space, obj, except) => {
  for (const id of room(space).members) {
    if (id === except) continue;
    const c = clients.get(id);
    if (c) send(c, obj);
  }
};

const seat = c => ({ id: c.id, name: c.name, space: c.space, lead: room(c.space).lead === c.id, look: c.look || null, cc: /^[A-Z]{2}$/.test(c.country) && c.country !== 'XX' ? c.country.toLowerCase() : undefined });   /* cc: the country only, for the little flag after the name; never the address */
/* A look is the avatar a visitor chose in the dressing room: a small plain
   object the pages check themselves. The relay only keeps it, under 3 KB. */
const lookOf = v => { if (!v || typeof v !== 'object' || Array.isArray(v)) return null; try { return JSON.stringify(v).length <= 3000 ? v : null; } catch { return null; } };

// ---- the phone everybody carries --------------------------------------------
/* Who is inside and where, for everybody's phone; a message to one person; a
   call to one person (voice and the picture of their character go straight from
   one to the other, the relay only passes the handshake).
   Every message is written down in server/messages.jsonl (never committed), and
   the phone says so to whoever writes one: only Ray can read it back, with his
   pass (POST /messages) or here: node relay.js messages [name] */
const MESSAGES_FILE = join(HERE, 'messages.jsonl'), TEXT_MAX = 300;
const reachable = c => c.ok && c.inside && !c.held;
const ACC = accounts(join(HERE, 'accounts.json'));   // name + picture: friends, and messages that wait (accounts.js)
const blocked = (a, b) => (a.acc && b.acc && ACC.blocked(a.acc, b.acc)) || (a.blocks && a.blocks.has(b.id)) || (b.blocks && b.blocks.has(a.id));
let folkTimer = 0;
function folk() {                                    // a moment's wait, so ten changes make one packet
  if (folkTimer) return;
  folkTimer = setTimeout(() => { folkTimer = 0;
    const all = [...clients.values()].filter(reachable);
    for (const c of all) send(c, { t: 'folk', p: all.filter(o => o !== c && !(o.blocks && o.blocks.has(c.id)) && !(c.acc && o.acc && ACC.get(o.acc).blocks.includes(c.acc))).map(o => ({ id: o.id, name: o.name, space: o.space, u: o.acc || undefined, no: (c.blocks && c.blocks.has(o.id)) || (c.acc && o.acc && ACC.get(c.acc).blocks.includes(o.acc)) ? 1 : undefined })) });
  }, 150);
}
const textOf = v => String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, TEXT_MAX);
function writeDown(from, to, text, why) {
  const row = { at: Date.now(), from: from.name, fromIp: from.ip, to: to.name, toIp: to.ip, text };
  if (why) Object.assign(row, why);   /* undelivered, or waiting for a friend who is away */
  appendFile(MESSAGES_FILE, JSON.stringify(row) + '\n', { mode: 0o600 }, e => { if (e) log('could not write a message down:', e.message); });
}
const onlineAs = u => [...clients.values()].filter(o => o.acc === u && o.ok && !o.held);
function message(c, m) {
  const u = String(m.to).startsWith('u:') ? String(m.to).slice(2) : '', text = textOf(m.text), to = u ? onlineAs(u).find(reachable) : clients.get(String(m.to));
  if (!text) return;
  const now = Date.now(), no = why => send(c, { t: 'msgNo', k: m.k, why }); c.texts = (c.texts || []).filter(t => now - t < 10000);
  if (c.texts.length >= 8) return no('Doucement ! Attends quelques secondes.');
  c.texts.push(now);
  if (!reachable(c)) return no('Cette personne n’est plus là.');
  const w = u || (to && to.acc) || '';
  if (to && reachable(to)) {
    if (blocked(c, to)) { writeDown(c, to, text, { undelivered: 'blocked' }); return no('Le message n’a pas pu être envoyé.'); }
    writeDown(c, to, text); if (c.acc && w) ACC.note(c.acc, w, text, now);
    for (const o of w ? onlineAs(w) : [to]) send(o, { t: 'msg', from: c.id, u: c.acc || undefined, name: c.name, text, at: now });
    return send(c, { t: 'msgOk', k: m.k, at: now });
  }
  /* away: it waits, between two friends */
  if (!w || !ACC.has(w)) return no('Cette personne n’est plus là.');
  if (!c.acc) return no('Entre avec ton nom et ton image pour écrire à un absent.');
  if (ACC.blocked(c.acc, w)) { writeDown(c, { name: ACC.get(w).name, ip: '' }, text, { undelivered: 'blocked' }); return no('Le message n’a pas pu être envoyé.'); }
  if (!ACC.friends(c.acc, w)) return no('Pour écrire à un absent, soyez d’abord amis tous les deux.');
  if (ACC.waiting(c.acc, w) >= 40) return no('Beaucoup de messages l’attendent déjà. Laisse-lui le temps de lire.');
  writeDown(c, { name: ACC.get(w).name, ip: '' }, text, { later: 1 }); ACC.note(c.acc, w, text, now);
  send(c, { t: 'msgOk', k: m.k, at: now, later: 1 });
}
/* ---- a name and a picture (accounts.js) ---- */
const tellMe = u => { for (const o of onlineAs(u)) send(o, { t: 'acc', k: 'me', ...ACC.view(u) }); };
const named = (c, n) => { if (c.name === n) return; c.name = n; if (c.toldIn) tellWatch(c); if (c.space) toRoom(c.space, { t: 'renamed', id: c.id, name: n }); };
/* a name that belongs to an account, without its picture: let in, with a question mark */
const guest = (c, n) => (!c.acc && ACC.has(keyOf(n)) ? n.replace(/ \?$/, '').slice(0, NAME_MAX - 2) + ' ?' : n);
function account(c, m) {
  const now = Date.now(), no = (why, o) => send(c, { t: 'acc', k: 'no', of: m.k, why, ...o }); c.asksN = (c.asksN || []).filter(t => now - t < 60000); if (c.asksN.length >= 60) return no('Doucement ! Attends un peu.'); c.asksN.push(now);
  const w = typeof m.u === 'string' ? m.u : '', done = r => { if (r.why) return no(r.why); if (r.ok) send(c, { t: 'acc', k: 'ok', of: m.k, say: r.ok }); tellMe(c.acc); if (r.w) tellMe(r.w); folk(); };
  if (m.k === 'has') return send(c, { t: 'acc', k: 'has', name: String(m.name || '').slice(0, 24), yes: ACC.has(keyOf(m.name)) });
  if (m.k === 'new' || m.k === 'in') {
    if (isRay(m.name) && !c.ray) return no('Ce nom est réservé.'); const r = m.k === 'new' ? ACC.make(m.name, m.pic, c.ip) : ACC.enter(m.name, m.pic, c.ip); if (r.why) return no(r.why, { none: r.none });
    c.acc = r.u; named(c, r.a.name); log(`${r.a.name} ${m.k === 'new' ? 'made an account' : 'is in with their picture'}`); send(c, { t: 'acc', k: 'me', first: 1, made: m.k === 'new' ? 1 : undefined, ...ACC.view(r.u) }); send(c, { t: 'acc', k: 'log', l: ACC.log(r.u) }); return folk();
  }
  if (m.k === 'all') { if (!c.ray) return no('Ray seulement.'); return send(c, { t: 'acc', k: 'all', l: ACC.list() }); }   /* every account, for Ray's tablet: names and dates, never a picture */
  if (m.k === 'reset') { if (!c.ray) return no('Ray seulement.'); return ACC.reset(m.name) ? send(c, { t: 'acc', k: 'ok', of: 'reset', say: 'Au prochain passage, ' + String(m.name) + ' choisira une nouvelle image.' }) : no('Aucun compte à ce nom.'); }
  if (!c.acc || !ACC.has(c.acc)) return no('Entre d’abord avec ton nom et ton image.');
  if (m.k === 'out') { c.acc = null; send(c, { t: 'acc', k: 'out' }); named(c, guest(c, c.name)); return folk(); }
  if (m.k === 'ask') return done(ACC.ask(c.acc, m.name)); if (m.k === 'yes') return done(ACC.yes(c.acc, w)); if (m.k === 'nope') return done(ACC.no(c.acc, w)); if (m.k === 'del') return done(ACC.del(c.acc, w));
  if (m.k === 'block') { const r = ACC.block(c.acc, w, !!m.on); if (r.w) for (const o of onlineAs(w)) if (c.call === o.id) endCall(c, 'end'); return done(r); }
  if (m.k === 'pic') return ACC.repic(c.acc, m.pic) ? send(c, { t: 'acc', k: 'ok', of: 'pic', say: 'C’est ta nouvelle image. Retiens-la bien !' }) : no('Choisis une image.');
  if (m.k === 'lang') return ACC.lang(c.acc, m.l);
  if (m.k === 'keep') return send(c, { t: 'acc', k: 'kept', key: String(m.key || ''), ok: ACC.keep(c.acc, String(m.key || ''), m.val) });
  if (m.k === 'kept') return send(c, { t: 'acc', k: 'kept', key: String(m.key || ''), val: ACC.kept(c.acc, String(m.key || '')) });
  if (m.k === 'read') return ACC.read(c.acc, w);
  if (m.k === 'wipe') { if (!c.ray) return no('Ray seulement.'); ACC.wipe(c.acc); return send(c, { t: 'acc', k: 'log', l: [] }); }   /* his own conversations; the others keep theirs */
}
/* a call: ring, yes, no, end, and the handshake ('sig') once both have said yes */
function endCall(c, why) { const o = c.call && clients.get(c.call); c.call = null; c.callOn = false; if (o && o.call === c.id) { o.call = null; o.callOn = false; send(o, { t: 'call', k: 'end', from: c.id, why }); } }
function call(c, m) {
  const to = clients.get(String(m.to));
  if (m.k === 'end' || m.k === 'no') return endCall(c, m.k);
  if (m.k === 'ring') {
    const no = why => send(c, { t: 'call', k: 'end', from: String(m.to), why });
    const now = Date.now(); c.rings = (c.rings || []).filter(t => now - t < 60000);
    if (c.rings.length >= 6) return no('slow'); c.rings.push(now);
    if (!reachable(c) || !to || to === c || !reachable(to) || blocked(c, to)) return no('gone');
    if (to.call) return no('busy');
    if (c.call) endCall(c, 'end');
    c.call = to.id; to.call = c.id; c.callOn = to.callOn = false;
    return send(to, { t: 'call', k: 'ring', from: c.id, name: c.name, video: !!m.video });
  }
  if (!to || c.call !== to.id || to.call !== c.id) return;          // only the two who are on the line
  if (m.k === 'yes') { c.callOn = to.callOn = true; return send(to, { t: 'call', k: 'yes', from: c.id }); }
  if (m.k === 'sig' && c.callOn) return send(to, { t: 'call', k: 'sig', from: c.id, d: m.d });
}
/* what was written, for Ray: the newest first, and who wrote how many */
function readMessages({ name = '', limit = 400 } = {}) {
  const t = tail(MESSAGES_FILE, 6 * 1024 * 1024, 1e9), rows = [];
  for (const l of t.lines) { try { rows.push(JSON.parse(l)); } catch { /* half a line */ } }
  const who = new Map();
  for (const r of rows) for (const n of new Set([r.from, r.to])) { const w = who.get(n) || { name: n, n: 0, last: 0 }; w.n++; w.last = Math.max(w.last, r.at); who.set(n, w); }
  const list = name ? rows.filter(r => r.from === name || r.to === name) : rows;
  return { total: rows.length, players: [...who.values()].sort((a, b) => b.last - a.last), messages: list.slice(-limit).reverse() };
}

/* The name Ray without Ray's code does not get in: that socket waits alone in
   a room of its own (nobody sees, hears or reaches it) until the code comes. */
function holdRay(c, asked) {
  const hold = isRay(asked) && !c.ray;
  if (hold && !c.held) {
    c.held = true; c.wantSpace = c.space && !c.space.startsWith('hold:') ? c.space : 'lab';
    enter(c, 'hold:' + c.id);
    log('kept out: the name Ray without Ray’s code, from', c.ip);
  } else if (!hold && c.held) {
    c.held = false;
    enter(c, c.wantSpace || 'lab');
  }
}
/* in the rooms where music is made, the first one in is the master: only his changes go round. When he leaves, it is the one who has been there longest (Dec 27, 2026) */
const MUSIC = /^(rack|beat|synapse|roll)(-|$)/, mustListen = c => MUSIC.test(c.space || '') && room(c.space).lead !== c.id;
function nextLead(r, space) { r.lead = r.members.values().next().value || null; if (r.lead) toRoom(space, { t: 'lead', id: r.lead }); }
function enter(c, space) {
  const was = c.space;
  if (was && rooms.has(was)) {
    const r = rooms.get(was);
    r.members.delete(c.id);
    toRoom(was, { t: 'left', id: c.id });
    if (r.lead === c.id) nextLead(r, was);
    if (!r.members.size) { r.state = null; r.by = ''; r.lead = null; if (was.startsWith('hold:')) rooms.delete(was); }
  }
  c.space = space;
  if (!space.startsWith('hold:')) STATS.spaces[space] = (STATS.spaces[space] || 0) + 1;
  if (c.trail && c.trail[c.trail.length - 1] !== space) c.trail.push(space);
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
  folk();
}

function drop(c, why) {
  if (!clients.has(c.id)) return;
  if (c.ok && c.inside && !c.toldIn) tellIn(c);              /* a short visit still counts */
  if (c.call) endCall(c, 'gone');
  clients.delete(c.id);
  folk();
  if (c.space && rooms.has(c.space)) {
    const r = rooms.get(c.space);
    r.members.delete(c.id);
    toRoom(c.space, { t: 'left', id: c.id });
    if (r.lead === c.id) nextLead(r, c.space);
    if (!r.members.size) { r.state = null; r.by = ''; r.lead = null; if (c.space.startsWith('hold:')) rooms.delete(c.space); }
  }
  clearTimeout(c.helloTimer);
  if (c.ok) {
    STATS.sessions.unshift({ name: c.name, invite: c.invite, ip: c.ip, ua: c.ua, in: c.since, out: Date.now(),
                             why: why || 'closed', trail: (c.trail || []).slice(0, 20), up: c.bytesIn || 0, down: c.bytesOut || 0 });
    STATS.sessions.length = Math.min(STATS.sessions.length, 60);
  }
  try { c.ws.close(1000, why || 'bye'); } catch {}
  log(c.name ? `${c.name} left (${why || 'closed'})` : `socket ${c.id} closed (${why || ''})`);
}

// ---- the page on the Mini ---------------------------------------------------
/* From away (raymalone.com/vrstats.html) the numbers need the stats key,
   which lives in server/stats-key.txt next to the invites and never goes
   into Git. Made with: node relay.js statskey */
const KEY_FILE = join(HERE, 'stats-key.txt');
/* Ray's code (node relay.js raycode <code>): the name Ray needs it. Kept
   hashed in server/ray-code.txt, never in Git. A right code earns a pass for
   30 days on that device; a new code ends every pass. */
const RAY_FILE = join(HERE, 'ray-code.txt');
const rayHash = () => { try { return readFileSync(RAY_FILE, 'utf8').trim(); } catch { return ''; } };
const isRay = n => /^ray$/i.test(String(n || '').trim());
let rayMiss = { at: 0, n: 0 };
function rayCodeOk(code) {
  const [salt, want] = rayHash().split(':');
  if (!salt || !want) return false;
  const got = scryptSync(String(code || ''), salt, 32).toString('hex');
  return got.length === want.length && timingSafeEqual(Buffer.from(got), Buffer.from(want));
}
function rayPassOk(p) {
  const [exp, sig] = String(p || '').split('.');
  if (!exp || !sig || Number(exp) < Date.now() || !rayHash()) return false;
  const want = createHmac('sha256', rayHash()).update(exp).digest('hex');
  return sig.length === want.length && timingSafeEqual(Buffer.from(sig), Buffer.from(want));
}
/* Ray's own devices: each made itself a key at home (ray-key.js); only the public half is here, in server/ray-devices.json, never in Git.
   A device gets the pass by signing a number we have just made up, and only from the network this Mac is on. A new code ends them all. */
const DEV_FILE = join(HERE, 'ray-devices.json'), codeMark = () => createHash('sha256').update('mark' + rayHash()).digest('hex').slice(0, 16);
const devices = () => { try { return JSON.parse(readFileSync(DEV_FILE, 'utf8')); } catch { return {}; } }, keepDevices = d => writeFileSync(DEV_FILE, JSON.stringify(d, null, 1), { mode: 0o600 });
const nonces = new Map(); let home = { at: 0, v4: '', v6: '' };
const net6 = ip => { const [a, b = ''] = String(ip).toLowerCase().split('::'), L = a ? a.split(':') : [], R = b ? b.split(':') : []; const all = ip.includes('::') ? [...L, ...Array(Math.max(0, 8 - L.length - R.length)).fill('0'), ...R] : L; return all.slice(0, 4).map(x => parseInt(x || '0', 16).toString(16)).join(':'); };
const myIp = family => new Promise(ok => { const r = httpsGet({ host: 'www.cloudflare.com', path: '/cdn-cgi/trace', family, timeout: 4000 }, s => { let b = ''; s.on('data', d => { b += d; }); s.on('end', () => ok((/^ip=(.+)$/m.exec(b) || [])[1] || '')); }); r.on('error', () => ok('')); r.on('timeout', () => { r.destroy(); ok(''); }); });
/* Other networks that count as home for Ray's own devices (a house he stays at): node relay.js rayhome add <address>. They are kept on the Mini
   in server/ray-home.json, never in Git, and read at every try: no restart. From there a device that already holds one of his keys is let in, and a
   new one may make its key (with his code, as at home). The Mac's own screen is another door (remote control, further down): this house alone. */
const HOME_FILE = join(HERE, 'ray-home.json'), moreHomes = () => { try { const a = JSON.parse(readFileSync(HOME_FILE, 'utf8')); return Array.isArray(a) ? a.filter(x => typeof x === 'string' && isIP(x)) : []; } catch { return []; } };
const sameHome = (h, ip) => h.includes(':') !== ip.includes(':') ? false : h.includes(':') ? net6(h) === net6(ip) : h === ip;
async function homeNet(ip) { if (!ip) return DEV; if (moreHomes().some(h => sameHome(h, String(ip).trim()))) return true; if (Date.now() - home.at > 600000) { const [v4, v6] = await Promise.all([myIp(4), myIp(6)]); if (v4 || v6) home = { at: Date.now(), v4, v6 }; } return ip.includes(':') ? !!home.v6 && net6(ip) === net6(home.v6) : !!home.v4 && ip === home.v4; }
const newPass = () => { const exp = String(Date.now() + 30 * 86400000); return { pass: exp + '.' + createHmac('sha256', rayHash()).update(exp).digest('hex'), exp: Number(exp) }; };
async function rayDevice(j, req) { const ip = req.headers['cf-connecting-ip'] || '', all = devices(), id = String(j.id || ''), d = Object.hasOwn(all, id) ? all[id] : null;
  if (j.k === 'enrol') { if (!rayPassOk(j.ray)) return { error: 'Ray seulement.' }; if (!(await homeNet(ip))) return { away: true }; const p = j.pub || {}; if (!/^[\w-]{40,48}$/.test(p.x) || !/^[\w-]{40,48}$/.test(p.y)) return { error: 'clé' }; const n = randomBytes(9).toString('base64url'); all[n] = { x: p.x, y: p.y, mark: codeMark(), made: Date.now(), on: deviceOf(req.headers['user-agent']) || '' }; keepDevices(all); log('a device of Ray’s now has its key:', all[n].on); return { id: n }; }
  if (!d || d.mark !== codeMark()) return { gone: true };
  if (!(await homeNet(ip))) { log('a device of Ray’s is away from home:', d.on); return { away: true }; }
  if (j.k === 'hello') { const n = randomBytes(24).toString('base64url'); if (nonces.size > 200) nonces.clear(); nonces.set(n, { id, at: Date.now() }); return { n }; }
  const w = nonces.get(j.n); nonces.delete(j.n); if (!w || w.id !== id || Date.now() - w.at > 60000) return { error: 'trop tard' };
  let ok = false; try { ok = verifySig('sha256', Buffer.from('vrlab-ray|' + j.n), { key: createPublicKey({ key: { kty: 'EC', crv: 'P-256', x: d.x, y: d.y }, format: 'jwk' }), dsaEncoding: 'ieee-p1363' }, Buffer.from(String(j.sig), 'base64')); } catch {}
  if (!ok) return { error: 'clé' }; d.seen = Date.now(); keepDevices(all); log('Ray is in with his own device:', d.on); return newPass(); }
/* ---- the Mac's screen from away (Dec 27, 2026; he asked for it) ----
   From home the screen opens as before. From anywhere else, only from the one network he has allowed himself on raymalone.com/mini, and for a day.
   Two proofs, both checked here: that page's passkey (status.py is asked whether the session is a real one) and Ray's code, typed again.
   The lab still needs Ray's pass, and the Mac still asks for its own account. Kept in server/ray-away.json, never in Git; one network at a time.
   POST /away { do: 'allow' | 'close' | 'look', token, code?, also? }     also: the same network's address of the other kind (IPv4 / IPv6) */
const AWAY_FILE = join(HERE, 'ray-away.json'), AWAY_FOR = 24 * 3600000, addr = a => { const s = String(a || '').trim(); return s.length < 46 && isIP(s) ? s : ''; };
const isPrivate = ip => /^(0|10|127|169\.254|192\.168|172\.(1[6-9]|2\d|3[01])|100\.(6[4-9]|[789]\d|1[01]\d|12[0-7])|22[4-9]|2[3-5]\d)\./.test(ip) || /^(::|f[cd]|fe[89ab]|ff)/i.test(ip);
const awayNow = () => { try { const a = JSON.parse(readFileSync(AWAY_FILE, 'utf8')), u = Number(a.until); return Array.isArray(a.ips) && u > Date.now() && u <= Date.now() + AWAY_FOR + 1000 ? { ips: a.ips.filter(x => addr(x)), until: u } : null; } catch { return null; } };
const awayOk = ip => { const a = awayNow(); return !!(a && addr(ip) && a.ips.some(h => sameHome(h, ip))); };
const miniKnows = token => new Promise(ok => { const s = String(token || ''); if (!s || s.length > 400) return ok(false); const b = JSON.stringify({ token: s }), r = httpRequest({ host: '127.0.0.1', port: Number(process.env.MINI_PORT || 8795), method: 'POST', path: '/status', headers: { 'content-type': 'application/json', 'content-length': Buffer.byteLength(b) }, timeout: 20000 }, a => { let t = ''; a.on('data', d => { if (t.length < 4e6) t += d; }); a.on('end', () => { let j = null; try { j = JSON.parse(t); } catch {} ok(a.statusCode === 200 && !!j && typeof j === 'object' && !j.error); }); }); r.on('error', () => ok(false)); r.on('timeout', () => { r.destroy(); ok(false); }); r.end(b); });
let awayShut = () => {};   /* closes the screen that is open from away, if one is */
function awayDoor(req, res) {
  const o = req.headers.origin, h = { 'content-type': 'application/json', 'cache-control': 'no-store', vary: 'Origin' }, out = (c, v) => { res.writeHead(c, h); res.end(JSON.stringify(v)); };
  if (o !== 'https://raymalone.com' && o !== 'https://www.raymalone.com' && !(DEV && o === 'http://localhost')) return out(403, { error: 'non' });
  h['access-control-allow-origin'] = o; h['access-control-allow-headers'] = 'content-type'; h['access-control-allow-methods'] = 'POST'; if (req.method === 'OPTIONS') { res.writeHead(204, h); return res.end(); } if (req.method !== 'POST') return out(405, { error: 'non' });
  let body = ''; req.on('data', d => { body += d; if (body.length > 2000) req.destroy(); });
  req.on('end', async () => { try {
    let j = {}; try { j = JSON.parse(body) || {}; } catch {}
    const ip = addr(req.headers['cf-connecting-ip']), show = () => { const a = awayNow(); return a ? { open: true, until: a.until, here: a.ips.some(x => sameHome(x, ip)) } : { open: false }; };
    if (!(await miniKnows(j.token))) return out(403, { error: 'login' });
    if (j.do === 'look') return out(200, show());
    if (j.do === 'close') { try { unlinkSync(AWAY_FILE); } catch {} log('the Mac’s screen is for home only again'); awayShut(); return out(200, show()); }
    if (j.do !== 'allow') return out(400, { error: 'non' });
    if (Date.now() - rayMiss.at > 600000) rayMiss = { at: Date.now(), n: 0 };
    if (rayMiss.n >= 8) return out(429, { error: 'Trop d’essais, attends 10 min' });
    if (!rayCodeOk(j.code)) { rayMiss.n++; log('the Mac’s screen from away: wrong Ray code from', ip || 'here'); return out(403, { error: 'Mauvais code Ray' }); }
    if (!ip || isPrivate(ip)) return out(400, { error: 'Je ne vois pas l’adresse de ton réseau' });
    const also = (Array.isArray(j.also) ? j.also.slice(0, 4) : []).map(addr).find(a => a && !isPrivate(a) && a.includes(':') !== ip.includes(':')), ips = also ? [ip, also] : [ip];
    writeFileSync(AWAY_FILE, JSON.stringify({ ips, until: Date.now() + AWAY_FOR }) + '\n', { mode: 0o600 }); log('the Mac’s screen may be opened for a day from', ips.join(' and ')); out(200, show());
  } catch (e) { log('away door:', e.message); if (!res.headersSent) out(500, { error: 'erreur' }); } });
}
function rayDoor(req, res) {
  const o = req.headers.origin, h = { 'content-type': 'application/json', 'cache-control': 'no-store' };
  if (o && (VOIX_ORIGINS.has(o) || /^http:\/\/localhost(:\d+)?$/.test(o))) {
    h['access-control-allow-origin'] = o; h.vary = 'Origin';
    h['access-control-allow-headers'] = 'content-type'; h['access-control-allow-methods'] = 'POST';
  }
  if (req.method === 'OPTIONS') { res.writeHead(204, h); return res.end(); }
  let body = '';
  req.on('data', d => { body += d; if (body.length > 2000) req.destroy(); });
  req.on('end', async () => {
    { let j = null; try { j = JSON.parse(body); } catch {} if (j && /^(enrol|hello|sign)$/.test(j.k) && rayHash()) { let r; try { r = await rayDevice(j, req); } catch (e) { r = { error: 'erreur' }; log('ray device:', e.message); } res.writeHead(200, h); return res.end(JSON.stringify(r)); } }
    if (Date.now() - rayMiss.at > 600000) rayMiss = { at: Date.now(), n: 0 };
    let out;
    if (!rayHash()) out = { error: 'Pas encore de code : node relay.js raycode <code>' };
    else if (rayMiss.n >= 8) out = { error: 'Trop d’essais, attends 10 min' };
    else {
      let code = ''; try { code = JSON.parse(body).code; } catch {}
      if (rayCodeOk(code)) {
        const exp = String(Date.now() + 30 * 86400000);
        out = { pass: exp + '.' + createHmac('sha256', rayHash()).update(exp).digest('hex'), exp: Number(exp) };
        log('Ray’s code accepted from', req.headers['cf-connecting-ip'] || 'here');
      } else {
        rayMiss.n++;
        out = { error: 'Mauvais code' };
        log('wrong Ray code from', req.headers['cf-connecting-ip'] || 'here');
      }
    }
    res.writeHead(200, h); res.end(JSON.stringify(out));
  });
}
const STATS_ORIGINS = new Set(['https://raymalone.com', 'https://www.raymalone.com', 'https://raymalonemac.github.io']);
const statsKey = () => { try { return readFileSync(KEY_FILE, 'utf8').trim(); } catch { return ''; } };
let keyMiss = { at: 0, n: 0 };
/* Spaces, dashes and capitals do not count, so a key read off a screen and
   typed on a phone still fits. */
const norm = k => String(k || '').toLowerCase().replace(/[\s-]/g, '');
function keyOk(req) {
  const want = norm(statsKey()), got = norm(req.headers['x-stats-key']);
  if (!want || want.length < 16) return false;
  if (Date.now() - keyMiss.at > 60000) keyMiss = { at: Date.now(), n: 0 };
  if (keyMiss.n >= 20) return 'rest';                    /* too many wrong keys: a minute's rest */
  const a = Buffer.from(want), b = Buffer.from(got);
  const ok = a.length === b.length && timingSafeEqual(a, b);
  if (!ok) {
    keyMiss.n++;
    /* enough to tell a typo from a stale key, without writing the key down */
    log('stats page: wrong key from', req.headers['cf-connecting-ip'] || 'somewhere',
        got ? `(${got.length} characters, starts ${got.slice(0, 2)}…; the key is ${want.length}, starts ${want.slice(0, 2)}…)` : '(none sent)');
  }
  return ok;
}
const cors = (req, res) => {
  const o = req.headers.origin;
  if (o && STATS_ORIGINS.has(o)) {
    res.setHeader('access-control-allow-origin', o);
    res.setHeader('vary', 'origin');
    res.setHeader('access-control-allow-headers', 'x-stats-key');
    res.setHeader('access-control-allow-methods', 'GET, POST');
    res.setHeader('access-control-max-age', '600');
  }
};
/* ---- a text when somebody comes in -----------------------------------------
   Set on the Mini, kept in server/notify.json (never committed):
     node relay.js notify sms <SID> <token> <from> <to>   (a real text, Twilio)
     node relay.js notify ntfy my-secret-topic           (the free ntfy app)
     node relay.js notify watch <cell> "Name, Other name"  (a text to somebody else when one of these comes in)
     node relay.js notify test | off [sms|ntfy|watch]
   Sent when they really go in, not when the front page opens. One text per visit; the same person back within ten minutes sends none. */
const NOTIFY_FILE = join(HERE, 'notify.json');
const notifyCfg = () => { try { return JSON.parse(readFileSync(NOTIFY_FILE, 'utf8')); } catch { return {}; } };
const lastTold = new Map();
const e164 = n => { const d = String(n || '').replace(/[^\d+]/g, ''); return d.startsWith('+') ? d : d.length === 10 ? '+1' + d : d.length === 11 && d[0] === '1' ? '+' + d : d; };
/* one text through Twilio, to whoever */
const sendSMS = (t, to, text) => fetch(`https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(t.sid)}/Messages.json`, { method: 'POST', headers: { authorization: 'Basic ' + Buffer.from(t.sid + ':' + t.token).toString('base64'), 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ From: t.from, To: to, Body: text }), signal: AbortSignal.timeout(10000) })
  .then(async r => { const d = await r.json().catch(() => ({})); if (!r.ok) { log('could not send the SMS:', `${r.status} ${d.code || ''} ${d.message || ''}`.trim()); return 'sms failed'; } return 'sms sent (' + (d.status || 'queued') + ')'; }).catch(e => { log('could not send the SMS:', e.message); return 'sms failed'; });
/* Some names have somebody of their own to tell (names and numbers are in notify.json on the Mini, never here).
   Accents, capitals, spaces and hyphens do not matter. One text each time they come in, with no quiet time between visits. */
const plainName = n => String(n || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
function tellWatch(c) {
  if (DEV && !process.env.NOTIFY_IN_DEV) return; const cfg = notifyCfg(), t = cfg.twilio, n = plainName(c.name); if (!n || !Array.isArray(cfg.watch) || !t || !t.sid) return;
  for (const w of cfg.watch) { if (!w.to || !(w.names || []).some(x => plainName(x) === n)) continue; const k = w.to + '|' + n; if ((c.watchTold ??= new Set()).has(k)) continue; c.watchTold.add(k); const dev = deviceOf(c.ua);
    sendSMS(t, w.to, `${c.name} vient d’entrer dans le VR Lab${dev ? ' sur ' + dev : ''}.`).then(r => log('watch:', c.name, r)); }
}
function notify(text, { force = false, who = '' } = {}) {
  const cfg = notifyCfg();
  if (!cfg.ntfy && !cfg.twilio) return Promise.resolve('nothing set');
  if (!force && who) {
    const quiet = (cfg.quietMinutes ?? 10) * 60000, t = lastTold.get(who) || 0;
    if (Date.now() - t < quiet) return Promise.resolve('quiet');
    lastTold.set(who, Date.now());
  }
  const jobs = [];
  if (cfg.ntfy) jobs.push(fetch('https://ntfy.sh/' + encodeURIComponent(cfg.ntfy), {
      method: 'POST', body: text, headers: { Title: 'VR Lab', Tags: 'eyeglasses' }, signal: AbortSignal.timeout(8000) })
    .then(r => (r.ok ? 'ntfy sent' : 'ntfy HTTP ' + r.status))
    .catch(e => { log('could not send the ntfy note:', e.message); return 'ntfy failed'; }));
  /* A real SMS, through Twilio: from the number bought there to your phone.
     Twilio answers with the message's id at once; we log any refusal. */
  if (cfg.twilio && cfg.twilio.sid && cfg.twilio.token && cfg.twilio.from && cfg.twilio.to) {
    const t = cfg.twilio;
    jobs.push(fetch(`https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(t.sid)}/Messages.json`, {
        method: 'POST',
        headers: { authorization: 'Basic ' + Buffer.from(t.sid + ':' + t.token).toString('base64'),
                   'content-type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ From: t.from, To: t.to, Body: text.replace(/🥽\s*/, '') }),
        signal: AbortSignal.timeout(10000) })
      .then(async r => {
        const d = await r.json().catch(() => ({}));
        if (!r.ok) { log('could not send the SMS:', `${r.status} ${d.code || ''} ${d.message || ''}`.trim()); return 'sms failed'; }
        return 'sms sent (' + (d.status || 'queued') + ')';
      })
      .catch(e => { log('could not send the SMS:', e.message); return 'sms failed'; }));
  }
  return Promise.all(jobs).then(r => r.join(', '));
}
/* ---- a text when a new version is live -------------------------------------
   The site is this repository's main branch, served by GitHub Pages a minute or two after each push. The relay looks
   at the branch's head every 75 seconds (git ls-remote: nothing to run out of). When it has moved, it takes a file
   the new version changed and asks the site for it until the site answers with the new one: then the version is
   really live, and one text goes out with the commit's first line. Several pushes close together make one text, for
   the last of them. If the site has not caught up after eight minutes the text goes anyway and says so. */
const REPO_DIR = join(HERE, '..'), SITE = 'https://raymalonemac.github.io/vr-lab/';
const git = (...args) => new Promise(res => execFile('git', args, { cwd: REPO_DIR, timeout: 25000, maxBuffer: 8 << 20 }, (e, out) => res(e ? null : String(out))));
function watchLive() {
  let seen = null, want = null, since = 0, busy = false;
  const tick = async () => {
    if (busy) return; busy = true;
    try {
      const out = await git('ls-remote', 'origin', 'refs/heads/main'), sha = out && out.trim().split(/\s+/)[0];
      if (!sha || !/^[0-9a-f]{40}$/.test(sha)) return;
      if (seen === null) { seen = sha; return; }
      if (sha !== seen && sha !== want) { want = sha; since = Date.now(); await git('fetch', '--quiet', 'origin', 'main'); }
      if (!want) return;
      const names = ((await git('diff', '--name-only', seen, want)) || '').split('\n').filter(n => /\.(js|html|css|json)$/.test(n) && !/^(server|tools)\//.test(n));
      let live = !names.length && Date.now() - since > 150000;      /* nothing the site serves changed: nothing to wait for */
      for (const f of names.slice(0, 4)) { const mine = await git('show', want + ':' + f); if (mine === null) continue;
        try { const r = await fetch(SITE + f + '?v=' + want.slice(0, 12), { cache: 'no-store', signal: AbortSignal.timeout(10000) }); live = r.ok && (await r.text()) === mine; } catch { live = false; }
        break; }
      if (!live && Date.now() - since < 8 * 60000) return;
      const subject = ((await git('log', '-1', '--format=%s', want)) || '').trim(), n = +((await git('rev-list', '--count', seen + '..' + want)) || '1');
      const sent = want; seen = want; want = null;
      const r = await notify(`VR Lab : nouvelle version en ligne${live ? '' : ' (pas encore vérifiée)'}${n > 1 ? ', ' + n + ' envois' : ''}. ${subject}`.slice(0, 300), { force: true });
      log('a new version is live:', sent.slice(0, 7), '·', r);
    } catch (e) { log('watching for new versions:', e.message); } finally { busy = false; }
  };
  tick(); setInterval(tick, 75000).unref();
}
/* ---- the lab's spoken lines, in the real voice ------------------------------
   voix/lignes.json (on the main branch) lists every fixed line the lab says. Those that have no recording yet, neither
   in voix/ nor here, are said once by the voice studio on this Mac and kept in server/voix-out/<id>.wav (never
   committed as they are: they are made small first, then put in voix/<id>.m4a). The id is the text's own hash (voix-lab.js). */
const lineId = t => { let h = 0x811c9dc5; for (const b of Buffer.from(t, 'utf8')) h = Math.imul(h ^ b, 16777619) >>> 0; return h.toString(16).padStart(8, '0'); };
function makeLines() {
  const dir = join(HERE, 'voix-out'); const cannot = new Set(), tries = new Map(); let busy = false, quiet = 0;
  /* a few words with a colon after them send the voice into an endless take: it is given a full stop instead */
  const spoken = (t, l) => t.replace(/\s*[:：]\s*$/, l === 'zh' || l === 'ja' ? '。' : '.');
  const tick = async () => {
    if (busy || Date.now() < quiet) return; busy = true;
    try {
      const src = await git('show', 'origin/main:voix/lignes.json'), done = await git('ls-tree', '--name-only', 'origin/main', 'voix/'); if (!src || done === null) return;
      for (const it of JSON.parse(src)) { const text = typeof it === 'string' ? it : it.t, l = typeof it === 'string' ? 'fr' : ['es', 'zh', 'ja', 'ru', 'pl', 'tr'].includes(it.l) ? it.l : 'en', id = lineId(l === 'fr' ? text : l + '2|' + text), f = join(dir, id + '.wav'); if (typeof text !== 'string' || text.length > 400 || done.includes(id + '.m4a') || existsSync(f) || cannot.has(l)) continue; const T = tries.get(id) || { n: 0, at: 0 }; if (Date.now() < T.at) continue;
        const r = await fetch(`http://127.0.0.1:${VOIX_PORT}/say`, { method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://raymalone.com' }, body: JSON.stringify({ voice: l === 'fr' ? 'a13' : 'annette', age: 17, style: 'douce', seed: 1, speed: 1, pitch: 0, take: T.n, lang: l, text: spoken(text, l), stream: false }), signal: AbortSignal.timeout(T.n ? 420000 : 120000) }).catch(e => { if (!/abort|timeout/i.test(e.message)) throw e; return null; });
        if (!r) { T.n++; T.at = Date.now() + (T.n > 4 ? 6 * 3600000 : 10 * 60000); tries.set(id, T); log('this line does not come out, another take later:', id, l, text.slice(0, 40)); await new Promise(k => setTimeout(k, 5000)); continue; }   /* one stuck line no longer holds up the others */
        if (!r.ok) { if (l !== 'fr' && l !== 'en') { cannot.add(l); setTimeout(() => cannot.delete(l), 3600000).unref(); log('the studio cannot say', l, r.status); continue; } throw new Error('the studio says ' + r.status); } mkdirSync(dir, { recursive: true }); writeFileSync(f, Buffer.from(await r.arrayBuffer())); log('said:', id, text.slice(0, 40)); }
    } catch (e) { quiet = Date.now() + 15 * 60000; log('the spoken lines:', e.message); } finally { busy = false; }
  };
  tick(); setInterval(tick, 60000).unref();
}
/* ---- starting again by itself --------------------------------------------
   A running program keeps the code it was started with. So the relay watches its own files: when they have changed and
   the new ones hold together (they parse, and the little command line runs on them), it stops, and launchd (KeepAlive)
   starts it again with the new code, in about a second. It waits for the lab to be empty, half an hour at most; the
   pages reconnect by themselves. New code that does not hold together is left alone and said so in the log: the old
   relay goes on working. If the folder has not followed the main branch by itself, it is brought forward first, and
   only if that is a plain step forward. */
const SELF = ['relay.js', 'accounts.js', 'invites.js'];
function renewSelf(stop) {
  const run = (...args) => new Promise(res => execFile(process.execPath, args, { cwd: HERE, timeout: 20000 }, (e, out, err) => res(e ? String(err || e.message).split('\n').filter(Boolean).slice(0, 3).join(' ') : null)));
  const print = () => { const h = createHash('sha1'); for (const f of SELF) h.update(readFileSync(join(HERE, f))); return h.digest('hex'); };
  const mine = print(), EVERY = +process.env.RENEW_MS || 30000; let saw = mine, bad = null, ready = 0, behind = 0, busy = false;
  const tick = async () => {
    if (busy) return; busy = true;
    try {
      const now = print();
      if (now === mine) { ready = 0;
        if (!DEV) { const d = await git('diff', '--name-only', 'HEAD', 'origin/main', '--', ...SELF.map(f => 'server/' + f)); if (!d || !d.trim()) behind = 0; else if (++behind === 6) { const r = await git('merge', '--ff-only', 'origin/main'); log(r === null ? 'the relay’s files are behind and could not be brought forward' : 'the relay’s files are brought forward'); } }
        return; }
      if (now !== saw) { saw = now; return; }               /* still being written: look again next time */
      if (now === bad) return;
      if (!ready) { for (const f of SELF) { const e = await run('--check', join(HERE, f)); if (e) { bad = now; log('new relay code does not parse, staying as I am:', f, e); return; } }
        const e = await run(join(HERE, 'relay.js'), 'list'); if (e) { bad = now; log('new relay code does not run, staying as I am:', e); return; } ready = Date.now(); log('new relay code is here: starting again as soon as the lab is empty'); }
      if ([...clients.values()].some(c => c.ok) && Date.now() - ready < (+process.env.RENEW_WAIT || 30 * 60000)) return;
      log('starting again with the new code'); stop();
    } catch (e) { log('watching my own files:', e.message); } finally { busy = false; }
  };
  setInterval(tick, EVERY).unref();
}

/* The arrival text, once per visit. The quiet ten minutes are per person
   (name and address together), so one anonymous visitor never silences the
   next one. */
function tellIn(c) {
  if (c.toldIn) return;
  c.toldIn = true; tellWatch(c);
  clearTimeout(c.inTimer);
  if (DEV && !process.env.NOTIFY_IN_DEV) return;
  const others = [...clients.values()].filter(x => x.ok && x !== c).map(x => x.name);
  const dev = deviceOf(c.ua);
  notify(`🥽 ${c.name} vient d’entrer dans le VR Lab${dev ? ' sur ' + dev : ''}${c.invite ? '' : ' (porte ouverte)'}.` +
         (others.length ? ` Aussi présents : ${others.join(', ')}.` : ''), { who: c.name + '|' + c.ip });
}

/* The page connects as soon as it opens, to show who is inside. That is not a visit: the text waits for
   the page to say the visitor has gone past the front page. With a name, tell at once; still "someone",
   give the name up to 20 s to come (or until they leave), so the text says who it is. */
function cameIn(c) {
  if (c.inside) return;
  c.inside = true;
  folk();
  if (c.name && c.name !== 'someone') tellIn(c);
  else c.inTimer = setTimeout(() => tellIn(c), 20000);
}

const deviceOf = ua => /Quest 3/i.test(ua) ? 'un Quest 3' : /Quest 2/i.test(ua) ? 'un Quest 2' : /Quest|OculusBrowser/i.test(ua) ? 'un Quest'
  : /iPhone/i.test(ua) ? 'un iPhone' : /iPad/i.test(ua) ? 'un iPad' : /Android/i.test(ua) ? 'Android' : /Macintosh/i.test(ua) ? 'un Mac' : /Windows/i.test(ua) ? 'Windows' : '';

const atHome = req => !req.headers['cf-connecting-ip'] && !req.headers['cf-ray'] &&
  /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(String(req.headers.host || ''));
/* ---------- saved avatars, behind a secret code ----------
   A code is two French words and a number (SAPIN-LUNE-47): easy to say,
   easy to type on a headset. Only a hash of it is kept, in looks.json
   (never committed). 20 wrong guesses from one address in an hour and
   that address waits. */
const LOOKS_FILE = join(HERE, 'looks.json');
const WORDS = ['SAPIN', 'LUNE', 'ETOILE', 'NEIGE', 'SOLEIL', 'NUAGE', 'POMME', 'CERISE', 'BIJOU', 'FUSEE', 'PLUME', 'TIGRE',
  'LAPIN', 'RENARD', 'HIBOU', 'CASTOR', 'ORANGE', 'CITRON', 'GATEAU', 'BONBON', 'PIRATE', 'DRAGON', 'FLEUR', 'OCEAN',
  'VOLCAN', 'COMETE', 'GUITARE', 'TAMBOUR', 'PINGOUIN', 'BALEINE', 'MOUFLE', 'TUQUE', 'CHOCOLAT', 'BISCUIT', 'CRAYON', 'ROBOT',
  'LICORNE', 'CASTEL', 'ARBRE', 'RIVIERE', 'MONTAGNE', 'PAPILLON', 'COCCINELLE', 'TORTUE', 'PANDA', 'KOALA', 'ZEBRE', 'GIRAFE'];
let LOOKS = {};
try { LOOKS = JSON.parse(readFileSync(LOOKS_FILE, 'utf8')); } catch { LOOKS = {}; }
const saveLooks = () => { try { writeFileSync(LOOKS_FILE, JSON.stringify(LOOKS)); } catch (e) { log('could not save looks.json:', e.message); } };
const normCode = v => String(v || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z0-9]+/g, '-').replace(/^-|-$/g, '');
const hashCode = v => createHash('sha256').update('vrlab-look:' + normCode(v)).digest('hex');
const newCode = () => {
  for (;;) {
    const b = randomBytes(3);
    const code = WORDS[b[0] % WORDS.length] + '-' + WORDS[b[1] % WORDS.length] + '-' + (10 + b[2] % 90);
    if (!LOOKS[hashCode(code)]) return code;
  }
};
const lookMiss = new Map();   /* ip -> { n, since } */
function lookTooMany(ip) {
  const m = lookMiss.get(ip);
  if (!m || Date.now() - m.since > 3600e3) return false;
  return m.n >= 20;
}
function lookMissed(ip) {
  const m = lookMiss.get(ip);
  if (!m || Date.now() - m.since > 3600e3) lookMiss.set(ip, { n: 1, since: Date.now() });
  else m.n++;
}

const json = (res, o) => { res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' }); res.end(JSON.stringify(o)); };

/* the end of a log file, without reading all of it */
function tail(file, bytes = 96 * 1024, most = 800) {
  let fd;
  try {
    fd = openSync(file, 'r');
    const size = fstatSync(fd).size, n = Math.min(size, bytes), buf = Buffer.alloc(n);
    readSync(fd, buf, 0, n, size - n);
    const lines = buf.toString('utf8').split('\n');
    if (size > n) lines.shift();                       /* half a line */
    return { file, size, lines: lines.filter(l => l.length).slice(-most) };
  } catch (e) { return { file, error: e.code === 'ENOENT' ? 'no such file' : e.code === 'EACCES' ? 'not allowed to read it' : e.message, lines: [] }; }
  finally { if (fd !== undefined) try { closeSync(fd); } catch {} }
}
const TUNNEL_LOGS = ['/Library/Logs/com.cloudflare.cloudflared.err.log', '/Library/Logs/com.cloudflare.cloudflared.out.log'];
function logOf(which) {
  if (which === 'file') return tail(join(HERE, 'relay.log'));
  if (which === 'tunnel') {
    for (const f of TUNNEL_LOGS) { const t = tail(f); if (!t.error || f === TUNNEL_LOGS[TUNNEL_LOGS.length - 1]) return t; }
  }
  return { file: '(since the relay started)', lines: LOGS.map(l => new Date(l.at).toTimeString().slice(0, 8) + ' ' + l.line) };   /* the Mini's own clock */
}

/* is the room reachable from outside, the way a guest's headset reaches it? */
let tunnelCache = { at: 0, v: null };
async function tunnelCheck() {
  if (Date.now() - tunnelCache.at < 20000 && tunnelCache.v) return tunnelCache.v;
  const host = Inv.load().host;
  let v;
  if (!host) v = { ok: false, why: 'no host set (node relay.js host …)' };
  else {
    const t0 = Date.now();
    try {
      const r = await fetch('https://' + host + '/health', { signal: AbortSignal.timeout(4000) });
      const body = (await r.text()).trim();
      v = { ok: r.ok && body.startsWith('ok'), host, status: r.status, body: body.slice(0, 60), ms: Date.now() - t0 };
    } catch (e) { v = { ok: false, host, why: e.name === 'TimeoutError' ? 'no answer in 4 s' : (e.cause && e.cause.code) || e.message }; }
  }
  tunnelCache = { at: Date.now(), v };
  return v;
}

/* Clear stats: the counters and recent visits start again from now. The
   people in the lab, the logs and the guest list are left alone. */
function clearStats() {
  Object.assign(STATS, {
    started: Date.now(), joins: 0, peak: [...clients.values()].filter(x => x.ok).length, peakAt: Date.now(),
    refused: { code: 0, origin: 0, full: 0, rate: 0, roomFull: 0 },
    msgs: {}, bytesIn: 0, bytesOut: 0, spaces: {}, sessions: [],
  });
  for (const c of clients.values()) { c.bytesIn = 0; c.bytesOut = 0; c.total = 0; }
  log('stats cleared');
}

async function statsNow() {
  const now = Date.now(), store = Inv.load();
  const people = [...clients.values()].map(c => ({
    id: c.id, name: c.name || '(saying hello)', ok: c.ok, invite: c.invite || null, space: c.space,
    lead: !!(c.space && rooms.has(c.space) && rooms.get(c.space).lead === c.id),
    ip: c.ip, country: c.country, ua: c.ua, since: c.since, msgs: c.total,
    up: c.bytesIn, down: c.bytesOut, trail: c.trail, alive: c.alive,
  }));
  const roomList = [...rooms].filter(([, r]) => r.members.size).map(([space, r]) => ({
    space, members: [...r.members].map(id => (clients.get(id) || {}).name || id),
    lead: (clients.get(r.lead) || {}).name || null, state: r.state != null,
    stateBytes: r.state != null ? JSON.stringify(r.state).length : 0, stateAt: r.at,
  }));
  const mem = process.memoryUsage();
  return {
    now, started: BOOT, uptime: now - BOOT, counting: STATS.started,
    host: store.host || null, open: !!store.open, port: PORT, dev: DEV,
    machine: { name: os.hostname(), node: process.version, load: os.loadavg(), free: os.freemem(), total: os.totalmem(),
               rss: mem.rss, heap: mem.heapUsed, sysUp: os.uptime() * 1000 },
    limits: { clients: MAX_CLIENTS, room: MAX_ROOM, rate: MAX_RATE },
    counts: { now: people.filter(p => p.ok).length, sockets: clients.size, joins: STATS.joins, peak: STATS.peak, peakAt: STATS.peakAt,
              refused: STATS.refused, msgs: STATS.msgs, bytesIn: STATS.bytesIn, bytesOut: STATS.bytesOut, spaces: STATS.spaces },
    people, rooms: roomList, sessions: STATS.sessions,
    invites: store.invites.map(i => ({ name: i.name, used: i.used || 0, last: i.last || null, made: i.made || null, revoked: !!i.revoked })),
    tunnel: await tunnelCheck(),
  };
}

const clean = s => String(s || '').replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, NAME_MAX) || 'someone';
const num = v => (typeof v === 'number' && Number.isFinite(v) ? Math.round(v * 1000) / 1000 : 0);
const vec = (a, n) => (Array.isArray(a) && a.length === n ? a.map(num) : null);

function log(...a) {
  console.log(new Date().toISOString().slice(11, 19), ...a);
  LOGS.push({ at: Date.now(), line: a.map(String).join(' ') });
  if (LOGS.length > 600) LOGS.splice(0, LOGS.length - 600);
}

// ---- the voice studio, passed through -----------------------------------------
const VOIX_PORT = Number(process.env.VOIX_PORT || 8793);
const VOIX_ORIGINS = new Set(['https://raymalone.com', 'https://www.raymalone.com', 'https://raymalonemac.github.io']);
function proxyVoix(req, res) {
  const headers = { 'content-type': req.headers['content-type'] || 'application/json' };
  if (req.headers['content-length']) headers['content-length'] = req.headers['content-length'];
  if (req.headers.origin) headers.origin = req.headers.origin;
  for (const h of ['access-control-request-method', 'access-control-request-headers'])
    if (req.headers[h]) headers[h] = req.headers[h];
  const up = httpRequest({ host: '127.0.0.1', port: VOIX_PORT, method: req.method,
                           path: req.url.slice('/voix'.length) || '/', headers, timeout: 180000 }, r => {
    res.writeHead(r.statusCode, r.headers);
    r.pipe(res);
  });
  const down = () => {
    if (!res.headersSent) {
      const h = { 'content-type': 'application/json' };
      if (VOIX_ORIGINS.has(req.headers.origin)) { h['access-control-allow-origin'] = req.headers.origin; h.vary = 'Origin'; }
      res.writeHead(503, h);
    }
    res.end(JSON.stringify({ error: 'Le studio ne tourne pas sur le Mac mini (studio.py).' }));
  };
  up.on('error', down);
  up.on('timeout', () => up.destroy());
  req.pipe(up);
}

// ---- the Mac mini status page, passed through ---------------------------------
const MINI_PORT = Number(process.env.MINI_PORT || 8795);
/* Ray inside VR has no passkey there: a request carrying a valid Ray pass
   ("ray" in its JSON body) is vouched for with x-ray-ok, a secret shared with
   status.py through server/mini-ray.txt (made here, never in Git). Headers
   from outside are never passed on, so nobody can send x-ray-ok themselves. */
const MINI_RAY_FILE = join(HERE, 'mini-ray.txt');
function miniRaySecret() {
  try { const t = readFileSync(MINI_RAY_FILE, 'utf8').trim(); if (t) return t; } catch {}
  const t = randomBytes(24).toString('hex');
  try { writeFileSync(MINI_RAY_FILE, t + '\n', { mode: 0o600 }); } catch {}
  return t;
}
function proxyMini(req, res) {
  const chunks = []; let size = 0;
  req.on('data', c => { size += c.length; if (size < 65536) chunks.push(c); });
  req.on('end', () => {
    const body = Buffer.concat(chunks);
    const headers = { 'content-type': req.headers['content-type'] || 'application/json', 'content-length': body.length };
    if (req.headers.origin) headers.origin = req.headers.origin;
    for (const h of ['access-control-request-method', 'access-control-request-headers'])
      if (req.headers[h]) headers[h] = req.headers[h];
    if (req.method === 'POST' && body.length) {
      try { const j = JSON.parse(body.toString('utf8')); if (j && rayPassOk(j.ray)) headers['x-ray-ok'] = miniRaySecret(); } catch {}
    }
    const up = httpRequest({ host: '127.0.0.1', port: MINI_PORT, method: req.method,
                             path: req.url.slice('/mini'.length) || '/', headers, timeout: 60000 }, r => {
      res.writeHead(r.statusCode, r.headers);
      r.pipe(res);
    });
    const down = () => {
      if (!res.headersSent) {
        const h = { 'content-type': 'application/json' };
        if (STATS_ORIGINS.has(req.headers.origin)) { h['access-control-allow-origin'] = req.headers.origin; h.vary = 'Origin'; }
        res.writeHead(503, h);
      }
      res.end(JSON.stringify({ error: 'La page d’état ne tourne pas sur le Mac mini (mini/status.py).' }));
    };
    up.on('error', down);
    up.on('timeout', () => up.destroy());
    up.end(body);
  });
}

// ---- the server -----------------------------------------------------------
function serve() {
  const store = Inv.load();
  const live = store.invites.filter(i => !i.revoked).length;
  if (!live) {
    console.log('\nNobody can get in yet. Make the first invite:\n');
    console.log('    node relay.js invite "Dave"\n');
  }

  const http = createServer(async (req, res) => {
    if (req.url === '/health') {
      res.writeHead(200, { 'content-type': 'text/plain' });
      return res.end('ok ' + clients.size + '\n');
    }
    /* The page on the Mini. Only for a browser on the Mini itself: whatever
       comes in through the tunnel carries Cloudflare's headers and the public
       host name, and gets the same 'nothing here' as any other path. */
    /* the same numbers from raymalone.com, with the key */
    if (req.url.startsWith('/admin/') && !atHome(req) && STATS_ORIGINS.has(req.headers.origin)) {
      cors(req, res);
      if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }
      const k = keyOk(req);
      if (k === 'rest') { res.writeHead(429, { 'content-type': 'text/plain' }); return res.end('wait a minute\n'); }
      if (k) {
        const path = req.url.split('?')[0];
        if (path === '/admin/stats.json') return json(res, await statsNow());
        if (path === '/admin/log.json') return json(res, logOf(new URL(req.url, 'http://x').searchParams.get('file') || 'live'));
        if (path === '/admin/clear' && req.method === 'POST') { clearStats(); return json(res, { ok: true }); }
      }
      res.writeHead(401, { 'content-type': 'text/plain' });
      return res.end('no\n');
    }
    if (req.url.startsWith('/admin') && atHome(req)) {
      const path = req.url.split('?')[0];
      if (path === '/admin' || path === '/admin/') {
        res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' });
        try { return res.end(readFileSync(join(HERE, 'admin.html'))); } catch { return res.end('admin.html is missing'); }
      }
      if (path === '/admin/stats.json') return json(res, await statsNow());
      if (path === '/admin/clear' && req.method === 'POST') { clearStats(); return json(res, { ok: true }); }
      if (path === '/admin/log.json') {
        const which = new URL(req.url, 'http://x').searchParams.get('file') || 'live';
        return json(res, logOf(which));
      }
    }
    /* the voice studio (studio.py on this Mini, ~/voice-engine), for
       raymalone.com/voix and the hidden room in the lab: passed straight
       through. The studio checks its own code and origins. */
    if (req.url === '/voix' || req.url.startsWith('/voix/')) return proxyVoix(req, res);
    /* Ray's code, checked here (see rayCodeOk) */
    if (req.url === '/ray') return rayDoor(req, res);
    if (req.url === '/away') return awayDoor(req, res);
    /* Ray shows somebody the door: POST /kick { ray: <pass>, name, ip? } */
    if (req.url === '/kick') {
      const o = req.headers.origin, h = { 'content-type': 'application/json', 'cache-control': 'no-store' };
      if (okOrigin(o) && o) { h['access-control-allow-origin'] = o; h.vary = 'Origin'; h['access-control-allow-headers'] = 'content-type'; h['access-control-allow-methods'] = 'POST'; }
      if (req.method === 'OPTIONS') { res.writeHead(204, h); return res.end(); }
      let body = ''; req.on('data', d => { body += d; if (body.length > 4000) req.destroy(); });
      req.on('end', () => { let j = {}; try { j = JSON.parse(body); } catch {}
        if (!rayPassOk(j.ray)) { res.writeHead(403, h); return res.end(JSON.stringify({ error: 'Ray seulement.' })); }
        let n = 0;
        for (const c of [...clients.values()]) {
          if (c.ray || String(c.name) !== String(j.name) || (j.ip && c.ip !== j.ip)) continue;
          n++; send(c, { t: 'kicked' }); log('kicked out by Ray:', c.name, 'from', c.ip);
          setTimeout(() => { try { c.ws.close(4001, 'kicked'); } catch {} drop(c, 'kicked'); }, 300);
        }
        res.writeHead(200, h); res.end(JSON.stringify({ ok: n })); });
      return;
    }
    /* what was written on the phones, for Ray alone: POST /messages { ray: <pass>, name?, clear? } */
    if (req.url === '/messages') {
      const o = req.headers.origin, h = { 'content-type': 'application/json', 'cache-control': 'no-store' };
      if (okOrigin(o) && o) { h['access-control-allow-origin'] = o; h.vary = 'Origin'; h['access-control-allow-headers'] = 'content-type'; h['access-control-allow-methods'] = 'POST'; }
      if (req.method === 'OPTIONS') { res.writeHead(204, h); return res.end(); }
      let body = ''; req.on('data', d => { body += d; if (body.length > 4000) req.destroy(); });
      req.on('end', () => { let j = {}; try { j = JSON.parse(body) || {}; } catch {}
        if (!rayPassOk(j.ray)) { res.writeHead(403, h); return res.end(JSON.stringify({ error: 'Ray seulement.' })); }
        let gone; if (j.clear === true) { try { writeFileSync(MESSAGES_FILE, '', { mode: 0o600 }); gone = 1; log('the written messages were erased from Ray’s phone'); } catch (e) { res.writeHead(500, h); return res.end(JSON.stringify({ error: 'Le Mac mini n’a pas pu effacer le journal.' })); } }
        res.writeHead(200, h); res.end(JSON.stringify({ ...readMessages({ name: String(j.name || '') }), cleared: gone })); });
      return;
    }
    /* the Mac mini status page (raymalone.com/mini): it checks its own passkeys */
    if (req.url === '/mini' || req.url.startsWith('/mini/')) return proxyMini(req, res);
    res.writeHead(404, { 'content-type': 'text/plain' });
    res.end('nothing here\n');
  });

  const wss = new WebSocketServer({ noServer: true, maxPayload: MAX_MSG });

  /* ---- remote control of this Mac from the VR Lab (/vnc) ----
     A plain pipe to the Mac's own Screen Sharing (127.0.0.1:5900), which then
     asks for the Mac account itself. The pipe only opens for Ray's pass AND
     from the house's own network (see atHome below), or from the one network
     he allowed for a day (see awayDoor above).
     One session at a time, an hour at most. */
  /* Home only. The screen opens for Ray's pass when the caller comes from the same router as this Mac mini:
     its public address must be the mini's own (same IPv4, or the same IPv6 /64). No phone approval. /admin stays home only. */
  let homeIPs = (process.env.MINI_HOME_IPS || '').split(',').map(x => x.trim()).filter(Boolean), homeAt = 0, homeBusy = false;
  async function learnHome() {
    if (homeBusy || process.env.MINI_HOME_IPS) return; homeBusy = true;
    const got = [];
    for (const u of ['https://1.1.1.1/cdn-cgi/trace', 'https://[2606:4700:4700::1111]/cdn-cgi/trace']) {
      try { const r = await fetch(u, { signal: AbortSignal.timeout(6000) }); const m = /^ip=(.+)$/m.exec(await r.text()); if (m && !got.includes(m[1].trim())) got.push(m[1].trim()); } catch { /* that family is not routed here */ }
    }
    if (got.length) { if (got.join() !== homeIPs.join()) log('remote control: home is', got.join(' and ')); homeIPs = got; homeAt = Date.now(); }
    homeBusy = false;
  }
  const net64 = ip => {                                   /* the first four groups of an IPv6 address, zero-filled */
    const [a, b = ''] = ip.toLowerCase().split('%')[0].split('::'), h = a ? a.split(':') : [], t = b ? b.split(':') : [];
    const g = ip.includes('::') ? [...h, ...Array(Math.max(0, 8 - h.length - t.length)).fill('0'), ...t] : h;
    return g.slice(0, 4).map(x => x.replace(/^0+(?=.)/, '')).join(':');
  };
  const sameNet = (a, b) => a.includes(':') !== b.includes(':') ? false : a.includes(':') ? net64(a) === net64(b) : a === b;
  const atHome = req => {
    const ip = String(req.headers['cf-connecting-ip'] || '').trim();
    if (!ip) return /^(::1|127\.|::ffff:127\.)/.test(req.socket.remoteAddress || '');   /* straight to this machine, no tunnel */
    if (Date.now() - homeAt > 60000) learnHome();          /* the house may have a new address: the lab knocks again in a moment */
    return homeIPs.some(h => sameNet(h, ip));
  };
  learnHome(); setInterval(learnHome, 10 * 60000).unref();
  if (!DEV) makeLines();
  if (process.env.VERSION_TEXTS) watchLive();   /* a text each time a new version is live: OFF unless VERSION_TEXTS=1 (asked, Dec 2026) */
  const vncWss = new WebSocketServer({ noServer: true, maxPayload: 4 * 1024 * 1024, handleProtocols: () => 'binary' });
  /* Ray's pass rides in the socket's protocol list ("ray.<pass>"), not in the address */
  const vncPass = req => (String(req.headers['sec-websocket-protocol'] || '').split(',').map(x => x.trim()).find(x => x.startsWith('ray.')) || '').slice(4);
  let vncLive = null;
  vncWss.on('connection', (ws, req) => {
    const ip = req.headers['cf-connecting-ip'] || 'here';
    if (vncLive) { try { vncLive.close(); } catch {} }
    vncLive = ws;
    log('remote control opened from', ip);
    const tcp = tcpConnect(Number(process.env.VNC_PORT || 5900), '127.0.0.1');
    const cap = setTimeout(() => ws.close(), 3600000), far = !atHome(req); if (far) { const t = setInterval(() => { if (!awayOk(req.headers['cf-connecting-ip'])) ws.close(4403, 'not at home'); }, 15000); ws.on('close', () => clearInterval(t)); awayShut = () => { try { ws.close(4403, 'not at home'); } catch {} }; }
    tcp.on('data', d => { if (ws.readyState === 1) ws.send(d); });
    tcp.on('close', () => ws.close());
    tcp.on('error', e => { log('remote control: Screen Sharing did not answer:', e.message); ws.close(4502, 'screen sharing'); });
    ws.on('message', d => { if (!tcp.destroyed) tcp.write(d); });
    ws.on('close', () => { clearTimeout(cap); tcp.destroy(); if (vncLive === ws) vncLive = null; log('remote control closed'); });
    ws.on('error', () => {});
  });

  http.on('upgrade', (req, socket, head) => {
    const url = new URL(req.url, 'http://x');
    if (url.pathname === '/vnc') {
      const why = !okOrigin(req.headers.origin) ? 'origin' : !rayPassOk(vncPass(req)) ? 'no Ray pass' : !atHome(req) && !awayOk(req.headers['cf-connecting-ip']) ? 'not at home' : '';
      if (why) {
        log('refused remote control from', req.headers['cf-connecting-ip'] || 'here', '—', why);
        /* the lab is told why, so the window can say it: 4401 the pass, 4403 not on the home network */
        if (why !== 'origin') return vncWss.handleUpgrade(req, socket, head, ws => { ws.on('error', () => {}); ws.close(why === 'no Ray pass' ? 4401 : 4403, why); });
        socket.write('HTTP/1.1 403 Forbidden\r\n\r\n');
        return socket.destroy();
      }
      return vncWss.handleUpgrade(req, socket, head, ws => vncWss.emit('connection', ws, req));
    }
    if (url.pathname !== '/ws') return socket.destroy();
    if (!okOrigin(req.headers.origin)) {
      STATS.refused.origin++;
      log('refused an upgrade from origin', req.headers.origin || '(none)');
      socket.write('HTTP/1.1 403 Forbidden\r\n\r\n');
      return socket.destroy();
    }
    if (clients.size >= MAX_CLIENTS) {
      STATS.refused.full++;
      log('turned away a socket: the relay is full');
      socket.write('HTTP/1.1 503 Service Unavailable\r\n\r\n');
      return socket.destroy();
    }
    wss.handleUpgrade(req, socket, head, ws => wss.emit('connection', ws, req));
  });

  /* ---- nobody knocks this fast ----------------------------------------
     Dec 29, 2026. A room of Ray's own, mounted inside the lab's page,
     worked out its socket address from the page it was in and got the
     relay's instead of its own. It said no hello, the relay shut the
     socket, and it opened another -- eight hundred of them at two a
     second, until there was nothing of the relay left for him and he
     could not even enter his code.

     The bug was in that room and is mended. This is the other half: no
     client, however broken, gets to do that again. Twenty sockets in ten
     seconds is far more than a person reloading a page can manage and far
     less than a loop; past it, that caller is asked to wait half a minute.

     Through the proxy at home everyone arrives as 127.0.0.1, so this
     counts the whole house as one caller. That is the right trade here:
     the ceiling is high enough that a houseful reloading never reaches
     it, and a loop reaches it in fifteen seconds. */
  const OPENS = new Map();
  const OPEN_MAX = 20, OPEN_WIN = 10000, OPEN_REST = 30000;
  const knocking = ip => {
    const now = Date.now();
    if (OPENS.size > 500) for (const [k, v] of OPENS) if (now - v.since > OPEN_WIN * 6) OPENS.delete(k);
    let q = OPENS.get(ip);
    if (!q || (now - q.since > OPEN_WIN && q.until < now)) { q = { n: 0, since: now, until: 0, told: false }; OPENS.set(ip, q); }
    if (q.until > now) return true;
    if (++q.n > OPEN_MAX) {
      q.until = now + OPEN_REST;
      if (!q.told) { q.told = true; log('too many sockets from', ip || 'here', '— resting it half a minute'); }
      return true;
    }
    return false;
  };

  wss.on('connection', (ws, req) => {
    {
      const from = String(req.headers['cf-connecting-ip'] || (req.socket.remoteAddress || '').replace(/^::ffff:/, ''));
      /* 1013: come back later. Closed before anything is built for it, so
         a storm costs this machine almost nothing. */
      if (knocking(from)) { try { ws.close(1013, 'slow down'); } catch {} return; }
    }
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
      /* through the tunnel the socket comes from cloudflared on this machine;
         the visitor's own address is in Cloudflare's header */
      ip: String(req.headers['cf-connecting-ip'] || (req.socket.remoteAddress || '').replace(/^::ffff:/, '')),
      country: String(req.headers['cf-ipcountry'] || ''),
      ua: String(req.headers['user-agent'] || '').slice(0, 160),
      since: Date.now(), trail: [], bytesIn: 0, bytesOut: 0, total: 0,
    };
    clients.set(c.id, c);

    c.helloTimer = setTimeout(() => { if (!c.ok) drop(c, 'no hello'); }, HELLO_MS);

    ws.on('pong', () => { c.alive = true; });

    ws.on('message', raw => {
      // Rate limit before anything is parsed.
      const now = Date.now();
      if (now - c.window > 1000) { c.window = now; c.msgs = 0; }
      if (++c.msgs > MAX_RATE) { STATS.refused.rate++; return drop(c, 'too fast'); }
      c.bytesIn += raw.length || 0; STATS.bytesIn += raw.length || 0; c.total++;

      let m;
      try { m = JSON.parse(raw); } catch { return drop(c, 'not json'); }
      if (!m || typeof m !== 'object') return drop(c, 'not an object');
      STATS.msgs[m.t] = (STATS.msgs[m.t] || 0) + 1;

      if (!c.ok) {
        if (m.t !== 'hello') return drop(c, 'hello first');
        // The code is read either way: with the door open it still carries a
        // friend's name, which is better than the one they typed or none.
        const open = Inv.isOpen();
        const inv = Inv.check(m.code);
        if (!inv && !open) {
          send(c, { t: 'denied', why: 'That invite is not on the list. Ask Ray for a fresh link.' });
          STATS.refused.code++;
          log('turned away a socket from', c.ip, '— bad code');
          return setTimeout(() => drop(c, 'denied'), 50);
        }
        c.ok = true;
        c.invite = inv ? inv.name : null;
        c.name = inv && clean(m.name) === 'someone' ? inv.name : clean(m.name);
        c.look = lookOf(m.look);
        c.ray = rayPassOk(m.ray);
        if (isRay(c.name) && !c.ray) c.name = 'Ray?'; c.name = guest(c, c.name);       /* the name Ray needs Ray's code */
        clearTimeout(c.helloTimer);
        if (inv) { try { Inv.touch(inv.code); } catch (e) { log('could not record the visit:', e.message); } }
        send(c, { t: 'welcome', id: c.id, name: c.name, phone: 2 });
        STATS.joins++;
        const n = [...clients.values()].filter(x => x.ok).length;
        if (n > STATS.peak) { STATS.peak = n; STATS.peakAt = Date.now(); }
        log(inv
          ? `${c.name} is in, on ${inv.name}'s invite, from ${c.ip}`
          : `${c.name} is in, through the open door, from ${c.ip}`);
        enter(c, SPACES.has(m.space) ? m.space : 'lab');
        holdRay(c, m.name);
        if (m.in) cameIn(c);      /* a line that dropped and came back while they were inside */
        return;
      }

      switch (m.t) {
        case 'pose': {
          // Everything the body does, in one small packet.
          c.pose = { h: vec(m.h, 7), l: vec(m.l, 7), r: vec(m.r, 7), t: num(m.tk) };
          break;
        }
        case 'in': cameIn(c); break;
        case 'space': {
          if (!SPACES.has(m.space) || m.space === c.space) break;
          if (c.held) { c.wantSpace = m.space; break; }
          if (room(m.space).members.size >= MAX_ROOM) { STATS.refused.roomFull++; send(c, { t: 'full', space: m.space }); break; }
          enter(c, m.space);
          break;
        }
        case 'state': {
          // The relay does not read this, it only remembers and repeats it, so
          // somebody arriving late sees the same thing as everybody else.
          if (mustListen(c)) break;
          const r = room(c.space);
          r.state = m.v ?? null; r.by = c.id; r.at = Date.now();
          toRoom(c.space, { t: 'state', from: c.id, v: r.state, k: m.k || '' }, c.id);
          break;
        }
        case 'act': {
          // A one-off, not part of the state: a key lighting up, a nudge.
          if (mustListen(c) && !String(m.a).startsWith('@')) break;   /* '@': where somebody stands, not what is played */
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
          if (c.acc && keyOf(m.name) !== c.acc) { c.acc = null; send(c, { t: 'acc', k: 'out' }); }   /* somebody else's name: somebody else */
          c.name = c.acc ? ACC.get(c.acc).name : clean(m.name);
          c.ray = rayPassOk(m.ray);
          if (isRay(c.name) && !c.ray) { c.name = 'Ray?'; c.acc = null; } c.name = guest(c, c.name); toRoom(c.space, { t: 'renamed', id: c.id, name: c.name });
          holdRay(c, m.name);
          folk();
          if (c.inside && !c.toldIn) tellIn(c);     /* the first-visit name has come */
          break;
        }
        case 'lookSave': {
          const L = lookOf(m.look);
          if (!L) { send(c, { t: 'lookSaved', ok: false, why: 'trop gros' }); break; }
          /* saving again with your own code keeps the same code */
          let code = m.code && LOOKS[hashCode(m.code)] ? normCode(m.code) : newCode();
          LOOKS[hashCode(code)] = { look: L, at: Date.now(), by: c.name || '' };
          saveLooks();
          STATS.looks = Object.keys(LOOKS).length;
          log(`${c.name} saved an avatar (${STATS.looks} kept)`);
          send(c, { t: 'lookSaved', ok: true, code });
          break;
        }
        case 'lookLoad': {
          if (lookTooMany(c.ip)) { send(c, { t: 'lookLoaded', ok: false, why: 'Trop d’essais. Réessaie dans une heure.' }); break; }
          const hit = LOOKS[hashCode(m.code)];
          if (!hit) { lookMissed(c.ip); send(c, { t: 'lookLoaded', ok: false, why: 'Ce code n’existe pas.' }); break; }
          send(c, { t: 'lookLoaded', ok: true, code: normCode(m.code), look: hit.look });
          break;
        }
        case 'look': {
          const L = lookOf(m.look);
          if (!L) break;
          c.look = L;
          STATS.lookChanges = (STATS.lookChanges || 0) + 1;
          toRoom(c.space, { t: 'look', id: c.id, look: L }, c.id);
          break;
        }
        case 'where': {
          // The map: where the people out in the town are standing, to the metre. Only for somebody who sees them anyway.
          if (!reachable(c) || Date.now() - (c.askedWhere || 0) < 900) break; c.askedWhere = Date.now();
          send(c, { t: 'where', p: [...clients.values()].filter(o => o !== c && reachable(o) && o.space === 'ville' && o.pose && o.pose.h && !blocked(c, o)).map(o => ({ id: o.id, x: Math.round(o.pose.h[0]), z: Math.round(o.pose.h[2]) })) });
          break;
        }
        case 'msg': message(c, m); break;
        case 'acc': account(c, m); break;
        case 'call': call(c, m); break;
        case 'block': {
          /* somebody you do not want to hear from: no messages, no calls, and they no longer see you on their phone */
          const o = String(m.id); c.blocks ??= new Set();
          if (m.on) { if (c.blocks.size < 50) c.blocks.add(o); if (c.call === o) endCall(c, 'end'); } else c.blocks.delete(o);
          folk(); break;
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
    log('shutting down'); try { ACC.flush(); } catch (e) { log('accounts:', e.message); }
    clearInterval(poseTimer); clearInterval(pingTimer);
    for (const c of [...clients.values()]) drop(c, 'server stopping');
    http.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 1500).unref();
  };
  process.on('SIGINT', bye);
  process.on('SIGTERM', bye);
  if (!DEV || process.env.RENEW_MS) renewSelf(bye);

  return { http, wss, stop: bye, clients, rooms };
}

// ---- the little command line ----------------------------------------------
function cli() {
  const [, , cmd, arg] = process.argv;
  switch (cmd) {
    case 'serve': case undefined: return serve();

    /* accounts: node relay.js accounts | accounts reset <name> | accounts remove <name>. While the relay runs it keeps its own copy, so stop it first to change one (or use the phone: Journal) */
    case 'accounts': {
      const what = process.argv[3], name = process.argv.slice(4).join(' ');
      if (what === 'reset' || what === 'remove') { console.log(ACC[what](name) ? 'fait' : 'aucun compte à ce nom'); ACC.flush(); return; }
      for (const a of ACC.list()) console.log(a.name, '·', a.friends, 'amis ·', new Date(a.seen).toLocaleString('fr-CA'), a.reset ? '· image à choisir' : ''); return;
    }
    case 'messages': {
      const { total, messages } = readMessages({ name: arg || '', limit: 1e9 });
      for (const r of messages.slice().reverse()) console.log(new Date(r.at).toLocaleString('fr-CA'), '·', r.from, '→', r.to + (r.undelivered ? ' (non remis)' : ''), ':', r.text);
      console.log(`\n${messages.length} message${messages.length === 1 ? '' : 's'}${arg ? ' de ou pour ' + arg : ''} (${total} en tout)`);
      return;
    }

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

    case 'clear': {
      const n = Inv.clearAll();
      console.log(n
        ? `\n  Cleared ${n} invite${n === 1 ? '' : 's'}. Anybody inside right now stays until they leave.`
        : '\n  There were no invites to clear.');
      console.log(Inv.isOpen()
        ? '  The door is open: anybody who opens the lab walks in, no code needed.\n'
        : '  The door is shut, so nobody can get in now. To let anybody in without a code: node relay.js open on\n');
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

    case 'raycode': {
      /* Ray's code for the lab: node relay.js raycode <code> */
      if (!arg || String(arg).length < 4) { console.log('\n  Usage: node relay.js raycode <code, 4 characters or more>\n'); return; }
      const salt = randomBytes(16).toString('hex');
      writeFileSync(RAY_FILE, salt + ':' + scryptSync(String(arg), salt, 32).toString('hex') + '\n', { mode: 0o600 });
      console.log('\n  Ray’s code is set. Every device asks for it once (then 30 days).');
      console.log('  Running relays use it at once, no restart.\n');
      return;
    }

    case 'rayhome': {
      /* other networks that count as home for Ray's own devices: node relay.js rayhome [add <address> | remove <address> | clear] */
      const val = String(process.argv[4] || '').trim(), L = moreHomes(), keep = a => writeFileSync(HOME_FILE, JSON.stringify(a, null, 1) + '\n', { mode: 0o600 });
      if (arg === 'add') { if (!isIP(val)) { console.log('\n  node relay.js rayhome add <address>   e.g. 203.0.113.7\n'); return; } if (!L.includes(val)) keep([...L, val]); console.log('\n  ' + val + ' counts as home for Ray’s own devices. Running relays use it at once, no restart.\n'); return; }
      if (arg === 'remove') { keep(L.filter(x => x !== val)); console.log('\n  ' + (L.includes(val) ? val + ' no longer counts as home.' : 'That address was not in the list.') + '\n'); return; }
      if (arg === 'clear') { keep([]); console.log('\n  Only this house counts as home again.\n'); return; }
      console.log('\n  Besides this house, home for Ray’s own devices is: ' + (L.length ? L.join(', ') : '(nowhere else)') + '\n  node relay.js rayhome add <address> | remove <address> | clear\n'); return;
    }

    case 'statskey': {
      /* the key for raymalone.com/vrstats.html; 'new' makes a fresh one */
      let k = statsKey();
      if (!k || arg === 'new') {
        /* lower case, no look-alikes (no 0 o 1 l i), in groups of four */
        const A = '23456789abcdefghjkmnpqrstuvwxyz', b = randomBytes(20);
        k = [...b].map(x => A[x % A.length]).join('').match(/.{4}/g).join('-');
        writeFileSync(KEY_FILE, k + '\n', { mode: 0o600 });
        console.log('\n  A new stats key (any old one stops working):');
      } else console.log('\n  The stats key:');
      console.log('\n    ' + k + '\n');
      console.log('  Type it once into https://raymalone.com/vrstats.html on each device.');
      console.log('  Running relays pick up a new key at once — no restart.\n');
      return;
    }

    case 'notify': {
      const cfg = notifyCfg(), [, , , kind, val] = process.argv;
      const saveCfg = o => writeFileSync(NOTIFY_FILE, JSON.stringify(o, null, 2) + '\n', { mode: 0o600 });
      if (kind === 'ntfy' && val) { saveCfg({ ...cfg, ntfy: val }); console.log(`\n  A note on ntfy topic "${val}" each time somebody comes in. In the ntfy app, subscribe to that topic.\n`); return; }
      if (kind === 'sms') {
        /* node relay.js notify sms <Account SID> <Auth Token> <Twilio number> <your cell> */
        const [, , , , sid, token, from, to] = process.argv;
        if (!/^AC[0-9a-f]{32}$/i.test(sid || '') || !token || !from || !to) {
          console.log('\n  node relay.js notify sms <Account SID> <Auth Token> <Twilio number> <your cell>');
          console.log('  e.g.  node relay.js notify sms AC0123… 9f8e… 4385551234 5145551234\n');
          return;
        }
        saveCfg({ ...cfg, twilio: { sid, token, from: e164(from), to: e164(to) } });
        console.log(`\n  A real text from ${e164(from)} to ${e164(to)} each time somebody comes in. Try it: node relay.js notify test\n`);
        return;
      }
      if (kind === 'watch') {
        const to = e164(val), names = String(process.argv[5] || '').split(',').map(x => x.trim()).filter(Boolean);
        if (!/^\+\d{11,15}$/.test(to) || !names.length) { console.log('\n  node relay.js notify watch <cell> "Name, Other name"\n'); return; }
        saveCfg({ ...cfg, watch: [...(cfg.watch || []).filter(w => w.to !== to), { to, names }] });
        console.log(`\n  A text to ${to} when one of these comes in: ${names.join(', ')}.${cfg.twilio ? '' : '\n  (Set up Twilio first: notify sms)'}\n`); return;
      }
      if (kind === 'off' && val) {
        /* turn off one: ntfy or sms */
        const key = val === 'sms' ? 'twilio' : val;
        delete cfg[key]; saveCfg(cfg); console.log(`\n  ${val} is off.\n`); return;
      }
      if (kind === 'off') { saveCfg({}); console.log('\n  No more texts.\n'); return; }
      if (kind === 'say' && val) {   /* node relay.js notify say "the words" : one text, now */
        notify(String(val).slice(0, 300), { force: true }).then(r => { console.log('\n  ' + r + '\n'); process.exit(0); });
        return;
      }
      if (kind === 'test') {
        notify('🥽 Essai du relais VR Lab sur ' + os.hostname() + '.', { force: true })
          .then(r => { console.log('\n  ' + r + '\n'); process.exit(0); });
        return;
      }
      const to = [cfg.ntfy && 'ntfy topic ' + cfg.ntfy,
                  cfg.twilio && `SMS ${cfg.twilio.from} → ${cfg.twilio.to}`, ...(cfg.watch || []).map(w => `${w.to} for ${w.names.join(', ')}`)].filter(Boolean).join(' and ');
      console.log(to ? '\n  texts go to: ' + to : '\n  no texts set');
      console.log('\n  node relay.js notify sms <SID> <token> <from> <to> | ntfy <topic> | test | off [sms|ntfy]\n');
      return;
    }

    case 'host': {
      if (!arg) { console.log('host is: ' + (Inv.load().host || '(not set)')); return; }
      console.log('links will point at ' + Inv.setHost(arg));
      return;
    }

    default:
      console.log('serve | invite <name> | list | revoke <name> | clear | host [name] | open [on|off] | statskey [new] | rayhome [add|remove <address> | clear] | notify [sms … | ntfy <topic> | test | off]');
      process.exit(1);
  }
}

export { serve };

if (process.argv[1] && process.argv[1].endsWith('relay.js')) cli();
