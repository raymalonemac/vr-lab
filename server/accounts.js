/* ---------------------------------------------------------------------------
   ACCOUNTS. A name and one picture out of sixteen: enough for a child to be
   recognised from one visit to the next, on any device, and so to have friends
   and messages that wait.

   One picture in sixteen is a light lock, not a password. What makes it hold is
   that guessing is cut short (see `tries`). The picture is kept hashed, and no
   page is ever told which one it is, nor shown it beside a name.

   Only two people who have BOTH said yes can write to each other while one is
   away. server/accounts.json is never committed.
   --------------------------------------------------------------------------- */
import { readFileSync, writeFileSync, renameSync } from 'node:fs';
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

export const PICTURES = 16;
const MOST = 1000, KEPT = 200, FRIENDS = 60, HOUR = 3600e3, DAY = 24 * HOUR;
export const keyOf = n => String(n || '').replace(/ \?$/, '').normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 18);

export function accounts(file) {
  let all = Object.create(null); try { Object.assign(all, JSON.parse(readFileSync(file, 'utf8'))); } catch (e) { if (e.code !== 'ENOENT') throw new Error('accounts.json cannot be read (' + e.message + '): put it right or move it away first'); }
  let timer = 0; const write = () => { clearTimeout(timer); timer = 0; writeFileSync(file + '.new', JSON.stringify(all), { mode: 0o600 }); renameSync(file + '.new', file); };
  const save = () => { if (!timer) timer = setTimeout(() => { try { write(); } catch (e) { console.error('could not save accounts.json:', e.message); } }, 400); };
  const get = u => (typeof u === 'string' && Object.hasOwn(all, u) ? all[u] : null), hash = (p, salt) => scryptSync(String(p), salt, 32, { N: 4096 }).toString('hex');
  const good = p => Number.isInteger(p) && p >= 0 && p < PICTURES, setPic = (a, p) => { a.salt = randomBytes(16).toString('hex'); a.pic = hash(p, a.salt); };
  const without = (l, u) => { const i = l.indexOf(u); if (i >= 0) l.splice(i, 1); return i >= 0; };

  /* guessing: three wrong pictures from one place, wait ten minutes; six in a day, wait a day. From everywhere together, fifteen a day. */
  const tries = new Map(), recent = (k, now) => { const l = (tries.get(k) || []).filter(t => now - t < DAY); if (l.length) tries.set(k, l); else tries.delete(k); return l; };
  const made = new Map();
  const shut = (u, ip, now) => { const l = recent(u + '|' + ip, now); if (l.length >= 6 || recent(u, now).length >= 15) return 'Trop d’essais. Réessaie demain, ou demande à Ray.'; if (l.length >= 3 && l.length % 3 === 0 && now - l.at(-1) < 10 * 60e3) return 'Trop d’essais. Réessaie dans dix minutes.'; return ''; };
  const miss = (u, ip, now) => { for (const k of [u + '|' + ip, u]) tries.set(k, [...recent(k, now), now]); };

  return {
    get, has: u => !!get(u), flush: () => { if (timer) write(); }, list: () => Object.entries(all).map(([u, a]) => ({ u, name: a.name, friends: a.friends.length, seen: a.seen, reset: !a.pic })),
    make(name, pic, ip) {
      const u = keyOf(name), now = Date.now(); name = String(name || '').replace(/[^\p{L}\p{N} '’.-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 16);
      if (u.length < 2 || !name) return { why: 'Choisis un nom d’au moins deux lettres.' }; if (!good(pic)) return { why: 'Choisis une image.' };
      if (get(u)) return { why: 'Ce nom est déjà pris. Choisis-en un autre.' }; const m = (made.get(ip) || []).filter(t => now - t < DAY); if (m.length >= 10 || Object.keys(all).length >= MOST) return { why: 'Trop de comptes créés aujourd’hui. Réessaie demain.' }; made.set(ip, [...m, now]);
      const a = all[u] = { name, made: now, seen: now, friends: [], asks: [], blocks: [], log: [], n: 0 }; setPic(a, pic); save(); return { u, a };
    },
    enter(name, pic, ip) {
      const u = keyOf(name), a = get(u), now = Date.now(); if (!a) return { why: 'Aucun compte à ce nom.', none: true }; if (!good(pic)) return { why: 'Choisis ton image.' }; const no = shut(u, ip, now); if (no) return { why: no };
      if (!a.pic) setPic(a, pic); else if (!timingSafeEqual(Buffer.from(hash(pic, a.salt)), Buffer.from(a.pic))) { miss(u, ip, now); return { why: shut(u, ip, now) || 'Ce n’est pas la bonne image.' }; }
      tries.delete(u + '|' + ip); a.seen = now; save(); return { u, a };
    },
    repic(u, pic) { const a = get(u); if (!a || !good(pic)) return false; setPic(a, pic); save(); return true; },
    /* a picture forgotten: the next one chosen becomes the new one (Ray only) */
    reset(name) { const u = keyOf(name), a = get(u); if (!a) return false; a.pic = null; for (const k of [...tries.keys()]) if (k === u || k.startsWith(u + '|')) tries.delete(k); save(); return true; },
    remove(name) { const u = keyOf(name); if (!get(u)) return false; delete all[u]; for (const a of Object.values(all)) { without(a.friends, u); without(a.asks, u); without(a.blocks, u); a.log = a.log.filter(m => m.w !== u); } save(); return true; },

    /* friends: one asks, the other says yes */
    ask(u, name) {
      const w = keyOf(name), a = get(u), b = get(w); if (!b) return { why: 'Personne n’a ce nom. Vérifie comment il s’écrit.' }; if (w === u) return { why: 'Ça, c’est toi !' }; if (a.friends.includes(w)) return { why: b.name + ' est déjà ton ami.' };
      if (a.blocks.includes(w)) return { why: 'Débloque d’abord ' + b.name + '.' }; if (a.friends.length >= FRIENDS) return { why: 'Ta liste d’amis est pleine.' };
      if (a.asks.includes(w)) return this.yes(u, w); const said = { ok: 'Demande envoyée à ' + b.name + '.', w }; if (b.blocks.includes(u) || b.asks.includes(u) || b.asks.length >= 40) return { ...said, w: null }; b.asks.push(u); save(); return said;
    },
    yes(u, w) { const a = get(u), b = get(w); if (!b || !a.asks.includes(w)) return { why: 'Cette demande n’est plus là.' }; if (a.friends.length >= FRIENDS || b.friends.length >= FRIENDS) return { why: 'Une des deux listes d’amis est pleine.' }; without(a.asks, w); without(b.asks, u); if (!a.friends.includes(w)) a.friends.push(w); if (!b.friends.includes(u)) b.friends.push(u); save(); return { ok: b.name + ' est maintenant ton ami !', w }; },
    no(u, w) { without(get(u).asks, w); save(); return { ok: '' }; },
    del(u, w) { const a = get(u), b = get(w); without(a.friends, w); if (b) without(b.friends, u); save(); return { ok: (b ? b.name : 'Cette personne') + ' n’est plus dans tes amis.', w }; },
    block(u, w, on) { const a = get(u), b = get(w); if (!b || w === u) return { why: 'Cette personne n’est plus là.' }; if (!on) { without(a.blocks, w); save(); return { ok: b.name + ' est débloqué.' }; } if (!a.blocks.includes(w) && a.blocks.length < 200) a.blocks.push(w); without(a.friends, w); without(a.asks, w); without(b.friends, u); without(b.asks, u); save(); return { ok: b.name + ' est bloqué.', w }; },
    friends: (u, w) => { const a = get(u); return !!a && !!get(w) && a.friends.includes(w) && get(w).friends.includes(u); },
    blocked: (u, w) => { const a = get(u), b = get(w); return (!!a && a.blocks.includes(w)) || (!!b && b.blocks.includes(u)); },

    /* what was said between two accounts, kept for both; `fresh` until it has been read */
    note(u, w, text, at) { for (const [x, y, mine] of [[u, w, 1], [w, u, 0]]) { const a = get(x); if (!a) continue; a.log.push({ i: ++a.n, w: y, mine, text, at, fresh: mine ? 0 : 1 }); if (a.log.length > KEPT) a.log.splice(0, a.log.length - KEPT); } save(); },
    waiting: (u, w) => get(w).log.filter(m => m.w === u && m.fresh && !m.mine).length,
    read(u, w) { const a = get(u); let n = 0; for (const m of a.log) if (m.w === w && m.fresh) { m.fresh = 0; n++; } if (n) save(); },
    wipe(u) { const a = get(u); if (a) { a.log = []; save(); } },
    /* the language everything is shown in */
    /* a small box per account for an app's own things (Bassliner's presets): one key, at most 24 kB of JSON text */
    keep(u, key, val) { const a = get(u); if (!a || !/^[a-z0-9]{1,16}$/.test(key) || typeof val !== 'string' || val.length > 24000) return false; (a.kept ||= {})[key] = val; save(); return true; },
    kept(u, key) { const a = get(u); return a && a.kept && typeof a.kept[key] === 'string' ? a.kept[key] : null; },
    lang(u, l) { const a = get(u); if (a && /^(fr|en|es|zh|ja|ru|pl|tr)$/.test(l) && a.lang !== l) { a.lang = l; save(); } },
    /* everything the phone shows about you */
    view(u) { const a = get(u), who = l => l.map(w => ({ u: w, name: (get(w) || {}).name || '?' })); return { u, name: a.name, lang: a.lang, friends: who(a.friends), asks: who(a.asks), blocks: who(a.blocks) }; },
    log: u => get(u).log.map(m => ({ w: m.w, name: (get(m.w) || {}).name || '?', mine: m.mine, text: m.text, at: m.at, fresh: m.fresh })),
  };
}
