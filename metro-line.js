/* ---------------------------------------------------------------------------
   THE LINE: every stop, in order, round the whole country and back downtown.
   x, z: where its stairs come up; look: what you see as you come out (the
   stairs open that way). In the country a flat, free spot is found near by.
   --------------------------------------------------------------------------- */
export const STOPS = [
  { id: 'centre',     n: 'Centre-Ville',        sub: 'cinéma, pub et boutiques',        c: '#e0a83a', x: 17.5, z: 1, town: -1 },
  { id: 'jardin',     n: 'Jardin d’Hiver',      sub: 'la serre aux papillons',          c: '#3fa85a', x: 119, z: 1, town: 1 },
  { id: 'hopital',    n: 'L’Hôpital',           sub: 'des gens qui prennent soin de toi', c: '#1fa39a', x: 462, z: 134, look: [462, 66] },
  { id: 'coaster',    n: 'Montagnes Russes',    sub: 'attache ta tuque',                c: '#e8442a', near: 'coaster' },
  { id: 'dinos',      n: 'Vallée des Dinos',    sub: 'ils sont gentils',                c: '#8a9a3a', near: 'dinos' },
  { id: 'camping',    n: 'Le Camping',          sub: 'guimauves et étoiles',            c: '#e8862a', x: 300, z: -408, look: [300, -440] },
  { id: 'kiosque',    n: 'Parc du Kiosque',     sub: 'balançoires et pique-nique',      c: '#2fa89a', x: -150, z: -226, look: [-150, -260] },
  { id: 'pont',       n: 'Le Grand Pont',       sub: 'l’acier vert sur la rivière',     c: '#4f8a70', x: -452, z: -752, look: [-505, -785] },
  { id: 'cascade',    n: 'La Cascade',          sub: 'l’eau qui descend de la montagne', c: '#3a9ad8', x: -782, z: -712, look: [-840, -716] },
  { id: 'belvedere',  n: 'Le Belvédère',        sub: 'la ville et les montagnes russes', c: '#8a6ad8', x: 312, z: -1185, look: [327, -1201], fix: 1 },
  { id: 'aeroport',   n: 'L’Aéroport',          sub: 'petites ailes et hélices',        c: '#2f8fd0', x: -852, z: 152, look: [-925, 152] },
  { id: 'fusees',     n: 'Base Spatiale',       sub: 'cinq, quatre, trois, deux…',      c: '#ff6a2a', x: -1176, z: 1184, look: [-1200, 1160], fix: 1, up: .32 },
  { id: 'aquarium',   n: 'Aquarium',            sub: 'poissons et piscine',             c: '#2a7ae0', x: -123, z: -1, town: -1 },
  { id: 'cinema',     n: 'Place du Cinéma',     sub: 'moteur… ça tourne !',             c: '#c8243a', x: -70, z: 1, town: 1 },
  { id: 'moulin',     n: 'Le Moulin',           sub: 'le vent dans les ailes',          c: '#c9a06a', x: -118, z: 600, look: [-140, 620] },
  { id: 'ferme',      n: 'La Ferme',            sub: 'vaches, foin et grange rouge',    c: '#b8342a', x: 152, z: 740, look: [120, 770] },
  { id: 'phare',      n: 'Lac du Phare',        sub: 'le quai et la lumière',           c: '#1f5a9a', x: 796, z: 716, look: [500, 700] },
  { id: 'glace',      n: 'Le Pic Blanc',        sub: 'glace et grand vent',             c: '#6ac8e8', x: 1000, z: 950, look: [500, 700], fix: 1 },
  { id: 'manoir',     n: 'Le Manoir',           sub: 'frissons garantis, sortie aussi', c: '#7a4ab0', x: 748, z: 1088, look: [720, 1120], fix: 1 },
];
export const stopAt = id => Math.max(0, STOPS.findIndex(s => s.id === id));
export const LINE = { name: 'Ligne Boréale', color: '#ff7a1a' };
/* the trains run to the clock, the same for everybody: so many seconds under way, so many standing with the doors open */
export const RUN = 27, DWELL = 15, CYCLE = RUN + DWELL;
/* the line's badge: a round M over a rail */
export function badge(g, x, y, r, c = LINE.color) { g.save(); g.translate(x, y); g.fillStyle = c; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = r * .09; g.beginPath(); g.arc(0, 0, r * .84, 0, 7); g.stroke(); g.lineWidth = r * .2; g.lineJoin = g.lineCap = 'round'; g.beginPath(); g.moveTo(-r * .42, r * .3); g.lineTo(-r * .42, -r * .4); g.lineTo(0, r * .08); g.lineTo(r * .42, -r * .4); g.lineTo(r * .42, r * .3); g.stroke(); g.lineWidth = r * .1; g.beginPath(); g.moveTo(-r * .5, r * .55); g.lineTo(r * .5, r * .55); g.stroke(); g.restore(); }
