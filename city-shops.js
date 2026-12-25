import { SALLES, punch, salleU, SALLE } from './windows.js';
import { block } from './soft.js';
import { FLAT } from './lean.js';
import { classes, CLASSES } from './lang.js';
/* ---------------------------------------------------------------------------
   DOWNTOWN — the shop fronts and their doors.

   Each shop is one painting (its wall, its sign, what you see through the
   glass, already lit) on a plane 4.8 m high, plus a real door that swings.
   Aim at a door: a plate says where it leads. Press: it opens and you go in,
   or it says the place is not ready yet. All names and signs are invented.
   Painters work in centimetres: (0,0) is the top left of the front, 480 the
   sidewalk.
   --------------------------------------------------------------------------- */
const SERIF = 'Georgia, "Times New Roman", serif', SANS = '"Avenir Next", "Helvetica Neue", Arial, sans-serif', BLACK = '"Arial Black", Impact, "Helvetica Neue", Arial, sans-serif', SCRIPT = '"Snell Roundhand", "Brush Script MT", cursive', MONO = '"Courier New", monospace';

/* id: name, sub, sign background, sign colour, font, piers, light (rgb), window painter, door [style, width cm, colour], where the door leads, what its plate says */
const SHOPS = {
  pub: { n: 'MALONE’S', sub: 'PUB IRLANDAIS · BIÈRES · MUSIQUE', bg: '#0e2a1f', fg: '#e3bd62', f: SERIF, wall: '#12382a', lit: '255,176,84', win: 'frosted', door: ['wood', 110, '#17503a'], go: 'pub', lock: 1, tag: 'Malone’s', blade: ['PUB', '#ffb44a'] },
  studio: { n: 'GAS STATION', sub: 'STUDIO DE MUSIQUE', bg: '#0b0b0d', fg: '#f2f2f2', f: SANS, wall: '#151517', lit: '255,150,90', win: 'studio', door: ['steel', 105, '#1c1c20'], go: 'lab', tag: 'Gas Station Music Studio' },
  arcade: { n: 'PALAIS DES PIXELS', sub: 'ARCADE · FLIPPERS · PRIX', bg: '#12061f', fg: '#ff4fd8', f: BLACK, wall: '#1a0b2c', lit: '190,110,255', win: 'machines', door: ['glass', 190, '#2a1740'], go: 'arcade', tag: 'L’arcade', neon: 1, blade: ['ARCADE', '#39e6ff'] },
  dance: { n: 'Académie de danse Étoile', sub: 'BALLET · JAZZ · HIP-HOP', bg: '#f3ece6', fg: '#c2347a', f: SCRIPT, wall: '#d9cfc6', lit: '255,214,224', win: 'dance', door: ['glass', 110, '#e8dfd8'], go: 'roll', tag: 'Bassliner 303' },
  gym: { n: 'GYM LA FORGE', sub: 'OUVERT 24 H', bg: '#17181b', fg: '#ffd21f', f: BLACK, wall: '#232428', lit: '214,232,255', win: 'gym', door: ['glass', 190, '#2c2d31'], go: 'gym', tag: 'Le gym' },
  cinema: { n: 'LE MAJESTIC', sub: '', bg: '#2a0d10', fg: '#ffd98a', f: SERIF, wall: '#e7dcc4', lit: '255,206,130', win: 'cinema', door: ['brass', 200, '#6b1218'], go: 'cinema', tag: 'Le cinéma' },
  school:   { n: 'LA MAGIE DE PLUUUME', sub: '', bg: '#8d8677', fg: '#2c2924', f: SERIF, wall: '#5a3329', lit: '255,226,170', win: 'school', door: ['red', 200, '#8e1f1c'], go: 'pluuume', tag: 'La Magie de Pluuume · entre jouer !', blade: ['PLUUUME', '#ff7ad8'] },
  gallery: { n: 'GALERIE DU NORD', sub: 'ART CONTEMPORAIN', bg: '#f4f3ef', fg: '#191919', f: SANS, wall: '#ecebe6', lit: '255,246,232', win: 'art', door: ['glass', 110, '#f0efea'], go: 'gallery', tag: 'La galerie', thin: 1 },
  coffee: { n: 'CAFÉ CLAIR DE LUNE', sub: 'TORRÉFACTEUR · ESPRESSO', bg: '#1d2b2a', fg: '#f1e6d0', f: SANS, wall: '#26201a', lit: '255,190,120', win: 'cafe', door: ['glass', 110, '#2a231c'], go: 'cafe', tag: 'Le café', awn: ['#1d2b2a'], round: 1 },
  clothes: { n: 'LA CABINE', sub: 'VÊTEMENTS · COSTUMES · STYLE', bg: '#101012', fg: '#ffffff', f: SANS, wall: '#1b1b1e', lit: '255,226,236', win: 'mannequins', door: ['glass', 110, '#222226'], go: 'cabine', tag: 'Cabine d’essayage', thin: 1 },
  diner: { n: 'Casse-croûte de l’Érable', sub: 'OUVERT 24 H', bg: '#7a1418', fg: '#fff3d6', f: SCRIPT, wall: '#b9bcc0', lit: '255,224,170', win: 'booths', door: ['glass', 105, '#c3c6ca'], go: 'diner', tag: 'Le diner', neon: 1, blade: ['RESTO', '#ff4a4a'] },
  laundry: { n: 'LA BOÎTE À JOUETS', sub: 'JOUETS · JEUX · MERVEILLES', bg: '#e84a3a', fg: '#ffffff', f: BLACK, wall: '#f2c230', lit: '255,236,200', win: 'shelves', door: ['glass', 105, '#e84a3a'], go: 'toys', tag: 'Le magasin de jouets', neon: 1 },
  pizza: { n: 'PIZZA CHEZ ANGELO', sub: 'À LA POINTE', bg: '#f4ead8', fg: '#b3201c', f: BLACK, wall: '#3a2a22', lit: '255,170,90', win: 'pizza', door: ['glass', 105, '#4a372c'], go: 'pizza', tag: 'La pizzeria', awn: ['#b3201c', '#f4ead8', '#1f7a3d'] },
  barber: { n: 'BARBIER DU ROI', sub: 'COUPES · RASAGES · SANS RENDEZ-VOUS', bg: '#14233f', fg: '#f4f1e6', f: SERIF, wall: '#22262c', lit: '255,236,206', win: 'barber', door: ['wood', 105, '#14233f'], go: 'barber', tag: 'Le barbier' },
  hotel: { n: 'HÔTEL MÉRIDIEN', sub: '', bg: '#1a1410', fg: '#e8c878', f: SERIF, wall: '#3a3128', lit: '255,206,140', win: 'lobby', door: ['brass', 200, '#2a2018'], go: 'hotel', tag: 'L’hôtel', blade: ['HÔTEL', '#ffcf7a'] },
  books: { n: 'LA RUELLE DES LIVRES', sub: 'LIVRES NEUFS ET USAGÉS', bg: '#2c1f16', fg: '#f0dfb8', f: SERIF, wall: '#3b2a1e', lit: '255,200,130', win: 'books', door: ['wood', 105, '#4a2f1e'], go: 'books', tag: 'La librairie' },
  bank: { n: 'MUSÉE DE LA VILLE', sub: 'DINOSAURES · PLANÈTES · MERVEILLES', bg: '#5d5a54', fg: '#e9e4d6', f: SERIF, wall: '#6a665e', lit: '255,236,200', win: 'art', door: ['brass', 190, '#4f4c47'], go: 'museum', tag: 'Le musée' },
  records: { n: 'DISQUES TOURNE-VILLE', sub: 'VINYLES · CASSETTES · HI-FI', bg: '#f2c230', fg: '#15120c', f: BLACK, wall: '#26221e', lit: '255,196,120', win: 'records', door: ['glass', 105, '#302b26'], go: 'records', tag: 'Le disquaire' },
  pharmacy: { n: 'LA BOULE', sub: 'GLACES · BONBONS', bg: '#ffc0d8', fg: '#b3206a', f: BLACK, wall: '#fff6fa', lit: '255,226,236', win: 'flowers', door: ['glass', 190, '#ffd0e0'], go: 'sweets', tag: 'Glaces et bonbons', awn: ['#ff9ac0', '#ffffff'] },
  flowers: { n: 'Pétale & Tige', sub: 'FLEURS', bg: '#f1e9df', fg: '#3d6b45', f: SCRIPT, wall: '#40463c', lit: '255,224,190', win: 'flowers', door: ['wood', 105, '#3d6b45'], go: 'flowers', tag: 'Le fleuriste', awn: ['#3d6b45'] },
  aquarium: { n: 'AQUARIUM DES ABYSSES', sub: 'REQUINS · MÉDUSES · TUNNEL', bg: '#06203a', fg: '#3ae0ff', f: BLACK, wall: '#0a2a48', lit: '90,190,255', win: 'machines', door: ['glass', 190, '#0c2a4a'], go: 'aquarium', tag: 'L’aquarium', neon: 1 },
  planet: { n: 'PLANÉTARIUM', sub: 'LES ÉTOILES EN PLEIN JOUR', bg: '#0c0e24', fg: '#cfd8ff', f: SERIF, wall: '#141a3a', lit: '150,160,255', win: 'art', door: ['brass', 190, '#141a3a'], go: 'planet', tag: 'Le planétarium' },
  bowling: { n: 'LE GRAND ABAT', sub: 'SALLE DE QUILLES', bg: '#2a1040', fg: '#ff4fd8', f: BLACK, wall: '#1a0b2c', lit: '255,120,220', win: 'machines', door: ['glass', 190, '#2a1740'], go: 'bowling', tag: 'Les quilles', neon: 1, blade: ['QUILLES', '#ff4fd8'] },
  choco: { n: 'Cacao & Cie', sub: 'CHOCOLATERIE', bg: '#3a1c10', fg: '#f1e0c0', f: SCRIPT, wall: '#5a3420', lit: '255,200,140', win: 'shelves', door: ['wood', 105, '#3a1c10'], go: 'choco', tag: 'La chocolaterie', awn: ['#5a3420', '#f1e0c0'] },
  pets: { n: 'Pattes & Plumes', sub: 'ANIMALERIE', bg: '#2a8a5a', fg: '#ffffff', f: SCRIPT, wall: '#dff0e0', lit: '255,250,230', win: 'shelves', door: ['glass', 105, '#2a8a5a'], go: 'pets', tag: 'L’animalerie' },
  fire: { n: 'CASERNE 7', sub: 'POMPIERS', bg: '#b3201c', fg: '#ffd23a', f: BLACK, wall: '#8a2a22', lit: '255,230,190', win: 'gym', door: ['red', 200, '#b3201c'], go: 'fire', tag: 'La caserne de pompiers' },
  luthier: { n: 'Cordes & Cuivres', sub: 'LUTHERIE · INSTRUMENTS', bg: '#5a2a14', fg: '#ffcf8a', f: SCRIPT, wall: '#3b2a1e', lit: '255,200,130', win: 'records', door: ['wood', 105, '#5a2a14'], go: 'luthier', tag: 'Le luthier' },
  serre: { n: 'JARDIN D’HIVER', sub: 'PAPILLONS · CASCADE', bg: '#2a6a4a', fg: '#eaffea', f: SERIF, wall: '#e0f0e8', lit: '230,255,230', win: 'flowers', door: ['glass', 190, '#2a6a4a'], go: 'serre', tag: 'Le jardin d’hiver' },
  lutins: { n: 'ATELIER DES LUTINS', sub: 'JOUETS DE NOËL', bg: '#8a1a1a', fg: '#ffd23a', f: SERIF, wall: '#1f5a34', lit: '255,200,130', win: 'shelves', door: ['red', 110, '#8a1a1a'], go: 'lutins', tag: 'L’atelier des lutins', neon: 1 },
  sucre: { n: 'Chez Ti-Paul', sub: 'CABANE À SUCRE', bg: '#6a3a1a', fg: '#ffb84a', f: SCRIPT, wall: '#a8743c', lit: '255,190,120', win: 'booths', door: ['wood', 105, '#6a3a1a'], go: 'sucre', tag: 'La cabane à sucre' },
  minigolf: { n: 'GLOW GOLF', sub: 'MINI-GOLF FLUO · 5 TROUS', bg: '#10062a', fg: '#c8ff3a', f: BLACK, wall: '#1a0c3a', lit: '190,110,255', win: 'machines', door: ['glass', 190, '#1a0a2a'], go: 'minigolf', tag: 'Le mini-golf', neon: 1 },
  atelier: { n: 'La Tache', sub: 'ATELIER D’ART', bg: '#f4f1e8', fg: '#e8552a', f: SCRIPT, wall: '#ecebe6', lit: '255,246,232', win: 'art', door: ['glass', 110, '#e8552a'], go: 'atelier', tag: 'L’atelier d’art' },
  bakery: { n: 'Au Bon Pain', sub: 'BOULANGERIE', bg: '#8a5a2a', fg: '#fff3d6', f: SCRIPT, wall: '#f6e8d0', lit: '255,210,150', win: 'shelves', door: ['wood', 105, '#8a5a2a'], go: 'bakery', tag: 'La boulangerie', awn: ['#8a5a2a', '#f6e8d0'] },
  magic: { n: 'ABRACADABRA', sub: 'TOURS · FARCES · MYSTÈRES', bg: '#3a1a5a', fg: '#ffd23a', f: BLACK, wall: '#2a1040', lit: '200,160,255', win: 'shelves', door: ['wood', 105, '#3a1a5a'], go: 'magic', tag: 'Le magasin de magie', neon: 1 },
  puppets: { n: 'Le Petit Théâtre', sub: 'MARIONNETTES', bg: '#b3201c', fg: '#ffd23a', f: SCRIPT, wall: '#f1e0c0', lit: '255,230,170', win: 'dance', door: ['red', 110, '#b3201c'], go: 'puppets', tag: 'Le théâtre de marionnettes' },
  pool: { n: 'PISCINE DES DAUPHINS', sub: 'BAIN LIBRE · GLISSADE', bg: '#1a6a9a', fg: '#ffffff', f: BLACK, wall: '#dff0f8', lit: '200,235,255', win: 'gym', door: ['glass', 190, '#1a6a9a'], go: 'pool', tag: 'La piscine' },
  climb: { n: 'LE SOMMET', sub: 'ESCALADE', bg: '#e8552a', fg: '#ffffff', f: BLACK, wall: '#c8ccd0', lit: '255,240,220', win: 'gym', door: ['glass', 190, '#e8552a'], go: 'climb', tag: 'L’escalade' },
  trains: { n: 'LE P’TIT TRAIN', sub: 'CLUB DE TRAINS MINIATURES', bg: '#1f4a3a', fg: '#ffd23a', f: SERIF, wall: '#e8e0c8', lit: '255,220,160', win: 'shelves', door: ['wood', 105, '#1f4a3a'], go: 'trains', tag: 'Les trains miniatures' },
  ludo: { n: 'LE DÉ GÉANT', sub: 'LUDOTHÈQUE', bg: '#7a5cff', fg: '#ffffff', f: BLACK, wall: '#f1ecff', lit: '240,230,255', win: 'shelves', door: ['glass', 105, '#7a5cff'], go: 'ludo', tag: 'La ludothèque' },
  pharmacie: { n: 'PHARMACIE DU QUARTIER', sub: 'CLINIQUE DES PELUCHES', bg: '#1f9a5a', fg: '#ffffff', f: BLACK, wall: '#f4fbf7', lit: '235,255,245', win: 'shelves', door: ['glass', 190, '#1f9a5a'], go: 'pharmacie', tag: 'La pharmacie', blade: ['✚', '#2aff8a'] },
  sushi: { n: 'SUSHI KOI', sub: 'LE TAPIS QUI TOURNE', bg: '#1c1614', fg: '#ff5a4a', f: BLACK, wall: '#2a1c18', lit: '255,170,110', win: 'booths', door: ['wood', 110, '#1c1a1e'], go: 'sushi', tag: 'Le comptoir à sushis', neon: 1 },
  labo: { n: 'LE LABO', sub: 'LA SCIENCE POUR LES CURIEUX', bg: '#101a38', fg: '#5ab8ff', f: BLACK, wall: '#e8f0ff', lit: '190,220,255', win: 'machines', door: ['glass', 190, '#3a5ad8'], go: 'labo', tag: 'Le labo des curieux', neon: 1 },

  beat: { n: 'BEATLINER 1000', sub: 'TAMBOURS · 16 TEMPS', bg: '#fbf9ff', fg: '#3a18b8', f: BLACK, wall: '#cfc6e2', lit: '250,244,255', win: 'drums', door: ['glass', 200, '#d9d2ea'], go: 'beat', tag: 'Beatliner 1000',   /* Dec 25, 2026: as light outside as it is inside */ blade: ['DRUMS', '#ff5aa8'] },
  horloger: { n: 'L’Horloger', sub: 'MONTRES · COUCOUS · PENDULES', bg: '#2c1c10', fg: '#ffd08a', f: SCRIPT, wall: '#4a3018', lit: '255,205,140', win: 'shelves', door: ['wood', 105, '#4a3018'], go: 'horloger', tag: 'L’horloger' },
  detente: { n: 'LA BULLE', sub: 'FLOTTER · RESPIRER · RÊVER', bg: '#2a1c5c', fg: '#bfeaff', f: SCRIPT, wall: '#1c1440', lit: '170,170,255', win: 'lobby', door: ['glass', 110, '#3a2a78'], go: 'detente', tag: 'La salle de détente', neon: 1 },
  trampo: { n: 'SAUTE-NUAGES', sub: 'TRAMPOLINES', bg: '#ff5a1f', fg: '#ffffff', f: BLACK, wall: '#2a3a6a', lit: '255,230,200', win: 'gym', door: ['glass', 190, '#ff5a1f'], go: 'trampo', tag: 'Les trampolines' },
  poste: { n: 'BUREAU DE POSTE', sub: 'LETTRES · COLIS · PÈRE NOËL', bg: '#8a1f1a', fg: '#fff3d6', f: SERIF, wall: '#e0d0ae', lit: '255,226,170', win: 'shelves', door: ['red', 110, '#c8201c'], go: 'poste', tag: 'Le bureau de poste' },
  tele: { n: 'TÉLÉ CENTRE-VILLE', sub: 'NOUVELLES · MÉTÉO', bg: '#1a2a5a', fg: '#ffffff', f: SANS, wall: '#22283c', lit: '170,200,255', win: 'studio', door: ['glass', 190, '#1a2a5a'], go: 'tele', tag: 'Le studio de télé', blade: ['TÉLÉ', '#ff5a4a'] },
  rent1: { n: 'LA SALLE DE 4e', sub: 'JEUX · MATHS · HISTOIRE', bg: '#0c1a48', fg: '#6fe8ff', f: BLACK, wall: '#101c3a', lit: '110,220,255', win: 'machines', door: ['glass', 105, '#1c3a8a'], go: 'quatre', tag: 'La salle de 4e', neon: 1, blade: ['4e', '#3dffb0'] },
  premiere: { n: 'LA SALLE DE 1RE', sub: 'JEUX · MATHS · MON MONDE', bg: '#3a2a6a', fg: '#ffb8e8', f: BLACK, wall: '#fff0f8', lit: '255,220,240', win: 'books', door: ['glass', 105, '#5a3a9a'], go: 'premiere', tag: 'La Salle de 1re' },
  trois: { n: 'LA SALLE DES 3E', sub: 'JEUX · MATHS · HISTOIRE', bg: '#5a2a2a', fg: '#ffc890', f: BLACK, wall: '#fff2e0', lit: '255,220,180', win: 'books', door: ['glass', 105, '#8a3a2a'], go: 'trois', tag: 'La Salle des 3e' },
  cinq: { n: 'LA SALLE DES 5E', sub: 'JEUX · MATHS · HISTOIRE', bg: '#1a2a6a', fg: '#9fd8ff', f: BLACK, wall: '#e8f0ff', lit: '200,225,255', win: 'books', door: ['glass', 105, '#2a4a9a'], go: 'cinq', tag: 'La Salle des 5e' },
  deux: { n: 'LA SALLE DES 2E', sub: 'JEUX · MATHS · MON MONDE', bg: '#1a6a4a', fg: '#ffe680', f: BLACK, wall: '#fff6d8', lit: '255,240,190', win: 'books', door: ['glass', 105, '#2a7a5a'], go: 'deux', tag: 'La Salle des 2e' },
  rent2: { n: 'LA SALLE DES 6E', sub: 'MATHS · UNIVERS SOCIAL', bg: '#7a5cff', fg: '#ffffff', f: BLACK, wall: '#fff3d6', lit: '255,244,214', win: 'books', door: ['glass', 105, '#7a5cff'], go: 'flash', tag: 'La Salle des 6e' },
  soon: { n: 'BIENTÔT', sub: 'SURVEILLEZ CET ESPACE', bg: '#ffd21f', fg: '#15120c', f: BLACK, wall: '#2e2c2a', lit: '255,210,140', win: 'works', door: ['steel', 105, '#4b4a47'], tag: 'Bientôt', dark: 1 },
  later:    { n: '', sub: '', bg: '#1c1d20', fg: '#888', f: SANS, wall: '#24262a', lit: '80,90,110', win: 'shutter', door: ['steel', 105, '#3a3d42'], tag: 'Plus tard', dark: 1 },
};
/* another language than French, English or Spanish: the six classrooms are plain shops for rent, same walls and same doors, leading nowhere */
if (!classes()) for (const k in SHOPS) if (CLASSES.includes(SHOPS[k].go)) Object.assign(SHOPS[k], { n: 'À LOUER', sub: '', go: null, tag: 'À louer' }, SHOPS[k].blade ? { blade: ['★★', SHOPS[k].blade[1]] } : {});

