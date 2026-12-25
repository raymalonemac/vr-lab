/* ---------------------------------------------------------------------------
   DOWNTOWN — what the people of the street say.

   Come within a few steps of somebody and a speech bubble opens over their
   head: a hello, a kind word, where to find a place (the ones with games
   first, La Magie de Pluuume above all), what a button does. Everything is
   in French, friendly, and fit for a child of seven.

   About two thousand different lines, made by combining hand-written parts
   that always go together. The lines that say where a place is are worked
   out from the street as it is built (who is next door, who is across), so
   they stay true when a door moves. Nothing here names the pub's word.

   Bubbles are yours alone: each visitor sees their own. A few planes with a
   drawn canvas, redrawn only when the words change; nothing catches the
   pointer.
   --------------------------------------------------------------------------- */

import { FLAT } from './lean.js';
import { tr, wrapWords, lang, classes } from './lang.js';
/* ---- joining parts ---- */
const cap = s => (s ? s.charAt(0).toLocaleUpperCase('fr') + s.slice(1) : s);
const join = (a, b) => (!a ? cap(b) : /[?!.…]\s$/.test(a) ? a + cap(b) : a + b);
/* in another language, a piece nobody has translated is left out rather than said in French */
const ours = l => lang() === 'fr' ? l : l.filter(s => (!s || /^(Ho ho|Psst)/.test(s) || tr(s) !== s) && (classes() || !/salles? des? \d/i.test(s)));
const cross = (as, bs, f = join) => { const out = []; as = ours(as); bs = ours(bs); for (const a of as) for (const b of bs) out.push(f(tr(a), tr(b))); return out; };

