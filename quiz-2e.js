/* ---------------------------------------------------------------------------
   LA SALLE DES 2e — the room of the SECOND year, made exactly like the rooms
   of the 4th and the 6th (quiz-hall.js), with the Québec programme of the
   first cycle: numbers to 100 (and the hundreds coming), units and tens,
   adding and taking away, counting by leaps, even and odd, comparing, the
   hour and the half hour, centimetres, solids; and my world: the seasons, the
   animals of Québec, the life of the grandparents when they were small, the
   people who help us. Gentle: no clock against you, and a hint at every miss.
   --------------------------------------------------------------------------- */
import { mountHall, ri, one, mix } from './quiz-hall.js';
import { toy, folding, sorting, crystals, around, bridge, quiz } from './quiz-games.js';
const P = Math.PI;
/* a five-pointed star, drawn in the sky */
const STAR = Array.from({ length: 10 }, (_, i) => { const a = i / 10 * 2 * P, r = i % 2 ? 2.6 : 6; return [Math.sin(a) * r, 4 + Math.cos(a) * r]; });
const COL = { top: '#04201a', low: '#1a6a4a', a: '#ffd23a', b: '#3ad8a0', c: '#ff8a4a', hill: '#06281e', deck: '#0e3a2c', glow: '#ffe680', panel: 'rgba(6,30,22,.88)', soft: '#d8ffe8', slab: '#2aa87a', tool: '#2a5a48', stand: '#24503f', door: '#2a7a5a', light: 0xfff4d0, ground: 0x2a6a4a, four: ['#e8483a', '#2a7ae8', '#e8b01a', '#3ab86a'], ring: ['#ffd23a', '#3ad8a0', '#ff8a4a', '#6ac8ff', '#ff6ab0', '#a8ff5a', '#ffb03a', '#5affd8', '#c88aff'] };
const some = (f, n, a, b) => { const s = new Set(); let g = 0; while (s.size < n && g++ < 400) { const v = ri(a, b); if (f(v)) s.add(v); } return [...s]; };
const hunt = (q, f, a, b, hint, tip = 'Attrape-les tous !') => ({ q, tip, hint, list: [...some(f, 3, a, b).map(v => [v, 1]), ...some(v => !f(v), 5, a, b).map(v => [v, 0])] });

/* counting by leaps: the numbers you land on */
const LEAPS = r => { const k = one([2, 5, 10]); return hunt(`Compte par bonds de ${k}`, v => v % k === 0, 2, k === 10 ? 100 : 50, `On part de zéro et on avance de ${k} à chaque bond.`); };
const EVEN = r => r % 2 ? hunt('Les nombres impairs', v => v % 2 === 1, 1, 40, 'Un nombre impair finit par 1, 3, 5, 7 ou 9.') : hunt('Les nombres pairs', v => v % 2 === 0, 1, 40, 'Un nombre pair finit par 0, 2, 4, 6 ou 8.');
/* adding and taking away: to 20 first, then with tens */
const SUM = (r, lv) => { const big = lv || r > 3, plus = Math.random() < .55; if (plus) { const a = big ? ri(11, 58) : ri(2, 10), b = big ? one([ri(2, 9), ri(1, 4) * 10]) : ri(2, 10), v = a + b; return { q: `${a} + ${b}`, list: around(v, [v + 1, v - 1, v + 10, v - 10, a]), hint: 'Commence par le plus grand nombre et avance.' }; } const a = big ? ri(25, 99) : ri(8, 20), b = big ? one([ri(2, 9), ri(1, 2) * 10]) : ri(2, a - 2), v = a - b; return { q: `${a} − ${b}`, list: around(v, [v + 1, v - 1, v + 10, a + b]), hint: 'Pars du premier nombre et recule.' }; };
const DOUBLE = () => { const a = ri(2, 10), v = a * 2; return { q: `Le double de ${a}`, list: around(v, [v + 1, v - 1, a + 1, a]), hint: `C’est ${a} + ${a}.` }; };

/* the number line */
const LINES = [
  () => { const v = ri(1, 19); return { q: `Place ${v}.`, a: 0, b: 20, v, ticks: 20, each: 5, label: x => String(Math.round(x)), tol: .03, help: 'Chaque petit bond vaut 1.' }; },
  () => { const v = ri(1, 9) * 10 + one([0, 5]); return { q: `Place ${v}.`, a: 0, b: 100, v, ticks: 10, each: 5, label: x => String(Math.round(x)), tol: .04, help: 'Chaque bond vaut 10.' }; },
  () => { const v = ri(1, 9) * 100; return { q: `Place ${v}.`, a: 0, b: 1000, v, ticks: 10, each: 5, label: x => String(Math.round(x)), tol: .04, help: 'Chaque bond vaut 100.' }; },
];

