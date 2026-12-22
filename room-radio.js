/* ---------------------------------------------------------------------------
   The rooms' music: a real radio stream in every room, chosen to suit it,
   one player for them all (you are only ever in one room). A key by each
   door silences that room, for that visit: the next room plays again (kept
   for good, one stray press had every room silent for days).
   --------------------------------------------------------------------------- */
import { radioPlayer } from './radio-wake.js';
import { ST } from './stations.js';
import { festive } from './season.js';
import { calmMusic } from './calm-music.js';
import { rigodon } from './rigodon.js';
/* 'calme' is no station: it is played here, as in the relaxation room */
let calm = null, pulse = 0, rig = null; const AU = () => { const ac = globalThis.__vrlabAC || (globalThis.__vrlabAC = new (window.AudioContext || window.webkitAudioContext)()); if (ac.state === 'suspended') ac.resume().catch(() => {}); return { ac, out: ac.destination }; }; const hush = () => { clearInterval(pulse); pulse = 0; if (calm) calm.quiet(); if (rig) rig.quiet(); }, soothe = () => { hush(); calm ??= calmMusic(() => { const ac = globalThis.__vrlabAC || (globalThis.__vrlabAC = new (window.AudioContext || window.webkitAudioContext)()); if (ac.state === 'suspended') ac.resume().catch(() => {}); return { ac, out: ac.destination }; }); calm.start(); calm.beat(); pulse = setInterval(() => calm.beat(), 400); };
/* which station suits which room: none of them has adverts (stations.js) */
export const STREAMS = {
  diner: 'pop', pizza: 'jazz', books: 'classique', records: 'groove', flowers: 'doux', barber: 'fipjazz', hotel: 'jazz', toys: 'fippop', sweets: 'pop', museum: 'classique', aquarium: 'doux', planet: 'doux', bowling: 'rock', choco: 'jazz', pets: 'pop', fire: 'rock', luthier: 'classique', serre: 'calme', get lutins() { return festive() ? 'noel' : 'fippop'; }, sucre: 'rigodon', minigolf: 'reggae', atelier: 'groove', bakery: 'fipjazz', magic: 'electro', puppets: 'monde', pool: 'reggae', climb: 'electro', trains: 'paradis', ludo: 'fippop', pharmacie: 'doux', hopital: 'doux', sushi: 'jazz', labo: 'electro', horloger: 'classique', trampo: 'pop', poste: 'fipjazz', tele: 'groove', prison: 'fipjazz', metro: 'groove', cinema: 'jazz', cafe: 'jazz', gallery: 'electro', gym: 'electro', arcade: 'fippop', flash: 'doux', cabine: 'pop', get rink() { return festive() ? 'noelpop' : 'fippop'; },
};
export const streamOf = id => ST[id] || ST.doux;
/* when a room's own does not answer: once more, then these */
export const SPARE = [ST.doux, ST.pop, ST.paradis];
let el = null, cur = null, k = 0, muted = false; try { localStorage.removeItem('vrlab.rooms.mute'); } catch (_) {}
const subs = new Set();
let dog = 0;
const next = () => { if (!cur || muted) return; if (++k >= 2 + SPARE.length) { k = 0; clearTimeout(dog); dog = setTimeout(play, 12000); return; } play(); };   /* this server is not answering: another; none of them: all over again in a while */
const play = () => { clearTimeout(dog); hush(); if (cur && !muted && cur.id === 'rigodon') { if (el) { el.pause(); el.removeAttribute('src'); el.load(); } rig ??= rigodon(AU); rig.start(); return; }   /* the sugar shack plays its own fiddle tunes (rigodon.js) */
  if (cur && !muted && cur.id === 'calme') { if (el) { el.pause(); el.removeAttribute('src'); el.load(); } soothe(); return; } if (!cur || muted) { if (el) { el.pause(); el.removeAttribute('src'); el.load(); } return; }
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