/* ---- the places, by where their door leads: the name on its own, after « de », after « à »; what awaits inside ---- */
const PLACES = {
  pluuume: { le: 'La Magie de Pluuume', de: 'de La Magie de Pluuume', au: 'à La Magie de Pluuume', acts: [
    'c’est le jeu le plus complet de la ville.',
    'Pluuume le paresseux t’y attend avec sa baguette magique.',
    'on y joue avec les mots et les nombres.',
    'il y a onze jeux pour apprendre en s’amusant.',
    'tu peux y colorier tout un livre.',
    'un petit train y fait le tour du sapin.',
    'Abby et Salem le chat noir t’y attendent.',
    'on y compte, on y calcule, on y lit, et on rit beaucoup.',
    'il y a même un labyrinthe et un jeu de miroir.' ] },
  flash: { le: 'la Salle des 6e', de: 'de la Salle des 6e', au: 'à la Salle des 6e', acts: [
    'tu y défies le chrono avec les multiplications et les divisions.',
    'Fredja l’ourson t’y encourage à chaque carte.',
    'douze cartes, un chrono, et des étoiles à gagner.',
    'les Fractions jumelles t’y attendent sur le mur de droite.',
    'tu peux y battre ton meilleur temps.' ] },
  arcade: { le: 'l’arcade du Palais des Pixels', de: 'de l’arcade du Palais des Pixels', au: 'à l’arcade du Palais des Pixels', acts: [
    'les bornes y brillent de toutes les couleurs.',
    'on y trouve des bornes et des flippers qui clignotent.',
    'c’est un vrai palais de pixels.',
    'les écrans y jouent tout seuls, c’est rigolo à regarder.' ] },
  museum: { le: 'le musée', de: 'du musée', au: 'au musée', acts: [
    'il y a un dinosaure immense.',
    'tu y verras les planètes de tout près.',
    'les vitrines sont pleines de merveilles.',
    'il y a des bancs pour admirer le dinosaure.',
    'on y apprend plein de choses sans s’en rendre compte.' ] },
  toys: { le: 'le magasin de jouets', de: 'du magasin de jouets', au: 'au magasin de jouets', acts: [
    'un petit train y fait le tour du magasin.',
    'il y a un ours en peluche géant.',
    'les étagères débordent de jouets.',
    'il y a une grande tour de cubes.' ] },
  cinema: { le: 'le cinéma', de: 'du cinéma', au: 'au cinéma', acts: [
    'on s’assoit dans un fauteuil de velours et le film commence.',
    'il y a toujours un film sur le grand écran.',
    'les fauteuils de velours sont très confortables.',
    'le projecteur envoie sa lumière au-dessus de ta tête.',
    'il y a même un comptoir à friandises.' ] },
  roll: { le: 'l’école de danse', de: 'de l’école de danse', au: 'à l’école de danse', acts: [
    'derrière la porte, il y a Bassliner 303, une machine à musique.',
    'tu y fabriques une ligne de basse qui fait danser.',
    'c’est la fête, avec des lumières partout.',
    'on y invente de la musique tous ensemble.' ] },
  lab: { le: 'le Gas Station Music Studio', de: 'du Gas Station Music Studio', au: 'au Gas Station Music Studio', acts: [
    'c’est le lab, là où tous les projets sont accrochés aux murs.',
    'chaque fenêtre au mur y ouvre un projet.',
    'il y a une radio qui joue de la bonne musique.',
    'c’est la pièce où tout a commencé.' ] },
  cabine: { le: 'la boutique La Cabine', de: 'de la boutique La Cabine', au: 'à la boutique La Cabine', acts: [
    'tu peux y changer de tenue autant que tu veux.',
    'il y a des robes, des costumes et des coiffures.',
    'ton avatar y trouvera un nouveau style.',
    'il y a un grand miroir pour t’admirer.',
    'on y choisit ses vêtements dans toutes les couleurs.' ] },
  cafe: { le: 'le café', de: 'du café', au: 'au café', acts: [
    'on s’y assoit sur un canapé bien moelleux.',
    'la vitrine est pleine de pâtisseries.',
    'c’est parfait pour discuter entre amis.',
    'les menus sont écrits à la craie.' ] },
  gallery: { le: 'la galerie d’art', de: 'de la galerie d’art', au: 'à la galerie d’art', acts: [
    'chaque tableau est unique.',
    'il y a des sculptures étonnantes.',
    'on s’assoit sur le banc pour admirer les tableaux.',
    'les couleurs des tableaux sont magnifiques.' ] },
  gym: { le: 'le gym', de: 'du gym', au: 'au gym', acts: [
    'les tapis de course tournent tout seuls.',
    'il y a un sac de frappe qui se balance.',
    'l’horloge du mur donne la vraie heure.',
    'on y trouve des vélos et des haltères.' ] },
  diner: { le: 'le casse-croûte', de: 'du casse-croûte', au: 'au casse-croûte', acts: [
    'on s’assoit sur une banquette comme dans les films.',
    'il y a des tabourets tout le long du comptoir.',
    'il est ouvert jour et nuit.' ] },
  pizza: { le: 'la pizzeria', de: 'de la pizzeria', au: 'à la pizzeria', acts: [
    'le grand four est tout au fond.',
    'on s’installe à une table entre amis.',
    'on y vend la pizza à la pointe.' ] },
  books: { le: 'la librairie', de: 'de la librairie', au: 'à la librairie', acts: [
    'il y a des fauteuils au fond pour lire tranquillement.',
    'Salem le chat dort sur le comptoir.',
    'il y a des livres neufs et des livres d’occasion.' ] },
  records: { le: 'le disquaire', de: 'du disquaire', au: 'chez le disquaire', acts: [
    'la platine tourne au fond du magasin.',
    'il y a des vinyles plein les bacs.',
    'c’est le paradis des amoureux de musique.' ] },
  flowers: { le: 'le fleuriste', de: 'du fleuriste', au: 'chez le fleuriste', acts: [
    'il y a des fleurs partout.',
    'c’est un vrai jardin à l’intérieur.',
    'les bouquets sont magnifiques.' ] },
  barber: { le: 'le barbier', de: 'du barbier', au: 'chez le barbier', acts: [
    'tu peux t’asseoir dans un grand fauteuil de barbier.',
    'on en ressort toujours de bonne humeur.',
    'on y entre sans rendez-vous.' ] },
  hotel: { le: 'l’hôtel', de: 'de l’hôtel', au: 'à l’hôtel', acts: [
    'le hall est immense.',
    'les canapés du hall sont très confortables.',
    'l’ascenseur fait semblant de monter, c’est rigolo.' ] },
  sweets: { le: 'le glacier', de: 'du glacier', au: 'chez le glacier', acts: [
    'il y a des glaces et des bonbons.',
    'on s’assoit sur un tabouret au comptoir.',
    'c’est tout rose et ça donne faim.' ] },
  /* a landmark only: nobody is sent there */
  aquarium: { le: 'l’aquarium', de: 'de l’aquarium', au: 'à l’aquarium', acts: [
    'un requin passe au-dessus de ta tête dans le tunnel de verre.',
    'les méduses montent et descendent dans leurs grands tubes.',
    'il y a un bassin où l’on voit des étoiles de mer.' ] },
  planet: { le: 'le planétarium', de: 'du planétarium', au: 'au planétarium', acts: [
    'les huit planètes tournent autour du Soleil.',
    'on s’assoit dans un fauteuil et on regarde les étoiles.',
    'Saturne a ses anneaux, tu verras !' ] },
  bowling: { le: 'la salle de quilles', de: 'de la salle de quilles', au: 'à la salle de quilles', acts: [
    'les boules roulent toutes seules et font des abats.',
    'tout brille en rose et en bleu.',
    'il y a cinq allées et des banquettes.' ] },
  choco: { le: 'la chocolaterie', de: 'de la chocolaterie', au: 'à la chocolaterie', acts: [
    'une fontaine de chocolat coule au milieu.',
    'ça sent bon le cacao jusque dans la rue.',
    'les chocolats défilent sur un petit tapis.' ] },
  pets: { le: 'l’animalerie', de: 'de l’animalerie', au: 'à l’animalerie', acts: [
    'les chiots et les chatons jouent derrière la vitre.',
    'il y a un perroquet rouge sur son perchoir.',
    'les hamsters courent partout dans leur maison.' ] },
  fire: { le: 'la caserne de pompiers', de: 'de la caserne de pompiers', au: 'à la caserne de pompiers', acts: [
    'il y a un vrai gros camion rouge avec sa grande échelle.',
    'tu peux faire sonner la cloche.',
    'le chien des pompiers t’attend près du camion.' ] },
  luthier: { le: 'le luthier', de: 'du luthier', au: 'chez le luthier', acts: [
    'chaque instrument joue une note quand tu le vises.',
    'il y a un piano à queue, une batterie et des trompettes.',
    'les guitares couvrent tout le mur du fond.' ] },
  serre: { le: 'le jardin d’hiver', de: 'du jardin d’hiver', au: 'au jardin d’hiver', acts: [
    'des papillons volent partout autour de toi.',
    'il y a un pont rouge au-dessus des carpes.',
    'une cascade coule tout au fond.' ] },
  lutins: { le: 'l’atelier des lutins', de: 'de l’atelier des lutins', au: 'à l’atelier des lutins', acts: [
    'les lutins emballent les cadeaux sur le tapis roulant.',
    'le traîneau est déjà chargé.',
    'ton nom est sur la liste des enfants sages.' ] },
  sucre: { le: 'la cabane à sucre', de: 'de la cabane à sucre', au: 'à la cabane à sucre', acts: [
    'la tire d’érable coule sur la neige.',
    'on mange aux grandes tables à carreaux.',
    'vise le violon : il joue un petit reel.' ] },
  minigolf: { le: 'le mini-golf', de: 'du mini-golf', au: 'au mini-golf', acts: [
    'tout brille dans le noir.',
    'il y a un moulin, un volcan et une boucle.',
    'les balles font le parcours toutes seules.' ] },
  atelier: { le: 'l’atelier d’art', de: 'de l’atelier d’art', au: 'à l’atelier d’art', acts: [
    'le tour du potier tourne tout le temps.',
    'il y a des chevalets et plein de couleurs.',
    'la grande table est pour les petits artistes.' ] },
  bakery: { le: 'la boulangerie', de: 'de la boulangerie', au: 'à la boulangerie', acts: [
    'les croissants sortent du four.',
    'ça sent le pain chaud.',
    'il y a des baguettes jusqu’au plafond.' ] },
  magic: { le: 'le magasin de magie', de: 'du magasin de magie', au: 'au magasin de magie', acts: [
    'un lapin sort du chapeau quand tu le vises.',
    'la boule de cristal fait des étincelles.',
    'des cartes volent toutes seules au-dessus du comptoir.' ] },
  puppets: { le: 'le théâtre de marionnettes', de: 'du théâtre de marionnettes', au: 'au théâtre de marionnettes', acts: [
    'Guignolet et le Loup jouent leur histoire.',
    'on s’assoit sur les petits bancs de couleur.',
    'ça finit toujours par un goûter.' ] },
  pool: { le: 'la piscine', de: 'de la piscine', au: 'à la piscine', acts: [
    'une grande glissade tourne jusqu’au bassin.',
    'les nageurs font leurs longueurs.',
    'il y a des chaises longues pour se reposer.' ] },
  climb: { le: 'la salle d’escalade', de: 'de la salle d’escalade', au: 'à la salle d’escalade', acts: [
    'les grimpeurs montent jusqu’au plafond.',
    'le mur est plein de prises de toutes les couleurs.',
    'il y a un gros rocher pour s’entraîner.' ] },
  trains: { le: 'le club des trains', de: 'du club des trains', au: 'au club des trains', acts: [
    'trois petits trains tournent dans un village miniature.',
    'il y a un tunnel sous la montagne et un pont.',
    'le chef de gare a une vraie casquette.' ] },
  ludo: { le: 'la ludothèque', de: 'de la ludothèque', au: 'à la ludothèque', acts: [
    'il y a un jeu d’échecs géant.',
    'le puissance 4 est plus grand que toi.',
    'les murs sont couverts de jeux de société.' ] },
  pharmacie: { le: 'la pharmacie', de: 'de la pharmacie', au: 'à la pharmacie', acts: [
    'Nounours a besoin d’un docteur.',
    'on peut se mesurer près de la porte.',
    'la pharmacienne répond à toutes les questions.' ] },
  sushi: { le: 'le comptoir à sushis', de: 'du comptoir à sushis', au: 'au comptoir à sushis', acts: [
    'les petites assiettes passent devant toi sur un tapis roulant.',
    'on commande un bol de nouilles bien chaud.',
    'des carpes nagent près de la porte.' ] },
  labo: { le: 'le labo', de: 'du labo', au: 'au labo', acts: [
    'on réveille un volcan.',
    'on souffle une bulle géante.',
    'il y a une machine qui fait des éclairs.' ] },
  horloger: { le: 'l’horloger', de: 'de l’horloger', au: 'chez l’horloger', acts: [
    'toutes les horloges donnent l’heure vraie.',
    'un coucou dort dans sa petite maison.',
    'on voit tourner les grands engrenages.' ] },
  trampo: { le: 'la salle de trampolines', de: 'de la salle de trampolines', au: 'à la salle de trampolines', acts: [
    'les sauteurs montent jusqu’aux nuages.',
    'un canon lance des ballons dans les paniers.',
    'il y a une piscine de cubes en mousse.' ] },
  poste: { le: 'le bureau de poste', de: 'du bureau de poste', au: 'au bureau de poste', acts: [
    'on peut écrire au père Noël.',
    'les lettres voyagent dans un tube de verre.',
    'regarde les timbres de la ville au mur.' ] },
  tele: { le: 'le studio de télé', de: 'du studio de télé', au: 'au studio de télé', acts: [
    'tu peux changer la météo.',
    'on s’assoit au pupitre des nouvelles.',
    'les caméras tournent pour vrai.' ] },
  pub: { le: 'le pub', de: 'du pub', au: 'au pub' },
};
/* lots that lead nowhere yet, good for saying « next to… »; by the lot's own id */
const LANDMARKS = {
  rent1: { le: 'la salle de 4e', de: 'de la salle de 4e', au: 'à la salle de 4e', acts: [
    'il y a des mondes dans des bulles de verre.',
    'chaque étoile que tu gagnes s’allume dans le ciel.',
    'on construit une palissade et on mène un canot.' ] },
  soon: { le: 'le chantier', de: 'du chantier' },
  later: { le: 'le rideau de fer', de: 'du rideau de fer' },
};

