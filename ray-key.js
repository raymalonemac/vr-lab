/* ---------------------------------------------------------------------------
   RAY'S OWN DEVICES. The first time Ray's code is accepted at home, this
   device makes itself a key: a pair whose secret half the browser keeps and
   will never show, not even to this page (it cannot be copied to another
   device). After that, on a fresh page: is the key here, and are we on the
   same network as the Mac mini? Then the relay gives the pass at once, with
   nothing to type. Anywhere else, the code is asked for as before.
   (server/relay.js, rayDoor: enrol, hello, sign.)
   --------------------------------------------------------------------------- */
const DOOR = 'https://vrlab.raymalone.com/ray', OUT = 'vrlab.out';
const db = () => new Promise((ok, no) => { const r = indexedDB.open('vrlab-ray', 1); r.onupgradeneeded = () => r.result.createObjectStore('k'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const deal = async (mode, fn) => { const d = await db(); return new Promise((ok, no) => { const t = d.transaction('k', mode), q = fn(t.objectStore('k')); t.oncomplete = () => { d.close(); ok(q && q.result); }; t.onerror = t.onabort = () => { d.close(); no(t.error); }; }); };
const ask = async b => { const c = new AbortController(), w = setTimeout(() => c.abort(), 6000); try { const r = await fetch(DOOR, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b), signal: c.signal }); return await r.json(); } finally { clearTimeout(w); } };
const b64 = a => btoa(String.fromCharCode(...new Uint8Array(a)));
/* leaving on purpose: the next page waits, so that somebody else can come in on this device */
export const stepOut = () => { try { sessionStorage.setItem(OUT, '1'); } catch (_) {} };
export const enrol = async pass => { try { if (!crypto.subtle || await deal('readonly', s => s.get('ray'))) return; const pair = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign', 'verify']), pub = await crypto.subtle.exportKey('jwk', pair.publicKey), j = await ask({ k: 'enrol', ray: pass, pub: { x: pub.x, y: pub.y } }); if (j.id) { await deal('readwrite', s => s.put({ id: j.id, key: pair.privateKey }, 'ray')); try { navigator.storage && navigator.storage.persist && await navigator.storage.persist(); } catch (_) {} return true; } } catch (_) {} };
/* is there a key here at all? (known at once, before the relay is asked) */
export const mine = async (again = false) => { try { return (again || !sessionStorage.getItem(OUT)) && !!(await deal('readonly', s => s.get('ray'))); } catch (_) { return false; } };
/* → { pass, exp } or { away } or null (not one of his devices, or the relay does not answer) */
export const letIn = async (again = false) => { try { if (!again && sessionStorage.getItem(OUT)) return null; const me = await deal('readonly', s => s.get('ray')); if (!me) return null; let h = null; for (let i = 0; i < 3 && !h; i++) h = await ask({ k: 'hello', id: me.id }).catch(() => new Promise(ok => setTimeout(() => ok(null), 900)));   /* the relay may be starting again: ask three times */ if (!h) return null; if (h.gone) { await deal('readwrite', s => s.delete('ray')); return null; } if (!h.n) return h.away ? { away: true } : null; const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, me.key, new TextEncoder().encode('vrlab-ray|' + h.n)); const j = await ask({ k: 'sign', id: me.id, n: h.n, sig: b64(sig) }); return j.pass ? j : null; } catch (_) { return null; } };