export function shopFronts(K) {
  const { THREE, group, low, tex, rnd, pick, plane, put, pool, halo, keys, ticks, click, shops, C } = K;
  const PX = (low ? 256 : 512) / 480;   /* pixels per centimetre */
  const doors = [], out = { doors };

  /* ---- small things the painters share ---- */
  const glow = (g, col, blur, fn) => { g.save(); g.shadowColor = col; g.shadowBlur = blur * PX; fn(); g.restore(); };
  const person = (g, x, base, s, col = 'rgba(16,13,12,.94)', arms = 0) => { g.fillStyle = col; g.beginPath(); g.arc(x, base - s * .92, s * .075, 0, 7); g.fill();
    g.beginPath(); g.moveTo(x - s * .13, base - s * .8); g.quadraticCurveTo(x, base - s * .88, x + s * .13, base - s * .8); g.lineTo(x + s * .1, base - s * .45); g.lineTo(x + s * .09, base); g.lineTo(x - s * .09, base); g.lineTo(x - s * .1, base - s * .45); g.closePath(); g.fill();
    if (arms) { g.strokeStyle = col; g.lineWidth = s * .05; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - s * .12, base - s * .78); g.lineTo(x - s * .3, base - s * (.78 + arms * .28)); g.moveTo(x + s * .12, base - s * .78); g.lineTo(x + s * .32, base - s * (.78 + arms * .2)); g.stroke(); } };
  const star = (g, x, y, r, col) => { g.fillStyle = col; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fill(); };
  const lamp = (g, x, y, r, col = '255,226,170') => { const rg = g.createRadialGradient(x, y, 0, x, y, r * 3.5); rg.addColorStop(0, `rgba(${col},1)`); rg.addColorStop(.2, `rgba(${col},.55)`); rg.addColorStop(1, `rgba(${col},0)`); g.fillStyle = rg; g.fillRect(x - r * 4, y - r * 4, r * 8, r * 8); };
  const neon = (g, text, x, y, size, col, font = SANS, align = 'center') => { g.font = `700 ${size}px ${font}`; g.textAlign = align; g.textBaseline = 'middle';
    glow(g, col, size * .5, () => { g.fillStyle = col; g.fillText(text, x, y); g.fillText(text, x, y); }); g.fillStyle = 'rgba(255,255,255,.85)'; g.fillText(text, x, y); };
  const room = (g, x, y, w, h, lit, k = 1, floor = '70,50,36') => { const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, `rgba(${lit},${.98 * k})`); gr.addColorStop(.7, `rgba(${lit},${.72 * k})`); gr.addColorStop(1, `rgba(${lit},${.5 * k})`);
    g.fillStyle = '#07080a'; g.fillRect(x, y, w, h); g.fillStyle = gr; g.fillRect(x, y, w, h); g.fillStyle = `rgba(${floor},.55)`; g.fillRect(x, y + h * .86, w, h * .14); };

  /* ---- what you see through each kind of window: (g, x, y, w, h, shop) in cm, clipped to the glass ---- */
  const WIN = {
    shelves(g, x, y, w, h, s, dense = 0) { room(g, x, y, w, h, s.lit);
      for (let r = 0; r < 4; r++) { const sy = y + h * (.24 + r * .19); g.fillStyle = 'rgba(40,28,20,.9)'; g.fillRect(x, sy, w, 4);
        for (let xx = x + 3; xx < x + w - 6;) { const iw = dense ? 3 + rnd() * 5 : 7 + rnd() * 12, ih = dense ? 22 + rnd() * 10 : 10 + rnd() * 22; g.fillStyle = `hsl(${rnd() * 360},${35 + rnd() * 45}%,${28 + rnd() * 40}%)`; g.fillRect(xx, sy - ih, iw, ih); xx += iw + (dense ? .6 : 2 + rnd() * 5); } } },
    books(g, x, y, w, h, s) { WIN.shelves(g, x, y, w, h, s, 1); },
    pharmacy(g, x, y, w, h, s) { WIN.shelves(g, x, y, w, h, s); glow(g, '#19ff8c', 22, () => { g.fillStyle = '#35ffa0'; g.fillRect(x + w * .5 - 9, y + 16, 18, 54); g.fillRect(x + w * .5 - 27, y + 34, 54, 18); }); },
    records(g, x, y, w, h, s) { room(g, x, y, w, h, s.lit, .9);
      for (let i = 0; i < Math.floor(w / 62); i++) { const cx = x + 36 + i * 62, cy = y + 62 + (i % 2) * 14; g.fillStyle = `hsl(${rnd() * 360},60%,45%)`; g.fillRect(cx - 24, cy - 24, 48, 48); g.fillStyle = '#0c0c0e'; g.beginPath(); g.arc(cx + 10, cy, 21, 0, 7); g.fill(); g.fillStyle = `hsl(${rnd() * 360},70%,55%)`; g.beginPath(); g.arc(cx + 10, cy, 7, 0, 7); g.fill(); }
      for (let xx = x + 8; xx < x + w - 60; xx += 74) { g.fillStyle = '#3a2a1e'; g.fillRect(xx, y + h * .62, 66, h * .3); for (let k = 0; k < 9; k++) { g.fillStyle = `hsl(${rnd() * 360},50%,${35 + rnd() * 30}%)`; g.fillRect(xx + 3 + k * 7, y + h * .55 + rnd() * 6, 6, 26); } }
      person(g, x + w * .7, y + h, 170); },
    /* the drum room: a pale hall, its sixteen pillars of colour in a half circle, the great dial in the middle (the machines are painted first, under it: they draw
       from the street's run of numbers, and every front painted after this one would change otherwise) */
    drums(g, x, y, w, h, s) { WIN.machines(g, x, y, w, h, s); const bg = g.createLinearGradient(0, y, 0, y + h); bg.addColorStop(0, '#ded6ee'); bg.addColorStop(.72, '#bfb2dc'); bg.addColorStop(1, '#9d8fc2'); g.fillStyle = bg; g.fillRect(x, y, w, h); g.fillStyle = '#a99bcb'; g.fillRect(x, y + h * .84, w, h * .16);
      const C = ['#f0204f', '#f56a10', '#f0a800', '#1fae3c', '#0aa0b8', '#1f5cf0', '#6a30f0', '#c82cb8'], cx = x + w / 2, n = Math.max(6, Math.min(16, Math.round(w / 26)));
      for (let i = 0; i < n; i++) { const a = Math.PI * (i + .5) / n, px = cx - Math.cos(a) * w * .47, tall = h * (.40 + .16 * Math.abs(Math.cos(a))), by = y + h * (.84 + .07 * Math.abs(Math.cos(a))), c = C[i % 8], wd = Math.min(15, w / n * .5); glow(g, c, 16, () => { const q = g.createLinearGradient(0, by - tall, 0, by); q.addColorStop(0, '#fff3fb'); q.addColorStop(.1, c); q.addColorStop(1, c); g.fillStyle = q; g.beginPath(); g.roundRect(px - wd / 2, by - tall, wd, tall, wd / 2); g.fill(); }); }
      const R = Math.min(w * .27, h * .23), cy = y + h * .46; g.fillStyle = 'rgba(255,255,255,.92)'; g.beginPath(); g.arc(cx, cy, R * 1.12, 0, 7); g.fill(); g.lineWidth = 3; g.strokeStyle = '#c9bde6'; g.stroke(); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2 - Math.PI / 2, on = i % 4 === 0 || i === 6 || i === 11; g.fillStyle = on ? C[i % 8] : '#ddd4ee'; g.beginPath(); g.arc(cx + Math.cos(a) * R * .88, cy + Math.sin(a) * R * .88, R * (on ? .12 : .075), 0, 7); g.fill(); }
      g.strokeStyle = '#5a35d6'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + R * .5, cy - R * .5); g.stroke(); g.fillStyle = '#5a35d6'; g.beginPath(); g.arc(cx, cy, R * .13, 0, 7); g.fill(); },
    machines(g, x, y, w, h, s) { room(g, x, y, w, h, s.lit, .5, '30,16,50');
      for (let xx = x + 10, i = 0; xx < x + w - 58; xx += 66, i++) { const c = pick(['#39e6ff', '#ff4fd8', '#ffe14a', '#6dff7a', '#ff7a3a']), top = y + h - 196;
        g.fillStyle = '#0d0a14'; g.fillRect(xx, top, 56, 196); glow(g, c, 26, () => { g.fillStyle = c; g.fillRect(xx + 5, top + 6, 46, 16); });
        const sg = g.createLinearGradient(0, top + 34, 0, top + 92); sg.addColorStop(0, c); sg.addColorStop(1, '#101020'); glow(g, c, 30, () => { g.fillStyle = sg; g.fillRect(xx + 7, top + 34, 42, 56); });
        g.fillStyle = 'rgba(0,0,0,.55)'; for (let k = 0; k < 7; k++) g.fillRect(xx + 9 + rnd() * 34, top + 38 + rnd() * 46, 5, 5);
        g.fillStyle = '#1c1626'; g.beginPath(); g.moveTo(xx - 2, top + 104); g.lineTo(xx + 58, top + 104); g.lineTo(xx + 56, top + 122); g.lineTo(xx, top + 122); g.fill(); g.fillStyle = '#ff3a4a'; g.beginPath(); g.arc(xx + 16, top + 108, 3.4, 0, 7); g.fill(); g.fillStyle = '#ffe14a'; g.beginPath(); g.arc(xx + 36, top + 110, 2.6, 0, 7); g.arc(xx + 44, top + 110, 2.6, 0, 7); g.fill();
        if (i % 3 === 1) person(g, xx + 28, y + h, 150, 'rgba(8,6,14,.95)'); } },
    booths(g, x, y, w, h, s) { room(g, x, y, w, h, s.lit, 1, '120,40,40');
      for (let xx = x + 40; xx < x + w; xx += 96) { g.strokeStyle = '#2a2a2a'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(xx, y); g.lineTo(xx, y + 44); g.stroke(); lamp(g, xx, y + 52, 9); g.fillStyle = '#d7dadc'; g.beginPath(); g.ellipse(xx, y + 48, 13, 6, 0, 0, 7); g.fill(); }
      g.fillStyle = '#c8cbce'; g.fillRect(x, y + h * .52, w, 7); g.fillStyle = '#8f1d22'; g.fillRect(x, y + h * .545, w, h * .16);   /* the counter */
      for (let xx = x + 24; xx < x + w - 10; xx += 46) { g.fillStyle = '#b3b6b9'; g.fillRect(xx - 2, y + h * .74, 4, h * .2); g.fillStyle = '#a3181e'; g.beginPath(); g.ellipse(xx, y + h * .73, 15, 6, 0, 0, 7); g.fill(); }
      for (let xx = x + 60; xx < x + w - 30; xx += 150) person(g, xx, y + h * .78, 120);
      neon(g, 'OUVERT', x + w - 64, y + 30, 26, '#ff4a4a'); },
    washers(g, x, y, w, h, s) { room(g, x, y, w, h, s.lit, 1, '170,180,190');
      for (let r = 0; r < 2; r++) for (let xx = x + 8; xx < x + w - 62; xx += 68) { const yy = y + h * (.3 + r * .33); g.fillStyle = '#e7ebee'; g.fillRect(xx, yy, 62, h * .3); g.strokeStyle = '#9aa3aa'; g.lineWidth = 1.5; g.strokeRect(xx, yy, 62, h * .3);
        g.fillStyle = '#5d6a74'; g.beginPath(); g.arc(xx + 31, yy + h * .17, 20, 0, 7); g.fill(); g.fillStyle = rnd() < .4 ? `hsl(${rnd() * 360},55%,55%)` : '#0f1418'; g.beginPath(); g.arc(xx + 31, yy + h * .17, 15, 0, 7); g.fill(); g.fillStyle = '#1667b7'; g.fillRect(xx + 6, yy + 5, 22, 6); }
      person(g, x + w * .42, y + h, 160); },
    mannequins(g, x, y, w, h, s) { room(g, x, y, w, h, s.lit, .95, '200,190,196'); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(x, y + h * .86, w, 5);
      for (let xx = x + 54, i = 0; xx < x + w - 40; xx += 92, i++) { const b = y + h * .86, hue = rnd() * 360;
        g.save(); g.globalAlpha = .5; g.fillStyle = '#fff'; g.beginPath(); g.moveTo(xx, y); g.lineTo(xx - 46, b); g.lineTo(xx + 46, b); g.fill(); g.restore();
        person(g, xx, b, 178, '#d9d4cf'); g.fillStyle = `hsl(${hue},62%,48%)`;
        if (i % 2) { g.beginPath(); g.moveTo(xx - 23, b - 142); g.lineTo(xx + 23, b - 142); g.lineTo(xx + 36, b - 46); g.lineTo(xx - 36, b - 46); g.fill(); }   /* a dress */
        else { g.fillRect(xx - 24, b - 143, 48, 62); g.fillStyle = `hsl(${(hue + 190) % 360},35%,26%)`; g.fillRect(xx - 19, b - 82, 17, 80); g.fillRect(xx + 2, b - 82, 17, 80); } } },
    art(g, x, y, w, h, s) { room(g, x, y, w, h, s.lit, 1, '190,186,178');
      for (let xx = x + 30; xx < x + w - 90; xx += 128) { const pw = 76 + rnd() * 26, ph = 92 + rnd() * 40, py = y + 46; lamp(g, xx + pw / 2, y + 12, 7, '255,250,240');
        g.fillStyle = '#16161a'; g.fillRect(xx - 4, py - 4, pw + 8, ph + 8); g.fillStyle = `hsl(${rnd() * 360},${30 + rnd() * 50}%,${45 + rnd() * 35}%)`; g.fillRect(xx, py, pw, ph);
        for (let k = 0; k < 5; k++) { g.fillStyle = `hsla(${rnd() * 360},${50 + rnd() * 40}%,${30 + rnd() * 45}%,.9)`; g.beginPath(); if (rnd() < .5) g.arc(xx + rnd() * pw, py + rnd() * ph, 6 + rnd() * 22, 0, 7); else g.rect(xx + rnd() * pw * .6, py + rnd() * ph * .7, 10 + rnd() * pw * .4, 6 + rnd() * ph * .3); g.save(); g.beginPath(); g.rect(xx, py, pw, ph); g.clip(); g.fill(); g.restore(); } }
      g.fillStyle = '#f5f3ee'; g.fillRect(x + w - 70, y + h * .56, 38, h * .3); g.fillStyle = '#1b1b1e'; g.beginPath(); g.ellipse(x + w - 51, y + h * .44, 14, 30, .3, 0, 7); g.fill(); },
    cafe(g, x, y, w, h, s) { room(g, x, y, w, h, s.lit, 1, '90,60,38'); g.fillStyle = '#17120e'; g.fillRect(x, y + 14, w, 54);
      for (let xx = x + 12; xx < x + w - 50; xx += 64) { g.fillStyle = 'rgba(240,230,208,.85)'; g.font = `700 8px ${SANS}`; g.textAlign = 'left'; g.fillText(pick(['ESPRESSO', 'LATTE', 'CAFÉ GLACÉ', 'MOKA', 'THÉ', 'BRIOCHES']), xx, y + 28); for (let k = 0; k < 4; k++) { g.fillStyle = 'rgba(240,230,208,.4)'; g.fillRect(xx, y + 36 + k * 7, 30 + rnd() * 18, 2); } }
      for (let xx = x + 46; xx < x + w; xx += 110) { g.strokeStyle = '#1b1b1b'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(xx, y + 68); g.lineTo(xx, y + 96); g.stroke(); lamp(g, xx, y + 104, 8, '255,200,120'); g.fillStyle = '#2a2420'; g.beginPath(); g.moveTo(xx - 12, y + 104); g.lineTo(xx + 12, y + 104); g.lineTo(xx + 5, y + 92); g.lineTo(xx - 5, y + 92); g.fill(); }
      g.fillStyle = '#5a3d27'; g.fillRect(x, y + h * .56, w * .44, h * .3); g.fillStyle = '#c9ccd0'; g.fillRect(x + w * .1, y + h * .43, 34, h * .13);   /* the bar and its machine */
      person(g, x + w * .26, y + h * .86, 168);
      for (let xx = x + w * .56; xx < x + w - 30; xx += 96) { g.fillStyle = '#3a281b'; g.fillRect(xx - 26, y + h * .7, 52, 4); g.fillRect(xx - 2, y + h * .7, 4, h * .16); person(g, xx - 30, y + h * .86, 128); glow(g, 'rgba(190,220,255,.9)', 14, () => { g.fillStyle = '#cfe2ff'; g.fillRect(xx - 6, y + h * .62, 20, 13); }); } },
    gym(g, x, y, w, h, s) { room(g, x, y, w, h, s.lit, .95, '40,42,48'); g.fillStyle = 'rgba(255,210,31,.9)'; g.font = `900 30px ${BLACK}`; g.textAlign = 'left'; g.textBaseline = 'top'; g.fillText('PLUS FORT CHAQUE JOUR', x + 14, y + 12);
      for (let xx = x + 40, i = 0; xx < x + w - 60; xx += 104, i++) { const b = y + h * .86; g.fillStyle = '#1c1d20'; g.fillRect(xx - 34, b - 12, 80, 12); g.fillRect(xx + 34, b - 86, 5, 76); g.fillRect(xx + 22, b - 92, 30, 8); if (i % 2 === 0) person(g, xx, b - 12, 170, 'rgba(14,14,18,.95)', .2); }
      g.fillStyle = '#1c1d20'; g.fillRect(x + w - 96, y + h * .6, 84, 4); g.fillRect(x + w - 96, y + h * .72, 84, 4); for (let k = 0; k < 6; k++) { g.beginPath(); g.arc(x + w - 88 + k * 14, y + h * .585, 6, 0, 7); g.arc(x + w - 88 + k * 14, y + h * .705, 7, 0, 7); g.fill(); } },
    dance(g, x, y, w, h, s) { room(g, x, y, w, h, s.lit, 1, '170,130,90'); const mg = g.createLinearGradient(x, 0, x + w, 0); mg.addColorStop(0, 'rgba(255,255,255,.35)'); mg.addColorStop(.5, 'rgba(255,255,255,.08)'); mg.addColorStop(1, 'rgba(255,255,255,.3)'); g.fillStyle = mg; g.fillRect(x, y + 20, w, h * .6);
      g.fillStyle = '#8a5a34'; g.fillRect(x, y + h * .52, w, 4);   /* the barre */
      for (let xx = x + 50, i = 0; xx < x + w - 30; xx += 84, i++) person(g, xx, y + h * .86, 150 + (i % 3) * 8, 'rgba(30,18,26,.95)', i % 2 ? 1 : -.4);
      g.fillStyle = 'rgba(255,255,255,.9)'; for (let i = 0; i < 14; i++) { g.beginPath(); g.arc(x + rnd() * w, y + rnd() * h * .3, 1.2, 0, 7); g.fill(); } },
    studio(g, x, y, w, h, s) { g.fillStyle = '#060607'; g.fillRect(x, y, w, h); lamp(g, x + w * .3, y + h * .3, 22, s.lit);
      for (let i = 0; i < Math.floor(w / 80); i++) { const cx = x + 44 + i * 80; g.fillStyle = '#c9a227'; g.beginPath(); g.arc(cx, y + 56, 19, 0, 7); g.fill(); g.fillStyle = '#15120c'; g.beginPath(); g.arc(cx, y + 56, 6, 0, 7); g.fill(); g.strokeStyle = '#2a2a2e'; g.lineWidth = 2; g.strokeRect(cx - 26, y + 30, 52, 52); }
      g.fillStyle = '#1b1c20'; g.beginPath(); g.moveTo(x + w * .16, y + h * .74); g.lineTo(x + w * .84, y + h * .74); g.lineTo(x + w * .9, y + h * .9); g.lineTo(x + w * .1, y + h * .9); g.fill();   /* the desk */
      for (let i = 0; i < 46; i++) { g.fillStyle = pick(['#39ff7a', '#39ff7a', '#ffd21f', '#ff3a3a', '#39e6ff']); g.fillRect(x + w * (.2 + rnd() * .6), y + h * (.76 + rnd() * .1), 2.2, 2.2); }
      g.fillStyle = '#101013'; g.fillRect(x + w * .08, y + h * .48, 26, 40); g.fillRect(x + w * .92 - 26, y + h * .48, 26, 40);
      glow(g, '#ff2a2a', 20, () => { g.fillStyle = '#ff3b30'; g.fillRect(x + w - 86, y + 14, 70, 24); }); g.fillStyle = '#fff'; g.font = `800 14px ${SANS}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ON AIR', x + w - 51, y + 27); },
    frosted(g, x, y, w, h, s) { room(g, x, y, w, h, s.lit, .82, '80,40,10'); g.strokeStyle = 'rgba(30,18,8,.75)'; g.lineWidth = 2;
      for (let xx = x; xx <= x + w; xx += 30) { g.beginPath(); g.moveTo(xx, y); g.lineTo(xx, y + h); g.stroke(); } for (let yy = y; yy <= y + h; yy += 36) { g.beginPath(); g.moveTo(x, yy); g.lineTo(x + w, yy); g.stroke(); }
      for (let i = 0; i < 4; i++) person(g, x + w * (.15 + i * .22), y + h, 168 + rnd() * 14, 'rgba(40,20,6,.4)');
      g.fillStyle = 'rgba(227,189,98,.95)'; g.font = `700 22px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('BIÈRES · STOUT · WHISKEY', x + w / 2, y + h * .34);
      neon(g, 'OUVERT', x + w / 2, y + h * .62, 24, '#ff5a3a'); },
    paper(g, x, y, w, h, s) { g.fillStyle = '#0b0b0c'; g.fillRect(x, y, w, h);
      for (let xx = x; xx < x + w; xx += 88) for (let yy = y; yy < y + h; yy += 110) { g.fillStyle = `rgb(${128 + rnd() * 20},${104 + rnd() * 16},${74 + rnd() * 12})`; g.fillRect(xx + rnd() * 3, yy + rnd() * 3, 86, 108); g.fillStyle = 'rgba(230,220,190,.5)'; g.fillRect(xx + 2, yy + 2, 12, 4); }
      g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(x, y, w, h);
      g.fillStyle = '#f4f1e6'; g.fillRect(x + w / 2 - 62, y + h * .28, 124, 86); g.fillStyle = '#b3201c'; g.font = `900 30px ${BLACK}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('FOR', x + w / 2, y + h * .28 + 22); g.fillText('RENT', x + w / 2, y + h * .28 + 50); g.fillStyle = '#15120c'; g.font = `700 11px ${SANS}`; g.fillText('CALL ' + s.sub.slice(-8), x + w / 2, y + h * .28 + 74); },
    works(g, x, y, w, h, s) { g.fillStyle = '#0b0b0c'; g.fillRect(x, y, w, h); lamp(g, x + w * .6, y + h * .3, 16, s.lit);
      g.fillStyle = 'rgba(200,190,170,.25)'; g.fillRect(x, y, w, h); g.strokeStyle = 'rgba(60,50,40,.6)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x + w * .2, y + h); g.lineTo(x + w * .34, y + h * .3); g.lineTo(x + w * .48, y + h); g.moveTo(x + w * .25, y + h * .75); g.lineTo(x + w * .43, y + h * .75); g.stroke();   /* a ladder behind the dust sheet */
      g.save(); g.translate(x + w / 2, y + h * .5); g.rotate(-.06); g.fillStyle = '#ffd21f'; g.fillRect(-w * .42, -22, w * .84, 44); g.fillStyle = '#15120c'; g.font = `900 26px ${BLACK}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('OUVERTURE BIENTÔT', 0, 1); g.restore(); },
    shutter(g, x, y, w, h) { g.fillStyle = '#3a3d42'; g.fillRect(x, y, w, h); for (let yy = y; yy < y + h; yy += 9) { g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(x, yy, w, 2.2); g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(x, yy + 3, w, 1.5); }
      g.lineCap = 'round'; g.lineJoin = 'round'; for (let i = 0; i < 5; i++) { g.strokeStyle = `hsla(${rnd() * 360},80%,60%,.8)`; g.lineWidth = 5 + rnd() * 5; g.beginPath(); let px = x + rnd() * w * .8, py = y + h * (.3 + rnd() * .5); g.moveTo(px, py); for (let k = 0; k < 7; k++) { px += 16 + rnd() * 26; g.quadraticCurveTo(px - 12, py - 50 + rnd() * 100, px, py + (rnd() - .5) * 36); } g.stroke(); }
      g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x, y, w, h); },
    lobby(g, x, y, w, h, s) { room(g, x, y, w, h, s.lit, .95, '90,30,30'); lamp(g, x + w / 2, y + 40, 20); for (let i = -3; i <= 3; i++) lamp(g, x + w / 2 + i * 12, y + 52 + Math.abs(i) * 3, 3);
      g.fillStyle = '#3a2416'; g.fillRect(x + w * .2, y + h * .58, w * .6, h * .28); g.fillStyle = '#c9a227'; g.fillRect(x + w * .2, y + h * .58, w * .6, 4); person(g, x + w * .5, y + h * .6, 100);
      for (const xx of [x + 22, x + w - 22]) { g.fillStyle = '#6b3a22'; g.fillRect(xx - 12, y + h * .7, 24, h * .16); g.fillStyle = '#1f5a30'; for (let k = 0; k < 7; k++) { g.beginPath(); g.ellipse(xx + (rnd() - .5) * 26, y + h * (.52 + rnd() * .16), 5, 22, (rnd() - .5) * 1.4, 0, 7); g.fill(); } } },
    bank(g, x, y, w, h, s) { g.fillStyle = '#07090c'; g.fillRect(x, y, w, h); lamp(g, x + w * .5, y + h * .2, 12, '120,140,170');
      g.fillStyle = '#1b2430'; g.fillRect(x + 20, y + h * .3, 86, h * .56); glow(g, 'rgba(110,190,255,.95)', 26, () => { g.fillStyle = '#7cc4ff'; g.fillRect(x + 32, y + h * .36, 62, 46); }); g.fillStyle = '#0c1118'; g.fillRect(x + 36, y + h * .58, 54, 26);
      neon(g, 'ATM', x + 63, y + h * .24, 24, '#6cc0ff'); },
    flowers(g, x, y, w, h, s) { room(g, x, y, w, h, s.lit, 1, '70,90,60');
      for (let r = 0; r < 2; r++) for (let xx = x + 26; xx < x + w - 14; xx += 52) { const b = y + h * (.62 + r * .26); g.fillStyle = r ? '#3a3f44' : '#5a4634'; g.fillRect(xx - 15, b - 30, 30, 30);
        for (let k = 0; k < 16; k++) { const hue = pick([340, 20, 50, 290, 0, 320]); g.fillStyle = `hsl(${hue + rnd() * 20},${70 + rnd() * 25}%,${55 + rnd() * 22}%)`; g.beginPath(); g.arc(xx + (rnd() - .5) * 38, b - 36 - rnd() * 34, 4 + rnd() * 5, 0, 7); g.fill(); } g.fillStyle = 'rgba(40,110,50,.8)'; g.fillRect(xx - 12, b - 36, 24, 7); } },
    pizza(g, x, y, w, h, s) { room(g, x, y, w, h, s.lit, .95, '120,70,40'); g.fillStyle = '#3a2218'; g.fillRect(x + w * .55, y + 30, w * .38, h * .5); glow(g, 'rgba(255,120,30,.95)', 34, () => { g.fillStyle = '#ff7a1a'; g.beginPath(); g.ellipse(x + w * .74, y + h * .42, w * .12, 34, 0, Math.PI, 0); g.fill(); });
      g.fillStyle = '#d8d2c4'; g.fillRect(x, y + h * .58, w, 6); g.fillStyle = '#7a1418'; g.fillRect(x, y + h * .6, w, h * .26);
      for (let xx = x + 34; xx < x + w * .5; xx += 62) { g.fillStyle = '#d9a441'; g.beginPath(); g.ellipse(xx, y + h * .55, 24, 7, 0, 0, 7); g.fill(); g.fillStyle = '#b3201c'; g.beginPath(); g.ellipse(xx, y + h * .55, 19, 5, 0, 0, 7); g.fill(); }
      person(g, x + w * .32, y + h * .6, 110); neon(g, 'PIZZA', x + 62, y + 36, 30, '#ff4a3a'); },
    barber(g, x, y, w, h, s) { room(g, x, y, w, h, s.lit, 1, '40,40,44');
      for (let xx = x + 50, i = 0; xx < x + w - 30; xx += 112, i++) { g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(xx - 30, y + 30, 60, 84); for (let k = 0; k < 5; k++) lamp(g, xx - 28 + k * 14, y + 24, 2.6);
        g.fillStyle = '#7a1418'; g.fillRect(xx - 20, y + h * .56, 40, 34); g.fillRect(xx - 17, y + h * .42, 34, 30); g.fillStyle = '#b9bcc0'; g.fillRect(xx - 3, y + h * .68, 6, h * .16); g.fillRect(xx - 20, y + h * .84, 40, 5); if (i % 2 === 0) person(g, xx + 36, y + h * .86, 172); } },
  };

  /* ---- one shop front ---- */
  const paintFront = (g, Wc, s, S) => {
    const H = 480, dw = S.door[1], dx = S.doorAt != null ? S.doorAt * Wc : Wc / 2, d0 = dx - dw / 2 - 8, d1 = dx + dw / 2 + 8;
    g.fillStyle = S.wall; g.fillRect(0, 0, Wc, H);
    for (let i = 0; i < Wc * 3; i++) { g.fillStyle = `rgba(${rnd() < .5 ? '255,255,255' : '0,0,0'},${rnd() * .05})`; g.fillRect(rnd() * Wc, rnd() * H, 2 + rnd() * 5, 1 + rnd() * 3); }
    g.fillStyle = 'rgba(4,6,16,.30)'; g.fillRect(0, 0, Wc, H);
    /* the sign */
    if (S.n) { const sy = 24, sh = 84; g.fillStyle = S.bg; g.fillRect(16, sy, Wc - 32, sh); g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 3; g.strokeRect(16, sy, Wc - 32, sh);
      const big = S.sub ? 46 : 52, fw = S.thin ? 300 : 700, fs = f => `${fw} ${f}px ${S.f}`; let size = big; g.font = fs(size); const lim = Wc - (S.round ? 200 : 80); while (g.measureText(S.n).width > lim && size > 16) { size -= 2; g.font = fs(size); }
      g.textAlign = 'center'; g.textBaseline = 'middle'; try { g.letterSpacing = S.thin ? '6px' : '0px'; } catch (_) {}
      if (S.neon) neon(g, S.n, Wc / 2, sy + (S.sub ? 34 : 42), size, S.fg, S.f); else { glow(g, 'rgba(255,240,210,.35)', 10, () => { g.fillStyle = S.fg; g.fillText(S.n, Wc / 2, sy + (S.sub ? 34 : 42)); }); }
      try { g.letterSpacing = '3px'; } catch (_) {} if (S.sub) { g.font = `600 14px ${SANS}`; g.fillStyle = S.fg; g.globalAlpha = .85; g.fillText(S.sub, Wc / 2, sy + 68); g.globalAlpha = 1; } try { g.letterSpacing = '0px'; } catch (_) {}
      if (S.round) for (const ex of [70, Wc - 70]) { g.fillStyle = S.fg; g.beginPath(); g.arc(ex, sy + sh / 2, 30, 0, 7); g.fill(); g.fillStyle = S.bg; g.beginPath(); g.arc(ex + 9, sy + sh / 2 - 4, 25, 0, 7); g.fill(); g.fillStyle = S.fg; g.beginPath(); g.ellipse(ex + 8, sy + sh / 2 + 2, 8, 12, .5, 0, 7); g.fill(); }   /* a crescent and a bean */
      if (!S.dark) { const lg = g.createLinearGradient(0, sy - 16, 0, sy + sh); lg.addColorStop(0, 'rgba(255,236,200,.28)'); lg.addColorStop(1, 'rgba(255,236,200,0)'); g.fillStyle = lg; g.fillRect(16, sy, Wc - 32, sh); }   /* lit from above */
    }
    /* the glass, either side of the door */
    const wy = 128, wh = 286, panes = [[26, d0 - 20], [d1 + 20, Wc - 26]].filter(([a, b]) => b - a > 60);
    for (const [a, b] of panes) { g.save(); g.beginPath(); g.rect(a, wy, b - a, wh); g.clip();
      try { (WIN[S.win] || WIN.shelves)(g, a, wy, b - a, wh, S); } catch (e) { room(g, a, wy, b - a, wh, S.lit); }
      const sh = g.createLinearGradient(a, wy, a + (b - a) * .7, wy + wh); sh.addColorStop(0, 'rgba(160,190,255,.16)'); sh.addColorStop(.35, 'rgba(160,190,255,.02)'); sh.addColorStop(.6, 'rgba(255,255,255,.07)'); sh.addColorStop(1, 'rgba(0,0,0,.12)'); g.fillStyle = sh; g.fillRect(a, wy, b - a, wh);
      if (S.go in SALLES) punch(g, a, wy, b - a, wh); g.restore(); g.strokeStyle = '#0c0c0e'; g.lineWidth = 5; g.strokeRect(a, wy, b - a, wh); if (b - a > 300) { g.lineWidth = 3; g.beginPath(); g.moveTo((a + b) / 2, wy); g.lineTo((a + b) / 2, wy + wh); g.stroke(); } }
    g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(0, wy + wh + 6, Wc, H - wy - wh - 6);   /* the stall riser */
    /* the doorway: a transom light, and the dark the door hangs in */
    g.fillStyle = '#050506'; g.fillRect(d0, wy, d1 - d0, H - wy); if (!S.dark) { const tg = g.createLinearGradient(0, wy, 0, wy + 110); tg.addColorStop(0, `rgba(${S.lit},.95)`); tg.addColorStop(1, `rgba(${S.lit},.55)`); g.fillStyle = tg; g.fillRect(d0 + 8, wy + 8, d1 - d0 - 16, 104); }
    g.strokeStyle = '#0c0c0e'; g.lineWidth = 5; g.strokeRect(d0, wy, d1 - d0, H - wy + 4);
    /* light spilling down the front from its own sign and windows */
    if (!S.dark) { const fg = g.createLinearGradient(0, H - 70, 0, H); fg.addColorStop(0, `rgba(${S.lit},0)`); fg.addColorStop(1, `rgba(${S.lit},.16)`); g.fillStyle = fg; g.fillRect(0, H - 70, Wc, 70); }
    return dx;
  };
  /* the school is a wall of brick and tall windows, not a shop: the house of La Magie de Pluuume, its name cut in the stone,
     a neon over the door, and two lit posters beside it (Pluuume himself, and what you play inside) */
  const paintSchool = (g, Wc, s, S) => { const H = 480; g.fillStyle = S.wall; g.fillRect(0, 0, Wc, H);
    for (let y = 0, r = 0; y < H; y += 7.5, r++) for (let x = -(r % 2) * 11; x < Wc; x += 22) { const d = rnd() * .2 - .1; g.fillStyle = d > 0 ? `rgba(255,210,180,${d})` : `rgba(0,0,0,${-d * 1.5})`; g.fillRect(x + .6, y + .6, 20.8, 6.3); }
    g.fillStyle = 'rgba(4,6,16,.42)'; g.fillRect(0, 0, Wc, H); g.fillStyle = S.bg; g.fillRect(0, 0, Wc, 18); g.fillRect(0, 440, Wc, 40);
    const dx = Wc / 2; g.fillStyle = S.bg; g.fillRect(dx - 330, 30, 660, 58); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(dx - 330, 84, 660, 4); g.fillStyle = S.fg; g.font = `700 34px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; try { g.letterSpacing = '4px'; } catch (_) {} g.fillText(S.n, dx, 60); try { g.letterSpacing = '0px'; } catch (_) {}
    for (let x = 60, i = 0; x < Wc - 150; x += 150, i++) { if (Math.abs(x + 55 - dx) < 300) continue; const lit = i % 3 === 1;
      g.fillStyle = S.bg; g.fillRect(x - 8, 118, 126, 12); g.fillRect(x - 8, 408, 126, 10); g.fillStyle = '#06080c'; g.fillRect(x, 130, 110, 278);
      if (lit) { room(g, x, 130, 110, 278, S.lit, .9); for (let k = 0; k < 8; k++) { g.fillStyle = `hsl(${rnd() * 360},75%,62%)`; g.fillRect(x + 8 + (k % 4) * 25, 150 + Math.floor(k / 4) * 40, 19, 26); } g.fillStyle = '#fff'; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(x + 22 + k * 32, 270, 10, 0, 7); g.fill(); } }   /* drawings and paper snowflakes */
      g.strokeStyle = '#d8d2c2'; g.lineWidth = 3; g.strokeRect(x, 130, 110, 278); g.beginPath(); g.moveTo(x + 55, 130); g.lineTo(x + 55, 408); for (const yy of [200, 270, 340]) { g.moveTo(x, yy); g.lineTo(x + 110, yy); } g.stroke(); }
    g.fillStyle = S.bg; g.fillRect(dx - 132, 150, 264, 330); g.fillStyle = '#050506'; g.fillRect(dx - 108, 170, 216, 310); room(g, dx - 100, 178, 200, 60, S.lit, .9); g.strokeStyle = '#d8d2c2'; g.lineWidth = 3; g.strokeRect(dx - 100, 178, 200, 60);
    neon(g, 'Viens jouer !', dx, 120, 46, '#ff7ad8', SCRIPT); for (const [sx, sy, r] of [[-190, 112, 13], [-232, 128, 8], [190, 112, 13], [232, 128, 8]]) glow(g, '#ffd23a', 22, () => star(g, dx + sx, sy, r, '#ffe27a'));
    /* Pluuume: a round grey sloth, pale face, brown masks round golden eyes, pink cheeks, his wand and its gold star */
    const card = (x, w, fn) => { glow(g, 'rgba(255,226,170,.9)', 30, () => { g.fillStyle = '#fff3d0'; g.fillRect(x - 6, 144, w + 12, 262); }); const bg = g.createLinearGradient(0, 150, 0, 400); bg.addColorStop(0, '#3a2a7a'); bg.addColorStop(1, '#16224e'); g.fillStyle = bg; g.fillRect(x, 150, w, 250);
      g.save(); g.beginPath(); g.rect(x, 150, w, 250); g.clip(); for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(255,${220 + rnd() * 35},${150 + rnd() * 100},${.4 + rnd() * .6})`; g.beginPath(); g.arc(x + rnd() * w, 152 + rnd() * 246, .8 + rnd() * 1.8, 0, 7); g.fill(); } fn(x + w / 2); g.restore(); };
    card(dx - 318, 164, cx => { const y = 262;
      g.fillStyle = '#a9a49f'; g.beginPath(); g.ellipse(cx, y + 78, 50, 56, 0, 0, 7); g.fill(); g.fillStyle = '#e9e6e1'; g.beginPath(); g.ellipse(cx, y + 86, 32, 40, 0, 0, 7); g.fill();
      g.strokeStyle = '#a9a49f'; g.lineWidth = 17; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx + 40, y + 52); g.quadraticCurveTo(cx + 70, y + 22, cx + 56, y - 24); g.stroke(); g.beginPath(); g.moveTo(cx - 40, y + 56); g.quadraticCurveTo(cx - 62, y + 84, cx - 44, y + 108); g.stroke();
      g.strokeStyle = '#7a5230'; g.lineWidth = 4; g.beginPath(); g.moveTo(cx + 50, y - 8); g.lineTo(cx + 66, y - 70); g.stroke(); glow(g, '#ffd23a', 26, () => star(g, cx + 68, y - 80, 15, '#ffe27a'));
      g.fillStyle = '#b7b2ad'; g.beginPath(); g.ellipse(cx, y, 52, 46, 0, 0, 7); g.fill(); g.fillStyle = '#efece7'; g.beginPath(); g.ellipse(cx, y + 3, 42, 34, 0, 0, 7); g.fill();
      for (const k of [-1, 1]) { g.fillStyle = '#5a3a26'; g.beginPath(); g.ellipse(cx + k * 20, y - 1, 15, 10, k * .5, 0, 7); g.fill(); g.fillStyle = '#e8b23a'; g.beginPath(); g.arc(cx + k * 17, y - 2, 7, 0, 7); g.fill(); g.fillStyle = '#17120e'; g.beginPath(); g.arc(cx + k * 17, y - 2, 3.6, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(cx + k * 17 - 1.6, y - 4, 1.4, 0, 7); g.fill();
        g.fillStyle = 'rgba(255,140,160,.7)'; g.beginPath(); g.ellipse(cx + k * 30, y + 15, 7, 4.5, 0, 0, 7); g.fill(); }
      g.fillStyle = '#1b1612'; g.beginPath(); g.ellipse(cx, y + 10, 7, 5, 0, 0, 7); g.fill(); g.strokeStyle = '#1b1612'; g.lineWidth = 2.4; g.beginPath(); g.arc(cx, y + 14, 11, .25, Math.PI - .25); g.stroke();
      g.fillStyle = '#ffe9f6'; g.font = `700 30px ${SCRIPT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Pluuume', cx, 176); });
    card(dx + 154, 164, cx => { g.textAlign = 'center'; g.textBaseline = 'middle'; glow(g, '#ffd23a', 30, () => star(g, cx, 200, 26, '#ffe27a'));
      g.fillStyle = '#fff'; g.font = `900 27px ${BLACK}`; g.fillText('JOUE', cx, 250); g.font = `700 15px ${SANS}`; g.fillText('avec Pluuume', cx, 274);
      [['calcul', '#7fe0ff'], ['mots', '#ffb0de'], ['coloriage', '#b8f58a'], ['magie', '#ffe27a']].forEach(([w, c], i) => { g.fillStyle = c; g.font = `700 21px ${SANS}`; g.fillText(w, cx, 300 + i * 20.5); });
      g.fillStyle = '#fff'; g.font = `900 15px ${BLACK}`; g.fillText('◀  ENTRE ICI', cx, 387); });
    return dx; };
  /* the cinema: a deep entrance, the box office in the middle, poster cases either side */
  const FILMS = [['MINUIT', 'RUE DE L’ÉRABLE'], ['LE DERNIER', 'TRAIN'], ['ROBOTS', 'AMOUREUX'], ['CAPITAINE', 'NOUILLE'], ['UNE COMÈTE', 'TRANQUILLE'], ['SALEM', 'ET LA LUNE']];
  const paintCinema = (g, Wc, s, S) => { const H = 480; g.fillStyle = S.wall; g.fillRect(0, 0, Wc, H); g.fillStyle = 'rgba(4,6,16,.22)'; g.fillRect(0, 0, Wc, H);
    for (let x = 0; x < Wc; x += 80) { g.fillStyle = 'rgba(120,20,26,.9)'; g.fillRect(x, 0, 6, H); } g.fillStyle = '#2a0d10'; g.fillRect(0, 0, Wc, 60);
    const posters = (a, b) => { for (let x = a + 16, i = 0; x < b - 110; x += 138, i++) { const f = FILMS[(i + (a > 400 ? 3 : 0)) % 6], hue = rnd() * 360;
      glow(g, 'rgba(255,236,190,.8)', 24, () => { g.fillStyle = '#fff3d0'; g.fillRect(x - 6, 110, 122, 262); });
      const pg = g.createLinearGradient(0, 118, 0, 364); pg.addColorStop(0, `hsl(${hue},60%,30%)`); pg.addColorStop(1, `hsl(${(hue + 60) % 360},70%,14%)`); g.fillStyle = pg; g.fillRect(x, 118, 110, 246);
      g.fillStyle = `hsl(${(hue + 180) % 360},80%,62%)`; g.beginPath(); g.arc(x + 55, 205, 34, 0, 7); g.fill(); person(g, x + 55, 300, 120, 'rgba(8,6,10,.9)');
      g.fillStyle = '#fff'; g.font = `900 15px ${BLACK}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(f[0], x + 55, 322); g.fillText(f[1], x + 55, 340); g.fillStyle = 'rgba(255,255,255,.6)'; g.font = `600 7px ${SANS}`; g.fillText('À L’AFFICHE', x + 55, 356); } };
    const dx = Wc * .29, d2 = Wc * .71; posters(10, dx - 120); posters(d2 + 120, Wc - 10);
    g.fillStyle = '#120708'; g.fillRect(dx - 118, 90, d2 - dx + 236, 390);   /* the entrance, set back */
    const cg = g.createLinearGradient(0, 90, 0, 480); cg.addColorStop(0, `rgba(${S.lit},.9)`); cg.addColorStop(1, `rgba(${S.lit},.35)`); g.fillStyle = cg; g.fillRect(dx + 118, 96, d2 - dx - 236, 384);
    for (let i = 0; i < 9; i++) lamp(g, dx + 140 + i * (d2 - dx - 280) / 8, 104, 4);
    const bx = Wc / 2; g.fillStyle = '#5a1218'; g.fillRect(bx - 70, 200, 140, 280); g.fillStyle = '#c9a227'; g.fillRect(bx - 74, 194, 148, 8); g.fillRect(bx - 74, 330, 148, 6); room(g, bx - 56, 214, 112, 110, '255,236,190', 1); person(g, bx, 324, 96);
    glow(g, '#ffd98a', 14, () => { g.fillStyle = '#ffd98a'; g.font = `700 20px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('BILLETS', bx, 180); });
    for (const d of [dx, d2]) { g.fillStyle = '#050506'; g.fillRect(d - 108, 130, 216, 350); room(g, d - 100, 138, 200, 104, S.lit, .85); }
    return dx; };

  /* ---- door leaves, painted once per style and colour ---- */
  const leafCache = {};
  const leafTex = (style, col) => leafCache[style + col] ??= tex(128, 256, (g, w, h) => {
    g.fillStyle = col; g.fillRect(0, 0, w, h);
    if (style === 'glass' || style === 'brass') { const fr = style === 'brass' ? '#b8923a' : '#8d9399'; g.fillStyle = fr; g.fillRect(0, 0, w, h);
      const gg = g.createLinearGradient(0, 0, w, h); gg.addColorStop(0, '#2c3a4a'); gg.addColorStop(.5, '#141a22'); gg.addColorStop(1, '#3a342c'); g.fillStyle = gg; g.fillRect(12, 12, w - 24, h - 46);
      g.fillStyle = 'rgba(255,220,160,.20)'; g.fillRect(12, 12, w - 24, h - 46); g.fillStyle = 'rgba(255,255,255,.14)'; g.beginPath(); g.moveTo(20, 12); g.lineTo(60, 12); g.lineTo(24, h - 34); g.lineTo(12, h - 34); g.fill();
      g.fillStyle = style === 'brass' ? '#e0b85a' : '#c8cdd2'; g.fillRect(16, h * .5, w - 32, 7); g.fillStyle = fr; g.fillRect(0, h - 34, w, 34); }
    else if (style === 'wood' || style === 'red') { for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(0,0,0,${rnd() * .12})`; g.fillRect(rnd() * w, 0, 1 + rnd() * 2, h); }
      g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 3; g.strokeRect(14, 14, w - 28, h * .36); g.strokeRect(14, h * .46, w - 28, h * .44);
      const gg = g.createLinearGradient(0, 14, 0, h * .4); gg.addColorStop(0, 'rgba(255,214,150,.75)'); gg.addColorStop(1, 'rgba(255,190,110,.4)'); g.fillStyle = '#0a0b0d'; g.fillRect(24, 24, w - 48, h * .28); g.fillStyle = gg; g.fillRect(24, 24, w - 48, h * .28);
      if (style === 'red') { g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1; for (let k = 1; k < 5; k++) { g.beginPath(); g.moveTo(24 + k * 16, 24); g.lineTo(24 + k * 16, 24 + h * .28); g.stroke(); } g.fillStyle = '#b9bcc0'; g.fillRect(10, h * .5, w - 20, 8); }
      g.fillStyle = '#c9a227'; g.fillRect(w - 26, h * .48, 10, 30); g.fillRect(10, h - 30, w - 20, 22); }
    else { for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(255,255,255,${rnd() * .05})`; g.fillRect(rnd() * w, rnd() * h, 20, 2); } g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 3; g.strokeRect(6, 6, w - 12, h - 12);
      g.fillStyle = '#0a0b0d'; g.fillRect(w / 2 - 16, 40, 32, 40); g.fillStyle = 'rgba(255,200,120,.35)'; g.fillRect(w / 2 - 16, 40, 32, 40); g.fillStyle = '#c8cdd2'; g.fillRect(w - 26, h * .5, 12, 26); g.fillStyle = '#39ff7a'; g.fillRect(w - 22, h * .44, 4, 4); }
    g.fillStyle = 'rgba(4,6,16,.22)'; g.fillRect(0, 0, w, h);
  });
  const tagTex = text => tex(512, 112, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(8,10,16,.88)'; g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, 26); g.fill(); g.lineWidth = 4; g.strokeStyle = '#7fd4ff'; g.stroke();
    g.fillStyle = '#eaf6ff'; g.font = `600 50px ${SANS}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + 3, w - 40); });

  const addDoor = (s, S, x, wide) => {
    const base = new THREE.Group(); base.position.set(x, 0, s.zf - s.side * .05); base.rotation.y = s.side < 0 ? 0 : Math.PI; group.add(base);
    const n = wide > 150 ? 2 : 1, lw = wide / 100 / n, mat = new THREE.MeshBasicMaterial({ map: leafTex(S.door[0], S.door[2]), polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -24 }), leaves = [];
    for (let i = 0; i < n; i++) { const piv = new THREE.Group(), dir = n === 1 ? 1 : (i ? -1 : 1); piv.position.x = n === 1 ? -lw / 2 : (i ? lw : -lw);
      const leaf = new THREE.Mesh(block(THREE, lw - .012, 2.28, .05), mat); leaf.position.set(dir * lw / 2, 1.14, 0); piv.add(leaf); base.add(piv); piv.userData.dir = dir; leaves.push(leaf); }
    const ready = S.go && (S.go === 'lab' || (K.can && K.can(S.go)));
    const tag = new THREE.Mesh(new THREE.PlaneGeometry(1.15, .25), new THREE.MeshBasicMaterial({ map: tagTex(S.go && !ready ? S.tag + ' · bientôt' : S.tag), transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); tag.position.set(0, 2.62, .16); tag.renderOrder = 6; base.add(tag);
    const d = { s, S, x, base, leaves, tag, mat, open: 0, want: 0, hover: 0, busy: 0, note: 0 };
    for (const leaf of leaves) { leaf.name = 'city-door-' + s.id; leaf.userData = { hover: 0, onSelect: () => press(d) }; keys.push(leaf); }
    s.door = { x }; doors.push(d); return d;
  };
  /* a locked door asks for its word on a pad of letters that comes up in front of it; nothing typed is kept */
  let lastRay = null; const ROWS = ['abcdefg', 'hijklmn', 'opqrstu', 'vwxyz⌫✓'], CW = 720, CH = 620;
  const pad = (() => { const cvs = document.createElement('canvas'); cvs.width = CW; cvs.height = CH; const t = new THREE.CanvasTexture(cvs); t.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(.86, .74), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false, depthWrite: false })); m.visible = false; m.renderOrder = 7; m.name = 'city-pad'; group.add(m);
    const P = { m, typed: '', note: 'Le mot de passe ?', d: null, idle: 0 };
    P.draw = () => { const c = cvs.getContext('2d'); c.clearRect(0, 0, CW, CH); c.beginPath(); c.roundRect(4, 4, CW - 8, CH - 8, 30); c.fillStyle = 'rgba(5,8,13,0.94)'; c.fill(); c.lineWidth = 5; c.strokeStyle = '#e0b25a'; c.stroke();
      c.fillStyle = '#e9d08a'; c.font = `600 34px ${SANS}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('🍺  ' + P.note, CW / 2, 50); c.fillStyle = '#f2f7ff'; c.font = `700 52px ${MONO}`; c.fillText(P.typed ? '•'.repeat(P.typed.length).split('').join(' ') : '· · · · ·', CW / 2, 122);
      ROWS.forEach((row, r) => [...row].forEach((k, i) => { const x = 22 + i * 97, y = 176 + r * 106; c.beginPath(); c.roundRect(x, y, 88, 94, 16); c.fillStyle = k === '✓' ? '#2f8f55' : 'rgba(224,178,90,0.14)'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#e0b25a'; c.stroke(); c.fillStyle = '#f2f7ff'; c.font = `700 50px ${SANS}`; c.fillText(k, x + 44, y + 50); })); t.needsUpdate = true; };
    m.userData = { hover: 0, onSelect: async () => { const h = lastRay && lastRay.intersectObject(m, false)[0]; if (!h || !h.uv) return; const r = Math.floor(((1 - h.uv.y) * CH - 176) / 106), i = Math.floor((h.uv.x * CW - 22) / 97), k = r >= 0 && r < 4 ? [...ROWS[r]][i] : null; if (!k) return; click(); P.idle = 0;
      if (k === '⌫') P.typed = P.typed.slice(0, -1); else if (k === '✓') { const word = P.typed, d = P.d; P.typed = ''; const ok = K.unlock ? await K.unlock(d.S.go, word) : false; if (ok) { m.visible = false; enter(d, true); return; } P.note = 'Non. Essaie encore.'; } else if (P.typed.length < 12) P.typed += k; P.draw(); } };
    keys.push(m); return P; })();
  ticks.push((t, dt, hovered, ray) => { lastRay = ray; if (pad.m.visible && (pad.idle += dt) > 40) pad.m.visible = false; });
  const press = d => { if (d.busy) return;
    if (d.S.lock && K.locked && K.locked(d.S.go)) { click(); if (K.askWord && K.askWord(w => K.unlock(d.S.go, w), () => enter(d, true))) return;   /* a phone: the pad fills the screen */ if (pad.m.visible && pad.d === d) { pad.m.visible = false; return; } pad.d = d; pad.typed = ''; pad.note = 'Le mot de passe ?'; pad.idle = 0; pad.m.position.set(d.x, 1.45, d.s.zf - d.s.side * .55); pad.m.rotation.y = d.s.side < 0 ? 0 : Math.PI; pad.m.visible = true; pad.draw(); return; }
    enter(d); };
  const enter = (d) => { click(); d.want = 1; d.busy = 1;
    const dest = d.S.go, ready = dest && (dest === 'lab' || (K.can && K.can(dest)));
    setTimeout(() => { if (ready && !(K.parts.police && K.parts.police.busy)) { if (dest === 'lab') K.leave(); else K.go(dest); } else d.note = 2.2; setTimeout(() => { d.want = 0; d.busy = 0; }, ready ? 900 : 1500); }, 420); };

  /* the glass of a front shows the room behind the door (windows.js) */
  const seeThrough = (m, go, s) => { const [cell, w, d, h] = SALLES[go], was = m.onBeforeCompile; m.onBeforeCompile = (sh, r) => { was.call(m, sh, r); Object.assign(sh.uniforms, salleU(THREE), { uRoom: { value: new THREE.Vector4(cell, w, d, h) }, uMid: { value: new THREE.Vector2((s.x0 + s.x1) / 2, s.w) } });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSw;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSw = ( modelMatrix * vec4( position, 1. ) ).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vSw; uniform vec4 uRoom; uniform vec2 uMid;\n' + SALLE).replace('#include <color_fragment>', `#include <color_fragment>
      { float gl = ( 1. - smoothstep( .62, .92, texture2D( map, vMapUv ).a ) ) * uSalOn; if ( gl > .01 ) { vec3 R, I; salleFrame( vSw, vMapUv, R, I ); vec3 v = normalize( vSw - cameraPosition ); float k = min( 1., uRoom.y * .94 / uMid.y ); vec3 d = normalize( vec3( dot( v, R ) * k, v.y, dot( v, I ) ) ); float a = ( vMapUv.x - .5 ) * uMid.y * k; diffuseColor.rgb = mix( diffuseColor.rgb, salle( uRoom.x, vec2( a, vSw.y ), d, vec3( uRoom.y * .5, uRoom.w, uRoom.z ) ), gl ); } }`); }; m.customProgramCacheKey = () => 'salle'; };
  if (Object.keys(SALLES).length) ticks.push(() => { salleU(THREE).uSalNight.value = K.isDay && !K.isDay() ? 1 : 0; });

  /* ---- build every shop ---- */
  for (const s of shops) { const S = SHOPS[s.id] || SHOPS.later; s.S = S;
    const Wc = s.w * 100, pw = Math.min(2048, Math.round(Wc * PX)), ph = Math.round(480 * PX); let dx = Wc / 2;
    const t = tex(pw, ph, g => { g.scale(pw / Wc, ph / 480); try { dx = (s.id === 'school' ? paintSchool : s.id === 'cinema' ? paintCinema : paintFront)(g, Wc, s, S); } catch (e) { console.warn('city: shop ' + s.id, e); } });
    if (FLAT && (s.id === 'school' || s.id === 'cinema')) { t.userData.full = 1; t.anisotropy = 8; }
    const xc = (s.x0 + s.x1) / 2, front = plane(s.w, C.GF, new THREE.MeshBasicMaterial({ map: t, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 }), xc, C.GF / 2, s.zf - s.side * .012, s.side < 0 ? 0 : Math.PI); front.material.transparent = false; if (K.dayLift) K.dayLift(front.material); else K.dayBits.tint.push([front.material, 1.5]); if (S.go in SALLES) seeThrough(front.material, S.go, s);
    /* on the old iPads the front goes to the chip at less than half its size, and its name with it: there the name has a board of its own, as big as
       it can be, in plain thick letters, at full size */
    if (FLAT && S.n && s.id !== 'school' && s.id !== 'cinema') { const bw = s.w - .32, bh = .9, W = Math.min(1024, Math.round(bw * 96)), H = Math.round(W * bh / bw), bt = tex(W, H, (g, w, h) => { g.fillStyle = S.bg; g.fillRect(0, 0, w, h); const face = S.thin || S.f === SCRIPT ? SANS : S.f; let z = h * .76; const f = () => { g.font = `${S.f === BLACK ? 900 : 800} ${z}px ${face}`; }; f(); while (g.measureText(S.n).width > w * .95 && z > 12) { z -= 1; f(); } g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = S.fg; g.fillText(S.n, w / 2, h * .53); });
      bt.userData.full = 1; bt.anisotropy = 8; const bm = new THREE.MeshBasicMaterial({ map: bt, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -16 }); plane(bw, bh, bm, xc, C.GF - .66, s.zf - s.side * .03, s.side < 0 ? 0 : Math.PI); if (K.dayLift) K.dayLift(bm); }
    const wx = c => s.side < 0 ? s.x0 + c / 100 : s.x1 - c / 100;
    addDoor(s, S, wx(dx), S.door[1]); if (s.id === 'cinema') addDoor(s, S, wx(Wc * .71), S.door[1]);
    if (!S.dark) pool(xc, s.zf - s.side * 2.3, s.w * 1.05, 6.4, `rgb(${S.lit})`, .3);
    /* an awning in the shop's colours */
    if (S.awn) { const n = S.awn.length > 1 ? Math.round(s.w / .6) : 1, bw = (s.w - .6) / n; for (let i = 0; i < n; i++) put('box', 'plain', bw + .004, .04, 1.5, s.x0 + .3 + bw * (i + .5), 3.45, s.zf - s.side * .72, S.awn[i % S.awn.length], -s.side * .42);
      put('box', 'plain', s.w - .6, .26, .03, xc, 3.03, s.zf - s.side * 1.41, S.awn[0]); }
    /* a sign standing out from the wall, read from up and down the street */
    if (S.blade && !FLAT) { const [word, col] = S.blade, hh = word.length * .72 + .5, bt = tex(128, Math.round(128 * hh / .9), (g, w, h) => { g.fillStyle = '#0b0b0e'; g.fillRect(0, 0, w, h); g.strokeStyle = col; g.lineWidth = 5; glow(g, col, 14 / PX, () => g.strokeRect(7, 7, w - 14, h - 14));
        [...word].forEach((ch, i) => { g.font = `900 84px ${BLACK}`; g.textAlign = 'center'; g.textBaseline = 'middle'; const y = (i + .5) * (h - 60) / word.length + 30; g.save(); g.shadowColor = col; g.shadowBlur = 26; g.fillStyle = col; g.fillText(ch, w / 2, y); g.fillText(ch, w / 2, y); g.restore(); g.fillStyle = 'rgba(255,255,255,.8)'; g.fillText(ch, w / 2, y); }); });
      const bx = s.side < 0 ? s.x0 + .9 : s.x1 - .9, by = C.GF + .6 + hh / 2, bz = s.zf - s.side * .75, m = new THREE.MeshBasicMaterial({ map: bt, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 });
      plane(.9, hh, m, bx + .06, by, bz, Math.PI / 2); plane(.9, hh, m, bx - .06, by, bz, -Math.PI / 2); put('box', 'metal', .1, hh + .1, .92, bx, by, bz, '#101014'); put('box', 'metal', .06, .06, .5, bx, by + hh / 2 - .3, s.zf - s.side * .2, '#2a2a2e');
      halo(bx, by, bz, col, 'l', .5); pool(bx, s.zf - s.side * 1.6, 5, 4, col, .22); }
  }

  /* ---- the cinema's marquee: a lit canopy over the sidewalk, bulbs chasing round it, a tall sign above ---- */
  const cin = shops.find(s => s.id === 'cinema');
  if (cin) { const s = cin, xc = (s.x0 + s.x1) / 2, out2 = 2.9, w = 9.2, y0 = 3.85, hh = 1.25, zc = s.zf - s.side * out2 / 2;
    put('box', 'plain', w, hh, out2, xc, y0 + hh / 2, zc, '#1a0a0c');
    const board = (lines, wpx) => tex(wpx, 256, (g, W, H) => { g.fillStyle = '#fff6dc'; g.fillRect(0, 0, W, H); const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(255,220,150,.0)'); gr.addColorStop(1, 'rgba(255,190,110,.25)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      g.strokeStyle = 'rgba(0,0,0,.12)'; g.lineWidth = 2; for (let y = H / 4; y < H; y += H / 4) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
      g.fillStyle = '#18120e'; g.textAlign = 'center'; g.textBaseline = 'middle'; lines.forEach((l, i) => { g.font = `900 ${i ? 46 : 58}px ${BLACK}`; g.fillText(l, W / 2, H * (i + .55) / lines.length, W - 40); }); });
    const mm = t => new THREE.MeshBasicMaterial({ map: t, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 }), fz = s.zf - s.side * (out2 + .012), ry = s.side < 0 ? 0 : Math.PI;
    plane(w - .5, hh - .3, mm(board(['À L’AFFICHE', 'MINUIT RUE DE L’ÉRABLE  ·  ROBOTS AMOUREUX'], 1536)), xc, y0 + hh / 2, fz, ry);
    plane(out2 - .4, hh - .3, mm(board(['CE SOIR', 'LE DERNIER TRAIN'], 640)), xc - w / 2 - .012, y0 + hh / 2, zc, -Math.PI / 2); plane(out2 - .4, hh - .3, mm(board(['EN SOIRÉE', 'CAPITAINE NOUILLE'], 640)), xc + w / 2 + .012, y0 + hh / 2, zc, Math.PI / 2);
    { const nt = tex(1024, 192, (g, W, H) => { g.clearRect(0, 0, W, H); g.font = `italic 700 132px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.save(); g.shadowColor = '#ff5a3a'; g.shadowBlur = 34; g.fillStyle = '#ff7a52'; g.fillText('Le Majestic', W / 2, H / 2 + 4); g.fillText('Le Majestic', W / 2, H / 2 + 4); g.restore(); g.fillStyle = '#fff1dc'; g.fillText('Le Majestic', W / 2, H / 2 + 4); });
      const nm = plane(6.6, 1.24, new THREE.MeshBasicMaterial({ map: nt, transparent: true, toneMapped: false, depthWrite: false }), xc - 2.4, y0 + hh + .68, fz, ry); nm.renderOrder = 4; }   /* the name in neon script, standing on the canopy */
    /* bulbs: a still grid under the canopy, and a border that runs */
    for (let ix = 0; ix < 13; ix++) for (let iz = 0; iz < 4; iz++) put('sph', 'glow', .09, .06, .09, xc - w / 2 + .5 + ix * (w - 1) / 12, y0 - .02, s.zf - s.side * (.4 + iz * (out2 - .8) / 3), '#ffe3a8');
    pool(xc, s.zf - s.side * 2.2, 13, 8, '#ffcf8a', .8);
    const pts = []; const edge = (ax, ay, az, bx, by, bz, n) => { for (let i = 0; i < n; i++) pts.push([ax + (bx - ax) * i / n, ay + (by - ay) * i / n, az + (bz - az) * i / n]); };
    const f = s.zf - s.side * (out2 + .03), l = xc - w / 2 - .03, r = xc + w / 2 + .03, b = s.zf - s.side * .1;
    for (const y of [y0 + .08, y0 + hh - .08]) { edge(l, y, b, l, y, f, 9); edge(l, y, f, r, y, f, 30); edge(r, y, f, r, y, b, 9); }
    const tall = 8.4, ty = y0 + hh + tall / 2 + .1, tz = s.zf - s.side * 1.25;   /* MAJESTIC, standing over it */
    const tt = tex(192, 1536, (g, W, H) => { g.fillStyle = '#3a0c10'; g.fillRect(0, 0, W, H); g.fillStyle = '#16060a'; g.fillRect(14, 14, W - 28, H - 28);
      [...'MAJESTIC'].forEach((ch, i) => { g.font = `900 150px ${BLACK}`; g.textAlign = 'center'; g.textBaseline = 'middle'; const y = 110 + i * (H - 220) / 7; g.save(); g.shadowColor = '#ff5a3a'; g.shadowBlur = 40; g.fillStyle = '#ff6a4a'; g.fillText(ch, W / 2, y); g.fillText(ch, W / 2, y); g.restore(); g.fillStyle = '#ffe9c8'; g.fillText(ch, W / 2, y); }); });
    const tm = mm(tt); plane(1.05, tall, tm, xc + .12, ty, tz, Math.PI / 2); plane(1.05, tall, tm, xc - .12, ty, tz, -Math.PI / 2); put('box', 'plain', .22, tall + .2, 1.1, xc, ty, tz, '#2a0a0e');
    for (const sx of [-.13, .13]) { edge(xc + sx, ty - tall / 2, tz - .56, xc + sx, ty + tall / 2, tz - .56, 22); edge(xc + sx, ty - tall / 2, tz + .56, xc + sx, ty + tall / 2, tz + .56, 22); }
    halo(xc, ty, tz, '#ff6a4a', 'l', .9); halo(xc, y0 + .6, fz, '#ffd9a0', 'l', .8);
    const im = new THREE.InstancedMesh(new THREE.SphereGeometry(.055, 8, 6), new THREE.MeshBasicMaterial({ toneMapped: false }), pts.length), M = new THREE.Matrix4(), on = new THREE.Color('#fff0c4'), off = new THREE.Color('#6a3a14');
    pts.forEach((p, i) => { im.setMatrixAt(i, M.makeTranslation(p[0], p[1], p[2])); im.setColorAt(i, on); }); im.frustumCulled = false; group.add(im);
    let last = -1; ticks.push(t => { const step = Math.floor(t * 9); if (step === last) return; last = step; for (let i = 0; i < pts.length; i++) im.setColorAt(i, (i + step) % 4 < 2 ? on : off); im.instanceColor.needsUpdate = true; });
  }
  /* the hotel's canopy and its brass posts; the school's flag and steps */
  const hot = shops.find(s => s.id === 'hotel');
  if (hot) { const s = hot, x = hot.door.x, z = s.zf - s.side * 1.7; put('box', 'plain', 3.2, .22, 3.4, x, 3.2, z, '#3a0f14'); put('box', 'plain', 3.2, .5, .04, x, 2.95, s.zf - s.side * 3.4, '#3a0f14');
    for (const dx of [-1.5, 1.5]) put('cyl', 'metal', .07, 3.1, .07, x + dx, 1.55, s.zf - s.side * 3.3, '#c9a227'); put('box', 'plain', 2.2, .02, 3.3, x, .012, z, '#6b1218'); for (let i = 0; i < 6; i++) put('sph', 'glow', .08, .05, .08, x - 1.2 + i * .48, 3.08, z, '#ffe3a8'); pool(x, z, 6, 6, '#ffcf8a', .5); }
  const sch = shops.find(s => s.id === 'school');
  if (sch) { const s = sch, x = sch.door.x; put('cyl', 'metal', .07, 7, .07, x + 4.6, 3.5, s.zf - s.side * .9, '#b9bcc0'); put('sph', 'metal', .16, .16, .16, x + 4.6, 7.05, s.zf - s.side * .9, '#c9a227');
    for (let i = 0; i < 7; i++) put('box', 'plain', 1.5, .115, .03, x + 4.6 + .78, 6.8 - i * .115, s.zf - s.side * .9, [0, 1, 5, 6].includes(i) ? '#1d4fa8' : '#f4f6f8'); put('box', 'plain', .62, .46, .034, x + 4.6 + .34, 6.63, s.zf - s.side * .9, '#1d4fa8');   /* blue, white and blue */
    for (const dx of [-1.25, 1.25]) { put('box', 'metal', .05, .9, .05, x + dx, .45, s.zf - s.side * .9, '#2a2a2e'); put('box', 'metal', .05, .05, 1.5, x + dx, .9, s.zf - s.side * .7, '#2a2a2e'); } }

  /* ---- doors: glow under the pointer, swing when pressed, say where they lead ---- */
  ticks.push((t, dt, hovered) => { for (const d of doors) {
    const hot2 = d.leaves.includes(hovered) ? 1 : 0, k = 1 - Math.pow(.002, dt); d.hover += (hot2 - d.hover) * k; d.open += (d.want - d.open) * (1 - Math.pow(.01, dt)); if (d.note > 0) d.note -= dt;
    d.mat.color.setScalar(1 + d.hover * .7); d.tag.material.opacity = Math.max(d.hover, d.note > 0 ? 1 : 0); d.tag.visible = d.tag.material.opacity > .02;
    for (const leaf of d.leaves) leaf.parent.rotation.y = -leaf.parent.userData.dir * d.open * 1.2;
  } });
  out.spec = SHOPS; return out;
}