/* ---- hellos ---- */
const GREET_DAY = ['Bonjour !', 'Salut !', 'Coucou !', 'Bonjour bonjour !', 'Hé, bonjour !', 'Salut toi !', 'Oh, bonjour !', 'Allô !'];
const GREET_NIGHT = ['Bonsoir !', 'Salut !', 'Coucou !', 'Bonsoir bonsoir !', 'Hé, bonsoir !', 'Salut toi !', 'Oh, bonsoir !', 'Allô !'];
const WISH = [
  'Bienvenue en ville !', 'Ça fait plaisir de te voir !', 'Belle promenade à toi !', 'Amuse-toi bien !', 'Fais comme chez toi !',
  'Tu vas adorer le quartier !', 'Bonne visite !', 'J’espère que tu vas bien !', 'Quel plaisir de te croiser !', 'La rue est à toi !',
  'Bienvenue dans notre rue !', 'Tu tombes bien, il fait bon vivre ici !', 'Ici, tout le monde est gentil !', 'Prends ton temps, visite tout !',
  'Je te souhaite plein de belles découvertes !', 'Tu vas te plaire ici !', 'On est contents que tu sois là !', 'Il y a plein de choses à voir par ici !',
  'Tu as bien fait de venir !', 'Toute la ville te salue !', 'Comment ça va ?' ];
const WISH_DAY = ['Quelle belle journée !', 'Bonne journée à toi !', 'Passe une belle journée !', 'Le soleil est de la partie !', 'Quel beau ciel bleu !'];
const WISH_NIGHT = ['Quelle belle soirée !', 'Bonne soirée à toi !', 'Passe une belle soirée !', 'Regarde toutes ces étoiles !', 'La lune est belle ce soir !'];

/* ---- kind words ---- */
const KIND_OPEN = ['', 'Tu sais quoi ? ', 'Je te le dis : ', 'Entre nous, ', 'Dis donc, ', 'Je t’assure, ', 'Vraiment, ', 'Écoute bien : '];
const KIND = [
  'tu as un sourire qui fait du bien.', 'ton avatar est vraiment réussi.', 'tu as beaucoup de style.', 'tu illumines toute la rue.',
  'ça fait du bien de croiser quelqu’un comme toi.', 'tu vas passer un super moment ici.', 'tout le monde est content que tu sois là.', 'tu es ici chez toi.',
  'la ville est plus belle quand tu es là.', 'tu as un talent fou, ça se voit.', 'tu es capable de grandes choses.', 'tu apprends vite, c’est certain.',
  'tu as l’air d’avoir plein de bonnes idées.', 'tu mérites un très beau moment.', 'tu as un cœur en or, ça se sent.', 'on a de la chance de t’avoir parmi nous.',
  'tu rends les gens heureux autour de toi.', 'tu as une belle énergie.', 'tu fais plaisir à voir.', 'tu as tout pour réussir.',
  'tu es quelqu’un de bien.', 'ta bonne humeur est contagieuse.', 'tu as le droit de te tromper, c’est comme ça qu’on apprend.', 'bravo pour ta curiosité.',
  'chaque question que tu poses te fait grandir.', 'tu as une très belle façon de regarder le monde.', 'ici, tu n’es jamais de trop.', 'tu as le pouvoir de rendre quelqu’un heureux aujourd’hui.',
  'un mot gentil de toi peut changer la journée de quelqu’un.', 'tes efforts finissent toujours par payer.', 'tu comptes beaucoup.', 'il y aura toujours une place pour toi ici.',
  'tu as plus de courage que tu ne le crois.', 'ton imagination est un trésor.', 'avec toi, la rue a l’air d’une fête.', 'tu vas faire des merveilles.' ];