/* sorting: what goes where */
const SEASONS = [['On fait un bonhomme de neige', 0], ['On se baigne au lac', 1], ['On met des mitaines et une tuque', 0], ['On mange de la crème glacée dehors', 1], ['On glisse en traîneau', 0], ['Les journées sont très longues', 1], ['On patine sur la patinoire', 0], ['On porte des sandales', 1], ['Il fait noir tôt le soir', 0], ['On cueille des fraises', 1]];
const LONG_AGO = [['On écrit avec une plume et de l’encre', 0], ['On regarde une tablette', 1], ['Le lait arrive en bouteille de verre', 0], ['On téléphone avec un cellulaire', 1], ['On lave le linge avec une planche', 0], ['On écoute de la musique en ligne', 1], ['On se chauffe au poêle à bois', 0], ['On prend l’autobus électrique', 1], ['On s’éclaire à la lampe à l’huile', 0], ['On regarde un film en couleur à la télé', 1]];
const ANIMALS = [['Le castor', 0], ['Le lion', 1], ['L’orignal', 0], ['La girafe', 1], ['Le harfang des neiges', 0], ['Le kangourou', 1], ['Le raton laveur', 0], ['Le zèbre', 1], ['Le huard', 0], ['Le panda', 1], ['L’ours noir', 0], ['Le chameau', 1]];

