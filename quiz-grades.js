/* ---------------------------------------------------------------------------
   LA SALLE DE 1re, DES 3e, DES 5e — three more rooms made exactly like the
   rooms of the 2nd, 4th and 6th year (quiz-hall.js), each with the Québec
   programme of its year:
     1re : numbers to 20 and the tens to 100, adding and taking away to 10,
           counting, before and after, plane figures, letters and syllables,
           the days, the seasons, safety.
     3e  : numbers to 1000, adding and taking away with carrying, the tables
           of 2 to 5, half, third, quarter, centimetres and metres, perimeter,
           the hour; the Iroquoians around 1500.
     5e  : numbers to a million, decimals to the thousandths, multiplying and
           dividing, equivalent fractions, angles, area; Québec and Canada
           around 1820 and 1905.
   Gentle: no clock against you, and a hint at every miss. Facts only where
   politics come in.
   --------------------------------------------------------------------------- */
import { mountHall, ri, one, mix } from './quiz-hall.js';
import { toy, folding, sorting, timeline, crystals, around, bridge, quiz } from './quiz-games.js';
const P = Math.PI, GL = { glow: 1 }, D = (v, n = 2) => String(+v.toFixed(n)).replace('.', ',');
const some = (f, n, a, b) => { const s = new Set(); let g = 0; while (s.size < n && g++ < 400) { const v = ri(a, b); if (f(v)) s.add(v); } return [...s]; };
const hunt = (q, f, a, b, hint, tip = 'Attrape-les tous !') => ({ q, tip, hint, list: [...some(f, 3, a, b).map(v => [v, 1]), ...some(v => !f(v), 5, a, b).map(v => [v, 0])] });
const line = (q, a, b, v, ticks, each, help, label = x => String(Math.round(x)), tol = .04) => ({ q, a, b, v, ticks, each, label, tol, help });
const feed = (BANK, GEN) => { let a = [], b = []; return r => { if (!a.length) a = mix(BANK); if (!b.length) b = mix(GEN); if (r % 2) { const [q, R, l, h] = a.pop(); return { q, r: R, l, h }; } const q = b.pop()(); return { ...q, r: String(q.r), l: [...new Set(q.l.map(String))].filter(x => x !== String(q.r)).slice(0, 3) }; }; };
const shape = n => Array.from({ length: n * 2 }, (_, i) => { const a = i / (n * 2) * 2 * P, r = i % 2 ? 3 : 6; return [Math.sin(a) * r, 4 + Math.cos(a) * r]; });
const palette = (a, b, c, top, low, glow) => ({ top, low, a, b, c, hill: top, deck: low, glow, panel: 'rgba(8,10,24,.88)', soft: '#f4f0ff', slab: b, tool: '#2a3450', stand: '#26304a', door: b, light: 0xfff4e0, ground: 0x2a3a5a, four: ['#e8483a', '#2a7ae8', '#e8b01a', '#3ab86a'], ring: [a, b, c, '#6ac8ff', '#ff6ab0', '#a8ff5a', '#ffb03a', '#5affd8', '#c88aff'] });
/* the little sculptures in the bubbles */
const B = {
  plus(S, g) { toy(S, g, 'pill', '#fff6c8', 0, 0, 0, .44, .1, .1, GL); toy(S, g, 'pill', '#fff6c8', 0, 0, 0, .1, .44, .1, GL); for (let i = 0; i < 6; i++) toy(S, g, 'sph', S.C.ring[i], Math.sin(i * 1.05) * .32, Math.cos(i * 2.1) * .08, Math.cos(i * 1.05) * .32, .07, .07, .07, GL); },
  frog(S, g) { toy(S, g, 'sph', '#5ad86a', 0, -.05, 0, .4, .26, .34); for (const s of [-1, 1]) { toy(S, g, 'sph', '#ffffff', s * .1, .1, .1, .1, .1, .1); toy(S, g, 'sph', '#102010', s * .1, .11, .15, .05, .05, .05); } },
  dots(S, g) { for (let i = 0; i < 4; i++) toy(S, g, 'sph', S.C.ring[i], (i % 2 - .5) * .26, (Math.floor(i / 2) - .5) * .26, 0, .2, .2, .2, GL); },
  path(S, g) { for (let i = 0; i < 9; i++) { const u = i / 8; toy(S, g, 'box', '#b8844a', (u - .5) * .66, -.12 + Math.sin(u * P) * .18, 0, .07, .04, .24); toy(S, g, 'sph', i % 2 ? '#ffe08a' : '#7dffe0', (u - .5) * .66, -.02 + Math.sin(u * P) * .18, .12, .04, .04, .04, GL); } },
  solids(S, g) { toy(S, g, 'box', '#ff8a4a', -.15, -.08, 0, .2, .2, .2); toy(S, g, 'sph', '#6ac8ff', .16, -.1, .05, .18, .18, .18); toy(S, g, 'cone', '#ffd23a', 0, .14, -.05, .2, .26, .2); },
  snow(S, g) { toy(S, g, 'sph', '#ffffff', -.14, -.12, 0, .24, .24, .24); toy(S, g, 'sph', '#ffffff', -.14, .08, 0, .17, .17, .17); toy(S, g, 'sph', '#ffd23a', .18, .1, 0, .2, .2, .2, GL); },
  house(S, g) { toy(S, g, 'box', '#c8a070', 0, -.08, 0, .4, .26, .3); toy(S, g, 'cone', '#8a3a2a', 0, .14, 0, .34, .2, .3); toy(S, g, 'box', '#ffe08a', 0, -.1, .16, .08, .12, .01, GL); },
  long(S, g) { toy(S, g, 'cyl', '#4a8a3a', 0, -.22, 0, .66, .05, .66); toy(S, g, 'sph', '#b07a44', 0, -.12, 0, .56, .24, .22); for (let i = 0; i < 3; i++) toy(S, g, 'cone', '#5a9a3a', -.24 + i * .24, .06, -.2, .1, .26, .1); },
  rings(S, g) { for (let i = 0; i < 3; i++) { const t = new S.THREE.Mesh(new S.THREE.TorusGeometry(.12 + i * .1, .022, 10, 40), new S.THREE.MeshBasicMaterial({ color: S.C.ring[i], toneMapped: false })); t.rotation.set(i * .9, i * .6, 0); g.add(t); } toy(S, g, 'sph', '#fff', 0, 0, 0, .12, .12, .12, GL); },
  gem(S, g) { for (let i = 0; i < 6; i++) { const m = new S.THREE.Mesh(new S.THREE.OctahedronGeometry(.1, 0), new S.THREE.MeshStandardMaterial({ color: S.C.ring[i], emissive: S.C.ring[i], emissiveIntensity: .6, flatShading: true, roughness: .1 })); const a = i * P / 3; m.position.set(Math.sin(a) * .22, 0, Math.cos(a) * .22); g.add(m); } },
  cup(S, g) { const m = new S.THREE.Mesh(new S.THREE.IcosahedronGeometry(.26, 0), new S.THREE.MeshStandardMaterial({ color: S.C.a, emissive: S.C.a, emissiveIntensity: .5, flatShading: true, roughness: .1 })); g.add(m); for (let i = 0; i < 8; i++) toy(S, g, 'sph', '#fff', Math.sin(i * .785) * .36, Math.cos(i * 1.57) * .1, Math.cos(i * .785) * .36, .04, .04, .04, GL); },
};
const hall = (ctx, id, seed, title, sub, col, games) => mountHall(ctx, { id, seed, title, sub, hud: title + ' · choisis un monde dans sa bulle · chaque étoile gagnée s’allume dans le ciel · la porte derrière toi ramène à la rue', col, figure: shape(5), games });

