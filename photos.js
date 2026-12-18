/* The pictures taken with the phone. They stay on this device, in this browser, until they are saved or thrown away:
   on the way out of the lab they are offered; a page shut in a hurry offers them at the next visit (for a day). */
const DB = 'vrlab-photos', MAX = 40, DAY = 86400000;
const open = () => new Promise((ok, no) => { const r = indexedDB.open(DB, 1); r.onupgradeneeded = () => r.result.createObjectStore('p', { keyPath: 'at' }); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const tx = async (mode, fn) => { try { const d = await open(), t = d.transaction('p', mode), r = fn(t.objectStore('p')); return await new Promise((ok, no) => { t.oncomplete = () => { d.close(); ok(r && r.result); }; t.onerror = () => { d.close(); no(t.error); }; }); } catch (_) { return null; } };
const thumb = async blob => { const k = await createImageBitmap(blob); return k; };
export const photos = {
  list: [],
  async add(cv) { const blob = await new Promise(r => cv.toBlob(r, 'image/jpeg', .9)); if (!blob) return; const p = { at: Date.now(), blob, img: await thumb(blob) }; this.list.push(p); if (this.list.length > MAX) this.drop(this.list[0]); await tx('readwrite', s => s.put({ at: p.at, blob })); },
  async load() { const L = (await tx('readonly', s => s.getAll())) || []; for (const p of L) { if (Date.now() - p.at > DAY) { tx('readwrite', s => s.delete(p.at)); continue; } if (this.list.some(q => q.at === p.at)) continue; try { this.list.push({ at: p.at, blob: p.blob, img: await thumb(p.blob) }); } catch (_) {} } this.list.sort((a, b) => a.at - b.at); return this.list.length; },
  drop(p) { const i = this.list.indexOf(p); if (i >= 0) this.list.splice(i, 1); if (p.img && p.img.close) p.img.close(); tx('readwrite', s => s.delete(p.at)); },
  clear() { for (const p of this.list.slice()) this.drop(p); },
  name: p => { const d = new Date(p.at), z = n => String(n).padStart(2, '0'); return `VR-Lab-${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}-${z(d.getHours())}${z(d.getMinutes())}${z(d.getSeconds())}.jpg`; },
  /* an iPhone gets its own sheet ("Enregistrer les images"), anything else plain downloads. Must be called from a press. */
  async save(L = this.list) { const files = L.map(p => new File([p.blob], this.name(p), { type: 'image/jpeg' })); if (!files.length) return false; if (matchMedia('(pointer: coarse)').matches && navigator.canShare && navigator.canShare({ files })) { try { await navigator.share({ files }); return true; } catch (e) { if (e.name === 'AbortError') return false; } }
    for (const f of files) { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); await new Promise(r => setTimeout(r, 250)); } return true; },
};