/* the big quiz: [question, right, three wrong, hint] */
const BANK = [
  ['Combien de jours y a-t-il dans une semaine ?', '7', ['5', '10', '12'], 'Lundi, mardi, mercredi…'],
  ['Combien de mois y a-t-il dans une année ?', '12', ['10', '7', '4'], 'Janvier, février, mars…'],
  ['Quelle saison vient après l’hiver ?', 'Le printemps', ['L’été', 'L’automne', 'L’hiver encore'], 'La neige fond et les bourgeons sortent.'],
  ['Qui éteint les feux ?', 'Les pompiers', ['Les boulangers', 'Les facteurs', 'Les dentistes'], 'Ils ont un grand camion rouge.'],
  ['Qui soigne les animaux malades ?', 'La vétérinaire', ['La pharmacienne', 'La policière', 'La brigadière'], 'On l’appelle quand le chat tousse.'],
  ['Quel est l’emblème floral du Québec ?', 'L’iris versicolore', ['La rose', 'Le tournesol', 'La tulipe'], 'C’est une fleur bleue et violette.'],
  ['Quel fleuve passe à Québec et à Montréal ?', 'Le fleuve Saint-Laurent', ['Le Nil', 'L’Amazone', 'Le Mississippi'], 'Il porte le nom d’un saint.'],
  ['Quel solide ressemble à un ballon ?', 'La sphère', ['Le cube', 'Le cylindre', 'Le cône'], 'Il roule dans tous les sens.'],
  ['Quel solide ressemble à une boîte de conserve ?', 'Le cylindre', ['La sphère', 'Le cube', 'La pyramide'], 'Il a deux faces rondes.'],
  ['Combien de côtés a un triangle ?', '3', ['4', '5', '6'], 'Son nom commence par « tri ».'],
  ['Combien de côtés a un carré ?', '4', ['3', '5', '6'], 'Tous ses côtés sont pareils.'],
  ['Quel mot est au pluriel ?', 'des chats', ['un chat', 'le chat', 'mon chat'], 'Écoute le petit mot devant.'],
  ['Quel petit mot va devant « pomme » ?', 'la', ['le', 'un', 'les'], 'Une pomme… la pomme.'],
  ['Combien de syllabes dans « chocolat » ?', '3', ['2', '4', '1'], 'Tape dans tes mains : cho-co-lat.'],
  ['Quel mot rime avec « chat » ?', 'rat', ['chien', 'lune', 'arbre'], 'Écoute la fin du mot.'],
  ['On lance un dé ordinaire. Obtenir 7, c’est…', 'impossible', ['certain', 'possible', 'très facile'], 'Regarde les points sur le dé : il n’y a pas de 7.'],
];
const GEN = [
  () => { const d = ri(1, 9), u = ri(0, 9), v = d * 10 + u; return { q: `${d} dizaines et ${u} unités, ça fait…`, r: v, l: [u * 10 + d, d + u, v + 10].filter(x => x !== v), h: 'Une dizaine, c’est 10.' }; },
  () => { const c = ri(1, 9), d = ri(0, 9), u = ri(0, 9), v = c * 100 + d * 10 + u; return { q: `Dans ${v}, combien de centaines ?`, r: c, l: [d, u, c + 1].filter(x => x !== c), h: 'Le chiffre des centaines est le premier à gauche.' }; },
  () => { const a = ri(10, 99); let b = ri(10, 99); while (b === a) b = ri(10, 99); return { q: `Quel nombre est le plus grand : ${a} ou ${b} ?`, r: Math.max(a, b), l: [Math.min(a, b), Math.max(a, b) - 10, Math.min(a, b) + 1].filter(x => x > 0 && x !== Math.max(a, b)), h: 'Compare d’abord les dizaines.' }; },
  () => { const h = ri(1, 12), half = Math.random() < .5; return { q: half ? `La petite aiguille a passé le ${h}, la grande est sur le 6. Quelle heure est-il ?` : `La petite aiguille est sur le ${h}, la grande sur le 12. Quelle heure est-il ?`, r: half ? `${h} h 30` : `${h} h`, l: half ? [`${h} h`, `6 h ${h}`, `${h % 12 + 1} h 30`] : [`${h} h 30`, `12 h ${h}`, `${h % 12 + 1} h`], h: 'La petite aiguille dit l’heure, la grande dit les minutes.' }; },
  () => { const a = ri(4, 18), b = ri(2, 9); return { q: `Un crayon mesure ${a} cm. On le taille de ${b} cm. Combien mesure-t-il ?`, r: `${a - b} cm`, l: [`${a + b} cm`, `${a - b + 1} cm`, `${b} cm`], h: 'Tailler un crayon le rend plus court.' }; },
  () => { const a = ri(2, 10) * 2; return { q: `La moitié de ${a}, c’est…`, r: a / 2, l: [a * 2, a / 2 + 1, a - 2].filter(x => x !== a / 2), h: 'Partage en deux parts égales.' }; },
  () => { const a = ri(1, 4), b = ri(1, 9); return { q: `Tu as ${a} pièces de 1 $ et ${b} pièces de 10 ¢. Combien d’argent as-tu ?`, r: `${a},${b}0 $`, l: [`${a + b} $`, `${b},${a}0 $`, `${a},0${b} $`], h: 'Dix pièces de 10 ¢ font 1 $.' }; },
];
const feed = () => { let a = [], b = []; return r => { if (!a.length) a = mix(BANK); if (!b.length) b = mix(GEN); if (r % 2) { const [q, R, l, h] = a.pop(); return { q, r: R, l, h }; } const q = b.pop()(); return { ...q, r: String(q.r), l: [...new Set(q.l.map(String))].slice(0, 3) }; }; };