/* ===================================== 1re ANNÉE ===================================== */
const U1 = {
  sum: () => { const plus = Math.random() < .6, a = ri(1, 9), b = plus ? ri(1, 10 - a) : ri(1, a), v = plus ? a + b : a - b; return { q: plus ? `${a} + ${b}` : `${a} − ${b}`, list: around(Math.max(v, 1), [v + 1, v - 1, v + 2, a]).slice(0, 6), hint: plus ? 'Compte sur tes doigts en avançant.' : 'Compte en reculant.' }; },
  after: () => { const a = ri(1, 19), up = Math.random() < .5, v = up ? a + 1 : a - 1 || 2; return { q: up ? `Le nombre après ${a}` : `Le nombre avant ${a}`, list: around(v, [a, v + 2, v - 2]).slice(0, 6), hint: up ? 'Avance d’un pas.' : 'Recule d’un pas.' }; },
  SEASONS: [['On fait des anges dans la neige', 0], ['On va à la plage', 1], ['On porte un habit de neige', 0], ['On mange du melon d’eau', 1], ['On fait du ski', 0], ['On joue dans l’arroseur', 1], ['On glisse sur la butte', 0], ['On fait du vélo en short', 1]],
  SAFE: [['On traverse au passage piéton', 0], ['On joue dans la rue', 1], ['On attache sa ceinture', 0], ['On suit un inconnu', 1], ['On porte un casque à vélo', 0], ['On touche la cuisinière chaude', 1], ['On regarde des deux côtés', 0], ['On court près de la piscine', 1]],
  BANK: [['Quel jour vient après lundi ?', 'Mardi', ['Dimanche', 'Jeudi', 'Samedi'], 'Lundi, mardi, mercredi…'], ['Combien de doigts sur une main ?', '5', ['4', '10', '6'], 'Compte-les !'], ['Quelle forme est toute ronde ?', 'Le cercle', ['Le carré', 'Le triangle', 'Le rectangle'], 'Comme une roue.'], ['Quelle forme a trois côtés ?', 'Le triangle', ['Le carré', 'Le cercle', 'Le rectangle'], 'Comme un morceau de pizza.'], ['Par quelle lettre commence « ballon » ?', 'B', ['P', 'D', 'L'], 'Bbb… ballon.'], ['Par quelle lettre commence « maman » ?', 'M', ['N', 'P', 'A'], 'Mmm… maman.'], ['Combien de syllabes dans « lapin » ?', '2', ['1', '3', '4'], 'Tape dans tes mains : la-pin.'], ['Quel mot rime avec « bateau » ?', 'gâteau', ['maison', 'soleil', 'lune'], 'Écoute la fin : -eau.'], ['Que fait-on quand le feu est rouge ?', 'On s’arrête', ['On court', 'On traverse', 'On danse'], 'Rouge, c’est stop.'], ['Quelle saison vient après l’été ?', 'L’automne', ['L’hiver', 'Le printemps', 'L’été'], 'Les feuilles changent de couleur.']],
  GEN: [() => { const a = ri(2, 9), b = ri(1, 9); return { q: `Combien font ${a} + ${b} ?`, r: a + b, l: [a + b + 1, a + b - 1, a + b + 2], h: 'Pars du plus grand et compte.' }; }, () => { const d = ri(1, 9); return { q: `${d} dizaines, ça fait…`, r: d * 10, l: [d, d * 10 + 1, (d + 1) * 10], h: 'Une dizaine, c’est 10.' }; }, () => { const a = ri(1, 20); let b = ri(1, 20); while (b === a) b = ri(1, 20); return { q: `Quel nombre est le plus petit : ${a} ou ${b} ?`, r: Math.min(a, b), l: [Math.max(a, b), Math.min(a, b) + 1, Math.max(a, b) + 1], h: 'Le plus petit vient en premier quand on compte.' }; }],
};
const G1 = [
  { id: 'calcul', name: 'Le jardin des calculs', rounds: 8, start: S => crystals(S, r => (r % 3 === 2 ? U1.after() : U1.sum())), bubble: B.plus },
  { id: 'compter', name: 'Compter jusqu’à 20', rounds: 6, start: S => crystals(S, r => r % 2 ? hunt('Les nombres plus grands que 10', v => v > 10, 1, 20, 'Après 10 viennent 11, 12, 13…') : hunt('Les nombres pairs', v => v % 2 === 0, 1, 20, 'On compte par bonds de 2 : 2, 4, 6…')), bubble: B.dots },
  { id: 'droite', name: 'Le chemin des nombres', rounds: 6, start: S => bridge(S, r => r % 2 ? line(`Place ${ri(1, 9)}.`, 0, 10, 0, 10, 5, 'Chaque bond vaut 1.') : line(`Place ${ri(11, 19)}.`, 0, 20, 0, 20, 5, 'Chaque petit bond vaut 1.')), bubble: B.path },
  { id: 'saisons', name: 'L’hiver ou l’été ?', rounds: 8, start: S => sorting(S, { q: 'En quelle saison ?', gates: ['L’hiver', 'L’été'], cards: U1.SEASONS }), bubble: B.snow },
  { id: 'prudence', name: 'Prudent ou pas ?', rounds: 8, start: S => sorting(S, { q: 'Est-ce prudent ?', gates: ['Prudent', 'Pas prudent'], cards: U1.SAFE }), bubble: B.house },
  { id: 'formes', name: 'Les formes magiques', rounds: 6, start: S => folding(S), bubble: B.solids },
  { id: 'grand', name: 'Le grand quiz de 1re', rounds: 10, start: S => quiz(S, feed(U1.BANK, U1.GEN)), bubble: B.cup },
];
/* the number line asks for its own value: fill it in */
for (const g of G1) if (g.id === 'droite') g.start = S => bridge(S, r => { const big = r % 2 === 0, v = big ? ri(11, 19) : ri(1, 9); return line(`Place ${v}.`, 0, big ? 20 : 10, v, big ? 20 : 10, 5, 'Chaque bond vaut 1.'); });
export const mountUn = ctx => hall(ctx, 'premiere', 101, 'La Salle de 1re', '1re année · Mathématique · Mon monde', palette('#ff8ac8', '#5ab8ff', '#ffd23a', '#140a2a', '#3a2a6a', '#ffb8e8'), G1);