/* ---- go and see: « … {au} : what awaits » ---- */
const INVITE = [
  au => `Va faire un tour ${au} : `, au => `Passe donc ${au} : `, au => `Tu devrais aller ${au} : `, au => `Si tu as un moment, file ${au} : `,
  au => `Mon conseil du jour ? Va ${au} : `, au => `Fais un saut ${au} : `, au => `Ne manque pas d’aller ${au} : ` ];

/* ---- where it is, from the street as built ---- */
const NEXT_TO = [
  (P, N) => `${cap(P.le)} est juste à côté ${N.de}.`,
  (P, N) => `Tu cherches ${P.le} ? C’est la porte à côté ${N.de}.`,
  (P, N) => `Pour trouver ${P.le}, repère ${N.le} : c’est juste à côté.`,
  (P, N) => `${cap(P.le)} et ${N.le} sont voisins.`,
  (P, N) => `Juste à côté ${N.de}, il y a ${P.le}.` ];
const ACROSS = [
  (P, A) => `${cap(P.le)} est en face ${A.de}.`,
  (P, A) => `Tu cherches ${P.le} ? Regarde en face ${A.de}.`,
  (P, A) => `En face ${A.de}, il y a ${P.le}.`,
  (P, A) => `${cap(P.le)} ? Juste en face ${A.de}.` ];
const SAME_SIDE = [P => `${cap(P.le)} est sur ce trottoir-ci.`, P => `Pour aller ${P.au}, pas besoin de traverser.`, P => `${cap(P.le)} ? C’est de ce côté-ci de la rue.`];
const OTHER_SIDE = [P => `${cap(P.le)} est sur le trottoir d’en face.`, P => `Pour aller ${P.au}, il faut traverser la rue.`, P => `${cap(P.le)} ? C’est de l’autre côté de la rue.`];

/* ---- where the games are ---- */
const GAME_ASK = ['Tu aimes jouer ? ', 'Envie de jouer ? ', 'Tu cherches un jeu ? ', 'Une idée pour t’amuser ? ', 'Tu veux un bon plan ? ', 'Tu ne sais pas où aller ? ', 'Besoin d’une idée ? ', 'Première visite ? '];
const GAME_REC = [
  'La Magie de Pluuume est le jeu le plus complet de la ville.', 'Commence par La Magie de Pluuume, tu ne le regretteras pas.', 'À La Magie de Pluuume, il y a onze jeux pour toi.',
  'Pluuume le paresseux adore les nouveaux joueurs.', 'À La Magie de Pluuume, on compte des cadeaux et on résout des labyrinthes.', 'Le jeu des syllabes de Pluuume est un régal.',
  'La dictée de Pluuume, c’est bien plus drôle qu’à l’école.', 'Chez Pluuume, il y a même un livre à colorier.',
  'À la Salle des 6e, tu défies le chrono.', 'À la Salle des 6e, Fredja l’ourson compte sur toi.', 'Les Fractions jumelles de la Salle des 6e sont un super jeu de paires.',
  'Va voir si tu peux battre le chrono à la Salle des 6e.', 'La Salle des 6e, c’est douze cartes et un chrono.',
  'À l’école de danse, Bassliner 303 te laisse créer ta musique.', 'Derrière la porte de l’école de danse, c’est la fête de Bassliner 303.',
  'À La Cabine, tu habilles ton avatar comme tu veux.', 'À La Cabine, il y a des costumes de fée et de licorne.',
  'L’arcade du Palais des Pixels brille de mille feux.', 'Au magasin de jouets, un train tourne sans s’arrêter.' ];

/* ---- what the buttons do (checked against the lab's own controls) ---- */
const TIP_OPEN = ['Astuce : ', 'Le savais-tu ? ', 'Petit truc : ', 'Bon à savoir : ', 'Psst… ', 'Un secret de la ville : ', 'Pour t’aider : '];
const TIP = [
  'le bouton X de la manette gauche sort ton téléphone.',
  'sur la carte, tu vises un endroit, tu appuies, et tu y es tout de suite.',
  'la touche X du clavier sort aussi ton téléphone.',
  'avec ton téléphone, tu peux appeler un ami, ou aller le rejoindre.',
  'la carte de tous les endroits est dans ton téléphone.',
  'la carte te montre aussi où tu es en ce moment.',
  'sur la carte, le bouton « La rue » te ramène ici.',
  'ton téléphone change le jour en nuit, et la nuit en jour.',
  'ton téléphone prend des photos, et même des égoportraits.',
  'tu choisis toi-même s’il fait jour ou nuit, les autres gardent leur ciel.',
  'à La Cabine, la touche soleil et lune change aussi le jour et la nuit.',
  'pour entrer quelque part, tu vises la porte et tu appuies sur la gâchette.',
  'quand tu vises une porte, une petite plaque te dit où elle mène.',
  'pour te déplacer, tu pousses un manche vers l’avant, tu vises le sol, et tu relâches.',
  'le manche droit, poussé à gauche ou à droite, te fait tourner.',
  'le manche gauche, poussé sur le côté ou vers l’arrière, te fait faire un petit bond.',
  'ton micro reste ouvert tout le temps, alors parle, les autres t’entendent.',
  'on s’entend mieux quand on est près les uns des autres.',
  'dans les boutiques, tu vises un siège et tu appuies pour t’asseoir.',
  'dans chaque boutique, une porte te ramène toujours à la rue.',
  'les voitures s’arrêtent quand tu traverses.',
  'le pub est réservé aux grands, et sa porte demande un mot de passe.',
  'avec une souris, tu cliques sur une porte pour entrer.',
  'sur un téléphone, tu touches une porte pour entrer.' ];