const GL = { glow: 1 };
const GAMES = [
  { id: 'calcul', name: 'Le jardin des calculs', rounds: 8, start: S => crystals(S, (r, lv) => (r % 3 === 2 ? DOUBLE() : SUM(r, lv))), bubble(S, g) { toy(S, g, 'pill', '#fff6c8', 0, 0, 0, .44, .1, .1, GL); toy(S, g, 'pill', '#fff6c8', 0, 0, 0, .1, .44, .1, GL); for (let i = 0; i < 6; i++) toy(S, g, 'sph', S.C.ring[i], Math.sin(i * 1.05) * .32, Math.cos(i * 2.1) * .08, Math.cos(i * 1.05) * .32, .07, .07, .07, GL); } },
  { id: 'bonds', name: 'Les bonds de la grenouille', rounds: 6, start: S => crystals(S, LEAPS), bubble(S, g) { toy(S, g, 'sph', '#5ad86a', 0, -.05, 0, .4, .26, .34); for (const s of [-1, 1]) { toy(S, g, 'sph', '#ffffff', s * .1, .1, .1, .1, .1, .1); toy(S, g, 'sph', '#102010', s * .1, .11, .15, .05, .05, .05); toy(S, g, 'sph', '#4ac85a', s * .18, -.16, .06, .14, .07, .22); } } },
  { id: 'pairs', name: 'Pair ou impair ?', rounds: 6, start: S => crystals(S, EVEN), bubble(S, g) { for (let i = 0; i < 4; i++) toy(S, g, 'sph', i % 2 ? '#ffd23a' : '#3ad8a0', (i % 2 - .5) * .26, (Math.floor(i / 2) - .5) * .26, 0, .2, .2, .2, GL); } },
  { id: 'droite', name: 'Le chemin des nombres', rounds: 6, start: S => bridge(S, r => LINES[r % LINES.length]()), bubble(S, g) { for (let i = 0; i < 9; i++) { const u = i / 8; toy(S, g, 'box', '#b8844a', (u - .5) * .66, -.12 + Math.sin(u * P) * .18, 0, .07, .04, .24); toy(S, g, 'sph', i % 2 ? '#ffe08a' : '#7dffe0', (u - .5) * .66, -.02 + Math.sin(u * P) * .18, .12, .04, .04, .04, GL); } } },
  { id: 'solides', name: 'Les solides magiques', rounds: 6, start: S => folding(S), bubble(S, g) { toy(S, g, 'box', '#ff8a4a', -.15, -.08, 0, .2, .2, .2); toy(S, g, 'sph', '#6ac8ff', .16, -.1, .05, .18, .18, .18); toy(S, g, 'cone', '#ffd23a', 0, .14, -.05, .2, .26, .2); } },
  { id: 'saisons', name: 'L’hiver ou l’été ?', rounds: 10, start: S => sorting(S, { q: 'Au Québec, en quelle saison ?', gates: ['L’hiver', 'L’été'], cards: SEASONS }), bubble(S, g) { toy(S, g, 'sph', '#ffffff', -.14, -.12, 0, .24, .24, .24); toy(S, g, 'sph', '#ffffff', -.14, .08, 0, .17, .17, .17); toy(S, g, 'cone', '#ff8a2a', -.14, .09, .1, .03, .03, .1); toy(S, g, 'sph', '#ffd23a', .18, .1, 0, .2, .2, .2, GL); for (let i = 0; i < 8; i++) toy(S, g, 'pill', '#ffe680', .18 + Math.sin(i * .785) * .2, .1 + Math.cos(i * .785) * .2, 0, .03, .08, .03, { ...GL, rz: -i * .785 }); } },
  { id: 'autrefois', name: 'Quand grand-maman était petite', rounds: 10, start: S => sorting(S, { q: 'Autrefois ou aujourd’hui ?', gates: ['Autrefois', 'Aujourd’hui'], cards: LONG_AGO }), bubble(S, g) { toy(S, g, 'cyl', '#c8a070', 0, -.12, 0, .3, .26, .3); toy(S, g, 'cyl', '#8a6a4a', 0, .04, 0, .34, .04, .34); toy(S, g, 'sph', '#ffe08a', 0, .18, 0, .08, .14, .08, GL); } },
  { id: 'animaux', name: 'Les animaux du Québec', rounds: 10, start: S => sorting(S, { q: 'Cet animal vit-il au Québec ?', gates: ['Au Québec', 'Très loin d’ici'], cards: ANIMALS }), bubble(S, g) { toy(S, g, 'sph', '#8a5a34', 0, -.06, 0, .4, .26, .26); toy(S, g, 'sph', '#8a5a34', .2, .06, 0, .16, .16, .16); toy(S, g, 'pill', '#5a3a1c', -.22, -.12, 0, .2, .05, .14); toy(S, g, 'box', '#fff', .27, .03, .04, .04, .05, .02); } },
  { id: 'grand', name: 'Le grand quiz de 2e', rounds: 10, start: S => quiz(S, feed()), bubble(S, g) { const m = new S.THREE.Mesh(new S.THREE.IcosahedronGeometry(.26, 0), new S.THREE.MeshStandardMaterial({ color: '#ffd23a', emissive: '#ffb01a', emissiveIntensity: .55, flatShading: true, roughness: .1 })); g.add(m); for (let i = 0; i < 8; i++) toy(S, g, 'sph', '#fff', Math.sin(i * .785) * .36, Math.cos(i * 1.57) * .1, Math.cos(i * .785) * .36, .04, .04, .04, GL); } },
];
export const mount = ctx => mountHall(ctx, { id: 'deux', seed: 211, title: 'La Salle des 2e', sub: '2e année · Mathématique · Mon monde', hud: 'La Salle des 2e · choisis un monde dans sa bulle · chaque étoile gagnée s’allume dans le ciel · la porte derrière toi ramène à la rue', col: COL, figure: STAR, games: GAMES });