/* ===================================== 3e ANNÉE ===================================== */
const U3 = {
  table: () => { const a = ri(2, 5), b = ri(2, 10), v = a * b; return { q: `${a} × ${b}`, list: around(v, [v + a, v - a, v + b, a + b]), hint: `Compte par bonds de ${a}, ${b} fois.` }; },
  carry: () => { const plus = Math.random() < .5, a = ri(120, 780), b = ri(35, 190), v = plus ? a + b : a - b; return { q: plus ? `${a} + ${b}` : `${a} − ${b}`, list: around(v, [v + 10, v - 10, v + 100, v - 1]), hint: plus ? 'Additionne les unités, puis les dizaines, puis les centaines.' : 'Si tu ne peux pas enlever, emprunte une dizaine.' }; },
  IROQ: [['Ils habitent des maisons longues', 0], ['Ils se déplacent avec les saisons', 1], ['Ils cultivent le maïs, la courge et le haricot', 0], ['Ils chassent et pêchent surtout', 1], ['Ils vivent dans des villages entourés de palissades', 0], ['Ils vivent dans des wigwams', 1], ['Les femmes aînées choisissent les chefs', 0], ['Ils voyagent en canot d’écorce de bouleau', 1]],
  EVENTS: [[1492, 'Christophe Colomb arrive en Amérique'], [1534, 'Premier voyage de Jacques Cartier'], [1535, 'Cartier visite Hochelaga'], [1608, 'Champlain fonde Québec'], [1642, 'Fondation de Ville-Marie'], [1663, 'La Nouvelle-France devient colonie royale']],
  BANK: [['Comment s’appelle le village iroquoien que Cartier visite en 1535 ?', 'Hochelaga', ['Stadaconé', 'Tadoussac', 'Ville-Marie'], 'Il était où se trouve Montréal aujourd’hui.'], ['Quelles sont les trois sœurs ?', 'Le maïs, la courge et le haricot', ['Le blé, l’orge et le seigle', 'La pomme, la poire et la prune', 'Le riz, le thé et le soja'], 'Les Iroquoiens les plantaient ensemble.'], ['Dans quelle habitation vivent plusieurs familles iroquoiennes ?', 'La maison longue', ['Le wigwam', 'L’igloo', 'Le château'], 'Son nom dit sa forme.'], ['Quel cours d’eau les Iroquoiens habitent-ils ?', 'Le fleuve Saint-Laurent', ['Le Mississippi', 'La rivière Rouge', 'Le Nil'], 'Il passe devant Québec et Montréal.'], ['Combien de centimètres dans un mètre ?', '100', ['10', '1000', '50'], '« Centi », c’est cent.'], ['Combien de minutes dans une heure ?', '60', ['100', '30', '24'], 'La grande aiguille fait un tour.'], ['Quel nombre est pair ?', '348', ['347', '351', '129'], 'Regarde le dernier chiffre.']],
  GEN: [() => { const a = ri(2, 9), b = ri(2, 9); return { q: `Le périmètre d’un rectangle de ${a} cm sur ${b} cm`, r: `${2 * (a + b)} cm`, l: [`${a * b} cm`, `${a + b} cm`, `${2 * (a + b) + 2} cm`], h: 'Additionne les quatre côtés.' }; }, () => { const n = one([2, 3, 4]), w = n * ri(2, 6); return { q: `${n === 2 ? 'La moitié' : n === 3 ? 'Le tiers' : 'Le quart'} de ${w}, c’est…`, r: w / n, l: [w / n + 1, w - n, w * n], h: `Partage ${w} en ${n} parts égales.` }; }, () => { const c = ri(1, 9), d = ri(0, 9), u = ri(0, 9), v = c * 100 + d * 10 + u; return { q: `${c} centaines, ${d} dizaines et ${u} unités`, r: v, l: [u * 100 + d * 10 + c, c * 10 + d + u, v + 100], h: 'Une centaine, c’est 100.' }; }, () => { const h = ri(1, 11), m = one([15, 30, 45]); return { q: `Il est ${h} h ${m}. Quelle heure sera-t-il dans 15 minutes ?`, r: m === 45 ? `${h + 1} h` : `${h} h ${m + 15}`, l: [`${h} h ${m}`, `${h + 1} h ${m}`, `${h} h ${m + 30}`], h: 'Une heure, c’est 60 minutes.' }; }],
};
const G3 = [
  { id: 'tables', name: 'Les tables de 2 à 5', rounds: 8, start: S => crystals(S, U3.table), bubble: B.plus },
  { id: 'retenue', name: 'Le jardin des retenues', rounds: 8, start: S => crystals(S, U3.carry), bubble: B.dots },
  { id: 'multiples', name: 'La pluie de multiples', rounds: 6, start: S => crystals(S, () => { const m = ri(2, 5); return hunt(`Les multiples de ${m}`, v => v % m === 0, 2, 50, `Compte par bonds de ${m}.`); }), bubble: B.gem },
  { id: 'droite', name: 'Le chemin des nombres', rounds: 6, start: S => bridge(S, r => { if (r % 2) { const v = ri(1, 9) * 100 + one([0, 50]); return line(`Place ${v}.`, 0, 1000, v, 10, 5, 'Chaque bond vaut 100.'); } const n = one([2, 4]), k = ri(1, n - 1); return line(`Place ${k}/${n}.`, 0, 1, k / n, n, 0, `La droite est partagée en ${n} parts égales.`); }), bubble: B.path },
  { id: 'iroquoiens', name: 'Les Iroquoiens vers 1500', rounds: 8, start: S => sorting(S, { q: 'Vers 1500 : chez les Iroquoiens ou chez les Algonquiens ?', gates: ['Les Iroquoiens', 'Les Algonquiens'], cards: U3.IROQ }), bubble: B.long },
  { id: 'temps', name: 'Le couloir du temps', rounds: 6, start: S => timeline(S, U3.EVENTS), bubble: B.rings },
  { id: 'solides', name: 'Les solides', rounds: 6, start: S => folding(S), bubble: B.solids },
  { id: 'grand', name: 'Le grand quiz de 3e', rounds: 10, start: S => quiz(S, feed(U3.BANK, U3.GEN)), bubble: B.cup },
];
export const mountTrois = ctx => hall(ctx, 'trois', 303, 'La Salle des 3e', '3e année · Mathématique · Univers social', palette('#ff9a3a', '#3ad8c8', '#ff5a7a', '#1a0a10', '#5a2a2a', '#ffc890'), G3);

