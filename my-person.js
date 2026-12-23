/* ---------------------------------------------------------------------------
   WHO YOU ARE WEARING. Your character is kept on this device ('vrlab.person').

   Ray is the exception: the moment his code is accepted he has the astronaut
   suit on, without going to the dressing room. It is kept apart, for this visit
   only, so it never replaces the character a child last wore on the same device.
   What he changes in the dressing room stays his until he leaves.
   --------------------------------------------------------------------------- */
const KEY = 'vrlab.person'; let suit = null;
export const personRaw = () => { if (suit) return suit; try { return localStorage.getItem(KEY); } catch (_) { return null; } };
export const readPerson = () => { try { return JSON.parse(personRaw() || 'null'); } catch (_) { return null; } };
export const writePerson = r => { const s = JSON.stringify(r); if (suit) { suit = s; return; } try { localStorage.setItem(KEY, s); } catch (_) {} };
export const suitOff = () => { suit = null; };
/* The can in Ray's left hand comes with the astronaut's helmet; this is its own switch (a key on his tablet), kept on this device.
   It is said to the others with his look (company.js), and his own figure and his own hand in the headset go by it. */
export const canOff = () => { try { return localStorage.getItem('vrlab.nocan') === '1'; } catch (_) { return false; } };
export const setCanOff = v => { try { if (v) localStorage.setItem('vrlab.nocan', '1'); else localStorage.removeItem('vrlab.nocan'); } catch (_) {} };
export async function suitUp() { const { loadPresets } = await import('./people/build.js'), p = (await loadPresets({ ray: true })).find(x => x.id === 'astronaut'); if (!p) return false; suit = JSON.stringify({ ...p.recipe, height: p.recipe.height ?? 1 }); return true; }