/* ---- a warm word to leave on ---- */
const WARM = [
  'Prends bien soin de toi.', 'N’oublie pas de sourire à quelqu’un aujourd’hui.', 'Ici, on se dit bonjour entre voisins.', 'Un sourire, ça ne coûte rien et ça fait du bien.',
  'Merci d’être de passage dans notre rue.', 'Si tu croises quelqu’un, dis-lui un mot gentil.', 'On est tous amis, ici.', 'La gentillesse, c’est contagieux.',
  'Tu peux compter sur les gens d’ici.', 'Quand on s’entraide, tout devient facile.', 'Partager, c’est doubler le plaisir.', 'Dire merci, ça fait toujours plaisir.',
  'Ici, personne n’est pressé.', 'Chaque jour est une bonne occasion d’apprendre.', 'Les erreurs, ça aide à grandir.', 'Un pas après l’autre, on va loin.',
  'Il y a toujours quelque chose de beau à regarder.', 'Les bons moments commencent par un bonjour.', 'On est mieux ensemble.', 'Tu es toujours chez toi dans cette rue.',
  'Reviens nous voir quand tu veux.', 'Tes amis sont les bienvenus ici, eux aussi.', 'Si tu te perds, la carte te ramène partout.', 'Écoute comme la ville est vivante.',
  'Rire, c’est le meilleur des jeux.', 'Ce quartier porte bonheur.' ];
const WARM_TAIL = ['', ' À bientôt !', ' Bonne route !', ' Et amuse-toi bien !', ' On se revoit vite !', ' Allez, file découvrir la ville !'];

/* ---- the street itself ---- */
const LOOK_OPEN = ['', 'Regarde : ', 'Tu as vu ? ', 'J’adore cette rue : ', 'C’est chouette ici : '];
const LOOK = [
  'les taxis jaunes n’arrêtent jamais de passer.', 'les pigeons s’envolent quand on s’approche.', 'le marchand de hot-dogs a un parasol rayé.',
  'il y a de la vapeur qui sort du sol, comme dans les films.', 'les arbres portent des petites lumières.', 'l’enseigne du cinéma clignote sans arrêt.',
  'il y a une bouche de métro un peu plus loin.', 'il y a des bancs tout le long du trottoir.', 'un chien doré promène son maître.',
  'les feux passent au vert chacun leur tour.', 'les gens attendent l’autobus sous l’abri.', 'les vélos ont leur propre voie.',
  'les vitrines sont toutes différentes.', 'on voit des gratte-ciel tout au bout de l’avenue.', 'il y a des affiches partout.',
  'il passe des camions, des autobus et des vélos.', 'les bornes d’incendie sont rouge vif.', 'la rue continue aussi loin que tu regardes.',
  'il y a toujours du monde sur les trottoirs.', 'chaque porte cache un endroit différent.', 'les enseignes brillent de toutes les couleurs.',
  'il y a une file devant le cinéma.', 'il y a des escaliers de secours sur les façades, comme à New York.', 'il y a des réservoirs d’eau sur les toits.' ];

/* ---- Christmas and snow, in season only ---- */
const NOEL_OPEN = ['', 'Joyeux Noël ! ', 'Joyeuses fêtes ! ', 'Ho ho ho ! ', 'Vive l’hiver ! '];
const NOEL = [
  'La neige rend la rue toute douce.', 'Tu as vu les flocons lumineux sur les lampadaires ?', 'Les guirlandes traversent toute l’avenue.',
  'Il y a un grand sapin illuminé au coin de la rue.', 'Un bonhomme de neige monte la garde un peu plus loin.', 'Les trottoirs sont bien pelletés, tu peux marcher tranquille.',
  'Il y a des bancs de neige le long du trottoir.', 'Les toits sont tout blancs.', 'Même les voitures garées ont un chapeau de neige.',
  'Les couronnes de Noël sont accrochées partout.', 'Il y a des cadeaux au pied du grand sapin.', 'Les lumières de Noël brillent de toutes les couleurs.',
  'Le père Noël est chez Pluuume, va vite le voir.', 'À La Magie de Pluuume, on écoute la radio de Noël.', 'N’oublie pas ta tuque et tes mitaines.',
  'Je te souhaite un Noël rempli de joie.', 'Que tes fêtes soient remplies de rires.', 'Les étoiles de Noël brillent sur les lampadaires.',
  'La bannière au-dessus de la rue nous souhaite de joyeuses fêtes.', 'Il y a de la neige dans les branches des arbres.', 'La gadoue, c’est rigolo, mais ça mouille les bottes.',
  'C’est le plus beau moment de l’année.', 'As-tu écrit ta lettre au père Noël ?', 'Les lutins ont décoré toute la rue cette nuit.',
  'À Noël, la rue ressemble à un conte.', 'Ça donne envie d’un bon chocolat chaud.' ];

/* ---- rumours: the things there are to find, never told as fact, never with the way to them ---- */
const RUMOUR_OPEN = ['On raconte que ', 'Il paraît que ', 'Mon voisin jure que ', 'Tu as entendu la rumeur ? ', 'Ne le répète pas, mais ', 'On m’a dit que '];
const RUMOUR = {
  drone: ['il y a un drone caché quelque part, et qu’on peut le piloter.', 'quelqu’un a survolé toute la ville avec un drone.', 'un drone attend son pilote au fond d’une ruelle.', 'depuis un drone, la ville est encore plus belle.',
    'le drone dort dans une petite ruelle.', 'il faut fouiller les ruelles pour trouver le drone.', 'la boutique de magie garde le secret du drone.', 'le drone se pose même sur les toits.', 'le drone vole jusqu’aux dinosaures.', 'le drone monte plus haut que les plus hautes tours.', 'le drone est parfait pour regarder décoller les fusées.', 'ceux qui trouvent le drone gardent le secret.', 'on peut monter à bord du drone, pour de vrai.'],
  car: ['la voiture rose n’attend qu’un conducteur.', 'on peut partir en balade avec la voiture rose.', 'la voiture rose connaît le chemin de la campagne.', 'la voiture rose a été vue très loin de la ville, hier soir.'],
  bike: ['les vélos du coin sont à tout le monde, il suffit de monter dessus.', 'on peut prendre un vélo et pédaler dans toute la ville.', 'le meilleur moyen de visiter, c’est à vélo.', 'les vélos garés ne sont pas là que pour décorer.'],
  dino: ['des dinosaures très gentils vivent à l’extérieur de la ville.', 'quelqu’un a vu un dinosaure se promener loin de la ville, et il avait l’air gentil.', 'les dinosaures de la campagne adorent la visite.', 'un long cou dépasse des arbres, là-bas, en dehors de la ville.'],
};
const SAW = ['J’ai vu un dinosaure hier, en dehors de la ville ! Il m’a souri, je te jure.', 'Ma cousine a vu des dinosaures loin de la ville. Ils ne font pas peur du tout !', 'Tu entends ce bourdonnement ? Moi, je dis que c’est le fameux drone.', 'Moi, un jour, je piloterai le drone. Si je le trouve !', 'Chut… Le drone, c’est notre secret à nous deux.', 'Un drone vient de passer au-dessus de ma tête ! Qui le pilotait ?', 'J’ai fouillé trois ruelles. Toujours pas de drone !', 'Si tu trouves le drone, viens me le dire !', 'Ma grande sœur a trouvé le drone. Elle ne veut pas me dire où !', 'Le drone ? Regarde bien entre les boutiques… Moi, je n’ai rien dit.', 'Psst ! Tu cherches le drone, toi aussi ?', 'Cette voiture rose… J’aimerais bien l’essayer, pas toi ?', 'J’ai fait le tour de la ville à vélo ce matin. Essaie, c’est génial !'];