/* ===================================== 5e ANNÉE ===================================== */
const U5 = {
  mul: () => { const a = ri(12, 99), b = ri(3, 9), v = a * b; return { q: `${a} × ${b}`, list: around(v, [v + b, v - b, v + 10, v - 10]), hint: 'Multiplie les unités, puis les dizaines.' }; },
  div: () => { const b = ri(3, 9), v = ri(12, 60); return { q: `${b * v} ÷ ${b}`, list: around(v, [v + 1, v - 1, v + 10, b]), hint: `${b} fois combien donne ${b * v} ?` }; },
  ERA: [['Les gens voyagent en diligence et en bateau à vapeur', 0], ['Le chemin de fer traverse le Canada', 1], ['On s’éclaire à la chandelle', 0], ['Les rues des villes ont l’électricité', 1], ['Le Bas-Canada a son Assemblée', 0], ['La province de Québec fait partie du Canada', 1], ['La plupart des gens vivent de l’agriculture', 0], ['Beaucoup de gens travaillent dans les usines', 1]],
  EVENTS: [[1791, 'Création du Bas-Canada et du Haut-Canada'], [1809, 'Premier bateau à vapeur sur le Saint-Laurent'], [1837, 'Rébellions des Patriotes'], [1840, 'Acte d’Union'], [1867, 'Confédération canadienne'], [1885, 'Fin du chemin de fer transcanadien'], [1905, 'Création de l’Alberta et de la Saskatchewan']],
  BANK: [['En quelle année a lieu la Confédération canadienne ?', '1867', ['1837', '1905', '1791'], 'Le Canada naît avec quatre provinces.'], ['Comment s’appelle le Québec vers 1820 ?', 'Le Bas-Canada', ['La Nouvelle-France', 'Le Haut-Canada', 'L’Acadie'], 'Il est « en bas » sur le fleuve.'], ['Quel moyen de transport relie l’Atlantique au Pacifique en 1885 ?', 'Le chemin de fer', ['L’avion', 'L’autoroute', 'Le canot'], 'Il a des wagons.'], ['Quel angle mesure exactement 90° ?', 'L’angle droit', ['L’angle aigu', 'L’angle obtus', 'L’angle plat'], 'Comme le coin d’une feuille.'], ['Un angle plus petit que l’angle droit est…', 'aigu', ['obtus', 'plat', 'plein'], 'Il est pointu.'], ['Que vaut 0,5 ?', 'Une demie', ['Un quart', 'Un cinquième', 'Un dixième'], 'C’est la moitié de 1.']],
  GEN: [() => { const v = ri(110000, 980000), r = Math.round(v / 1000) * 1000; return { q: `Arrondis ${v} au millier près.`, r, l: [r + 1000, r - 1000, Math.round(v / 10000) * 10000], h: 'Regarde le chiffre des centaines.' }; }, () => { const a = ri(2, 9), b = ri(2, 9); return { q: `L’aire d’un rectangle de ${a} m sur ${b} m`, r: `${a * b} m²`, l: [`${2 * (a + b)} m²`, `${a + b} m²`, `${a * b + a} m²`], h: 'Longueur × largeur.' }; }, () => { const b = one([2, 3, 4, 5]), a = ri(1, b - 1), k = ri(2, 4); return { q: `Quelle fraction est équivalente à ${a}/${b} ?`, r: `${a * k}/${b * k}`, l: [`${a + k}/${b + k}`, `${a * k}/${b}`, `${a}/${b * k}`], h: 'Multiplie le haut et le bas par le même nombre.' }; }, () => { const v = ri(1001, 9999) / 1000; return { q: `Dans ${D(v, 3)}, quel chiffre est aux millièmes ?`, r: String(Math.round(v * 1000) % 10), l: [String(Math.floor(v * 100) % 10), String(Math.floor(v * 10) % 10), String(Math.floor(v))], h: 'Le troisième chiffre après la virgule.' }; }],
};
const G5 = [
  { id: 'multi', name: 'La forge des multiplications', rounds: 8, start: S => crystals(S, r => (r % 2 ? U5.div() : U5.mul())), bubble: B.plus },
  { id: 'premiers', name: 'La pluie de nombres', rounds: 6, start: S => crystals(S, r => r % 2 ? hunt('Les multiples de 9', v => v % 9 === 0, 9, 120, 'Additionne les chiffres : on doit trouver 9.') : hunt('Les nombres divisibles par 4', v => v % 4 === 0, 4, 120, 'Regarde les deux derniers chiffres.')), bubble: B.gem },
  { id: 'droite', name: 'Le chemin des nombres', rounds: 6, start: S => bridge(S, r => { if (r % 2) { const v = ri(1, 9) * 100000; return line(`Place ${v}.`, 0, 1000000, v, 10, 5, 'Chaque bond vaut cent mille.'); } const a = ri(0, 8), k = ri(1, 9), v = a + k / 10; return line(`Place ${D(v, 1)}.`, a, a + 1, v, 10, 0, 'Chaque bond vaut un dixième.'); }), bubble: B.path },
  { id: 'epoques', name: 'Vers 1820 ou vers 1905 ?', rounds: 8, start: S => sorting(S, { q: 'Au Québec, vers 1820 ou vers 1905 ?', gates: ['Vers 1820', 'Vers 1905'], cards: U5.ERA }), bubble: B.house },
  { id: 'temps', name: 'Le couloir du temps', rounds: 7, start: S => timeline(S, U5.EVENTS), bubble: B.rings },
  { id: 'solides', name: 'Les solides', rounds: 6, start: S => folding(S, { euler: true }), bubble: B.solids },
  { id: 'grand', name: 'Le grand quiz de 5e', rounds: 10, start: S => quiz(S, feed(U5.BANK, U5.GEN)), bubble: B.cup },
];
export const mountCinq = ctx => hall(ctx, 'cinq', 505, 'La Salle des 5e', '5e année · Mathématique · Univers social', palette('#4ab8ff', '#b06aff', '#3affb0', '#040a22', '#1a2a6a', '#9fd8ff'), G5);
