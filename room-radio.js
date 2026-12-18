/* ---------------------------------------------------------------------------
   The rooms' music: a real radio stream in every room, chosen to suit it,
   one player for them all (you are only ever in one room). A key by each
   door silences that room, for that visit: the next room plays again (kept
   for good, one stray press had every room silent for days).
   --------------------------------------------------------------------------- */
import { radioPlayer } from './radio-wake.js';
const XMAS = (() => { const q = new URLSearchParams(location.search).get('noel'), d = new Date(); return q === '1' || (q !== '0' && (d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() < 8))); })();
/* which SomaFM channel suits which room */
export const STREAMS = {
  diner: 'seventies', pizza: 'illstreet', books: 'folkfwd', records: '7soul', flowers: 'lush', barber: 'sonicuniverse', hotel: 'secretagent', toys: 'poptron', sweets: 'indiepop', museum: 'gsclassic',
  aquarium: 'groovesalad', planet: 'deepspaceone', bowling: 'u80s', choco: 'bossa', pets: 'indiepop', fire: 'bootliquor', luthier: 'folkfwd', serre: 'tikitime', lutins: 'christmas', rink: XMAS ? 'xmasrocks' : 'poptron',
  sucre: 'thistle', minigolf: 'vaporwaves', atelier: 'fluid', bakery: 'lush', magic: 'synphaera', puppets: 'covers', pool: 'reggae', climb: 'beatblender', trains: 'bootliquor', ludo: 'poptron', prison: 'bootliquor', metro: 'beatblender',
  cinema: 'secretagent', cafe: 'bossa', gallery: 'groovesalad', gym: 'thetrip', arcade: 'u80s', flash: 'fluid', cabine: 'poptron',
};
let el = null, cur = null, k = 0, muted = false; try { localStorage.removeItem('vrlab.rooms.mute'); } catch (_) {}
const subs = new Set(), HOSTS = ['ice2', 'ice4', 'ice6', 'ice1', 'ice5'];
let dog = 0;
const next = () => { if (!cur || muted) return; if (++k >= HOSTS.length * 2) return; play(); };   /* this server is not answering: another; none of them: the house station */
const play = () => { clearTimeout(dog); if (!cur || muted) { if (el) { el.pause(); el.removeAttribute('src'); el.load(); } return; }
  if (!el) { el = radioPlayer(); el.addEventListener('error', () => { if (cur && !muted && el.getAttribute('src')) { clearTimeout(dog); dog = setTimeout(next, 250); } }); el.addEventListener('playing', () => { clearTimeout(dog); }); el.addEventListener('ended', () => { if (cur && !muted) { k = 0; play(); } });
    el.addEventListener('waiting', () => { if (!cur || muted) return; clearTimeout(dog); dog = setTimeout(next, 9000); }); }
  const id = k < HOSTS.length ? cur.id : 'groovesalad'; el.src = `https://${HOSTS[k % HOSTS.length]}.somafm.com/${id}-128-mp3`; el.volume = cur.vol; dog = setTimeout(() => { if (!el.paused) next(); }, 9000); const p = el.play(); if (p && p.catch) p.catch(() => {}); };
export const roomRadio = {
  start(room, vol = .16) { cur = { id: STREAMS[room] || room, vol }; k = 0; if (muted) { muted = false; for (const f of subs) f(); } play(); }, stop() { cur = null; play(); },
  get muted() { return muted; }, toggle() { muted = !muted; k = 0; play(); for (const f of subs) f(); }, };
/* the key by the door: a speaker, crossed out when the music is off */
export function muteKey(THREE) { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
  const draw = () => { const g = cv.getContext('2d'); g.clearRect(0, 0, 128, 128); g.beginPath(); g.roundRect(5, 5, 118, 118, 26); g.fillStyle = muted ? '#3a1218' : '#0c2414'; g.fill(); g.lineWidth = 6; g.strokeStyle = muted ? '#ff6a6a' : '#5dffa0'; g.stroke(); g.fillStyle = g.strokeStyle; g.beginPath(); g.moveTo(30, 52); g.lineTo(48, 52); g.lineTo(70, 32); g.lineTo(70, 96); g.lineTo(48, 76); g.lineTo(30, 76); g.closePath(); g.fill(); g.lineWidth = 7; g.lineCap = 'round';
    if (muted) { g.beginPath(); g.moveTo(82, 48); g.lineTo(106, 80); g.moveTo(106, 48); g.lineTo(82, 80); g.stroke(); } else { g.beginPath(); g.arc(70, 64, 18, -.9, .9); g.stroke(); g.beginPath(); g.arc(70, 64, 32, -.9, .9); g.stroke(); } tx.needsUpdate = true; };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(.26, .26), new THREE.MeshBasicMaterial({ map: tx, transparent: true, toneMapped: false })); m.name = 'room-mute'; draw(); subs.add(draw);
  m.userData = { hover: 0, get label() { return muted ? 'Remettre la musique' : 'Couper la musique'; }, onSelect: () => roomRadio.toggle(), free: () => subs.delete(draw) }; return m; }