/* the sentences that place a shop, in the other languages: {} the place, {2} the other one (its name, and what awaits inside, come from lang/) */
const ELSE = {
  en: { in: ['Go and have a look: {}! ', 'You should visit {}: ', 'My tip of the day? Try {}: ', 'Don’t miss {}: '], by: ['{} is right next to {2}.', 'Looking for {}? It’s the door next to {2}.', '{} and {2} are neighbours.'], over: ['{} is across from {2}.', 'Looking for {}? Look across from {2}.'], same: ['{} is on this side of the street.', 'To reach {}, no need to cross.'], far: ['{} is on the other side of the street.', 'To reach {}, you have to cross the street.'] },
  es: { in: ['Pásate por {}: ', 'Deberías visitar {}: ', '¿Mi consejo del día? Prueba {}: ', 'No te pierdas {}: '], by: ['{} está justo al lado de {2}.', '¿Buscas {}? Es la puerta junto a {2}.', '{} y {2} son vecinos.'], over: ['{} está enfrente de {2}.', '¿Buscas {}? Mira enfrente de {2}.'], same: ['{} está en esta acera.', 'Para ir a {}, no hace falta cruzar.'], far: ['{} está en la acera de enfrente.', 'Para ir a {}, hay que cruzar la calle.'] },
  zh: { in: ['去{}看看吧：', '你应该去{}：', '今天的推荐？{}：', '别错过{}：'], by: ['{}就在{2}旁边。', '在找{}吗？就在{2}隔壁。', '{}和{2}是邻居。'], over: ['{}在{2}对面。', '在找{}吗？看看{2}对面。'], same: ['{}就在这边的人行道上。', '去{}不用过马路。'], far: ['{}在马路对面。', '去{}要过马路。'] },
  ja: { in: ['{}に行ってみて：', '{}がおすすめだよ：', '今日のおすすめは{}：', '{}を見のがさないで：'], by: ['{}は{2}のとなりだよ。', '{}をさがしてる？{2}のとなりのドアだよ。', '{}と{2}はおとなりさん。'], over: ['{}は{2}の向かいだよ。', '{}をさがしてる？{2}の向かいを見て。'], same: ['{}はこちら側の歩道にあるよ。', '{}へは道をわたらなくていいよ。'], far: ['{}は道の向こう側だよ。', '{}へは道をわたってね。'] },
  ru: { in: ['Загляни обязательно — {}! ', 'Вот куда стоит зайти: {} — ', 'Мой совет на сегодня: {} — ', 'Не пропусти: {} — '], by: ['{} и {2} — соседи.', 'Рядом две двери: {} и {2}.', 'Ищешь, где {}? Соседняя дверь — {2}.'], over: ['{} и {2} — друг напротив друга.', 'Ищешь, где {}? Напротив — {2}.'], same: ['{} — на этой стороне улицы.', '{} — здесь, переходить не надо.'], far: ['{} — на той стороне улицы.', '{} — напротив, нужно перейти улицу.'] },
  pl: { in: ['Zajrzyj koniecznie — {}! ', 'Warto tam wpaść: {} — ', 'Moja rada na dziś: {} — ', 'Nie przegap: {} — '], by: ['{} i {2} to sąsiedzi.', 'Obok siebie: {} i {2}.', 'Szukasz, gdzie jest {}? Drzwi obok to {2}.'], over: ['{} i {2} są naprzeciwko siebie.', 'Szukasz, gdzie jest {}? Naprzeciwko jest {2}.'], same: ['{} — po tej stronie ulicy.', '{} — tutaj, nie trzeba przechodzić.'], far: ['{} — po drugiej stronie ulicy.', '{} — naprzeciwko, trzeba przejść przez ulicę.'] },
  tr: { in: ['Mutlaka uğra — {}! ', 'Şuraya bir bak: {} — ', 'Günün tavsiyesi: {} — ', 'Kaçırma: {} — '], by: ['{} ve {2} komşu.', 'Yan yana: {} ve {2}.', '{} arıyorsan, yandaki kapı: {2}.'], over: ['{} ve {2} karşı karşıya.', '{} arıyorsan, karşıda: {2}.'], same: ['{} — caddenin bu tarafında.', '{} — burada, karşıya geçmene gerek yok.'], far: ['{} — caddenin öbür tarafında.', '{} — karşıda, caddeyi geçmen gerek.'] },
};
const put = (f, P, N) => cap(f.replace('{2}', N ? tr(N.le) : '').replace('{}', tr(P.le)));
/* Every line there is, sorted by kind. shops: the street's lots ({ id, x0, x1, side, door, S: { go } }); season: Christmas lines too. */
import { festive, isDay as dayOf } from './season.js';
export function phraseBook(shops = [], { season = false } = {}) {
  const book = { helloDay: cross(GREET_DAY, [...WISH, ...WISH_DAY], (a, b) => a + ' ' + b), helloNight: cross(GREET_NIGHT, [...WISH, ...WISH_NIGHT], (a, b) => a + ' ' + b),
    kind: cross(KIND_OPEN, KIND), invite: [], where: [], side: { '-1': [], '1': [] }, games: cross(GAME_ASK, GAME_REC), tips: cross(TIP_OPEN, TIP),
    warm: cross(WARM, WARM_TAIL, (a, b) => a + b), street: cross(LOOK_OPEN, LOOK), xmas: season ? cross(NOEL_OPEN, NOEL) : [], rumour: {} };
  for (const k in RUMOUR) book.rumour[k] = [...cross(RUMOUR_OPEN, RUMOUR[k], (a, b) => lang() === 'fr' && /que $/.test(a) && /^[aeiouyéêh]/i.test(b) && !/^(h|y)/i.test(b) ? a.slice(0, -2) + '’' + b : join(a, b)), ...ours(SAW).filter(t => ({ drone: /drone/, car: /voiture rose/, bike: /vélo/, dino: /dinosaure/ })[k].test(t)).map(tr)];
  const E = ELSE[lang()]; const INV = E ? E.in.map(f => [f]) : INVITE, inv = (f, P, a) => (E ? put(f[0], P) + tr(a) : f(P.au) + a), BY = E ? E.by.map(f => (P, N) => put(f, P, N)) : NEXT_TO, OVER = E ? E.over.map(f => (P, N) => put(f, P, N)) : ACROSS, SAME = E ? E.same.map(f => P => put(f, P)) : SAME_SIDE, FAR_ = E ? E.far.map(f => P => put(f, P)) : OTHER_SIDE;
  const named = s => (s && ((s.S && PLACES[s.S.go]) || LANDMARKS[s.id])) || null;
  const rows = { '-1': [], '1': [] }; for (const s of shops) rows[s.side < 0 ? -1 : 1].push(s); for (const k of [-1, 1]) rows[k].sort((a, b) => a.x0 - b.x0);
  const seen = new Set();
  for (const k of [-1, 1]) rows[k].forEach((s, i) => { const P = s.S && PLACES[s.S.go]; if (!P || !P.acts || seen.has(P)) return; seen.add(P);
    for (const f of INV) for (const a of ours(P.acts)) book.invite.push(inv(f, P, a));
    /* the doors touching this one, and the lot straight across the avenue */
    const L = rows[k][i - 1], R = rows[k][i + 1];
    for (const o of [L && Math.abs(L.x1 - s.x0) < .6 ? L : null, R && Math.abs(R.x0 - s.x1) < .6 ? R : null]) { const N = named(o); if (N && N !== P) for (const f of BY) book.where.push(f(P, N)); }
    const dx = s.door ? s.door.x : (s.x0 + s.x1) / 2, A = named(rows[-k].find(o => dx >= o.x0 && dx < o.x1)); if (A && A !== P) for (const f of OVER) book.where.push(f(P, A));
    for (const f of SAME) book.side[k].push(f(P)); for (const f of FAR_) book.side[-k].push(f(P)); });
  const all = new Set(); for (const v of [book.helloDay, book.helloNight, book.kind, book.invite, book.where, book.side['-1'], book.side['1'], book.games, book.tips, book.warm, book.street, book.xmas, ...Object.values(book.rumour)]) for (const s of v) all.add(s);
  /* Pluuume's own bag, so the best game comes up more than its share */
  book.pluuume = [...book.invite, ...book.where, ...book.games].filter(s => s.includes('Pluuume'));
  book.all = [...all]; book.count = all.size; return book;
}

