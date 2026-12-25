/* ---------------------------------------------------------------------------
   THE SEASON OUTSIDE. One place decides it, for the street, the park, the
   country, the radio and what people say. Chosen in the phone (Saison), kept
   on this device; 'auto' follows the real calendar of Quebec:

     noel        1 December to 7 January: snow, and the street dressed up
     hiver       to 19 March: snow, without the decorations
     printemps   to 20 June      ete   to 21 September      automne   to 30 November

   ?noel=1 and ?noel=0 in the address still force the first and summer.
   --------------------------------------------------------------------------- */
const KEY = 'vrlab.saison';
export const SEASONS = [['noel', 'Noël'], ['hiver', 'Hiver'], ['printemps', 'Printemps'], ['ete', 'Été'], ['automne', 'Automne'], ['auto', 'Comme dehors']];
const real = (d = new Date()) => { const n = (d.getMonth() + 1) * 100 + d.getDate(); return n >= 1201 || n <= 107 ? 'noel' : n < 320 ? 'hiver' : n < 621 ? 'printemps' : n < 922 ? 'ete' : 'automne'; };
/* Dec 24, 2026: EVERYBODY ARRIVES AT CHRISTMAS, BY NIGHT. What a visitor then chooses in the phone holds for that visit only (it is kept with the tab, so it
   survives the page starting again), and the next visit begins at Christmas by night again. Ray alone keeps his last choice on the device, as before
   ('vrlab.qui' says who last came in on this device: index.html, whoCame). */
const isRay = () => { try { return localStorage.getItem('vrlab.qui') === 'ray'; } catch (_) { return false; } }, box = () => (isRay() ? localStorage : sessionStorage);
let mem = null, memOf = null, rule = null; const LOOKS_OK = /^(noel|hiver|printemps|ete|automne)$/;
export const chosen = () => { const r = isRay(); if (mem && memOf === r) return mem; memOf = r; mem = null; try { mem = box().getItem(KEY); } catch (_) {} return mem = SEASONS.some(s => s[0] === mem) ? mem : r ? 'auto' : 'noel'; };
export const choose = k => { mem = k; memOf = isRay(); try { box().setItem(KEY, k); } catch (_) {} };
export const season = () => { const q = new URLSearchParams(location.search).get('noel'); if (q === '1') return 'noel'; if (q === '0') return 'ete'; if (rule) return rule.s; const c = chosen(); return c === 'auto' ? real() : c; };

/* ---- day or night, the same way: 'vrlab.ville.light' on this device, day unless the night was chosen ---- */
const DAY = 'vrlab.ville.light';
export const isDay = () => { if (rule) return rule.d; try { return isRay() ? localStorage.getItem(DAY) !== '0' : sessionStorage.getItem(DAY) === '1'; } catch (_) { return false; } };
export const keepDay = on => { try { box().setItem(DAY, on ? '1' : '0'); } catch (_) {} };

/* ---- while Ray is in the lab, his season and his hour are everybody's. They travel in his look ({ world: { s, d } }); the relay lets
   nobody else be called Ray. Nothing of anybody's own choice is touched: it is there again when he goes. ---- */
let refused = () => {};
export const onRefused = f => { refused = f; };
export const ruled = (tell = false) => { if (rule && tell) refused(); return !!rule; };
export const myWorld = () => ({ s: season(), d: isDay() });
export const setRule = w => { rule = w && typeof w === 'object' && LOOKS_OK.test(w.s) ? { s: w.s, d: w.d !== false } : null; };
export const snowy = () => /noel|hiver/.test(season());
export const festive = () => season() === 'noel';
/* the same place by the great park: people skate there in winter; the rest of the year it is a pond with water lilies, a swan and a willow */
export const pondName = () => (snowy() ? ['⛸️', 'Patinoire'] : ['🦢', 'Étang aux nénuphars']);
export const nameOf = k => (SEASONS.find(s => s[0] === k) || SEASONS[0])[1];
/* what grows, by season */
const LOOK = {
  printemps: { birch: ['#b6dc6a', '#cbe88a', '#a4d05a'], leaves: ['#f7b9d0', '#fbdde8', '#f090b4', '#9fcf62'], broad: ['#f7b9d0', '#fbdde8', '#8fcf5a', '#a8d86a', '#f090b4'], map: '#74b652', high: '118,150,92', wood: '96,158,74', light: '190,218,122', mid: '118,188,84', soft: '148,206,102', edge: '104,150,70', far: '#74ac58', ring: '#80bc62', dots: ['#f2d24a', '#f7a8c8', '#ffffff', '#c88af0', '#ff7a8a', '#ffe27a'], many: 5200, crop: '#8fc25a', hill: [-18, 18, 6] },
  ete: { birch: ['#7aa83c', '#8fb84a', '#6a9a34'], leaves: ['#3f8a36', '#4f9c40', '#62ad4a', '#357a30'], broad: ['#4a9a3c', '#5aa844', '#3f8a36', '#78b048', '#6a9a2c'], map: '#5d9a48', high: '104,128,84', wood: '52,104,52', light: '148,176,84', mid: '86,150,70', soft: '112,166,82', edge: '84,120,62', far: '#5f9a4c', ring: '#6aa052', dots: ['#f2d24a', '#e86aa0', '#f4f1e8', '#c86ae0', '#ff8a3a'], many: 2600, crop: '#c9a84a', hill: [-30, -4, 10] },
  automne: { birch: ['#f2c23a', '#eab02c', '#f6d25a'], leaves: ['#d9601c', '#efa928', '#c2341f', '#e0802a'], broad: ['#d9601c', '#efa928', '#c2341f', '#e8902c', '#b5762a'], map: '#a09048', high: '142,114,72', wood: '182,92,38', light: '206,164,76', mid: '158,134,62', soft: '178,146,74', edge: '136,112,58', far: '#a0843e', ring: '#a8964e', dots: ['#d9601c', '#efa928', '#c2341f', '#f0c24a'], many: 4200, crop: '#b08a3c', hill: [24, -14, -30] },
};
/* the country's trees, in the colours of real ones (land-trees.js) */
export const foliage = () => ({ printemps: ['#6f873e', '#7a9147', '#647f38', '#8a9a52', '#728941', '#dcb4c4'], automne: ['#b3521d', '#c98a24', '#9a351a', '#c9a234', '#a8641f', '#7f7d34'] })[season()] || ['#4c6230', '#576b36', '#43582c', '#62713d', '#516634', '#7a8a40', '#5e3a34', '#3e5a40'];   /* Dec 2026: lime-light, copper-purple and blue-green trees among the greens */
export const look = () => LOOK[season()] || LOOK.ete;
