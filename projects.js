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
    name: 'SYNAPSE', accent: ' chords', kind: 'Chord instrument', color: '#4d5fd6',
    tag: 'Web app · MIDI out', vis: 'synapse', vr: true,
    text: 'Seven glowing neurons drifting in 3D space, one for each chord in your key. Touch near one to play it; around its heart, twelve directions bend the chord. Tie chords onto a glowing string to build progressions that loop with kick and hats.',
    chips: ['Web Audio', '12 bends', 'Progression string', 'MIDI out · .mid'],
    live: 'https://raymalonemac.github.io/chords/',
    icon: 'icons/chords.png',
    shot: 'shots/chords.jpg',
    repo: 'https://github.com/raymalonemac/chords'
  },
  {
    name: 'ROBOSLAM', accent: ' vocoder', kind: 'Vocoder + carrier synth', color: '#14a394',
    tag: 'Web app · mic in', vis: 'vocoder', vr: false,
    text: 'Talk or sing into a 32-band vocoder and play it from the keys: a built-in 8-voice supersaw / pulse synth, or any audio file as the carrier. Clear consonants, formant shift, freeze, a live spectrum and WAV recording.',
    chips: ['32 bands', 'Mic or file voice', 'Formant · freeze', 'AU / VST3'],
    live: 'https://raymalonemac.github.io/roboslam/',
    icon: 'icons/roboslam.png',
    shot: 'shots/roboslam.jpg',
    repo: 'https://github.com/raymalonemac/roboslam'
  },
  {
    name: 'TRESSES', accent: ' macro-osc', kind: 'Macro-oscillator synth', color: '#c0485a',
    tag: 'Web app + plugin', vis: 'braid', vr: false,
    text: 'Twenty-four synthesis engines behind four knobs: virtual analog, phase distortion, 6-op FM, wave terrain, chiptune, formants, chords, speech, swarms, particles, strings, modal bodies and drums, with a low-pass gate.',
    chips: ['24 engines', 'Plaits DSP', 'Low-pass gate', 'AUv3 / AU / VST3'],
    live: 'https://raymalonemac.github.io/tresses/',
    icon: 'icons/tresses.png',
    shot: 'shots/tresses.jpg',
    repo: 'https://github.com/raymalonemac/tresses'
  },
  {
    name: 'LEELOO', accent: ' modal', kind: 'Modal voice', color: '#3e8f6b',
    tag: 'Web app + plugin', vis: 'bowed', vr: false,
    text: 'Bow it, blow it, strike it: three exciters drive a 64-mode resonator, a string or a set of strings, into a stereo reverb that can freeze. Plays with keys, MIDI or your microphone.',
    chips: ['Bow · blow · strike', 'Elements DSP', 'Mic exciter', 'AUv3 / AU / VST3'],
    live: 'https://raymalonemac.github.io/leeloo/',
    icon: 'icons/leeloo.png',
    shot: 'shots/leeloo.jpg',
    repo: 'https://github.com/raymalonemac/leeloo'
  },
  {
    name: 'SHIMMERS', accent: ' resonator', kind: 'Resonator synth', color: '#c0782a',
    tag: 'Web app + plugin', vis: 'shimmer', vr: false,
    text: 'Strike, pluck or feed it your own sound: modal bars, sympathetic and inharmonic strings, an FM voice and a hidden string synth, built on the open-source Rings resonator.',
    chips: ['Web Audio + WASM', 'Rings DSP', 'AUv3 / AU / VST3', 'Mic in'],
    live: 'https://raymalonemac.github.io/shimmers/',
    icon: 'icons/shimmers.png',
    shot: 'shots/shimmers.jpg',
    repo: 'https://github.com/raymalonemac/shimmers'
  },
  {
    name: 'BILLES', accent: ' random', kind: 'Random sampler / sequencer', color: '#8a3fa0',
    tag: 'Web app · MIDI out', vis: 'marbles', vr: false,
    text: 'A random gate and note generator. Coin-toss, divider and drum gates, notes drawn from a bell curve and quantized to a scale, and a déjà vu loop that locks, mutates or shuffles what it just played.',
    chips: ['Web MIDI', 'Déjà vu loops', 'Scales', 'MIDI clock in'],
    live: 'https://raymalonemac.github.io/billes/',
    icon: 'icons/billes.png',
    shot: 'shots/billes.jpg',
    repo: 'https://github.com/raymalonemac/billes'
  },
  {
    name: 'NÉBULE', accent: ' granular', kind: 'Granular synth', color: '#2a7fa0',
    tag: 'Web app · iPad / iPhone', vis: 'cloud', vr: false,
    text: 'Drop one or two samples and play them as clouds of tiny grains. Eight XY pads, five LFOs you can watch move every control, an envelope you drag, and a shimmer reverb that can ring forever.',
    chips: ['Web Audio', '8 XY pads', '5 LFOs', 'Shimmer ∞'],
    live: 'https://raymalonemac.github.io/nebule/',
    icon: 'icons/nebule.png',
    shot: 'shots/nebule.jpg',
    repo: 'https://github.com/raymalonemac/nebule'
  },
  {
    name: 'BEATLINER', accent: '1000', kind: 'Drum beat generator', color: '#5b3fd1',
    tag: 'Web app · TR-1000 / 8S / 6S', vis: 'steps', vr: false,
    text: 'Generates dance-floor drum patterns by genre, from drum & bass and dubstep to hard techno and hardgroove, with synthesized drums, effects and a dice on every track. Learns your style from the beats you save.',
    chips: ['Web Audio', '11 genres', 'Style learning', 'MIDI export'],
    live: 'https://raymalonemac.github.io/beatliner1000/',
    icon: 'icons/beatliner1000.png',
    shot: 'shots/beatliner1000.jpg',
    repo: 'https://github.com/raymalonemac/beatliner1000'
  },
  {
    name: 'BASSLINER', accent: '303', kind: 'Acid bassline generator', color: '#b9532c',
    tag: 'Web app + plugin', vis: 'roll', vr: true,
    text: 'Generates TB-303 style basslines with slides and accents, plus a 606-style kick and hats. Tweak everything live with LFOs and XY pads, mix with delay, reverb and distortion, and export clean MIDI.',
    chips: ['Web Audio', 'JUCE', 'VST3 / AU', 'MIDI export'],
    live: 'https://raymalonemac.github.io/tb303gen/',
    icon: 'icons/tb303gen.png',
    shot: 'shots/tb303gen.jpg',
    repo: 'https://github.com/raymalonemac/tb303gen'
  },
  {
    name: 'TERRA', accent: ' editor', kind: 'Hardware sound editor', color: '#5d7a36',
    tag: 'Unofficial · FW 1.7', vis: 'orb', vr: false,
    text: 'A sound and preset editor for the SOMA Laboratory TERRA synth, with 64 presets from classic synth tones to earthy, other-worldly textures. Unofficial: not a SOMA program, presets only.',
    chips: ['Presets', '.smp files', 'Web app'],
    live: 'https://raymalonemac.github.io/terra-editor-web/',
    icon: 'icons/terra-editor-web.png',
    shot: 'shots/terra-editor-web.jpg',
    repo: 'https://github.com/raymalonemac/terra-editor-web'
  },
  {
    name: 'RETRO', accent: ' arcade', kind: 'Original browser games', color: '#3b5b9a',
    tag: '7 games', vis: 'road', vr: false,
    text: 'Original arcade games, each one a single HTML file. Neon racing, cave shooters, vector battles and more, with 303 acid soundtracks. Insert a coin and play.',
    chips: ['Tether', 'Volt Rider', 'Deepline', 'Shardfield', 'Hivestorm', 'Steel Horizon', 'Starhold'],
    live: 'https://raymalonemac.github.io/retro-arcade/',
    icon: 'icons/retro-arcade.png',
    shot: 'shots/retro-arcade.jpg',
    repo: 'https://github.com/raymalonemac/retro-arcade'
  },
  {
    name: 'CHAT', accent: 'room', kind: 'Encrypted family chat', color: '#6a4fd6',
    tag: 'Web app · private', vis: 'chat', vr: false,
    text: 'A small chat room for family, encrypted end to end. Each device makes its own RSA-2048 key, messages are sealed with AES-256 before they leave the phone, and the relay never sees a word.',
    chips: ['RSA-2048', 'AES-256-GCM', 'Invite + approve', 'FR / EN'],
    live: 'https://raymalonemac.github.io/chatroom/',
    icon: 'icons/chatroom.png',
    shot: 'shots/chatroom.jpg',
    repo: 'https://github.com/raymalonemac/chatroom'
  },
  {
    name: 'PLUUUME', accent: ' magie', kind: 'French learning game', color: '#d04f8f',
    tag: 'Web app · FR · VR', vis: 'pluuume', vr: true,
    text: 'La Magie de Pluuume: a sparkly Christmas game in French for practising math and words, with Pluuume the sloth as guide. Magic tracing, number dictation, fractions and a countdown box.',
    chips: ['Math + words', 'Voice', 'Tracing', 'Installable'],
    live: 'https://raymalonemac.github.io/pluuume/',
    icon: 'icons/pluuume.png',
    shot: 'shots/pluuume.jpg',
    repo: 'https://github.com/raymalonemac/pluuume'
  }
];