/* a bag that gives every line once before any comes back */
const bag = arr => { const n = arr.length, order = new Uint16Array(n); let i = n;
  return () => { if (!n) return null; if (i >= n) { for (let k = 0; k < n; k++) order[k] = k; for (let k = n - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)), t = order[k]; order[k] = order[j]; order[j] = t; } i = 0; } return arr[order[i++]]; }; };

/* ---- the bubbles over their heads ---- */
export function streetTalk(K, folk) {
  const { THREE, group, camera, low } = K, FONT = K.FONT || '"Avenir Next", "Helvetica Neue", Arial, sans-serif';
  const season = festive();
  const book = phraseBook(K.shops || [], { season });
  const bags = { helloDay: bag(book.helloDay), helloNight: bag(book.helloNight), kind: bag(book.kind), pluuume: bag(book.pluuume), invite: bag(book.invite), where: bag(book.where),
    'side-1': bag(book.side['-1']), side1: bag(book.side['1']), games: bag(book.games), tips: bag(book.tips), warm: bag(book.warm), street: bag(book.street), xmas: bag(book.xmas), 'r-drone': bag(book.rumour.drone), 'r-car': bag(book.rumour.car), 'r-bike': bag(book.rumour.bike), 'r-dino': bag(book.rumour.dino) };
  const tell = bag(['r-drone', 'r-drone', 'r-drone', 'r-drone', 'r-car', 'r-bike', 'r-dino']);   /* each secret in turn, the drone most of all */
  const isDay = dayOf;   /* the street is in daylight unless somebody chose the night */
  /* what comes up how often; the children of the street keep to hellos, games and rumours */
  const GROWN = [['hello', 20], ['kind', 12], ['pluuume', 13], ['invite', 16], ['where', 10], ['games', 12], ['tips', 10], ['warm', 8], ['street', 6], ['rumour', 46]], SMALL = [['hello', 40], ['pluuume', 30], ['games', 30], ['rumour', 60]];
  if (season) { GROWN.push(['xmas', 11]); SMALL.push(['xmas', 12]); }
  const pickKind = list => { let sum = 0; for (let i = 0; i < list.length; i++) sum += list[i][1]; let r = Math.random() * sum; for (let i = 0; i < list.length; i++) { r -= list[i][1]; if (r < 0) return list[i][0]; } return 'hello'; };
  const lately = [];
  const line = p => { let kind = !p.met && Math.random() < .6 ? 'hello' : pickKind(p.kid ? SMALL : GROWN); p.met = 1;
    const side = p.z > 0 ? 1 : -1; let s = null;
    for (let tries = 0; tries < 5; tries++) {
      const key = kind === 'rumour' ? tell() : kind === 'hello' ? (isDay() ? 'helloDay' : 'helloNight') : kind === 'where' ? (Math.random() < .5 ? 'where' : side > 0 ? 'side1' : 'side-1') : kind;
      s = bags[key](); if (s && !lately.includes(s)) break; if (!s) kind = 'hello'; }
    if (!s) s = tr('Bonjour !'); lately.push(s); if (lately.length > 40) lately.shift(); return s; };

  /* the planes: a white rounded balloon with a little tail, its foot on the speaker's head */
  const CW = 768, CH = 448, PW = 1.2, PH = PW * CH / CW, PAD = 30, TAIL = 44, INK = '#1b1f2a';
  const wrap = (g, text, maxW) => wrapWords(t => g.measureText(t).width, text.replace(/ ([?!:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0'), maxW);
  const draw = (b, text) => { if (b.text === text) return; b.text = text; if (FLAT) return; const g = b.g; if (g.canvas.width !== CW) { g.canvas.width = CW; g.canvas.height = CH; } g.clearRect(0, 0, CW, CH); let fs = 42, lines = [];
    for (const f of [42, 38, 34, 30, 27]) { fs = f; g.font = `700 ${fs}px ${FONT}`; lines = wrap(g, text, CW - 2 * (PAD + 12)); if (lines.length * fs * 1.24 + 2 * PAD + TAIL + 10 <= CH) break; }
    const lh = fs * 1.24; let tw = 0; for (const l of lines) tw = Math.max(tw, g.measureText(l).width);
    const bw = Math.min(CW - 12, Math.max(250, tw + 2 * PAD + 8)), bh = lines.length * lh + 2 * PAD - 8, x0 = (CW - bw) / 2, y1 = CH - TAIL - 6, y0 = y1 - bh, cx = CW / 2;
    g.lineJoin = 'round'; g.lineWidth = 7; g.strokeStyle = INK; g.fillStyle = '#fffdf6';
    g.beginPath(); g.roundRect(x0, y0, bw, bh, 38); g.stroke(); g.fill();
    g.beginPath(); g.moveTo(cx - 26, y1 - 6); g.lineTo(cx - 8, CH - 8); g.lineTo(cx + 30, y1 - 6); g.closePath(); g.fill();          /* the tail, covering the line it grows from */
    g.beginPath(); g.moveTo(cx - 26, y1 + 2); g.lineTo(cx - 8, CH - 8); g.lineTo(cx + 30, y1 + 2); g.stroke();
    g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; lines.forEach((l, i) => g.fillText(l, cx, y0 + PAD - 4 + lh * (i + .5)));
    b.tex.needsUpdate = true; };
  const pool = [];
  for (let i = 0; i < (low ? 2 : 3); i++) { const cv = document.createElement('canvas'); cv.width = cv.height = 2;   /* Dec 2026: a bubble has its canvas only while somebody speaks */ const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = K.aniso || 4;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false, toneMapped: false, fog: false }));
    m.visible = false; m.renderOrder = 6; m.frustumCulled = false; m.raycast = () => {}; m.name = 'city-bubble'; group.add(m);   /* never in the way of the pointer */
    pool.push({ m, tex, g: cv.getContext('2d'), text: null, p: null, age: 0, life: 0 }); }
  /* on the old iPads the picture is too coarse for small letters: there what people say is the page's own text, sharp and always the same size, held over their heads */
  const PAGE = FLAT ? pool.map(b => { const d = document.createElement('div'); d.className = 'dit'; d.style.cssText = 'position:fixed;left:0;top:0;z-index:4;display:none;max-width:min(430px,60vw);padding:12px 18px;border:3px solid #1b1f2a;border-radius:20px;background:#fffdf6;color:#1b1f2a;text-align:center;pointer-events:none;font:700 24px/1.28 "Avenir Next","Helvetica Neue",Arial,sans-serif'; document.body.append(d); b.d = d; return d; }) : [];
  if (FLAT) { const v = new THREE.Vector3(); group.userData.dits = () => PAGE.forEach(d => d.remove()); let seen = 0; pool.hang = () => { seen = performance.now(); for (const b of pool) { const p = b.p; b.m.visible = false; if (!p) { b.d.style.display = 'none'; continue; } v.set(p.x, b.top, p.z); group.localToWorld(v); v.project(camera); if (v.z > 1 || b.far > 7 || Math.abs(v.x) > 1.3 || document.body.classList.contains('phone-up')) { b.d.style.display = 'none'; continue; }
      const W = innerWidth, H = innerHeight, d = b.d; if (d.textContent !== b.text) d.textContent = b.text; d.style.display = 'block'; const w = d.offsetWidth, h = d.offsetHeight, x = Math.max(8, Math.min(W - w - 8, (v.x * .5 + .5) * W - w / 2)), y = Math.max(8, Math.min(H - h - 8, (.5 - v.y * .5) * H - h - 10)); d.style.left = Math.round(x) + 'px'; d.style.top = Math.round(y) + 'px'; }   /* placed, never moved by a transform nor faded: an old Safari keeps a picture of what it moves that way, at half the screen's sharpness */ };
    const iv = setInterval(() => { if (!group.parent) { clearInterval(iv); PAGE.forEach(d => d.remove()); return; } if (performance.now() - seen > 350) PAGE.forEach(d => { d.style.display = 'none'; }); }, 300); }   /* the street put away: so are its words */
  for (const p of folk) p.quiet = 1 + Math.random() * 5;   /* nobody speaks the very second you land */

  const NEAR2 = 3.5 * 3.5, fwd = new THREE.Vector3(); let gap = 1.5;
  const speak = (p, b, text) => { const s = text || line(p); draw(b, s); b.p = p; b.age = 0; b.life = Math.max(4.6, Math.min(6.8, 3.6 + s.length * .028)); p.speaking = true; p.quiet = 20 + Math.random() * 8; b.m.material.opacity = 0; b.m.visible = true; gap = 1.4; };
  /* dt in seconds; cam: the visitor's head, in the street's own space */
  const update = (dt, cam) => { gap -= dt;
    for (let i = 0; i < folk.length; i++) if (folk[i].quiet > 0) folk[i].quiet -= dt;
    for (let i = 0; i < pool.length; i++) { const b = pool[i], p = b.p; if (!p) continue; b.age += dt;
      if (b.age >= b.life) { b.m.visible = false; p.speaking = false; b.p = null; if (!FLAT && b.g.canvas.width > 2) { b.g.canvas.width = b.g.canvas.height = 2; b.tex.dispose(); b.text = null; } continue; }
      const k = Math.min(1, b.age / .22), sc = .72 + .28 * k * (2 - k), top = p.y + (p.mode === 'sit' ? p.seat + .06 : .9 * p.s) + .86 * p.s + .08;
      b.m.material.opacity = Math.min(k, (b.life - b.age) / .5); b.m.scale.set(PW * sc, PH * sc, 1); b.m.position.set(p.x, top + PH * sc / 2, p.z); b.m.rotation.y = Math.atan2(cam.x - p.x, cam.z - p.z); b.top = top; b.far = Math.hypot(cam.x - p.x, cam.z - p.z); }
    if (pool.hang) pool.hang();
    if (gap > 0) return;
    let free = null; for (let i = 0; i < pool.length; i++) if (!pool[i].p) { free = pool[i]; break; } if (!free) return;
    camera.getWorldDirection(fwd); let best = null, bd = NEAR2;
    for (let i = 0; i < folk.length; i++) { const p = folk[i]; if (p.quiet > 0 || p.speaking) continue; const dx = p.x - cam.x, dz = p.z - cam.z, d2 = dx * dx + dz * dz; if (d2 > bd) continue;
      const dd = Math.sqrt(d2); if (dd > .9 && (dx * fwd.x + dz * fwd.z) / dd < .1) continue;   /* somebody behind your back keeps it for when you turn round */
      best = p; bd = d2; }
    if (best) speak(best, free); };
  return { update, book, count: book.count, season, pool,
    /* for trying it out: make one of them speak now */
    say: (i = 0, text) => { const p = folk[i], b = pool.find(o => !o.p) || pool[0]; if (!p) return null; if (b.p) b.p.speaking = false; speak(p, b, text); return b.text; } };
}
