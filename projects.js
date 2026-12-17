/* ---------------------------------------------------------------------------
   The room's contents.

   This mirrors the PROJECTS list on the LAB hub page, keeping the same field
   names so the two stay easy to compare. Only the thirteen with a live web
   app are here: VELOUR and TIMEBENDER are desktop plugins, and a plinth that
   opens nothing would be a plinth that lies.

   vr: true  means the project has a version built into this room, so its
             plinth opens in here rather than sending the visitor out.
   shot      a real screenshot of the live app, taken by driving it in a
             browser rather than drawn: see tools/capture.js. It is what the
             sign on the plinth shows.
   --------------------------------------------------------------------------- */

export const PROJECTS = [
  {
    name: 'SYNAPSE', accent: ' accords', kind: 'Instrument à accords', color: '#4d5fd6',
    tag: 'App web · sortie MIDI', vis: 'synapse', vr: true,
    text: 'Sept neurones lumineux flottent en 3D, un pour chaque accord de ta tonalité. Touche près de l’un d’eux pour le jouer ; autour de son cœur, douze directions transforment l’accord. Noue des accords sur un fil lumineux pour bâtir des progressions qui tournent avec grosse caisse et charleston.',
    chips: ['Web Audio', '12 variantes', 'Fil de progression', 'Sortie MIDI · .mid'],
    live: 'https://raymalonemac.github.io/chords/',
    icon: 'icons/chords.png',
    shot: 'shots/chords.jpg',
    repo: 'https://github.com/raymalonemac/chords'
  },
  {
    name: 'ROBOSLAM', accent: ' vocodeur', kind: 'Vocodeur + synthé porteur', color: '#14a394',
    tag: 'App web · micro', vis: 'vocoder', vr: false,
    text: 'Parle ou chante dans un vocodeur à 32 bandes et joue-le au clavier : un synthé supersaw / pulse à 8 voix intégré, ou n’importe quel fichier audio comme porteuse. Consonnes nettes, décalage des formants, gel, spectre en direct et enregistrement WAV.',
    chips: ['32 bandes', 'Voix : micro ou fichier', 'Formants · gel', 'AU / VST3'],
    live: 'https://raymalonemac.github.io/roboslam/',
    icon: 'icons/roboslam.png',
    shot: 'shots/roboslam.jpg',
    repo: 'https://github.com/raymalonemac/roboslam'
  },
  {
    name: 'TRESSES', accent: ' macro-osc', kind: 'Synthé macro-oscillateur', color: '#c0485a',
    tag: 'App web + plugiciel', vis: 'braid', vr: false,
    text: 'Vingt-quatre moteurs de synthèse derrière quatre boutons : analogique virtuel, distorsion de phase, FM à 6 opérateurs, terrain d’ondes, chiptune, formants, accords, parole, essaims, particules, cordes, corps modaux et percussions, avec une porte passe-bas.',
    chips: ['24 moteurs', 'DSP Plaits', 'Porte passe-bas', 'AUv3 / AU / VST3'],
    live: 'https://raymalonemac.github.io/tresses/',
    icon: 'icons/tresses.png',
    shot: 'shots/tresses.jpg',
    repo: 'https://github.com/raymalonemac/tresses'
  },
  {
    name: 'LEELOO', accent: ' modale', kind: 'Voix modale', color: '#3e8f6b',
    tag: 'App web + plugiciel', vis: 'bowed', vr: false,
    text: 'Frotte, souffle, frappe : trois excitateurs animent un résonateur à 64 modes, une corde ou un jeu de cordes, vers une réverbération stéréo qui peut se figer. Se joue au clavier, en MIDI ou avec ton micro.',
    chips: ['Frotter · souffler · frapper', 'DSP Elements', 'Micro excitateur', 'AUv3 / AU / VST3'],
    live: 'https://raymalonemac.github.io/leeloo/',
    icon: 'icons/leeloo.png',
    shot: 'shots/leeloo.jpg',
    repo: 'https://github.com/raymalonemac/leeloo'
  },
  {
    name: 'SHIMMERS', accent: ' résonateur', kind: 'Synthé résonateur', color: '#c0782a',
    tag: 'App web + plugiciel', vis: 'shimmer', vr: false,
    text: 'Frappe, pince ou nourris-le de ton propre son : barres modales, cordes sympathiques et inharmoniques, une voix FM et un synthé de cordes caché, bâti sur le résonateur libre Rings.',
    chips: ['Web Audio + WASM', 'DSP Rings', 'AUv3 / AU / VST3', 'Entrée micro'],
    live: 'https://raymalonemac.github.io/shimmers/',
    icon: 'icons/shimmers.png',
    shot: 'shots/shimmers.jpg',
    repo: 'https://github.com/raymalonemac/shimmers'
  },
  {
    name: 'BILLES', accent: ' hasard', kind: 'Séquenceur aléatoire', color: '#8a3fa0',
    tag: 'App web · sortie MIDI', vis: 'marbles', vr: false,
    text: 'Un générateur aléatoire de déclenchements et de notes. Pile ou face, diviseur et rythmes de batterie, notes tirées d’une courbe en cloche et calées sur une gamme, et une boucle « déjà vu » qui fige, transforme ou mélange ce qu’elle vient de jouer.',
    chips: ['Web MIDI', 'Boucles déjà vu', 'Gammes', 'Horloge MIDI'],
    live: 'https://raymalonemac.github.io/billes/',
    icon: 'icons/billes.png',
    shot: 'shots/billes.jpg',
    repo: 'https://github.com/raymalonemac/billes'
  },
  {
    name: 'NÉBULE', accent: ' granulaire', kind: 'Synthé granulaire', color: '#2a7fa0',
    tag: 'App web · iPad / iPhone', vis: 'cloud', vr: false,
    text: 'Dépose un ou deux échantillons et joue-les en nuages de grains minuscules. Huit pads XY, cinq LFO que l’on voit bouger chaque réglage, une enveloppe à dessiner du doigt et une réverbération scintillante qui peut résonner sans fin.',
    chips: ['Web Audio', '8 pads XY', '5 LFO', 'Scintillement ∞'],
    live: 'https://raymalonemac.github.io/nebule/',
    icon: 'icons/nebule.png',
    shot: 'shots/nebule.jpg',
    repo: 'https://github.com/raymalonemac/nebule'
  },
  {
    name: 'BEATLINER', accent: '1000', kind: 'Générateur de rythmes', color: '#5b3fd1',
    tag: 'App web · TR-1000 / 8S / 6S', vis: 'steps', vr: false,
    text: 'Crée des rythmes de piste de danse par genre, du drum & bass et du dubstep à la techno dure et au hardgroove, avec batterie synthétisée, effets et un dé sur chaque piste. Apprend ton style à partir des rythmes que tu gardes.',
    chips: ['Web Audio', '11 genres', 'Apprend ton style', 'Export MIDI'],
    live: 'https://raymalonemac.github.io/beatliner1000/',
    icon: 'icons/beatliner1000.png',
    shot: 'shots/beatliner1000.jpg',
    repo: 'https://github.com/raymalonemac/beatliner1000'
  },
  {
    name: 'BASSLINER', accent: '303', kind: 'Générateur de lignes de basse acid', color: '#b9532c',
    tag: 'App web + plugiciel', vis: 'roll', vr: true,
    text: 'Crée des lignes de basse façon TB-303 avec glissés et accents, plus grosse caisse et charleston façon 606. Règle tout en direct avec des LFO et des pads XY, mixe avec délai, réverbération et distorsion, puis exporte un MIDI propre.',
    chips: ['Web Audio', 'JUCE', 'VST3 / AU', 'Export MIDI'],
    live: 'https://raymalonemac.github.io/tb303gen/',
    icon: 'icons/tb303gen.png',
    shot: 'shots/tb303gen.jpg',
    repo: 'https://github.com/raymalonemac/tb303gen'
  },
  {
    name: 'TERRA', accent: ' éditeur', kind: 'Éditeur de sons pour synthé', color: '#5d7a36',
    tag: 'Non officiel · FW 1.7', vis: 'orb', vr: false,
    text: 'Un éditeur de sons et de préréglages pour le synthé TERRA de SOMA Laboratory, avec 64 préréglages, des sons de synthé classiques aux textures terreuses venues d’ailleurs. Non officiel : ce n’est pas un logiciel SOMA, préréglages seulement.',
    chips: ['Préréglages', 'Fichiers .smp', 'App web'],
    live: 'https://raymalonemac.github.io/terra-editor-web/',
    icon: 'icons/terra-editor-web.png',
    shot: 'shots/terra-editor-web.jpg',
    repo: 'https://github.com/raymalonemac/terra-editor-web'
  },
  {
    name: 'RETRO', accent: ' arcade', kind: 'Jeux originaux pour navigateur', color: '#3b5b9a',
    tag: '7 jeux', vis: 'road', vr: false,
    text: 'Des jeux d’arcade originaux, chacun dans un seul fichier HTML. Courses au néon, tirs dans les cavernes, batailles vectorielles et plus, sur des musiques acid à la 303. Insère une pièce et joue.',
    chips: ['Tether', 'Volt Rider', 'Deepline', 'Shardfield', 'Hivestorm', 'Steel Horizon', 'Starhold'],
    live: 'https://raymalonemac.github.io/retro-arcade/',
    icon: 'icons/retro-arcade.png',
    shot: 'shots/retro-arcade.jpg',
    repo: 'https://github.com/raymalonemac/retro-arcade'
  },
  {
    name: 'CHAT', accent: ' famille', kind: 'Clavardage familial chiffré', color: '#6a4fd6',
    tag: 'App web · privée', vis: 'chat', vr: false,
    text: 'Un petit salon de clavardage pour la famille, chiffré de bout en bout. Chaque appareil crée sa propre clé RSA-2048, les messages sont scellés en AES-256 avant de quitter le téléphone, et le relais n’en voit jamais un mot.',
    chips: ['RSA-2048', 'AES-256-GCM', 'Invitation + accord', 'FR / EN'],
    live: 'https://raymalonemac.github.io/chatroom/',
    icon: 'icons/chatroom.png',
    shot: 'shots/chatroom.jpg',
    repo: 'https://github.com/raymalonemac/chatroom'
  },
  {
    name: 'PLUUUME', accent: ' magie', kind: 'Jeu pour apprendre en français', color: '#d04f8f',
    tag: 'App web · FR · RV', vis: 'pluuume', vr: true,
    text: 'La Magie de Pluuume : un jeu de Noël tout scintillant pour s’exercer en maths et en mots, guidé par Pluuume le paresseux. Tracé magique, dictée de nombres, fractions et boîte à compte à rebours.',
    chips: ['Maths + mots', 'Voix', 'Tracé', 'Installable'],
    live: 'https://raymalonemac.github.io/pluuume/',
    icon: 'icons/pluuume.png',
    shot: 'shots/pluuume.jpg',
    repo: 'https://github.com/raymalonemac/pluuume'
  }
];
