/* ---------------------------------------------------------------------------
   PATCHES KEPT (Dec 25, 2026). They belong to an account, that is a player's
   name and secret picture, and lie in its small boxes on the relay
   (accounts.js: keep, kept). One box, "racks", holds the list, and each patch
   has one of its own, "rack" and its number. Nothing of it is on the device,
   so whoever comes back with the name and the picture finds them anywhere.
   --------------------------------------------------------------------------- */
export const MOST = 40;
const BIG = 23000;
export const clean = s => String(s || '').replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 28);
/* box: { who(), put(key, text) → Promise<bool>, take(key) → Promise<text | null>, and it throws when nobody answers } */
export function patchBook(box) {
  let owner = null, list = null, job = Promise.resolve();
  const turn = fn => { const p = job.then(fn, fn); job = p.catch(() => {}); return p; };   /* one after the other: two at once could lose one */
  const read = async () => { const w = box.who(); if (!w) throw new Error('nobody'); if (owner === w && list) return list; const t = await box.take('racks'); let L = []; try { L = JSON.parse(t || '[]'); } catch (_) {} owner = w; return list = (Array.isArray(L) ? L : []).filter(q => q && Number.isInteger(q.i) && q.i >= 0 && q.i < MOST && typeof q.n === 'string'); };
  const write = async L => { if (!await box.put('racks', JSON.stringify(L))) throw new Error('refused'); list = L; };
  const free = (L, n, but) => { let s = clean(n) || 'Patch', k = 2; const has = v => L.some(q => q.i !== but && q.n.toLowerCase() === v.toLowerCase()); const b = s.slice(0, 24); while (has(s)) s = b + ' ' + k++; return s; };
  return {
    get list() { return owner === box.who() ? list : null; }, forget() { list = null; },
    read: () => turn(read),
    add: (name, data) => turn(async () => { const L = await read(); if (L.length >= MOST) throw new Error('full'); const t = JSON.stringify(data); if (t.length > BIG) throw new Error('big'); let i = 0; while (L.some(q => q.i === i)) i++; if (!await box.put('rack' + i, t)) throw new Error('refused'); const e = { i, n: free(L, name), at: Date.now() }; await write([e, ...L]); return e; }),
    over: (i, data) => turn(async () => { const L = await read(), e = L.find(q => q.i === i); if (!e) throw new Error('gone'); const t = JSON.stringify(data); if (t.length > BIG) throw new Error('big'); if (!await box.put('rack' + i, t)) throw new Error('refused'); const n = { ...e, at: Date.now() }; await write([n, ...L.filter(q => q !== e)]); return n; }),
    name: (i, name) => turn(async () => { const L = await read(), e = L.find(q => q.i === i); if (!e) throw new Error('gone'); const n = { ...e, n: free(L, name, i) }; await write(L.map(q => q === e ? n : q)); return n; }),
    del: i => turn(async () => { const L = await read(); await write(L.filter(q => q.i !== i)); await box.put('rack' + i, ''); }),
    get: i => turn(async () => { await read(); const t = await box.take('rack' + i); try { return t ? JSON.parse(t) : null; } catch (_) { return null; } }),
  };
}
