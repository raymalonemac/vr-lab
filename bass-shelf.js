/* BASSLINER303 — the shelf: MIDI files kept inside the browser.

   A headset has no desktop. Inside an immersive session the browser will
   not show a save dialog or a file picker, so a real file on disk can only
   be written, or chosen, once you take the headset off. That is a rule of
   the browser, not of this app, and nothing gets around it.

   What does work in there is the browser's own storage. So every line you
   SAVE goes on this shelf the instant you press it, and OPEN in the
   headset picks from the shelf, right there in the room. A file you open
   with the normal picker outside the headset goes on the shelf too, so it
   is waiting the next time you are in there. The copy on disk still comes
   when you leave — that part is the browser's to decide.

   Files are tiny (a 16-bar line is well under a kilobyte), so they are kept
   as base64 in localStorage, newest first, at most MAX of them. Same
   origin as the 2D app, hence the specific name. */

const KEY = 'b303vrshelf';
export const MAX = 40;

const toB64 = bytes => {
  let s = '';
  for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
  return btoa(s);
};
const fromB64 = b64 => {
  const s = atob(b64), out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
  return out;
};

function read() {
  let d = null;
  try { d = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (_) { d = null; }
  if (!Array.isArray(d)) return [];
  return d.filter(f => f && typeof f.name === 'string' && typeof f.b64 === 'string');
}

function write(list) {
  /* a full store drops the oldest until it fits, rather than losing the new one */
  let l = list.slice(0, MAX);
  while (l.length) {
    try { localStorage.setItem(KEY, JSON.stringify(l)); return true; }
    catch (_) { l = l.slice(0, l.length - 1); }
  }
  return false;
}

/* newest first: [{ name, when, size }] */
export function list() {
  return read().map(f => ({ name: f.name, when: f.when || 0, size: f.size || 0 }));
}

/* Put a file on the shelf. The same name replaces the older copy. */
export function put(name, bytes) {
  if (!bytes || !bytes.length) return false;
  name = String(name || 'line.mid').replace(/[\u0000-\u001f]/g, '').slice(0, 60);
  const rest = read().filter(f => f.name !== name);
  return write([{ name, when: Date.now(), size: bytes.length, b64: toB64(bytes) }, ...rest]);
}

/* A file off the shelf, in the shape a picker hands back: { name, bytes } */
export function get(i) {
  const f = read()[i];
  if (!f) return null;
  try { return { name: f.name, bytes: fromB64(f.b64) }; } catch (_) { return null; }
}

export function remove(i) {
  const l = read();
  if (i < 0 || i >= l.length) return false;
  l.splice(i, 1);
  return write(l);
}
