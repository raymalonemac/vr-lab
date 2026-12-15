// The guest list. Lives only on the Mac Mini, never in the repo.
//
// One code per friend, so revoking one does not lock the others out.
// A code is 20 base32 characters of crypto randomness: 100 bits. Guessing one
// at 1000 tries a second takes longer than the universe has run.

import { randomBytes } from 'node:crypto';
import { readFileSync, writeFileSync, existsSync, renameSync, chmodSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const HERE = dirname(fileURLToPath(import.meta.url));
export const STORE = join(HERE, 'invites.json');

// Crockford base32 without the letters that read as digits: no I, L, O, U.
const AB = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';

export function newCode(n = 20) {
  const b = randomBytes(n);
  let s = '';
  for (let i = 0; i < n; i++) s += AB[b[i] % 32];
  return s;
}

const BLANK = { host: '', open: false, invites: [] };

export function load() {
  if (!existsSync(STORE)) return { ...BLANK, invites: [] };
  try {
    const d = JSON.parse(readFileSync(STORE, 'utf8'));
    return { host: d.host || '', open: d.open === true, invites: Array.isArray(d.invites) ? d.invites : [] };
  } catch (e) {
    throw new Error('invites.json is there but will not parse: ' + e.message);
  }
}

export function save(d) {
  const tmp = STORE + '.tmp';
  writeFileSync(tmp, JSON.stringify(d, null, 2) + '\n', { mode: 0o600 });
  renameSync(tmp, STORE);
  try { chmodSync(STORE, 0o600); } catch {}
}

// Compare in constant time so a slow attacker cannot read the code out of the
// timing. Length is allowed to leak; it is the same for every code.
export function sameCode(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export function check(code) {
  const d = load();
  const want = String(code || '').toUpperCase().replace(/[^0-9A-Z]/g, '');
  if (want.length < 8) return null;
  for (const inv of d.invites) {
    if (inv.revoked) continue;
    if (sameCode(inv.code, want)) return inv;
  }
  return null;
}

export function touch(code) {
  const d = load();
  for (const inv of d.invites) {
    if (sameCode(inv.code, code)) {
      inv.used = (inv.used || 0) + 1;
      inv.last = new Date().toISOString();
    }
  }
  save(d);
}

export function add(name) {
  const d = load();
  if (d.invites.some(i => i.name.toLowerCase() === name.toLowerCase() && !i.revoked))
    throw new Error('there is already a live invite for ' + name + ' — revoke it first, or pick another name');
  const inv = { name, code: newCode(), made: new Date().toISOString(), used: 0, last: null, revoked: false };
  d.invites.push(inv);
  save(d);
  return { inv, host: d.host };
}

export function revoke(name) {
  const d = load();
  let n = 0;
  for (const inv of d.invites) {
    if (inv.name.toLowerCase() === name.toLowerCase() && !inv.revoked) { inv.revoked = true; inv.off = new Date().toISOString(); n++; }
  }
  save(d);
  return n;
}

// Clear the guest list: every invite gone at once, no copy kept. The host and
// the door are left as they were.
export function clearAll() {
  const d = load();
  save({ ...d, invites: [] });
  return d.invites.length;
}

// The door. Shut, a code off the guest list is the only way in. Open, anybody
// who has the address walks in and the codes stop mattering — which is a
// different thing to run, so it is written down rather than guessed at.
export function setOpen(on) {
  const d = load();
  d.open = !!on;
  save(d);
  return d.open;
}

export const isOpen = () => load().open === true;

export function setHost(host) {
  const d = load();
  d.host = String(host).replace(/^wss?:\/\//, '').replace(/^https?:\/\//, '').replace(/\/+$/, '');
  save(d);
  return d.host;
}

// One string that carries both the relay's address and the code, so the page
// in the public repo needs to know neither.
export function link(host, code, page = 'https://raymalonemac.github.io/vr-lab/') {
  const blob = Buffer.from(JSON.stringify({ h: host, c: code })).toString('base64')
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return page + '#join=' + blob;
}
