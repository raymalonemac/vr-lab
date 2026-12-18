/* ---------------------------------------------------------------------------
   The rooms' music: a real radio stream in every room, chosen to suit it,
   one player for them all (you are only ever in one room). A key by each
   door silences that room, for that visit: the next room plays again (kept
   for good, one stray press had every room silent for days).
   --------------------------------------------------------------------------- */
import { radioPlayer } from './radio-wake.js';
const XMAS = (() => { const q = new URLSearchParams(location.search).get('noel'), d = new Date(); return q === '1' || (q !== '0' && (d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() < 8))); })();
/* which channel suits which room. All from 181.FM, which publishes its direct links (181.fm/links). Not SomaFM: it refuses to
   play inside other sites and games, on purpose, and its terms say so; that is why the rooms were silent. tools/radios.html tries them all. */
export const STREAMS = {
  diner: 'goodtime', pizza: 'vocals', books: 'classicalguitar', records: 'soul', flowers: 'breeze', barber: 'blues', hotel: 'classicaljazz', toys: 'star90s', sweets: 'themix', museum: 'classical', aquarium: 'chilled', planet: 'chilled', bowling: 'awesome80s', choco: 'jazzmix', pets: 'lite80s', fire: 'highway', luthier: 'classicalguitar', serre: 'breeze', lutins: 'xkids', sucre: 'frontporch', minigolf: 'yachtrock', atelier: 'acidjazz', bakery: 'smoothac', magic: 'trancejazz', puppets: 'office', pool: 'yachtrock', climb: 'energy93', trains: 'realcountry', ludo: 'lite90s', prison: 'blues', metro: 'acidjazz', cinema: 'vocals', cafe: 'jazzmix', gallery: 'trancejazz', gym: 'classicenergy', arcade: 'awesome80s', flash: 'chilled', cabine: 'star90s', rink: XMAS ? 'xrock' : 'star90s',
};
export const streamOf = id => `https://listen.181fm.com/181-${id}_128k.mp3`;
/* when a room's own does not answer: once more, then these */
export const SPARE = ['https://stream.radioparadise.com/mellow-128', 'https://listen.181fm.com/181-chilled_128k.mp3', 'https://stream.radioparadise.com/mp3-128'];
let el = null, cur = null, k = 0, muted = false; try { localStorage.removeItem('vrlab.rooms.mute'); } catch (_) {}
const subs = new Set();
let dog = 0;
const next = () => { if (!cur || muted) return; if (++k >= 2 + SPARE.length) return; play(); };   /* this server is not answering: another; none of them: the house station */
const play = () => { clearTimeout(dog); if (!cur || muted) { if (el) { el.pause(); el.removeAttribute('src'); el.load(); } return; }
  if (!el) { el = radioPlayer(); el.addEventListener('error', () => { if (cur && !muted && el.getAttribute('src')) { clearTimeout(dog); dog = setTimeout(next, 250); } }); el.addEventListener('playing', () => { clearTimeout(dog); }); el.addEventListener('ended', () => { if (cur && !muted) { k = 0; play(); } });
    el.addEventListener('waiting', () => { if (!cur || muted) return; clearTimeout(dog); dog = setTimeout(next, 9000); }); }
  el.src = k < 2 ? streamOf(cur.id) : SPARE[k - 2]; el.volume = cur.vol; dog = setTimeout(() => { if (!el.paused) next(); }, 9000); const p = el.play(); if (p && p.catch) p.catch(() => {}); };
export const roomRadio = {
  start(room, vol = .16) { cur = { id: STREAMS[room] || room, vol }; k = 0; if (muted) { muted = false; for (const f of subs) f(); } play(); }, stop() { cur = null; play(); },
  get muted() { return muted; }, toggle() { muted = !muted; k = 0; play(); for (const f of subs) f(); }, };
/* the key by the door: a speaker, crossed out when the music is off */
export function muteKey(THREE) { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
  const draw = () => { const g = cv.getContext('2d'); g.clearRect(0, 0, 128, 128); g.beginPath(); g.roundRect(5, 5, 118, 118, 26); g.fillStyle = muted ? '#3a1218' : '#0c2414'; g.fill(); g.lineWidth = 6; g.strokeStyle = muted ? '#ff6a6a' : '#5dffa0'; g.stroke(); g.fillStyle = g.strokeStyle; g.beginPath(); g.moveTo(30, 52); g.lineTo(48, 52); g.lineTo(70, 32); g.lineTo(70, 96); g.lineTo(48, 76); g.lineTo(30, 76); g.closePath(); g.fill(); g.lineWidth = 7; g.lineCap = 'round';
    if (muted) { g.beginPath(); g.moveTo(82, 48); g.lineTo(106, 80); g.moveTo(106, 48); g.lineTo(82, 80); g.stroke(); } else { g.beginPath(); g.arc(70, 64, 18, -.9, .9); g.stroke(); g.beginPath(); g.arc(70, 64, 32, -.9, .9); g.stroke(); } tx.needsUpdate = true; };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(.26, .26), new THREE.MeshBasicMaterial({ map: tx, transparent: true, toneMapped: false })); m.name = 'room-mute'; draw(); subs.add(draw);
  m.userData = { hover: 0, get label() { return muted ? 'Remettre la musique' : 'Couper la musique'; }, onSelect: () => roomRadio.toggle(), free: () => subs.delete(draw) }; return m; }
